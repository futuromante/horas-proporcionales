# SPEC — «Horas proporcionales» (webapp)

Una sola aplicación web estática (sin build, sin dependencias, módulos ES nativos) con un **reloj de horas proporcionales por civilización**, cada uno con su parte de **Aprender** y de **Museo**, una **Bienvenida** con marco teórico y una vista **Comparar** que muestra todos los relojes en el mismo instante. Hereda el núcleo probado de `shaot-zmaniot` (`js/core/astro.js`, `zmanim.js`, `hebcal.js` y sus tests): **no reescribir esos tres archivos**; solo importarlos.

## Hilo conductor
La **medida humana**: una hora que se ajusta a la luz que vive la gente, y no al revés. Explicar el fenómeno astronómico (por qué el día de luz cambia con la fecha y la latitud), el tiempo humano (horas temporales vs. horas iguales) y esa idea de medida, **sin nombrar a Le Corbusier ni a ningún arquitecto**.

## Relojes
1. **Hebreo** (*shaot zmaniot*): escuelas Gra/Baal HaTania (salida–puesta) y Magen Avraham (alot–tzet 72 min o 16,1°); zmanim del día, Shabat (velas/havdalá), calendario hebreo desde Nisán con conversión. Reutiliza `zmanim.js` y `hebcal.js`.
2. **Romano**: *horae* temporales (prima…duodecima) de la salida a la puesta; noche en 4 *vigiliae* de 3 horas; hemiciclo (reloj de sol) animado; fecha romana (Kalendae, Nonae, Idus, *ante diem*).
3. **Griego y monástico**: *hōrai kairikai* frente a *isēmerinai*; horas canónicas (Vigilias, Laudes, Prima, Tercia, Sexta, Nona, Vísperas, Completas) calculadas sobre las horas temporales, con aviso de que es una correspondencia aproximada.
4. **Japonés** (Edo, *futeijihō*): 6 toki de día y 6 de noche desde *ake-mutsu* y *kure-mutsu* = sol a **7°21′40″** bajo el horizonte (calendario Kansei/Tenpō; opción Jōkyō: ±36 min de salida/puesta); ramas del zodíaco y campanadas 6-5-4-9-8-7; estilo wadokei.
5. **Islámico**: horas desiguales (*al-sāʿāt al-zamāniyya*) y las cinco oraciones por posición solar, métodos MWL, ISNA, Egipcio, Umm al-Qura; Asr shafiʿí/hanafí; aviso de consultar a la autoridad local; fecha hijri tabular (aproximada).
6. **Chino** (caso parcial): 12 *shichen* iguales y fijos (por tiempo solar aparente local) + 100 *ke*; las **5 vigilias nocturnas (geng)** variables del *hun* (puesta + 36 min) al *dan* (salida − 36 min), cada una de 5 *dian*.

## Ubicación, tiempo, idioma
- Geolocalización del navegador una vez; si se niega, ciudad aproximada por la zona horaria del sistema (`js/data/tz-cities.js`), aviso visible y buscador manual (`js/data/cities.js`). La ubicación nunca sale del dispositivo (localStorage).
- Reloj y zona horaria del sistema (Intl). Recalcular a medianoche y al cambiar la ubicación. Casos polares sin salida/puesta: explicarlos en pantalla, nunca fallar.
- i18n: es y en completos; he para la sección hebrea (y la interfaz si alcanza, RTL). Textos en japonés/árabe/chino/latín/griego solo como términos citados.

## Diseño
Mobile-first (412 px sin desborde horizontal), claro/oscuro automático y manual, accesible (roles ARIA, foco visible, contraste), sin rastreo, sin cuentas, sin publicidad, sin recursos externos (ni fuentes, ni imágenes, ni CDNs). Ilustraciones del Museo en SVG propio. PWA instalable y offline (`manifest.json`, `sw.js`). Navegación por hash: `#/bienvenida`, `#/comparar`, `#/<civ>/<seccion>`, `#/bibliografia`, `#/ajustes`.

## Contenido
Solo hechos de `docs/FUENTES-VERIFICADAS.md` y `docs/FUENTES-SHAOT.md`. Bibliografía APA 7. Si algo es incierto, decirlo en la app.

## Calidad
`node --test tests/*.test.js` verde (en Node 24 `node --test tests/` falla: toma la carpeta como archivo). Precisión: zmanim contra hebcal (≤ 90 s, heredado); oraciones contra Aladhan/PrayTimes en 4 ciudades (≤ 2 min); japonés contra la definición NAOJ. Chrome headless 412 px sin errores de consola en es y en.
