// Genera tests/fixtures/ref-web-horas.json: valores de la versión web (JS) para comparar con el gemelo Julia.
// Uso: node tests/gen-ref-web-horas.mjs
import fs from 'node:fs';
import { romanBounds, romanDate } from '../js/core/roman.js';
import { edoBounds } from '../js/core/japanese.js';
import { prayerTimes } from '../js/core/islamic.js';
import { gengBounds } from '../js/core/chinese.js';
import { canonicalHours } from '../js/core/canonical.js';
import { tzOffsetMinutes } from '../js/core/time.js';

const places = [
  { name: 'Roma', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome' },
  { name: 'Kioto', lat: 35.0116, lon: 135.7681, tz: 'Asia/Tokyo' },
  { name: 'La Meca', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh' },
  { name: 'Pekín', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai' },
  { name: 'La Plata', lat: -34.9205, lon: -57.9536, tz: 'America/Argentina/Buenos_Aires' },
  { name: 'Reikiavik', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik' },
];
const dates = ['2027-01-15', '2027-03-20', '2027-06-21', '2027-09-23', '2027-12-21'];
const ms = (d) => (d ? d.getTime() : null);
const cases = [];
for (const p of places) for (const ds of dates) {
  const [year, month, day] = ds.split('-').map(Number);
  const ymd = { year, month, day };
  const off = tzOffsetMinutes(p.tz, year, month, day);
  const rb = romanBounds(ymd, p.lat, p.lon, off);
  const kb = edoBounds(ymd, p.lat, p.lon, off, 'kansei');
  const jb = edoBounds(ymd, p.lat, p.lon, off, 'jokyo');
  const gb = gengBounds(ymd, p.lat, p.lon, off);
  const prayers = {};
  for (const method of ['MWL', 'ISNA', 'Egyptian', 'UmmAlQura']) for (const asr of ['shafii', 'hanafi']) {
    const r = prayerTimes(ymd, p.lat, p.lon, off, { method, asr });
    prayers[`${method}_${asr}`] = Object.fromEntries(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => [k, ms(r[k])]));
  }
  const canon = Object.fromEntries(canonicalHours(ymd, p.lat, p.lon, off).map((o) => [o.id, ms(o.time)]));
  cases.push({ place: p.name, lat: p.lat, lon: p.lon, date: ds, offsetMin: off,
    roman: { start: ms(rb.start), end: ms(rb.end) },
    kansei: { ake: ms(kb.akeMutsu), kure: ms(kb.kureMutsu) },
    jokyo: { ake: ms(jb.akeMutsu), kure: ms(jb.kureMutsu) },
    geng: { hun: ms(gb.hun), dan: ms(gb.dan) },
    canonical: canon, prayers });
}
// Offsets de las ciudades del fixture de Aladhan (para que el gemelo Julia no dependa de una base de zonas)
const ala = JSON.parse(fs.readFileSync(new URL('./fixtures/ref-praytimes.json', import.meta.url)));
const aladhanOffsets = {};
for (const c of ala.cases) { const [y, m, d] = c.date.split('-').map(Number); aladhanOffsets[`${c.tz}|${c.date}`] = tzOffsetMinutes(c.tz, y, m, d); }
// Fecha romana de todos los días de 2027 (común) y 2028 (bisiesto)
const romanDates = [];
for (const y of [2027, 2028]) for (let m = 1; m <= 12; m++) for (let d = 1; d <= new Date(Date.UTC(y, m, 0)).getUTCDate(); d++) {
  const r = romanDate(y, m, d); romanDates.push({ y, m, d, short: r.short, long: r.long });
}
fs.writeFileSync(new URL('./fixtures/ref-web-horas.json', import.meta.url), JSON.stringify({ generated: new Date().toISOString(), aladhanOffsets, cases, romanDates }, null, 1));
console.log(cases.length, 'casos');
