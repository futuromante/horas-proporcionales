/**
 * js/civs/indian.js — pestaña «Indias»: Hindú, Sikh, Panchanga y Aprender.
 * Hindú: reloj de 4 yamas de día + 4 de noche, octavos y largo del día en
 * unidades fijas. Sikh: fechas del Nanakshahi ORIGINAL (2003). Panchanga:
 * cinco miembros a la salida del sol con js/core/panchanga.js.
 * Contrato de js/civs/registry.js. Solo hechos de
 * docs/reportes/fuentes/INFORME-fuentes-calendarios.md (§2.1, §2.2, §2.3,
 * §2.4, §2.5, §4.1, §4.2, §4.3 y §8). La vuelta de 2014 al Bikrami va solo
 * como «según prensa, sin fuente primaria verificada» y no se cita en la
 * bibliografía. Rahu Kalam, Yamaganda, Gulika y Choghadiya se rotulan como
 * tradición popular reciente.
 */

import { hinduBounds, hinduTime, dayLengthUnits, vedangaDayMuhurtas, octave, RAHU, YAMAGANDA, GULIKA } from '../core/hindu.js';
import { addDays } from '../core/time.js';
import { proportionalDial } from '../ui/dial.js';
import { ymdOf, dayNightSegments, splitSegments } from './common.js';
import { MONTHS, monthLengths, nanakshahiFromGregorian, gregorianFromNanakshahi } from '../core/nanakshahi.js';
import { AYANAMSA, panchangaForDay, tithiAt } from '../core/panchanga.js';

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
    panchanga: {
      title: 'Panchanga de hoy (desde la salida del sol)',
      warn: 'Cálculo propio con Meeus cap. 47 mediante transcripciones abiertas y ayanāṃśa aproximada: puede diferir en minutos de los panchang publicados (IMD/Drik); no se calculan meses adhika ni calendarios regionales.',
      ayanamsa: 'Ayanāṃśa', lahiri: '«Lahiri» aprox. [S] (por defecto)', tropical: 'sin ayanāṃśa (tropical)',
      sunrise: 'Salida del sol', vara: 'Vāra', tithi: 'Tithi', nakshatra: 'Nakṣatra', yoga: 'Yoga', karana: 'Karaṇa',
      paksha: (p) => p === 'sukla' ? 'Śukla pakṣa' : 'Kṛṣṇa pakṣa',
      member: 'Miembro', value: 'Valor', ends: 'Termina (hora local; con fecha si cambia de día)',
      currentTithi: 'Tithi vigente ahora',
      tableNote: 'La tabla corresponde al día hindú indicado y muestra lo que regía desde su salida del sol, no necesariamente lo vigente en este instante.',
      convert: 'Convertir una fecha', dateLabel: 'Fecha gregoriana (día que comienza a su salida del sol)', invalid: 'Fecha no válida.',
      noSun: 'No se pueden calcular las dos salidas del sol que delimitan este día hindú en esta latitud: no se puede asignar su panchanga.',
      kshaya: (name) => `«Kṣaya» (rótulo de la app): ${name} empieza y termina entre esta salida del sol y la siguiente.`,
      ahoratra: (member) => `Ahoratra: el ${member} de la salida cubre todo el día, hasta la siguiente salida del sol.`,
    },
    sikh: {
      title: 'Hoy en el Nanakshahi original',
      dayOf: (n) => `${n.day} ${n.month} (${MONTHS[n.monthIndex].gurmukhi}) ${n.year}`,
      convert: 'Convertir una fecha',
      dateLabel: 'Fecha gregoriana',
      invalid: 'Fecha no válida.',
      beforeEpoch: 'Fecha anterior al año 1 Nanakshahi (14/3/1469)',
      months: 'Los doce meses del Nanakshahi original',
      month: 'Mes', gurmukhi: 'Gurmukhi', start: 'Inicio gregoriano', length: 'Días',
      lengthNote: (y) => `Largos del año ${y}: cinco meses de 31 días y siete de 30; Phagun tiene 31 cuando el febrero de ese período es bisiesto (gregoriano).`,
      warn: 'Versión original (2003). En 2010 la SGPC modificó el calendario para alinear los meses con el Bikrami; la discusión sigue. Según la prensa, en 2014 se volvió de hecho al Bikrami (sin fuente primaria verificada).',
      lunarNote: 'Las fiestas que siguen la luna (Parkash Gurpurab de Guru Nanak, Bandi Chhor Divas y Hola Mohalla) no se calculan acá. La sección Panchanga calcula el tithi, pero no la datación de esas fiestas ni los meses regionales.',
      paharTitle: 'Pahar y Amrit Vela',
      paharNote: 'En el Guru Granth Sahib los «pahare» son cuatro himnos en Siri Rag que comparan las etapas de la vida con los cuatro pahar de la noche: una metáfora, no una división horaria calculada acá. La fuente dice que ocho pahar hacen un día y una noche y que un pahar equivale a tres horas (autoría no confirmada).',
      amrit: (t) => `Amrit Vela de hoy: ${t} (regla fija: tres horas antes del amanecer; no es una hora proporcional).`,
      amritNote: 'La Reht Maryada manda levantarse en las horas ambrosiales, «tres horas antes del amanecer». La fuente no precisa qué criterio define el amanecer: acá se usa la salida del sol visible que ya calcula esta app (cenit 90.833°) como convención, no como dato de la fuente.',
      noSun: 'Hoy no hay salida del sol calculable en esta latitud: no se puede mostrar el Amrit Vela.',
    },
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
    panchanga: {
      title: 'Today’s panchanga (from sunrise)',
      warn: 'Independent calculation using Meeus ch. 47 through open transcriptions and approximate ayanāṃśa: it may differ by minutes from published panchangs (IMD/Drik); adhika months and regional calendars are not calculated.',
      ayanamsa: 'Ayanāṃśa', lahiri: 'Approximate “Lahiri” [S] (default)', tropical: 'no ayanāṃśa (tropical)',
      sunrise: 'Sunrise', vara: 'Vāra', tithi: 'Tithi', nakshatra: 'Nakṣatra', yoga: 'Yoga', karana: 'Karaṇa',
      paksha: (p) => p === 'sukla' ? 'Śukla pakṣa' : 'Kṛṣṇa pakṣa',
      member: 'Limb', value: 'Value', ends: 'Ends (local time; date included if the day changes)',
      currentTithi: 'Tithi in effect now',
      tableNote: 'The table belongs to the indicated Hindu day and shows what was in effect from its sunrise, not necessarily what is in effect at this instant.',
      convert: 'Convert a date', dateLabel: 'Gregorian date (day beginning at its sunrise)', invalid: 'Invalid date.',
      noSun: 'The two sunrises delimiting this Hindu day cannot both be calculated at this latitude: its panchanga cannot be assigned.',
      kshaya: (name) => `“Kṣaya” (app label): ${name} begins and ends between this sunrise and the next.`,
      ahoratra: (member) => `Ahoratra: the ${member} at sunrise spans the whole day, until the next sunrise.`,
    },
    sikh: {
      title: 'Today in the original Nanakshahi',
      dayOf: (n) => `${n.day} ${n.month} (${MONTHS[n.monthIndex].gurmukhi}) ${n.year}`,
      convert: 'Convert a date',
      dateLabel: 'Gregorian date',
      invalid: 'Invalid date.',
      beforeEpoch: 'Date before Nanakshahi year 1 (14 March 1469)',
      months: 'The twelve months of the original Nanakshahi',
      month: 'Month', gurmukhi: 'Gurmukhi', start: 'Gregorian start', length: 'Days',
      lengthNote: (y) => `Lengths in year ${y}: five months of 31 days and seven of 30; Phagun has 31 when the February within that period is a leap year (Gregorian).`,
      warn: 'Original version (2003). In 2010 the SGPC modified the calendar to align the months with the Bikrami; the discussion continues. According to the press, in 2014 the Bikrami was in fact restored (no verified primary source).',
      lunarNote: 'The festivals that follow the Moon (Guru Nanak’s Parkash Gurpurab, Bandi Chhor Divas and Hola Mohalla) are not computed here. The Panchanga section computes the tithi, but not the dating of those festivals or regional months.',
      paharTitle: 'Pahar and Amrit Vela',
      paharNote: 'In the Guru Granth Sahib, the “pahare” are four hymns in Siri Rag that compare the stages of life with the four pahar of the night: a metaphor, not an hour division computed here. The source says eight pahar make a day and a night and that one pahar equals three hours (authorship unconfirmed).',
      amrit: (t) => `Today’s Amrit Vela: ${t} (fixed rule: three hours before dawn; not a proportional hour).`,
      amritNote: 'The Reht Maryada prescribes rising in the ambrosial hours, “three hours before dawn”. The source does not specify what criterion defines dawn: the visible sunrise already computed by this app (zenith 90.833°) is used here as a convention, not as a datum from the source.',
      noSun: 'There is no calculable sunrise at this latitude today: the Amrit Vela cannot be shown.',
    },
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

const isoOf = (ymd) => `${ymd.year}-${String(ymd.month).padStart(2, '0')}-${String(ymd.day).padStart(2, '0')}`;

/**
 * Día hindú vigente para un instante dado. Antes de la salida sigue rigiendo
 * el día que comenzó ayer; en un caso polar se usa la fecha civil como fallback.
 * Función pura: no consulta el reloj del sistema ni el almacenamiento.
 */
export function currentPanchangaDay(now, lat, lon, tz) {
  const clock = hinduTime(now, lat, lon, tz);
  return clock.polar ? ymdOf(now, tz) : clock.civilDate;
}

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

function savedAyanamsa() {
  try {
    const value = localStorage.getItem('horasprop_ayanamsa');
    if (value === 'lahiri' || value === 'tropical') return value;
  } catch { /* almacenamiento no disponible: Lahiri aproximada */ }
  return 'lahiri';
}

function saveAyanamsa(value) {
  try { localStorage.setItem('horasprop_ayanamsa', value); } catch { /* sin persistencia */ }
}

const ayanamsaOptions = (choice) => ({ ayanamsa: choice === 'tropical' ? 0 : AYANAMSA.lahiriApprox });

function formatPanchangaEnd(end, sunrise, ctx) {
  if (!end) return '—';
  const time = ctx.fmtTime(end);
  const endDay = ymdOf(end, ctx.tz);
  return isoOf(endDay) === isoOf(ymdOf(sunrise, ctx.tz)) ? time : `${isoOf(endDay)} · ${time}`;
}

function panchangaTable(p, L, ctx, day) {
  const P = L.panchanga;
  if (!p.sunrise || !p.nextSunrise || !p.tithi || !p.nakshatra || !p.yoga || !p.karana) {
    return `<p class="hp-note">${P.noSun}</p>`;
  }
  const row = (label, value, end) => `<tr><th scope="row">${label}</th><td>${value}</td><td>${formatPanchangaEnd(end, p.sunrise, ctx)}</td></tr>`;
  return `<p class="hp-sub">${P.sunrise}: ${day ? `${isoOf(day)} · ` : ''}${ctx.fmtTime(p.sunrise)} · ${P.vara}: ${L.days[p.vara]}</p>
    <table class="hp-table"><thead><tr><th>${P.member}</th><th>${P.value}</th><th>${P.ends}</th></tr></thead><tbody>
      ${row(P.tithi, `${p.tithi.name} (${p.tithi.index}) · ${P.paksha(p.tithi.paksha)}`, p.ends.tithi)}
      ${row(P.nakshatra, `${p.nakshatra.name} (${p.nakshatra.index})`, p.ends.nakshatra)}
      ${row(P.yoga, `${p.yoga.name} (${p.yoga.index})`, p.ends.yoga)}
      ${row(P.karana, `${p.karana.name} (${p.karana.index})`, p.ends.karana)}
    </tbody></table>
    ${p.kshaya ? `<p class="hp-note">${P.kshaya(p.kshayaTithi.name)}</p>` : ''}
    ${p.ahoratra ? `<p class="hp-note">${P.ahoratra('tithi')}</p>` : ''}
    ${p.ahoratraNakshatra ? `<p class="hp-note">${P.ahoratra('nakṣatra')}</p>` : ''}
    ${p.ahoratraYoga ? `<p class="hp-note">${P.ahoratra('yoga')}</p>` : ''}`;
}

/** Panchanga geocéntrico a la salida local, con ayanāṃśa elegida en este dispositivo. */
function renderPanchanga(el, ctx, choice = savedAyanamsa(), dateValue = null) {
  const L = T[ctx.lang] || T.en;
  const P = L.panchanga;
  const selected = choice === 'tropical' ? 'tropical' : 'lahiri';
  const opts = ayanamsaOptions(selected);
  const now = new Date();
  const today = currentPanchangaDay(now, ctx.lat, ctx.lon, ctx.tz);
  const current = panchangaForDay(today, ctx.lat, ctx.lon, ctx.offsetFor(today), opts);
  const currentTithi = tithiAt(now, opts);
  const initialDate = dateValue ?? isoOf(today);

  el.innerHTML = `<div class="hp-warn" role="note">${P.warn}</div>
    <section class="hp-card"><h2>${P.title}</h2>
      <label class="hp-field" for="hp-ayanamsa">${P.ayanamsa}
        <select id="hp-ayanamsa" data-ayanamsa>
          <option value="lahiri"${selected === 'lahiri' ? ' selected' : ''}>${P.lahiri}</option>
          <option value="tropical"${selected === 'tropical' ? ' selected' : ''}>${P.tropical}</option>
        </select>
      </label>
      <p class="hp-now" data-current-tithi>${P.currentTithi}: ${currentTithi.name} (${currentTithi.index}) · ${P.paksha(currentTithi.paksha)}</p>
      <p class="hp-note">${P.tableNote}</p>
      <div data-today>${panchangaTable(current, L, ctx, today)}</div>
    </section>
    <section class="hp-card"><h2>${P.convert}</h2>
      <label for="hp-panchanga-date">${P.dateLabel}</label>
      <input type="date" id="hp-panchanga-date" data-in value="${initialDate}">
      <div data-out aria-live="polite"></div>
    </section>`;

  const input = el.querySelector('[data-in]');
  const output = el.querySelector('[data-out]');
  el.querySelector('[data-ayanamsa]').addEventListener('change', (event) => {
    const next = event.target.value === 'tropical' ? 'tropical' : 'lahiri';
    saveAyanamsa(next);
    renderPanchanga(el, ctx, next, input.value);
  });
  const convert = () => {
    output.textContent = '';
    const date = parseInput(input.value);
    if (!date) { output.textContent = P.invalid; return; }
    try {
      const result = panchangaForDay(date, ctx.lat, ctx.lon, ctx.offsetFor(date), opts);
      output.innerHTML = panchangaTable(result, L, ctx, date);
    } catch {
      output.textContent = P.noSun;
    }
  };
  input.addEventListener('input', convert);
  convert();
  return undefined;
}

/**
 * Subpestaña Sikh: Nanakshahi original, sin anillo de horas. La hora del
 * Amrit Vela se deriva de la salida del sol del reloj hindú, restando 3 h:
 * regla fija, no proporcional.
 */
function renderSikh(el, ctx) {
  const L = (T[ctx.lang] || T.en).sikh;
  const ymd = ymdOf(new Date(), ctx.tz);
  const n = nanakshahiFromGregorian(ymd.year, ymd.month, ymd.day);
  const lengths = monthLengths(n.year);
  const b = hinduBounds(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd));
  const amrit = b.start ? new Date(+b.start - 3 * 3600000) : null;

  el.innerHTML = `<div class="hp-warn" role="note">${L.warn}</div>
    <section class="hp-card"><h2>${L.title}</h2>
      <p class="hp-now" data-now>${L.dayOf(n)}</p>
      <p class="hp-sub">${L.amrit(amrit ? ctx.fmtTime(amrit) : '—')}</p>
      <p class="hp-note">${L.amritNote}</p>
      ${amrit ? '' : `<p class="hp-note">${L.noSun}</p>`}
    </section>
    <section class="hp-card"><h2>${L.convert}</h2>
      <label for="hp-sikh-date">${L.dateLabel}</label>
      <input type="date" id="hp-sikh-date" data-in value="${isoOf(ymd)}">
      <p class="hp-now" data-out aria-live="polite"></p>
    </section>
    <section class="hp-card"><h2>${L.months}</h2>
      <table class="hp-table"><thead><tr><th>${L.month}</th><th>${L.gurmukhi}</th><th>${L.start}</th><th>${L.length}</th></tr></thead>
        <tbody>${MONTHS.map((m, i) => {
          const g = gregorianFromNanakshahi(n.year, i, 1);
          return `<tr><td>${m.name}</td><td lang="pa">${m.gurmukhi}</td><td>${g.day}/${g.month}</td><td>${lengths[i]}</td></tr>`;
        }).join('')}</tbody></table>
      <p class="hp-note">${L.lengthNote(n.year)}</p>
    </section>
    <section class="hp-card"><h2>${L.paharTitle}</h2>
      <p class="hp-note">${L.paharNote}</p><p>${L.lunarNote}</p>
    </section>`;

  const inp = el.querySelector('[data-in]');
  const out = el.querySelector('[data-out]');
  const refresh = () => {
    out.textContent = ''; // limpiar el resultado anterior antes de recalcular
    const d = parseInput(inp.value);
    if (!d) { out.textContent = L.invalid; return; }
    try {
      out.textContent = L.dayOf(nanakshahiFromGregorian(d.year, d.month, d.day));
    } catch (err) {
      // Antes del 14/3/1469 el core lanza RangeError: mensaje visible, sin excepción suelta.
      out.textContent = err instanceof RangeError ? L.beforeEpoch : L.invalid;
    }
  };
  inp.addEventListener('input', refresh);
  refresh();
  return undefined; // 'learn' lo dibuja js/ui/content-view.js con LEARN.indian
}

export default {
  id: 'indian',
  sections: ['hindu', 'sikh', 'panchanga', 'learn'],
  render(section, el, ctx) {
    if (section === 'sikh') return renderSikh(el, ctx);
    if (section === 'panchanga') return renderPanchanga(el, ctx);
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
