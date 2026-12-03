/**
 * js/core/panchanga.js — los cinco miembros del panchanga según el IMD.
 *
 * Definiciones y grafías: India Meteorological Department, Positional
 * Astronomy Centre, Rashtriya Panchanga, «Explanation» y «Names of Tithis,
 * Nakshatras, Yogas, Karanas and Rasis» (archivos locales imd-*.txt).
 * Cálculo propio con Meeus cap. 47; no contiene meses adhika ni calendarios
 * regionales. Los instantes son geocéntricos; el lugar solo fija la salida
 * del sol que delimita el día.
 */

import {
  geomMeanLongSun, geomMeanAnomalySun, sunEqOfCenter, sunTrueLong,
  sunApparentLong, julianDay, julianCentury,
} from './astro.js';
import { moonPosition, DEFAULT_DELTA_T_S } from './moon.js';
import { hinduBounds } from './hindu.js';
import { addDays } from './time.js';

const DAY_MS = 86400000;
const JD_UNIX_EPOCH = 2440587.5;
const SEGMENT = 40 / 3; // 13°20′
const LAHIRI_EPOCH_JD = julianDay({ year: 1956, month: 3, day: 21 });
const normalize = (deg) => ((deg % 360) + 360) % 360;
const signedAngle = (deg) => normalize(deg + 180) - 180;

/**
 * Ayanāṃśa parametrizable. La función recibe un JD en UT y devuelve grados.
 * lahiriApprox: 23°15′ el 21/3/1956 a 0h UT (valor [F]; fecha consignada [S]
 * en el informe) y tasa aproximada de precesión de 50,29″/año juliano.
 * «Lahiri» es un rótulo de producto [S], no un nombre verificado en el IMD.
 * Es una aproximación de producto, no la tabla variable del IMD.
 */
export const AYANAMSA = Object.freeze({
  lahiriApprox: (jd) => 23.25 + ((jd - LAHIRI_EPOCH_JD) / 365.25) * (50.29 / 3600),
});

const TITHI_NAMES = Object.freeze([
  'Pratipad', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi',
  'Saptami', 'Ashtami', 'Navami', 'Dasami', 'Ekadasi', 'Dvadasi',
  'Trayodasi', 'Chaturdasi', 'Purnima',
]);

const NAKSHATRA_NAMES = Object.freeze([
  'Asvini', 'Bharani', 'Krittika', 'Rohini', 'Mrigasiras', 'Ardra',
  'Punarvasu', 'Pushya', 'Aslesha', 'Magha', 'Purva Phalguni',
  'Uttara Phalguni', 'Hasta', 'Chitra', 'Svati', 'Visakha', 'Anuradha',
  'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Sravana',
  'Dhanishta', 'Satabhisaj', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
]);

const YOGA_NAMES = Object.freeze([
  'Viskumbha', 'Priti', 'Ayusman', 'Saubhagya', 'Sobhana', 'Atiganda',
  'Sukarma', 'Dhriti', 'Sula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata',
  'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Siva',
  'Siddha', 'Sadhya', 'Subha', 'Sukla', 'Brahma', 'Indra', 'Vaidhriti',
]);

const MOVING_KARANAS = Object.freeze(['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanij', 'Vishti']);
const KIND = Object.freeze({
  tithi: { step: 12, count: 30 },
  nakshatra: { step: SEGMENT, count: 27 },
  yoga: { step: SEGMENT, count: 27 },
  karana: { step: 6, count: 60 },
});

function timesFor(dateUTC, opts = {}) {
  const ms = dateUTC instanceof Date ? dateUTC.getTime() : NaN;
  if (!Number.isFinite(ms)) throw new RangeError('dateUTC debe ser un Date válido');
  const deltaT = opts.deltaT ?? DEFAULT_DELTA_T_S;
  if (!Number.isFinite(deltaT)) throw new RangeError('deltaT debe expresarse en segundos');
  const jd = ms / DAY_MS + JD_UNIX_EPOCH;
  return { jd, jde: jd + deltaT / 86400 };
}

function ayanamsaValue(jd, opts) {
  const setting = opts.ayanamsa ?? AYANAMSA.lahiriApprox;
  const value = typeof setting === 'function' ? setting(jd) : setting;
  if (!Number.isFinite(value)) throw new RangeError('ayanamsa debe ser una función o un número en grados');
  return value;
}

/** Longitudes aparentes tropicales; toda la conversión UT→TT ocurre aquí. */
function positions(dateUTC, opts) {
  const { jd, jde } = timesFor(dateUTC, opts);
  const t = julianCentury(jde);
  const l0 = geomMeanLongSun(t);
  const m = geomMeanAnomalySun(t);
  const sun = sunApparentLong(sunTrueLong(l0, sunEqOfCenter(t, m)), t);
  const moon = moonPosition(jde).lonApparent;
  return { jd, sun, moon };
}

/**
 * Elongación aparente (λ☾ap − λ☉ap) mod 360. La ayanāṃśa se cancela en la
 * diferencia, por lo que opts.ayanamsa no altera este resultado.
 * opts.deltaT está en segundos y vale 69 por defecto: valor de trabajo del
 * autor, configurable y sin un intervalo de validez avalado por fuente [F].
 */
export function elongation(dateUTC, opts = {}) {
  const { sun, moon } = positions(dateUTC, opts);
  return normalize(moon - sun);
}

/** Tithi: cada 12° que la Luna gana sobre el Sol. */
export function tithiAt(dateUTC, opts = {}) {
  const phase = elongation(dateUTC, opts);
  const index = Math.floor(phase / 12) + 1;
  const name = index === 30 ? 'Amavasya' : TITHI_NAMES[(index - 1) % 15];
  return {
    index,
    name,
    paksha: index <= 15 ? 'sukla' : 'krishna',
    fraction: (phase % 12) / 12,
  };
}

/** Nakṣatra: segmentos nirayana de 13°20′ de la Luna. */
export function nakshatraAt(dateUTC, opts = {}) {
  const { jd, moon } = positions(dateUTC, opts);
  const phase = normalize(moon - ayanamsaValue(jd, opts));
  const index = Math.floor(phase / SEGMENT) + 1;
  return { index, name: NAKSHATRA_NAMES[index - 1] };
}

/** Yoga: suma de longitudes nirayana de Sol y Luna, cada 13°20′. */
export function yogaAt(dateUTC, opts = {}) {
  const { jd, sun, moon } = positions(dateUTC, opts);
  const ayanamsa = ayanamsaValue(jd, opts);
  const phase = normalize(sun + moon - 2 * ayanamsa);
  const index = Math.floor(phase / SEGMENT) + 1;
  return { index, name: YOGA_NAMES[index - 1] };
}

/**
 * Karaṇa: medio tithi (6°). Kimstughna ocupa la primera mitad de śukla
 * pratipad; los siete móviles se repiten ocho veces; Sakuni, Chatuspada y
 * Naga cierran el ciclo, en el orden y con la grafía del IMD.
 */
export function karanaAt(dateUTC, opts = {}) {
  const phase = elongation(dateUTC, opts);
  const index = Math.floor(phase / 6) + 1;
  let name;
  if (index === 1) name = 'Kimstughna';
  else if (index <= 57) name = MOVING_KARANAS[(index - 2) % 7];
  else name = ['Sakuni', 'Chatuspada', 'Naga'][index - 58];
  return { index, name };
}

function phaseAt(dateUTC, kind, opts) {
  if (kind === 'tithi' || kind === 'karana') return elongation(dateUTC, opts);
  if (kind === 'nakshatra') {
    const { jd, moon } = positions(dateUTC, opts);
    return normalize(moon - ayanamsaValue(jd, opts));
  }
  if (kind === 'yoga') {
    const { jd, sun, moon } = positions(dateUTC, opts);
    const ayanamsa = ayanamsaValue(jd, opts);
    return normalize(sun + moon - 2 * ayanamsa);
  }
  throw new RangeError(`kind desconocido: ${kind}`);
}

/**
 * Fin del elemento actual, por bisección sobre la fase angular continua.
 * El bracketing duplica un intervalo inicial de 6 h y la bisección termina
 * con menos de 1 s de incertidumbre numérica (mejor que los 10 s requeridos).
 * @returns {Date} instante UTC del borde (lado del elemento siguiente).
 */
export function nextBoundary(dateUTC, kind, opts = {}) {
  if (!KIND[kind]) throw new RangeError(`kind desconocido: ${kind}`);
  const start = dateUTC instanceof Date ? dateUTC.getTime() : NaN;
  if (!Number.isFinite(start)) throw new RangeError('dateUTC debe ser un Date válido');
  const { step } = KIND[kind];
  const phase = phaseAt(dateUTC, kind, opts);
  const target = (Math.floor(phase / step) + 1) * step;
  const residual = (ms) => signedAngle(phaseAt(new Date(ms), kind, opts) - target);

  let lo = start;
  let hi = start + 6 * 3600000;
  let fHi = residual(hi);
  while (fHi < 0 && hi - start < 4 * DAY_MS) {
    hi = start + 2 * (hi - start);
    fHi = residual(hi);
  }
  if (!(residual(lo) < 0) || !(fHi >= 0)) {
    throw new RangeError(`No se pudo acotar el fin de ${kind}`);
  }

  while (hi - lo > 1000) {
    const mid = lo + (hi - lo) / 2;
    if (residual(mid) < 0) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

/**
 * Panchanga que rige a la salida del sol local. No calcula meses adhika ni
 * calendarios regionales. kshaya señala un tithi que empieza después de esta
 * salida y termina antes de la siguiente (criterio de asignación del IMD);
 * kshayaTithi lo identifica (el término kshaya es un rótulo de la app, no una
 * grafía verificada en el IMD). ahoratra indica que el tithi inicial cubre todo
 * el intervalo salida→siguiente salida; ahoratraNakshatra y ahoratraYoga aplican
 * el mismo criterio que el IMD define para esos dos miembros. En caso polar los
 * elementos son null.
 */
export function panchangaForDay(ymd, lat, lon, offsetMin, opts = {}) {
  const sunrise = hinduBounds(ymd, lat, lon, offsetMin).start;
  const nextSunrise = hinduBounds(addDays(ymd, 1), lat, lon, offsetMin).start;
  const vara = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day)).getUTCDay();
  if (!sunrise || !nextSunrise) {
    return {
      sunrise, nextSunrise, vara, tithi: null, nakshatra: null, yoga: null, karana: null,
      ends: { tithi: null, nakshatra: null, yoga: null, karana: null },
      kshaya: false, kshayaTithi: null, ahoratra: false,
      ahoratraNakshatra: false, ahoratraYoga: false,
    };
  }

  const tithi = tithiAt(sunrise, opts);
  const nakshatra = nakshatraAt(sunrise, opts);
  const yoga = yogaAt(sunrise, opts);
  const karana = karanaAt(sunrise, opts);
  const ends = Object.fromEntries(Object.keys(KIND).map((kind) => [kind, nextBoundary(sunrise, kind, opts)]));

  let kshayaTithi = null;
  if (ends.tithi > sunrise && ends.tithi < nextSunrise) {
    const start = ends.tithi;
    const end = nextBoundary(start, 'tithi', opts);
    if (end < nextSunrise) {
      kshayaTithi = { ...tithiAt(new Date(+start + 1000), opts), start, end };
    }
  }

  return {
    sunrise, nextSunrise, vara, tithi, nakshatra, yoga, karana, ends,
    kshaya: kshayaTithi !== null,
    kshayaTithi,
    ahoratra: ends.tithi >= nextSunrise,
    ahoratraNakshatra: ends.nakshatra >= nextSunrise,
    ahoratraYoga: ends.yoga >= nextSunrise,
  };
}
