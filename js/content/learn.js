/**
 * js/content/learn.js — Contenido de la pestaña Aprender por civilización.
 * Formato: { <civ>: { es: [{h, html}], en: [...] } }
 * Civilizaciones: roman, canonical, japanese, islamic, chinese (hebrew NO: tiene pestaña heredada).
 * 4–6 secciones por civilización, con fuentes al final de cada sección (<p class="hp-src">).
 * Solo hechos de docs/FUENTES-VERIFICADAS.md.
 */

export const LEARN = {
  roman: {
    es: [
      {
        h: 'Las horae del día natural',
        html: `
          <p>El día natural romano iba de la <strong>salida a la puesta del sol</strong> y se dividía en 12 <em>horae</em> (horas temporales): <em>hora prima, secunda, tertia, quarta, quinta, sexta, septima, octava, nona, decima, undecima, duodecima</em>. Para distinguir día de noche se usaban las expresiones <em>prima diei hora</em> y <em>prima noctis hora</em> (Plinio; Censorino, <i>De die natali</i>).</p>
          <p>El <strong>día civil</strong> (<em>dies civilis</strong>) corría de medianoche a medianoche, como hoy.</p>
          <p class="hp-src">Fuentes: Wikipedia, «Roman timekeeping» (Aldrete 2004; Censorino)</p>
        `
      },
      {
        h: 'Las vigiliae: cuatro guardias de la noche',
        html: `
          <p>La noche (puesta a salida) se dividía en cuatro <em>vigiliae</em> (guardias militares), cada una de tres <strong>horas nocturnas</strong>: <em>vigilia prima, secunda, tertia, quarta</em>. Así, la noche también tenía 12 horas, pero de distinta duración que las diurnas salvo en los equinoccios.</p>
          <p class="hp-src">Fuentes: Wikipedia, «Roman timekeeping» (diagrama «horae y vigiliae»)</p>
        `
      },
      {
        h: 'Relojes de sol: del botín samnita al primer reloj para Roma',
        html: `
          <p>Según Plinio, el primer reloj de sol llegó a Roma como botín de la guerra samnita hacia el <strong>293 a. C.</strong> El primer reloj de sol <strong>hecho para la latitud de Roma</strong> data del <strong>164 a. C.</strong> (Censorino). Los hemiciclos (relojes de sol cóncavos) fueron muy comunes: Gibbs catalogó 75, 8 de Pompeya.</p>
          <p class="hp-src">Fuentes: Wikipedia, «Roman timekeeping» (Plinio, Aldrete 2004, Censorino); Mills (2000) <i>Bulletin of the British Sundial Society</i></p>
        `
      },
      {
        h: 'Calendario juliano: Kalendae, Nonae, Idus y cuenta inclusiva',
        html: `
          <p>El calendario romano usaba tres hitos fijos por mes:</p>
          <ul>
            <li><strong>Kalendae</strong> = día 1.</li>
            <li><strong>Nonae</strong> = día 5 (día 7 en marzo, mayo, julio, octubre).</li>
            <li><strong>Idus</strong> = día 13 (día 15 en esos cuatro meses).</li>
          </ul>
          <p>Los demás días se cuentan <strong>hacia atrás, en forma inclusiva</strong>, hasta la siguiente fecha fija: <em>ante diem III Nonas</em> (3 días antes de las Nonas, contando ambos extremos), <em>pridie Idus</em> (víspera de los Idus).</p>
          <p><strong>Ejemplo</strong>: 14 de marzo = <em>pridie Idus Martias</em>; 15 de marzo = <em>Idibus Martiis</em>.</p>
          <p>El año bisiesto insertaba un día doble: <em>bis sextum</em> (el sexto día antes de las Kalendas de marzo, contado dos veces).</p>
          <p class="hp-src">Fuentes: Wikipedia, «Roman calendar»</p>
        `
      },
      {
        h: 'Legado: siesta, noon y las horas canónicas',
        html: `
          <p><strong>Siesta</strong> viene de <em>sexta hora</em> (la sexta hora del día, ~mediodía solar). Las horas canónicas <em>prima, tercia, sexta, nona</em> toman su nombre del reloj romano. El inglés <strong>noon</strong> viene de <em>nona</em> (la oración de la novena hora, ~15 h solar, se corrió al mediodía civil; cambio completo hacia 1300).</p>
          <p class="hp-src">Fuentes: Wikipedia, «Roman timekeeping»</p>
        `
      }
    ],
    en: [
      {
        h: 'The horae of the natural day',
        html: `
          <p>The Roman natural day ran from <strong>sunrise to sunset</strong> and was divided into 12 <em>horae</em> (temporal hours): <em>hora prima, secunda, tertia, quarta, quinta, sexta, septima, octava, nona, decima, undecima, duodecima</em>. To distinguish day from night the phrases <em>prima diei hora</em> and <em>prima noctis hora</em> were used (Pliny; Censorinus, <i>De die natali</i>).</p>
          <p>The <strong>civil day</strong> (<em>dies civilis</strong>) ran midnight to midnight, as today.</p>
          <p class="hp-src">Sources: Wikipedia, «Roman timekeeping» (Aldrete 2004; Censorinus)</p>
        `
      },
      {
        h: 'The vigiliae: four night watches',
        html: `
          <p>The night (sunset to sunrise) was divided into four <em>vigiliae</em> (military watches), each of three <strong>night hours</strong>: <em>vigilia prima, secunda, tertia, quarta</em>. Thus the night also had 12 hours, but of different length than the daytime ones except at the equinoxes.</p>
          <p class="hp-src">Sources: Wikipedia, «Roman timekeeping» (diagram «horae and vigiliae»)</p>
        `
      },
      {
        h: 'Sundials: from Samnite spoils to the first dial for Rome',
        html: `
          <p>According to Pliny, the first sundial arrived in Rome as spoils of the Samnite war c. <strong>293 BCE</strong>. The first sundial <strong>made for Rome's latitude</strong> dates to <strong>164 BCE</strong> (Censorinus). Hemispherical sundials (hemicyclia) were common: Gibbs catalogued 75, 8 from Pompeii.</p>
          <p class="hp-src">Sources: Wikipedia, «Roman timekeeping» (Pliny, Aldrete 2004, Censorinus); Mills (2000) <i>Bulletin of the British Sundial Society</i></p>
        `
      },
      {
        h: 'Julian calendar: Kalendae, Nonae, Idus and inclusive count',
        html: `
          <p>The Roman calendar used three fixed points per month:</p>
          <ul>
            <li><strong>Kalendae</strong> = day 1.</li>
            <li><strong>Nonae</strong> = day 5 (day 7 in March, May, July, October).</li>
            <li><strong>Idus</strong> = day 13 (day 15 in those four months).</li>
          </ul>
          <p>Other days are counted <strong>backwards, inclusively</strong>, to the next fixed point: <em>ante diem III Nonas</em> (3 days before the Nones, counting both ends), <em>pridie Idus</em> (eve of the Ides).</p>
          <p><strong>Example</strong>: 14 March = <em>pridie Idus Martias</em>; 15 March = <em>Idibus Martiis</em>.</p>
          <p>The leap year inserted a doubled day: <em>bis sextum</em> (the 6th day before the Kalends of March, counted twice).</p>
          <p class="hp-src">Sources: Wikipedia, «Roman calendar»</p>
        `
      },
      {
        h: 'Legacy: siesta, noon, and the canonical hours',
        html: `
          <p><strong>Siesta</strong> comes from <em>sexta hora</em> (the 6th hour of the day, ~solar noon). The canonical hours <em>prima, tercia, sexta, nona</em> take their names from the Roman clock. English <strong>noon</strong> comes from <em>nona</em> (the 9th-hour prayer, ~3 pm solar, shifted to civil midday; complete shift by ~1300).</p>
          <p class="hp-src">Sources: Wikipedia, «Roman timekeeping»</p>
        `
      }
    ]
  },

  canonical: {
    es: [
      {
        h: 'Horas kairikai vs. isēmerinai: Grecia y la astronomía helenística',
        html: `
          <p>Los griegos distinguían <em>hōrai kairikai</em> (horas estacionales/temporales: 12 partes desiguales del día o de la noche) de <em>hōrai isēmerinai</em> (horas equinocciales: 1/24 del día completo). <strong>Hiparco</strong> sistematizó la distinción; <strong>Ptolomeo</strong> en el <i>Almagesto</i> II.9 usa horas equinocciales para cálculo astronómico y reconoce las temporales para uso civil. La <strong>Torre de los Vientos</strong> (Horologion de Andrónico de Cirro, Atenas, ~100–50 a. C.) tenía relojes de sol en sus ocho caras y un reloj de agua interno.</p>
          <p class="hp-src">Fuentes: LSJ / Perseus (ὥρα); Ptolomeo, <i>Almagesto</i> II.9; Wikipedia «Equinoctial hours»</p>
        `
      },
      {
        h: 'La Regla de San Benito: siete oficios y la vigilia de medianoche',
        html: `
          <p>La Regla (s. VI) prescribe <strong>siete oficios diurnos</strong> («Siete veces al día te alabé», Sal 119[118]:164, cap. 16): <em>Laudes</em> (<em>matutinum</em>), <em>Prima</em>, <em>Tercia</em>, <em>Sexta</em>, <em>Nona</em>, <em>Vísperas</em>, <em>Completas</em>. Y un oficio nocturno: <strong>Vigilias / Maitines</strong> («A medianoche me levantaba a alabarte», Sal 119:62). Cap. 8: en invierno (1 nov.–Pascua) los monjes se levantan «a la octava hora de la noche».</p>
          <p class="hp-src">Fuentes: Regla de San Benito caps. 8 y 16 (pressbooks.palni.org / ecatholic2000.com)</p>
        `
      },
      {
        h: 'Correspondencia aproximada que usa la app (convención, no dogma)',
        html: `
          <p>La app adopta una correspondencia <strong>aproximada</strong> entre horas temporales y oficios canónicos (las costumbres variaron según época, orden y región):</p>
          <table>
            <thead><tr><th>Oficio</th><th>Referencia en horas temporales (app)</th></tr></thead>
            <tbody>
              <tr><td>Laudes</td><td>Al alba (antes de la salida)</td></tr>
              <tr><td>Prima</td><td>Comienzo de la 1.ª hora del día (salida del sol)</td></tr>
              <tr><td>Tercia</td><td>Final de la 3.ª hora del día</td></tr>
              <tr><td>Sexta</td><td>Final de la 6.ª hora (mediodía solar)</td></tr>
              <tr><td>Nona</td><td>Final de la 9.ª hora del día</td></tr>
              <tr><td>Vísperas</td><td>Final de la 11.ª hora (antes de la puesta)</td></tr>
              <tr><td>Completas</td><td>Comienzo de la noche (final de la 1.ª hora nocturna)</td></tr>
              <tr><td>Vigilias (invierno)</td><td>8.ª hora de la noche</td></tr>
            </tbody>
          </table>
          <p><em>Aviso: esta tabla es una convención de la app; las prácticas reales variaron.</em></p>
          <p class="hp-src">Fuentes: Regla de San Benito caps. 8, 16</p>
        `
      },
      {
        h: 'Horologion bizantino y reloj de Kirkdale',
        html: `
          <p>El <strong>Horologion bizantino</strong> (oficios de la Iglesia de Oriente) incluye: Hora Primera, Tercera, Sexta y Novena, Vísperas, Completas, Mesonýktikon (oficio de medianoche) y Orthros. Se mencionan solo los nombres; los horarios no están verificados en detalle.</p>
          <p>El <strong>reloj de sol anglosajón de Kirkdale</strong> (St Gregory's Minster, North Yorkshire, 1055–1065): semicírculo dividido en ocho «tides»; inscripción en inglés antiguo «Þis is dæges solmerca æt ilcum tide» = «este es el marcador solar del día en cada hora» (o «para cada hora canónica»); autores: Hawarð y el sacerdote Brand. In situ.</p>
          <p class="hp-src">Fuentes: Corpus of Anglo‑Saxon Stone Sculpture vol. 3; VCH Yorkshire North vol. 1.</p>
        `
      }
    ],
    en: [
      {
        h: 'Kairikai vs. isēmerinai hours: Greece and Hellenistic astronomy',
        html: `
          <p>Greeks distinguished <em>hōrai kairikai</em> (seasonal/temporal hours: 12 unequal parts of day or night) from <em>hōrai isēmerinai</em> (equinoctial hours: 1/24 of the full day). <strong>Hipparchus</strong> systematised the distinction; <strong>Ptolemy</strong> in the <i>Almagest</i> II.9 uses equinoctial hours for astronomical calculation and acknowledges temporal hours for civil use. The <strong>Tower of the Winds</strong> (Horologion of Andronicus of Cyrrhus, Athens, ~100–50 BCE) had sundials on its eight faces and an internal water clock.</p>
          <p class="hp-src">Sources: LSJ / Perseus (ὥρα); Ptolemy, <i>Almagest</i> II.9; Wikipedia «Equinoctial hours»</p>
        `
      },
      {
        h: 'The Rule of St Benedict: seven offices and the midnight vigil',
        html: `
          <p>The Rule (6th c.) prescribes <strong>seven daytime offices</strong> («Seven times a day I praise you», Ps 119[118]:164, ch. 16): <em>Lauds</em> (<em>matutinum</em>), <em>Prime</em>, <em>Terce</em>, <em>Sext</em>, <em>None</em>, <em>Vespers</em>, <em>Compline</em>. And a night office: <strong>Vigils / Matins</strong> («At midnight I rise to praise you», Ps 119:62). Ch. 8: in winter (1 Nov–Easter) monks rise at the «eighth hour of the night».</p>
          <p class="hp-src">Sources: Rule of St Benedict chs. 8 and 16 (pressbooks.palni.org / ecatholic2000.com)</p>
        `
      },
      {
        h: 'Approximate correspondence used by the app (convention, not dogma)',
        html: `
          <p>The app adopts an <strong>approximate</strong> correspondence between temporal hours and canonical offices (customs varied by period, order, and region):</p>
          <table>
            <thead><tr><th>Office</th><th>Reference in temporal hours (app)</th></tr></thead>
            <tbody>
              <tr><td>Lauds</td><td>At dawn (before sunrise)</td></tr>
              <tr><td>Prime</td><td>Start of 1st hour of day (sunrise)</td></tr>
              <tr><td>Terce</td><td>End of 3rd hour of day</td></tr>
              <tr><td>Sext</td><td>End of 6th hour (solar noon)</td></tr>
              <tr><td>None</td><td>End of 9th hour of day</td></tr>
              <tr><td>Vespers</td><td>End of 11th hour (before sunset)</td></tr>
              <tr><td>Compline</td><td>Start of night (end of 1st night hour)</td></tr>
              <tr><td>Vigils (winter)</td><td>8th hour of the night</td></tr>
            </tbody>
          </table>
          <p><em>Notice: this table is an app convention; actual practices varied.</em></p>
          <p class="hp-src">Sources: Rule of St Benedict chs. 8, 16</p>
        `
      },
      {
        h: 'Byzantine Horologion and Kirkdale sundial',
        html: `
          <p>The <strong>Byzantine Horologion</strong> (offices of the Eastern Church) includes: First Hour, Third Hour, Sixth Hour, Ninth Hour, Vespers, Compline, Mesonyktikon (midnight office), and Orthros. Only names are listed; detailed schedules are not verified.</p>
          <p>The <strong>Anglo‑Saxon Kirkdale sundial</strong> (St Gregory's Minster, North Yorkshire, 1055–1065): semicircle divided into eight «tides»; Old English inscription «Þis is dæges solmerca æt ilcum tide» = «this is the day's sun-mark at each tide» (or «for each canonical hour»); makers: Hawarð and priest Brand. In situ.</p>
          <p class="hp-src">Sources: Corpus of Anglo‑Saxon Stone Sculpture vol. 3; VCH Yorkshire North vol. 1.</p>
        `
      }
    ]
  },

  japanese: {
    es: [
      {
        h: 'Futeijihō: seis toki de día y seis de noche',
        html: `
          <p>El sistema Edo (<em>futeijihō</em>, 不定時法) divide el día y la noche en <strong>seis <em>toki</em> (刻, «ittoki»)</strong> cada uno, desde el alba (<em>ake‑mutsu</em> 明六つ) y el crepúsculo (<em>kure‑mutsu</em> 暮六つ). Cada <em>toki</em> lleva el nombre de una <strong>rama del zodíaco chino</strong> (12 ramas: 子 rata a medianoche … 午 caballo a mediodía) y un <strong>número de campanadas contado hacia atrás desde 9</strong>:</p>
          <table>
            <thead><tr><th>Periodo</th><th>Rama (kanji)</th><th>Lectura</th><th>Animal</th><th>Campanadas</th></tr></thead>
            <tbody>
              <tr><td>Día 1</td><td>卯</td><td>u</td><td>conejo</td><td>6</td></tr>
              <tr><td>Día 2</td><td>辰</td><td>tatsu</td><td>dragón</td><td>5</td></tr>
              <tr><td>Día 3</td><td>巳</td><td>mi</td><td>serpiente</td><td>4</td></tr>
              <tr><td>Día 4 (mediodía)</td><td>午</td><td>uma</td><td>caballo</td><td>9</td></tr>
              <tr><td>Día 5</td><td>未</td><td>hitsuji</td><td>oveja</td><td>8</td></tr>
              <tr><td>Día 6</td><td>申</td><td>saru</td><td>mono</td><td>7</td></tr>
              <tr><td>Noche 1</td><td>酉</td><td>tori</td><td>gallo</td><td>6</td></tr>
              <tr><td>Noche 2</td><td>戌</td><td>inu</td><td>perro</td><td>5</td></tr>
              <tr><td>Noche 3</td><td>亥</td><td>i</td><td>jabalí</td><td>4</td></tr>
              <tr><td>Noche 4 (medianoche)</td><td>子</td><td>ne</td><td>rata</td><td>9</td></tr>
              <tr><td>Noche 5</td><td>丑</td><td>ushi</td><td>buey</td><td>8</td></tr>
              <tr><td>Noche 6</td><td>寅</td><td>tora</td><td>tigre</td><td>7</td></tr>
            </tbody>
          </table>
          <p>Por eso existen el «día 9» (mediodía) y la «noche 9» (medianoche).</p>
          <p class="hp-src">Fuentes: Edgepedia «Japanese traditional time units»</p>
        `
      },
      {
        h: 'El límite NO es la salida del sol: Jōkyō, Kansei, Tenpō y NAOJ',
        html: `
          <p>El límite entre día y noche <strong>no es la salida/puesta visible del sol</strong>:</p>
          <ul>
            <li><strong>Calendario Jōkyō</strong> (1684–Hōreki): alba = 2,5 <em>koku</em> (36 min) antes de la salida; crepúsculo = 2,5 <em>koku</em> después de la puesta (1 día = 100 <em>koku</em>).</li>
            <li><strong>Calendario Kansei</strong> (1798, Takahashi Yoshitoki), mantenido por el <strong>Tenpō</strong> (1844) hasta 1872: alba y crepúsculo cuando el centro del sol está <strong>7°21′40″ bajo el horizonte</strong> (valor calculado para Kioto en los equinoccios: sen h = −cos φ sen 9°).</li>
            <li>El <strong>Observatorio Astronómico Nacional de Japón (NAOJ)</strong> y el <i>Rika Nenpyō</i> siguen publicando «夜明/日暮» con ese ángulo, algo más profundo que el <strong>crepúsculo civil</strong> (6°).</li>
          </ul>
          <p class="hp-src">Fuentes: NAOJ / <i>Rika Nenpyō</i>; Hoyanagi (1977) <i>Journal of Geography</i>; Edgepedia</p>
        `
      },
      {
        h: 'Cambio de largo cada 14–15 días (24 sekki) y cálculo diario en la app',
        html: `
          <p>En la práctica, el largo del <em>toki</em> se cambiaba cada <strong>14–15 días</strong> (los 24 <em>sekki</em> / 節気, términos solares), no a diario. <strong>La app calcula el valor diario</strong> (a partir de la posición real del sol cada día); esto es una convención computacional, no una práctica histórica.</p>
          <p>El sistema terminó con la reforma Meiji: el <strong>3/12 de Meiji 5 pasó a ser el 1/1/1873</strong> (adopción de la hora fija).</p>
          <p class="hp-src">Fuentes: Edgepedia</p>
        `
      },
      {
        h: 'Wadokei: doble foliot, placas móviles, reloj de pilar',
        html: `
          <p>Los <em>wadokei</em> (relojes mecánicos japoneses) adaptaron la maquinaria europea al sistema de horas temporales:</p>
          <ul>
            <li><strong>Doble foliot</strong> (foliot de día y de noche, con pesas móviles): se alternan solos al amanecer y al anochecer. Ejemplo más antiguo confirmado: Tsuda Sukezaemon, 1688 (Seiko Museum Ginza).</li>
            <li><strong>Reloj de pilar (shaku‑dokei)</strong>: la pesa desciende a velocidad constante; placas horarias intercambiables se ajustan según la estación (Araki Yamatojo, era An'ei 1772–1780, Seiko Museum).</li>
            <li><strong>Man‑nen Jimeisho</strong> (Tanaka Hisashige, 1851): solo varía el largo del <em>koku</em> según la estación; cuerda anual; esfera occidental, fases lunares, 24 <em>sekki</em> (National Museum of Nature and Science, Tokio).</li>
          </ul>
          <p class="hp-src">Fuentes: JCWA / Seiko Museum</p>
        `
      }
    ],
    en: [
      {
        h: 'Futeijihō: six toki of day and six of night',
        html: `
          <p>The Edo system (<em>futeijihō</em>, 不定時法) divides day and night into <strong>six <em>toki</em> (刻, «ittoki»)</strong> each, from dawn (<em>ake‑mutsu</em> 明六つ) and dusk (<em>kure‑mutsu</em> 暮六つ). Each <em>toki</em> bears the name of a <strong>Chinese zodiac branch</strong> (12 branches: 子 rat at midnight … 午 horse at noon) and a <strong>bell‑strike count descending from 9</strong>:</p>
          <table>
            <thead><tr><th>Period</th><th>Branch (kanji)</th><th>Reading</th><th>Animal</th><th>Strikes</th></tr></thead>
            <tbody>
              <tr><td>Day 1</td><td>卯</td><td>u</td><td>rabbit</td><td>6</td></tr>
              <tr><td>Day 2</td><td>辰</td><td>tatsu</td><td>dragon</td><td>5</td></tr>
              <tr><td>Day 3</td><td>巳</td><td>mi</td><td>snake</td><td>4</td></tr>
              <tr><td>Day 4 (noon)</td><td>午</td><td>uma</td><td>horse</td><td>9</td></tr>
              <tr><td>Day 5</td><td>未</td><td>hitsuji</td><td>sheep</td><td>8</td></tr>
              <tr><td>Day 6</td><td>申</td><td>saru</td><td>monkey</td><td>7</td></tr>
              <tr><td>Night 1</td><td>酉</td><td>tori</td><td>rooster</td><td>6</td></tr>
              <tr><td>Night 2</td><td>戌</td><td>inu</td><td>dog</td><td>5</td></tr>
              <tr><td>Night 3</td><td>亥</td><td>i</td><td>boar</td><td>4</td></tr>
              <tr><td>Night 4 (midnight)</td><td>子</td><td>ne</td><td>rat</td><td>9</td></tr>
              <tr><td>Night 5</td><td>丑</td><td>ushi</td><td>ox</td><td>8</td></tr>
              <tr><td>Night 6</td><td>寅</td><td>tora</td><td>tiger</td><td>7</td></tr>
            </tbody>
          </table>
          <p>Hence the «day 9» (noon) and «night 9» (midnight).</p>
          <p class="hp-src">Sources: Edgepedia «Japanese traditional time units»</p>
        `
      },
      {
        h: 'The limit is NOT sunrise/sunset: Jōkyō, Kansei, Tenpō, and NAOJ',
        html: `
          <p>The boundary between day and night <strong>is not visible sunrise/sunset</strong>:</p>
          <ul>
            <li><strong>Jōkyō calendar</strong> (1684–Hōreki): dawn = 2.5 <em>koku</em> (36 min) before sunrise; dusk = 2.5 <em>koku</em> after sunset (1 day = 100 <em>koku</em>).</li>
            <li><strong>Kansei calendar</strong> (1798, Takahashi Yoshitoki), kept by <strong>Tenpō</strong> (1844) until 1872: dawn and dusk when the sun's centre is <strong>7°21′40″ below the horizon</strong> (calculated for Kyoto at equinoxes: sin h = −cos φ sin 9°).</li>
            <li>The <strong>National Astronomical Observatory of Japan (NAOJ)</strong> and the <i>Rika Nenpyō</i> still publish «夜明/日暮» with this angle, somewhat deeper than <strong>civil twilight</strong> (6°).</li>
          </ul>
          <p class="hp-src">Sources: NAOJ / <i>Rika Nenpyō</i>; Hoyanagi (1977) <i>Journal of Geography</i>; Edgepedia</p>
        `
      },
      {
        h: 'Length changed every 14–15 days (24 sekki); app computes daily',
        html: `
          <p>In practice, the <em>toki</em> length was changed every <strong>14–15 days</strong> (the 24 <em>sekki</em> / 節気, solar terms), not daily. <strong>The app computes the daily value</strong> (from the actual position of the sun each day); this is a computational convention, not historical practice.</p>
          <p>The system ended with the Meiji reform: <strong>3/12 of Meiji 5 became 1 Jan 1873</strong> (adoption of fixed hours).</p>
          <p class="hp-src">Sources: Edgepedia</p>
        `
      },
      {
        h: 'Wadokei: double foliot, movable plates, pillar clock',
        html: `
          <p><em>Wadokei</em> (Japanese mechanical clocks) adapted European machinery to temporal hours:</p>
          <ul>
            <li><strong>Double foliot</strong> (day and night foliot with movable weights): automatically switch at dawn and dusk. Oldest confirmed: Tsuda Sukezaemon, 1688 (Seiko Museum Ginza).</li>
            <li><strong>Pillar clock (shaku‑dokei)</strong>: weight descends at constant speed; interchangeable hour plates adjusted by season (Araki Yamatojo, An'ei era 1772–1780, Seiko Museum).</li>
            <li><strong>Man‑nen Jimeisho</strong> (Tanaka Hisashige, 1851): only the <em>koku</em> length varies by season; annual winding; Western dial, lunar phases, 24 <em>sekki</em> (National Museum of Nature and Science, Tokyo).</li>
          </ul>
          <p class="hp-src">Sources: JCWA / Seiko Museum</p>
        `
      }
    ]
  },

  islamic: {
    es: [
      {
        h: 'Horas desiguales (al‑sāʿāt al‑zamāniyya) y los astrolabios',
        html: `
          <p>El día (salida–puesta) y la noche se dividen cada uno en <strong>12 horas desiguales</strong> (<em>al‑sāʿāt al‑zamāniyya</em>). Los <strong>astrolabios</strong> las grababan en sus láminas (tympans) como <strong>arcos de horas desiguales</strong> junto a líneas de oración. Ejemplo: el <strong>astrolabio de Ibrāhīm ibn Saʿīd al‑Sahlī</strong>, Toledo, 459 H / 1067, con 5 láminas para 11 latitudes (La Meca, Toledo, Sevilla, Córdoba…) y araña de 24 estrellas; en el dorso, calendario zodiacal, cuadrado de sombras e inscripción cúfica.</p>
          <p class="hp-src">Fuentes: Anderson (2020) <i>Muqarnas</i>; Qantara-Med; MAN Madrid.</p>
        `
      },
      {
        h: 'Las cinco oraciones por posición del sol',
        html: `
          <p>Definiciones (PrayTimes.org):</p>
          <ul>
            <li><strong>Fajr</strong>: sol a α bajo el horizonte antes de la salida.</li>
            <li><strong>Dhuhr</strong>: tras el mediodía solar (suele sumarse un margen).</li>
            <li><strong>Asr</strong>: sombra = <em>t</em> × objeto + sombra del mediodía; <em>t</em> = 1 (shafiʿí, malikí, hanbalí, jaʿfarí) o <em>t</em> = 2 (hanafí). Fórmula: A(t) = (1/15)·arccos[(sen(arccot(t + tan|φ−δ|)) − sen φ sen δ)/(cos φ cos δ)].</li>
            <li><strong>Maghrib</strong>: puesta del sol (sunníes; margen 1–3 min).</li>
            <li><strong>Isha</strong>: sol a β bajo el horizonte, o minutos fijos.</li>
          </ul>
          <p>Salida/puesta visibles: −0,833° (refracción + semidiámetro).</p>
          <p class="hp-src">Fuentes: PrayTimes.org «Prayer Times Calculation» y «Calculation methods»</p>
        `
      },
      {
        h: 'Métodos de cálculo y altas latitudes',
        html: `
          <p>Principales métodos (ángulos Fajr / Isha):</p>
          <ul>
            <li><strong>MWL</strong> (Muslim World League): 18° / 17°.</li>
            <li><strong>ISNA</strong> (Islamic Society of North America): 15° / 15°.</li>
            <li><strong>Egipcio</strong> (Egyptian General Authority of Survey): 19,5° / 17,5°.</li>
            <li><strong>Umm al‑Qura</strong> (La Meca): 18,5° / Isha = Maghrib + 90 min (120 min en Ramadán).</li>
          </ul>
          <p><strong>Altas latitudes</strong> (donde no hay noche astronómica): métodos «mitad de la noche», «un séptimo de la noche», «basado en el ángulo».</p>
          <p><strong>Aviso obligatorio</strong>: para la práctica, consultar a la mezquita o autoridad religiosa local.</p>
          <p>La <strong>fecha hijri de la app es tabular</strong> (ciclo de 30 años) y puede diferir 1–2 días de la observación lunar real.</p>
          <p class="hp-src">Fuentes: PrayTimes.org «Calculation methods»; la app se comprobó contra la API de Aladhan en 4 ciudades.</p>
        `
      },
      {
        h: 'Reloj de sol de Ibn al‑Shāṭir (Mezquita de los Omeyas, Damasco)',
        html: `
          <p>Placa rectangular de mármol (~2 × 1 m), 773 H / 1371–1372, minarete norte. <strong>Gnomon paralelo al eje polar</strong> (inclinado ~33½°). Muestra horas desde la salida y hasta la puesta, respecto del mediodía y del Asr; un tercer cuadrante con gnomon vertical marcaba las horas estacionales. El original se rompió en tres al realinearlo (Muḥammad al‑Ṭanṭāwī, s. XIX), que hizo una copia exacta hoy en el minarete; los fragmentos originales están en el jardín del Museo Nacional de Damasco.</p>
          <p class="hp-src">Fuentes: King (2007) <i>Biographical encyclopedia of astronomers</i>; Berggren (2001) <i>The Compendium</i>; ISMI MPIWG</p>
        `
      }
    ],
    en: [
      {
        h: 'Unequal hours (al‑sāʿāt al‑zamāniyya) and astrolabes',
        html: `
          <p>The day (sunrise–sunset) and night are each divided into <strong>12 unequal hours</strong> (<em>al‑sāʿāt al‑zamāniyya</em>). <strong>Astrolabes</strong> engraved them on their tympans as <strong>unequal‑hour arcs</strong> alongside prayer lines. Example: the <strong>astrolabe of Ibrāhīm ibn Saʿīd al‑Sahlī</strong>, Toledo, 459 AH / 1067 CE, with 5 plates for 11 latitudes (Mecca, Toledo, Seville, Cordoba…) and a 24‑star rete; on the back, zodiacal calendar, shadow square, and Kufic inscription.</p>
          <p class="hp-src">Sources: Anderson (2020) <i>Muqarnas</i>; Qantara‑Med; MAN Madrid.</p>
        `
      },
      {
        h: 'The five prayers by solar position',
        html: `
          <p>Definitions (PrayTimes.org):</p>
          <ul>
            <li><strong>Fajr</strong>: sun at α below horizon before sunrise.</li>
            <li><strong>Dhuhr</strong>: after solar noon (margin usually added).</li>
            <li><strong>Asr</strong>: shadow = <em>t</em> × object + noon shadow; <em>t</em> = 1 (Shafiʿi, Maliki, Hanbali, Jaʿfari) or <em>t</em> = 2 (Hanafi). Formula: A(t) = (1/15)·arccos[(sin(arccot(t + tan|φ−δ|)) − sin φ sin δ)/(cos φ cos δ)].</li>
            <li><strong>Maghrib</strong>: sunset (Sunnis; 1–3 min margin).</li>
            <li><strong>Isha</strong>: sun at β below horizon, or fixed minutes.</li>
          </ul>
          <p>Visible sunrise/sunset: −0.833° (refraction + semidiameter).</p>
          <p class="hp-src">Sources: PrayTimes.org «Prayer Times Calculation» and «Calculation methods»</p>
        `
      },
      {
        h: 'Calculation methods and high latitudes',
        html: `
          <p>Main methods (Fajr / Isha angles):</p>
          <ul>
            <li><strong>MWL</strong> (Muslim World League): 18° / 17°.</li>
            <li><strong>ISNA</strong> (Islamic Society of North America): 15° / 15°.</li>
            <li><strong>Egyptian</strong> (Egyptian General Authority of Survey): 19.5° / 17.5°.</li>
            <li><strong>Umm al‑Qura</strong> (Mecca): 18.5° / Isha = Maghrib + 90 min (120 min in Ramadan).</li>
          </ul>
          <p><strong>High latitudes</strong> (where astronomical night does not occur): «middle of the night», «one‑seventh of the night», «angle‑based» methods.</p>
          <p><strong>Mandatory notice</strong>: for practice, consult your local mosque or religious authority.</p>
          <p>The app's <strong>Hijri date is tabular</strong> (30‑year cycle) and may differ by 1–2 days from actual lunar sighting.</p>
          <p class="hp-src">Sources: PrayTimes.org «Calculation methods»; the app was checked against the Aladhan API in 4 cities.</p>
        `
      },
      {
        h: 'Ibn al‑Shāṭir\'s sundial (Umayyad Mosque, Damascus)',
        html: `
          <p>Rectangular marble plate (~2 × 1 m), 773 AH / 1371–1372 CE, north minaret. <strong>Gnomon parallel to the polar axis</strong> (inclined ~33½°). Shows hours from sunrise and to sunset, referenced to noon and Asr; a third quadrant with vertical gnomon marked seasonal hours. The original broke in three during realignment (Muḥammad al‑Ṭanṭāwī, 19th c.), who made an exact copy now on the minaret; original fragments are in the National Museum of Damascus garden.</p>
          <p class="hp-src">Sources: King (2007) <i>Biographical encyclopedia of astronomers</i>; Berggren (2001) <i>The Compendium</i>; ISMI MPIWG</p>
        `
      }
    ]
  },

  chinese: {
    es: [
      {
        h: '12 shichen iguales y 100 ke (96 desde 1645): la parte fija',
        html: `
          <p>El día se divide en <strong>12 <em>shichen</em> (時辰) iguales y fijos</strong>, cada uno de 2 horas iguales modernas, centrados en las <strong>ramas terrestres</strong>: 子 (medianoche, 23–1 h), 丑, 寅, 卯, 辰, 巳, 午 (mediodía), 未, 申, 酉, 戌, 亥. Además, el día tiene <strong>100 <em>ke</em> (刻)</strong> (desde 1645, calendario Shixian, son 96 <em>ke</em>; brevemente 108 y 96 bajo los Liang). La app usa la <strong>hora solar aparente local</strong> para los <em>shichen</em> (el mediodía solar marca el centro del <em>shichen</em> 午).</p>
          <p class="hp-src">Fuentes: Soma, Kawabata, Tanikawa (2004) <i>PASJ</i>; 《欽定續通志》卷一百二〈刻漏〉</p>
        `
      },
      {
        h: 'Las cinco vigilias nocturnas (geng) variables: la parte que cambia',
        html: `
          <p>Lo variable son las <strong>cinco vigilias de la noche (<em>geng</em> 更)</strong>, cada una de cinco <em>dian</em> (點). La noche de las vigilias va del <strong><em>hun</em> 昏</strong> (2,5 <em>ke</em> = 36 min después de la puesta) al <strong><em>dan/chen</em> 旦/晨</strong> (2,5 <em>ke</em> antes de la salida). Ese intervalo se divide en 5 <em>geng</em> iguales, que <strong>se alargan en invierno y se acortan en verano</strong>.</p>
          <p>El mismo método se usó en <strong>Corea (Joseon)</strong> con el sistema <em>gyeongjeom</em> (varillas nocturnas intercambiables en la clepsidra).</p>
          <p class="hp-src">Fuentes: Soma et al. (2004); Enciclopedia de la Cultura Coreana (gyeongjeom)</p>
        `
      },
      {
        h: 'Torre astronómica de Su Song (1088–1092) y su réplica en Taichung',
        html: `
          <p>La <strong>Torre astronómica de Su Song</strong> (水運儀象台), Kaifeng, iniciada en 1088 y terminada en 1092: esfera armilar, globo celeste y figuras que anunciaban la hora, movidas por agua con un escape; descrita en el <i>Xin Yixiang Fayao</i> (1094). <strong>Réplica funcional a escala real</strong> (≈12 m, 1994) en el <strong>National Museum of Natural Science, Taichung</strong> (Taiwán).</p>
          <p class="hp-src">Fuentes: NMNS Taichung; Wikipedia «水運儀象台»</p>
        `
      },
      {
        h: 'Nota sobre el cálculo de la app',
        html: `
          <p>La app calcula los <em>shichen</em> usando la <strong>hora solar aparente local</strong> (el mediodía solar verdadero define el centro del <em>shichen</em> 午). Los <em>ke</em> se muestran en el sistema de 100 por día (14,4 min cada uno), vigente antes de 1645. Las <em>geng</em> se derivan del intervalo <em>hun</em>–<em>dan</em> calculado astronómicamente para la fecha y latitud dadas.</p>
          <p class="hp-src">Fuentes: Meeus (1998); NOAA GML.</p>
        `
      }
    ],
    en: [
      {
        h: '12 equal shichen and 100 ke (96 from 1645): the fixed part',
        html: `
          <p>The day is divided into <strong>12 equal, fixed <em>shichen</em> (時辰)</strong>, each 2 modern hours, centred on the <strong>Earthly Branches</strong>: 子 (midnight, 23–1), 丑, 寅, 卯, 辰, 巳, 午 (noon), 未, 申, 酉, 戌, 亥. The day also has <strong>100 <em>ke</em> (刻)</strong> (from 1645, Shixian calendar, 96 <em>ke</em>; briefly 108 and 96 under the Liang). The app uses <strong>local apparent solar time</strong> for the <em>shichen</em> (solar noon marks the centre of the <em>shichen</em> 午).</p>
          <p class="hp-src">Sources: Soma, Kawabata, Tanikawa (2004) <i>PASJ</i>; 《欽定續通志》卷一百二〈刻漏〉</p>
        `
      },
      {
        h: 'The five variable night watches (geng): the changing part',
        html: `
          <p>The variable part are the <strong>five night watches (<em>geng</em> 更)</strong>, each of five <em>dian</em> (點). The watch night runs from <strong><em>hun</em> 昏</strong> (2.5 <em>ke</em> = 36 min after sunset) to <strong><em>dan/chen</em> 旦/晨</strong> (2.5 <em>ke</em> before sunrise). This interval is divided into 5 equal <em>geng</em>, which <strong>lengthen in winter and shorten in summer</strong>.</p>
          <p>The same method was used in <strong>Korea (Joseon)</strong> with the <em>gyeongjeom</em> system (interchangeable night rods in the clepsydra).</p>
          <p class="hp-src">Sources: Soma et al. (2004); Encyclopedia of Korean Culture (gyeongjeom)</p>
        `
      },
      {
        h: 'Su Song\'s astronomical tower (1088–1092) and its Taichung replica',
        html: `
          <p><strong>Su Song's astronomical tower</strong> (水運儀象台), Kaifeng, begun 1088, completed 1092: armillary sphere, celestial globe, and automated figures driven by a water escapement; described in the <i>Xin Yixiang Fayao</i> (1094). <strong>Full‑scale working replica</strong> (≈12 m, 1994) at the <strong>National Museum of Natural Science, Taichung</strong> (Taiwan).</p>
          <p class="hp-src">Sources: NMNS Taichung; Wikipedia «水運儀象台»</p>
        `
      },
      {
        h: 'Note on the app\'s calculation',
        html: `
          <p>The app computes <em>shichen</em> using <strong>local apparent solar time</strong> (true solar noon defines the centre of <em>shichen</em> 午). The <em>ke</em> are shown in the 100-per-day system (14.4 min each), in use before 1645. The <em>geng</em> are derived from the astronomically computed <em>hun</em>–<em>dan</em> interval for the given date and latitude.</p>
          <p class="hp-src">Sources: Meeus (1998); NOAA GML.</p>
        `
      }
    ]
  },
  maya: {
    es: [
      {
        h: "Tzolk'in, Haab y Cuenta Larga",
        html: `
          <p>El <strong>Tzolk'in</strong> combina 13 numerales con 20 nombres (Imix, Ik', …, Ajaw) y dura <strong>260 días</strong>. El <strong>Haab</strong> tiene 18 meses de 20 días más <strong>Wayeb'</strong>, cinco días sin nombre: <strong>365 días</strong>. La <strong>Rueda Calendárica</strong> une ambos ciclos y se repite cada <strong>18.980 días</strong> (52 años).</p>
          <p>La <strong>Cuenta Larga</strong> cuenta días desde una fecha base con unidades vigesimales: b'ak'tun = 144.000, k'atun = 7.200, tun = 360, winal = 20 y k'in = 1. <strong>Comprobación del cálculo de esta app</strong> (no una cita): con la correlación GMT (584283), el 21 de diciembre de 2012 da 13.0.0.0.0.</p>
          <p class="hp-src">Fuentes de los ciclos y la correlación: Britannica, «Maya calendar»; Kennett et al. 2013.</p>
        `
      },
      {
        h: 'La correlación y el radiocarbono',
        html: `
          <p>Para convertir fechas hace falta una <strong>constante de correlación</strong>: el número de día juliano de la base 4 Ajaw 8 Kumk'u. La correlación <strong>GMT</strong> (Goodman–Martínez–Thompson) vale 584283; la de <strong>Thompson</strong>, 584285 (dos días después, por un argumento sobre los portadores del año de Landa). Martin &amp; Skidmore proponen 584286 a partir de un eclipse del 790 d. C. (9.17.19.13.16, 5 Kib 14 Ch'en); las más usadas son 584285 y 584283. <strong>El año y las páginas de Martin &amp; Skidmore están a confirmar.</strong></p>
          <p>Las dataciones AMS sobre un dintel de Tikal, tallado entre 658 y 696 d. C., <strong>apoyan fuertemente</strong> la correlación GMT, es decir la familia 584283/584285, pero <strong>no distinguen entre ambas</strong>: la precisión es de décadas, no de días.</p>
          <p class="hp-src">Fuentes: Martin &amp; Skidmore 2012 (año y páginas a confirmar); Kennett et al. 2013.</p>
        `
      },
      {
        h: 'Sin horas documentadas',
        html: `
          <p>En las fuentes consultadas <strong>no hay evidencia</strong> de una división maya del día en horas, proporcionales o no. Lo afirmable es que el día se ubicaba por la <strong>posición del sol</strong>; lo que circula como «horas mayas» no tiene fuente primaria en esta revisión.</p>
          <p>En yucateco actual, <em>k'iin</em> significa «sol», «día» y «tiempo»; no hay una palabra específica para «tiempo»: <em>k'iin</em> y <em>oora</em> (préstamo del español <em>hora</em>) expresan el concepto. Los hablantes señalan la posición del sol: el mediodía es «arriba» y las 10 de la mañana, unos 45° al este; el alba y el ocaso se señalan al este y al oeste.</p>
          <p class="hp-src">Fuente: Le Guen &amp; Pool Balam 2012.</p>
        `
      },
      {
        h: 'Qué muestra esta pestaña y qué queda incierto',
        html: `
          <p>Las conversiones se derivan de la base 4 Ajaw 8 Kumk'u. El cálculo de la app da 13.0.0.0.0 para el 21/12/2012 con GMT (584283): es una comprobación de la implementación, no una cita. La app toma el <strong>día civil a medianoche</strong>, por convención: las fuentes consultadas no precisan cuándo empezaba el día maya.</p>
          <p>Queda <strong>incierto</strong>: cualquier división del día en el período clásico; las variantes de portador del año (Mayapán) y el Tzolk'in de los Altos mayas, que sigue otro recuento (Martin &amp; Skidmore 2012). No hay fuente abierta revisada sobre Venus, el Códice de Dresde ni eclipses, así que acá no se afirma nada al respecto.</p>
          <p class="hp-src">Fuentes: informe de fuentes, §3.1 y §4.4; Martin &amp; Skidmore 2012.</p>
        `
      }
    ],
    en: [
      {
        h: "Tzolk'in, Haab and Long Count",
        html: `
          <p>The <strong>Tzolk'in</strong> combines 13 numbers with 20 names (Imix, Ik', …, Ajaw) and lasts <strong>260 days</strong>. The <strong>Haab</strong> has 18 months of 20 days plus <strong>Wayeb'</strong>, five nameless days: <strong>365 days</strong>. The <strong>Calendar Round</strong> joins both cycles and repeats every <strong>18,980 days</strong> (52 years).</p>
          <p>The <strong>Long Count</strong> counts days from a base date in vigesimal units: b'ak'tun = 144,000, k'atun = 7,200, tun = 360, winal = 20 and k'in = 1. <strong>Check of this app's calculation</strong> (not a citation): with the GMT correlation (584283), 21 December 2012 comes out as 13.0.0.0.0.</p>
          <p class="hp-src">Sources for the cycles and the correlation: Britannica, «Maya calendar»; Kennett et al. 2013.</p>
        `
      },
      {
        h: 'The correlation and radiocarbon dating',
        html: `
          <p>Converting dates needs a <strong>correlation constant</strong>: the Julian day number of the base date 4 Ajaw 8 Kumk'u. The <strong>GMT</strong> correlation (Goodman–Martínez–Thompson) is 584283; Thompson's is 584285 (two days later, from an argument about Landa's year bearers). Martin &amp; Skidmore propose 584286 from an eclipse of 790 CE (9.17.19.13.16, 5 Kib 14 Ch'en); the two most used are 584285 and 584283. <strong>The year and page numbers of Martin &amp; Skidmore still need confirmation.</strong></p>
          <p>AMS dates on a Tikal lintel, carved between 658 and 696 CE, <strong>strongly support</strong> the GMT correlation, that is the 584283/584285 family, but they <strong>do not distinguish between the two</strong>: their precision is decades, not days.</p>
          <p class="hp-src">Sources: Martin &amp; Skidmore 2012 (year and pages to be confirmed); Kennett et al. 2013.</p>
        `
      },
      {
        h: 'No documented hours',
        html: `
          <p>The sources consulted show <strong>no evidence</strong> of a Maya division of the day into hours, proportional or otherwise. What can be stated is that the time of day was placed by the <strong>sun's position</strong>; whatever circulates as «Maya hours» has no primary source in this review.</p>
          <p>In present-day Yucatec Maya, <em>k'iin</em> means «sun», «day» and «time»; there is no specific word for «time»: <em>k'iin</em> and <em>oora</em> (a loan from Spanish <em>hora</em>) express the concept. Speakers point to the position of the sun: noon is «above» and about 10 a.m. is 45° to the east; dawn and sunset are pointed to the east and west.</p>
          <p class="hp-src">Source: Le Guen &amp; Pool Balam 2012.</p>
        `
      },
      {
        h: 'What this tab shows and what remains uncertain',
        html: `
          <p>The conversions are derived from the base 4 Ajaw 8 Kumk'u. This app's calculation gives 13.0.0.0.0 for 21 December 2012 with GMT (584283): that is a check of the implementation, not a citation. The app uses the <strong>civil day at midnight</strong>, by convention: the sources consulted do not specify when the Maya day began.</p>
          <p>What remains <strong>uncertain</strong>: any division of the day in the Classic period; year-bearer variants (Mayapán) and the Tzolk'in of the modern Highland Maya, which follows a different count (Martin &amp; Skidmore 2012). No source reviewed here covers Venus, the Dresden Codex or eclipses, so nothing is claimed about them.</p>
          <p class="hp-src">Sources: source report, §3.1 and §4.4; Martin &amp; Skidmore 2012.</p>
        `
      }
    ]
  },
  indian: {
    es: [
      {
        h: 'Dos capas: unidades fijas y día desigual',
        html: `
          <p>En el mundo hindú conviven <strong>dos capas</strong>. Las <strong>unidades de medida son fijas</strong>: 1 nāḍī/ghaṭikā = 24 min; 1 muhūrta = 2 ghaṭikās = 48 min; 30 muhūrtas = el día completo de 24 h. Lo que varía con la estación es <strong>cuántas unidades caben</strong> en el día de luz y en la noche.</p>
          <p>El <em>Arthaśāstra</em> 2.20 describe la nālikā, iguala 2 nālikās a 1 muhūrta y da 15 muhūrtas de día y 15 de noche en el equinoccio; a lo largo de seis meses uno aumenta hasta 3 y el otro disminuye otros 3: el día va de <strong>12 a 18 muhūrtas</strong>. El <em>Vedāṅga-jyotiṣa</em> da la progresión 12 + 2n/61 muhūrtas (n = días desde el solsticio de invierno, simétrica en el segundo semestre): también de 12 a 18. Mandadi et al. (2025) sitúan esa fórmula en latitudes de ~27‑29° N.</p>
          <p>El <em>Sūrya-Siddhānta</em> se menciona aquí solo de pasada: calcula la diferencia ascensional (<em>cara</em>) a partir de la declinación y la latitud. En esta revisión el pasaje se vio solo en fragmentos, de modo que no se reproduce su cálculo ni se incluye una edición verificada en la bibliografía.</p>
          <p class="hp-src">Fuentes: Kauṭilya/Shamasastry 1915 (Arthaśāstra 2.20); Mandadi et al. 2025.</p>
        `
      },
      {
        h: 'Yama y pahar: cuatro y cuatro',
        html: `
          <p>El <strong>yama</strong> es la cuarta parte del día de luz o de la noche: 4 yamas de la salida a la puesta y 4 de la puesta a la siguiente salida. Es un reparto <strong>proporcional</strong>: en verano el yama diurno es más largo que en invierno; el de la noche, más corto.</p>
          <p>El <em>pahar</em> aparece a veces como otro nombre del yama y a veces como ocho partes de tres horas contadas desde la salida del sol, sin atender a la puesta. <strong>Las fuentes discrepan</strong>: no hay acuerdo sobre si en la vida cotidiana se usaban cuatro partes proporcionales o tres horas fijas. Esta pestaña calcula los 4 + 4 yamas proporcionales y deja el resto como incierto.</p>
          <p class="hp-src">Fuente: informe de fuentes, §2.2 (revisión de fuentes divulgativas; caso marcado como incierto).</p>
        `
      },
      {
        h: 'Octavos con nombre: Rahu Kalam, Yamaganda y Gulika',
        html: `
          <p>Los sitios de panchang presentan Rahu Kalam, Yamaganda y Gulika como <strong>un octavo del día de luz</strong>, y cuál octavo depende del día de la semana (índice 0 = domingo). Las tablas que muestra esta pestaña siguen esos sitios: son <strong>tradición popular reciente</strong>, no un texto clásico verificado.</p>
          <p>En la revisión, <strong>Rahu Kalam no aparece en los textos clásicos consultados</strong>; la crítica textual la ubica en una mención tardía y la tabla difundida en libros del siglo XX sin fuente. El BPHS nombra Yamaghaṇṭaka y Gulika, visto solo en fragmentos; la equivalencia con Yamaganda no está verificada. Por eso los tres se rotulan igual en la interfaz y no se presentan como norma antigua.</p>
          <p class="hp-src">Fuente: informe de fuentes, §2.2 (sitios de panchang y crítica textual, marcados como [S]; no se agregaron fuentes nuevas a la bibliografía por esta afirmación).</p>
        `
      },
      {
        h: 'Choghadiya: ocho y ocho',
        html: `
          <p>La <strong>Choghadiya</strong> divide el día en 8 partes y la noche en 8. Esta pestaña muestra solo esa división, numerada, con el rótulo de <strong>tradición popular reciente</strong>. Los nombres y las calidades asignadas a cada parte según el día de la semana vienen de sitios de panchang no verificados en esta revisión y por eso no se muestran.</p>
          <p class="hp-src">Fuente: informe de fuentes, §2.2 (uso popular actual, sin texto clásico ni estudio académico verificado).</p>
        `
      },
      {
        h: 'Panchanga: cinco miembros desde la salida del sol',
        html: `
          <p>El panchanga reúne <strong>vāra, tithi, nakṣatra, yoga y karaṇa</strong>. El <em>tithi</em> es el tiempo en que la Luna gana 12° de longitud sobre el Sol; hay 30, repartidos entre las quincenas śukla y kṛṣṇa. El <em>karaṇa</em> es medio tithi (6°). El <em>nakṣatra</em> recorre segmentos de 13°20′ de longitud nirayana de la Luna; el <em>yoga</em> divide en esos mismos segmentos la suma de las longitudes nirayana del Sol y la Luna.</p>
          <p>El IMD cuenta el día <strong>desde la salida del sol</strong>. Los fines de tithi, nakṣatra, yoga y karaṇa son fenómenos geocéntricos: su horario UT no cambia con el lugar; lo local es la salida que determina qué elemento rige ese día. Si el fin de un tithi, nakṣatra o yoga no ocurre entre una salida y la siguiente —es decir, el fenómeno cubre todo ese día—, el IMD lo marca <em>ahoratra</em>. La app señala con el rótulo <em>kṣaya</em> un tithi que empieza después de una salida y termina antes de la siguiente: el criterio procede del IMD, pero el término es un rótulo de la app/autor y no fue verificado en la fuente local.</p>
          <p>El cálculo es propio, con Meeus cap. 47 y una ayanāṃśa lineal <strong>aproximada y parametrizable</strong>. «Lahiri» se conserva como identificador técnico y rótulo de producto [S], no como un nombre confirmado por las páginas [F] del IMD; también se puede elegir longitud tropical. ΔT = TT − UT es configurable; 69 s es el valor de trabajo predeterminado elegido por el autor, sin atribuirle un intervalo de validez. Puede diferir en minutos de panchangs publicados. <strong>No se calculan meses adhika ni calendarios regionales.</strong></p>
          <p class="hp-src">Fuentes: IMD, <i>Rashtriya Panchanga: Explanation</i> y <i>Names of Tithis, Nakshatras, Yogas, Karanas and Rasis</i> (copias locales consultadas); fórmulas de Meeus (1998), cap. 47, a partir de la transcripción abierta de astronomia (commenthol, MIT; copia local consultada), contrastada localmente con PyMeeus; libro no consultado directamente.</p>
        `
      },
      {
        h: 'Budista: qué cambia y qué no',
        html: `
          <p>Los calendarios budistas del sudeste asiático <strong>derivan del indio</strong>: comparten tithi, nakṣatra y los parámetros del Sūryasiddhānta reducido; el calendario tibetano añade además elementos chinos. No aportan horas proporcionales: sus unidades son <strong>fijas</strong> (pada/bat de 6 min, nāḍī/nayi de 24 min, nalika de 60 min).</p>
          <p>Hay un caso «inverso»: el <strong>reloj popular tailandés</strong> reparte el día en 6 horas, en cuatro tramos (<em>mong, bai, thum, ti</em>), con la justificación de que, cerca del ecuador, el sol sale y se pone casi a la misma hora todo el año: allí la medida fija alcanza. En Birmania la intercalación de referencia es la <strong>metónica (7 meses en 19 años)</strong> —en Tailandia, Laos y Camboya rigen otras reglas—, pero <strong>hoy no hay reglas canónicas fijas</strong>: la decide un comité de calendaristas.</p>
          <p class="hp-src">Fuentes: Gislén &amp; Eade 2019; Eade 2000; Northern Illinois University (SEAsite), «Thai time system: Overview».</p>
        `
      },
      {
        h: 'Sikh: el Nanakshahi original (2003)',
        html: `
          <p>Pal Singh Purewal lo propuso en <strong>1992</strong>; la SGPC lo adoptó en <strong>1998</strong> y lo implementó en <strong>2003</strong>. La época es <strong>1469</strong>, el año del nacimiento de Guru Nanak. Es un calendario <strong>solar tropical</strong> (365,2422 días) de <strong>reglas fijas</strong>: los primeros cinco meses tienen 31 días y los últimos siete, 30; Phagun suma un día cuando el febrero de ese período es bisiesto en el calendario gregoriano.</p>
          <p>Cada fecha nanakshahi corresponde a una <strong>fecha gregoriana fija</strong> (Chet empieza el 14 de marzo, Vaisakh el 14 de abril, Jeth el 15 de mayo, Harh el 15 de junio, y así sucesivamente). El año es el gregoriano menos 1468 desde el 14 de marzo, y menos 1469 antes de esa fecha: es una derivación del cálculo de esta app, validada con los oráculos de prueba, no una cita literal.</p>
          <p>Casi todos los gurpurab tienen fecha fija. <strong>Excepciones</strong>: el Parkash Gurpurab de Guru Nanak, Bandi Chhor Divas (Divali) y Hola Mohalla siguen el calendario lunar antiguo; <strong>no se calculan en esta pestaña</strong> porque requieren el tithi.</p>
          <p class="hp-src">Fuentes: Singh et al. 2020; Purewal (s. f.); informe de fuentes §2.4 y §4.3.</p>
        `
      },
      {
        h: 'Sikh: original, reforma de 2010 y 2014',
        html: `
          <p>El calendario <strong>Bikrami</strong> es el hindú lunisolar sidéreo (Sūrya-Siddhānta ≈ 365,2588 días; moderno ≈ 365,2564): se desplaza respecto de las estaciones unos <strong>1 día cada 70 años</strong>, frente a unos 1 día cada 3300 años del tropical Purewal.</p>
          <p>En <strong>2010</strong> la SGPC modificó el calendario para alinear los inicios de mes con el Bikrami y fechó las fiestas de otro modo; Purewal y otros lo consideran un retorno al Bikrami. El artículo de 2020 describe «original (mool)» frente a «reformado». Esta pestaña usa explícitamente la <strong>versión original</strong>.</p>
          <p><strong>Según la prensa, en 2014 se volvió de hecho al Bikrami (sin fuente primaria verificada).</strong> Esa afirmación proviene solo de fragmentos de prensa marcados como [S] en el informe: por eso no se incluyó en la bibliografía.</p>
          <p class="hp-src">Fuente: Singh et al. 2020; informe de fuentes §2.4 (lo de 2014 está marcado [S], sin fuente primaria verificada).</p>
        `
      },
      {
        h: 'Sikh: pahar y Amrit Vela',
        html: `
          <p>El Sikh <strong>no tiene un sistema horario propio</strong>: hereda las unidades hindúes. En el Guru Granth Sahib, los <em>pahare</em> son cuatro himnos en Siri Rag (dos de Guru Nanak, uno de Guru Ram Das y uno de Guru Arjan) que comparan las etapas de la vida con los <strong>cuatro pahar de la noche</strong>: una metáfora. La fuente afirma que «ocho pahar hacen un día y una noche; un pahar equivale a tres horas» (autoría no confirmada). Purewal señala que el Guru Granth Sahib menciona <em>pehar, muhurat, ghati, pal</em> como unidades del día. El carácter proporcional de los pahar en el Sikh es <strong>incierto</strong>: la fuente los trata como tres horas nominales.</p>
          <p>La Sikh Reht Maryada manda despertarse en las horas ambrosiales, el <strong>Amrit Vela</strong>: «<strong>tres horas antes del amanecer</strong>». Es una <strong>regla fija</strong>, no una fracción proporcional del día. La fuente no precisa qué criterio define el amanecer: esta app muestra la salida del sol visible que ya calcula el módulo hindú (cenit 90,833°) menos tres horas, <strong>por convención de la app</strong>, no como dato de la fuente.</p>
          <p class="hp-src">Fuentes: The Sikh Encyclopedia, «Pahare» (autoría no confirmada); Sikh Missionary Society, «Sikh Reht Maryada, Section Two»; Purewal (s. f.); informe de fuentes §2.4 y §4.3.</p>
        `
      }
    ],
    en: [
      {
        h: 'Two layers: fixed units and unequal days',
        html: `
          <p>Two <strong>layers</strong> coexist in the Indian world. The <strong>units of measure are fixed</strong>: 1 nāḍī/ghaṭikā = 24 min; 1 muhūrta = 2 ghaṭikās = 48 min; 30 muhūrtas = the full 24-hour day. What varies with the season is <strong>how many units fit</strong> into the daylight and into the night.</p>
          <p>The <em>Arthaśāstra</em> 2.20 describes the nālikā, equates 2 nālikās to 1 muhūrta, and gives 15 muhūrtas of day and 15 of night at the equinox; over six months one grows by up to 3 and the other shrinks by 3: the day runs from <strong>12 to 18 muhūrtas</strong>. The <em>Vedāṅga-jyotiṣa</em> gives 12 + 2n/61 muhūrtas (n = days since the winter solstice, symmetric in the second half): again 12 to 18. Mandadi et al. (2025) place that formula at latitudes of ~27‑29° N.</p>
          <p>The <em>Sūrya-Siddhānta</em> is only mentioned in passing here: it computes the ascensional difference (<em>cara</em>) from declination and latitude. In this review the passage was seen only in fragments, so its calculation is not reproduced and no verified edition is included in the bibliography.</p>
          <p class="hp-src">Sources: Kauṭilya/Shamasastry 1915 (Arthaśāstra 2.20); Mandadi et al. 2025.</p>
        `
      },
      {
        h: 'Yama and pahar: four and four',
        html: `
          <p>The <strong>yama</strong> is a quarter of the daylight or of the night: 4 yamas from sunrise to sunset and 4 from sunset to the next sunrise. It is a <strong>proportional</strong> division: in summer the daytime yama is longer than in winter, and the night one shorter.</p>
          <p>The <em>pahar</em> is sometimes another name for the yama and sometimes eight three-hour parts counted from sunrise, ignoring sunset. <strong>The sources disagree</strong>: there is no agreement on whether four proportional parts or three fixed hours were used in everyday life. This tab computes the proportional 4 + 4 yamas and leaves the rest as uncertain.</p>
          <p class="hp-src">Source: source report, §2.2 (review of popular sources; case marked as uncertain).</p>
        `
      },
      {
        h: 'Named octaves: Rahu Kalam, Yamaganda and Gulika',
        html: `
          <p>Panchang websites present Rahu Kalam, Yamaganda and Gulika as <strong>one eighth of the daylight</strong>, with the particular octave depending on the weekday (index 0 = Sunday). The tables shown here follow those websites: they are <strong>recent popular tradition</strong>, not a verified classical text.</p>
          <p>In this review, <strong>Rahu Kalam does not appear in the classical texts consulted</strong>; a textual critique places its first mention later, and the widespread table appears in twentieth-century books without a source. The BPHS names Yamaghaṇṭaka and Gulika, seen only in fragments; the equivalence with Yamaganda is not verified. All three are therefore labelled the same way in the interface and are not presented as an ancient rule.</p>
          <p class="hp-src">Source: source report, §2.2 (panchang websites and textual critique, marked [S]; no new sources were added to the bibliography for this claim).</p>
        `
      },
      {
        h: 'Choghadiya: eight and eight',
        html: `
          <p><strong>Choghadiya</strong> divides the day into 8 parts and the night into 8. This tab shows only that division, numbered, under the label <strong>recent popular tradition</strong>. The names and qualities assigned to each part by weekday come from panchang websites not verified in this review, so they are not shown.</p>
          <p class="hp-src">Source: source report, §2.2 (current popular use, with no classical text or academic study verified).</p>
        `
      },
      {
        h: 'Panchanga: five limbs from sunrise',
        html: `
          <p>The panchanga comprises <strong>vāra, tithi, nakṣatra, yoga and karaṇa</strong>. A <em>tithi</em> is the time during which the Moon gains 12° of longitude on the Sun; there are 30, divided between the śukla and kṛṣṇa fortnights. A <em>karaṇa</em> is half a tithi (6°). A <em>nakṣatra</em> traverses 13°20′ segments of the Moon’s nirayana longitude; a <em>yoga</em> divides the sum of the Sun’s and Moon’s nirayana longitudes into those same segments.</p>
          <p>The IMD reckons the day <strong>from sunrise</strong>. The endings of tithi, nakṣatra, yoga and karaṇa are geocentric phenomena: their UT does not change with location; the local element is the sunrise that determines which one rules the day. If the end of a tithi, nakṣatra or yoga does not occur between one sunrise and the next —that is, the phenomenon spans that whole day—, the IMD marks it <em>ahoratra</em>. The app uses the label <em>kṣaya</em> for a tithi that begins after one sunrise and ends before the next: the criterion comes from the IMD, but the term is an app/author label and was not verified in the local source.</p>
          <p>The independent calculation uses Meeus ch. 47 and an <strong>approximate, parameterised</strong> linear ayanāṃśa. «Lahiri» is retained as a technical identifier and product label [S], not as a name confirmed by the IMD pages marked [F]; tropical longitude can also be selected. ΔT = TT − UT is configurable; 69 s is the default working value chosen by the author, with no validity interval claimed. Results may differ by minutes from published panchangs. <strong>Adhika months and regional calendars are not calculated.</strong></p>
          <p class="hp-src">Sources: IMD, <i>Rashtriya Panchanga: Explanation</i> and <i>Names of Tithis, Nakshatras, Yogas, Karanas and Rasis</i> (local copies consulted); formulae from Meeus (1998), ch. 47, using the open astronomia transcription (commenthol, MIT; local copy consulted), checked locally against PyMeeus; book not consulted directly.</p>
        `
      },
      {
        h: 'Buddhist: what changes and what does not',
        html: `
          <p>The Buddhist calendars of Southeast Asia <strong>derive from the Indian one</strong>: they share the tithi, the nakṣatra and the parameters of the reduced Sūryasiddhānta; the Tibetan calendar adds Chinese elements as well. They contribute no proportional hours: their units are <strong>fixed</strong> (pada/bat of 6 min, nāḍī/nayi of 24 min, nalika of 60 min).</p>
          <p>There is an «inverse» case: the <strong>popular Thai clock</strong> divides the day into 6 hours, in four stretches (<em>mong, bai, thum, ti</em>), on the grounds that near the equator the sun rises and sets at nearly the same time all year: there, fixed hours suffice. In Burma the reference intercalation is the <strong>Metonic cycle (7 months in 19 years)</strong> —Thailand, Laos and Cambodia follow different rules—, but <strong>there are no fixed canonical rules today</strong>: a committee of calendar makers decides.</p>
          <p class="hp-src">Sources: Gislén &amp; Eade 2019; Eade 2000; Northern Illinois University (SEAsite), «Thai time system: Overview».</p>
        `
      },
      {
        h: 'Sikh: the original Nanakshahi (2003)',
        html: `
          <p>Pal Singh Purewal proposed it in <strong>1992</strong>; the SGPC adopted it in <strong>1998</strong> and implemented it in <strong>2003</strong>. Its epoch is <strong>1469</strong>, the year of Guru Nanak's birth. It is a <strong>solar tropical</strong> calendar (365.2422 days) with <strong>fixed rules</strong>: the first five months have 31 days and the last seven have 30; Phagun gains a day when the February within that period is a leap year in the Gregorian calendar.</p>
          <p>Every Nanakshahi date corresponds to a <strong>fixed Gregorian date</strong> (Chet begins on 14 March, Vaisakh on 14 April, Jeth on 15 May, Harh on 15 June, and so on). The year is the Gregorian year minus 1468 from 14 March onward, and minus 1469 before that date: this is a derivation of this app's calculation, checked against the test oracles, not a literal quotation.</p>
          <p>Almost all gurpurabs have fixed dates. <strong>Exceptions</strong>: Guru Nanak's Parkash Gurpurab, Bandi Chhor Divas (Divali) and Hola Mohalla follow the older lunar calendar; <strong>they are not computed in this tab</strong> because they require the tithi.</p>
          <p class="hp-src">Sources: Singh et al. 2020; Purewal (n.d.); source report §2.4 and §4.3.</p>
        `
      },
      {
        h: 'Sikh: original, the 2010 reform and 2014',
        html: `
          <p>The <strong>Bikrami</strong> calendar is the Hindu sidereal lunisolar one (Sūrya-Siddhānta ≈ 365.2588 days; modern ≈ 365.2564): it drifts against the seasons by about <strong>1 day every 70 years</strong>, versus about 1 day every 3300 years for Purewal's tropical year.</p>
          <p>In <strong>2010</strong> the SGPC modified the calendar to align the start of the months with the Bikrami and dated the festivals differently; Purewal and others regard it as a return to the Bikrami. The 2020 paper describes the «original (mool)» versus the «reformed» version. This tab uses the <strong>original version</strong> explicitly.</p>
          <p><strong>According to the press, in 2014 the Bikrami was in fact restored (no verified primary source).</strong> That claim comes only from press fragments marked [S] in the report, so it was not added to the bibliography.</p>
          <p class="hp-src">Source: Singh et al. 2020; source report §2.4 (the 2014 item is marked [S], without a verified primary source).</p>
        `
      },
      {
        h: 'Sikh: pahar and Amrit Vela',
        html: `
          <p>The Sikh tradition <strong>has no timekeeping system of its own</strong>: it inherits Hindu units. In the Guru Granth Sahib, the <em>pahare</em> are four hymns in Siri Rag (two by Guru Nanak, one by Guru Ram Das and one by Guru Arjan) that compare the stages of life with the <strong>four pahar of the night</strong>: a metaphor. The source states that «eight pahar make a day and a night; one pahar equals three hours» (authorship unconfirmed). Purewal notes that the Guru Granth Sahib mentions <em>pehar, muhurat, ghati, pal</em> as units of the day. Whether Sikh pahar were proportional is <strong>uncertain</strong>: the source treats them as nominal three-hour periods.</p>
          <p>The Sikh Reht Maryada prescribes rising in the ambrosial hours, the <strong>Amrit Vela</strong>: «<strong>three hours before dawn</strong>». This is a <strong>fixed rule</strong>, not a proportional fraction of the day. The source does not specify what criterion defines dawn: this app shows the visible sunrise already computed by the Hindu module (zenith 90.833°) minus three hours, <strong>as an app convention</strong>, not as a datum from the source.</p>
          <p class="hp-src">Sources: The Sikh Encyclopedia, «Pahare» (authorship unconfirmed); Sikh Missionary Society, «Sikh Reht Maryada, Section Two»; Purewal (n.d.); source report §2.4 and §4.3.</p>
        `
      }
    ]
  }
};