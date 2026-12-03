// Uso: node tests/gen-ref-praytimes-highlat.mjs > tests/fixtures/ref-praytimes-highlat.json
// Genera fixture de referencia de horarios de oración desde la API pública de Aladhan (api.aladhan.com),
// que implementa los métodos de PrayTimes.org. Solo para comparar en tests; no es dependencia de la app.
const cities = [
  { name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { name: 'Stockholm', lat: 59.3293, lon: 18.0686, tz: 'Europe/Stockholm' },
  { name: 'Helsinki', lat: 60.1699, lon: 24.9384, tz: 'Europe/Helsinki' },
  { name: 'Reykjavik', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik' },
];
const methods = { ISNA: 2, MWL: 3, Egyptian: 5 };
const dates = ['2027-01-15', '2027-03-20', '2027-06-21', '2027-09-23', '2027-12-21'];
const out = { source: 'https://api.aladhan.com/v1/timings (PrayTimes.org methods), consultado ' + new Date().toISOString().slice(0,10), note: 'HH:MM redondeado al minuto, hora local de tz. Altas latitudes: latitudeAdjustmentMethod=3 (AngleBased)', cases: [] };
for (const c of cities) for (const [mname, mid] of Object.entries(methods)) for (const school of [0, 1]) for (const d of dates) {
  if (school === 1 && mname !== 'MWL') continue;
  const [y, m, dd] = d.split('-');
  const url = `https://api.aladhan.com/v1/timings/${dd}-${m}-${y}?latitude=${c.lat}&longitude=${c.lon}&method=${mid}&school=${school}&timezonestring=${encodeURIComponent(c.tz)}&latitudeAdjustmentMethod=3`;
  const r = await (await fetch(url)).json();
  const t = r.data.timings;
  out.cases.push({ city: c.name, lat: c.lat, lon: c.lon, tz: c.tz, date: d, method: mname, asr: school ? 'hanafi' : 'shafii', hijriMonth: r.data.date.hijri.month.number,
    fajr: t.Fajr, sunrise: t.Sunrise, dhuhr: t.Dhuhr, asrTime: t.Asr, maghrib: t.Maghrib, isha: t.Isha });
  await new Promise(r => setTimeout(r, 150));
}
console.log(JSON.stringify(out, null, 1));
