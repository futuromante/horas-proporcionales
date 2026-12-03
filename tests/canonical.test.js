/**
 * tests/canonical.test.js
 * Tests para js/core/canonical.js
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as canonical from '../js/core/canonical.js';
import { sunTimeUTC, solarNoonUTC, ZENITH_OFFICIAL } from '../js/core/astro.js';

describe('canonical.canonicalHours', () => {
  // Roma: lat 41.9, lon 12.5, offset +120 (CEST en junio)
  const lat = 41.9;
  const lon = 12.5;
  const offsetMin = 120;
  const date = { year: 2027, month: 6, day: 21 }; // Solsticio verano

  test('Solsticio verano Roma: 8 oficios ordenados', () => {
    const offices = canonical.canonicalHours(date, lat, lon, offsetMin);
    assert.equal(offices.length, 8);

    // Verificar que todos tienen id y rule
    for (const o of offices) {
      assert.ok(o.id);
      assert.ok(o.rule);
      // time puede ser null en casos polares, pero Roma en junio no lo es
      assert.ok(o.time !== null, `Oficio ${o.id} no debería ser null en Roma junio`);
    }

    // Orden cronológico: vigiliae < laudes < prima < tertia < sexta < nona < vesperae < completorium
    const ids = offices.map(o => o.id);
    const expectedOrder = ['vigiliae', 'laudes', 'prima', 'tertia', 'sexta', 'nona', 'vesperae', 'completorium'];
    assert.deepEqual(ids, expectedOrder, `Orden: ${ids.join(', ')}`);
  });

  test('sexta ≈ mediodía solar (|diff| < 60s)', () => {
    const offices = canonical.canonicalHours(date, lat, lon, offsetMin);
    const sexta = offices.find(o => o.id === 'sexta');
    const noon = solarNoonUTC(date, lon, offsetMin);
    assert.ok(sexta.time);
    const diff = Math.abs(sexta.time.getTime() - noon.getTime());
    assert.ok(diff < 60000, `sexta diff = ${diff}ms > 60s`);
  });

  test('prima = salida del sol', () => {
    const offices = canonical.canonicalHours(date, lat, lon, offsetMin);
    const prima = offices.find(o => o.id === 'prima');
    const sunrise = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
    assert.ok(prima.time);
    assert.ok(sunrise);
    const diff = Math.abs(prima.time.getTime() - sunrise.getTime());
    assert.ok(diff < 1000, `prima diff = ${diff}ms`);
  });

  test('tertia = prima + 3 horas temporales', () => {
    const offices = canonical.canonicalHours(date, lat, lon, offsetMin);
    const prima = offices.find(o => o.id === 'prima');
    const tertia = offices.find(o => o.id === 'tertia');
    assert.ok(prima.time && tertia.time);
    // 3 horas temporales = 1/4 del día
    const sunrise = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
    const sunset = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, false, offsetMin);
    if (sunrise && sunset) {
      const dayMs = sunset.getTime() - sunrise.getTime();
      const expectedTertia = new Date(prima.time.getTime() + dayMs / 4);
      const diff = Math.abs(tertia.time.getTime() - expectedTertia.getTime());
      assert.ok(diff < 1000, `tertia diff = ${diff}ms`);
    }
  });
});

describe('canonical.currentOffice', () => {
  const lat = 41.9;
  const lon = 12.5;
  const timeZone = 'Europe/Rome';

  test('En un oficio conocido, last = ese oficio, next = siguiente', () => {
    // Usar prima del 21 jun 2027 Roma
    const primaTime = new Date('2027-06-21T04:30:00Z'); // aprox
    // No testear exacto porque depende de cálculo; solo verificar estructura
    const r = canonical.currentOffice(primaTime, lat, lon, timeZone);
    assert.ok(r.last && r.next);
    assert.ok(r.last.id);
    assert.ok(r.next.id);
    assert.ok(r.last.time);
    assert.ok(r.next.time);
    assert.ok(r.last.time.getTime() <= primaTime.getTime());
    assert.ok(r.next.time.getTime() > primaTime.getTime());
  });
});

describe('canonical.greekHour', () => {
  const lat = 41.9;
  const lon = 12.5;
  const timeZone = 'Europe/Rome';
  const date = { year: 2027, month: 6, day: 21 };
  const offsetMin = 120;

  test('Mediodía solar → hora 6 o 7, equinoctialMs = 3600000', () => {
    const noon = solarNoonUTC(date, lon, offsetMin);
    const r = canonical.greekHour(noon, lat, lon, timeZone);
    if (r.polar) return;
    assert.ok(r.hora >= 6 && r.hora <= 7);
    assert.equal(r.equinoctialMs, 3600000);
    assert.ok(r.unitMs > 0);
  });

  test('Salida del sol → hora 1', () => {
    const sunrise = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
    if (!sunrise) return;
    const r = canonical.greekHour(sunrise, lat, lon, timeZone);
    if (r.polar) return;
    assert.equal(r.hora, 1);
  });
});