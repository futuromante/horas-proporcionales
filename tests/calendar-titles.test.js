/**
 * tests/calendar-titles.test.js — títulos cruzados del calendario hebreo/gregoriano.
 * Casos límite: cruce de Rosh Hashaná, Adar I/II en año bisiesto, meses de 29 y 30 días,
 * y un mes gregoriano que abarca tres meses hebreos.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  nextHebrewMonth, hebrewMonthsInGregorian, gregorianMonthsInHebrew,
  formatHebrewRange, formatGregorianRange, gregorianPanelTitle, hebrewPanelTitle,
  gregorianMonthLabel, describeHebrew,
} from '../js/civs/hebrew/calendar-titles.js';
import { daysInMonth, isLeapYear, gregorianFromHebrew, hebrewFromGregorian } from '../js/core/hebcal.js';

describe('nextHebrewMonth (año civil cambia en Tishrei)', () => {
  test('Elul → Tishrei del año siguiente', () => {
    assert.deepEqual(nextHebrewMonth(5786, 6), { year: 5787, month: 7 });
  });
  test('Adar de año común → Nisán del mismo año', () => {
    assert.equal(isLeapYear(5786), false);
    assert.deepEqual(nextHebrewMonth(5786, 12), { year: 5786, month: 1 });
  });
  test('Adar I de año bisiesto → Adar II; Adar II → Nisán del mismo año', () => {
    assert.equal(isLeapYear(5787), true);
    assert.deepEqual(nextHebrewMonth(5787, 12), { year: 5787, month: 13 });
    assert.deepEqual(nextHebrewMonth(5787, 13), { year: 5787, month: 1 });
  });
});

describe('diciembre de 2026 (el mes de la captura): Kislev–Tevet 5787', () => {
  test('la grilla gregoriana abarca Kislev y Tevet 5787', () => {
    const m = hebrewMonthsInGregorian(2026, 12);
    assert.deepEqual(m.map((x) => [x.nameEs, x.year]), [['Kislev', 5787], ['Tevet', 5787]]);
    const t = gregorianPanelTitle(2026, 12, 'es');
    assert.match(t.primary, /diciembre/i);
    assert.match(t.primary, /2026/);
    assert.equal(t.rangeLatin, 'Kislev–Tevet 5787');
    assert.equal(t.rangeHe, 'כִּסְלֵו–טֵבֵת תשפ״ז');
    assert.ok(t.aria.includes('Kislev–Tevet 5787'));
  });
  test('el panel hebreo (mes de el día 1) es Kislev 5787 y abarca noviembre–diciembre 2026', () => {
    const first = hebrewFromGregorian({ year: 2026, month: 12, day: 1 });
    assert.equal(first.monthName.es, 'Kislev');
    const t = hebrewPanelTitle(first.year, first.month, 'es');
    assert.equal(t.primaryLatin, 'Kislev 5787');
    assert.equal(t.primaryHe, 'כִּסְלֵו תשפ״ז');
    assert.equal(t.rangeGregorian, 'noviembre–diciembre 2026');
    // Kislev 5787: 30 días, 11 nov – 10 dic
    assert.equal(daysInMonth(5787, 9), 30);
    const a = gregorianFromHebrew(5787, 9, 1);
    const b = gregorianFromHebrew(5787, 9, 30);
    assert.deepEqual(a, { year: 2026, month: 11, day: 11 });
    assert.deepEqual(b, { year: 2026, month: 12, day: 10 });
  });
  test('en inglés usa Cheshvan/Kislev/Tevet y December', () => {
    const t = gregorianPanelTitle(2026, 12, 'en');
    assert.match(t.primary, /December/i);
    assert.equal(t.rangeLatin, 'Kislev–Tevet 5787');
    const h = hebrewPanelTitle(5787, 9, 'en');
    assert.match(h.rangeGregorian, /November–December 2026/);
  });
});

describe('cruce de Rosh Hashaná', () => {
  test('septiembre de 2026: Elul 5786–Tishrei 5787, con ambos años en hebreo', () => {
    const m = hebrewMonthsInGregorian(2026, 9);
    assert.equal(m[0].nameEs, 'Elul');
    assert.equal(m[0].year, 5786);
    assert.equal(m[m.length - 1].nameEs, 'Tishrei');
    assert.equal(m[m.length - 1].year, 5787);
    const r = formatHebrewRange(m, 'es');
    assert.equal(r.latin, 'Elul 5786–Tishrei 5787');
    assert.equal(r.he, 'אֱלוּל תשפ״ו–תִּשְׁרֵי תשפ״ז');
    const t = gregorianPanelTitle(2026, 9, 'es');
    assert.match(t.primary, /septiembre/i);
    assert.equal(t.rangeLatin, r.latin);
  });
  test('el panel de Elul 5786 abarca agosto–septiembre 2026 (29 días)', () => {
    assert.equal(daysInMonth(5786, 6), 29);
    const t = hebrewPanelTitle(5786, 6, 'es');
    assert.equal(t.primaryLatin, 'Elul 5786');
    assert.equal(t.rangeGregorian, 'agosto–septiembre 2026');
  });
});

describe('Adar I / Adar II en año bisiesto hebreo (5787)', () => {
  test('5787 es bisiesto y el mes 12 se llama Adar I, no Adar', () => {
    assert.equal(isLeapYear(5787), true);
    const d = describeHebrew(5787, 12);
    assert.equal(d.nameEs, 'Adar I');
    assert.equal(d.nameHe, 'אֲדָר א׳');
    assert.equal(describeHebrew(5787, 13).nameEs, 'Adar II');
    assert.equal(describeHebrew(5787, 13).nameHe, 'אֲדָר ב׳');
    // año común: mes 12 es Adar a secas
    assert.equal(describeHebrew(5786, 12).nameEs, 'Adar');
  });
  test('febrero de 2027: Shvat–Adar I 5787', () => {
    const t = gregorianPanelTitle(2027, 2, 'es');
    assert.equal(t.rangeLatin, 'Shvat–Adar I 5787');
    assert.ok(t.rangeHe.includes('אֲדָר א׳'));
    assert.ok(!t.rangeLatin.includes('Adar II'));
  });
  test('marzo de 2027: Adar I–Adar II 5787', () => {
    const t = gregorianPanelTitle(2027, 3, 'es');
    assert.equal(t.rangeLatin, 'Adar I–Adar II 5787');
    assert.ok(t.rangeHe.includes('אֲדָר א׳'));
    assert.ok(t.rangeHe.includes('אֲדָר ב׳'));
  });
  test('Adar I (30 días) abarca febrero–marzo 2027; Adar II (29) marzo–abril 2027', () => {
    assert.equal(daysInMonth(5787, 12), 30);
    assert.equal(daysInMonth(5787, 13), 29);
    assert.equal(hebrewPanelTitle(5787, 12, 'es').rangeGregorian, 'febrero–marzo 2027');
    assert.equal(hebrewPanelTitle(5787, 13, 'es').rangeGregorian, 'marzo–abril 2027');
  });
});

describe('meses de 29 y 30 días', () => {
  test('Tevet tiene siempre 29 días y Tevet 5787 cruza el año gregoriano', () => {
    assert.equal(daysInMonth(5787, 10), 29);
    const t = hebrewPanelTitle(5787, 10, 'es');
    assert.equal(t.primaryLatin, 'Tevet 5787');
    assert.equal(t.rangeGregorian, 'diciembre 2026 – enero 2027');
    const g = gregorianMonthsInHebrew(5787, 10);
    assert.deepEqual(g, [{ year: 2026, month: 12 }, { year: 2027, month: 1 }]);
  });
  test('Kislev deficiente (29 días, 5784) y completo (30 días, 5785)', () => {
    assert.equal(daysInMonth(5784, 9), 29);
    assert.equal(daysInMonth(5785, 9), 30);
    // Kislev 5785 cabe entero en diciembre de 2024
    const g = gregorianMonthsInHebrew(5785, 9);
    assert.deepEqual(g, [{ year: 2024, month: 12 }]);
    assert.equal(formatGregorianRange(g, 'es'), 'diciembre 2024');
    // Kislev 5784 (29) cruza noviembre–diciembre 2023
    assert.equal(hebrewPanelTitle(5784, 9, 'es').rangeGregorian, 'noviembre–diciembre 2023');
  });
  test('diciembre de 2024 empieza el 30 de Jeshván (mes de 30 días) y termina el 30 de Kislev', () => {
    assert.equal(daysInMonth(5785, 8), 30);
    const t = gregorianPanelTitle(2024, 12, 'es');
    assert.equal(t.rangeLatin, 'Jeshván–Kislev 5785');
    const first = hebrewFromGregorian({ year: 2024, month: 12, day: 1 });
    assert.equal(first.day, 30);
    assert.equal(first.monthName.es, 'Jeshván');
  });
});

describe('mes gregoriano que abarca tres meses hebreos', () => {
  test('mayo de 2022: Nisán–Iyar–Siván 5782', () => {
    const m = hebrewMonthsInGregorian(2022, 5);
    assert.equal(m.length, 3);
    assert.deepEqual(m.map((x) => x.nameEs), ['Nisán', 'Iyar', 'Siván']);
    assert.equal(formatHebrewRange(m, 'es').latin, 'Nisán–Iyar–Siván 5782');
  });
  test('marzo de 2033 (bisiesto): Adar I–Adar II–Nisán 5793', () => {
    const t = gregorianPanelTitle(2033, 3, 'es');
    assert.equal(t.rangeLatin, 'Adar I–Adar II–Nisán 5793');
    assert.ok(t.rangeHe.includes('אֲדָר א׳'));
    assert.ok(t.rangeHe.includes('אֲדָר ב׳'));
  });
});

describe('etiquetas gregorianas', () => {
  test('español incluye «de» en el título principal y no en el rango cruzado', () => {
    assert.match(gregorianMonthLabel(2026, 12, 'es'), /diciembre de 2026/i);
    assert.equal(formatGregorianRange([{ year: 2026, month: 12 }, { year: 2027, month: 1 }], 'es'), 'diciembre 2026 – enero 2027');
  });
});
