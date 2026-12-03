/**
 * js/ui/clock.js — Reloj «canónico» de horas proporcionales (SVG).
 *
 * Esfera de 24 sectores IGUALES: el semicírculo superior son las 12 horas del
 * día y el inferior las 12 de la noche. La salida (o el inicio del día según la
 * escuela) está a la izquierda, sobre el horizonte; el mediodía arriba; la puesta
 * a la derecha; la medianoche abajo. Como los sectores son iguales y las horas
 * reales no, la aguja corre más rápido o más lento según la estación.
 *
 * La hora 1 EMPIEZA en el inicio del día (cuenta talmúdica). La vista «estilo
 * Zmanim Clock» (salida = 6:00) es opcional y solo cambia la etiqueta.
 */
import { ymdIn, offsetIn, withZone } from './zone.js';
import { sunTimeUTC, solarDeclination, julianDay, julianCentury } from '../../core/astro.js';
import { gematria } from '../../core/hebcal.js';

const NS = 'http://www.w3.org/2000/svg';
const C = 170, R = 150;

// Escuelas: cómo se definen el inicio y el fin del día.
export const SCHOOLS = {
  gra: { zenith: 90.833, shift: 0 },          // salida → puesta visibles (Gra; Mishná Berurá 58:4)
  baalHatanya: { zenith: 91.583, shift: 0 },  // netz / shkiá amitit, sol a 1,583° (calendarios de Jabad)
  mga: { zenith: 90.833, shift: 72 },         // alot 72 min antes → tzet 72 min después (Magen Avraham 58:1)
  mga16: { zenith: 106.1, shift: 0 },         // alot y tzet con el sol a 16,1°
};

const TXT = {
  es: {
    school: 'Escuela', numerals: 'Numerales', hebrew: 'Hebreos', arabic: 'Arábigos', zc: 'Mostrar también estilo «Zmanim Clock» (salida = 6:00)',
    gra: 'Gra — salida a puesta', baalHatanya: 'Baal HaTania — netz/shkiá amitit (1,583°)', mga: 'Magen Avraham — 72 min', mga16: 'Magen Avraham — 16,1°',
    now: (h, m, day) => `Estamos en la ${h}.ª hora ${day ? 'del día' : 'de la noche'}, minuto ${m}`,
    civil: 'Hora civil', dayLen: 'Hoy una hora del día dura', nightLen: 'y una de la noche,',
    start: 'Inicio del día', end: 'Fin del día', zcLabel: 'Estilo Zmanim Clock',
    zcNote: 'En esta convención moderna la salida se muestra como 6:00 y la puesta como 18:00, para que se parezca a un reloj común. La cuenta del Talmud no es esa: la hora 1 empieza al salir el sol.',
    polarDay: 'Sol de medianoche: hoy el sol no se pone en esta latitud.', polarNight: 'Noche polar: hoy el sol no sale en esta latitud.',
    noDepression: 'En esta fecha y latitud el sol no baja hasta el ángulo que usa esta escuela; elegí otra escuela.',
    polarMsg: 'Sin salida o puesta no se pueden definir las horas proporcionales; se muestra la hora civil. Consultá a tu rabino sobre la costumbre en estos lugares.',
    approx: 'aprox.', min: 'min', s: 's',
  },
  en: {
    school: 'School', numerals: 'Numerals', hebrew: 'Hebrew', arabic: 'Arabic', zc: 'Also show “Zmanim Clock” style (sunrise = 6:00)',
    gra: 'Gra — sunrise to sunset', baalHatanya: 'Baal HaTanya — netz/shkiah amitit (1.583°)', mga: 'Magen Avraham — 72 min', mga16: 'Magen Avraham — 16.1°',
    now: (h, m, day) => `We are in the ${h}${['th', 'st', 'nd', 'rd'][(h % 100 > 10 && h % 100 < 14) ? 0 : (h % 10 < 4 ? h % 10 : 0)]} hour of the ${day ? 'day' : 'night'}, minute ${m}`,
    civil: 'Civil time', dayLen: 'Today a daytime hour lasts', nightLen: 'and a night hour,',
    start: 'Start of day', end: 'End of day', zcLabel: 'Zmanim Clock style',
    zcNote: 'This modern convention shows sunrise as 6:00 and sunset as 18:00 so it looks like an ordinary clock. The Talmud does not count that way: hour 1 begins at sunrise.',
    polarDay: 'Midnight sun: the sun does not set today at this latitude.', polarNight: 'Polar night: the sun does not rise today at this latitude.',
    noDepression: 'On this date and latitude the sun does not reach the angle this school uses; choose another school.',
    polarMsg: 'Without sunrise or sunset, proportional hours cannot be defined; civil time is shown. Ask your rabbi about local practice.',
    approx: 'approx.', min: 'min', s: 's',
  },
  he: {
    school: 'שיטה', numerals: 'ספרות', hebrew: 'עבריות', arabic: 'רגילות', zc: 'להציג גם בסגנון „Zmanim Clock” (הנץ = 6:00)',
    gra: 'הגר״א — מהנץ עד השקיעה', baalHatanya: 'בעל התניא — הנץ והשקיעה האמיתיים (1.583°)', mga: 'מגן אברהם — 72 דקות', mga16: 'מגן אברהם — 16.1°',
    now: (h, m, day) => `אנו בשעה ${gematria(h)} ${day ? 'של היום' : 'של הלילה'}, דקה ${gematria(m) || '0'}`,
    civil: 'שעה אזרחית', dayLen: 'היום שעה זמנית של יום אורכת', nightLen: 'ושל לילה,',
    start: 'תחילת היום', end: 'סוף היום', zcLabel: 'סגנון Zmanim Clock',
    zcNote: 'במוסכמה מודרנית זו הנץ מוצג כ־6:00 והשקיעה כ־18:00, כדי שייראה כשעון רגיל. אין זו ספירת התלמוד: השעה הראשונה מתחילה בהנץ.',
    polarDay: 'שמש חצות: היום השמש אינה שוקעת בקו רוחב זה.', polarNight: 'לילה קוטבי: היום השמש אינה זורחת בקו רוחב זה.',
    noDepression: 'בתאריך ובקו רוחב אלה השמש אינה יורדת עד הזווית של שיטה זו; בחרו שיטה אחרת.',
    polarMsg: 'בלי זריחה או שקיעה אי אפשר להגדיר שעות זמניות; מוצגת השעה האזרחית. שאלו את רבכם על המנהג.',
    approx: 'בקירוב', min: 'דק׳', s: 'שנ׳',
  },
};

/** Desplazamiento (minutos, este positivo) de la zona de la ubicación elegida (zone.js) en una fecha. */
export function tzOffsetMinutes(y, m, d) { return offsetIn(y, m, d); }

/** Inicio y fin del día civil local `d` (objeto Date) según la escuela; null si no ocurre. */
export function dayBounds(d, lat, lon, school = 'gra') {
  const s = SCHOOLS[school] || SCHOOLS.gra;
  const date = ymdIn(d);
  const off = tzOffsetMinutes(date.year, date.month, date.day);
  const rise = sunTimeUTC(date, lat, lon, s.zenith, true, off);
  const set = sunTimeUTC(date, lat, lon, s.zenith, false, off);
  return {
    start: rise ? new Date(rise.getTime() - s.shift * 60000) : null,
    end: set ? new Date(set.getTime() + s.shift * 60000) : null,
  };
}

/**
 * Hora proporcional actual: {isDay, hour 1..12, minute 0..59, fraction, from, to, dayMs, nightMs}
 * o {polar:'day'|'night'|'depression'} si no se puede definir.
 */
export function currentProportional(now, lat, lon, school = 'gra') {
  const oneDay = 86400000;
  const today = dayBounds(now, lat, lon, school);
  const yest = dayBounds(new Date(now.getTime() - oneDay), lat, lon, school);
  const tom = dayBounds(new Date(now.getTime() + oneDay), lat, lon, school);
  if (!today.start || !today.end) {
    const date = { ...ymdIn(now), hour: 12 };
    const decl = solarDeclination(julianCentury(julianDay(date)));
    const noonAlt = 90 - Math.abs(lat - decl);
    if (school !== 'gra' && dayBounds(now, lat, lon, 'gra').start) return { polar: 'depression' };
    return { polar: noonAlt > 0 ? 'day' : 'night' };
  }
  let from, to, isDay;
  if (now < today.start) { from = yest.end; to = today.start; isDay = false; }
  else if (now >= today.end) { from = today.end; to = tom.start; isDay = false; }
  else { from = today.start; to = today.end; isDay = true; }
  if (!from || !to) return { polar: 'depression' };
  const fraction = (now - from) / (to - from);
  const hoursFloat = fraction * 12;
  const hour = Math.min(12, Math.floor(hoursFloat) + 1);
  const minute = Math.min(59, Math.floor((hoursFloat - (hour - 1)) * 60));
  const dayMs = (today.end - today.start) / 12;
  const nightMs = tom.start ? (tom.start - today.end) / 12 : null;
  return { isDay, hour, minute, fraction, from, to, dayMs, nightMs, start: today.start, end: today.end };
}

// ───────── geometría ─────────
/** Ángulo (grados, matemático) de una fracción del día o de la noche. */
function angleOf(fraction, isDay) { return isDay ? 180 - 180 * fraction : -180 * fraction; }
const pt = (deg, r) => [C + r * Math.cos(deg * Math.PI / 180), C - r * Math.sin(deg * Math.PI / 180)];
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

function sectorPath(a0, a1, r0, r1) {
  const [x0, y0] = pt(a0, r1), [x1, y1] = pt(a1, r1), [x2, y2] = pt(a1, r0), [x3, y3] = pt(a0, r0);
  return `M${x0},${y0} A${r1},${r1} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3} Z`;
}

function buildDial(numerals, title) {
  const svg = el('svg', { viewBox: '0 0 340 340', class: 'sz-dial', role: 'img', 'aria-label': title });
  const defs = el('defs', {}, svg);
  const gd = el('linearGradient', { id: 'szDay', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: '0', 'stop-color': '#fbe7a1' }, gd); el('stop', { offset: '1', 'stop-color': '#f6d27a' }, gd);
  const gn = el('linearGradient', { id: 'szNight', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: '0', 'stop-color': '#1f2a5a' }, gn); el('stop', { offset: '1', 'stop-color': '#0d1433' }, gn);
  el('circle', { cx: C, cy: C, r: R + 8, class: 'sz-rim' }, svg);
  for (let i = 0; i < 24; i++) {
    const isDay = i < 12, k = i % 12;
    const a0 = angleOf(k / 12, isDay), a1 = angleOf((k + 1) / 12, isDay);
    el('path', { d: sectorPath(a0, a1, 0, R), fill: isDay ? 'url(#szDay)' : 'url(#szNight)', class: 'sz-sector', opacity: k % 2 ? 0.92 : 1 }, svg);
    // marcas de minutos proporcionales cada 5
    for (let m = 0; m < 12; m++) {
      const a = angleOf((k + m / 12) / 12, isDay);
      const [x0, y0] = pt(a, R - (m === 0 ? 14 : 6)), [x1, y1] = pt(a, R);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: isDay ? 'sz-tick-day' : 'sz-tick-night', 'stroke-width': m === 0 ? 2 : 0.8 }, svg);
    }
    const [tx, ty] = pt(angleOf((k + 0.5) / 12, isDay), R - 30);
    const label = el('text', { x: tx, y: ty, class: isDay ? 'sz-num-day' : 'sz-num-night', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg);
    label.textContent = numerals === 'arabic' ? String(k + 1) : gematria(k + 1).replace(/[׳״]/g, '');
  }
  // horizonte
  el('line', { x1: C - R - 8, y1: C, x2: C + R + 8, y2: C, class: 'sz-horizon' }, svg);
  const hand = el('g', { class: 'sz-hand' }, svg);
  el('line', { x1: C, y1: C, x2: C + R - 18, y2: C, class: 'sz-hand-line' }, hand);
  el('circle', { cx: C + R - 18, cy: C, r: 9, class: 'sz-hand-tip' }, hand);
  el('circle', { cx: C, cy: C, r: 5, class: 'sz-hub' }, svg);
  return { svg, hand };
}

function fmtDur(ms, T) { if (!ms) return '—'; const s = Math.round(ms / 1000); return `${Math.floor(s / 60)} ${T.min} ${s % 60} ${T.s}`; }
function fmtTime(d, lang) { return d ? new Intl.DateTimeFormat(lang === 'he' ? 'he-IL' : lang, withZone({ hour: '2-digit', minute: '2-digit', second: '2-digit' })).format(d) : '—'; }
function zcTime(p) { const h = (p.isDay ? 6 : 18) + p.fraction * 12; const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; }

export function renderClock(container, ctx) {
  const lang = TXT[ctx.lang] ? ctx.lang : 'es';
  const T = TXT[lang];
  const school = SCHOOLS[ctx.school] ? ctx.school : 'gra';
  const numerals = ctx.numerals === 'arabic' ? 'arabic' : 'hebrew';
  const zc = ctx.style === 'zmanimClock';
  container.replaceChildren();
  container.classList.add('sz-clock');

  const controls = document.createElement('div');
  controls.className = 'sz-controls';
  const mkSelect = (label, opts, value, on) => {
    const l = document.createElement('label'); l.textContent = label + ' ';
    const s = document.createElement('select');
    for (const [v, txt] of opts) { const o = document.createElement('option'); o.value = v; o.textContent = txt; if (v === value) o.selected = true; s.appendChild(o); }
    s.addEventListener('change', () => on(s.value)); l.appendChild(s); return l;
  };
  const rerender = (patch) => { container.dataset.rendered = ''; renderClock(container, { ...ctx, ...patch }); };
  controls.append(
    mkSelect(T.school, Object.keys(SCHOOLS).map((k) => [k, T[k]]), school, (v) => { ctx.onSchoolChange?.(v); rerender({ school: v }); }),
    mkSelect(T.numerals, [['hebrew', T.hebrew], ['arabic', T.arabic]], numerals, (v) => { ctx.onNumeralsChange?.(v); rerender({ numerals: v }); }),
  );
  const zcl = document.createElement('label'); zcl.className = 'sz-zc-toggle';
  const zcb = document.createElement('input'); zcb.type = 'checkbox'; zcb.checked = zc;
  zcb.addEventListener('change', () => { const v = zcb.checked ? 'zmanimClock' : 'canonical'; ctx.onStyleChange?.(v); rerender({ style: v }); });
  zcl.append(zcb, ' ' + T.zc); controls.appendChild(zcl);

  const { svg, hand } = buildDial(numerals, 'Shaot zmaniot');
  const dialWrap = document.createElement('div'); dialWrap.className = 'sz-dial-wrap'; dialWrap.appendChild(svg);
  const big = document.createElement('p'); big.className = 'sz-now';
  const live = document.createElement('span'); live.className = 'sz-sr'; live.setAttribute('aria-live', 'polite');
  const civil = document.createElement('p'); civil.className = 'sz-civil';
  const zcp = document.createElement('p'); zcp.className = 'sz-zc'; zcp.hidden = !zc;
  const lens = document.createElement('p'); lens.className = 'sz-lens';
  const bounds = document.createElement('p'); bounds.className = 'sz-bounds';
  const warn = document.createElement('div'); warn.className = 'sz-warn'; warn.setAttribute('role', 'status'); warn.hidden = true;
  const note = document.createElement('p'); note.className = 'sz-note'; note.textContent = T.zcNote; note.hidden = !zc;
  const loc = document.createElement('p'); loc.className = 'sz-loc';
  container.append(controls, dialWrap, big, live, civil, zcp, lens, bounds, warn, note, loc);

  let lastHour = null;
  const update = () => {
    const now = new Date();
    const { lat, lon } = ctx.location || { lat: ctx.lat, lon: ctx.lon };
    const p = currentProportional(now, lat, lon, school);
    civil.textContent = `${T.civil}: ${fmtTime(now, lang)}`;
    loc.textContent = ctx.location?.name ? `📍 ${ctx.location.name}${ctx.location.approximate ? ' (' + T.approx + ')' : ''} · ${lat.toFixed(3)}, ${lon.toFixed(3)}` : '';
    if (p.polar) {
      hand.setAttribute('visibility', 'hidden');
      big.textContent = ''; lens.textContent = ''; bounds.textContent = ''; zcp.textContent = '';
      warn.hidden = false;
      warn.textContent = p.polar === 'depression' ? T.noDepression : `${p.polar === 'day' ? T.polarDay : T.polarNight} ${T.polarMsg}`;
      return;
    }
    warn.hidden = true;
    hand.setAttribute('visibility', 'visible');
    const a = angleOf(p.fraction, p.isDay);
    hand.setAttribute('transform', `rotate(${-a} ${C} ${C})`);
    hand.querySelector('.sz-hand-tip').setAttribute('class', 'sz-hand-tip ' + (p.isDay ? 'is-sun' : 'is-moon'));
    const key = `${p.isDay}-${p.hour}`;
    big.textContent = T.now(p.hour, p.minute, p.isDay);
    if (key !== lastHour) { live.textContent = T.now(p.hour, 0, p.isDay); lastHour = key; } // anuncia solo al cambiar de hora
    zcp.textContent = zc ? `${T.zcLabel}: ${zcTime(p)}` : '';
    lens.textContent = `${T.dayLen} ${fmtDur(p.dayMs, T)} ${T.nightLen} ${fmtDur(p.nightMs, T)}.`;
    bounds.textContent = `${T.start}: ${fmtTime(p.start, lang)} · ${T.end}: ${fmtTime(p.end, lang)}`;
  };
  update();
  clearInterval(container._szTimer);
  container._szTimer = setInterval(update, 1000);
}

/** La app lo llama cada segundo; el reloj ya se actualiza solo. */
export function updateClockHand() {}
