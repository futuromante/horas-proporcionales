/**
 * js/core/moon.js — posición geocéntrica de la Luna (Meeus, 1998, cap. 47).
 *
 * Implementación propia, sin dependencias. Las tablas se generan desde
 * docs/reportes/fuentes/meeus-47-tables.json; los polinomios y términos
 * aditivos se contrastaron con las transcripciones locales de astronomia
 * (MIT) y PyMeeus (LGPL, solo lectura de verificación).
 *
 * Entrada: JDE (día juliano efemérides, tiempo terrestre), no JD en UT.
 * Salida: grados y km; longitud referida al equinoccio medio de la fecha.
 * La estimación de ~10″ citada por terceros es [S]: no se verificó en el libro.
 */

import { julianCentury } from './astro.js';
import { TABLE_47_A, TABLE_47_B } from '../data/meeus47.js';

/** Valor de trabajo configurable del autor para ΔT = TT − UT, en segundos; sin intervalo de validez [F]. */
export const DEFAULT_DELTA_T_S = 69;

const DEG = Math.PI / 180;
const normalize = (deg) => ((deg % 360) + 360) % 360;
const sin = (deg) => Math.sin(deg * DEG);
const cos = (deg) => Math.cos(deg * DEG);
const polynomial = (t, coefficients) => coefficients.reduceRight((sum, c) => sum * t + c, 0);

/**
 * Nutación en longitud, fórmula de baja precisión de Meeus cap. 22.
 * @param {number} jde Día juliano efemérides.
 * @returns {number} Δψ en grados.
 */
export function nutationLon(jde) {
  if (!Number.isFinite(jde)) throw new RangeError('JDE no finito');
  const t = julianCentury(jde);
  const omega = 125.04452 - 1934.136261 * t;
  const sunMeanLon = 280.4665 + 36000.7698 * t;
  const moonMeanLon = 218.3165 + 481267.8813 * t;
  const arcsec = -17.20 * sin(omega)
    - 1.32 * sin(2 * sunMeanLon)
    - 0.23 * sin(2 * moonMeanLon)
    + 0.21 * sin(2 * omega);
  return arcsec / 3600;
}

/**
 * Posición geocéntrica de la Luna según Meeus cap. 47.
 * @param {number} jde Día juliano efemérides (TT).
 * @returns {{lon:number, lat:number, dist:number, lonApparent:number}}
 * lon: λ geométrica [0,360), equinoccio medio de la fecha; lat: β en grados;
 * dist: distancia Tierra–Luna en km; lonApparent: λ + Δψ, normalizada.
 */
export function moonPosition(jde) {
  if (!Number.isFinite(jde)) throw new RangeError('JDE no finito');
  const t = julianCentury(jde);

  // Argumentos fundamentales (grados), transcritos de las fuentes indicadas.
  const lp = polynomial(t, [218.3164477, 481267.88123421, -0.0015786, 1 / 538841, -1 / 65194000]);
  const d = polynomial(t, [297.8501921, 445267.1114034, -0.0018819, 1 / 545868, -1 / 113065000]);
  const m = polynomial(t, [357.5291092, 35999.0502909, -0.0001536, 1 / 24490000]);
  const mp = polynomial(t, [134.9633964, 477198.8675055, 0.0087414, 1 / 69699, -1 / 14712000]);
  const f = polynomial(t, [93.2720950, 483202.0175233, -0.0036539, -1 / 3526000, 1 / 863310000]);
  const a1 = 119.75 + 131.849 * t;
  const a2 = 53.09 + 479264.290 * t;
  const a3 = 313.45 + 481266.484 * t;
  const e = polynomial(t, [1, -0.002516, -0.0000074]);

  let sigmaL = 3958 * sin(a1) + 1962 * sin(lp - f) + 318 * sin(a2);
  let sigmaR = 0;
  for (const [cd, cm, cmp, cf, coeffL, coeffR] of TABLE_47_A) {
    const argument = cd * d + cm * m + cmp * mp + cf * f;
    const eFactor = cm === 0 ? 1 : Math.abs(cm) === 1 ? e : e * e;
    sigmaL += coeffL * eFactor * sin(argument);
    sigmaR += coeffR * eFactor * cos(argument);
  }

  let sigmaB = -2235 * sin(lp) + 382 * sin(a3)
    + 175 * sin(a1 - f) + 175 * sin(a1 + f)
    + 127 * sin(lp - mp) - 115 * sin(lp + mp);
  for (const [cd, cm, cmp, cf, coeffB] of TABLE_47_B) {
    const argument = cd * d + cm * m + cmp * mp + cf * f;
    const eFactor = cm === 0 ? 1 : Math.abs(cm) === 1 ? e : e * e;
    sigmaB += coeffB * eFactor * sin(argument);
  }

  const lon = normalize(lp + sigmaL * 1e-6);
  return {
    lon,
    lat: sigmaB * 1e-6,
    dist: 385000.56 + sigmaR * 1e-3,
    lonApparent: normalize(lon + nutationLon(jde)),
  };
}
