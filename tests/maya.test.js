/**
 * tests/maya.test.js
 * Tests para js/core/maya.js: JDN, Cuenta Larga, Tzolk'in, Haab y Rueda Calendárica.
 * Oráculos: INFORME-fuentes-calendarios.md §3.1/§4.4 y la tabla de b'ak'tunes de
 * docs/reportes/fuentes/wp-Mesoamerican_Long_Count_calendar.wiki (líneas 228-275).
 * Los oráculos de Xultun y Palenque están en ese mismo archivo (líneas 137 y 288).
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as maya from '../js/core/maya.js';
import mayaCiv from '../js/civs/maya.js';
import { UI } from '../js/i18n/ui.js';

const { GMT, THOMPSON } = maya.CORRELATIONS;
const diasPorMes = (year) => {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
};
/** Generador lineal congruencial, semilla fija: mismo conjunto en cada corrida. */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
}

// ─────────────────────── 21/12/2012 (GMT) ───────────────────────
describe('maya.21-12-2012', () => {
  test('jdnFromGregorian(2012,12,21) = 2456283', () => {
    assert.equal(maya.jdnFromGregorian(2012, 12, 21), 2456283);
  });
  test('13.0.0.0.0 con GMT y Rueda 4 Ajaw 3 Kankin', () => {
    const lc = maya.longCount(2456283, GMT);
    assert.deepEqual(lc, { baktun: 13, katun: 0, tun: 0, winal: 0, kin: 0, days: 1872000 });
    assert.equal(maya.formatLongCount(lc), '13.0.0.0.0');
    assert.equal(maya.calendarRound(2456283, GMT), "4 Ajaw 3 K'ank'in");
  });
  test('Thompson: 13.0.0.0.0 cae el 23/12/2012 y conserva la Rueda', () => {
    assert.equal(maya.longCountToJdn([13, 0, 0, 0, 0], THOMPSON), 2456285);
    assert.deepEqual(maya.gregorianFromJdn(2456285), { year: 2012, month: 12, day: 23 });
    assert.equal(maya.calendarRound(2456285, THOMPSON), "4 Ajaw 3 K'ank'in");
    assert.equal(maya.longCount(2456285, THOMPSON).baktun, 13);
  });
});

// ─────────────────────── Fecha base ───────────────────────
describe('maya.base', () => {
  test('0.0.0.0.0 = JDN 584283 = -3113-08-11 (11 ago 3114 a. C.)', () => {
    assert.equal(maya.jdnFromGregorian(-3113, 8, 11), 584283);
    assert.deepEqual(maya.gregorianFromJdn(584283), { year: -3113, month: 8, day: 11 });
    const lc = maya.longCount(584283, GMT);
    assert.deepEqual(lc, { baktun: 0, katun: 0, tun: 0, winal: 0, kin: 0, days: 0 });
    assert.equal(maya.formatLongCount(lc), '0.0.0.0.0');
    assert.equal(maya.longCountToJdn([0, 0, 0, 0, 0], GMT), 584283);
  });
  test('4 Ajaw 8 Kumku en la base', () => {
    assert.equal(maya.calendarRound(584283, GMT), "4 Ajaw 8 Kumk'u");
    assert.deepEqual(maya.tzolkin(584283, GMT), { number: 4, nameIndex: 19, name: 'Ajaw' });
    assert.deepEqual(maya.haab(584283, GMT), { day: 8, monthIndex: 17, month: "Kumk'u" });
  });
  test('mod matemático: el día anterior a la base no da índices negativos', () => {
    assert.deepEqual(maya.tzolkin(584282, GMT), { number: 3, nameIndex: 18, name: 'Kawak' });
    assert.deepEqual(maya.haab(584282, GMT), { day: 7, monthIndex: 17, month: "Kumk'u" });
    assert.equal(maya.longCount(584282, GMT), null);
  });
  test('formatLongCount acepta arreglo y objeto', () => {
    assert.equal(maya.formatLongCount([9, 10, 11, 17, 0]), '9.10.11.17.0');
    assert.equal(maya.formatLongCount(maya.longCount(1956583, GMT)), '9.10.11.17.0');
  });
});

// ─────────────────────── Oráculos independientes (I5) ───────────────────────
// Fuentes: wp-Mesoamerican_Long_Count_calendar.wiki (Xultun, línea 137; Palenque,
// línea 288) e INFORME-fuentes-calendarios.md §3.1 (eclipse del 790).
describe('maya.oráculos independientes', () => {
  test("Xultun 10.3.0.0.0 = 1 Ajaw 3 Yaxk'in (889 d. C.)", () => {
    const jdn = maya.longCountToJdn([10, 3, 0, 0, 0], GMT);
    assert.deepEqual(maya.gregorianFromJdn(jdn), { year: 889, month: 5, day: 2 });
    assert.equal(maya.calendarRound(jdn, GMT), "1 Ajaw 3 Yaxk'in");
  });
  test('Palenque: 9.9.2.4.8 = 5 Lamat 1 Mol (27/07/615)', () => {
    const jdn = maya.longCountToJdn([9, 9, 2, 4, 8], GMT);
    assert.deepEqual(maya.gregorianFromJdn(jdn), { year: 615, month: 7, day: 27 });
    assert.equal(maya.calendarRound(jdn, GMT), '5 Lamat 1 Mol');
  });
  test('Nacimiento de Pakal: 9.8.9.13.0 = 8 Ajaw 13 Pop (24/03/603)', () => {
    const jdn = maya.longCountToJdn([9, 8, 9, 13, 0], GMT);
    assert.deepEqual(maya.gregorianFromJdn(jdn), { year: 603, month: 3, day: 24 });
    assert.equal(maya.calendarRound(jdn, GMT), '8 Ajaw 13 Pop');
  });
  test("Eclipse del 790: 9.17.19.13.16 = 5 K'ib' 14 Ch'en", () => {
    const jdn = maya.longCountToJdn([9, 17, 19, 13, 16], GMT);
    assert.equal(maya.gregorianFromJdn(jdn).year, 790);
    assert.equal(maya.calendarRound(jdn, GMT), "5 K'ib' 14 Ch'en");
  });
});

// ─────────────────────── Contrato de la subpestaña (B1) ───────────────────────
describe('maya.subpestaña', () => {
  test('usa un id propio y no maneja la sección romana', () => {
    assert.deepEqual(mayaCiv.sections, ['mayadate', 'learn']);
    assert.equal(mayaCiv.render('date', {}, { lang: 'es' }), undefined);
  });
  test('sec.mayadate en es/en/he; sec.date sigue siendo la romana', () => {
    assert.equal(UI.es.sec.mayadate, 'Fechas');
    assert.equal(UI.en.sec.mayadate, 'Dates');
    assert.equal(UI.he.sec.mayadate, 'תאריכים');
    assert.equal(UI.es.sec.date, 'Fecha romana');
    assert.equal(UI.en.sec.date, 'Roman date');
  });
});

// ─────────────────────── Tabla de Wikipedia (b.0.0.0.0) ───────────────────────
const TABLA = [
  [0, -3113, 8, 11, 584283], [1, -2719, 11, 13, 728283], [2, -2324, 2, 16, 872283],
  [3, -1930, 5, 21, 1016283], [4, -1536, 8, 23, 1160283], [5, -1142, 11, 26, 1304283],
  [6, -747, 2, 28, 1448283], [7, -353, 6, 3, 1592283], [8, 41, 9, 5, 1736283],
  [9, 435, 12, 9, 1880283], [10, 830, 3, 13, 2024283], [11, 1224, 6, 15, 2168283],
  [12, 1618, 9, 18, 2312283], [13, 2012, 12, 21, 2456283], [14, 2407, 3, 26, 2600283],
  [15, 2801, 6, 28, 2744283], [16, 3195, 10, 1, 2888283], [17, 3590, 1, 3, 3032283],
  [18, 3984, 4, 7, 3176283], [19, 4378, 7, 11, 3320283], [20, 4772, 10, 13, 3464283],
];
describe('maya.tabla b.0.0.0.0 (Wikipedia, GMT)', () => {
  for (const [b, year, month, day, jdn] of TABLA) {
    test(`${b}.0.0.0.0 → ${year}-${month}-${day} = JDN ${jdn}`, () => {
      assert.equal(maya.jdnFromGregorian(year, month, day), jdn);
      assert.equal(jdn, 584283 + b * 144000);
      assert.equal(maya.longCountToJdn([b, 0, 0, 0, 0], GMT), jdn);
      assert.deepEqual(maya.gregorianFromJdn(jdn), { year, month, day });
      assert.equal(maya.formatLongCount(maya.longCount(jdn, GMT)), `${b}.0.0.0.0`);
    });
  }
  test('1.0.0.0.0 = -2719-11-13; 9.0.0.0.0 = 435-12-09; 10.0.0.0.0 = 830-03-13; 12.0.0.0.0 = 1618-09-18; 14.0.0.0.0 = 2407-03-26', () => {
    assert.deepEqual(maya.gregorianFromJdn(maya.longCountToJdn([9, 0, 0, 0, 0], GMT)), { year: 435, month: 12, day: 9 });
    assert.deepEqual(maya.gregorianFromJdn(maya.longCountToJdn([10, 0, 0, 0, 0], GMT)), { year: 830, month: 3, day: 13 });
    assert.deepEqual(maya.gregorianFromJdn(maya.longCountToJdn([12, 0, 0, 0, 0], GMT)), { year: 1618, month: 9, day: 18 });
    assert.deepEqual(maya.gregorianFromJdn(maya.longCountToJdn([14, 0, 0, 0, 0], GMT)), { year: 2407, month: 3, day: 26 });
    assert.deepEqual(maya.gregorianFromJdn(maya.longCountToJdn([1, 0, 0, 0, 0], GMT)), { year: -2719, month: 11, day: 13 });
  });
  test('9.10.11.17.0 = 1.372.300 días desde la base (tabla del Palenque Palace Tablet)', () => {
    const lc = [9, 10, 11, 17, 0];
    assert.equal(maya.longCountToJdn(lc, GMT) - GMT, 1372300);
    assert.equal(maya.longCountToJdn(lc, GMT), 1956583);
    assert.deepEqual(maya.gregorianFromJdn(1956583), { year: 644, month: 11, day: 3 });
    assert.equal(maya.formatLongCount(maya.longCount(1956583, GMT)), '9.10.11.17.0');
  });
});

// ─────────────────────── Ida y vuelta con semilla fija ───────────────────────
describe('maya.idas y vueltas', () => {
  test('gregoriano ↔ jdn en 2000 fechas al azar (-3200..3000)', () => {
    const r = rng(20261203);
    for (let i = 0; i < 2000; i++) {
      const year = -3200 + Math.floor(r() * 6201);
      const month = 1 + Math.floor(r() * 12);
      const day = 1 + Math.floor(r() * diasPorMes(year)[month - 1]);
      const jdn = maya.jdnFromGregorian(year, month, day);
      assert.deepEqual(maya.gregorianFromJdn(jdn), { year, month, day }, `${year}-${month}-${day}`);
    }
  });
  test('longCount ↔ longCountToJdn en 2000 fechas al azar', () => {
    const r = rng(584283);
    for (let i = 0; i < 2000; i++) {
      const jdn = GMT + Math.floor(r() * (20 * 144000));
      const lc = maya.longCount(jdn, GMT);
      assert.ok(lc);
      assert.equal(maya.longCountToJdn(lc, GMT), jdn);
      assert.equal(maya.longCountToJdn([lc.baktun, lc.katun, lc.tun, lc.winal, lc.kin], GMT), jdn);
      assert.equal(maya.formatLongCount(lc), [lc.baktun, lc.katun, lc.tun, lc.winal, lc.kin].join('.'));
    }
  });
});

// ─────────────────────── Ciclos ───────────────────────
describe('maya.ciclos', () => {
  test("Tzolk'in: 260 días", () => {
    for (const corr of [GMT, THOMPSON]) for (const jdn of [584283, 1880283, 2456285]) {
      assert.deepEqual(maya.tzolkin(jdn + 260, corr), maya.tzolkin(jdn, corr));
    }
  });
  test('Haab: 365 días', () => {
    for (const corr of [GMT, THOMPSON]) for (const jdn of [584283, 1880283, 2456285]) {
      assert.deepEqual(maya.haab(jdn + 365, corr), maya.haab(jdn, corr));
    }
  });
  test('Rueda Calendárica: 18980 días (52 años haab)', () => {
    for (const corr of [GMT, THOMPSON]) for (const jdn of [584283, 1880283, 2456285]) {
      assert.equal(maya.calendarRound(jdn + 18980, corr), maya.calendarRound(jdn, corr));
    }
  });
});
