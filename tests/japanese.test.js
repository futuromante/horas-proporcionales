/**
 * tests/japanese.test.js
 * Tests para js/core/japanese.js
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as japanese from '../js/core/japanese.js';
import { sunTimeUTC, solarNoonUTC, ZENITH_OFFICIAL, ZENITH_GEOMETRIC } from '../js/core/astro.js';

describe('japanese.edoBounds', () => {
  // Kioto: 35.0101, 135.7556, JST = UTC+9 = +540
  const lat = 35.0101;
  const lon = 135.7556;
  const offsetMin = 540;

  test('Equinoccio 2027-03-21 modo kansei: ake-mutsu - sunrise(geom) ≈ 36 min', () => {
    const date = { year: 2027, month: 3, day: 21 };
    const { akeMutsu, kureMutsu, solarNoon } = japanese.edoBounds(date, lat, lon, offsetMin, 'kansei');

    // Salida con centro en horizonte (cenit 90°)
    const sunriseGeom = sunTimeUTC(date, lat, lon, ZENITH_GEOMETRIC, true, offsetMin);
    const sunsetGeom = sunTimeUTC(date, lat, lon, ZENITH_GEOMETRIC, false, offsetMin);

    assert.ok(akeMutsu && sunriseGeom, 'akeMutsu y sunriseGeom deben existir');
    assert.ok(kureMutsu && sunsetGeom, 'kureMutsu y sunsetGeom deben existir');

    const diffAke = (sunriseGeom.getTime() - akeMutsu.getTime()) / 60000; // min
    const diffKure = (kureMutsu.getTime() - sunsetGeom.getTime()) / 60000;

    // Debe ser 36 ± 1.5 min
    assert.ok(Math.abs(diffAke - 36) <= 1.5, `ake-mutsu diff = ${diffAke.toFixed(1)} min`);
    assert.ok(Math.abs(diffKure - 36) <= 1.5, `kure-mutsu diff = ${diffKure.toFixed(1)} min`);
  });

  test('Modo jokyo: ake-mutsu = sunrise - 36 min', () => {
    const date = { year: 2027, month: 3, day: 21 };
    const { akeMutsu, kureMutsu } = japanese.edoBounds(date, lat, lon, offsetMin, 'jokyo');

    const sunrise = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
    const sunset = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, false, offsetMin);

    assert.ok(akeMutsu && sunrise);
    assert.ok(kureMutsu && sunset);

    const diffAke = (sunrise.getTime() - akeMutsu.getTime()) / 60000;
    const diffKure = (kureMutsu.getTime() - sunset.getTime()) / 60000;

    assert.ok(Math.abs(diffAke - 36) < 0.1, `jokyo ake diff = ${diffAke}`);
    assert.ok(Math.abs(diffKure - 36) < 0.1, `jokyo kure diff = ${diffKure}`);
  });
});

describe('japanese.edoTime', () => {
  // Kioto equinoccio
  const lat = 35.0101;
  const lon = 135.7556;
  const offsetMin = 540;
  const timeZone = 'Asia/Tokyo'; // JST

  test('1 min después de ake-mutsu (kansei) → 卯 (índice 0), bell 6', () => {
    const date = { year: 2027, month: 3, day: 21 };
    const { akeMutsu } = japanese.edoBounds(date, lat, lon, offsetMin, 'kansei');
    if (!akeMutsu) return;
    const justAfter = new Date(akeMutsu.getTime() + 60000);
    const r = japanese.edoTime(justAfter, lat, lon, timeZone, 'kansei');
    if (r.polar) return;
    assert.equal(r.tokiIndex, 0);
    assert.equal(r.toki.branch, '卯');
    assert.equal(r.bell, 6);
    assert.equal(r.isDay, true);
  });

  test('1 min después de kure-mutsu (kansei) → 酉 (índice 6), bell 6', () => {
    const date = { year: 2027, month: 3, day: 21 };
    const { kureMutsu } = japanese.edoBounds(date, lat, lon, offsetMin, 'kansei');
    if (!kureMutsu) return;
    const justAfter = new Date(kureMutsu.getTime() + 60000);
    const r = japanese.edoTime(justAfter, lat, lon, timeZone, 'kansei');
    if (r.polar) return;
    assert.equal(r.tokiIndex, 6);
    assert.equal(r.toki.branch, '酉');
    assert.equal(r.bell, 6);
    assert.equal(r.isDay, false);
  });

  test('Modo jokyo: ake-mutsu = salida - 36 min', () => {
    const date = { year: 2027, month: 3, day: 21 };
    const { akeMutsu } = japanese.edoBounds(date, lat, lon, offsetMin, 'jokyo');
    const sunrise = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
    if (!akeMutsu || !sunrise) return;
    const diff = (sunrise.getTime() - akeMutsu.getTime()) / 60000;
    assert.ok(Math.abs(diff - 36) < 0.1, `jokyo ake-mutsu diff = ${diff} min`);
  });
});

describe('japanese verifyNoonIsUma (Tokio, solsticio verano)', () => {
  // Tokio: 35.6895, 139.6917, JST = +540
  const lat = 35.6895;
  const lon = 139.6917;
  const offsetMin = 540;
  const timeZone = 'Asia/Tokyo';

  test('2027-06-21 mediodía true del intervalo ake→kure → toki 午 (índice 3), bell 9', () => {
    const date = { year: 2027, month: 6, day: 21 };
    const { solarNoon, tokiAtNoon, isUma } = japanese.verifyNoonIsUma(date, lat, lon, offsetMin, 'kansei');
    if (tokiAtNoon && tokiAtNoon.polar) return;
    // El test usa solarNoon del intervalo ake→kure (true noon), no el solar noon astronómico
    // verifyNoonIsUma devuelve el true noon calculado como (ake+kure)/2
    assert.ok(tokiAtNoon, 'tokiAtNoon debería existir');
    assert.equal(tokiAtNoon.tokiIndex, 3, `tokiIndex = ${tokiAtNoon.tokiIndex}, esperado 3 (午)`);
    assert.equal(tokiAtNoon.toki.branch, '午');
    assert.equal(tokiAtNoon.bell, 9);
    assert.equal(isUma, true);
  });

  test('12:00 local 2027-06-21 en Tokio → toki es 午 o 巳, el que contiene mediodía true es 午', () => {
    const date = { year: 2027, month: 6, day: 21 };
    // 12:00 JST = 03:00 UTC
    const noonLocal = new Date(Date.UTC(2027, 5, 21, 3, 0, 0));
    const r = japanese.edoTime(noonLocal, lat, lon, timeZone, 'kansei');
    if (r.polar) return;
    // Al mediodía local (que está cerca del true noon), toki debería ser 午 o 巳
    assert.ok(r.tokiIndex === 3 || r.tokiIndex === 2, `tokiIndex=${r.tokiIndex} (午=3, 巳=2)`);
    // Verificar que el mediodía true cae en 午
    const { isUma } = japanese.verifyNoonIsUma(date, lat, lon, offsetMin, 'kansei');
    assert.equal(isUma, true);
  });
});