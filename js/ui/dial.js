/**
 * js/ui/dial.js — esfera «canónica» de horas proporcionales, reutilizable por todas las civilizaciones.
 *
 * Idea: la mitad superior es el día y la inferior la noche, cada una dividida en sectores IGUALES
 * (las horas de ese sistema). Lo que cambia con la estación no es el dibujo sino la VELOCIDAD de la aguja:
 * en verano recorre la mitad diurna más despacio que en invierno. El inicio del día queda a la izquierda
 * (este, por donde sale el sol para quien mira al sur), el medio del día arriba y el fin a la derecha.
 *
 * proportionalDial({ dayLabels, nightLabels, title, dayClass, nightClass }) → { svg, set(fraction, isDay), hide() }
 *   dayLabels / nightLabels: arreglos de textos (uno por sector) o de {text, sub}.
 */
import { el, polar, ringSector } from './svg.js';

const C = 160, R = 150;

/** Ángulo SVG de la aguja: día 180°→360° (izq→arriba→der), noche 0°→180° (der→abajo→izq). */
export function dialAngle(fraction, isDay) { return isDay ? 180 + 180 * fraction : 180 * fraction; }

export function proportionalDial({ dayLabels, nightLabels, title = '', ariaLabel = '' }) {
  const svg = el('svg', { viewBox: `0 0 ${2 * C} ${2 * C}`, class: 'hp-dial', role: 'img', 'aria-label': ariaLabel || title });
  if (title) svg.appendChild(el('title', {}, title));
  svg.appendChild(el('circle', { cx: C, cy: C, r: R, class: 'hp-dial-face' }));
  const drawHalf = (labels, isDay) => {
    const n = labels.length;
    for (let i = 0; i < n; i++) {
      const a0 = dialAngle(i / n, isDay), a1 = dialAngle((i + 1) / n, isDay);
      svg.appendChild(el('path', { d: ringSector(C, C, R * 0.62, R, a0, a1), class: `hp-sector ${isDay ? 'is-day' : 'is-night'} ${i % 2 ? 'odd' : 'even'}` }));
      const lab = labels[i];
      const text = typeof lab === 'object' ? lab.text : lab;
      const sub = typeof lab === 'object' ? lab.sub : null;
      const am = (a0 + a1) / 2;
      const [x, y] = polar(C, C, R * (sub ? 0.86 : 0.81), am);
      svg.appendChild(el('text', { x: x.toFixed(1), y: y.toFixed(1), class: `hp-label ${isDay ? 'is-day' : 'is-night'}`, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(text)));
      if (sub) {
        const [x2, y2] = polar(C, C, R * 0.71, am);
        svg.appendChild(el('text', { x: x2.toFixed(1), y: y2.toFixed(1), class: 'hp-sublabel', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(sub)));
      }
    }
  };
  drawHalf(dayLabels, true);
  drawHalf(nightLabels, false);
  // Horizonte (inicio y fin del día) y mediodía / medianoche
  svg.appendChild(el('line', { x1: C - R, y1: C, x2: C + R, y2: C, class: 'hp-horizon' }));
  svg.appendChild(el('circle', { cx: C, cy: C, r: R * 0.6, class: 'hp-dial-inner' }));
  const hand = el('g', { class: 'hp-hand' }, [
    el('line', { x1: C, y1: C, x2: C + R * 0.97, y2: C, class: 'hp-hand-line' }),
    el('circle', { cx: C + R * 0.55, cy: C, r: 9, class: 'hp-hand-tip' }),
  ]);
  svg.appendChild(hand);
  svg.appendChild(el('circle', { cx: C, cy: C, r: 6, class: 'hp-hub' }));
  const center = el('text', { x: C, y: C - 14, class: 'hp-center-big', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, '');
  const center2 = el('text', { x: C, y: C + 22, class: 'hp-center-small', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, '');
  svg.append(center, center2);
  return {
    svg,
    set(fraction, isDay, big = '', small = '') {
      hand.setAttribute('visibility', 'visible');
      hand.setAttribute('transform', `rotate(${dialAngle(fraction, isDay).toFixed(3)} ${C} ${C})`);
      hand.querySelector('.hp-hand-tip').setAttribute('class', 'hp-hand-tip ' + (isDay ? 'is-sun' : 'is-moon'));
      center.textContent = big; center2.textContent = small;
    },
    hide(msg = '') { hand.setAttribute('visibility', 'hidden'); center.textContent = ''; center2.textContent = msg; },
  };
}
