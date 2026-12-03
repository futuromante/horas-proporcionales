/**
 * js/content/bibliography.js — Bibliografía en formato APA 7ª edición.
 * Una entrada por fuente usada en FUENTES-VERIFICADAS.md y FUENTES-SHAOT.md,
 * incluidas las de legacy-shaot/content/bibliography.js (copiadas agregando civ).
 * Formato: { id, apa (HTML con <i> para cursiva), civ: [...] }
 * civ: 'general' para astronomía y marco; civilización correspondiente para cada una.
 * Para páginas web: Autor u organización. (año o n.d.). *Título*. Sitio. URL (consultado el 29/11/2026).
 */

export const BIBLIOGRAPHY = [
  // ============================================================================
  // GENERAL / ASTRONOMÍA / MARCO TEÓRICO
  // ============================================================================
  {
    id: 'meeus-1998',
    apa: 'Meeus, J. (1998). <i>Astronomical algorithms</i> (2nd ed.). Willmann-Bell.',
    civ: ['general'],
  },
  {
    id: 'noaa-solar',
    apa: 'NOAA Global Monitoring Laboratory. (n.d.). <i>Solar calculator / General solar position calculations</i>. Retrieved November 29, 2026, from https://gml.noaa.gov/grad/solcalc/',
    civ: ['general'],
  },
  {
    id: 'praytimes-calculation',
    apa: 'PrayTimes.org. (n.d.). <i>Prayer times calculation</i>. Retrieved November 29, 2026, from https://praytimes.org/calculation',
    civ: ['general', 'islamic'],
  },
  {
    id: 'praytimes-methods',
    apa: 'PrayTimes.org. (n.d.). <i>Calculation methods</i>. Retrieved November 29, 2026, from https://praytimes.org/docs/methods',
    civ: ['general', 'islamic'],
  },
  {
    id: 'dohrn-van-rossum-1996',
    apa: 'Dohrn-van Rossum, G. (1996). <i>History of the hour: Clocks and modern temporal orders</i>. University of Chicago Press.',
    civ: ['general', 'canonical', 'roman'],
  },
  {
    id: 'mills-2000',
    apa: 'Mills, A. A. (2000). Graeco-Roman sundials part 1: Dials based on the sphere. <i>Bulletin of the British Sundial Society</i>, 2000(1). Retrieved November 29, 2026, from https://sundialsoc.org.uk/bulletin_pdf/2000-1.pdf',
    civ: ['general', 'canonical', 'roman'],
  },
  {
    id: 'wikipedia-roman-timekeeping',
    apa: 'Wikipedia contributors. (n.d.). <i>Roman timekeeping</i>. In <i>Wikipedia</i>. Retrieved November 29, 2026, from https://en.wikipedia.org/wiki/Roman_timekeeping',
    civ: ['general', 'roman'],
  },
  {
    id: 'wikipedia-roman-calendar',
    apa: 'Wikipedia contributors. (n.d.). <i>Roman calendar</i>. In <i>Wikipedia</i>. Retrieved November 29, 2026, from https://en.wikipedia.org/wiki/Roman_calendar',
    civ: ['general', 'roman'],
  },
  {
    id: 'wikipedia-equinoctial-hours',
    apa: 'Wikipedia contributors. (n.d.). <i>Equinoctial hours</i>. In <i>Wikipedia</i>. Retrieved November 29, 2026, from https://en.wikipedia.org/wiki/Equinoctial_hours',
    civ: ['general', 'canonical'],
  },
  {
    id: 'wikipedia-salzburger',
    apa: 'Wikipedia contributors. (n.d.). <i>Salzburger Bronzescheibe</i>. In <i>Wikipedia</i>. Retrieved November 29, 2026, from https://de.wikipedia.org/wiki/Salzburger_Bronzescheibe',
    civ: ['general', 'roman'],
  },
  {
    id: 'wikipedia-water-clock',
    apa: 'Wikipedia contributors. (n.d.). <i>Water clock</i>. In <i>Wikipedia</i>. Retrieved November 29, 2026, from https://en.wikipedia.org/wiki/Water_clock',
    civ: ['general', 'canonical'],
  },
  {
    id: 'edgepedia-japanese-time',
    apa: 'Edgepedia. (n.d.). <i>Japanese traditional time units: Fubetsu and temporal hours</i>. Retrieved November 29, 2026, from https://www.edgepedia.org/japanese-traditional-time-units-fubetsu-and-temporal-hours',
    civ: ['general', 'japanese'],
  },
  {
    id: 'hoyanagi-1977',
    apa: 'Hoyanagi, M. (1977). Relations between the time system in the Edo period and the Japanese standard time. <i>Journal of Geography (Chigaku Zasshi)</i>, 86(5), 273–284. https://doi.org/10.5026/jgeography.86.5_273',
    civ: ['general', 'japanese'],
  },
  {
    id: 'naoj-koyomi',
    apa: 'National Astronomical Observatory of Japan. (n.d.). <i>Koyomi wiki: 夜明/日暮</i>. Retrieved November 29, 2026, from https://eco.mtk.nao.ac.jp/koyomi/wiki/C7F6CCC02FCCEBCCC0A4C8C6FCCAEB.html',
    civ: ['general', 'japanese'],
  },
  {
    id: 'rika-nenpyo',
    apa: 'National Astronomical Observatory of Japan (Ed.). (n.d.). <i>理科年表オフィシャルサイト [Rika Nenpyō (Chronological Scientific Tables) official site]</i>. Maruzen. Retrieved November 30, 2026, from https://official.rikanenpyo.jp/',
    civ: ['general', 'japanese'],
  },
  {
    id: 'soma-et-al-2004',
    apa: 'Soma, M., Kawabata, K., & Tanikawa, K. (2004). Units of time in ancient China and Japan. <i>Publications of the Astronomical Society of Japan</i>, 56, 887–904. http://th.nao.ac.jp/MEMBER/tanikawa/rekisi/200405-3.pdf',
    civ: ['general', 'chinese', 'japanese'],
  },
  {
    id: 'qinding-xutongzhi',
    apa: '《欽定續通志》卷一百二〈刻漏〉. (n.d.). Retrieved November 29, 2026, from https://www.shidianguji.com/book/SK0811/chapter/1la2fr3haxwdf',
    civ: ['general', 'chinese'],
  },
  {
    id: 'encykorea-gyeongjeom',
    apa: 'Encyclopedia of Korean Culture. (n.d.). <i>Gyeongjeom system (경점제)</i>. Retrieved November 29, 2026, from https://encykorea.aks.ac.kr/Article/E0080818',
    civ: ['general', 'chinese'],
  },
  {
    id: 'nmns-taichung',
    apa: 'National Museum of Natural Science, Taichung. (n.d.). <i>Water-powered astronomical clock tower</i>. Retrieved November 29, 2026, from https://www.nmns.edu.tw/en/exhibitions/galleries/human-cultures-hall/water-powered/index.html',
    civ: ['general', 'chinese'],
  },
  {
    id: 'qantara-al-sahli',
    apa: 'Qantara Mediterranean Heritage. (n.d.). <i>Astrolabe of Ibrāhīm ibn Saʿīd al-Sahlī</i>. Retrieved November 29, 2026, from https://www.qantara-med.org/public/show_document.php?do_id=199&lang=en',
    civ: ['general', 'islamic'],
  },
  {
    id: 'man-madrid-al-sahli',
    apa: 'Museo Arqueológico Nacional, Madrid. (2016). <i>Astrolabio de Ibrāhīm ibn Saʿīd al-Sahlī</i> [Catálogo]. Retrieved November 29, 2026, from https://www.man.es/man/dam/jcr:f4eec240-077f-4a29-a5dc-8c51511e91aa/man-piezames-2016-11-astrolabio.pdf',
    civ: ['general', 'islamic'],
  },
  {
    id: 'anderson-2020',
    apa: 'Anderson, G. D. (2020). Mind and hand: Early scientific instruments from al-Andalus, and ʿAbbas ibn Firnas in the Cordoban Umayyad court. <i>Muqarnas</i>, 37, 1–28. https://doi.org/10.1163/22118993-00371P02',
    civ: ['general', 'islamic'],
  },
  {
    id: 'king-2007-ibn-al-shatiir',
    apa: 'King, D. A. (2007). Ibn al-Shāṭir. In T. Hockey et al. (Eds.), <i>Biographical encyclopedia of astronomers</i> (pp. 569–570). Springer. https://ismi.mpiwg-berlin.mpg.de/biography/Ibn_al-Shatir_BEA.htm',
    civ: ['general', 'islamic'],
  },
  {
    id: 'berggren-2001',
    apa: 'Berggren, J. L. (2001). Sundials in medieval Islamic science and civilization. <i>The Compendium</i>, 8(2). Retrieved November 29, 2026, from http://people.math.sfu.ca/~berggren/Attachments/Dials_Publications/Islamic_sundials.pdf',
    civ: ['general', 'islamic'],
  },
  {
    id: 'lsj-perseus',
    apa: 'Liddell, H. G., Scott, R., & Jones, H. S. (n.d.). <i>A Greek-English Lexicon (LSJ)</i>, s.v. ὥρα. In <i>Perseus Digital Library</i>. Retrieved November 29, 2026, from https://www.perseus.tufts.edu/hopper/text?doc=Perseus%3Atext%3A1999.04.0057%3Aentry%3Dw%28%2Fra2',
    civ: ['general', 'canonical'],
  },
  {
    id: 'ptolemy-almagest-2-9',
    apa: 'Ptolemy. (n.d.). <i>Almagesto</i>, Libro II, Capítulo 9 [Almagest II.9]. In <i>Wikisource</i>. Retrieved November 29, 2026, from https://es.wikisource.org/wiki/Almagesto:_Libro_II_-_Cap%C3%ADtulo_09',
    civ: ['general', 'canonical'],
  },
  {
    id: 'rule-of-benedict-ch16',
    apa: 'Rule of St. Benedict. (n.d.). Chapter 16. In <i>Pressbooks</i>. Retrieved November 29, 2026, from https://pressbooks.palni.org/ruleofbenedict/chapter/rb-16/',
    civ: ['general', 'canonical'],
  },
  {
    id: 'rule-of-benedict-ch8',
    apa: 'Rule of St. Benedict. (n.d.). Chapter 8. In <i>ECatholic2000</i>. Retrieved November 29, 2026, from https://www.ecatholic2000.com/benedict/rule9.shtml',
    civ: ['general', 'canonical'],
  },
  {
    id: 'odysseus-tower-winds',
    apa: 'Greek Ministry of Culture. (n.d.). <i>Tower of the Winds (Horologion of Andronicus of Cyrrhus)</i>. In <i>Odysseus</i>. Retrieved November 29, 2026, from http://odysseus.culture.gr/h/1/eh151.jsp?obj_id=1839',
    civ: ['general', 'canonical'],
  },
  {
    id: 'thisisathens-tower-winds',
    apa: 'This is Athens. (n.d.). <i>Tower of the Winds</i>. Retrieved November 29, 2026, from https://www.thisisathens.org/antiquities/tower-winds',
    civ: ['general', 'canonical'],
  },
  {
    id: 'corpus-anglo-saxon-kirkdale',
    apa: 'Corpus of Anglo-Saxon Stone Sculpture. (n.d.). <i>Kirkdale sundial</i>, Vol. 3. Retrieved November 29, 2026, from https://yeahbut.co.uk/corpus/catvol3.php?pageNum_urls=60&totalRows_urls=288',
    civ: ['general', 'canonical'],
  },
  {
    id: 'vch-yorkshire-kirkdale',
    apa: 'Victoria County History. (n.d.). <i>Kirkdale</i>, Yorkshire North, Vol. 1, pp. 517–523. Retrieved November 29, 2026, from https://www.british-history.ac.uk/vch/yorks/north/vol1/pp517-523',
    civ: ['general', 'canonical'],
  },

  // ============================================================================
  // TEXTOS JUDÍOS (SEFARIA) — de FUENTES-SHAOT.md
  // ============================================================================
  {
    id: 'berakhot-mishnah-1-2',
    apa: 'Mishnah Berakhot 1:2. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Mishnah_Berakhot.1.2',
    civ: ['hebrew'],
  },
  {
    id: 'berakhot-mishnah-4-1',
    apa: 'Mishnah Berakhot 4:1. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Mishnah_Berakhot.4.1',
    civ: ['hebrew'],
  },
  {
    id: 'berakhot-talmud-26b-27a',
    apa: 'Babylonian Talmud, Berakhot 26b–27a. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Berakhot.26b',
    civ: ['hebrew'],
  },
  {
    id: 'shabbat-talmud-10a',
    apa: 'Babylonian Talmud, Shabbat 10a. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Shabbat.10a',
    civ: ['hebrew'],
  },
  {
    id: 'pesachim-talmud-12b',
    apa: 'Babylonian Talmud, Pesachim 12b. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Pesachim.12b',
    civ: ['hebrew'],
  },
  {
    id: 'rambam-commentary-berakhot-1-2',
    apa: 'Maimonides. (n.d.). Commentary on Mishnah Berakhot 1:2. In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Rambam_on_Mishnah_Berakhot.1.2',
    civ: ['hebrew'],
  },
  {
    id: 'rambam-mishneh-torah-kriat-shema-1-11',
    apa: 'Maimonides. (n.d.). Mishneh Torah, Hilkhot Kriat Shema 1:11. In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Mishneh_Torah,_Reading_the_Shema.1.11',
    civ: ['hebrew'],
  },
  {
    id: 'rambam-kidush-hajodesh-6-8',
    apa: 'Maimonides. (n.d.). Mishneh Torah, Hilkhot Kiddush HaChodesh, Chapters 6–8. In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Mishneh_Torah,_Sanctification_of_the_Month.6',
    civ: ['hebrew'],
  },
  {
    id: 'shulchan-arukh-58-1',
    apa: 'Shulchan Arukh, Orach Chayim 58:1. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.58.1',
    civ: ['hebrew'],
  },
  {
    id: 'shulchan-arukh-233-1-rema',
    apa: 'Shulchan Arukh, Orach Chayim 233:1 with Rema. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.233.1',
    civ: ['hebrew'],
  },
  {
    id: 'magen-avraham-58-1',
    apa: 'Magen Avraham on Shulchan Arukh, Orach Chayim 58:1. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Magen_Avraham.58.1',
    civ: ['hebrew'],
  },
  {
    id: 'mishnah-berurah-58-4',
    apa: 'Mishnah Berurah on Shulchan Arukh, Orach Chayim 58:4. (n.d.). In <i>Sefaria</i>. Retrieved November 29, 2026, from https://www.sefaria.org/Mishnah_Berurah.58.4',
    civ: ['hebrew'],
  },
  {
    id: 'kosherjava-baal-hatanya-2018',
    apa: 'KosherJava. (2018, November 27). <i>Baal Hatanya\'s zmanim added to KosherJava Zmanim Library</i>. Retrieved November 29, 2026, from https://kosherjava.com/2018/11/27/baal-hatanya-zmanim-added-to-kosherjava/',
    civ: ['hebrew'],
  },
  {
    id: 'kosherjava-api',
    apa: 'KosherJava. (n.d.). <i>Zmanim API documentation</i>. Retrieved November 29, 2026, from https://kosherjava.com/zmanim/docs/api/com/kosherjava/zmanim/ZmanimCalendar.html',
    civ: ['hebrew'],
  },

  // ============================================================================
  // MUSEOS Y COLECCIONES — de FUENTES-VERIFICADAS.md y FUENTES-SHAOT.md
  // ============================================================================
  {
    id: 'mcmaster-karnak',
    apa: 'McMaster University. (n.d.). <i>Water clock of Amenhotep III from Karnak</i> [WCO-1]. In <i>Ancient Egyptian Architecture</i> database. Retrieved November 29, 2026, from https://aea.mcmaster.ca/index.php/en/database/water-clocks/wco-1-amenhotep-iii-karnak',
    civ: ['canonical'],
  },
  {
    id: 'mcmaster-conical-alexandria',
    apa: 'McMaster University. (n.d.). <i>Concave conical sundial, British Museum 1936,0309.1</i>. In <i>Ancient Egyptian Architecture</i> database. Retrieved November 29, 2026, from https://aea.mcmaster.ca/index.php/en/database/sundials/concave/sc-bm-1936-0309-1',
    civ: ['canonical', 'roman'],
  },
  {
    id: 'britishmuseum-hemicyclium-lanuvium',
    apa: 'British Museum. (n.d.). <i>Hemispherical sundial (hemicyclium) from Lanuvium</i> [Object 1893,0713.13]. Retrieved November 29, 2026, from https://www.britishmuseum.org/collection/object/G_1893-0713-13',
    civ: ['roman'],
  },
  {
    id: 'britishmuseum-conical-alexandria',
    apa: 'British Museum. (n.d.). <i>Conical sundial from Alexandria</i> [Object 1936,0309.1]. Retrieved November 29, 2026, from https://aea.mcmaster.ca/index.php/en/database/sundials/concave/sc-bm-1936-0309-1',
    civ: ['canonical', 'roman'],
  },
  {
    id: 'isaw-salzburg-anaphoric',
    apa: 'Institute for the Study of the Ancient World. (n.d.). <i>Fragment of a dial plate (Salzburg anaphoric clock)</i>. Retrieved November 29, 2026, from https://isaw.nyu.edu/exhibitions/time-cosmos/objects/fragment-dial-plate',
    civ: ['roman'],
  },
  {
    id: 'the-past-vindolanda',
    apa: 'The Past. (n.d.). <i>A Roman clock at Vindolanda</i> (Salzburg anaphoric disk). Retrieved November 29, 2026, from https://the-past.com/feature/a-roman-clock-at-vindolanda/',
    civ: ['roman'],
  },
  {
    id: 'edition-topoi-karnak',
    apa: 'Schomberg, A. (2018). The Karnak clepsydra and its successors: Egypt’s contribution to the invention of time measurement. In J. Berking (Ed.), <i>Water management in ancient civilizations</i> (Berlin Studies of the Ancient World, Vol. 53, pp. 321–346). Edition Topoi. https://doi.org/10.17171/3-53 (PDF: https://www.edition-topoi.org/download_pdf/bsa_053_12.pdf)',
    civ: ['canonical'],
  },
  {
    id: 'sciencemuseum-karnak-cast',
    apa: 'Science Museum Group. (n.d.). <i>Egyptian water clock (cast of Karnak clepsydra)</i> [Object co454]. Retrieved November 29, 2026, from https://collection.sciencemuseumgroup.org.uk/objects/co454/egyptian-water-clock',
    civ: ['canonical'],
  },
  {
    id: 'jcwa-wadokei',
    apa: 'Japan Clock & Watch Association. (n.d.). <i>Wadokei: Traditional Japanese clocks</i>. Retrieved November 29, 2026, from https://www.jcwa.or.jp/en/etc/wadokei.html',
    civ: ['japanese'],
  },
  {
    id: 'seiko-museum-collection',
    apa: 'Seiko Museum Ginza. (n.d.). <i>Traditional Japanese clocks collection</i>. Retrieved November 29, 2026, from https://museum.seiko.co.jp/en/collections/traditional_Japanese_clock/',
    civ: ['japanese'],
  },
  {
    id: 'jsme-man-nen-jimeisho',
    apa: 'Japan Society of Mechanical Engineers. (n.d.). <i>Man-nen Jimeisho (Ten-thousand-year clock) by Tanaka Hisashige</i> [Mechanical Engineering Heritage 22]. Retrieved November 29, 2026, from https://www.jsme.or.jp/kikaiisan/heritage_022_en.html',
    civ: ['japanese'],
  },
  {
    id: 'japan-trails-nmns',
    apa: 'Japan Trails. (n.d.). <i>National Museum of Nature and Science, Tokyo</i>. Retrieved November 29, 2026, from https://japan-trails.com/media/national-museum-of-nature-and-science-tokyo/',
    civ: ['japanese'],
  },
  {
    id: 'wikipedia-jewish-town-hall-prague',
    apa: 'Wikipedia contributors. (n.d.). <i>Jewish Town Hall (Prague)</i>. In <i>Wikipedia</i>. Retrieved November 29, 2026, from https://en.wikipedia.org/wiki/Jewish_Town_Hall_(Prague)',
    civ: ['hebrew'],
  },
  {
    id: 'hodinarium-zidovske',
    apa: 'Hodinarium. (n.d.). <i>Židovské hodiny (Jewish clock, Prague)</i>. Retrieved November 29, 2026, from https://www.hodinarium.eu/zidovske.htm',
    civ: ['hebrew'],
  },
  {
    id: 'aladhan-api',
    apa: 'Aladhan. (n.d.). <i>Prayer Times API</i>. Retrieved November 29, 2026, from https://api.aladhan.com',
    civ: ['islamic'],
  },
  {
    id: 'hebcal',
    apa: 'Hebcal. (n.d.). <i>Hebcal Jewish calendar</i>. Retrieved November 29, 2026, from https://www.hebcal.com/',
    civ: ['hebrew'],
  },
  {
    id: 'reingold-dershowitz-2018',
    apa: 'Reingold, E. M., & Dershowitz, N. (2018). <i>Calendrical calculations: The ultimate edition</i> (4th ed.). Cambridge University Press.',
    civ: ['general', 'hebrew'],
  },

  // ============================================================================
  // LIBROS DE REFERENCIA GENERAL
  // ============================================================================
  {
    id: 'laurence-2006',
    apa: 'Laurence, R. (2006). <i>Roman Pompeii: Space and society</i> (2nd ed.). Routledge.',
    civ: ['roman'],
  },
  {
    id: 'aldrete-2004',
    apa: 'Aldrete, G. S. (2004). <i>Daily life in the Roman city: Rome, Pompeii, and Ostia</i>. Greenwood Press.',
    civ: ['roman'],
  },
  {
    id: 'censorinus-de-die-natali',
    apa: 'Censorinus. (n.d.). <i>De die natali</i>. In <i>The Latin Library</i>. Retrieved November 29, 2026, from https://www.thelatinlibrary.com/censorinus.html',
    civ: ['roman'],
  },
  {
    id: 'vitruvius-de-architectura-ix-8',
    apa: 'Vitruvius. (n.d.). <i>De architectura</i>, Book IX, Chapter 8. In <i>The Latin Library</i>. Retrieved November 30, 2026, from https://www.thelatinlibrary.com/vitruvius/vitruvius9.html',
    civ: ['roman'],
  },
  {
    id: 'pliny-natural-history',
    apa: 'Pliny the Elder. (n.d.). <i>Naturalis historia</i>, Book VII. In <i>The Latin Library</i>. Retrieved November 29, 2026, from https://www.thelatinlibrary.com/pliny.html',
    civ: ['roman'],
  },

  // ============================================================================
  // MAYA — solo fuentes [F] de INFORME-fuentes-calendarios.md §3.1, §4.4 y §8
  // ============================================================================
  {
    id: 'britannica-maya-calendar',
    apa: 'Britannica Editors. (n.d.). <i>Maya calendar</i>. In <i>Encyclopaedia Britannica</i>. Retrieved December 3, 2026, from https://www.britannica.com/topic/Maya-calendar',
    civ: ['maya'],
  },
  {
    id: 'kennett-2013-maya-correlation',
    apa: 'Kennett, D. J., Hajdas, I., Culleton, B. J., Belmecheri, S., Martin, S., Neff, H., … Haug, G. H. (2013). Correlating the ancient Maya and modern European calendars with high‑precision AMS ¹⁴C dating. <i>Scientific Reports, 3</i>, Artículo 1597. https://doi.org/10.1038/srep01597',
    civ: ['maya'],
  },
  {
    id: 'martin-skidmore-2012',
    apa: 'Martin, S., & Skidmore, J. (2012). Exploring the 584286 correlation between the Maya and European calendars. <i>The PARI Journal, 13</i>(2). https://www.mesoweb.com/pari/publications/journal/1302/Correlation.pdf (year and page numbers to be confirmed; volume/issue inferred from the URL).',
    civ: ['maya'],
  },
  {
    id: 'le-guen-pool-balam-2012',
    apa: 'Le Guen, O., & Pool Balam, L. I. (2012). No metaphorical timeline in gesture and cognition among Yucatec Mayas. <i>Frontiers in Psychology, 3</i>, Article 271. https://doi.org/10.3389/fpsyg.2012.00271',
    civ: ['maya'],
  },

  // ============================================================================
  // INDIAS / HINDÚ — fuentes [F] del informe y transcripciones lunares verificadas.
  // (Sūrya-Siddhānta mencionado en Aprender, visto solo en fragmentos: NO va aquí)
  // ============================================================================
  {
    id: 'britannica-hindu-calendar',
    apa: 'Britannica Editors. (s. f.). <i>Hindu calendar</i>. En <i>Encyclopaedia Britannica</i>. https://www.britannica.com/science/Hindu-calendar',
    civ: ['indian'],
  },
  {
    id: 'kautilya-1915-arthasastra',
    apa: "Kauṭilya. (1915). <i>Kautilya's Arthaśāstra</i> (R. Shamasastry, Trad.). [Libro 2, cap. 20: Measures of space and time]. Pramāṇa. https://indike.org/pramana/in.niti.artha.kautilya.2.20",
    civ: ['indian'],
  },
  {
    id: 'imd-rashtriya-panchanga',
    apa: 'India Meteorological Department, Positional Astronomy Centre. (s. f.). <i>Rashtriya Panchanga: Explanation</i>. https://packolkata.imd.gov.in/panchang/en/explanation',
    civ: ['indian'],
  },
  {
    id: 'imd-tithi-nakshatra-names',
    apa: 'India Meteorological Department, Positional Astronomy Centre. (s. f.). <i>Rashtriya Panchanga: Names of Tithis, Nakshatras, Yogas, Karanas and Rasis</i>. https://packolkata.imd.gov.in/panchang/en/tithi-nakshatra (URL de procedencia; copia local docs/reportes/fuentes/imd-tithi-nakshatra.txt consultada el 3/12/2026)',
    civ: ['indian'],
  },
  {
    id: 'meeus-1998-panchanga',
    apa: 'Meeus, J. (1998). <i>Astronomical algorithms</i> (2nd ed.). Willmann-Bell. [Fuente de las fórmulas del cap. 47; tablas tomadas de la transcripción abierta de astronomia y contrastadas localmente con PyMeeus; libro no consultado directamente].',
    civ: ['indian'],
  },
  {
    id: 'astronomia-mit-moon-tables',
    apa: 'commenthol. (s. f.). <i>astronomia</i> [Biblioteca JavaScript, licencia MIT; transcripción de las tablas del cap. 47 de Meeus]. https://github.com/commenthol/astronomia (URL solo como procedencia; copias locales consultadas el 3/12/2026: docs/reportes/fuentes/astronomia-moonposition.js y docs/reportes/fuentes/meeus-47-tables.json; no se consultó el repositorio remoto)',
    civ: ['indian'],
  },
  {
    id: 'mandadi-2025-vedanga',
    apa: 'Mandadi, V. R., Sooryanarayan, D. G., & Ramasubramanian, K. (2025). Insights from the computation of the duration of day in Vedāṅga‑jyotiṣa. <i>Indian Journal of History of Science, 60</i>, 349–357. https://doi.org/10.1007/s43539-025-00194-z',
    civ: ['indian'],
  },
  {
    id: 'gislen-eade-2019-se-asia',
    apa: 'Gislén, L., & Eade, J. C. (2019). The calendars of Southeast Asia. 2: Burma, Thailand, Laos and Cambodia. <i>Journal of Astronomical History and Heritage, 22</i>(3), 417–430. https://classicaltheravada.org/uploads/short-url/2lYRTQVdorHFWxa61ieArZETvMd.pdf',
    civ: ['indian'],
  },
  {
    id: 'eade-2000-thai-interpolation',
    apa: 'Eade, J. C. (2000). Rules for interpolation in the Thai calendar: Suriyayatra versus the Sasana. <i>Journal of the Siam Society, 88</i>(1–2), 195–203. https://thesiamsociety.org/wp-content/uploads/2000/03/JSS_088_0r_Eade_RulesForInterpolationInThaiCalendar.pdf',
    civ: ['indian'],
  },
  {
    id: 'niu-seasite-thai-time',
    apa: 'Northern Illinois University, Center for Southeast Asian Studies. (s. f.). <i>Thai time system: Overview</i>. SEAsite. https://seasite.niu.edu/thai/ThaiTimeSystem/Overview.htm',
    civ: ['indian'],
  },

  // ----------------------------------------------------------------------------
  // INDIAS / SIKH — solo fuentes [F] de INFORME-fuentes-calendarios.md §2.4 y §8.
  // La prensa sobre 2014 está marcada [S] en el informe: NO entra acá.
  // ----------------------------------------------------------------------------
  {
    id: 'singh-2020-nanakshahi',
    apa: 'Singh, A., Singh, A., Singh, A., Singh, H., & Singh, P. (2020). Building an open‑source Nanakshahi calendar: Identity and a spiritual and computational journey. <i>Sikh Research Journal, 5</i>(2). https://sikhresearchjournal.org/index.php/srj/article/download/104/71',
    civ: ['indian'],
  },
  {
    id: 'purewal-gurbani-nanakshahi',
    apa: 'Purewal, P. S. (s. f.). <i>Gurbani and Nanakshahi calendar</i>. Purewal.biz. https://www.purewal.biz/Gurbani_and_Nanakshahi_Calendar.pdf',
    civ: ['indian'],
  },
  {
    id: 'sikh-missionary-society-reht-maryada',
    apa: 'Sikh Missionary Society. (s. f.). <i>Sikh Reht Maryada, Section Two</i> [Reproducción del texto de la Sikh Reht Maryada]. https://www.sikhmissionarysociety.org/sms/smspublications/rehatmaryada/chapter2.html',
    civ: ['indian'],
  },
  {
    id: 'sikh-encyclopedia-pahare',
    apa: 'The Sikh Encyclopedia. (s. f.). <i>Pahare</i>. https://www.thesikhencyclopedia.com/sri-guru-granth-sahib-and-guru-gobind-singhs-bani/pahafue/ (autoría no confirmada; parece derivar de una enciclopedia impresa que cita Sabaddarth Sri Guru Granth Sahib, 1964, y Sahib Singh)',
    civ: ['indian'],
  },
];

// ============================================================================
// TRADUCCIONES UI BIBLIOGRAFÍA (para compatibilidad con contenido heredado)
// ============================================================================

export const BIB_UI = {
  es: {
    title: 'Bibliografía (APA 7ª ed.)',
    note: 'Todas las fuentes verificadas en FUENTES-VERIFICADAS.md y FUENTES-SHAOT.md. Textos clásicos citados por obra y edición digital Sefaria; museos y bases de datos como recursos web con fecha de consulta 29 de noviembre de 2026.',
    filter_all: 'Todas',
    filter_general: 'Marco general y astronomía',
    filter_hebrew: 'Hebreo',
    filter_roman: 'Romano',
    filter_canonical: 'Griego y monástico',
    filter_japanese: 'Japonés',
    filter_islamic: 'Islámico',
    filter_chinese: 'Chino',
    filter_indian: 'Indias',
    filter_maya: 'Maya',
  },
  en: {
    title: 'Bibliography (APA 7th ed.)',
    note: 'All sources verified in FUENTES-VERIFICADAS.md and FUENTES-SHAOT.md. Classical texts cited by work and Sefaria digital edition; museums and databases as web resources with access date November 29, 2026.',
    filter_all: 'All',
    filter_general: 'General framework and astronomy',
    filter_hebrew: 'Hebrew',
    filter_roman: 'Roman',
    filter_canonical: 'Greek and monastic',
    filter_japanese: 'Japanese',
    filter_islamic: 'Islamic',
    filter_chinese: 'Chinese',
    filter_indian: 'Indian',
    filter_maya: 'Maya',
  },
  he: {
    title: 'ביבליוגרפיה (APA 7)',
    note: 'כל המקורות המאומתים ב‑FUENTES-VERIFICADAS.md ו‑FUENTES-SHAOT.md. טקסטים קלאסיים בציון היצירה ומהדורת ספאריה דיגיטלית; מוזיאונים ומסדי נתונים כמשאבי רשת עם תאריך גישה 29 בנובמבר 2026.',
    filter_all: 'הכל',
    filter_general: 'מסגרת כללית ואסטרונומיה',
    filter_hebrew: 'עברית',
    filter_roman: 'רומי',
    filter_canonical: 'יווני ונזירי',
    filter_japanese: 'יפני',
    filter_islamic: 'אסלאמי',
    filter_chinese: 'סיני',
    filter_indian: 'הודו',
    filter_maya: 'מאיה',
  },
};