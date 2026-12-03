/**
 * js/ui/welcome-view.js — Bienvenida: marco teórico (texto de js/content/welcome.js) y un
 * laboratorio interactivo: cómo cambia el largo del día de luz (y de una hora proporcional)
 * con la fecha y la latitud.
 */
import { WELCOME } from '../content/welcome.js';
import { getLang, pick, fmtDur } from '../i18n/ui.js';
import { CIVS } from '../civs/registry.js';
import { sunTimeUTC, ZENITH_OFFICIAL } from '../core/astro.js';
import { el as svgEl } from './svg.js';

const LAB = {
  es: { title: 'Laboratorio: la luz cambia, la hora la acompaña', lat: 'Latitud', date: 'Día del año', day: 'Día de luz', hourDay: 'una hora del día', hourNight: 'una hora de la noche', curve: 'Duración de una hora diurna a lo largo del año en esta latitud (la línea punteada son 60 minutos iguales).', here: 'Usar mi latitud', polar: 'sin salida o sin puesta del sol', go: 'Ver los relojes', compare: 'Comparar todos ahora' },
  en: { title: 'Lab: light changes, and the hour follows it', lat: 'Latitude', date: 'Day of the year', day: 'Daylight', hourDay: 'one day hour', hourNight: 'one night hour', curve: 'Length of one daytime hour through the year at this latitude (dotted line: 60 equal minutes).', here: 'Use my latitude', polar: 'no sunrise or no sunset', go: 'See the clocks', compare: 'Compare all now' },
  he: { title: 'מעבדה: האור משתנה, והשעה עמו', lat: 'קו רוחב', date: 'יום בשנה', day: 'אור יום', hourDay: 'שעת יום', hourNight: 'שעת לילה', curve: 'אורך שעת יום לאורך השנה בקו רוחב זה (הקו המקווקו: 60 דקות שוות).', here: 'קו הרוחב שלי', polar: 'ללא זריחה או שקיעה', go: 'לשעונים', compare: 'השוואה' },
};

/** Largo del día de luz (ms) para una latitud y un día del año (2027, longitud 0, UTC). */
export function daylightMs(lat, doy) {
  const d = new Date(Date.UTC(2027, 0, 1) + (doy - 1) * 86400000);
  const ymd = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  const r = sunTimeUTC(ymd, lat, 0, ZENITH_OFFICIAL, true, 0), s = sunTimeUTC(ymd, lat, 0, ZENITH_OFFICIAL, false, 0);
  if (!r || !s) return null;
  return s - r;
}

export function renderWelcome(el, ctx) {
  const W = WELCOME[getLang()] || WELCOME.en || WELCOME.es;
  const T = LAB[getLang()] || LAB.es;
  const now = new Date();
  const doy0 = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 1)) / 86400000) + 1;
  el.innerHTML = `
    <article class="hp-welcome">
      <header class="hp-hero"><h1>${W.title}</h1>${W.lead ? `<p class="hp-lead">${W.lead}</p>` : ''}
        <p class="hp-cta"><a class="hp-btn" href="#/comparar">${T.compare}</a></p></header>
      <section class="hp-card hp-lab" aria-labelledby="hp-lab-h">
        <h2 id="hp-lab-h">${T.title}</h2>
        <div class="hp-row">
          <label class="hp-field">${T.lat}: <output data-lato></output><input type="range" min="-66" max="66" step="0.5" data-lat value="${Math.max(-66, Math.min(66, ctx.lat)).toFixed(1)}"></label>
          <label class="hp-field">${T.date}: <output data-doyo></output><input type="range" min="1" max="365" step="1" data-doy value="${Math.min(365, doy0)}"></label>
        </div>
        <p class="hp-lab-out" data-out aria-live="polite"></p>
        <div data-curve class="hp-curve"></div>
        <p class="hp-note">${T.curve}</p>
        <button type="button" class="hp-linkbtn" data-here>${T.here} (${ctx.lat.toFixed(1)}°)</button>
      </section>
      ${(W.sections || []).map((s) => `<section class="hp-prose"><h2>${s.h}</h2>${s.html}</section>`).join('')}
      <section class="hp-card"><h2>${T.go}</h2><div class="hp-civ-grid">${CIVS.map((c) => `<a class="hp-civ-tile" style="--civ:${c.color}" href="#/${c.id}"><span class="hp-glyph" aria-hidden="true">${c.glyph}</span>${ctx.t('nav.' + c.id)}</a>`).join('')}</div></section>
    </article>`;
  const lat = el.querySelector('[data-lat]'), doy = el.querySelector('[data-doy]');
  const out = el.querySelector('[data-out]'), curve = el.querySelector('[data-curve]');
  const fmtDate = (n) => new Intl.DateTimeFormat(getLang() === 'he' ? 'he-IL' : getLang(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, n)));
  const draw = () => {
    const φ = parseFloat(lat.value), n = parseInt(doy.value, 10);
    el.querySelector('[data-lato]').textContent = `${φ.toFixed(1)}°`;
    el.querySelector('[data-doyo]').textContent = fmtDate(n);
    const d = daylightMs(φ, n);
    out.innerHTML = d == null ? T.polar : `${T.day}: <strong>${fmtDur(d)}</strong> · ${T.hourDay}: <strong>${fmtDur(d / 12, true)}</strong> · ${T.hourNight}: <strong>${fmtDur((86400000 - d) / 12, true)}</strong>`;
    // Curva anual de la hora diurna
    const W2 = 360, H = 150, pad = 26;
    const svg = svgEl('svg', { viewBox: `0 0 ${W2} ${H}`, class: 'hp-curve-svg', role: 'img', 'aria-label': T.curve });
    const y = (min) => H - pad - ((min - 30) / 60) * (H - 2 * pad); // 30..90 min
    const x = (k) => pad + ((k - 1) / 364) * (W2 - 2 * pad);
    let dpath = '';
    for (let k = 1; k <= 365; k += 4) { const m = daylightMs(φ, k); if (m == null) continue; const v = Math.max(30, Math.min(90, m / 12 / 60000)); dpath += `${dpath ? 'L' : 'M'}${x(k).toFixed(1)} ${y(v).toFixed(1)}`; }
    svg.appendChild(svgEl('line', { x1: pad, x2: W2 - pad, y1: y(60), y2: y(60), class: 'hp-curve-ref' }));
    for (const v of [30, 45, 60, 75, 90]) svg.appendChild(svgEl('text', { x: 2, y: y(v) + 3, class: 'hp-curve-axis' }, `${v}′`));
    svg.appendChild(svgEl('path', { d: dpath, class: 'hp-curve-line' }));
    if (d != null) svg.appendChild(svgEl('circle', { cx: x(n), cy: y(Math.max(30, Math.min(90, d / 12 / 60000))), r: 5, class: 'hp-curve-dot' }));
    curve.replaceChildren(svg);
  };
  lat.addEventListener('input', draw); doy.addEventListener('input', draw);
  el.querySelector('[data-here]').addEventListener('click', () => { lat.value = Math.max(-66, Math.min(66, ctx.lat)); draw(); });
  draw();
}
