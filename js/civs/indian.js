/**
 * js/civs/indian.js — pestaña «Indias», sección Hindú (etapa «Hindú 1»).
 * Reloj de 4 yamas de día + 4 de noche, octavos y largo del día en unidades fijas.
 * Las secciones siguientes ('sikh', 'panchanga') se agregarán a `sections`.
 * Contrato de js/civs/registry.js. Solo hechos de
 * docs/reportes/fuentes/INFORME-fuentes-calendarios.md (§2.1, §2.2, §2.3, §2.5, §4.1, §4.2, §8).
 * Rahu Kalam, Yamaganda, Gulika y Choghadiya se rotulan como tradición popular reciente.
 */

import { hinduBounds, hinduTime, dayLengthUnits, vedangaDayMuhurtas, octave, RAHU, YAMAGANDA, GULIKA } from '../core/hindu.js';
import { addDays } from '../core/time.js';
import { proportionalDial } from '../ui/dial.js';
import { ymdOf, dayNightSegments, splitSegments } from './common.js';

export const T = {
  es: {
    dialTitle: 'Yamas del día y de la noche',
    now: (r) => `Yama ${r.yama} ${r.isDay ? 'del día' : 'de la noche'} · ghaṭikā ${r.ghatika} (vighaṭikā ${r.vighatika}) desde la salida`,
    vara: (name) => `Vāra: ${name}. El día de la semana cambia en la salida del sol, no a medianoche.`,
    days: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    dayLen: 'Largo del día',
    dayLenText: (u) => `Hoy, en esta ubicación, el día de luz dura ${u.muhurtas.toFixed(2)} muhūrtas (${u.ghatikas.toFixed(2)} ghaṭikās); la noche, ${u.nightMuhurtas.toFixed(2)} muhūrtas.`,
    textual: 'Referencia textual: de 12 a 18 muhūrtas (Arthaśāstra 2.20 y Vedāṅga-jyotiṣa).',
    vedanga: (n, m) => `Según la fórmula del Vedāṅga-jyotiṣa, con n ≈ ${n} días desde el solsticio de invierno el día sería de ${m.toFixed(2)} muhūrtas. Mandadi et al. (2025) la sitúan en latitudes ~27‑29° N; fuera de ellas no se aplica. El solsticio se aproxima aquí al 21/12.`,
    yamaTable: 'Los cuatro yamas de hoy',
    day: 'Día', night: 'Noche', yama: 'Yama',
    octaves: 'Los ocho octavos del día de luz',
    octNote: 'Tradición popular reciente. Según la revisión, Rahu Kalam no aparece en los textos clásicos revisados: su tabla proviene de sitios de divulgación. El BPHS nombra Yamaghaṇṭaka y Gulika (visto solo en fragmentos; la equivalencia con Yamaganda no está verificada).',
    popular: 'tradición popular reciente',
    rahu: 'Rahu Kalam', yamaganda: 'Yamaganda', gulika: 'Gulika',
    choghadiya: 'Choghadiya',
    choghadiyaNote: 'Tradición popular reciente: solo la división en 8 partes del día y 8 de la noche, numeradas. Los nombres y las calidades por día de la semana provienen de sitios de panchang no verificados en esta revisión y por eso no se muestran.',
    pahar: 'Pahar',
    paharNote: 'Las fuentes discrepan: ¿cuatro partes proporcionales del día o de la noche, o tres horas fijas?',
    unit: 'Unidades: 1 ghaṭikā (nāḍī) = 24 min = 60 vināḍī; 1 muhūrta = 2 ghaṭikās = 48 min; 30 muhūrtas = 24 h.',
    dayOf: 'día de', muhurtas: 'muhūrtas',
  },
  en: {
    dialTitle: 'Yamas of day and night',
    now: (r) => `Yama ${r.yama} of the ${r.isDay ? 'day' : 'night'} · ghaṭikā ${r.ghatika} (vighaṭikā ${r.vighatika}) since sunrise`,
    vara: (name) => `Vāra: ${name}. The weekday changes at sunrise, not at midnight.`,
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    dayLen: 'Length of the day',
    dayLenText: (u) => `Today, at this location, daylight lasts ${u.muhurtas.toFixed(2)} muhūrtas (${u.ghatikas.toFixed(2)} ghaṭikās); the night, ${u.nightMuhurtas.toFixed(2)} muhūrtas.`,
    textual: 'Textual reference: 12 to 18 muhūrtas (Arthaśāstra 2.20 and Vedāṅga-jyotiṣa).',
    vedanga: (n, m) => `By the Vedāṅga-jyotiṣa formula, with n ≈ ${n} days since the winter solstice the day would last ${m.toFixed(2)} muhūrtas. Mandadi et al. (2025) place it at latitudes ~27‑29° N; outside them it does not apply. The solstice is approximated here as 21 December.`,
    yamaTable: "Today's four yamas",
    day: 'Day', night: 'Night', yama: 'Yama',
    octaves: "The eight octaves of today's daylight",
    octNote: 'Recent popular tradition. In this review, Rahu Kalam does not appear in the classical texts consulted: its table comes from popular websites. The BPHS names Yamaghaṇṭaka and Gulika (seen only in fragments; the equivalence with Yamaganda is not verified).',
    popular: 'recent popular tradition',
    rahu: 'Rahu Kalam', yamaganda: 'Yamaganda', gulika: 'Gulika',
    choghadiya: 'Choghadiya',
    choghadiyaNote: 'Recent popular tradition: only the division into 8 parts of the day and 8 of the night, numbered. The names and qualities by weekday come from panchang websites not verified in this review, so they are not shown.',
    pahar: 'Pahar',
    paharNote: 'The sources disagree: four proportional parts of the day or night, or three fixed hours?',
    unit: 'Units: 1 ghaṭikā (nāḍī) = 24 min = 60 vināḍī; 1 muhūrta = 2 ghaṭikās = 48 min; 30 muhūrtas = 24 h.',
    dayOf: 'day of', muhurtas: 'muhūrtas',
  },
};

/** Días desde el solsticio de invierno, aproximado al 21/12 (modelo Vedāṅga de 366 días). */
function daysSinceWinterSolstice(ymd) {
  const t = Date.UTC(ymd.year, ymd.month - 1, ymd.day);
  const solstice = t >= Date.UTC(ymd.year, 11, 21) ? Date.UTC(ymd.year, 11, 21) : Date.UTC(ymd.year - 1, 11, 21);
  return Math.floor((t - solstice) / 86400000) % 366;
}

const weekdayOf = (ymd) => new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day)).getUTCDay();

function rows(segments, ctx) {
  return segments.map((s) => `<tr data-s="${+s.start}" data-e="${+s.end}"><td>${s.label}</td><td>${ctx.fmtTime(s.start)}–${ctx.fmtTime(s.end)}</td></tr>`).join('');
}

export default {
  id: 'indian',
  sections: ['hindu', 'learn'], // las etapas siguientes agregan 'sikh' y 'panchanga'
  render(section, el, ctx) {
    if (section !== 'hindu') return undefined; // 'learn' lo dibuja js/ui/content-view.js con LEARN.indian
    const L = T[ctx.lang] || T.en;
    const dial = proportionalDial({ dayLabels: ['1', '2', '3', '4'], nightLabels: ['1', '2', '3', '4'], title: L.dialTitle });
    const ymd = ymdOf(new Date(), ctx.tz);
    const tomorrow = addDays(ymd, 1);
    const b = hinduBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
    const nb = hinduBounds(tomorrow, ctx.lat, ctx.lon, ctx.offsetFor(tomorrow));
    const u = dayLengthUnits(b.start, b.end);

    el.innerHTML = `<div class="hp-clock"><div class="hp-clock-wrap" data-dial></div>
      <p class="hp-now" data-now aria-live="polite"></p><p class="hp-sub" data-vara></p>
      <div class="hp-warn" data-warn role="note" hidden></div></div>
      <section class="hp-card"><h2>${L.dayLen}</h2>
        <p class="hp-now" data-len>${u.muhurtas == null ? '—' : L.dayLenText(u)}</p>
        <p>${L.textual}</p><p data-vedanga></p><p class="hp-note">${L.unit}</p></section>
      <section class="hp-card"><h2>${L.yamaTable}</h2><div data-yamas></div></section>
      <section class="hp-card"><h2>${L.octaves}</h2><p class="hp-sub">${L.popular}</p><div data-octaves></div><p class="hp-note">${L.octNote}</p></section>
      <section class="hp-card"><h2>${L.choghadiya}</h2><p class="hp-sub">${L.popular}</p><div data-choghadiya></div><p class="hp-note">${L.choghadiyaNote}</p></section>
      <section class="hp-card"><h2>${L.pahar}</h2><p class="hp-note">${L.paharNote}</p></section>`;

    el.querySelector('[data-dial]').appendChild(dial.svg);
    const n = daysSinceWinterSolstice(ymd);
    el.querySelector('[data-vedanga]').textContent = L.vedanga(n, vedangaDayMuhurtas(n));

    // Tabla de yamas (día y noche) y de los ocho octavos del día de luz.
    const yamas = el.querySelector('[data-yamas]');
    if (b.start && b.end) {
      const dayRows = splitSegments(b.start, b.end, 4, 'day', (i) => `${L.yama} ${i + 1} · ${L.day}`);
      const nightRows = nb.start ? splitSegments(b.end, nb.start, 4, 'night', (i) => `${L.yama} ${i + 1} · ${L.night}`) : [];
      yamas.innerHTML = `<table class="hp-table"><tbody>${rows(dayRows, ctx)}${rows(nightRows, ctx)}</tbody></table>`;

      const vara = weekdayOf(ymd);
      const marks = [[RAHU[vara], L.rahu], [YAMAGANDA[vara], L.yamaganda], [GULIKA[vara], L.gulika]];
      const octRows = Array.from({ length: 8 }, (_, i) => {
        const k = i + 1, o = octave(b.start, b.end, k);
        const names = marks.filter(([kk]) => kk === k).map(([, name]) => name).join(' · ');
        return `<tr data-s="${+o.start}" data-e="${+o.end}"><td>${k}${names ? ` · <strong>${names}</strong>` : ''}</td><td>${ctx.fmtTime(o.start)}–${ctx.fmtTime(o.end)}</td></tr>`;
      });
      el.querySelector('[data-octaves]').innerHTML = `<table class="hp-table"><tbody>${octRows.join('')}</tbody></table>`;

      const day8 = splitSegments(b.start, b.end, 8, 'day', (i) => `${L.day} ${i + 1}`);
      const night8 = nb.start ? splitSegments(b.end, nb.start, 8, 'night', (i) => `${L.night} ${i + 1}`) : [];
      el.querySelector('[data-choghadiya]').innerHTML = `<table class="hp-table"><tbody>${rows(day8, ctx)}${rows(night8, ctx)}</tbody></table>`;
    }

    const update = (now = new Date()) => {
      const r = hinduTime(now, ctx.lat, ctx.lon, ctx.tz);
      const warn = el.querySelector('[data-warn]');
      if (r.polar) {
        dial.hide();
        warn.hidden = false;
        warn.textContent = ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight');
        el.querySelector('[data-now]').textContent = '';
        el.querySelector('[data-vara]').textContent = '';
        return;
      }
      warn.hidden = true;
      dial.set(r.fraction, r.isDay, `Yama ${r.yama}`, `ghaṭikā ${r.ghatika}`);
      el.querySelector('[data-now]').textContent = L.now(r);
      el.querySelector('[data-vara]').textContent = L.vara(L.days[r.vara]);
      el.querySelectorAll('[data-yamas] tr, [data-octaves] tr, [data-choghadiya] tr').forEach((row) => row.classList.toggle('is-now', +row.dataset.s <= +now && +now < +row.dataset.e));
    };
    update();
    return { update };
  },
  segments(ctx, dayStart) {
    return dayNightSegments(ctx, dayStart, hinduBounds, 4, 4, (i) => `Y${i + 1}`, (i) => `Y${i + 1}`);
  },
  reading(now, ctx) {
    const r = hinduTime(now, ctx.lat, ctx.lon, ctx.tz);
    if (r.polar) return { main: '—', sub: ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight') };
    const L = T[ctx.lang] || T.en;
    const ymd = ymdOf(now, ctx.tz);
    const b = hinduBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
    const u = dayLengthUnits(b.start, b.end);
    const sub = u.muhurtas == null ? '—' : `${L.dayOf} ${u.muhurtas.toFixed(1)} ${L.muhurtas}`;
    return { main: `Yama ${r.yama} · ghaṭikā ${r.ghatika}`, sub };
  },
};
