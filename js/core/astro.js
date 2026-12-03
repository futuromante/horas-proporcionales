/**
 * js/core/astro.js
 * Funciones astronómicas puras basadas en el algoritmo solar de NOAA
 * y en Jean Meeus, "Astronomical Algorithms", 2.ª ed. (1998).
 *
 * Convenciones:
 * - Longitud: ESTE POSITIVO (como en NOAA y Meeus). Oeste es negativo.
 * - Latitud: norte positivo, sur negativo.
 * - Las fechas de entrada son objetos {year, month, day} en el calendario civil
 *   local del lugar (con su zona horaria). La función sunTimeUTC recibe además
 *   el offset en minutos de esa zona horaria para convertir a UTC correctamente.
 * - Todas las funciones son puras (sin efectos secundarios, deterministas).
 * - Los ángulos se expresan en GRADOS salvo que se indique explícitamente radianes.
 * - El Día Juliano (JD) cuenta días desde el 1 de enero 4713 a.C. a las 12:00 UT.
 */

/**
 * Convierte una fecha civil (año, mes, día, hora, minuto, segundo) a Día Juliano.
 * Fórmula de Meeus cap. 7 (p. 60-61), válida para fechas gregorianas (después de 1582-10-15).
 *
 * @param {Object} date - {year, month, day, hour=0, minute=0, second=0, millisecond=0}
 * @returns {number} Día Juliano (puede ser fraccionario)
 */
export function julianDay({ year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0 }) {
  // Ajuste para meses de enero y febrero (Meeus trata el año como empezando en marzo)
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4); // Corrección gregoriana

  // Fórmula completa (Meeus 7.1)
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;

  // Añadir fracción del día (hora UTC)
  const dayFraction = (hour + minute / 60 + second / 3600 + millisecond / 3_600_000) / 24;
  return jd + dayFraction;
}

/**
 * Calcula el siglo juliano T a partir del Día Juliano.
 * T = (JD - 2451545.0) / 36525
 * 2451545.0 = JD de J2000.0 (1 de enero 2000, 12:00 UT)
 * Meeus cap. 21 (p. 163), NOAA Solar Calculator.
 *
 * @param {number} jd - Día Juliano
 * @returns {number} Siglos julianos desde J2000.0
 */
export function julianCentury(jd) {
  return (jd - 2451545.0) / 36525.0;
}

/**
 * Longitud media geométrica del Sol (L0), en grados.
 * Meeus cap. 25 (p. 163), ecuación 25.2.
 * L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T^2
 * Se reduce al rango [0, 360).
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Longitud media en grados [0, 360)
 */
export function geomMeanLongSun(T) {
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  return normalizeAngle(L0);
}

/**
 * Anomalía media del Sol (M), en grados.
 * Meeus cap. 25, ecuación 25.3.
 * M = 357.52911 + 35999.05029 * T - 0.0001537 * T^2
 * Se reduce al rango [0, 360).
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Anomalía media en grados [0, 360)
 */
export function geomMeanAnomalySun(T) {
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  return normalizeAngle(M);
}

/**
 * Excentricidad de la órbita terrestre (e).
 * Meeus cap. 25, ecuación 25.4.
 * e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T^2
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Excentricidad (adimensional)
 */
export function eccentricityEarthOrbit(T) {
  return 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
}

/**
 * Ecuación del centro del Sol (C), en grados.
 * Diferencia entre la anomalía verdadera y la media debido a la excentricidad.
 * Meeus cap. 25, ecuación 25.5 (desarrollo en serie).
 * C = (1.914602 - 0.004817*T - 0.000014*T^2) * sin(M)
 *   + (0.019993 - 0.000101*T) * sin(2M)
 *   + 0.000289 * sin(3M)
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @param {number} M - Anomalía media en grados
 * @returns {number} Ecuación del centro en grados
 */
export function sunEqOfCenter(T, M) {
  const Mrad = degToRad(M);
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad)
          + 0.000289 * Math.sin(3 * Mrad);
  return C;
}

/**
 * Longitud verdadera del Sol (L_true), en grados.
 * L_true = L0 + C (longitud media + ecuación del centro)
 * Meeus cap. 25. Se reduce a [0, 360).
 *
 * @param {number} L0 - Longitud media en grados
 * @param {number} C - Ecuación del centro en grados
 * @returns {number} Longitud verdadera en grados [0, 360)
 */
export function sunTrueLong(L0, C) {
  return normalizeAngle(L0 + C);
}

/**
 * Longitud aparente del Sol (L_app), en grados.
 * Corrección por nutación y aberración.
 * Meeus cap. 25, p. 164-165.
 * L_app = L_true - 0.00569 - 0.00478 * sin(Ω)
 * donde Ω = 125.04 - 1934.136 * T (longitud media del nodo ascendente de la Luna)
 *
 * @param {number} L_true - Longitud verdadera en grados
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Longitud aparente en grados [0, 360)
 */
export function sunApparentLong(L_true, T) {
  const Omega = 125.04 - 1934.136 * T;
  const lambda = L_true - 0.00569 - 0.00478 * Math.sin(degToRad(Omega));
  return normalizeAngle(lambda);
}

/**
 * Oblicuidad media de la eclíptica (ε0), en grados.
 * Meeus cap. 22, ecuación 22.2 (fórmula de Laskar 1986).
 * ε0 = 23.43929111 - 46.8150*T/3600 - 0.00059*T^2/3600 + 0.001813*T^3/3600
 * (T en siglos, resultado en grados)
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Oblicuidad media en grados
 */
export function meanObliquityOfEcliptic(T) {
  // Coeficientes en segundos de arco, convertidos a grados
  const epsilon0 = 23.43929111
    - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600.0;
  return epsilon0;
}

/**
 * Oblicuidad corregida (ε), en grados.
 * Incluye la nutación en oblicuidad (Δε).
 * Meeus cap. 22, p. 147.
 * ε = ε0 + Δε
 * Δε = 0.00256 * cos(Ω)  (aproximación; Ω en grados)
 *
 * @param {number} epsilon0 - Oblicuidad media en grados
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Oblicuidad corregida en grados
 */
export function obliquityCorrection(epsilon0, T) {
  const Omega = 125.04 - 1934.136 * T;
  const deltaEpsilon = 0.00256 * Math.cos(degToRad(Omega));
  return epsilon0 + deltaEpsilon;
}

/**
 * Declinación solar (δ), en grados.
 * Meeus cap. 25, p. 165.
 * sin(δ) = sin(ε) * sin(λ_app)
 * donde ε = oblicuidad corregida, λ_app = longitud aparente del Sol.
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Declinación solar en grados [-90, 90]
 */
export function solarDeclination(T) {
  const epsilon0 = meanObliquityOfEcliptic(T);
  const epsilon = obliquityCorrection(epsilon0, T);
  const L0 = geomMeanLongSun(T);
  const M = geomMeanAnomalySun(T);
  const C = sunEqOfCenter(T, M);
  const L_true = sunTrueLong(L0, C);
  const L_app = sunApparentLong(L_true, T);

  const sinDelta = Math.sin(degToRad(epsilon)) * Math.sin(degToRad(L_app));
  const delta = radToDeg(Math.asin(sinDelta));
  return delta;
}

/**
 * Ecuación del tiempo (EqT), en MINUTOS.
 * Diferencia entre el tiempo solar aparente y el tiempo solar medio.
 * Meeus cap. 28, p. 192-193. NOAA Solar Calculator usa formulación equivalente.
 * EqT = 4 * (L0 - 0.0057183 - α + Δψ * cos(ε))  [en minutos de tiempo]
 * donde α = ascensión recta del Sol, Δψ = nutación en longitud.
 * Formulación simplificada de NOAA (equivalente numéricamente):
 * EqT = (L0 - RA) * 4  (en minutos), donde RA es la ascensión recta en grados.
 *
 * @param {number} T - Siglos julianos desde J2000.0
 * @returns {number} Ecuación del tiempo en minutos (positivo = reloj solar adelantado)
 */
export function equationOfTime(T) {
  const epsilon0 = meanObliquityOfEcliptic(T);
  const epsilon = obliquityCorrection(epsilon0, T);
  const L0 = geomMeanLongSun(T);
  const M = geomMeanAnomalySun(T);
  const C = sunEqOfCenter(T, M);
  const L_true = sunTrueLong(L0, C);
  const L_app = sunApparentLong(L_true, T);

  // Ascensión recta del Sol (α) en grados
  // tan(α) = cos(ε) * tan(λ_app)
  const tanAlpha = Math.cos(degToRad(epsilon)) * Math.tan(degToRad(L_app));
  let alpha = radToDeg(Math.atan(tanAlpha));

  // Ajustar cuadrante de α para que coincida con λ_app (Meeus p. 165)
  const L_app_quad = Math.floor(L_app / 90) * 90;
  const alpha_quad = Math.floor(alpha / 90) * 90;
  alpha += (L_app_quad - alpha_quad);

  // Ecuación del tiempo en minutos de tiempo
  // 1 grado = 4 minutos de tiempo
  let eqt = (L0 - 0.0057183 - alpha) * 4.0;

  // Asegurar rango razonable (aprox. ±20 min)
  if (eqt > 20) eqt -= 1440;
  if (eqt < -20) eqt += 1440;

  return eqt;
}

/**
 * Ángulo horario (H) del Sol para un cenit dado, en grados.
 * Fórmula fundamental de la astronomía esférica (Meeus cap. 13, p. 92):
 * cos(H) = (cos(zenith) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl))
 *
 * Si |cos(H)| > 1, el Sol nunca alcanza ese cenit en esa latitud/fecha
 * (caso polar: sol de medianoche o noche polar). Devolvemos NaN.
 *
 * @param {number} lat - Latitud en grados (norte positivo)
 * @param {number} decl - Declinación solar en grados
 * @param {number} zenith - Ángulo cenital en grados (90° = horizonte geométrico)
 * @returns {number} Ángulo horario en grados [0, 180], o NaN si no hay solución
 */
export function hourAngle(lat, decl, zenith) {
  const latRad = degToRad(lat);
  const declRad = degToRad(decl);
  const zenithRad = degToRad(zenith);

  const cosH = (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(declRad))
             / (Math.cos(latRad) * Math.cos(declRad));

  if (cosH < -1 || cosH > 1) {
    return NaN; // Caso polar: el sol no alcanza ese cenit
  }

  const H = radToDeg(Math.acos(cosH)); // [0, 180]
  return H;
}

/**
 * Calcula el instante UTC (objeto Date) en que el centro del Sol pasa por un
 * cenit dado (salida/puesta/alot/tzet) para una fecha civil local dada.
 *
 * Algoritmo iterativo basado en NOAA / Meeus (Astronomical Algorithms cap. 25).
 * Fórmula directa en UTC (longitud ESTE positiva):
 *   UT_event_min_from_UT_midnight = 720 ∓ 4*H - EqT - 4*lon
 *   donde H = ángulo horario en grados, EqT = ecuación del tiempo en minutos,
 *         lon = longitud en grados (ESTE +), signo superior para salida.
 *
 * Como usamos jdUTMidnight = medianoche local en UT (que está a -offsetMin minutos
 * de la medianoche UT), los minutos desde jdUTMidnight son:
 *   utEventMin_from_jdUTMidnight = 720 ∓ 4*H - EqT - 4*lon + offsetMin
 *
 * Convención de fecha: la fecha civil {year, month, day} + offsetMin define el
 * día local (medianoche a medianoche en esa zona horaria). La función devuelve
 * el evento (salida o puesta) que ocurre en ese día civil.
 *
 * @param {Object} date - {year, month, day} fecha civil local
 * @param {number} lat - Latitud en grados (norte +)
 * @param {number} lon - Longitud en grados (ESTE +, oeste -)
 * @param {number} zenithDeg - Ángulo cenital en grados (ej. 90.833 para salida/puesta oficial)
 * @param {boolean} rising - true = salida (antes del mediodía), false = puesta (después)
 * @param {number} offsetMin - Offset de la zona horaria local en minutos (UTC+ = positivo)
 * @returns {Date|null} Instante UTC como Date, o null si no ocurre (polar)
 */
export function sunTimeUTC({ year, month, day }, lat, lon, zenithDeg, rising, offsetMin) {
  // JD de la medianoche local (00:00 hora civil) del día dado
  const jdLocalMidnight = julianDay({ year, month, day, hour: 0, minute: 0, second: 0 });
  // Convertir a UT: medianoche local = UT - offsetMin/1440 días
  const jdUTMidnight = jdLocalMidnight - offsetMin / 1440.0;

  // Aproximación inicial: mediodía UT ~ 0.5 días después de medianoche UT
  let T = julianCentury(jdUTMidnight + 0.5);

  // Iteración (2 veces como NOAA/KosherJava)
  for (let iter = 0; iter < 2; iter++) {
    const decl = solarDeclination(T);
    const eqt = equationOfTime(T); // minutos
    const H = hourAngle(lat, decl, zenithDeg);

    if (isNaN(H)) {
      return null; // Caso polar
    }

    // Minutos desde jdUTMidnight (medianoche local en UT)
    // rising: 720 - 4*H - eqt - 4*lon + offsetMin
    // setting: 720 + 4*H - eqt - 4*lon + offsetMin
    const H_min = H * 4.0;
    const utEventMin = 720.0 - (rising ? H_min : -H_min) - eqt - 4.0 * lon + offsetMin;

    // JD del evento en UT
    const jdEvent = jdUTMidnight + utEventMin / 1440.0;

    // Recalcular T para la siguiente iteración
    T = julianCentury(jdEvent);
  }

  // Cálculo final con T refinado
  const decl = solarDeclination(T);
  const eqt = equationOfTime(T);
  const H = hourAngle(lat, decl, zenithDeg);

  if (isNaN(H)) {
    return null;
  }

  const H_min = H * 4.0;
  const utEventMin = 720.0 - (rising ? H_min : -H_min) - eqt - 4.0 * lon + offsetMin;
  const jdEvent = jdUTMidnight + utEventMin / 1440.0;

  return jdToDate(jdEvent);
}

/**
 * Calcula el mediodía solar (tránsito superior) en UTC para una fecha civil local.
 * Fórmula directa en UTC (longitud ESTE positiva):
 *   UT_noon_min_from_UT_midnight = 720 - EqT - 4*lon
 *   Minutos desde jdUTMidnight (medianoche local en UT) = 720 - EqT - 4*lon + offsetMin
 *
 * @param {Object} date - {year, month, day} fecha civil local
 * @param {number} lon - Longitud en grados (ESTE +)
 * @param {number} offsetMin - Offset de zona horaria en minutos
 * @returns {Date} Instante UTC del mediodía solar
 */
export function solarNoonUTC({ year, month, day }, lon, offsetMin) {
  // JD de la medianoche local (00:00 hora civil) del día dado
  const jdLocalMidnight = julianDay({ year, month, day, hour: 0, minute: 0, second: 0 });
  const jdUTMidnight = jdLocalMidnight - offsetMin / 1440.0;

  // Aproximación inicial
  let T = julianCentury(jdUTMidnight + 0.5);

  // Iterar para refinar EqT
  for (let i = 0; i < 2; i++) {
    const eqt = equationOfTime(T); // minutos
    // Minutos desde jdUTMidnight
    const utNoonMin = 720.0 - eqt - 4.0 * lon + offsetMin;
    const jdNoon = jdUTMidnight + utNoonMin / 1440.0;
    T = julianCentury(jdNoon);
  }

  const eqt = equationOfTime(T);
  const utNoonMin = 720.0 - eqt - 4.0 * lon + offsetMin;
  const jdNoon = jdUTMidnight + utNoonMin / 1440.0;

  return jdToDate(jdNoon);
}

/**
 * Convierte un Día Juliano a objeto Date (UTC).
 * Meeus cap. 7, inverso de julianDay.
 *
 * @param {number} jd - Día Juliano
 * @returns {Date} Fecha UTC
 */
function jdToDate(jd) {
  // Algoritmo de Meeus p. 63 (para JD >= 2299161, i.e. gregoriano)
  const jdAdj = jd + 0.5;
  const Z = Math.floor(jdAdj);
  const F = jdAdj - Z;

  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);

  const day = B - D - Math.floor(30.6001 * E) + F;
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;

  // Extraer hora, minuto, segundo, milisegundo de la parte fraccionaria
  const dayInt = Math.floor(day);
  const fracDay = day - dayInt;
  const hour = Math.floor(fracDay * 24);
  const minute = Math.floor((fracDay * 24 - hour) * 60);
  const second = Math.floor(((fracDay * 24 - hour) * 60 - minute) * 60);
  const millisecond = Math.round((((fracDay * 24 - hour) * 60 - minute) * 60 - second) * 1000);

  return new Date(Date.UTC(year, month - 1, dayInt, hour, minute, second, millisecond));
}

/**
 * Convierte grados a radianes.
 * @param {number} deg - Ángulo en grados
 * @returns {number} Ángulo en radianes
 */
function degToRad(deg) {
  return deg * Math.PI / 180.0;
}

/**
 * Convierte radianes a grados.
 * @param {number} rad - Ángulo en radianes
 * @returns {number} Ángulo en grados
 */
function radToDeg(rad) {
  return rad * 180.0 / Math.PI;
}

/**
 * Normaliza un ángulo al rango [0, 360) grados.
 * @param {number} angle - Ángulo en grados
 * @returns {number} Ángulo normalizado [0, 360)
 */
function normalizeAngle(angle) {
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

/**
 * Constantes de cenit (ángulo cenital = 90° + depresión).
 * Depresión = grados por debajo del horizonte geométrico.
 * - Geométrico: 90.0° (centro del sol en el horizonte matemático)
 * - Oficial (sunrise/sunset civil): 90.833° (depresión 0.833° = 34' refracción + 16' semidiámetro)
 * - Alot HaShachar 16.1°: 106.1° (opinión común para alba halájica)
 * - Tzet HaKojavim 8.5°: 98.5° (3 estrellas medianas, opinión común)
 * - 19.8°: 109.8° (opinión para alot MGA según algunos)
 * - 11.5°: 101.5° (Misheyakir - "reconocer a un amigo", Tfilín)
 * - 7.083°: 97.083° (7° 5' = tzet según Baal HaTania / algunos)
 */
export const ZENITH_GEOMETRIC = 90.0;
export const ZENITH_OFFICIAL = 90.833;
export const ZENITH_16_1 = 106.1;
export const ZENITH_8_5 = 98.5;
export const ZENITH_19_8 = 109.8;
export const ZENITH_11_5 = 101.5;
export const ZENITH_7_083 = 97.083;