/**
 * js/core/canonical.js
 * Horas canónicas griegas/monásticas (Regla de San Benito, Horologion bizantino).
 * Calculadas SOBRE las horas temporales (salida–puesta visible, cenit 90.833°).
 *
 * Oficios del día civil (según convención de la app, aproximada):
 * - vigiliae: 8.ª hora de la noche que termina esa mañana
 *   (puesta de AYER + 8 × hora nocturna, con noche = puesta de ayer → salida de hoy)
 * - laudes: alba (sol a −6°, cenit 96°)
 * - prima: salida del sol (inicio de la 1.ª hora temporal del día)
 * - tertia: salida + 3 horas temporales
 * - sexta: salida + 6 horas temporales = mediodía solar
 * - nona: salida + 9 horas temporales
 * - vesperae: salida + 11 horas temporales (antes de la puesta)
 * - completorium: puesta + 1 hora nocturna (noche = puesta de hoy → salida de mañana)
 *
 * Convenciones:
 * - Longitud: ESTE positivo.
 * - offsetMin: minutos UTC (UTC+ = positivo).
 * - Hora temporal diurna = (puesta - salida) / 12 con cenit 90.833°.
 * - Hora temporal nocturna = (salida mañana - puesta hoy) / 12.
 * - Todas las funciones puras.
 */

import { sunTimeUTC, solarNoonUTC } from './astro.js';
import { cycleAt, unequalUnit, unitMs, visibleDayBounds } from './temporal.js';
import { tzOffsetMinutes } from './time.js';

// ───────────────────────── Constantes ─────────────────────────
const CANONICAL_IDS = [
  'vigiliae', 'laudes', 'prima', 'tertia', 'sexta', 'nona', 'vesperae', 'completorium'
];

const CANONICAL_LABELS = {
  vigiliae: 'Vigilias (Maitines)',
  laudes: 'Laudes',
  prima: 'Prima',
  tertia: 'Tercia',
  sexta: 'Sexta',
  nona: 'Nona',
  vesperae: 'Vísperas',
  completorium: 'Completas'
};

/**
 * Calcula los 8 oficios canónicos para un día civil dado.
 * Devuelve array ordenado cronológicamente de {id, time: Date|null, rule}.
 *
 * @param {Object} date - {year,month,day} fecha civil local
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {number} offsetMin - Offset zona horaria en minutos
 * @returns {Array} Ordenado por time (Date UTC)
 */
export function canonicalHours({ year, month, day }, lat, lon, offsetMin) {
  const dateObj = { year, month, day };

  // Eventos astronómicos base (cenit 90.833° = salida/puesta visible)
  const sunrise = sunTimeUTC(dateObj, lat, lon, 90.833, true, offsetMin);
  const sunset = sunTimeUTC(dateObj, lat, lon, 90.833, false, offsetMin);

  // Para vigiliae: necesitamos puesta de AYER y salida de HOY
  const yesterday = { year, month, day: day - 1 };
  // Usar Date.UTC para normalizar día anterior
  const yesterdayDate = new Date(Date.UTC(year, month - 1, day - 1));
  const yesterdayObj = { year: yesterdayDate.getUTCFullYear(), month: yesterdayDate.getUTCMonth() + 1, day: yesterdayDate.getUTCDate() };
  const sunsetYesterday = sunTimeUTC(yesterdayObj, lat, lon, 90.833, false, offsetMin);

  // Para completorium: necesitamos salida de MAÑANA
  const tomorrowDate = new Date(Date.UTC(year, month - 1, day + 1));
  const tomorrowObj = { year: tomorrowDate.getUTCFullYear(), month: tomorrowDate.getUTCMonth() + 1, day: tomorrowDate.getUTCDate() };
  const sunriseTomorrow = sunTimeUTC(tomorrowObj, lat, lon, 90.833, true, offsetMin);

  // Alba (laudes): sol a -6° = cenit 96°
  const laudes = sunTimeUTC(dateObj, lat, lon, 96.0, true, offsetMin);

  // Si no hay sunrise/sunset (polar), todos son null
  if (!sunrise || !sunset) {
    return CANONICAL_IDS.map(id => ({ id, time: null, rule: CANONICAL_LABELS[id] }));
  }

  // Hora temporal diurna
  const dayMs = sunset.getTime() - sunrise.getTime();
  const temporalHourMs = dayMs / 12;

  // Hora temporal nocturna (noche de HOY: puesta hoy → salida mañana)
  let nightHourMs = null;
  if (sunriseTomorrow) {
    nightHourMs = (sunriseTomorrow.getTime() - sunset.getTime()) / 12;
  }

  // Hora temporal nocturna de AYER (para vigiliae: puesta ayer → salida hoy)
  let nightHourMsYesterday = null;
  if (sunsetYesterday && sunrise) {
    nightHourMsYesterday = (sunrise.getTime() - sunsetYesterday.getTime()) / 12;
  }

  const offices = [];

  // 1. vigiliae: 8.ª hora de la noche que termina esta mañana
  // puesta ayer + 8 * hora nocturna (de ayer)
  if (sunsetYesterday && nightHourMsYesterday) {
    const t = new Date(sunsetYesterday.getTime() + 8 * nightHourMsYesterday);
    offices.push({ id: 'vigiliae', time: t, rule: 'puesta ayer + 8 horas nocturnas' });
  } else {
    offices.push({ id: 'vigiliae', time: null, rule: 'puesta ayer + 8 horas nocturnas' });
  }

  // 2. laudes: alba (cenit 96°)
  offices.push({ id: 'laudes', time: laudes, rule: 'sol a -6° (cenit 96°)' });

  // 3. prima: salida del sol = inicio de 1.ª hora temporal
  offices.push({ id: 'prima', time: sunrise, rule: 'salida del sol (cenit 90.833°)' });

  // 4. tertia: salida + 3 horas temporales
  offices.push({ id: 'tertia', time: new Date(sunrise.getTime() + 3 * temporalHourMs), rule: 'salida + 3 horas temporales' });

  // 5. sexta: salida + 6 horas temporales = mediodía solar true
  offices.push({ id: 'sexta', time: new Date(sunrise.getTime() + 6 * temporalHourMs), rule: 'salida + 6 horas temporales (mediodía solar)' });

  // 6. nona: salida + 9 horas temporales
  offices.push({ id: 'nona', time: new Date(sunrise.getTime() + 9 * temporalHourMs), rule: 'salida + 9 horas temporales' });

  // 7. vesperae: salida + 11 horas temporales (antes de la puesta)
  offices.push({ id: 'vesperae', time: new Date(sunrise.getTime() + 11 * temporalHourMs), rule: 'salida + 11 horas temporales' });

  // 8. completorium: puesta + 1 hora nocturna (noche de hoy)
  if (sunset && nightHourMs) {
    const t = new Date(sunset.getTime() + 1 * nightHourMs);
    offices.push({ id: 'completorium', time: t, rule: 'puesta + 1 hora nocturna' });
  } else {
    offices.push({ id: 'completorium', time: null, rule: 'puesta + 1 hora nocturna' });
  }

  // Ordenar por time (nulls al final)
  return offices.sort((a, b) => {
    if (a.time === null && b.time === null) return 0;
    if (a.time === null) return 1;
    if (b.time === null) return -1;
    return a.time.getTime() - b.time.getTime();
  });
}

/**
 * Dado un instante, devuelve el oficio canónico anterior y el siguiente.
 *
 * @param {Date} now - Instante UTC
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA
 * @returns {Object} {last: {id, time}, next: {id, time}} (time puede ser null)
 */
export function currentOffice(now, lat, lon, timeZone) {
  // Obtener fecha civil de `now` en esa zona
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour12: false
  }).formatToParts(now);
  const get = type => parseInt(parts.find(p => p.type === type)?.value || '0', 10);
  const civilNow = { year: get('year'), month: get('month'), day: get('day') };

  // Calcular oficios de hoy y mañana (para cubrir medianoche)
  const todayOffices = canonicalHours(civilNow, lat, lon, getTimezoneOffset(timeZone, civilNow.year, civilNow.month, civilNow.day));
  const tomorrow = addDaysCivil(civilNow, 1);
  const tomorrowOffices = canonicalHours(tomorrow, lat, lon, getTimezoneOffset(timeZone, tomorrow.year, tomorrow.month, tomorrow.day));

  const allOffices = [...todayOffices, ...tomorrowOffices].filter(o => o.time !== null);

  let last = null;
  let next = null;

  for (const o of allOffices) {
    if (o.time.getTime() <= now.getTime()) {
      last = { id: o.id, time: o.time };
    } else if (next === null) {
      next = { id: o.id, time: o.time };
    }
  }

  // Si no hay last (antes del primer oficio de hoy), buscar en ayer
  if (!last) {
    const yesterday = addDaysCivil(civilNow, -1);
    const yesterdayOffices = canonicalHours(yesterday, lat, lon, getTimezoneOffset(timeZone, yesterday.year, yesterday.month, yesterday.day));
    for (const o of [...yesterdayOffices].reverse()) {
      if (o.time !== null && o.time.getTime() <= now.getTime()) {
        last = { id: o.id, time: o.time };
        break;
      }
    }
  }

  return { last, next };
}

// Helpers locales para no depender de time.js (evitar ciclo)
function getTimezoneOffset(timeZone, year, month, day) {
  return tzOffsetMinutes(timeZone, year, month, day);
}

function addDaysCivil({ year, month, day }, n) {
  const ms = Date.UTC(year, month - 1, day) + n * 86400000;
  const d = new Date(ms);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

// ───────────────────────── Hora griega (temporal equinoccial vs kairikai) ─────────────────────────
/**
 * Hora griega desigual (kairikai) del día: 12 horas desde salida a puesta visible.
 * También devuelve la hora equinoccial (isēmerinai) de 3600000 ms fijos.
 *
 * @param {Date} now - Instante UTC
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA
 * @returns {Object}
 *   - isDay: true= día, false= noche
 *   - hora: 1..12 (hora temporal actual, día o noche)
 *   - within: 0..1 fracción dentro de la hora actual
 *   - unitMs: ms por hora temporal actual (diurna o nocturna)
 *   - equinoctialMs: 3600000 (hora equinoccial fija)
 *   - polar: 'day'|'night' si caso polar
 */
export function greekHour(now, lat, lon, timeZone) {
  const result = cycleAt(now, lat, lon, timeZone, visibleDayBounds());

  if (result.polar) {
    return { polar: result.polar };
  }

  const { isDay, fraction, periodStart, periodEnd } = result;
  const msPerHour = unitMs(periodStart, periodEnd, 12);
  const { index: hora, within } = unequalUnit(fraction, 12);

  return {
    isDay,
    hora,
    within,
    unitMs: msPerHour,
    fraction: result.fraction,
    periodStart,
    periodEnd,
    equinoctialMs: 3600000
  };
}