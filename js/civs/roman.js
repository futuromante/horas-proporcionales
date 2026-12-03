/**
 * js/civs/roman.js — reloj romano: horae temporales, vigiliae, hemiciclo animado y fecha romana.
 * Módulo de referencia del contrato de js/civs/registry.js.
 */
import { romanTime, romanBounds, romanDate, toRoman } from '../core/roman.js';
import { solarDeclination, julianCentury, julianDay } from '../core/astro.js';
import { proportionalDial } from '../ui/dial.js';
import { el as svgEl } from '../ui/svg.js';
import { ymdOf, dayNightSegments, splitSegments, tr } from './common.js';
import { addDays } from '../core/time.js';

const HORAE = ['prima', 'secunda', 'tertia', 'quarta', 'quinta', 'sexta', 'septima', 'octava', 'nona', 'decima', 'undecima', 'duodecima'];
const VIG = ['prima', 'secunda', 'tertia', 'quarta'];
const T = {
  es: { now: (r) => r.isDay ? `Hora ${r.horaLatin} del día` : `Vigilia ${r.vigiliaLatin} · hora ${r.horaLatin} de la noche`, table: 'Las horas de hoy', hora: 'Hora', starts: 'empieza', vig: 'Vigilia', hemi: 'Hemiciclo (reloj de sol cóncavo)', hemiNote: 'Esquema: la sombra de la punta del gnomon recorre de izquierda a derecha la curva de la estación; las 11 líneas separan las 12 horas temporales. Arriba la curva del solsticio de invierno, abajo la del de verano (hemisferio norte).', dateNow: 'Hoy, al modo romano', conv: 'Convertir una fecha', month: 'El mes, día por día', note: 'Se aplica la cuenta romana a la fecha del calendario gregoriano actual (en la Antigüedad regía el juliano).', len: 'Una hora de este período dura', dayLen: 'día de luz' },
  en: { now: (r) => r.isDay ? `Hour ${r.horaLatin} of the day` : `Watch ${r.vigiliaLatin} · hour ${r.horaLatin} of the night`, table: 'Today’s hours', hora: 'Hour', starts: 'begins', vig: 'Watch', hemi: 'Hemicycle (concave sundial)', hemiNote: 'Diagram: the shadow of the gnomon tip runs left to right along the season’s curve; the 11 lines separate the 12 temporal hours. Top: winter solstice curve; bottom: summer solstice (northern hemisphere).', dateNow: 'Today, the Roman way', conv: 'Convert a date', month: 'The month, day by day', note: 'The Roman count is applied to the current Gregorian date (antiquity used the Julian calendar).', len: 'One hour of this period lasts', dayLen: 'daylight' },
};

/** Hemiciclo esquemático: devuelve {svg, set(fraction, isDay, decl)}. */
function hemicycle(title) {
  const W = 300, H = 190, cx = 150, top = 30;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'hp-hemi', role: 'img', 'aria-label': title });
  svg.appendChild(svgEl('path', { d: `M20 ${top} L280 ${top} L265 170 L35 170 Z`, class: 'hp-hemi-block' }));
  svg.appendChild(svgEl('path', { d: `M40 ${top} A110 110 0 0 0 260 ${top} Z`, class: 'hp-hemi-bowl' }));
  // Curvas de solsticios y equinoccio (arcos concéntricos)
  const radii = [100, 80, 58];
  radii.forEach((r, i) => svg.appendChild(svgEl('path', { d: `M${cx - r} ${top} A${r} ${r} 0 0 0 ${cx + r} ${top}`, class: 'hp-hemi-curve' + (i === 1 ? ' eq' : '') })));
  // 11 líneas horarias (de la curva de invierno a la de verano)
  for (let k = 1; k < 12; k++) {
    const a = Math.PI * (1 - k / 12);
    const x0 = cx + radii[0] * Math.cos(a), y0 = top + radii[0] * Math.sin(a);
    const x1 = cx + radii[2] * Math.cos(a), y1 = top + radii[2] * Math.sin(a);
    svg.appendChild(svgEl('line', { x1: x0.toFixed(1), y1: y0.toFixed(1), x2: x1.toFixed(1), y2: y1.toFixed(1), class: 'hp-hemi-line' }));
    if (k % 3 === 0) svg.appendChild(svgEl('text', { x: (cx + 112 * Math.cos(a)).toFixed(1), y: (top + 112 * Math.sin(a) + 4).toFixed(1), class: 'hp-hemi-num', 'text-anchor': 'middle' }, toRoman(k)));
  }
  svg.appendChild(svgEl('line', { x1: cx, y1: top - 18, x2: cx, y2: top, class: 'hp-hemi-gnomon' }));
  const shadow = svgEl('circle', { r: 6, class: 'hp-hemi-shadow' });
  svg.appendChild(shadow);
  return {
    svg,
    set(fraction, isDay, decl, lat) {
      if (!isDay) { shadow.setAttribute('visibility', 'hidden'); return; }
      shadow.setAttribute('visibility', 'visible');
      // Altura de la curva según la declinación (invierno arriba/afuera, verano abajo/adentro), espejada en el hemisferio sur
      const s = Math.max(-1, Math.min(1, decl / 23.44)) * (lat < 0 ? -1 : 1);
      const r = 80 - s * 21;
      const a = Math.PI * (1 - fraction);
      shadow.setAttribute('cx', (cx + r * Math.cos(a)).toFixed(1));
      shadow.setAttribute('cy', (top + r * Math.sin(a)).toFixed(1));
    },
  };
}

export default {
  id: 'roman',
  sections: ['clock', 'date', 'learn', 'museum'],
  render(section, el, ctx) {
    const L = T[ctx.lang] || T.es;
    if (section === 'clock') {
      const dial = proportionalDial({ dayLabels: HORAE.map((_, i) => toRoman(i + 1)), nightLabels: HORAE.map((_, i) => ({ text: toRoman(i + 1), sub: i % 3 === 1 ? `vig. ${toRoman(Math.ceil((i + 1) / 3))}` : '' })), title: 'Horae' });
      const hemi = hemicycle(L.hemi);
      el.innerHTML = `<div class="hp-clock"><div class="hp-clock-wrap" data-dial></div>
        <p class="hp-now" data-now aria-live="polite"></p><p class="hp-sub" data-civil></p><p class="hp-sub" data-len></p>
        <div class="hp-warn" data-warn hidden></div></div>
        <section class="hp-card"><h2>${L.hemi}</h2><div class="hp-hemi-wrap" data-hemi></div><p class="hp-note">${L.hemiNote}</p></section>
        <section class="hp-card"><h2>${L.table}</h2><div data-table></div></section>`;
      el.querySelector('[data-dial]').appendChild(dial.svg);
      el.querySelector('[data-hemi]').appendChild(hemi.svg);
      // Tabla de las horas del día y las vigilias de la noche
      const ymd = ymdOf(new Date(), ctx.tz);
      const b = romanBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
      const nb = romanBounds(addDays(ymd, 1), ctx.lat, ctx.lon, ctx.offsetFor(addDays(ymd, 1)));
      const tbl = el.querySelector('[data-table]');
      if (b.start && b.end) {
        const rows = splitSegments(b.start, b.end, 12, 'day', HORAE).map((s) => `<tr data-s="${+s.start}" data-e="${+s.end}"><td>${L.hora} ${s.label}</td><td>${ctx.fmtTime(s.start)}–${ctx.fmtTime(s.end)}</td></tr>`);
        const vr = nb.start ? splitSegments(b.end, nb.start, 4, 'night', VIG).map((s) => `<tr data-s="${+s.start}" data-e="${+s.end}"><td>${L.vig} ${s.label}</td><td>${ctx.fmtTime(s.start)}–${ctx.fmtTime(s.end)}</td></tr>`) : [];
        tbl.innerHTML = `<table class="hp-table"><tbody>${rows.join('')}${vr.join('')}</tbody></table>`;
      }
      const update = (now = new Date()) => {
        const r = romanTime(now, ctx.lat, ctx.lon, ctx.tz);
        const warn = el.querySelector('[data-warn]');
        el.querySelector('[data-civil]').textContent = `${ctx.t('civil')}: ${ctx.fmtTime(now, { seconds: true })}`;
        if (r.polar) { dial.hide(); warn.hidden = false; warn.textContent = ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight'); el.querySelector('[data-now]').textContent = ''; return; }
        warn.hidden = true;
        dial.set(r.fraction, r.isDay, toRoman(r.hora), r.isDay ? 'diei' : `noctis · vig. ${toRoman(r.vigilia)}`);
        el.querySelector('[data-now]').textContent = L.now(r);
        el.querySelector('[data-len]').textContent = `${L.len}: ${ctx.fmtDur(r.unitMs, true)}`;
        const T0 = julianCentury(julianDay({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate(), hour: 12 }));
        hemi.set(r.fraction, r.isDay, solarDeclination(T0), ctx.lat);
        tbl.querySelectorAll('tr').forEach((tr) => tr.classList.toggle('is-now', +tr.dataset.s <= +now && +now < +tr.dataset.e));
      };
      update();
      return { update };
    }
    if (section === 'date') {
      const today = ymdOf(new Date(), ctx.tz);
      const rd = romanDate(today.year, today.month, today.day);
      const iso = `${today.year}-${String(today.month).padStart(2, '0')}-${String(today.day).padStart(2, '0')}`;
      const dim = new Date(Date.UTC(today.year, today.month, 0)).getUTCDate();
      const fmt = (d) => new Intl.DateTimeFormat(ctx.lang === 'he' ? 'he-IL' : ctx.lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(today.year, today.month - 1, d)));
      el.innerHTML = `<section class="hp-card"><h2>${L.dateNow}</h2><p class="hp-now">${rd.long}</p><p class="hp-sub">${rd.short}</p></section>
        <section class="hp-card"><h2>${L.conv}</h2><input type="date" data-in value="${iso}"><p class="hp-now" data-out></p></section>
        <section class="hp-card"><h2>${L.month}</h2><table class="hp-table"><tbody>${Array.from({ length: dim }, (_, i) => { const r = romanDate(today.year, today.month, i + 1); return `<tr class="${i + 1 === today.day ? 'is-now' : ''}"><td>${fmt(i + 1)}</td><td>${r.short}</td><td><em>${r.long}</em></td></tr>`; }).join('')}</tbody></table>
        <p class="hp-note">${L.note}</p></section>`;
      const inp = el.querySelector('[data-in]'), out = el.querySelector('[data-out]');
      const conv = () => { const [y, m, d] = inp.value.split('-').map(Number); if (y && m && d) { const r = romanDate(y, m, d); out.textContent = `${r.long} (${r.short})`; } };
      inp.addEventListener('input', conv); conv();
      return;
    }
    return undefined;
  },
  segments(ctx, dayStart) {
    return dayNightSegments(ctx, dayStart, romanBounds, 12, 4, (i) => toRoman(i + 1), (i) => `v${toRoman(i + 1)}`);
  },
  reading(now, ctx) {
    const r = romanTime(now, ctx.lat, ctx.lon, ctx.tz);
    if (r.polar) return { main: '—', sub: ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight') };
    const ymd = ymdOf(now, ctx.tz);
    return { main: r.label, sub: romanDate(ymd.year, ymd.month, ymd.day).short };
  },
};
