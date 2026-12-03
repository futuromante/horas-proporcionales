/**
 * tests/moon.test.js — Meeus cap. 47 contra su ejemplo publicado 47.a.
 * Ejecutar con TZ=UTC node --test tests/*.test.js
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { julianDay } from '../js/core/astro.js';
import { moonPosition, nutationLon, DEFAULT_DELTA_T_S } from '../js/core/moon.js';
import { TABLE_47_A, TABLE_47_B } from '../js/data/meeus47.js';

const source = JSON.parse(readFileSync(new URL('../docs/reportes/fuentes/meeus-47-tables.json', import.meta.url), 'utf8'));

describe('moon — tablas generadas desde la transcripción verificada', () => {
  test('47.A y 47.B conservan exactamente las 60 + 60 filas del JSON', () => {
    assert.equal(TABLE_47_A.length, 60);
    assert.equal(TABLE_47_B.length, 60);
    assert.deepEqual(TABLE_47_A, source.table47A);
    assert.deepEqual(TABLE_47_B, source.table47B);
  });
});

describe('moon — ejemplo 47.a de Meeus (1992-04-12 0h TD)', () => {
  const jde = julianDay({ year: 1992, month: 4, day: 12 });
  const position = moonPosition(jde);

  test('JDE = 2448724.5', () => {
    assert.equal(jde, 2448724.5);
  });

  test('λ = 133.162655° ± 0.000005°', (t) => {
    const error = Math.abs(position.lon - 133.162655);
    assert.ok(error <= 0.000005, `error=${error}°`);
    t.diagnostic(`Meeus 47.a: |Δλ|=${error.toExponential(6)}°`);
  });

  test('β = −3.229126° ± 0.000005°', (t) => {
    const error = Math.abs(position.lat - (-3.229126));
    assert.ok(error <= 0.000005, `error=${error}°`);
    t.diagnostic(`Meeus 47.a: |Δβ|=${error.toExponential(6)}°`);
  });

  test('Δ = 368409.7 km ± 0.1 km', (t) => {
    const error = Math.abs(position.dist - 368409.7);
    assert.ok(error <= 0.1, `error=${error} km`);
    t.diagnostic(`Meeus 47.a: |Δdistancia|=${error.toExponential(6)} km`);
  });

  test('longitud aparente = geométrica + nutación en longitud', () => {
    assert.ok(Math.abs(position.lonApparent - (position.lon + nutationLon(jde))) < 1e-12);
    assert.equal(DEFAULT_DELTA_T_S, 69);
  });
});
