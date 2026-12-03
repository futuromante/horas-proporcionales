/**
 * tests/hebrew-zone.test.js — las vistas hebreas heredadas usan la zona de la UBICACIÓN ELEGIDA,
 * no la del dispositivo. Se simula un dispositivo en UTC (como WSL) y en Tokio, con ciudades
 * Buenos Aires y Jerusalén. (Node respeta cambios de process.env.TZ en tiempo de ejecución.)
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { setZone, ymdIn, offsetIn, keyIn, withZone, calendarToday } from '../js/civs/hebrew/zone.js';
import { dayBounds, currentProportional, tzOffsetMinutes } from '../js/civs/hebrew/clock.js';
import { sunTimeUTC } from '../js/core/astro.js';

const BA = { lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' };
const JER = { lat: 31.7683, lon: 35.2137, tz: 'Asia/Jerusalem' };
const hourIn = (d, tz) => Number(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(d));
function withDeviceTZ(tz, fn) { const old = process.env.TZ; process.env.TZ = tz; try { return fn(); } finally { if (old === undefined) delete process.env.TZ; else process.env.TZ = old; } }

describe('zona de la ubicación con dispositivo en UTC', () => {
  test('el dispositivo de la prueba está realmente en UTC', () => withDeviceTZ('UTC', () => {
    assert.equal(new Date('2027-01-15T12:00:00Z').getTimezoneOffset(), 0);
  }));

  test('Buenos Aires: offset −180 y fecha civil de la ciudad (no la del dispositivo)', () => withDeviceTZ('UTC', () => {
    setZone(BA.tz);
    assert.equal(offsetIn(2027, 1, 15), -180);
    assert.equal(tzOffsetMinutes(2027, 7, 1), -180);
    // 01:00 UTC del 15 = 22:00 del 14 en Buenos Aires
    assert.deepEqual(ymdIn(new Date('2027-01-15T01:00:00Z')), { year: 2027, month: 1, day: 14 });
    assert.equal(keyIn(new Date('2027-01-15T01:00:00Z')), '2027-01-14');
  }));

  test('Buenos Aires: salida del sol a las 5–6 h locales (antes daba +3 h con el dispositivo en UTC)', () => withDeviceTZ('UTC', () => {
    setZone(BA.tz);
    const b = dayBounds(new Date('2027-01-15T15:00:00Z'), BA.lat, BA.lon, 'gra');
    const ref = sunTimeUTC({ year: 2027, month: 1, day: 15 }, BA.lat, BA.lon, 90.833, true, -180);
    assert.ok(Math.abs(b.start - ref) < 1000);
    assert.ok([5, 6].includes(hourIn(b.start, BA.tz)), `hora local ${hourIn(b.start, BA.tz)}`);
    const shown = Number(new Intl.DateTimeFormat('en-US', withZone({ hour: 'numeric', hourCycle: 'h23' })).format(b.start));
    assert.ok([5, 6].includes(shown), `hora mostrada ${shown}`);
  }));

  test('Jerusalén: offset +120 en invierno y +180 en verano; salida ~5:30 en julio', () => withDeviceTZ('UTC', () => {
    setZone(JER.tz);
    assert.equal(offsetIn(2027, 1, 15), 120);
    assert.equal(offsetIn(2027, 7, 1), 180);
    const b = dayBounds(new Date('2027-07-01T09:00:00Z'), JER.lat, JER.lon, 'gra');
    assert.equal(hourIn(b.start, JER.tz), 5);
    assert.ok([19, 20].includes(hourIn(b.end, JER.tz)));
  }));

  test('el resultado no depende de la zona del dispositivo (UTC vs Tokio vs Los Ángeles)', () => {
    const run = (dev) => withDeviceTZ(dev, () => { setZone(BA.tz); const now = new Date('2027-03-20T02:30:00Z'); const p = currentProportional(now, BA.lat, BA.lon, 'gra'); const b = dayBounds(now, BA.lat, BA.lon, 'gra'); return { p: [p.isDay, p.hour, p.minute], b: [+b.start, +b.end], ymd: ymdIn(now) }; });
    const a = run('UTC'), t = run('Asia/Tokyo'), l = run('America/Los_Angeles');
    assert.deepEqual(a, t); assert.deepEqual(a, l);
    assert.deepEqual(a.ymd, { year: 2027, month: 3, day: 19 }); // 23:30 del 19 en Buenos Aires
    assert.equal(a.p[0], false); // de noche
  });

  test('calendarToday da la fecha de la ciudad', () => withDeviceTZ('UTC', () => {
    setZone(JER.tz);
    const d = calendarToday(new Date('2027-01-15T23:30:00Z')); // 01:30 del 16 en Jerusalén
    assert.equal(d.getDate(), 16);
  }));

  test('setZone(null) vuelve a la zona del dispositivo', () => withDeviceTZ('UTC', () => {
    setZone(null);
    assert.equal(offsetIn(2027, 1, 15), 0);
  }));
});
