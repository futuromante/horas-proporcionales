/**
 * js/civs/hebrew/zone.js — zona horaria de la UBICACIÓN ELEGIDA para las vistas hebreas heredadas.
 *
 * En shaot-zmaniot las vistas usaban la zona del dispositivo (getFullYear/getDate, toLocaleTimeString
 * sin timeZone, getTimezoneOffset). Aquí todas pasan por este módulo: la fecha civil, el desplazamiento
 * y el formateo se calculan con Intl en la zona de la ciudad elegida, como en los demás relojes.
 * setZone(null) vuelve a la zona del dispositivo.
 */
let ZONE = null;

export function setZone(tz) { ZONE = tz || null; }
export function getZone() { return ZONE || Intl.DateTimeFormat().resolvedOptions().timeZone; }

function parts(date, tz = getZone()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    .formatToParts(date).map((x) => [x.type, x.value]));
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour % 24, minute: +p.minute, second: +p.second };
}

/** Fecha civil {year, month, day} de un instante en la zona elegida. */
export function ymdIn(date) { const p = parts(date); return { year: p.year, month: p.month, day: p.day }; }

/** Desplazamiento (min, este positivo) de la zona elegida en una fecha civil (medido al mediodía UTC). */
export function offsetIn(y, m, d) {
  const probe = new Date(Date.UTC(y, m - 1, d, 12));
  const p = parts(probe);
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - probe.getTime()) / 60000);
}

/** Clave «AAAA-MM-DD» de la fecha civil de un instante en la zona elegida. */
export function keyIn(date) { const g = ymdIn(date); return `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`; }

/** Objeto Date «de calendario» (medianoche del dispositivo) con la fecha civil de hoy en la zona elegida. */
export function calendarToday(now = new Date()) { const g = ymdIn(now); return new Date(g.year, g.month - 1, g.day); }

/** Opciones de Intl con la zona elegida. */
export function withZone(opts = {}) { return { ...opts, timeZone: getZone() }; }
