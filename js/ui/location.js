/**
 * js/ui/location.js — ubicación: GPS del navegador una sola vez, si no, ciudad de referencia
 * de la zona horaria del sistema; buscador local y coordenadas manuales. Todo queda en localStorage.
 */
import { getApproximateLocation, isGenericTZ } from '../data/tz-cities.js';
import { CITIES, searchCities } from '../data/cities.js';
import { t } from '../i18n/ui.js';

const KEY = 'horasprop_location';
const systemTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };

export function storedLocation() {
  try { const l = JSON.parse(localStorage.getItem(KEY)); if (l && Number.isFinite(l.lat) && Number.isFinite(l.lon)) return l; } catch { /* nada */ }
  return null;
}
export function saveLocation(l) { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* nada */ } }

/** Ciudad conocida más cercana (distancia angular aproximada), para ponerle nombre a un punto GPS. */
export function nearestCity(lat, lon) {
  let best = null, bd = Infinity;
  for (const c of CITIES) {
    const dl = (c.lat - lat), dn = (c.lon - lon) * Math.cos((lat * Math.PI) / 180);
    const d = dl * dl + dn * dn;
    if (d < bd) { bd = d; best = c; }
  }
  return bd < 1.2 ? best : null; // ~1° ≈ 110 km
}

export function timezoneLocation() {
  const a = getApproximateLocation();
  const l = { lat: a.lat, lon: a.lon, city: a.city, tz: a.tz || systemTz(), source: 'timezone', approximated: true };
  if (a.generic) l.generic = true;
  return l;
}

/** Zona para un punto: la del sistema, salvo que sea genérica (Etc/UTC…): entonces la de la ciudad conocida más cercana. */
export function tzFor(c) { const s = systemTz(); return isGenericTZ(s) && c && c.tz ? c.tz : s; }

/** Aviso a mostrar (clave de i18n) para una ubicación, o null. */
export function noticeFor(l) { return l && l.generic ? 'loc.generic' : null; }

export function gpsLocation(timeout = 8000) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('no geolocation'));
    navigator.geolocation.getCurrentPosition((p) => {
      const { latitude: lat, longitude: lon } = p.coords;
      const c = nearestCity(lat, lon);
      resolve({ lat, lon, city: c ? c.city : `${lat.toFixed(3)}, ${lon.toFixed(3)}`, tz: tzFor(c), source: 'gps', approximated: false });
    }, reject, { enableHighAccuracy: false, timeout, maximumAge: 600000 });
  });
}

/**
 * Al abrir: lo guardado (la elección del usuario se respeta siempre); si no hay, pedir GPS una vez;
 * si se niega, ciudad de referencia de la zona horaria (y avisar). Si la zona es genérica
 * (Etc/UTC…), no se adivina: se usa un punto provisorio y el aviso pide elegir ciudad en cada
 * visita hasta que se elija una. Devuelve `notice` como clave de i18n.
 */
export async function initLocation() {
  const s = storedLocation();
  if (s) return { loc: s, notice: noticeFor(s) };
  try { const g = await gpsLocation(); saveLocation(g); return { loc: g, notice: null }; }
  catch { const z = timezoneLocation(); saveLocation(z); return { loc: z, notice: noticeFor(z) || 'loc.denied' }; }
}

/** Panel de ubicación para Ajustes. onChange(loc) se llama al elegir otra. */
export function renderLocationPanel(el, loc, onChange) {
  el.innerHTML = `
    <section class="hp-card" aria-labelledby="hp-loc-h">
      <h2 id="hp-loc-h">${t('loc.title')}</h2>
      ${loc.generic ? `<p class="hp-notice" role="status">${t('loc.generic')}</p>` : ''}
      <p class="hp-loc-current"><strong>${esc(loc.city || '')}</strong> · ${loc.lat.toFixed(4)}, ${loc.lon.toFixed(4)} · ${esc(loc.tz)}${loc.approximated ? ` <em>(${t(loc.generic ? 'loc.provisional' : 'loc.approx')})</em>` : ''}</p>
      <p><button type="button" class="hp-btn" data-gps>${t('loc.gps')}</button></p>
      <label class="hp-field">${t('loc.search')}<input type="search" data-q placeholder="${t('loc.searchPh')}" autocomplete="off"></label>
      <ul class="hp-results" data-res role="listbox"></ul>
      <details><summary>${t('loc.manual')}</summary>
        <div class="hp-row"><label class="hp-field">${t('loc.lat')}<input type="number" step="0.0001" min="-90" max="90" data-lat value="${loc.lat}"></label>
        <label class="hp-field">${t('loc.lon')}<input type="number" step="0.0001" min="-180" max="180" data-lon value="${loc.lon}"></label></div>
        <button type="button" class="hp-btn" data-apply>${t('loc.apply')}</button>
      </details>
      <p class="hp-note">${t('loc.howto')}</p>
      <p class="hp-note">${t('loc.privacy')}</p>
    </section>`;
  const set = (l) => { saveLocation(l); onChange(l); };
  el.querySelector('[data-gps]').addEventListener('click', async () => { try { set(await gpsLocation()); } catch { alert(t('loc.denied')); } });
  const q = el.querySelector('[data-q]'), res = el.querySelector('[data-res]');
  q.addEventListener('input', () => {
    res.innerHTML = '';
    for (const c of searchCities(q.value, 12)) {
      const li = document.createElement('li');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-linkbtn';
      b.textContent = `${c.city}, ${c.country}`;
      b.addEventListener('click', () => set({ lat: c.lat, lon: c.lon, city: c.city, tz: c.tz || systemTz(), source: 'search', approximated: false }));
      li.appendChild(b); res.appendChild(li);
    }
  });
  el.querySelector('[data-apply]').addEventListener('click', () => {
    const lat = parseFloat(el.querySelector('[data-lat]').value), lon = parseFloat(el.querySelector('[data-lon]').value);
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return;
    const c = nearestCity(lat, lon);
    set({ lat, lon, city: c ? c.city : `${lat.toFixed(3)}, ${lon.toFixed(3)}`, tz: tzFor(c), source: 'manual', approximated: false });
  });
}
export function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
