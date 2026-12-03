/**
 * js/ui/zmanim-view.js
 * Línea del día horizontal (SVG) con todos los zmanim marcados,
 * tabla con hora civil y explicación con fuentes.
 */

import { getZone } from './zone.js';
import { ZENITH_OFFICIAL, ZENITH_16_1, ZENITH_11_5, ZENITH_8_5, ZENITH_7_083 } from '../../core/astro.js';

const ZMANIM_ORDER = [
  { key: 'alot16_1', label: 'alot16_1', zenith: ZENITH_16_1, rising: true },
  { key: 'alot72', label: 'alot72', fixed: true },
  { key: 'misheyakir11_5', label: 'misheyakir11_5', zenith: ZENITH_11_5, rising: true },
  { key: 'sunrise', label: 'sunrise', zenith: ZENITH_OFFICIAL, rising: true },
  { key: 'sofZmanShmaGRA', label: 'sofZmanShmaGRA', propHour: 3, school: 'gra' },
  { key: 'sofZmanShmaMGA', label: 'sofZmanShmaMGA', propHour: 3, school: 'mga' },
  { key: 'sofZmanTfilaGRA', label: 'sofZmanTfilaGRA', propHour: 4, school: 'gra' },
  { key: 'sofZmanTfilaMGA', label: 'sofZmanTfilaMGA', propHour: 4, school: 'mga' },
  { key: 'chatzot', label: 'chatzot', special: 'chatzot' },
  { key: 'minchaGedola', label: 'minchaGedola', propHour: 6.5, school: 'gra' },
  { key: 'minchaKetana', label: 'minchaKetana', propHour: 9.5, school: 'gra' },
  { key: 'plagHaMincha', label: 'plagHaMincha', propHour: 10.75, school: 'gra' },
  { key: 'sunset', label: 'sunset', zenith: ZENITH_OFFICIAL, rising: false },
  { key: 'tzet8_5', label: 'tzet8_5', zenith: ZENITH_8_5, rising: false },
  { key: 'tzet72', label: 'tzet72', fixed: true },
];

/**
 * Renderiza la vista de zmanim.
 * @param {HTMLElement} container
 * @param {Object} ctx - { t, zmanim, location, now }
 */
export function renderZmanimView(container, ctx) {
  const { t, zmanim, location, now } = ctx;
  const zDict = t.zmanim;

  if (!zmanim) {
    container.innerHTML = `<section class="zmanim-panel"><p>${t.common.loading}</p></section>`;
    return;
  }

  // Obtener hora civil formateada para cada zman
  const rows = ZMANIM_ORDER.map(z => {
    const date = zmanim[z.key];
    const timeStr = date ? formatTime(date, t) : (zDict.polar || '—');
    const explanation = zDict.sources[z.key] || '';
    return { key: z.key, label: zDict.list[z.key] || z.key, time: timeStr, explanation, date, isNow: false };
  });

  // Marcar "ahora" - encontrar entre qué zmanim estamos
  const nowMs = now.getTime();
  let nowIndex = -1;
  for (let i = 0; i < rows.length - 1; i++) {
    if (rows[i].date && rows[i+1].date) {
      if (nowMs >= rows[i].date.getTime() && nowMs < rows[i+1].date.getTime()) {
        nowIndex = i;
        break;
      }
    }
  }
  if (nowIndex >= 0) rows[nowIndex].isNow = true;

  // Generar SVG timeline
  const timelineSvg = generateTimelineSvg(rows, zmanim, now, ctx.t);

  container.innerHTML = `
    <section class="zmanim-panel" aria-labelledby="zmanim-title">
      <header class="panel-header">
        <h2 id="zmanim-title">${zDict.title}</h2>
        <div class="date-nav" role="group" aria-label="${zDict.date}">
          <button type="button" id="zmanim-prev-day" class="btn btn-icon" aria-label="${zDict.yesterday}">‹</button>
          <span id="zmanim-date" class="current-date">${formatDate(zmanim._date || now, t)}</span>
          <button type="button" id="zmanim-next-day" class="btn btn-icon" aria-label="${zDict.tomorrow}">›</button>
          <button type="button" id="zmanim-today" class="btn btn-secondary">${zDict.today}</button>
        </div>
      </header>

      <div class="timeline-container" role="img" aria-label="${zDict.timeline}">
        ${timelineSvg}
      </div>

      <div class="zmanim-table-container">
        <table class="zmanim-table" aria-describedby="zmanim-table-desc">
          <caption id="zmanim-table-desc" class="visually-hidden">${zDict.tableTitle}</caption>
          <thead>
            <tr>
              <th scope="col">${zDict.zman}</th>
              <th scope="col">${zDict.time}</th>
              <th scope="col">${zDict.explanation}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr class="${r.isNow ? 'now' : ''}" ${r.date ? `data-time="${r.date.toISOString()}"` : ''}>
                <td><strong>${r.label}</strong></td>
                <td><time>${r.time}</time></td>
                <td>${r.explanation}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;

  // Event listeners para navegación de fecha
  container.querySelector('#zmanim-prev-day').addEventListener('click', () => {
    ctx.onDateChange(-1);
  });
  container.querySelector('#zmanim-next-day').addEventListener('click', () => {
    ctx.onDateChange(1);
  });
  container.querySelector('#zmanim-today').addEventListener('click', () => {
    ctx.onDateChange(0);
  });
}

/**
 * Genera SVG de línea horizontal con marcadores.
 */
function generateTimelineSvg(rows, zmanim, now, t) {
  // Línea del día: banda de luz entre salida y puesta, marcas de cada zman con
  // etiquetas escalonadas en 4 filas para que no se pisen, y el «ahora».
  const items = rows.filter((r) => r.date).map((r) => ({ ...r, ms: r.date.getTime() })).sort((a, b) => a.ms - b.ms);
  if (!items.length) return '';
  const W = 900, H = 230, P = 40, BASE = 120;
  const min = Math.min(items[0].ms, zmanim.alot72?.getTime() ?? Infinity) - 30 * 60000;
  const max = Math.max(items[items.length - 1].ms, zmanim.tzet72?.getTime() ?? 0) + 30 * 60000;
  const X = (ms) => P + ((ms - min) / (max - min)) * (W - 2 * P);
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let out = `<svg viewBox="0 0 ${W} ${H}" class="zmanim-timeline" role="img" aria-label="${esc(t?.zmanim?.title || 'Zmanim')}">`;
  out += `<rect x="${P}" y="${BASE - 10}" width="${W - 2 * P}" height="20" rx="10" fill="#1f2a5a" opacity="0.85"/>`;
  if (zmanim.sunrise && zmanim.sunset) {
    out += `<rect x="${X(zmanim.sunrise.getTime())}" y="${BASE - 10}" width="${Math.max(0, X(zmanim.sunset.getTime()) - X(zmanim.sunrise.getTime()))}" height="20" fill="#f6d27a"/>`;
  }
  items.forEach((r, k) => {
    const x = X(r.ms), row = k % 4, up = row < 2;
    const ly = up ? BASE - 24 - row * 30 : BASE + 36 + (row - 2) * 30;
    out += `<line x1="${x}" y1="${BASE - 12}" x2="${x}" y2="${BASE + 12}" stroke="currentColor" stroke-width="1.5"/>`;
    out += `<line x1="${x}" y1="${up ? ly + 4 : BASE + 12}" x2="${x}" y2="${up ? BASE - 12 : ly - 12}" stroke="currentColor" stroke-width="0.5" opacity="0.5"/>`;
    out += `<text x="${x}" y="${ly}" text-anchor="middle" font-size="12" fill="currentColor">${esc(String(r.label).replace(/\s*\(.*\)$/, ''))} · ${esc(r.time)}</text>`;
  });
  const n = now.getTime();
  if (n >= min && n <= max) {
    const x = X(n);
    out += `<line x1="${x}" y1="${BASE - 22}" x2="${x}" y2="${BASE + 22}" stroke="#d35400" stroke-width="3"/><circle cx="${x}" cy="${BASE}" r="6" fill="#d35400"/>`;
  }
  return out + '</svg>';
}

/**
 * Formatea hora para mostrar en tabla.
 */
function formatTime(date, t) {
  return date.toLocaleTimeString(t.locale || 'es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: getZone()
  });
}

/**
 * Formatea fecha para el encabezado.
 */
function formatDate(date, t) {
  return date.toLocaleDateString(t.locale || 'es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: getZone()
  });
}

/**
 * Actualiza solo la tabla y marcador "ahora" (para tic).
 */
export function updateZmanimNow(container, ctx) {
  const { zmanim, now, t } = ctx;
  if (!zmanim) return;

  const nowMs = now.getTime();
  const rows = container.querySelectorAll('.zmanim-table tbody tr');
  rows.forEach((row, i) => {
    const timeAttr = row.dataset.time;
    if (!timeAttr) return;
    const rowTime = new Date(timeAttr).getTime();
    const nextRow = rows[i + 1];
    const nextTime = nextRow?.dataset.time ? new Date(nextRow.dataset.time).getTime() : null;

    const isNow = nextTime ? (nowMs >= rowTime && nowMs < nextTime) : (nowMs >= rowTime);
    row.classList.toggle('now', isNow);
  });

  // Actualizar marcador "ahora" en SVG
  const validTimes = Array.from(rows).map(r => r.dataset.time).filter(Boolean).map(t => new Date(t).getTime());
  if (validTimes.length === 0) return;
  const minTime = Math.min(...validTimes);
  const maxTime = Math.max(...validTimes);
  const viewBoxWidth = 800;
  const vbPadding = 50;
  const vbRange = viewBoxWidth - 2 * vbPadding;
  const nowX = vbPadding + ((nowMs - minTime) / (maxTime - minTime)) * vbRange;

  const nowLine = container.querySelector('.timeline-svg line[stroke="#ff6f00"]');
  const nowText = container.querySelector('.timeline-svg text[fill="#ff6f00"]');
  if (nowLine && nowMs >= minTime && nowMs <= maxTime) {
    nowLine.setAttribute('x1', nowX);
    nowLine.setAttribute('x2', nowX);
    if (nowText) nowText.setAttribute('x', nowX);
  } else if (nowLine) {
    nowLine.style.display = 'none';
    if (nowText) nowText.style.display = 'none';
  }
}