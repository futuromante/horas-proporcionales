/**
 * js/core/chinese.js
 * Sistema chino: 12 shichen 等长 (iguales y fijos) por tiempo solar aparente local,
 * 100 ke, y 5 vigilias nocturnas (geng) variables del *hun* (puesta + 36 min)
 * al *dan* (salida - 36 min), cada una de 5 *dian*.
 *
 * Convenciones:
 * - Longitud: ESTE positivo.
 * - Hora solar aparente local = UTC + lon/15 h + ecuación del tiempo.
 * - shichen fijos: 子 (23-1), 丑 (1-3), 寅 (3-5), 卯 (5-7), 辰 (7-9), 巳 (9-11),
 *   午 (11-13), 未 (13-15), 申 (15-17), 酉 (17-19), 戌 (19-21), 亥 (21-23).
 * - hun = puesta + 36 min; dan = salida (mañana siguiente) - 36 min.
 *   Usar salida/puesta con CENTRO del sol en horizonte (cenit 90°) según registros chinos (Soma et al. 2004).
 * - Todas las funciones puras.
 */

import { sunTimeUTC, solarNoonUTC, equationOfTime, julianCentury, julianDay, solarDeclination } from './astro.js';
import { cycleAt, unequalUnit, unitMs } from './temporal.js';
import { localParts, addDays, tzOffsetMinutes } from './time.js';

// ───────────────────────── 12 Ramas Terrestres (shichen) ─────────────────────────
export const BRANCHES = [
  { char: '子', pinyin: 'zǐ',   es: 'Rata',  en: 'Rat'   }, // 0: 23-1 h solar aparente
  { char: '丑', pinyin: 'chǒu', es: 'Buey',  en: 'Ox'    }, // 1: 1-3
  { char: '寅', pinyin: 'yín',  es: 'Tigre', en: 'Tiger' }, // 2: 3-5
  { char: '卯', pinyin: 'mǎo',  es: 'Conejo', en: 'Rabbit' }, // 3: 5-7
  { char: '辰', pinyin: 'chén', es: 'Dragón', en: 'Dragon' }, // 4: 7-9
  { char: '巳', pinyin: 'sì',   es: 'Serpiente', en: 'Snake' }, // 5: 9-11
  { char: '午', pinyin: 'wǔ',   es: 'Caballo', en: 'Horse' }, // 6: 11-13 (mediodía)
  { char: '未', pinyin: 'wèi',  es: 'Cabra', en: 'Goat'  }, // 7: 13-15
  { char: '申', pinyin: 'shēn', es: 'Mono',  en: 'Monkey' }, // 8: 15-17
  { char: '酉', pinyin: 'yǒu',  es: 'Gallo', en: 'Rooster' }, // 9: 17-19
  { char: '戌', pinyin: 'xū',   es: 'Perro', en: 'Dog'   }, // 10: 19-21
  { char: '亥', pinyin: 'hài',  es: 'Cerdo', en: 'Pig'   }  // 11: 21-23
];

// ───────────────────────── Hora solar aparente local ─────────────────────────
/**
 * Calcula la hora solar aparente local (0..24) para un instante UTC.
 * Hora solar aparente = UTC + lon/15 horas + ecuación del tiempo (en horas).
 *
 * @param {Date} now - Instante UTC
 * @param {number} lon - Longitud (este +)
 * @returns {number} Hora solar aparente 0..24 (puede ser >=24 o <0, normalizar con %24)
 */
export function apparentSolarHours(now, lon) {
  // JD del instante
  const jd = julianDay({
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
    hour: now.getUTCHours(),
    minute: now.getUTCMinutes(),
    second: now.getUTCSeconds()
  });
  const T = julianCentury(jd);
  const eqtMin = equationOfTime(T); // minutos (positivo = reloj solar adelantado)

  // Hora UTC en decimal
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;

  // Hora solar media local = UTC + lon/15
  const meanSolarHours = utcHours + lon / 15;

  // Hora solar aparente = media + ecuación del tiempo (en horas)
  // eqtMin > 0 significa reloj solar adelantado → hora aparente = media + eqt/60
  const apparentHours = meanSolarHours + eqtMin / 60;

  // Normalizar a 0..24
  let h = apparentHours % 24;
  if (h < 0) h += 24;
  return h;
}

/**
 * Calcula el shichen actual (12 等长 fijas) para un instante.
 * Cada shichen = 2 horas solares aparentes.
 * 子 (índice 0) cubre 23:00-1:00 solar aparente.
 *
 * @param {Date} now - Instante UTC
 * @param {number} lon - Longitud (este +)
 * @returns {Object}
 *   - index: 0..11 (índice en BRANCHES)
 *   - branch: objeto BRANCHES
 *   - part: 'chu' (初, primera hora del shichen) | 'zheng' (正, segunda hora)
 *   - ke: 0..99 (floor(hora_solar_aparente / 24 * 100))
 *   - within: 0..1 fracción dentro del shichen actual
 */
export function shichen(now, lon) {
  const solarH = apparentSolarHours(now, lon); // 0..24

  // shichen index: cada uno dura 2 horas. 子 = 23-1 → índice 0.
  // Mapear: 0-1 → 11 (亥), 1-3 → 0 (子), 3-5 → 1 (丑), ..., 21-23 → 10 (戌), 23-24 → 11 (亥)
  // Fórmula: floor((solarH + 1) / 2) % 12
  // solarH=0.5 → (1.5)/2=0.75→floor=0 → 子 ✓
  // solarH=12 → (13)/2=6.5→floor=6 → 午 ✓
  // solarH=23.5 → (24.5)/2=12.25→floor=12→12%12=0 → 子 ✓
  const index = Math.floor((solarH + 1) / 2) % 12;

  const branch = BRANCHES[index];

  // Dentro del shichen: 0..1
  // Inicio del shichen actual en hora solar aparente:
  const shichenStart = (index * 2 - 1 + 24) % 24; // 子 empieza en 23
  const shichenEnd = (shichenStart + 2) % 24;
  let within;
  if (shichenEnd > shichenStart) {
    within = (solarH - shichenStart) / 2;
  } else {
    // Cruza medianoche (solo 子: 23-24 y 0-1)
    if (solarH >= shichenStart) {
      within = (solarH - shichenStart) / 2;
    } else {
      within = (solarH + 24 - shichenStart) / 2;
    }
  }

  // Part: 'chu' (初) = primera hora del shichen (within < 0.5), 'zheng' (正) = segunda hora
  const part = within < 0.5 ? 'chu' : 'zheng';

  // ke: 100 ke por día = floor(hora_solar_aparente / 24 * 100)
  const ke = Math.floor(solarH / 24 * 100);

  return { index, branch, part, ke, within };
}

// ───────────────────────── Geng (vigilias nocturnas) ─────────────────────────
/**
 * Calcula límites hun (puesta + 36 min) y dan (salida mañana - 36 min)
 * para la noche de un día civil dado.
 * Usa salida/puesta con CENTRO del sol en horizonte (cenit 90°).
 *
 * @param {Object} date - {year,month,day} fecha civil local
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {number} offsetMin - Offset zona horaria en minutos
 * @returns {Object} {hun: Date|null, dan: Date|null, sunset: Date|null, sunriseTomorrow: Date|null}
 */
export function gengBounds({ year, month, day }, lat, lon, offsetMin) {
  const dateObj = { year, month, day };

  // Puesta de HOY (cenit 90° = centro del sol en horizonte)
  const sunset = sunTimeUTC(dateObj, lat, lon, 90.0, false, offsetMin);

  // Salida de MAÑANA (cenit 90°)
  const tomorrowDate = new Date(Date.UTC(year, month - 1, day + 1));
  const tomorrowObj = { year: tomorrowDate.getUTCFullYear(), month: tomorrowDate.getUTCMonth() + 1, day: tomorrowDate.getUTCDate() };
  const sunriseTomorrow = sunTimeUTC(tomorrowObj, lat, lon, 90.0, true, offsetMin);

  // hun = puesta + 36 min (2.5 ke = 36 min)
  const hun = sunset ? new Date(sunset.getTime() + 36 * 60 * 1000) : null;
  // dan = salida mañana - 36 min
  const dan = sunriseTomorrow ? new Date(sunriseTomorrow.getTime() - 36 * 60 * 1000) : null;

  return { hun, dan, sunset, sunriseTomorrow };
}

/**
 * Determina la vigilia (geng) actual y el punto (dian) dentro de ella.
 * 5 geng de igual duración entre hun y dan.
 * Cada geng = 5 dian.
 *
 * @param {Date} now - Instante UTC
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA
 * @returns {Object}
 *   - inWatch: true si now está entre hun y dan
 *   - geng: 1..5 (si inWatch)
 *   - dian: 1..5 (si inWatch)
 *   - within: 0..1 fracción dentro del geng actual (si inWatch)
 *   - watchMs: ms por geng (si inWatch)
 *   - hun, dan: Date
 *   - nextHun: Date (próximo hun si no inWatch)
 *   - polar: 'day'|'night' si caso polar (hun/dan null)
 */
export function gengAt(now, lat, lon, timeZone) {
  const lp = localParts(now, timeZone);
  const today = { year: lp.year, month: lp.month, day: lp.day };
  const boundsFor = (k) => { const ymd = addDays(today, k); return gengBounds(ymd, lat, lon, tzOffsetMinutes(timeZone, ymd.year, ymd.month, ymd.day)); };
  const y = boundsFor(-1), t = boundsFor(0);
  const nowMs = now.getTime();
  // La noche de vigilias que contiene a `now`: la de ayer (si aún no llegó su dan) o la de hoy
  let night = null;
  if (y.hun && y.dan && nowMs >= y.hun.getTime() && nowMs < y.dan.getTime()) night = y;
  else if (t.hun && t.dan && nowMs >= t.hun.getTime() && nowMs < t.dan.getTime()) night = t;

  if (!night) {
    if (!t.hun || !t.dan) {
      // Sin puesta o sin salida: día o noche polar según la altura del sol al mediodía
      const off = tzOffsetMinutes(timeZone, today.year, today.month, today.day);
      const noon = solarNoonUTC(today, lon, off);
      const T = julianCentury(julianDay({ year: noon.getUTCFullYear(), month: noon.getUTCMonth() + 1, day: noon.getUTCDate(), hour: noon.getUTCHours(), minute: noon.getUTCMinutes(), second: noon.getUTCSeconds() }));
      const alt = 90 - Math.abs(lat - solarDeclination(T));
      return { polar: alt > 0 ? 'day' : 'night', hun: t.hun, dan: t.dan };
    }
    const nextHun = nowMs < t.hun.getTime() ? t.hun : boundsFor(1).hun;
    return { inWatch: false, nextHun, hun: t.hun, dan: t.dan };
  }
  const hunMs = night.hun.getTime(), danMs = night.dan.getTime();
  const watchMs = (danMs - hunMs) / 5;
  const gengIndex = Math.min(4, Math.floor((nowMs - hunMs) / watchMs));
  const within = (nowMs - (hunMs + gengIndex * watchMs)) / watchMs;
  return { inWatch: true, geng: gengIndex + 1, dian: Math.min(5, Math.floor(within * 5) + 1), within, watchMs, hun: night.hun, dan: night.dan };
}
