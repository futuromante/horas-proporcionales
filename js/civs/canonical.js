/**
 * js/civs/canonical.js — Griego y monástico: horas kairikai vs isēmerinai, oficios canónicos.
 * Módulo según contrato de js/civs/registry.js.
 */
import { greekHour, canonicalHours, currentOffice } from '../core/canonical.js';
import { visibleDayBounds } from '../core/temporal.js';
import { proportionalDial } from '../ui/dial.js';
import { ymdOf, dayNightSegments, splitSegments, tr } from './common.js';
import { addDays } from '../core/time.js';

// Numerales griegos alfabéticos 1..12
const GREEK_NUMERALS = ['Αʹ', 'Βʹ', 'Γʹ', 'Δʹ', 'Εʹ', 'Ϛʹ', 'Ζʹ', 'Ηʹ', 'Θʹ', 'Ιʹ', 'ΙΑʹ', 'ΙΒʹ'];

const CANONICAL_IDS = ['vigiliae', 'laudes', 'prima', 'tertia', 'sexta', 'nona', 'vesperae', 'completorium'];

const OFFICE_LABELS = {
  vigiliae: { la: 'Vigiliae', es: 'Vigilias', en: 'Vigils' },
  laudes: { la: 'Laudes', es: 'Laudes', en: 'Lauds' },
  prima: { la: 'Prima', es: 'Prima', en: 'Prime' },
  tertia: { la: 'Tertia', es: 'Tercia', en: 'Terce' },
  sexta: { la: 'Sexta', es: 'Sexta', en: 'Sext' },
  nona: { la: 'Nona', es: 'Nona', en: 'None' },
  vesperae: { la: 'Vesperae', es: 'Vísperas', en: 'Vespers' },
  completorium: { la: 'Completorium', es: 'Completas', en: 'Compline' }
};

const RULES = {
  vigiliae: { es: 'puesta de ayer + 8 horas nocturnas (RB 8)', en: 'yesterday’s sunset + 8 night hours (RB 8)' },
  laudes: { es: 'alba: sol a 6° bajo el horizonte', en: 'dawn: sun 6° below the horizon' },
  prima: { es: 'salida del sol (comienzo de la hora 1.ª)', en: 'sunrise (start of the 1st hour)' },
  tertia: { es: 'salida + 3 horas temporales', en: 'sunrise + 3 temporal hours' },
  sexta: { es: 'salida + 6 horas temporales (mediodía solar)', en: 'sunrise + 6 temporal hours (solar noon)' },
  nona: { es: 'salida + 9 horas temporales', en: 'sunrise + 9 temporal hours' },
  vesperae: { es: 'salida + 11 horas temporales', en: 'sunrise + 11 temporal hours' },
  completorium: { es: 'puesta + 1 hora nocturna', en: 'sunset + 1 night hour' }
};
const ruleOf = (ctx, o) => (RULES[o.id] || {})[ctx.lang === 'es' ? 'es' : 'en'] || o.rule;

const T = {
  es: {
    clockTitle: 'Hora kairikē',
    eqHour: 'hora equinoccial (isēmerinē)',
    tempHour: 'hora temporal (kairikē)',
    diff: 'Diferencia',
    civil: 'Hora civil',
    officeTable: 'Oficios canónicos de hoy',
    officeName: 'Oficio',
    officeTime: 'Hora civil',
    officeRule: 'Regla',
    note: 'Correspondencia aproximada: las costumbres variaron según época, orden y región (Regla de San Benito, caps. 8 y 16)',
    polarDay: 'Día polar',
    polarNight: 'Noche polar'
  },
  en: {
    clockTitle: 'Kairikē hour',
    eqHour: 'equinoctial hour (isēmerinē)',
    tempHour: 'temporal hour (kairikē)',
    diff: 'Difference',
    civil: 'Civil time',
    officeTable: 'Today\'s canonical offices',
    officeName: 'Office',
    officeTime: 'Civil time',
    officeRule: 'Rule',
    note: 'Approximate correspondence: customs varied by period, order, and region (Rule of St Benedict, chs. 8 and 16)',
    polarDay: 'Polar day',
    polarNight: 'Polar night'
  }
};

function officeInitial(id) {
  const map = { vigiliae: 'V', laudes: 'L', prima: 'P', tertia: 'T', sexta: 'S', nona: 'N', vesperae: 'V', completorium: 'C' };
  return map[id] || '?';
}

export default {
  id: 'canonical',
  sections: ['clock', 'offices', 'learn', 'museum'],
  render(section, el, ctx) {
    const L = T[ctx.lang] || T.es;
    if (section === 'clock') {
      const dial = proportionalDial({
        dayLabels: GREEK_NUMERALS,
        nightLabels: GREEK_NUMERALS,
        title: 'Kairikai / Isēmerinai'
      });
      el.innerHTML = `<div class="hp-clock"><div class="hp-clock-wrap" data-dial></div>
        <p class="hp-now" data-now aria-live="polite"></p>
        <p class="hp-sub" data-civil></p>
        <p class="hp-sub" data-len></p>
        <p class="hp-sub" data-diff></p>
        <div class="hp-warn" data-warn hidden></div></div>
        <section class="hp-card"><h2>${L.clockTitle}</h2><div data-table></div></section>`;
      el.querySelector('[data-dial]').appendChild(dial.svg);

      const update = (now = new Date()) => {
        const r = greekHour(now, ctx.lat, ctx.lon, ctx.tz);
        const warn = el.querySelector('[data-warn]');
        el.querySelector('[data-civil]').textContent = `${L.civil}: ${ctx.fmtTime(now, { seconds: true })}`;
        if (r.polar) {
          dial.hide();
          warn.hidden = false;
          warn.textContent = ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight');
          el.querySelector('[data-now]').textContent = '';
          el.querySelector('[data-len]').textContent = '';
          el.querySelector('[data-diff]').textContent = '';
          return;
        }
        warn.hidden = true;
        const period = r.isDay ? ctx.t('day') : ctx.t('night');
        dial.set(r.fraction, r.isDay, `${GREEK_NUMERALS[r.hora - 1]} · ${period}`, `hōra kairikē ${r.hora}`);
        el.querySelector('[data-now]').textContent = `${L.tempHour} ${r.hora} · ${period}`;
        el.querySelector('[data-len]').textContent = `${L.tempHour}: ${ctx.fmtDur(r.unitMs, true)}; ${L.eqHour}: ${ctx.fmtDur(r.equinoctialMs, true)}`;
        const diffMs = r.unitMs - r.equinoctialMs;
        const diffSign = diffMs >= 0 ? '+' : '';
        el.querySelector('[data-diff]').textContent = `${L.diff}: ${diffSign}${ctx.fmtDur(diffMs, true)}`;

        // Tabla resumen de horas del día
        const ymd = ymdOf(now, ctx.tz);
        const b = canonicalHours(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
        const tbl = el.querySelector('[data-table]');
        if (b && b.length) {
          const rows = b.filter(o => o.time).map(o => {
            const isDayOffice = ['prima', 'tertia', 'sexta', 'nona', 'vesperae'].includes(o.id);
            const kind = isDayOffice ? 'is-day' : 'is-night';
            return `<tr class="${kind}"><td>${OFFICE_LABELS[o.id].la}</td><td>${OFFICE_LABELS[o.id][ctx.lang] || OFFICE_LABELS[o.id].en}</td><td>${ctx.fmtTime(o.time)}</td><td>${ruleOf(ctx, o)}</td></tr>`;
          }).join('');
          tbl.innerHTML = `<table class="hp-table"><thead><tr><th>${L.officeName} (la)</th><th>${L.officeName}</th><th>${L.officeTime}</th><th>${L.officeRule}</th></tr></thead><tbody>${rows}</tbody></table>`;
        }
      };
      update();
      return { update };
    }

    if (section === 'offices') {
      const ymd = ymdOf(new Date(), ctx.tz);
      const offices = canonicalHours(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
      const { last, next } = currentOffice(new Date(), ctx.lat, ctx.lon, ctx.tz);

      el.innerHTML = `<section class="hp-card"><h2>${L.officeTable}</h2><div data-table></div><p class="hp-note">${L.note}</p></section>`;
      const tbl = el.querySelector('[data-table]');
      const rows = offices.map(o => {
        if (!o.time) return `<tr><td colspan="4">${OFFICE_LABELS[o.id].la} — ${ctx.t('polarNight')}</td></tr>`;
        const isNow = last && o.id === last.id;
        const labels = OFFICE_LABELS[o.id];
        return `<tr data-id="${o.id}"${isNow ? ' class="is-now"' : ''}><td>${labels.la}</td><td>${labels[ctx.lang] || labels.en}</td><td>${ctx.fmtTime(o.time)}</td><td>${ruleOf(ctx, o)}</td></tr>`;
      }).join('');
      tbl.innerHTML = `<table class="hp-table"><thead><tr><th>${L.officeName} (la)</th><th>${L.officeName}</th><th>${L.officeTime}</th><th>${L.officeRule}</th></tr></thead><tbody>${rows}</tbody></table>`;

      const update = (now = new Date()) => {
        const { last: newLast, next: newNext } = currentOffice(now, ctx.lat, ctx.lon, ctx.tz);
        tbl.querySelectorAll('tr').forEach(tr => {
          tr.classList.toggle('is-now', newLast && tr.dataset.id === newLast.id);
        });
      };
      return { update };
    }
    return undefined;
  },
  segments(ctx, dayStart) {
    // 12 horas diurnas + 12 nocturnas (visibleDayBounds) + marcas de 4 min en cada oficio
    const base = dayNightSegments(ctx, dayStart, visibleDayBounds(), 12, 12,
      (i) => GREEK_NUMERALS[i],
      (i) => GREEK_NUMERALS[i]
    );
    // Añadir marcas de oficios (kind 'mark', 4 min = 240000 ms)
    const today = ymdOf(new Date(dayStart.getTime() + 12 * 3600000), ctx.tz);
    const days = [-1, 0, 1, 2].map(k => {
      const ymd = addDays(today, k);
      return canonicalHours(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
    });
    const marks = [];
    for (let k = 0; k < 3; k++) {
      for (const o of days[k]) {
        if (o.time) {
          const start = new Date(o.time.getTime() - 120000);
          const end = new Date(o.time.getTime() + 120000);
          marks.push({ start, end, label: officeInitial(o.id), kind: 'mark', title: OFFICE_LABELS[o.id].la });
        }
      }
    }
    return [...base, ...marks].sort((a, b) => a.start - b.start);
  },
  reading(now, ctx) {
    const r = greekHour(now, ctx.lat, ctx.lon, ctx.tz);
    if (r.polar) return { main: '—', sub: ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight') };
    const period = r.isDay ? ctx.t('day') : ctx.t('night');
    const main = `hōra kairikē ${r.hora} · ${period}`;
    // Último oficio y próximo
    const { last, next } = currentOffice(now, ctx.lat, ctx.lon, ctx.tz);
    let sub = '';
    if (last) sub += `${ctx.lang === 'en' ? 'Last' : 'Último'}: ${OFFICE_LABELS[last.id].la} (${ctx.fmtTime(last.time)})`;
    if (next) sub += (sub ? ' · ' : '') + `${ctx.lang === 'en' ? 'Next' : 'Próximo'}: ${OFFICE_LABELS[next.id].la} (${ctx.fmtTime(next.time)})`;
    return { main, sub };
  }
};