/**
 * js/core/hindu.js — reloj hindú: unidades fijas y repartos proporcionales del día.
 *
 * Dos capas (informe §2.2):
 *  (a) unidades de medida FIJAS [F]: 1 nāḍī/ghaṭikā = 24 min;
 *      1 muhūrta = 2 ghaṭikā = 48 min = 1/30 del día completo (30 muhūrtas = 24 h).
 *      La subdivisión en 60 vināḍī (24 s) proviene de Burgess [S], fuera de la bibliografía.
 *  (b) repartos proporcionales del día de luz y de la noche: 4 yamas + 4 yamas
 *      (¼ de cada período) y octavos (Rahu Kalam, Yamaganda, Gulika, Choghadiya).
 * Lo que varía con la estación es CUÁNTAS unidades fijas caben en el día de luz
 * (Arthaśāstra 2.20: 15 muhūrtas en el equinoccio, de 12 a 18 en el año;
 * Vedāṅga-jyotiṣa: 12 + 2n/61 muhūrtas).
 *
 * Límites: salida y puesta VISIBLES con cenit 90.833° (refracción 34′ +
 * semidiámetro 16′ ≈ 50′). El IMD usa otro criterio: limbo superior con
 * 31′ de refracción + 16′ de semidiámetro = 47′ bajo el horizonte. Esta app
 * usa el oficial (90.833°); la diferencia es del orden de segundos a un minuto.
 *
 * Convenciones: longitud ESTE positiva; offsetMin en minutos respecto a UTC.
 * No hay DOM, ni red, ni dependencias: reutiliza astro.js, temporal.js y time.js.
 */

import { sunTimeUTC } from './astro.js';
import { cycleAt, unequalUnit, unitMs } from './temporal.js';
import { tzOffsetMinutes } from './time.js';

/** 1 nāḍī/ghaṭikā = 24 min [F]; antes se contaban 60 vināḍī por ghaṭikā [S, Burgess]. */
export const GHATIKA_MS = 24 * 60000;
/** 1 muhūrta = 2 ghaṭikā = 48 min; 30 muhūrtas = el día completo. */
export const MUHURTA_MS = 48 * 60000;

// ───────────────────────── Límites del día hindú ─────────────────────────
/**
 * boundsFn para cycleAt: salida visible → puesta visible (cenit 90.833°).
 * @param {Object} ymd - {year, month, day} fecha civil local
 * @param {number} lat - Latitud (norte +)
 * @param {number} lon - Longitud (este +)
 * @param {number} offsetMin - Offset zona horaria en minutos (UTC+ = positivo)
 * @returns {Object} {start: Date|null, end: Date|null} en UTC
 */
export function hinduBounds(ymd, lat, lon, offsetMin) {
  const start = sunTimeUTC(ymd, lat, lon, 90.833, true, offsetMin);
  const end = sunTimeUTC(ymd, lat, lon, 90.833, false, offsetMin);
  return { start, end };
}

// ───────────────────────── Largo del día en unidades fijas ─────────────────────────
/**
 * Convierte el intervalo de luz en unidades fijas (números con decimales).
 * @param {Date} start - Salida del sol
 * @param {Date} end - Puesta del sol
 * @returns {Object} {ms, muhurtas, ghatikas, nightMuhurtas: 30 − muhurtas}
 */
export function dayLengthUnits(start, end) {
  if (!start || !end || end <= start) return { ms: null, muhurtas: null, ghatikas: null, nightMuhurtas: null };
  const ms = end.getTime() - start.getTime();
  const muhurtas = ms / MUHURTA_MS;
  return { ms, muhurtas, ghatikas: ms / GHATIKA_MS, nightMuhurtas: 30 - muhurtas };
}

/**
 * Día en muhūrtas según el Vedāṅga-jyotiṣa (vv. 7/8 y 22/40):
 * 12 + 2n/61 para n = 0..183 días desde el solsticio de invierno, y simétrico
 * 18 − 2(n−183)/61 para n = 183..366 (año de 366 días).
 * Mandadi et al. (2025) la sitúan en latitudes ~27‑29° N; fuera de ellas no se aplica.
 * @param {number} n - Días desde el solsticio de invierno (0..366)
 * @returns {number} Muhūrtas de día (12..18)
 */
export function vedangaDayMuhurtas(n) {
  const d = Math.max(0, Math.min(366, n));
  return d <= 183 ? 12 + (2 * d) / 61 : 18 - (2 * (d - 183)) / 61;
}

// ───────────────────────── Ghaṭikā desde la salida del sol ─────────────────────────
/**
 * Cuenta unidades FIJAS desde la última salida del sol: ghaṭikā (24 min) y
 * vighatika (0..59, sexagésima parte del ghaṭikā; el nombre vināḍī y la cifra
 * de 24 s son de Burgess [S], no un hecho [F]).
 * @param {Date} now - Instante UTC
 * @param {Date} sunrise - Salida del sol anterior (UTC)
 * @returns {Object} {ghatika: entero ≥ 0, vighatika: 0..59}
 */
export function ghatikaSinceSunrise(now, sunrise) {
  if (!sunrise) return { ghatika: 0, vighatika: 0 };
  const ms = Math.max(0, now.getTime() - sunrise.getTime());
  const ghatika = Math.floor(ms / GHATIKA_MS);
  const vighatika = Math.floor((ms % GHATIKA_MS) / (GHATIKA_MS / 60));
  return { ghatika, vighatika };
}

// ───────────────────────── Octavos del día de luz ─────────────────────────
// Índice 0 = domingo; valor = el octavo del día de luz (1..8) según la tabla
// de sitios de panchang recogida en el informe §2.2. Rahu Kalam no aparece en
// los textos clásicos revisados: es tradición popular reciente.
export const RAHU = [8, 2, 7, 5, 6, 4, 3];
export const YAMAGANDA = [5, 4, 3, 2, 1, 7, 6];
export const GULIKA = [7, 6, 5, 4, 3, 2, 1];

/**
 * k-ésimo octavo (1..8) del día de luz.
 * @param {Date} start - Salida del sol
 * @param {Date} end - Puesta del sol
 * @param {number} k - Octavo (1..8)
 * @returns {Object} {start: Date, end: Date} (o nulos si no hay día)
 */
export function octave(start, end, k) {
  if (!start || !end || end <= start) return { start: null, end: null };
  const i = Math.max(1, Math.min(8, k)) - 1;
  const u = (end.getTime() - start.getTime()) / 8;
  return { start: new Date(start.getTime() + i * u), end: new Date(start.getTime() + (i + 1) * u) };
}

// ───────────────────────── Hora hindú (reloj) ─────────────────────────
/**
 * Calcula el yama y el vāra para un instante.
 * El vāra cambia en la SALIDA DEL SOL: se toma el día civil que devuelve
 * cycleAt (el día anterior si es de noche antes del amanecer; el día mismo
 * si ya salió el sol, aunque sea de noche após la puesta).
 *
 * @param {Date} now - Instante UTC
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud (este +)
 * @param {string} timeZone - Zona horaria IANA
 * @returns {Object} {polar?} o {isDay, yama (1..4), fraction, periodStart,
 *   periodEnd, unitMs (ms por yama), vara (0..6, 0=domingo),
 *   ghatika, vighatika (desde la última salida), civilDate}
 */
export function hinduTime(now, lat, lon, timeZone) {
  const c = cycleAt(now, lat, lon, timeZone, hinduBounds);
  if (c.polar) return { polar: c.polar };

  const { isDay, fraction, periodStart, periodEnd, civilDate } = c;
  const { index: yama } = unequalUnit(fraction, 4);
  const offsetMin = tzOffsetMinutes(timeZone, civilDate.year, civilDate.month, civilDate.day);
  const sunrise = hinduBounds(civilDate, lat, lon, offsetMin).start;
  const { ghatika, vighatika } = ghatikaSinceSunrise(now, sunrise);
  const vara = new Date(Date.UTC(civilDate.year, civilDate.month - 1, civilDate.day)).getUTCDay();

  return {
    isDay,
    yama,
    fraction,
    periodStart,
    periodEnd,
    unitMs: unitMs(periodStart, periodEnd, 4),
    vara,
    ghatika,
    vighatika,
    civilDate,
  };
}
