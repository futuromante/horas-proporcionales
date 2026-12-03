/**
 * js/civs/common.js — ayudas compartidas por los módulos de civilización.
 */
import { addDays } from '../core/time.js';
import { localParts } from '../core/time.js';

/** Fecha civil {year, month, day} de un instante en la zona de la ubicación. */
export function ymdOf(date, tz) { const p = localParts(date, tz); return { year: p.year, month: p.month, day: p.day }; }

/**
 * Divide [start, end) en n partes iguales y devuelve segmentos para el anillo de «Comparar».
 * labels: arreglo de n textos (o función i → texto).
 */
export function splitSegments(start, end, n, kind, labels) {
  if (!start || !end || end <= start) return [];
  const u = (end - start) / n, out = [];
  for (let i = 0; i < n; i++) out.push({ start: new Date(+start + i * u), end: new Date(+start + (i + 1) * u), kind, label: typeof labels === 'function' ? labels(i) : labels?.[i] ?? String(i + 1) });
  return out;
}

/**
 * Segmentos de día y noche para los días civiles ayer, hoy y mañana (el anillo recorta a 00–24 h).
 * boundsFn(ymd, lat, lon, offsetMin) → {start, end}; dayN/nightN: cantidad de divisiones.
 */
export function dayNightSegments(ctx, dayStart, boundsFn, dayN, nightN, dayLabels, nightLabels) {
  const today = ymdOf(new Date(dayStart.getTime() + 12 * 3600000), ctx.tz);
  const days = [-1, 0, 1, 2].map((k) => { const ymd = addDays(today, k); return boundsFn(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd)); });
  const out = [];
  for (let k = 0; k < 3; k++) {
    const d = days[k], nx = days[k + 1];
    out.push(...splitSegments(d.start, d.end, dayN, 'day', dayLabels));
    if (nightN) out.push(...splitSegments(d.end, nx.start, nightN, 'night', nightLabels));
  }
  return out;
}

/** Elemento HTML a partir de un string. */
export function html(str) { const t = document.createElement('template'); t.innerHTML = str.trim(); return t.content.firstElementChild; }

/** Texto según idioma desde un objeto {es, en, he}. */
export function tr(ctx, obj) { return obj[ctx.lang] ?? obj.en ?? obj.es; }
