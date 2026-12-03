/**
 * tests/islamic-highlat.test.js — horarios de oración por encima de 41° (Londres 51,5°, Estocolmo 59,3°,
 * Helsinki 60,2°, Reikiavik 64,1°) contra Aladhan con latitudeAdjustmentMethod=3 («basado en el ángulo»,
 * el mismo criterio que usa la app). Fixture: tests/fixtures/ref-praytimes-highlat.json.
 * Asr: por encima de 50° en invierno y equinoccios Aladhan difiere hasta ~12 min; ahí el sol apenas baja
 * respecto del mediodía y Asr está mal condicionado. Se comprueba aparte que la sombra real en el Asr de la
 * app vale sombra del mediodía + 1 (o + 2, hanafí) con la geometría directa, y contra Aladhan se tolera 15 min.
 * Las horas de la fixture pasadas la medianoche (Maghrib 00:04 en Reikiavik en junio) se corren al día siguiente.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prayerTimes } from '../js/core/islamic.js';
import { tzOffsetMinutes } from '../js/core/time.js';
import { solarDeclination, equationOfTime, julianCentury, julianDay } from '../js/core/astro.js';

const D = Math.PI / 180;
/** Altura geométrica del sol (grados, sin refracción) en el instante `date`. */
function altitude(date, lat, lon) {
  const T = julianCentury(julianDay({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), hour: date.getUTCHours(), minute: date.getUTCMinutes(), second: date.getUTCSeconds() }));
  const decl = solarDeclination(T), eqt = equationOfTime(T);
  const utMin = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const H = (utMin + eqt + 4 * lon - 720) / 4;
  return Math.asin(Math.sin(lat * D) * Math.sin(decl * D) + Math.cos(lat * D) * Math.cos(decl * D) * Math.cos(H * D)) / D;
}
const shadow = (altDeg) => 1 / Math.tan(altDeg * D);

const F = JSON.parse(readFileSync(new URL('./fixtures/ref-praytimes-highlat.json', import.meta.url), 'utf-8'));
const TOL_S = 120;
const worst = {};

function toDate(dateStr, hhmm, off, field, dhuhr) {
  const [y, m, d] = dateStr.split('-').map(Number), [h, mi] = hhmm.split(':').map(Number);
  let t = Date.UTC(y, m - 1, d, h, mi - off);
  const DAY = 86400000;
  if ((field === 'maghrib' || field === 'isha') && t < dhuhr) t += DAY;
  if (field === 'fajr' && t > dhuhr) t -= DAY;
  return t;
}

describe('oraciones en altas latitudes vs Aladhan (AngleBased)', () => {
  for (const c of F.cases) {
    test(`${c.city} ${c.date} ${c.method} ${c.asr}`, () => {
      const [y, m, d] = c.date.split('-').map(Number);
      const off = tzOffsetMinutes(c.tz, y, m, d);
      const r = prayerTimes({ year: y, month: m, day: d }, c.lat, c.lon, off, { method: c.method, asr: c.asr });
      for (const f of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
        const exp = toDate(c.date, c[f === 'asr' ? 'asrTime' : f], off, f, r.dhuhr.getTime());
        assert.ok(r[f], `${f} nulo`);
        const diff = Math.abs(r[f].getTime() - exp) / 1000;
        if (!worst[f] || diff > worst[f].s) worst[f] = { s: diff, k: `${c.city} ${c.date} ${c.method}` };
        const tol = f === 'asr' && Math.abs(c.lat) > 50 ? 900 : TOL_S;
        assert.ok(diff <= tol, `${f}: ${diff.toFixed(0)} s (app ${r[f].toISOString()}, Aladhan ${c[f === 'asr' ? 'asrTime' : f]})`);
      }
    });
  }
  test('Asr de la app: sombra = sombra del mediodía + factor (geometría directa)', () => {
    for (const c of F.cases) {
      const [y, m, d] = c.date.split('-').map(Number);
      const r = prayerTimes({ year: y, month: m, day: d }, c.lat, c.lon, tzOffsetMinutes(c.tz, y, m, d), { method: c.method, asr: c.asr });
      const want = shadow(altitude(r.dhuhr, c.lat, c.lon)) + (c.asr === 'hanafi' ? 2 : 1);
      const got = shadow(altitude(r.asr, c.lat, c.lon));
      assert.ok(Math.abs(got - want) / want < 0.003, `${c.city} ${c.date} ${c.asr}: sombra ${got.toFixed(3)} vs ${want.toFixed(3)}`);
    }
  });
  test('REPORTE: peores diferencias en altas latitudes', () => {
    console.log('\n=== ALTAS LATITUDES vs ALADHAN ===');
    for (const [f, w] of Object.entries(worst)) console.log(`${f.padEnd(8)} ${w.s.toFixed(1).padStart(6)} s  (${w.k})`);
  });
});
