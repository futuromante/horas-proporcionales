/**
 * js/civs/registry.js — lista de civilizaciones y carga perezosa de sus módulos.
 * Contrato de cada módulo (export default):
 *   id, sections: ['clock', ..., 'learn', 'museum']
 *   render(section, el, ctx) → opcional {update(now)} o función de limpieza; si no maneja la sección
 *       (por ejemplo 'learn' o 'museum'), devolver undefined sin dibujar y la app usa el contenido genérico.
 *   segments(ctx, dayStart) → [{start: Date, end: Date, label, kind: 'day'|'night'|'twilight'|'mark', title}]
 *       cubriendo el día civil local que empieza en dayStart (para «Comparar»).
 *   reading(now, ctx) → { main, sub } lectura breve del instante.
 */
export const CIVS = [
  { id: 'hebrew', color: '#3d5a98', glyph: 'ש' },
  { id: 'roman', color: '#a3472b', glyph: 'Ⅻ' },
  { id: 'canonical', color: '#6b4f9e', glyph: 'Ω' },
  { id: 'japanese', color: '#b0313f', glyph: '午' },
  { id: 'islamic', color: '#1f7a5a', glyph: '☾' },
  { id: 'chinese', color: '#b8860b', glyph: '更' },
  { id: 'indian', color: '#c0671e', glyph: 'ॐ' },
  { id: 'maya', color: '#2f7d6d', glyph: '◎' },
];
const cache = new Map();
export async function loadCiv(id) {
  if (cache.has(id)) return cache.get(id);
  const path = id === 'hebrew' ? './hebrew/index.js' : `./${id}.js`;
  const p = import(path).then((m) => m.default).catch((e) => { console.warn('civ', id, e.message); return null; });
  cache.set(id, p);
  return p;
}
