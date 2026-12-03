/**
 * js/civs/japanese.js — Japonés (Edo, futeijihō): 6 toki diurnos + 6 nocturnos, wadokei.
 * Módulo según contrato de js/civs/registry.js.
 */
import { edoTime, edoBounds, TOKI, BELL_NAMES, KANSEI_DEPRESSION_DEG, KANSEI_ZENITH } from '../core/japanese.js';
import { proportionalDial } from '../ui/dial.js';
import { ymdOf, dayNightSegments, tr, html } from './common.js';
import { addDays } from '../core/time.js';
import { sunTimeUTC } from '../core/astro.js';
import { el as svgEl, polar, ringSector } from '../ui/svg.js';

const MODE_KEY = 'horasprop_japanese_mode';

function getMode() {
  return localStorage.getItem(MODE_KEY) || 'kansei';
}
function setMode(mode) {
  localStorage.setItem(MODE_KEY, mode);
}

// Números kanji para campanadas
const BELL_KANJI = { 6: '六', 5: '五', 4: '四', 9: '九', 8: '八', 7: '七' };

const T = {
  es: {
    clockTitle: 'Reloj wadokei (período Edo)',
    modeLabel: 'Modo de cálculo',
    modeKansei: 'Kansei/Tenpō (sol a 7°21′40″)',
    modeJokyo: 'Jōkyō (salida/puesta ±36 min)',
    tokiDay: 'Toki diurno',
    tokiNight: 'Toki nocturno',
    akeMutsu: 'Ake-mutsu (alba Edo)',
    kureMutsu: 'Kure-mutsu (crepúsculo Edo)',
    sunrise: 'Salida del sol (visible)',
    sunset: 'Puesta del sol (visible)',
    dayTokiLen: 'Largo del toki diurno',
    nightTokiLen: 'Largo del toki nocturno',
    note: 'En el período Edo el largo del toki se cambiaba cada 14–15 días (24 sekki); aquí se calcula a diario. Límite Kansei: sol a 7°21′40″ bajo el horizonte.',
    polarDay: 'Día polar',
    polarNight: 'Noche polar',
    wadokeiTitle: 'Wadokei de placas móviles (24 h civiles)',
    civilHour: 'Hora civil',
    currentTime: 'Hora actual'
  },
  en: {
    clockTitle: 'Wadokei clock (Edo period)',
    modeLabel: 'Calculation mode',
    modeKansei: 'Kansei/Tenpō (sun at 7°21′40″)',
    modeJokyo: 'Jōkyō (sunrise/sunset ±36 min)',
    tokiDay: 'Day toki',
    tokiNight: 'Night toki',
    akeMutsu: 'Ake-mutsu (Edo dawn)',
    kureMutsu: 'Kure-mutsu (Edo dusk)',
    sunrise: 'Sunrise (visible)',
    sunset: 'Sunset (visible)',
    dayTokiLen: 'Day toki length',
    nightTokiLen: 'Night toki length',
    note: 'In the Edo period the toki length was changed every 14–15 days (24 sekki); here it is calculated daily. Kansei limit: sun at 7°21′40″ below horizon.',
    polarDay: 'Polar day',
    polarNight: 'Polar night',
    wadokeiTitle: 'Wadokei sliding plates (24 civil hours)',
    civilHour: 'Civil hour',
    currentTime: 'Current time'
  }
};

function createWadokeiSVG(ctx, mode) {
  // SVG horizontal: 24 h civiles (00-24) con 12 toki como rectángulos de ancho proporcional
  const W = 800, H = 120;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'hp-wadokei', role: 'img', 'aria-label': T[ctx.lang]?.wadokeiTitle || T.es.wadokeiTitle });
  
  // Fondo día/noche civil
  const dayRect = svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: 'var(--day)', class: 'hp-wadokei-bg-day' });
  const nightRect = svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: 'var(--night)', class: 'hp-wadokei-bg-night' });
  svg.appendChild(dayRect);
  svg.appendChild(nightRect);
  
  // Ejes de 24 h civiles (líneas cada hora)
  for (let h = 0; h <= 24; h++) {
    const x = (h / 24) * W;
    svg.appendChild(svgEl('line', { x1: x, y1: 0, x2: x, y2: H, class: 'hp-wadokei-tick', stroke: 'var(--border-color)', 'stroke-width': h % 3 === 0 ? 1.5 : 0.5 }));
    if (h % 3 === 0) {
      svg.appendChild(svgEl('text', { x: x + 2, y: 14, class: 'hp-wadokei-label', 'font-size': '10px', fill: 'var(--text-secondary)' }, String(h).padStart(2, '0')));
    }
  }

  // Calcular toki de hoy y poner rectángulos
  const now = new Date();
  const ymd = ymdOf(now, ctx.tz);
  const bounds = edoBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd), mode);
  
  if (bounds.akeMutsu && bounds.kureMutsu) {
    const dayStartMs = bounds.akeMutsu.getTime();
    const dayEndMs = bounds.kureMutsu.getTime();
    const nightStartMs = dayEndMs;
    const tomorrow = addDays(ymd, 1);
    const tomorrowBounds = edoBounds(tomorrow, ctx.lat, ctx.lon, ctx.offsetFor(tomorrow), mode);
    const nightEndMs = tomorrowBounds.akeMutsu?.getTime() || (dayStartMs + 86400000);
    
    const civilDayStart = new Date(now);
    civilDayStart.setHours(0, 0, 0, 0);
    const civilDayStartMs = civilDayStart.getTime();
    const civilDayEndMs = civilDayStartMs + 86400000;

    // Función para mapear tiempo UTC a posición X en el SVG (0-24 h civil local)
    const timeToX = (t) => {
      const localMs = t.getTime() + ctx.offsetFor(ymdOf(t, ctx.tz)) * 60000;
      const civilHour = (localMs % 86400000) / 3600000; // 0-24
      return (civilHour / 24) * W;
    };

    // Toki diurnos (6)
    const dayTokiMs = (dayEndMs - dayStartMs) / 6;
    for (let i = 0; i < 6; i++) {
      const start = new Date(dayStartMs + i * dayTokiMs);
      const end = new Date(dayStartMs + (i + 1) * dayTokiMs);
      const x0 = timeToX(start);
      const x1 = timeToX(end);
      const w = x1 - x0;
      if (w > 0) {
        const rect = svgEl('rect', { x: x0, y: 10, width: w, height: H - 20, class: 'hp-wadokei-toki is-day', fill: 'var(--day2)', stroke: 'var(--border-color)', 'stroke-width': 0.5 });
        svg.appendChild(rect);
        const toki = TOKI[i];
        svg.appendChild(svgEl('text', { x: x0 + w/2, y: H/2 + 5, class: 'hp-wadokei-kanji', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '20px', fill: 'var(--text-primary)' }, toki.branch));
        svg.appendChild(svgEl('text', { x: x0 + w/2, y: H/2 + 22, class: 'hp-wadokei-bell', 'text-anchor': 'middle', 'font-size': '9px', fill: 'var(--text-secondary)' }, `${BELL_KANJI[toki.bell]}つ`));
      }
    }

    // Toki nocturnos (6)
    const nightTokiMs = (nightEndMs - nightStartMs) / 6;
    for (let i = 0; i < 6; i++) {
      const start = new Date(nightStartMs + i * nightTokiMs);
      const end = new Date(nightStartMs + (i + 1) * nightTokiMs);
      const x0 = timeToX(start);
      const x1 = timeToX(end);
      const w = x1 - x0;
      if (w > 0) {
        const rect = svgEl('rect', { x: x0, y: 10, width: w, height: H - 20, class: 'hp-wadokei-toki is-night', fill: 'var(--night2)', stroke: 'var(--border-color)', 'stroke-width': 0.5 });
        svg.appendChild(rect);
        const toki = TOKI[i + 6];
        svg.appendChild(svgEl('text', { x: x0 + w/2, y: H/2 + 5, class: 'hp-wadokei-kanji', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '20px', fill: 'var(--text-primary)' }, toki.branch));
        svg.appendChild(svgEl('text', { x: x0 + w/2, y: H/2 + 22, class: 'hp-wadokei-bell', 'text-anchor': 'middle', 'font-size': '9px', fill: 'var(--text-secondary)' }, `${BELL_KANJI[toki.bell]}つ`));
      }
    }

    // Marca roja en la hora actual
    const nowX = timeToX(now);
    const marker = svgEl('line', { x1: nowX, y1: 0, x2: nowX, y2: H, class: 'hp-wadokei-now', stroke: '#e0452b', 'stroke-width': 2, 'stroke-linecap': 'round' });
    svg.appendChild(marker);
    svg.appendChild(svgEl('text', { x: nowX + 4, y: 12, class: 'hp-wadokei-now-label', 'font-size': '10px', fill: '#e0452b' }, ctx.fmtTime(now, { seconds: true })));

    return { svg, update: () => { marker.setAttribute('x1', timeToX(new Date())); marker.setAttribute('x2', timeToX(new Date())); } };
  }
  
  return { svg, update: () => {} };
}

export default {
  id: 'japanese',
  sections: ['clock', 'learn', 'museum'],
  render(section, el, ctx) {
    const L = T[ctx.lang] || T.es;
    const mode = getMode();
    
    if (section === 'clock') {
      // Dial proportional 6+6 con TOKI
      const dayLabels = TOKI.slice(0, 6).map((t, i) => ({ text: t.branch, sub: BELL_KANJI[t.bell] + 'つ' }));
      const nightLabels = TOKI.slice(6, 12).map((t, i) => ({ text: t.branch, sub: BELL_KANJI[t.bell] + 'つ' }));
      const dial = proportionalDial({ dayLabels, nightLabels, title: 'Toki (wadokei)' });
      
      const wadokei = createWadokeiSVG(ctx, mode);
      
      el.innerHTML = `<div class="hp-clock"><div class="hp-clock-wrap" data-dial></div>
        <div class="hp-controls"><label>${L.modeLabel} <select data-mode>${[
          `<option value="kansei"${mode === 'kansei' ? ' selected' : ''}>${L.modeKansei}</option>`,
          `<option value="jokyo"${mode === 'jokyo' ? ' selected' : ''}>${L.modeJokyo}</option>`
        ].join('')}</select></label></div>
        <p class="hp-now" data-now aria-live="polite"></p>
        <p class="hp-sub" data-civil></p>
        <p class="hp-sub" data-bounds></p>
        <p class="hp-sub" data-lens></p>
        <div class="hp-warn" data-warn hidden></div></div>
        <section class="hp-card"><h2>${L.wadokeiTitle}</h2><div data-wadokei></div></section>
        <section class="hp-card"><h2>${L.clockTitle}</h2><div data-table></div><p class="hp-note">${L.note}</p></section>`;
      
      el.querySelector('[data-dial]').appendChild(dial.svg);
      el.querySelector('[data-wadokei]').appendChild(wadokei.svg);
      
      const modeSel = el.querySelector('[data-mode]');
      modeSel.addEventListener('change', (e) => {
        setMode(e.target.value);
        location.reload(); // Recargar para recalcular todo
      });

      const update = (now = new Date()) => {
        const r = edoTime(now, ctx.lat, ctx.lon, ctx.tz, mode);
        const warn = el.querySelector('[data-warn]');
        el.querySelector('[data-civil]').textContent = `${ctx.t('civil')}: ${ctx.fmtTime(now, { seconds: true })}`;
        
        if (r.polar) {
          dial.hide();
          warn.hidden = false;
          warn.textContent = ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight');
          el.querySelector('[data-now]').textContent = '';
          el.querySelector('[data-bounds]').textContent = '';
          el.querySelector('[data-lens]').textContent = '';
          return;
        }
        warn.hidden = true;
        
        const periodLabel = r.isDay ? L.tokiDay : L.tokiNight;
        const halfText = r.half ? (ctx.lang === 'en' ? ' and a half' : ' y media') : '';
        const bellLabel = BELL_NAMES[r.bell];
        const big = `${r.toki.branch} (${r.toki.romaji}, ${r.toki[ctx.lang] || r.toki.es}) · ${bellLabel}${halfText}`;
        const small = `${periodLabel} · ${r.toki.romaji}`;
        dial.set(r.fraction, r.isDay, `${r.toki.branch} ${BELL_KANJI[r.bell]}つ${r.half ? '半' : ''}`, small);
        el.querySelector('[data-now]').textContent = big;
        
        // Límites de hoy
        const ymd = ymdOf(now, ctx.tz);
        const b = edoBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd), mode);
        const tomorrow = addDays(ymd, 1);
        const tb = edoBounds(tomorrow, ctx.lat, ctx.lon, ctx.offsetFor(tomorrow), mode);
        
        if (b.akeMutsu && b.kureMutsu) {
          el.querySelector('[data-bounds]').textContent = `${L.akeMutsu}: ${ctx.fmtTime(b.akeMutsu)} · ${L.kureMutsu}: ${ctx.fmtTime(b.kureMutsu)}`;
          const off = ctx.offsetFor(ymd);
          const sr = sunTimeUTC(ymd, ctx.lat, ctx.lon, 90.833, true, off), ss = sunTimeUTC(ymd, ctx.lat, ctx.lon, 90.833, false, off);
          el.querySelector('[data-bounds]').textContent += ` · ${L.sunrise}: ${sr ? ctx.fmtTime(sr) : '—'} · ${L.sunset}: ${ss ? ctx.fmtTime(ss) : '—'}`;
        }

        if (b.akeMutsu && b.kureMutsu && tb.akeMutsu) {
          const dayTokiMs = (b.kureMutsu.getTime() - b.akeMutsu.getTime()) / 6;
          const nightTokiMs = (tb.akeMutsu.getTime() - b.kureMutsu.getTime()) / 6;
          el.querySelector('[data-lens]').textContent = `${L.dayTokiLen}: ${ctx.fmtDur(dayTokiMs, true)} · ${L.nightTokiLen}: ${ctx.fmtDur(nightTokiMs, true)}`;
        }
        
        wadokei.update();
        
        // Tabla de toki del día
        const tbl = el.querySelector('[data-table]');
        if (b.akeMutsu && b.kureMutsu) {
          const dayRows = [];
          for (let i = 0; i < 6; i++) {
            const start = new Date(b.akeMutsu.getTime() + i * (b.kureMutsu.getTime() - b.akeMutsu.getTime()) / 6);
            const end = new Date(b.akeMutsu.getTime() + (i + 1) * (b.kureMutsu.getTime() - b.akeMutsu.getTime()) / 6);
            const t = TOKI[i];
            dayRows.push(`<tr class="is-day"><td>${t.branch} (${t.romaji})</td><td>${BELL_NAMES[t.bell]}</td><td>${ctx.fmtTime(start)}–${ctx.fmtTime(end)}</td></tr>`);
          }
          const nightRows = [];
          for (let i = 0; i < 6; i++) {
            const start = new Date(b.kureMutsu.getTime() + i * (tb.akeMutsu.getTime() - b.kureMutsu.getTime()) / 6);
            const end = new Date(b.kureMutsu.getTime() + (i + 1) * (tb.akeMutsu.getTime() - b.kureMutsu.getTime()) / 6);
            const t = TOKI[i + 6];
            nightRows.push(`<tr class="is-night"><td>${t.branch} (${t.romaji})</td><td>${BELL_NAMES[t.bell]}</td><td>${ctx.fmtTime(start)}–${ctx.fmtTime(end)}</td></tr>`);
          }
          tbl.innerHTML = `<table class="hp-table"><thead><tr><th>Toki</th><th>${ctx.lang === 'en' ? 'Bell strokes' : 'Campanadas'}</th><th>${ctx.t('civil')}</th></tr></thead><tbody>${dayRows.join('')}${nightRows.join('')}</tbody></table>`;
        }
      };
      update();
      return { update };
    }
    return undefined;
  },
  segments(ctx, dayStart) {
    const mode = getMode();
    return dayNightSegments(ctx, dayStart, 
      (ymd, lat, lon, offsetMin) => { const b = edoBounds(ymd, lat, lon, offsetMin, mode); return { start: b.akeMutsu, end: b.kureMutsu }; },
      6, 6,
      (i) => TOKI[i].branch,
      (i) => TOKI[i + 6].branch
    );
  },
  reading(now, ctx) {
    const mode = getMode();
    const r = edoTime(now, ctx.lat, ctx.lon, ctx.tz, mode);
    if (r.polar) return { main: '—', sub: ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight') };
    const main = `${r.toki.branch} · ${BELL_NAMES[r.bell]}${r.half ? (ctx.lang === 'en' ? ' and a half' : ' y media') : ''}`;
    const sub = `${r.toki.romaji} / ${r.toki[ctx.lang] || r.toki.es}`;
    return { main, sub };
  }
};