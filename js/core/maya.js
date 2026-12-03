/**
 * js/core/maya.js — conversiones entre fechas gregorianas y calendario maya.
 *
 * Módulo sin DOM ni efecto lateral. Aritmética entera propia: las fórmulas de
 * JDN son la de Fliegel y Van Flandern (1968) para el calendario gregoriano
 * proléptico, y las de Tzolk'in/Haab se derivan de la fecha base [F] 4 Ajaw
 * 8 Kumk'u = JDN 584283 (correlación GMT). No se usa código de Calendrical
 * Calculations ni Swiss Ephemeris.
 *
 * Convención de la app: el día civil se toma a medianoche (no se calcula
 * salida/puesta del sol); las fuentes consultadas no precisan el instante en
 * que empezaba el día maya.
 *
 * Hechos [F] de docs/reportes/fuentes/INFORME-fuentes-calendarios.md §3.1 y §4.4:
 * Tzolk'in 260 (13 × 20), Haab 365 (18 × 20 + 5 de Wayeb'), Rueda Calendárica
 * 18980, Cuenta Larga 144000/7200/360/20/1, correlaciones 584283 y 584285.
 */

/** Correlaciones: constante = JDN de 0.0.0.0.0 (4 Ajaw 8 Kumk'u). GMT por defecto. */
export const CORRELATIONS = { GMT: 584283, THOMPSON: 584285 };

/** Nombres del Tzolk'in; Imix = 0, Ajaw = 19. Grafía moderna usual (apóstrofo ASCII). */
export const TZOLKIN_NAMES = ["Imix","Ik'","Ak'b'al","K'an","Chikchan","Kimi","Manik'","Lamat","Muluk","Ok","Chuwen","Eb'","B'en","Ix","Men","K'ib'","Kab'an","Etz'nab'","Kawak","Ajaw"];

/** Meses del Haab; 18 de 20 días y Wayeb' de 5. Grafía moderna usual. */
export const HAAB_MONTHS = ["Pop","Wo'","Sip","Sotz'","Sek","Xul","Yaxk'in","Mol","Ch'en","Yax","Sak'","Keh","Mak","K'ank'in","Muwan","Pax","K'ayab","Kumk'u","Wayeb'"];

/*
 * Las dos listas se contrastaron con la tabla de nombres de días y meses de
 * docs/reportes/fuentes/wp-Maya_calendar.wiki (ortografía moderna de la
 * Academia de Lenguas Mayas de Guatemala; ese archivo es un oráculo de prueba,
 * no una fuente citada en la app). El informe usa «Uayeb», grafía del s. XVI;
 * «Wayeb'» es la forma moderna. Ver docs/FUENTES-VERIFICADAS.md §9.
 */

/** Módulo matemático: el resto es positivo aunque n sea negativo. */
const mod = (n, m) => ((n % m) + m) % m;

/**
 * Fecha gregoriana proléptica → número de día juliano (entero).
 * Año astronómico: 3114 a. C. = -3113 (existe el año 0).
 * Fórmula de Fliegel y Van Flandern, reescrita acá con aritmética entera:
 * se traslada el comienzo del año a marzo (a = 0 para marzo…diciembre),
 * se cuenta desde 4800 a. C. y se resta la constante 32045.
 */
export function jdnFromGregorian(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

/** Inversa entera de la fórmula anterior: JDN → {year, month, day} astronómicos. */
export function gregorianFromJdn(jdn) {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

/** Cuenta Larga desde un JDN; days = jdn - corr. Antes de la base devuelve null. */
export function longCount(jdn, corr = CORRELATIONS.GMT) {
  if (!Number.isFinite(jdn)) return null;
  const days = jdn - corr;
  if (days < 0) return null;
  const baktun = Math.floor(days / 144000);
  const r1 = days - baktun * 144000;
  const katun = Math.floor(r1 / 7200);
  const r2 = r1 - katun * 7200;
  const tun = Math.floor(r2 / 360);
  const r3 = r2 - tun * 360;
  const winal = Math.floor(r3 / 20);
  const kin = r3 - winal * 20;
  return { baktun, katun, tun, winal, kin, days };
}

/** Cuenta Larga ([b,k,t,w,ki] o el objeto de longCount) → JDN. */
export function longCountToJdn(lc, corr = CORRELATIONS.GMT) {
  const [b, k, t, w, ki] = Array.isArray(lc) ? lc : [lc.baktun, lc.katun, lc.tun, lc.winal, lc.kin];
  return corr + b * 144000 + k * 7200 + t * 360 + w * 20 + ki;
}

/** "13.0.0.0.0"; acepta el objeto de longCount o un arreglo [b,k,t,w,ki]. */
export function formatLongCount(lc) {
  if (!lc) return '—';
  return (Array.isArray(lc) ? lc : [lc.baktun, lc.katun, lc.tun, lc.winal, lc.kin]).join('.');
}

/** Tzolk'in: 13 numerales y 20 nombres. Con n = jdn - corr. */
export function tzolkin(jdn, corr = CORRELATIONS.GMT) {
  const n = jdn - corr;
  const number = mod(n + 3, 13) + 1;
  const nameIndex = mod(n + 19, 20);
  return { number, nameIndex, name: TZOLKIN_NAMES[nameIndex] };
}

/** Haab: 18 meses de 20 días más Wayeb' de 5. Con n = jdn - corr. */
export function haab(jdn, corr = CORRELATIONS.GMT) {
  const n = jdn - corr;
  const pos = mod(n + 348, 365);
  const monthIndex = Math.floor(pos / 20);
  const day = pos % 20;
  return { day, monthIndex, month: HAAB_MONTHS[monthIndex] };
}

/** Rueda Calendárica: p. ej. "4 Ajaw 8 Kumk'u". */
export function calendarRound(jdn, corr = CORRELATIONS.GMT) {
  const t = tzolkin(jdn, corr), h = haab(jdn, corr);
  return `${t.number} ${t.name} ${h.day} ${h.month}`;
}
