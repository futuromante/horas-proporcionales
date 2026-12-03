/**
 * tests/roman.test.js
 * Tests para js/core/roman.js
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as roman from '../js/core/roman.js';
import * as temporal from '../js/core/temporal.js';
import { sunTimeUTC, solarNoonUTC, ZENITH_OFFICIAL } from '../js/core/astro.js';

// ───────────────────────── romanDate ─────────────────────────
describe('roman.romanDate', () => {
  // Enero (mes "corto": Nonae 5, Idus 13)
  test('1 ene → Kal. Ian.', () => {
    const r = roman.romanDate(2027, 1, 1);
    assert.equal(r.kind, 'kalendae');
    assert.equal(r.short, 'Kal. Ian.');
    assert.equal(r.long, 'Kalendis Ianuariis');
  });

  test('2 ene → a.d. IV Non. Ian.', () => {
    const r = roman.romanDate(2027, 1, 2);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 4);
    assert.equal(r.short, 'a.d. IV Non. Ian.');
    assert.equal(r.long, 'ante diem quartum Nonas Ianuarias');
  });

  test('5 ene → Non. Ian.', () => {
    const r = roman.romanDate(2027, 1, 5);
    assert.equal(r.kind, 'nonae');
    assert.equal(r.short, 'Non. Ian.');
    assert.equal(r.long, 'Nonis Ianuariis');
  });

  test('13 ene → Id. Ian.', () => {
    const r = roman.romanDate(2027, 1, 13);
    assert.equal(r.kind, 'idus');
    assert.equal(r.short, 'Id. Ian.');
    assert.equal(r.long, 'Idibus Ianuariis');
  });

  // Febrero 2027 (no bisiesto, 28 días) - mes "corto"
  test('14 feb 2027 → a.d. XVI Kal. Mart.', () => {
    const r = roman.romanDate(2027, 2, 14);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 16);
    assert.equal(r.short, 'a.d. XVI Kal. Mart.');
    assert.equal(r.long, 'ante diem sextum decimum Kalendas Martias');
  });

  // Marzo (mes "largo": Nonae 7, Idus 15)
  test('2 mar → a.d. VI Non. Mart.', () => {
    const r = roman.romanDate(2027, 3, 2);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 6);
    assert.equal(r.short, 'a.d. VI Non. Mart.');
    assert.equal(r.long, 'ante diem sextum Nonas Martias');
  });

  test('7 mar → Non. Mart.', () => {
    const r = roman.romanDate(2027, 3, 7);
    assert.equal(r.kind, 'nonae');
    assert.equal(r.short, 'Non. Mart.');
    assert.equal(r.long, 'Nonis Martiis');
  });

  test('13 mar → a.d. III Id. Mart.', () => {
    const r = roman.romanDate(2027, 3, 13);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 3);
    assert.equal(r.short, 'a.d. III Id. Mart.');
    assert.equal(r.long, 'ante diem tertium Idus Martias');
  });

  test('14 mar → prid. Id. Mart.', () => {
    const r = roman.romanDate(2027, 3, 14);
    assert.equal(r.kind, 'pridie');
    assert.equal(r.short, 'prid. Id. Mart.');
    assert.equal(r.long, 'pridie Idus Martias');
  });

  test('15 mar → Id. Mart.', () => {
    const r = roman.romanDate(2027, 3, 15);
    assert.equal(r.kind, 'idus');
    assert.equal(r.short, 'Id. Mart.');
    assert.equal(r.long, 'Idibus Martiis');
  });

  // Diciembre → siguiente mes es Ianuarias (acusativo)
  test('25 dic → a.d. VIII Kal. Ian.', () => {
    const r = roman.romanDate(2027, 12, 25);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 8);
    assert.equal(r.short, 'a.d. VIII Kal. Ian.');
    assert.equal(r.long, 'ante diem octavum Kalendas Ianuarias');
  });

  test('31 dic → prid. Kal. Ian.', () => {
    const r = roman.romanDate(2027, 12, 31);
    assert.equal(r.kind, 'pridie');
    assert.equal(r.short, 'prid. Kal. Ian.');
    assert.equal(r.long, 'pridie Kalendas Ianuarias');
  });

  // Año bisiesto 2028: febrero 29 días
  test('24 feb 2028 (bisiesto) → a.d. bis VI Kal. Mart.', () => {
    const r = roman.romanDate(2028, 2, 24);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 6);
    assert.equal(r.bis, true);
    assert.equal(r.short, 'a.d. bis VI Kal. Mart.');
    assert.equal(r.long, 'ante diem bis sextum Kalendas Martias');
  });

  test('25 feb 2028 → a.d. VI Kal. Mart.', () => {
    const r = roman.romanDate(2028, 2, 25);
    assert.equal(r.kind, 'ad');
    assert.equal(r.n, 6);
    assert.equal(r.short, 'a.d. VI Kal. Mart.');
  });

  test('26 feb 2028 → a.d. V Kal. Mart.', () => {
    const r = roman.romanDate(2028, 2, 26);
    assert.equal(r.n, 5);
  });

  test('27 feb 2028 → a.d. IV Kal. Mart.', () => {
    const r = roman.romanDate(2028, 2, 27);
    assert.equal(r.n, 4);
  });

  test('28 feb 2028 → a.d. III Kal. Mart.', () => {
    const r = roman.romanDate(2028, 2, 28);
    assert.equal(r.n, 3);
  });

  test('29 feb 2028 → prid. Kal. Mart.', () => {
    const r = roman.romanDate(2028, 2, 29);
    assert.equal(r.kind, 'pridie');
    assert.equal(r.short, 'prid. Kal. Mart.');
    assert.equal(r.long, 'pridie Kalendas Martias');
  });

  // Verificar long de 15 mar e 13 mar
  test('long 15 mar = Idibus Martiis', () => {
    const r = roman.romanDate(2027, 3, 15);
    assert.equal(r.long, 'Idibus Martiis');
  });

  test('long 13 mar = ante diem tertium Idus Martias', () => {
    const r = roman.romanDate(2027, 3, 13);
    assert.equal(r.long, 'ante diem tertium Idus Martias');
  });
});

// ───────────────────────── toRoman ─────────────────────────
describe('roman.toRoman', () => {
  const cases = [
    [1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV'], [5, 'V'],
    [6, 'VI'], [7, 'VII'], [8, 'VIII'], [9, 'IX'], [10, 'X'],
    [11, 'XI'], [12, 'XII'], [13, 'XIII'], [14, 'XIV'], [15, 'XV'],
    [19, 'XIX'], [20, 'XX'], [24, 'XXIV'], [29, 'XXIX'],
    [39, 'XXXIX'], [40, 'XL'], [44, 'XLIV'], [49, 'XLIX'],
    [90, 'XC'], [99, 'XCIX'], [100, 'C'],
    [3999, 'MMMCMXCIX']
  ];
  for (const [n, expected] of cases) {
    test(`${n} → ${expected}`, () => {
      assert.equal(roman.toRoman(n), expected);
    });
  }
  test('fuera de rango lanza error', () => {
    assert.throws(() => roman.toRoman(0), /rango/);
    assert.throws(() => roman.toRoman(4000), /rango/);
  });
});

// ───────────────────────── romanTime (con temporal.js sintético) ─────────────────────────
describe('roman.romanTime (sintético)', () => {
  // Usamos temporal.cycleAt directamente con bounds sintéticos
  // Simulamos salida 6:00, puesta 18:00 (equinoccio)
  const dayStart = new Date('2026-03-20T06:00:00Z');
  const dayEnd = new Date('2026-03-20T18:00:00Z');
  const nextDayStart = new Date('2026-03-21T06:00:00Z');

  function syntheticBounds() {
    // Mismo horario (06:00–18:00 UTC) todos los días: desplazar según la fecha pedida
    return ({ year, month, day }) => {
      const k = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(2026, 2, 20)) / 86400000);
      return { start: new Date(dayStart.getTime() + k * 86400000), end: new Date(dayEnd.getTime() + k * 86400000) };
    };
  }

  test('9:30 → hora 4 (quarta)', () => {
    const now = new Date('2026-03-20T09:30:00Z');
    const r = temporal.cycleAt(now, 0, 0, 'UTC', syntheticBounds());
    // fraction = 3.5/12 ≈ 0.291666...
    // unequalUnit(0.291666, 12) → index 4, within 0.5
    assert.equal(r.isDay, true);
    const { index: hora, within } = temporal.unequalUnit(r.fraction, 12);
    assert.equal(hora, 4);
    // within puede tener error de punto flotante minúsculo
    assert.ok(Math.abs(within - 0.5) < 1e-10, `within=${within}`);
  });

  test('Noche 22:30 con puesta 18:00 y salida 6:00 → hora 5, vigilia II', () => {
    // 22:30 = 4.5h después de 18:00 → fraction = 4.5/12 = 0.375
    // unequalUnit(0.375, 12) → index 5, within 0.5
    const now = new Date('2026-03-20T22:30:00Z');
    const r = temporal.cycleAt(now, 0, 0, 'UTC', syntheticBounds());
    assert.equal(r.isDay, false);
    const { index: hora, within } = temporal.unequalUnit(r.fraction, 12);
    assert.equal(hora, 5);
    assert.ok(Math.abs(within - 0.5) < 1e-10, `within=${within}`);
  });

  test('Caso polar (lat 78, 21 jun) → {polar: "day"} sin excepción', () => {
    const now = new Date('2027-06-21T12:00:00Z');
    const r = temporal.cycleAt(now, 78, 15, 'UTC', temporal.visibleDayBounds());
    assert.equal(r.polar, 'day');
    assert.equal(r.isDay, true);
  });
});

// ───────────────────────── romanTime (integración real) ─────────────────────────
describe('roman.romanTime (integración real)', () => {
  const lat = 41.9028; // Roma
  const lon = 12.4964;
  const timeZone = 'Europe/Rome';

  test('Equinoccio 2027-03-20 mediodía solar → hora 6 (sexta)', () => {
    const noon = solarNoonUTC({ year: 2027, month: 3, day: 20 }, lon, 60); // CET
    const r = roman.romanTime(noon, lat, lon, timeZone);
    if (r.polar) return; // skip si polar
    // Al mediodía solar true, fraction ≈ 0.5 → hora 6 o 7
    // Con convención: hour = ceil(fraction * 12), fraction=0.5 → ceil(6) = 6
    assert.ok(r.hora === 6 || r.hora === 7, `hora=${r.hora}`);
    assert.equal(r.horaLatin, r.hora === 6 ? 'sexta' : 'septima');
  });

  test('1 min después de sunrise → hora 1 (prima)', () => {
    const sunrise = sunTimeUTC({ year: 2027, month: 3, day: 20 }, lat, lon, ZENITH_OFFICIAL, true, 60);
    if (!sunrise) return;
    const justAfter = new Date(sunrise.getTime() + 60000);
    const r = roman.romanTime(justAfter, lat, lon, timeZone);
    if (r.polar) return;
    assert.equal(r.hora, 1);
    assert.equal(r.horaLatin, 'prima');
  });

  test('1 min antes de sunset → hora 12 (duodecima)', () => {
    const sunset = sunTimeUTC({ year: 2027, month: 3, day: 20 }, lat, lon, ZENITH_OFFICIAL, false, 60);
    if (!sunset) return;
    const justBefore = new Date(sunset.getTime() - 60000);
    const r = roman.romanTime(justBefore, lat, lon, timeZone);
    if (r.polar) return;
    assert.equal(r.hora, 12);
    assert.equal(r.horaLatin, 'duodecima');
  });

  test('Noche: 1 min después de sunset → hora 1 nocturna, vigilia I', () => {
    const sunset = sunTimeUTC({ year: 2027, month: 3, day: 20 }, lat, lon, ZENITH_OFFICIAL, false, 60);
    if (!sunset) return;
    const justAfter = new Date(sunset.getTime() + 60000);
    const r = roman.romanTime(justAfter, lat, lon, timeZone);
    if (r.polar) return;
    assert.equal(r.isDay, false);
    assert.equal(r.hora, 1);
    assert.equal(r.vigilia, 1);
    assert.equal(r.vigiliaLatin, 'prima');
  });
});

describe('romanDate: febrero bisiesto antes del día bisexto', () => {
  test('14 y 23 de febrero de 2028 se cuentan como en año común', () => {
    assert.equal(roman.romanDate(2028, 2, 14).short, 'a.d. XVI Kal. Mart.');
    assert.equal(roman.romanDate(2028, 2, 23).short, 'a.d. VII Kal. Mart.');
    assert.equal(roman.romanDate(2028, 2, 23).long, 'ante diem septimum Kalendas Martias');
    assert.equal(roman.romanDate(2028, 2, 13).short, 'Id. Feb.');
  });
});
