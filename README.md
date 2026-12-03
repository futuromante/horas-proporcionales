# Horas proporcionales

[Español](#español) · [English](#english)

<p>
<img src="docs/capturas/comparar.png" width="200" alt="Comparar: todos los relojes en el mismo instante">
<img src="docs/capturas/hebreo.png" width="200" alt="Reloj hebreo (shaot zmaniot)">
<img src="docs/capturas/romano.png" width="200" alt="Reloj romano">
<img src="docs/capturas/japones.png" width="200" alt="Reloj japonés (Edo)">
</p>

## Español

Aplicación web (PWA instalable, funciona sin conexión, sin rastreo ni cuentas) sobre las **horas proporcionales** o temporales: el día de luz y la noche divididos cada uno en partes iguales, que se estiran o se encogen con las estaciones. Empieza con un marco general (el fenómeno astronómico, el tiempo humano, la medida humana) y ofrece un reloj por civilización, cada uno con *Aprender* y *Museo*:

| Sistema | Qué muestra |
|---|---|
| Hebreo (shaot zmaniot) | reloj Gra/MGA/Baal HaTania, zmanim, Shabat, calendario |
| Romano | horae y vigiliae, hemiciclo animado, fecha romana (Kalendae, Nonae, Idus) |
| Griego y monástico | horas kairikai e isēmerinai, oficios canónicos |
| Japonés (Edo) | toki, animales del zodíaco, campanadas 9–4, ake/kure-mutsu (Kansei o Jōkyō), wadokei |
| Islámico | horas zamāniyya, oraciones (MWL, Umm al-Qura, ISNA, Egipcio; Asr shafiʿī/hanafī), fecha hijri tabular |
| Chino (caso parcial) | 12 shichen fijos y 5 vigilias (geng) variables |

Además: **Comparar** (todos los relojes en el mismo instante sobre las 24 h civiles), Bibliografía en APA 7, español e inglés (hebreo en la sección hebrea), modo claro y oscuro.

**Enlace previsto:** <https://futuromante.github.io/horas-proporcionales/> (todavía no publicado).

### Ubicación
1. Al abrir por primera vez se pide el GPS del navegador una sola vez.
2. Si no hay GPS o se niega, se usa la ciudad de referencia de la zona horaria del sistema (p. ej. `America/Argentina/Buenos_Aires` → Buenos Aires) y se avisa.
3. Si la zona es **genérica** (`UTC`, `Etc/UTC`, `Etc/GMT+3`…, típico de WSL, contenedores o navegadores con protección estricta), la app **no adivina**: muestra Greenwich como punto provisorio y un aviso permanente que invita a elegir una ciudad en *Ajustes*.
4. La ciudad o las coordenadas que elijas en *Ajustes* quedan guardadas en el dispositivo y se usan siempre. La hora civil de todos los relojes (incluidas las vistas hebreas) se muestra en la zona horaria de esa ubicación, no en la del dispositivo.

La ubicación nunca sale del dispositivo.

### Uso local
```bash
python3 -m http.server 8000   # y abrir http://localhost:8000/
node --test tests/*.test.js   # todos los tests (en Node 24 no usar `node --test tests/`)
node tools-gen-sw.mjs         # regenera la caché sin conexión (sw.js) tras cambiar archivos
```
Todas las rutas son relativas: la app funciona igual en la raíz de un dominio o en un subdirectorio como `/horas-proporcionales/` (probado con servidor local en ese subdirectorio: manifiesto sin errores, instalable, service worker con alcance `/horas-proporcionales/`, funciona sin conexión).

### Precisión y verificación
- Astronomía NOAA/Meeus; zmanim contra hebcal (≤ 90 s).
- Oraciones contra la API pública de Aladhan: La Meca, El Cairo, Nueva York y Buenos Aires (102 casos, peor 71 s) y, por encima de 41°, Londres, Estocolmo, Helsinki y Reikiavik con el ajuste «basado en el ángulo» (80 casos).
- Gemelo de estudio en Julia (`julia/`): coincide con la versión web (≤ 0,001 s) y con Aladhan; incluye la fecha romana (731 días idénticos).

### Limitaciones conocidas
- **Asr en latitudes altas:** por encima de ~50° en invierno y en los equinoccios, el Asr de la app difiere del de Aladhan hasta ~12 min (Reikiavik, enero). Ahí el sol apenas baja después del mediodía y el Asr es muy sensible; un test comprueba con geometría directa que en el Asr de la app la sombra es exactamente la del mediodía + 1 (o + 2). Las demás oraciones quedan a ≤ 1 min.
- **Fecha hijri tabular** (aritmética): puede diferir 1–2 días de la observación o del calendario Umm al-Qura.
- **Horas recalculadas cada día** con el sol real; históricamente se ajustaban por quincenas o meses.
- **Chino:** caso parcial (shichen fijos en hora solar local y vigilias); no hay calendario chino.
- **Fecha romana** en calendario gregoriano proléptico (los romanos usaban el juliano).
- Los oficios monásticos son una **convención de la app**; las costumbres variaron por época, orden y región.
- Interfaz completa solo en español e inglés (hebreo en la sección hebrea); árabe y japonés solo en nombres y numerales.
- Detalle en [`docs/SUPUESTOS.md`](docs/SUPUESTOS.md). Para la práctica religiosa, consultar a la comunidad o autoridad local.

### Licencias
- **Código** (JavaScript, Julia, HTML, CSS, scripts y tests): [MIT](LICENSE).
- **Textos explicativos, dibujos y capturas**: [CC BY 4.0](LICENSE-CONTENT). Se pueden reutilizar citando «Horas proporcionales» y la licencia.
- Las citas breves de fuentes antiguas y modernas conservan la condición de sus autores; las referencias están en la Bibliografía.

Documentos: [`SPEC.md`](SPEC.md), [`docs/FUENTES-VERIFICADAS.md`](docs/FUENTES-VERIFICADAS.md), [`docs/FUENTES-SHAOT.md`](docs/FUENTES-SHAOT.md), [`docs/SUPUESTOS.md`](docs/SUPUESTOS.md), [`docs/PUBLICAR.md`](docs/PUBLICAR.md).

---

## English

A web app (installable PWA, works offline, no tracking, no accounts) about **proportional** or temporal hours: daylight and night each divided into equal parts that stretch and shrink with the seasons. It opens with a general framework (the astronomical phenomenon, human time, human measure) and offers one clock per civilization, each with *Learn* and *Museum* sections:

| System | What it shows |
|---|---|
| Hebrew (shaot zmaniot) | Gra/MGA/Baal HaTanya clock, zmanim, Shabbat, calendar |
| Roman | horae and vigiliae, animated hemicycle, Roman date (Kalends, Nones, Ides) |
| Greek and monastic | kairikai and isēmerinai hours, canonical offices |
| Japanese (Edo) | toki, zodiac animals, bell strokes 9–4, ake/kure-mutsu (Kansei or Jōkyō), wadokei |
| Islamic | zamāniyya hours, prayer times (MWL, Umm al-Qura, ISNA, Egyptian; Shafiʿi/Hanafi Asr), tabular Hijri date |
| Chinese (partial) | 12 fixed shichen and 5 variable night watches (geng) |

Also: **Compare** (every clock at the same instant over the 24 civil hours), APA 7 bibliography, Spanish and English (Hebrew in the Hebrew section), light and dark themes.

**Planned link:** <https://futuromante.github.io/horas-proporcionales/> (not published yet).

### Location
1. On first launch the browser GPS is requested once.
2. Without GPS (or if denied), the reference city of the system time zone is used (e.g. `Europe/Madrid` → Madrid) and a notice is shown.
3. If the zone is **generic** (`UTC`, `Etc/UTC`, `Etc/GMT+3`…, common on WSL, containers or privacy-hardened browsers), the app **does not guess**: it shows Greenwich as a provisional point and a persistent notice inviting you to pick a city in *Settings*.
4. The city or coordinates you choose in *Settings* are saved on the device and always used. The civil time of every clock (Hebrew views included) is shown in that location's time zone, not the device's.

Your location never leaves the device.

### Running locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000/
node --test tests/*.test.js   # all tests (on Node 24 do not use `node --test tests/`)
node tools-gen-sw.mjs         # rebuild the offline cache (sw.js) after changing files
```
All paths are relative, so the app works at a domain root or under a subpath such as `/horas-proporcionales/` (tested with a local server on that subpath: manifest without errors, installable, service worker scoped to `/horas-proporcionales/`, works offline).

### Accuracy and verification
- NOAA/Meeus astronomy; zmanim checked against hebcal (≤ 90 s).
- Prayer times checked against the public Aladhan API: Makkah, Cairo, New York and Buenos Aires (102 cases, worst 71 s) and, above 41°, London, Stockholm, Helsinki and Reykjavik with the angle-based adjustment (80 cases).
- Julia study twin (`julia/`): matches the web version (≤ 0.001 s) and Aladhan; includes the Roman date (731 identical days).

### Known limitations
- **Asr at high latitudes:** above ~50° in winter and around the equinoxes, the app's Asr differs from Aladhan's by up to ~12 min (Reykjavik, January). There the sun barely sinks after noon and Asr is very sensitive; a test checks with direct geometry that at the app's Asr the shadow is exactly the noon shadow + 1 (or + 2). All other prayers agree within 1 min.
- **Tabular Hijri date** (arithmetic): may differ by 1–2 days from sighting or from the Umm al-Qura calendar.
- **Hours are recomputed daily** from the real sun; historically they were adjusted fortnightly or monthly.
- **Chinese:** partial case (fixed shichen in local solar time and night watches); no Chinese calendar.
- **Roman date** uses the proleptic Gregorian calendar (the Romans used the Julian one).
- Monastic offices follow an **app convention**; customs varied by period, order and region.
- Full interface only in Spanish and English (Hebrew in the Hebrew section); Arabic and Japanese only for names and numerals.
- Details (in Spanish) in [`docs/SUPUESTOS.md`](docs/SUPUESTOS.md). For religious practice, consult your community or local authority.

### Licenses
- **Code** (JavaScript, Julia, HTML, CSS, scripts and tests): [MIT](LICENSE).
- **Explanatory texts, drawings and screenshots**: [CC BY 4.0](LICENSE-CONTENT). Reuse them crediting "Horas proporcionales" and the license.
- Short quotations from ancient and modern sources remain under their authors' terms; references are in the Bibliography.

<p>
<img src="docs/capturas/islamico.png" width="200" alt="Islamic prayer times">
<img src="docs/capturas/chino.png" width="200" alt="Chinese clock">
<img src="docs/capturas/aviso-utc.png" width="200" alt="Notice when the time zone is generic and there is no GPS">
<img src="docs/capturas/ajustes.png" width="200" alt="Settings: location">
</p>
