/**
 * ============================================================================
 * МОДУЛЬ 2: БАЗА ДЕТАЛЬНО РАЗОБРАННЫХ КОРНЕЙ И КАТАЛОГ 100+ КОРНЕЙ ИВРИТА
 * ============================================================================
 */

const DETAILED_ROOTS = [
            // === УРОВЕНЬ 1: НОВИЧОК ===
            {
                id: 'ktv', level: 1, letters: ['כ', 'ת', 'ב'], display: 'כ-ת-ב',
                meaning: 'Brief, Schrift, Text', category: 'speech',
                words: [
                    { id: 'katav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'כתב', nikkudParts: { p: '', r1: 'כָּ', i1: '', r2: 'תַ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'katáw', meaning: 'er schrieb / hat geschrieben', model: 'Binjan Pa’al (Verg.)', note: 'Eine reine Drei-Buchstaben-Wurzel ohne Vorsilben und Endungen.' },
                    { id: 'kotev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'כותב', nikkudParts: { p: '', r1: 'כּ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'kotéw', meaning: 'schreibt (Präs., m.)', model: 'Binjan Pa’al (Präs.)', note: 'Einschub ו (Laut „o“) nach dem 1. Wurzelbuchstaben.' },
                    { id: 'yikhtov', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_fut', plain: 'יכתוב', nikkudParts: { p: 'יִ', r1: 'כְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'jichtów', meaning: 'er wird schreiben (Fut.)', model: 'Binjan Pa’al (Fut.)', note: 'Futur-Vorsilbe יִ- + Einschub ו.' },
                    { id: 'likhtov', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לכתוב', nikkudParts: { p: 'לִ', r1: 'כְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'lichtów', meaning: 'schreiben (Infinitiv)', model: 'Infinitiv (Schem ha-Po’al)', note: 'Infinitiv-Vorsilbe לִ- am Wortanfang.' },
                    { id: 'ktiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'כתיבה', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'תִ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'ktiwá', meaning: 'Schreiben, Rechtschreibung', model: 'Mischkal קְטִילָה (Handlung)', note: 'Einschub י + Endung ה (-a) bilden ein Nomen des Vorgangs.' },
                    { id: 'mikhtav', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מכתב', nikkudParts: { p: 'מִ', r1: 'כְ', i1: '', r2: 'תָּ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'michtáw', meaning: 'Brief (Post)', model: 'Mischkal מִקְטָל', note: 'Die Vorsilbe מִ- macht aus einer Handlung einen Gegenstand als Ergebnis.' },
                    { id: 'ktovet', prefix: '', infix1: '', infix2: 'ו', suffix: 'ת', scheme: 'ktovet', plain: 'כתובת', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'ת', i2: 'וֹ', r3: 'בֶ', r4: '', s: 'ת' }, translit: 'któwet', meaning: 'Adresse, Aufschrift', model: 'Mischkal קְטוֹלֶת', note: 'Ein weibliches Nomen mit Einschub ו und Endung -ת.' },
                    { id: 'katuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'כתוב', nikkudParts: { p: '', r1: 'כָּ', i1: '', r2: 'ת', i2: 'וּ', r3: 'ב', r4: '', s: '' }, translit: 'katúw', meaning: 'geschrieben / es steht geschrieben', model: 'Pa’ul (Passivpartizip)', note: 'Einschub וּ nach dem 2. Wurzelbuchstaben.' },
                    { id: 'katvan', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'כתבן', nikkudParts: { p: '', r1: 'כַּ', i1: '', r2: 'תְ', i2: '', r3: 'בָ', r4: '', s: 'ן' }, translit: 'katwán', meaning: 'Schreibkraft, Schriftsetzer', model: 'Mischkal קַטְלָן (Beruf)', note: 'Die Endung -ן (-an) bezeichnet den, der die Handlung ausführt.' },
                    { id: 'mikhtavim', prefix: 'מ', infix1: '', infix2: '', suffix: 'ים', scheme: 'mikhtav', plain: 'מכתבים', nikkudParts: { p: 'מִ', r1: 'כְ', i1: '', r2: 'תָּ', i2: '', r3: 'בִ', r4: '', s: 'ים' }, translit: 'michtawím', meaning: 'Briefe (Pl.)', model: 'Mischkal מִקְטָל + Pl.', note: 'Vorsilbe מִ- + Pluralendung -ים.' },
                    { id: 'hitkatvut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התכתבות', nikkudParts: { p: 'הִתְ', r1: 'כַּ', i1: '', r2: 'תְּ', i2: '', r3: 'ב', r4: '', s: 'וּת' }, translit: 'hitkatwút', meaning: 'Briefwechsel (gegenseitig)', model: 'Mischkal הִתְקַטְּלוּת', note: 'Vorsilbe הת- + Endung -ות drücken einen gegenseitigen Vorgang aus.' }
                ]
            },
            {
                id: 'lmd', level: 1, letters: ['ל', 'מ', 'ד'], display: 'ל-מ-ד',
                meaning: 'Lernen, Studium, Unterricht', category: 'speech',
                words: [
                    { id: 'lamad', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'למד', nikkudParts: { p: '', r1: 'לָ', i1: '', r2: 'מַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'lamád', meaning: 'er lernte / studierte', model: 'Binjan Pa’al (Verg.)', note: 'Der grundlegende Verbstamm.' },
                    { id: 'lomed', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'לומד', nikkudParts: { p: '', r1: 'ל', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'loméd', meaning: 'lernt (Präs.)', model: 'Binjan Pa’al (Präs.)', note: 'Einschub ו nach dem 1. Wurzelbuchstaben.' },
                    { id: 'lilmod', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'ללמוד', nikkudParts: { p: 'לִ', r1: 'לְ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ד', r4: '', s: '' }, translit: 'lilmód', meaning: 'lernen (Infinitiv)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לִ- vor dem Wurzelbuchstaben ל.' },
                    { id: 'talmid', prefix: 'ת', infix1: '', infix2: 'י', suffix: '', scheme: 'mikhtav', plain: 'תלמיד', nikkudParts: { p: 'תַּ', r1: 'לְ', i1: '', r2: 'מִ', i2: 'י', r3: 'ד', r4: '', s: '' }, translit: 'talmíd', meaning: 'Schüler', model: 'Mischkal תַּקְטִיל', note: 'Vorsilbe תַ- + Einschub י bilden ein Nomen (Schüler).' },
                    { id: 'limudim', prefix: '', infix1: '', infix2: 'ו', suffix: 'ים', scheme: 'katuv', plain: 'לימודים', nikkudParts: { p: '', r1: 'לִ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'דִ', r4: '', s: 'ים' }, translit: 'limudím', meaning: 'Studium, Unterricht (Pl.)', model: 'Mischkal קִטּוּל', note: 'Pluralendung männlich -ים.' },
                    { id: 'yilmad', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'paal_fut', plain: 'ילמד', nikkudParts: { p: 'יִ', r1: 'לְ', i1: '', r2: 'מַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'jilmád', meaning: 'er wird lernen (Fut.)', model: 'Binjan Pa’al (Fut.)', note: 'Futur-Vorsilbe יִ-.' },
                    { id: 'melamed', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מלמד', nikkudParts: { p: 'מְ', r1: 'לַ', i1: '', r2: 'מֵּ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'melaméd', meaning: 'unterrichtet / Lehrer (Pi’el)', model: 'Binjan Pi’el (Präs.)', note: 'Die Vorsilbe מְ- vor der Wurzel bildet das Präsens im Binjan Pi’el.' },
                    { id: 'talmida', prefix: 'ת', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'mikhtav', plain: 'תלמידה', nikkudParts: { p: 'תַּ', r1: 'לְ', i1: '', r2: 'מִ', i2: 'י', r3: 'דָ', r4: '', s: 'ה' }, translit: 'talmidá', meaning: 'Schülerin (f.)', model: 'Mischkal תַּקְטִילָה', note: 'Weibliche Form von תַּלְמִיד mit der Endung -ָה.' }
                ]
            },
            {
                id: 'shmr', level: 1, letters: ['ש', 'מ', 'ר'], display: 'ש-מ-ר',
                meaning: 'Bewachen, Bewahren, Schutz', category: 'action',
                words: [
                    { id: 'shamar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמר', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'schamár', meaning: 'er bewachte / bewahrte', model: 'Binjan Pa’al (Verg.)', note: 'Das Ausgangsverb.' },
                    { id: 'shomer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שומר', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'schomér', meaning: 'Wächter / bewacht', model: 'Binjan Pa’al (Präs.)', note: 'Die Präsensform bezeichnet oft einen Beruf.' },
                    { id: 'lishmor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשמור', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'lischmór', meaning: 'bewachen, bewahren', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לִ + Vokal ו.' },
                    { id: 'shmira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'שמירה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'מִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'schmirá', meaning: 'Bewachung, Wache', model: 'Mischkal קְטִילָה', note: 'Verbalnomen vom Verb לשמור.' },
                    { id: 'shamur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שמור', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'schamúr', meaning: 'bewahrt / reserviert', model: 'Pa’ul (Passivpartizip)', note: 'Einschub וּ (u) nach dem 2. Wurzelbuchstaben drückt das Ergebnis der Handlung aus.' },
                    { id: 'mishmar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'משמר', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mischmár', meaning: 'Wache, Wachposten, Garde', model: 'Mischkal מִקְטָל', note: 'Die Vorsilbe מִ- macht aus einer Handlung eine Einrichtung oder einen Ort.' },
                    { id: 'mishmeret', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'משמרת', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מֶ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'mischméret', meaning: 'Arbeitsschicht, Dienst', model: 'Mischkal מִקְטֶלֶת', note: 'Vorsilbe מִ- + weibliche Endung -ת.' },
                    { id: 'yishmor', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_fut', plain: 'ישמור', nikkudParts: { p: 'יִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'jischmór', meaning: 'er wird bewachen (Fut.)', model: 'Binjan Pa’al (Fut.)', note: 'Vorsilbe יִ- + Einschub ו.' }
                ]
            },
            {
                id: 'ptkh', level: 1, letters: ['פ', 'ת', 'ח'], display: 'פ-ת-ח',
                meaning: 'Öffnung, Anfang, Durchgang', category: 'action',
                words: [
                    { id: 'patakh', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'פתח', nikkudParts: { p: '', r1: 'פָּ', i1: '', r2: 'תַ', i2: '', r3: 'ח', r4: '', s: '' }, translit: 'patách', meaning: 'er öffnete', model: 'Binjan Pa’al (Verg.)', note: 'Grundform.' },
                    { id: 'poteakh', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'פותח', nikkudParts: { p: '', r1: 'פּ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'potéach', meaning: 'öffnet', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
                    { id: 'liftoakh', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לפתוח', nikkudParts: { p: 'לִ', r1: 'פְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'חַ', r4: '', s: '' }, translit: 'liftóach', meaning: 'öffnen (Infinitiv)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לִ- + Einschub ו.' },
                    { id: 'mafteakh', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מפתח', nikkudParts: { p: 'מַ', r1: 'פְ', i1: '', r2: 'תֵּ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'maftéach', meaning: 'Schlüssel', model: 'Mischkal מַקְטֵל (Werkzeug)', note: 'Die Vorsilbe מַ- bildet Werkzeuge: womit man öffnet — ein Schlüssel!' },
                    { id: 'patuakh', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'פתוח', nikkudParts: { p: '', r1: 'פָּ', i1: '', r2: 'ת', i2: 'וּ', r3: 'חַ', r4: '', s: '' }, translit: 'patúach', meaning: 'offen / geöffnet', model: 'Pa’ul (Passivpartizip)', note: 'Das Schild an Ladentüren: פָּתוּחַ.' },
                    { id: 'ptikha', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'פתיחה', nikkudParts: { p: '', r1: 'פְּ', i1: '', r2: 'תִ', i2: 'י', r3: 'חָ', r4: '', s: 'ה' }, translit: 'ptichá', meaning: 'Eröffnung, Einleitung', model: 'Mischkal קְטִילָה', note: 'Verbalnomen: Einschub י + Endung -ָה.' },
                    { id: 'hitpatkhut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התפתחות', nikkudParts: { p: 'הִתְ', r1: 'פַּ', i1: '', r2: 'תְּ', i2: '', r3: 'ח', r4: '', s: 'וּת' }, translit: 'hitpatchút', meaning: 'Entwicklung, Evolution', model: 'Mischkal הִתְקַטְּלוּת', note: 'Vorsilbe הת- + Endung -ות.' },
                    { id: 'mitpateakh', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'מתפתח', nikkudParts: { p: 'מִתְ', r1: 'פַּ', i1: '', r2: 'תֵּ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'mitpatéach', meaning: 'entwickelt sich / sich entwickelnd', model: 'Binjan Hitpa’el (Präs.)', note: 'Vorsilbe מת- (mit-).' }
                ]
            },
            {
                id: 'akl', level: 1, letters: ['א', 'כ', 'ל'], display: 'א-כ-ל',
                meaning: 'Essen, Ernährung, Mahlzeit', category: 'daily',
                words: [
                    { id: 'akhal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'אכל', nikkudParts: { p: '', r1: 'אָ', i1: '', r2: 'כַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'achál', meaning: 'er aß / hat gegessen', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
                    { id: 'okhel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'אוכל', nikkudParts: { p: '', r1: 'א', i1: 'וֹ', r2: 'כֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'ochél', meaning: 'isst (auch: Essen — óchel)', model: 'Binjan Pa’al (Präs.)', note: 'Wird gleich geschrieben für das Verb „isst“ und das Nomen „Essen“.' },
                    { id: 'leekhol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לאכול', nikkudParts: { p: 'לֶ', r1: 'אֱ', i1: '', r2: 'כ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'leechól', meaning: 'essen (Infinitiv)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לֶ- + Vokal ו.' },
                    { id: 'akhila', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'אכילה', nikkudParts: { p: '', r1: 'אֲ', i1: '', r2: 'כִ', i2: 'י', r3: 'לָ', r4: '', s: 'ה' }, translit: 'achilá', meaning: 'Essen, Mahlzeit (Vorgang)', model: 'Mischkal קְטִילָה', note: 'Verbalnomen vom Verb לאכול.' },
                    { id: 'maakhal', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מאכל', nikkudParts: { p: 'מַ', r1: 'אֲ', i1: '', r2: 'כָ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'maachál', meaning: 'Gericht, Speise', model: 'Mischkal מַקְטָל', note: 'Die Vorsilbe מַ- bezeichnet ein bestimmtes Produkt/Gericht.' },
                    { id: 'yokhal', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'paal_fut', plain: 'יאכל', nikkudParts: { p: 'יֹ', r1: 'א', i1: '', r2: 'כַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'jochál', meaning: 'er wird essen (Fut.)', model: 'Binjan Pa’al (Fut.)', note: 'Futur-Vorsilbe י-.' },
                    { id: 'akhlan', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'אכלן', nikkudParts: { p: '', r1: 'אַ', i1: '', r2: 'כְ', i2: '', r3: 'לָ', r4: '', s: 'ן' }, translit: 'achlán', meaning: 'Vielfraß, Esser', model: 'Mischkal קַטְלָן', note: 'Die Endung -ן (-an) bezeichnet den Träger einer Eigenschaft.' }
                ]
            },

            // === УРОВЕНЬ 2: БАЗОВЫЙ ===
            {
                id: 'spr', level: 2, letters: ['ס', 'פ', 'ר'], display: 'ס-פ-ר',
                meaning: 'Zählen, Erzählung, Buch, Bibliothek', category: 'speech',
                words: [
                    { id: 'sefer', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'ספר', nikkudParts: { p: '', r1: 'סֵ', i1: '', r2: 'פֶ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'séfer', meaning: 'Buch', model: 'Segolat-Nomen קֶטֶל', note: 'Reine Wurzel mit den Vokalen e-e.' },
                    { id: 'mispar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מספר', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'פָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mispár', meaning: 'Zahl, Nummer', model: 'Mischkal מִקְטָל', note: 'Vorsilbe מִ- + Wurzel.' },
                    { id: 'sipur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'סיפור', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'פּ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'sipúr', meaning: 'Erzählung, Geschichte', model: 'Mischkal קִטּוּל (Pi’el)', note: 'Ein Nomen vom Binjan Pi’el.' },
                    { id: 'sifriya', prefix: '', infix1: '', infix2: '', suffix: 'יה', scheme: 'ktiva', plain: 'ספריה', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'פְ', i2: '', r3: 'רִ', r4: '', s: 'יָּה' }, translit: 'sifrijá', meaning: 'Bibliothek', model: 'Mischkal קִטְלִיָּה (Ort)', note: 'Die Endung -ija für einen Aufbewahrungsort.' },
                    { id: 'safran', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'ספרן', nikkudParts: { p: '', r1: 'סַ', i1: '', r2: 'פְ', i2: '', r3: 'רָ', r4: '', s: 'ן' }, translit: 'safrán', meaning: 'Bibliothekar', model: 'Mischkal קַטְלָן (Beruf)', note: 'Die Endung -ן (-an) bezeichnet einen Beruf.' },
                    { id: 'lesaper', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לספר', nikkudParts: { p: 'לְ', r1: 'סַ', i1: '', r2: 'פֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'lesapér', meaning: 'erzählen / Haare schneiden (Inf. Pi’el)', model: 'Infinitiv Pi’el', note: 'Vorsilbe לְ- + Wurzel.' },
                    { id: 'mesaper', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מספר', nikkudParts: { p: 'מְ', r1: 'סַ', i1: '', r2: 'פֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mesapér', meaning: 'erzählt / Erzähler', model: 'Binjan Pi’el (Präs.)', note: 'Wird wie מִסְפָּר (Zahl) geschrieben, aber als מְסַפֵּר vokalisiert!' },
                    { id: 'sfarim', prefix: '', infix1: '', infix2: '', suffix: 'ים', scheme: 'paal_past', plain: 'ספרים', nikkudParts: { p: '', r1: 'סְ', i1: '', r2: 'פָ', i2: '', r3: 'רִ', r4: '', s: 'ים' }, translit: 'sfarím', meaning: 'Bücher (Pl.)', model: 'Plural -ים', note: 'Wurzel + männliche Pluralendung -ים.' }
                ]
            },
            {
                id: 'khshv', level: 2, letters: ['ח', 'ש', 'ב'], display: 'ח-ש-ב',
                meaning: 'Gedanke, Berechnung, Computer, Taschenrechner', category: 'speech',
                words: [
                    { id: 'khashav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'חשב', nikkudParts: { p: '', r1: 'חָ', i1: '', r2: 'שַׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'chascháw', meaning: 'er dachte / rechnete', model: 'Binjan Pa’al (Verg.)', note: 'Grundverb.' },
                    { id: 'khoshev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'חושב', nikkudParts: { p: '', r1: 'ח', i1: 'וֹ', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'choschéw', meaning: 'denkt (Präs.)', model: 'Binjan Pa’al (Präs.)', note: 'Einschub ו nach dem 1. Wurzelbuchstaben.' },
                    { id: 'lakhshov', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לחשוב', nikkudParts: { p: 'לַ', r1: 'חְ', i1: '', r2: 'שׁ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'lachschów', meaning: 'denken (Infinitiv)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לַ- + Einschub ו.' },
                    { id: 'makhshev', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מחשב', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'machschéw', meaning: 'Computer (Rechner)', model: 'Mischkal מַקְטֵל (Gerät)', note: 'Die Vorsilbe מַ- bezeichnet ein Gerät/eine Vorrichtung.' },
                    { id: 'makhshava', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'מחשבה', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שָׁ', i2: '', r3: 'בָ', r4: '', s: 'ה' }, translit: 'machschawá', meaning: 'Gedanke, Idee', model: 'Mischkal מַקְטָלָה', note: 'Vorsilbe מַ- + weibliche Endung -ָה.' },
                    { id: 'makhshvon', prefix: 'מ', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'מחשבון', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שְׁ', i2: '', r3: 'ב', r4: '', s: 'וֹן' }, translit: 'machschewón', meaning: 'Taschenrechner („kleiner Computer“)', model: 'Mischkal מַקְטְלוֹן (Gerät/Verkl.)', note: 'Vorsilbe מַ- + die produktive Nachsilbe -וֹן (-on) bilden kleine Geräte!' },
                    { id: 'kheshbon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'חשבון', nikkudParts: { p: '', r1: 'חֶ', i1: '', r2: 'שְׁ', i2: '', r3: 'בּ', r4: '', s: 'וֹן' }, translit: 'cheschbón', meaning: 'Rechnung (im Café/bei der Bank), Rechnen', model: 'Mischkal קֶטְלוֹן', note: 'Wurzel + Nachsilbe -וֹן.' },
                    { id: 'khashuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'חשוב', nikkudParts: { p: '', r1: 'חָ', i1: '', r2: 'שׁ', i2: 'וּ', r3: 'ב', r4: '', s: '' }, translit: 'chaschúw', meaning: 'wichtig, bedeutend', model: 'Pa’ul (Adjektiv)', note: 'Einschub וּ nach dem 2. Wurzelbuchstaben.' },
                    { id: 'khshiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'חשיבה', nikkudParts: { p: '', r1: 'חֲ', i1: '', r2: 'שִׁ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'chaschiwá', meaning: 'Denken (Vorgang)', model: 'Mischkal קְטִילָה', note: 'Verbalnomen für einen Vorgang.' }
                ]
            },
            {
                id: 'kwn', level: 2, gizra: 'Hohle Wurzel (ע״ו)', letters: ['כ', 'ו', 'ן'], display: 'כ-ו-ן',
                meaning: 'Genauigkeit, Richtung, Maschine, Programm', category: 'daily',
                words: [
                    { id: 'nakhon', prefix: 'נ', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נכון', nikkudParts: { p: 'נָ', r1: 'כ', i1: '', r2: 'וֹ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'nachón', meaning: 'richtig, korrekt', model: 'Binjan Nif’al (Adj.)', note: 'Vorsilbe נָ- + der erhaltene Wurzelbuchstabe ו.' },
                    { id: 'makhon', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מכון', nikkudParts: { p: 'מָ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'ן', r4: '', s: '' }, translit: 'machón', meaning: 'Institut, Einrichtung', model: 'Mischkal מָקוֹם (ע״ו)', note: 'Vorsilbe מָ- + Einschub וֹ nach dem weggefallenen mittleren Buchstaben.' },
                    { id: 'mekhona', prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ה', dropped2: true, scheme: 'ktiva', plain: 'מכונה', nikkudParts: { p: 'מְ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'נָ', r4: '', s: 'ה' }, translit: 'mechoná', meaning: 'Maschine, Apparat, Mechanismus', model: 'Mischkal מְקוֹלָה (ע״ו)', note: 'Vorsilbe מְ- + Einschub וֹ + Endung -ָה.' },
                    { id: 'mekhonit', prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ית', dropped2: true, scheme: 'me_o_it', plain: 'מכונית', nikkudParts: { p: 'מְ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'נ', r4: '', s: 'ִית' }, translit: 'mechonít', meaning: 'Auto, Personenwagen', model: 'Mischkal מְקוֹלִית (Fahrzeuge)', note: 'Die produktive Nachsilbe -ִית (-it) bezeichnet Fahrzeuge.' },
                    { id: 'tokhnit', prefix: 'ת', infix1: 'ו', infix2: '', suffix: 'ית', dropped2: true, scheme: 'me_o_it', plain: 'תוכנית', nikkudParts: { p: 'תּוֹ', r1: 'כְ', i1: '', r2: '', i2: '', r3: 'נ', r4: '', s: 'ִית' }, translit: 'tochnít', meaning: 'Programm, Plan, Sendung', model: 'Mischkal תּוֹכְנִית', note: 'Vorsilbe ת- + Einschub ו + Nachsilbe -ִית.' },
                    { id: 'lekhaven', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לכוון', nikkudParts: { p: 'לְ', r1: 'כַ', i1: '', r2: 'וֵּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'lechawén', meaning: 'lenken, einstellen (Inf. Pi’el)', model: 'Infinitiv Pi’el (Konsonant ו)', note: 'Hier ist das mittlere ו ein gewöhnlicher Konsonant im Binjan Pi’el.' },
                    { id: 'kivun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'כיוון', nikkudParts: { p: '', r1: 'כִּ', i1: '', r2: 'וּ', i2: 'וּ', r3: 'ן', r4: '', s: '' }, translit: 'kiwún', meaning: 'Richtung, Kurs', model: 'Mischkal קִטּוּל (Pi’el)', note: 'Handlungsnomen vom Binjan Pi’el.' },
                    { id: 'mekhuvan', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'מכוון', nikkudParts: { p: 'מְ', r1: 'כֻ', i1: '', r2: 'וָּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'mechuwán', meaning: 'gerichtet, eingestellt', model: 'Binjan Pu’al (Partizip)', note: 'Vorsilbe מְ- + Konsonant ו.' }
                ]
            },
            {
                id: 'evr', level: 2, letters: ['ע', 'ב', 'ר'], display: 'ע-ב-ר',
                meaning: 'Übergang, Vergangenheit, die hebräische Sprache', category: 'speech',
                words: [
                    { id: 'avar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עבר', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'בַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'awár', meaning: 'er ging vorbei (auch: Vergangenheit)', model: 'Binjan Pa’al (Verg.)', note: 'Das Grundverb und das Nomen „Vergangenheit“.' },
                    { id: 'over', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עובר', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'בֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'owér', meaning: 'geht vorbei / zieht um', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
                    { id: 'laavor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעבור', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'la’awór', meaning: 'vorbeigehen, überqueren (Inf.)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לַ- + Vokal ו.' },
                    { id: 'ivrit', prefix: '', infix1: '', infix2: '', suffix: 'ית', scheme: 'me_o_it', plain: 'עברית', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'בְ', i2: '', r3: 'ר', r4: '', s: 'ִית' }, translit: 'iwrít', meaning: 'Hebräisch (Sprache)', model: 'Sprachen-Nachsilbe -ִית', note: 'Die Nachsilbe -ִית (-it) ist das übliche Zeichen für Sprachnamen.' },
                    { id: 'maavar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מעבר', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ma’awár', meaning: 'Übergang, Überfahrt', model: 'Mischkal מַקְטָל', note: 'Vorsilbe für Ort/Handlung מַ-.' },
                    { id: 'haavara', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'העברה', nikkudParts: { p: 'הַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'ha’awará', meaning: 'Überweisung (Geld/Daten), Übergabe', model: 'Mischkal הַקְטָלָה (Hif’il)', note: 'Vorsilbe הַ- + Endung -ָה (von לְהַעֲבִיר — überweisen/übergeben).' },
                    { id: 'lehaavir', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להעביר', nikkudParts: { p: 'לְהַ', r1: 'עֲ', i1: '', r2: 'בִ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'lehaawír', meaning: 'überweisen, übergeben (Inf.)', model: 'Infinitiv Hif’il (לְהַ-)', note: 'Zusammengesetzte Vorsilbe לה- + Einschub י.' },
                    { id: 'avera', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עבירה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'בֵ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'awerá', meaning: 'Vergehen, Übertretung', model: 'Nomen קְטֵלָה', note: 'Wurzel + Endung -ָה.' }
                ]
            },
            {
                id: 'qwm', level: 2, gizra: 'Hohle Wurzel (ע״ו)', letters: ['ק', 'ו', 'ם'], display: 'ק-ו-ם',
                meaning: 'Aufstehen, Bestehen, Ort', category: 'action',
                words: [
                    { id: 'kam', prefix: '', infix1: '', infix2: '', suffix: '', dropped2: true, scheme: 'paal_past', plain: 'קם', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: '', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'kam', meaning: 'er stand auf / steht auf', model: 'Hohle Wurzel (ע״ו) — Pa’al', note: 'Bei hohlen Wurzeln fällt das mittlere ו in Vergangenheit und Gegenwart weg.' },
                    { id: 'lakum', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_inf', plain: 'לקום', nikkudParts: { p: 'לָ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'lakúm', meaning: 'aufstehen (Infinitiv)', model: 'Infinitiv einer hohlen Wurzel', note: 'Vorsilbe לָ- + Einschub וּ anstelle des weggefallenen mittleren Buchstabens.' },
                    { id: 'makom', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מקום', nikkudParts: { p: 'מָ', r1: 'ק', i1: '', r2: '', i2: 'וֹ', r3: 'ם', r4: '', s: '' }, translit: 'makóm', meaning: 'Ort (wörtl. „wo man steht“)', model: 'Mischkal מָקוֹם (ע״ו)', note: 'Ortsvorsilbe מָ- + Einschub וֹ nach dem weggefallenen 2. Wurzelbuchstaben.' },
                    { id: 'tkuma', prefix: 'ת', infix1: '', infix2: 'ו', suffix: 'ה', dropped2: true, scheme: 'ktiva', plain: 'תקומה', nikkudParts: { p: 'תְּ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'מָ', r4: '', s: 'ה' }, translit: 'tkumá', meaning: 'Wiedergeburt, Aufschwung', model: 'Mischkal תְּקוּמָה', note: 'Vorsilbe תְּ- + Einschub וּ + Endung -ָה.' },
                    { id: 'yakum', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_fut', plain: 'יקום', nikkudParts: { p: 'יָ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'jakúm', meaning: 'er wird aufstehen (Fut.)', model: 'Futur einer hohlen Wurzel (ע״ו)', note: 'Vorsilbe יָ- + Einschub וּ anstelle des weggefallenen 2. Buchstabens.' },
                    { id: 'hakama', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped2: true, scheme: 'mikhtav', plain: 'הקמה', nikkudParts: { p: 'הֲ', r1: 'קָ', i1: '', r2: '', i2: '', r3: 'מָ', r4: '', s: 'ה' }, translit: 'hakamá', meaning: 'Gründung, Errichtung, Aufbau', model: 'Handlungsnomen Hif’il (ע״ו)', note: 'Vom Verb לְהָקִים (gründen): Vorsilbe הֲ- + Endung -ָה.' },
                    { id: 'lehakim', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', dropped2: true, scheme: 'hifil', plain: 'להקים', nikkudParts: { p: 'לְהָ', r1: 'ק', i1: '', r2: '', i2: 'ִי', r3: 'ם', r4: '', s: '' }, translit: 'lehakím', meaning: 'gründen, schaffen (Inf.)', model: 'Infinitiv Hif’il (ע״ו)', note: 'Zusammengesetzte Vorsilbe לה- + Einschub י nach dem weggefallenen mittleren ו.' }
                ]
            },

            // === УРОВЕНЬ 3: ПРОДВИНУТЫЙ ===
            {
                id: 'qdm', level: 3, letters: ['ק', 'ד', 'ם'], display: 'ק-ד-ם',
                meaning: 'Fortschritt, Vorankommen, vorwärts', category: 'nature',
                words: [
                    { id: 'kadam', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קדם', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'דַ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'kadám', meaning: 'ging voraus', model: 'Binjan Pa’al (Verg.)', note: 'Der Grundstamm.' },
                    { id: 'hitkadem', prefix: 'הת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'התקדם', nikkudParts: { p: 'הִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'hitkadém', meaning: 'er kam voran', model: 'Binjan Hitpa’el (Verg.)', note: 'Die Vorsilbe הת- drückt eine rückbezügliche Handlung aus.' },
                    { id: 'lehitkadem', prefix: 'להת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להתקדם', nikkudParts: { p: 'לְהִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'lehitkadém', meaning: 'vorankommen, sich entwickeln (Inf.)', model: 'Infinitiv Hitpa’el (לְהִתְ-)', note: 'Zusammengesetzte Infinitiv-Vorsilbe des rückbezüglichen Binjan להת-.' },
                    { id: 'mitkadem', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'מתקדם', nikkudParts: { p: 'מִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'mitkadém', meaning: 'fortgeschritten / kommt voran', model: 'Binjan Hitpa’el (Präs.)', note: 'Die Vorsilbe מת- (mit-) zeigt im Hitpa’el die Gegenwart an.' },
                    { id: 'hitkadmut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התקדמות', nikkudParts: { p: 'הִתְ', r1: 'קַ', i1: '', r2: 'דְּ', i2: '', r3: 'מ', r4: '', s: 'וּת' }, translit: 'hitkadmút', meaning: 'Fortschritt, Vorankommen', model: 'Mischkal הִתְקַטְּלוּת', note: 'Vorsilbe הת- + Endung für abstrakte Begriffe ות (-ut).' },
                    { id: 'kadima', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'megama', plain: 'קדימה', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'דִ', i2: 'י', r3: 'מָ', r4: '', s: 'ה' }, translit: 'kadíma', meaning: 'vorwärts!', model: 'Richtungsadverb (הֵא הַמְּגַמָּה)', note: 'Unbetonte Endung -ָה (Betonung auf der vorletzten Silbe: kadíma).' },
                    { id: 'mukdam', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מוקדם', nikkudParts: { p: 'מֻ', r1: 'קְ', i1: '', r2: 'דָּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'mukdám', meaning: 'früh', model: 'Binjan Huf’al (Adverb)', note: 'Vorsilbe מ- vor der Wurzel.' },
                    { id: 'kidum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'קידום', nikkudParts: { p: '', r1: 'קִ', i1: '', r2: 'דּ', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'kidúm', meaning: 'Beförderung (im Beruf / SEO)', model: 'Mischkal קִטּוּל (Pi’el)', note: 'Handlungsnomen vom Binjan Pi’el (לְקַדֵּם — fördern).' },
                    { id: 'lekadem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לקדם', nikkudParts: { p: 'לְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'lekadém', meaning: 'fördern, begrüßen (Inf.)', model: 'Infinitiv Pi’el', note: 'Vorsilbe לְ- + Wurzel.' }
                ]
            },
            {
                id: 'trgm', level: 3, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['ת', 'ר', 'ג', 'ם'], display: 'ת-ר-ג-ם',
                meaning: 'Übersetzung, Übersetzer, übersetzen', category: 'speech',
                words: [
                    { id: 'tirgem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'תרגם', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'tirgém', meaning: 'er übersetzte (in eine andere Sprache)', model: 'Binjan Pi’el (4 Buchstaben)', note: 'Vierbuchstabige Wurzeln werden immer im Binjan Pi’el, Pu’al oder Hitpa’el konjugiert.' },
                    { id: 'letargem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לתרגם', nikkudParts: { p: 'לְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'letargém', meaning: 'übersetzen (Infinitiv)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Vorsilbe לְ- + die 4 Wurzelkonsonanten ohne Einschübe!' },
                    { id: 'metargem', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתרגם', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'metargém', meaning: 'Übersetzer / übersetzt', model: 'Binjan Pi’el (Präs. / Beruf)', note: 'Vorsilbe מְ- (me-) + die 4 Wurzelkonsonanten.' },
                    { id: 'tirgum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תרגום', nikkudParts: { p: '', r1: 'תַּ', i1: '', r2: 'רְ', i2: '', r3: 'גּ', r4: 'וּם', s: '' }, translit: 'targúm', meaning: 'Übersetzung (Text/Ergebnis)', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Der Einschub וּ (Schuruk) steht zwischen dem 3. und 4. Wurzelkonsonanten!' },
                    { id: 'meturgam', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתורגם', nikkudParts: { p: 'מְ', r1: 'ת', i1: 'וּ', r2: 'רְ', i2: '', r3: 'גָּ', r4: 'ם', s: '' }, translit: 'meturgám', meaning: 'übersetzt (Part. Passiv)', model: 'Binjan Pu’al (4 Buchstaben)', note: 'Vorsilbe מְ- vor den 4 Wurzelkonsonanten.' },
                    { id: 'metargemet', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'meruba_inf', plain: 'מתרגמת', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֶּ', r4: 'מֶ', s: 'ת' }, translit: 'metargémet', meaning: 'Übersetzerin (f.)', model: 'Pi’el f. (4 Buchstaben)', note: 'Vorsilbe מְ- + die 4 Wurzelbuchstaben + weibliche Endung -ת.' }
                ]
            },
            {
                id: 'tlpn', level: 3, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['ט', 'ל', 'פ', 'ן'], display: 'ט-ל-פ-ן',
                meaning: 'Telefon, telefonieren', category: 'daily',
                words: [
                    { id: 'tilpen', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'טלפן', nikkudParts: { p: '', r1: 'טִ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'tilpén', meaning: 'er telefonierte', model: 'Binjan Pi’el (4 Buchstaben)', note: 'Die Wurzel ist aus dem Lehnwort „Telefon“ gebildet (ט-ל-פ-ן).' },
                    { id: 'letalpen', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לטלפן', nikkudParts: { p: 'לְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'letalpén', meaning: 'telefonieren (Infinitiv)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Vorsilbe לְ- + die 4 Wurzelbuchstaben.' },
                    { id: 'metalpen', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מטלפן', nikkudParts: { p: 'מְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'metalpén', meaning: 'telefoniert (Präs.)', model: 'Binjan Pi’el (Präs.)', note: 'Vorsilbe מְ- + die 4 Wurzelbuchstaben.' },
                    { id: 'telefon', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'טלפון', nikkudParts: { p: '', r1: 'טֶ', i1: '', r2: 'לֶ', i2: '', r3: 'פ', r4: 'וֹן', s: '' }, translit: 'télefon', meaning: 'Telefon', model: 'Grundnomen (4 Buchstaben)', note: 'Einschub וֹ zwischen dem 3. und 4. Konsonanten.' },
                    { id: 'yetalfen', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'יטלפן', nikkudParts: { p: 'יְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'jetalpén', meaning: 'er wird telefonieren (Fut.)', model: 'Futur Pi’el (4 Buchstaben)', note: 'Vorsilbe יְ- + die 4 Wurzelkonsonanten.' },
                    { id: 'telefonim', prefix: '', infix1: '', infix2: 'ו', suffix: 'ים', scheme: 'meruba_n', plain: 'טלפונים', nikkudParts: { p: '', r1: 'טֶ', i1: '', r2: 'לֶ', i2: '', r3: 'פ', r4: 'וֹנִ', s: 'ים' }, translit: 'telefónim', meaning: 'Telefone (Pl.)', model: 'Plural (4 Buchstaben)', note: 'Einschub וֹ + Pluralendung -ים.' }
                ]
            },
            {
                id: 'npl', level: 3, gizra: '1. Buchstabe Nun (חפ״ן)', letters: ['נ', 'פ', 'ל'], display: 'נ-פ-ל',
                meaning: 'Fallen, Wasserfall, Angriff', category: 'action',
                words: [
                    { id: 'nafal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נפל', nikkudParts: { p: '', r1: 'נָ', i1: '', r2: 'פַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'nafál', meaning: 'er fiel', model: 'Binjan Pa’al (Verg.)', note: 'Ohne Vorsilbe fällt der 1. Buchstabe נ nicht weg.' },
                    { id: 'nofel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'נופל', nikkudParts: { p: '', r1: 'נ', i1: 'וֹ', r2: 'פֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'nofél', meaning: 'fällt (Präs.)', model: 'Binjan Pa’al (Präs.)', note: 'Der 1. Buchstabe נ bleibt an seinem Platz.' },
                    { id: 'yipol', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped1: true, scheme: 'paal_fut', plain: 'יפול', nikkudParts: { p: 'יִ', r1: '', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'jipól', meaning: 'er wird fallen (Fut.)', model: 'Futur der Wurzeln mit 1. Nun (חפ״ן)', note: 'Wenn vor dem Wurzel-נ eine Vorsilbe (יִ-) steht, wird der Buchstabe נ angeglichen (fällt weg)!' },
                    { id: 'mapal', prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מפל', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'פָּ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'mapál', meaning: 'Wasserfall', model: 'Mischkal מַקְטָל (חפ״ן)', note: 'Die Vorsilbe מַ- schluckt den 1. Buchstaben נ: So entsteht מַפָּל.' },
                    { id: 'linpol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לנפול', nikkudParts: { p: 'לִ', r1: 'נְ', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'linpól', meaning: 'fallen (Infinitiv)', model: 'Infinitiv Pa’al (חפ״ן)', note: 'Im Infinitiv bleibt das Wurzel-נ in der Schrift erhalten!' },
                    { id: 'nefila', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'נפילה', nikkudParts: { p: '', r1: 'נְ', i1: '', r2: 'פִ', i2: 'י', r3: 'לָ', r4: '', s: 'ה' }, translit: 'nefilá', meaning: 'Fall, Scheitern', model: 'Mischkal קְטִילָה', note: 'Einschub י + Endung -ָה.' },
                    { id: 'hapala', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped1: true, scheme: 'mikhtav', plain: 'הפלה', nikkudParts: { p: 'הַ', r1: '', i1: '', r2: 'פָּ', i2: '', r3: 'לָ', r4: '', s: 'ה' }, translit: 'hapalá', meaning: 'Sturz, Abwurf', model: 'Mischkal הַקְטָלָה (חפ״ן)', note: 'Die Vorsilbe הַ- schluckt den 1. Buchstaben נ.' }
                ]
            },
            {
                id: 'ash', level: 3, gizra: '3. Buchstabe He (ל״ה)', letters: ['ע', 'ש', 'ה'], display: 'ע-ש-ה',
                meaning: 'Tun, Handlung, Tat, praktisch', category: 'action',
                words: [
                    { id: 'asa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עשה', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'שָׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'asá', meaning: 'er tat / machte', model: 'Binjan Pa’al (Verg. ל״ה)', note: 'In der Vergangenheit bleibt der 3. Buchstabe ה.' },
                    { id: 'laasot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לעשות', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'שׂ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'la’asót', meaning: 'tun, machen (Infinitiv)', model: 'Infinitiv der Wurzeln mit 3. He (ל״ה)', note: 'Im Infinitiv fällt der 3. Buchstabe ה weg und wird durch die Endung -וֹת ersetzt!' },
                    { id: 'maase', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מעשה', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'שֶׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'ma’asé', meaning: 'Tat, Handlung, Sache', model: 'Mischkal מַקְטֶה (ל״ה)', note: 'Vorsilbe מַ- + der erhaltene 3. Buchstabe ה.' },
                    { id: 'maasi', prefix: 'מ', infix1: '', infix2: '', suffix: 'י', dropped3: true, scheme: 'ma_a_i', plain: 'מעשי', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: '', r3: '', r4: '', s: 'י' }, translit: 'ma’así', meaning: 'praktisch, sachlich', model: 'Adjektiv mit der Nachsilbe -ִי', note: 'Kommt die Nachsilbe -ִי dazu, fällt der dritte Buchstabe ה weg.' },
                    { id: 'ose', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עושה', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'שֶׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'osé', meaning: 'tut (Präs., m.)', model: 'Binjan Pa’al (Präs. ל״ה)', note: 'Einschub ו nach dem 1. Wurzelbuchstaben.' },
                    { id: 'asiya', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'עשייה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'asijá', meaning: 'Tätigkeit, Schaffen', model: 'Mischkal קְטִילָה (ל״ה)', note: 'Einschub י + Endung -ָה, wenn das 3. ה wegfällt.' },
                    { id: 'taasiya', prefix: 'ת', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'תעשייה', nikkudParts: { p: 'תַּ', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'ta’asijá', meaning: 'Industrie', model: 'Mischkal תַּקְטִילָה', note: 'Vorsilbe תַ- + Einschub י + Endung -ָה.' }
                ]
            },

            // === УРОВЕНЬ 4: МАСТЕР ===
            {
                id: 'mkhshv', level: 4, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['מ', 'ח', 'ש', 'ב'], display: 'מ-ח-ש-ב',
                meaning: 'Computerisierung, Automatisierung', category: 'speech',
                words: [
                    { id: 'mikhshuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'מחשוב', nikkudParts: { p: '', r1: 'מִ', i1: '', r2: 'חְ', i2: '', r3: 'שׁ', r4: 'וּב', s: '' }, translit: 'michschúw', meaning: 'Computerisierung, IT-Ausstattung', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Die sekundäre vierbuchstabige Wurzel מ-ח-ש-ב wurde aus dem Wort מַחְשֵׁב (Computer) gebildet!' },
                    { id: 'lemakhshev', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'למחשב', nikkudParts: { p: 'לְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שֵׁ', r4: 'ב', s: '' }, translit: 'lemachschéw', meaning: 'computerisieren (Inf.)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Vorsilbe לְ- + die 4 Buchstaben der sekundären Wurzel מ-ח-ש-ב.' },
                    { id: 'memukhashav', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ממוחשב', nikkudParts: { p: 'מְ', r1: 'מ', i1: 'וּ', r2: 'חְ', i2: '', r3: 'שָׁ', r4: 'ב', s: '' }, translit: 'memuchscháw', meaning: 'computerisiert', model: 'Binjan Pu’al (4 Buchstaben)', note: 'Vorsilbe מְ- vor der vierbuchstabigen Wurzel.' },
                    { id: 'memakhshev', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ממחשב', nikkudParts: { p: 'מְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שֵׁ', r4: 'ב', s: '' }, translit: 'memachschéw', meaning: 'computerisiert (Präs.)', model: 'Binjan Pi’el (4 Buchst.)', note: 'Vorsilbe מְ- + die 4 Wurzelkonsonanten.' },
                    { id: 'hitmakhshevut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התמחשבות', nikkudParts: { p: 'הִתְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שְׁב', r4: '', s: 'וּת' }, translit: 'hitmachschewút', meaning: 'Digitalisierung', model: 'Mischkal הִתְקַטְּלוּת (4 Buchstaben)', note: 'Vorsilbe הת- + Endung -ות.' }
                ]
            },
            {
                id: 'shmsh', level: 4, gizra: 'Metathese der Zischlaute (הת + ש → השת)', letters: ['ש', 'מ', 'ש'], display: 'ש-מ-ש',
                meaning: 'Gebrauch, Dienst, Sonne', category: 'action',
                words: [
                    { id: 'hishtamesh', prefix: 'הת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'השתמש', nikkudParts: { p: 'הִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'hischtamésch', meaning: 'er benutzte', model: 'Hitpa’el mit Metathese (הִשְׁתַּ-)', note: 'Die Vorsilbe הת und das Wurzel-ש tauschen die Plätze: הִתְשַׁמֵּשׁ → הִשְׁתַּמֵּשׁ!' },
                    { id: 'lehishtamesh', prefix: 'להת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להשתמש', nikkudParts: { p: 'לְהִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'lehischtamésch', meaning: 'benutzen (Infinitiv)', model: 'Infinitiv Hitpa’el (Metathese)', note: 'Die Vorsilbe להת + das Wurzel-ש ergeben לְהִשְׁתַּ-.' },
                    { id: 'mishtamesh', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'משתמש', nikkudParts: { p: 'מִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'mischtamésch', meaning: 'Benutzer / benutzt', model: 'Hitpa’el (Präs. / Nomen)', note: 'Bedeutet „Benutzer“ in der IT.' },
                    { id: 'shimushi', prefix: '', infix1: '', infix2: 'ו', suffix: 'י', scheme: 'ma_a_i', plain: 'שימושי', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'שׁ', r4: '', s: 'ִי' }, translit: 'schimuschí', meaning: 'nützlich, angewandt', model: 'Adjektiv mit der Nachsilbe -ִי', note: 'Einschub ו + Adjektiv-Nachsilbe -ִי.' },
                    { id: 'shimush', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שימוש', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'שׁ', r4: '', s: '' }, translit: 'schimúsch', meaning: 'Gebrauch, Anwendung', model: 'Mischkal קִטּוּל (Pi’el)', note: 'Handlungsnomen vom Binjan Pi’el.' },
                    { id: 'shamash', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמש', nikkudParts: { p: '', r1: 'שַׁ', i1: '', r2: 'מָּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'schamásch', meaning: 'Diener (in der Synagoge) / Sonne (schémesch)', model: 'Nomen קַטָּל', note: 'Eine reine Wurzel ohne Vorsilben.' }
                ]
            },
            {
                id: 'bwa', level: 4, gizra: 'Hohl + 3. Alef (ע״ו + ל״א)', letters: ['ב', 'ו', 'א'], display: 'ב-ו-א',
                meaning: 'Kommen, Eintreten, Ankunft', category: 'action',
                words: [
                    { id: 'ba', prefix: '', infix1: '', infix2: '', suffix: '', dropped2: true, scheme: 'paal_past', plain: 'בא', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: '', i2: '', r3: 'א', r4: '', s: '' }, translit: 'ba', meaning: 'er kam / kommt', model: 'Hohle Wurzel (ע״ו) — Pa’al', note: 'Das mittlere Wurzel-ו fällt weg, es bleiben zwei Buchstaben: בָּא.' },
                    { id: 'lavo', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_inf', plain: 'לבוא', nikkudParts: { p: 'לָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'lawó', meaning: 'kommen (Infinitiv)', model: 'Infinitiv einer hohlen Wurzel', note: 'Vorsilbe לָ- + Einschub וֹ nach dem weggefallenen mittleren Buchstaben.' },
                    { id: 'mavo', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מבוא', nikkudParts: { p: 'מָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'mawó', meaning: 'Einführung, Vorwort, Eingang', model: 'Mischkal מָקוֹם (ע״ו)', note: 'Vorsilbe מָ- + Vokal וֹ.' },
                    { id: 'yavo', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_fut', plain: 'יבוא', nikkudParts: { p: 'יָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'jawó', meaning: 'er wird kommen (Fut.)', model: 'Futur einer hohlen Wurzel (ע״ו)', note: 'Vorsilbe יָ- + Einschub וֹ.' },
                    { id: 'havaa', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped2: true, scheme: 'mikhtav', plain: 'הבאה', nikkudParts: { p: 'הֲ', r1: 'בָ', i1: '', r2: '', i2: '', r3: 'אָ', r4: '', s: 'ה' }, translit: 'hawaá', meaning: 'Lieferung, Herbeibringen', model: 'Handlungsnomen Hif’il (ע״ו)', note: 'Vom Verb לְהָבִיא (bringen).' },
                    { id: 'lehavi', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', dropped2: true, scheme: 'hifil', plain: 'להביא', nikkudParts: { p: 'לְהָ', r1: 'ב', i1: '', r2: '', i2: 'ִי', r3: 'א', r4: '', s: '' }, translit: 'lehawí', meaning: 'bringen (Inf.)', model: 'Infinitiv Hif’il (ע״ו)', note: 'Zusammengesetzte Vorsilbe לה- + Einschub י.' }
                ]
            },
            // === ДОПОЛНИТЕЛЬНЫЕ ДЕТАЛЬНЫЕ КОРНИ (УРОВНИ 1–4) ===
            {
                id: 'dbr', level: 1, letters: ['ד', 'ב', 'ר'], display: 'ד-ב-ר',
                meaning: 'Rede, Wort, Sache, Gespräch', category: 'speech',
                words: [
                    { id: 'davar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'דבר', nikkudParts: { p: '', r1: 'דָּ', i1: '', r2: 'בָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'dawár', meaning: 'Sache, Wort, Angelegenheit', model: 'Nomen קָטָל', note: 'Eine reine dreibuchstabige Wurzel.' },
                    { id: 'ledaber', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לדבר', nikkudParts: { p: 'לְ', r1: 'דַ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ledabér', meaning: 'sprechen, reden (Inf.)', model: 'Infinitiv Pi’el', note: 'Vorsilbe לְ- + Wurzel.' },
                    { id: 'medaber', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מדבר', nikkudParts: { p: 'מְ', r1: 'דַ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'medabér', meaning: 'spricht (Präs.) / Wüste (midbár)', model: 'Binjan Pi’el (Präs.)', note: 'Vorsilbe מְ- vor der Wurzel.' },
                    { id: 'dibur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'דיבור', nikkudParts: { p: '', r1: 'דִּ', i1: '', r2: 'בּ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'dibúr', meaning: 'Rede, Sprechen', model: 'Mischkal קִטּוּל (Pi’el)', note: 'Handlungsnomen vom Binjan Pi’el.' },
                    { id: 'dvarim', prefix: '', infix1: '', infix2: '', suffix: 'ים', scheme: 'paal_past', plain: 'דברים', nikkudParts: { p: '', r1: 'דְּ', i1: '', r2: 'בָ', i2: '', r3: 'רִ', r4: '', s: 'ים' }, translit: 'dwarím', meaning: 'Sachen, Wörter (Pl.)', model: 'Plural -ים', note: 'Endung -ים.' }
                ]
            },
            {
                id: 'hlk', level: 1, letters: ['ה', 'ל', 'ך'], display: 'ה-ל-ך',
                meaning: 'Gehen, Bewegung, Vorgang', category: 'action',
                words: [
                    { id: 'halakh', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'הלך', nikkudParts: { p: '', r1: 'הָ', i1: '', r2: 'לַ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'halách', meaning: 'er ging / ging weg', model: 'Binjan Pa’al (Verg.)', note: 'Die Grundform des Verbs.' },
                    { id: 'holekh', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'הולך', nikkudParts: { p: '', r1: 'ה', i1: 'וֹ', r2: 'לֵ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'holéch', meaning: 'geht (Präs.)', model: 'Binjan Pa’al (Präs.)', note: 'Einschub ו nach dem 1. Wurzelbuchstaben.' },
                    { id: 'lalekhet', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'ללכת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'לֶ', i2: '', r3: 'כֶ', r4: '', s: 'ת' }, translit: 'laléchet', meaning: 'gehen, laufen (Infinitiv)', model: 'Infinitiv mit Wegfall des 1. ה', note: 'Bei der Wurzel ה-ל-ך fällt im Infinitiv der 1. Buchstabe ה weg, und die Endung -ת kommt dazu!' },
                    { id: 'halikha', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'הליכה', nikkudParts: { p: '', r1: 'הֲ', i1: '', r2: 'לִ', i2: 'י', r3: 'כָ', r4: '', s: 'ה' }, translit: 'halichá', meaning: 'Gehen, Spaziergang', model: 'Mischkal קְטִילָה', note: 'Handlungsnomen.' },
                    { id: 'mahalakh', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מהלך', nikkudParts: { p: 'מַ', r1: 'הֲ', i1: '', r2: 'לָ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'mahalách', meaning: 'Zug, Schritt, Verlauf eines Vorgangs', model: 'Mischkal מַקְטָל', note: 'Vorsilbe מַ-.' }
                ]
            },
            {
                id: 'avd', level: 2, letters: ['ע', 'ב', 'ד'], display: 'ע-ב-ד',
                meaning: 'Arbeit, Mühe, Labor, Tatsache', category: 'daily',
                words: [
                    { id: 'avad', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עבד', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'בַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'awád', meaning: 'er arbeitete', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
                    { id: 'oved', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עובד', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'בֵ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'owéd', meaning: 'arbeitet / Arbeiter, Mitarbeiter', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
                    { id: 'laavod', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעבוד', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'ד', r4: '', s: '' }, translit: 'la’awód', meaning: 'arbeiten (Infinitiv)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לַ- + Vokal ו.' },
                    { id: 'avoda', prefix: '', infix1: '', infix2: 'ו', suffix: 'ה', scheme: 'ktiva', plain: 'עבודה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'דָ', r4: '', s: 'ה' }, translit: 'awodá', meaning: 'Arbeit, Mühe', model: 'Mischkal קְטוֹלָה', note: 'Einschub ו + weibliche Endung -ָה.' },
                    { id: 'maabada', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'מעבדה', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'דָ', r4: '', s: 'ה' }, translit: 'ma’abadá', meaning: 'Labor', model: 'Mischkal מַקְטָלָה (Ort)', note: 'Ortspräfix מַ- + Endung -ָה.' },
                    { id: 'uvda', prefix: '', infix1: 'ו', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עובדה', nikkudParts: { p: '', r1: 'ע', i1: 'וּ', r2: 'בְ', i2: '', r3: 'דָּ', r4: '', s: 'ה' }, translit: 'uwdá', meaning: 'Tatsache', model: 'Substantiv קֻטְלָה', note: 'Einschub וּ + Endung -ָה.' }
                ]
            },
            {
                id: 'shpt', level: 2, letters: ['ש', 'פ', 'ט'], display: 'ש-פ-ט',
                meaning: 'Gericht, Richter, Satz (Grammatik)', category: 'speech',
                words: [
                    { id: 'shafat', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שפט', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'פַ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'schafát', meaning: 'er richtete', model: 'Binjan Pa’al (Verg.)', note: 'Grundverb.' },
                    { id: 'shofet', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שופט', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'פֵ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'schofét', meaning: 'Richter / richtet', model: 'Binjan Pa’al (Präs. / Beruf)', note: 'Das Präsensmuster bezeichnet den Richter.' },
                    { id: 'lishpot', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשפוט', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ט', r4: '', s: '' }, translit: 'lischpót', meaning: 'richten (Infinitiv)', model: 'Infinitiv (Pa’al)', note: 'Vorsilbe לִ- + Einschub ו.' },
                    { id: 'mishpat', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'משפט', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'פָּ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'mischpát', meaning: 'Prozess / Satz (Phrase)', model: 'Mischkal מִקְטָל', note: 'Vorsilbe מִ- + Wurzel.' },
                    { id: 'mishpati', prefix: 'מ', infix1: '', infix2: '', suffix: 'י', scheme: 'ma_a_i', plain: 'משפטי', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'פָּ', i2: '', r3: 'טִ', r4: '', s: 'י' }, translit: 'mischpatí', meaning: 'juristisch, rechtlich', model: 'Adjektiv mit der Nachsilbe -ִי', note: 'Präfix מִ- + Suffix des Beziehungsadjektivs -ִי.' }
                ]
            },
            {
                id: 'sbr', level: 3, letters: ['ס', 'ב', 'ר'], display: 'ס-ב-ר',
                meaning: 'Erklärung, Meinung, Wahrscheinlichkeit', category: 'speech',
                words: [
                    { id: 'hisbir', prefix: 'ה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'הסביר', nikkudParts: { p: 'הִ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'hisbír', meaning: 'er erklärte', model: 'Binjan Hif’il (Verg.)', note: 'Präfix הִ- + Einschub י nach dem 2. Wurzelbuchstaben — das Markenzeichen von Hif’il.' },
                    { id: 'lehasbir', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להסביר', nikkudParts: { p: 'לְהַ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'lehasbír', meaning: 'erklären (Infinitiv)', model: 'Infinitiv Hif’il (לְהַ-)', note: 'Zusammengesetztes Infinitivpräfix von Hif’il לה- + Einschub י.' },
                    { id: 'masbir', prefix: 'מ', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'מסביר', nikkudParts: { p: 'מַ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'masbír', meaning: 'erklärt (Präs.)', model: 'Binjan Hif’il (Präs.)', note: 'Präfix מַ- + Einschub י.' },
                    { id: 'hesber', prefix: 'ה', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'הסבר', nikkudParts: { p: 'הֶ', r1: 'סְ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'hesbér', meaning: 'Erklärung, Erläuterung', model: 'Mischkal הֶקְטֵל (Hif’il)', note: 'Das Präfix הֶ- ohne Einschub י bildet ein Substantiv von Hif’il.' },
                    { id: 'svara', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'סברה', nikkudParts: { p: '', r1: 'סְ', i1: '', r2: 'בָ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'swará', meaning: 'Hypothese, Meinung, Annahme', model: 'Substantiv קְטָלָה', note: 'Wurzel + Endung -ָה.' }
                ]
            },
            {
                id: 'kns', level: 3, letters: ['כ', 'נ', 'ס'], display: 'כ-נ-ס',
                meaning: 'Eingang, Versammlung, Kongress, Einführung', category: 'action',
                words: [
                    { id: 'nikhnas', prefix: 'נ', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נכנס', nikkudParts: { p: 'נִ', r1: 'כְ', i1: '', r2: 'נַ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'nichnás', meaning: 'er trat ein / tritt ein', model: 'Binjan Nif’al (Verg. / Präs.)', note: 'Präfix נִ- — das Hauptmerkmal von Binjan Nif’al.' },
                    { id: 'lehikanes', prefix: 'להי', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להיכנס', nikkudParts: { p: 'לְהִי', r1: 'כָּ', i1: '', r2: 'נֵ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'lehikanés', meaning: 'eintreten, hineingehen (Infinitiv)', model: 'Infinitiv Nif’al (לְהִי-)', note: 'Zusammengesetztes Infinitivpräfix von Nif’al להי-.' },
                    { id: 'knisa', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'כניסה', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'נִ', i2: 'י', r3: 'סָ', r4: '', s: 'ה' }, translit: 'knisá', meaning: 'Eingang, Zufahrt', model: 'Mischkal קְטִילָה', note: 'Einschub י + Endung -ָה.' },
                    { id: 'kenes', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'כנס', nikkudParts: { p: '', r1: 'כֶּ', i1: '', r2: 'נֶ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'kénes', meaning: 'Kongress, Konferenz, Tagung', model: 'Segolat-Nomen קֶטֶל', note: 'Reine Wurzel.' },
                    { id: 'hakhnasa', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'הכנסה', nikkudParts: { p: 'הַ', r1: 'כְ', i1: '', r2: 'נָ', i2: '', r3: 'סָ', r4: '', s: 'ה' }, translit: 'hachnasá', meaning: 'Einkommen, Einnahmen, Eingabe', model: 'Mischkal הַקְטָלָה (Hif’il)', note: 'Präfix הַ- + Endung -ָה.' }
                ]
            },
            {
                id: 'prsm', level: 3, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['פ', 'ר', 'ס', 'ם'], display: 'פ-ר-ס-ם',
                meaning: 'Veröffentlichung, Werbung, Bekanntheit', category: 'speech',
                words: [
                    { id: 'pirsem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'פרסם', nikkudParts: { p: '', r1: 'פִּ', i1: '', r2: 'רְ', i2: '', r3: 'סֵ', r4: 'ם', s: '' }, translit: 'pirsém', meaning: 'er veröffentlichte / warb', model: 'Binjan Pi’el (4 Buchst.)', note: 'Vierbuchstabige Wurzel.' },
                    { id: 'lefarsem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לפרסם', nikkudParts: { p: 'לְ', r1: 'פַ', i1: '', r2: 'רְ', i2: '', r3: 'סֵ', r4: 'ם', s: '' }, translit: 'lefarsém', meaning: 'veröffentlichen, werben (Inf.)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Präfix לְ- + die 4 Wurzelkonsonanten.' },
                    { id: 'pirsum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'פרסום', nikkudParts: { p: '', r1: 'פִּ', i1: '', r2: 'רְ', i2: '', r3: 'ס', r4: 'וּם', s: '' }, translit: 'pirsúm', meaning: 'Werbung, Veröffentlichung', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Einfügung וּ zwischen dem 3. und 4. Konsonanten.' },
                    { id: 'mefursam', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_n', plain: 'מפורסם', nikkudParts: { p: 'מְ', r1: 'פ', i1: 'וּ', r2: 'רְ', i2: '', r3: 'סָ', r4: 'ם', s: '' }, translit: 'mefursám', meaning: 'berühmt, bekannt', model: 'Binjan Pu’al (4 Buchstaben)', note: 'Präfix מְ- + Einschub ו + die 4 Wurzelbuchstaben.' }
                ]
            },
            {
                id: 'tslkh', level: 3, letters: ['צ', 'ל', 'ח'], display: 'צ-ל-ח',
                meaning: 'Erfolg, Glück, erfolgreich sein', category: 'daily',
                words: [
                    { id: 'hitsliakh', prefix: 'ה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'הצליח', nikkudParts: { p: 'הִ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'hizlíach', meaning: 'er hatte Erfolg / schaffte es', model: 'Binjan Hif’il (Verg.)', note: 'Präfix הִ- + Einschub י.' },
                    { id: 'lehatsliakh', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להצליח', nikkudParts: { p: 'לְהַ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'lehazlíach', meaning: 'Erfolg haben, es schaffen (Inf.)', model: 'Infinitiv Hif’il', note: 'Zusammengesetzte Vorsilbe לה- + Einschub י.' },
                    { id: 'matsliakh', prefix: 'מ', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'מצליח', nikkudParts: { p: 'מַ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'mazlíach', meaning: 'erfolgreich / hat Erfolg', model: 'Binjan Hif’il (Präs.)', note: 'Präfix מַ- + Einschub י.' },
                    { id: 'hatslakha', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'הצלחה', nikkudParts: { p: 'הַ', r1: 'צְ', i1: '', r2: 'לָ', i2: '', r3: 'חָ', r4: '', s: 'ה' }, translit: 'hazlachá', meaning: 'Erfolg, Glück', model: 'Mischkal הַקְטָלָה (Hif’il)', note: 'Präfix הַ- + Endung -ָה.' }
                ]
            },
            {
                id: 'tkhn', level: 4, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['ת', 'כ', 'נ', 'ת'], display: 'ת-כ-נ-ת',
                meaning: 'Programmieren, Code, Entwickler', category: 'speech',
                words: [
                    { id: 'tikhnet', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'תכנת', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'tichnét', meaning: 'er programmierte', model: 'Binjan Pi’el (4 Buchst.)', note: 'Abgeleitete vierbuchstabige Wurzel vom Wort תּוֹכְנִית (Programm).' },
                    { id: 'letakhnet', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לתכנת', nikkudParts: { p: 'לְ', r1: 'תַ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'letachnét', meaning: 'programmieren (Infinitiv)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Vorsilbe לְ- + die 4 Wurzelbuchstaben.' },
                    { id: 'metakhnet', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתכנת', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'metachnét', meaning: 'Programmierer / programmiert', model: 'Pi’el (Beruf, 4 Buchst.)', note: 'Vorsilbe מְ- + die 4 Wurzelkonsonanten.' },
                    { id: 'tikhnut', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תכנות', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'כְ', i2: '', r3: 'נ', r4: 'וּת', s: '' }, translit: 'tichnút', meaning: 'Programmierung (Vorgang)', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Einfügung וּ zwischen dem 3. und 4. Konsonanten.' }
                ]
            },
            {
                id: 'ntn', level: 4, gizra: '1. Nun + 3. Nun (חפ״ן)', letters: ['נ', 'ת', 'ן'], display: 'נ-ת-ן',
                meaning: 'Geben, Geschenk, Daten, Übergabe', category: 'action',
                words: [
                    { id: 'natan', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נתן', nikkudParts: { p: '', r1: 'נָ', i1: '', r2: 'תַ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'natán', meaning: 'er gab / schenkte', model: 'Binjan Pa’al (Verg.)', note: 'Alle drei Buchstaben sind da.' },
                    { id: 'noten', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'נותן', nikkudParts: { p: '', r1: 'נ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'notén', meaning: 'gibt (Präs.)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
                    { id: 'yiten', prefix: 'י', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'paal_fut', plain: 'יתן', nikkudParts: { p: 'יִ', r1: '', i1: '', r2: 'תֵּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'jitén', meaning: 'er wird geben (Fut.)', model: 'Futur bei 1. Nun (חפ״ן)', note: 'Das Präfix יִ- verschluckt den ersten Buchstaben נ!' },
                    { id: 'matana', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', dropped1: true, scheme: 'mikhtav', plain: 'מתנה', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'תָּ', i2: '', r3: 'נָ', r4: '', s: 'ה' }, translit: 'mataná', meaning: 'Geschenk', model: 'Mischkal מַקְטָלָה (חפ״ן)', note: 'Das Präfix מַ- verschluckt den 1. Buchstaben נ + Endung -ָה.' },
                    { id: 'netina', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'נתינה', nikkudParts: { p: '', r1: 'נְ', i1: '', r2: 'תִ', i2: 'י', r3: 'נָ', r4: '', s: 'ה' }, translit: 'netiná', meaning: 'Geben, Schenken', model: 'Mischkal קְטִילָה', note: 'Einschub י + Endung -ָה.' }
                ]
            },

            // === ДОПОЛНИТЕЛЬНАЯ БАЗА: ЕЩЁ 20 ПОДРОБНО РАЗОБРАННЫХ КОРНЕЙ ===

    // === 1. ק-ר-א (Читать, звать, призывать) — 6 слов ===
    {
        id: 'qra', level: 1, gizra: '3. Alef (ל״א)', letters: ['ק', 'ר', 'א'], display: 'ק-ר-א',
        meaning: 'Lesen, Rufen, Vorlesen', category: 'speech',
        words: [
            { id: 'kara', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קרא', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'רָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'kara', meaning: 'er las / rief', model: 'Binyan Pa’al (Vergangenheit, ל״א)', note: 'Der stumme 3. Buchstabe א bleibt in der Schrift erhalten.' },
            { id: 'kore', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'קורא', nikkudParts: { p: '', r1: 'ק', i1: 'וֹ', r2: 'רֵ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'kore', meaning: 'liest / Leser', model: 'Binjan Pa’al (Präs.)', note: 'Einschub ו nach dem 1. Wurzelbuchstaben.' },
            { id: 'likro', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לקרוא', nikkudParts: { p: 'לִ', r1: 'קְ', i1: '', r2: 'ר', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'likro', meaning: 'lesen, rufen (Infinitiv)', model: 'Infinitiv Pa’al (ל״א)', note: 'Vorsilbe לִ- + eingefügtes ו vor dem End-א.' },
            { id: 'kria', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'קריאה', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'רִ', i2: 'י', r3: 'אָ', r4: '', s: 'ה' }, translit: 'kria', meaning: 'Lesung, Aufruf, Ausruf', model: 'Mischkal קְטִילָה', note: 'Verbalnomen: Einschub י + Endung -ָה.' },
            { id: 'mikra', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מקרא', nikkudParts: { p: 'מִ', r1: 'קְ', i1: '', r2: 'רָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'mikra', meaning: 'die Schrift (Tanach), Lesebuch', model: 'Mischkal מִקְטָל', note: 'Vorsilbe מִ- + Wurzel.' },
            { id: 'karui', prefix: '', infix1: '', infix2: 'ו', suffix: 'י', dropped3: true, scheme: 'katuv', plain: 'קרוי', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'ר', i2: 'וּ', r3: '', r4: '', s: 'י' }, translit: 'karuj', meaning: 'benannt (nach jemandem)', model: 'Pa’ul (Passivpartizip)', note: 'Eingefügtes וּ + End-Jud.' }
        ]
    },

    // === 2. ש-מ-ע (Слышать, слушать, слух) — 5 слов ===
    {
        id: 'shma', level: 1, gizra: '3. Kehllaut (ל״ע)', letters: ['ש', 'מ', 'ע'], display: 'ש-מ-ע',
        meaning: 'Hören, Zuhören, Gehorsam', category: 'speech',
        words: [
            { id: 'shama', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמע', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מַ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'schama', meaning: 'er hörte', model: 'Binjan Pa’al (Verg.)', note: 'Eine reine dreibuchstabige Wurzel.' },
            { id: 'shomea', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שומע', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'עַ', r4: '', s: '' }, translit: 'schome’a', meaning: 'hört / Zuhörer', model: 'Binjan Pa’al (Präs.)', note: 'Einschub ו nach dem 1. Wurzelbuchstaben.' },
            { id: 'lishmoa', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשמוע', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'עַ', r4: '', s: '' }, translit: 'lischmoa', meaning: 'hören, zuhören (Infinitiv)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לִ- + Einschub ו.' },
            { id: 'shmua', prefix: '', infix1: '', infix2: 'ו', suffix: 'ה', scheme: 'ktiva', plain: 'שמועה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וּ', r3: 'עָ', r4: '', s: 'ה' }, translit: 'schmua', meaning: 'Gerücht, Kunde, Nachricht', model: 'Mischkal קְטוּלָה', note: 'Eingefügtes וּ + weibliche Endung -ָה.' },
            { id: 'mishmaat', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'משמעת', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מַ', i2: '', r3: 'עַ', r4: '', s: 'ת' }, translit: 'mischma’at', meaning: 'Disziplin, Gehorsam', model: 'Mischkal מִקְטַלַת', note: 'Vorsilbe מִ- + Endung -ת.' }
        ]
    },

    // === 3. א-מ-ר (Сказать, высказывание, статья) — 5 слов ===
    {
        id: 'amr', level: 1, gizra: '1. Alef (פ״א)', letters: ['א', 'מ', 'ר'], display: 'א-מ-ר',
        meaning: 'Rede, Aussage, Artikel', category: 'speech',
        words: [
            { id: 'amar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'אמר', nikkudParts: { p: '', r1: 'אָ', i1: '', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'amar', meaning: 'er sagte', model: 'Binjan Pa’al (Verg.)', note: 'Die Grundform des Verbs.' },
            { id: 'omer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'אומר', nikkudParts: { p: '', r1: 'א', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'omer', meaning: 'sagt (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'lomar', prefix: 'ל', infix1: 'ו', infix2: '', suffix: '', dropped1: true, scheme: 'paal_inf', plain: 'לומר', nikkudParts: { p: 'ל', r1: '', i1: 'וֹ', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'lomar', meaning: 'sagen (Infinitiv)', model: 'Besonderer Infinitiv (לֹאמַר / לוֹמַר)', note: 'In moderner Schreibweise fällt das Wurzel-א nach ל oft weg.' },
            { id: 'amira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'אמירה', nikkudParts: { p: '', r1: 'אֲ', i1: '', r2: 'מִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'amira', meaning: 'Aussage, Erklärung', model: 'Mischkal קְטִילָה', note: 'Verbalsubstantiv mit eingefügtem י und Endung -ָה.' },
            { id: 'maamar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מאמר', nikkudParts: { p: 'מַ', r1: 'אֲ', i1: '', r2: 'מָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ma’amar', meaning: 'Artikel, Aufsatz, Abhandlung', model: 'Mischkal מַקְטָל', note: 'Die Vorsilbe מַ- macht aus dem Sprechen einen Text, einen Artikel.' }
        ]
    },

    // === 4. ש-א-ל (Спрашивать, вопрос, опросник) — 5 слов ===
    {
        id: 'shal', level: 1, letters: ['ש', 'א', 'ל'], display: 'ש-א-ל',
        meaning: 'Frage, Bitte, Fragebogen', category: 'speech',
        words: [
            { id: 'shaal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שאל', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'אַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'scha’al', meaning: 'er fragte', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'shoel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שואל', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'אֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'scho’el', meaning: 'fragt (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'lishol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשאול', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'א', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'lisch’ol', meaning: 'fragen (Infinitiv)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לִ- + Vokal ו.' },
            { id: 'sheela', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'שאלה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'אֵ', i2: '', r3: 'לָ', r4: '', s: 'ה' }, translit: 'sche’ela', meaning: 'Frage', model: 'Nomen קְטֵלָה', note: 'Wurzel + weibliche Endung -ָה.' },
            { id: 'sheelon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'שאלון', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'אֵ', i2: '', r3: 'ל', r4: '', s: 'וֹן' }, translit: 'sche’elon', meaning: 'Fragebogen, Umfrage, Testbogen', model: 'Nachsilbe -וֹן', note: 'Wurzel + die häufige Nachsilbe -וֹן (-on).' }
        ]
    },

    // === 5. ס-ג-ר (Закрывать, рамка, закрытый) — 5 слов ===
    {
        id: 'sgr', level: 1, letters: ['ס', 'ג', 'ר'], display: 'ס-ג-ר',
        meaning: 'Schließen, Verschluss, Rahmen', category: 'action',
        words: [
            { id: 'sagar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'סגר', nikkudParts: { p: '', r1: 'סָ', i1: '', r2: 'גַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'sagar', meaning: 'er schloss', model: 'Binjan Pa’al (Verg.)', note: 'Grundverb.' },
            { id: 'soger', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'סוגר', nikkudParts: { p: '', r1: 'ס', i1: 'וֹ', r2: 'גֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'soger', meaning: 'schließt (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'lisgor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לסגור', nikkudParts: { p: 'לִ', r1: 'סְ', i1: '', r2: 'גּ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'lisgor', meaning: 'schließen (Infinitiv)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לִ- + Einschub ו.' },
            { id: 'sagur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'סגור', nikkudParts: { p: '', r1: 'סָ', i1: '', r2: 'ג', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'sagur', meaning: 'geschlossen', model: 'Pa’ul (Passivpartizip)', note: 'Gegenteil von פָּתוּחַ (offen).' },
            { id: 'misgeret', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'מסגרת', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'גֶּ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'misgeret', meaning: 'Rahmen, Format, System', model: 'Mischkal מִקְטֶלֶת', note: 'Vorsilbe מִ- + Endung -ת.' }
        ]
    },

    // === 6. ע-ז-ר (Помогать, помощь, помощник) — 5 слов ===
    {
        id: 'ezr', level: 1, letters: ['ע', 'ז', 'ר'], display: 'ע-ז-ר',
        meaning: 'Hilfe, Unterstützung, Beistand', category: 'daily',
        words: [
            { id: 'azar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עזר', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'זַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'asar', meaning: 'er half', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'ozer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עוזר', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'זֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'oser', meaning: 'hilft / Helfer, Assistent', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'laazor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעזור', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ז', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'la’asor', meaning: 'helfen (Infinitiv)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לַ- + Einschub ו.' },
            { id: 'ezra', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עזרה', nikkudParts: { p: '', r1: 'עֶ', i1: '', r2: 'זְ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'esra', meaning: 'Hilfe (עֶזְרָה רִאשׁוֹנָה — Erste Hilfe)', model: 'Substantiv קֶטְלָה', note: 'Wurzel + Endung -ָה.' },
            { id: 'ozeret', prefix: '', infix1: 'ו', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'עוזרת', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'זֶ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'oseret', meaning: 'Helferin / Haushaltshilfe', model: 'Gegenwart, feminin -ת', note: 'Eingefügtes ו + weibliche Endung -ת.' }
        ]
    },

    // === 7. ג-ד-ל (Расти, большой, рост) — 5 слов ===
    {
        id: 'gdl', level: 1, letters: ['ג', 'ד', 'ל'], display: 'ג-ד-ל',
        meaning: 'Wachstum, Größe, Vergrößerung', category: 'nature',
        words: [
            { id: 'gadal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'גדל', nikkudParts: { p: '', r1: 'גָּ', i1: '', r2: 'דַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'gadal', meaning: 'er wuchs', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'gadol', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'גדול', nikkudParts: { p: '', r1: 'גָּ', i1: '', r2: 'ד', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'gadol', meaning: 'groß, bedeutend', model: 'Adjektiv קָטוֹל', note: 'Eingefügtes ו nach dem 2. Wurzelbuchstaben.' },
            { id: 'ligdol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לגדול', nikkudParts: { p: 'לִ', r1: 'גְ', i1: '', r2: 'דּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'ligdol', meaning: 'wachsen, aufwachsen (Infinitiv)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לִ- + Einschub ו.' },
            { id: 'godel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'גודל', nikkudParts: { p: '', r1: 'גּ', i1: 'וֹ', r2: 'דֶ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'godel', meaning: 'Größe, Ausmaß', model: 'Segolat-Substantiv קֹטֶל', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'lehagdil', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להגדיל', nikkudParts: { p: 'לְהַ', r1: 'גְ', i1: '', r2: 'דִּ', i2: 'י', r3: 'ל', r4: '', s: '' }, translit: 'lehagdil', meaning: 'vergrößern, skalieren (Inf.)', model: 'Infinitiv Hif’il (לְהַ-)', note: 'Zusammengesetzte Vorsilbe לה- + Einschub י.' }
        ]
    },

    // === 8. ק-נ-ה (Покупать, покупка, покупатель) — 5 слов ===
    {
        id: 'qnh', level: 2, gizra: '3. Buchstabe He (ל״ה)', letters: ['ק', 'נ', 'ה'], display: 'ק-נ-ה',
        meaning: 'Kauf, Erwerb, Einkaufen', category: 'daily',
        words: [
            { id: 'kana', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קנה', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'נָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'kana', meaning: 'er kaufte', model: 'Binjan Pa’al (Verg., ל״ה)', note: 'In der Vergangenheit bleibt der 3. Buchstabe ה erhalten.' },
            { id: 'kone', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'קונה', nikkudParts: { p: '', r1: 'ק', i1: 'וֹ', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'kone', meaning: 'kauft / Käufer', model: 'Binjan Pa’al (Präs., ל״ה)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'liknot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לקנות', nikkudParts: { p: 'לִ', r1: 'קְ', i1: '', r2: 'נ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'liknot', meaning: 'kaufen (Infinitiv)', model: 'Infinitiv auf -וֹת (ל״ה)', note: 'Der 3. Buchstabe ה fällt weg und wird durch die Endung -וֹת ersetzt.' },
            { id: 'kniya', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'קנייה', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'נִ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'knija', meaning: 'Kauf (Sg.)', model: 'Mischkal קְטִילָה (ל״ה)', note: 'Eingefügtes י + Endung -ָה, nachdem das 3. ה weggefallen ist.' },
            { id: 'kniyot', prefix: '', infix1: '', infix2: 'י', suffix: 'ות', dropped3: true, scheme: 'ktiva', plain: 'קניות', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'נִ', i2: 'יּ', r3: '', r4: '', s: 'וֹת' }, translit: 'knijot', meaning: 'Einkäufe, Shopping (Pl.)', model: 'Plural feminin -וֹת', note: 'Pluralendung -וֹת.' }
        ]
    },

    // === 9. מ-כ-ר (Продавать, продажа, знакомый) — 5 слов ===
    {
        id: 'mkr', level: 2, letters: ['מ', 'כ', 'ר'], display: 'מ-כ-ר',
        meaning: 'Verkauf, Handel', category: 'daily',
        words: [
            { id: 'makhar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'מכר', nikkudParts: { p: '', r1: 'מָ', i1: '', r2: 'כַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'machar', meaning: 'er verkaufte', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'mokher', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'מוכר', nikkudParts: { p: '', r1: 'מ', i1: 'וֹ', r2: 'כֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mocher', meaning: 'verkauft / Verkäufer', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'limkor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'למכור', nikkudParts: { p: 'לִ', r1: 'מְ', i1: '', r2: 'כּ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'limkor', meaning: 'verkaufen (Infinitiv)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לִ- + Einschub ו.' },
            { id: 'mekhira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'מכירה', nikkudParts: { p: '', r1: 'מְ', i1: '', r2: 'כִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'mechira', meaning: 'Verkauf, Ausverkauf', model: 'Mischkal קְטִילָה', note: 'Verbalsubstantiv mit eingefügtem י und Endung -ָה.' },
            { id: 'mimkar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'ממכר', nikkudParts: { p: 'מִ', r1: 'מְ', i1: '', r2: 'כָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mimkár', meaning: 'Verkauf, Ware zum Verkauf', model: 'Mischkal מִקְטָל', note: 'Präfix מִ- + Wurzel מ-כ-ר. Nicht verwechseln mit מֻכָּר (bekannt) — das ist die Wurzel נ-כ-ר.' },
        ]
    },

    // === 10. י-ש-ב (Сидеть, проживать, заседание, поселение) — 5 слов ===
    {
        id: 'yshv', level: 2, gizra: '1. Jud (נפ״יו)', letters: ['י', 'ש', 'ב'], display: 'י-ש-ב',
        meaning: 'Sitzen, Sitzung, Siedlung', category: 'daily',
        words: [
            { id: 'yashav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ישב', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'שַׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'jaschaw', meaning: 'er saß / wohnte', model: 'Binjan Pa’al (Verg.)', note: 'In der Vergangenheit bleibt der 1. Buchstabe י erhalten.' },
            { id: 'yoshev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יושב', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'joschew', meaning: 'sitzt (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'lashevet', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לשבת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'שֶׁ', i2: '', r3: 'בֶ', r4: '', s: 'ת' }, translit: 'laschewet', meaning: 'sitzen, sich setzen (Infinitiv)', model: 'Infinitiv der Wurzeln mit 1. Jud (נפ״יו)', note: 'Der 1. Buchstabe י fällt weg, am Ende kommt die Endung -ת dazu.' },
            { id: 'yeshiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'ישיבה', nikkudParts: { p: '', r1: 'יְ', i1: '', r2: 'שִׁ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'jeschiwa', meaning: 'Sitzung, Versammlung / Jeschiwa', model: 'Mischkal קְטִילָה', note: 'Einschub י + Endung -ָה.' },
            { id: 'moshav', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מושב', nikkudParts: { p: 'מ', r1: '', i1: 'וֹ', r2: 'שָׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'moschaw', meaning: 'Sitz, Sessel / Moschaw (Dorf)', model: 'Mischkal מוֹקְטָל (נפ״יו)', note: 'Vorsilbe מ- + eingefügtes ו nach dem weggefallenen 1. י.' }
        ]
    },

    // === 11. י-צ-א (Выходить, выход, результат, экспорт) — 5 слов ===
    {
        id: 'ytsa', level: 2, gizra: '1. Jud + 3. Alef (נפ״יו + ל״א)', letters: ['י', 'צ', 'א'], display: 'י-צ-א',
        meaning: 'Ausgang, Ergebnis, Ausgabe, Export', category: 'action',
        words: [
            { id: 'yatsa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'יצא', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'צָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'jaza', meaning: 'er ging hinaus', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'yotse', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יוצא', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'צֵ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'joze', meaning: 'geht hinaus (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'latset', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לצאת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'צֵ', i2: '', r3: 'א', r4: '', s: 'ת' }, translit: 'lazet', meaning: 'hinausgehen (Infinitiv)', model: 'Infinitiv der Wurzeln mit 1. Jud', note: 'Der 1. Buchstabe י fällt weg, am Ende kommt -ת dazu.' },
            { id: 'yetsia', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'יציאה', nikkudParts: { p: '', r1: 'יְ', i1: '', r2: 'צִ', i2: 'י', r3: 'אָ', r4: '', s: 'ה' }, translit: 'jezia', meaning: 'Ausgang (das Schild «Ausgang»)', model: 'Mischkal קְטִילָה', note: 'Einschub י + Endung -ָה.' },
            { id: 'totsaa', prefix: 'ת', infix1: 'ו', infix2: '', suffix: 'ה', dropped1: true, scheme: 'ktiva', plain: 'תוצאה', nikkudParts: { p: 'תּ', r1: '', i1: 'וֹ', r2: 'צָ', i2: '', r3: 'אָ', r4: '', s: 'ה' }, translit: 'toza’a', meaning: 'Ergebnis, Resultat, Spielstand', model: 'Mischkal תּוֹקְטָלָה (נפ״יו)', note: 'Vorsilbe ת- + eingefügtes ו + Endung -ָה.' }
        ]
    },

    // === 12. ר-א-ה (Видеть, взгляд, зеркало, интервью) — 5 слов ===
    {
        id: 'rah', level: 2, gizra: '3. Buchstabe He (ל״ה)', letters: ['ר', 'א', 'ה'], display: 'ר-א-ה',
        meaning: 'Sehen, Blick, Vorführung, Spiegel', category: 'nature',
        words: [
            { id: 'raa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ראה', nikkudParts: { p: '', r1: 'רָ', i1: '', r2: 'אָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'ra’a', meaning: 'er sah', model: 'Binjan Pa’al (Verg., ל״ה)', note: 'Reine Wurzel.' },
            { id: 'roe', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'רואה', nikkudParts: { p: '', r1: 'ר', i1: 'וֹ', r2: 'אֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'ro’e', meaning: 'sieht (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'lirot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לראות', nikkudParts: { p: 'לִ', r1: 'רְ', i1: '', r2: 'א', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'lir’ot', meaning: 'sehen, schauen (Infinitiv)', model: 'Infinitiv auf -וֹת (ל״ה)', note: 'Der 3. Buchstabe ה wird durch die Endung -וֹת ersetzt.' },
            { id: 'mare', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מראה', nikkudParts: { p: 'מַ', r1: 'רְ', i1: '', r2: 'אֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'mar’e', meaning: 'Aussehen, Anblick / Spiegel (mar’a)', model: 'Mischkal מַקְטֶה (ל״ה)', note: 'Vorsilbe מַ- + Wurzel.' },
            { id: 'reayon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'ראיון', nikkudParts: { p: '', r1: 'רֵ', i1: '', r2: 'אָ', i2: '', r3: 'י', r4: '', s: 'וֹן' }, translit: 're’ajon', meaning: 'Interview, Vorstellungsgespräch', model: 'Substantiv mit der Nachsilbe -וֹן', note: 'Im Stamm wird das Wurzel-ה vor -וֹן zu Jud.' }
        ]
    },

    // === 13. ב-נ-ה (Строить, здание, структура) — 5 слов ===
    {
        id: 'bnh', level: 2, gizra: '3. Buchstabe He (ל״ה)', letters: ['ב', 'נ', 'ה'], display: 'ב-נ-ה',
        meaning: 'Bauen, Gebäude, Konstruktion', category: 'daily',
        words: [
            { id: 'bana', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'בנה', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: 'נָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'bana', meaning: 'er baute', model: 'Binjan Pa’al (Verg., ל״ה)', note: 'Reine Wurzel.' },
            { id: 'bone', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'בונה', nikkudParts: { p: '', r1: 'בּ', i1: 'וֹ', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'bone', meaning: 'baut / Bauarbeiter', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'livnot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לבנות', nikkudParts: { p: 'לִ', r1: 'בְ', i1: '', r2: 'נ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'liwnot', meaning: 'bauen (Infinitiv)', model: 'Infinitiv auf -וֹת (ל״ה)', note: 'Der 3. Buchstabe ה fällt vor -וֹת weg.' },
            { id: 'binyan', prefix: '', infix1: '', infix2: '', suffix: 'ן', dropped3: true, scheme: 'paal_past', plain: 'בניין', nikkudParts: { p: '', r1: 'בִּ', i1: '', r2: 'נְ', i2: '', r3: 'יָ', r4: '', s: 'ן' }, translit: 'binjan', meaning: 'Gebäude / Verbstamm (Binjan)', model: 'Mischkal קִטְיָן (ל״ה)', note: 'Nachsilbe -ן (-an), dabei wird das 3. ה zu Jud.' },
            { id: 'mivne', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מבנה', nikkudParts: { p: 'מִ', r1: 'בְ', i1: '', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'miwne', meaning: 'Bauwerk, Struktur, Konstruktion', model: 'Mischkal מִקְטֶה (ל״ה)', note: 'Vorsilbe מִ- + Wurzel.' }
        ]
    },

    // === 14. ש-ל-ם (Платить, мир, целый, совершенный) — 5 слов ===
    {
        id: 'shlm', level: 2, letters: ['ש', 'ל', 'ם'], display: 'ש-ל-ם',
        meaning: 'Ganzheit, Frieden, Bezahlung, Vollkommenheit', category: 'daily',
        words: [
            { id: 'shalom', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שלום', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'ל', i2: 'וֹ', r3: 'ם', r4: '', s: '' }, translit: 'schalom', meaning: 'Frieden, Hallo, Wohlergehen', model: 'Substantiv קָטוֹל', note: 'Eingefügtes ו nach dem 2. Wurzelbuchstaben.' },
            { id: 'shalem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שלם', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'לֵ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'schalem', meaning: 'ganz, vollständig, unversehrt', model: 'Adjektiv קָטֵל', note: 'Daher der Begriff גִּזְרַת הַשְּׁלֵמִים («vollständige Wurzeln»).' },
            { id: 'leshalem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לשלם', nikkudParts: { p: 'לְ', r1: 'שַׁ', i1: '', r2: 'לֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'leschalem', meaning: 'bezahlen (Infinitiv Pi’el)', model: 'Infinitiv Pi’el', note: 'Vorsilbe לְ- + Wurzel.' },
            { id: 'tashlum', prefix: 'ת', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תשלום', nikkudParts: { p: 'תַּ', r1: 'שְׁ', i1: '', r2: 'ל', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'taschlum', meaning: 'Zahlung, Bezahlung', model: 'Mischkal תַּקְטוּל', note: 'Vorsilbe תַ- + eingefügtes וּ.' },
            { id: 'mushlam', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מושלם', nikkudParts: { p: 'מֻ', r1: 'שְׁ', i1: '', r2: 'לָ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'muschlam', meaning: 'ideal, vollkommen', model: 'Binyan Huf’al (Adjektiv)', note: 'Vorsilbe מ- + Wurzel.' }
        ]
    },

    // === 15. ב-ד-ק (Проверять, проверка, осмотр) — 5 слов ===
    {
        id: 'bdk', level: 2, letters: ['ב', 'ד', 'ק'], display: 'ב-ד-ק',
        meaning: 'Prüfung, Kontrolle, Inspektion', category: 'speech',
        words: [
            { id: 'badak', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'בדק', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: 'דַ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'badak', meaning: 'er prüfte', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'bodek', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'בודק', nikkudParts: { p: '', r1: 'בּ', i1: 'וֹ', r2: 'דֵ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'bodek', meaning: 'prüft / Prüfer, Tester', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'livdok', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לבדוק', nikkudParts: { p: 'לִ', r1: 'בְ', i1: '', r2: 'דּ', i2: 'וֹ', r3: 'ק', r4: '', s: '' }, translit: 'liwdok', meaning: 'prüfen, testen (Inf.)', model: 'Infinitiv Pa’al', note: 'Vorsilbe לִ- + Einschub ו.' },
            { id: 'bdika', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'בדיקה', nikkudParts: { p: '', r1: 'בְּ', i1: '', r2: 'דִ', i2: 'י', r3: 'קָ', r4: '', s: 'ה' }, translit: 'bdika', meaning: 'Prüfung, medizinische Untersuchung', model: 'Mischkal קְטִילָה', note: 'Einschub י + Endung -ָה.' },
            { id: 'mivdak', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מבדק', nikkudParts: { p: 'מִ', r1: 'בְ', i1: '', r2: 'דָּ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'miwdak', meaning: 'Test, Prüfung, Klassenarbeit', model: 'Mischkal מִקְטָל', note: 'Vorsilbe מִ- + Wurzel.' }
        ]
    },

    // === 16. י-ד-ע (Знать, наука, информация, объявление) — 5 слов ===
    {
        id: 'yda', level: 2, gizra: '1. Jud + 3. Ajin (נפ״יו)', letters: ['י', 'ד', 'ע'], display: 'י-ד-ע',
        meaning: 'Wissen, Wissenschaft, Information, Nachricht', category: 'speech',
        words: [
            { id: 'yada', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ידע', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'דַ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'jada', meaning: 'er wusste', model: 'Binjan Pa’al (Verg.)', note: 'Reine Wurzel.' },
            { id: 'yodea', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יודע', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'דֵ', i2: '', r3: 'עַ', r4: '', s: '' }, translit: 'jode’a', meaning: 'weiß (Gegenwart)', model: 'Binjan Pa’al (Präs.)', note: 'Einfügung ו nach dem 1. Buchstaben.' },
            { id: 'ladaat', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לדעת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'דַ', i2: '', r3: 'עַ', r4: '', s: 'ת' }, translit: 'lada’at', meaning: 'wissen (Infinitiv)', model: 'Infinitiv der Wurzeln mit 1. Jud (נפ״יו)', note: 'Der 1. Buchstabe י fällt weg, am Ende kommt -ת dazu.' },
            { id: 'mada', prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מדע', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'דָּ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'mada', meaning: 'Wissenschaft', model: 'Mischkal מַקְטָל (נפ״יו)', note: 'Die Vorsilbe מַ- verschluckt den 1. Buchstaben י.' },
            { id: 'hodaat', prefix: 'ה', infix1: 'ו', infix2: '', suffix: 'ה', dropped1: true, scheme: 'ktiva', plain: 'הודעה', nikkudParts: { p: 'ה', r1: '', i1: 'וֹ', r2: 'דָ', i2: '', r3: 'עָ', r4: '', s: 'ה' }, translit: 'hoda’a', meaning: 'Mitteilung, Benachrichtigung, Bekanntmachung', model: 'Verbalsubstantiv Hif’il (הוֹקְטָלָה)', note: 'Vorsilbe ה- + eingefügtes ו + Endung -ָה.' }
        ]
    },

    // === 17. ס-ד-ר (Упорядочивать, порядок, расписание, сериал) — 5 слов ===
    {
        id: 'sdr', level: 2, letters: ['ס', 'ד', 'ר'], display: 'ס-ד-ר',
        meaning: 'Ordnung, Organisation, Reihe, Ablauf', category: 'daily',
        words: [
            { id: 'seder', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'סדר', nikkudParts: { p: '', r1: 'סֵ', i1: '', r2: 'דֶ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'seder', meaning: 'Ordnung, Reihenfolge / Pessach-Seder', model: 'Segolat-Nomen קֶטֶל', note: 'Reine Wurzel.' },
            { id: 'lesader', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לסדר', nikkudParts: { p: 'לְ', r1: 'סַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'lesader', meaning: 'ordnen, einrichten (Inf.)', model: 'Infinitiv Pi’el', note: 'Vorsilbe לְ- + Wurzel.' },
            { id: 'mesudar', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מסודר', nikkudParts: { p: 'מְ', r1: 'ס', i1: 'וּ', r2: 'דָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mesudar', meaning: 'ordentlich, organisiert', model: 'Binyan Pu’al (Adjektiv)', note: 'Vorsilbe מְ- + Wurzel.' },
            { id: 'sidra', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'סדרה', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'דְ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'sidra', meaning: 'Reihe, Serie, Zyklus', model: 'Substantiv קִטְלָה', note: 'Wurzel + Endung -ָה.' },
            { id: 'misdar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מסדר', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'דָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'misdar', meaning: 'Aufstellung, Appell, Orden', model: 'Mischkal מִקְטָל', note: 'Vorsilbe מִ- + Wurzel.' }
        ]
    },

    // === 18. א-ר-ג-ן (Организовывать, организация — 4 буквы) — 4 слова ===
    {
        id: 'argn', level: 3, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['א', 'ר', 'ג', 'ן'], display: 'א-ר-ג-ן',
        meaning: 'Organisation, Einrichtung, Veranstaltung', category: 'daily',
        words: [
            { id: 'irgen', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ארגן', nikkudParts: { p: '', r1: 'אִ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ן', s: '' }, translit: 'irgen', meaning: 'er organisierte', model: 'Binjan Pi’el (4 Buchst.)', note: 'Vierbuchstabige Wurzel.' },
            { id: 'leargen', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לארגן', nikkudParts: { p: 'לְ', r1: 'אַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ן', s: '' }, translit: 'le’argen', meaning: 'organisieren (Infinitiv)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Präfix לְ- + die 4 Wurzelkonsonanten.' },
            { id: 'irgun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'ארגון', nikkudParts: { p: '', r1: 'אִ', i1: '', r2: 'רְ', i2: '', r3: 'גּ', r4: 'וּן', s: '' }, translit: 'irgun', meaning: 'Organisation (Einrichtung / Vorgang)', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Eingefügtes וּ zwischen dem 3. und 4. Wurzelkonsonanten.' },
            { id: 'meurgan', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מאורגן', nikkudParts: { p: 'מְ', r1: 'א', i1: 'וּ', r2: 'רְ', i2: '', r3: 'גָּ', r4: 'ן', s: '' }, translit: 'me’urgan', meaning: 'organisiert (Reise / Gruppe)', model: 'Binjan Pu’al (4 Buchstaben)', note: 'Vorsilbe מְ- vor den 4 Wurzelkonsonanten.' }
        ]
    },

    // === 19. ע-ד-כ-ן (Обновлять, апдейт, актуальный — 4 буквы) — 4 слова ===
    {
        id: 'adkn', level: 4, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['ע', 'ד', 'כ', 'ן'], display: 'ע-ד-כ-ן',
        meaning: 'Aktualisierung, Aktualität', category: 'speech',
        words: [
            { id: 'idken', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עדכן', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'דְ', i2: '', r3: 'כֵּ', r4: 'ן', s: '' }, translit: 'idken', meaning: 'er aktualisierte (die Information)', model: 'Binjan Pi’el (4 Buchst.)', note: 'Eine abgeleitete 4-buchstabige Wurzel aus der Abkürzung עַד כָּאן («bis hierher»).' },
            { id: 'leadken', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לעדכן', nikkudParts: { p: 'לְ', r1: 'עַ', i1: '', r2: 'דְ', i2: '', r3: 'כֵּ', r4: 'ן', s: '' }, translit: 'le’adken', meaning: 'aktualisieren, auf dem Laufenden halten (Inf.)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Vorsilbe לְ- + die 4 Wurzelbuchstaben.' },
            { id: 'idkun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'עדכון', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'דְ', i2: '', r3: 'כּ', r4: 'וּן', s: '' }, translit: 'idkun', meaning: 'Update, Aktualisierung, Nachrichtenüberblick', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Einfügung וּ zwischen dem 3. und 4. Konsonanten.' },
            { id: 'meudkan', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מעודכן', nikkudParts: { p: 'מְ', r1: 'ע', i1: 'וּ', r2: 'דְ', i2: '', r3: 'כָּ', r4: 'ן', s: '' }, translit: 'me’udkan', meaning: 'aktualisiert, aktuell', model: 'Binjan Pu’al (4 Buchstaben)', note: 'Vorsilbe מְ- vor den 4 Wurzelkonsonanten.' }
        ]
    },

    // === 20. ש-ד-ר-ג (Апгрейдить, улучшать версию — 4 буквы) — 4 слова ===
    {
        id: 'shdrg', level: 4, gizra: 'Vierbuchstabige Wurzel (מרובעים)', letters: ['ש', 'ד', 'ר', 'ג'], display: 'ש-ד-ר-ג',
        meaning: 'Modernisierung, Upgrade, Höherstufung', category: 'speech',
        words: [
            { id: 'shidreg', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שדרג', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'דְ', i2: '', r3: 'רֵ', r4: 'ג', s: '' }, translit: 'schidreg', meaning: 'er verbesserte / rüstete auf', model: 'Binjan Pi’el (4 Buchst.)', note: '4-buchstabige Wurzel (ש + דרג «Stufe / Rang» verschmolzen).' },
            { id: 'leshadreg', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לשדרג', nikkudParts: { p: 'לְ', r1: 'שַׁ', i1: '', r2: 'דְ', i2: '', r3: 'רֵ', r4: 'ג', s: '' }, translit: 'leschadreg', meaning: 'modernisieren, verbessern (Inf.)', model: 'Infinitiv Pi’el (4 Buchst.)', note: 'Vorsilbe לְ- + die 4 Wurzelbuchstaben.' },
            { id: 'shidrug', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'שדרוג', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'דְ', i2: '', r3: 'ר', r4: 'וּג', s: '' }, translit: 'schidrug', meaning: 'Upgrade, Modernisierung, Verbesserung', model: 'Mischkal קִטּוּל (4 Buchst.)', note: 'Eingefügtes וּ zwischen dem 3. und 4. Wurzelkonsonanten.' },
            { id: 'meshudrag', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'משודרג', nikkudParts: { p: 'מְ', r1: 'שׁ', i1: 'וּ', r2: 'דְ', i2: '', r3: 'רָ', r4: 'ג', s: '' }, translit: 'meschudrag', meaning: 'verbessert, aufgerüstete Version', model: 'Binjan Pu’al (4 Buchstaben)', note: 'Vorsilbe מְ- + die 4 Wurzelbuchstaben.' }
        ]
    }
        ];


const HUNDRED_ROOTS = [
            { letters: ['כ','ת','ב'], meaning: 'Schreiben, Text', ex: 'כָּתַב, כְּתוֹבֶת, מִכְתָּב', cat: 'speech', level: 1, detailedId: 'ktv' },
            { letters: ['ל','מ','ד'], meaning: 'Lernen, lehren', ex: 'לָמַד, תַּלְמִיד, לִימּוּדִים', cat: 'speech', level: 1, detailedId: 'lmd' },
            { letters: ['ש','מ','ר'], meaning: 'Bewachen, bewahren', ex: 'שָׁמַר, שׁוֹמֵר, שְׁמִירָה', cat: 'action', level: 1, detailedId: 'shmr' },
            { letters: ['פ','ת','ח'], meaning: 'Öffnen, Anfang', ex: 'פָּתַח, מַפְתֵּחַ, פָּתוּחַ', cat: 'action', level: 1, detailedId: 'ptkh' },
            { letters: ['א','כ','ל'], meaning: 'Essen, Speise', ex: 'אָכַל, אוֹכֶל, אֲכִילָה', cat: 'daily', level: 1, detailedId: 'akl' },
            { letters: ['ס','פ','ר'], meaning: 'Zählen, erzählen, Buch', ex: 'סֵפֶר, מִסְפָּר, סִפְרִיָּה', cat: 'speech', level: 2, detailedId: 'spr' },
            { letters: ['ח','ש','ב'], meaning: 'Denken, Computer, Rechner', ex: 'חָשַׁב, מַחְשֵׁב, מַחְשְׁבוֹן', cat: 'speech', level: 2, detailedId: 'khshv' },
            { letters: ['כ','ו','ן'], meaning: 'Genauigkeit, Maschine, Programm (ע״ו)', ex: 'נָכוֹן, מְכוֹנִית, תּוֹכְנִית', cat: 'daily', level: 2, detailedId: 'kwn' },
            { letters: ['ע','ב','ר'], meaning: 'Hinübergehen, Vergangenheit, Hebräisch', ex: 'עָבַר, עִבְרִית, מַעֲבָר', cat: 'speech', level: 2, detailedId: 'evr' },
            { letters: ['ק','ו','ם'], meaning: 'Aufstehen, Ort (ע״ו)', ex: 'קָם, לָקוּם, מָקוֹם', cat: 'action', level: 2, detailedId: 'qwm' },
            { letters: ['ק','ד','ם'], meaning: 'Vorankommen, Fortschritt, vorwärts', ex: 'הִתְקַדֵּם, לְהִתְקַדֵּם, קָדִימָה', cat: 'nature', level: 3, detailedId: 'qdm' },
            { letters: ['ת','ר','ג','ם'], meaning: 'Übersetzung, übersetzen (4 Buchstaben)', ex: 'תִּרְגֵּם, לְתַרְגֵּם, תַּרְגּוּם', cat: 'speech', level: 3, detailedId: 'trgm', isQuad: true },
            { letters: ['ט','ל','פ','ן'], meaning: 'Telefon, anrufen (4 Buchstaben)', ex: 'טִלְפֵּן, לְטַלְפֵּן, טֶלֶפוֹן', cat: 'daily', level: 3, detailedId: 'tlpn', isQuad: true },
            { letters: ['נ','פ','ל'], meaning: 'Fallen, Wasserfall (חפ״ן)', ex: 'נָפַל, יִפּוֹל, מַפָּל', cat: 'action', level: 3, detailedId: 'npl' },
            { letters: ['ע','ש','ה'], meaning: 'Tun, Tat, praktisch (ל״ה)', ex: 'עָשָׂה, לַעֲשׂוֹת, מַעֲשִׂי', cat: 'action', level: 3, detailedId: 'ash' },
            { letters: ['מ','ח','ש','ב'], meaning: 'Computerisierung (4 Buchstaben)', ex: 'מִחְשׁוּב, לְמַחְשֵׁב, מְמֻחְשָׁב', cat: 'speech', level: 4, detailedId: 'mkhshv', isQuad: true },
            { letters: ['ש','מ','ש'], meaning: 'Benutzen, Benutzer', ex: 'הִשְׁתַּמֵּשׁ, מִשְׁתַּמֵּשׁ, שִׁימּוּשׁ', cat: 'action', level: 4, detailedId: 'shmsh' },
            { letters: ['ב','ו','א'], meaning: 'Kommen, eintreten (ע״ו)', ex: 'בָּא, לָבוֹא, מָבוֹא', cat: 'action', level: 4, detailedId: 'bwa' },
            // Остальные корни
            { letters: ['פ','ר','ס','ם'], meaning: 'Veröffentlichen, Werbung (4 Buchstaben)', ex: 'פִּרְסֵם, לְפַרְסֵם, פִּרְסוּם', cat: 'speech', level: 3, isQuad: true, detailedId: 'prsm' },
            { letters: ['א','ר','ג','ן'], meaning: 'Organisieren, Organisation (4 Buchstaben)', ex: 'אִרְגֵּן, לְאַרְגֵּן, אִרְגּוּן', cat: 'daily', level: 3, isQuad: true, detailedId: 'argn' },
            { letters: ['ע','ד','כ','ן'], meaning: 'Daten aktualisieren, Update (4 Buchstaben)', ex: 'עִדְכֵּן, לְעַדְכֵּן, עִדְכּוּן', cat: 'speech', level: 4, isQuad: true, detailedId: 'adkn' },
            { letters: ['ק','נ','ה'], meaning: 'Kaufen, Kauf', ex: 'קָנָה, קוֹנֶה, קְנִיּוֹת', cat: 'daily', level: 2, detailedId: 'qnh' },
            { letters: ['מ','כ','ר'], meaning: 'Verkaufen, Verkauf', ex: 'מָכַר, מוֹכֵר, מְכִירָה', cat: 'daily', level: 2, detailedId: 'mkr' },
            { letters: ['נ','כ','ר'], meaning: 'Erkennen, bekannt, fremd', ex: 'הִכִּיר, מֻכָּר, נָכְרִי', cat: 'speech', level: 2 },
            { letters: ['ד','ב','ר'], meaning: 'Sprechen, Sache, Wort', ex: 'דִּבֵּר, מְדַבֵּר, דָּבָר', cat: 'speech', level: 2, detailedId: 'dbr' },
            { letters: ['ל','ב','ש'], meaning: 'Sich anziehen, Kleidung', ex: 'לָבַשׁ, מַלְבּוּשׁ, לְבוּשׁ', cat: 'daily', level: 2 },
            { letters: ['ה','ל','ך'], meaning: 'Gehen, laufen', ex: 'הָלַךְ, הֲלִיכָה, מַהֲלָךְ', cat: 'action', level: 1, detailedId: 'hlk' },
            { letters: ['י','צ','א'], meaning: 'Hinausgehen, Ergebnis', ex: 'יָצָא, יְצִיאָה, תּוֹצָאָה', cat: 'action', level: 2, detailedId: 'ytsa' },
            { letters: ['י','ש','ב'], meaning: 'Sitzen, wohnen', ex: 'יָשַׁב, לָשֶׁבֶת, מוֹשָׁב', cat: 'daily', level: 2, detailedId: 'yshv' },
            { letters: ['ע','מ','ד'], meaning: 'Stehen, Position', ex: 'עָמַד, עֶמְדָּה, מַעֲמָד', cat: 'action', level: 2 },
            { letters: ['א','מ','ר'], meaning: 'Sagen, Aussage', ex: 'אָמַר, אֲמִירָה, מַאֲמָר', cat: 'speech', level: 1, detailedId: 'amr' },
            { letters: ['ש','מ','ע'], meaning: 'Hören, zuhören', ex: 'שָׁמַע, שְׁמוּעָה, מִשְׁמַעַת', cat: 'speech', level: 1, detailedId: 'shma' },
            { letters: ['ר','א','ה'], meaning: 'Sehen, Blick', ex: 'רָאָה, מַרְאֶה, רְאִיָּה', cat: 'nature', level: 2, detailedId: 'rah' },
            { letters: ['י','ד','ע'], meaning: 'Wissen, Wissenschaft', ex: 'יָדַע, מַדָּע, יְדִיעָה', cat: 'speech', level: 2, detailedId: 'yda' },
            { letters: ['א','ה','ב'], meaning: 'Lieben, Liebe', ex: 'אָהַב, אַהֲבָה, אָהוּב', cat: 'daily', level: 1 },
            { letters: ['ר','צ','ה'], meaning: 'Wollen, Wunsch', ex: 'רָצָה, רָצוֹן, מְרוּצֶה', cat: 'daily', level: 1 },
            { letters: ['י','כ','ל'], meaning: 'Können, Fähigkeit', ex: 'יָכוֹל, יְכוֹלֶת', cat: 'nature', level: 2 },
            { letters: ['צ','ר','ך'], meaning: 'Brauchen, Bedarf', ex: 'צָרִיךְ, צוֹרֶךְ, מִצְרָךְ', cat: 'daily', level: 2 },
            { letters: ['נ','ת','ן'], meaning: 'Geben, Geschenk', ex: 'נָתַן, מַתָּנָה, נְתִינָה', cat: 'action', level: 3, detailedId: 'ntn' },
            { letters: ['ל','ק','ח'], meaning: 'Nehmen, Kunde', ex: 'לָקַח, לָקוֹחַ, לְקִיחָה', cat: 'action', level: 2 },
            { letters: ['ע','ב','ד'], meaning: 'Arbeiten, Arbeit', ex: 'עָבַד, עֲבוֹדָה, מַעֲבָדָה', cat: 'daily', level: 2, detailedId: 'avd' },
            { letters: ['ש','ת','ה'], meaning: 'Trinken, Getränk, Festmahl', ex: 'שָׁתָה, שְׁתִיָּה, מִשְׁתֶּה', cat: 'daily', level: 1 },
            { letters: ['ש','ל','ם'], meaning: 'Bezahlen, Frieden, ganz', ex: 'שִׁלֵּם, שָׁלוֹם, תַּשְׁלוּם', cat: 'daily', level: 2, detailedId: 'shlm' },
            { letters: ['ג','ד','ל'], meaning: 'Wachsen, groß', ex: 'גָּדַל, גָּדוֹל, גּוֹדֶל', cat: 'nature', level: 1, detailedId: 'gdl' },
            { letters: ['ק','ט','ן'], meaning: 'Kleiner werden, klein', ex: 'קָטָן, קַטְנוּת, הַקְטָנָה', cat: 'nature', level: 1 },
            { letters: ['ח','ד','ש'], meaning: 'Erneuern, neu, Monat', ex: 'חָדָשׁ, חוֹדֶשׁ, חִדּוּשׁ', cat: 'nature', level: 2 },
            { letters: ['י','ש','ן'], meaning: 'Schlafen / alt', ex: 'יָשֵׁן, שֵׁנָה, יָשָׁן', cat: 'daily', level: 1 },
            { letters: ['ש','ו','ב'], meaning: 'Zurückkehren, Antwort', ex: 'שָׁב, תְּשׁוּבָה, שִׁיבָה', cat: 'action', level: 2 },
            { letters: ['ש','א','ל'], meaning: 'Fragen, Frage', ex: 'שָׁאַל, שְׁאֵלָה, מִשְׁאָל', cat: 'speech', level: 1, detailedId: 'shal' },
            { letters: ['ע','נ','ה'], meaning: 'Antworten, Antwort', ex: 'עָנָה, מַעֲנֶה, עוֹנֶה', cat: 'speech', level: 2 },
            { letters: ['ק','ר','א'], meaning: 'Lesen, rufen', ex: 'קָרָא, קְרִיאָה, מִקְרָא', cat: 'speech', level: 1, detailedId: 'qra' },
            { letters: ['ס','ג','ר'], meaning: 'Schließen, Rahmen', ex: 'סָגַר, סָגוּר, מִסְגֶּרֶת', cat: 'action', level: 1, detailedId: 'sgr' },
            { letters: ['ב','נ','ה'], meaning: 'Bauen, Gebäude', ex: 'בָּנָה, בִּנְיָן, מִבְנֶה', cat: 'daily', level: 2, detailedId: 'bnh' },
            { letters: ['ג','ו','ר'], meaning: 'Wohnen, leben', ex: 'גָּר, מְגוּרִים, מָגוֹר', cat: 'daily', level: 1 },
            { letters: ['נ','ס','ע'], meaning: 'Fahren, Reise', ex: 'נָסַע, נְסִיעָה, מַסָּע', cat: 'action', level: 1 },
            { letters: ['ט','ו','ס'], meaning: 'Fliegen, Flugzeug', ex: 'טָס, מָטוֹס, טִיסָה', cat: 'action', level: 2 },
            { letters: ['ר','ו','ץ'], meaning: 'Laufen, Lauf', ex: 'רָץ, רִיצָה, מֵרוֹץ', cat: 'action', level: 1 },
            { letters: ['ש','ח','ק'], meaning: 'Spielen, Spiel', ex: 'שִׂיחֵק, מִשְׂחָק, שַׂחְקָן', cat: 'daily', level: 2 },
            { letters: ['ש','י','ר'], meaning: 'Singen, Lied', ex: 'שָׁר, שִׁיר, שִׁירָה', cat: 'daily', level: 1 },
            { letters: ['ר','ק','ד'], meaning: 'Tanzen, Tanz', ex: 'רָקַד, רִקּוּד, רַקְדָן', cat: 'daily', level: 2 },
            { letters: ['צ','ח','ק'], meaning: 'Lachen, Gelächter', ex: 'צָחַק, צְחוֹק, מַצְחִיק', cat: 'daily', level: 2 },
            { letters: ['ב','כ','ה'], meaning: 'Weinen, Weinen', ex: 'בָּכָה, בְּכִי, בְּכִיָּה', cat: 'daily', level: 2 },
            { letters: ['ש','מ','ח'], meaning: 'Sich freuen, Freude', ex: 'שָׂמַח, שִׂמְחָה, שָׂמֵחַ', cat: 'daily', level: 1 },
            { letters: ['פ','ח','ד'], meaning: 'Sich fürchten, Angst', ex: 'פָּחַד, פַּחַד, מַפְחִיד', cat: 'daily', level: 2 },
            { letters: ['ב','ט','ח'], meaning: 'Vertrauen, Sicherheit', ex: 'בָּטַח, בִּטָּחוֹן, בָּטוּחַ', cat: 'daily', level: 3 },
            { letters: ['ע','ז','ר'], meaning: 'Helfen, Hilfe', ex: 'עָזַר, עֶזְרָה, עוֹזֵר', cat: 'daily', level: 1, detailedId: 'ezr' },
            { letters: ['ש','ל','ח'], meaning: 'Schicken, Paket', ex: 'שָׁלַח, מִשְׁלוֹחַ, שָׁלִיחַ', cat: 'action', level: 2 },
            { letters: ['ק','ב','ל'], meaning: 'Empfangen, Empfang', ex: 'קִבֵּל, קַבָּלָה, מַקְבִּיל', cat: 'action', level: 2 },
            { letters: ['ח','כ','ה'], meaning: 'Warten, Erwartung', ex: 'חִכָּה, חִכּוּי', cat: 'nature', level: 2 },
            { letters: ['מ','צ','א'], meaning: 'Finden, Erfindung', ex: 'מָצָא, מְצִיאָה, הַמְצָאָה', cat: 'action', level: 3 },
            { letters: ['א','ב','ד'], meaning: 'Verlieren, Verlust', ex: 'אָבַד, אֲבֵדָה, אָבְדָן', cat: 'action', level: 3 },
            { letters: ['ח','פ','ש'], meaning: 'Suchen, Suche', ex: 'חִפֵּשׂ, חִיפּוּשׂ', cat: 'action', level: 2 },
            { letters: ['ב','ק','ש'], meaning: 'Bitten, Bitte', ex: 'בִּקֵּשׁ, בַּקָּשָׁה, מְבֻקָּשׁ', cat: 'speech', level: 2 },
            { letters: ['ז','כ','ר'], meaning: 'Sich erinnern, Gedächtnis', ex: 'זָכַר, זִיכָּרוֹן, מַזְכִּירָה', cat: 'speech', level: 3 },
            { letters: ['ש','כ','ח'], meaning: 'Vergessen, Vergesslichkeit', ex: 'שָׁכַח, שִׁכְחָה, שַׁכְחָן', cat: 'speech', level: 2 },
            { letters: ['ב','י','ן'], meaning: 'Verstehen, Verstand', ex: 'הֵבִין, הֲבָנָה, בִּינָה', cat: 'speech', level: 3 },
            { letters: ['ש','י','ח'], meaning: 'Sich unterhalten, Gespräch, Strauch', ex: 'שׂוֹחֵחַ, שִׂיחָה, שִׂיחַ', cat: 'speech', level: 2 },
            { letters: ['ס','ב','ר'], meaning: 'Erklären, Meinung', ex: 'הִסְבִּיר, הֶסְבֵּר, סְבָרָה', cat: 'speech', level: 3, detailedId: 'sbr' },
            { letters: ['ח','ל','ט'], meaning: 'Entscheiden, Entscheidung', ex: 'הֶחְלִיט, הַחְלָטָה, מֻחְלָט', cat: 'speech', level: 3 },
            { letters: ['ב','ח','ר'], meaning: 'Wählen, Wahlen', ex: 'בָּחַר, בְּחִירָה, בְּחִירוֹת', cat: 'daily', level: 2 },
            { letters: ['נ','ס','ה'], meaning: 'Versuchen, Erfahrung', ex: 'נִסָּה, נִסָּיוֹן, מְנוּסֶה', cat: 'action', level: 3 },
            { letters: ['צ','ל','ח'], meaning: 'Erfolg haben, Erfolg', ex: 'הִצְלִיחַ, הַצְלָחָה, מֻצְלָח', cat: 'daily', level: 3, detailedId: 'tslkh' },
            { letters: ['כ','ש','ל'], meaning: 'Stolpern, Misserfolg', ex: 'נִכְשַׁל, כִּישָּׁלוֹן, מִכְשׁוֹל', cat: 'action', level: 4 },
            { letters: ['ח','ל','ל'], meaning: 'Anfangen / Raum', ex: 'הֵחֵל, הַתְחָלָה, חָלָל', cat: 'nature', level: 3 },
            { letters: ['ג','מ','ר'], meaning: 'Beenden, Finale', ex: 'גָּמַר, גְּמָר, מוּגְמָר', cat: 'nature', level: 2 },
            { letters: ['ס','י','ם'], meaning: 'Abschließen, Ende', ex: 'סִיֵּם, סִיּוּם', cat: 'nature', level: 2 },
            { letters: ['מ','ש','ך'], meaning: 'Ziehen, Fortsetzung', ex: 'מָשַׁךְ, הֶמְשֵׁךְ, מְשִׁיכָה', cat: 'action', level: 3 },
            { letters: ['ע','צ','ר'], meaning: 'Anhalten, Haltestelle', ex: 'עָצַר, עֲצִירָה, מַעְצוֹר', cat: 'action', level: 2 },
            { letters: ['מ','ה','ר'], meaning: 'Sich beeilen, Schnelligkeit', ex: 'מִהֵר, מָהִיר, מְהִירוּת', cat: 'nature', level: 2 },
            { letters: ['א','ח','ר'], meaning: 'Sich verspäten, anderer', ex: 'אֵחֵר, אַחֵר, אִחוּר', cat: 'nature', level: 2 },
            { letters: ['ע','ל','ה'], meaning: 'Hinaufgehen, Alija, Aufzug', ex: 'עָלָה, עֲלִיָּה, מַעֲלִית', cat: 'action', level: 2 },
            { letters: ['י','ר','ד'], meaning: 'Hinuntergehen, Abstieg', ex: 'יָרַד, יְרִידָה, מוֹרָד', cat: 'action', level: 2 },
            { letters: ['כ','נ','ס'], meaning: 'Eintreten, Eingang', ex: 'נִכְנַס, כְּנִיסָה, כֶּנֶס', cat: 'action', level: 3, detailedId: 'kns' },
            { letters: ['ש','ב','ר'], meaning: 'Brechen, Bruch', ex: 'שָׁבַר, שֶׁבֶר, מַשְׁבֵּר', cat: 'action', level: 3 },
            { letters: ['ת','ק','ן'], meaning: 'Reparieren, Norm', ex: 'תִּקֵּן, תִּקּוּן, תַּקָּנָה', cat: 'daily', level: 3 },
            { letters: ['נ','ק','ה'], meaning: 'Putzen, sauber', ex: 'נִקָּה, נָקִי, נִקָּיוֹן', cat: 'daily', level: 2 },
            { letters: ['ב','ש','ל'], meaning: 'Kochen, Zubereitung', ex: 'בִּשֵּׁל, בִּשּׁוּל, מְבֻשָּׁל', cat: 'daily', level: 2 },
            { letters: ['ר','ח','ץ'], meaning: 'Sich waschen, Baden', ex: 'רָחַץ, רְחִיצָה, מִרְחָץ', cat: 'daily', level: 2 },
            { letters: ['ח','ל','ה'], meaning: 'Krank sein, Krankheit', ex: 'חָלָה, חוֹלֶה, מַחֲלָה', cat: 'daily', level: 2 },
            { letters: ['ר','פ','א'], meaning: 'Heilen, Arzt', ex: 'רִפֵּא, רוֹפֵא, רְפוּאָה', cat: 'daily', level: 2 },
            { letters: ['ח','י','ה'], meaning: 'Leben, Leben', ex: 'חַי, חַיִּים, חַיָּה', cat: 'nature', level: 2 },
            { letters: ['מ','ו','ת'], meaning: 'Sterben, Tod', ex: 'מֵת, מָוֶת, תְּמוּתָה', cat: 'nature', level: 3 },
            { letters: ['י','ל','ד'], meaning: 'Gebären, Kind', ex: 'יָלַד, יֶלֶד, מוֹלֶדֶת', cat: 'daily', level: 2 },
            { letters: ['ב','י','ת'], meaning: 'Haus, nach Hause, häuslich', ex: 'בַּיִת, הַבַּיְתָה, בֵּיתִי', cat: 'daily', level: 2 },
            { letters: ['י','מ','ן'], meaning: 'Recht, nach rechts', ex: 'יָמִין, יָמִינָה, יְמָנִי', cat: 'nature', level: 2 },
            { letters: ['ע','ת','ן'], meaning: 'Zeitung, Journalist', ex: 'עִתּוֹן, עִתּוֹנַאי, עִתּוֹנוּת', cat: 'speech', level: 3 },
            { letters: ['מ','ש','ל'], meaning: 'Regieren, Regierung', ex: 'מָשַׁל, מֶמְשָׁלָה, מָשָׁל', cat: 'daily', level: 4 },
// === СЛЕДУЮЩИЕ 100+ ЧАСТОТНЫХ КОРНЕЙ (УРОВЕНЬ 2 ТРЕНАЖЁРА) ===
            { letters: ['ט','פ','ס','ר'], meaning: 'Formalitäten erledigen, Bürokratie (4 Buchstaben)', ex: 'טִפְסֵר, לְטַפְסֵר', cat: 'daily', level: 4, isQuad: true },
            { letters: ['מ','ס','פ','ר'], meaning: 'Nummerieren, Nummerierung (4 Buchstaben)', ex: 'מִסְפֵּר, לְמַסְפֵּר, מִסְפּוּר', cat: 'speech', level: 3, isQuad: true },
            { letters: ['כ','פ','ת','ר'], meaning: 'Zuknöpfen, Knopf (4 Buchstaben)', ex: 'כַּפְתּוֹר, לְכַפְתֵּר', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ת','ח','ז','ק'], meaning: 'Warten, Wartung (4 Buchstaben)', ex: 'תִּחְזֵק, לְתַחְזֵק, תַּחְזוּקָה', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ש','כ','פ','ל'], meaning: 'Duplizieren, Kopie (4 Buchstaben)', ex: 'שִׁכְפֵּל, לְשַׁכְפֵּל, שִׁכְפּוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','א','ר','ך'], meaning: 'Datieren, Datum (4 Buchstaben)', ex: 'תַּאֲרִיךְ, לְתַאֲרֵךְ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ב','ז','ב','ז'], meaning: 'Verschwenden, Verschwendung (4 Buchstaben)', ex: 'בִּזְבֵּז, לְבַזְבֵּז, בִּזְבּוּז', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ב','ל','ב','ל'], meaning: 'Verwechseln, Durcheinander (4 Buchstaben)', ex: 'בִּלְבֵּל, לְבַלְבֵּל, בִּלְבּוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','ל','צ','ל'], meaning: 'Anrufen, Anruf (4 Buchstaben)', ex: 'צִלְצֵל, לְצַלְצֵל, צִלְצוּל', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','ח','ר','ר'], meaning: 'Befreien, Befreiung (4 Buchstaben)', ex: 'שִׁחְרֵר, לְשַׁחְרֵר, שִׁחְרוּר', cat: 'action', level: 3, isQuad: true },
            { letters: ['ת','כ','נ','ן'], meaning: 'Planen, Planung (4 Buchstaben)', ex: 'תִּכְנֵן, לְתַכְנֵן, תִּכְנוּן', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','כ','נ','ת'], meaning: 'Programmieren, Programmierer (4 Buchstaben)', ex: 'תִּכְנֵת, לְתַכְנֵת, מְתַכְנֵת', cat: 'speech', level: 3, isQuad: true, detailedId: 'tkhn' },
            { letters: ['ח','ק','ר'], meaning: 'Forschen, Forschung, Wissenschaftler', ex: 'חָקַר, מֶחְקָר, חוֹקֵר', cat: 'speech', level: 3 },
            { letters: ['ב','ד','ק'], meaning: 'Prüfen, Prüfung', ex: 'בָּדַק, בְּדִיקָה, מִבְדָּק', cat: 'speech', level: 2, detailedId: 'bdk' },
            { letters: ['נ','ת','ח'], meaning: 'Analysieren, operieren, Analyse', ex: 'נִתֵּחַ, נִיתּוּחַ, מְנַתֵּחַ', cat: 'speech', level: 3 },
            { letters: ['פ','ת','ר'], meaning: 'Eine Aufgabe lösen, Lösung', ex: 'פָּתַר, פִּתְרוֹן, פָּתוּר', cat: 'speech', level: 2 },
            { letters: ['י','כ','ח'], meaning: 'Beweisen, Beweis', ex: 'הוֹכִיחַ, הוֹכָחָה', cat: 'speech', level: 3 },
            { letters: ['ט','ע','ן'], meaning: 'Behaupten, aufladen, Argument', ex: 'טָעַן, טַעֲנָה, מִטְעָן', cat: 'speech', level: 3 },
            { letters: ['ס','כ','ם'], meaning: 'Zustimmen, zusammenfassen, Summe', ex: 'הִסְכִּים, הַסְכָּמָה, סַכּוּם', cat: 'speech', level: 2 },
            { letters: ['ק','ש','ר'], meaning: 'Verbinden, Verbindung, Kontakt', ex: 'קָשַׁר, קֶשֶׁר, תִּקְשׁוֹרֶת', cat: 'speech', level: 2 },
            { letters: ['ב','ט','א'], meaning: 'Ausdrücken, Aussprache, Ausdruck', ex: 'בִּטֵּא, בִּיטּוּי, מִבְטָא', cat: 'speech', level: 3 },
            { letters: ['צ','י','ן'], meaning: 'Markieren, Note, ausgezeichnet', ex: 'צִיֵּן, צִיּוּן, מְצוּיָּן', cat: 'speech', level: 2 },
            { letters: ['ב','ח','ן'], meaning: 'Unterscheiden, prüfen, Test', ex: 'בָּחַן, מִבְחָן, בְּחִינָה', cat: 'speech', level: 2 },
            { letters: ['ת','א','ר'], meaning: 'Beschreiben, Grad, Beschreibung', ex: 'תֵּאֵר, תֵּאוּר, תּוֹאַר', cat: 'speech', level: 2 },
            { letters: ['י','צ','ג'], meaning: 'Darstellen, Ausstellung, Vertreter', ex: 'הִצִּיג, תַּצּוּגָה, נָצִיג', cat: 'speech', level: 3 },
            { letters: ['ע','ר','ך'], meaning: 'Bewerten, redigieren, Wert', ex: 'עָרַךְ, עֵרֶךְ, מַעֲרֶכֶת', cat: 'speech', level: 3 },
            { letters: ['ש','ע','ר'], meaning: 'Vermuten, Tor, Kurs / Preis', ex: 'שִׁעֵר, הַשְׁעָרָה, שַׁעַר', cat: 'speech', level: 3 },
            { letters: ['ח','ד','ד'], meaning: 'Präzisieren, schärfen, scharf', ex: 'חִדֵּד, חַד, חִידּוּד', cat: 'speech', level: 4 },
            { letters: ['נ','מ','ק'], meaning: 'Argumentieren, Begründung', ex: 'נִמֵּק, נִימּוּק, מְנוּמָּק', cat: 'speech', level: 4 },
            { letters: ['צ','ט','ט'], meaning: 'Zitieren, Zitat', ex: 'צִטֵּט, צִיטּוּט', cat: 'speech', level: 3 },
            { letters: ['ת','ק','ש','ר'], meaning: 'Kommunizieren, Medien (4 Buchstaben)', ex: 'תִּקְשֵׁר, לְתַקְשֵׁר, תִּקְשׁוֹרֶת', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ד','ח','ף'], meaning: 'Schieben, dringend, Impuls', ex: 'דָּחַף, דָּחוּף, דְּחִיפָה', cat: 'action', level: 2 },
            { letters: ['ז','ר','ק'], meaning: 'Werfen, Injektion, Wurf', ex: 'זָרַק, זְרִיקָה', cat: 'action', level: 2 },
            { letters: ['ת','פ','ס'], meaning: 'Fangen, Platz einnehmen, Wahrnehmung', ex: 'תָּפַס, תְּפִיסָה, תָּפוּס', cat: 'action', level: 2 },
            { letters: ['ה','פ','ך'], meaning: 'Umdrehen, werden, umgekehrt', ex: 'הָפַךְ, הָפוּךְ, מַהְפֵּכָה', cat: 'action', level: 2 },
            { letters: ['ש','נ','ה'], meaning: 'Ändern, sich unterscheiden, Änderung', ex: 'שִׁנָּה, שִׁינּוּי, שׁוֹנֶה', cat: 'action', level: 2 },
            { letters: ['ג','ל','ה'], meaning: 'Aufdecken, entdecken, Entdeckung', ex: 'גִּלָּה, גִּילּוּי, תַּגְלִית', cat: 'action', level: 3 },
            { letters: ['כ','ס','ה'], meaning: 'Bedecken, Deckel, Beschichtung', ex: 'כִּסָּה, כִּיסּוּי, מִכְסֶה', cat: 'action', level: 3 },
            { letters: ['ח','ב','א'], meaning: 'Verstecken, Versteck', ex: 'הֶחְבִּיא, מַחְבּוֹא', cat: 'action', level: 3 },
            { letters: ['ג','נ','ן'], meaning: 'Schützen, Gärtner, Schutz', ex: 'הֵגֵן, הֲגָנָה, גַּנָּן', cat: 'action', level: 3 },
            { letters: ['ת','ק','ף'], meaning: 'Angreifen, handeln (Frist)', ex: 'תָּקַף, הַתְקָפָה, תּוֹקֶף', cat: 'action', level: 3 },
            { letters: ['נ','צ','ח'], meaning: 'Siegen, Sieg, Ewigkeit', ex: 'נִצֵּחַ, נִיצָּחוֹן, נֶצַח', cat: 'action', level: 2 },
            { letters: ['נ','צ','ל'], meaning: 'Retten / nutzen, Rettung', ex: 'הִצִּיל, הַצָּלָה, נִיצּוּל', cat: 'action', level: 3 },
            { letters: ['ג','נ','ב'], meaning: 'Stehlen, Dieb, Diebstahl', ex: 'גָּנַב, גַּנָּב, גְּנֵבָה', cat: 'action', level: 2 },
            { letters: ['ב','ר','ח'], meaning: 'Fliehen, Flucht', ex: 'בָּרַח, בְּרִיחָה', cat: 'action', level: 2 },
            { letters: ['ר','ד','ף'], meaning: 'Verfolgen, Verfolgungsjagd', ex: 'רָדַף, רְדִיפָה', cat: 'action', level: 3 },
            { letters: ['ע','ק','ב'], meaning: 'Beobachten, folgen, Spur', ex: 'עָקַב, מַעֲקָב, עֵקֶב', cat: 'action', level: 3 },
            { letters: ['ק','פ','ץ'], meaning: 'Springen, Sprung', ex: 'קָפַץ, קְפִיצָה', cat: 'action', level: 1 },
            { letters: ['ש','ח','ה'], meaning: 'Schwimmen, Schwimmen', ex: 'שָׂחָה, שְׂחִיָּה', cat: 'action', level: 2 },
            { letters: ['ט','י','ל'], meaning: 'Spazieren, Ausflug, Tourist', ex: 'טִיֵּל, טִיּוּל, טַיָּל', cat: 'action', level: 1 },
            { letters: ['נ','ה','ג'], meaning: 'Fahren, sich verhalten, Fahrer', ex: 'נָהַג, נֶהָג, נְהִיגָה', cat: 'action', level: 2 },
            { letters: ['ח','נ','ה'], meaning: 'Parken, Parkplatz, Lager', ex: 'חָנָה, חֲנָיָה, מַחֲנֶה', cat: 'action', level: 2 },
            { letters: ['ח','צ','ה'], meaning: 'Überqueren, Hälfte, Kreuzung', ex: 'חָצָה, חֲצִיָּה, חֲצִי', cat: 'action', level: 3 },
            { letters: ['פ','נ','ה'], meaning: 'Abbiegen, sich wenden an, frei', ex: 'פָּנָה, פְּנִיָּה, פָּנוּי', cat: 'action', level: 2 },
            { letters: ['ס','ב','ב'], meaning: 'Sich drehen, Grund, rundherum', ex: 'סוֹבֵב, סִיבּוּב, סִיבָּה', cat: 'action', level: 2 },
            { letters: ['ח','ז','ר'], meaning: 'Zurückkehren, Wiederholung', ex: 'חָזַר, חֲזָרָה, מַחְזוֹר', cat: 'action', level: 1 },
            { letters: ['ש','א','ר'], meaning: 'Bleiben, Rest', ex: 'נִשְׁאַר, שְׁאֵרִית, הִשְׁאִיר', cat: 'action', level: 2 },
            { letters: ['ע','ז','ב'], meaning: 'Verlassen, zurücklassen, Weggang', ex: 'עָזַב, עֲזִיבָה', cat: 'action', level: 2 },
            { letters: ['ש','כ','ר'], meaning: 'Mieten, anstellen, Lohn', ex: 'שָׂכַר, שָׂכָר, שְׂכִירוּת', cat: 'daily', level: 2 },
            { letters: ['ח','ס','ך'], meaning: 'Sparen, Ersparnisse', ex: 'חָסַךְ, חִיסָּכוֹן', cat: 'daily', level: 2 },
            { letters: ['ש','ק','ע'], meaning: 'Investieren, versinken, Sonnenuntergang', ex: 'הִשְׁקִיעַ, הַשְׁקָעָה, שְׁקִיעָה', cat: 'daily', level: 3 },
            { letters: ['ר','ו','ח'], meaning: 'Verdienen, Gewinn / Wind', ex: 'הִרְוִיחַ, רֶוַח, רוּחַ', cat: 'daily', level: 2 },
            { letters: ['פ','ס','ד'], meaning: 'Geld verlieren, Verlust', ex: 'הִפְסִיד, הֶפְסֵד', cat: 'daily', level: 3 },
            { letters: ['ח','י','ב'], meaning: 'Verpflichten, Schuld, positiv', ex: 'חִיֵּב, חוֹב, חִיּוּבִי', cat: 'daily', level: 3 },
            { letters: ['ז','כ','ה'], meaning: 'Gewinnen, Recht, Verdienst', ex: 'זָכָה, זְכוּת, זְכִיָּה', cat: 'daily', level: 3 },
            { letters: ['א','ש','ר'], meaning: 'Bestätigen, Glück, Genehmigung', ex: 'אִשֵּׁר, אִישּׁוּר, אוֹשֶׁר', cat: 'daily', level: 2 },
            { letters: ['ב','ט','ל'], meaning: 'Absagen, Absage, Müßiggang', ex: 'בִּטֵּל, בִּיטּוּל, מְבוּטָּל', cat: 'daily', level: 2 },
            { letters: ['ד','ח','ה'], meaning: 'Verschieben, ablehnen, Aufschub', ex: 'דָּחָה, דְּחִיָּה', cat: 'daily', level: 3 },
            { letters: ['ק','ב','ע'], meaning: 'Festlegen, fixieren, ständig', ex: 'קָבַע, קָבוּעַ, קְבִיעָה', cat: 'daily', level: 3 },
            { letters: ['ת','א','ם'], meaning: 'Abstimmen, passen, Übereinstimmung', ex: 'תֵּאֵם, תִּיאוּם, מַתְאִים', cat: 'daily', level: 2 },
            { letters: ['ש','ת','ף'], meaning: 'Zusammenarbeiten, Partner, gemeinsam', ex: 'שִׁתֵּף, שׁוּתָּף, שִׁיתּוּף', cat: 'daily', level: 2 },
            { letters: ['נ','ה','ל'], meaning: 'Leiten, Direktor, Leitung', ex: 'נִהֵל, מְנַהֵל, נִיהוּל', cat: 'daily', level: 2 },
            { letters: ['פ','ע','ל'], meaning: 'Handeln, Verb, Aktivität', ex: 'פָּעַל, פּוֹעַל, פְּעִילוּת', cat: 'daily', level: 2 },
            { letters: ['י','צ','ר'], meaning: 'Herstellen, Produktion, Instinkt', ex: 'יִצֵּר, יִיצּוּר, מוֹצָר', cat: 'daily', level: 3 },
            { letters: ['ס','פ','ק'], meaning: 'Liefern / ausreichen, Zweifel', ex: 'סִפֵּק, אַסְפָּקָה, סָפֵק', cat: 'daily', level: 3 },
            { letters: ['ז','מ','ן'], meaning: 'Bestellen, einladen, Zeit', ex: 'הִזְמִין, הַזְמָנָה, זְמַן', cat: 'daily', level: 1 },
            { letters: ['ח','ל','ק'], meaning: 'Teilen, Teil, glatt', ex: 'חִלֵּק, חֵלֶק, מַחְלָקָה', cat: 'daily', level: 2 },
            { letters: ['א','ס','ף'], meaning: 'Sammeln, Versammlung, Sammlung', ex: 'אָסַף, אֲסֵפָה, אוֹסֶף', cat: 'daily', level: 2 },
            { letters: ['פ','ז','ר'], meaning: 'Zerstreuen, verstreuen, zerstreut', ex: 'פִּזֵּר, פִּיזּוּר, מְפוּזָּר', cat: 'daily', level: 3 },
            { letters: ['ס','ד','ר'], meaning: 'Ordnen, Ordnung, Zeitplan', ex: 'סִדֵּר, סֵדֶר, מְסוּדָּר', cat: 'daily', level: 1, detailedId: 'sdr' },
            { letters: ['כ','ב','ס'], meaning: 'Waschen, Wäsche, Wäscherei', ex: 'כִּבֵּס, כְּבִיסָה, מְכוֹנַת כְּבִיסָה', cat: 'daily', level: 2 },
            { letters: ['ג','ה','ץ'], meaning: 'Bügeln, Bügeleisen', ex: 'גִּהֵץ, מַגְהֵץ, גִּיהוּץ', cat: 'daily', level: 3 },
            { letters: ['א','פ','ה'], meaning: 'Backen, Bäckerei, Gebäck', ex: 'אָפָה, מַאֲפִיָּה, אֲפִיָּה', cat: 'daily', level: 2 },
            { letters: ['ט','ע','ם'], meaning: 'Kosten, Geschmack, Grund', ex: 'טָעַם, טַעַם, טָעִים', cat: 'daily', level: 2 },
            { letters: ['ר','ע','ב'], meaning: 'Hungern, Hunger, hungrig', ex: 'רָעֵב, רָעָב', cat: 'daily', level: 1 },
            { letters: ['צ','מ','א'], meaning: 'Dürsten, Durst', ex: 'צָמֵא, צָמָא', cat: 'daily', level: 1 },
            { letters: ['ע','י','ף'], meaning: 'Müde werden, Müdigkeit, müde', ex: 'עָיֵף, עֲיֵפוּת', cat: 'daily', level: 1 },
            { letters: ['ב','ר','א'], meaning: 'Erschaffen / genesen, Gesundheit', ex: 'בָּרָא, בְּרִיאוּת, בָּרִיא', cat: 'daily', level: 1 },
            { letters: ['כ','א','ב'], meaning: 'Wehtun (Schmerz), Schmerz', ex: 'כָּאַב, כְּאֵב', cat: 'daily', level: 1 },
            { letters: ['נ','ש','ם'], meaning: 'Atmen, Atem, Seele', ex: 'נָשַׁם, נְשִׁימָה, נְשָׁמָה', cat: 'daily', level: 2 },
            { letters: ['ג','ד','ר'], meaning: 'Definieren, einzäunen, Definition', ex: 'הִגְדִּיר, הַגְדָּרָה, גָּדֵר', cat: 'speech', level: 3 },
            { letters: ['ח','מ','ם'], meaning: 'Wärmen, warm, Wärme', ex: 'חִמֵּם, חַם, חוֹם', cat: 'nature', level: 1 },
            { letters: ['ק','ר','ר'], meaning: 'Kühlen, kalt, Kühlschrank', ex: 'קֵרֵר, קַר, מְקָרֵר', cat: 'nature', level: 1 },
            { letters: ['י','ב','ש'], meaning: 'Trocknen, trocken, Festland', ex: 'יִבֵּשׁ, יָבֵשׁ, יַבָּשָׁה', cat: 'nature', level: 2 },
            { letters: ['ר','ט','ב'], meaning: 'Befeuchten, nass, Feuchtigkeit', ex: 'הִרְטִיב, רָטוֹב, רְטִיבוּת', cat: 'nature', level: 2 },
            { letters: ['מ','ל','א'], meaning: 'Füllen, voll, Fülle', ex: 'מִלֵּא, מָלֵא, מִילּוּי', cat: 'nature', level: 1 },
            { letters: ['ר','י','ק'], meaning: 'Leeren, leer', ex: 'רוֹקֵן, רֵיק', cat: 'nature', level: 2 },
            { letters: ['כ','ב','ד'], meaning: 'Beschweren / ehren, schwer, Ehre', ex: 'כִּבֵּד, כָּבֵד, כָּבוֹד', cat: 'nature', level: 2 },
            { letters: ['ק','ל','ל'], meaning: 'Erleichtern, leicht, Fluch', ex: 'הֵקֵל, קַל, הֲקָלָה', cat: 'nature', level: 2 },
            { letters: ['ק','ר','ב'], meaning: 'Sich nähern, nah, Verwandter', ex: 'קָרַב, קָרוֹב, קִרְבָה', cat: 'nature', level: 1 },
            { letters: ['ר','ח','ק'], meaning: 'Sich entfernen, fern, Entfernung', ex: 'הִתְרַחֵק, רָחוֹק, מֶרְחָק', cat: 'nature', level: 1 },
            { letters: ['ג','ב','ה'], meaning: 'Emporsteigen, hoch, Höhe', ex: 'גָּבַהּ, גָּבוֹהַּ, גּוֹבַהּ', cat: 'nature', level: 2 },
            { letters: ['נ','מ','ך'], meaning: 'Sinken, niedrig, Höhe (gering)', ex: 'נָמוּךְ, הִנְמִיךְ', cat: 'nature', level: 2 },
            { letters: ['ר','ח','ב'], meaning: 'Erweitern, breit, Straße / Platz', ex: 'הִרְחִיב, רָחָב, רְחוֹב', cat: 'nature', level: 1 },
            { letters: ['צ','ר','ר'], meaning: 'Verengen, eng / Not', ex: 'הֵצַר, צַר, צָרָה', cat: 'nature', level: 2 },
            { letters: ['א','ר','ך'], meaning: 'Verlängern, lang, Länge', ex: 'הֶאֱרִיךְ, אָרוֹךְ, אוֹרֶךְ', cat: 'nature', level: 1 },
            { letters: ['ק','צ','ר'], meaning: 'Verkürzen, kurz, Kürze', ex: 'קִצֵּר, קָצָר, קִיצּוּר', cat: 'nature', level: 1 },
            { letters: ['ח','ז','ק'], meaning: 'Stärken, stark, Kraft', ex: 'חִזֵּק, חָזָק, חוֹזֶק', cat: 'nature', level: 1 },
            { letters: ['ח','ל','ש'], meaning: 'Schwächer werden, schwach, Schwäche', ex: 'נֶחֱלַשׁ, חַלָּשׁ, חוּלְשָׁה', cat: 'nature', level: 2 },
            { letters: ['י','פ','ה'], meaning: 'Verschönern, schön, Schönheit', ex: 'יָפֶה, יוֹפִי, יִפָּה', cat: 'nature', level: 1 },
            { letters: ['כ','ע','ר'], meaning: 'Verunstalten, hässlich', ex: 'כִּעֵר, מְכוֹעָר', cat: 'nature', level: 2 },
            { letters: ['צ','מ','ח'], meaning: 'Wachsen (von Pflanzen), Pflanze', ex: 'צָמַח, צֶמַח, צְמִיחָה', cat: 'nature', level: 2 },
            { letters: ['פ','ר','ח'], meaning: 'Blühen, Blume, Blüte', ex: 'פָּרַח, פֶּרַח, פְּרִיחָה', cat: 'nature', level: 2 },
            { letters: ['נ','ש','ב'], meaning: 'Wehen (vom Wind), Windstoß', ex: 'נָשַׁב, מַשָּׁב', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ח'], meaning: 'Aufgehen (von der Sonne), Sonnenaufgang, Osten', ex: 'זָרַח, זְרִיחָה, מִזְרָח', cat: 'nature', level: 2 },
            { letters: ['ג','ש','ם'], meaning: 'Verwirklichen / Regen', ex: 'הִגְשִׁים, גֶּשֶׁם, הַגְשָׁמָה', cat: 'nature', level: 2 },
            { letters: ['ק','פ','א'], meaning: 'Gefrieren, gefroren', ex: 'קָפָא, קָפוּא, קִפָּאוֹן', cat: 'nature', level: 3 },
            { letters: ['ר','ת','ח'], meaning: 'Kochen, kochendes Wasser', ex: 'רָתַח, רְתִיחָה', cat: 'nature', level: 3 },
            { letters: ['ב','ע','ר'], meaning: 'Brennen, Brand', ex: 'בָּעַר, תַּבְעֵרָה', cat: 'nature', level: 3 },
            { letters: ['כ','ב','ה'], meaning: 'Löschen, auslöschen, Feuerwehrmann', ex: 'כִּבָּה, כַּבַּאי, כִּיבּוּי', cat: 'nature', level: 3 },
            { letters: ['ש','ק','ט'], meaning: 'Sich beruhigen, still, Stille', ex: 'שָׁקַט, שֶׁקֶט', cat: 'nature', level: 1 },
            { letters: ['ר','ע','ש'], meaning: 'Lärmen, Lärm', ex: 'רָעַשׁ, רַעַשׁ, רוֹעֵשׁ', cat: 'nature', level: 2 },
            { letters: ['נ','ע','ם'], meaning: 'Angenehm sein, angenehm, Melodie', ex: 'נָעִים, נְעִימוּת', cat: 'nature', level: 1 },
            { letters: ['צ','ד','ק'], meaning: 'Recht haben, Gerechtigkeit, Gerechter', ex: 'צָדַק, צֶדֶק, צַדִּיק', cat: 'speech', level: 2 },
            { letters: ['ט','ע','ה'], meaning: 'Sich irren, Fehler', ex: 'טָעָה, טָעוּת', cat: 'speech', level: 1 },
            { letters: ['א','מ','ת'], meaning: 'Die Wahrheit bestätigen, Wahrheit', ex: 'אִמֵּת, אֱמֶת, אֲמִיתִּי', cat: 'speech', level: 2 },
            { letters: ['ש','ק','ר'], meaning: 'Lügen, Lüge, Lügner', ex: 'שִׁקֵּר, שֶׁקֶר, שַׁקְרָן', cat: 'speech', level: 2 },
            { letters: ['כ','ע','ס'], meaning: 'Sich ärgern, Zorn', ex: 'כָּעַס, כַּעַס', cat: 'daily', level: 2 },
            { letters: ['ד','א','ג'], meaning: 'Sich sorgen, Sorge, Unruhe', ex: 'דָּאַג, דְּאָגָה', cat: 'daily', level: 2 },
            { letters: ['ק','ו','ה'], meaning: 'Hoffen, Hoffnung', ex: 'קִוָּה, תִּקְוָה', cat: 'daily', level: 2 },
            { letters: ['ח','ל','ם'], meaning: 'Träumen, einen Traum haben, Traum', ex: 'חָלַם, חֲלוֹם', cat: 'daily', level: 2 },
            // === СЛЕДУЮЩИЕ 100+ КОРНЕЙ (СЛОВАРНЫЙ ЗАПАС Б1–С1 И МЕРУБАИМ) ===
            { letters: ['ת','ש','ד','ר'], meaning: 'Senden, ein Signal übertragen (4 Buchstaben)', ex: 'תִּשְׁדֵּר, לְתַשְׁדֵּר, תַּשְׁדִּיר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['א','ב','ח','ן'], meaning: 'Diagnostizieren, Diagnose (4 Buchstaben)', ex: 'אִבְחֵן, לְאַבְחֵן, אִבְחוּן', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ס','ב','ס','ד'], meaning: 'Subventionieren, Subvention (4 Buchstaben)', ex: 'סִבְסֵד, לְסַבְסֵד, סִבְסוּד', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ת','מ','ר','ן'], meaning: 'Manövrieren, Manöver (4 Buchstaben)', ex: 'תִּמְרֵן, לְתַמְרֵן, תַּמְרוּן', cat: 'action', level: 4, isQuad: true },
            { letters: ['ש','ד','ר','ג'], meaning: 'Upgraden, eine Version verbessern (4 Buchstaben)', ex: 'שִׁדְרֵג, לְשַׁדְרֵג, שִׁדְרוּג', cat: 'speech', level: 3, isQuad: true, detailedId: 'shdrg' },
            { letters: ['ת','פ','ע','ל'], meaning: 'Betreiben, Betreiber (4 Buchstaben)', ex: 'תִּפְעֵל, לְתַפְעֵל, תִּפְעוּל', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ק','ט','ל','ג'], meaning: 'Katalogisieren, Katalog (4 Buchstaben)', ex: 'קִטְלֵג, לְקַטְלֵג, קִטְלוּג', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','ר','ב','ת'], meaning: 'Kultivieren, Kultur (4 Buchstaben)', ex: 'תַּרְבּוּת, לְתַרְבֵּת', cat: 'speech', level: 3, isQuad: true },
            { letters: ['מ','ס','ג','ר'], meaning: 'Einrahmen, Rahmen, Tischler (4 Buchstaben)', ex: 'מִסְגֵּר, לְמַסְגֵּר, מִסְגֶּרֶת', cat: 'daily', level: 3, isQuad: true },
            { letters: ['א','פ','ש','ר'], meaning: 'Ermöglichen, Möglichkeit, möglich (4 Buchstaben)', ex: 'אִפְשֵׁר, לְאַפְשֵׁר, אֶפְשָׁרוּת', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ש','כ','נ','ע'], meaning: 'Überzeugen, Überzeugung (4 Buchstaben)', ex: 'שִׁכְנֵעַ, לְשַׁכְנֵעַ, שִׁכְנוּעַ', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','מ','צ','ם'], meaning: 'Kürzen, sparen, Kürzung (4 Buchstaben)', ex: 'צִמְצֵם, לְצַמְצֵם, צִמְצוּם', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','פ','ט'], meaning: 'Richten, Richter, Satz', ex: 'שָׁפַט, שׁוֹפֵט, מִשְׁפָּט', cat: 'speech', level: 2, detailedId: 'shpt' },
            { letters: ['ח','ק','ק'], meaning: 'Gesetze erlassen, Gesetz', ex: 'חָקַק, חוֹק, חֻקָּה', cat: 'speech', level: 3 },
            { letters: ['מ','ל','ך'], meaning: 'Herrschen, König, Königreich', ex: 'מָלַךְ, מֶלֶךְ, מַמְלָכָה', cat: 'daily', level: 2 },
            { letters: ['ע','ו','ד'], meaning: 'Bezeugen, Zeugnis, noch', ex: 'הֵעִיד, עֵדוּת, תְּעוּדָה', cat: 'speech', level: 3 },
            { letters: ['ד','ו','ן'], meaning: 'Besprechen, richten, Diskussion', ex: 'דָּן, דִּיּוּן, דִּין', cat: 'speech', level: 3 },
            { letters: ['י','ע','ץ'], meaning: 'Raten, Berater, Beratung', ex: 'יָעַץ, יוֹעֵץ, עֵצָה', cat: 'speech', level: 3 },
            { letters: ['נ','א','ם'], meaning: 'Eine Rede halten, Rede/Ansprache', ex: 'נָאַם, נְאוּם', cat: 'speech', level: 3 },
            { letters: ['כ','ר','ז'], meaning: 'Verkünden, Ankündigung, Plakat', ex: 'הִכְרִיז, הַכְרָזָה, כְּרָזָה', cat: 'speech', level: 3 },
            { letters: ['פ','ר','ש'], meaning: 'Deuten, erklären / Reiter', ex: 'פֵּרֵשׁ, פֵּירוּשׁ, פַּרְשָׁן', cat: 'speech', level: 3 },
            { letters: ['ב','א','ר'], meaning: 'Erläutern, Kommentar, Brunnen', ex: 'בֵּאֵר, בֵּיאוּר, בְּאֵר', cat: 'speech', level: 4 },
            { letters: ['ש','ב','ח'], meaning: 'Loben, Lob, Verbesserung', ex: 'שִׁיבֵּחַ, שֶׁבַח, מְשׁוּבָּח', cat: 'speech', level: 3 },
            { letters: ['ג','נ','ה'], meaning: 'Verurteilen, Tadel', ex: 'גִּינָּה, גִּינּוּי', cat: 'speech', level: 4 },
            { letters: ['ב','ק','ר'], meaning: 'Besuchen / kritisieren, Besuch, Kritik', ex: 'בִּיקֵּר, בִּיקּוּר, בִּיקּוֹרֶת', cat: 'speech', level: 2 },
            { letters: ['ל','ו','ן'], meaning: 'Sich beschweren / übernachten, Beschwerde', ex: 'הִתְלוֹנֵן, תְּלוּנָה, מָלוֹן', cat: 'speech', level: 3 },
            { letters: ['נ','ח','ם'], meaning: 'Trösten, Trost', ex: 'נִיחֵם, נֶחָמָה', cat: 'speech', level: 3 },
            { letters: ['ע','ד','ד'], meaning: 'Ermutigen, Ermutigung', ex: 'עוֹדֵד, עִידּוּד', cat: 'speech', level: 3 },
            { letters: ['ה','ר','ה','ר'], meaning: 'Nachdenken, Überlegung (4 Buchstaben)', ex: 'הִרְהֵר, לְהַרְהֵר, הִרְהוּר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ס','ו','ג'], meaning: 'Einordnen, Art, Sorte', ex: 'סִיוֵּג, סוּג, סִיוּוּג', cat: 'speech', level: 3 },
            { letters: ['נ','ס','ח'], meaning: 'Formulieren, Formulierung, Text', ex: 'נִיסֵּחַ, נִיסּוּחַ, נוֹסַח', cat: 'speech', level: 4 },
            { letters: ['ד','ו','ח'], meaning: 'Bericht erstatten, Bericht', ex: 'דִּיוֵּחַ, דִּיוּוּחַ, דּוּ״חַ', cat: 'speech', level: 3 },
            { letters: ['ש','ד','ר'], meaning: 'Senden (Radio/TV), Sendung', ex: 'שִׁידֵּר, שִׁידּוּר, שַׁדְּרָן', cat: 'speech', level: 3 },
            { letters: ['ק','פ','ל'], meaning: 'Falten, biegen, Falte', ex: 'קִיפֵּל, קִיפּוּל, מְקוּפָּל', cat: 'action', level: 2 },
            { letters: ['פ','ר','ס'], meaning: 'Ausbreiten, schneiden, Scheibe', ex: 'פָּרַס, פְּרוּסָה', cat: 'action', level: 2 },
            { letters: ['כ','ר','ך'], meaning: 'Binden (ein Buch), Band, einwickeln', ex: 'כָּרַךְ, כְּרִיכָה, כֶּרֶךְ', cat: 'action', level: 3 },
            { letters: ['ע','ט','ף'], meaning: 'Einwickeln, Umschlag, Hülle', ex: 'עָטַף, מַעֲטָפָה, עֲטִיפָה', cat: 'action', level: 2 },
            { letters: ['ד','ב','ק'], meaning: 'Kleben, haften, Kleber', ex: 'הִדְבִּיק, דֶּבֶק, מַדְבֵּקָה', cat: 'action', level: 2 },
            { letters: ['ג','ז','ר'], meaning: 'Schneiden, abschneiden, Erlass', ex: 'גָּזַר, גְּזֵרָה, גֶּזֶר', cat: 'action', level: 2 },
            { letters: ['ח','ת','ך'], meaning: 'Schneiden, Schnitt, Querschnitt', ex: 'חָתַךְ, חֲתִיכָה, חִיתּוּךְ', cat: 'action', level: 2 },
            { letters: ['צ','ב','ע'], meaning: 'Färben, Farbe, Anstrich', ex: 'צָבַע, צֶבַע, צְבִיעָה', cat: 'action', level: 1 },
            { letters: ['צ','י','ר'], meaning: 'Zeichnen, Maler, Zeichnung', ex: 'צִיֵּר, צַיָּר, צִיּוּר', cat: 'action', level: 1 },
            { letters: ['פ','ס','ל'], meaning: 'Meißeln / disqualifizieren, Skulptur', ex: 'פִּיסֵּל, פֶּסֶל, פַּסָּל', cat: 'action', level: 3 },
            { letters: ['נ','ג','ן'], meaning: 'Ein Instrument spielen, Melodie, Musiker', ex: 'נִיגֵּן, נַגָּן, מַנְגִּינָה', cat: 'action', level: 2 },
            { letters: ['צ','ל','ם'], meaning: 'Fotografieren, Fotograf, Aufnahme', ex: 'צִילֵּם, צַלָּם, צִילּוּם', cat: 'action', level: 2 },
            { letters: ['ק','ל','ט'], meaning: 'Aufnehmen, auffangen, Absorption', ex: 'קָלַט, הַקְלָטָה, קְלִיטָה', cat: 'action', level: 3 },
            { letters: ['ש','מ','ט'], meaning: 'Verpassen, fallen lassen, Schuldenerlass', ex: 'שָׁמַט, שְׁמִיטָה', cat: 'action', level: 4 },
            { letters: ['ת','ל','ה'], meaning: 'Aufhängen, abhängen, Kleiderbügel', ex: 'תָּלָה, תָּלוּי, מִתְלֶה', cat: 'action', level: 2 },
            { letters: ['נ','ו','ח'], meaning: 'Ausruhen, Erholung, bequem', ex: 'נָח, מְנוּחָה, נוֹחַ', cat: 'action', level: 1 },
            { letters: ['ע','ו','ר'], meaning: 'Aufwachen, wecken, Stadt', ex: 'הִתְעוֹרֵר, עֵר, עִיר', cat: 'action', level: 2 },
            { letters: ['נ','ע','ל'], meaning: 'Abschließen, Schuhe anziehen, Schuh, Schloss', ex: 'נָעַל, נַעַל, מַנְעוּל', cat: 'action', level: 2 },
            { letters: ['ל','ח','ץ'], meaning: 'Drücken, pressen, Druck, Stress', ex: 'לָחַץ, לַחַץ, לְחִיצָה', cat: 'action', level: 2 },
            { letters: ['ש','פ','ך'], meaning: 'Verschütten, ausgießen, Mündung', ex: 'שָׁפַךְ, שְׁפִיכָה', cat: 'action', level: 2 },
            { letters: ['מ','ז','ג'], meaning: 'Eingießen / mischen, Wetter, Klimaanlage', ex: 'מָזַג, מֶזֶג, מַזְגָן', cat: 'action', level: 2 },
            { letters: ['ט','ב','ל'], meaning: 'Eintauchen, untertauchen, Tabelle', ex: 'טָבַל, טְבִילָה, טַבְלָה', cat: 'action', level: 3 },
            { letters: ['ש','ט','ף'], meaning: 'Boden/Geschirr waschen, spülen, Strom', ex: 'שָׁטַף, שְׁטִיפָה, שֶׁטֶף', cat: 'action', level: 2 },
            { letters: ['נ','ג','ב'], meaning: 'Abtrocknen, Handtuch, Negev (Süden)', ex: 'נִיגֵּב, מַגֶּבֶת, נֶגֶב', cat: 'action', level: 2 },
            { letters: ['ס','ר','ק'], meaning: 'Kämmen / scannen, Kamm', ex: 'סֵרֵק, מַסְרֵק, סְרִיקָה', cat: 'action', level: 2 },
            { letters: ['ח','ב','ר'], meaning: 'Verbinden, Freund, Heft, Firma', ex: 'חָבֵר, חֶבְרָה, מַחְבֶּרֶת', cat: 'daily', level: 1 },
            { letters: ['פ','ג','ש'], meaning: 'Treffen, Treffen', ex: 'פָּגַשׁ, פְּגִישָׁה, מִפְגָּשׁ', cat: 'daily', level: 1 },
            { letters: ['ח','ת','ן'], meaning: 'Heiraten, Hochzeit, Bräutigam', ex: 'הִתְחַתֵּן, חֲתוּנָּה, חָתָן', cat: 'daily', level: 2 },
            { letters: ['ג','ר','ש'], meaning: 'Sich scheiden lassen / vertreiben, Scheidung', ex: 'הִתְגָּרֵשׁ, גֵּירוּשִׁין, גָּרוּשׁ', cat: 'daily', level: 3 },
            { letters: ['א','ר','ח'], meaning: 'Gäste empfangen, Gast, Hotel', ex: 'אֵרֵחַ, אוֹרֵחַ, אֵירוּחַ', cat: 'daily', level: 2 },
            { letters: ['ש','כ','ן'], meaning: 'Benachbart sein, Nachbar, Viertel', ex: 'שָׁכֵן, שְׁכוּנָה', cat: 'daily', level: 2 },
            { letters: ['א','ז','ר','ח'], meaning: 'Einbürgern, Bürger (4 Buchstaben)', ex: 'אֶזְרָח, אֶזְרָחוּת', cat: 'daily', level: 3, isQuad: true },
            { letters: ['נ','ס','ך'], meaning: 'Fürst / ein Trankopfer gießen', ex: 'נָסִיךְ, נְסִיכָה', cat: 'daily', level: 3 },
            { letters: ['צ','ב','א'], meaning: 'Im Militär dienen, Armee, militärisch', ex: 'צָבָא, צְבָאִי', cat: 'daily', level: 2 },
            { letters: ['ל','ח','ם'], meaning: 'Kämpfen / Brot, Krieg', ex: 'נִלְחַם, מִלְחָמָה, לֶחֶם', cat: 'daily', level: 2 },
            { letters: ['פ','ק','ד'], meaning: 'Befehlen, Kommandant, Einlage', ex: 'פָּקַד, מְפַקֵּד, פִּיקָּדוֹן', cat: 'daily', level: 3 },
            { letters: ['ת','מ','ך'], meaning: 'Unterstützen, Unterstützung', ex: 'תָּמַךְ, תְּמִיכָה, תּוֹמֵךְ', cat: 'daily', level: 3 },
            { letters: ['ס','י','ע'], meaning: 'Helfen, Mitwirkung, Hilfe', ex: 'סִיֵּעַ, סִיּוּעַ', cat: 'daily', level: 3 },
            { letters: ['ט','פ','ל'], meaning: 'Pflegen, behandeln, Pflege', ex: 'טִיפֵּל, טִיפּוּל, מְטַפֵּל', cat: 'daily', level: 2 },
            { letters: ['ב','ר','ר'], meaning: 'Klären, auswählen, klar', ex: 'בֵּרֵר, בֵּירוּר, בָּרוּר', cat: 'daily', level: 2 },
            { letters: ['ו','ד','א'], meaning: 'Sich vergewissern, bestätigen, genau', ex: 'וִידֵּא, וַדַּאי, וַדָּאוּת', cat: 'daily', level: 3 },
            { letters: ['ש','פ','ר'], meaning: 'Verbessern, Verbesserung', ex: 'שִׁיפֵּר, שִׁיפּוּר, מְשׁוּפָּר', cat: 'daily', level: 2 },
            { letters: ['ק','ל','ק','ל'], meaning: 'Verderben, kaputt machen, Panne (4 Buchstaben)', ex: 'קִלְקֵל, לְקַלְקֵל, קִלְקוּל', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ח','ל','ף'], meaning: 'Wechseln, tauschen, Ersatz', ex: 'הֶחֱלִיף, חִילוּף, תַּחֲלִיף', cat: 'daily', level: 2 },
            { letters: ['ת','ר','ם'], meaning: 'Spenden, Beitrag, Spende', ex: 'תָּרַם, תְּרוּמָה, תּוֹרֵם', cat: 'daily', level: 3 },
            { letters: ['ש','ו','ה'], meaning: 'Gleich sein, vergleichen, gleich', ex: 'שָׁוֶה, הַשְׁוָאָה, שִׁיוְיוֹן', cat: 'daily', level: 3 },
            { letters: ['ע','ד','ף'], meaning: 'Bevorzugen, Vorzug, Wechselgeld', ex: 'הֶעֱדִיף, עֲדִיפוּת, עוֹדֶף', cat: 'daily', level: 3 },
            { letters: ['א','ו','ר'], meaning: 'Leuchten, Licht, Beleuchtung', ex: 'אוֹר, תְּאוּרָה, מָאוֹר', cat: 'nature', level: 1 },
            { letters: ['ח','ש','ך'], meaning: 'Dunkel werden, Dunkelheit', ex: 'חוֹשֶׁךְ, חֲשֵׁכָה, מַחְשָׁךְ', cat: 'nature', level: 1 },
            { letters: ['נ','צ','ץ'], meaning: 'Glänzen, Funke, Knospe', ex: 'נָצַץ, נִיצוֹץ', cat: 'nature', level: 4 },
            { letters: ['ר','ע','ם'], meaning: 'Donnern, Donner', ex: 'רָעַם, רַעַם', cat: 'nature', level: 3 },
            { letters: ['ב','ר','ק'], meaning: 'Blitzen, Blitz, Glanz', ex: 'בָּרַק, בָּרָק, מַבְרִיק', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ם'], meaning: 'Fließen, Strom, Strömung, elektrischer Strom', ex: 'זָרַם, זֶרֶם, זְרִימָה', cat: 'nature', level: 3 },
            { letters: ['ט','פ','ט','ף'], meaning: 'Tropfen, nieseln, Tropfen (4 Buchstaben)', ex: 'טִפְטֵף, לְטַפְטֵף, טִפְטוּף', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','ב','ט'], meaning: 'Keimen, Keimling', ex: 'נָבַט, נֶבֶט, הַנְבָּטָה', cat: 'nature', level: 4 },
            { letters: ['ק','ט','ף'], meaning: 'Früchte pflücken, Ernte', ex: 'קָטַף, קְטִיף', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ע'], meaning: 'Säen, Samen, Aussaat', ex: 'זָרַע, זֶרַע, זְרִיעָה', cat: 'nature', level: 3 },
            { letters: ['ח','ר','ש'], meaning: 'Pflügen / taub sein', ex: 'חָרַשׁ, חֲרִישָׁה, חֵרֵשׁ', cat: 'nature', level: 3 },
            { letters: ['ר','ק','ב'], meaning: 'Faulen, Fäulnis', ex: 'רָקַב, רָקוּב, רִיקָּבוֹן', cat: 'nature', level: 3 },
            { letters: ['פ','ר','ד'], meaning: 'Trennen, sich trennen, getrennt', ex: 'נִפְרַד, פְּרֵידָה, מוּפְרָד', cat: 'nature', level: 2 },
            { letters: ['א','ח','ד'], meaning: 'Vereinen, eins, Einheit', ex: 'אִיחֵד, אֶחָד, אִחוּד', cat: 'nature', level: 2 },
            { letters: ['כ','פ','ל'], meaning: 'Multiplizieren, verdoppeln, doppelt', ex: 'כָּפַל, כֶּפֶל, כָּפוּל', cat: 'nature', level: 2 },
            { letters: ['פ','ח','ת'], meaning: 'Verringern, weniger, minus', ex: 'פָּחַת, פָּחוֹת, הַפְחָתָה', cat: 'nature', level: 3 },
            { letters: ['י','ס','ף'], meaning: 'Hinzufügen, Zusatz', ex: 'הוֹסִיף, תּוֹסֶפֶת, הוֹסָפָה', cat: 'nature', level: 2 },
            { letters: ['מ','ע','ט'], meaning: 'Verkleinern, wenig, ein bisschen', ex: 'מְעַט, מִיעוּט', cat: 'nature', level: 2 },
            { letters: ['ר','ב','ה'], meaning: 'Vermehren, viel, Mehrheit', ex: 'הִרְבָּה, הַרְבֵּה, רוֹב', cat: 'nature', level: 2 },
            { letters: ['ת','מ','ד'], meaning: 'Ständig fortsetzen, immer', ex: 'הִתְמִיד, תָּמִיד, הַתְמָדָה', cat: 'nature', level: 3 },
            { letters: ['ע','ת','ד'], meaning: 'Für die Zukunft vorbereiten, Zukunft', ex: 'עָתִיד, עֲתִידִי', cat: 'nature', level: 2 },
            { letters: ['ה','ו','ה'], meaning: 'Sein, Gegenwart, Dasein', ex: 'הָוָה, הוֹוֶה', cat: 'nature', level: 3 },
            { letters: ['ב','ה','ל'], meaning: 'Erschrecken, Panik, Schreck', ex: 'נִבְהַל, בֶּהָלָה', cat: 'daily', level: 2 },
            { letters: ['פ','ל','א'], meaning: 'Staunen lassen, Wunder, wunderbar', ex: 'הִתְפַּלֵּא, פֶּלֶא, נִפְלָא', cat: 'daily', level: 3 },
            { letters: ['ר','ג','ש'], meaning: 'Fühlen, bewegen, Gefühl', ex: 'הִרְגִּישׁ, רֶגֶשׁ, הַרְגָּשָׁה', cat: 'daily', level: 2 },
            { letters: ['ר','ג','ע'], meaning: 'Sich beruhigen, Minute, ruhig', ex: 'נִרְגַּע, רֶגַע, רָגוּעַ', cat: 'daily', level: 2 },
            { letters: ['ע','צ','ב'], meaning: 'Traurig sein / gestalten, Traurigkeit, Nerv', ex: 'עָצוּב, עֶצֶב, עִיצּוּב', cat: 'daily', level: 2 },
            { letters: ['ג','א','ה'], meaning: 'Stolz sein, stolz, Stolz', ex: 'גֵּאֶה, גַּאֲוָה', cat: 'daily', level: 3 },
            { letters: ['ב','ו','ש'], meaning: 'Sich schämen, Scham, schüchtern', ex: 'הִתְבַּיֵּשׁ, בּוּשָׁה, בַּיְשָׁן', cat: 'daily', level: 2 },
            { letters: ['ק','נ','א'], meaning: 'Eifersüchtig sein, beneiden, Eifersucht', ex: 'קִנֵּא, קִנְאָה, קַנַּאי', cat: 'daily', level: 3 },
            { letters: ['ס','ל','ח'], meaning: 'Vergeben, Entschuldigung, Vergebung', ex: 'סָלַח, סְלִיחָה', cat: 'daily', level: 1 },
            { letters: ['נ','ק','ם'], meaning: 'Sich rächen, Rache', ex: 'נָקַם, נְקָמָה', cat: 'daily', level: 4 },
            // === СЛЕДУЮЩИЕ 100+ КОРНЕЙ (ЯДРО СЛОВАРЯ 450+ КОРНЕЙ ИВРИТА) ===
            { letters: ['ת','ח','ק','ר'], meaning: 'Ermitteln, verhören, Umfrage (4 Buchstaben)', ex: 'תִּחְקֵר, לְתַחְקֵר, תַּחְקִיר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['מ','ל','כ','ד'], meaning: 'In eine Falle locken, Falle (4 Buchstaben)', ex: 'מִלְכֵּד, לְמַלְכֵּד, מַלְכּוֹדֶת', cat: 'action', level: 4, isQuad: true },
            { letters: ['ש','ר','ב','ט'], meaning: 'Skizzieren, kritzeln (4 Buchstaben)', ex: 'שִׁרְבֵּט, לְשַׁרְבֵּט, שִׁרְבּוּט', cat: 'action', level: 4, isQuad: true },
            { letters: ['פ','ע','נ','ח'], meaning: 'Entschlüsseln, Entschlüsselung (4 Buchstaben)', ex: 'פִּעְנֵחַ, לְפַעְנֵחַ, פִּעְנוּחַ', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','ד','ל','ק'], meaning: 'Tanken, Tankstelle (4 Buchstaben)', ex: 'תִּדְלֵק, לְתַדְלֵק, תִּדְלוּק', cat: 'daily', level: 3, isQuad: true },
            { letters: ['מ','ח','ז','ר'], meaning: 'Wiederverwerten, Recycling (4 Buchstaben)', ex: 'מִחְזֵר, לְמַחְזֵר, מִחְזוּר', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ת','ק','צ','ב'], meaning: 'Budgetieren, Budget (4 Buchstaben)', ex: 'תִּקְצֵב, לְתַקְצֵב, תַּקְצִיב', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ח','ש','ב','ן'], meaning: 'Berechnen, abrechnen, Rechnung (4 Buchstaben)', ex: 'חִשְׁבֵּן, לְחַשְׁבֵּן, חֶשְׁבּוֹן', cat: 'speech', level: 4, isQuad: true },
            { letters: ['פ','ר','נ','ס'], meaning: 'Die Familie ernähren, den Lebensunterhalt verdienen (4 Buchstaben)', ex: 'פִּרְנֵס, לְפַרְנֵס, פַּרְנָסָה', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ק','ר','צ','ף'], meaning: 'Schrubben, bürsten (4 Buchstaben)', ex: 'קִרְצֵף, לְקַרְצֵף, קִרְצוּף', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ב','ר','כ','ש'], meaning: 'Wimmeln, schwärmen (4 Buchstaben)', ex: 'בִּרְכֵּשׁ, לְבַרְכֵּשׁ', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ט','א','ט','א'], meaning: 'Fegen, Besen, Handfeger (4 Buchstaben)', ex: 'טִאטֵא, לְטַאטֵא, מַטְאֲטֵא', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ג','ע','ג','ע'], meaning: 'Vermissen, sich sehnen, Sehnsucht (4 Buchstaben)', ex: 'הִתְגַּעְגֵּעַ, לְהִתְגַּעְגֵּעַ, גַּעְגּוּעַ', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ש','ע','ש','ע'], meaning: 'Unterhalten, Spielzeug, Unterhaltung (4 Buchstaben)', ex: 'שִׁעֲשֵׁעַ, לְשַׁעֲשֵׁעַ, שַׁעֲשׁוּעַ', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ד','ג','ד','ג'], meaning: 'Kitzeln, Kitzeln (4 Buchstaben)', ex: 'דִּגְדֵּג, לְדַגְדֵּג, דִּגְדּוּג', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ת','ע','ד'], meaning: 'Dokumentieren, Dokument, Ausweis', ex: 'תִּיעֵד, תִּיעוּד, תְּעוּדָה', cat: 'speech', level: 3 },
            { letters: ['ס','ק','ר'], meaning: 'Überblicken, Umfrage, Überblick', ex: 'סָקַר, סֶקֶר, סְקִירָה', cat: 'speech', level: 3 },
            { letters: ['ח','ז','ה'], meaning: 'Vorhersagen / schauen, Prognose, Theaterstück', ex: 'חָזָה, תַּחֲזִית, מַחֲזֶה', cat: 'speech', level: 3 },
            { letters: ['נ','ב','א'], meaning: 'Weissagen, Prophet, Prophezeiung', ex: 'נִבָּא, נָבִיא, נְבוּאָה', cat: 'speech', level: 4 },
            { letters: ['ה','ג','ה'], meaning: 'Aussprechen / Lenkrad, Idee, Silbe', ex: 'הָגָה, הֶגֶה, הֲגִיָּה', cat: 'speech', level: 4 },
            { letters: ['ל','ח','ש'], meaning: 'Flüstern, Flüstern', ex: 'לָחַשׁ, לַחַשׁ, לְחִישָׁה', cat: 'speech', level: 3 },
            { letters: ['צ','ע','ק'], meaning: 'Schreien, Schrei', ex: 'צָעַק, צְעָקָה', cat: 'speech', level: 1 },
            { letters: ['ז','ע','ק'], meaning: 'Aufschreien, rufen, Sirene/Alarm', ex: 'זָעַק, אַזְעָקָה, זְעָקָה', cat: 'speech', level: 3 },
            { letters: ['ש','ת','ק'], meaning: 'Schweigen, Stille, Schweigen', ex: 'שָׁתַק, שְׁתִיקָה', cat: 'speech', level: 1 },
            { letters: ['ב','ר','ך'], meaning: 'Segnen, Knie, Glückwunsch', ex: 'בֵּירֵךְ, בְּרָכָה, בֶּרֶךְ', cat: 'speech', level: 2 },
            { letters: ['ג','ד','ף'], meaning: 'Schimpfen, beleidigen, Beschimpfung', ex: 'גִּידֵּף, גִּידּוּף', cat: 'speech', level: 4 },
            { letters: ['ש','ד','ל'], meaning: 'Überreden, sich bemühen, Lobbyist', ex: 'שִׁידֵּל, הִשְׁתַּדֵּל, שַׁדְּלָן', cat: 'speech', level: 3 },
            { letters: ['כ','ח','ש'], meaning: 'Leugnen, widerlegen, Verneinung', ex: 'הִכְחִישׁ, הַכְחָשָׁה', cat: 'speech', level: 4 },
            { letters: ['י','ד','ה'], meaning: 'Danken / gestehen, danke', ex: 'הוֹדָה, תּוֹדָה, הוֹדָאָה', cat: 'speech', level: 2 },
            { letters: ['ע','ת','ר'], meaning: 'Eine Petition einreichen, Antrag', ex: 'עָתַר, עֲתִירָה', cat: 'speech', level: 4 },
            { letters: ['ע','ר','ע','ר'], meaning: 'Anfechten, Berufung, lockern (4 Buchstaben)', ex: 'עִרְעֵר, לְעַרְעֵר, עִרְעוּר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ח','ת','ם'], meaning: 'Unterschreiben, Unterschrift, Siegel', ex: 'חָתַם, חֲתִימָה, חוֹתֶמֶת', cat: 'speech', level: 2 },
            { letters: ['ר','ש','ם'], meaning: 'Aufschreiben, registrieren, Eindruck', ex: 'רָשַׁם, רְשִׁימָה, רוֹשֶׁם', cat: 'speech', level: 2 },
            { letters: ['מ','נ','ה'], meaning: 'Zählen, ernennen, Portion, Abonnent', ex: 'מָנָה, מִנָּה, מָנוּי', cat: 'speech', level: 3 },
            { letters: ['צ','ל','ל'], meaning: 'Tauchen / klingeln, Tauchsport, U-Boot', ex: 'צָלַל, צְלִילָה, צוֹלֶלֶת', cat: 'action', level: 3 },
            { letters: ['ט','ב','ע'], meaning: 'Versinken / prägen, Ring, Natur', ex: 'טָבַע, טַבַּעַת, טֶבַע', cat: 'action', level: 3 },
            { letters: ['צ','ו','ף'], meaning: 'An der Oberfläche treiben, auftauchen, Schwimmer', ex: 'צָף, מָצוֹף', cat: 'action', level: 3 },
            { letters: ['ג','ל','ש'], meaning: 'Ski fahren/surfen, im Netz surfen', ex: 'גָּלַשׁ, גְּלִישָׁה, גּוֹלֵשׁ', cat: 'action', level: 2 },
            { letters: ['ר','כ','ב'], meaning: 'Reiten / Rad fahren, Zug, Zugverband', ex: 'רָכַב, רַכֶּבֶת, רֶכֶב', cat: 'action', level: 2 },
            { letters: ['ח','ת','ר'], meaning: 'Rudern / ein Ziel anstreben, Rudern', ex: 'חָתַר, חֲתִירָה', cat: 'action', level: 4 },
            { letters: ['ש','ו','ט'], meaning: 'Mit dem Schiff fahren, Kreuzfahrt, Ruder', ex: 'שָׁט, שַׁיִט, מָשׁוֹט', cat: 'action', level: 2 },
            { letters: ['נ','ח','ת'], meaning: 'Landen, Landung des Flugzeugs', ex: 'נָחַת, נְחִיתָה', cat: 'action', level: 2 },
            { letters: ['נ','ס','ק'], meaning: 'Abheben, steiler Anstieg, Start', ex: 'נָסַק, נְסִיקָה', cat: 'action', level: 4 },
            { letters: ['ס','ע','ד'], meaning: 'Speisen / stützen, Restaurant, Pflege', ex: 'סָעַד, מִסְעָדָה, סְעוּדָה', cat: 'daily', level: 2 },
            { letters: ['ק','צ','ץ'], meaning: 'Fein hacken, Frikadelle, Aufschnitt', ex: 'קָצַץ, קְצִיצָה', cat: 'daily', level: 3 },
            { letters: ['ט','ח','ן'], meaning: 'Mahlen, zermahlen, Mühle, Tahina', ex: 'טָחַן, טְחִינָה, טַחֲנָה', cat: 'daily', level: 3 },
            { letters: ['ב','ח','ש'], meaning: 'Mit dem Löffel umrühren, Umrühren', ex: 'בָּחַשׁ, בְּחִישָׁה', cat: 'daily', level: 3 },
            { letters: ['צ','ל','ה'], meaning: 'Auf Feuer/Grill braten, Braten', ex: 'צָלָה, צָלִי, צְלִיָּה', cat: 'daily', level: 3 },
            { letters: ['ט','ג','ן'], meaning: 'In der Pfanne braten, gebraten', ex: 'טִיגֵּן, טִיגּוּן, מְטוּגָּן', cat: 'daily', level: 2 },
            { letters: ['ק','ל','ף'], meaning: 'Schälen, Schale, Landkarte', ex: 'קִילֵּף, קְלִיפָּה, קְלָף', cat: 'daily', level: 2 },
            { letters: ['ס','ח','ט'], meaning: 'Auspressen (Saft/Wäsche), Saftpresse', ex: 'סָחַט, סְחִיטָה, מַסְחֵטָה', cat: 'daily', level: 2 },
            { letters: ['ת','פ','ר'], meaning: 'Nähen, Naht, Schneider', ex: 'תָּפַר, תֶּפֶר, תַּפָּר', cat: 'action', level: 2 },
            { letters: ['ס','ר','ג'], meaning: 'Stricken, Strickzeug, Kippa', ex: 'סָרַג, סְרִיגָה, סְרִיג', cat: 'action', level: 3 },
            { letters: ['ר','ק','ם'], meaning: 'Sticken, Stickerei, Stoff', ex: 'רָקַם, רִקְמָה', cat: 'action', level: 3 },
            { letters: ['צ','ב','ר'], meaning: 'Anhäufen, sammeln, Haufen', ex: 'צָבַר, צְבִירָה', cat: 'action', level: 3 },
            { letters: ['פ','ר','ק'], meaning: 'Zerlegen / entladen, Kapitel', ex: 'פֵּירֵק, פֵּירוּק, פֶּרֶק', cat: 'action', level: 2 },
            { letters: ['ק','ד','ח'], meaning: 'Bohren, Bohrmaschine, Fieber', ex: 'קָדַח, מַקְדֵּחָה, קַדַּחַת', cat: 'action', level: 3 },
            { letters: ['ד','פ','ק'], meaning: 'Klopfen, Puls, Seite', ex: 'דָּפַק, דּוֹפֶק, דְּפִיקָה', cat: 'action', level: 2 },
            { letters: ['ש','פ','ץ'], meaning: 'Die Wohnung renovieren, Renovierung', ex: 'שִׁיפֵּץ, שִׁיפּוּץ', cat: 'daily', level: 2 },
            { letters: ['צ','י','ד'], meaning: 'Ausrüsten / jagen, Ausrüstung, Jagd', ex: 'צִיֵּד, צִיוּד, צַיִד', cat: 'action', level: 2 },
            { letters: ['ח','ס','ן'], meaning: 'Impfen, stärken, Impfung, Immunität', ex: 'חִיסֵּן, חִיסּוּן, חוֹסֶן', cat: 'daily', level: 3 },
            { letters: ['ז','ה','ם'], meaning: 'Verschmutzen, infizieren, Infektion, Verschmutzung', ex: 'זִיהֵם, זִיהוּם, מְזוֹהָם', cat: 'daily', level: 3 },
            { letters: ['ט','ה','ר'], meaning: 'Reinigen, rein (rituell), Reinheit', ex: 'טִיהֵר, טָהוֹר, טָהֳרָה', cat: 'daily', level: 4 },
            { letters: ['פ','צ','ע'], meaning: 'Verwunden, Wunde, verwundet', ex: 'פָּצַע, פֶּצַע, פָּצוּעַ', cat: 'daily', level: 2 },
            { letters: ['ח','ב','ש'], meaning: 'Verbinden / eine Kopfbedeckung tragen, Verband', ex: 'חָבַשׁ, תַּחְבּוֹשֶׁת, חוֹבֵשׁ', cat: 'daily', level: 3 },
            { letters: ['ש','ע','ל'], meaning: 'Husten, Husten', ex: 'הִשְׁתַּעֵל, שִׁיעוּל', cat: 'daily', level: 2 },
            { letters: ['ע','ט','ש'], meaning: 'Niesen, Niesen', ex: 'הִתְעַטֵּשׁ, עִיטוּשׁ', cat: 'daily', level: 3 },
            { letters: ['ג','ר','ד'], meaning: 'Kratzen, ritzen, Juckreiz', ex: 'גֵּירֵד, גֵּירוּד', cat: 'daily', level: 3 },
            { letters: ['נ','פ','ח'], meaning: 'Aufblasen, Volumen, Schmied', ex: 'נִיפֵּחַ, נֶפַח, נַפָּח', cat: 'daily', level: 3 },
            { letters: ['ע','ר','ב'], meaning: 'Bürgen / mischen, Abend, Bürge', ex: 'עָרַב, עֶרֶב, עֲרֵבוּת', cat: 'daily', level: 3 },
            { letters: ['ל','ו','ה'], meaning: 'Leihen / begleiten, Darlehen, Begleitung', ex: 'לָוָה, הַלְוָאָה, לִיוּוּי', cat: 'daily', level: 3 },
            { letters: ['פ','ר','ע'], meaning: 'Eine Schuld begleichen / die Ordnung stören', ex: 'פָּרַע, פֵּירָעוֹן, הַפְרָעָה', cat: 'daily', level: 4 },
            { letters: ['ק','נ','ס'], meaning: 'Bestrafen, Geldstrafe', ex: 'קָנַס, קְנָס', cat: 'daily', level: 3 },
            { letters: ['פ','צ','ה'], meaning: 'Entschädigen, Entschädigung', ex: 'פִּיצָּה, פִּיצּוּי', cat: 'daily', level: 3 },
            { letters: ['ת','ב','ע'], meaning: 'Klagen, fordern, Klage', ex: 'תָּבַע, תְּבִיעָה, תּוֹבֵעַ', cat: 'daily', level: 3 },
            { letters: ['כ','ב','ש'], meaning: 'Erobern / einlegen, Besatzung, Eingelegtes', ex: 'כָּבַשׁ, כִּיבּוּשׁ, כָּבוּשׁ', cat: 'daily', level: 3 },
            { letters: ['מ','ר','ד'], meaning: 'Rebellieren, Aufstand, Rebell', ex: 'מָרַד, מֶרֶד, מוֹרֵד', cat: 'daily', level: 3 },
            { letters: ['ש','ל','ט'], meaning: 'Herrschen, steuern, Fernbedienung, Schild', ex: 'שָׁלַט, שִׁילְטוֹן, שַׁלָּט', cat: 'daily', level: 2 },
            { letters: ['י','ס','ד'], meaning: 'Gründen, Fundament, Gründer', ex: 'יִיסֵּד, יְסוֹד, מְיַיסֵּד', cat: 'daily', level: 3 },
            { letters: ['ק','י','ם'], meaning: 'Bestehen, erfüllen, Existenz', ex: 'קִיֵּים, קִיּוּם, קַיָּים', cat: 'daily', level: 2 },
            { letters: ['ת','ו','ך'], meaning: 'Vermitteln, Zentrum, Mitte, Vermittler', ex: 'תִּיוֵּךְ, תָּוֶךְ, מְתַוֵּךְ', cat: 'daily', level: 3 },
            { letters: ['ג','ש','ר'], meaning: 'Brücken bauen, Brücke, Mediation', ex: 'גִּישֵּׁר, גֶּשֶׁר, גִּישׁוּר', cat: 'daily', level: 3 },
            { letters: ['ש','ק','ף'], meaning: 'Widerspiegeln, durchsichtig, Folie', ex: 'שִׁיקֵּף, שָׁקוּף, שְׁקִיפוּת', cat: 'nature', level: 3 },
            { letters: ['ס','נ','ו','ר'], meaning: 'Blenden, Blendung (4 Buchstaben)', ex: 'סִנְוֵר, לְסַנְוֵר, סִנְווּר', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ע','מ','ם'], meaning: 'Trüb, gedämpft / Volk', ex: 'עָמוּם, עַם, עַמִּים', cat: 'nature', level: 4 },
            { letters: ['ח','ס','פ','ס'], meaning: 'Aufrauen, grob (4 Buchstaben)', ex: 'חִסְפֵּס, מְחוּסְפָּס', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ע','ג','ל'], meaning: 'Abrunden, Kreis, rund', ex: 'עִיגֵּל, עִיגּוּל, עָגוֹל', cat: 'nature', level: 2 },
            { letters: ['ר','ב','ע'], meaning: 'Quadrieren, Quadrat, Viertel', ex: 'רִיבֵּעַ, רִיבּוּעַ, רֶבַע', cat: 'nature', level: 2 },
            { letters: ['ש','ל','ש'], meaning: 'Verdreifachen, Dreieck, dritter', ex: 'שִׁילֵּשׁ, מְשׁוּלָּשׁ, שְׁלִישִׁי', cat: 'nature', level: 2 },
            { letters: ['י','ש','ר'], meaning: 'Begradigen, gerade, ehrlich', ex: 'יִישֵּׁר, יָשָׁר, יוֹשֶׁר', cat: 'nature', level: 2 },
            { letters: ['ע','ק','ם'], meaning: 'Krümmen, krumm, Biegung', ex: 'עִיקֵּם, עָקוֹם', cat: 'nature', level: 3 },
            { letters: ['ע','מ','ק'], meaning: 'Vertiefen, tief, Tal, Tiefe', ex: 'הֶעֱמִיק, עָמוֹק, עֵמֶק', cat: 'nature', level: 2 },
            { letters: ['ש','ט','ח'], meaning: 'Ausbreiten, Fläche, Gebiet, flach', ex: 'שָׁטַח, שֶׁטַח, שָׁטוּחַ', cat: 'nature', level: 2 },
            { letters: ['ג','ב','ל'], meaning: 'Angrenzen, Grenze, Begrenzung', ex: 'גָּבַל, גְּבוּל, הַגְבָּלָה', cat: 'nature', level: 2 },
            { letters: ['ק','צ','ה'], meaning: 'Rand, Ende, Grenze', ex: 'קָצֶה, קִיצוֹנִי', cat: 'nature', level: 3 },
            { letters: ['מ','ר','כ','ז'], meaning: 'Zentrieren, Zentrum, zentral (4 Buchstaben)', ex: 'מִרְכֵּז, מֶרְכָּז, מֶרְכָּזִי', cat: 'nature', level: 2, isQuad: true },
            { letters: ['פ','נ','ם'], meaning: 'Verinnerlichen, hinein, Gesicht, inner', ex: 'הִפְנִים, פְּנִים, פְּנִימִי', cat: 'nature', level: 3 },
            { letters: ['ח','ו','ץ'], meaning: 'Äußer, Straße, hinaus', ex: 'חוּץ, חִיצוֹנִי', cat: 'nature', level: 2 },
            { letters: ['א','ט','ט'], meaning: 'Verlangsamen, langsam, langsam', ex: 'הֵאֵט, אִיטִּי, לְאַט', cat: 'nature', level: 2 },
            { letters: ['ד','ל','ק'], meaning: 'Brennen (Licht/Feuer), anzünden, Brennstoff', ex: 'דָּלַק, הִדְלִיק, דֶּלֶק', cat: 'nature', level: 2 },
            { letters: ['נ','ז','ל'], meaning: 'Rinnen, tropfen, Flüssigkeit, Schnupfen', ex: 'נָזַל, נוֹזֵל, נַזֶּלֶת', cat: 'nature', level: 3 },
            { letters: ['ג','ז','ז'], meaning: 'Wolle scheren/Rasen mähen, Haarschnitt', ex: 'גָּזַז, גֵּז', cat: 'nature', level: 4 },
            { letters: ['נ','ש','ר'], meaning: 'Abfallen (Blätter/Haare), Adler', ex: 'נָשַׁר, נְשִׁירָה, נֶשֶׁר', cat: 'nature', level: 3 },
            { letters: ['ל','ב','ן'], meaning: 'Weiß machen, weiß, Mond', ex: 'הִלְבִּין, לָבָן, לְבָנָה', cat: 'nature', level: 1 },
            { letters: ['ש','ח','ר'], meaning: 'Schwarz werden, schwarz, Morgendämmerung', ex: 'הִשְׁחִיר, שָׁחוֹר, שַׁחַר', cat: 'nature', level: 1 },
            { letters: ['א','ד','ם'], meaning: 'Rot werden, rot, Mensch, Erde', ex: 'הֶאֱדִים, אָדוֹם, אָדָם', cat: 'nature', level: 1 },
            { letters: ['י','ר','ק'], meaning: 'Grün werden, grün, Gemüse', ex: 'יָרוֹק, יְרָקוֹת', cat: 'nature', level: 1 },
            { letters: ['כ','ח','ל'], meaning: 'Blau werden, blau, hellblau', ex: 'כָּחוֹל, כְּחַלְחַל', cat: 'nature', level: 1 },
            { letters: ['צ','ה','ב'], meaning: 'Gelb werden, gelb', ex: 'הִצְהִיב, צָהוֹב', cat: 'nature', level: 1 },
            // === ЗОЛОТОЙ ФОНД 500+ КОРНЕЙ ИВРИТА ===
            { letters: ['ת','ר','ג','ל'], meaning: 'Trainieren, Übung, Training (4 Buchstaben)', ex: 'תִּרְגֵּל, לְתַרְגֵּל, תַּרְגִּיל', cat: 'speech', level: 2, isQuad: true },
            { letters: ['א','פ','י','ן'], meaning: 'Charakterisieren, Merkmal (4 Buchstaben)', ex: 'אִפְיֵן, לְאַפְיֵן, אִפְיוּן', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','מ','ח','ר'], meaning: 'Kalkulieren, Preiskalkulation (4 Buchstaben)', ex: 'תִּמְחֵר, לְתַמְחֵר, תִּמְחוּר', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ת','ק','צ','ר'], meaning: 'Zusammenfassen, Zusammenfassung, Notizen (4 Buchstaben)', ex: 'תִּקְצֵר, לְתַקְצֵר, תַּקְצִיר', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','ח','מ','ן'], meaning: 'Tricksen, Regeln umgehen (4 Buchstaben)', ex: 'תִּחְמֵן, לְתַחְמֵן, תַּחְמוּן', cat: 'daily', level: 4, isQuad: true },
            { letters: ['מ','מ','ש','ק'], meaning: 'Verknüpfen, Schnittstelle (4 Buchstaben)', ex: 'מִמְשֵׁק, מִמְשָׁק', cat: 'speech', level: 4, isQuad: true },
            { letters: ['א','ת','ג','ר'], meaning: 'Herausfordern, Herausforderung (4 Buchstaben)', ex: 'אִתְגֵּר, לְאַתְגֵּר, אֶתְגָּר', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','כ','ל','ל'], meaning: 'Verbessern, Modernisierung (4 Buchstaben)', ex: 'שִׁכְלֵל, לְשַׁכְלֵל, שִׁכְלוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ג','ל','ג','ל'], meaning: 'Rollen, Rad, Seelenwanderung (4 Buchstaben)', ex: 'גִּלְגֵּל, לְגַלְגֵּל, גַּלְגַּל', cat: 'action', level: 2, isQuad: true },
            { letters: ['נ','ד','נ','ד'], meaning: 'Schaukeln, Schaukel, nerven (4 Buchstaben)', ex: 'נִדְנֵד, לְנַדְנֵד, נַדְנֵדָה', cat: 'action', level: 2, isQuad: true },
            { letters: ['צ','ח','צ','ח'], meaning: 'Zähne putzen/Schuhe putzen, Politur (4 Buchstaben)', ex: 'צִחְצֵחַ, לְצַחְצֵחַ, צִחְצוּחַ', cat: 'daily', level: 2, isQuad: true },
            { letters: ['פ','ט','פ','ט'], meaning: 'Plaudern, Geplauder, Plappermaul (4 Buchstaben)', ex: 'פִּטְפֵּט, לְפַטְפֵּט, פַּטְפְּטָן', cat: 'speech', level: 2, isQuad: true },
            { letters: ['צ','פ','צ','ף'], meaning: 'Hupen, piepen, Tweet/Zwitschern (4 Buchstaben)', ex: 'צִפְצֵף, לְצַפְצֵף, צִפְצוּף', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ר','ש','ר','ש'], meaning: 'Rascheln, Rascheln (4 Buchstaben)', ex: 'רִשְׁרֵשׁ, לְרַשְׁרֵשׁ, רִשְׁרוּשׁ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','צ','נ','ץ'], meaning: 'Flackern, blinken, Blinker (4 Buchstaben)', ex: 'נִצְנֵץ, לְנַצְנֵץ, נִצְנוּץ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ט','ל','ט','ל'], meaning: 'Schütteln, wiegen, Erschütterung (4 Buchstaben)', ex: 'טִלְטֵל, לְטַלְטֵל, טִלְטוּל', cat: 'action', level: 4, isQuad: true },
            { letters: ['פ','ל','ל'], meaning: 'Beten, Gebet, Gebetbuch', ex: 'הִתְפַּלֵּל, תְּפִילָּה', cat: 'speech', level: 2 },
            { letters: ['ק','ד','ש'], meaning: 'Heiligen, heilig, Kiddusch, Heiligtum', ex: 'קִידֵּשׁ, קָדוֹשׁ, קִידּוּשׁ', cat: 'speech', level: 2 },
            { letters: ['ח','ג','ג'], meaning: 'Feiern, Feiertag, Feier', ex: 'חָגַג, חַג, חֲגִיגָה', cat: 'daily', level: 1 },
            { letters: ['צ','ו','ם'], meaning: 'Fasten, Fasttag', ex: 'צָם, צוֹם', cat: 'daily', level: 2 },
            { letters: ['נ','ד','ר'], meaning: 'Geloben, Gelübde, selten', ex: 'נָדַר, נֶדֶר, נָדִיר', cat: 'speech', level: 4 },
            { letters: ['ש','ב','ע'], meaning: 'Schwören / satt werden, Schwur, satt', ex: 'נִשְׁבַּע, שְׁבוּעָה, שָׂבֵעַ', cat: 'speech', level: 3 },
            { letters: ['ס','פ','ד'], meaning: 'Betrauern, Grabrede', ex: 'סָפַד, הֶסְפֵּד', cat: 'speech', level: 4 },
            { letters: ['ב','ש','ר'], meaning: 'Verkünden, frohe Botschaft / Fleisch', ex: 'בִּישֵּׂר, בְּשׂוֹרָה, בָּשָׂר', cat: 'speech', level: 3 },
            { letters: ['ח','י','ד'], meaning: 'Ein Rätsel aufgeben, Rätsel', ex: 'חָד, חִידָה', cat: 'speech', level: 2 },
            { letters: ['ח','ר','ז'], meaning: 'Reimen / auffädeln, Reim, Perle', ex: 'חָרַז, חָרוּז', cat: 'speech', level: 3 },
            { letters: ['נ','ג','ד'], meaning: 'Sich widersetzen / erzählen, gegen, Erzählung (Aggada)', ex: 'הִתְנַגֵּד, נֶגֶד, הִגִּיד, הַגָּדָה', cat: 'speech', level: 2 },
            { letters: ['ת','מ','ה'], meaning: 'Sich wundern, Verwunderung', ex: 'תָּמַהּ, תְּמִיהָה', cat: 'speech', level: 4 },
            { letters: ['ס','ת','ר'], meaning: 'Widersprechen / verbergen, Widerspruch, Geheimnis', ex: 'סָתַר, סְתִירָה, סֵתֶר', cat: 'speech', level: 3 },
            { letters: ['ג','ל','ם'], meaning: 'Verkörpern, Kokon, Rohstoff', ex: 'גִּילֵּם, גּוֹלֶם, גְּלָמִי', cat: 'speech', level: 4 },
            { letters: ['ס','מ','ל'], meaning: 'Symbolisieren, Symbol, Emblem', ex: 'סִימֵּל, סֵמֶל', cat: 'speech', level: 2 },
            { letters: ['ר','מ','ז'], meaning: 'Andeuten, Andeutung, Ampel', ex: 'רָמַז, רֶמֶז, רַמְזוֹר', cat: 'speech', level: 2 },
            { letters: ['ה','ס','ס'], meaning: 'Zögern, Unentschlossenheit', ex: 'הִיסֵּס, הִיסּוּס', cat: 'speech', level: 3 },
            { letters: ['ח','ר','ט'], meaning: 'Bedauern, Reue / gravieren', ex: 'הִתְחָרֵט, חֲרָטָה', cat: 'speech', level: 3 },
            { letters: ['ז','ו','ז'], meaning: 'Sich bewegen, verschieben, Bewegung', ex: 'זָז, הֵזִיז, תְּזוּזָה', cat: 'action', level: 1 },
            { letters: ['נ','ו','ע'], meaning: 'Sich fortbewegen, Bewegung, Vokal', ex: 'נָע, תְּנוּעָה, מָנוֹעַ', cat: 'action', level: 2 },
            { letters: ['ס','ע','ר'], meaning: 'Toben, Sturm, Unwetter', ex: 'סָעַר, סְעָרָה, סוֹעֵר', cat: 'nature', level: 3 },
            { letters: ['ר','ע','ד'], meaning: 'Zittern, Zittern, Erdbeben', ex: 'רָעַד, רְעִידָה', cat: 'action', level: 3 },
            { letters: ['נ','ע','ר'], meaning: 'Ausschütteln / Jüngling, Jugend', ex: 'נִיעֵר, נַעַר, נוֹעַר', cat: 'action', level: 2 },
            { letters: ['ח','ב','ק'], meaning: 'Umarmen, Umarmung', ex: 'חִיבֵּק, חִיבּוּק', cat: 'action', level: 1 },
            { letters: ['נ','ש','ק'], meaning: 'Küssen / bewaffnen, Kuss, Waffe', ex: 'נִישֵּׁק, נְשִׁיקָה, נֶשֶׁק', cat: 'action', level: 1 },
            { letters: ['ל','ט','ף'], meaning: 'Streicheln, liebkosen, Streicheln', ex: 'לִיטֵּף, לִיטוּף', cat: 'action', level: 2 },
            { letters: ['מ','ח','א'], meaning: 'Applaudieren / protestieren, Beifall, Protest', ex: 'מָחָא, מְחָאָה', cat: 'action', level: 3 },
            { letters: ['כ','ר','ע'], meaning: 'Niederknien, den Mut verlieren', ex: 'כָּרַע, כְּרִיעָה', cat: 'action', level: 4 },
            { letters: ['ש','כ','ב'], meaning: 'Liegen, sich hinlegen, Schicht', ex: 'שָׁכַב, שְׁכָבָה', cat: 'action', level: 1 },
            { letters: ['ז','ק','ף'], meaning: 'Aufrichten, heben, senkrecht', ex: 'זָקַף, זָקוּף', cat: 'action', level: 3 },
            { letters: ['כ','פ','ף'], meaning: 'Beugen, unterordnen, untergeordnet', ex: 'כָּפַף, כָּפוּף', cat: 'action', level: 3 },
            { letters: ['מ','ת','ח'], meaning: 'Spannen, anstrengen, Spannung', ex: 'מָתַח, מֶתַח, מְתִיחָה', cat: 'action', level: 2 },
            { letters: ['ר','פ','ה'], meaning: 'Schwächen, entspannen, schwach', ex: 'רָפָה, הִרְפָּה, רָפוּי', cat: 'action', level: 3 },
            { letters: ['ס','ח','ב'], meaning: 'Ziehen, schleppen, Bürokratie', ex: 'סָחַב, סְחִיבָה', cat: 'action', level: 3 },
            { letters: ['ג','ר','ר'], meaning: 'Abschleppen, ziehen, Abschleppwagen', ex: 'גָּרַר, גְּרָר, גְּרִירָה', cat: 'action', level: 3 },
            { letters: ['ה','ד','ף'], meaning: 'Abstoßen, einen Schlag abwehren', ex: 'הָדַף, הֲדִיפָה', cat: 'action', level: 4 },
            { letters: ['ב','ל','ם'], meaning: 'Bremsen, zurückhalten, Bremse', ex: 'בָּלַם, בֶּלֶם, בְּלִימָה', cat: 'action', level: 3 },
            { letters: ['א','ו','ץ'], meaning: 'Sich beeilen, beschleunigen, Beschleunigung', ex: 'אָץ, הֵאִיץ, הַאֲצָה', cat: 'action', level: 3 },
            { letters: ['ע','ק','ף'], meaning: 'Überholen, umfahren, Umgehung', ex: 'עָקַף, עֲקִיפָה, עוֹקֵף', cat: 'action', level: 3 },
            { letters: ['ח','ל','ץ'], meaning: 'Retten, befreien / Schuhe ausziehen', ex: 'חִילֵּץ, חִילוּץ', cat: 'action', level: 3 },
            { letters: ['א','פ','ן'], meaning: 'Rad fahren, Rad, Mode', ex: 'אוֹפַן, אוֹפַנַּיִם, אוֹפְנָה', cat: 'daily', level: 2 },
            { letters: ['צ','ר','ף'], meaning: 'Verbinden, sich anschließen, Goldschmied', ex: 'צֵירֵף, הִצְטָרֵף, צוֹרֵף', cat: 'daily', level: 2 },
            { letters: ['נ','ת','ק'], meaning: 'Abschalten, trennen, Bruch', ex: 'נִיתֵּק, נִיתּוּק', cat: 'daily', level: 2 },
            { letters: ['ע','מ','ס'], meaning: 'Beladen, Last, Stau', ex: 'עָמַס, עוֹמֶס', cat: 'daily', level: 3 },
            { letters: ['א','ר','ז'], meaning: 'Verpacken, Verpackung, Zeder', ex: 'אָרַז, אֲרִיזָה, אֶרֶז', cat: 'daily', level: 2 },
            { letters: ['ש','ק','ל'], meaning: 'Wiegen, abwägen, Gewicht, Schekel', ex: 'שָׁקַל, מִשְׁקָל, שֶׁקֶל', cat: 'daily', level: 1 },
            { letters: ['מ','ד','ד'], meaning: 'Messen, Größe, Index', ex: 'מָדַד, מִידָּה, מָדָד', cat: 'daily', level: 2 },
            { letters: ['ז','ו','ל'], meaning: 'Billiger werden, billig, Verbilligung', ex: 'הוֹזִיל, זוֹל, הוֹזָלָה', cat: 'daily', level: 1 },
            { letters: ['י','ק','ר'], meaning: 'Teurer werden, teuer, Teuerung', ex: 'הִתְיַיקֵּר, יָקָר, יוֹקֶר', cat: 'daily', level: 1 },
            { letters: ['ע','ש','ר'], meaning: 'Reich werden, reich, Reichtum, zehn', ex: 'הִתְעַשֵּׁר, עָשִׁיר, עוֹשֶׁר', cat: 'daily', level: 2 },
            { letters: ['ע','נ','י'], meaning: 'Arm werden, arm, Armut', ex: 'עָנִי, עוֹנִי', cat: 'daily', level: 2 },
            { letters: ['נ','ד','ב'], meaning: 'Spenden, Freiwilliger, großzügig', ex: 'הִתְנַדֵּב, מִתְנַדֵּב, נְדִיבוּת', cat: 'daily', level: 2 },
            { letters: ['ק','ב','ץ'], meaning: 'Sammeln, Gruppe, Kibbuz', ex: 'קִיבֵּץ, קְבוּצָה, קִיבּוּץ', cat: 'daily', level: 2 },
            { letters: ['א','ג','ד'], meaning: 'Vereinen, Verband, Genossenschaft', ex: 'אִיגֵּד, אִיגּוּד, אֲגֻדָּה', cat: 'daily', level: 3 },
            { letters: ['נ','ש','א'], meaning: 'Tragen / heiraten, Präsident, Thema', ex: 'נָשָׂא, נָשִׂיא, נוֹשֵׂא', cat: 'daily', level: 2 },
            { letters: ['פ','ט','ר'], meaning: 'Entlassen / befreien, Entlassung', ex: 'פִּיטֵּר, פִּיטּוּרִים, פָּטוּר', cat: 'daily', level: 2 },
            { letters: ['ע','ס','ק'], meaning: 'Sich beschäftigen, anstellen, Geschäft, Sache', ex: 'עָסַק, עֵסֶק, תַּעֲסוּקָה', cat: 'daily', level: 2 },
            { letters: ['ס','ח','ר'], meaning: 'Handeln, Handel, Händler', ex: 'סָחַר, מִסְחָר, סוֹחֵר', cat: 'daily', level: 2 },
            { letters: ['י','ב','א'], meaning: 'Importieren, Import, Importeur', ex: 'יִיבֵּא, יְבוּא, יְבוּאָן', cat: 'daily', level: 3 },
            { letters: ['ש','ו','ק'], meaning: 'Vermarkten, Marketing, Markt', ex: 'שִׁיוֵּק, שִׁיוּוּק, שׁוּק', cat: 'daily', level: 2 },
            { letters: ['ד','מ','ם'], meaning: 'Bluten / schweigen, Blut, Stille', ex: 'דִּימֵּם, דָּם, דְּמָמָה', cat: 'nature', level: 3 },
            { letters: ['י','ז','ע'], meaning: 'Schwitzen, Schweiß', ex: 'הִזִּיעַ, זֵיעָה', cat: 'nature', level: 2 },
            { letters: ['ר','ד','ם'], meaning: 'Einschlafen, Narkose, Schläfrigkeit', ex: 'נִרְדַּם, הַרְדָּמָה', cat: 'nature', level: 2 },
            { letters: ['ז','ק','ן'], meaning: 'Alt werden, alt, alter Mann, Bart', ex: 'הִזְדַּקֵּן, זָקֵן, זִקְנָה', cat: 'nature', level: 1 },
            { letters: ['צ','ע','ר'], meaning: 'Jünger werden / betrüben, jung, Bedauern', ex: 'צָעִיר, צַעַר', cat: 'nature', level: 1 },
            { letters: ['ב','ג','ר'], meaning: 'Erwachsen werden, erwachsen, Abiturzeugnis', ex: 'הִתְבַּגֵּר, מְבוּגָּר, בַּגְרוּת', cat: 'nature', level: 2 },
            { letters: ['נ','ב','ל'], meaning: 'Welken, verwelken, Harfe', ex: 'נָבַל, נְבִילָה, נֵבֶל', cat: 'nature', level: 3 },
            { letters: ['נ','ט','ע'], meaning: 'Bäume pflanzen, Plantage, Setzling', ex: 'נָטַע, מַטָּע, נְטִיעָה', cat: 'nature', level: 3 },
            { letters: ['ש','ק','ה'], meaning: 'Tränken, gießen, Getränk, Bewässerung', ex: 'הִשְׁקָה, מַשְׁקֶה, הַשְׁקָיָה', cat: 'nature', level: 2 },
            { letters: ['ל','ח','ח'], meaning: 'Befeuchten, Feuchtigkeit, feucht', ex: 'לַח, לַחוּת', cat: 'nature', level: 3 },
            { letters: ['ג','ו','ן'], meaning: 'Abwechseln, Farbton, Vielfalt', ex: 'גִּיוֵּן, גָּוֶן, מְגֻוָּן', cat: 'nature', level: 3 },
            { letters: ['ל','כ','ל','ך'], meaning: 'Beschmutzen, Schmutz, schmutzig (4 Buchstaben)', ex: 'לִכְלֵךְ, לְלַכְלֵךְ, לִכְלוּךְ', cat: 'daily', level: 1, isQuad: true },
            { letters: ['ב','ל','ג','ן'], meaning: 'Unordnung machen, Durcheinander (4 Buchstaben)', ex: 'בִּלְגֵּן, לְבַלְגֵּן, בָּלָגָן', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ח','ס','ר'], meaning: 'Fehlen, Mangel, Minus', ex: 'חָסֵר, חִיסָּרוֹן, חוֹסֶר', cat: 'nature', level: 1 },
            { letters: ['י','ת','ר'], meaning: 'Übrig bleiben, Vorteil, überflüssig', ex: 'יוֹתֵר, יִתְרוֹן, מְיוּתָּר', cat: 'nature', level: 2 },
            { letters: ['מ','ת','ן'], meaning: 'Mildern, gemäßigt, Mäßigung', ex: 'מִיתֵּן, מָתוּן, מְתִינוּת', cat: 'nature', level: 3 },
            { letters: ['ק','צ','ן'], meaning: 'Verschärfen, Radikalisierung, Offizier', ex: 'הִקְצִין, הַקְצָנָה, קָצִין', cat: 'nature', level: 3 },
            { letters: ['ש','ע','מ','ם'], meaning: 'Langweilen, Langeweile, langweilig (4 Buchstaben)', ex: 'שִׁעֲמֵם, לְשַׁעֲמֵם, שִׁעֲמוּם', cat: 'action', level: 4, isQuad: true },
            { letters: ['א','פ','ס','ן'], meaning: 'Einlagern, Lager, Hosting (4 Buchstaben)', ex: 'אִפְסֵן, לְאַפְסֵן, אִפְסוּן', cat: 'daily', level: 3, isQuad: true },
            { letters: ['פ','ט','ר','ל'], meaning: 'Patrouillieren, Patrouille (4 Buchstaben)', ex: 'פִּטְרֵל, לְפַטְרֵל, פַּטְרוֹל', cat: 'action', level: 4, isQuad: true },
            { letters: ['כ','ר','ס','ם'], meaning: 'Nagen, zerfressen, Nagetier (4 Buchstaben)', ex: 'כִּרְסֵם, לְכַרְסֵם, כַּרְסוּם', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ק','ש','ק','ש'], meaning: 'Quatschen, plappern, Gequatsche (4 Buchstaben)', ex: 'קִשְׁקֵשׁ, לְקַשְׁקֵשׁ, קִשְׁקוּשׁ', cat: 'speech', level: 4, isQuad: true },
            { letters: ['מ','ל','מ','ל'], meaning: 'Murmeln, plappern, Gemurmel (4 Buchstaben)', ex: 'מִלְמֵל, לְמַלְמֵל, מִלְמוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','מ','ר','ר'], meaning: 'Schauder auslösen, Gänsehaut (4 Buchstaben)', ex: 'צִמְרֵר, צְמַרְמוֹרֶת', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ג','מ','ג','ם'], meaning: 'Stottern, Stottern (4 Buchstaben)', ex: 'גִּמְגֵּם, לְגַמְגֵּם, גִּמְגוּם', cat: 'speech', level: 3, isQuad: true },
            { letters: ['פ','ר','פ','ר'], meaning: 'Flattern, Schmetterling (4 Buchstaben)', ex: 'פִּרְפֵּר, פַּרְפַּר', cat: 'nature', level: 3, isQuad: true },
            { letters: ['כ','כ','ב'], meaning: 'Glänzen, Stern, Filmstar', ex: 'כִּיכֵּב, כּוֹכָב', cat: 'nature', level: 2 },
            { letters: ['י','ר','ח'], meaning: 'Leuchten (vom Mond), Mond, Monat', ex: 'יָרֵחַ, יַרְחוֹן', cat: 'nature', level: 2 },
            { letters: ['ע','נ','ן'], meaning: 'Sich bewölken, Wolke, Bewölkung', ex: 'מְעוּנָּן, עָנָן, עֲנָנוּת', cat: 'nature', level: 2 },
            { letters: ['ש','ל','ג'], meaning: 'Schneien, Schnee, verschneit', ex: 'יָרַד שֶׁלֶג, שֶׁלֶג, מֻשְׁלָג', cat: 'nature', level: 2 },
            { letters: ['ב','ר','ד'], meaning: 'Hagel (Wetter)', ex: 'בָּרָד', cat: 'nature', level: 3 },
            { letters: ['ק','ש','ת'], meaning: 'Regenbogen, Bogen (Waffe), Schütze', ex: 'קֶשֶׁת, קַשָּׁת', cat: 'nature', level: 3 },
            { letters: ['ג','ל','ל'], meaning: 'Rollen, Welle, Schriftrolle, wegen', ex: 'גָּלַל, גַּל, מְגִילָּה', cat: 'nature', level: 3 },
            { letters: ['ח','ו','ף'], meaning: 'Ufer, Strand, Küste', ex: 'חוֹף, חוֹפִים', cat: 'nature', level: 1 },
            { letters: ['ה','ר','ר'], meaning: 'Berg, Berge, gebirgig', ex: 'הַר, הָרִים, הֲרָרִי', cat: 'nature', level: 2 },
            { letters: ['י','ע','ר'], meaning: 'Wald, Wald- (Adj.), Aufforstung', ex: 'יַעַר, יְעָרוֹת, יִיעוּר', cat: 'nature', level: 2 },
            { letters: ['ש','ד','ה'], meaning: 'Feld, Arena, landwirtschaftlich', ex: 'שָׂדֶה, שָׂדוֹת', cat: 'nature', level: 2 },
            { letters: ['כ','פ','ר'], meaning: 'Dorf, ländlich / leugnen', ex: 'כְּפָר, כַּפְרִי', cat: 'daily', level: 2 },
            { letters: ['ע','י','ר'], meaning: 'Stadt, städtisch, Rathaus', ex: 'עִיר, עִירוֹנִי, עִירִיָּה', cat: 'daily', level: 1 },
            { letters: ['ב','נ','ק'], meaning: 'Bankwesen, Bank, Bankier', ex: 'בַּנְק, בַּנְקַאי, בַּנְקָאוּת', cat: 'daily', level: 2 },
            { letters: ['כ','ס','ף'], meaning: 'Silber, Geld, Geld- (Adj.)', ex: 'כֶּסֶף, כַּסְפִּי, כַּסְפּוֹמָט', cat: 'daily', level: 1 },
            { letters: ['ז','ה','ב'], meaning: 'Gold, golden', ex: 'זָהָב, זָהוּב', cat: 'nature', level: 2 },
            { letters: ['ב','ר','ז','ל'], meaning: 'Mit Eisen beschlagen, Eisen (4 Buchstaben)', ex: 'בַּרְזֶל, בִּרְזֵל', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','ח','ש'], meaning: 'Raten, Schlange, Kupfer', ex: 'נִיחֵשׁ, נָחָשׁ, נְחוֹשֶׁת', cat: 'speech', level: 2 },
            { letters: ['א','ב','ן'], meaning: 'Versteinern, Stein, Edelstein', ex: 'אֶבֶן, אֲבָנִים, מְאוּבָּן', cat: 'nature', level: 2 },
            { letters: ['ח','ו','ל'], meaning: 'Sand, Sande, Dünen', ex: 'חוֹל, חוֹלוֹת', cat: 'nature', level: 2 },
            { letters: ['ק','ר','ק','ע'], meaning: 'Landen, Erde, Boden (4 Buchstaben)', ex: 'קַרְקַע, קִרְקֵעַ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['צ','פ','ן'], meaning: 'Verschlüsseln / verstecken, Norden, Code/Chiffre', ex: 'הִצְפִּין, צָפוֹן, צוֹפֶן', cat: 'nature', level: 3 },
            { letters: ['ד','ר','ם'], meaning: 'Nach Süden ziehen, Süden, südlich', ex: 'הִדְרִים, דָּרוֹם, דְּרוֹמִי', cat: 'nature', level: 2 },
            { letters: ['צ','ד','ד'], meaning: 'Partei ergreifen, Seite, Profil', ex: 'צִידֵּד, צַד, צְדָדִי', cat: 'nature', level: 2 },
            { letters: ['ב','ט','ן'], meaning: 'Schwangerschaft, Bauch, Futter (Stoff)', ex: 'בֶּטֶן, בִּטְנָה', cat: 'nature', level: 2 },
            { letters: ['ר','א','ש'], meaning: 'Leiten, Kopf, Kapitel, erster', ex: 'רֹאשׁ, רִאשׁוֹן, רָאשִׁי', cat: 'daily', level: 1 },
            { letters: ['ר','ג','ל'], meaning: 'Spionieren / gewöhnen, Fuß, zu Fuß, Gewohnheit', ex: 'רִיגֵּל, רֶגֶל, הֶרְגֵּל', cat: 'action', level: 2 },
            { letters: ['ע','י','ן'], meaning: 'Durchsehen, Auge, Quelle', ex: 'עִיֵּין, עַיִן, מַעְיָן', cat: 'speech', level: 2 },
            { letters: ['א','ז','ן'], meaning: 'Ausgleichen / zuhören, Ohr, Gleichgewicht', ex: 'אִיזֵּן, אוֹזֶן, אִיזּוּן', cat: 'nature', level: 3 },
            { letters: ['ל','ב','ב'], meaning: 'Bezaubern, Herz, herzlich', ex: 'לִיבֵּב, לֵב, לְבָבִי', cat: 'daily', level: 2 },
        ];
