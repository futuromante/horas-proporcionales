/**
 * js/core/japanese.js
 * Sistema Edo (futeijihō 不定時法): 6 toki diurnos + 6 nocturnos.
 * Límites: ake-mutsu (alba) y kure-mutsu (crepúsculo).
 * Modos: 'kansei' (sol a 7°21′40″ bajo horizonte) y 'jokyo' (salida/puesta visible ±36 min).
 *
 * TOKI (en orden desde el alba): 6 diurnos, 6 nocturnos.
 * Campanadas (bell): 6→5→4→9→8→7 (día), 6→5→4→9→8→7 (noche).
 * Al mediodía true (mitad de ake-mutsu a kure-mutsu) empieza 午 (bell 9).
 *
 * Convenciones:
 * - Longitud: ESTE positivo.
 * - offsetMin: minutos UTC (UTC+ = positivo).
 * - Todas las funciones puras.
 */

import { sunTimeUTC, solarNoonUTC } from './astro.js';
import { cycleAt, unequalUnit, unitMs } from './temporal.js';

// ───────────────────────── Constantes Kansei ─────────────────────────
/**
 * Depresión del sol para ake-mutsu / kure-mutsu en calendario Kansei/Tenpō:
 * 7° 21′ 40″ = 7 + 21/60 + 40/3600 grados.
 * Cenit = 90° + depresión.
 */
export const KANSEI_DEPRESSION_DEG = 7 + 21/60 + 40/3600; // 7.361111...
export const KANSEI_ZENITH = 90 + KANSEI_DEPRESSION_DEG;    // 97.361111...

// ───────────────────────── TOKI (12 ramas, orden desde el alba) ─────────────────────────
export const TOKI = [
  { branch: '卯', romaji: 'u',   es: 'Conejo',    en: 'Rabbit',   bell: 6 },
  { branch: '辰', romaji: 'tatsu', es: 'Dragón',    en: 'Dragon',   bell: 5 },
  { branch: '巳', romaji: 'mi',   es: 'Serpiente', en: 'Snake',    bell: 4 },
  { branch: '午', romaji: 'uma',  es: 'Caballo',   en: 'Horse',    bell: 9 },
  { branch: '未', romaji: 'hitsuji', es: 'Cabra',  en: 'Goat',     bell: 8 },
  { branch: '申', romaji: 'saru', es: 'Mono',      en: 'Monkey',   bell: 7 },
  { branch: '酉', romaji: 'tori', es: 'Gallo',     en: 'Rooster',  bell: 6 },
  { branch: '戌', romaji: 'inu',  es: 'Perro',     en: 'Dog',      bell: 5 },
  { branch: '亥', romaji: 'i',    es: 'Jabalí',    en: 'Boar',     bell: 4 },
  { branch: '子', romaji: 'ne',   es: 'Rata',      en: 'Rat',      bell: 9 },
  { branch: '丑', romaji: 'ushi', es: 'Buey',      en: 'Ox',       bell: 8 },
  { branch: '寅', romaji: 'tora', es: 'Tigre',     en: 'Tiger',    bell: 7 }
];

export const BELL_NAMES = {
  6: '六つ (mutsu)',
  5: '五つ (itsutsu)',
  4: '四つ (yotsu)',
  9: '九つ (kokonotsu)',
  8: '八つ (yatsu)',
  7: '七つ (nanatsu)'
};

/**
 * Calcula los límites ake-mutsu y kure-mutsu para un día civil.
 *
 * @param {Object} date - {year,month,day} fecha civil local
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {number} offsetMin - Offset zona horaria en minutos
 * @param {string} mode - 'kansei' (default) o 'jokyo'
 * @returns {Object} {akeMutsu: Date|null, kureMutsu: Date|null, solarNoon: Date|null}
 */
export function edoBounds({ year, month, day }, lat, lon, offsetMin, mode = 'kansei') {
  const dateObj = { year, month, day };

  if (mode === 'kansei') {
    // Kansei: centro del sol a 7°21′40″ bajo el horizonte (cenit 97.361111°)
    const akeMutsu = sunTimeUTC(dateObj, lat, lon, KANSEI_ZENITH, true, offsetMin);
    const kureMutsu = sunTimeUTC(dateObj, lat, lon, KANSEI_ZENITH, false, offsetMin);
    const solarNoon = solarNoonUTC(dateObj, lon, offsetMin);
    return { akeMutsu, kureMutsu, solarNoon };
  }

  if (mode === 'jokyo') {
    // Jōkyō: alba = salida visible - 36 min, crepúsculo = puesta visible + 36 min
    // 2.5 koku = 36 min (1 día = 100 koku = 1440 min → 1 koku = 14.4 min)
    const sunrise = sunTimeUTC(dateObj, lat, lon, 90.833, true, offsetMin);
    const sunset = sunTimeUTC(dateObj, lat, lon, 90.833, false, offsetMin);
    const solarNoon = solarNoonUTC(dateObj, lon, offsetMin);

    const akeMutsu = sunrise ? new Date(sunrise.getTime() - 36 * 60 * 1000) : null;
    const kureMutsu = sunset ? new Date(sunset.getTime() + 36 * 60 * 1000) : null;

    return { akeMutsu, kureMutsu, solarNoon };
  }

  throw new Error(`edoBounds: modo desconocido '${mode}'`);
}

/**
 * boundsFn para cycleAt usando ake-mutsu / kure-mutsu.
 */
function edoBoundsFn(mode = 'kansei') {
  return ({ year, month, day }, lat, lon, offsetMin) => {
    const { akeMutsu, kureMutsu } = edoBounds({ year, month, day }, lat, lon, offsetMin, mode);
    return { start: akeMutsu, end: kureMutsu };
  };
}

/**
 * Calcula el toki actual para un instante dado.
 *
 * @param {Date} now - Instante UTC
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA
 * @param {string} mode - 'kansei' o 'jokyo'
 * @returns {Object}
 *   - isDay: true= día (entre ake-mutsu y kure-mutsu), false= noche
 *   - tokiIndex: 0..11 (índice en TOKI array)
 *   - toki: objeto TOKI actual
 *   - bell: número de campanadas (6,5,4,9,8,7)
 *   - half: true si within ≥ 0.5 (se lee "… y media", ej. 六つ半)
 *   - within: 0..1 fracción dentro del toki actual
 *   - fraction: 0..1 fracción dentro del período diurno/nocturno completo
 *   - unitMs: ms por toki (1/6 del período diurno o nocturno)
 *   - label: string legible ej. 'día · 午 (uma, Caballo) · 九つ'
 *   - polar: 'day'|'night' si caso polar
 */
export function edoTime(now, lat, lon, timeZone, mode = 'kansei') {
  const result = cycleAt(now, lat, lon, timeZone, edoBoundsFn(mode));

  if (result.polar) {
    return { polar: result.polar };
  }

  const { isDay, fraction, periodStart, periodEnd } = result;
  // Período diurno/nocturno se divide en 6 toki cada uno
  const tokiMs = unitMs(periodStart, periodEnd, 6);
  const { index: tokiIndex0, within } = unequalUnit(fraction, 6);
  // tokiIndex0 es 1..6 dentro del período; convertir a 0..11 global
  const tokiIndex = isDay ? (tokiIndex0 - 1) : (tokiIndex0 - 1 + 6);
  const toki = TOKI[tokiIndex];
  const bell = toki.bell;
  const half = within >= 0.5;

  const periodLabel = isDay ? 'día' : 'noche';
  const bellLabel = BELL_NAMES[bell];
  const halfSuffix = half ? '半' : '';
  const label = `${periodLabel} · ${toki.branch} (${toki.romaji}, ${toki.es}) · ${bellLabel}${halfSuffix}`;

  return {
    isDay,
    tokiIndex,
    toki,
    bell,
    half,
    within,
    fraction,
    unitMs: tokiMs,
    label
  };
}

/**
 * Verifica que en el mediodía true (mitad de ake-mutsu a kure-mutsu) el toki es 午 (bell 9).
 * Útil para tests.
 *
 * @param {Object} date - {year,month,day}
 * @param {number} lat
 * @param {number} lon
 * @param {number} offsetMin
 * @param {string} mode
 * @returns {Object} {solarNoon: Date, tokiAtNoon: Object, isUma: boolean}
 */
export function verifyNoonIsUma({ year, month, day }, lat, lon, offsetMin, mode = 'kansei') {
  const { akeMutsu, kureMutsu, solarNoon } = edoBounds({ year, month, day }, lat, lon, offsetMin, mode);
  if (!akeMutsu || !kureMutsu || !solarNoon) {
    return { solarNoon, tokiAtNoon: null, isUma: false, polar: true };
  }
  // Mediodía true del intervalo ake→kure
  const trueNoon = new Date((akeMutsu.getTime() + kureMutsu.getTime()) / 2);
  const tokiAtNoon = edoTime(trueNoon, lat, lon, 'UTC', mode); // UTC para evitar DST
  const isUma = tokiAtNoon.tokiIndex === 3 && tokiAtNoon.bell === 9; // 午 es índice 3, bell 9
  return { solarNoon: trueNoon, tokiAtNoon, isUma };
}