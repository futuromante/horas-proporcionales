/**
 * js/app.js — «Horas proporcionales»: estado, navegación por hash, ubicación, idioma y tema.
 * Rutas: #/bienvenida · #/comparar · #/<civ>/<sección> · #/bibliografia · #/ajustes
 */
import { t, setLang, getLang, LANGS, fmtTime, fmtDur, pick } from './i18n/ui.js';
import { initLocation, renderLocationPanel, esc } from './ui/location.js';
import { CIVS, loadCiv } from './civs/registry.js';
import { tzOffsetMinutes } from './core/time.js';

const state = { loc: null, notice: null, route: null, view: null, timer: null };
const $ = (s) => document.querySelector(s);

function ctx() {
  const l = state.loc;
  return {
    lat: l.lat, lon: l.lon, tz: l.tz, city: l.city, approximated: !!l.approximated,
    lang: getLang(), t, pick, fmtTime: (d, o = {}) => fmtTime(d, { timeZone: l.tz, ...o }), fmtDur,
    offsetFor: (ymd) => tzOffsetMinutes(l.tz, ymd.year, ymd.month, ymd.day),
    navigate: (h) => { location.hash = h; },
  };
}

// ── Idioma y tema ──
function initLang() {
  let l = null; try { l = localStorage.getItem('horasprop_lang'); } catch { /* nada */ }
  if (!LANGS.includes(l)) l = (navigator.language || 'es').slice(0, 2).toLowerCase();
  applyLang(LANGS.includes(l) ? l : 'en', false);
}
function applyLang(l, save = true) {
  setLang(l);
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr';
  if (save) try { localStorage.setItem('horasprop_lang', l); } catch { /* nada */ }
  const sel = $('#hp-lang'); if (sel) sel.value = l;
  $('#hp-title').textContent = t('appTitle');
  $('#hp-subtitle').textContent = t('appSubtitle');
  $('.skip-link').textContent = t('skip');
  $('#hp-footer').textContent = t('footer');
  document.title = t('appTitle');
}
function applyTheme(v) {
  const theme = v || (() => { try { return localStorage.getItem('horasprop_theme') || 'auto'; } catch { return 'auto'; } })();
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('horasprop_theme', theme); } catch { /* nada */ }
  const sel = $('#hp-theme'); if (sel) sel.value = theme;
}

// ── Navegación ──
function parseRoute() {
  const parts = (location.hash || '#/bienvenida').replace(/^#\/?/, '').split('/').filter(Boolean);
  const top = parts[0] || 'bienvenida';
  if (CIVS.some((c) => c.id === top)) return { top, section: parts[1] || 'clock' };
  if (['bienvenida', 'comparar', 'bibliografia', 'ajustes'].includes(top)) return { top };
  return { top: 'bienvenida' };
}

function renderNav() {
  const r = state.route;
  const items = [['bienvenida', t('nav.welcome')], ['comparar', t('nav.compare')], ...CIVS.map((c) => [c.id, t('nav.' + c.id)]), ['bibliografia', t('nav.bibliography')], ['ajustes', t('nav.settings')]];
  $('#hp-nav').innerHTML = items.map(([id, label]) => {
    const civ = CIVS.find((c) => c.id === id);
    return `<a href="#/${id}" class="hp-navlink${r.top === id ? ' is-active' : ''}"${r.top === id ? ' aria-current="page"' : ''}${civ ? ` style="--civ:${civ.color}"` : ''}>${civ ? `<span class="hp-glyph" aria-hidden="true">${civ.glyph}</span>` : ''}${esc(label)}</a>`;
  }).join('');
  $('#hp-nav .is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function teardown(root) {
  if (state.view?.destroy) try { state.view.destroy(); } catch { /* nada */ }
  state.view = null;
  root.querySelectorAll('*').forEach((n) => { if (n._szTimer) clearInterval(n._szTimer); });
  if (root._szTimer) clearInterval(root._szTimer);
}

async function render() {
  state.route = parseRoute();
  renderNav();
  const main = $('#hp-main');
  teardown(main);
  main.innerHTML = '';
  if (state.notice && state.route.top !== 'ajustes') {
    const n = document.createElement('div'); n.className = 'hp-notice'; n.setAttribute('role', 'status');
    n.innerHTML = `${esc(t(state.notice))} <a href="#/ajustes">${t('loc.change')}</a>`;
    main.appendChild(n);
  }
  const box = document.createElement('div'); box.className = 'hp-view'; main.appendChild(box);
  const r = state.route;
  try {
    if (r.top === 'bienvenida') { const m = await import('./ui/welcome-view.js'); state.view = m.renderWelcome(box, ctx()); }
    else if (r.top === 'comparar') { const m = await import('./ui/compare-view.js'); state.view = await m.renderCompare(box, ctx()); }
    else if (r.top === 'bibliografia') { const m = await import('./ui/content-view.js'); m.renderBibliography(box, ctx()); }
    else if (r.top === 'ajustes') renderSettings(box);
    else await renderCiv(box, r.top, r.section);
  } catch (e) {
    console.error(e);
    box.innerHTML = `<p class="hp-error">${t('error')}: ${esc(e.message)}</p>`;
  }
  document.title = `${t('appTitle')} · ${r.top === 'bienvenida' ? t('nav.welcome') : t('nav.' + ({ comparar: 'compare', bibliografia: 'bibliography', ajustes: 'settings' }[r.top] || r.top))}`;
}

async function renderCiv(box, id, section) {
  const civ = await loadCiv(id);
  const meta = CIVS.find((c) => c.id === id);
  box.style.setProperty('--civ', meta.color);
  const sections = civ?.sections || ['clock', 'learn', 'museum'];
  if (!sections.includes(section)) section = sections[0];
  box.innerHTML = `<header class="hp-civ-head"><h1><span class="hp-glyph" aria-hidden="true">${meta.glyph}</span> ${esc(t('nav.' + id))}</h1>
    <nav class="hp-subnav" aria-label="${esc(t('nav.' + id))}">${sections.map((s) => `<a href="#/${id}/${s}" class="${s === section ? 'is-active' : ''}"${s === section ? ' aria-current="page"' : ''}>${esc(t('sec.' + s))}</a>`).join('')}</nav></header>
    <section class="hp-civ-body" data-civ="${id}" data-section="${section}"></section>`;
  const body = box.querySelector('.hp-civ-body');
  let handled = civ ? civ.render(section, body, ctx()) : undefined;
  if (handled === undefined && !body.hasChildNodes()) {
    const m = await import('./ui/content-view.js');
    if (section === 'learn') m.renderLearn(body, id, ctx());
    else if (section === 'museum') m.renderMuseum(body, id, ctx());
    else body.innerHTML = `<p class="hp-note">…</p>`;
  }
  if (handled && typeof handled === 'object') state.view = handled;
  else if (typeof handled === 'function') state.view = { destroy: handled };
}

function renderSettings(box) {
  box.innerHTML = `<h1>${t('nav.settings')}</h1><div data-loc></div>
    <section class="hp-card"><h2>${t('lang')} · ${t('theme')}</h2>
      <div class="hp-row"><label class="hp-field">${t('lang')}<select data-lang>${LANGS.map((l) => `<option value="${l}"${l === getLang() ? ' selected' : ''}>${{ es: 'Español', en: 'English', he: 'עברית' }[l]}</option>`).join('')}</select></label>
      <label class="hp-field">${t('theme')}<select data-theme>${['auto', 'light', 'dark'].map((v) => `<option value="${v}"${document.documentElement.dataset.theme === v ? ' selected' : ''}>${t('theme' + v[0].toUpperCase() + v.slice(1))}</option>`).join('')}</select></label></div>
      <p class="hp-note">${t('loc.tz')}: ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p></section>`;
  renderLocationPanel(box.querySelector('[data-loc]'), state.loc, (l) => { state.loc = l; state.notice = null; updateLocChip(); render(); });
  box.querySelector('[data-lang]').addEventListener('change', (e) => { applyLang(e.target.value); updateLocChip(); render(); });
  box.querySelector('[data-theme]').addEventListener('change', (e) => applyTheme(e.target.value));
}

function updateLocChip() {
  const l = state.loc;
  $('#hp-loc').innerHTML = `<span aria-hidden="true">📍</span> ${esc(l.city || '')}${l.approximated ? ' ≈' : ''}`;
  $('#hp-loc').title = `${l.lat.toFixed(3)}, ${l.lon.toFixed(3)} · ${l.tz}`;
}

// ── Tic: cada segundo actualiza la vista activa; a medianoche re-renderiza ──
function startTick() {
  const dayKey = (d) => d.toLocaleDateString('en-CA', { timeZone: state.loc?.tz });
  let lastDay = dayKey(new Date());
  clearInterval(state.timer);
  state.timer = setInterval(() => {
    const now = new Date();
    if (dayKey(now) !== lastDay) { lastDay = dayKey(now); render(); return; }
    if (state.view?.update) try { state.view.update(now); } catch (e) { console.error(e); }
  }, 1000);
}

async function init() {
  initLang();
  applyTheme();
  $('#hp-lang').addEventListener('change', (e) => { applyLang(e.target.value); updateLocChip(); render(); });
  $('#hp-theme').addEventListener('change', (e) => applyTheme(e.target.value));
  const { loc, notice } = await initLocation();
  state.loc = loc; state.notice = notice;
  updateLocChip();
  window.addEventListener('hashchange', render);
  await render();
  startTick();
}

init();
