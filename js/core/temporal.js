/**
 * js/core/temporal.js
 * Motor genérico de horas desiguales (temporales) para TODAS las civilizaciones.
 * No conoce ninguna cultura en particular: recibe una función `boundsFn` que define
 * cuándo empieza y termina el "día" de esa civilización para una fecha civil dada.
 *
 * Convenciones:
 * - Longitud: ESTE positivo (consistente con astro.js).
 * - offsetMin: minutos respecto a UTC (UTC+ = positivo).
 * - boundsFn({year,month,day}, lat, lon, offsetMin) → {start: Date|null, end: Date|null}
 *   donde start = inicio del período diurno, end = fin del período diurno (inicio del nocturno).
 *   Ambos en UTC (objetos Date) o null si no ocurre (caso polar).
 * - El "día civil" es medianoche a medianoche en la zona horaria dada (offsetMin).
 * - Todas las funciones son puras.
 */

import { sunTimeUTC, solarNoonUTC, solarDeclination, julianCentury, julianDay } from './astro.js';
import { localParts, addDays, tzOffsetMinutes } from './time.js';

/**
 * Determina si en una fecha civil dada hay día polar o noche polar.
 * Lo decide comparando la altura del sol en tránsito superior (mediodía) e inferior (medianoche)
 * con el cenit del límite (ej. 90.833° para salida/puesta visible = altitud -0.833°).
 * - Día polar (sol de medianoche): el sol NUNCA alcanza el cenit en tránsito inferior
 *   → altitud en tránsito inferior > 90 - zenithDeg (ej. > -0.833°)
 *   → lat + decl > 90 + (90 - zenithDeg) = 180 - zenithDeg (mismo hemisferio)
 * - Noche polar: el sol NUNCA alcanza el cenit en tránsito superior
 *   → altitud en tránsito superior < 90 - zenithDeg (ej. < -0.833°)
 *   → 90 - |lat - decl| < 90 - zenithDeg → |lat - decl| > zenithDeg
 *
 * @param {Object} date - {year, month, day} fecha civil local
 * @param {number} lat - Latitud (norte +)
 * @param {number} lon - Longitud (este +)
 * @param {number} offsetMin - Offset zona horaria en minutos
 * @param {number} zenithDeg - Cenit del límite (ej. 90.833 para salida/puesta visible)
 * @returns {'day' | 'night' | 'normal'} Tipo de día
 */
function polarType({ year, month, day }, lat, lon, offsetMin) {
  // Altura del sol al mediodía solar: si está sobre el horizonte, el límite falta porque el sol no baja lo suficiente
  // (día polar o «noche blanca»); si está bajo el horizonte, es noche polar.
  const noon = solarNoonUTC({ year, month, day }, lon, offsetMin);
  const jd = julianDay({ year: noon.getUTCFullYear(), month: noon.getUTCMonth() + 1, day: noon.getUTCDate(), hour: noon.getUTCHours(), minute: noon.getUTCMinutes(), second: noon.getUTCSeconds() });
  const decl = solarDeclination(julianCentury(jd));
  const noonAltitude = 90 - Math.abs(lat - decl);
  return noonAltitude > -0.833 ? 'day' : 'night';
}

/**
 * Calcula el período diurno/nocturno de una civilización para un instante dado.
 *
 * @param {Date} now - Instante UTC a consultar
 * @param {number} lat - Latitud (norte +)
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA (para fecha civil)
 * @param {Function} boundsFn - Función que dado {year,month,day}, lat, lon, offsetMin
 *   devuelve {start: Date|null, end: Date|null} del período diurno de esa civilización
 *   para ese día civil (medianoche a medianoche en timeZone).
 * @returns {Object}
 *   - isDay: true si now está en el período diurno, false si en el nocturno
 *   - periodStart: Date UTC inicio del período actual (diurno o nocturno)
 *   - periodEnd: Date UTC fin del período actual
 *   - fraction: 0..1 fracción transcurrida dentro del período actual
 *   - civilDate: {year,month,day} fecha civil del día al que pertenece el período diurno;
 *     si es de noche, la del día que terminó (el día cuyo período diurno acabó).
 *   - polar: 'day' | 'night' | undefined (solo si caso polar)
 */
export function cycleAt(now, lat, lon, timeZone, boundsFn) {
  const nowMs = now.getTime();
  const lp = localParts(now, timeZone);
  const civilNow = { year: lp.year, month: lp.month, day: lp.day };
  const boundsFor = (k) => {
    const ymd = addDays(civilNow, k);
    return boundsFn(ymd, lat, lon, tzOffsetMinutes(timeZone, ymd.year, ymd.month, ymd.day)) || { start: null, end: null };
  };
  const today = boundsFor(0);
  const offsetMin = tzOffsetMinutes(timeZone, civilNow.year, civilNow.month, civilNow.day);

  if (!today.start || !today.end) {
    const type = polarType(civilNow, lat, lon, offsetMin);
    return { polar: type, isDay: type === 'day', periodStart: null, periodEnd: null, fraction: 0.5, civilDate: civilNow };
  }

  const DAY = 86400000;
  let isDay, periodStart, periodEnd, civilDate;
  if (nowMs < today.start.getTime()) {
    // Noche que empezó ayer
    const y = boundsFor(-1);
    isDay = false;
    periodStart = y.end || new Date(today.end.getTime() - DAY);
    periodEnd = today.start;
    civilDate = addDays(civilNow, -1);
  } else if (nowMs < today.end.getTime()) {
    isDay = true; periodStart = today.start; periodEnd = today.end; civilDate = civilNow;
  } else {
    const t = boundsFor(1);
    isDay = false;
    periodStart = today.end;
    periodEnd = t.start || new Date(today.start.getTime() + DAY);
    civilDate = civilNow;
  }
  const span = periodEnd.getTime() - periodStart.getTime();
  const fraction = span > 0 ? Math.min(1, Math.max(0, (nowMs - periodStart.getTime()) / span)) : 0;
  return { isDay, periodStart, periodEnd, fraction, civilDate };
}

/**
 * Suma días a una fecha civil {year,month,day}.
 * Copia local de addDays de time.js para evitar dependencia circular.
 */
function addDaysCivil({ year, month, day }, n) {
  const ms = Date.UTC(year, month - 1, day) + n * 86400000;
  const d = new Date(ms);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/**
 * Dado un fraction (0..1) y un número de unidades n (ej. 12 horas),
 * devuelve el índice de la unidad actual (1..n) y la fracción dentro de ella (0..1).
 *
 * Convención: unidad 1 EMPIEZA en fraction 0.
 * fraction = 1 → index = n, within = 1.
 *
 * @param {number} fraction - 0..1
 * @param {number} n - Número de unidades (ej. 12)
 * @returns {Object} {index: 1..n, within: 0..1}
 */
export function unequalUnit(fraction, n) {
  // Clamp
  const f = Math.max(0, Math.min(1, fraction));

  // Caso borde fraction = 1 → última unidad, within = 1
  if (f === 1) return { index: n, within: 1 };

  // Índice 1-based: floor(f * n) + 1
  const index = Math.floor(f * n) + 1;

  // Inicio de esta unidad en fraction
  const unitStart = (index - 1) / n;
  // Fin de esta unidad
  const unitEnd = index / n;

  // Fracción dentro de la unidad
  const within = (f - unitStart) / (unitEnd - unitStart); // 0..1

  return { index, within };
}

/**
 * Duración en milisegundos de cada unidad desigual.
 * @param {Date} periodStart - Inicio del período (diurno o nocturno)
 * @param {Date} periodEnd - Fin del período
 * @param {number} n - Número de unidades (ej. 12)
 * @returns {number} Milisegundos por unidad
 */
export function unitMs(periodStart, periodEnd, n) {
  return (periodEnd.getTime() - periodStart.getTime()) / n;
}

/**
 * Crea una boundsFn estándar para "día civil = salida visible a puesta visible".
 * Útil como referencia o para civilizaciones que usan ese día.
 * Cenit 90.833° (salida/puesta oficial).
 *
 * @returns {Function} boundsFn compatible con cycleAt
 */
export function visibleDayBounds() {
  return ({ year, month, day }, lat, lon, offsetMin) => {
    const start = sunTimeUTC({ year, month, day }, lat, lon, 90.833, true, offsetMin);
    const end = sunTimeUTC({ year, month, day }, lat, lon, 90.833, false, offsetMin);
    return { start, end };
  };
}

/**
 * Crea una boundsFn para "día = centro del sol en horizonte a centro del sol en horizonte".
 * Cenit 90.0° (geométrico).
 */
export function geometricDayBounds() {
  return ({ year, month, day }, lat, lon, offsetMin) => {
    const start = sunTimeUTC({ year, month, day }, lat, lon, 90.0, true, offsetMin);
    const end = sunTimeUTC({ year, month, day }, lat, lon, 90.0, false, offsetMin);
    return { start, end };
  };
}