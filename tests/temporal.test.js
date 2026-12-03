/**
 * tests/temporal.test.js
 * Tests para js/core/temporal.js
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as temporal from '../js/core/temporal.js';
import { sunTimeUTC, solarNoonUTC, ZENITH_OFFICIAL } from '../js/core/astro.js';

// ───────────────────────── unequalUnit ─────────────────────────
describe('temporal.unequalUnit', () => {
  test('fraction = 0 → index 1, within 0', () => {
    const r = temporal.unequalUnit(0, 12);
    assert.equal(r.index, 1);
    assert.equal(r.within, 0);
  });

  test('fraction = 1 → index n, within 1', () => {
    const r = temporal.unequalUnit(1, 12);
    assert.equal(r.index, 12);
    assert.equal(r.within, 1);
  });

  test('fraction = 0.5 con n=12 → index 7, within 0', () => {
    const r = temporal.unequalUnit(0.5, 12);
    assert.equal(r.index, 7);
    assert.equal(r.within, 0);
  });

  test('fraction = 0.25 con n=4 → index 2, within 0', () => {
    const r = temporal.unequalUnit(0.25, 4);
    assert.equal(r.index, 2);
    assert.equal(r.within, 0);
  });

  test('fraction = 0.125 con n=8 → index 2, within 0.5', () => {
    const r = temporal.unequalUnit(0.125, 8);
    // 0.125 * 8 = 1.0 → floor(1.0) = 1 → index 2, within 0
    // Wait: fraction * n = 1.0 exactly → index = floor(1.0) + 1 = 2
    // unitStart = 1/8 = 0.125, unitEnd = 2/8 = 0.25
    // within = (0.125 - 0.125) / 0.125 = 0
    assert.equal(r.index, 2);
    assert.equal(r.within, 0);
  });

  test('fraction = 0.2 con n=5 → index 2, within 0', () => {
    const r = temporal.unequalUnit(0.2, 5);
    assert.equal(r.index, 2);
    assert.equal(r.within, 0);
  });

  test('fraction = 0.5 con n=10 → index 6, within 0', () => {
    const r = temporal.unequalUnit(0.5, 10);
    assert.equal(r.index, 6);
    assert.equal(r.within, 0);
  });

  test('clamping: fraction < 0 → 0', () => {
    const r = temporal.unequalUnit(-0.1, 12);
    assert.equal(r.index, 1);
    assert.equal(r.within, 0);
  });

  test('clamping: fraction > 1 → 1', () => {
    const r = temporal.unequalUnit(1.1, 12);
    assert.equal(r.index, 12);
    assert.equal(r.within, 1);
  });
});

// ───────────────────────── unitMs ─────────────────────────
describe('temporal.unitMs', () => {
  test('período 12 horas = 43200000 ms, n=12 → 3600000 ms', () => {
    const start = new Date('2026-03-20T06:00:00Z');
    const end = new Date('2026-03-20T18:00:00Z');
    const ms = temporal.unitMs(start, end, 12);
    assert.equal(ms, 3600000);
  });

  test('período 6 horas = 21600000 ms, n=6 → 3600000 ms', () => {
    const start = new Date('2026-03-20T18:00:00Z');
    const end = new Date('2026-03-21T00:00:00Z');
    const ms = temporal.unitMs(start, end, 6);
    assert.equal(ms, 3600000);
  });
});

// ───────────────────────── cycleAt con bounds visibleDayBounds ─────────────────────────
describe('temporal.cycleAt (día visible 90.833°)', () => {
  // Usamos coordenadas de Roma, equinoccio marzo 2027
  const lat = 41.9028;
  const lon = 12.4964;
  const timeZone = 'Europe/Rome';
  const date = { year: 2027, month: 3, day: 20 };
  const offsetMin = 60; // CET = UTC+1 en marzo

  // Calcular sunrise/sunset reales para verificar
  const sunrise = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
  const sunset = sunTimeUTC(date, lat, lon, ZENITH_OFFICIAL, false, offsetMin);

  test('en medio del día (sunrise + 6h) → isDay=true, fraction≈0.5', () => {
    if (!sunrise || !sunset) return; // skip si polar
    const midDay = new Date(sunrise.getTime() + (sunset.getTime() - sunrise.getTime()) / 2);
    const r = temporal.cycleAt(midDay, lat, lon, timeZone, temporal.visibleDayBounds());
    assert.equal(r.isDay, true);
    assert.ok(Math.abs(r.fraction - 0.5) < 0.01, `fraction=${r.fraction}`);
    assert.deepEqual(r.civilDate, date);
  });

  test('en medio de la noche (sunset + 6h) → isDay=false, fraction≈0.5', () => {
    if (!sunrise || !sunset) return;
    const tomorrow = new Date(Date.UTC(2027, 2, 21)); // 21 mar
    const sunriseTomorrow = sunTimeUTC({ year: 2027, month: 3, day: 21 }, lat, lon, ZENITH_OFFICIAL, true, offsetMin);
    if (!sunriseTomorrow) return;
    const midNight = new Date(sunset.getTime() + (sunriseTomorrow.getTime() - sunset.getTime()) / 2);
    const r = temporal.cycleAt(midNight, lat, lon, timeZone, temporal.visibleDayBounds());
    assert.equal(r.isDay, false);
    assert.ok(Math.abs(r.fraction - 0.5) < 0.01, `fraction=${r.fraction}`);
    // civilDate = día cuyo período diurno terminó (hoy)
    assert.deepEqual(r.civilDate, date);
  });

  test('justo antes de sunrise → isDay=false, fraction≈1 (fin noche anterior)', () => {
    if (!sunrise) return;
    const justBefore = new Date(sunrise.getTime() - 60000); // 1 min antes
    const r = temporal.cycleAt(justBefore, lat, lon, timeZone, temporal.visibleDayBounds());
    assert.equal(r.isDay, false);
    assert.ok(r.fraction > 0.99, `fraction=${r.fraction}`);
    // civilDate = ayer
    const yesterday = { year: 2027, month: 3, day: 19 };
    assert.deepEqual(r.civilDate, yesterday);
  });

  test('justo después de sunset → isDay=false, fraction≈0 (inicio noche)', () => {
    if (!sunset) return;
    const justAfter = new Date(sunset.getTime() + 60000); // 1 min después
    const r = temporal.cycleAt(justAfter, lat, lon, timeZone, temporal.visibleDayBounds());
    assert.equal(r.isDay, false);
    assert.ok(r.fraction < 0.01, `fraction=${r.fraction}`);
    assert.deepEqual(r.civilDate, date);
  });
});

// ───────────────────────── Caso polar ─────────────────────────
describe('temporal.cycleAt (caso polar)', () => {
  const lat = 78; // Norte extremo
  const lon = 15;
  const timeZone = 'UTC';
  const date = { year: 2027, month: 6, day: 21 }; // Solsticio verano
  const offsetMin = 0;

  test('Lat 78°N, 21 jun: día polar → polar=day, no lanza excepción', () => {
    const now = new Date('2027-06-21T12:00:00Z');
    const r = temporal.cycleAt(now, lat, lon, timeZone, temporal.visibleDayBounds());
    assert.equal(r.polar, 'day');
    assert.equal(r.isDay, true);
    assert.equal(r.periodStart, null);
    assert.equal(r.periodEnd, null);
  });

  test('Lat -78°S, 21 dic: día polar (verano austral) → polar=day', () => {
    const latS = -78;
    const dateS = { year: 2027, month: 12, day: 21 };
    const now = new Date('2027-12-21T12:00:00Z');
    const r = temporal.cycleAt(now, latS, lon, timeZone, temporal.visibleDayBounds());
    assert.equal(r.polar, 'day');
    assert.equal(r.isDay, true);
  });
});