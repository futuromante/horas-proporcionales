/**
 * js/i18n/ui.js — textos de la interfaz común (es, en, he).
 * Los textos largos (Bienvenida, Aprender, Museo) viven en js/content/.
 * Uso: import { t, setLang } from './i18n/ui.js'; t('nav.compare').
 */
export const LANGS = ['es', 'en', 'he'];

export const UI = {
  es: {
    appTitle: 'Horas proporcionales',
    appSubtitle: 'La hora a la medida de la luz',
    skip: 'Saltar al contenido',
    nav: { welcome: 'Bienvenida', compare: 'Comparar', hebrew: 'Hebreo', roman: 'Romano', canonical: 'Griego y monástico', japanese: 'Japonés', islamic: 'Islámico', chinese: 'Chino', indian: 'Indias', maya: 'Maya', bibliography: 'Bibliografía', settings: 'Ajustes' },
    sec: { clock: 'Reloj', learn: 'Aprender', museum: 'Museo', zmanim: 'Zmanim', shabbat: 'Shabat', calendar: 'Calendario', prayers: 'Oraciones', date: 'Fecha romana', mayadate: 'Fechas', hindu: 'Hindú', sikh: 'Sikh', panchanga: 'Panchanga', offices: 'Horas canónicas' },
    lang: 'Idioma', theme: 'Tema', themeAuto: 'Automático', themeLight: 'Claro', themeDark: 'Oscuro',
    loc: {
      title: 'Ubicación', gps: 'Usar mi ubicación (GPS)', search: 'Buscar ciudad', searchPh: 'Escribí una ciudad…',
      approx: 'aproximada por la zona horaria', manual: 'Coordenadas manuales', lat: 'Latitud', lon: 'Longitud', apply: 'Aplicar',
      privacy: 'La ubicación se guarda solo en este dispositivo y nunca se envía a ningún servidor.',
      provisional: 'provisoria: elegí una ciudad',
      howto: 'Cómo se elige la ubicación: primero el GPS del navegador (una sola vez); si no está o lo negás, la ciudad de referencia de la zona horaria del sistema; si esa zona es genérica (UTC, Etc/GMT…), la app no adivina y te pide elegir una ciudad. Lo que elijas acá queda guardado en este dispositivo y se usa siempre, también para la hora civil de todos los relojes.',
      generic: 'No sabemos dónde estás: el dispositivo informa una zona horaria genérica (como UTC) y no hay GPS. Mostramos Greenwich de forma provisoria; elegí tu ciudad en Ajustes y la recordaremos.',
      denied: 'No se pudo obtener la ubicación del GPS; usamos una aproximación por la zona horaria del sistema. Podés elegir tu ciudad en Ajustes.',
      tz: 'Zona horaria del sistema', change: 'cambiar',
    },
    civil: 'Hora civil', now: 'Ahora', day: 'Día', night: 'Noche', hourLen: 'Una hora de este período dura', dayLen: 'Día de luz', nightLen: 'noche',
    polarDay: 'Hoy el sol no se pone en esta latitud (día polar): no hay división del día en horas proporcionales.',
    polarNight: 'Hoy el sol no sale en esta latitud (noche polar): no hay día que dividir.',
    noDepression: 'Hoy el sol no baja lo suficiente bajo el horizonte para marcar este límite en esta latitud.',
    compare: {
      title: 'Todos los relojes, ahora mismo',
      intro: 'Cada anillo muestra cómo una civilización repartía este mismo día civil de 24 horas. La aguja marca el instante presente; los cortes de cada anillo son sus horas, que se estiran o se encogen con la luz del lugar.',
      ringNote: 'Mediodía civil arriba, medianoche abajo. Los colores claros son el día de cada sistema; los oscuros, su noche.',
      reading: 'Lectura', open: 'Abrir',
    },
    footer: 'Sin rastreo, sin cuentas, sin publicidad. Tu ubicación nunca sale de este dispositivo. Horarios calculados: para la práctica religiosa, consultá a tu comunidad.',
    error: 'Error al mostrar esta sección',
    dur: (h, m, s) => `${h ? h + ' h ' : ''}${m} min${s !== undefined ? ' ' + s + ' s' : ''}`,
  },
  en: {
    appTitle: 'Proportional Hours',
    appSubtitle: 'Time measured by daylight',
    skip: 'Skip to content',
    nav: { welcome: 'Welcome', compare: 'Compare', hebrew: 'Hebrew', roman: 'Roman', canonical: 'Greek & monastic', japanese: 'Japanese', islamic: 'Islamic', chinese: 'Chinese', indian: 'Indian', maya: 'Maya', bibliography: 'Bibliography', settings: 'Settings' },
    sec: { clock: 'Clock', learn: 'Learn', museum: 'Museum', zmanim: 'Zmanim', shabbat: 'Shabbat', calendar: 'Calendar', prayers: 'Prayers', date: 'Roman date', mayadate: 'Dates', hindu: 'Hindu', sikh: 'Sikh', panchanga: 'Panchanga', offices: 'Canonical hours' },
    lang: 'Language', theme: 'Theme', themeAuto: 'Automatic', themeLight: 'Light', themeDark: 'Dark',
    loc: {
      title: 'Location', gps: 'Use my location (GPS)', search: 'Search city', searchPh: 'Type a city…',
      approx: 'approximated from the time zone', manual: 'Manual coordinates', lat: 'Latitude', lon: 'Longitude', apply: 'Apply',
      privacy: 'Your location is stored only on this device and is never sent to any server.',
      provisional: 'provisional: pick a city',
      howto: 'How the location is chosen: first the browser GPS (asked once); if it is unavailable or denied, the reference city of the system time zone; if that zone is generic (UTC, Etc/GMT…), the app does not guess and asks you to pick a city. Whatever you choose here is saved on this device and always used, including for the civil time of every clock.',
      generic: 'We don’t know where you are: the device reports a generic time zone (such as UTC) and there is no GPS. Greenwich is shown provisionally; pick your city in Settings and we’ll remember it.',
      denied: 'GPS location unavailable; we are using an approximation from the system time zone. You can pick your city in Settings.',
      tz: 'System time zone', change: 'change',
    },
    civil: 'Civil time', now: 'Now', day: 'Day', night: 'Night', hourLen: 'One hour of this period lasts', dayLen: 'Daylight', nightLen: 'night',
    polarDay: 'Today the sun does not set at this latitude (polar day): there is no division into proportional hours.',
    polarNight: 'Today the sun does not rise at this latitude (polar night): there is no day to divide.',
    noDepression: 'Today the sun does not sink far enough below the horizon to mark this boundary at this latitude.',
    compare: {
      title: 'All the clocks, right now',
      intro: 'Each ring shows how one civilization divided this same 24-hour civil day. The hand marks the present instant; the cuts in each ring are its hours, stretching and shrinking with local daylight.',
      ringNote: 'Civil noon at the top, midnight at the bottom. Light colours are each system’s day; dark colours, its night.',
      reading: 'Reading', open: 'Open',
    },
    footer: 'No tracking, no accounts, no ads. Your location never leaves this device. Times are calculated: for religious practice, consult your community.',
    error: 'Error displaying this section',
    dur: (h, m, s) => `${h ? h + ' h ' : ''}${m} min${s !== undefined ? ' ' + s + ' s' : ''}`,
  },
  he: {
    appTitle: 'שעות זמניות',
    appSubtitle: 'הזמן לפי מידת האור',
    skip: 'דלג לתוכן',
    nav: { welcome: 'פתיחה', compare: 'השוואה', hebrew: 'עברי', roman: 'רומי', canonical: 'יווני ונזירי', japanese: 'יפני', islamic: 'אסלאמי', chinese: 'סיני', indian: 'הודו', maya: 'מאיה', bibliography: 'ביבליוגרפיה', settings: 'הגדרות' },
    sec: { clock: 'שעון', learn: 'לימוד', museum: 'מוזיאון', zmanim: 'זמנים', shabbat: 'שבת', calendar: 'לוח שנה', prayers: 'תפילות', date: 'תאריך רומי', mayadate: 'תאריכים', hindu: 'הינדו', offices: 'שעות התפילה' },
    lang: 'שפה', theme: 'ערכת צבע', themeAuto: 'אוטומטי', themeLight: 'בהיר', themeDark: 'כהה',
    loc: {
      title: 'מיקום', gps: 'השתמש במיקום שלי (GPS)', search: 'חיפוש עיר', searchPh: 'הקלד עיר…',
      approx: 'משוער לפי אזור הזמן', manual: 'קואורדינטות ידניות', lat: 'קו רוחב', lon: 'קו אורך', apply: 'החל',
      privacy: 'המיקום נשמר רק במכשיר זה ולעולם אינו נשלח לשרת.',
      provisional: 'זמני: בחרו עיר',
      howto: 'כיצד נבחר המיקום: קודם ה‑GPS של הדפדפן (פעם אחת); אם אינו זמין או נדחה — עיר הייחוס של אזור הזמן של המערכת; אם האזור כללי (UTC, Etc/GMT…) האפליקציה אינה מנחשת ומבקשת לבחור עיר. הבחירה נשמרת במכשיר זה ומשמשת תמיד, גם לשעה האזרחית של כל השעונים.',
      generic: 'איננו יודעים היכן אתם: המכשיר מדווח על אזור זמן כללי (כמו UTC) ואין GPS. מוצגת גריניץ׳ באופן זמני; בחרו עיר בהגדרות והיא תישמר.',
      denied: 'לא התקבל מיקום GPS; אנו משתמשים בהערכה לפי אזור הזמן של המערכת. אפשר לבחור עיר בהגדרות.',
      tz: 'אזור הזמן של המערכת', change: 'שינוי',
    },
    civil: 'שעה אזרחית', now: 'עכשיו', day: 'יום', night: 'לילה', hourLen: 'שעה אחת בתקופה זו נמשכת', dayLen: 'אור יום', nightLen: 'לילה',
    polarDay: 'היום השמש אינה שוקעת בקו רוחב זה (יום קוטבי).',
    polarNight: 'היום השמש אינה זורחת בקו רוחב זה (לילה קוטבי).',
    noDepression: 'היום השמש אינה יורדת די מתחת לאופק כדי לסמן גבול זה.',
    compare: {
      title: 'כל השעונים, עכשיו',
      intro: 'כל טבעת מראה כיצד תרבות אחת חילקה את אותה יממה אזרחית. המחוג מסמן את הרגע הנוכחי.',
      ringNote: 'צהריים למעלה, חצות למטה.',
      reading: 'קריאה', open: 'פתח',
    },
    footer: 'ללא מעקב, ללא חשבונות, ללא פרסומות. הזמנים מחושבים: לעניין הלכה יש להתייעץ עם רב הקהילה.',
    error: 'שגיאה בהצגת הקטע',
    dur: (h, m, s) => `${h ? h + ' ש׳ ' : ''}${m} דק׳${s !== undefined ? ' ' + s + ' שנ׳' : ''}`,
  },
};

let current = 'es';
export function setLang(l) { current = LANGS.includes(l) ? l : 'es'; }
export function getLang() { return current; }
/** t('nav.compare') → texto en el idioma activo (cae a es si falta). */
export function t(path) {
  const get = (obj) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const v = get(UI[current]);
  return v === undefined ? get(UI.es) : v;
}
/** Elige el texto del idioma activo de un objeto {es, en, he?}. */
export function pick(obj) { return obj ? (obj[current] ?? obj.en ?? obj.es) : ''; }
/** Formatea una duración en ms como «1 h 05 min». */
export function fmtDur(ms, withSec = false) {
  if (!Number.isFinite(ms)) return '—';
  const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return t('dur')(h, m, withSec ? ss : undefined);
}
/** Hora civil local de un Date en la zona del sistema (o la dada). */
export function fmtTime(d, { seconds = false, timeZone } = {}) {
  if (!d) return '—';
  const loc = current === 'he' ? 'he-IL' : current;
  return new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hourCycle: 'h23', ...(timeZone ? { timeZone } : {}) }).format(d);
}
