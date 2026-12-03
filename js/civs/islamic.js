/**
 * js/civs/islamic.js — Islámico: horas desiguales (zamāniyya) y cinco oraciones.
 * Módulo según contrato de js/civs/registry.js.
 */
import { zamaniyya, prayerTimes, METHODS, hijriFromGregorian, formatHijri } from '../core/islamic.js';
import { visibleDayBounds } from '../core/temporal.js';
import { proportionalDial, dialAngle } from '../ui/dial.js';
import { ymdOf, dayNightSegments, splitSegments, tr } from './common.js';
import { addDays } from '../core/time.js';
import { el as svgEl, polar } from '../ui/svg.js';

const PREFS_KEY = 'horasprop_islamic';

function getPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch { return {}; }
}
function setPrefs(p) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(p));
}

const ARABIC_NUMERALS = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١', '١٢'];

const PRAYER_INFO = [
  { id: 'fajr', la: 'Fajr', ar: 'الفجر', es: 'Alba', en: 'Dawn' },
  { id: 'sunrise', la: 'Shurūq', ar: 'الشروق', es: 'Salida', en: 'Sunrise' },
  { id: 'dhuhr', la: 'Dhuhr', ar: 'الظهر', es: 'Mediodía', en: 'Noon' },
  { id: 'asr', la: 'Asr', ar: 'العصر', es: 'Tarde', en: 'Afternoon' },
  { id: 'maghrib', la: 'Maghrib', ar: 'المغرب', es: 'Puesta', en: 'Sunset' },
  { id: 'isha', la: 'Isha', ar: 'العشاء', es: 'Noche', en: 'Night' }
];

const T = {
  es: {
    clockTitle: 'Horas zamāniyya y oraciones',
    methodLabel: 'Método',
    asrLabel: 'Asr',
    ramadanLabel: 'Ramadán',
    ramadanAuto: 'Auto (mes 9 hijri)',
    ramadanYes: 'Sí',
    ramadanNo: 'No',
    prayerTable: 'Horarios de oración de hoy',
    prayerName: 'Oración',
    prayerTime: 'Hora civil',
    nextPrayer: 'Próxima oración',
    countdown: 'Cuenta regresiva',
    methodNote: 'Método: {method} · Asr: {asr} · Ramadán: {ramadan}',
    disclaimer: 'Horarios calculados. Consultá la mezquita o la autoridad religiosa local.',
    hijriDate: 'Fecha hijri (tabular, aproximada ±1–2 días)',
    polarDay: 'Día polar',
    polarNight: 'Noche polar',
    unequalHour: 'al-sāʿa al-{ordinal} (hora desigual {n} del {period})',
    civil: 'Hora civil'
  },
  en: {
    clockTitle: 'Zamāniyya hours and prayers',
    methodLabel: 'Method',
    asrLabel: 'Asr',
    ramadanLabel: 'Ramadan',
    ramadanAuto: 'Auto (hijri month 9)',
    ramadanYes: 'Yes',
    ramadanNo: 'No',
    prayerTable: 'Today\'s prayer times',
    prayerName: 'Prayer',
    prayerTime: 'Civil time',
    nextPrayer: 'Next prayer',
    countdown: 'Countdown',
    methodNote: 'Method: {method} · Asr: {asr} · Ramadan: {ramadan}',
    disclaimer: 'Calculated times. Consult your mosque or local religious authority.',
    hijriDate: 'Hijri date (tabular, approximate ±1–2 days)',
    polarDay: 'Polar day',
    polarNight: 'Polar night',
    unequalHour: 'al-sāʿa al-{ordinal} (unequal hour {n} of {period})',
    civil: 'Civil time'
  }
};

const ARABIC_ORDINALS = [
  'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة',
  'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة', 'الثانية عشرة'
];

function getRamadanAuto(ymd) {
  try {
    const h = hijriFromGregorian(ymd.year, ymd.month, ymd.day);
    return h.month === 9;
  } catch { return false; }
}

export default {
  id: 'islamic',
  sections: ['clock', 'prayers', 'learn', 'museum'],
  render(section, el, ctx) {
    const L = T[ctx.lang] || T.es;
    const prefs = getPrefs();
    const method = prefs.method || 'MWL';
    const asr = prefs.asr || 'shafii';
    const ramadanSetting = prefs.ramadan || 'auto';
    const ymd = ymdOf(new Date(), ctx.tz);
    const ramadan = ramadanSetting === 'auto' ? getRamadanAuto(ymd) : ramadanSetting === 'yes';
    
    const controlsHtml = `<div class="hp-controls">
          <label>${L.methodLabel} <select data-method>${Object.entries(METHODS).map(([k, v]) => `<option value="${k}"${k === method ? ' selected' : ''}>${v.name}</option>`).join('')}</select></label>
          <label>${L.asrLabel} <select data-asr><option value="shafii"${asr === 'shafii' ? ' selected' : ''}>Shafiʿi (${ctx.lang === 'es' ? '1 sombra' : '1 shadow'})</option><option value="hanafi"${asr === 'hanafi' ? ' selected' : ''}>Hanafi (${ctx.lang === 'es' ? '2 sombras' : '2 shadows'})</option></select></label>
          <label>${L.ramadanLabel} <select data-ramadan><option value="auto"${ramadanSetting === 'auto' ? ' selected' : ''}>${L.ramadanAuto}</option><option value="yes"${ramadanSetting === 'yes' ? ' selected' : ''}>${L.ramadanYes}</option><option value="no"${ramadanSetting === 'no' ? ' selected' : ''}>${L.ramadanNo}</option></select></label>
        </div>`;
    const bindControls = () => {
      const updatePrefs = (np) => { setPrefs({ ...prefs, ...np }); location.reload(); };
      el.querySelector('[data-method]').addEventListener('change', (e) => updatePrefs({ method: e.target.value }));
      el.querySelector('[data-asr]').addEventListener('change', (e) => updatePrefs({ asr: e.target.value }));
      el.querySelector('[data-ramadan]').addEventListener('change', (e) => updatePrefs({ ramadan: e.target.value }));
    };
    const M0 = METHODS[method];
    const angles = M0.ishaMin != null ? `Fajr ${M0.fajr}° · Isha = Maghrib + ${ramadan ? M0.ishaMinRamadan : M0.ishaMin} min` : `Fajr ${M0.fajr}° · Isha ${M0.isha}°`;

    if (section === 'clock') {
      // Dial 12+12 con numerales arábigo-índicos
      const dayLabels = ARABIC_NUMERALS.map((n) => ({ text: n }));
      const nightLabels = ARABIC_NUMERALS.map((n) => ({ text: n }));
      const dial = proportionalDial({ dayLabels, nightLabels, title: 'Al-sāʿāt al-zamāniyya' });
      
      el.innerHTML = `<div class="hp-clock"><div class="hp-clock-wrap" data-dial></div>
        ${controlsHtml}
        <p class="hp-now" data-now aria-live="polite"></p>
        <p class="hp-sub" data-civil></p>
        <p class="hp-sub" data-len></p>
        <p class="hp-sub" data-hijri></p>
        <div class="hp-warn" data-warn hidden></div></div>
        <section class="hp-card"><h2>${L.clockTitle}</h2><div data-table></div><p class="hp-note">${L.disclaimer}</p></section>`;
      
      el.querySelector('[data-dial]').appendChild(dial.svg);
      const svg = dial.svg;
      const C = 160, R = 150;
      
      // Añadir marcas de oraciones sobre la esfera (círculos pequeños en radio 0.9R)
      const prayerMarkers = {};
      PRAYER_INFO.forEach(p => {
        const circle = svgEl('circle', { r: 5, class: 'hp-prayer-mark', fill: 'var(--civ)', opacity: 0.8 });
        svg.appendChild(circle);
        prayerMarkers[p.id] = circle;
      });
      
      bindControls();

      const update = (now = new Date()) => {
        const r = zamaniyya(now, ctx.lat, ctx.lon, ctx.tz);
        const warn = el.querySelector('[data-warn]');
        el.querySelector('[data-civil]').textContent = `${L.civil}: ${ctx.fmtTime(now, { seconds: true })}`;
        
        if (r.polar) {
          dial.hide();
          warn.hidden = false;
          warn.textContent = ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight');
          el.querySelector('[data-now]').textContent = '';
          el.querySelector('[data-len]').textContent = '';
          el.querySelector('[data-hijri]').textContent = '';
          Object.values(prayerMarkers).forEach(c => c.setAttribute('visibility', 'hidden'));
          return;
        }
        warn.hidden = true;
        Object.values(prayerMarkers).forEach(c => c.setAttribute('visibility', 'visible'));
        
        const period = r.isDay ? ctx.t('day') : ctx.t('night');
        const periodEn = r.isDay ? 'day' : 'night';
        const big = `al-sāʿa al-${r.hourArabic} (${r.isDay ? 'النهار' : 'الليل'})`;
        const small = L.unequalHour.replace('{ordinal}', r.hourArabic).replace('{n}', r.hour).replace('{period}', period);
        
        dial.set(r.fraction, r.isDay, `${ARABIC_NUMERALS[r.hour - 1]} · ${period}`, `al-sāʿa ${r.hour}`);
        el.querySelector('[data-now]').textContent = small;
        el.querySelector('[data-len]').textContent = `${ctx.t('hourLen')}: ${ctx.fmtDur(r.unitMs, true)}`;
        
        // Fecha hijri
        const hijri = hijriFromGregorian(ymd.year, ymd.month, ymd.day);
        el.querySelector('[data-hijri]').textContent = `${L.hijriDate}: ${formatHijri(hijri, 'translit')} / ${formatHijri(hijri, 'arabic')}`;
        
        // Posicionar marcas de oración
        const todayPrayers = prayerTimes(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd), { method, asr, ramadan });
        const tomorrow = addDays(ymd, 1);
        const tomorrowPrayers = prayerTimes(tomorrow, ctx.lat, ctx.lon, ctx.offsetFor(tomorrow), { method, asr, ramadan });
        
        // Marcas: cada oración en su lugar proporcional (Fajr cae en la noche anterior; Isha en la de hoy)
        const yesterday = addDays(ymd, -1);
        const yPr = prayerTimes(yesterday, ctx.lat, ctx.lon, ctx.offsetFor(yesterday), { method, asr, ramadan });
        const sunrise = todayPrayers.sunrise, sunset = todayPrayers.maghrib, sunriseTomorrow = tomorrowPrayers.sunrise, sunsetYesterday = yPr.maghrib;
        const place = (id, time, start, end, isDayPeriod) => {
          const marker = prayerMarkers[id];
          if (!marker) return;
          if (!time || !start || !end || end <= start) { marker.setAttribute('visibility', 'hidden'); return; }
          const f = Math.min(1, Math.max(0, (time - start) / (end - start)));
          const [cx, cy] = polar(C, C, R * 0.9, dialAngle(f, isDayPeriod));
          marker.setAttribute('cx', cx.toFixed(1)); marker.setAttribute('cy', cy.toFixed(1));
          marker.setAttribute('visibility', 'visible');
        };
        place('fajr', todayPrayers.fajr, sunsetYesterday, sunrise, false);
        place('sunrise', sunrise, sunrise, sunset, true);
        place('dhuhr', todayPrayers.dhuhr, sunrise, sunset, true);
        place('asr', todayPrayers.asr, sunrise, sunset, true);
        place('maghrib', sunset, sunrise, sunset, true);
        place('isha', todayPrayers.isha, sunset, sunriseTomorrow, false);

        // Tabla de oraciones
        const tbl = el.querySelector('[data-table]');
        const rows = PRAYER_INFO.map(p => {
          const time = todayPrayers[p.id];
          return `<tr${time ? '' : ' class="hp-empty"'}>${time ? `<td>${p.la} (${p.ar})</td><td>${p[ctx.lang] || p.en}</td><td>${ctx.fmtTime(time)}</td>` : `<td colspan="3">${p.la} — ${ctx.t('noDepression')}</td>`}</tr>`;
        }).join('');
        tbl.innerHTML = `<table class="hp-table"><thead><tr><th>${L.prayerName} (la/ar)</th><th>${L.prayerName}</th><th>${L.prayerTime}</th></tr></thead><tbody>${rows}</tbody></table>`;
        
        // Nota del método
        const M = METHODS[method];
        const methodNote = L.methodNote
          .replace('{method}', M.name)
          .replace('{asr}', asr === 'hanafi' ? (ctx.lang === 'es' ? 'Hanafi (2 sombras)' : 'Hanafi (2 shadows)') : (ctx.lang === 'es' ? 'Shafiʿi (1 sombra)' : 'Shafiʿi (1 shadow)'))
          .replace('{ramadan}', ramadan ? (ctx.lang === 'en' ? 'Yes' : 'Sí') : (ctx.lang === 'en' ? 'No' : 'No'));
        const noteEl = el.querySelector('.hp-note');
        if (noteEl) noteEl.textContent = `${L.disclaimer} ${methodNote}`;
      };
      update();
      return { update };
    }
    
    if (section === 'prayers') {
      const prayers = prayerTimes(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd), { method, asr, ramadan });
      const tomorrow = addDays(ymd, 1);
      const tomorrowPrayers = prayerTimes(tomorrow, ctx.lat, ctx.lon, ctx.offsetFor(tomorrow), { method, asr, ramadan });
      
      el.innerHTML = `<div class="hp-clock">${controlsHtml}<p class="hp-sub">${M0.name}: ${angles}</p></div><section class="hp-card"><h2>${L.prayerTable}</h2><div data-table></div><p class="hp-warn">${L.disclaimer}</p></section>
        <section class="hp-card"><h2>${L.nextPrayer}</h2><div data-next></div></section>`;
      
      const tbl = el.querySelector('[data-table]');
      const rows = PRAYER_INFO.map(p => {
        const time = prayers[p.id];
        return `<tr data-prayer="${p.id}"${time ? '' : ' class="hp-empty"'}>${time ? `<td>${p.la} (${p.ar})</td><td>${p[ctx.lang] || p.en}</td><td>${ctx.fmtTime(time)}</td>` : `<td colspan="3">${p.la} — ${ctx.t('noDepression')}</td>`}</tr>`;
      }).join('');
      tbl.innerHTML = `<table class="hp-table"><thead><tr><th>${L.prayerName} (la/ar)</th><th>${L.prayerName}</th><th>${L.prayerTime}</th></tr></thead><tbody>${rows}</tbody></table>`;
      
      const nextEl = el.querySelector('[data-next]');
      bindControls();
      
      const update = (now = new Date()) => {
        // Encontrar próxima oración
        const allPrayers = [];
        PRAYER_INFO.forEach(p => {
          if (prayers[p.id]) allPrayers.push({ ...p, time: prayers[p.id] });
          if (tomorrowPrayers[p.id]) allPrayers.push({ ...p, time: tomorrowPrayers[p.id], tomorrow: true });
        });
        allPrayers.sort((a, b) => a.time.getTime() - b.time.getTime());
        
        let next = null;
        for (const p of allPrayers) {
          if (p.time.getTime() > now.getTime()) { next = p; break; }
        }
        
        if (next) {
          const diff = next.time.getTime() - now.getTime();
          const h = Math.floor(diff / 3600000);
          const m = Math.floor((diff % 3600000) / 60000);
          const s = Math.floor((diff % 60000) / 1000);
          const countdown = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
          nextEl.innerHTML = `<p class="hp-read-main">${next.la} (${next.ar}) · ${ctx.fmtTime(next.time)}</p><p class="hp-read-sub">${L.countdown}: ${countdown}</p>`;
        } else {
          nextEl.innerHTML = `<p class="hp-read-sub">—</p>`;
        }
        
        // Resaltar fila actual
        tbl.querySelectorAll('tr').forEach(tr => {
          const pid = tr.dataset.prayer;
          if (pid && prayers[pid]) {
            const isNext = next && next.id === pid;
            tr.classList.toggle('is-now', isNext);
          }
        });
      };
      update();
      return { update };
    }
    return undefined;
  },
  segments(ctx, dayStart) {
    const prefs = getPrefs();
    const method = prefs.method || 'MWL';
    const asr = prefs.asr || 'shafii';
    const ramadanSetting = prefs.ramadan || 'auto';
    
    // Base: 12 día + 12 noche (visibleDayBounds)
    const base = dayNightSegments(ctx, dayStart, visibleDayBounds(), 12, 12,
      (i) => ARABIC_NUMERALS[i],
      (i) => ARABIC_NUMERALS[i]
    );
    
    // Marcas de 6 min en cada oración
    const today = ymdOf(new Date(dayStart.getTime() + 12 * 3600000), ctx.tz);
    const days = [-1, 0, 1, 2].map(k => {
      const ymd = addDays(today, k);
      return prayerTimes(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd), { method, asr, ramadan: ramadanSetting === 'auto' ? getRamadanAuto(ymd) : ramadanSetting === 'yes' });
    });
    
    const marks = [];
    const prayerLabels = ['F', 'D', 'A', 'M', 'I']; // Fajr, Dhuhr, Asr, Maghrib, Isha (sunrise omitida)
    const prayerIds = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    
    for (let k = 0; k < 3; k++) {
      const p = days[k];
      prayerIds.forEach((id, idx) => {
        if (p[id]) {
          const start = new Date(p[id].getTime() - 180000); // 3 min antes
          const end = new Date(p[id].getTime() + 180000);  // 3 min después = 6 min total
          marks.push({ start, end, label: prayerLabels[idx], kind: 'mark', title: PRAYER_INFO.find(x => x.id === id).la });
        }
      });
    }
    
    return [...base, ...marks].sort((a, b) => a.start - b.start);
  },
  reading(now, ctx) {
    const prefs = getPrefs();
    const method = prefs.method || 'MWL';
    const asr = prefs.asr || 'shafii';
    const ramadanSetting = prefs.ramadan || 'auto';
    const ymd = ymdOf(now, ctx.tz);
    const ramadan = ramadanSetting === 'auto' ? getRamadanAuto(ymd) : ramadanSetting === 'yes';
    
    const r = zamaniyya(now, ctx.lat, ctx.lon, ctx.tz);
    if (r.polar) return { main: '—', sub: ctx.t(r.polar === 'day' ? 'polarDay' : 'polarNight') };
    
    const period = r.isDay ? ctx.t('day') : ctx.t('night');
    const main = `al-sāʿa ${r.hour} (${period})`;
    
    // Próxima oración
    const prayers = prayerTimes(ymd, ctx.lat, ctx.lon, ctx.offsetFor(ymd), { method, asr, ramadan });
    const tomorrow = addDays(ymd, 1);
    const tomorrowPrayers = prayerTimes(tomorrow, ctx.lat, ctx.lon, ctx.offsetFor(tomorrow), { method, asr, ramadan });
    
    const allPrayers = [];
    PRAYER_INFO.forEach(p => {
      if (prayers[p.id]) allPrayers.push({ ...p, time: prayers[p.id] });
      if (tomorrowPrayers[p.id]) allPrayers.push({ ...p, time: tomorrowPrayers[p.id] });
    });
    allPrayers.sort((a, b) => a.time.getTime() - b.time.getTime());
    
    let next = null;
    for (const p of allPrayers) {
      if (p.time.getTime() > now.getTime()) { next = p; break; }
    }
    
    let sub = '';
    if (next) {
      const diff = next.time.getTime() - now.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      sub = `${ctx.lang === 'es' ? 'Próxima' : 'Next'}: ${next.la} (${next.ar}) · ${ctx.fmtTime(next.time)} · ${ctx.lang === 'es' ? 'en' : 'in'} ${h} h ${m} min`;
    }
    return { main, sub };
  }
};