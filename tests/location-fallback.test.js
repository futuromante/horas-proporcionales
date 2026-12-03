/** tests/location-fallback.test.js — sin GPS y con zona genérica no se adivina Londres. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getApproximateLocation, isGenericTZ } from '../js/data/tz-cities.js';

function withDeviceTZ(tz, fn) { const old = process.env.TZ; process.env.TZ = tz; try { return fn(); } finally { if (old === undefined) delete process.env.TZ; else process.env.TZ = old; } }

test('zonas genéricas', () => {
  for (const z of ['UTC', 'Etc/UTC', 'Etc/GMT+3', 'GMT', 'Universal', 'Zulu', 'Factory', '', undefined]) assert.ok(isGenericTZ(z), String(z));
  for (const z of ['Europe/London', 'America/Argentina/Buenos_Aires', 'Asia/Jerusalem']) assert.ok(!isGenericTZ(z), z);
});

test('dispositivo en UTC → punto provisorio marcado generic, en UTC (no Europe/London)', () => withDeviceTZ('UTC', () => {
  const a = getApproximateLocation();
  assert.equal(a.generic, true);
  assert.notEqual(a.tz, 'Europe/London');
  assert.ok(isGenericTZ(a.tz));
}));

test('dispositivo en Buenos Aires → ciudad de referencia, sin aviso de genérica', () => withDeviceTZ('America/Argentina/Buenos_Aires', () => {
  const a = getApproximateLocation();
  assert.equal(a.tz, 'America/Argentina/Buenos_Aires');
  assert.ok(!a.generic);
  assert.ok(a.lat < -30);
}));

test('dispositivo en Londres → Londres de verdad (no genérica)', () => withDeviceTZ('Europe/London', () => {
  const a = getApproximateLocation();
  assert.equal(a.city, 'Londres'); assert.ok(!a.generic);
}));

test('alias de ICU: America/Buenos_Aires y Asia/Calcutta encuentran su ciudad', async () => {
  const { findCityByTZ } = await import('../js/data/tz-cities.js');
  assert.equal(findCityByTZ('America/Buenos_Aires')?.city, 'Buenos Aires');
  assert.ok(findCityByTZ('Asia/Calcutta'));
});
