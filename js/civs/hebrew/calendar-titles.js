/**
 * js/civs/hebrew/calendar-titles.js
 * Títulos cruzados del calendario doble: el panel gregoriano nombra el o los
 * meses hebreos que abarca su grilla, y el hebreo nombra los meses gregorianos.
 * Sin DOM: se puede probar con node --test.
 *
 * Convención: mes gregoriano 1–12; mes hebreo religioso (Nisán=1 … Adar=12,
 * en bisiesto Adar I=12 y Adar II=13). El año hebreo cambia en Tishrei.
 */
import {
  hebrewFromGregorian, gregorianFromHebrew, isLeapYear, daysInMonth,
  monthName, hebrewYearGematria,
} from '../../core/hebcal.js';

const LOCALE = { es: 'es', en: 'en', he: 'he' };
const loc = (lang) => LOCALE[lang] || 'es';

/** Mes siguiente en numeración religiosa; el año incrementa al pasar de Elul (6) a Tishrei (7). */
export function nextHebrewMonth(year, month) {
  if (month === 6) return { year: year + 1, month: 7 };
  const last = isLeapYear(year) ? 13 : 12;
  if (month === last) return { year, month: 1 };
  return { year, month: month + 1 };
}

function daysInGregorianMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function cmpGreg(a, b) {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

/**
 * Meses hebreos (en orden) que caen total o parcialmente en el mes gregoriano dado.
 * @returns {{year:number, month:number, leap:boolean, nameEs:string, nameEn:string, nameHe:string, yearHe:string}[]}
 */
export function hebrewMonthsInGregorian(year, month) {
  const lastDay = daysInGregorianMonth(year, month);
  const lastG = { year, month, day: lastDay };
  const out = [];
  let h = hebrewFromGregorian({ year, month, day: 1 });
  for (;;) {
    out.push(describeHebrew(h.year, h.month));
    const next = nextHebrewMonth(h.year, h.month);
    const start = gregorianFromHebrew(next.year, next.month, 1);
    if (cmpGreg(start, lastG) > 0) break;
    h = { year: next.year, month: next.month };
  }
  return out;
}

/**
 * Meses gregorianos (en orden) que caen total o parcialmente en el mes hebreo dado.
 * @returns {{year:number, month:number}[]}
 */
export function gregorianMonthsInHebrew(hy, hm) {
  const dim = daysInMonth(hy, hm);
  const a = gregorianFromHebrew(hy, hm, 1);
  const b = gregorianFromHebrew(hy, hm, dim);
  const out = [{ year: a.year, month: a.month }];
  if (b.year !== a.year || b.month !== a.month) {
    // A lo sumo tres (mes hebreo de 29–30 días que empieza el 31 de un mes de 31 y atraviesa febrero).
    let y = a.year, m = a.month;
    while (y !== b.year || m !== b.month) {
      m += 1; if (m > 12) { m = 1; y += 1; }
      out.push({ year: y, month: m });
    }
  }
  return out;
}

export function describeHebrew(year, month) {
  const leap = isLeapYear(year);
  return {
    year, month, leap,
    nameEs: monthName(month, 'es', leap),
    nameEn: monthName(month, 'en', leap),
    nameHe: monthName(month, 'he', leap),
    yearHe: hebrewYearGematria(year),
  };
}

/** Nombre largo del mes gregoriano, con o sin año. Es: «diciembre» / «diciembre de 2026». */
export function gregorianMonthLabel(year, month, lang = 'es', { withYear = true } = {}) {
  const d = new Date(Date.UTC(year, month - 1, 1));
  if (withYear) return d.toLocaleDateString(loc(lang), { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return d.toLocaleDateString(loc(lang), { month: 'long', timeZone: 'UTC' });
}

function latinName(h, lang) { return lang === 'en' ? h.nameEn : h.nameEs; }

/**
 * Rango hebreo en transliteración y en hebreo.
 * Mismo año: «Kislev–Tevet 5787» / «כִּסְלֵו–טֵבֵת תשפ״ז».
 * Cruce de Rosh Hashaná: «Elul 5786–Tishrei 5787» / «אֱלוּל תשפ״ו–תִּשְׁרֵי תשפ״ז».
 */
export function formatHebrewRange(months, lang = 'es') {
  if (!months.length) return { latin: '', he: '' };
  const sameYear = months.every((m) => m.year === months[0].year);
  if (sameYear) {
    const latin = months.map((m) => latinName(m, lang)).join('–') + ' ' + months[0].year;
    const he = months.map((m) => m.nameHe).join('–') + ' ' + months[0].yearHe;
    return { latin, he };
  }
  const latin = months.map((m) => `${latinName(m, lang)} ${m.year}`).join('–');
  const he = months.map((m) => `${m.nameHe} ${m.yearHe}`).join('–');
  return { latin, he };
}

/**
 * Rango gregoriano: «diciembre 2026», «noviembre–diciembre 2026» o «diciembre 2026 – enero 2027».
 */
export function formatGregorianRange(months, lang = 'es') {
  if (!months.length) return '';
  if (months.length === 1) {
    const n = gregorianMonthLabel(months[0].year, months[0].month, lang, { withYear: false });
    return `${n} ${months[0].year}`;
  }
  const sameYear = months.every((m) => m.year === months[0].year);
  if (sameYear) {
    const names = months.map((m) => gregorianMonthLabel(m.year, m.month, lang, { withYear: false }));
    return `${names.join('–')} ${months[0].year}`;
  }
  return months.map((m) => {
    const n = gregorianMonthLabel(m.year, m.month, lang, { withYear: false });
    return `${n} ${m.year}`;
  }).join(' – ');
}

/**
 * Título del panel gregoriano y de la barra de navegación (el mes navegado es gregoriano).
 * @param {number} year  @param {number} month 1–12  @param {string} lang
 */
export function gregorianPanelTitle(year, month, lang = 'es') {
  const months = hebrewMonthsInGregorian(year, month);
  const range = formatHebrewRange(months, lang);
  const primary = gregorianMonthLabel(year, month, lang, { withYear: true });
  return {
    primary,
    rangeLatin: range.latin,
    rangeHe: range.he,
    aria: `${primary}. ${range.latin}`,
    months,
  };
}

/**
 * Título del panel hebreo (el mes mostrado es el que contiene el día 1 del mes gregoriano navegado).
 * @param {number} hy  @param {number} hm  @param {string} lang
 */
export function hebrewPanelTitle(hy, hm, lang = 'es') {
  const h = describeHebrew(hy, hm);
  const gMonths = gregorianMonthsInHebrew(hy, hm);
  const rangeG = formatGregorianRange(gMonths, lang);
  const latin = `${latinName(h, lang)} ${h.year}`;
  const he = `${h.nameHe} ${h.yearHe}`;
  return {
    primaryLatin: latin,
    primaryHe: he,
    rangeGregorian: rangeG,
    aria: `${latin}. ${rangeG}`,
    hebrew: h,
    months: gMonths,
  };
}

/** Fragmento HTML seguro (los nombres salen de listas fijas) con lang="he" en lo hebreo. */
export function hebrewRangeHtml(rangeHe) {
  return `<span lang="he" dir="ltr">${rangeHe}</span>`;
}
