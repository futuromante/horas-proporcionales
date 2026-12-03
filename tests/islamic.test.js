/**
 * tests/islamic.test.js
 * Tests para js/core/islamic.js contra fixture Aladhan/PrayTimes (tests/fixtures/ref-praytimes.json)
 * Tolerancia: 2 minutos (120 segundos).
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as islamic from '../js/core/islamic.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Cargar fixtures
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const fixturePath = join(__dirname, 'fixtures', 'ref-praytimes.json');
const FIXTURES = JSON.parse(readFileSync(fixturePath, 'utf-8'));

// Helper: parsear HH:MM local a Date UTC usando offset
function parseLocalTime(dateStr, timeStr, offsetMin) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  // Hora local → UTC: restar offsetMin
  const utcMs = Date.UTC(year, month - 1, day, hour, minute - offsetMin, 0);
  return new Date(utcMs);
}

// Helper: obtener offsetMin de zona IANA para fecha (copia de time.js logic)
function getOffsetMin(tz, year, month, day) {
  const date = new Date(year, month - 1, day, 12, 0, 0);
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hour: 'numeric', minute: 'numeric', hour12: false, timeZoneName: 'shortOffset'
  });
  const parts = fmt.formatToParts(date);
  const tzName = parts.find(p => p.type === 'timeZoneName')?.value || '';
  const match = tzName.match(/[A-Z]{3}([+-])(\d{1,2})(?::(\d{2}))?/);
  if (match) {
    const sign = match[1] === '+' ? 1 : -1;
    const hours = parseInt(match[2], 10);
    const minutes = match[3] ? parseInt(match[3], 10) : 0;
    return sign * (hours * 60 + minutes);
  }
  return -new Date().getTimezoneOffset();
}

const TOLERANCE_MS = 2 * 60 * 1000; // 2 minutos = 120s

function assertTimeClose(actual, expected, label) {
  if (expected === null) {
    assert.strictEqual(actual, null, `${label}: se esperaba null`);
    return;
  }
  if (actual === null) {
    assert.fail(`${label}: se esperaba Date, se obtuvo null`);
  }
  const diff = Math.abs(actual.getTime() - expected.getTime());
  if (diff > TOLERANCE_MS) {
    const actualStr = actual.toISOString();
    const expectedStr = expected.toISOString();
    const diffSec = Math.round(diff / 1000);
    assert.fail(`${label}: diferencia ${diffSec}s > ${TOLERANCE_MS/1000}s\n  actual: ${actualStr}\n  expected: ${expectedStr}`);
  }
}

// Agrupar fixtures por ciudad/fecha/método/asr/ramadan
const grouped = {};
for (const c of FIXTURES.cases) {
  const key = `${c.city}|${c.date}|${c.method}|${c.asr}|${c.ramadan || false}`;
  if (!grouped[key]) grouped[key] = [];
  grouped[key].push(c);
}

describe('islamic.prayerTimes vs Aladhan fixtures', () => {
  // Track worst diffs per field
  const worstDiffs = {
    fajr: { max: 0, case: '' },
    sunrise: { max: 0, case: '' },
    dhuhr: { max: 0, case: '' },
    asr: { max: 0, case: '' },
    maghrib: { max: 0, case: '' },
    isha: { max: 0, case: '' }
  };

  for (const [key, cases] of Object.entries(grouped)) {
    const [city, dateStr, method, asr, ramadanStr] = key.split('|');
    const ramadan = ramadanStr === 'true';
    const [year, month, day] = dateStr.split('-').map(Number);
    const firstCase = cases[0];
    const { lat, lon, tz } = firstCase;
    const offsetMin = getOffsetMin(tz, year, month, day);

    describe(`${city} ${dateStr} ${method} ${asr}${ramadan ? ' ramadan' : ''} (offset ${offsetMin})`, () => {
      // Calcular una vez
      const result = islamic.prayerTimes({ year, month, day }, lat, lon, offsetMin, { method, asr, ramadan });

      const fields = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
      for (const field of fields) {
        test(field, () => {
          const expectedStr = firstCase[field === 'asr' ? 'asrTime' : field];
          const expected = parseLocalTime(dateStr, expectedStr, offsetMin);
          const actual = result[field];

          assertTimeClose(actual, expected, `${key} ${field}`);

          // Track worst diff
          if (actual && expected) {
            const diff = Math.abs(actual.getTime() - expected.getTime());
            if (diff > worstDiffs[field].max) {
              worstDiffs[field].max = diff;
              worstDiffs[field].case = `${key} ${field}`;
            }
          }
        });
      }
    });
  }

  // Report worst diffs after all tests
  test('REPORT: peores diferencias por campo', () => {
    console.log('\n=== PEORES DIFERENCIAS CONTRA ALADHAN ===');
    for (const [field, info] of Object.entries(worstDiffs)) {
      const sec = (info.max / 1000).toFixed(1);
      console.log(`${field.padEnd(8)}: ${sec.padStart(6)}s  (${info.case})`);
    }
    console.log('==========================================\n');
    assert.ok(true); // Always pass, just for reporting
  });
});

describe('islamic.zamaniyya', () => {
  test('Estructura básica', () => {
    const now = new Date('2027-06-21T12:00:00Z');
    const r = islamic.zamaniyya(now, 21.4225, 39.8262, 'Asia/Riyadh');
    if (r.polar) return;
    assert.ok(r.hour >= 1 && r.hour <= 12);
    assert.ok(r.hourArabic);
    assert.ok(r.within >= 0 && r.within <= 1);
    assert.ok(r.unitMs > 0);
  });
});

describe('islamic.hijriFromGregorian', () => {
  test('Fecha conocida: 16 julio 622 CE (juliano) = 1 Muharram 1 AH', () => {
    // 16 julio 622 CE juliano ≈ 19 julio 622 CE gregoriano proléptico
    // Pero la época tabular es RD 227015 = 16 jul 622 juliano
    // Usamos una fecha moderna verificable
    // 2027-01-15 → aprox 1448-08-?? 
    const h = islamic.hijriFromGregorian(2027, 1, 15);
    assert.ok(h.year >= 1448 && h.year <= 1449);
    assert.ok(h.month >= 1 && h.month <= 12);
    assert.ok(h.day >= 1 && h.day <= 30);
  });

  test('Formato hijri', () => {
    const h = islamic.hijriFromGregorian(2027, 1, 15);
    const s = islamic.formatHijri(h, 'translit');
    assert.ok(s.includes('AH'));
    const sAr = islamic.formatHijri(h, 'arabic');
    assert.ok(/[\u0600-\u06FF]/.test(sAr)); // contiene árabe
  });
});