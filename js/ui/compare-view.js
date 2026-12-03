/**
 * js/ui/compare-view.js — «Comparar»: todos los relojes en el mismo instante, sobre el día civil local.
 */
import { CIVS, loadCiv } from '../civs/registry.js';
import { civilRing } from './ring24.js';
import { localParts, tzOffsetMinutes } from '../core/time.js';
import { esc } from './location.js';

/** Medianoche local (Date) del día civil de `now` en la zona `tz`. */
export function localMidnight(now, tz) {
  const p = localParts(now, tz);
  return new Date(Date.UTC(p.year, p.month - 1, p.day) - tzOffsetMinutes(tz, p.year, p.month, p.day) * 60000);
}

export async function renderCompare(el, ctx) {
  const mods = await Promise.all(CIVS.map((c) => loadCiv(c.id)));
  const now = new Date();
  const dayStart = localMidnight(now, ctx.tz);
  const rings = [];
  mods.forEach((m, i) => {
    if (!m?.segments) return;
    try { rings.push({ id: CIVS[i].id, label: ctx.t('nav.' + CIVS[i].id), segments: m.segments(ctx, dayStart) || [] }); }
    catch (e) { console.error('segments', CIVS[i].id, e); }
  });
  el.innerHTML = `<h1>${ctx.t('compare.title')}</h1><p class="hp-lead">${ctx.t('compare.intro')}</p>
    <div class="hp-compare"><div class="hp-compare-dial" data-dial></div>
    <ol class="hp-compare-list" data-list></ol></div><p class="hp-note">${ctx.t('compare.ringNote')}</p>`;
  const ring = civilRing({ rings, dayStart, ariaLabel: ctx.t('compare.title') });
  el.querySelector('[data-dial]').appendChild(ring.svg);
  const list = el.querySelector('[data-list]');
  list.innerHTML = CIVS.map((c, i) => mods[i] ? `<li style="--civ:${c.color}"><a href="#/${c.id}"><span class="hp-swatch" aria-hidden="true"></span><span class="hp-glyph" aria-hidden="true">${c.glyph}</span> <strong>${esc(ctx.t('nav.' + c.id))}</strong></a><span class="hp-read-main" data-main="${c.id}"></span><span class="hp-read-sub" data-sub="${c.id}"></span></li>` : '').join('');
  const update = (t = new Date()) => {
    ring.setNow(t, ctx.fmtTime(t, { seconds: true }));
    mods.forEach((m, i) => {
      if (!m?.reading) return;
      let r = { main: '—', sub: '' };
      try { r = m.reading(t, ctx) || r; } catch (e) { console.error('reading', CIVS[i].id, e); }
      const a = list.querySelector(`[data-main="${CIVS[i].id}"]`), b = list.querySelector(`[data-sub="${CIVS[i].id}"]`);
      if (a) a.textContent = r.main; if (b) b.textContent = r.sub || '';
    });
  };
  update(now);
  return { update };
}
