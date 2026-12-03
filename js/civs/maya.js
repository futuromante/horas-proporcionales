/**
 * js/civs/maya.js — pestaña Maya: fechas (Cuenta Larga y Rueda Calendárica), sin reloj.
 * Contrato de js/civs/registry.js. Solo hechos marcados [F] en
 * docs/reportes/fuentes/INFORME-fuentes-calendarios.md (§3.1, §4.4 y §8).
 * No hay segmentos horarios: las fuentes consultadas no documentan horas mayas.
 */

import { CORRELATIONS, jdnFromGregorian, longCount, formatLongCount, calendarRound } from '../core/maya.js';
import { ymdOf } from './common.js';

const T = {
  es: {
    today: 'Hoy',
    correlation: 'Correlación',
    gmt: 'GMT 584283 (por defecto)',
    thompson: 'Thompson 584285',
    convert: 'Convertir una fecha',
    beforeBase: 'Fecha anterior a la base 0.0.0.0.0: sin Cuenta Larga.',
    invalid: 'Fecha no válida.',
    warn: 'Sin evidencia documentada de horas: en las fuentes consultadas no hay una división maya del día en horas, proporcionales o no. El día se ubicaba por la posición del sol. Esta pestaña muestra solo fechas.',
    note: 'La correlación es un parámetro: GMT 584283 (la que usa esta pestaña por defecto) frente a Thompson 584285 (dos días después). Las dataciones AMS de Kennett et al. (2013) sobre un dintel de Tikal apoyan fuertemente esa familia de correlaciones, pero no distinguen entre 584283 y 584285: su precisión es de décadas, no de días. Martin & Skidmore proponen además 584286 a partir de un eclipse del 790 d. C. (año y páginas de la fuente a confirmar); aquí solo se ofrecen las dos más usadas. Se usa el día civil a medianoche, por convención de la app; las fuentes consultadas no precisan cuándo empezaba el día maya.',
  },
  en: {
    today: 'Today',
    correlation: 'Correlation',
    gmt: 'GMT 584283 (default)',
    thompson: 'Thompson 584285',
    convert: 'Convert a date',
    beforeBase: 'Date before the 0.0.0.0.0 base: no Long Count.',
    invalid: 'Invalid date.',
    warn: "No documented evidence of hours: the sources consulted show no Maya division of the day into hours, proportional or otherwise. The time of day was placed by the sun's position. This tab shows dates only.",
    note: "The correlation is a parameter: GMT 584283 (this tab's default) versus Thompson 584285 (two days later). The AMS dates of Kennett et al. (2013) on a Tikal lintel strongly support that family of correlations, but they do not distinguish between 584283 and 584285: their precision is decades, not days. Martin & Skidmore also propose 584286 from an eclipse of 790 CE (year and page numbers of the source to be confirmed); only the two most used are offered here. We use the civil day at midnight, by convention of the app; the sources consulted do not specify when the Maya day began.",
  },
};

/** Lee la preferencia guardada; cualquier valor ajeno a las dos correlaciones cae a GMT. */
function savedCorrelation() {
  try {
    const v = Number(localStorage.getItem('horasprop_maya_corr'));
    if (v === CORRELATIONS.GMT || v === CORRELATIONS.THOMPSON) return v;
  } catch { /* almacenamiento no disponible: se usa el valor por defecto */ }
  return CORRELATIONS.GMT;
}

function saveCorrelation(corr) {
  try { localStorage.setItem('horasprop_maya_corr', String(corr)); } catch { /* sin persistencia */ }
}

/** Cuenta Larga y Rueda Calendárica de una fecha civil para una correlación. */
function dateParts(ymd, corr, L) {
  if (!ymd || !ymd.year || !ymd.month || !ymd.day) return null;
  const jdn = jdnFromGregorian(ymd.year, ymd.month, ymd.day);
  const lc = longCount(jdn, corr);
  if (!lc) return { long: '—', round: L.beforeBase };
  return { long: formatLongCount(lc), round: calendarRound(jdn, corr) };
}

const isoOf = (ymd) => `${ymd.year}-${String(ymd.month).padStart(2, '0')}-${String(ymd.day).padStart(2, '0')}`;

/** Parsea <input type="date">; null si está vacío o no es una fecha gregoriana válida. */
function parseInput(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!m) return null;
  const [year, month, day] = m.slice(1).map(Number);
  if (year < 1 || month < 1 || month > 12) return null;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const max = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return day >= 1 && day <= max ? { year, month, day } : null;
}

export default {
  id: 'maya',
  sections: ['mayadate', 'learn'], // id propio: 'date' es la subpestaña romana
  render(section, el, ctx) {
    if (section !== 'mayadate') return undefined; // 'learn' lo dibuja js/ui/content-view.js con LEARN.maya
    // El aviso obligatorio no tiene traducción he: cae al inglés, nunca al español.
    const L = T[ctx.lang] || T.en;
    let corr = savedCorrelation();
    const today = ymdOf(new Date(), ctx.tz);
    el.innerHTML = `
      <div class="hp-warn" role="note">${L.warn}</div>
      <section class="hp-card"><h2>${L.today}</h2>
        <p class="hp-now" data-now></p><p class="hp-sub" data-round></p>
        <label class="hp-field">${L.correlation}
          <select data-corr>
            <option value="${CORRELATIONS.GMT}"${corr === CORRELATIONS.GMT ? ' selected' : ''}>${L.gmt}</option>
            <option value="${CORRELATIONS.THOMPSON}"${corr === CORRELATIONS.THOMPSON ? ' selected' : ''}>${L.thompson}</option>
          </select>
        </label>
      </section>
      <section class="hp-card"><h2>${L.convert}</h2>
        <input type="date" data-in value="${isoOf(today)}">
        <p class="hp-now" data-out></p><p class="hp-sub" data-date-note></p>
      </section>
      <p class="hp-note">${L.note}</p>`;
    const sel = el.querySelector('[data-corr]');
    const inp = el.querySelector('[data-in]');
    const out = el.querySelector('[data-out]');
    const refresh = () => {
      const p = dateParts(ymdOf(new Date(), ctx.tz), corr, L);
      el.querySelector('[data-now]').textContent = p?.long ?? '—';
      el.querySelector('[data-round]').textContent = p?.round ?? '—';
      const ymd = parseInput(inp.value);
      const q = ymd ? dateParts(ymd, corr, L) : null;
      out.textContent = q ? `${q.long} · ${q.round}` : (ymd ? L.beforeBase : L.invalid);
    };
    sel.addEventListener('change', () => { corr = Number(sel.value); saveCorrelation(corr); refresh(); });
    inp.addEventListener('input', refresh);
    refresh();
    return undefined;
  },
  segments() {
    return []; // sin anillo de horas: no hay horas documentadas
  },
  reading(now, ctx) {
    const L = T[ctx.lang] || T.en;
    const p = dateParts(ymdOf(now, ctx.tz), savedCorrelation(), L);
    return p ? { main: p.long, sub: p.round } : { main: '—', sub: '—' };
  },
};
