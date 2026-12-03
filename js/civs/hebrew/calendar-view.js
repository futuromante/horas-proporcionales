/**
 * js/ui/calendar-view.js
 * Calendario mensual doble hebreo/gregoriano, navegable, con festividades,
 * convertidor de fechas, opción diáspora/Israel.
 */

import { keyIn } from './zone.js';
import { gregorianPanelTitle, hebrewPanelTitle, hebrewRangeHtml } from './calendar-titles.js';
import { hebrewFromGregorian, gregorianFromHebrew, holidays, isLeapYear, daysInMonth, monthName, monthCivilFromReligious, HEBREW_EPOCH_RD } from '../../core/hebcal.js';
import { gregorianToRD, rdToGregorian } from '../../core/hebcal.js';

/**
 * Renderiza la vista de calendario.
 * @param {HTMLElement} container
 * @param {Object} ctx - { t, location, now, hebrewDate, gregorianDate, israelMode, onMonthChange, onYearChange, onModeChange, onConvert }
 */
export function renderCalendarView(container, ctx) {
  const { t, now, hebrewDate, gregorianDate, israelMode, onMonthChange, onYearChange, onModeChange, onConvert } = ctx;
  const cDict = t.calendar;
  const lang = ctx.lang || t.locale || 'es';

  // Fecha base para el mes mostrado (gregoriano)
  const baseDate = gregorianDate || now;
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth(); // 0-11

  // Generar calendarios
  const gregCal = generateGregorianCalendar(year, month);
  const hebCal = generateHebrewCalendar(year, month, israelMode);
  const gTitle = gregorianPanelTitle(year, month + 1, lang);
  const hTitle = hebrewPanelTitle(hebCal.hebYear, hebCal.hebMonth, lang);

  container.innerHTML = `
    <section class="calendar-panel" aria-labelledby="calendar-title">
      <header class="panel-header">
        <h2 id="calendar-title">${cDict.title}</h2>
        <div class="calendar-nav" role="group" aria-label="${cDict.month} / ${cDict.year}">
          <button type="button" id="cal-prev-year" class="btn btn-icon" aria-label="${cDict.prevYear}">«</button>
          <button type="button" id="cal-prev-month" class="btn btn-icon" aria-label="${cDict.prevMonth}">‹</button>
          <span id="cal-current-month" class="current-month" aria-label="${gTitle.aria}">
            <span class="cal-nav-greg">${gTitle.primary}</span>
            <span class="cal-nav-cross">${gTitle.rangeLatin} · ${hebrewRangeHtml(gTitle.rangeHe)}</span>
          </span>
          <button type="button" id="cal-next-month" class="btn btn-icon" aria-label="${cDict.nextMonth}">›</button>
          <button type="button" id="cal-next-year" class="btn btn-icon" aria-label="${cDict.nextYear}">»</button>
        </div>
        <div class="calendar-mode" role="group" aria-label="${cDict.locationMode}">
          <label><input type="radio" name="cal-mode" value="diaspora" ${!israelMode ? 'checked' : ''}> ${cDict.diaspora}</label>
          <label><input type="radio" name="cal-mode" value="israel" ${israelMode ? 'checked' : ''}> ${cDict.israel}</label>
        </div>
      </header>

      <div class="calendar-grids">
        <div class="calendar-grid gregorian" aria-label="${cDict.gregorian}: ${gTitle.aria}">
          <h3>
            <span class="cal-panel-kind">${cDict.gregorian}</span>
            <span class="cal-title-main">${gTitle.primary}</span>
            <span class="cal-title-cross">${gTitle.rangeLatin} · ${hebrewRangeHtml(gTitle.rangeHe)}</span>
          </h3>
          ${renderCalendarGrid(gregCal, cDict.weekDays, 'greg', t, now)}
        </div>
        <div class="calendar-grid hebrew" aria-label="${cDict.hebrew}: ${hTitle.aria}">
          <h3>
            <span class="cal-panel-kind">${cDict.hebrew}</span>
            <span class="cal-title-main">${hTitle.primaryLatin} · ${hebrewRangeHtml(hTitle.primaryHe)}</span>
            <span class="cal-title-cross">${hTitle.rangeGregorian}</span>
          </h3>
          ${renderCalendarGrid(hebCal, cDict.hebrewWeekDays, 'heb', t, now, israelMode)}
        </div>
      </div>

      <details class="calendar-converter" open>
        <summary>${cDict.converter}</summary>
        <div class="converter-row">
          <div class="converter-side">
            <h4>${cDict.toHebrew}</h4>
            <div class="date-inputs">
              <label>${cDict.gregorianDate}</label>
              <input type="date" id="conv-greg-date" value="${formatDateInput(baseDate)}">
              <button type="button" id="conv-to-heb" class="btn btn-primary">${cDict.convert}</button>
            </div>
            <div id="conv-heb-result" class="conv-result" aria-live="polite"></div>
          </div>
          <div class="converter-side">
            <h4>${cDict.toGregorian}</h4>
            <div class="date-inputs">
              <label>${cDict.hebrewDate}</label>
              <div class="heb-date-inputs">
                <select id="conv-heb-year" aria-label="${cDict.year}"></select>
                <select id="conv-heb-month" aria-label="${cDict.month}"></select>
                <select id="conv-heb-day" aria-label="${cDict.day}"></select>
              </div>
              <button type="button" id="conv-to-greg" class="btn btn-primary">${cDict.convert}</button>
            </div>
            <div id="conv-greg-result" class="conv-result" aria-live="polite"></div>
          </div>
        </div>
      </details>

      <details class="calendar-numbering-note">
        <summary>${cDict.religiousNumbering} / ${cDict.civilNumbering}</summary>
        <p>${cDict.numberingNote}</p>
      </details>
    </section>
  `;

  // Poblar selects del convertidor hebreo
  populateHebrewSelects(container, hebrewDate);

  // Event listeners navegación
  container.querySelector('#cal-prev-month').addEventListener('click', () => onMonthChange(-1));
  container.querySelector('#cal-next-month').addEventListener('click', () => onMonthChange(1));
  container.querySelector('#cal-prev-year').addEventListener('click', () => onYearChange(-1));
  container.querySelector('#cal-next-year').addEventListener('click', () => onYearChange(1));

  container.querySelectorAll('input[name="cal-mode"]').forEach(input => {
    input.addEventListener('change', (e) => onModeChange(e.target.value === 'israel'));
  });

  // Convertidor
  container.querySelector('#conv-to-heb').addEventListener('click', () => {
    const input = container.querySelector('#conv-greg-date').value;
    if (input) {
      const [y, m, d] = input.split('-').map(Number);
      onConvert('toHebrew', { year: y, month: m, day: d });
    }
  });

  container.querySelector('#conv-to-greg').addEventListener('click', () => {
    const year = parseInt(container.querySelector('#conv-heb-year').value, 10);
    const month = parseInt(container.querySelector('#conv-heb-month').value, 10);
    const day = parseInt(container.querySelector('#conv-heb-day').value, 10);
    if (year && month && day) {
      onConvert('toGregorian', { year, month, day });
    }
  });
}

/**
 * Genera datos de calendario gregoriano para un mes.
 */
function generateGregorianCalendar(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay(); // 0=Dom
  const daysInMonth = lastDay.getDate();

  const weeks = [];
  let week = [];
  // Días vacíos al inicio
  for (let i = 0; i < startDow; i++) week.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    week.push({ day: d, date: new Date(year, month, d) });
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  // Días vacíos al final
  while (week.length < 7 && week.length > 0) week.push(null);
  if (week.length > 0) weeks.push(week);

  return { year, month, weeks };
}

/**
 * Genera datos de calendario hebreo para el mes que se superpone al mes gregoriano dado.
 */
function generateHebrewCalendar(gregYear, gregMonth, israelMode) {
  // Encontrar el mes hebreo que contiene el 1 del mes gregoriano
  const firstGreg = new Date(gregYear, gregMonth, 1);
  const heb = hebrewFromGregorian({ year: firstGreg.getFullYear(), month: firstGreg.getMonth() + 1, day: 1 });
  const hebYear = heb.year;
  const hebMonth = heb.month; // religioso (Nisán=1)

  // Obtener días en ese mes hebreo
  const dim = daysInMonth(hebYear, hebMonth);
  const isLeap = isLeapYear(hebYear);

  // Encontrar día de semana del 1 del mes hebreo (en RD)
  const rdFirst = heb.hebrewToRD ? heb.hebrewToRD(hebYear, hebMonth, 1) : null;
  // Usar gregorianToRD del módulo
  const firstGregRD = gregorianToRD(firstGreg.getFullYear(), firstGreg.getMonth() + 1, 1);
  // El mes hebreo puede empezar antes o después del 1 gregoriano
  // Calcular RD del 1 hebreo
  const hebFirstRD = hebrewToRD(hebYear, hebMonth, 1);

  // Día de semana (0=Dom)
  const startDow = (hebFirstRD + 1) % 7; // RD 1 = Lunes → 1, Domingo = 0

  const weeks = [];
  let week = [];
  for (let i = 0; i < startDow; i++) week.push(null);
  for (let d = 1; d <= dim; d++) {
    const greg = gregorianFromHebrew(hebYear, hebMonth, d);
    const date = new Date(greg.year, greg.month - 1, greg.day);
    week.push({ day: d, date, gregDay: greg.day, hebDay: d, hebMonth, hebYear });
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  while (week.length < 7 && week.length > 0) week.push(null);
  if (week.length > 0) weeks.push(week);

  // Festividades para este mes hebreo
  const hol = holidays(hebYear, { israel: israelMode });
  const monthHols = hol.filter(h => h.hebrew.m === hebMonth);

  return { hebYear, hebMonth, isLeap, weeks, holidays: monthHols, monthName: monthName(hebMonth, 'es', isLeap) };
}

/**
 * Convierte fecha hebrea a RD (rata die).
 */
function hebrewToRD(year, month, day) {
  // Usar la función interna del módulo hebcal
  // Como no está exportada, reimplementamos la lógica básica
  // month es religioso (Nisán=1)
  const isLeap = isLeapYear(year);
  const civMonth = monthCivilFromReligious(month, isLeap);
  const rdTishrei1 = hebrewNewYear(year);
  let rd = rdTishrei1;
  for (let m = 1; m < civMonth; m++) {
    const relM = monthReligiousFromCivil(m, isLeap);
    rd += daysInMonth(year, relM);
  }
  rd += day - 1;
  return rd;
}

// Necesitamos importar estas funciones
import { hebrewNewYear, monthReligiousFromCivil, hebrewYearGematria, hebrewDayGematria } from '../../core/hebcal.js';

/**
 * Renderiza grid de calendario (SVG o tabla).
 */
function renderCalendarGrid(cal, weekDays, type, t, now, israelMode) {
  const cDict = t.calendar;
  const todayStr = keyIn(now);

  let html = '<table class="cal-table" role="grid"><thead><tr>';
  weekDays.forEach(wd => html += `<th scope="col" abbr="${wd}">${wd}</th>`);
  html += '</tr></thead><tbody>';

  cal.weeks.forEach(week => {
    html += '<tr>';
    week.forEach(cell => {
      if (!cell) {
        html += '<td class="empty" aria-hidden="true"></td>';
        return;
      }
      const dateStr = `${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, '0')}-${String(cell.date.getDate()).padStart(2, '0')}`;
      const isToday = dateStr === todayStr;
      const isHoliday = cell.holiday || (cal.holidays && cal.holidays.some(h => h.hebrew.d === cell.hebDay));

      let content = '';
      if (type === 'greg') {
        // En calendario gregoriano, mostrar día hebreo pequeño
        try {
          const heb = hebrewFromGregorian({ year: cell.date.getFullYear(), month: cell.date.getMonth() + 1, day: cell.date.getDate() });
          content = `<span class="heb-day">${heb.day}${HEBREW_DAY_SUFFIX[heb.day] || ''}</span>`;
        } catch (e) {}
      } else {
        // En calendario hebreo, mostrar día gregoriano pequeño
        content = `<span class="greg-day">${cell.gregDay}</span>`;
      }

      const classes = ['cal-cell', type, isToday ? 'today' : '', isHoliday ? 'holiday' : ''].filter(Boolean).join(' ');
      html += `<td class="${classes}" data-date="${dateStr}" role="gridcell" aria-selected="${isToday}" aria-label="${cell.date.toLocaleDateString(t.locale || 'es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}">
        <span class="day-number">${cell.day}</span>
        ${content}
        ${isHoliday ? '<span class="holiday-dot" aria-hidden="true">●</span>' : ''}
      </td>`;
    });
    html += '</tr>';
  });
  html += '</tbody></table>';
  return html;
}

const HEBREW_DAY_SUFFIX = {
  1: 'א׳', 2: 'ב׳', 3: 'ג׳', 4: 'ד׳', 5: 'ה׳', 6: 'ו׳', 7: 'ז׳', 8: 'ח׳', 9: 'ט׳',
  10: 'י׳', 11: 'י״א', 12: 'י״ב', 13: 'י״ג', 14: 'י״ד', 15: 'ט״ו', 16: 'ט״ז',
  17: 'י״ז', 18: 'י״ח', 19: 'י״ט', 20: 'כ׳', 21: 'כ״א', 22: 'כ״ב', 23: 'כ״ג', 24: 'כ״ד',
  25: 'כ״ה', 26: 'כ״ו', 27: 'כ״ז', 28: 'כ״ח', 29: 'כ״ט', 30: 'ל׳'
};

/**
 * Pobla los selects del convertidor hebreo.
 */
function populateHebrewSelects(container, currentHeb) {
  const yearSelect = container.querySelector('#conv-heb-year');
  const monthSelect = container.querySelector('#conv-heb-month');
  const daySelect = container.querySelector('#conv-heb-day');

  // Años: ±5 años alrededor del actual
  const currentYear = currentHeb?.year || hebrewFromGregorian({ year: new Date().getFullYear(), month: new Date().getMonth() + 1, day: new Date().getDate() }).year;
  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = `${y} (${hebrewYearGematria(y)})`;
    if (y === currentYear) opt.selected = true;
    yearSelect.appendChild(opt);
  }

  // Meses: usar mes religioso actual para determinar si bisiesto
  const isLeap = isLeapYear(currentYear);
  const months = isLeap ? 13 : 12;
  for (let m = 1; m <= months; m++) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = monthName(m, 'es', isLeap);
    if (m === currentHeb?.month) opt.selected = true;
    monthSelect.appendChild(opt);
  }

  // Días: actualizar cuando cambie mes/año
  function updateDays() {
    const y = parseInt(yearSelect.value, 10);
    const m = parseInt(monthSelect.value, 10);
    const dim = daysInMonth(y, m);
    daySelect.innerHTML = '';
    for (let d = 1; d <= dim; d++) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = `${d} (${hebrewDayGematria(d)})`;
      if (d === currentHeb?.day) opt.selected = true;
      daySelect.appendChild(opt);
    }
  }
  yearSelect.addEventListener('change', updateDays);
  monthSelect.addEventListener('change', updateDays);
  updateDays();
}

function formatMonthYear(year, month, t) {
  const date = new Date(year, month, 1);
  return date.toLocaleDateString(t.locale || 'es-ES', { month: 'long', year: 'numeric' });
}

function formatDateInput(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Actualiza resultado de conversión.
 */
export function updateConversionResult(container, direction, result, t) {
  const cDict = t.calendar;
  const target = direction === 'toHebrew' ? '#conv-heb-result' : '#conv-greg-result';
  const el = container.querySelector(target);
  if (!el) return;

  if (direction === 'toHebrew') {
    el.innerHTML = `<strong>${cDict.hebrewDate}:</strong> ${result.day} de ${result.monthName.es} de ${result.year} (${result.monthName.he})`;
    // Actualizar selects
    container.querySelector('#conv-heb-year').value = result.year;
    container.querySelector('#conv-heb-month').value = result.month;
    container.querySelector('#conv-heb-day').value = result.day;
  } else {
    el.innerHTML = `<strong>${cDict.gregorianDate}:</strong> ${result.day}/${result.month}/${result.year}`;
    container.querySelector('#conv-greg-date').value = `${result.year}-${String(result.month).padStart(2,'0')}-${String(result.day).padStart(2,'0')}`;
  }
}