# Supuestos, convenciones y puntos débiles

## Convenciones de cálculo
- Astronomía: NOAA/Meeus heredado de shaot-zmaniot (`js/core/astro.js`), longitud **este positiva**, salida/puesta visibles a 90,833°.
- Las horas de cada sistema se calculan **cada día** con la posición real del sol. Históricamente no era así: en Japón el largo del toki se cambiaba cada 14–15 días (24 sekki); en Roma y en los monasterios la hora se leía en relojes de sol o de agua calibrados por mes.
- **Romano:** día = salida → puesta visibles, 12 horae; noche en 4 vigiliae de 3 horas desiguales. La etiqueta nocturna da la hora general de la noche (p. ej. «vigilia secunda · hora quinta noctis»).
- **Griego / monástico:** horas kairikai = las mismas 12 horas desiguales del día visible. La tabla de oficios es **convención de la app**: Vigiliae = puesta de ayer + 8 horas nocturnas (Regla de San Benito, cap. 8, invierno), Laudes = sol a −6°, Prima = salida, Tertia/Sexta/Nona = +3/+6/+9 horas, Vísperas = +11, Completas = puesta + 1 hora nocturna. Las costumbres variaron por época, orden y región; los horarios del Horologion bizantino no se verificaron y solo se mencionan los nombres.
- **Japonés:** límite Kansei/Tenpō = centro del sol a 7°21′40″ bajo el horizonte (NAOJ); modo alternativo Jōkyō = salida − 36 min / puesta + 36 min. El ángulo Kansei es un poco más profundo que el crepúsculo civil (6°).
- **Islámico:** definiciones de PrayTimes.org; métodos MWL 18/17, ISNA 15/15, Egipcio 19,5/17,5, Umm al-Qura 18,5 + Isha 90 min (120 en Ramadán). Altas latitudes: «basado en el ángulo» (Aladhan latitudeAdjustmentMethod=3). Dhuhr = mediodía solar sin margen; Maghrib = puesta sin margen. Fecha hijri **tabular** (ciclo de 30 años): puede diferir 1–2 días de la observación o del calendario Umm al-Qura. «Ramadán automático» usa esa fecha tabular. La app avisa que hay que consultar a la autoridad local.
- **Chino (caso parcial):** 12 shichen iguales y fijos en **hora solar aparente local** (mediodía solar = centro de 午); 100 ke por día (sistema anterior a 1645; desde 1645 fueron 96). Vigilias: hun = puesta + 36 min, dan = salida − 36 min, con el centro del sol (90°), según Soma et al. (2004); 5 geng × 5 dian.
- **Hebreo:** vistas heredadas de shaot-zmaniot sin cambios de cálculo. Desde el 30/11/2026 usan, como los demás relojes, la **zona horaria de la ubicación elegida** (módulo `js/civs/hebrew/zone.js`: fecha civil, desfase y formato con `Intl` y `timeZone`), no la del dispositivo. Tests: `tests/hebrew-zone.test.js` (dispositivo en UTC, Tokio y Los Ángeles; ciudades Buenos Aires y Jerusalén).
- **Fecha romana:** calendario gregoriano proléptico (los romanos usaban el juliano; para fechas modernas solo cambia la regla de los bisiestos seculares). En febrero bisiesto el 24 es «a.d. bis VI Kal. Mart.» y del 14 al 23 se cuenta como en año común (corregido el 30/11/2026: antes esos días salían con un número de más).

## Ubicación
- Orden: lo guardado → GPS del navegador (una vez) → ciudad de referencia de la zona horaria del sistema (con aviso).
- Zonas **genéricas** (`UTC`, `Etc/*`, `GMT`, `Universal`, `Zulu`, `Factory`): no se adivina ninguna ciudad. Se usa Greenwich como punto provisorio, en la zona del sistema, marcado `generic`, y se muestra un aviso permanente (también en Ajustes) hasta que el usuario elige una ciudad; la elección queda guardada.
- Alias viejos de ICU (`America/Buenos_Aires`, `Asia/Calcutta`…) se resuelven a la ciudad de referencia correcta.
- Con GPS o coordenadas manuales, la zona es la del sistema; si esa zona es genérica, la de la ciudad conocida más cercana (≤ ~110 km).

## Casos polares
Cuando un límite no ocurre ese día, la app muestra «día polar» si el sol al mediodía está sobre el horizonte y «noche polar» si no. Con límites profundos (Kansei 7,36°, Fajr/Isha) en latitudes medias-altas en verano, «día polar» quiere decir en realidad que el sol no baja lo suficiente (noche blanca); las oraciones se resuelven con el ajuste por ángulo.

## Puntos débiles / no verificados
- Comparación con Aladhan: 4 ciudades × 5 fechas, 102 casos; peor diferencia 71 s (Asr, La Meca, 23-09-2027, método egipcio).
- Latitudes altas (`tests/islamic-highlat.test.js`, 80 casos: Londres 51,5°, Estocolmo 59,3°, Helsinki 60,2°, Reikiavik 64,1°; MWL, ISNA, Egipcio; Aladhan con `latitudeAdjustmentMethod=3`, «basado en el ángulo», el mismo que usa la app): Fajr, salida, Dhuhr, Maghrib e Isha ≤ 58 s. **Asr** difiere hasta 713 s (Reikiavik, 15-01-2027) en invierno y equinoccios por encima de ~50°. Un cálculo geométrico independiente (en el test) confirma que en el Asr de la app la sombra es la del mediodía + 1 (o + 2) con error < 0,3 %; no se encontró qué aproximación produce el valor de Aladhan. Ahí el sol apenas baja tras el mediodía y el Asr está mal condicionado. No se implementaron los otros ajustes de altas latitudes (mitad de la noche, un séptimo).
- Museo: piezas y museos tomados de `docs/FUENTES-VERIFICADAS.md` y `docs/FUENTES-SHAOT.md`; los SVG son esquemas propios, **no** reproducciones. El reloj del Ayuntamiento Judío de Praga se incluye aclarando que **no** es de horas proporcionales.
- Torre de los Vientos: datación discutida (~100–50 a. C.; otras propuestas ~140 a. C.). Su Song: «uno de los primeros escapes conocidos»; su relación con el escape europeo es discutida.
- Bibliografía: 68 entradas APA 7 generadas por OpenCode a partir de las fuentes verificadas; se revisaron a mano las dudosas (Anderson 2020 confirmado por Crossref; Tetrabiblos reemplazado por Almagesto II.9). El 30/11/2026 se abrieron las 62 URL: se corrigieron Rika Nenpyō, Vitruvio IX y Schomberg 2018; quedan sin comprobar hoy Sefaria, British Museum, Science Museum, Brill, J-STAGE (Hoyanagi 1977), JCWA, Odysseus y el PDF de Soma et al. (detalle en `docs/FUENTES-VERIFICADAS.md` § 8). Puede quedar alguna página o edición imprecisa.
- Árabe y japonés: solo nombres y numerales; no hay interfaz completa en ar/ja (no salió con calidad suficiente).
- La vista Comparar usa las preferencias guardadas (método islámico, modo Edo) y la ubicación actual.
- Las vistas hebreas heredadas comparten una zona global (`setZone`) que fija la sección hebrea al renderizar; si en el futuro se muestran dos ubicaciones a la vez, habrá que pasarla por parámetro.

## Pendiente (no hecho)
- Gemelo Julia: faltan las horas actuales por instante (`cycleAt`) y el calendario hijri.
- Ajustes de altas latitudes alternativos (mitad de la noche, un séptimo) y su comparación.
- Revisar los enlaces de la Bibliografía que no se pudieron abrir el 30/11/2026.
