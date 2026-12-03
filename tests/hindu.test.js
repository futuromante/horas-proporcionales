/**
 * tests/hindu.test.js — Tests para js/core/hindu.js (unidades fijas, octavos, vāra, yama, polar).
 * Ejecutar con TZ=UTC node --test tests/*.test.js
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  GHATIKA_MS, MUHURTA_MS, hinduBounds, dayLengthUnits, vedangaDayMuhurtas,
  ghatikaSinceSunrise, RAHU, YAMAGANDA, GULIKA, octave, hinduTime,
} from '../js/core/hindu.js';
import { solarNoonUTC } from '../js/core/astro.js';
import { LEARN } from '../js/content/learn.js';
import { T as INDIAN_T } from '../js/civs/indian.js';

const DELHI = { lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata', offset: 330 };

describe('hindu — unidades fijas', () => {
  test('MUHURTA_MS = 2 * GHATIKA_MS y 30 muhūrtas = 24 h', () => {
    assert.equal(GHATIKA_MS, 24 * 60000);
    assert.equal(MUHURTA_MS, 2 * GHATIKA_MS);
    assert.equal(30 * MUHURTA_MS, 86400000);
  });

  test('ghaṭikā y vighatika: 60 partes por ghaṭikā (el nombre vināḍī y los 24 s son [S])', () => {
    const sunrise = new Date('2026-12-07T01:30:41.321Z');
    const now = new Date(sunrise.getTime() + GHATIKA_MS + 3 * (GHATIKA_MS / 60));
    assert.deepEqual(ghatikaSinceSunrise(now, sunrise), { ghatika: 1, vighatika: 3 });
    const almost = new Date(sunrise.getTime() + GHATIKA_MS - 1);
    assert.deepEqual(ghatikaSinceSunrise(almost, sunrise), { ghatika: 0, vighatika: 59 });
  });
});

describe('hindu — Vedāṅga-jyotiṣa', () => {
  test('12 muhūrtas en el solsticio de invierno, 18 en el de verano, 12 a los 366 días', () => {
    assert.equal(vedangaDayMuhurtas(0), 12);
    assert.equal(vedangaDayMuhurtas(183), 18);
    assert.ok(Math.abs(vedangaDayMuhurtas(366) - 12) < 1e-9);
  });

  test('91,5 días desde el solsticio dan ~15 muhūrtas', () => {
    assert.ok(Math.abs(vedangaDayMuhurtas(91.5) - 15) < 1e-9);
  });
});

describe('hindu — octavos del día de luz', () => {
  const day = {
    start: new Date('2026-06-21T00:00:00Z'),
    end: new Date('2026-06-21T12:00:00Z'),
  };

  test('tabla: domingo 8.º, lunes 2.º; Yamaganda y Gulika', () => {
    assert.deepEqual(RAHU, [8, 2, 7, 5, 6, 4, 3]);
    assert.deepEqual(YAMAGANDA, [5, 4, 3, 2, 1, 7, 6]);
    assert.deepEqual(GULIKA, [7, 6, 5, 4, 3, 2, 1]);
    assert.equal(RAHU[0], 8);
    assert.equal(RAHU[1], 2);
  });

  test('octave() divide el día en 8 partes iguales y la 8.ª termina en la puesta', () => {
    const u = (day.end - day.start) / 8;
    for (let k = 1; k <= 8; k++) {
      const o = octave(day.start, day.end, k);
      assert.equal(+o.start, +day.start + (k - 1) * u);
      assert.equal(+o.end, +day.start + k * u);
      assert.equal(+o.end - +o.start, u);
    }
    assert.equal(+octave(day.start, day.end, RAHU[0]).end, +day.end);
    assert.equal(+octave(day.start, day.end, RAHU[1]).start, +day.start + u);
  });
});

describe('hindu — largo del día en muhūrtas', () => {
  const unitsFor = (ymd, lat, lon, offset) => {
    const b = hinduBounds(ymd, lat, lon, offset);
    return dayLengthUnits(b.start, b.end);
  };

  test('Delhi 21/6/2026: 17,4–17,6 muhūrtas', () => {
    const u = unitsFor({ year: 2026, month: 6, day: 21 }, DELHI.lat, DELHI.lon, DELHI.offset);
    assert.ok(u.muhurtas > 17.4 && u.muhurtas < 17.6, `muhurtas=${u.muhurtas}`);
    assert.ok(u.muhurtas >= 12 && u.muhurtas <= 18);
    assert.ok(Math.abs(u.ghatikas - 2 * u.muhurtas) < 1e-9);
    assert.ok(Math.abs(u.nightMuhurtas - (30 - u.muhurtas)) < 1e-9);
  });

  test('Delhi 21/12/2026: 12,8–13,1 muhūrtas', () => {
    const u = unitsFor({ year: 2026, month: 12, day: 21 }, DELHI.lat, DELHI.lon, DELHI.offset);
    assert.ok(u.muhurtas > 12.8 && u.muhurtas < 13.1, `muhurtas=${u.muhurtas}`);
    assert.ok(u.muhurtas >= 12 && u.muhurtas <= 18);
  });

  test('Ecuador (0, 0) 20/3/2026: 15,0–15,3 muhūrtas', () => {
    const u = unitsFor({ year: 2026, month: 3, day: 20 }, 0, 0, 0);
    assert.ok(u.muhurtas > 15.0 && u.muhurtas < 15.3, `muhurtas=${u.muhurtas}`);
  });
});

describe('hindu — oráculo externo de salida y puesta', () => {
  const ref = JSON.parse(readFileSync(new URL('./fixtures/ref-web-horas.json', import.meta.url), 'utf8'));

  test('Roma 21/6/2027: hinduBounds coincide con la referencia web en ≤ 2 min', () => {
    // La referencia (Aladhan/PrayTimes) usa −0,833° = cenit 90.833°, el mismo
    // criterio que hinduBounds: c.roman.start/end del fixture usan ese cenit.
    const cases = ref.cases.filter((c) => c.place === 'Roma' && c.date === '2027-06-21');
    assert.equal(cases.length, 1);
    const c = cases[0];
    const refSunrise = c.prayers.MWL_shafii.sunrise;
    const refSunset = c.prayers.MWL_shafii.maghrib;
    assert.equal(refSunrise, c.roman.start);
    assert.equal(refSunset, c.roman.end);

    const b = hinduBounds({ year: 2027, month: 6, day: 21 }, c.lat, c.lon, c.offsetMin);
    assert.ok(Math.abs(+b.start - refSunrise) <= 2 * 60000, `salida: ${(+b.start - refSunrise) / 60000} min`);
    assert.ok(Math.abs(+b.end - refSunset) <= 2 * 60000, `puesta: ${(+b.end - refSunset) / 60000} min`);
  });
});

describe('hindu — vāra (cambia en la salida del sol)', () => {
  test('1 h antes de la salida del lunes 7/12/2026 en Delhi da domingo (0); 1 h después, lunes (1)', () => {
    const b = hinduBounds({ year: 2026, month: 12, day: 7 }, DELHI.lat, DELHI.lon, DELHI.offset);
    const before = hinduTime(new Date(+b.start - 3600000), DELHI.lat, DELHI.lon, DELHI.tz);
    const after = hinduTime(new Date(+b.start + 3600000), DELHI.lat, DELHI.lon, DELHI.tz);
    assert.equal(before.vara, 0);
    assert.deepEqual(before.civilDate, { year: 2026, month: 12, day: 6 });
    assert.equal(after.vara, 1);
    assert.deepEqual(after.civilDate, { year: 2026, month: 12, day: 7 });
  });
});

describe('hindu — yamas del día y de la noche', () => {
  test('en el mediodía solar el yama es 2 o 3 (borde)', () => {
    const ymd = { year: 2026, month: 6, day: 21 };
    const noon = solarNoonUTC(ymd, DELHI.lon, DELHI.offset);
    const r = hinduTime(noon, DELHI.lat, DELHI.lon, DELHI.tz);
    assert.equal(r.isDay, true);
    // El mediodía solar cae a milisegundos del punto medio aritmético de la luz:
    // unequalUnit da yama 3 con fracción exactamente 0,5 y yama 2 justo por debajo.
    assert.ok(Math.abs(r.fraction - 0.5) < 1e-6, `fraction=${r.fraction}`);
    assert.ok(r.yama === 2 || r.yama === 3, `yama=${r.yama}`);
  });

  test('los 4 yamas: inicio del 1 = salida, fin del 4 = puesta, consecutivos y de igual duración', () => {
    const b = hinduBounds({ year: 2026, month: 6, day: 21 }, DELHI.lat, DELHI.lon, DELHI.offset);
    const u = (+b.end - +b.start) / 4;
    const at = (ms) => hinduTime(new Date(ms), DELHI.lat, DELHI.lon, DELHI.tz);

    // +1 s dentro de cada cuarto evita el error de coma flotante en el borde exacto.
    for (let i = 1; i <= 4; i++) {
      const r = at(+b.start + (i - 1) * u + 1000);
      assert.equal(r.isDay, true, `cuarto ${i}`);
      assert.equal(r.yama, i, `cuarto ${i}`);
      assert.equal(+r.periodStart, +b.start);
      assert.equal(+r.periodEnd, +b.end);
      assert.equal(r.unitMs, u);
    }
    assert.equal(at(+b.start + 1).yama, 1);
    assert.equal(+at(+b.start + 1).periodStart, +b.start);
    assert.equal(at(+b.end - 1).yama, 4);
    assert.equal(+at(+b.end - 1).periodEnd, +b.end);

    // Consecutivos: el cambio de yama ocurre en start + i*u (±1 s).
    for (let i = 1; i <= 3; i++) {
      const boundary = +b.start + i * u;
      assert.equal(at(boundary - 1000).yama, i);
      assert.equal(at(boundary + 1000).yama, i + 1);
    }
    // Después de la puesta sigue la noche; no hay un quinto yama diurno.
    const night = at(+b.end + 1);
    assert.equal(night.isDay, false);
    assert.equal(+night.periodStart, +b.end);
  });

  test('la suma de los 4 yamas del día y de los 4 de la noche cubre cada período', () => {
    const b = hinduBounds({ year: 2026, month: 6, day: 21 }, DELHI.lat, DELHI.lon, DELHI.offset);
    const nb = hinduBounds({ year: 2026, month: 6, day: 22 }, DELHI.lat, DELHI.lon, DELHI.offset);
    const day = hinduTime(new Date(+b.start + 1000), DELHI.lat, DELHI.lon, DELHI.tz);
    const night = hinduTime(new Date(+b.end + 1000), DELHI.lat, DELHI.lon, DELHI.tz);
    assert.equal(4 * day.unitMs, +(b.end - b.start));
    assert.equal(4 * night.unitMs, +(nb.start - b.end));
  });
});

describe('hindu — caso polar', () => {
  test('Tromsø 21/6 no falla y devuelve polar day', () => {
    const r = hinduTime(new Date('2026-06-21T12:00:00Z'), 69.65, 18.96, 'Europe/Oslo');
    assert.equal(r.polar, 'day');
  });
});

describe('hindu — paridad i18n de la pestaña Indias', () => {
  test('LEARN.indian tiene las mismas 9 secciones en es y en (6 Hindú/Panchanga/Budista + 3 Sikh)', () => {
    const es = LEARN.indian.es;
    const en = LEARN.indian.en;
    assert.equal(es.length, 9);
    assert.equal(en.length, es.length);
    for (let i = 0; i < es.length; i++) {
      assert.ok(es[i].h && es[i].html);
      assert.ok(en[i].h && en[i].html);
    }
  });

  test('las claves de T en indian.js coinciden en es y en', () => {
    assert.deepEqual(Object.keys(INDIAN_T.es).sort(), Object.keys(INDIAN_T.en).sort());
  });
});
