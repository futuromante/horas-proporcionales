/**
 * js/civs/hebrew/index.js — reloj hebreo (shaot zmaniot), portado de shaot-zmaniot.
 * Reutiliza tal cual las vistas y el núcleo ya probados; este archivo solo adapta el contexto.
 */
import { renderClock, dayBounds, currentProportional, tzOffsetMinutes } from './clock.js';
import { renderZmanimView } from './zmanim-view.js';
import { renderShabbatView } from './shabbat-view.js';
import { renderCalendarView, updateConversionResult } from './calendar-view.js';
import { renderLearn as renderLearnShaot } from './learn-shaot.js';
import { dayZmanim } from '../../core/zmanim.js';
import * as hebcal from '../../core/hebcal.js';
import { gematria } from '../../core/hebcal.js';
import { dict as es } from './dict-es.js';
import { dict as en } from './dict-en.js';
import { dict as he } from './dict-he.js';
import { setZone, ymdIn, calendarToday } from './zone.js';
import { addDays } from '../../core/time.js';

/** Instante del mediodía civil de `g` en la zona elegida. */
function zoneNoon(g) { return new Date(Date.UTC(g.year, g.month - 1, g.day, 12) - tzOffsetMinutes(g.year, g.month, g.day) * 60000); }

const DICTS = { es, en, he };
const PREF = 'horasprop_hebrew';
function prefs() { try { return { school: 'gra', style: 'canonical', numerals: 'hebrew', candleMinutes: 18, havdalahMode: 'tzet8_5', israelMode: false, ...JSON.parse(localStorage.getItem(PREF) || '{}') }; } catch { return { school: 'gra', numerals: 'hebrew', candleMinutes: 18, havdalahMode: 'tzet8_5', israelMode: false, style: 'canonical' }; } }
function savePref(k, v) { const p = prefs(); p[k] = v; try { localStorage.setItem(PREF, JSON.stringify(p)); } catch { /* nada */ } }

function legacyCtx(ctx, extra = {}) {
  const p = prefs();
  setZone(ctx.tz);
  const now = new Date();
  const date = ymdIn(now);
  let zmanim = null;
  try { zmanim = dayZmanim(date, ctx.lat, ctx.lon, tzOffsetMinutes(date.year, date.month, date.day), p.school === 'mga16' ? { use16_1ForMGA: true } : {}); zmanim._date = now; } catch { zmanim = null; }
  return {
    t: DICTS[ctx.lang] || es, lang: ctx.lang, locale: ctx.lang, lat: ctx.lat, lon: ctx.lon,
    location: { lat: ctx.lat, lon: ctx.lon, name: ctx.city, approximate: ctx.approximated },
    now, zmanim, hebDate: hebcal.hebrewFromGregorian(date), gregDate: date, ...p,
    onSchoolChange: (v) => savePref('school', v), onStyleChange: (v) => savePref('style', v), onNumeralsChange: (v) => savePref('numerals', v),
    onCandleChange: (v) => savePref('candleMinutes', v), onHavdalahChange: (v) => savePref('havdalahMode', v), onModeChange: (v) => savePref('israelMode', v),
    ...extra,
  };
}

export default {
  id: 'hebrew',
  sections: ['clock', 'zmanim', 'shabbat', 'calendar', 'learn', 'museum'],
  render(section, el, ctx) {
    setZone(ctx.tz);
    el.classList.add('hp-legacy');
    if (section === 'clock') return renderClock(el, legacyCtx(ctx));
    if (section === 'zmanim') {
      let offset = 0;
      const draw = () => {
        const c = legacyCtx(ctx);
        if (offset) { const g = addDays(ymdIn(new Date()), offset); const d = zoneNoon(g); c.zmanim = dayZmanim(g, ctx.lat, ctx.lon, tzOffsetMinutes(g.year, g.month, g.day), prefs().school === 'mga16' ? { use16_1ForMGA: true } : {}); c.zmanim._date = d; c.now = d; }
        c.onDateChange = (delta) => { offset = delta === 0 ? 0 : offset + delta; draw(); };
        renderZmanimView(el, c);
      };
      draw(); return;
    }
    if (section === 'shabbat') { const draw = () => renderShabbatView(el, legacyCtx(ctx, { onCandleChange: (v) => { savePref('candleMinutes', v); draw(); }, onHavdalahChange: (v) => { savePref('havdalahMode', v); draw(); } })); draw(); return; }
    if (section === 'calendar') {
      setZone(ctx.tz);
      let base = calendarToday();
      const draw = () => renderCalendarView(el, legacyCtx(ctx, {
        gregorianDate: base, calendarBaseDate: base,
        onModeChange: (v) => { savePref('israelMode', v === true || v === 'israel'); draw(); },
        onMonthChange: (d) => { base = new Date(base.getFullYear(), base.getMonth() + d, 1); draw(); },
        onYearChange: (d) => { base = new Date(base.getFullYear() + d, base.getMonth(), 1); draw(); },
        onDateChange: (d) => { base = d === 0 ? calendarToday() : new Date(base.getFullYear(), base.getMonth() + d, 1); draw(); },
        onConvert: (dir, data) => { const r = dir === 'toHebrew' ? hebcal.hebrewFromGregorian(data) : hebcal.gregorianFromHebrew(data.year, data.month, data.day); updateConversionResult(el, dir, r, DICTS[ctx.lang] || es); },
      }));
      draw(); return;
    }
    if (section === 'learn') { renderLearnShaot(el, legacyCtx(ctx)); return; }
  },
  /** Segmentos sobre el día civil (para «Comparar»): 12 horas de día (Gra) y 12 de noche. */
  segments(ctx, dayStart) {
    setZone(ctx.tz);
    const out = [];
    const days = [-1, 0, 1].map((k) => dayBounds(new Date(dayStart.getTime() + (k * 24 + 12) * 3600000), ctx.lat, ctx.lon, prefs().school));
    for (let k = 0; k < 3; k++) {
      const d = days[k], next = days[k + 1];
      if (d.start && d.end) for (let i = 0; i < 12; i++) { const u = (d.end - d.start) / 12; out.push({ start: new Date(+d.start + i * u), end: new Date(+d.start + (i + 1) * u), label: String(i + 1), kind: 'day' }); }
      if (next && d.end && next.start) for (let i = 0; i < 12; i++) { const u = (next.start - d.end) / 12; out.push({ start: new Date(+d.end + i * u), end: new Date(+d.end + (i + 1) * u), label: String(i + 1), kind: 'night' }); }
    }
    return out;
  },
  reading(now, ctx) {
    setZone(ctx.tz);
    const p = currentProportional(now, ctx.lat, ctx.lon, prefs().school);
    if (p.polar) return { main: '—', sub: '' };
    const T = { es: (h, d) => `${h}.ª hora ${d ? 'del día' : 'de la noche'}`, en: (h, d) => `hour ${h} of the ${d ? 'day' : 'night'}`, he: (h, d) => `שעה ${gematria(h).replace(/[׳״]/g, '')} ${d ? 'ביום' : 'בלילה'}` };
    return { main: (T[ctx.lang] || T.es)(p.hour, p.isDay), sub: `shaá zmanit \u2068${gematria(p.hour).replace(/[׳״]/g, '')}\u2069 · ${p.minute}′` };
  },
};
