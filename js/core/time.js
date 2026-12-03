/**
 * js/core/time.js
 * Utilidades de zona horaria y calendario gregoriano puras.
 * Sin dependencias externas, solo Intl (Node 24+).
 *
 * Convenciones:
 * - offsetMin: minutos respecto a UTC (UTC+ = positivo). Ej: UTC-3 = -180.
 * - Longitud: ESTE positivo (consistente con astro.js).
 * - Todas las funciones son puras.
 */

/**
 * Obtiene el offset en minutos de una zona horaria IANA para una fecha civil dada.
 * Usa Intl.DateTimeFormat con timeZoneName:'shortOffset' al mediodía local
 * para evitar ambigüedades en transiciones de horario de verano.
 *
 * @param {string} timeZone - Zona horaria IANA (ej. "America/Argentina/Buenos_Aires")
 * @param {number} year - Año (ej. 2027)
 * @param {number} month - Mes 1-12
 * @param {number} day - Día 1-31
 * @returns {number} Offset en minutos (UTC+ = positivo). Fallback: -new Date().getTimezoneOffset()
 */
export function tzOffsetMinutes(timeZone, year, month, day) {
  // Mediodía UTC de esa fecha: lejos de los cambios de horario (que ocurren de madrugada local)
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  try {
    const p = localParts(date, timeZone);
    const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return Math.round((asUTC - date.getTime()) / 60000);
  } catch (_) {
    return -date.getTimezoneOffset();
  }
}

/**
 * Descompone un Date UTC en partes de fecha/hora en una zona horaria dada.
 * Usa Intl.DateTimeFormat con hourCycle 'h23' (0-23).
 *
 * @param {Date} date - Instante UTC
 * @param {string} timeZone - Zona horaria IANA
 * @returns {Object} {year, month, day, hour, minute, second} en esa zona
 */
export function localParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    hourCycle: 'h23'
  });
  const parts = fmt.formatToParts(date);
  const get = type => parseInt(parts.find(p => p.type === type)?.value || '0', 10);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second')
  };
}

/**
 * Suma o resta días a una fecha civil gregoriana (año, mes, día).
 * Usa Date.UTC para aritmética de calendario correcta (años bisiestos, fin de mes).
 *
 * @param {Object} ymd - {year, month, day}
 * @param {number} n - Días a sumar (puede ser negativo)
 * @returns {Object} {year, month, day} resultado
 */
export function addDays({ year, month, day }, n) {
  // Date.UTC acepta desbordes de mes/día y normaliza automáticamente
  const ms = Date.UTC(year, month - 1, day) + n * 86400000;
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate()
  };
}

/**
 * Convierte partes locales {year,month,day,hour,minute,second} + offsetMin a Date UTC.
 * Útil para crear instantes a partir de hora local conocida.
 *
 * @param {Object} parts - {year, month, day, hour=0, minute=0, second=0}
 * @param {number} offsetMin - Offset de la zona en minutos (UTC+ = positivo)
 * @returns {Date} Instante UTC
 */
export function localToUTC({ year, month, day, hour = 0, minute = 0, second = 0 }, offsetMin) {
  // La hora local = UTC + offsetMin/60 horas
  // UTC = hora local - offsetMin minutos
  const utcMs = Date.UTC(year, month - 1, day, hour, minute - offsetMin, second);
  return new Date(utcMs);
}

/**
 * Convierte un Date UTC a hora local "naive" (sin DST, solo offset fijo).
 * Devuelve {hour, minute, second} en esa zona.
 *
 * @param {Date} date - Instante UTC
 * @param {number} offsetMin - Offset en minutos (UTC+ = positivo)
 * @returns {Object} {hour, minute, second}
 */
export function utcToLocalNaive(date, offsetMin) {
  const ms = date.getTime() + offsetMin * 60000;
  const d = new Date(ms);
  return {
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds()
  };
}