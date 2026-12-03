/**
 * js/content/learn.js
 * Contenido de la pestaña "Aprender" — Shaot Zmaniot
 * Genera DOM programáticamente (sin innerHTML con datos externos).
 * Textos en es/en/he con objeto de traducciones interno.
 * Usa SOLO hechos, citas y números de FUENTES-VERIFICADAS.md.
 */

import { ymdIn, offsetIn, getZone } from './zone.js';
import { sunTimeUTC, ZENITH_OFFICIAL, solarDeclination, julianDay, julianCentury } from '../../core/astro.js';
import { dayZmanim, ZENITH } from '../../core/zmanim.js';
import { dayBounds } from './clock.js';

// ============================================================================
// DATOS DE TRADUCCIÓN (es, en, he)
// ============================================================================

export const LEARN_TRANSLATIONS = {
  es: {
    // Sección A: Qué es una hora proporcional
    secA_title: '¿Qué es una hora proporcional (shaá zmanit)?',
    secA_p1: 'La hora proporcional (שעה זמנית, shaá zmanit) divide el período diurno —desde el inicio del día hasta su fin— en 12 partes iguales. La hora 1 comienza con el inicio del día; el final de la 6.ª hora coincide con el mediodía solar (jatzot); el final de la 12.ª hora marca el fin del día. La noche se divide del mismo modo en 12 horas proporcionales, desde el fin del día hasta el inicio del día siguiente.',
    secA_p2: 'A diferencia de la hora civil (siempre 60 minutos), la duración de la hora proporcional cambia cada día y según la latitud: en verano las horas diurnas superan los 60 minutos y las nocturnas son más cortas; en invierno ocurre lo inverso.',
    secA_example_title: 'Ejemplo numérico — Equinoccio (salida 6:00, puesta 18:00)',
    secA_example_p1: 'Duración del día = 12 h = 720 min → 1 hora proporcional = 720 / 12 = 60 min.',
    secA_example_p2: 'Hora 1: 06:00–07:00 | Hora 2: 07:00–08:00 | Hora 3: 08:00–09:00 | Hora 4: 09:00–10:00 | Hora 5: 10:00–11:00 | Hora 6: 11:00–12:00 (mediodía).',
    secA_example_p3: 'Así, la 4.ª hora va de 09:00 a 10:00.',
    secA_today_title: 'Ejemplo en tu ubicación hoy',
    secA_today_p1: 'Cálculo para la latitud actual ({lat}°) usando la escuela Gra (salida→puesta).',
    secA_today_sunrise: 'Salida del sol (netz):',
    secA_today_sunset: 'Puesta del sol (shkiá):',
    secA_today_daylen: 'Duración del día:',
    secA_today_shaah: '1 hora proporcional diurna:',
    secA_today_nightlen: 'Duración de la noche:',
    secA_today_shaah_night: '1 hora proporcional nocturna:',

    // Sección B: Por qué el Talmud cuenta así
    secB_title: 'Por qué el Talmud cuenta con horas proporcionales',
    secB_p1: 'La Mishná y el Talmud usan horas proporcionales (shaot zmaniot) para definir los tiempos de las mitzvot dependientes del tiempo. El Rambam lo explicita: «todas las horas mencionadas en la Mishná son horas zmaniot: hay 12 en el día y 12 en la noche»; «hasta tres horas» significa «hasta que pase un cuarto del día» [11].',
    secB_sources_title: 'Fuentes talmúdicas y halájicas clave:',
    secB_item1: '<strong>Mishná Berajot 1:2</strong> (Berajot 9b): R. Iehoshúa dice que el Shemá de la mañana se dice «hasta tres horas, porque es costumbre de los reyes levantarse a la tercera hora» [6].',
    secB_item2: '<strong>Mishná Berajot 4:1</strong> (Berajot 26a): tefilá de la mañana hasta el mediodía (Rabanan) o hasta la 4.ª hora (R. Iehudá); minjá hasta la noche o hasta plag haminjá [7].',
    secB_item3: '<strong>Berajot 26b–27a</strong>: plag haminjá = 11 horas menos un cuarto (11¼ horas proporcionales del día). Recogido en Shulján Aruj OJ 233:1 [8].',
    secB_item4: '<strong>Shabat 10a</strong>: horas de comer: 1.ª hora los ludim, 2.ª ladrones, 3.ª herederos, 4.ª «la hora de comer de todo el mundo», 5.ª trabajadores, 6.ª estudiosos de la Torá [9].',
    secB_item5: '<strong>Pesajim 12b</strong>: error en la hora; «a la 5.ª hora el sol está en el este y a la 7.ª en el oeste»; jametz: R. Meir hasta el fin de la 5.ª, R. Iehudá hasta el fin de la 4.ª, quemar al comienzo de la 6.ª [10].',
    secB_item6: '<strong>Rambam, Comentario a la Mishná Berajot 1:2</strong>: definición explícita de horas zmaniot [11].',
    secB_item7: '<strong>Rambam, Mishné Torá, Hiljot Kriat Shemá 1:11</strong>: tiempo del Shemá de la mañana (empezar antes de la salida, como los vatikín) [12].',
    secB_item8: '<strong>Shulján Aruj, Óraj Jaim 58:1</strong>: Shemá hasta el fin de tres horas, «un cuarto del día» [13].',
    secB_item9: '<strong>Shulján Aruj, Óraj Jaim 233:1 con el Remá</strong>: «medimos estas horas según el día; aunque el día sea largo, lo dividimos en 12 horas, y se llaman shaot zmaniot; y así en todo lugar donde los sabios midieron en horas» (cita al Rambam) [14].',

    // Sección C: Las escuelas
    secC_title: 'Las escuelas: Gra, Magen Avraham, Rabenu Tam, Baal HaTania',
    secC_p1: 'La diferencia principal es cuándo empieza y termina el «día halájico» que se divide en 12:',
    secC_gra_title: 'Gra (Vilna Gaón) / Baal HaTania — salida visible → puesta visible',
    secC_gra_p1: 'El día halájico va desde la salida del sol (hanetz, cenit 90.833°) hasta la puesta (shkiá, mismo cenit). Mishná Berurá 58:4: «la opinión del Gra: desde la salida del sol (hanetz)» [16].',
    secC_gra_p2: 'Baal HaTania (Shulján Aruj HaRav / Seder Hajnasat Shabat): shkiá amitit ≈ 4 minutos después de la puesta visible; los calendarios de Jabad calculan netz y shkiá «amitit» con el sol a 1,583° bajo el horizonte y dividen ese día en 12. La literatura de Jabad discute si las horas zmaniot deben usar esos límites o la salida/puesta comunes (R. Avrohom Altein) [17].',
    secC_mga_title: 'Magen Avraham — alot hashajar (72 min o 16,1°) → tzet hakojavim (72 min = Rabenu Tam)',
    secC_mga_p1: 'Magen Avraham 58:1: las tres horas se cuentan desde alot hashajar [15]. Por defecto se usan 72 minutos fijos antes de la salida (alot72) y 72 minutos fijos después de la puesta (tzet72, idéntico a Rabenu Tam). Opción alternativa: depresión solar de 16,1° (alot16_1) y 16,1° tras la puesta.',
    secC_rt_title: 'Rabenu Tam — tzet a 72 minutos tras la puesta',
    secC_rt_p1: 'La noche (tzet) llega 72 min después de la puesta (dos ocasos; Tosafot a Shabat 35a y Pesajim 94a). Usado como opinión conocida [17].',
    secC_table_title: 'Tabla comparativa — Horarios de HOY en tu ubicación ({lat}°, {lon}°)',
    secC_table_headers: 'Escuela | Sof zman Kriat Shemá (3.ª h) | Sof zman Tefilá (4.ª h) | Duración 1 hora proporcional (min)',

    // Sección D: Historia
    secD_title: 'Horas temporales en Egipto, Grecia y Roma — y la transición a la hora igual',
    secD_p1: 'La hora estacional (temporal) divide el arco diurno en 12 partes desde la salida del sol. Su duración varía con la estación y la latitud. Los instrumentos la materializaron:',
    secD_egypt: '<strong>Egipto (s. XIV a. C.)</strong>: Clepsidra de Karnak (reinado de Amenhotep III), alabastro/calcita, 12 columnas de 11 marcas —una por mes civil— con escalas de largo distinto según la estación, para horas nocturnas desiguales. Hoy: Cairo, JE 37525 (National Museum of Egyptian Civilization desde 2024); calco en Science Museum, Londres [21, pieza 1].',
    secD_greece_rome: '<strong>Grecia y Roma</strong>: hemiciclos de piedra (p. ej. Lanuvium, British Museum 1893,0713.13) con líneas que dividen el día en 12 horas estacionales [21, pieza 2]; relojes de sol cónicos (Alejandría, BM 1936,0309.1) con 11 líneas horarias y curvas de solsticios/equinoccio [21, pieza 3]; disco anafórico de Salzburgo (s. I–II d. C., bronce, constelaciones y 182/183 agujeros para el «sol», según Vitruvio IX.8) [21, pieza 4].',
    secD_transition: '<strong>Transición a la hora igual (s. XIV en adelante)</strong>: la difusión del reloj mecánico europeo con foliot y, luego, escape de áncora, impone la hora fija de 60 minutos. Mills (2000) documenta la coexistencia y el reemplazo gradual; Dohrn-van Rossum (1996) analiza el cambio en los órdenes temporales modernos [30].',

    // Sección E: Animación
    secE_title: 'Animación interactiva: curva anual de la hora proporcional',
    secE_p1: 'Desliza el día del año (1–365) y la latitud (−66° a +66°). La curva muestra la duración (en minutos) de la hora diurna y la nocturna para esa latitud a lo largo del año. El punto marca el día elegido y su valor numérico.',
    secE_label_day: 'Día del año (1–365):',
    secE_label_lat: 'Latitud (−66 a +66):',
    secE_aria_day: 'Día del año, actualmente {day}. La hora diurna dura {dayMin} min, la nocturna {nightMin} min.',
    secE_aria_lat: 'Latitud, actualmente {lat}°.',
    secE_tooltip_day: 'Hora diurna: {dayMin} min',
    secE_tooltip_night: 'Hora nocturna: {nightMin} min',
    secE_equinox: 'Equinoccio de primavera (~día 80)',
    secE_summer: 'Solsticio de verano (~día 172)',
    secE_autumn: 'Equinoccio de otoño (~día 265)',
    secE_winter: 'Solsticio de invierno (~día 355)',

    // Común
    sources_label: 'Fuentes:',
    note_verified: 'Solo incluimos hechos y citas verificadas en <a href="../docs/FUENTES-VERIFICADAS.md" target="_blank">FUENTES-VERIFICADAS.md</a>.',
  },

  en: {
    secA_title: 'What is a proportional hour (shaá zmanit)?',
    secA_p1: 'The proportional hour (שעה זמנית, shaá zmanit) divides the daytime period —from day start to day end— into 12 equal parts. Hour 1 begins at day start; the end of the 6th hour coincides with solar noon (chatzot); the end of the 12th hour marks day end. The night is likewise divided into 12 proportional hours, from day end to the next day start.',
    secA_p2: 'Unlike the civil hour (always 60 minutes), the proportional hour\'s length changes daily and by latitude: in summer daytime hours exceed 60 minutes and nighttime hours are shorter; in winter the reverse occurs.',
    secA_example_title: 'Numerical example — Equinox (sunrise 6:00, sunset 18:00)',
    secA_example_p1: 'Day length = 12 h = 720 min → 1 proportional hour = 720 / 12 = 60 min.',
    secA_example_p2: 'Hour 1: 06:00–07:00 | Hour 2: 07:00–08:00 | Hour 3: 08:00–09:00 | Hour 4: 09:00–10:00 | Hour 5: 10:00–11:00 | Hour 6: 11:00–12:00 (noon).',
    secA_example_p3: 'Thus the 4th hour runs from 09:00 to 10:00.',
    secA_today_title: 'Example at your location today',
    secA_today_p1: 'Calculation for current latitude ({lat}°) using the Gra school (sunrise→sunset).',
    secA_today_sunrise: 'Sunrise (netz):',
    secA_today_sunset: 'Sunset (shkiá):',
    secA_today_daylen: 'Day length:',
    secA_today_shaah: '1 daytime proportional hour:',
    secA_today_nightlen: 'Night length:',
    secA_today_shaah_night: '1 nighttime proportional hour:',

    secB_title: 'Why the Talmud uses proportional hours',
    secB_p1: 'The Mishnah and Talmud use proportional hours (shaot zmaniot) to define times for time-bound mitzvot. The Rambam states explicitly: «all hours mentioned in the Mishnah are zmaniot hours: there are 12 in the day and 12 in the night»; «until three hours» means «until a quarter of the day has passed» [11].',
    secB_sources_title: 'Key Talmudic and halakhic sources:',
    secB_item1: '<strong>Mishnah Berakhot 1:2</strong> (Berakhot 9b): R. Yehoshua says the morning Shema is recited «until three hours, because it is the custom of kings to rise at the third hour» [6].',
    secB_item2: '<strong>Mishnah Berakhot 4:1</strong> (Berakhot 26a): morning prayer until midday (Rabanan) or until the 4th hour (R. Yehudah); mincha until night or until plag hamincha [7].',
    secB_item3: '<strong>Berakhot 26b–27a</strong>: plag hamincha = 11 hours minus a quarter (11¼ proportional hours of the day). Cited in Shulchan Arukh OJ 233:1 [8].',
    secB_item4: '<strong>Shabbat 10a</strong>: eating hours: 1st hour for gladiators, 2nd for thieves, 3rd for heirs, 4th «the hour for everyone to eat», 5th for workers, 6th for Torah scholars [9].',
    secB_item5: '<strong>Pesachim 12b</strong>: error in the hour; «at the 5th hour the sun is in the east and at the 7th in the west»; chametz: R. Meir until end of 5th, R. Yehudah until end of 4th, burn at start of 6th [10].',
    secB_item6: '<strong>Rambam, Commentary on Mishnah Berakhot 1:2</strong>: explicit definition of zmaniot hours [11].',
    secB_item7: '<strong>Rambam, Mishneh Torah, Hilkhot Kriat Shema 1:11</strong>: time of morning Shema (start before sunrise, like the vatikin) [12].',
    secB_item8: '<strong>Shulchan Arukh, Orach Chayim 58:1</strong>: Shema until end of three hours, «a quarter of the day» [13].',
    secB_item9: '<strong>Shulchan Arukh, Orach Chayim 233:1 with Rema</strong>: «we measure these hours according to the day; even if the day is long, we divide it into 12 hours, and they are called shaot zmaniot; and so in every place where the sages measured in hours» (citing Rambam) [14].',

    secC_title: 'The schools: Gra, Magen Avraham, Rabenu Tam, Baal HaTanya',
    secC_p1: 'The main difference is when the «halachic day» to be divided into 12 begins and ends:',
    secC_gra_title: 'Gra (Vilna Gaon) / Baal HaTanya — visible sunrise → visible sunset',
    secC_gra_p1: 'The halachic day runs from sunrise (hanetz, zenith 90.833°) to sunset (shkiá, same zenith). Mishnah Berurah 58:4: «the opinion of the Gra: from sunrise (hanetz)» [16].',
    secC_gra_p2: 'Baal HaTanya (Shulchan Arukh HaRav / Seder Hachnasat Shabbat): shkiá amitit ≈ 4 minutes after visible sunset; Chabad calendars calculate netz and shkiá «amitit» with the sun at 1.583° below horizon and divide that day into 12. Chabad literature debates whether zmaniot hours should use those limits or common sunrise/sunset (R. Avrohom Altein) [17].',
    secC_mga_title: 'Magen Avraham — alot hashachar (72 min or 16.1°) → tzet hakochavim (72 min = Rabenu Tam)',
    secC_mga_p1: 'Magen Avraham 58:1: the three hours are counted from alot hashachar [15]. By default 72 fixed minutes before sunrise (alot72) and 72 fixed minutes after sunset (tzet72, identical to Rabenu Tam) are used. Alternative option: 16.1° solar depression (alot16_1) and 16.1° after sunset.',
    secC_rt_title: 'Rabenu Tam — tzet at 72 minutes after sunset',
    secC_rt_p1: 'Night (tzet) arrives 72 min after sunset (two sunsets; Tosafot to Shabbat 35a and Pesachim 94a). Used as a known opinion [17].',
    secC_table_title: 'Comparison table — Today\'s times at your location ({lat}°, {lon}°)',
    secC_table_headers: 'School | Sof zman Kriat Shema (3rd h) | Sof zman Tefilah (4th h) | 1 proportional hour duration (min)',

    secD_title: 'Seasonal hours in Egypt, Greece, and Rome — and the transition to equal hours',
    secD_p1: 'The seasonal (temporal) hour divides the diurnal arc into 12 parts from sunrise. Its length varies with season and latitude. Instruments materialized it:',
    secD_egypt: '<strong>Egypt (14th c. BCE)</strong>: Karnak Clepsydra (reign of Amenhotep III), alabaster/calcite, 12 columns of 11 marks —one per civil month— with scales of different lengths by season, for unequal nighttime hours. Today: Cairo, JE 37525 (National Museum of Egyptian Civilization since 2024); cast in Science Museum, London [21, item 1].',
    secD_greece_rome: '<strong>Greece and Rome</strong>: stone hemispherical sundials (e.g., Lanuvium, British Museum 1893,0713.13) with lines dividing the day into 12 seasonal hours [21, item 2]; conical sundials (Alexandria, BM 1936,0309.1) with 11 hour lines and solstice/equinox curves [21, item 3]; anaphoric disk of Salzburg (1st–2nd c. CE, bronze, constellations and 182/183 holes for the «sun», per Vitruvius IX.8) [21, item 4].',
    secD_transition: '<strong>Transition to equal hours (14th c. onward)</strong>: the spread of the European mechanical clock with foliot, then anchor escapement, imposes the fixed 60-minute hour. Mills (2000) documents the coexistence and gradual replacement; Dohrn-van Rossum (1996) analyzes the change in modern temporal orders [30].',

    secE_title: 'Interactive animation: annual curve of the proportional hour',
    secE_p1: 'Slide the day of year (1–365) and latitude (−66° to +66°). The curve shows the length (in minutes) of the daytime and nighttime proportional hour for that latitude across the year. The point marks the chosen day and its numeric value.',
    secE_label_day: 'Day of year (1–365):',
    secE_label_lat: 'Latitude (−66 to +66):',
    secE_aria_day: 'Day of year, currently {day}. Daytime hour {dayMin} min, nighttime hour {nightMin} min.',
    secE_aria_lat: 'Latitude, currently {lat}°.',
    secE_tooltip_day: 'Daytime hour: {dayMin} min',
    secE_tooltip_night: 'Nighttime hour: {nightMin} min',
    secE_equinox: 'Spring equinox (~day 80)',
    secE_summer: 'Summer solstice (~day 172)',
    secE_autumn: 'Autumn equinox (~day 265)',
    secE_winter: 'Winter solstice (~day 355)',

    sources_label: 'Sources:',
    note_verified: 'We include only facts and citations verified in <a href="../docs/FUENTES-VERIFICADAS.md" target="_blank">FUENTES-VERIFICADAS.md</a>.',
  },

  he: {
    secA_title: 'מהי שעה זמנית (שָׁעָה זְמַנִּית)?',
    secA_p1: 'השעה הזמנית (שעה זמנית) מחלקת את פרק היום —מתחילת היום עד סופו— ל‑12 חלקים שווים. שעה 1 מתחילה בתחילת היום; סוף השעה ה‑6 חל בצהריים (חצות היום); סוף השעה ה‑12 מסמן את סוף היום. הלילה מתחלק באותו אופן ל‑12 שעות זמניות, מסוף היום עד תחילת היום הבא.',
    secA_p2: 'בניגוד לשעה האזרחית (תמיד 60 דקות), אורך השעה הזמנית משתנה מדי יום ולפי קו הרוחב: בקיץ שעות היום ארוכות מ‑60 דקות ושעות הלילה קצרות יותר; בחורף ההפך.',
    secA_example_title: 'דוגמה מספרית — יום השוויון (זריחה 6:00, שקיעה 18:00)',
    secA_example_p1: 'אורך היום = 12 ש׳ = 720 דק׳ → שעה זמנית אחת = 720 / 12 = 60 דק׳.',
    secA_example_p2: 'שעה 1: 06:00–07:00 | שעה 2: 07:00–08:00 | שעה 3: 08:00–09:00 | שעה 4: 09:00–10:00 | שעה 5: 10:00–11:00 | שעה 6: 11:00–12:00 (חצות).',
    secA_example_p3: 'כך השעה ה‑4 נמשכת מ‑09:00 עד 10:00.',
    secA_today_title: 'דוגמה במיקומך היום',
    secA_today_p1: 'חישוב לקו הרוחב הנוכחי ({lat}°) לפי שיטת הגר״א (זריחה→שקיעה).',
    secA_today_sunrise: 'זריחה (הנץ):',
    secA_today_sunset: 'שקיעה (שקיעה):',
    secA_today_daylen: 'אורך היום:',
    secA_today_shaah: 'שעה זמנית יומית אחת:',
    secA_today_nightlen: 'אורך הלילה:',
    secA_today_shaah_night: 'שעה זמנית לילית אחת:',

    secB_title: 'למה התלמוד מונה בשעות זמניות',
    secB_p1: 'המשנה והתלמוד משתמשים בשעות זמניות (שעות זמניות) לקביעת זמני מצוות התלויות בזמן. הרמב״ם מבהיר במפורש: «כל השעות האמורות במשנה הן שעות זמניות: יש 12 ביום ו‑12 בלילה»; «עד שלוש שעות» פירושו «עד שיעבור רבע מהיום» [11].',
    secB_sources_title: 'מקורות תלמודיים והלכתיים מרכזיים:',
    secB_item1: '<strong>משנה ברכות א:ב</strong> (ברכות ט ע״ב): ר׳ יהושע אומר שקוראים שמע של שחרית «עד שלוש שעות, שכן דרך המלכים לעמוד בשלוש שעות» [6].',
    secB_item2: '<strong>משנה ברכות ד:א</strong> (ברכות כו ע״א): תפילת שחרית עד חצות (רבנן) או עד שעה רביעית (ר׳ יהודה); מנחה עד הלילה או עד פלג המנחה [7].',
    secB_item3: '<strong>ברכות כו ע״ב–כז ע״א</strong>: פלג המנחה = 11 שעות פחות רבע (11¼ שעות זמניות של היום). מובא בשולחן ערוך או״ח רלג:א [8].',
    secB_item4: '<strong>שבת י ע״א</strong>: שעות אכילה: שעה 1 — לודים, שעה 2 — גנבים, שעה 3 — יורשים, שעה 4 — «שעת אכילה לכל אדם», שעה 5 — פועלים, שעה 6 — תלמידי חכמים [9].',
    secB_item5: '<strong>פסחים יב ע״ב</strong>: טעות בשעה; «בשעה חמישית חמה במזרח ובשעה שביעית במערב»; חמץ: ר׳ מאיר עד סוף שעה 5, ר׳ יהודה עד סוף שעה 4, שורפים בתחילת שעה 6 [10].',
    secB_item6: '<strong>רמב״ם, פירוש המשנה ברכות א:ב</strong>: הגדרה מפורשת של שעות זמניות [11].',
    secB_item7: '<strong>רמב״ם, משנה תורה, הלכות קריאת שמע א:יא</strong>: זמן קריאת שמע של שחרית (להתחיל לפני הנץ, כוותיקין) [12].',
    secB_item8: '<strong>שולחן ערוך, אורח חיים נח:א</strong>: שמע עד סוף שלוש שעות, «רבע מהיום» [13].',
    secB_item9: '<strong>שולחן ערוך, אורח חיים רלג:א עם הגהות הרמ״א</strong>: «מודדים שעות אלו לפי היום; אף אם היום ארוך, מחלקים אותו ל‑12 שעות, והן נקראות שעות זמניות; וכן בכל מקום שחכמים מדדו בשעות» (מצטט את הרמב״ם) [14].',

    secC_title: 'האסכולות: הגר״א, מגן אברהם, רבנו תם, בעל התניא',
    secC_p1: 'ההבדל העיקרי הוא מתי מתחיל ונגמר ה״יום ההלכתי״ שמתחלק ל‑12:',
    secC_gra_title: 'הגר״א (הגאון מווילנה) / בעל התניא — זריחה נראית → שקיעה נראית',
    secC_gra_p1: 'היום ההלכתי הולך מהזריחה (הנץ, זניט 90.833°) עד השקיעה (שקיעה, אותו זניט). משנה ברורה נח:ד: «דעת הגר״א: מהנץ החמה» [16].',
    secC_gra_p2: 'בעל התניא (שולחן ערוך הרב / סדר הכנסת שבת): שקיעה אמיתית ≈ 4 דקות אחרי השקיעה הנראית; לוחות חב״ד מחשבים הנץ ושקיעה «אמיתיים» עם השמש ב‑1.583° מתחת לאופק ומחלקים את אותו יום ל‑12. הספרות החב״דית דנה אם שעות זמניות צריכות להשתמש בגבולות אלו או בזריחה/שקיעה הרגילות (ר׳ אברהם אלטיין) [17].',
    secC_mga_title: 'מגן אברהם — עלות השחר (72 דק׳ או 16.1°) → צאת הכוכבים (72 דק׳ = רבנו תם)',
    secC_mga_p1: 'מגן אברהם נח:א: שלוש השעות נמנות מעלות השחר [15]. ברירת מחדל: 72 דקות קבועות לפני הזריחה (עלות72) ו‑72 דקות קבועות אחרי השקיעה (צאת72, זהה לרבנו תם). אפשרות חלופית: דיכאון שמש 16.1° (עלות16_1) ו‑16.1° אחרי השקיעה.',
    secC_rt_title: 'רבנו תם — צאת הכוכבים 72 דקות אחרי השקיעה',
    secC_rt_p1: 'הלילה (צאת) מגיע 72 דק׳ אחרי השקיעה (שני שקיעות; תוספות שבת לה ע״א ופסחים צד ע״א). מובא כדעה ידועה [17].',
    secC_table_title: 'טבלה השוואתית — זמני היום במיקומך ({lat}°, {lon}°)',
    secC_table_headers: 'אסכולה | סוף זמן ק״ש (שעה 3) | סוף זמן תפילה (שעה 4) | משך שעה זמנית אחת (דק׳)',

    secD_title: 'שעות זמניות במצרים, יוון ורומא — והמעבר לשעה שווה',
    secD_p1: 'השעה העונתית (זמנית) מחלקת את הקשת היומית ל‑12 חלקים מהזריחה. אורכה משתנה עם העונה וקו הרוחב. הכלים המחישו אותה:',
    secD_egypt: '<strong>מצרים (מאה 14 לפנה״ס)</strong>: קלפסידרת כרנך (מלכות אמונותפּ השלישי), אלבסטר/קלציט, 12 עמודות של 11 סימנים —אחד לכל חודש אזרחי— עם סולמות באורכים שונים לפי העונה, לשעות לילה לא שוות. כיום: קהיר, JE 37525 (המוזיאון הלאומי לתרבות מצרית מ‑2024); העתק במוזיאון המדע, לונדון [21, פריט 1].',
    secD_greece_rome: '<strong>יוון ורומא</strong>: חצי־כדור אבן (לנוביום, מוזיאון בריטי 1893,0713.13) עם קווים המחלקים את היום ל‑12 שעות עונתיות [21, פריט 2]; שעוני שמש חרוטיים (אלכסנדריה, BM 1936,0309.1) עם 11 קווי שעה ועקומות היפוך/שוויון [21, פריט 3]; דיסק אנאפורי של זלצבורג (מאה 1–2 לספירה, ברונזה, קבוצות כוכבים ו‑182/183 חורים ל״שמש״, לפי ויטרוביוס ט.8) [21, פריט 4].',
    secD_transition: '<strong>מעבר לשעה שווה (ממאה 14 ואילך)</strong>: התפשטות השעון המכני האירופי עם פוליוֹט, ואחר כך אסקפמנט עוגן, כופה את השעה הקבועה של 60 דקות. מילס (2000) מתעד את הדו־קיום וההחלפה ההדרגתית; דורן־ואן רוסום (1996) מנתח את השינוי בסדרי הזמן המודרניים [30].',

    secE_title: 'אנימציה אינטראקטיבית: עקומה שנתית של השעה הזמנית',
    secE_p1: 'הזז את יום השנה (1–365) ואת קו הרוחב (−66° עד +66°). העקומה מראה את האורך (בדקות) של השעה היומית והלילית לאותו קו רוחב לאורך השנה. הנקודה מסמנת את היום הנבחר וערכו המספרי.',
    secE_label_day: 'יום השנה (1–365):',
    secE_label_lat: 'קו רוחב (−66 עד +66):',
    secE_aria_day: 'יום השנה, כרגע {day}. שעה יומית {dayMin} דק׳, שעה לילית {nightMin} דק׳.',
    secE_aria_lat: 'קו רוחב, כרגע {lat}°.',
    secE_tooltip_day: 'שעה יומית: {dayMin} דק׳',
    secE_tooltip_night: 'שעה לילית: {nightMin} דק׳',
    secE_equinox: 'שוויון האביב (~יום 80)',
    secE_summer: 'היפוך הקיץ (~יום 172)',
    secE_autumn: 'שוויון הסתיו (~יום 265)',
    secE_winter: 'היפוך החורף (~יום 355)',

    sources_label: 'מקורות:',
    note_verified: 'כוללים רק עובדות וציטוטים מאומתים ב־<a href="../docs/FUENTES-VERIFICADAS.md" target="_blank">FUENTES-VERIFICADAS.md</a>.',
  },
};

// ============================================================================
// DATOS EXPORTADOS PARA TESTS
// ============================================================================

export const LEARN_SECTIONS = ['A', 'B', 'C', 'D', 'E'];

// ============================================================================
// FUNCIONES AUXILIARES PARA LA ANIMACIÓN (cálculo puro, sin DOM)
// ============================================================================

/**
 * Calcula la duración de la hora proporcional diurna y nocturna (en minutos)
 * para un día del año (1-365) y latitud dada.
 * Usa astro.js con ZENITH_OFFICIAL, offset 0, lon 0.
 * @param {number} dayOfYear - 1..365
 * @param {number} lat - Latitud en grados (-66..66)
 * @returns {{dayMin: number, nightMin: number, dayLenMin: number, nightLenMin: number}}
 */
export function computeHourLengths(dayOfYear, lat) {
  // Año arbitrario no bisiesto (2025)
  const year = 2025;
  // Convertir día del año a mes/día
  const date = dayOfYearToDate(dayOfYear, year);
  const { month, day } = date;

  // Calcular sunrise/sunset en UTC (lon=0, offset=0)
  const sunrise = sunTimeUTC({ year, month, day }, lat, 0, ZENITH_OFFICIAL, true, 0);
  const sunset = sunTimeUTC({ year, month, day }, lat, 0, ZENITH_OFFICIAL, false, 0 );

  // Calcular sunrise del día siguiente para la noche
  let nextDay = dayOfYear + 1;
  let nextYear = year;
  if (nextDay > 365) {
    nextDay = 1;
    nextYear = year + 1;
  }
  const nextDate = dayOfYearToDate(nextDay, nextYear);
  const nextSunrise = sunTimeUTC({ year: nextYear, month: nextDate.month, day: nextDate.day }, lat, 0, ZENITH_OFFICIAL, true, 0);

  if (!sunrise || !sunset || !nextSunrise) {
    // Caso polar: devolver NaN
    return { dayMin: NaN, nightMin: NaN, dayLenMin: NaN, nightLenMin: NaN };
  }

  const dayLenMs = sunset.getTime() - sunrise.getTime();
  const nightLenMs = nextSunrise.getTime() - sunset.getTime();
  const dayLenMin = dayLenMs / 60000;
  const nightLenMin = nightLenMs / 60000;

  return {
    dayMin: dayLenMin / 12,
    nightMin: nightLenMin / 12,
    dayLenMin,
    nightLenMin,
  };
}

/**
 * Convierte día del año (1-365/366) a {month, day}
 */
function dayOfYearToDate(dayOfYear, year) {
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  const monthDays = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let remaining = dayOfYear;
  for (let m = 0; m < 12; m++) {
    if (remaining <= monthDays[m]) {
      return { month: m + 1, day: remaining };
    }
    remaining -= monthDays[m];
  }
  return { month: 12, day: 31 }; // fallback
}

/**
 * Genera los puntos de la curva anual para una latitud dada.
 * @param {number} lat
 * @returns {Array<{day: number, dayMin: number, nightMin: number}>}
 */
export function generateAnnualCurve(lat) {
  const points = [];
  for (let d = 1; d <= 365; d++) {
    const { dayMin, nightMin } = computeHourLengths(d, lat);
    points.push({ day: d, dayMin, nightMin });
  }
  return points;
}

// ============================================================================
// RENDER PRINCIPAL
// ============================================================================

/**
 * Renderiza la pestaña "Aprender" en el elemento contenedor.
 * @param {HTMLElement} el - Contenedor donde insertar el contenido
 * @param {Object} ctx - Contexto: {lang: 'es'|'en'|'he', lat: number, lon: number, t: function}
 */
export function renderLearn(el, ctx) {
  const { lang, lat, lon, t } = ctx;
  const T = LEARN_TRANSLATIONS[lang] || LEARN_TRANSLATIONS.es;

  // Limpiar contenedor
  el.innerHTML = '';
  el.className = 'learn-content';

  // ---- Sección A: Qué es una hora proporcional ----
  const secA = createSection('sec-a', T.secA_title);
  secA.appendChild(createParagraph(T.secA_p1));
  secA.appendChild(createParagraph(T.secA_p2));

  // Ejemplo equinoccio
  const exDiv = document.createElement('div');
  exDiv.className = 'example-box';
  const exTitle = document.createElement('h4');
  exTitle.textContent = T.secA_example_title;
  exDiv.appendChild(exTitle);
  exDiv.appendChild(createParagraph(T.secA_example_p1));
  exDiv.appendChild(createParagraph(T.secA_example_p2));
  exDiv.appendChild(createParagraph(T.secA_example_p3));
  secA.appendChild(exDiv);

  // Ejemplo en ubicación actual (cálculo en vivo)
  const todayDiv = document.createElement('div');
  todayDiv.className = 'today-box';
  const todayTitle = document.createElement('h4');
  todayTitle.textContent = T.secA_today_title.replace('{lat}', lat.toFixed(2));
  todayDiv.appendChild(todayTitle);

  // Calcular zmanim de hoy para la escuela Gra
  const today = new Date();
  const todayDate = ymdIn(today);
  // Desplazamiento de la zona de la ubicación elegida (minutos, UTC+ = positivo)
  const offsetMin = offsetIn(todayDate.year, todayDate.month, todayDate.day);
  const zmanim = dayZmanim(todayDate, lat, lon, offsetMin, { use16_1ForMGA: false });

  const todayInfo = document.createElement('dl');
  todayInfo.className = 'zmanim-list';

  const addRow = (label, value) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    todayInfo.appendChild(dt);
    todayInfo.appendChild(dd);
  };

  const fmtTime = (date) => date ? date.toLocaleTimeString(lang === 'he' ? 'he-IL' : lang, { hour: '2-digit', minute: '2-digit', timeZone: getZone() }) : '—';
  const fmtDuration = (ms) => {
    if (!ms || isNaN(ms)) return '—';
    const totalMin = Math.round(ms / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h}h ${m}m`;
  };

  addRow(T.secA_today_sunrise, fmtTime(zmanim.sunrise));
  addRow(T.secA_today_sunset, fmtTime(zmanim.sunset));
  addRow(T.secA_today_daylen, fmtDuration(zmanim._graDayEnd - zmanim._graDayStart));
  addRow(T.secA_today_shaah, zmanim.shaahZmanitGRA ? `${Math.round(zmanim.shaahZmanitGRA / 60000)} min` : '—');
  addRow(T.secA_today_nightlen, fmtDuration(zmanim._graDayEnd && zmanim._graDayStart ? (new Date(zmanim._graDayStart.getTime() + 86400000) - zmanim._graDayEnd) : NaN));
  const nightMs = zmanim._graDayEnd && zmanim._graDayStart ? (zmanim._graDayStart.getTime() + 86400000 - zmanim._graDayEnd.getTime()) : NaN;
  addRow(T.secA_today_shaah_night, isNaN(nightMs) ? '—' : `${Math.round(nightMs / 12 / 60000)} min`); // aproximación: salida de mañana ≈ salida de hoy + 24 h

  todayDiv.appendChild(todayInfo);
  secA.appendChild(todayDiv);

  // Fuentes sección A
  secA.appendChild(createSourcesList([
    '[6] Mishná Berajot 1:2 — https://www.sefaria.org/Mishnah_Berakhot.1.2',
    '[11] Rambam, Comentario a la Mishná Berajot 1:2 — https://www.sefaria.org/Rambam_on_Mishnah_Berakhot.1.2',
  ]));

  el.appendChild(secA);

  // ---- Sección B: Por qué el Talmud cuenta así ----
  const secB = createSection('sec-b', T.secB_title);
  secB.appendChild(createParagraph(T.secB_p1));
  const sourcesTitle = document.createElement('h4');
  sourcesTitle.textContent = T.secB_sources_title;
  secB.appendChild(sourcesTitle);
  const ulB = document.createElement('ul');
  ulB.className = 'sources-list';
  [
    T.secB_item1, T.secB_item2, T.secB_item3, T.secB_item4,
    T.secB_item5, T.secB_item6, T.secB_item7, T.secB_item8, T.secB_item9
  ].forEach(html => {
    const li = document.createElement('li');
    li.innerHTML = html;
    ulB.appendChild(li);
  });
  secB.appendChild(ulB);
  secB.appendChild(createSourcesList([
    '[6] https://www.sefaria.org/Mishnah_Berakhot.1.2',
    '[7] https://www.sefaria.org/Mishnah_Berakhot.4.1',
    '[8] https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.233.1',
    '[9] https://www.sefaria.org/Shabbat.10a',
    '[10] https://www.sefaria.org/Pesachim.12b',
    '[11] https://www.sefaria.org/Rambam_on_Mishnah_Berakhot.1.2',
    '[12] https://www.sefaria.org/Mishneh_Torah,_Reading_the_Shema.1.11',
    '[13] https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.58.1',
    '[14] https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.233.1',
  ]));
  el.appendChild(secB);

  // ---- Sección C: Las escuelas ----
  const secC = createSection('sec-c', T.secC_title);
  secC.appendChild(createParagraph(T.secC_p1));

  // Gra
  const graDiv = document.createElement('div');
  graDiv.className = 'school-box';
  const graTitle = document.createElement('h4');
  graTitle.textContent = T.secC_gra_title;
  graDiv.appendChild(graTitle);
  graDiv.appendChild(createParagraph(T.secC_gra_p1));
  graDiv.appendChild(createParagraph(T.secC_gra_p2));
  secC.appendChild(graDiv);

  // Magen Avraham
  const mgaDiv = document.createElement('div');
  mgaDiv.className = 'school-box';
  const mgaTitle = document.createElement('h4');
  mgaTitle.textContent = T.secC_mga_title;
  mgaDiv.appendChild(mgaTitle);
  mgaDiv.appendChild(createParagraph(T.secC_mga_p1));
  secC.appendChild(mgaDiv);

  // Rabenu Tam
  const rtDiv = document.createElement('div');
  rtDiv.className = 'school-box';
  const rtTitle = document.createElement('h4');
  rtTitle.textContent = T.secC_rt_title;
  rtDiv.appendChild(rtTitle);
  rtDiv.appendChild(createParagraph(T.secC_rt_p1));
  secC.appendChild(rtDiv);

  // Tabla comparativa de HOY
  const tableTitle = document.createElement('h4');
  tableTitle.textContent = T.secC_table_title.replace('{lat}', lat.toFixed(2)).replace('{lon}', lon.toFixed(2));
  secC.appendChild(tableTitle);

  const table = document.createElement('table');
  table.className = 'comparison-table';
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  T.secC_table_headers.split('|').map(s => s.trim()).forEach(h => {
    const th = document.createElement('th');
    th.textContent = h;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');

  // Filas: Gra, MGA (72min), MGA (16.1°), Rabenu Tam (tzet72)
  const schools = [
    { key: 'GRA', label: lang === 'he' ? 'הגר״א' : 'Gra', zmanim: zmanim, shaah: zmanim.shaahZmanitGRA, sofShma: zmanim.sofZmanShmaGRA, sofTfila: zmanim.sofZmanTfilaGRA },
    { key: 'MGA72', label: lang === 'he' ? 'מגן אברהם (72 דק׳)' : (lang === 'es' ? 'Magen Avraham (72 min)' : 'Magen Avraham (72 min)'), zmanim: zmanim, shaah: zmanim.shaahZmanitMGA, sofShma: zmanim.sofZmanShmaMGA, sofTfila: zmanim.sofZmanTfilaMGA },
  ];

  // Calcular MGA con 16.1° si hay datos
  let mga161 = null;
  if (zmanim.alot16_1) {
    const zmanim161 = dayZmanim(todayDate, lat, lon, offsetMin, { use16_1ForMGA: true });
    mga161 = { key: 'MGA161', label: lang === 'he' ? 'מגן אברהם (16.1°)' : (lang === 'es' ? 'Magen Avraham (16.1°)' : 'Magen Avraham (16.1°)'), zmanim: zmanim161, shaah: zmanim161.shaahZmanitMGA, sofShma: zmanim161.sofZmanShmaMGA, sofTfila: zmanim161.sofZmanTfilaMGA };
  }

  const allSchools = [schools[0], schools[1]];
  if (mga161) allSchools.push(mga161);
  // Baal HaTania: netz y shkiá amitit con el sol a 1,583° (calendarios de Jabad)
  const bh = dayBounds(new Date(Date.UTC(todayDate.year, todayDate.month - 1, todayDate.day, 12) - offsetMin * 60000), lat, lon, 'baalHatanya');
  if (bh.start && bh.end) {
    const sh = (bh.end - bh.start) / 12;
    allSchools.splice(1, 0, { key: 'BH', label: lang === 'he' ? 'בעל התניא (1.583°)' : (lang === 'es' ? 'Baal HaTania (1,583°)' : 'Baal HaTanya (1.583°)'), shaah: sh, sofShma: new Date(bh.start.getTime() + 3 * sh), sofTfila: new Date(bh.start.getTime() + 4 * sh) });
  }

  allSchools.forEach(s => {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.textContent = s.label;
    tr.appendChild(td1);
    const td2 = document.createElement('td');
    td2.textContent = s.sofShma ? fmtTime(s.sofShma) : (lang === 'he' ? 'קוטב' : (lang === 'es' ? 'Polar' : 'Polar'));
    tr.appendChild(td2);
    const td3 = document.createElement('td');
    td3.textContent = s.sofTfila ? fmtTime(s.sofTfila) : (lang === 'he' ? 'קוטב' : (lang === 'es' ? 'Polar' : 'Polar'));
    tr.appendChild(td3);
    const td4 = document.createElement('td');
    td4.textContent = s.shaah ? `${Math.round(s.shaah / 60000)} min` : (lang === 'he' ? 'קוטב' : (lang === 'es' ? 'Polar' : 'Polar'));
    tr.appendChild(td4);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  secC.appendChild(table);

  secC.appendChild(createSourcesList([
    '[15] Magen Avraham 58:1 — https://www.sefaria.org/Magen_Avraham.58.1',
    '[16] Mishná Berurá 58:4 — https://www.sefaria.org/Mishnah_Berurah.58.4',
    '[17] Rabenu Tam / Baal HaTania — https://kosherjava.com/2018/11/27/baal-hatanya-zmanim-added-to-kosherjava/ & https://kosherjava.com/zmanim/docs/api/com/kosherjava/zmanim/ZmanimCalendar.html',
  ]));

  el.appendChild(secC);

  // ---- Sección D: Historia ----
  const secD = createSection('sec-d', T.secD_title);
  secD.appendChild(createParagraph(T.secD_p1));
  secD.appendChild(createParagraph(T.secD_egypt));
  secD.appendChild(createParagraph(T.secD_greece_rome));
  secD.appendChild(createParagraph(T.secD_transition));
  secD.appendChild(createSourcesList([
    '[21] Piezas 1–4 en FUENTES-VERIFICADAS.md (Clepsidra de Karnak, Hemiciclo de Lanuvium, Reloj cónico de Alejandría, Disco anafórico de Salzburgo)',
    '[30] Mills, A. A. (2000), «Graeco-Roman sundials part 1», Bulletin of the British Sundial Society, 2000, n.º 1 — https://sundialsoc.org.uk/bulletin_pdf/2000-1.pdf',
    '[30] Dohrn-van Rossum, G. (1996). History of the hour: Clocks and modern temporal orders. University of Chicago Press.',
  ]));
  el.appendChild(secD);

  // ---- Sección E: Animación interactiva ----
  const secE = createSection('sec-e', T.secE_title);
  secE.appendChild(createParagraph(T.secE_p1));

  // Controles
  const controls = document.createElement('div');
  controls.className = 'animation-controls';

  // Slider día
  const dayLabel = document.createElement('label');
  dayLabel.setAttribute('for', 'learn-day-slider');
  dayLabel.textContent = T.secE_label_day;
  const daySlider = document.createElement('input');
  daySlider.type = 'range';
  daySlider.id = 'learn-day-slider';
  daySlider.min = '1';
  daySlider.max = '365';
  daySlider.value = '172'; // solsticio verano por defecto
  daySlider.step = '1';
  daySlider.setAttribute('aria-label', T.secE_aria_day.replace('{day}', '172').replace('{dayMin}', '—').replace('{nightMin}', '—'));
  daySlider.setAttribute('aria-valuetext', T.secE_aria_day.replace('{day}', '172').replace('{dayMin}', '—').replace('{nightMin}', '—'));

  // Slider latitud
  const latLabel = document.createElement('label');
  latLabel.setAttribute('for', 'learn-lat-slider');
  latLabel.textContent = T.secE_label_lat;
  const latSlider = document.createElement('input');
  latSlider.type = 'range';
  latSlider.id = 'learn-lat-slider';
  latSlider.min = '-66';
  latSlider.max = '66';
  latSlider.value = String(Math.round(lat)); // latitud actual
  latSlider.step = '1';
  latSlider.setAttribute('aria-label', T.secE_aria_lat.replace('{lat}', String(Math.round(lat))));
  latSlider.setAttribute('aria-valuetext', T.secE_aria_lat.replace('{lat}', String(Math.round(lat))));

  controls.appendChild(dayLabel);
  controls.appendChild(daySlider);
  controls.appendChild(latLabel);
  controls.appendChild(latSlider);
  secE.appendChild(controls);

  // SVG para la curva
  const svgWrapper = document.createElement('div');
  svgWrapper.className = 'animation-svg-wrapper';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 800 400');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', lang === 'he' ? 'עקומת אורך השעה הזמנית לאורך השנה' : (lang === 'es' ? 'Curva anual de la duración de la hora proporcional' : 'Annual curve of proportional hour length'));
  svgWrapper.appendChild(svg);
  secE.appendChild(svgWrapper);

  // Valores actuales
  const valuesDiv = document.createElement('div');
  valuesDiv.className = 'animation-values';
  valuesDiv.innerHTML = `<span id="learn-val-day">—</span> | <span id="learn-val-night">—</span>`;
  secE.appendChild(valuesDiv);

  // Inicializar animación
  initAnimation(svg, daySlider, latSlider, valuesDiv, T, lang);

  secE.appendChild(createSourcesList([
    '[32] Meeus, J. (1998). Astronomical algorithms (2nd ed.). Willmann-Bell.',
    '[33] NOAA Solar Calculator — https://gml.noaa.gov/grad/solcalc/',
  ]));

  el.appendChild(secE);

  // Nota final
  const note = document.createElement('p');
  note.className = 'verified-note';
  note.innerHTML = T.note_verified;
  el.appendChild(note);
}

// ============================================================================
// ANIMACIÓN SVG
// ============================================================================

function initAnimation(svg, daySlider, latSlider, valuesDiv, T, lang) {
  const width = 800;
  const height = 400;
  const margin = { top: 40, right: 40, bottom: 60, left: 70 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  // Crear grupo principal
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('transform', `translate(${margin.left},${margin.top})`);
  svg.appendChild(g);

  // Ejes
  const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  xAxis.setAttribute('x1', 0);
  xAxis.setAttribute('y1', plotH);
  xAxis.setAttribute('x2', plotW);
  xAxis.setAttribute('y2', plotH);
  xAxis.setAttribute('stroke', 'var(--fg, #222)');
  xAxis.setAttribute('stroke-width', 1.5);
  g.appendChild(xAxis);

  const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  yAxis.setAttribute('x1', 0);
  yAxis.setAttribute('y1', 0);
  yAxis.setAttribute('x2', 0);
  yAxis.setAttribute('y2', plotH);
  yAxis.setAttribute('stroke', 'var(--fg, #222)');
  yAxis.setAttribute('stroke-width', 1.5);
  g.appendChild(yAxis);

  // Etiquetas de ejes
  const xLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  xLabel.setAttribute('x', plotW / 2);
  xLabel.setAttribute('y', plotH + 40);
  xLabel.setAttribute('text-anchor', 'middle');
  xLabel.setAttribute('fill', 'var(--fg, #222)');
  xLabel.setAttribute('font-size', '14');
  xLabel.textContent = lang === 'he' ? 'יום השנה' : (lang === 'es' ? 'Día del año' : 'Day of year');
  g.appendChild(xLabel);

  const yLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  yLabel.setAttribute('x', -plotH / 2);
  yLabel.setAttribute('y', -50);
  yLabel.setAttribute('text-anchor', 'middle');
  yLabel.setAttribute('fill', 'var(--fg, #222)');
  yLabel.setAttribute('font-size', '14');
  yLabel.setAttribute('transform', 'rotate(-90)');
  yLabel.textContent = lang === 'he' ? 'דקות' : (lang === 'es' ? 'Minutos' : 'Minutes');
  g.appendChild(yLabel);

  // Marcas de equinoccios/solsticios
  const markers = [
    { day: 80, label: T.secE_equinox },
    { day: 172, label: T.secE_summer },
    { day: 265, label: T.secE_autumn },
    { day: 355, label: T.secE_winter },
  ];

  markers.forEach(m => {
    const x = (m.day / 365) * plotW;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x);
    line.setAttribute('y1', 0);
    line.setAttribute('x2', x);
    line.setAttribute('y2', plotH);
    line.setAttribute('stroke', 'var(--fg, #222)');
    line.setAttribute('stroke-width', 0.5);
    line.setAttribute('stroke-dasharray', '4,4');
    line.setAttribute('opacity', 0.3);
    g.appendChild(line);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x);
    text.setAttribute('y', plotH + 20);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', 'var(--fg, #222)');
    text.setAttribute('font-size', '11');
    text.setAttribute('opacity', 0.6);
    text.textContent = m.label;
    g.appendChild(text);
  });

  // Curvas (paths)
  const dayPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  dayPath.setAttribute('fill', 'none');
  dayPath.setAttribute('stroke', 'var(--accent, #b8860b)');
  dayPath.setAttribute('stroke-width', 2);
  dayPath.setAttribute('stroke-linecap', 'round');
  dayPath.setAttribute('stroke-linejoin', 'round');
  g.appendChild(dayPath);

  const nightPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  nightPath.setAttribute('fill', 'none');
  nightPath.setAttribute('stroke', 'var(--fg, #222)');
  nightPath.setAttribute('stroke-width', 2);
  nightPath.setAttribute('stroke-linecap', 'round');
  nightPath.setAttribute('stroke-linejoin', 'round');
  nightPath.setAttribute('opacity', 0.7);
  g.appendChild(nightPath);

  // Punto actual (día)
  const dayPoint = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dayPoint.setAttribute('r', 6);
  dayPoint.setAttribute('fill', 'var(--accent, #b8860b)');
  dayPoint.setAttribute('stroke', 'var(--bg, #fff)');
  dayPoint.setAttribute('stroke-width', 2);
  dayPoint.style.pointerEvents = 'none';
  g.appendChild(dayPoint);

  // Punto actual (noche)
  const nightPoint = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  nightPoint.setAttribute('r', 6);
  nightPoint.setAttribute('fill', 'var(--fg, #222)');
  nightPoint.setAttribute('stroke', 'var(--bg, #fff)');
  nightPoint.setAttribute('stroke-width', 2);
  nightPoint.style.pointerEvents = 'none';
  g.appendChild(nightPoint);

  // Tooltip (texto flotante)
  const tooltip = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  tooltip.setAttribute('fill', 'var(--fg, #222)');
  tooltip.setAttribute('font-size', '12');
  tooltip.setAttribute('pointer-events', 'none');
  tooltip.setAttribute('text-anchor', 'middle');
  tooltip.style.display = 'none';
  g.appendChild(tooltip);

  let currentLat = parseFloat(latSlider.value);
  let currentDay = parseInt(daySlider.value, 10);
  let curveData = generateAnnualCurve(currentLat);

  function updateCurves() {
    curveData = generateAnnualCurve(currentLat);

    // Calcular min/max para escalar Y
    let minVal = Infinity, maxVal = -Infinity;
    curveData.forEach(p => {
      if (!isNaN(p.dayMin)) {
        minVal = Math.min(minVal, p.dayMin, p.nightMin);
        maxVal = Math.max(maxVal, p.dayMin, p.nightMin);
      }
    });
    if (minVal === Infinity) minVal = 0;
    if (maxVal === -Infinity) maxVal = 90;
    // Añadir margen
    const marginY = (maxVal - minVal) * 0.1 || 5;
    minVal -= marginY;
    maxVal += marginY;

    const xScale = d => (d / 365) * plotW;
    const yScale = v => plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

    // Path día
    let dayD = '';
    let nightD = '';
    curveData.forEach((p, i) => {
      if (isNaN(p.dayMin)) return;
      const x = xScale(p.day);
      const yDay = yScale(p.dayMin);
      const yNight = yScale(p.nightMin);
      if (i === 0) {
        dayD += `M ${x} ${yDay}`;
        nightD += `M ${x} ${yNight}`;
      } else {
        dayD += ` L ${x} ${yDay}`;
        nightD += ` L ${x} ${yNight}`;
      }
    });
    dayPath.setAttribute('d', dayD);
    nightPath.setAttribute('d', nightD);

    updatePoint();
  }

  function updatePoint() {
    const dayData = curveData.find(p => p.day === currentDay);
    if (!dayData || isNaN(dayData.dayMin)) {
      dayPoint.style.display = 'none';
      nightPoint.style.display = 'none';
      valuesDiv.innerHTML = `<span id="learn-val-day">${lang === 'he' ? 'קוטב' : (lang === 'es' ? 'Polar' : 'Polar')}</span>`;
      return;
    }

    const minVal = Math.min(...curveData.filter(p=>!isNaN(p.dayMin)).flatMap(p=>[p.dayMin, p.nightMin]));
    const maxVal = Math.max(...curveData.filter(p=>!isNaN(p.dayMin)).flatMap(p=>[p.dayMin, p.nightMin]));
    const marginY = (maxVal - minVal) * 0.1 || 5;
    const yMin = minVal - marginY;
    const yMax = maxVal + marginY;
    const xScale = d => (d / 365) * plotW;
    const yScale = v => plotH - ((v - yMin) / (yMax - yMin)) * plotH;

    const x = xScale(currentDay);
    const yDay = yScale(dayData.dayMin);
    const yNight = yScale(dayData.nightMin);

    dayPoint.setAttribute('cx', x);
    dayPoint.setAttribute('cy', yDay);
    dayPoint.style.display = 'block';

    nightPoint.setAttribute('cx', x);
    nightPoint.setAttribute('cy', yNight);
    nightPoint.style.display = 'block';

    // Valores numéricos
    const dayMinRounded = Math.round(dayData.dayMin * 10) / 10;
    const nightMinRounded = Math.round(dayData.nightMin * 10) / 10;
    valuesDiv.innerHTML = `
      <span id="learn-val-day">${T.secE_tooltip_day.replace('{dayMin}', dayMinRounded)}</span> |
      <span id="learn-val-night">${T.secE_tooltip_night.replace('{nightMin}', nightMinRounded)}</span>
    `;

    // ARIA
    daySlider.setAttribute('aria-valuetext', T.secE_aria_day.replace('{day}', currentDay).replace('{dayMin}', dayMinRounded).replace('{nightMin}', nightMinRounded));
    latSlider.setAttribute('aria-valuetext', T.secE_aria_lat.replace('{lat}', currentLat));
  }

  // Event listeners
  daySlider.addEventListener('input', () => {
    currentDay = parseInt(daySlider.value, 10);
    updatePoint();
  });

  latSlider.addEventListener('input', () => {
    currentLat = parseFloat(latSlider.value);
    updateCurves();
  });

  // Inicializar
  updateCurves();
}

// ============================================================================
// HELPERS DOM
// ============================================================================

function createSection(id, title) {
  const section = document.createElement('section');
  section.id = id;
  section.className = 'learn-section';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  section.appendChild(h2);
  return section;
}

function createParagraph(text) {
  const p = document.createElement('p');
  p.innerHTML = text;
  return p;
}

function createSourcesList(items) {
  const div = document.createElement('div');
  div.className = 'sources-block';
  const label = document.createElement('strong');
  label.textContent = LEARN_TRANSLATIONS.es.sources_label; // fallback, se usa el del idioma actual en render
  div.appendChild(label);
  const ul = document.createElement('ul');
  ul.className = 'sources-list';
  items.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = item;
    ul.appendChild(li);
  });
  div.appendChild(ul);
  return div;
}