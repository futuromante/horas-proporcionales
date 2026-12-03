/**
 * js/ui/shabbat-view.js — Encendido de velas y havdalá del próximo Shabat y de
 * las próximas festividades (Iom Tov), en la ubicación actual.
 *
 * Reglas usadas (costumbre más difundida; la app pide consultar al rabino):
 * - Velas: N minutos antes de la puesta (18 por defecto; 40 es la costumbre de Jerusalén).
 * - Si la noche de Iom Tov sigue a Shabat o a otro día de fiesta, se encienden
 *   después de la salida de las estrellas (no se enciende antes, porque aún es día santo).
 * - Havdalá: tzet con el sol a 8,5° (tres estrellas medianas) o Rabenu Tam (72 min).
 */
import { dayZmanim } from '../../core/zmanim.js';
import { holidays, parasha, hebrewFromFixed, fixedFromGregorian, gregorianFromFixed, dayOfWeek } from '../../core/hebcal.js';
import { tzOffsetMinutes } from './clock.js';
import { ymdIn, withZone } from './zone.js';

const TXT = {
  es: {
    title: 'Shabat y festividades', next: 'Próximo Shabat', candles: 'Encendido de velas', havdalah: 'Havdalá / salida',
    afterTzet: 'después de', parasha: 'Parashá', minutes: 'Minutos antes de la puesta', jer: 'Jerusalén',
    hmode: 'Salida de Shabat', h85: 'Tzet 8,5° (tres estrellas)', h72: 'Rabenu Tam (72 min)', yt: 'Próximas festividades',
    warn: 'Consultá a tu rabino o comunidad para la costumbre local.', holidayReading: 'lectura especial de festividad',
  },
  en: {
    title: 'Shabbat and holidays', next: 'Next Shabbat', candles: 'Candle lighting', havdalah: 'Havdalah / ends',
    afterTzet: 'after', parasha: 'Parasha', minutes: 'Minutes before sunset', jer: 'Jerusalem',
    hmode: 'Shabbat ends', h85: 'Tzeit 8.5° (three stars)', h72: 'Rabbeinu Tam (72 min)', yt: 'Upcoming holidays',
    warn: 'Consult your rabbi or community for local custom.', holidayReading: 'special holiday reading',
  },
  he: {
    title: 'שבת ומועדים', next: 'השבת הקרובה', candles: 'הדלקת נרות', havdalah: 'הבדלה / צאת',
    afterTzet: 'אחרי', parasha: 'פרשה', minutes: 'דקות לפני השקיעה', jer: 'ירושלים',
    hmode: 'צאת השבת', h85: 'צאת הכוכבים 8.5°', h72: 'רבנו תם (72 דקות)', yt: 'מועדים קרובים',
    warn: 'יש להתייעץ עם הרב או הקהילה לגבי המנהג המקומי.', holidayReading: 'קריאה מיוחדת למועד',
  },
};

function zm(rd, lat, lon) {
  const g = gregorianFromFixed(rd);
  return dayZmanim(g, lat, lon, tzOffsetMinutes(g.year, g.month, g.day));
}

export function renderShabbatView(container, ctx) {
  const lang = TXT[ctx.lang] ? ctx.lang : 'es';
  const T = TXT[lang];
  const { lat, lon } = ctx.location || { lat: ctx.lat, lon: ctx.lon };
  const minutes = Number(ctx.candleMinutes) || 18;
  const hmode = ctx.havdalahMode === 'tzet72' ? 'tzet72' : 'tzet8_5';
  const israel = !!ctx.israelMode;
  const loc = lang === 'he' ? 'he-IL' : lang;
  const fTime = (d) => (d ? new Intl.DateTimeFormat(loc, withZone({ hour: '2-digit', minute: '2-digit' })).format(d) : '—');
  const fDate = (rd) => { const g = gregorianFromFixed(rd); return new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(g.year, g.month - 1, g.day)); };

  const now = new Date();
  const tg = ymdIn(now);
  const today = fixedFromGregorian(tg.year, tg.month, tg.day);
  // Días santos (Shabat o Iom Tov) del período, para saber si una noche sigue a otro día santo.
  const hy = hebrewFromFixed(today).year;
  const yt = [...holidays(hy - 1, { israel }), ...holidays(hy, { israel }), ...holidays(hy + 1, { israel })].filter((h) => h.yomTov);
  const ytSet = new Map(yt.map((h) => [h.rd, h]));
  const holy = (rd) => dayOfWeek(rd) === 6 || ytSet.has(rd);

  /** Encendido para la noche que empieza al final del día `rd` (víspera de `rd+1`). */
  const lighting = (eveRd) => {
    const z = zm(eveRd, lat, lon);
    if (holy(eveRd)) return { after: true, time: z[hmode] }; // no se enciende antes de que termine el día santo
    return { after: false, time: z.sunset ? new Date(z.sunset.getTime() - minutes * 60000) : null };
  };

  container.replaceChildren();
  const h2 = document.createElement('h2'); h2.textContent = T.title; container.appendChild(h2);

  // Preferencias
  const prefs = document.createElement('div'); prefs.className = 'shabbat-prefs';
  const sel = (label, opts, val, on) => {
    const l = document.createElement('label'); l.textContent = label + ' ';
    const s = document.createElement('select');
    for (const [v, t] of opts) { const o = document.createElement('option'); o.value = v; o.textContent = t; o.selected = String(v) === String(val); s.appendChild(o); }
    s.addEventListener('change', () => { on(s.value); renderShabbatView(container, { ...ctx, ...(label === T.minutes ? { candleMinutes: +s.value } : { havdalahMode: s.value }) }); });
    l.appendChild(s); return l;
  };
  prefs.append(
    sel(T.minutes, [[18, '18'], [20, '20'], [22, '22'], [30, '30'], [40, `40 (${T.jer})`]], minutes, (v) => ctx.onCandleChange?.(+v)),
    sel(T.hmode, [['tzet8_5', T.h85], ['tzet72', T.h72]], hmode, (v) => ctx.onHavdalahChange?.(v)),
  );
  container.appendChild(prefs);

  // Próximo Shabat (si hoy es sábado, el de hoy)
  const sat = today + ((6 - dayOfWeek(today) + 7) % 7);
  const card = document.createElement('section'); card.className = 'shabbat-card';
  const p = parasha(gregorianFromFixed(sat), { israel });
  const li = lighting(sat - 1);
  const end = zm(sat, lat, lon)[hmode];
  card.innerHTML = '';
  const add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; card.appendChild(e); return e; };
  add('h3', `${T.next} · ${fDate(sat)}`);
  add('p', `${T.parasha}: ${p.holiday ? T.holidayReading : (p[lang] || p.es)}`, 'shabbat-parasha');
  add('p', `🕯️ ${T.candles} (${fDate(sat - 1)}): ${li.after ? T.afterTzet + ' ' : ''}${fTime(li.time)}`, 'shabbat-time');
  add('p', `✨ ${T.havdalah}: ${fTime(end)}`, 'shabbat-time');
  container.appendChild(card);

  // Próximas festividades (60 días): primer día de cada racha de Iom Tov
  const list = document.createElement('section'); list.className = 'shabbat-yt';
  const h3 = document.createElement('h3'); h3.textContent = T.yt; list.appendChild(h3);
  const ul = document.createElement('ul');
  for (const h of yt.filter((x) => x.rd >= today && x.rd <= today + 60 && !ytSet.has(x.rd - 1))) {
    let last = h.rd; while (ytSet.has(last + 1)) last++;
    const l = lighting(h.rd - 1);
    const endT = zm(last, lat, lon)[hmode];
    const item = document.createElement('li');
    item.textContent = `${h.names[lang] || h.names.es} — ${fDate(h.rd)} · 🕯️ ${l.after ? T.afterTzet + ' ' : ''}${fTime(l.time)} · ✨ ${fDate(last)} ${fTime(endT)}`;
    ul.appendChild(item);
  }
  if (!ul.children.length) { const e = document.createElement('li'); e.textContent = { es: 'Ninguna en los próximos 60 días.', en: 'None in the next 60 days.', he: 'אין בששים הימים הקרובים.' }[lang]; ul.appendChild(e); }
  list.appendChild(ul); container.appendChild(list);

  const w = document.createElement('p'); w.className = 'shabbat-warning'; w.setAttribute('role', 'note'); w.textContent = `⚠️ ${T.warn}`;
  container.appendChild(w);
}

export function updateShabbatTimes() {}
