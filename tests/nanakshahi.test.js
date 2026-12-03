/**
 * tests/nanakshahi.test.js — conversiones del Nanakshahi ORIGINAL (2003).
 * Ejecutar con TZ=UTC node --test tests/*.test.js
 *
 * Oráculos: INFORME-fuentes-calendarios.md §2.4 y §4.3 (reglas y año = gregoriano
 * − 1468 desde el 14/3, derivación contrastada con la wiki, línea 46) y
 * docs/reportes/fuentes/wp-Nanakshahi_calendar.wiki líneas ~43‑145 (reglas de
 * 2003, tabla de meses, fechas fijas de los gurpurab). La wiki es un oráculo de
 * prueba, NO una fuente citada en la app.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  MONTHS, monthLengths, daysInYear, nanakshahiFromGregorian, gregorianFromNanakshahi,
} from '../js/core/nanakshahi.js';
import { UI } from '../js/i18n/ui.js';
import indian, { T as INDIAN_T } from '../js/civs/indian.js';

const DAY = 86400000;

describe('nanakshahi — casos del informe', () => {
  test('14/3/2026 = 1 Chet 558', () => {
    assert.deepEqual(nanakshahiFromGregorian(2026, 3, 14), { year: 558, monthIndex: 0, month: 'Chet', day: 1 });
  });

  test('13/3/2026 = 30 Phagun 557', () => {
    assert.deepEqual(nanakshahiFromGregorian(2026, 3, 13), { year: 557, monthIndex: 11, month: 'Phagun', day: 30 });
  });

  test('13/3/2024 = 31 Phagun 555 (año con febrero bisiesto)', () => {
    assert.deepEqual(nanakshahiFromGregorian(2024, 3, 13), { year: 555, monthIndex: 11, month: 'Phagun', day: 31 });
    assert.equal(monthLengths(555)[11], 31);
    assert.equal(daysInYear(555), 366);
  });

  test('2010 con las reglas originales: 14/3/2010 = 1 Chet 542', () => {
    assert.deepEqual(nanakshahiFromGregorian(2010, 3, 14), { year: 542, monthIndex: 0, month: 'Chet', day: 1 });
    // La reforma de la SGPC de 2010 NO se aplica en este módulo.
    assert.deepEqual(gregorianFromNanakshahi(542, 0, 1), { year: 2010, month: 3, day: 14 });
  });

  test('19/3/2026 = 6 Chet (fecha fija de la tabla de la wiki)', () => {
    assert.deepEqual(nanakshahiFromGregorian(2026, 3, 19), { year: 558, monthIndex: 0, month: 'Chet', day: 6 });
  });
});

describe('nanakshahi — tabla de meses', () => {
  test('doce nombres, gurmukhi e inicios gregorios verificados', () => {
    assert.equal(MONTHS.length, 12);
    assert.deepEqual(MONTHS.map((m) => m.name), ['Chet', 'Vaisakh', 'Jeth', 'Harh', 'Sawan', 'Bhadon', 'Assu', 'Katak', 'Maghar', 'Poh', 'Magh', 'Phagun']);
    assert.deepEqual(MONTHS.map((m) => m.start), [[3, 14], [4, 14], [5, 15], [6, 15], [7, 16], [8, 16], [9, 15], [10, 15], [11, 14], [12, 14], [1, 13], [2, 12]]);
    assert.deepEqual(MONTHS.map((m) => m.gurmukhi), ['ਚੇਤ', 'ਵੈਸਾਖ', 'ਜੇਠ', 'ਹਾੜ', 'ਸਾਵਣ', 'ਭਾਦੋਂ', 'ਅੱਸੂ', 'ਕੱਤਕ', 'ਮੱਘਰ', 'ਪੋਹ', 'ਮਾਘ', 'ਫੱਗਣ']);
  });

  test('todos los inicios de mes de 2026 dan día 1 del mes correcto', () => {
    MONTHS.forEach((m, i) => {
      const r = nanakshahiFromGregorian(2026, m.start[0], m.start[1]);
      assert.equal(r.monthIndex, i, `${m.name}: índice`);
      assert.equal(r.day, 1, `${m.name}: día`);
      // Enero y febrero son todavía del año anterior (557); marzo en adelante, 558.
      assert.equal(r.year, m.start[0] === 1 || m.start[0] === 2 ? 557 : 558, `${m.name}: año`);
      assert.deepEqual(gregorianFromNanakshahi(r.year, i, 1), { year: 2026, month: m.start[0], day: m.start[1] });
    });
  });

  test('cinco meses de 31 y siete de 30; Phagun 31 solo con febrero bisiesto', () => {
    assert.deepEqual(monthLengths(558), [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30, 30]);
    assert.deepEqual(monthLengths(555), [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30, 31]);
    assert.equal(daysInYear(558), 365);
    assert.equal(daysInYear(555), 366);
  });
});

describe('nanakshahi — oráculo de fechas fijas (wiki, línea 92‑145)', () => {
  // La fila «18 Harh = 16 Jun» de la wiki es internamente inconsistente con su
  // propia tabla de inicios (2 Harh = 16 Jun); se excluye y se documenta en §11.
  const fixed = [
    [3, 14, 0, 1], [3, 19, 0, 6], [4, 14, 1, 1], [4, 16, 1, 3], [4, 18, 1, 5],
    [5, 23, 2, 9], [6, 16, 3, 2], [7, 5, 3, 21], [7, 21, 4, 6], [7, 23, 4, 8],
    [8, 30, 5, 15], [9, 1, 5, 17], [9, 16, 6, 2], [9, 18, 6, 4], [9, 22, 6, 8],
    [10, 9, 6, 25], [10, 20, 7, 6], [10, 21, 7, 7], [11, 24, 8, 11], [12, 21, 9, 8],
    [12, 26, 9, 13],
  ];
  test('las fechas fijas coinciden con los inicios del informe', () => {
    for (const [m, d, monthIndex, day] of fixed) {
      const r = nanakshahiFromGregorian(2026, m, d);
      assert.equal(r.monthIndex, monthIndex, `${m}/${d} mes`);
      assert.equal(r.day, day, `${m}/${d} día`);
    }
  });
});

describe('nanakshahi — ida y vuelta y duración de los años', () => {
  test('todos los días 1990‑2040 vuelven a la misma fecha gregoriana', () => {
    const last = Date.UTC(2040, 11, 31);
    for (let t = Date.UTC(1990, 0, 1); t <= last; t += DAY) {
      const d = new Date(t);
      const ymd = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
      const n = nanakshahiFromGregorian(ymd.year, ymd.month, ymd.day);
      assert.deepEqual(gregorianFromNanakshahi(n.year, n.monthIndex, n.day), ymd, `${ymd.year}-${ymd.month}-${ymd.day}`);
    }
  });

  test('cada año tiene 12 meses que suman 365 o 366 días', () => {
    for (let year = 521; year <= 573; year++) {
      const lengths = monthLengths(year);
      assert.equal(lengths.length, 12);
      const sum = lengths.reduce((a, b) => a + b, 0);
      assert.equal(sum, daysInYear(year), `año ${year}`);
      assert.ok(sum === 365 || sum === 366, `año ${year}: ${sum}`);
      const first = gregorianFromNanakshahi(year, 0, 1);
      const last = gregorianFromNanakshahi(year, 11, lengths[11]);
      assert.deepEqual(first, { year: year + 1468, month: 3, day: 14 });
      const span = (Date.UTC(last.year, last.month - 1, last.day) - Date.UTC(first.year, first.month - 1, first.day)) / DAY + 1;
      assert.equal(span, sum, `año ${year}: lapso gregoriano`);
    }
  });

  test('fechas anteriores al 14/3/1469 se rechazan explícitamente', () => {
    assert.throws(() => nanakshahiFromGregorian(1469, 3, 13), {
      name: 'RangeError', message: 'Fecha anterior al año 1 Nanakshahi (14/3/1469)',
    });
    assert.throws(() => nanakshahiFromGregorian(1469, 2, 28), RangeError);
    assert.throws(() => nanakshahiFromGregorian(1000, 1, 1), RangeError);
    assert.equal(nanakshahiFromGregorian(1469, 3, 14).day, 1); // época: año 1, Chet 1
  });

  test('entradas inválidas se rechazan', () => {
    assert.throws(() => nanakshahiFromGregorian(2026, 2, 29));
    assert.throws(() => gregorianFromNanakshahi(558, 11, 31));
    assert.throws(() => gregorianFromNanakshahi(558, 12, 1));
  });
});

describe('nanakshahi — integración en la pestaña Indias', () => {
  test("secciones ['hindu', 'sikh', 'panchanga', 'learn'] y subpestaña Sikh rotulada en es y en", () => {
    assert.deepEqual(indian.sections, ['hindu', 'sikh', 'panchanga', 'learn']);
    assert.equal(UI.es.sec.sikh, 'Sikh');
    assert.equal(UI.en.sec.sikh, 'Sikh');
    // `T` es exportación nombrada de indian.js; el objeto por defecto no la expone.
    assert.deepEqual(Object.keys(INDIAN_T.es).sort(), Object.keys(INDIAN_T.en).sort());
    assert.ok(INDIAN_T.es.sikh.warn.includes('2014'));
    assert.ok(INDIAN_T.en.sikh.warn.includes('2014'));
  });
});
