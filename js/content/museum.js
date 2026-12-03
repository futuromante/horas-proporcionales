/**
 * js/content/museum.js — Museo de instrumentos de horas desiguales.
 * Formato: export const MUSEUM_ITEMS = [{ id, civ: [...], name, period, location, description,
 *   howItMarked, currentLocation (objetos {es, en, he?}), sources: [url], drawSVG(color) → '<svg…>' }]
 * 13 piezas: ids 1–7 copiadas de legacy-shaot/content/museum.js (con campo civ añadido),
 * ids 8–13 nuevas solo con datos de FUENTES-VERIFICADAS.md.
 * SVG propio, simple, elegante (viewBox, role="img", aria-label; sin <script>, sin imágenes externas).
 */

// ============================================================================
// PIEZAS 1–7: COPIADAS DE legacy-shaot/content/museum.js + campo civ
// ============================================================================

// 1. Clepsidra de Karnak → civ ['canonical'] (antecedente egipcio)
const PIECE_1 = {
  id: 1,
  civ: ['canonical'],
  name: {
    es: 'Clepsidra de Karnak',
    en: 'Karnak Clepsydra',
    he: 'קלפסידרת כרנך',
  },
  period: {
    es: 'Egipto, reinado de Amenhotep III (s. XIV a. C.)',
    en: 'Egypt, reign of Amenhotep III (14th c. BCE)',
    he: 'מצרים, מלכות אמונותפּ השלישי (מאה 14 לפנה״ס)',
  },
  location: {
    es: 'Hallada en Karnak (1904)',
    en: 'Found at Karnak (1904)',
    he: 'נמצאה בכרנך (1904)',
  },
  description: {
    es: 'Clepsidra de salida (water clock): 12 columnas de 11 marcas cada una, una por mes civil egipcio. Las escalas tienen largo distinto según la estación para medir horas nocturnas desiguales (más largas en invierno, más cortas en verano). Alabastro/calcita.',
    en: 'Outflow clepsydra (water clock): 12 columns of 11 marks each, one per Egyptian civil month. Scales differ in length by season to measure unequal nighttime hours (longer in winter, shorter in summer). Alabaster/calcite.',
    he: 'קלפסידרת זרימה: 12 עמודות של 11 סימנים כל אחת, אחת לכל חודש אזרחי מצרי. הסולמות באורכים שונים לפי העונה למדידת שעות לילה לא שוות (ארוכות בחורף, קצרות בקיץ). אלבסטר/קלציט.',
  },
  howItMarked: {
    es: 'El agua fluía a través de un orificio; el nivel descendía junto a la columna del mes corriente. Las marcas indicaban las 12 horas nocturnas, cuya duración variaba según la estación (escalas más largas = horas más largas).',
    en: 'Water flowed out through an orifice; the level dropped alongside the current month\'s column. Marks indicated the 12 night hours, whose length varied by season (longer scales = longer hours).',
    he: 'המים זרמו החוצה דרך נקב; המפלס ירד לצד העמודה של החודש הנוכחי. הסימנים ציינו את 12 שעות הלילה, שאורכן השתנה לפי העונה (סולמות ארוכים = שעות ארוכות).',
  },
  currentLocation: {
    es: 'El Cairo, National Museum of Egyptian Civilization (desde 2024), inv. JE 37525. Calco en Science Museum, Londres.',
    en: 'Cairo, National Museum of Egyptian Civilization (since 2024), inv. JE 37525. Cast in Science Museum, London.',
    he: 'קהיר, המוזיאון הלאומי לתרבות מצרית (מ‑2024), מס׳ JE 37525. העתק במוזיאון המדע, לונדון.',
  },
  sources: [
    'https://aea.mcmaster.ca/index.php/en/database/water-clocks/wco-1-amenhotep-iii-karnak',
    'https://collection.sciencemuseumgroup.org.uk/objects/co454/egyptian-water-clock',
    'https://www.edition-topoi.org/download_pdf/bsa_053_12.pdf',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 200 280" preserveAspectRatio="xMidYMid meet" aria-label="Clepsidra de Karnak" role="img">
      <defs>
        <linearGradient id="grad-water-1" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.05"/>
        </linearGradient>
      </defs>
      <!-- Vaso troncocónico -->
      <path d="M60 260 L40 30 L160 30 L180 260 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Agua (nivel medio) -->
      <path d="M62 150 L50 32 L150 32 L162 150 Z" fill="url(#grad-water-1)" stroke="${color}" stroke-width="0.5" opacity="0.6"/>
      <!-- Orificio inferior -->
      <circle cx="120" cy="260" r="4" fill="${color}" opacity="0.5"/>
      <!-- 12 columnas de marcas (simplificadas: 4 visibles) -->
      <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        <!-- Columna 1 (mes 1) - marcas largas (invierno) -->
        <g transform="translate(55, 35)">
          <line x1="0" y1="0" x2="0" y2="180" stroke-opacity="0.2"/>
          <line x1="-6" y1="20" x2="6" y2="20"/><line x1="-6" y1="45" x2="6" y2="45"/>
          <line x1="-6" y1="70" x2="6" y2="70"/><line x1="-6" y1="95" x2="6" y2="95"/>
          <line x1="-6" y1="120" x2="6" y2="120"/><line x1="-6" y1="145" x2="6" y2="145"/>
          <line x1="-6" y1="170" x2="6" y2="170"/><line x1="-6" y1="195" x2="6" y2="195"/>
          <line x1="-6" y1="220" x2="6" y2="220"/><line x1="-6" y1="245" x2="6" y2="245"/>
        </g>
        <!-- Columna 5 (mes 5) - marcas medias -->
        <g transform="translate(85, 35)">
          <line x1="0" y1="0" x2="0" y2="180" stroke-opacity="0.2"/>
          <line x1="-5" y1="30" x2="5" y2="30"/><line x1="-5" y1="60" x2="5" y2="60"/>
          <line x1="-5" y1="90" x2="5" y2="90"/><line x1="-5" y1="120" x2="5" y2="120"/>
          <line x1="-5" y1="150" x2="5" y2="150"/><line x1="-5" y1="180" x2="5" y2="180"/>
          <line x1="-5" y1="210" x2="5" y2="210"/><line x1="-5" y1="240" x2="5" y2="240"/>
        </g>
        <!-- Columna 9 (mes 9) - marcas cortas (verano) -->
        <g transform="translate(115, 35)">
          <line x1="0" y1="0" x2="0" y2="180" stroke-opacity="0.2"/>
          <line x1="-4" y1="40" x2="4" y2="40"/><line x1="-4" y1="80" x2="4" y2="80"/>
          <line x1="-4" y1="120" x2="4" y2="120"/><line x1="-4" y1="160" x2="4" y2="160"/>
          <line x1="-4" y1="200" x2="4" y2="200"/><line x1="-4" y1="240" x2="4" y2="240"/>
        </g>
        <!-- Columna 12 (mes 12) - marcas largas -->
        <g transform="translate(145, 35)">
          <line x1="0" y1="0" x2="0" y2="180" stroke-opacity="0.2"/>
          <line x1="-6" y1="20" x2="6" y2="20"/><line x1="-6" y1="45" x2="6" y2="45"/>
          <line x1="-6" y1="70" x2="6" y2="70"/><line x1="-6" y1="95" x2="6" y2="95"/>
          <line x1="-6" y1="120" x2="6" y2="120"/><line x1="-6" y1="145" x2="6" y2="145"/>
          <line x1="-6" y1="170" x2="6" y2="170"/><line x1="-6" y1="195" x2="6" y2="195"/>
          <line x1="-6" y1="220" x2="6" y2="220"/><line x1="-6" y1="245" x2="6" y2="245"/>
        </g>
      </g>
      <!-- Etiquetas de meses (simbólicas) -->
      <g font-size="8" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
        ${Array.from({length: 12}, (_, i) => { const a = (i * 30 - 90) * Math.PI / 180; return `<text x="${(150 + 52 * Math.cos(a)).toFixed(1)}" y="${(153 + 52 * Math.sin(a)).toFixed(1)}">${i === 0 ? 12 : i}</text>`; }).join('')}
      </g>
    </svg>
  `,
};

// 2. Hemiciclo de Lanuvium → civ ['roman']
const PIECE_2 = {
  id: 2,
  civ: ['roman'],
  name: {
    es: 'Hemiciclo romano de Lanuvium (Civita Lavinia)',
    en: 'Roman Hemispherical Sundial of Lanuvium (Civita Lavinia)',
    he: 'חצי־כדור רומי מלנוביום (קיוויטה לאוויניה)',
  },
  period: {
    es: 'Roma, excavado en 1891',
    en: 'Rome, excavated 1891',
    he: 'רומא, נחפר ב‑1891',
  },
  location: {
    es: 'British Museum, inv. 1893,0713.13 (no exhibido)',
    en: 'British Museum, inv. 1893,0713.13 (not on display)',
    he: 'המוזיאון הבריטי, מס׳ 1893,0713.13 (לא בתצוגה)',
  },
  description: {
    es: 'Reloj de sol de piedra caliza, 27,5 cm de diámetro. Superficie cóncava hemisférica con 11 líneas horarias que dividen el día en 12 horas estacionales (temporales). El gnomon (perdido) se colocaba en el centro. Gibbs catalogó 75 hemiciclos, 8 de Pompeya.',
    en: 'Limestone hemispherical sundial, 27.5 cm diameter. Concave hemispherical surface with 11 hour lines dividing the day into 12 seasonal (temporal) hours. The gnomon (lost) was placed at the center. Gibbs catalogued 75 hemispherical sundials, 8 from Pompeii.',
    he: 'שעון שמש מאבן גיר, קוטר 27.5 ס״מ. משטח קעור חצי־כדורי עם 11 קווי שעה המחלקים את היום ל‑12 שעות עונתיות (זמניות). הגנומון (אבוד) הוצב במרכז. גיבס קטלג 75 חצי־כדורים, 8 מפומפיי.',
  },
  howItMarked: {
    es: 'La sombra del gnomon vertical recorre las líneas grabadas en la superficie cóncava. Cada línea marca una hora temporal; al variar la altura del sol según la estación, la sombra llega a cada línea en distintos momentos, realizando la división en 12 partes del arco diurno.',
    en: 'The shadow of the vertical gnomon travels across lines engraved on the concave surface. Each line marks a temporal hour; as the sun\'s altitude varies by season, the shadow reaches each line at different times, effecting the division of the diurnal arc into 12 parts.',
    he: 'צל הגנומון האנכי נע על הקווים החרוטים במשטח הקעור. כל קו מסמן שעה זמנית; כשגובה השמש משתנה לפי העונה, הצל מגיע לכל קו בזמן אחר, ומבצע את החלוקה ל‑12 חלקים של הקשת היומית.',
  },
  currentLocation: {
    es: 'British Museum, Londres, inv. 1893,0713.13 (no exhibido).',
    en: 'British Museum, London, inv. 1893,0713.13 (not on display).',
    he: 'המוזיאון הבריטי, לונדון, מס׳ 1893,0713.13 (לא בתצוגה).',
  },
  sources: [
    'https://www.britishmuseum.org/collection/object/G_1893-0713-13',
    'https://sundialsoc.org.uk/bulletin_pdf/2000-1.pdf',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 280 180" preserveAspectRatio="xMidYMid meet" aria-label="Hemiciclo de Lanuvium" role="img">
      <!-- Hemisferio cóncavo (semi-elipse) -->
      <path d="M30 150 Q140 10 250 150" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 150 Q140 40 250 150" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="4,4" opacity="0.3"/>
      <!-- Líneas horarias (11 líneas = 12 horas) -->
      <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        <line x1="140" y1="150" x2="55" y2="25"/><line x1="140" y1="150" x2="70" y2="20"/>
        <line x1="140" y1="150" x2="85" y2="18"/><line x1="140" y1="150" x2="100" y2="17"/>
        <line x1="140" y1="150" x2="115" y2="18"/><line x1="140" y1="150" x2="130" y2="20"/>
        <line x1="140" y1="150" x2="145" y2="22"/><line x1="140" y1="150" x2="160" y2="25"/>
        <line x1="140" y1="150" x2="175" y2="30"/><line x1="140" y1="150" x2="190" y2="38"/>
        <line x1="140" y1="150" x2="205" y2="48"/><line x1="140" y1="150" x2="220" y2="60"/>
      </g>
      <!-- Base del gnomon (centro) -->
      <circle cx="140" cy="150" r="5" fill="${color}"/>
      <!-- Gnomon vertical (simbólico) -->
      <line x1="140" y1="150" x2="140" y2="50" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-dasharray="2,2"/>
      <!-- Sombra ejemplo (hora 3) -->
      <line x1="140" y1="150" x2="85" y2="18" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      <!-- Números de hora (letras griegas simbólicas) -->
      <g font-size="9" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
        <text x="50" y="20">Α</text><text x="65" y="16">Β</text><text x="80" y="14">Γ</text>
        <text x="95" y="13">Δ</text><text x="110" y="14">Ε</text><text x="125" y="16">Ϛ</text>
        <text x="140" y="18">Ζ</text><text x="155" y="21">Η</text><text x="170" y="26">Θ</text>
        <text x="185" y="34">Ι</text><text x="200" y="44">ΙΑ</text><text x="215" y="56">ΙΒ</text>
      </g>
    </svg>
  `,
};

// 3. Reloj cónico de Alejandría → civ ['canonical','roman']
const PIECE_3 = {
  id: 3,
  civ: ['canonical', 'roman'],
  name: {
    es: 'Reloj de sol cónico de Alejandría',
    en: 'Conical Sundial of Alexandria',
    he: 'שעון שמש חרוטי מאלכסנדריה',
  },
  period: {
    es: 'Hallado en 1852 al pie de la «Aguja de Cleopatra», época helenística/romana',
    en: 'Found 1852 at base of «Cleopatra\'s Needle», Hellenistic/Roman period',
    he: 'נמצא ב‑1852 לרגלי «מחט קליאופטרה», תקופה הלניסטית/רומית',
  },
  location: {
    es: 'British Museum, inv. 1936,0309.1 (depósito). Calco en Museo de Antigüedades de la Bibliotheca Alexandrina.',
    en: 'British Museum, inv. 1936,0309.1 (storage). Cast in Bibliotheca Alexandrina Antiquities Museum.',
    he: 'המוזיאון הבריטי, מס׳ 1936,0309.1 (אחסון). העתק במוזיאון העתיקות של הספרייה האלכסנדרונית.',
  },
  description: {
    es: 'Mármol, superficie cónica con 11 líneas horarias y curvas de solsticios/equinoccio. Las horas en letras griegas. El gnomon se insertaba en el vértice del cono; su sombra recorre las líneas según la declinación solar.',
    en: 'Marble, conical surface with 11 hour lines and solstice/equinox curves. Hours in Greek letters. Gnomon inserted at cone vertex; its shadow traverses lines according to solar declination.',
    he: 'שיש, משטח חרוטי עם 11 קווי שעה ועקומות היפוך/שוויון. השעות באותיות יווניות. הגנומון מוכנס בקודקוד החרוט; צלו נע על הקווים לפי נטיית השמש.',
  },
  howItMarked: {
    es: 'El gnomon en el vértice proyecta su sombra sobre la superficie cónica. Las 11 líneas dividen el día en 12 horas temporales. Las curvas de los solsticios (invierno/verano) y el equinoccio indican la declinación del sol; la sombra se mueve entre ellas a lo largo del año.',
    en: 'The gnomon at the vertex casts its shadow on the conical surface. The 11 lines divide the day into 12 temporal hours. Solstice (winter/summer) and equinox curves show solar declination; the shadow moves between them through the year.',
    he: 'הגנומון בקודקוד מטיל צל על המשטח החרוטי. 11 הקווים מחלקים את היום ל‑12 שעות זמניות. עקומות ההיפוך (חורף/קיץ) והשוויון מראות את נטיית השמש; הצל נע ביניהן לאורך השנה.',
  },
  currentLocation: {
    es: 'British Museum, inv. 1936,0309.1 (depósito). Calco en Bibliotheca Alexandrina.',
    en: 'British Museum, inv. 1936,0309.1 (storage). Cast in Bibliotheca Alexandrina.',
    he: 'המוזיאון הבריטי, מס׳ 1936,0309.1 (אחסון). העתק בספרייה האלכסנדרונית.',
  },
  sources: [
    'https://aea.mcmaster.ca/index.php/en/database/sundials/concave/sc-bm-1936-0309-1',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 240 260" preserveAspectRatio="xMidYMid meet" aria-label="Reloj de sol cónico de Alejandría" role="img">
      <!-- Superficie cónica (desarrollada) -->
      <path d="M120 20 L40 240 L200 240 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Curva solsticio verano (arriba, más cerrada) -->
      <path d="M55 60 Q120 50 185 60" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="6,3" opacity="0.6"/>
      <!-- Curva equinoccio (medio) -->
      <path d="M50 120 Q120 115 190 120" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="6,3" opacity="0.6"/>
      <!-- Curva solsticio invierno (abajo, más abierta) -->
      <path d="M45 180 Q120 185 195 180" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="6,3" opacity="0.6"/>
      <!-- Líneas horarias (11 líneas = 12 horas) -->
      <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        <line x1="120" y1="20" x2="55" y2="60"/>
        <line x1="120" y1="20" x2="62" y2="75"/>
        <line x1="120" y1="20" x2="70" y2="90"/>
        <line x1="120" y1="20" x2="78" y2="105"/>
        <line x1="120" y1="20" x2="86" y2="120"/>
        <line x1="120" y1="20" x2="95" y2="135"/>
        <line x1="120" y1="20" x2="105" y2="150"/>
        <line x1="120" y1="20" x2="115" y2="165"/>
        <line x1="120" y1="20" x2="125" y2="180"/>
        <line x1="120" y1="20" x2="135" y2="195"/>
        <line x1="120" y1="20" x2="145" y2="210"/>
      </g>
      <!-- Gnomon en vértice -->
      <circle cx="120" cy="20" r="4" fill="${color}"/>
      <line x1="120" y1="20" x2="120" y2="-10" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      <!-- Sombra ejemplo -->
      <line x1="120" y1="20" x2="78" y2="105" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      <!-- Etiquetas curvas -->
      <g font-size="8" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
        <text x="120" y="45">Summer</text>
        <text x="120" y="110">Equinox</text>
        <text x="120" y="175">Winter</text>
      </g>
      <!-- Letras griegas en líneas (simbólicas) -->
      <g font-size="8" fill="${color}" text-anchor="end" font-family="system-ui, sans-serif">
        <text x="52" y="62">Α</text><text x="59" y="77">Β</text><text x="67" y="92">Γ</text>
        <text x="75" y="107">Δ</text><text x="83" y="122">Ε</text><text x="92" y="137">Ϛ</text>
        <text x="102" y="152">Ζ</text><text x="112" y="167">Η</text><text x="122" y="182">Θ</text>
        <text x="132" y="197">Ι</text><text x="142" y="212">ΙΑ</text>
      </g>
    </svg>
  `,
};

// 4. Disco anafórico de Salzburgo → civ ['roman']
const PIECE_4 = {
  id: 4,
  civ: ['roman'],
  name: {
    es: 'Disco del reloj anafórico de Salzburgo',
    en: 'Salzburg Anaphoric Clock Disk',
    he: 'דיסק השעון האנאפורי של זלצבורג',
  },
  period: {
    es: 'Bronce, s. I–II d. C., fragmento de disco ~1,2 m',
    en: 'Bronze, 1st–2nd c. CE, fragment of ~1.2 m disk',
    he: 'ברונזה, מאה 1–2 לספירה, שבר דיסק ~1.2 מ׳',
  },
  location: {
    es: 'Salzburg Museum, inv. ARCH 3985',
    en: 'Salzburg Museum, inv. ARCH 3985',
    he: 'מוזיאון זלצבורג, מס׳ ARCH 3985',
  },
  description: {
    es: 'Fragmento de bronce de un disco anafórico (reloj de agua descrito por Vitruvio IX.8). Constelaciones, meses, zodíaco y una fila de 182/183 agujeros para el «sol» móvil. El disco giraba una vez al día sincronizado con el flujo de agua.',
    en: 'Bronze fragment of an anaphoric disk (water clock described by Vitruvius IX.8). Constellations, months, zodiac, and a row of 182/183 holes for the movable «sun». The disk rotated once per day, synchronized with water flow.',
    he: 'שבר ברונזה של דיסק אנאפורי (שעון מים המתואר אצל ויטרוביוס ט.8). קבוצות כוכבים, חודשים, גלגל המזלות, ושורה של 182/183 חורים ל״שמש״ נעה. הדיסק הסתובב פעם ביום, מסונכרן עם זרימת המים.',
  },
  howItMarked: {
    es: 'El disco giraba 360° en 24 horas (15°/h). La fila de 182/183 agujeros corresponde a las posiciones del «sol» para cada día del año (aprox. 2° por día). Un pin en el agujero del día hacía avanzar un indicador que marcaba las 12 horas temporales en la cara frontal. El mecanismo hidráulico (clepsidra) impulsaba la rotación constante.',
    en: 'The disk rotated 360° in 24 hours (15°/h). The row of 182/183 holes corresponds to the «sun\'s» positions for each day (~2° per day). A pin in the day\'s hole advanced an indicator marking the 12 temporal hours on the front face. The hydraulic mechanism (clepsydra) drove the constant rotation.',
    he: 'הדיסק הסתובב 360° ב‑24 שעות (15°/ש׳). שורת 182/183 החורים תואמת למיקומי ה״שמש״ לכל יום (~2° ליום). סיכה בחור של היום קידמה מחוג שסימן את 12 השעות הזמניות בחזית. המנגנון ההידראולי (קלפסידרה) הניע את הסיבוב הקבוע.',
  },
  currentLocation: {
    es: 'Salzburg Museum, inv. ARCH 3985.',
    en: 'Salzburg Museum, inv. ARCH 3985.',
    he: 'מוזיאון זלצבורג, מס׳ ARCH 3985.',
  },
  sources: [
    'https://isaw.nyu.edu/exhibitions/time-cosmos/objects/fragment-dial-plate',
    'https://de.wikipedia.org/wiki/Salzburger_Bronzescheibe',
    'https://the-past.com/feature/a-roman-clock-at-vindolanda/',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 260 260" preserveAspectRatio="xMidYMid meet" aria-label="Disco anafórico de Salzburgo" role="img">
      <defs>
        <linearGradient id="grad-disk-4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <!-- Círculo exterior -->
      <circle cx="130" cy="130" r="120" fill="url(#grad-disk-4)" stroke="${color}" stroke-width="2"/>
      <!-- Anillo de meses/zodíaco (12 sectores) -->
      <g stroke="${color}" stroke-width="0.8" opacity="0.5">
        <g transform="rotate(-15 130 130)">
          <path d="M130 130 L130 20 A110 110 0 0 1 225 155 Z"/>
          <path d="M130 130 L225 155 A110 110 0 0 1 255 260 Z"/>
          <path d="M130 130 L255 260 A110 110 0 0 1 155 255 Z"/>
          <path d="M130 130 L155 255 A110 110 0 0 1 35 255 Z"/>
          <path d="M130 130 L35 255 A110 110 0 0 1 5 155 Z"/>
          <path d="M130 130 L5 155 A110 110 0 0 1 35 35 Z"/>
          <path d="M130 130 L35 35 A110 110 0 0 1 130 10 Z"/>
          <path d="M130 130 L130 10 A110 110 0 0 1 225 35 Z"/>
          <path d="M130 130 L225 35 A110 110 0 0 1 255 105 Z"/>
          <path d="M130 130 L255 105 A110 110 0 0 1 225 195 Z"/>
          <path d="M130 130 L225 195 A110 110 0 0 1 130 250 Z"/>
          <path d="M130 130 L130 250 A110 110 0 0 1 35 195 Z"/>
          <path d="M130 130 L35 195 A110 110 0 0 1 5 105 Z"/>
          <path d="M130 130 L5 105 A110 110 0 0 1 35 35 Z"/>
        </g>
      </g>
      <!-- Constelaciones (estrellas simbólicas) -->
      <g fill="${color}" opacity="0.7">
        <circle cx="130" cy="50" r="1.5"/><circle cx="180" cy="70" r="1"/>
        <circle cx="210" cy="130" r="1.5"/><circle cx="180" cy="190" r="1"/>
        <circle cx="130" cy="210" r="1.5"/><circle cx="80" cy="190" r="1"/>
        <circle cx="50" cy="130" r="1.5"/><circle cx="80" cy="70" r="1"/>
      </g>
      <!-- Fila de 182/183 agujeros (anillo interior) -->
      <g fill="${color}" opacity="0.6">
        ${Array.from({length: 183}, (_, i) => {
          const angle = (i * 360 / 183 - 90) * Math.PI / 180;
          const x = 130 + 85 * Math.cos(angle);
          const y = 130 + 85 * Math.sin(angle);
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2"/>`;
        }).join('')}
      </g>
      <!-- Aguja «sol» en posición ejemplo (día 80) -->
      <line x1="130" y1="130" x2="${(130 + 85 * Math.cos((80*2-90)*Math.PI/180)).toFixed(1)}" y2="${(130 + 85 * Math.sin((80*2-90)*Math.PI/180)).toFixed(1)}" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <!-- Centro -->
      <circle cx="130" cy="130" r="6" fill="none" stroke="${color}" stroke-width="2"/>
    </svg>
  `,
};

// 5. Wadokei de linterna con doble foliot → civ ['japanese']
const PIECE_5 = {
  id: 5,
  civ: ['japanese'],
  name: {
    es: 'Wadokei de linterna con doble foliot',
    en: 'Lantern Wadokei with Double Foliot',
    he: 'ואדוקיי לינטרנה עם פוליוֹט כפול',
  },
  period: {
    es: 'Japón, período Edo; atribuido a Tsuda Sukezaemon (3.ª gen.), 1688',
    en: 'Japan, Edo period; attributed to Tsuda Sukezaemon (3rd gen.), 1688',
    he: 'יפן, תקופת אדו; מיוחס לצודה סקזאמון (דור 3), 1688',
  },
  location: {
    es: 'Seiko Museum Ginza (Tokio)',
    en: 'Seiko Museum Ginza (Tokyo)',
    he: 'מוזיאון סייקו גינזה (טוקיו)',
  },
  description: {
    es: 'Reloj mecánico japonés de horas temporales (wadokei). El doble foliot más antiguo confirmado: un foliot para el día y otro para la noche, que se alternan automáticamente al amanecer y al anochecer. Las pesas se ajustan 24 veces al año (24 sekki). Sistema de 6 horas diurnas + 6 nocturnas (koku) desde el amanecer y el anochecer.',
    en: 'Japanese mechanical temporal-hour clock (wadokei). Oldest confirmed double foliot: one foliot for day, one for night, automatically switching at dawn and dusk. Weights adjusted 24 times a year (24 sekki). System of 6 daytime + 6 nighttime hours (koku) from dawn and dusk.',
    he: 'שעון מכני יפני של שעות זמניות (ואדוקיי). הפוליוֹט הכפול העתיק ביותר שאושר: אחד ליום ואחד ללילה, מתחלפים אוטומטית בזריחה ובשקיעה. המשקולות מכוונות 24 פעמים בשנה (24 סקי). מערכת של 6 שעות יום + 6 שעות לילה (קוקו) מהזריחה ומהשקיעה.',
  },
  howItMarked: {
    es: 'Dos foliots (reguladores de inercia) con pesas móviles: uno calibrado para la duración de la hora diurna, otro para la nocturna. Un mecanismo de conmutación (basado en la posición del sol o en un disco de 24 sekki) cambia el tren de engranajes al foliot correspondiente al amanecer y al anochecer. La esfera muestra 6 horas (1–6) que se repiten dos veces (día/noche).',
    en: 'Two foliots (inertia regulators) with movable weights: one calibrated for daytime hour length, one for nighttime. A switching mechanism (based on sun position or 24-sekki disk) changes the gear train to the appropriate foliot at dawn and dusk. The dial shows 6 hours (1–6) repeated twice (day/night).',
    he: 'שני פוליוֹטים (מווסתי אינרציה) עם משקולות ניידות: אחד מכויל לאורך שעת היום, השני לשעת הלילה. מנגנון החלפה (מבוסס על מיקום השמש או דיסק 24 סקי) מעביר את מערכת הגלגלים לפוליוֹט המתאים בזריחה ובשקיעה. החוגה מראה 6 שעות (1–6) שחוזרות פעמיים (יום/לילה).',
  },
  currentLocation: {
    es: 'Seiko Museum Ginza, Tokio.',
    en: 'Seiko Museum Ginza, Tokyo.',
    he: 'מוזיאון סייקו גינזה, טוקיו.',
  },
  sources: [
    'https://www.jcwa.or.jp/en/etc/wadokei.html',
    'https://museum.seiko.co.jp/en/collections/traditional_Japanese_clock/',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 220 300" preserveAspectRatio="xMidYMid meet" aria-label="Wadokei de linterna con doble foliot" role="img">
      <!-- Cuerpo de linterna -->
      <path d="M110 20 L50 60 L50 240 Q50 260 110 260 Q170 260 170 240 L170 60 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Techo -->
      <path d="M30 60 L110 10 L190 60" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Foliot DÍA (arriba, visible) -->
      <g transform="translate(110, 110)">
        <!-- Vara horizontal -->
        <line x1="-50" y1="0" x2="50" y2="0" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
        <!-- Pesas móviles (día) -->
        <circle cx="-35" cy="0" r="8" fill="${color}" opacity="0.8"/>
        <circle cx="35" cy="0" r="8" fill="${color}" opacity="0.8"/>
        <!-- Eje vertical -->
        <line x1="0" y1="-10" x2="0" y2="10" stroke="${color}" stroke-width="2"/>
        <text x="0" y="-18" text-anchor="middle" font-size="10" fill="${color}">DAY</text>
      </g>
      <!-- Foliot NOCHE (abajo, en reposo) -->
      <g transform="translate(110, 190)" opacity="0.4">
        <line x1="-50" y1="0" x2="50" y2="0" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="-35" cy="0" r="8" fill="${color}" opacity="0.8"/>
        <circle cx="35" cy="0" r="8" fill="${color}" opacity="0.8"/>
        <line x1="0" y1="-10" x2="0" y2="10" stroke="${color}" stroke-width="2"/>
        <text x="0" y="-18" text-anchor="middle" font-size="10" fill="${color}">NIGHT</text>
      </g>
      <!-- Mecanismo de conmutación (simbólico: leva/gancho) -->
      <path d="M110 150 Q130 150 130 170 Q130 190 110 190 Q90 190 90 170 Q90 150 110 150" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="4,2" opacity="0.6"/>
      <!-- Esfera frontal (6 horas) -->
      <g transform="translate(110, 270)">
        <circle cx="0" cy="0" r="20" fill="none" stroke="${color}" stroke-width="1.5"/>
        <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
          <line x1="0" y1="-20" x2="0" y2="-15"/><line x1="17" y1="-10" x2="13" y2="-8"/>
          <line x1="20" y1="0" x2="15" y2="0"/><line x1="17" y1="10" x2="13" y2="8"/>
          <line x1="0" y1="20" x2="0" y2="15"/><line x1="-17" y1="10" x2="-13" y2="8"/>
          <line x1="-20" y1="0" x2="-15" y2="0"/><line x1="-17" y1="-10" x2="-13" y2="-8"/>
        </g>
        <g font-size="7" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
          <text x="0" y="-24">1</text><text x="22" y="-10">2</text><text x="24" y="4">3</text>
          <text x="22" y="18">4</text><text x="0" y="24">5</text><text x="-22" y="18">6</text>
          <text x="-24" y="4">1</text><text x="-22" y="-10">2</text>
        </g>
        <!-- Aguja única -->
        <line x1="0" y1="0" x2="0" y2="-16" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Pesas colgantes (cuerda) -->
      <line x1="110" y1="260" x2="110" y2="290" stroke="${color}" stroke-width="1.5"/>
      <rect x="100" y="290" width="20" height="15" fill="${color}" rx="2"/>
    </svg>
  `,
};

// 6. Reloj de pilar (shaku-dokei) → civ ['japanese']
const PIECE_6 = {
  id: 6,
  civ: ['japanese'],
  name: {
    es: 'Reloj de pilar (shaku-dokei)',
    en: 'Pillar Clock (shaku-dokei)',
    he: 'שעון עמוד (שאקו-דוקיי)',
  },
  period: {
    es: 'Japón, era An\'ei (1772–1780), de Araki Yamatojo',
    en: 'Japan, An\'ei era (1772–1780), by Araki Yamatojo',
    he: 'יפן, תקופת אן\'יי (1772–1780), מאת אראקי יאמאטוג׳ו',
  },
  location: {
    es: 'Seiko Museum Ginza',
    en: 'Seiko Museum Ginza',
    he: 'מוזיאון סייקו גינזה',
  },
  description: {
    es: 'Reloj de pilar vertical: la pesa desciende a velocidad constante impulsando el mecanismo. Placas horarias intercambiables se ajustan según la estación para que el indicador marque las 6 horas diurnas y 6 nocturnas (koku) de duración variable.',
    en: 'Vertical pillar clock: weight descends at constant speed driving the mechanism. Interchangeable hour plates are adjusted by season so the indicator marks 6 daytime and 6 nighttime hours (koku) of variable length.',
    he: 'שעון עמוד אנכי: המשקולת יורדת במהירות קבועה ומניעה את המנגנון. לוחיות שעה ניתנות להחלפה מכוונות לפי העונה כך שהמחוג יראה 6 שעות יום ו‑6 שעות לילה (קוקו) באורך משתנה.',
  },
  howItMarked: {
    es: 'La pesa baja linealmente; un tambor con hendiduras o una cremallera convierte el movimiento lineal en rotación. Las placas horarias (una para cada estación o mes) tienen las 12 posiciones (6 día + 6 noche) espaciadas según la duración de la hora temporal de esa estación. Al cambiar de estación, se sustituye la placa.',
    en: 'The weight descends linearly; a grooved drum or rack converts linear motion to rotation. Hour plates (one per season/month) have the 12 positions (6 day + 6 night) spaced according to that season\'s temporal hour length. Plates are swapped when the season changes.',
    he: 'המשקולת יורדת ליניארית; תוף מחורץ או שן ממיר תנועה ליניארית לסיבוב. לוחיות השעה (אחת לכל עונה/חודש) מכילות את 12 המיקומים (6 יום + 6 לילה) במרווחים לפי אורך השעה הזמנית של אותה עונה. בהחלפת עונה מחליפים את הלוחית.',
  },
  currentLocation: {
    es: 'Seiko Museum Ginza.',
    en: 'Seiko Museum Ginza.',
    he: 'מוזיאון סייקו גינזה.',
  },
  sources: [
    'https://www.jcwa.or.jp/en/etc/wadokei.html',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 180 320" preserveAspectRatio="xMidYMid meet" aria-label="Reloj de pilar (shaku-dokei)" role="img">
      <!-- Pilar vertical -->
      <rect x="75" y="20" width="30" height="280" rx="4" fill="none" stroke="${color}" stroke-width="2"/>
      <!-- Guía/ranura central -->
      <line x1="90" y1="30" x2="90" y2="290" stroke="${color}" stroke-width="1" stroke-dasharray="4,4" opacity="0.3"/>
      <!-- Pesa descendiendo -->
      <circle cx="90" cy="160" r="12" fill="${color}" opacity="0.8"/>
      <line x1="90" y1="172" x2="90" y2="210" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <rect x="80" y="210" width="20" height="20" fill="${color}" rx="2"/>
      <!-- Placa horaria lateral (intercambiable) -->
      <g transform="translate(115, 50)">
        <rect x="0" y="0" width="50" height="220" rx="3" fill="none" stroke="${color}" stroke-width="1.5"/>
        <!-- Marcas de 12 horas (6 día + 6 noche) espaciadas desiguales -->
        <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
          <!-- Día: 6 marcas más separadas (verano) -->
          <line x1="0" y1="15" x2="12" y2="15"/><line x1="0" y1="45" x2="12" y2="45"/>
          <line x1="0" y1="75" x2="12" y2="75"/><line x1="0" y1="105" x2="12" y2="105"/>
          <line x1="0" y1="135" x2="12" y2="135"/><line x1="0" y1="165" x2="12" y2="165"/>
          <!-- Noche: 6 marcas más juntas -->
          <line x1="0" y1="185" x2="12" y2="185"/><line x1="0" y1="200" x2="12" y2="200"/>
          <line x1="0" y1="215" x2="12" y2="215"/>
        </g>
        <!-- Etiquetas -->
        <g font-size="7" fill="${color}" font-family="system-ui, sans-serif">
          <text x="15" y="19">1</text><text x="15" y="49">2</text><text x="15" y="79">3</text>
          <text x="15" y="109">4</text><text x="15" y="139">5</text><text x="15" y="169">6</text>
          <text x="15" y="189">1</text><text x="15" y="204">2</text><text x="15" y="219">3</text>
        </g>
        <!-- Indicador (pequeña flecha) -->
        <path d="M-5 105 L0 110 L5 105" fill="${color}"/>
      </g>
      <!-- Mecanismo superior (escapamiento simbólico) -->
      <g transform="translate(90, 30)">
        <circle cx="0" cy="0" r="10" fill="none" stroke="${color}" stroke-width="1.5"/>
        <line x1="0" y1="-10" x2="0" y2="-18" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
        <line x1="-8" y1="0" x2="8" y2="0" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>
  `,
};

// 7. Man-nen Jimeisho → civ ['japanese']
const PIECE_7 = {
  id: 7,
  civ: ['japanese'],
  name: {
    es: 'Man-nen Jimeisho («reloj de diez mil años»)',
    en: 'Man-nen Jimeisho («Ten-Thousand-Year Clock»)',
    he: 'מאן-נן ג׳יימישו (״שעון עשרת אלפים שנה״)',
  },
  period: {
    es: 'Tanaka Hisashige, 1851; finales de Edo / inicio de Meiji',
    en: 'Tanaka Hisashige, 1851; late Edo / early Meiji',
    he: 'טנאקה היסאשיגה, 1851; סוף אדו / תחילת מייג׳י',
  },
  location: {
    es: 'National Museum of Nature and Science, Tokio (Japan Gallery 1F desde nov. 2026). Patrimonio de Ingeniería Mecánica (JSME).',
    en: 'National Museum of Nature and Science, Tokyo (Japan Gallery 1F since Nov 2026). Mechanical Engineering Heritage (JSME).',
    he: 'המוזיאון הלאומי לטבע ומדע, טוקיו (גלריית יפן קומה 1 מנוב׳ 2026). מורשת הנדסה מכנית (JSME).',
  },
  description: {
    es: 'Reloj japonés de horas temporales que varía solo el largo del koku (hora temporal) según la estación; se da cuerda una vez al año. Incluye esfera occidental (12 h fijas), fases lunares y 24 sekki (términos solares). Obra maestra de Tanaka Hisashige («Edison de Japón»).',
    en: 'Japanese temporal-hour clock varying only the koku (temporal hour) length by season; wound once a year. Includes Western dial (12 fixed hours), lunar phases, and 24 sekki (solar terms). Masterpiece of Tanaka Hisashige («Japan\'s Edison»).',
    he: 'שעון יפני של שעות זמניות שמשתנה רק באורך הקוקו (שעה זמנית) לפי העונה; נמתח פעם בשנה. כולל חוגה מערבית (12 שעות קבועות), מופעי ירח ו‑24 סקי (מונחי שמש). מופת של טנאקה היסאשיגה («אדיסון של יפן»).',
  },
  howItMarked: {
    es: 'Mecanismo de cuerda anual (resorte principal muy largo). Un tren de engranajes con levas estacionales (24 sekki) modifica la transmisión para que el indicador de la esfera japonesa marque koku de duración variable (6 día + 6 noche). La esfera occidental (12 h iguales) funciona en paralelo. Fases lunares y calendario de 24 sekki en sub-esferas.',
    en: 'Annual winding mechanism (very long mainspring). Gear train with seasonal cams (24 sekki) modifies transmission so the Japanese dial indicator marks variable-length koku (6 day + 6 night). Western dial (12 equal hours) runs in parallel. Lunar phases and 24-sekki calendar on sub-dials.',
    he: 'מנגנון מתיחה שנתי (קפיץ ראשי ארוך מאוד). מערכת גלגלים עם גלילים עונתיים (24 סקי) משנה את ההעברה כך שהמחוג בחוגה היפנית יראה קוקו באורך משתנה (6 יום + 6 לילה). החוגה המערבית (12 שעות שוות) פועלת במקביל. מופעי ירח ולוח 24 סקי בתת־חוגות.',
  },
  currentLocation: {
    es: 'National Museum of Nature and Science, Tokio, Japan Gallery 1F (desde nov. 2026). JSME Heritage.',
    en: 'National Museum of Nature and Science, Tokyo, Japan Gallery 1F (since Nov 2026). JSME Heritage.',
    he: 'המוזיאון הלאומי לטבע ומדע, טוקיו, גלריית יפן קומה 1 (מנוב׳ 2026). מורשת JSME.',
  },
  sources: [
    'https://www.jsme.or.jp/kikaiisan/heritage_022_en.html',
    'https://japan-trails.com/media/national-museum-of-nature-and-science-tokyo/',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid meet" aria-label="Man-nen Jimeisho" role="img">
      <!-- Esfera principal japonesa (12 koku variables) -->
      <circle cx="150" cy="150" r="120" fill="none" stroke="${color}" stroke-width="2"/>
      <!-- Marcas de koku (12 posiciones, espaciado variable simbólico) -->
      <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        ${Array.from({length: 12}, (_, i) => {
          const angle = (i * 30 - 90) * Math.PI / 180;
          const r1 = 110;
          const r2 = 120;
          const x1 = 150 + r1 * Math.cos(angle);
          const y1 = 150 + r1 * Math.sin(angle);
          const x2 = 150 + r2 * Math.cos(angle);
          const y2 = 150 + r2 * Math.sin(angle);
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }).join('')}
      </g>
      <!-- Números japoneses (kanji simplificados) -->
      <g font-size="11" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
        ${['九','八','七','六','五','四','九','八','七','六','五','四'].map((k, i) => { const a = (i * 30 - 90) * Math.PI / 180; return `<text x="${(150 + 133 * Math.cos(a)).toFixed(1)}" y="${(154 + 133 * Math.sin(a)).toFixed(1)}">${k}</text>`; }).join('')}
      </g>
      <!-- Aguja koku -->
      <line x1="150" y1="150" x2="150" y2="45" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <!-- Sub-esfera occidental (12 h fijas) -->
      <circle cx="150" cy="150" r="70" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="4,4"/>
      <g stroke="${color}" stroke-width="1" stroke-linecap="round">
        ${Array.from({length: 12}, (_, i) => {
          const angle = (i * 30 - 90) * Math.PI / 180;
          const r1 = 62;
          const r2 = 70;
          const x1 = 150 + r1 * Math.cos(angle);
          const y1 = 150 + r1 * Math.sin(angle);
          const x2 = 150 + r2 * Math.cos(angle);
          const y2 = 150 + r2 * Math.sin(angle);
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }).join('')}
      </g>
      <g font-size="8" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
        <text x="150" y="85">12</text><text x="195" y="105">1</text><text x="215" y="150">2</text>
        <text x="195" y="195">3</text><text x="150" y="215">4</text><text x="105" y="195">5</text>
        <text x="85" y="150">6</text><text x="105" y="105">7</text><text x="85" y="195">8</text>
        <text x="150" y="105">9</text><text x="195" y="150">10</text><text x="195" y="195">11</text>
      </g>
      <!-- Aguja occidental -->
      <line x1="150" y1="150" x2="150" y2="85" stroke="${color}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
      <!-- Fases lunares (abajo derecha) -->
      <g transform="translate(220, 220)">
        <circle cx="0" cy="0" r="25" fill="none" stroke="${color}" stroke-width="1.5"/>
        <!-- Luna creciente ejemplo -->
        <path d="M-15 0 A15 15 0 0 1 15 0 A10 15 0 0 0 -15 0" fill="${color}" opacity="0.3"/>
        <text x="0" y="35" text-anchor="middle" font-size="8" fill="${color}">月相</text>
      </g>
      <!-- 24 sekki (arriba derecha) -->
      <g transform="translate(220, 80)">
        <circle cx="0" cy="0" r="25" fill="none" stroke="${color}" stroke-width="1.5"/>
        <g stroke="${color}" stroke-width="1" stroke-linecap="round">
          ${Array.from({length: 24}, (_, i) => {
            const angle = (i * 15 - 90) * Math.PI / 180;
            return `<line x1="0" y1="0" x2="${20 * Math.cos(angle)}" y2="${20 * Math.sin(angle)}" opacity="0.4"/>`;
          }).join('')}
        </g>
        <text x="0" y="35" text-anchor="middle" font-size="8" fill="${color}">24 節気</text>
      </g>
      <!-- Centro decorativo -->
      <circle cx="150" cy="150" r="8" fill="${color}" opacity="0.2"/>
      <circle cx="150" cy="150" r="5" fill="${color}"/>
    </svg>
  `,
};

// ============================================================================
// PIEZAS 8–13: NUEVAS, SOLO DATOS DE FUENTES-VERIFICADAS.md
// ============================================================================

// 8. Torre de los Vientos → civ ['canonical']
const PIECE_8 = {
  id: 8,
  civ: ['canonical'],
  name: {
    es: 'Torre de los Vientos (Horologion de Andrónico de Cirro)',
    en: 'Tower of the Winds (Horologion of Andronicus of Cyrrhus)',
    he: 'מגדל הרוחות (הורולוגיון של אנדרוניקוס מקירוס)',
  },
  period: {
    es: 'Período helenístico tardío, ~100–50 a. C. (propuestas de ~140 a. C. o fines s. II a. C.)',
    en: 'Late Hellenistic period, ~100–50 BCE (proposals of ~140 BCE or late 2nd c. BCE)',
    he: 'תקופה הלניסטית מאוחרת, ~100–50 לפנה״ס (הצעות ~140 לפנה״ס או סוף מאה 2 לפנה״ס)',
  },
  location: {
    es: 'Atenas, junto al Ágora romana (in situ)',
    en: 'Athens, next to the Roman Agora (in situ)',
    he: 'אתונה, ליד האגורה הרומית (באתר)',
  },
  description: {
    es: 'Torre octogonal de mármol pentélico con relojes de sol en sus ocho caras y relieves de los ocho vientos. En su interior, un reloj de agua alimentado por canales. Datación: período helenístico tardío, ~100–50 a. C. (hay propuestas de ~140 a. C. o fines del s. II a. C.).',
    en: 'Octagonal tower of Pentelic marble with sundials on its eight faces and reliefs of the eight winds. Inside, a water clock fed by channels. Dating: late Hellenistic, ~100–50 BCE (proposals of ~140 BCE or late 2nd c. BCE).',
    he: 'מגדל מתומן משיש פנטלי עם שעוני שמש על שמונה פניו ותבליטי שמונה הרוחות. בפנים, שעון מים המוזן בתעלות. תיארוך: הלניסטית מאוחרת, ~100–50 לפנה״ס (הצעות ~140 לפנה״ס או סוף מאה 2 לפנה״ס).',
  },
  howItMarked: {
    es: 'Cada una de las ocho caras tiene un reloj de sol (líneas horarias) orientado a un punto cardinal; la sombra del gnomon en cada cara marca las horas temporales según la posición del sol. El reloj de agua interno (clepsidra) proporcionaba la hora en días nublados o de noche.',
    en: 'Each of the eight faces has a sundial (hour lines) oriented to a cardinal point; the gnomon\'s shadow on each face marks temporal hours according to the sun\'s position. The internal water clock (clepsydra) provided time on cloudy days or at night.',
    he: 'לכל אחת משמונה הפנים יש שעון שמש (קווי שעה) מכוון לנקודת רוחב; צל הגנומון בכל פאה מסמן שעות זמניות לפי מיקום השמש. שעון המים הפנימי (קלפסידרה) סיפק זמן בימים מעוננים או בלילה.',
  },
  currentLocation: {
    es: 'Atenas, in situ (sitio arqueológico del Ágora romana).',
    en: 'Athens, in situ (Roman Agora archaeological site).',
    he: 'אתונה, באתר (אתר ארכיאולוגי של האגורה הרומית).',
  },
  sources: [
    'http://odysseus.culture.gr/h/1/eh151.jsp?obj_id=1839',
    'https://www.thisisathens.org/antiquities/tower-winds',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 240 280" preserveAspectRatio="xMidYMid meet" aria-label="Torre de los Vientos" role="img">
      <!-- Torre octogonal (vista frontal: una cara con reloj de sol) -->
      <defs>
        <linearGradient id="grad-tower-8" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <!-- Contorno octogonal simplificado (frente) -->
      <path d="M60 260 L40 20 L200 20 L180 260 Z" fill="url(#grad-tower-8)" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Líneas de reloj de sol en la cara frontal -->
      <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        <line x1="110" y1="30" x2="60" y2="60"/>
        <line x1="110" y1="30" x2="70" y2="75"/>
        <line x1="110" y1="30" x2="80" y2="90"/>
        <line x1="110" y1="30" x2="95" y2="105"/>
        <line x1="110" y1="30" x2="110" y2="120"/>
        <line x1="110" y1="30" x2="125" y2="105"/>
        <line x1="110" y1="30" x2="140" y2="90"/>
        <line x1="110" y1="30" x2="150" y2="75"/>
        <line x1="110" y1="30" x2="160" y2="60"/>
      </g>
      <!-- Gnomon en la cara -->
      <circle cx="110" cy="30" r="4" fill="${color}"/>
      <line x1="110" y1="30" x2="110" y2="0" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      <!-- Sombra ejemplo -->
      <line x1="110" y1="30" x2="80" y2="90" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      <!-- Relieves de vientos (simbólicos, 4 visibles en el frente) -->
      <g font-size="10" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif" opacity="0.6">
        <text x="110" y="160">⟳</text>
        <text x="50" y="180">⟲</text>
        <text x="170" y="180">⟳</text>
      </g>
      <!-- Base -->
      <rect x="50" y="260" width="120" height="15" rx="3" fill="none" stroke="${color}" stroke-width="2"/>
      <!-- Techo cónico (simbólico) -->
      <path d="M40 20 L110 -10 L180 20" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
    </svg>
  `,
};

// 9. Reloj de sol de Kirkdale → civ ['canonical']
const PIECE_9 = {
  id: 9,
  civ: ['canonical'],
  name: {
    es: 'Reloj de sol de Kirkdale (St Gregory\'s Minster)',
    en: 'Kirkdale Sundial (St Gregory\'s Minster)',
    he: 'שעון שמש קירקדייל (כנסיית גרגוריוס הקדוש)',
  },
  period: {
    es: '1055–1065 (época del conde Tostig), North Yorkshire, Inglaterra',
    en: '1055–1065 (Earl Tostig era), North Yorkshire, England',
    he: '1055–1065 (תקופת הרוזן טוסטיג), נורת׳ יורקשייר, אנגליה',
  },
  location: {
    es: 'St Gregory\'s Minster, Kirkdale, North Yorkshire (in situ, sobre la puerta sur)',
    en: 'St Gregory\'s Minster, Kirkdale, North Yorkshire (in situ, over the south door)',
    he: 'כנסיית גרגוריוס הקדוש, קירקדייל, נורת׳ יורקשייר (באתר, מעל הדלת הדרומית)',
  },
  description: {
    es: 'Semicírculo de piedra dividido en ocho partes («tides»); inscripción en inglés antiguo «Þis is dæges solmerca æt ilcum tide» = «este es el marcador solar del día en cada hora» (o «para cada hora canónica»). Lo hicieron Hawarð y el sacerdote Brand. In situ.',
    en: 'Stone semicircle divided into eight parts («tides»); Old English inscription «Þis is dæges solmerca æt ilcum tide» = «this is the day\'s sun-mark at each tide» (or «for each canonical hour»). Made by Hawarð and priest Brand. In situ.',
    he: 'חצי עיגול אבן מחולק לשמונה חלקים («tides»); כתובת באנגלית עתיקה «Þis is dæges solmerca æt ilcum tide» = «זהו סימן השמש של היום בכל שעה» (או «לכל שעה קנונית»). עשו הווארד והכומר ברנד. באתר.',
  },
  howItMarked: {
    es: 'El gnomon (perdido) proyectaba su sombra sobre el semicírculo dividido en 8 sectores. Cada sector corresponde a una «tide» (hora canónica), marcando el paso del tiempo solar para la liturgia monástica. Cruces en líneas alternas decoran el borde.',
    en: 'The gnomon (lost) cast its shadow on the semicircle divided into 8 sectors. Each sector corresponds to a «tide» (canonical hour), marking solar time for monastic liturgy. Crosses on alternate lines decorate the border.',
    he: 'הגנומון (אבוד) הטיל צלו על חצי העיגול המחולק ל‑8 סקטורים. כל סקטור תואם ל״tide״ (שעה קנונית), המסמן זמן שמש לליטורגיה נזירית. צלבים על קווים לסירוגין מקשטים את השפה.',
  },
  currentLocation: {
    es: 'St Gregory\'s Minster, Kirkdale, North Yorkshire (in situ).',
    en: 'St Gregory\'s Minster, Kirkdale, North Yorkshire (in situ).',
    he: 'כנסיית גרגוריוס הקדוש, קירקדייל, נורת׳ יורקשייר (באתר).',
  },
  sources: [
    'https://yeahbut.co.uk/corpus/catvol3.php?pageNum_urls=60&totalRows_urls=288',
    'https://www.british-history.ac.uk/vch/yorks/north/vol1/pp517-523',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 280 180" preserveAspectRatio="xMidYMid meet" aria-label="Reloj de sol de Kirkdale" role="img">
      <!-- Semicírculo -->
      <path d="M30 150 Q140 10 250 150" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <!-- 8 sectores (7 líneas = 8 tides) -->
      <g stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        <line x1="140" y1="150" x2="50" y2="25"/>
        <line x1="140" y1="150" x2="68" y2="20"/>
        <line x1="140" y1="150" x2="90" y2="18"/>
        <line x1="140" y1="150" x2="112" y2="18"/>
        <line x1="140" y1="150" x2="140" y2="20"/>
        <line x1="140" y1="150" x2="168" y2="18"/>
        <line x1="140" y1="150" x2="190" y2="18"/>
        <line x1="140" y1="150" x2="212" y2="20"/>
        <line x1="140" y1="150" x2="230" y2="25"/>
      </g>
      <!-- Cruces en líneas alternas (bordes) -->
      <g stroke="${color}" stroke-width="1.2" stroke-linecap="round">
        <line x1="55" y1="28" x2="65" y2="38"/><line x1="65" y1="28" x2="55" y2="38"/>
        <line x1="95" y1="20" x2="105" y2="30"/><line x1="105" y1="20" x2="95" y2="30"/>
        <line x1="145" y1="22" x2="155" y2="32"/><line x1="155" y1="22" x2="145" y2="32"/>
        <line x1="195" y1="20" x2="205" y2="30"/><line x1="205" y1="20" x2="195" y2="30"/>
      </g>
      <!-- Base del gnomon -->
      <circle cx="140" cy="150" r="5" fill="${color}"/>
      <!-- Gnomon (simbólico) -->
      <line x1="140" y1="150" x2="140" y2="40" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-dasharray="2,2"/>
      <!-- Sombra ejemplo (tide 3) -->
      <line x1="140" y1="150" x2="90" y2="18" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      <!-- Inscripción (simbólica) -->
      <text x="140" y="170" text-anchor="middle" font-size="8" fill="${color}" font-family="system-ui, sans-serif">Þis is dæges solmerca</text>
    </svg>
  `,
};

// 10. Astrolabio de al-Sahlī → civ ['islamic']
const PIECE_10 = {
  id: 10,
  civ: ['islamic'],
  name: {
    es: 'Astrolabio de Ibrāhīm ibn Saʿīd al-Sahlī',
    en: 'Astrolabe of Ibrāhīm ibn Saʿīd al-Sahlī',
    he: 'אסטרולב של אבראהים אבן סעיד א-סהלי',
  },
  period: {
    es: 'Toledo, 459 H / 1067; latón, 24,2 cm',
    en: 'Toledo, 459 AH / 1067 CE; brass, 24.2 cm',
    he: 'טולדו, 459 ה׳ / 1067 לספירה; נחושת, 24.2 ס״מ',
  },
  location: {
    es: 'Museo Arqueológico Nacional, Madrid, inv. 50762',
    en: 'National Archaeological Museum, Madrid, inv. 50762',
    he: 'המוזיאון הארכיאולוגי הלאומי, מדריד, מס׳ 50762',
  },
  description: {
    es: 'Astrolabio planisférico con cinco láminas (tympans) para 11 latitudes (La Meca, Toledo, Sevilla, Córdoba…), araña (rete) calada con 24 estrellas, kursī (suspesión) y en el dorso calendario zodiacal, cuadrado de sombras e inscripción cúfica. Las láminas tienen arcos de horas desiguales y de horas de oración; indica para varias ciudades el arco diurno más largo y más corto.',
    en: 'Planispheric astrolabe with five plates (tympans) for 11 latitudes (Mecca, Toledo, Seville, Cordoba…), openwork rete with 24 stars, kursī (suspension), and on the back zodiacal calendar, shadow square, and Kufic inscription. Plates have unequal-hour arcs and prayer-hour arcs; indicates longest and shortest diurnal arcs for several cities.',
    he: 'אסטרולב פלניספרי עם חמש לוחיות (טימפאנים) ל‑11 קווי רוחב (מכה, טולדו, סביליה, קורדובה…), רשתה (רטה) מחוררת עם 24 כוכבים, קורסי (תלייה), ובגב לוח שנה זודיאקלי, ריבוע צללים וכתובת כופית. הלוחיות מכילות קשתות שעות לא שוות וקשתות שעות תפילה; מציינים את הקשת היומית הארוכה והקצרה ביותר עבור כמה ערים.',
  },
  howItMarked: {
    es: "Con la alidada del dorso se mide la altura del sol. En el frente, sobre la lámina de la latitud elegida, se gira la araña hasta que el punto del sol en la eclíptica quede sobre el círculo de altura medido; la posición del sol (o de su punto opuesto, de noche) respecto de las líneas de horas desiguales grabadas en la lámina da la hora temporal. Las fuentes del museo mencionan además líneas para horas de oración.",
    en: "The alidade on the back measures the sun’s altitude. On the front, over the plate for the chosen latitude, the rete is turned until the sun’s point on the ecliptic lies on the measured altitude circle; the sun’s position (or its opposite point at night) against the unequal-hour lines engraved on the plate gives the temporal hour. The museum sources also mention lines for prayer times.",
  },
  currentLocation: {
    es: 'Museo Arqueológico Nacional, Madrid, inv. 50762.',
    en: 'National Archaeological Museum, Madrid, inv. 50762.',
    he: 'המוזיאון הארכיאולוגי הלאומי, מדריד, מס׳ 50762.',
  },
  sources: [
    'https://www.qantara-med.org/public/show_document.php?do_id=199&lang=en',
    'https://www.man.es/man/dam/jcr:f4eec240-077f-4a29-a5dc-8c51511e91aa/man-piezames-2016-11-astrolabio.pdf',
    'https://doi.org/10.1163/22118993-00371P02',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 240 260" preserveAspectRatio="xMidYMid meet" aria-label="Astrolabio de al-Sahlī" role="img">
      <defs>
        <radialGradient id="grad-ast-10" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>
        </radialGradient>
      </defs>
      <!-- Cuerpo principal (mater) -->
      <circle cx="120" cy="130" r="110" fill="url(#grad-ast-10)" stroke="${color}" stroke-width="2"/>
      <!-- Anillo de grados en el borde -->
      <g stroke="${color}" stroke-width="0.8" opacity="0.5">
        ${Array.from({length: 360}, (_, i) => {
          if (i % 5 !== 0) return '';
          const angle = (i - 90) * Math.PI / 180;
          const r1 = 105;
          const r2 = 110;
          const x1 = 120 + r1 * Math.cos(angle);
          const y1 = 130 + r1 * Math.sin(angle);
          const x2 = 120 + r2 * Math.cos(angle);
          const y2 = 130 + r2 * Math.sin(angle);
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }).join('')}
      </g>
      <!-- Lámina (tympan) con arcos de horas desiguales (simbólicos) -->
      <g stroke="${color}" stroke-width="1" fill="none" opacity="0.7">
        <!-- Arcos de horas desiguales (concéntricos, no uniformes) -->
        <path d="M30 130 Q120 50 210 130" stroke-dasharray="4,2"/>
        <path d="M40 130 Q120 65 200 130" stroke-dasharray="4,2"/>
        <path d="M50 130 Q120 78 190 130" stroke-dasharray="4,2"/>
        <path d="M60 130 Q120 90 180 130" stroke-dasharray="4,2"/>
        <path d="M70 130 Q120 100 170 130" stroke-dasharray="4,2"/>
        <!-- Arcos de oración (diferente estilo) -->
        <path d="M25 130 Q120 40 215 130" stroke-dasharray="2,4" opacity="0.5"/>
        <path d="M55 130 Q120 85 185 130" stroke-dasharray="2,4" opacity="0.5"/>
      </g>
      <!-- Araña (rete) calada con 24 estrellas (simbólica) -->
      <g stroke="${color}" stroke-width="1.2" fill="none" opacity="0.8">
        <circle cx="120" cy="130" r="85"/>
        <circle cx="120" cy="130" r="45"/>
        <!-- Brazos de la araña -->
        ${Array.from({length: 8}, (_, i) => {
          const angle = (i * 45 - 90) * Math.PI / 180;
          return `<line x1="${(120 + 45 * Math.cos(angle)).toFixed(1)}" y1="${(130 + 45 * Math.sin(angle)).toFixed(1)}" x2="${(120 + 85 * Math.cos(angle)).toFixed(1)}" y2="${(130 + 85 * Math.sin(angle)).toFixed(1)}"/>`;
        }).join('')}
        <!-- Estrellas (puntos en intersecciones) -->
        ${Array.from({length: 24}, (_, i) => {
          const angle = (i * 15 - 90) * Math.PI / 180;
          const r = 45 + (i % 2) * 40;
          const x = 120 + r * Math.cos(angle);
          const y = 130 + r * Math.sin(angle);
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${color}"/>`;
        }).join('')}
      </g>
      <!-- Centro (eje) -->
      <circle cx="120" cy="130" r="6" fill="${color}"/>
      <!-- Kursī (suspesión) arriba -->
      <path d="M120 20 L120 30" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <path d="M110 20 Q120 10 130 20" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      <!-- Alidade (regla) en el dorso - indicada simbólicamente abajo -->
      <line x1="120" y1="230" x2="120" y2="250" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
      <text x="120" y="258" text-anchor="middle" font-size="8" fill="${color}" font-family="system-ui, sans-serif">alidade</text>
    </svg>
  `,
};

// 11. Reloj de sol de Ibn al-Shāṭir → civ ['islamic']
const PIECE_11 = {
  id: 11,
  civ: ['islamic'],
  name: {
    es: 'Reloj de sol de Ibn al-Shāṭir (Mezquita de los Omeyas, Damasco)',
    en: 'Ibn al-Shāṭir\'s Sundial (Umayyad Mosque, Damascus)',
    he: 'שעון שמש של אבן אל-שאטיר (מסגד האומיים, דמשק)',
  },
  period: {
    es: '773 H / 1371–1372; mármol, ~2 × 1 m; minarete norte',
    en: '773 AH / 1371–1372 CE; marble, ~2 × 1 m; north minaret',
    he: '773 ה׳ / 1371–1372 לספירה; שיש, ~2 × 1 מ׳; צריח צפוני',
  },
  location: {
    es: 'Original: fragmentos en el jardín del Museo Nacional de Damasco. Copia exacta (s. XIX, Muḥammad al-Ṭanṭāwī) en el minarete norte de la Mezquita de los Omeyas.',
    en: 'Original: fragments in National Museum of Damascus garden. Exact copy (19th c., Muḥammad al-Ṭanṭāwī) on north minaret of Umayyad Mosque.',
    he: 'מקורי: שברים בגן המוזיאון הלאומי של דמשק. העתק מדויק (מאה 19, מוחמד אל-טנטאווי) בצריח הצפוני של מסגד האומיים.',
  },
  description: {
    es: 'Placa rectangular con gnomon paralelo al eje polar (inclinado ~33½°). Muestra horas desde la salida y hasta la puesta, respecto del mediodía y del Asr; un tercer cuadrante con gnomon vertical marcaba las horas estacionales. El original se rompió en tres al intentar realinearlo (Muḥammad al-Ṭanṭāwī, s. XIX), que hizo una copia exacta.',
    en: 'Rectangular plate with gnomon parallel to polar axis (inclined ~33½°). Shows hours from sunrise and to sunset, referenced to noon and Asr; a third quadrant with vertical gnomon marked seasonal hours. Original broke in three during realignment (Muḥammad al-Ṭanṭāwī, 19th c.), who made an exact copy.',
    he: 'לוח מלבני עם גנומון מקביל לציר הקוטב (נטוי ~33½°). מראה שעות מהזריחה ועד השקיעה, ביחס לצהריים ולאסר; רבעון שלישי עם גנומון אנכי סימן שעות עונתיות. המקורי נשבר לשלושה בניסיון ליישרו (מוחמד אל-טנטאווי, מאה 19), שעשה העתק מדויק.',
  },
  howItMarked: {
    es: "El gnomon paralelo al eje del mundo da horas iguales: los cuadrantes principales indican cuánto tiempo pasó desde la salida del sol o falta para la puesta, y el tiempo respecto del mediodía y del Asr. El tercer cuadrante, de gnomon vertical, marcaba las horas estacionales (desiguales). Servía al muecín para fijar las llamadas a la oración.",
    en: "The gnomon parallel to the earth’s axis gives equal hours: the main dials show the time elapsed since sunrise or remaining until sunset, and the time relative to noon and to Asr. The third dial, with a vertical gnomon, marked the seasonal (unequal) hours. It helped the muezzin time the calls to prayer.",
  },
  currentLocation: {
    es: 'Copia en minarete norte, Mezquita de los Omeyas, Damasco. Fragmentos originales en jardín del Museo Nacional de Damasco.',
    en: 'Copy on north minaret, Umayyad Mosque, Damascus. Original fragments in National Museum of Damascus garden.',
    he: 'העתק בצריח הצפוני, מסגד האומיים, דמשק. שברים מקוריים בגן המוזיאון הלאומי של דמשק.',
  },
  sources: [
    'https://ismi.mpiwg-berlin.mpg.de/biography/Ibn_al-Shatir_BEA.htm',
    'http://people.math.sfu.ca/~berggren/Attachments/Dials_Publications/Islamic_sundials.pdf',
  ],
  drawSVG: (color) => {
    // Esquema (no a escala): placa con un cuadrante de horas iguales (gnomon polar) a cada lado
    // y, al centro, el pequeño cuadrante de horas estacionales con gnomon vertical.
    const fan = (cx, cy, dir) => Array.from({ length: 7 }, (_, i) => {
      const a = (-90 + dir * (15 + i * 12)) * Math.PI / 180;
      return `<line x1="${cx}" y1="${cy}" x2="${(cx + 80 * Math.cos(a)).toFixed(1)}" y2="${(cy + 80 * Math.sin(a)).toFixed(1)}"/>`;
    }).join('');
    const arcs = [18, 30, 42].map((r) => `<path d="M${150 - r} 150 A${r} ${r * 0.7} 0 0 1 ${150 + r} 150"/>`).join('');
    return `<svg viewBox="0 0 300 200" role="img" aria-label="Reloj de sol de Ibn al-Shāṭir (esquema)">
      <rect x="10" y="20" width="280" height="150" rx="4" fill="none" stroke="${color}" stroke-width="2"/>
      <g stroke="${color}" stroke-width="1" fill="none" opacity="0.8">${fan(60, 160, 1)}${fan(240, 160, -1)}</g>
      <line x1="60" y1="160" x2="60" y2="95" stroke="${color}" stroke-width="3"/>
      <line x1="240" y1="160" x2="240" y2="95" stroke="${color}" stroke-width="3"/>
      <g stroke="${color}" stroke-width="1" fill="none" stroke-dasharray="3 2">${arcs}</g>
      <line x1="150" y1="150" x2="150" y2="118" stroke="${color}" stroke-width="2.5"/>
      <text x="150" y="190" text-anchor="middle" font-size="10" fill="${color}" font-family="system-ui, sans-serif">Ibn al-Shāṭir · Damasco · 773 H / 1371–1372</text>
    </svg>`;
  },
};

// 12. Torre astronómica de Su Song → civ ['chinese']
const PIECE_12 = {
  id: 12,
  civ: ['chinese'],
  name: {
    es: 'Torre astronómica de Su Song (水運儀象台)',
    en: 'Su Song\'s Astronomical Tower (水運儀象台)',
    he: 'מגדל אסטרונומי של סו סונג (水運儀象台)',
  },
  period: {
    es: 'Kaifeng, iniciada 1088, terminada 1092 (dinastía Song); descrita en Xin Yixiang Fayao (1094)',
    en: 'Kaifeng, begun 1088, completed 1092 (Song dynasty); described in Xin Yixiang Fayao (1094)',
    he: 'קייפנג, החלה 1088, הושלמה 1092 (שושלת סונג); תוארה ב‑Xin Yixiang Fayao (1094)',
  },
  location: {
    es: 'Original perdida. Réplica funcional a escala real (≈12 m, 1994) en National Museum of Natural Science, Taichung (Taiwán).',
    en: 'Original lost. Full-scale working replica (≈12 m, 1994) at National Museum of Natural Science, Taichung (Taiwan).',
    he: 'מקור אבד. העתק פועל בגודל מלא (≈12 מ׳, 1994) במוזיאון הלאומי לטבע ומדע, טייצ׳ונג (טייוואן).',
  },
  description: {
    es: 'Torre de tres niveles (≈12 m de altura) movida por agua con un mecanismo de escape (uno de los primeros conocidos). Nivel superior: esfera armilar y globo celeste que giraban con el cielo. Nivel medio: figuras de madera que anunciaban la hora (shichen y ke) golpeando campanas y tambores. Nivel inferior: rueda hidráulica con cazoletas que vaciaban su agua alternadamente, impulsando el escape y la transmisión a las esferas y autómatas.',
    en: 'Three-story tower (~12 m high) driven by water with an escapement (one of the earliest known). Top level: armillary sphere and celestial globe rotating with the sky. Middle level: wooden figurines announcing the hour (shichen and ke) striking bells and drums. Bottom level: waterwheel with scoops emptying alternately, driving the escapement and transmission to dials and automatons.',
    he: 'מגדל בן שלוש קומות (~12 מ׳ גובה) מונע מים עם אסקייפמנט (ראשון בהיסטוריה). קומה עליונה: ספירה ארמילרית וגלובוס שמיימי המסתובבים עם השמיים. קומה אמצעית: דמויות עץ המכריזות על השעה (שיצ׳ן וק׳ה) במכות פעמונים ותופים. קומה תחתונה: גלגל מים עם כפות המתרוקנות לסירוגין, מניעות את האסקייפמנט ואת התמסורת לחוגות ולאוטומטים.',
  },
  howItMarked: {
    es: "Una rueda hidráulica con cangilones avanzaba a pasos regulares gracias a un mecanismo de escape: cada cangilón, al llenarse, liberaba el paso siguiente. Ese avance movía la esfera armilar y el globo celeste junto con el cielo y los autómatas que anunciaban los shichen y los ke con campanas, tambores y tablillas. Suele citarse entre los primeros escapes conocidos; su relación con el escape mecánico europeo es discutida.",
    en: "A water wheel with scoops advanced in regular steps thanks to an escapement: each scoop, once filled, released the next step. That motion turned the armillary sphere and the celestial globe with the sky, and drove the automata that announced the shichen and ke with bells, drums and tablets. It is often cited among the earliest known escapements; its relation to the European mechanical escapement is debated.",
  },
  currentLocation: {
    es: 'Réplica: National Museum of Natural Science, Taichung, Taiwán. Original: perdida (Kaifeng).',
    en: 'Replica: National Museum of Natural Science, Taichung, Taiwan. Original: lost (Kaifeng).',
    he: 'העתק: המוזיאון הלאומי לטבע ומדע, טייצ׳ונג, טייוואן. מקור: אבד (קייפנג).',
  },
  sources: [
    'https://www.nmns.edu.tw/en/exhibitions/galleries/human-cultures-hall/water-powered/index.html',
    'https://zh.wikipedia.org/wiki/%E6%B0%B4%E9%81%8B%E5%84%80%E8%B1%A1%E5%8F%B0',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 220 340" preserveAspectRatio="xMidYMid meet" aria-label="Torre astronómica de Su Song" role="img">
      <!-- Nivel superior: esfera armilar -->
      <g transform="translate(110, 50)">
        <circle cx="0" cy="0" r="35" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.7"/>
        <!-- Anillos armilares (simbólicos) -->
        <ellipse cx="0" cy="0" rx="35" ry="12" fill="none" stroke="${color}" stroke-width="1" opacity="0.6"/>
        <ellipse cx="0" cy="0" rx="12" ry="35" fill="none" stroke="${color}" stroke-width="1" opacity="0.6"/>
        <ellipse cx="0" cy="0" rx="25" ry="25" fill="none" stroke="${color}" stroke-width="1" opacity="0.6" transform="rotate(45)"/>
        <!-- Globo celeste (centro) -->
        <circle cx="0" cy="0" r="8" fill="${color}" opacity="0.2"/>
        <circle cx="0" cy="0" r="5" fill="${color}"/>
      </g>
      <!-- Techo del nivel superior -->
      <path d="M50 20 L110 -10 L170 20" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Pilares esquineros nivel superior -->
      <g stroke="${color}" stroke-width="2">
        <line x1="55" y1="85" x2="55" y2="130"/>
        <line x1="165" y1="85" x2="165" y2="130"/>
      </g>
      <!-- Nivel medio: autómatas y esfera de shichen/ke -->
      <rect x="40" y="130" width="140" height="100" rx="3" fill="none" stroke="${color}" stroke-width="1.5"/>
      <!-- Esfera de shichen/ke (centro) -->
      <g transform="translate(110, 180)">
        <circle cx="0" cy="0" r="30" fill="none" stroke="${color}" stroke-width="1.5"/>
        <g stroke="${color}" stroke-width="1" stroke-linecap="round">
          ${Array.from({length: 12}, (_, i) => {
            const angle = (i * 30 - 90) * Math.PI / 180;
            return `<line x1="${25 * Math.cos(angle)}" y1="${25 * Math.sin(angle)}" x2="${30 * Math.cos(angle)}" y2="${30 * Math.sin(angle)}"/>`;
          }).join('')}
        </g>
        <g font-size="7" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
          ${['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'].map((k, i) => { const a = (i * 30 - 90) * Math.PI / 180; return `<text x="${(38 * Math.cos(a)).toFixed(1)}" y="${(42 * Math.sin(a)).toFixed(1)}">${k}</text>`; }).join('')}
        </g>
        <!-- Aguja -->
        <line x1="0" y1="0" x2="0" y2="-25" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Autómatas (simbólicos a los lados) -->
      <g font-size="14" text-anchor="middle" transform="translate(70, 180)">
        <text x="0" y="0">🧍</text>
      </g>
      <g font-size="14" text-anchor="middle" transform="translate(150, 180)">
        <text x="0" y="0">🧍</text>
      </g>
      <!-- Nivel inferior: rueda hidráulica con escape -->
      <rect x="40" y="250" width="140" height="80" rx="3" fill="none" stroke="${color}" stroke-width="1.5"/>
      <!-- Rueda de cazoletas (simbólica) -->
      <g transform="translate(110, 290)" stroke="${color}" stroke-width="1.5" fill="none">
        <circle cx="0" cy="0" r="30"/>
        <!-- Cazoletas -->
        ${Array.from({length: 8}, (_, i) => {
          const angle = (i * 45 - 90) * Math.PI / 180;
          const x = 25 * Math.cos(angle);
          const y = 25 * Math.sin(angle);
          return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${(x + 10 * Math.cos(angle)).toFixed(1)} ${(y + 10 * Math.sin(angle)).toFixed(1)}" stroke-width="2"/>`;
        }).join('')}
        <!-- Escape (paleta) -->
        <line x1="35" y1="0" x2="50" y2="0" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
        <line x1="42" y1="-5" x2="42" y2="5" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Agua fluyendo (simbólica) -->
      <g stroke="${color}" stroke-width="1" opacity="0.4" stroke-dasharray="4,4">
        <path d="M110 330 Q130 340 150 350"/>
        <path d="M110 330 Q90 340 70 350"/>
      </g>
      <!-- Base -->
      <rect x="30" y="330" width="160" height="10" rx="2" fill="${color}" opacity="0.2"/>
      <!-- Etiqueta -->
      <text x="110" y="355" text-anchor="middle" font-size="9" fill="${color}" font-family="system-ui, sans-serif">水運儀象台 • Su Song 1088–1092</text>
    </svg>
  `,
};

// 13. Reloj del Ayuntamiento Judío de Praga → civ ['hebrew'] (con he obligatorio)
const PIECE_13 = {
  id: 13,
  civ: ['hebrew'],
  name: {
    es: 'Reloj del Ayuntamiento Judío de Praga (Josefov)',
    en: 'Jewish Town Hall Clock, Prague (Josefov)',
    he: 'שעון בית העירייה היהודי בפראג (יוספוב)',
  },
  period: {
    es: 'Mecanismo de Sebastian Londensperger, 1764; edificio rehecho en estilo rococó 1763–1765',
    en: 'Mechanism by Sebastian Londensperger, 1764; building rebuilt in Rococo style 1763–1765',
    he: 'מנגנון מאת סבסטיאן לונדנשפרגר, 1764; הבניין נבנה מחדש בסגנון רוקוקו 1763–1765',
  },
  location: {
    es: 'Ayuntamiento Judío (Židovská radnice), Josefov, Praga',
    en: 'Jewish Town Hall (Židovská radnice), Josefov, Prague',
    he: 'בית העירייה היהודי (Židovská radnice), יוספוב, פראג',
  },
  description: {
    es: 'Esfera con letras hebreas (א–יב) dispuestas en el sentido de la escritura hebrea (derecha a izquierda); las agujas giran en sentido antihorario, como se lee el hebreo. NO es un reloj de horas proporcionales: marca horas iguales (12 h fijas). Se incluye por la relación única entre dirección de la escritura y giro del reloj.',
    en: 'Dial with Hebrew letters (א–יב) arranged in Hebrew writing direction (right to left); hands rotate counterclockwise, as Hebrew is read. NOT a proportional-hour clock: it shows equal hours (12 fixed hours). Included for the unique link between writing direction and clock rotation.',
    he: 'חוגה עם אותיות עבריות (א–יב) מסודרות בכיוון הכתיבה העברית (מימין לשמאל); המחוגים מסתובבים נגד כיוון השעון, כפי שקוראים עברית. לא שעון שעות זמניות: מראה שעות שוות (12 שעות קבועות). נכלל בשל הקשר הייחודי בין כיוון הכתיבה לסיבוב השעון.',
  },
  howItMarked: {
    es: 'Mecanismo de ruedas y pesas convencional (horas iguales). La esfera tiene las 12 letras hebreas א–יב en lugar de números; el sentido antihorario de las agujas sigue la dirección de lectura del hebreo (derecha a izquierda). No divide el día en 12 partes variables; es un reloj mecánico estándar de 12 h fijas.',
    en: 'Conventional gear-and-weight mechanism (equal hours). Dial bears the 12 Hebrew letters א–יב instead of numerals; counterclockwise hand rotation follows Hebrew reading direction (right to left). Does not divide the day into 12 variable parts; it is a standard 12-hour mechanical clock.',
    he: 'מנגנון גלגלים ומשקולות רגיל (שעות שוות). החוגה נושאת 12 האותיות העבריות א–יב במקום ספרות; סיבוב המחוגים נגד כיוון השעון עוקב אחר כיוון הקריאה העברית (מימין לשמאל). לא מחלק את היום ל‑12 חלקים משתנים; זהו שעון מכני רגיל של 12 שעות קבועות.',
  },
  currentLocation: {
    es: 'Ayuntamiento Judío, Josefov, Praga (en funcionamiento).',
    en: 'Jewish Town Hall, Josefov, Prague (operational).',
    he: 'בית העירייה היהודי, יוספוב, פראג (פועל).',
  },
  sources: [
    'https://en.wikipedia.org/wiki/Jewish_Town_Hall_(Prague)',
    'https://www.hodinarium.eu/zidovske.htm',
  ],
  drawSVG: (color) => `
    <svg viewBox="0 0 240 240" preserveAspectRatio="xMidYMid meet" aria-label="Reloj del Ayuntamiento Judío de Praga" role="img">
      <!-- Esfera circular -->
      <circle cx="120" cy="120" r="110" fill="none" stroke="${color}" stroke-width="2"/>
      <!-- Letras hebreas א–יב en sentido antihorario (como se lee hebreo: derecha a izquierda) -->
      <g font-size="16" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif">
        ${['א','ב','ג','ד','ה','ו','ז','ח','ט','י','יא','יב'].map((k, i) => {
          // Posición en sentido antihorario: 12 en la parte superior, luego a la izquierda
          const angle = (90 - i * 30) * Math.PI / 180; // 90° = arriba, -30° por paso = antihorario
          const r = 90;
          const x = 120 + r * Math.cos(angle);
          const y = 120 + r * Math.sin(angle);
          return `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}">${k}</text>`;
        }).join('')}
      </g>
      <!-- Marcas de minutos/segundos -->
      <g stroke="${color}" stroke-width="1" stroke-linecap="round" opacity="0.5">
        ${Array.from({length: 60}, (_, i) => {
          if (i % 5 === 0) return '';
          const angle = (90 - i * 6) * Math.PI / 180;
          const r1 = 100;
          const r2 = 107;
          const x1 = 120 + r1 * Math.cos(angle);
          const y1 = 120 + r1 * Math.sin(angle);
          const x2 = 120 + r2 * Math.cos(angle);
          const y2 = 120 + r2 * Math.sin(angle);
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }).join('')}
      </g>
      <!-- Agujas (antihorario: la hora avanza hacia la izquierda) -->
      <!-- Aguja de horas (corta) -->
      <line x1="120" y1="120" x2="120" y2="60" stroke="${color}" stroke-width="4" stroke-linecap="round" id="hour-hand-13"/>
      <!-- Aguja de minutos (larga) -->
      <line x1="120" y1="120" x2="80" y2="120" stroke="${color}" stroke-width="2.5" stroke-linecap="round" id="min-hand-13"/>
      <!-- Centro -->
      <circle cx="120" cy="120" r="6" fill="${color}"/>
      <!-- Nota explicativa -->
      <text x="120" y="225" text-anchor="middle" font-size="9" fill="${color}" font-family="system-ui, sans-serif">גלגל נגד כיוון השעון • Counterclockwise</text>
    </svg>
  `,
};

// ============================================================================
// EXPORT
// ============================================================================

export const MUSEUM_ITEMS = [
  PIECE_1, PIECE_2, PIECE_3, PIECE_4, PIECE_5, PIECE_6, PIECE_7,
  PIECE_8, PIECE_9, PIECE_10, PIECE_11, PIECE_12, PIECE_13
];