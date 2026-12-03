/**
 * js/ui/content-view.js — vistas genéricas de Aprender, Museo y Bibliografía.
 * Formatos de datos (js/content/):
 *   learn.js        export const LEARN = { <civ>: { es: [{h, html}], en: [...], he?: [...] } }
 *   museum.js       export const MUSEUM_ITEMS = [{ id, civ: ['roman', ...], name, period, location, description,
 *                     howItMarked, currentLocation (objetos {es, en, he?}), sources: [url], drawSVG(color) → '<svg…>' }]
 *   bibliography.js export const BIBLIOGRAPHY = [{ id, apa (HTML con <i>), civ: ['general'|'hebrew'|…] }]
 */
import { t, pick, getLang } from '../i18n/ui.js';
import { LEARN } from '../content/learn.js';
import { MUSEUM_ITEMS } from '../content/museum.js';
import { BIBLIOGRAPHY } from '../content/bibliography.js';
import { CIVS } from '../civs/registry.js';

const TXT = {
  es: { period: 'Época', place: 'Lugar', how: 'Cómo funcionaba', where: 'Dónde verlo hoy', sources: 'Fuentes', unverified: 'No verificado', biblio: 'Bibliografía (APA 7)', none: 'Contenido en preparación.' },
  en: { period: 'Period', place: 'Place', how: 'How it worked', where: 'Where to see it today', sources: 'Sources', unverified: 'Not verified', biblio: 'Bibliography (APA 7)', none: 'Content in preparation.' },
  he: { period: 'תקופה', place: 'מקום', how: 'כיצד פעל', where: 'היכן לראותו היום', sources: 'מקורות', unverified: 'לא אומת', biblio: 'ביבליוגרפיה (APA 7)', none: 'התוכן בהכנה.' },
};
const L = () => TXT[getLang()] || TXT.es;

export function renderLearn(el, civ) {
  const data = LEARN[civ];
  const secs = data ? (data[getLang()] || data.en || data.es) : null;
  if (!secs || !secs.length) { el.innerHTML = `<p class="hp-note">${L().none}</p>`; return; }
  el.innerHTML = `<article class="hp-prose">${secs.map((s) => `<section><h2>${s.h}</h2>${s.html}</section>`).join('')}</article>`;
}

export function renderMuseum(el, civ) {
  const color = CIVS.find((c) => c.id === civ)?.color || '#555';
  const items = MUSEUM_ITEMS.filter((i) => (i.civ || []).includes(civ));
  if (!items.length) { el.innerHTML = `<p class="hp-note">${L().none}</p>`; return; }
  const T = L();
  el.innerHTML = `<div class="hp-gallery">${items.map((it) => {
    let svg = '';
    try { svg = it.drawSVG ? it.drawSVG(color) : ''; } catch (e) { console.error('svg', it.id, e); }
    const where = pick(it.currentLocation);
    return `<article class="hp-piece" id="pieza-${it.id}">
      <div class="hp-piece-svg">${svg}</div>
      <div class="hp-piece-body">
        <h2>${pick(it.name)}</h2>
        <p><strong>${T.period}:</strong> ${pick(it.period)}</p>
        <p><strong>${T.place}:</strong> ${pick(it.location)}</p>
        <p>${pick(it.description)}</p>
        <p><strong>${T.how}:</strong> ${pick(it.howItMarked)}</p>
        <p><strong>${T.where}:</strong> ${where || `<em>${T.unverified}</em>`}</p>
        <details><summary>${T.sources}</summary><ul>${(it.sources || []).map((u) => `<li><a href="${u}" rel="noopener noreferrer" target="_blank">${u.replace(/^https?:\/\//, '').slice(0, 70)}</a></li>`).join('')}</ul></details>
      </div></article>`;
  }).join('')}</div>`;
}

export function renderBibliography(el) {
  const groups = [['general', 'nav.welcome'], ...CIVS.map((c) => [c.id, 'nav.' + c.id])];
  el.innerHTML = `<h1>${L().biblio}</h1>` + groups.map(([g, key]) => {
    const items = BIBLIOGRAPHY.filter((b) => (b.civ || ['general']).includes(g));
    if (!items.length) return '';
    const sorted = [...items].sort((a, b) => a.apa.replace(/<[^>]+>/g, '').localeCompare(b.apa.replace(/<[^>]+>/g, '')));
    return `<section class="hp-card"><h2>${g === 'general' ? (getLang() === 'es' ? 'Marco general y astronomía' : getLang() === 'he' ? 'מסגרת כללית ואסטרונומיה' : 'General framework and astronomy') : t(key)}</h2>
      <ul class="hp-biblio">${sorted.map((b) => `<li>${b.apa}</li>`).join('')}</ul></section>`;
  }).join('');
}
