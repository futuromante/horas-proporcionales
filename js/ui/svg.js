/** js/ui/svg.js — utilidades mínimas para dibujar SVG sin librerías. */
export const NS = 'http://www.w3.org/2000/svg';
/** el('circle', {cx:1}) crea un elemento SVG con atributos. */
export function el(tag, attrs = {}, children = []) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
  for (const c of [].concat(children)) if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return n;
}
/** Punto en un círculo: ángulo en grados SVG (0 = derecha, 90 = abajo, sentido horario). */
export function polar(cx, cy, r, deg) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
/** Trayecto de un sector de anillo entre a0 y a1 (grados, horario), radios r0 < r1. */
export function ringSector(cx, cy, r0, r1, a0, a1) {
  let sweep = a1 - a0; while (sweep < 0) sweep += 360;
  if (sweep >= 359.999) { // anillo completo: dos medias vueltas
    return ringSector(cx, cy, r0, r1, a0, a0 + 180) + ' ' + ringSector(cx, cy, r0, r1, a0 + 180, a0 + 359.999);
  }
  const large = sweep > 180 ? 1 : 0;
  const [x0, y0] = polar(cx, cy, r1, a0), [x1, y1] = polar(cx, cy, r1, a0 + sweep);
  const [x2, y2] = polar(cx, cy, r0, a0 + sweep), [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r1} ${r1} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)} A${r0} ${r0} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z`;
}
