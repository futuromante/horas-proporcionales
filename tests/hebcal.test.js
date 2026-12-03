// Tests del calendario hebreo contra valores de hebcal.com (tests/fixtures).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as h from '../js/core/hebcal.js';

const fx = (f) => JSON.parse(readFileSync(new URL(`./fixtures/${f}`, import.meta.url)));
const MON = { Nisan: 1, Iyyar: 2, Sivan: 3, Tamuz: 4, Av: 5, Elul: 6, Tishrei: 7, Cheshvan: 8, Kislev: 9, Tevet: 10, 'Sh’vat': 11, Adar: 12, 'Adar I': 12, 'Adar II': 13 };

test('dejiot explicadas = fórmula compacta de Reingold & Dershowitz (años 1–6999)', () => {
  for (let y = 1; y < 7000; y++) assert.equal(h.hebrewNewYear(y), h.hebrewNewYearRD(y), `año ${y}`);
});

test('longitudes de año conocidas', () => {
  assert.equal(h.yearLength(5784), 383); assert.equal(h.yearLength(5785), 355);
  assert.equal(h.yearLength(5786), 354); assert.equal(h.yearLength(5787), 385);
});

test('conversión gregoriano ↔ hebreo vs hebcal (ida y vuelta)', () => {
  for (const r of fx('ref-hebdate.json')) {
    const [Y, M, D] = r.g.split('-').map(Number);
    const x = h.hebrewFromGregorian({ year: Y, month: M, day: D });
    assert.deepEqual([x.year, x.month, x.day], [r.hy, MON[r.hm], r.hd], r.g);
    assert.deepEqual(h.gregorianFromHebrew(x.year, x.month, x.day), { year: Y, month: M, day: D });
  }
});

test('ida y vuelta RD ↔ hebreo, 1900–2100', () => {
  for (let rd = h.fixedFromGregorian(1900, 1, 1); rd < h.fixedFromGregorian(2100, 1, 1); rd += 3) {
    const x = h.hebrewFromFixed(rd);
    assert.equal(h.fixedFromHebrew(x.year, x.month, x.day), rd);
  }
});

test('guematria', () => {
  assert.equal(h.gematria(5787), 'תשפ״ז'); assert.equal(h.gematria(5708), 'תש״ח');
  assert.equal(h.gematria(15), 'ט״ו'); assert.equal(h.gematria(16), 'ט״ז'); assert.equal(h.gematria(1), 'א׳');
});

for (const mode of ['diaspora', 'israel']) {
  test(`parashá semanal 2024–2045 (${mode}) vs hebcal`, () => {
    for (const it of fx('ref-parasha-2024-2045.json')[mode]) {
      const [Y, M, D] = it.date.split('-').map(Number);
      const r = h.parasha({ year: Y, month: M, day: D }, { israel: mode === 'israel' });
      assert.equal(r.en, it.title.replace('Parashat ', ''), it.date);
    }
  });
}

test('festividades mayores 2027 (diáspora) vs hebcal', () => {
  const map = { 'Purim': 'purim', 'Pesach I': 'pesach-1', 'Shavuot I': 'shavuot-1', 'Tish’a B’Av': 'tisha-bav', 'Rosh Hashana 5788': 'rosh-hashana-1', 'Yom Kippur': 'yom-kippur', 'Sukkot I': 'sukkot-1', 'Simchat Torah': 'simchat-torah' };
  const all = [...h.holidays(5787), ...h.holidays(5788)];
  for (const it of fx('ref-hebcal-2027-diaspora.json')) {
    const key = map[it.title]; if (!key) continue;
    const [Y, M, D] = it.date.split('-').map(Number);
    assert.ok(all.some((x) => x.key === key && x.date.year === Y && x.date.month === M && x.date.day === D), `${it.title} ${it.date}`);
  }
});
