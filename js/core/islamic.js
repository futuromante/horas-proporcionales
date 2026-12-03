/**
 * js/core/islamic.js
 * Horas desiguales islámicas (al-sāʿāt al-zamāniyya) y horarios de oración (ṣalāt).
 * Definiciones de PrayTimes.org (las mismas que usa la API de Aladhan):
 *   Fajr / Isha: sol a α / β bajo el horizonte; Umm al-Qura: Isha = Maghrib + 90 min (120 en Ramadán).
 *   Salida / puesta (Maghrib): −0,833°.  Dhuhr: mediodía solar.  Asr: sombra = t·objeto + sombra del mediodía.
 *   Altas latitudes: «basado en el ángulo» (Aladhan latitudeAdjustmentMethod=3): Fajr no antes de
 *   salida − (α/60)·noche, Isha no después de puesta + (β/60)·noche.
 * Cálculo astronómico: js/core/astro.js (NOAA/Meeus), longitud ESTE positiva.
 * Calendario hijri tabular (aritmético, ciclo de 30 años).
 */

import { sunTimeUTC, solarNoonUTC, solarDeclination, julianCentury, julianDay } from './astro.js';
import { cycleAt, unequalUnit, unitMs, visibleDayBounds } from './temporal.js';
import { addDays } from './time.js';
import { fixedFromGregorian } from './hebcal.js';

const D2R = Math.PI / 180, R2D = 180 / Math.PI;

/** Métodos de cálculo (ángulos de depresión en grados; ishaMin = minutos fijos tras Maghrib). */
export const METHODS = {
  MWL: { name: 'Muslim World League', fajr: 18, isha: 17 },
  ISNA: { name: 'Islamic Society of North America (ISNA)', fajr: 15, isha: 15 },
  Egyptian: { name: 'Egyptian General Authority of Survey', fajr: 19.5, isha: 17.5 },
  UmmAlQura: { name: 'Umm al-Qura (Makkah)', fajr: 18.5, ishaMin: 90, ishaMinRamadan: 120 },
};

function declAt(date) {
  const jd = julianDay({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), hour: date.getUTCHours(), minute: date.getUTCMinutes(), second: date.getUTCSeconds() });
  return solarDeclination(julianCentury(jd));
}

/**
 * Horarios de oración de un día civil.
 * @param {{year,month,day}} ymd fecha civil local
 * @param {number} lat  @param {number} lon (este +)  @param {number} offsetMin (UTC+ positivo)
 * @param {{method?:string, asr?:'shafii'|'hanafi', ramadan?:boolean, highLat?:'angle'|'none'}} opts
 * @returns {{fajr,sunrise,dhuhr,asr,maghrib,isha,midnight}} Date o null
 */
export function prayerTimes(ymd, lat, lon, offsetMin, opts = {}) {
  const { method = 'MWL', asr: asrSchool = 'shafii', ramadan = false, highLat = 'angle' } = opts;
  const M = METHODS[method];
  if (!M) throw new Error(`prayerTimes: método desconocido '${method}'`);
  const t = (z, rising) => sunTimeUTC(ymd, lat, lon, z, rising, offsetMin);

  const sunrise = t(90.833, true);
  const sunset = t(90.833, false);
  const dhuhr = solarNoonUTC(ymd, lon, offsetMin);
  let fajr = t(90 + M.fajr, true);

  // Asr: altura a la que la sombra = factor·objeto + sombra del mediodía
  let asr = null;
  if (dhuhr) {
    const factor = asrSchool === 'hanafi' ? 2 : 1;
    const decl = declAt(dhuhr);
    const alt = Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
    asr = t(90 - alt, false);
  }

  let isha;
  if (M.ishaMin != null) isha = sunset ? new Date(sunset.getTime() + (ramadan ? M.ishaMinRamadan : M.ishaMin) * 60000) : null;
  else isha = t(90 + M.isha, false);

  // Noche: puesta de hoy → salida de mañana
  const tmr = addDays(ymd, 1);
  const sunriseTomorrow = sunTimeUTC(tmr, lat, lon, 90.833, true, offsetMin);
  const yest = addDays(ymd, -1);
  const sunsetYesterday = sunTimeUTC(yest, lat, lon, 90.833, false, offsetMin);

  if (highLat === 'angle') {
    // Fajr pertenece a la noche anterior (puesta de ayer → salida de hoy)
    if (sunrise && sunsetYesterday) {
      const night = sunrise - sunsetYesterday, portion = (M.fajr / 60) * night;
      if (!fajr || sunrise - fajr > portion) fajr = new Date(sunrise.getTime() - portion);
    }
    if (M.ishaMin == null && sunset && sunriseTomorrow) {
      const night = sunriseTomorrow - sunset, portion = (M.isha / 60) * night;
      if (!isha || isha - sunset > portion) isha = new Date(sunset.getTime() + portion);
    }
  }
  const midnight = sunset && sunriseTomorrow ? new Date((sunset.getTime() + sunriseTomorrow.getTime()) / 2) : null;
  return { fajr, sunrise, dhuhr, asr, maghrib: sunset, isha, midnight };
}

// ───────────────────────── Horas desiguales (zamāniyya) ─────────────────────────
export const ARABIC_ORDINALS = [
  'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة',
  'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة', 'الثانية عشرة'
];

/**
 * Hora desigual actual (1..12 del día —salida→puesta visibles— o de la noche).
 * @returns {{isDay, hour, hourArabic, within, fraction, unitMs, periodStart, periodEnd} | {polar}}
 */
export function zamaniyya(now, lat, lon, timeZone) {
  const r = cycleAt(now, lat, lon, timeZone, visibleDayBounds());
  if (r.polar) return { polar: r.polar };
  const { index: hour, within } = unequalUnit(r.fraction, 12);
  return { isDay: r.isDay, hour, hourArabic: ARABIC_ORDINALS[hour - 1], within, fraction: r.fraction, unitMs: unitMs(r.periodStart, r.periodEnd, 12), periodStart: r.periodStart, periodEnd: r.periodEnd };
}

// ───────────────────────── Calendario Hijri Tabular (aritmético) ─────────────────────────
// Ciclo de 30 años: años bisiestos = 2,5,7,10,13,16,18,21,24,26,29
const HIJRI_LEAP_YEARS = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
const HIJRI_EPOCH_RD = 227015; // RD de 16 julio 622 CE (juliano) = 1 Muharram 1 AH

export const HIJRI_MONTHS = [
  { translit: 'Muḥarram',      arabic: 'مُحَرَّم' },
  { translit: 'Ṣafar',         arabic: 'صَفَر' },
  { translit: 'Rabīʿ al-awwal', arabic: 'رَبِيع ٱلْأَوَّل' },
  { translit: 'Rabīʿ al-thānī', arabic: 'رَبِيع ٱلثَّانِي' },
  { translit: 'Jumādā al-ūlā',  arabic: 'جُمَادَىٰ ٱلْأُولَىٰ' },
  { translit: 'Jumādā al-ākhira', arabic: 'جُمَادَىٰ ٱلْآخِرَة' },
  { translit: 'Rajab',         arabic: 'رَجَب' },
  { translit: 'Shaʿbān',       arabic: 'شَعْبَان' },
  { translit: 'Ramaḍān',       arabic: 'رَمَضَان' },
  { translit: 'Shawwāl',       arabic: 'شَوَّال' },
  { translit: 'Dhū al-Qaʿda',  arabic: 'ذُو ٱلْقَعْدَة' },
  { translit: 'Dhū al-Ḥijja',  arabic: 'ذُو ٱلْحِجَّة' }
];

/**
 * Convierte fecha gregoriana a hijri tabular (civil, aritmético).
 * Época: 16 julio 622 CE (juliano) = RD 227015 = 1 Muharram 1 AH.
 * Ciclo de 30 años con 11 años bisiestos (355 días en lugar de 354).
 * ADVERTENCIA: Puede diferir 1-2 días del calendario oficial (avistamiento / Umm al-Qura).
 *
 * @param {number} year - Año gregoriano
 * @param {number} month - Mes 1-12
 * @param {number} day - Día 1-31
 * @returns {Object} {year, month, day} hijri
 */
export function hijriFromGregorian(year, month, day) {
  // RD del día gregoriano
  const rd = fixedFromGregorian(year, month, day);

  // Días desde la época hijri
  const daysSinceEpoch = rd - HIJRI_EPOCH_RD;
  if (daysSinceEpoch < 0) throw new Error('hijriFromGregorian: fecha anterior a la Hégira');

  // Ciclos de 30 años = 10631 días (354*30 + 11)
  const daysPerCycle = 10631;
  const cycles = Math.floor(daysSinceEpoch / daysPerCycle);
  const dayOfCycle = daysSinceEpoch % daysPerCycle;

  // Año dentro del ciclo (0-29)
  let yearInCycle = 0;
  let dayOfYear = dayOfCycle;
  for (let y = 1; y <= 30; y++) {
    const isLeap = HIJRI_LEAP_YEARS.has(y);
    const yearLength = isLeap ? 355 : 354;
    if (dayOfYear < yearLength) {
      yearInCycle = y - 1; // 0-based
      break;
    }
    dayOfYear -= yearLength;
  }

  const hy = cycles * 30 + yearInCycle + 1; // Año hijri (1-based)
  const isLeapYear = HIJRI_LEAP_YEARS.has((hy - 1) % 30 + 1);

  // Mes y día dentro del año
  // Meses alternan 30/29 empezando con 30 (Muharram), excepto último mes en año bisiesto = 30
  let hm = 1;
  let hd = dayOfYear + 1; // 1-based
  for (let m = 1; m <= 12; m++) {
    let monthLen = (m % 2 === 1) ? 30 : 29; // impares 30, pares 29
    if (m === 12 && isLeapYear) monthLen = 30; // Dhū al-Ḥijja en año bisiesto
    if (hd <= monthLen) {
      hm = m;
      break;
    }
    hd -= monthLen;
  }

  return { year: hy, month: hm, day: hd };
}

/**
 * Formatea fecha hijri en string.
 * @param {Object} h - {year, month, day}
 * @param {string} lang - 'translit' | 'arabic'
 * @returns {string}
 */
export function formatHijri(h, lang = 'translit') {
  const m = HIJRI_MONTHS[h.month - 1];
  const monthName = lang === 'arabic' ? m.arabic : m.translit;
  return `${h.day} ${monthName} ${h.year} AH`;
}