/**
 * tests/zmanim.test.js
 * Tests para js/core/zmanim.js usando fixtures de hebcal.com
 * Tolerancia: 90 segundos para zmanim astronómicos.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as zmanim from '../js/core/zmanim.js';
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
 */
function getTimezoneOffset(tz, year, month, day) {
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
  const match = tzName.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) {
    const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const fmt2 = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
    const localStr = fmt2.format(d);
    const [h, m] = localStr.split(':').map(Number);
    const utcHour = 12;
    const offsetMin = (h - utcHour) * 60 + m;
    return -offsetMin;
  }
  const sign = match[1] === '+' ? 1 : -1;
  const hours = parseInt(match[2], 10);
  const minutes = match[3] ? parseInt(match[3], 10) : 0;
  return sign * (hours * 60 + minutes);
}

/**
 * Compara dos Dates con tolerancia.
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

describe('zmanim.js - dayZmanim vs hebcal fixtures', () => {
  const TOLERANCE_MS = 90 * 1000; // 90 segundos

  for (const [key, fixture] of Object.entries(FIXTURES)) {
    const [city, dateStr] = key.split('|');
    const [year, month, day] = dateStr.split('-').map(Number);
    const { lat, lon, tz, times } = fixture;
    const offsetMin = getTimezoneOffset(tz, year, month, day);

    describe(`${city} ${dateStr} (offset ${offsetMin} min)`, () => {
      // Calcular resultado una vez por suite
      const result = zmanim.dayZmanim({ year, month, day }, lat, lon, offsetMin);

      test('alot16_1 (16.1°)', () => {
        const expected = new Date(times.alotHaShachar);
        assertTimeClose(result.alot16_1, expected, TOLERANCE_MS, `alot16_1 ${city} ${dateStr}`);
      });

      test('alot72 (72 min antes de sunrise)', () => {
        // hebcal's alosBaalHatanya no son exactamente 72 min (son ~76 min).
        // Nuestro alot72 = sunrise - 72 min exactos. Usamos el sunrise del fixture.
        const expected = new Date(new Date(times.sunrise).getTime() - 72 * 60 * 1000);
        assertTimeClose(result.alot72, expected, TOLERANCE_MS, `alot72 ${city} ${dateStr}`);
      });

      test('misheyakir11_5 (11.5°)', () => {
        const expected = new Date(times.misheyakir);
        assertTimeClose(result.misheyakir11_5, expected, TOLERANCE_MS, `misheyakir11_5 ${city} ${dateStr}`);
      });

      test('sunrise (90.833°)', () => {
        const expected = new Date(times.sunrise);
        assertTimeClose(result.sunrise, expected, TOLERANCE_MS, `sunrise ${city} ${dateStr}`);
      });

      test('sofZmanShmaGRA (GRA: 3 horas desde sunrise)', () => {
        const expected = new Date(times.sofZmanShma); // hebcal "sofZmanShma" = GRA
        assertTimeClose(result.sofZmanShmaGRA, expected, TOLERANCE_MS, `sofZmanShmaGRA ${city} ${dateStr}`);
      });

      test('sofZmanShmaMGA (MGA: 3 horas desde alot72)', () => {
        const expected = new Date(times.sofZmanShmaMGA); // hebcal "sofZmanShmaMGA" = MGA 72 min
        assertTimeClose(result.sofZmanShmaMGA, expected, TOLERANCE_MS, `sofZmanShmaMGA ${city} ${dateStr}`);
      });

      test('sofZmanTfilaGRA (GRA: 4 horas desde sunrise)', () => {
        const expected = new Date(times.sofZmanTfilla); // hebcal "sofZmanTfilla" = GRA
        assertTimeClose(result.sofZmanTfilaGRA, expected, TOLERANCE_MS, `sofZmanTfilaGRA ${city} ${dateStr}`);
      });

      test('sofZmanTfilaMGA (MGA: 4 horas desde alot72)', () => {
        const expected = new Date(times.sofZmanTfillaMGA); // hebcal "sofZmanTfillaMGA" = MGA 72 min
        assertTimeClose(result.sofZmanTfilaMGA, expected, TOLERANCE_MS, `sofZmanTfilaMGA ${city} ${dateStr}`);
      });

      test('chatzot (mediodía solar)', () => {
        const expected = new Date(times.chatzot);
        assertTimeClose(result.chatzot, expected, TOLERANCE_MS, `chatzot ${city} ${dateStr}`);
      });

      test('minchaGedola (GRA: 6.5 horas desde sunrise)', () => {
        const expected = new Date(times.minchaGedola); // hebcal "minchaGedola" = GRA
        assertTimeClose(result.minchaGedola, expected, TOLERANCE_MS, `minchaGedola ${city} ${dateStr}`);
      });

      test('minchaKetana (GRA: 9.5 horas desde sunrise)', () => {
        const expected = new Date(times.minchaKetana); // hebcal "minchaKetana" = GRA
        assertTimeClose(result.minchaKetana, expected, TOLERANCE_MS, `minchaKetana ${city} ${dateStr}`);
      });

      test('plagHaMincha (GRA: 10.75 horas desde sunrise)', () => {
        const expected = new Date(times.plagHaMincha); // hebcal "plagHaMincha" = GRA
        assertTimeClose(result.plagHaMincha, expected, TOLERANCE_MS, `plagHaMincha ${city} ${dateStr}`);
      });

      test('sunset (90.833°)', () => {
        const expected = new Date(times.sunset);
        assertTimeClose(result.sunset, expected, TOLERANCE_MS, `sunset ${city} ${dateStr}`);
      });

      test('tzet8_5 (8.5°)', () => {
        const expected = new Date(times.tzeit85deg);
        assertTimeClose(result.tzet8_5, expected, TOLERANCE_MS, `tzet8_5 ${city} ${dateStr}`);
      });

      test('tzet72 (Rabenu Tam: 72 min después de sunset)', () => {
        const expected = new Date(times.tzeit72min);
        assertTimeClose(result.tzet72, expected, TOLERANCE_MS, `tzet72 ${city} ${dateStr}`);
      });

      test('shaahZmanitGRA > 0 y razonable', () => {
        assert.ok(result.shaahZmanitGRA !== null, 'shaahZmanitGRA no debe ser null');
        assert.ok(result.shaahZmanitGRA > 0, 'shaahZmanitGRA debe ser positivo');
        assert.ok(result.shaahZmanitGRA > 2000000 && result.shaahZmanitGRA < 5000000,
          `shaahZmanitGRA fuera de rango razonable: ${result.shaahZmanitGRA}`);
      });

      test('shaahZmanitMGA > 0 y razonable', () => {
        assert.ok(result.shaahZmanitMGA !== null, 'shaahZmanitMGA no debe ser null');
        assert.ok(result.shaahZmanitMGA > 0, 'shaahZmanitMGA debe ser positivo');
        assert.ok(result.shaahZmanitMGA > 2000000 && result.shaahZmanitMGA < 6000000,
          `shaahZmanitMGA fuera de rango razonable: ${result.shaahZmanitMGA}`);
      });
    });
  }
});

describe('zmanim.js - proportionalTime', () => {
  test('Equinoccio sintético 6:00-18:00: 9:30 → hora 4 minuto 30', () => {
    const dayStart = new Date('2026-03-20T06:00:00Z');
    const dayEnd = new Date('2026-03-20T18:00:00Z');
    const nextDayStart = new Date('2026-03-21T06:00:00Z');
    const now = new Date('2026-03-20T09:30:00Z'); // 3.5 horas después de 6:00

    const result = zmanim.proportionalTime(now, dayStart, dayEnd, nextDayStart);

    assert.equal(result.isDay, true);
    assert.equal(result.hour, 4);      // Hora 4 (6:00-7:00=H1, 7:00-8:00=H2, 8:00-9:00=H3, 9:00-10:00=H4)
    assert.equal(result.minute, 30);   // Minuto 30 de la hora 4
    assert.equal(Math.abs(result.fraction - 3.5/12) < 0.001, true);
    assert.equal(Math.abs(result.shaahMs - 3600000) < 1000, true); // 1 hora = 3600000 ms
  });

  test('Mediodía exacto (hora 6 fin = 12:00)', () => {
    const dayStart = new Date('2026-03-20T06:00:00Z');
    const dayEnd = new Date('2026-03-20T18:00:00Z');
    const nextDayStart = new Date('2026-03-21T06:00:00Z');
    const now = new Date('2026-03-20T12:00:00Z');

    const result = zmanim.proportionalTime(now, dayStart, dayEnd, nextDayStart);

    assert.equal(result.isDay, true);
    assert.equal(result.hour, 6);      // Fin de hora 6 = mediodía
    assert.equal(result.minute, 0);
  });

  test('Fin del día (hora 12 fin = 18:00)', () => {
    const dayStart = new Date('2026-03-20T06:00:00Z');
    const dayEnd = new Date('2026-03-20T18:00:00Z');
    const nextDayStart = new Date('2026-03-21T06:00:00Z');
    const now = new Date('2026-03-20T18:00:00Z');

    const result = zmanim.proportionalTime(now, dayStart, dayEnd, nextDayStart);

    assert.equal(result.isDay, false); // Exactamente en el límite -> noche
    assert.equal(result.hour, 1);      // Hora 1 de la noche
    assert.equal(result.minute, 0);
  });

  test('Noche: sunset 18:00 → sunrise 6:00, medianoche 0:00 = hora 6 noche', () => {
    const dayStart = new Date('2026-03-20T06:00:00Z');
    const dayEnd = new Date('2026-03-20T18:00:00Z');
    const nextDayStart = new Date('2026-03-21T06:00:00Z');
    const now = new Date('2026-03-21T00:00:00Z'); // Medianoche

    const result = zmanim.proportionalTime(now, dayStart, dayEnd, nextDayStart);

    assert.equal(result.isDay, false);
    assert.equal(result.hour, 6);      // Hora 6 de la noche (fin = medianoche)
    assert.equal(result.minute, 0);
  });

  test('Justo antes de sunrise = hora 12 noche fin', () => {
    const dayStart = new Date('2026-03-20T06:00:00Z');
    const dayEnd = new Date('2026-03-20T18:00:00Z');
    const nextDayStart = new Date('2026-03-21T06:00:00Z');
    const now = new Date('2026-03-21T05:59:59Z');

    const result = zmanim.proportionalTime(now, dayStart, dayEnd, nextDayStart);

    assert.equal(result.isDay, false);
    assert.equal(result.hour, 12);
    assert.equal(result.minute, 59);
  });
});

describe('zmanim.js - Caso polar', () => {
  test('Lat 78°N, 21 junio: dayZmanim devuelve nulls para eventos polares sin excepción', () => {
    const lat = 78;
    const lon = 15;
    const offsetMin = 0;
    const date = { year: 2026, month: 6, day: 21 };

    const result = zmanim.dayZmanim(date, lat, lon, offsetMin);

    // En polo norte verano: no hay sunset, no hay sunrise (sol de medianoche)
    assert.strictEqual(result.sunrise, null);
    assert.strictEqual(result.sunset, null);
    assert.strictEqual(result.alot16_1, null);
    assert.strictEqual(result.alot72, null); // depende de sunrise
    assert.strictEqual(result.tzet72, null); // depende de sunset
    assert.strictEqual(result.tzet8_5, null);
    assert.strictEqual(result.misheyakir11_5, null);
    // chatzot (mediodía solar) SÍ se calcula correctamente en el polo
    // porque no depende del ángulo horario.
    assert.ok(result.chatzot !== null, 'chatzot debería calcularse en el polo');
    // Verifiquemos que no lance excepción.
    assert.ok(true, 'dayZmanim no lanzó excepción en caso polar');
  });

  test('Lat -78°S, 21 diciembre: dayZmanim devuelve nulls sin excepción', () => {
    const lat = -78;
    const lon = 15;
    const offsetMin = 0;
    const date = { year: 2026, month: 12, day: 21 };

    const result = zmanim.dayZmanim(date, lat, lon, offsetMin);

    assert.strictEqual(result.sunrise, null);
    assert.strictEqual(result.sunset, null);
    assert.ok(true, 'dayZmanim no lanzó excepción en caso polar sur');
  });
});

describe('zmanim.js - candleLighting y havdalah', () => {
  test('candleLighting: 18 min antes de sunset', () => {
    const sunset = new Date('2026-03-20T17:51:00Z');
    const cl = zmanim.candleLighting(sunset, 18);
    assert.equal(cl.getTime(), sunset.getTime() - 18 * 60 * 1000);
  });

  test('candleLighting: 40 min (Jerusalén)', () => {
    const sunset = new Date('2026-03-20T17:51:00Z');
    const cl = zmanim.candleLighting(sunset, 40);
    assert.equal(cl.getTime(), sunset.getTime() - 40 * 60 * 1000);
  });

  test('candleLighting: null si sunset es null', () => {
    const cl = zmanim.candleLighting(null, 18);
    assert.strictEqual(cl, null);
  });

  test('havdalah: usa tzet8_5 por defecto', () => {
    const tzet = new Date('2026-03-20T18:27:00Z');
    const hv = zmanim.havdalah(tzet);
    assert.equal(hv.getTime(), tzet.getTime());
  });

  test('havdalah: null si tzet es null', () => {
    const hv = zmanim.havdalah(null);
    assert.strictEqual(hv, null);
  });
});

describe('zmanim.js - Opción MGA 16.1°', () => {
  test('use16_1ForMGA=true usa alot16_1 y tzet16_1', () => {
    const lat = 31.7683;
    const lon = 35.2137;
    const offsetMin = 120; // Jerusalem UTC+2 en marzo
    const date = { year: 2026, month: 3, day: 20 };

    const resultDefault = zmanim.dayZmanim(date, lat, lon, offsetMin);
    const result16 = zmanim.dayZmanim(date, lat, lon, offsetMin, { use16_1ForMGA: true });

    // Con opción 16.1°, el día MGA empieza en alot16_1 (más temprano que alot72)
    // y termina en tzet16_1 (más tarde que tzet72)
    assert.ok(result16._mgaDayStart !== null);
    assert.ok(result16._mgaDayEnd !== null);

    // El día MGA 16.1° es más largo que MGA 72min
    const dayLenDefault = resultDefault._mgaDayEnd - resultDefault._mgaDayStart;
    const dayLen16 = result16._mgaDayEnd - result16._mgaDayStart;
    assert.ok(dayLen16 > dayLenDefault, 'Día MGA 16.1° debe ser más largo que 72min');
  });
});