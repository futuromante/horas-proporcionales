/**
 * tests/astro.test.js
 * Tests para js/core/astro.js usando fixtures de hebcal.com
 * Tolerancia: 90 segundos (1.5 minutos) para tiempos astronómicos.
 */

import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import * as astro from '../js/core/astro.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Cargar fixtures
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const fixturePath = join(__dirname, 'fixtures', 'ref-hebcal.json');
const FIXTURES = JSON.parse(readFileSync(fixturePath, 'utf-8'));

/**
 * Obtiene el offset en minutos de una zona horaria IANA para una fecha dada.
 * Usa Intl.DateTimeFormat (disponible en Node 24).
 * @param {string} tz - Zona horaria IANA (ej. "Asia/Jerusalem")
 * @param {number} year - Año
 * @param {number} month - Mes (1-12)
 * @param {number} day - Día
 * @returns {number} Offset en minutos (UTC+ = positivo)
 */
function getTimezoneOffset(tz, year, month, day) {
  // Crear fecha a mediodía local para evitar ambigüedades de DST en transiciones
  const date = new Date(year, month - 1, day, 12, 0, 0);
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
    timeZoneName: 'shortOffset'
  });
  const parts = fmt.formatToParts(date);
  const tzName = parts.find(p => p.type === 'timeZoneName')?.value || '';
  // Parsear offset del formato "GMT+2" o "GMT-04:00"
  const match = tzName.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) {
    // Fallback: usar getTimezoneOffset de la fecha construida en la zona
    // (menos confiable cerca de transiciones DST)
    const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const fmt2 = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
    const localStr = fmt2.format(d);
    const [h, m] = localStr.split(':').map(Number);
    const utcHour = 12;
    const offsetMin = (h - utcHour) * 60 + m;
    return -offsetMin; // Invertir: offset local = UTC + offset
  }
  const sign = match[1] === '+' ? 1 : -1;
  const hours = parseInt(match[2], 10);
  const minutes = match[3] ? parseInt(match[3], 10) : 0;
  return sign * (hours * 60 + minutes);
}

/**
 * Compara dos Dates y verifica que la diferencia sea <= toleranceMs.
 * @param {Date|null} actual
 * @param {Date|null} expected
 * @param {number} toleranceMs
 * @param {string} label
 */
function assertTimeClose(actual, expected, toleranceMs, label) {
  if (expected === null) {
    assert.strictEqual(actual, null, `${label}: se esperaba null (polar)`);
    return;
  }
  if (actual === null) {
    assert.fail(`${label}: se esperaba Date, se obtuvo null`);
  }
  const diff = Math.abs(actual.getTime() - expected.getTime());
  if (diff > toleranceMs) {
    const actualStr = actual.toISOString();
    const expectedStr = expected.toISOString();
    assert.fail(`${label}: diferencia ${Math.round(diff/1000)}s > ${toleranceMs/1000}s\n  actual: ${actualStr}\n  expected: ${expectedStr}`);
  }
}

describe('astro.js - Funciones astronómicas básicas', () => {
  test('julianDay: J2000.0 = 2451545.0', () => {
    const jd = astro.julianDay({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, second: 0 });
    assert.equal(Math.abs(jd - 2451545.0) < 1e-10, true);
  });

  test('julianDay: conocido 2026-03-20 00:00 UT', () => {
    // 2026-03-20 00:00 UT = JD 2461119.5
    const jd = astro.julianDay({ year: 2026, month: 3, day: 20, hour: 0, minute: 0, second: 0 });
    assert.equal(Math.abs(jd - 2461119.5) < 0.001, true);
  });

  test('julianCentury: J2000.0 = 0', () => {
    const T = astro.julianCentury(2451545.0);
    assert.equal(Math.abs(T) < 1e-15, true);
  });

  test('solarDeclination: equinoccio de marzo ~ 0°', () => {
    // Equinoccio marzo 2026 ~ 20 de marzo
    const jd = astro.julianDay({ year: 2026, month: 3, day: 20, hour: 12, minute: 0 });
    const T = astro.julianCentury(jd);
    const dec = astro.solarDeclination(T);
    assert.equal(Math.abs(dec) < 1.0, true); // Cerca de 0°
  });

  test('solarDeclination: solsticio junio ~ +23.44°', () => {
    const jd = astro.julianDay({ year: 2026, month: 6, day: 21, hour: 12, minute: 0 });
    const T = astro.julianCentury(jd);
    const dec = astro.solarDeclination(T);
    assert.equal(Math.abs(dec - 23.44) < 0.1, true);
  });

  test('solarDeclination: solsticio diciembre ~ -23.44°', () => {
    const jd = astro.julianDay({ year: 2026, month: 12, day: 21, hour: 12, minute: 0 });
    const T = astro.julianCentury(jd);
    const dec = astro.solarDeclination(T);
    assert.equal(Math.abs(dec + 23.44) < 0.1, true);
  });

  test('equationOfTime: rango razonable ±20 min', () => {
    for (const month of [1, 3, 6, 9, 12]) {
      const jd = astro.julianDay({ year: 2026, month, day: 15, hour: 12 });
      const T = astro.julianCentury(jd);
      const eqt = astro.equationOfTime(T);
      assert.equal(eqt >= -20 && eqt <= 20, true, `EqT fuera de rango en mes ${month}: ${eqt}`);
    }
  });

  test('hourAngle: caso normal devuelve ángulo', () => {
    const H = astro.hourAngle(31.77, 0, 90.833); // Jerusalén, equinoccio, sunrise oficial
    assert.equal(typeof H === 'number' && !isNaN(H) && H > 0 && H < 180, true);
  });

  test('hourAngle: caso polar (lat 78, junio, sunrise) devuelve NaN', () => {
    // Latitud 78°N, 21 junio, declinación ~ +23.4°, cenit 90.833
    // cos(H) = (cos(90.833) - sin(78)*sin(23.4)) / (cos(78)*cos(23.4)) < -1
    const H = astro.hourAngle(78, 23.44, 90.833);
    assert.equal(isNaN(H), true);
  });
});

describe('astro.js - sunTimeUTC vs hebcal fixtures', () => {
  const TOLERANCE_MS = 90 * 1000; // 90 segundos

  for (const [key, fixture] of Object.entries(FIXTURES)) {
    const [city, dateStr] = key.split('|');
    const [year, month, day] = dateStr.split('-').map(Number);
    const { lat, lon, tz, times } = fixture;
    const offsetMin = getTimezoneOffset(tz, year, month, day);

    describe(`${city} ${dateStr} (offset ${offsetMin} min)`, () => {
      test('sunrise (90.833°)', () => {
        const expected = new Date(times.sunrise);
        const actual = astro.sunTimeUTC({ year, month, day }, lat, lon, astro.ZENITH_OFFICIAL, true, offsetMin);
        assertTimeClose(actual, expected, TOLERANCE_MS, `sunrise ${city} ${dateStr}`);
      });

      test('sunset (90.833°)', () => {
        const expected = new Date(times.sunset);
        const actual = astro.sunTimeUTC({ year, month, day }, lat, lon, astro.ZENITH_OFFICIAL, false, offsetMin);
        assertTimeClose(actual, expected, TOLERANCE_MS, `sunset ${city} ${dateStr}`);
      });

      test('chatzot (solar noon)', () => {
        const expected = new Date(times.chatzot);
        const actual = astro.solarNoonUTC({ year, month, day }, lon, offsetMin);
        assertTimeClose(actual, expected, TOLERANCE_MS, `chatzot ${city} ${dateStr}`);
      });

      test('alotHaShachar 16.1°', () => {
        const expected = new Date(times.alotHaShachar);
        const actual = astro.sunTimeUTC({ year, month, day }, lat, lon, astro.ZENITH_16_1, true, offsetMin);
        assertTimeClose(actual, expected, TOLERANCE_MS, `alot16_1 ${city} ${dateStr}`);
      });

      test('misheyakir 11.5°', () => {
        const expected = new Date(times.misheyakir);
        const actual = astro.sunTimeUTC({ year, month, day }, lat, lon, astro.ZENITH_11_5, true, offsetMin);
        assertTimeClose(actual, expected, TOLERANCE_MS, `misheyakir11_5 ${city} ${dateStr}`);
      });

      test('tzeit85deg (8.5°)', () => {
        const expected = new Date(times.tzeit85deg);
        const actual = astro.sunTimeUTC({ year, month, day }, lat, lon, astro.ZENITH_8_5, false, offsetMin);
        assertTimeClose(actual, expected, TOLERANCE_MS, `tzet8_5 ${city} ${dateStr}`);
      });

      test('tzeit72min (72 min fijos después de sunset)', () => {
        const expected = new Date(times.tzeit72min);
        const sunset = astro.sunTimeUTC({ year, month, day }, lat, lon, astro.ZENITH_OFFICIAL, false, offsetMin);
        const actual = sunset ? new Date(sunset.getTime() + 72 * 60 * 1000) : null;
        assertTimeClose(actual, expected, TOLERANCE_MS, `tzet72 ${city} ${dateStr}`);
      });
    });
  }
});

describe('astro.js - Caso polar', () => {
  test('Lat 78°N, 21 junio: sunrise/sunset devuelven null (sol de medianoche)', () => {
    const lat = 78;
    const lon = 15; // Este positivo
    const offsetMin = 0; // UTC
    const date = { year: 2026, month: 6, day: 21 };

    const sunrise = astro.sunTimeUTC(date, lat, lon, astro.ZENITH_OFFICIAL, true, offsetMin);
    const sunset = astro.sunTimeUTC(date, lat, lon, astro.ZENITH_OFFICIAL, false, offsetMin);

    assert.strictEqual(sunrise, null, 'sunrise debería ser null en polo norte verano');
    assert.strictEqual(sunset, null, 'sunset debería ser null en polo norte verano');
  });

  test('Lat -78°S, 21 diciembre: sunrise/sunset devuelven null', () => {
    const lat = -78;
    const lon = 15;
    const offsetMin = 0;
    const date = { year: 2026, month: 12, day: 21 };

    const sunrise = astro.sunTimeUTC(date, lat, lon, astro.ZENITH_OFFICIAL, true, offsetMin);
    const sunset = astro.sunTimeUTC(date, lat, lon, astro.ZENITH_OFFICIAL, false, offsetMin);

    assert.strictEqual(sunrise, null, 'sunrise debería ser null en polo sur verano');
    assert.strictEqual(sunset, null, 'sunset debería ser null en polo sur verano');
  });
});