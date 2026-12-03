/**
 * js/core/hebcal.js — Calendario hebreo calculado (sin tablas ni servicios externos).
 *
 * Todo se expresa en «fecha fija» (RD, rata die): días contados desde el lunes
 * 1 de enero del año 1 del calendario gregoriano proléptico (RD 1). Es la
 * convención de Reingold y Dershowitz, «Calendrical Calculations» (4.ª ed., 2018).
 * El día de la semana sale directo: RD mod 7 → 0 = domingo … 6 = sábado (Shabat).
 *
 * Fuentes de las reglas: Rambam, Mishné Torá, Hiljot Kidush HaJódesh, caps. 6–8
 * (molad, ciclo de 19 años, dejiot); Reingold & Dershowitz, cap. 8.
 *
 * Numeración de los meses: como en la Torá (Éxodo 12:2, «este mes será para
 * ustedes el primero de los meses»), Nisán = 1 … Adar = 12; en año bisiesto
 * Adar I = 12 y Adar II = 13. El año (y su número) cambia en Tishrei = 7.
 */

// ───────────────────────── Unidades de tiempo hebreas ─────────────────────────
/** Una hora tiene 1080 jalakim (partes); un jélek = 3⅓ segundos. Rambam KH 6:2. */
export const JALAKIM_PER_HOUR = 1080;
export const JALAKIM_PER_DAY = 24 * JALAKIM_PER_HOUR; // 25 920
/** Mes lunar medio: 29 días 12 horas 793 jalakim (Rambam KH 6:3). */
export const MONTH_JALAKIM = 29 * JALAKIM_PER_DAY + 12 * JALAKIM_PER_HOUR + 793; // 765 433
/**
 * Molad BaHaRaD (ב-ה-רד): molad de Tishrei del año 1 = día 2 (lunes), 5 horas,
 * 204 jalakim, contando las horas desde las 18:00 del domingo (Rambam KH 6:8).
 */
export const MOLAD_BAHARAD = { dow: 2, hours: 5, jalakim: 204 };
/** RD del 1 de Tishrei del año 1 (7 de octubre de 3761 a. e. c., juliano). */
export const HEBREW_EPOCH = -1373427;

const mod = (a, n) => ((a % n) + n) % n;
const div = (a, n) => Math.floor(a / n);

// ───────────────────────── Gregoriano ↔ RD ─────────────────────────
/** ¿Año gregoriano bisiesto? (divisible por 4, salvo seculares no divisibles por 400). */
export function gregorianLeap(y) { return mod(y, 4) === 0 && ![100, 200, 300].includes(mod(y, 400)); }

/** Fecha gregoriana → RD (Reingold & Dershowitz, fixed-from-gregorian). */
export function fixedFromGregorian(y, m, d) {
  return 365 * (y - 1) + div(y - 1, 4) - div(y - 1, 100) + div(y - 1, 400)
    + div(367 * m - 362, 12) + (m <= 2 ? 0 : gregorianLeap(y) ? -1 : -2) + d;
}

/** RD → fecha gregoriana {year, month, day}. */
export function gregorianFromFixed(rd) {
  // Año: se estima con los ciclos de 400, 100, 4 y 1 años.
  const d0 = rd - 1;
  const n400 = div(d0, 146097), d1 = mod(d0, 146097);
  const n100 = div(d1, 36524), d2 = mod(d1, 36524);
  const n4 = div(d2, 1461), d3 = mod(d2, 1461);
  const n1 = div(d3, 365);
  let year = 400 * n400 + 100 * n100 + 4 * n4 + n1;
  if (!(n100 === 4 || n1 === 4)) year += 1;
  const priorDays = rd - fixedFromGregorian(year, 1, 1);
  const correction = rd < fixedFromGregorian(year, 3, 1) ? 0 : gregorianLeap(year) ? 1 : 2;
  const month = div(12 * (priorDays + correction) + 373, 367);
  const day = rd - fixedFromGregorian(year, month, 1) + 1;
  return { year, month, day };
}

/** Día de la semana de un RD: 0 = domingo … 6 = sábado. */
export function dayOfWeek(rd) { return mod(rd, 7); }

// ───────────────────────── Año, molad y dejiot ─────────────────────────
/**
 * Año bisiesto: en el ciclo de 19 años (majzor katán) son bisiestos los años
 * 3, 6, 8, 11, 14, 17 y 19 (Rambam KH 6:11). Fórmula compacta: (7y + 1) mod 19 < 7.
 */
export function isLeapYear(y) { return mod(7 * y + 1, 19) < 7; }

/** Meses del año: 12 o 13. */
export function monthsInYear(y) { return isLeapYear(y) ? 13 : 12; }

/**
 * Meses lunares transcurridos desde el molad BaHaRaD hasta Tishrei del año y:
 * 235 meses cada 19 años → ⌊(235·y − 234) / 19⌋.
 */
export function monthsElapsed(y) { return div(235 * y - 234, 19); }

/**
 * Molad de Tishrei del año y, como {day, dow, hours, jalakim, totalJalakim}:
 * day cuenta días desde el domingo anterior a BaHaRaD (día 0 = domingo), y las
 * horas se cuentan desde las 18:00 (el día judío empieza al anochecer).
 */
export function moladTishrei(y) {
  const total = (MOLAD_BAHARAD.dow - 1) * JALAKIM_PER_DAY + MOLAD_BAHARAD.hours * JALAKIM_PER_HOUR
    + MOLAD_BAHARAD.jalakim + monthsElapsed(y) * MONTH_JALAKIM;
  const day = div(total, JALAKIM_PER_DAY);
  const rest = mod(total, JALAKIM_PER_DAY);
  return { day, dow: mod(day, 7), hours: div(rest, JALAKIM_PER_HOUR), jalakim: mod(rest, JALAKIM_PER_HOUR), rest };
}

/**
 * Molad de cualquier mes (numeración desde Nisán) del año y, como Date UTC
 * aproximada (hora de Jerusalén = UTC+2:20:56 de tiempo solar medio; aquí se usa
 * la convención usual de hora de Jerusalén = UTC+2 h para mostrarlo).
 */
export function molad(y, month) {
  // meses desde Tishrei del año y hasta el mes pedido
  const fromTishrei = month >= 7 ? month - 7 : month + monthsInYear(y) - 7;
  const total = (MOLAD_BAHARAD.dow - 1) * JALAKIM_PER_DAY + MOLAD_BAHARAD.hours * JALAKIM_PER_HOUR
    + MOLAD_BAHARAD.jalakim + (monthsElapsed(y) + fromTishrei) * MONTH_JALAKIM;
  const day = div(total, JALAKIM_PER_DAY), rest = mod(total, JALAKIM_PER_DAY);
  const hours = div(rest, JALAKIM_PER_HOUR), jalakim = mod(rest, JALAKIM_PER_HOUR);
  // día 0 del cómputo = domingo; RD del día del molad (que empieza a las 18:00 del día anterior)
  const rd = day + MOLAD_TO_RD;
  const msFromEveningJerusalem = (hours * 3600 + jalakim * 10 / 3) * 1000;
  // 18:00 del día civil anterior en Jerusalén (UTC+2)
  const g = gregorianFromFixed(rd - 1);
  const date = new Date(Date.UTC(g.year, g.month - 1, g.day, 16, 0, 0) + msFromEveningJerusalem);
  return { dow: mod(day, 7), hours, jalakim, date };
}

/**
 * Día (en el cómputo del molad) de Rosh Hashaná del año y, aplicando las
 * cuatro dejiot (postergaciones) de Rambam KH 7:1–8, cada una por separado:
 */
export function roshHashanaDay(y) {
  const m = moladTishrei(y);
  let day = m.day;
  const noon = 18 * JALAKIM_PER_HOUR; // 18 h desde las 18:00 = mediodía
  // 1) Molad zakén: si el molad es al mediodía o después, se posterga un día (KH 7:2).
  if (m.rest >= noon) day += 1;
  // 2) GaTaRaD (ג-ט-רד): año común, molad el martes a las 9 h 204 jl o más → se posterga
  //    (al miércoles, y Lo ADU lo lleva al jueves), porque si no el año duraría 356 días (KH 7:4).
  else if (!isLeapYear(y) && m.dow === 2 && m.rest >= 9 * JALAKIM_PER_HOUR + 204) day += 1;
  // 3) BeTuTaKPaT (ב-טו-תקפט): año que sigue a un bisiesto, molad el lunes a las 15 h 589 jl
  //    o más → se posterga al martes, porque si no el año anterior duraría 382 días (KH 7:5).
  else if (isLeapYear(y - 1) && m.dow === 1 && m.rest >= 15 * JALAKIM_PER_HOUR + 589) day += 1;
  // 4) Lo ADU Rosh (לא אד״ו ראש): Rosh Hashaná nunca cae domingo (1), miércoles (4)
  //    ni viernes (6) — en el cómputo 0 = domingo: 0, 3, 5 (KH 7:1).
  if ([0, 3, 5].includes(mod(day, 7))) day += 1;
  return day;
}

// Desplazamiento entre el «día del cómputo del molad» y el RD, calibrado para que
// el 1 de Tishrei del año 1 caiga en HEBREW_EPOCH (lunes 7/10/−3760).
const MOLAD_TO_RD = HEBREW_EPOCH - 1; // día 1 del cómputo (lunes de BaHaRaD) = HEBREW_EPOCH

/** RD de Rosh Hashaná (1 de Tishrei) del año y. */
export function hebrewNewYear(y) { return roshHashanaDay(y) + MOLAD_TO_RD; }

/**
 * Versión compacta de Reingold & Dershowitz (hebrew-calendar-elapsed-days +
 * hebrew-year-length-correction), usada solo para validar la versión explicada.
 */
export function hebrewNewYearRD(y) {
  const elapsed = (yy) => {
    const me = monthsElapsed(yy), parts = 12084 + 13753 * me;
    const d = 29 * me + div(parts, 25920);
    return mod(3 * (d + 1), 7) < 3 ? d + 1 : d;
  };
  const ny0 = elapsed(y - 1), ny1 = elapsed(y), ny2 = elapsed(y + 1);
  const corr = ny2 - ny1 === 356 ? 2 : ny1 - ny0 === 382 ? 1 : 0;
  return HEBREW_EPOCH + ny1 + corr;
}

/** Duración del año: 353/354/355 (común) o 383/384/385 (bisiesto). */
export function yearLength(y) { return hebrewNewYear(y + 1) - hebrewNewYear(y); }

/** Jeshván «completo» (30 días) solo en años de 355/385. */
export function longHeshvan(y) { return mod(yearLength(y), 10) === 5; }
/** Kislev «deficiente» (29 días) solo en años de 353/383. */
export function shortKislev(y) { return mod(yearLength(y), 10) === 3; }

/** Días del mes (numeración desde Nisán). */
export function daysInMonth(y, m) {
  if ([2, 4, 6, 10, 13].includes(m)) return 29;          // Iyar, Tamuz, Elul, Tevet, Adar II
  if (m === 12 && !isLeapYear(y)) return 29;              // Adar en año común
  if (m === 8 && !longHeshvan(y)) return 29;              // Jeshván
  if (m === 9 && shortKislev(y)) return 29;               // Kislev
  return 30;
}

// ───────────────────────── Hebreo ↔ RD ─────────────────────────
/** {year, month, day} hebreo → RD. */
export function fixedFromHebrew(y, m, d) {
  let rd = hebrewNewYear(y) + d - 1;
  if (m < 7) {
    for (let mm = 7; mm <= monthsInYear(y); mm++) rd += daysInMonth(y, mm);
    for (let mm = 1; mm < m; mm++) rd += daysInMonth(y, mm);
  } else {
    for (let mm = 7; mm < m; mm++) rd += daysInMonth(y, mm);
  }
  return rd;
}

/** RD → {year, month, day} hebreo. */
export function hebrewFromFixed(rd) {
  const approx = div(rd - HEBREW_EPOCH, 35975351 / 98496) + 1;
  let year = approx - 1;
  if (hebrewNewYear(approx) <= rd) year = approx;
  if (hebrewNewYear(year + 1) <= rd) year += 1;
  let month = rd < fixedFromHebrew(year, 1, 1) ? 7 : 1;
  while (rd > fixedFromHebrew(year, month, daysInMonth(year, month))) month = month === monthsInYear(year) ? 1 : month + 1;
  return { year, month, day: rd - fixedFromHebrew(year, month, 1) + 1 };
}

// ───────────────────────── Nombres y numeraciones ─────────────────────────
const MONTHS = {
  es: ['', 'Nisán', 'Iyar', 'Siván', 'Tamuz', 'Av', 'Elul', 'Tishrei', 'Jeshván', 'Kislev', 'Tevet', 'Shvat', 'Adar', 'Adar II'],
  en: ['', 'Nisan', 'Iyyar', 'Sivan', 'Tamuz', 'Av', 'Elul', 'Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Sh’vat', 'Adar', 'Adar II'],
  he: ['', 'נִיסָן', 'אִיָּיר', 'סִיוָן', 'תַּמּוּז', 'אָב', 'אֱלוּל', 'תִּשְׁרֵי', 'חֶשְׁוָן', 'כִּסְלֵו', 'טֵבֵת', 'שְׁבָט', 'אֲדָר', 'אֲדָר ב׳'],
};
/** Nombre del mes; en año bisiesto el mes 12 es «Adar I». */
export function monthName(m, lang = 'es', leap = false) {
  const L = MONTHS[lang] || MONTHS.es;
  if (m === 12 && leap) return lang === 'he' ? 'אֲדָר א׳' : 'Adar I';
  return L[m];
}
/** Número del mes contado desde Tishrei (año civil, Rosh Hashaná = 1). */
export function monthFromTishrei(m, y) { return m >= 7 ? m - 6 : m + monthsInYear(y) - 6; }

/** Gregoriano {year,month,day} → hebreo {year, month, day, monthName, monthFromTishrei, leap}. */
export function hebrewFromGregorian({ year, month, day }, lang = 'es') {
  const h = hebrewFromFixed(fixedFromGregorian(year, month, day));
  const leap = isLeapYear(h.year);
  // monthName: objeto {es, en, he}; al usarlo como texto devuelve el del idioma pedido.
  const names = { es: monthName(h.month, 'es', leap), en: monthName(h.month, 'en', leap), he: monthName(h.month, 'he', leap) };
  Object.defineProperty(names, 'toString', { value: () => names[lang] || names.es });
  return { ...h, leap, monthName: names, monthFromTishrei: monthFromTishrei(h.month, h.year) };
}
/** Hebreo → gregoriano {year, month, day}. Acepta un objeto o (y, m, d). */
export function gregorianFromHebrew(y, m, d) {
  if (typeof y === 'object') ({ year: y, month: m, day: d } = y);
  return gregorianFromFixed(fixedFromHebrew(y, m, d));
}

/**
 * Guematria: número → letras hebreas. 15 y 16 se escriben ט״ו y ט״ז para no
 * formar el Nombre divino. Con una sola letra va geresh (׳); con varias,
 * gershayim (״) antes de la última. Los años se escriben sin el millar (5787 → תשפ״ז).
 */
export function gematria(n) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  let s = '';
  n = n % 1000;
  let h = Math.floor(n / 100);
  while (h >= 4) { s += 'ת'; h -= 4; }
  s += ['', 'ק', 'ר', 'ש'][h];
  const r = n % 100;
  if (r === 15) s += 'טו'; else if (r === 16) s += 'טז';
  else s += tens[Math.floor(r / 10)] + ones[r % 10];
  if (s.length === 1) return s + '׳';
  return s.slice(0, -1) + '״' + s.slice(-1);
}
export function hebrewYearGematria(y) { return gematria(y); }

// ───────────────────────── Festividades ─────────────────────────
const H = (key, es, en, he) => ({ key, names: { es, en, he } });
/**
 * Festividades principales del año hebreo hy (de Tishrei a Elul), con las
 * postergaciones usuales. Devuelve [{rd, date:{year,month,day}, hebrew:{m,d}, key, names, yomTov}].
 */
export function holidays(hy, { israel = false } = {}) {
  const out = [];
  const leap = isLeapYear(hy);
  const adar = leap ? 13 : 12;
  const add = (m, d, info, yomTov = false) => {
    const rd = fixedFromHebrew(hy, m, d);
    out.push({ rd, date: gregorianFromFixed(rd), hebrew: { m, d }, ...info, yomTov });
  };
  const dowOf = (m, d) => dayOfWeek(fixedFromHebrew(hy, m, d));
  add(7, 1, H('rosh-hashana-1', 'Rosh Hashaná I', 'Rosh Hashana I', 'ראש השנה א׳'), true);
  add(7, 2, H('rosh-hashana-2', 'Rosh Hashaná II', 'Rosh Hashana II', 'ראש השנה ב׳'), true);
  add(7, dowOf(7, 3) === 6 ? 4 : 3, H('tzom-gedaliah', 'Tzom Guedaliá', 'Tzom Gedaliah', 'צום גדליה'));
  add(7, 10, H('yom-kippur', 'Iom Kipur', 'Yom Kippur', 'יום כיפור'), true);
  add(7, 15, H('sukkot-1', 'Sucot I', 'Sukkot I', 'סוכות א׳'), true);
  if (!israel) add(7, 16, H('sukkot-2', 'Sucot II', 'Sukkot II', 'סוכות ב׳'), true);
  for (let d = israel ? 16 : 17; d <= 20; d++) add(7, d, H('chol-hamoed-sukkot', 'Jol HaMoed Sucot', 'Chol HaMoed Sukkot', 'חול המועד סוכות'));
  add(7, 21, H('hoshana-raba', 'Hoshaná Rabá', 'Hoshana Raba', 'הושענא רבה'));
  if (israel) add(7, 22, H('shmini-atzeret', 'Sheminí Atzeret / Simjat Torá', 'Shmini Atzeret / Simchat Torah', 'שמיני עצרת / שמחת תורה'), true);
  else {
    add(7, 22, H('shmini-atzeret', 'Sheminí Atzeret', 'Shmini Atzeret', 'שמיני עצרת'), true);
    add(7, 23, H('simchat-torah', 'Simjat Torá', 'Simchat Torah', 'שמחת תורה'), true);
  }
  // Janucá: 8 días desde el 25 de Kislev
  const ch0 = fixedFromHebrew(hy, 9, 25);
  for (let i = 0; i < 8; i++) {
    const rd = ch0 + i, h = hebrewFromFixed(rd);
    out.push({ rd, date: gregorianFromFixed(rd), hebrew: { m: h.month, d: h.day }, ...H('chanukah', `Janucá: ${i + 1}.ª vela`, `Chanukah: ${i + 1} Candles`, `חנוכה: נר ${gematria(i + 1)}`), yomTov: false });
  }
  add(10, 10, H('asara-btevet', '10 de Tevet', 'Asara B’Tevet', 'עשרה בטבת'));
  add(11, 15, H('tu-bishvat', 'Tu BiShvat', 'Tu BiShvat', 'ט״ו בשבט'));
  add(adar, dowOf(adar, 13) === 6 ? 11 : 13, H('taanit-esther', 'Taanit Ester', 'Ta’anit Esther', 'תענית אסתר'));
  add(adar, 14, H('purim', 'Purim', 'Purim', 'פורים'));
  add(adar, 15, H('shushan-purim', 'Shushán Purim', 'Shushan Purim', 'שושן פורים'));
  add(1, 14, H('erev-pesach', 'Érev Pésaj', 'Erev Pesach', 'ערב פסח'));
  add(1, 15, H('pesach-1', 'Pésaj I', 'Pesach I', 'פסח א׳'), true);
  if (!israel) add(1, 16, H('pesach-2', 'Pésaj II', 'Pesach II', 'פסח ב׳'), true);
  for (let d = israel ? 16 : 17; d <= 20; d++) add(1, d, H('chol-hamoed-pesach', 'Jol HaMoed Pésaj', 'Chol HaMoed Pesach', 'חול המועד פסח'));
  add(1, 21, H('pesach-7', 'Pésaj VII', 'Pesach VII', 'שביעי של פסח'), true);
  if (!israel) add(1, 22, H('pesach-8', 'Pésaj VIII', 'Pesach VIII', 'אחרון של פסח'), true);
  // Iom HaShoá 27 Nisán: viernes → jueves 26; domingo → lunes 28
  const sh = dowOf(1, 27);
  add(1, sh === 5 ? 26 : sh === 0 ? 28 : 27, H('yom-hashoah', 'Iom HaShoá', 'Yom HaShoah', 'יום השואה'));
  // Iom HaAtzmaut 5 Iyar: viernes → jueves 4; sábado → jueves 3; lunes → martes 6
  const ia = dowOf(2, 5);
  const iaDay = ia === 5 ? 4 : ia === 6 ? 3 : ia === 1 ? 6 : 5;
  add(2, iaDay - 1, H('yom-hazikaron', 'Iom HaZikarón', 'Yom HaZikaron', 'יום הזיכרון'));
  add(2, iaDay, H('yom-haatzmaut', 'Iom HaAtzmaut', 'Yom HaAtzma’ut', 'יום העצמאות'));
  add(2, 18, H('lag-baomer', 'Lag BaÓmer', 'Lag BaOmer', 'ל״ג בעומר'));
  add(3, 28, H('yom-yerushalayim', 'Iom Ierushalaim', 'Yom Yerushalayim', 'יום ירושלים'));
  add(3, 6, H('shavuot-1', 'Shavuot I', 'Shavuot I', 'שבועות א׳'), true);
  if (!israel) add(3, 7, H('shavuot-2', 'Shavuot II', 'Shavuot II', 'שבועות ב׳'), true);
  add(4, dowOf(4, 17) === 6 ? 18 : 17, H('tzom-tammuz', '17 de Tamuz', 'Tzom Tammuz', 'צום י״ז בתמוז'));
  add(5, dowOf(5, 9) === 6 ? 10 : 9, H('tisha-bav', 'Tishá BeAv', 'Tish’a B’Av', 'תשעה באב'));
  add(5, 15, H('tu-bav', 'Tu BeAv', 'Tu B’Av', 'ט״ו באב'));
  // Rosh Jódesh: el 30 del mes anterior (si tiene 30 días) y el 1; no en Tishrei.
  const order = [7, 8, 9, 10, 11, 12, ...(leap ? [13] : []), 1, 2, 3, 4, 5, 6];
  for (let i = 1; i < order.length; i++) {
    const m = order[i], prev = order[i - 1];
    const info = H('rosh-chodesh', `Rosh Jódesh ${monthName(m, 'es', leap)}`, `Rosh Chodesh ${monthName(m, 'en', leap)}`, `ראש חודש ${monthName(m, 'he', leap)}`);
    if (daysInMonth(hy, prev) === 30) add(prev, 30, info);
    add(m, 1, info);
  }
  return out.sort((a, b) => a.rd - b.rd);
}

// ───────────────────────── Parashá semanal ─────────────────────────
/** Las 54 parashiot (Vezot HaBerajá se lee en Simjat Torá, no en Shabat). */
export const PARASHIOT = [
  ['Bereshit', 'Bereshit', 'בראשית'], ['Noaj', 'Noach', 'נח'], ['Lej Lejá', 'Lech-Lecha', 'לך לך'], ['Vaierá', 'Vayera', 'וירא'],
  ['Jaié Sará', 'Chayei Sara', 'חיי שרה'], ['Toldot', 'Toldot', 'תולדות'], ['Vaietzé', 'Vayetzei', 'ויצא'], ['Vaishlaj', 'Vayishlach', 'וישלח'],
  ['Vaieshev', 'Vayeshev', 'וישב'], ['Miketz', 'Miketz', 'מקץ'], ['Vaigash', 'Vayigash', 'ויגש'], ['Vaiejí', 'Vayechi', 'ויחי'],
  ['Shemot', 'Shemot', 'שמות'], ['Vaerá', 'Vaera', 'וארא'], ['Bo', 'Bo', 'בא'], ['Beshalaj', 'Beshalach', 'בשלח'],
  ['Itró', 'Yitro', 'יתרו'], ['Mishpatim', 'Mishpatim', 'משפטים'], ['Terumá', 'Terumah', 'תרומה'], ['Tetzavé', 'Tetzaveh', 'תצוה'],
  ['Ki Tisá', 'Ki Tisa', 'כי תשא'], ['Vaiakhel', 'Vayakhel', 'ויקהל'], ['Pekudé', 'Pekudei', 'פקודי'], ['Vaikrá', 'Vayikra', 'ויקרא'],
  ['Tzav', 'Tzav', 'צו'], ['Sheminí', 'Shmini', 'שמיני'], ['Tazría', 'Tazria', 'תזריע'], ['Metzorá', 'Metzora', 'מצורע'],
  ['Ajaré Mot', 'Achrei Mot', 'אחרי מות'], ['Kedoshim', 'Kedoshim', 'קדושים'], ['Emor', 'Emor', 'אמור'], ['Behar', 'Behar', 'בהר'],
  ['Bejukotai', 'Bechukotai', 'בחקתי'], ['Bamidbar', 'Bamidbar', 'במדבר'], ['Nasó', 'Nasso', 'נשא'], ['Behaalotjá', 'Beha’alotcha', 'בהעלתך'],
  ['Shlaj', 'Sh’lach', 'שלח'], ['Koraj', 'Korach', 'קרח'], ['Jukat', 'Chukat', 'חקת'], ['Balak', 'Balak', 'בלק'],
  ['Pinjás', 'Pinchas', 'פינחס'], ['Matot', 'Matot', 'מטות'], ['Masé', 'Masei', 'מסעי'], ['Devarim', 'Devarim', 'דברים'],
  ['Vaetjanán', 'Vaetchanan', 'ואתחנן'], ['Ekev', 'Eikev', 'עקב'], ['Reé', 'Re’eh', 'ראה'], ['Shoftim', 'Shoftim', 'שופטים'],
  ['Ki Tetzé', 'Ki Teitzei', 'כי תצא'], ['Ki Tavó', 'Ki Tavo', 'כי תבוא'], ['Nitzavim', 'Nitzavim', 'נצבים'], ['Vaiélej', 'Vayeilech', 'וילך'],
  ['Haazinu', 'Ha’azinu', 'האזינו'], ['Vezot HaBerajá', 'Vezot Haberakhah', 'וזאת הברכה'],
].map(([es, en, he]) => ({ es, en, he }));
const P = Object.fromEntries(PARASHIOT.map((p, i) => [p.en, i]));

/** Shabatot (RD) de [from, to] que no son día de fiesta con lectura propia. */
function regularShabbatot(from, to, holidaySet) {
  const out = [];
  let rd = from + mod(6 - dayOfWeek(from), 7);
  for (; rd <= to; rd += 7) if (!holidaySet.has(rd)) out.push(rd);
  return out;
}

/**
 * Calendario de lecturas del ciclo que empieza en Simjat Torá del año hy.
 * Método: se recorre el año por tramos delimitados por «anclas» que fija el
 * Shulján Aruj (OJ 428:4): Tzav antes de Pésaj en año común («pikdu u-fisju»),
 * Bamidbar antes de Shavuot («minu ve-itzru»), Devarim antes de Tishá BeAv
 * («tzomu ve-tzalu») y Nitzavim antes de Rosh Hashaná («kumu ve-tiku»). Dentro de
 * cada tramo, si sobran parashiot respecto de los Shabatot libres, se unen los
 * pares permitidos en orden de preferencia.
 * Devuelve Map RD → índice(s) de parashá.
 */
export function parashaSchedule(hy, { israel = false } = {}) {
  const hol = new Set();
  for (const y of [hy, hy + 1]) for (const h of holidays(y, { israel })) if (h.yomTov || h.key.startsWith('chol-hamoed') || h.key === 'hoshana-raba') hol.add(h.rd);
  const start = fixedFromHebrew(hy, 7, israel ? 23 : 24);
  const ny = hy + 1;
  const pesach = fixedFromHebrew(hy, 1, 15); // Nisán pertenece al mismo año hebreo hy
  const shavuot = fixedFromHebrew(hy, 3, 6);
  const tishaBav = fixedFromHebrew(hy, 5, 9);
  const rh = hebrewNewYear(ny);
  const sukkot = fixedFromHebrew(ny, 7, 15);
  const leap = isLeapYear(hy);
  const sched = new Map();
  // tramo: [desde, hasta(RD exclusivo)], primera y última parashá (índices), pares combinables en orden
  const segments = [];
  const PAIRS_PRE = [[P.Vayakhel, P.Pekudei]];
  const PAIRS_OMER = [[P.Tazria, P.Metzora], [P['Achrei Mot'], P.Kedoshim], [P.Behar, P.Bechukotai]];
  const PAIRS_SUMMER = [[P.Matot, P.Masei], [P.Chukat, P.Balak]];
  // Shabat Jazón: Devarim se lee el Shabat entre el 3 y el 9 de Av (incluido el 9 si cae en Shabat).
  const lastBeforeAv = tishaBav + 1;
  if (leap) {
    segments.push({ from: start, to: shavuot, first: P.Bereshit, last: P.Bamidbar, pairs: [...PAIRS_PRE, ...PAIRS_OMER] });
  } else {
    segments.push({ from: start, to: pesach, first: P.Bereshit, last: P.Tzav, pairs: PAIRS_PRE });
    segments.push({ from: pesach, to: shavuot, first: P.Shmini, last: P.Bamidbar, pairs: PAIRS_OMER });
  }
  segments.push({ from: shavuot, to: lastBeforeAv, first: P.Nasso, last: P.Devarim, pairs: PAIRS_SUMMER });
  segments.push({ from: lastBeforeAv, to: rh, first: P.Vaetchanan, last: P.Nitzavim, pairs: [] });
  // Índice corrido: si un tramo tiene Shabatot de sobra (años bisiestos), se sigue
  // leyendo la parashá siguiente (p. ej. Nasó antes de Shavuot) y el tramo próximo arranca después.
  let i = P.Bereshit;
  for (const s of segments) {
    const days = regularShabbatot(s.from, s.to - 1, hol);
    let n = s.last - i + 1;
    const joined = new Set();
    for (const [a] of s.pairs) { if (n <= days.length) break; if (a >= i) { joined.add(a); n--; } }
    for (const rd of days) {
      if (i > P['Ha’azinu']) break;
      if (joined.has(i)) { sched.set(rd, [i, i + 1]); i += 2; } else { sched.set(rd, [i]); i += 1; }
    }
  }
  // Tishrei siguiente: Vayeilech (si no se unió) y Haazinu, antes de Sucot.
  const after = regularShabbatot(rh, sukkot - 1, hol);
  const nitzRd = [...sched.entries()].find(([, v]) => v.includes(P.Nitzavim));
  const vayeilechSeparate = dayOfWeek(rh) === 1 || dayOfWeek(rh) === 2; // RH lunes o martes
  if (!vayeilechSeparate && nitzRd) sched.set(nitzRd[0], [P.Nitzavim, P.Vayeilech]);
  const rest = vayeilechSeparate ? [P.Vayeilech, P['Ha’azinu']] : [P['Ha’azinu']];
  after.forEach((rd, k) => { if (k < rest.length) sched.set(rd, [rest[k]]); });
  return sched;
}

/** Nombre (es/en/he) de un conjunto de índices de parashá. */
function parashaNames(idx) {
  const join = (lang) => idx.map((i) => PARASHIOT[i][lang]).join('-');
  return { es: join('es'), en: join('en'), he: join('he').replace('-', '־'), indices: idx };
}

/**
 * Parashá del Shabat de la semana de una fecha gregoriana (el Shabat igual o
 * posterior). Devuelve {rd, date, es, en, he, indices} o {holiday:true} si ese
 * Shabat tiene lectura de festividad.
 */
export function parasha({ year, month, day }, { israel = false } = {}) {
  const rd0 = fixedFromGregorian(year, month, day);
  const sat = rd0 + mod(6 - dayOfWeek(rd0), 7);
  const h = hebrewFromFixed(sat);
  // el ciclo que contiene este Shabat empieza en el Tishrei del año h.year o del anterior
  for (const hy of [h.year, h.year - 1]) {
    const s = parashaSchedule(hy, { israel });
    if (s.has(sat)) return { rd: sat, date: gregorianFromFixed(sat), ...parashaNames(s.get(sat)) };
  }
  return { rd: sat, date: gregorianFromFixed(sat), holiday: true };
}

// ───────────────────────── Alias de compatibilidad (usados por la interfaz) ─────────────────────────
export const HEBREW_EPOCH_RD = HEBREW_EPOCH;
export const gregorianToRD = fixedFromGregorian;
export const rdToGregorian = gregorianFromFixed;
export const hebrewToRD = fixedFromHebrew;
export const rdToHebrew = hebrewFromFixed;
export function hebrewDayGematria(d) { return gematria(d); }
/** Mes «civil» desde Tishrei = 1 (en bisiesto: Adar I = 6, Adar II = 7; Nisán pasa a 8). */
export function monthCivilFromReligious(m, isLeap) { const n = isLeap ? 13 : 12; return m >= 7 ? m - 6 : m + n - 6; }
export function monthReligiousFromCivil(c, isLeap) { const n = isLeap ? 13 : 12; const m = c + 6; return m > n ? m - n : m; }
