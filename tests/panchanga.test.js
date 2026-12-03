/**
 * tests/panchanga.test.js — oráculos USNO e IMD y coherencia de los cinco miembros.
 * Ejecutar con TZ=UTC node --test tests/*.test.js
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  AYANAMSA, elongation, tithiAt, nakshatraAt, yogaAt, karanaAt,
  nextBoundary, panchangaForDay,
} from '../js/core/panchanga.js';
import { moonPosition, DEFAULT_DELTA_T_S } from '../js/core/moon.js';
import {
  geomMeanLongSun, geomMeanAnomalySun, sunEqOfCenter, sunTrueLong,
  sunApparentLong, julianCentury, julianDay,
} from '../js/core/astro.js';
import indian, { T as INDIAN_T, currentPanchangaDay } from '../js/civs/indian.js';
import { UI } from '../js/i18n/ui.js';
import { LEARN } from '../js/content/learn.js';

const usno = JSON.parse(readFileSync(new URL('./fixtures/ref-usno-moon-phases-2024-2026.json', import.meta.url), 'utf8'));
const imd = JSON.parse(readFileSync(new URL('./fixtures/ref-imd-nirayana-2026.json', import.meta.url), 'utf8'));

const BUENOS_AIRES = { lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires', offset: -180 };
const TROMSO = { lat: 69.65, lon: 18.96, tz: 'Europe/Oslo', offset: 60 };

/** DOM mínimo para ejercitar los listeners de la sección sin dependencias. */
class FakeControl {
  constructor(value = '') {
    this.value = value;
    this.listeners = {};
    this._innerHTML = '';
    this._textContent = '';
  }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  set innerHTML(value) { this._innerHTML = String(value); this._textContent = ''; }
  get innerHTML() { return this._innerHTML; }
  set textContent(value) { this._textContent = String(value); this._innerHTML = String(value); }
  get textContent() { return this._textContent; }
}

class FakeSection {
  constructor() { this._innerHTML = ''; this.controls = new Map(); }
  set innerHTML(value) { this._innerHTML = String(value); this.controls.clear(); }
  get innerHTML() { return this._innerHTML; }
  querySelector(selector) {
    if (!this.controls.has(selector)) {
      const value = selector === '[data-in]'
        ? /data-in value="([^"]*)"/.exec(this._innerHTML)?.[1] ?? ''
        : '';
      this.controls.set(selector, new FakeControl(value));
    }
    return this.controls.get(selector);
  }
}

function renderFakePanchanga(place, lang = 'es') {
  const el = new FakeSection();
  const ctx = {
    lang, lat: place.lat, lon: place.lon, tz: place.tz,
    offsetFor: () => place.offset,
    fmtTime: (date) => new Date(+date + place.offset * 60000).toISOString().slice(11, 16),
  };
  indian.render('panchanga', el, ctx);
  return el;
}

const norm = (deg) => ((deg % 360) + 360) % 360;
const signed = (deg) => norm(deg + 180) - 180;

function jdeOf(date) {
  return +date / 86400000 + 2440587.5 + DEFAULT_DELTA_T_S / 86400;
}

function sunApparent(date) {
  const t = julianCentury(jdeOf(date));
  const l0 = geomMeanLongSun(t);
  const m = geomMeanAnomalySun(t);
  return sunApparentLong(sunTrueLong(l0, sunEqOfCenter(t, m)), t);
}

function nirayanaMoon(date) {
  const jd = +date / 86400000 + 2440587.5;
  return norm(moonPosition(jdeOf(date)).lonApparent - AYANAMSA.lahiriApprox(jd));
}

/** Raíz independiente de nextBoundary: bisección directa sobre elongation. */
function solvePhase(reference, target) {
  let lo = +reference - 12 * 3600000;
  let hi = +reference + 12 * 3600000;
  const f = (ms) => signed(elongation(new Date(ms)) - target);
  assert.ok(f(lo) < 0 && f(hi) > 0, `sin bracket alrededor de ${reference.toISOString()}`);
  while (hi - lo > 1000) {
    const mid = lo + (hi - lo) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

function indexAt(date, kind) {
  if (kind === 'tithi') return tithiAt(date).index;
  if (kind === 'nakshatra') return nakshatraAt(date).index;
  if (kind === 'yoga') return yogaAt(date).index;
  return karanaAt(date).index;
}

describe('panchanga — 74 fases USNO 2024–2026 (UT al minuto)', () => {
  test('conjunciones y oposiciones a ≤ 3 min; tithis contiguos a las fases', (t) => {
    assert.equal(usno.phases.length, 74);
    let maxMs = 0;
    let worst = null;
    for (const phase of usno.phases) {
      const reference = new Date(phase.utc);
      const target = phase.phase === 'new' ? 0 : 180;
      const calculated = solvePhase(reference, target);
      const errorMs = Math.abs(+calculated - +reference);
      if (errorMs > maxMs) {
        maxMs = errorMs;
        worst = { phase: phase.phase, utc: phase.utc, calculated: calculated.toISOString() };
      }
      assert.ok(errorMs <= 3 * 60000,
        `${phase.phase} ${phase.utc}: ${errorMs / 60000} min; calculado ${calculated.toISOString()}`);

      if (phase.phase === 'new') {
        assert.equal(tithiAt(new Date(+reference + 30 * 60000)).index, 1, `nueva +30 min ${phase.utc}`);
      } else {
        assert.equal(tithiAt(new Date(+reference - 30 * 60000)).index, 15, `llena −30 min ${phase.utc}`);
      }
    }
    t.diagnostic(`USNO: error máximo=${(maxMs / 60000).toFixed(6)} min (${JSON.stringify(worst)})`);
  });
});

describe('panchanga — longitudes nirayana del Rashtriya Panchang 2026', () => {
  test('20 filas a 0h UT presumido: Luna ≤ 0.1° y Sol ≤ 0.05° con lahiriApprox', (t) => {
    assert.equal(imd.rows.length, 20);
    let maxMoon = 0;
    let maxSun = 0;
    let worstMoon = null;
    for (const row of imd.rows) {
      const date = new Date(`${row.date}T00:00:00Z`);
      const jd = +date / 86400000 + 2440587.5;
      const ayanamsa = AYANAMSA.lahiriApprox(jd);
      const sun = norm(sunApparent(date) - ayanamsa);
      const moon = nirayanaMoon(date);
      const sunError = Math.abs(signed(sun - row.sunNirayanaDeg));
      const moonError = Math.abs(signed(moon - row.moonNirayanaDeg));
      if (moonError > maxMoon) {
        maxMoon = moonError;
        worstMoon = { date: row.date, calculated: moon, imd: row.moonNirayanaDeg };
      }
      maxSun = Math.max(maxSun, sunError);
      assert.ok(moonError <= 0.1, `${row.date}: error Luna=${moonError}° (calculada=${moon}, IMD=${row.moonNirayanaDeg})`);
      assert.ok(sunError <= 0.05, `${row.date}: error Sol=${sunError}° (calculado=${sun}, IMD=${row.sunNirayanaDeg})`);
    }
    t.diagnostic(`IMD a 0h UT: error máximo Luna=${maxMoon.toFixed(9)}°; Sol=${maxSun.toFixed(9)}°; peor Luna=${JSON.stringify(worstMoon)}`);
  });
});

describe('panchanga — definiciones, nombres IMD y parámetros', () => {
  test('ayanāṃśa en su época y opción tropical; no altera tithi ni karana', () => {
    // Coherencia con el anclaje implementado, no validación independiente:
    // el valor 23°15′ es [F], pero la fecha 21/3/1956 está marcada [S].
    const epoch = julianDay({ year: 1956, month: 3, day: 21 });
    assert.ok(Math.abs(AYANAMSA.lahiriApprox(epoch) - 23.25) < 1e-12);
    const date = new Date('2026-06-15T12:34:00Z');
    assert.equal(elongation(date, { ayanamsa: 0 }), elongation(date));
    assert.deepEqual(tithiAt(date, { ayanamsa: 0 }), tithiAt(date));
    assert.deepEqual(karanaAt(date, { ayanamsa: 0 }), karanaAt(date));
    assert.notDeepEqual(nakshatraAt(date, { ayanamsa: 0 }), nakshatraAt(date));
  });

  test('los 60 karanas siguen el orden oficial durante una lunación', () => {
    const moving = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanij', 'Vishti'];
    const expected = [
      'Kimstughna',
      ...Array.from({ length: 56 }, (_, i) => moving[i % 7]),
      'Sakuni', 'Chatuspada', 'Naga',
    ];
    assert.equal(expected.length, 60);
    const reference = new Date(usno.phases.find((p) => p.utc === '2026-01-18T19:52Z').utc);
    let cursor = +solvePhase(reference, 0) + 1000;
    for (let i = 1; i <= 60; i++) {
      const end = nextBoundary(new Date(cursor), 'karana');
      const actual = karanaAt(new Date((cursor + +end) / 2));
      assert.equal(actual.index, i);
      assert.equal(actual.name, expected[i - 1], `karana ${i}`);
      cursor = +end + 1000;
    }
  });
});

describe('panchanga — coherencia entre miembros y bordes', () => {
  test('karana = primera o segunda mitad del tithi', () => {
    const start = +new Date('2024-01-01T00:00:00Z');
    for (let ms = start; ms < +new Date('2026-12-31T00:00:00Z'); ms += 37 * 3600000) {
      const date = new Date(ms);
      const tithi = tithiAt(date);
      const karana = karanaAt(date);
      assert.ok(karana.index === 2 * tithi.index - 1 || karana.index === 2 * tithi.index,
        `${date.toISOString()}: tithi=${tithi.index}, karana=${karana.index}`);
      assert.ok(tithi.fraction >= 0 && tithi.fraction < 1);
    }
  });

  test('nextBoundary cambia efectivamente el índice de los cuatro elementos', () => {
    const date = new Date('2026-06-15T12:34:00Z');
    for (const [kind, count] of [['tithi', 30], ['nakshatra', 27], ['yoga', 27], ['karana', 60]]) {
      const beforeIndex = indexAt(date, kind);
      const end = nextBoundary(date, kind);
      assert.ok(end > date, kind);
      assert.equal(indexAt(new Date(+end - 2000), kind), beforeIndex, `${kind} antes del borde`);
      assert.equal(indexAt(new Date(+end + 2000), kind), beforeIndex % count + 1, `${kind} después del borde`);
    }
  });

  test('tres bordes sucesivos de nakshatra caen en múltiplos de 13°20′', () => {
    let cursor = new Date('2026-06-15T12:34:00Z');
    for (let n = 0; n < 3; n++) {
      const previous = nakshatraAt(cursor);
      const end = nextBoundary(cursor, 'nakshatra');
      const target = previous.index * (40 / 3);
      const error = Math.abs(signed(nirayanaMoon(end) - target));
      assert.ok(error <= 0.0002, `borde ${previous.index}: error=${error}°`);
      assert.equal(nakshatraAt(new Date(+end + 2000)).index, previous.index % 27 + 1);
      cursor = new Date(+end + 2000);
    }
  });
});

describe('panchanga — día local desde la salida del sol', () => {
  test('antes de la salida en Buenos Aires sigue el día hindú anterior y su vāra', () => {
    const now = new Date('2026-12-03T05:19:00Z');
    const day = currentPanchangaDay(now, BUENOS_AIRES.lat, BUENOS_AIRES.lon, BUENOS_AIRES.tz);
    assert.deepEqual(day, { year: 2026, month: 12, day: 2 });
    const result = panchangaForDay(day, BUENOS_AIRES.lat, BUENOS_AIRES.lon, BUENOS_AIRES.offset);
    assert.equal(result.vara, 3);
    assert.equal(INDIAN_T.es.days[result.vara], 'miércoles');
    assert.equal(result.tithi.index, 24);
    assert.equal(tithiAt(now).index, 25);
  });

  test('Delhi: cinco miembros a la salida y un kṣaya íntegro dentro del día (coherencia interna)', () => {
    const result = panchangaForDay({ year: 2026, month: 1, day: 6 }, 28.6139, 77.209, 330);
    assert.ok(result.sunrise instanceof Date);
    assert.ok(result.nextSunrise > result.sunrise);
    assert.equal(result.vara, 2);
    assert.ok(result.tithi && result.nakshatra && result.yoga && result.karana);
    for (const kind of ['tithi', 'nakshatra', 'yoga', 'karana']) {
      assert.ok(result.ends[kind] > result.sunrise, kind);
    }
    assert.equal(result.kshaya, true);
    assert.equal(result.kshayaTithi.index, 19);
    assert.ok(result.kshayaTithi.start > result.sunrise);
    assert.ok(result.kshayaTithi.end < result.nextSunrise);
    assert.equal(result.ahoratra, false);
  });

  test('ahoratra sigue el criterio del IMD también para nakṣatra y yoga', () => {
    const nakshatra = panchangaForDay({ year: 2026, month: 1, day: 16 }, 28.6139, 77.209, 330);
    assert.equal(nakshatra.ahoratraNakshatra, true);
    assert.ok(nakshatra.ends.nakshatra >= nakshatra.nextSunrise);
    const yoga = panchangaForDay({ year: 2026, month: 8, day: 22 }, 28.6139, 77.209, 330);
    assert.equal(yoga.ahoratraYoga, true);
    assert.ok(yoga.ends.yoga >= yoga.nextSunrise);
  });

  test('caso polar: devuelve una estructura explícita sin inventar horarios', () => {
    const result = panchangaForDay({ year: 2026, month: 6, day: 21 }, 69.65, 18.96, 120);
    assert.equal(result.sunrise, null);
    assert.equal(result.tithi, null);
    assert.equal(result.ends.tithi, null);
    assert.equal(result.kshaya, false);
  });
});

describe('panchanga — integración de UI y contenido', () => {
  test('sección, orden y rótulos es/en', () => {
    assert.deepEqual(indian.sections, ['hindu', 'sikh', 'panchanga', 'learn']);
    assert.equal(UI.es.sec.panchanga, 'Panchanga');
    assert.equal(UI.en.sec.panchanga, 'Panchanga');
    assert.ok(INDIAN_T.es.panchanga.warn.includes('no se calculan meses adhika ni calendarios regionales'));
    assert.ok(INDIAN_T.en.panchanga.warn.includes('adhika months and regional calendars are not calculated'));
    assert.ok(LEARN.indian.es.some((section) => section.h.startsWith('Panchanga:')));
    assert.ok(LEARN.indian.en.some((section) => section.h.startsWith('Panchanga:')));
    assert.ok(!INDIAN_T.es.panchanga.warn.includes('10″'));
    assert.ok(!INDIAN_T.en.panchanga.warn.includes('10″'));
  });

  test('la transición polar muestra noSun es/en en lugar de lanzar TypeError', () => {
    const ymd = { year: 2026, month: 11, day: 27 };
    const result = panchangaForDay(ymd, TROMSO.lat, TROMSO.lon, TROMSO.offset);
    assert.ok(result.sunrise instanceof Date);
    assert.equal(result.nextSunrise, null);
    assert.equal(result.tithi, null);
    for (const lang of ['es', 'en']) {
      const el = renderFakePanchanga(TROMSO, lang);
      const input = el.querySelector('[data-in]');
      input.value = '2026-11-27';
      assert.doesNotThrow(() => input.listeners.input());
      const output = el.querySelector('[data-out]');
      assert.ok(output.innerHTML.includes(INDIAN_T[lang].panchanga.noSun));
      assert.ok(!output.innerHTML.includes('<table'));
    }
  });

  test('con localStorage bloqueado se puede elegir tropical y se conserva la fecha del conversor', () => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem() { throw new Error('bloqueado'); },
        setItem() { throw new Error('bloqueado'); },
      },
    });
    try {
      const el = renderFakePanchanga(BUENOS_AIRES);
      assert.ok(el.innerHTML.includes('data-current-tithi'));
      const input = el.querySelector('[data-in]');
      input.value = '2026-12-02';
      input.listeners.input();
      const select = el.querySelector('[data-ayanamsa]');
      select.value = 'tropical';
      assert.doesNotThrow(() => select.listeners.change({ target: select }));
      assert.match(el.innerHTML, /<option value="tropical" selected>/);
      assert.ok(!el.innerHTML.includes('<option value="lahiri" selected>'));
      assert.equal(el.querySelector('[data-in]').value, '2026-12-02');
    } finally {
      if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
      else delete globalThis.localStorage;
    }
  });

  test('un fin después de medianoche incluye la fecha civil además de la hora', () => {
    const el = renderFakePanchanga(BUENOS_AIRES);
    const input = el.querySelector('[data-in]');
    input.value = '2026-12-02';
    input.listeners.input();
    const html = el.querySelector('[data-out]').innerHTML;
    assert.ok(html.includes('2026-12-03 · 00:54'), html);
  });
});
