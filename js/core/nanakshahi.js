/**
 * js/core/nanakshahi.js — calendario Nanakshahi ORIGINAL (Purewal, SGPC 2003).
 *
 * Módulo sin DOM, sin red y sin dependencias. Aritmética entera propia: no se
 * copió código de Reingold‑Dershowitz, de la gema Ruby `nanakshahi` ni de
 * ninguna otra librería; tampoco se usa Swiss Ephemeris.
 *
 * Hechos [F] de docs/reportes/fuentes/INFORME-fuentes-calendarios.md §2.4,
 * §4.3 y §8: propuesto por Pal Singh Purewal (1992), adoptado por la SGPC en
 * 1998 e implementado en 2003; época 1469 d. C.; año tropical de reglas fijas
 * con 5 meses de 31 días y 7 de 30; Phagun suma un día cuando el febrero de ese
 * período es bisiesto (gregoriano); cada fecha nanakshahi corresponde a una
 * fecha gregoriana fija.
 *
 * Convención derivada de los hechos del informe §4.3 y CONTRASTADA con una
 * segunda fuente: año = gregoriano − 1468 desde el 14 de marzo, y gregoriano
 * − 1469 antes de esa fecha; el año 1 es 1469. El día civil se toma a medianoche.
 * La contrasta Wikipedia, «Nanakshahi calendar»
 * (docs/reportes/fuentes/wp-Nanakshahi_calendar.wiki, línea 46: la regla del año
 * y su plantilla, que da 558 para 2026 desde el 14/3): oráculo de prueba, NO
 * bibliografía de la app. Ver docs/FUENTES-VERIFICADAS.md §11.
 *
 * Se implementa la versión ORIGINAL de 2003, no la modificada por la SGPC en
 * 2010. Los gurpurab que siguen la luna no se calculan acá: requieren un módulo
 * lunar que esta app no tiene (§2.4).
 *
 * Oráculo de prueba (NO bibliografía de la app):
 * docs/reportes/fuentes/wp-Nanakshahi_calendar.wiki, líneas ~43‑140: reglas de
 * 2003, tabla de meses y fechas fijas de los gurpurab.
 */

/** Un día en milisegundos (UTC, sin zonas horarias: fechas civiles). */
const DAY_MS = 86400000;

/**
 * Los doce meses del Nanakshahi original. `start` = [mes gregoriano, día]
 * verificados contra la tabla del informe §2.4 y del oráculo wiki (líneas 58‑80):
 * Chet 14/3, Vaisakh 14/4, Jeth 15/5, Harh 15/6, Sawan 16/7, Bhadon 16/8,
 * Assu 15/9, Katak 15/10, Maghar 14/11, Poh 14/12, Magh 13/1, Phagun 12/2.
 * El gurmukhi se tomó de la columna Punjabi de esa tabla; el informe solo
 * nombra explícitamente los cuatro primeros meses. El wiki escribe «Kattak»,
 * «Magghar» y «Phaggan» donde acá se usa «Katak», «Maghar» y «Phagun»: no hay
 * discrepancia en los inicios ni en los cuatro nombres que el informe da, y la
 * regla de fechas fijas del informe (Singh et al. 2020) prevalece. Ver
 * docs/FUENTES-VERIFICADAS.md §11.
 */
export const MONTHS = [
  { name: 'Chet', gurmukhi: 'ਚੇਤ', start: [3, 14] },
  { name: 'Vaisakh', gurmukhi: 'ਵੈਸਾਖ', start: [4, 14] },
  { name: 'Jeth', gurmukhi: 'ਜੇਠ', start: [5, 15] },
  { name: 'Harh', gurmukhi: 'ਹਾੜ', start: [6, 15] },
  { name: 'Sawan', gurmukhi: 'ਸਾਵਣ', start: [7, 16] },
  { name: 'Bhadon', gurmukhi: 'ਭਾਦੋਂ', start: [8, 16] },
  { name: 'Assu', gurmukhi: 'ਅੱਸੂ', start: [9, 15] },
  { name: 'Katak', gurmukhi: 'ਕੱਤਕ', start: [10, 15] },
  { name: 'Maghar', gurmukhi: 'ਮੱਘਰ', start: [11, 14] },
  { name: 'Poh', gurmukhi: 'ਪੋਹ', start: [12, 14] },
  { name: 'Magh', gurmukhi: 'ਮਾਘ', start: [1, 13] },
  { name: 'Phagun', gurmukhi: 'ਫੱਗਣ', start: [2, 12] },
];

/** Año bisiesto del calendario gregoriano proléptico (regla moderna). */
const isGregorianLeap = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

/** Verifica una fecha civil gregoriana. */
function isGregorianDate(year, month, day) {
  if (!Number.isInteger(year) || year < 1 || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day)) return false;
  const max = [31, isGregorianLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return day >= 1 && day <= max;
}

/**
 * Largos de los 12 meses de un año nanakshahi. Phagun (índice 11) tiene 31
 * días si el febrero comprendido en ese año es bisiesto: el año nanakshahi
 * `y` empieza el 14/3 de `y + 1468` y termina el 13/3 de `y + 1469`, así que
 * el febrero que le corresponde es el de `y + 1469`.
 * @param {number} year - Año nanakshahi (1 = 1469 d. C.)
 * @returns {number[]} 12 longitudes en días
 */
export function monthLengths(year) {
  if (!Number.isInteger(year) || year < 1) throw new RangeError('Año nanakshahi inválido');
  const phagun = isGregorianLeap(year + 1469) ? 31 : 30;
  return MONTHS.map((_, i) => (i < 5 ? 31 : i === 11 ? phagun : 30));
}

/** Cantidad de días del año nanakshahi: 365, o 366 cuando Phagun tiene 31. */
export function daysInYear(year) {
  return monthLengths(year).reduce((a, b) => a + b, 0);
}

/**
 * Fecha gregoriana → Nanakshahi original.
 * @returns {{year:number, monthIndex:number, month:string, day:number}}
 */
export function nanakshahiFromGregorian(year, month, day) {
  if (!isGregorianDate(year, month, day)) throw new RangeError('Fecha gregoriana inválida');
  if (year < 1469 || (year === 1469 && (month < 3 || (month === 3 && day < 14)))) {
    throw new RangeError('Fecha anterior al año 1 Nanakshahi (14/3/1469)');
  }
  const fromChet = month > 3 || (month === 3 && day >= 14);
  const y = fromChet ? year - 1468 : year - 1469;
  const start = Date.UTC(y + 1468, 2, 14); // Chet 1 de ese año
  let n = Math.round((Date.UTC(year, month - 1, day) - start) / DAY_MS) + 1;
  const lengths = monthLengths(y);
  let monthIndex = 0;
  while (n > lengths[monthIndex]) { n -= lengths[monthIndex]; monthIndex++; }
  return { year: y, monthIndex, month: MONTHS[monthIndex].name, day: n };
}

/**
 * Nanakshahi original → fecha gregoriana.
 * @param {number} year - Año nanakshahi
 * @param {number} monthIndex - 0..11 (índice en MONTHS)
 * @param {number} day - Día del mes (1..largo del mes)
 * @returns {{year:number, month:number, day:number}}
 */
export function gregorianFromNanakshahi(year, monthIndex, day) {
  if (!Number.isInteger(year) || year < 1) throw new RangeError('Año nanakshahi inválido');
  if (!Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex >= MONTHS.length) throw new RangeError('Índice de mes inválido');
  const lengths = monthLengths(year);
  if (!Number.isInteger(day) || day < 1 || day > lengths[monthIndex]) throw new RangeError('Día nanakshahi inválido');
  let offset = day - 1;
  for (let i = 0; i < monthIndex; i++) offset += lengths[i];
  const d = new Date(Date.UTC(year + 1468, 2, 14) + offset * DAY_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
