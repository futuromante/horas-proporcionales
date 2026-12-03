/**
 * js/ui/ring24.js — reloj civil de 24 h con anillos concéntricos (vista «Comparar»).
 *
 * Cada anillo representa una civilización: sus segmentos (horas, vigilias, toki…) se dibujan
 * sobre el día civil local de 00:00 a 24:00. Mediodía civil arriba, medianoche abajo, sentido horario.
 * Así se ve de un vistazo cómo las horas desiguales se estiran o se encogen respecto de las iguales.
 *
 * civilRing({ rings: [{ id, label, segments: [{start: Date, end: Date, label?, kind: 'day'|'night'|'twilight'|'mark'}] }], dayStart: Date })
 *   → { svg, setNow(date) }
 */
import { el, polar, ringSector } from './svg.js';

const C = 170, RMAX = 162;

/** Ángulo SVG de un instante: 0 h abajo (90°), 6 h a la izquierda (180°), 12 h arriba (270°), 18 h a la derecha. */
export function civilAngle(date, dayStart) {
  const h = (date.getTime() - dayStart.getTime()) / 3600000;
  return 90 + h * 15;
}

export function civilRing({ rings, dayStart, ariaLabel = '' }) {
  const svg = el('svg', { viewBox: `0 0 ${2 * C} ${2 * C}`, class: 'hp-ring24', role: 'img', 'aria-label': ariaLabel });
  svg.appendChild(el('circle', { cx: C, cy: C, r: RMAX, class: 'hp-ring-face' }));
  const n = rings.length;
  const inner = 46, width = (RMAX - 22 - inner) / Math.max(n, 1);
  const dayEnd = new Date(dayStart.getTime() + 86400000);
  rings.forEach((ring, i) => {
    const r1 = RMAX - 22 - i * width, r0 = r1 - width + 2;
    const g = el('g', { class: `hp-ring hp-ring-${ring.id}` });
    for (const s of ring.segments) {
      if (!s.start || !s.end) continue;
      const a = Math.max(s.start.getTime(), dayStart.getTime()), b = Math.min(s.end.getTime(), dayEnd.getTime());
      if (b <= a) continue;
      const a0 = civilAngle(new Date(a), dayStart), a1 = civilAngle(new Date(b), dayStart);
      g.appendChild(el('path', { d: ringSector(C, C, r0, r1, a0, a1), class: `hp-seg is-${s.kind || 'day'}` }, [el('title', {}, s.title || s.label || '')]));
      if (s.label && a1 - a0 > 9) {
        const [x, y] = polar(C, C, (r0 + r1) / 2, (a0 + a1) / 2);
        g.appendChild(el('text', { x: x.toFixed(1), y: y.toFixed(1), class: 'hp-seg-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, s.label));
      }
    }
    svg.appendChild(g);
  });
  // Marcas de horas civiles iguales (cada hora, números cada 3)
  for (let h = 0; h < 24; h++) {
    const a = 90 + h * 15;
    const [x0, y0] = polar(C, C, RMAX - (h % 3 ? 4 : 9), a), [x1, y1] = polar(C, C, RMAX, a);
    svg.appendChild(el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'hp-civil-tick' }));
    if (h % 3 === 0) {
      const [x, y] = polar(C, C, RMAX - 15, a);
      svg.appendChild(el('text', { x: x.toFixed(1), y: y.toFixed(1), class: 'hp-civil-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(h)));
    }
  }
  const hand = el('line', { x1: C, y1: C, x2: C, y2: C - RMAX, class: 'hp-ring-hand' });
  svg.appendChild(hand);
  svg.appendChild(el('circle', { cx: C, cy: C, r: 5, class: 'hp-hub' }));
  const label = el('text', { x: C, y: C + 24, class: 'hp-center-small', 'text-anchor': 'middle' }, '');
  svg.appendChild(label);
  return {
    svg,
    setNow(now, text = '') {
      const a = civilAngle(now, dayStart);
      const [x, y] = polar(C, C, RMAX, a);
      hand.setAttribute('x2', x.toFixed(2)); hand.setAttribute('y2', y.toFixed(2));
      label.textContent = text;
    },
  };
}
