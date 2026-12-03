/**
 * js/core/zmanim.js
 * Cálculos de zmanim (momentos halájicos) basados en las funciones astronómicas puras.
 *
 * Convenciones:
 * - Longitud: ESTE POSITIVO (consistente con astro.js).
 * - Latitud: norte positivo, sur negativo.
 * - Las fechas de entrada son {year, month, day} en el calendario civil local.
 * - offsetMin: offset de la zona horaria local en minutos (UTC+ = positivo).
 *   Se obtiene via Intl.DateTimeFormat().resolvedOptions().timeZone en la capa de UI.
 * - Todas las funciones son puras y devuelven objetos Date (UTC) o null (caso polar).
 *
 * Referencias halájicas:
 * - GRA (Vilna Gaón) / Baal HaTania: día halájico = salida visible (sunrise) → puesta visible (sunset).
 *   Cenit de salida/puesta = 90.833° (refracción 34' + semidiámetro 16').
 * - Magen Avraham (MGA): día halájico = alot hashachar (16.1° o 72 min fijos antes de sunrise)
 *   → tzet hakojavim (8.5° o 72 min fijos después de sunset).
 *   Esta implementación usa por defecto alot72 (72 min fijos) y tzet72 (72 min fijos = Rabenu Tam).
 *   Opción alternativa: alot16_1 / tzet16_1 (16.1° de depresión solar).
 * - Horas proporcionales (sha'ot zmaniot): día dividido en 12 partes iguales.
 *   Hora 1 empieza en el inicio del día; fin de hora 6 = mediodía (chatzot); fin de hora 12 = fin del día.
 *   Lo mismo para la noche (puesta → salida siguiente).
 */

import {
  sunTimeUTC,
  solarNoonUTC,
  ZENITH_GEOMETRIC,
  ZENITH_OFFICIAL,
  ZENITH_16_1,
  ZENITH_8_5,
  ZENITH_19_8,
  ZENITH_11_5,
  ZENITH_7_083
} from './astro.js';

/**
 * Constantes de cenit (ángulo cenital = 90° + depresión).
 * Depresión = grados por debajo del horizonte geométrico.
 * - Geométrico: 90.0° (centro del sol en el horizonte matemático)
 * - Oficial (sunrise/sunset civil): 90.833° (depresión 0.833° = 34' refracción + 16' semidiámetro)
 * - Alot HaShachar 16.1°: 106.1° (opinión común para alba halájica, Meeus/NOAA)
 * - Tzet HaKojavim 8.5°: 98.5° (3 estrellas medianas, opinión común)
 * - 19.8°: 109.8° (opinión para alot MGA según algunos)
 * - 11.5°: 101.5° (Misheyakir - "reconocer a un amigo", Tfilín)
 * - 7.083°: 97.083° (7° 5' = tzet según Baal HaTania / algunos)
 */
export const ZENITH = {
  GEOMETRIC: 90.0,
  OFFICIAL: 90.833,      // Sunrise/sunset civil (refracción + semidiámetro)
  ALOT_16_1: 106.1,      // 16.1° depresión
  ALOT_19_8: 109.8,      // 19.8° depresión (opinión MGA alternativa)
  MISHEYAKIR_11_5: 101.5, // 11.5° depresión (misheyakir)
  TZET_8_5: 98.5,        // 8.5° depresión (3 estrellas medianas)
  TZET_7_083: 97.083,    // 7.083° depresión (Baal HaTania / 7° 5')
  // Para compatibilidad con astro.js (re-export)
  GEOMETRIC: 90.0,
  OFFICIAL: 90.833,
  ALOT_16_1: 106.1,
  TZET_8_5: 98.5,
  ALOT_19_8: 109.8,
  MISHEYAKIR_11_5: 101.5,
  TZET_7_083: 97.083
};

// Re-exportar desde astro para evitar duplicación (pero mantener aquí la doc)
export { ZENITH_GEOMETRIC, ZENITH_OFFICIAL, ZENITH_16_1, ZENITH_8_5, ZENITH_19_8, ZENITH_11_5, ZENITH_7_083 } from './astro.js';

/**
 * Opciones para dayZmanim.
 * @typedef {Object} ZmanimOptions
 * @property {boolean} [use16_1ForMGA=false] - Si true, MGA usa 16.1°→16.1° en vez de 72min→72min
 */

/**
 * Calcula todos los zmanim para un día civil dado.
 *
 * @param {Object} date - {year, month, day} fecha civil local
 * @param {number} lat - Latitud (norte +)
 * @param {number} lon - Longitud (ESTE +, oeste -)
 * @param {number} offsetMin - Offset de zona horaria en minutos (UTC+ = positivo)
 * @param {ZmanimOptions} [opts={}] - Opciones de cálculo
 * @returns {Object} Objeto con todos los zmanim como Date (UTC) o null (polar)
 */
export function dayZmanim({ year, month, day }, lat, lon, offsetMin, opts = {}) {
  const { use16_1ForMGA = false } = opts;
  const dateObj = { year, month, day };

  // --- Eventos astronómicos base ---
  // Sunrise/sunset oficiales (cenit 90.833°)
  const sunrise = sunTimeUTC(dateObj, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
  const sunset = sunTimeUTC(dateObj, lat, lon, ZENITH_OFFICIAL, false, offsetMin);

  // Mediodía solar (chatzot)
  const chatzot = solarNoonUTC(dateObj, lon, offsetMin);

  // Alot HaShachar 16.1° (alba a 16.1° depresión)
  const alot16_1 = sunTimeUTC(dateObj, lat, lon, ZENITH_16_1, true, offsetMin);

  // Misheyakir 11.5° (reconocer a un amigo, hora de tfilín)
  const misheyakir11_5 = sunTimeUTC(dateObj, lat, lon, ZENITH_11_5, true, offsetMin);

  // Tzet 8.5° (3 estrellas medianas)
  const tzet8_5 = sunTimeUTC(dateObj, lat, lon, ZENITH_8_5, false, offsetMin);

  // Para alot72 y tzet72 (72 minutos fijos), necesitamos sunrise/sunset primero
  // Si no hay sunrise/sunset (polar), estos serán null
  let alot72 = null;
  let tzet72 = null;

  if (sunrise) {
    alot72 = new Date(sunrise.getTime() - 72 * 60 * 1000);
  }
  if (sunset) {
    tzet72 = new Date(sunset.getTime() + 72 * 60 * 1000);
  }

  // --- Definición de "día halájico" según cada escuela ---

  // GRA / Baal HaTania: día = sunrise → sunset
  const graDayStart = sunrise;
  const graDayEnd = sunset;

  // MGA: día = alot72 → tzet72 (por defecto) O alot16_1 → tzet16_1 (opción)
  let mgaDayStart, mgaDayEnd;
  if (use16_1ForMGA) {
    mgaDayStart = alot16_1;
    // tzet16_1 = 16.1° después de sunset
    mgaDayEnd = sunTimeUTC(dateObj, lat, lon, ZENITH_16_1, false, offsetMin);
  } else {
    mgaDayStart = alot72;
    mgaDayEnd = tzet72;
  }

  // --- Cálculo de horas proporcionales (sha'ah zmanit) ---
  // sha'ah zmanit = (fin_día - inicio_día) / 12  (en milisegundos)
  const shaahZmanitGRA = (graDayStart && graDayEnd)
    ? (graDayEnd.getTime() - graDayStart.getTime()) / 12
    : null;

  const shaahZmanitMGA = (mgaDayStart && mgaDayEnd)
    ? (mgaDayEnd.getTime() - mgaDayStart.getTime()) / 12
    : null;

  // --- Función auxiliar para calcular zmanim basados en horas proporcionales ---
  /**
   * Calcula un zman que está N horas proporcionales después del inicio del día.
   * @param {Date|null} dayStart - Inicio del día halájico
   * @param {number|null} shaahMs - Duración de una hora proporcional en ms
   * @param {number} hours - Número de horas proporcionales (puede ser fraccionario, ej. 3 para sof zman Shmá)
   * @returns {Date|null}
   */
  function addPropHours(dayStart, shaahMs, hours) {
    if (!dayStart || !shaahMs) return null;
    return new Date(dayStart.getTime() + hours * shaahMs);
  }

  // --- Zmanim GRA (día = sunrise → sunset) ---
  // Sof zman Kriat Shmá GRA = 3 horas proporcionales después de sunrise
  const sofZmanShmaGRA = addPropHours(graDayStart, shaahZmanitGRA, 3);

  // Sof zman Tfilá GRA = 4 horas proporcionales después de sunrise
  const sofZmanTfilaGRA = addPropHours(graDayStart, shaahZmanitGRA, 4);

  // Minjá Guedolá GRA = 6.5 horas después de sunrise (mediodía + 0.5 hora)
  const minchaGedolaGRA = addPropHours(graDayStart, shaahZmanitGRA, 6.5);

  // Minjá Ketana GRA = 9.5 horas después de sunrise
  const minchaKetanaGRA = addPropHours(graDayStart, shaahZmanitGRA, 9.5);

  // Plag HaMinjá GRA = 10.75 horas después de sunrise (1.25 horas antes de sunset)
  const plagHaMinchaGRA = addPropHours(graDayStart, shaahZmanitGRA, 10.75);

  // --- Zmanim MGA (día = alot72 → tzet72 o alot16_1 → tzet16_1) ---
  // Sof zman Kriat Shmá MGA = 3 horas proporcionales después de alot
  const sofZmanShmaMGA = addPropHours(mgaDayStart, shaahZmanitMGA, 3);

  // Sof zman Tfilá MGA = 4 horas proporcionales después de alot
  const sofZmanTfilaMGA = addPropHours(mgaDayStart, shaahZmanitMGA, 4);

  // Minjá Guedolá MGA = 6.5 horas después de alot
  const minchaGedolaMGA = addPropHours(mgaDayStart, shaahZmanitMGA, 6.5);

  // Minjá Ketana MGA = 9.5 horas después de alot
  const minchaKetanaMGA = addPropHours(mgaDayStart, shaahZmanitMGA, 9.5);

  // Plag HaMinjá MGA = 10.75 horas después de alot
  const plagHaMinchaMGA = addPropHours(mgaDayStart, shaahZmanitMGA, 10.75);

  // --- Devolver objeto completo ---
  return {
    // Eventos base
    alot16_1,
    alot72,
    misheyakir11_5,
    sunrise,
    sunset,
    chatzot,
    tzet8_5,
    tzet72,

    // GRA (Baal HaTania)
    sofZmanShmaGRA,
    sofZmanTfilaGRA,
    minchaGedola: minchaGedolaGRA,      // alias principal
    minchaGedolaGRA,
    minchaKetana: minchaKetanaGRA,      // alias principal
    minchaKetanaGRA,
    plagHaMincha: plagHaMinchaGRA,      // alias principal
    plagHaMinchaGRA,

    // MGA
    sofZmanShmaMGA,
    sofZmanTfilaMGA,
    minchaGedolaMGA,
    minchaKetanaMGA,
    plagHaMinchaMGA,

    // Horas proporcionales (milisegundos)
    shaahZmanitGRA,
    shaahZmanitMGA,

    // Metadatos para debugging
    _graDayStart: graDayStart,
    _graDayEnd: graDayEnd,
    _mgaDayStart: mgaDayStart,
    _mgaDayEnd: mgaDayEnd
  };
}

/**
 * Calcula la hora proporcional actual.
 *
 * @param {Date} now - Momento actual (Date UTC)
 * @param {Date} dayStart - Inicio del día halájico (Date UTC)
 * @param {Date} dayEnd - Fin del día halájico (Date UTC)
 * @param {Date} nextDayStart - Inicio del siguiente día halájico (Date UTC, para la noche)
 * @returns {Object} { isDay, hour, minute, fraction, shaahMs }
 *   - isDay: true si es de día (entre dayStart y dayEnd), false si es de noche
 *   - hour: hora proporcional 1..12
 *   - minute: minuto proporcional 0..59 (1/60 de hora proporcional)
 *   - fraction: fracción del día/noche transcurrida (0..1)
 *   - shaahMs: duración de una hora proporcional en milisegundos
 */
export function proportionalTime(now, dayStart, dayEnd, nextDayStart) {
  const nowMs = now.getTime();
  const dayStartMs = dayStart.getTime();
  const dayEndMs = dayEnd.getTime();
  const nextDayStartMs = nextDayStart.getTime();

  let isDay, periodStartMs, periodEndMs, shaahMs;

  if (nowMs >= dayStartMs && nowMs < dayEndMs) {
    // Es de día
    isDay = true;
    periodStartMs = dayStartMs;
    periodEndMs = dayEndMs;
  } else {
    // Es de noche (entre sunset y próximo sunrise)
    isDay = false;
    periodStartMs = dayEndMs;
    periodEndMs = nextDayStartMs;
  }

  shaahMs = (periodEndMs - periodStartMs) / 12;

  // Fracción del período transcurrida (0..1)
  const elapsed = nowMs - periodStartMs;
  const total = periodEndMs - periodStartMs;
  const fraction = Math.max(0, Math.min(1, elapsed / total));

  // Hora proporcional (1..12)
  // Convención: hora 1 empieza en periodStart; fin de hora 6 = mediodía; fin de hora 12 = periodEnd.
  // En bordes exactos (minuto 0), la hora indicada es la que ACABA de terminar.
  // Usamos ceil: hour = ceil(fraction * 12), con casos especiales fraction=0 -> 1, fraction=1 -> 12.
  const hourFloat = fraction * 12;
  let hour = Math.ceil(hourFloat);
  if (hour === 0) hour = 1;           // fraction = 0 (inicio del período)
  if (hour > 12) hour = 12;           // fraction = 1 (fin del período)

  // Minuto dentro de la hora actual (0..59)
  // La hora actual empezó en (hour-1)/12 y termina en hour/12
  const hourStartFraction = (hour - 1) / 12;
  const minuteFloat = (fraction - hourStartFraction) * 12 * 60; // 0..60
  // Redondear a 10 decimales para evitar errores de punto flotante en bordes exactos
  const minuteRounded = Math.round(minuteFloat * 1e10) / 1e10;
  let minute = Math.floor(minuteRounded);
  if (minute === 60) minute = 0;      // En el borde exacto, minuto = 0

  return {
    isDay,
    hour,
    minute,
    fraction,
    shaahMs
  };
}

/**
 * Encendido de velas de Shabat: minutos antes del sunset.
 * Por defecto 18 min (comunidad ashkenazí estándar).
 * Jerusalén: 40 min (configurable).
 *
 * @param {Date} sunset - Sunset (Date UTC)
 * @param {number} [minutesBefore=18] - Minutos antes del sunset
 * @returns {Date|null} Momento de encendido (Date UTC) o null si sunset es null
 */
export function candleLighting(sunset, minutesBefore = 18) {
  if (!sunset) return null;
  return new Date(sunset.getTime() - minutesBefore * 60 * 1000);
}

/**
 * Havdalá: salida de Shabat.
 * Por defecto: tzet 8.5° (3 estrellas medianas).
 * Opcional: tzet 72 min (Rabenu Tam).
 *
 * @param {Date} tzet - tzet8_5 o tzet72 (Date UTC)
 * @returns {Date|null} Momento de havdalá (Date UTC) o null si tzet es null
 */
export function havdalah(tzet) {
  if (!tzet) return null;
  return new Date(tzet.getTime()); // Havdalá = tzet (sin minutos extra)
}

/**
 * Constantes de cenit re-exportadas desde astro.js para conveniencia.
 * Ver astro.js para la documentación completa.
 * Ya se importan al inicio del archivo y están disponibles en el objeto ZENITH.
 */