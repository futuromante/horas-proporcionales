/**
 * js/civs/chinese.js — Chino: 12 shichen iguales (tiempo solar aparente) + 5 geng nocturnas.
 * Módulo según contrato de js/civs/registry.js.
 */
import { shichen, gengAt, gengBounds, BRANCHES, apparentSolarHours } from '../core/chinese.js';
import { sunTimeUTC, solarNoonUTC } from '../core/astro.js';
import { ymdOf, dayNightSegments, splitSegments, tr } from './common.js';
import { addDays } from '../core/time.js';
import { el as svgEl, polar, ringSector } from '../ui/svg.js';

const GENG_ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const GENG_CHINESE = ['初更', '二更', '三更', '四更', '五更'];

const T = {
  es: {
    clockTitle: 'Reloj chino: shichen y geng',
    shichenLabel: 'Shichen',
    gengLabel: 'Geng (vigilia nocturna)',
    dianLabel: 'Dian (punto)',
    keLabel: 'Ke',
    chu: 'Inicial (初)',
    zheng: 'Principal (正)',
    hun: 'Hun (puesta + 36 min)',
    dan: 'Dan (salida − 36 min)',
    dayGengStart: 'Las vigilias empiezan a las {time} (hun = puesta + 36 min)',
    gengLen: 'Largo de una geng esta noche',
    note: 'Los 12 shichen son fijos (2 h solar aparente cada uno, 子 centrado en medianoche solar). Solo las 5 geng nocturnas varían: van del hun (puesta + 36 min) al dan (salida − 36 min), cada una de 5 dian. Se usa la hora solar aparente local (mediodía solar = centro de 午).',
    polarDay: 'Día polar',
    polarNight: 'Noche polar',
    civil: 'Hora civil',
    apparentSolar: 'Hora solar aparente'
  },
  en: {
    clockTitle: 'Chinese clock: shichen and geng',
    shichenLabel: 'Shichen',
    gengLabel: 'Geng (night watch)',
    dianLabel: 'Dian (point)',
    keLabel: 'Ke',
    chu: 'Initial (初)',
    zheng: 'Principal (正)',
    hun: 'Hun (sunset + 36 min)',
    dan: 'Dan (sunrise − 36 min)',
    dayGengStart: 'Night watches start at {time} (hun = sunset + 36 min)',
    gengLen: 'Length of one geng tonight',
    note: 'The 12 shichen are fixed (2 hours apparent solar each, 子 centered on solar midnight). Only the 5 night geng vary: from hun (sunset + 36 min) to dan (sunrise − 36 min), each of 5 dian. Local apparent solar time is used (solar noon = center of 午).',
    polarDay: 'Polar day',
    polarNight: 'Polar night',
    civil: 'Civil time',
    apparentSolar: 'Apparent solar time'
  }
};

const C = 160, R = 150;

function dialAngleApparent(solarHour) {
  // 0h = medianoche (abajo, 90°), 6h = amanecer (izq, 180°), 12h = mediodía (arriba, 270°/ -90°), 18h = atardecer (der, 0°/360°)
  // En SVG: 0° = derecha, 90° = abajo, 180° = izq, 270° = arriba
  // solarHour 0..24 → ángulo: 90° + solarHour * 15°
  return 90 + solarHour * 15;
}

function createChineseDial(ctx) {
  const svg = svgEl('svg', { viewBox: `0 0 ${2 * C} ${2 * C}`, class: 'hp-dial hp-dial-chinese', role: 'img', 'aria-label': T[ctx.lang]?.clockTitle || T.es.clockTitle });
  
  // Círculo exterior con 12 shichen (cada 30° = 2h solar aparente)
  // 子 (índice 0) centrado en medianoche solar (0h/24h) → ángulo 90°
  for (let i = 0; i < 12; i++) {
    const centerHour = i * 2; // 子=23-1 → centro en 0h; 丑=1-3 → centro en 2h; ... 午=11-13 → centro en 12h
    const angle = dialAngleApparent(centerHour);
    const rad = (angle * Math.PI) / 180;
    const rLabel = R * 0.86;
    const x = C + rLabel * Math.cos(rad);
    const y = C + rLabel * Math.sin(rad);
    const branch = BRANCHES[i];
    svg.appendChild(svgEl('text', { x: x.toFixed(1), y: y.toFixed(1), class: 'hp-label hp-chinese-branch', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '18px', fill: 'var(--text-primary)' }, branch.char));
    svg.appendChild(svgEl('text', { x: x.toFixed(1), y: (y + 18).toFixed(1), class: 'hp-sublabel hp-chinese-pinyin', 'text-anchor': 'middle', 'font-size': '9px', fill: 'var(--text-secondary)' }, branch.pinyin));
  }
  
  // Divisiones entre shichen (horas solares impares)
  for (let h = 1; h < 24; h += 2) {
    const [x0, y0] = polar(C, C, R * 0.7, dialAngleApparent(h)), [x1, y1] = polar(C, C, R, dialAngleApparent(h));
    svg.appendChild(svgEl('line', { x1: x0.toFixed(1), y1: y0.toFixed(1), x2: x1.toFixed(1), y2: y1.toFixed(1), class: 'hp-civil-tick' }));
  }
  // Anillo interior para las 5 geng de esta noche (se actualiza dinámicamente)
  const gengRing = svgEl('g', { class: 'hp-geng-ring' });
  svg.appendChild(gengRing);
  
  // Aguja: hora solar aparente actual
  const hand = svgEl('g', { class: 'hp-hand' }, [
    svgEl('line', { x1: C, y1: C, x2: C + R * 0.92, y2: C, class: 'hp-hand-line' }),
    svgEl('circle', { cx: C + R * 0.92, cy: C, r: 8, class: 'hp-hand-tip' }),
  ]);
  svg.appendChild(hand);
  svg.appendChild(svgEl('circle', { cx: C, cy: C, r: 6, class: 'hp-hub' }));
  
  const centerBig = svgEl('text', { x: C, y: C - 14, class: 'hp-center-big', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '22px', fill: 'var(--text-primary)' }, '');
  const centerSmall = svgEl('text', { x: C, y: C + 22, class: 'hp-center-small', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '11px', fill: 'var(--text-secondary)' }, '');
  svg.append(centerBig, centerSmall);
  
  return { svg, gengRing, hand, centerBig, centerSmall };
}

function updateGengRing(gengRing, ctx, now, lon, offsetMin) {
  // Calcular gengBounds de hoy
  const ymd = ymdOf(now, ctx.tz);
  const yest = addDays(ymd, -1);
  const yb = gengBounds(yest, ctx.lat, ctx.lon, ctx.offsetFor(yest));
  const bounds = (yb.dan && now < yb.dan) ? yb : gengBounds(ymd, ctx.lat, ctx.lon, offsetMin);
  gengRing.innerHTML = '';
  
  if (!bounds.hun || !bounds.dan) return;
  
  // Convertir hun y dan a hora solar aparente
  const hunSolar = apparentSolarHours(bounds.hun, lon);
  const danSolar = apparentSolarHours(bounds.dan, lon);
  
  // Las geng van de hun a dan en hora solar aparente
  // Normalizar: si danSolar < hunSolar, dan cruza medianoche (sumar 24)
  let span = danSolar - hunSolar;
  if (span <= 0) span += 24;
  const gengSpan = span / 5;
  
  for (let i = 0; i < 5; i++) {
    const startSolar = (hunSolar + i * gengSpan) % 24;
    const endSolar = (hunSolar + (i + 1) * gengSpan) % 24;
    const angle0 = dialAngleApparent(startSolar);
    const angle1 = dialAngleApparent(endSolar);
    
    // Dibujar sector del anillo interior (radio 0.55R a 0.62R)
    const r0 = R * 0.55, r1 = R * 0.62;
    let sweep = angle1 - angle0;
    while (sweep < 0) sweep += 360;
    const large = sweep > 180 ? 1 : 0;
    const [x0, y0] = polar(C, C, r1, angle0);
    const [x1, y1] = polar(C, C, r1, angle0 + sweep);
    const [x2, y2] = polar(C, C, r0, angle0 + sweep);
    const [x3, y3] = polar(C, C, r0, angle0);
    const d = `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r1} ${r1} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)} A${r0} ${r0} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z`;
    
    gengRing.appendChild(svgEl('path', { d, class: 'hp-geng-sector', fill: 'var(--night)', stroke: 'var(--border-color)', 'stroke-width': 0.5 }));
    
    // Etiqueta en el centro del sector
    const midAngle = angle0 + sweep / 2;
    const rLabel = R * 0.585;
    const [lx, ly] = polar(C, C, rLabel, midAngle);
    gengRing.appendChild(svgEl('text', { x: lx.toFixed(1), y: ly.toFixed(1), class: 'hp-geng-label', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '10px', fill: 'var(--text-primary)' }, GENG_CHINESE[i]));
    gengRing.appendChild(svgEl('text', { x: lx.toFixed(1), y: (ly + 12).toFixed(1), class: 'hp-geng-roman', 'text-anchor': 'middle', 'font-size': '7px', fill: 'var(--text-secondary)' }, GENG_ROMAN[i]));
  }
}

/** Instante más cercano a `ref` (±12 h) en que la hora solar aparente vale `h` (dos iteraciones bastan). */
function solveSolarHour(h, ref, lon) {
  let t = ref.getTime();
  for (let k = 0; k < 3; k++) {
    const d = ((((h - apparentSolarHours(new Date(t), lon)) % 24) + 36) % 24) - 12;
    t += d * 3600000;
  }
  return new Date(t);
}

export default {
  id: 'chinese',
  sections: ['clock', 'learn', 'museum'],
  render(section, el, ctx) {
    const L = T[ctx.lang] || T.es;
    
    if (section === 'clock') {
      const dial = createChineseDial(ctx);
      
      el.innerHTML = `<div class="hp-clock"><div class="hp-clock-wrap" data-dial></div>
        <p class="hp-now" data-now aria-live="polite"></p>
        <p class="hp-sub" data-civil></p>
        <p class="hp-sub" data-solar></p>
        <p class="hp-sub" data-geng></p>
        <div class="hp-warn" data-warn hidden></div></div>
        <section class="hp-card"><h2>${L.clockTitle}</h2><div data-info></div><p class="hp-note">${L.note}</p></section>`;
      
      el.querySelector('[data-dial]').appendChild(dial.svg);
      
      const update = (now = new Date()) => {
        const ymd = ymdOf(now, ctx.tz);
        const offsetMin = ctx.offsetFor(ymd);
        
        // Shichen actual
        const s = shichen(now, ctx.lon);
        const branch = s.branch;
        const partLabel = s.part === 'chu' ? L.chu : L.zheng;
        const ke = s.ke;
        
        // Geng actual
        const g = gengAt(now, ctx.lat, ctx.lon, ctx.tz);
        
        // Actualizar anillo de geng
        updateGengRing(dial.gengRing, ctx, now, ctx.lon, offsetMin);
        
        // Aguja en hora solar aparente
        const solarH = apparentSolarHours(now, ctx.lon);
        const angle = dialAngleApparent(solarH);
        dial.hand.setAttribute('transform', `rotate(${angle.toFixed(3)} ${C} ${C})`);
        
        // Textos
        el.querySelector('[data-civil]').textContent = `${L.civil}: ${ctx.fmtTime(now, { seconds: true })}`;
        const hh = Math.floor(solarH), mm = Math.floor((solarH - hh) * 60);
        el.querySelector('[data-solar]').textContent = `${L.apparentSolar}: ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        
        if (g.polar) {
          dial.centerBig.textContent = '—';
          dial.centerSmall.textContent = ctx.t(g.polar === 'day' ? 'polarDay' : 'polarNight');
          el.querySelector('[data-now]').textContent = '';
          el.querySelector('[data-geng]').textContent = '';
          return;
        }
        
        const big = `Shichen ${branch.char} (${branch.pinyin}) · ${partLabel} · ${L.keLabel} ${ke} ${ctx.lang === 'en' ? 'of' : 'de'} 100`;
        let small = '';
        if (g.inWatch) {
          small = `${L.gengLabel} ${g.geng} (${GENG_CHINESE[g.geng - 1]}) · ${L.dianLabel} ${g.dian}`;
        } else {
          // De día: mostrar cuándo empieza la primera geng (hun)
          const bounds = gengBounds(ymd, ctx.lat, ctx.lon, offsetMin);
          if (bounds.hun) {
            const hunTime = ctx.fmtTime(bounds.hun);
            small = L.dayGengStart.replace('{time}', hunTime);
          } else {
            small = L.gengLabel + ': —';
          }
        }
        
        dial.centerBig.textContent = `Shichen ${branch.char}`;
        dial.centerSmall.textContent = g.inWatch ? `${GENG_CHINESE[g.geng - 1]} · ${g.dian}` : `${branch.pinyin}`;
        el.querySelector('[data-now]').textContent = big;
        el.querySelector('[data-geng]').textContent = small;
        
        // Info panel
        const infoEl = el.querySelector('[data-info]');
        if (g.inWatch && g.watchMs) {
          infoEl.innerHTML = `<p>${L.gengLen}: ${ctx.fmtDur(g.watchMs, true)}</p>`;
        } else {
          const bounds = gengBounds(ymd, ctx.lat, ctx.lon, offsetMin);
          if (bounds.hun && bounds.dan) {
            const totalMs = bounds.dan.getTime() - bounds.hun.getTime();
            if (totalMs > 0) {
              infoEl.innerHTML = `<p>${L.gengLen}: ${ctx.fmtDur(totalMs / 5, true)}</p>`;
            }
          }
        }
      };
      update();
      return { update };
    }
    return undefined;
  },
  segments(ctx, dayStart) {
    // 12 shichen fijos en hora solar aparente: límites en 23, 1, 3, … h solares, convertidos a instantes.
    const segments = [];
    let b0 = solveSolarHour(23, dayStart, ctx.lon);
    if (b0 > dayStart) b0 = solveSolarHour(23, new Date(b0.getTime() - 86400000), ctx.lon);
    let prev = b0;
    for (let k = 0; k < 24; k++) {
      const next = solveSolarHour((23 + 2 * (k + 1)) % 24, new Date(prev.getTime() + 7200000), ctx.lon);
      const i = k % 12, branch = BRANCHES[i];
      segments.push({ start: prev, end: next, label: branch.char, kind: i >= 3 && i <= 8 ? 'day' : 'night', title: `${branch.char} (${branch.pinyin})` });
      prev = next;
    }
    // 5 geng de la noche anterior y de la noche de hoy (kind 'mark')
    const today = ymdOf(new Date(dayStart.getTime() + 12 * 3600000), ctx.tz);
    for (const k of [-1, 0]) {
      const ymd = addDays(today, k);
      const gb = gengBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
      if (!gb || !gb.hun || !gb.dan) continue;
      const u = (gb.dan - gb.hun) / 5;
      for (let i = 0; i < 5; i++) segments.push({ start: new Date(+gb.hun + i * u), end: new Date(+gb.hun + (i + 1) * u), label: GENG_ROMAN[i], kind: 'mark', title: GENG_CHINESE[i] });
    }
    return segments;
  },
  reading(now, ctx) {
    const s = shichen(now, ctx.lon);
    const branch = s.branch;
    const main = `Shichen ${branch.char} (${branch.pinyin})`;
    
    const g = gengAt(now, ctx.lat, ctx.lon, ctx.tz);
    let sub = '';
    if (g.inWatch) {
      sub = `Geng ${g.geng} (${GENG_CHINESE[g.geng - 1]}) · Dian ${g.dian}`;
    } else {
      sub = ctx.lang === 'en' ? 'Daytime' : 'De día';
    }
    return { main, sub };
  }
};