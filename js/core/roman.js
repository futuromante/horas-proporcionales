/**
 * js/core/roman.js
 * Reloj romano: horas temporales (prima…duodecima) de salida a puesta visible,
 * noche en 4 vigiliae de 3 horas cada una.
 * Fecha romana: Kalendae, Nonae, Idus, ante diem (cuenta inclusiva hacia atrás).
 *
 * Convenciones:
 * - Longitud: ESTE positivo.
 * - offsetMin: minutos UTC (UTC+ = positivo).
 * - Cenit salida/puesta visible: 90.833° (refracción 34' + semidiámetro 16').
 * - Todas las funciones puras.
 */

import { sunTimeUTC, solarNoonUTC } from './astro.js';
import { cycleAt, unequalUnit, unitMs, visibleDayBounds } from './temporal.js';

// ───────────────────────── Límites del día romano ─────────────────────────
/**
 * boundsFn para el día romano: salida visible (90.833°) a puesta visible (90.833°).
 * @param {Object} date - {year,month,day} fecha civil local
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {number} offsetMin - Offset zona horaria en minutos
 * @returns {Object} {start: Date|null, end: Date|null} en UTC
 */
export function romanBounds({ year, month, day }, lat, lon, offsetMin) {
  const start = sunTimeUTC({ year, month, day }, lat, lon, 90.833, true, offsetMin);
  const end = sunTimeUTC({ year, month, day }, lat, lon, 90.833, false, offsetMin);
  return { start, end };
}

// ───────────────────────── Nombres latinos de horas y vigilias ─────────────────────────
const HORA_LATIN = [
  'prima', 'secunda', 'tertia', 'quarta', 'quinta', 'sexta',
  'septima', 'octava', 'nona', 'decima', 'undecima', 'duodecima'
];

const VIGILIA_LATIN = ['prima', 'secunda', 'tertia', 'quarta'];

/**
 * Convierte un número a números romanos (1..3999).
 * @param {number} n - Entero 1..3999
 * @returns {string} Número romano en mayúsculas
 */
export function toRoman(n) {
  if (n < 1 || n > 3999) throw new Error('toRoman: rango 1..3999');
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let res = '';
  for (let i = 0; i < vals.length; i++) {
    while (n >= vals[i]) { res += syms[i]; n -= vals[i]; }
  }
  return res;
}

// ───────────────────────── Fecha romana ─────────────────────────
// Meses: abreviaturas y formas para short/long
const MONTH_ABBR = [
  '', 'Ian.', 'Feb.', 'Mart.', 'Apr.', 'Mai.', 'Iun.',
  'Iul.', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'
];

// Ablativo plural (para long: Kalendis Ianuariis, Nonis Martiis, Idibus Martiis)
const MONTH_ABLATIVE = [
  '', 'Ianuariis', 'Februariis', 'Martiis', 'Aprilibus', 'Maiis', 'Iuniis',
  'Iuliis', 'Augustis', 'Septembribus', 'Octobribus', 'Novembribus', 'Decembribus'
];

// Acusativo plural (para long ante diem: Kalendas Martias, etc.)
const MONTH_ACCUSATIVE = [
  '', 'Ianuarias', 'Februarias', 'Martias', 'Apriles', 'Maias', 'Iunias',
  'Iulias', 'Augustas', 'Septembres', 'Octobres', 'Novembres', 'Decembres'
];

// Ordinales latinos en ACUSATIVO NEUTRO (para ante diem: tertium, quartum...)
// Índice = número (1-based). Hasta 19.
const LATIN_ORDINAL_ACC_NEUTER = [
  '', // 0 no usado
  'primum', 'secundum', 'tertium', 'quartum', 'quintum', 'sextum',
  'septimum', 'octavum', 'nonum', 'decimum', 'undecimum', 'duodecimum',
  'tertium decimum', 'quartum decimum', 'quintum decimum', 'sextum decimum',
  'septimum decimum', 'duodevicesimum', 'undevicesimum'
  // 18 = duodevicesimum (dos menos que veinte), 19 = undevicesimum (uno menos que veinte)
];

/**
 * Determina si un año gregoriano es bisiesto.
 */
function isGregorianLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
}

/**
 * Días en mes gregoriano.
 */
function daysInGregorianMonth(y, m) {
  if (m === 2) return isGregorianLeap(y) ? 29 : 28;
  if ([4, 6, 9, 11].includes(m)) return 30;
  return 31;
}

/**
 * Calcula la fecha romana para una fecha gregoriana dada.
 * Reglas (calendario juliano/romano republicano tardío):
 * - Kalendae = día 1 de cada mes.
 * - Nonae = día 7 en marzo, mayo, julio, octubre; día 5 en los demás.
 * - Idus = día 15 en esos cuatro meses; día 13 en los demás.
 * - Los demás días se cuentan hacia atrás INCLUSIVAMENTE hasta la próxima fecha fija.
 * - El día anterior a una fecha fija es "pridie".
 * - En año bisiesto (año bisiesto juliano = divisible por 4; aquí usamos gregoriano como aprox):
 *   del 1 al 23 de febrero se cuenta como si febrero tuviera 28 días.
 *   24 feb = 'a.d. bis VI Kal. Mart.' (día bisexto).
 *   25 feb = 'a.d. VI Kal. Mart.', 26 = V, 27 = IV, 28 = III, 29 = pridie Kal. Mart.
 *
 * @param {number} year - Año gregoriano
 * @param {number} month - Mes 1-12
 * @param {number} day - Día 1-31
 * @returns {Object} {kind, n, short, long}
 *   kind: 'kalendae' | 'nonae' | 'idus' | 'pridie' | 'ad'
 *   n: número para 'ad' (días inclusivos hasta la fecha fija)
 *   short: abreviado ej. 'a.d. III Id. Mart.'
 *   long: completo ej. 'ante diem tertium Idus Martias'
 */
export function romanDate(year, month, day) {
  // Meses "largos" (Nonae 7, Idus 15): marzo(3), mayo(5), julio(7), octubre(10)
  const isLongMonth = [3, 5, 7, 10].includes(month);
  const nonaeDay = isLongMonth ? 7 : 5;
  const idusDay = isLongMonth ? 15 : 13;

  // Año bisiesto: usamos regla gregoriana (aproximación; el calendario juliano real era cada 4 años sin excepción)
  const leap = isGregorianLeap(year);

  // Caso especial: febrero en año bisiesto
  if (month === 2 && leap) {
    if (day === 24) {
      // Día bisexto: a.d. bis VI Kal. Mart.
      return {
        kind: 'ad',
        n: 6,
        bis: true,
        short: 'a.d. bis VI Kal. Mart.',
        long: 'ante diem bis sextum Kalendas Martias'
      };
    }
    if (day >= 25 && day <= 28) {
      // 25=VI, 26=V, 27=IV, 28=III
      const n = 31 - day; // 25→6, 26→5, 27→4, 28→3
      const ord = LATIN_ORDINAL_ACC_NEUTER[n];
      return {
        kind: 'ad',
        n,
        short: `a.d. ${toRoman(n)} Kal. Mart.`,
        long: `ante diem ${ord} Kalendas Martias`
      };
    }
    if (day === 29) {
      return {
        kind: 'pridie',
        short: 'prid. Kal. Mart.',
        long: 'pridie Kalendas Martias'
      };
    }
    // Días 1-23: se cuentan como si febrero tuviera 28 días (hacia Idus de febrero = 13, o Kalendas de marzo)
    // En año bisiesto romano, los días 1-23 de feb son normales hacia Id. Feb. (13) o Kal. Mar.
    // Pero la práctica era contar hacia Kal. Mar. desde el 24 en adelante.
    // Para 1-23: siguiente fecha fija es Idus de febrero (13) o Kalendas de marzo.
    // Idus de febrero = 13. Si day <= 13 → hacia Idus. Si day > 13 → hacia Kal. Mar.
    // Sin embargo, la tradición romana en año bisiesto trata del 1 al 23 como año común.
    // Vamos a implementar la regla estándar: siguiente fecha fija.
  }

  // Fechas fijas del mes actual
  const kalendae = 1;
  const nonae = nonaeDay;
  const idus = idusDay;

  if (day === kalendae) {
    return {
      kind: 'kalendae',
      short: `Kal. ${MONTH_ABBR[month]}`,
      long: `Kalendis ${MONTH_ABLATIVE[month]}`
    };
  }
  if (day === nonae) {
    return {
      kind: 'nonae',
      short: `Non. ${MONTH_ABBR[month]}`,
      long: `Nonis ${MONTH_ABLATIVE[month]}`
    };
  }
  if (day === idus) {
    return {
      kind: 'idus',
      short: `Id. ${MONTH_ABBR[month]}`,
      long: `Idibus ${MONTH_ABLATIVE[month]}`
    };
  }

  // Determinar la próxima fecha fija (hacia adelante en el tiempo)
  // Orden: Kalendae (1) → Nonae (5/7) → Idus (13/15) → Kalendae del mes siguiente
  let nextFixedDay, nextFixedKind, nextMonth, nextYear;

  if (day < nonae) {
    nextFixedDay = nonae;
    nextFixedKind = 'nonae';
    nextMonth = month;
    nextYear = year;
  } else if (day < idus) {
    nextFixedDay = idus;
    nextFixedKind = 'idus';
    nextMonth = month;
    nextYear = year;
  } else {
    // Después de Idus → Kalendae del mes siguiente
    nextFixedDay = 1;
    nextFixedKind = 'kalendae';
    nextMonth = month + 1;
    nextYear = year;
    if (nextMonth > 12) { nextMonth = 1; nextYear++; }
  }

  // Cuenta INCLUSIVA: día actual + días hasta la fecha fija = n
  // Ej: 14 mar (después de Idus 15 mar) → next = Kal. Apr (1 abr).
  // Días desde 14 mar hasta 1 abr inclusive = 19 días? No.
  // Regla: "ante diem N" = N días antes de la fecha fija, CONTANDO AMBOS.
  // Si hoy es 14 mar y Kal. Apr es 1 abr:
  // 14 mar = a.d. XIX Kal. Apr? Verifiquemos: 14,15,16,...,31 mar, 1 abr = 19 días.
  // Pero 13 mar = a.d. III Id. Mar (13,14,15 = 3 días). Correcto.
  // 14 mar = pridie Id. Mar (día anterior a Idus).
  // 16 mar = a.d. XVII Kal. Apr (16..31 mar + 1 abr = 17 días).

  // Calcular n = días desde hoy hasta nextFixedDay INCLUSIVO
  // = (nextFixedDay - day) + 1 si mismo mes, sino días restantes del mes + nextFixedDay
  let n;
  if (nextMonth === month) {
    n = nextFixedDay - day + 1;
  } else {
    // Febrero bisiesto: del 14 al 23 se cuenta como en año común (el día extra es el 24, «bis VI»).
    const daysInThisMonth = month === 2 ? 28 : daysInGregorianMonth(year, month);
    n = (daysInThisMonth - day + 1) + nextFixedDay;
  }

  // Caso especial: n = 2 → pridie (día anterior)
  if (n === 2) {
    const fixedAbbr = nextFixedKind === 'kalendae' ? `Kal. ${MONTH_ABBR[nextMonth]}` :
                      nextFixedKind === 'nonae' ? `Non. ${MONTH_ABBR[nextMonth]}` :
                      `Id. ${MONTH_ABBR[nextMonth]}`;
    const fixedLong = nextFixedKind === 'kalendae' ? `Kalendas ${MONTH_ACCUSATIVE[nextMonth]}` :
                      nextFixedKind === 'nonae' ? `Nonas ${MONTH_ACCUSATIVE[nextMonth]}` :
                      `Idus ${MONTH_ACCUSATIVE[nextMonth]}`;
    return {
      kind: 'pridie',
      short: `prid. ${fixedAbbr}`,
      long: `pridie ${fixedLong}`
    };
  }

  // Caso general: ante diem
  const fixedAbbr = nextFixedKind === 'kalendae' ? `Kal. ${MONTH_ABBR[nextMonth]}` :
                    nextFixedKind === 'nonae' ? `Non. ${MONTH_ABBR[nextMonth]}` :
                    `Id. ${MONTH_ABBR[nextMonth]}`;
  const fixedLong = nextFixedKind === 'kalendae' ? `Kalendas ${MONTH_ACCUSATIVE[nextMonth]}` :
                    nextFixedKind === 'nonae' ? `Nonas ${MONTH_ACCUSATIVE[nextMonth]}` :
                    `Idus ${MONTH_ACCUSATIVE[nextMonth]}`;

  const ord = n <= 19 ? LATIN_ORDINAL_ACC_NEUTER[n] : toRoman(n).toLowerCase(); // fallback
  return {
    kind: 'ad',
    n,
    short: `a.d. ${toRoman(n)} ${fixedAbbr}`,
    long: `ante diem ${ord} ${fixedLong}`
  };
}

// ───────────────────────── Hora romana (temporal) ─────────────────────────
/**
 * Calcula la hora romana actual para un instante dado.
 *
 * @param {Date} now - Instante UTC
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA
 * @returns {Object}
 *   - isDay: true= día, false= noche
 *   - hora: 1..12 (hora temporal actual)
 *   - horaLatin: nombre latino ('prima'..'duodecima')
 *   - vigilia: 1..4 (solo de noche; cada vigilia = 3 horas nocturnas)
 *   - vigiliaLatin: 'prima'..'quarta'
 *   - within: 0..1 fracción dentro de la hora/vigilia actual
 *   - fraction: 0..1 fracción dentro del período diurno/nocturno completo
 *   - unitMs: ms por hora temporal
 *   - label: string legible ej. 'hora tertia diei' o 'vigilia secunda · hora quinta noctis'
 *   - polar: 'day'|'night' si caso polar (entonces los demás campos son undefined)
 */
export function romanTime(now, lat, lon, timeZone) {
  const result = cycleAt(now, lat, lon, timeZone, romanBounds);

  if (result.polar) {
    return { polar: result.polar };
  }

  const { isDay, fraction, periodStart, periodEnd, civilDate } = result;
  const msPerHour = unitMs(periodStart, periodEnd, 12);
  const { index: hora, within } = unequalUnit(fraction, 12);
  const horaLatin = HORA_LATIN[hora - 1];

  let label, vigilia, vigiliaLatin;

  if (isDay) {
    label = `hora ${horaLatin} diei`;
    vigilia = undefined;
    vigiliaLatin = undefined;
  } else {
    // Noche: 4 vigiliae de 3 horas cada una
    // Hora 1-3 → vigilia I, 4-6 → II, 7-9 → III, 10-12 → IV
    vigilia = Math.ceil(hora / 3);
    vigiliaLatin = VIGILIA_LATIN[vigilia - 1];
    label = `vigilia ${vigiliaLatin} · hora ${horaLatin} noctis`;
  }

  return {
    isDay,
    hora,
    horaLatin,
    vigilia,
    vigiliaLatin,
    within,
    fraction,
    unitMs: msPerHour,
    label,
    civilDate,
    periodStart,
    periodEnd
  };
}