/**
 * js/content/welcome.js — Contenido de la pestaña Bienvenida.
 * Formato: { es: { title, lead, sections: [{h, html}] }, en: {...}, he: { title, lead, sections: [{h, html}] } }
 * Solo hechos de docs/FUENTES-VERIFICADAS.md.
 * Textos en castellano rioplatense neutro, inglés equivalente, hebreo solo title/lead/una sección.
 * HTML simple: <p>, <ul>, <li>, <em>, <strong>, <blockquote>, <table>, <p class="hp-src"> para fuentes.
 */

export const WELCOME = {
  es: {
    title: 'Horas proporcionales',
    lead: 'Una hora que se ajusta a la luz que vive la gente, y no la vida a la hora.',
    sections: [
      {
        h: 'Una hora que respira con la luz',
        html: `
          <p>Una <strong>hora proporcional</strong> (también llamada hora temporal o estacional) divide el día de luz —desde su inicio hasta su fin— en 12 partes iguales. Lo mismo hace con la noche: desde el final del día hasta el inicio del siguiente, 12 partes iguales. Por eso, en verano una hora diurna dura más que una hora nocturna, y en invierno ocurre lo contrario.</p>
          <p>En el Mediterráneo, una hora diurna de invierno dura alrededor de <strong>45 minutos</strong> de reloj igual, mientras que en el solsticio de verano llega a <strong>75 minutos</strong> aproximadamente (Wikipedia, «Roman timekeeping», citando a Laurence 2006). La noche muestra el patrón inverso.</p>
          <p>Esta manera de medir el tiempo hace que el día de trabajo, la oración y el descanso se repartan en 12 partes idénticas tanto en enero como en julio. La hora se estira o se encoge con la luz; la vida no se fuerza a entrar en una caja rígida.</p>
          <p class="hp-src">Fuentes: Meeus (1998), <i>Astronomical algorithms</i>; NOAA GML Solar Calculator; Wikipedia, «Roman timekeeping» (Laurence 2006).</p>
        `
      },
      {
        h: 'El fenómeno astronómico',
        html: `
          <p>El largo del día de luz depende de dos factores: la <strong>declinación del sol</strong> (que cambia a lo largo del año por la inclinación del eje terrestre, ~23,44°) y la <strong>latitud</strong> del observador. La mitad del arco diurno H se calcula con la fórmula:</p>
          <p><code>cos H = (sen h₀ − sen φ sen δ) / (cos φ cos δ)</code></p>
          <p>donde <code>h₀ = −0,833°</code> corresponde a la salida/puesta visible (refracción atmosférica 34′ + semidiámetro solar 16′). Meeus (1998); NOAA GML.</p>
          <p>En los equinoccios el día dura ~12 horas en todo el planeta. Cerca del ecuador apenas cambia a lo largo del año. En latitudes altas la variación es extrema: hay días y noches polares (el sol no sale o no se pone).</p>
          <p>Cada tradición eligió un límite distinto para definir «el día»:</p>
          <ul>
            <li>Salida/puesta visible (h₀ = −0,833°).</li>
            <li>Alba a 16,1° bajo el horizonte (72 minutos antes de la salida).</li>
            <li>En Japón, 7°21′40″ bajo el horizonte (calendario Kansei, 1798; Tenpō, 1844; NAOJ y <i>Rika Nenpyō</i> lo mantienen para «夜明/日暮», algo más profundo que el crepúsculo civil (6°)).</li>
            <li>En el islam, 18° y otros ángulos de depresión para Fajr e Isha según el método (MWL 18°/17°, ISNA 15°/15°, Egipcio 19,5°/17,5°, Umm al‑Qura 18,5° / Isha = Maghrib + 90 min, 120 en Ramadán).</li>
            <li>Puesta + 36 minutos (2,5 koku) para las vigilias chinas (<i>hun</i>).</li>
          </ul>
          <p>Además, la <strong>ecuación del tiempo</strong> hace que el reloj de sol adelante hasta ~16 min 33 s (c. 3 nov) o atrase hasta ~14 min 6 s (c. 12 feb) respecto del reloj medio (PrayTimes.org).</p>
          <p><em>Invitación:</em> usa el <strong>laboratorio interactivo</strong> que está arriba de estos textos para ver cómo cambian el arco diurno, las horas temporales y los límites de cada tradición al mover la fecha y la latitud.</p>
          <p class="hp-src">Fuentes: Meeus (1998); NOAA GML; PrayTimes.org «Prayer Times Calculation»; NAOJ / <i>Rika Nenpyō</i>; Hoyanagi (1977)</p>
        `
      },
      {
        h: 'El tiempo humano',
        html: `
          <p>Durante milenios, las horas fueron <strong>desiguales</strong> (<em>kairikai</em> / <em>horae temporales</em> / <em>shaot zmaniot</em> / <em>toki</em> / <em>al‑sāʿāt al‑zamāniyya</em>): 12 partes del día de luz y 12 de la noche. La hora <strong>igual</strong> (<em>isēmerinai</em> / <em>horae aequinoctiales</em>), de 1/24 del día completo, era herramienta de astrónomos (Hiparco, Ptolomeo, <i>Almagesto</i> II.9).</p>
          <ul>
            <li><strong>Egipto</strong>: clepsidra de Karnak (s. XIV a. C.) con escalas mensuales para 12 horas nocturnas desiguales.</li>
            <li><strong>Grecia</strong>: Hiparco distingue horas estacionales y equinocciales; Ptolomeo usa equinocciales para cálculo.</li>
            <li><strong>Roma</strong>: reloj de sol traído como botín samnita ~293 a. C. (Plinio); primer reloj para la latitud de Roma en 164 a. C. Día natural de salida a puesta en 12 horas (<em>prima</em>…<em>duodecima</em>); noche en 4 <em>vigiliae</em> de 3 horas. Día civil de medianoche a medianoche.</li>
            <li><strong>Talmud y halajá</strong>: Mishná Berajot 1:2 y 4:1; Rambam (Com. Berajot 1:2) define explícitamente: «todas las horas de la Mishná son horas zmaniot: 12 en el día y 12 en la noche». Escuelas Gra (salida–puesta) y Magen Avraham (alot–tzet 72 min / 16,1°).</li>
            <li><strong>Monasterios</strong>: Regla de San Benito caps. 8 y 16 (s. VI): siete oficios diurnos (Sal 119:164) y vigilias a medianoche (Sal 119:62); en invierno, levantarse a la 8.ª hora de la noche.</li>
            <li><strong>Islam</strong>: astrónomos grabaron arcos de horas desiguales en astrolabios (ej. al‑Sahlī 1067) junto a líneas de oración; cinco oraciones definidas por posición solar.</li>
            <li><strong>China</strong>: 12 <em>shichen</em> iguales y fijos + 100 <em>ke</em> (96 desde 1645); 5 vigilias nocturnas (<em>geng</em>) variables del <em>hun</em> (puesta + 36 min) al <em>dan</em> (salida − 36 min). Mismo método en Corea (sistema <em>gyeongjeom</em>).</li>
            <li><strong>Japón Edo</strong>: <em>futeijihō</em>, 6 <em>toki</em> diurnos y 6 nocturnos desde alba/crepúsculo a 7°21′40″ (Kansei/Tenpō) o ±36 min (Jōkyō); ramas del zodíaco y campanadas 6‑5‑4‑9‑8‑7; sistema termina el 1/1/1873.</li>
          </ul>
          <p>La hora igual se impuso con el <strong>reloj mecánico desde el s. XIV</strong> en Europa (Dohrn‑van Rossum 1996; Mills 2000) y en Japón recién en 1873.</p>
          <p class="hp-src">Fuentes: LSJ / Perseus (ὥρα); Ptolomeo, <i>Almagesto</i> II.9; Wikipedia «Equinoctial hours»; Dohrn‑van Rossum (1996); Mills (2000).</p>
        `
      },
      {
        h: 'La medida humana',
        html: `
          <p>Las unidades nacieron del cuerpo y de la experiencia: el codo, el pie, el palmo. La <strong>hora proporcional</strong> es una unidad de tiempo nacida de la luz que vive la gente: el día de trabajo, la oración y el descanso se reparten en 12 partes iguales tanto en enero como en julio. Una hora que se ajusta a la vida, no la vida a la hora.</p>
          <p>La hora igual facilitó la coordinación a distancia, los horarios de tren, la navegación y la ciencia; pero separó el reloj del cielo. Hoy, la mayor parte de la humanidad vive bajo una convención que no respira con el sol.</p>
          <p>Esta aplicación no propone volver atrás. Propone <strong>recordar</strong> que existió —y existe— otra manera de habitar el tiempo: una hora que nace y muere con la luz de cada día.</p>
          <p class="hp-src">Fuentes: Idea de «medida humana» a partir de unidades corporales (codo, pie, palmo) y de la hora como fracción del día de luz. Transición a hora igual: Dohrn‑van Rossum (1996); Mills (2000).</p>
        `
      },
      {
        h: 'Cómo usar esta aplicación',
        html: `
          <ul>
            <li><strong>Comparar</strong>: todos los relojes en el mismo instante sobre las 24 horas civiles.</li>
            <li>Cada civilización tiene sus pestañas: <strong>Reloj</strong>, <strong>Aprender</strong>, <strong>Museo</strong>.</li>
            <li><strong>Ubicación</strong>: por GPS del navegador (una vez) o aproximada por zona horaria del sistema (ciudad de <code>js/data/tz-cities.js</code>). La ubicación <strong>nunca sale del dispositivo</strong> (se guarda en <code>localStorage</code>).</li>
            <li><strong>Precisión</strong>: cálculo astronómico NOAA/Meeus validado contra <strong>hebcal</strong> (zmanim hebreos, ≤ 90 s) y <strong>Aladhan / PrayTimes</strong> (oraciones islámicas en 4 ciudades, ≤ 2 min); japonés contra la definición NAOJ (7°21′40″).</li>
            <li><strong>Aviso</strong>: para la práctica religiosa, consultar a la comunidad o autoridad local.</li>
          </ul>
          <p class="hp-src">Fuentes: Especificación de la app (SPEC.md); validaciones heredadas de <i>shaot‑zmaniot</i> ; Aladhan API ; NAOJ / <i>Rika Nenpyō</i> .</p>
        `
      }
    ]
  },
  en: {
    title: 'Proportional hours',
    lead: 'An hour that fits the light people live by, not life forced into the hour.',
    sections: [
      {
        h: 'An hour that breathes with the light',
        html: `
          <p>A <strong>proportional hour</strong> (also called temporal or seasonal hour) divides the daylight period —from its beginning to its end— into 12 equal parts. It does the same with the night: from the end of day to the beginning of the next, 12 equal parts. That is why in summer a daytime hour lasts longer than a nighttime hour, and in winter the opposite occurs.</p>
          <p>In the Mediterranean, a winter daytime hour lasts about <strong>45 minutes</strong> of equal time, while at the summer solstice it reaches roughly <strong>75 minutes</strong> (Wikipedia, «Roman timekeeping», citing Laurence 2006). The night shows the inverse pattern.</p>
          <p>This way of measuring time makes the working day, prayer, and rest divide into 12 identical parts in January as in July. The hour stretches or shrinks with the light; life is not forced into a rigid box.</p>
          <p class="hp-src">Sources: Meeus (1998), <i>Astronomical algorithms</i>; NOAA GML Solar Calculator; Wikipedia, «Roman timekeeping» (Laurence 2006).</p>
        `
      },
      {
        h: 'The astronomical phenomenon',
        html: `
          <p>The length of the daylight period depends on two factors: the <strong>solar declination</strong> (changing through the year due to Earth's axial tilt, ~23.44°) and the observer's <strong>latitude</strong>. Half the diurnal arc H is given by:</p>
          <p><code>cos H = (sin h₀ − sin φ sin δ) / (cos φ cos δ)</code></p>
          <p>where <code>h₀ = −0.833°</code> corresponds to visible sunrise/sunset (atmospheric refraction 34′ + solar semidiameter 16′). Meeus (1998); NOAA GML.</p>
          <p>At the equinoxes the day lasts ~12 hours everywhere. Near the equator it hardly changes through the year. At high latitudes the variation is extreme: polar days and nights (the sun does not set or does not rise).</p>
          <p>Each tradition chose a different limit to define «the day»:</p>
          <ul>
            <li>Visible sunrise/sunset (h₀ = −0.833°).</li>
            <li>Dawn at 16.1° below the horizon (72 minutes before sunrise).</li>
            <li>In Japan, 7°21′40″ below the horizon (Kansei calendar, 1798; Tenpō, 1844; NAOJ and <i>Rika Nenpyō</i> keep this for «夜明/日暮», somewhat deeper than civil twilight (6°)).</li>
            <li>In Islam, 18° and other depression angles for Fajr and Isha depending on the method (MWL 18°/17°, ISNA 15°/15°, Egyptian 19.5°/17.5°, Umm al‑Qura 18.5° / Isha = Maghrib + 90 min, 120 in Ramadan).</li>
            <li>Sunset + 36 minutes (2.5 koku) for Chinese night watches (<i>hun</i>).</li>
          </ul>
          <p>The <strong>equation of time</strong> makes the sundial run fast by up to ~16 min 33 s (c. 3 Nov) or slow by up to ~14 min 6 s (c. 12 Feb) relative to mean time (PrayTimes.org).</p>
          <p><em>Invitation:</em> use the <strong>interactive laboratory</strong> above these texts to see how the diurnal arc, temporal hours, and each tradition's limits change when you move the date and latitude.</p>
          <p class="hp-src">Sources: Meeus (1998); NOAA GML; PrayTimes.org «Prayer Times Calculation»; NAOJ / <i>Rika Nenpyō</i>; Hoyanagi (1977)</p>
        `
      },
      {
        h: 'Human time',
        html: `
          <p>For millennia, hours were <strong>unequal</strong> (<em>kairikai</em> / <em>horae temporales</em> / <em>shaot zmaniot</em> / <em>toki</em> / <em>al‑sāʿāt al‑zamāniyya</em>): 12 parts of daylight and 12 of night. The <strong>equal hour</strong> (<em>isēmerinai</em> / <em>horae aequinoctiales</em>), 1/24 of the full day, was an astronomers' tool (Hipparchus, Ptolemy, <i>Almagest</i> II.9).</p>
          <ul>
            <li><strong>Egypt</strong>: Karnak clepsydra (14th c. BCE) with monthly scales for 12 unequal night hours.</li>
            <li><strong>Greece</strong>: Hipparchus distinguishes seasonal and equinoctial hours; Ptolemy uses equinoctial for calculation.</li>
            <li><strong>Rome</strong>: sundial brought as Samnite spoils ~293 BCE (Pliny); first sundial for Rome's latitude 164 BCE. Natural day from sunrise to sunset in 12 hours (<em>prima</em>…<em>duodecima</em>); night in 4 <em>vigiliae</em> of 3 hours. Civil day midnight to midnight.</li>
            <li><strong>Talmud and halakha</strong>: Mishnah Berakhot 1:2 and 4:1; Maimonides (Com. Berakhot 1:2) explicitly defines: «all hours in the Mishnah are zmaniot hours: 12 in the day and 12 in the night». Gra school (sunrise–sunset) and Magen Avraham (alot–tzet 72 min / 16.1°).</li>
            <li><strong>Monasteries</strong>: Rule of St Benedict chs. 8 and 16 (6th c.): seven daytime offices (Ps 119:164) and vigils at midnight (Ps 119:62); in winter, rise at the 8th hour of the night.</li>
            <li><strong>Islam</strong>: astronomers engraved unequal-hour arcs on astrolabes (e.g., al‑Sahlī 1067) alongside prayer lines; five prayers defined by solar position.</li>
            <li><strong>China</strong>: 12 fixed equal <em>shichen</em> + 100 <em>ke</em> (96 from 1645); 5 variable night watches (<em>geng</em>) from <em>hun</em> (sunset + 36 min) to <em>dan</em> (sunrise − 36 min). Same method in Korea (<em>gyeongjeom</em> system).</li>
            <li><strong>Edo Japan</strong>: <em>futeijihō</em>, 6 daytime and 6 nighttime <em>toki</em> from dawn/dusk at 7°21′40″ (Kansei/Tenpō) or ±36 min (Jōkyō); zodiac branches and bell strikes 6‑5‑4‑9‑8‑7; system ended 1 Jan 1873.</li>
          </ul>
          <p>The equal hour prevailed with the <strong>mechanical clock from the 14th century</strong> in Europe (Dohrn‑van Rossum 1996; Mills 2000) and in Japan only in 1873.</p>
          <p class="hp-src">Sources: LSJ / Perseus (ὥρα); Ptolemy, <i>Almagest</i> II.9; Wikipedia «Equinoctial hours»; Dohrn‑van Rossum (1996); Mills (2000).</p>
        `
      },
      {
        h: 'The human measure',
        html: `
          <p>Units were born from the body and experience: the cubit, the foot, the palm. The <strong>proportional hour</strong> is a unit of time born from the light people live by: the working day, prayer, and rest divide into 12 equal parts in January as in July. An hour that adjusts to life, not life to the hour.</p>
          <p>The equal hour enabled long‑distance coordination, train schedules, navigation, and science; but it severed the clock from the sky. Today, most of humanity lives under a convention that does not breathe with the sun.</p>
          <p>This app does not propose going back. It proposes <strong>remembering</strong> that another way of inhabiting time existed —and exists—: an hour that is born and dies with each day's light.</p>
          <p class="hp-src">Sources: Idea of «human measure» from bodily units (cubit, foot, palm) and the hour as a fraction of the daylight period. Transition to equal hour: Dohrn‑van Rossum (1996); Mills (2000).</p>
        `
      },
      {
        h: 'How to use this application',
        html: `
          <ul>
            <li><strong>Compare</strong>: all clocks at the same instant over the 24 civil hours.</li>
            <li>Each civilization has its tabs: <strong>Clock</strong>, <strong>Learn</strong>, <strong>Museum</strong>.</li>
            <li><strong>Location</strong>: via browser GPS (once) or approximated by system time zone (city from <code>js/data/tz-cities.js</code>). Location <strong>never leaves the device</strong> (stored in <code>localStorage</code>).</li>
            <li><strong>Precision</strong>: NOAA/Meeus astronomical calculation validated against <strong>hebcal</strong> (Hebrew zmanim, ≤ 90 s) and <strong>Aladhan / PrayTimes</strong> (Islamic prayers in 4 cities, ≤ 2 min); Japanese against NAOJ definition (7°21′40″).</li>
            <li><strong>Notice</strong>: for religious practice, consult your community or local authority.</li>
          </ul>
          <p class="hp-src">Sources: App specification (SPEC.md); validations inherited from <i>shaot‑zmaniot</i> ; Aladhan API ; NAOJ / <i>Rika Nenpyō</i> .</p>
        `
      }
    ]
  },
  he: {
    title: 'שעות זמניות',
    lead: 'שעה שמתאימה לאור שאנשים חיים בו, לא החיים לשעה.',
    sections: [
      {
        h: 'מבוא קצר',
        html: `
          <p>שעה זמנית (פרופורציונלית) מחלקת את היום —מהתחלתו עד סופו— ל‑12 חלקים שווים. כך גם הלילה. בקיץ שעת יום ארוכה משעת לילה, ובחורף ההפך. בים התיכון שעת יום חורפית ≈ 45 דקות, וקיצית ≈ 75 דקות (ויקיפדיה, «Roman timekeeping», לורנס 2006).</p>
          <p>האפליקציה משווה את כל השיטות, מחשבת בדיוק אסטרונומי (NOAA/Meeus), מאומתת מול hebcal (≤ 90 ש׳) ו‑Aladhan/PrayTimes (≤ 2 דק׳). לפרקטיקה דתית — התייעצו עם הקהילה או הסמכות המקומית.</p>
          <p class="hp-src">מקורות: Meeus (1998); NOAA GML; PrayTimes.org; NAOJ/<i>Rika Nenpyō</i></p>
        `
      }
    ]
  }
};