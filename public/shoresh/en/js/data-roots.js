/**
 * ============================================================================
 * МОДУЛЬ 2: БАЗА ДЕТАЛЬНО РАЗОБРАННЫХ КОРНЕЙ И КАТАЛОГ 100+ КОРНЕЙ ИВРИТА
 * ============================================================================
 */

const DETAILED_ROOTS = [
            // === УРОВЕНЬ 1: НОВИЧОК ===
            {
                id: 'ktv', level: 1, letters: ['כ', 'ת', 'ב'], display: 'כ-ת-ב',
                meaning: 'Letter, writing, text', category: 'speech',
                words: [
                    { id: 'katav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'כתב', nikkudParts: { p: '', r1: 'כָּ', i1: '', r2: 'תַ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'katáv', meaning: 'he wrote / has written', model: 'Binyan Pa’al (past)', note: 'A pure three-letter root without prefixes or endings.' },
                    { id: 'kotev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'כותב', nikkudParts: { p: '', r1: 'כּ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'kotév', meaning: 'writes (pres., m.)', model: 'Binyan Pa’al (pres.)', note: 'Infix ו (sound “o”) after the 1st root letter.' },
                    { id: 'yikhtov', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_fut', plain: 'יכתוב', nikkudParts: { p: 'יִ', r1: 'כְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'yichtóv', meaning: 'he will write (fut.)', model: 'Binyan Pa’al (fut.)', note: 'Future-tense prefix יִ- + infix ו.' },
                    { id: 'likhtov', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לכתוב', nikkudParts: { p: 'לִ', r1: 'כְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'lichtóv', meaning: 'to write (infinitive)', model: 'Infinitive (Shem ha-po’al)', note: 'Infinitive prefix לִ- at the start of the word.' },
                    { id: 'ktiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'כתיבה', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'תִ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'ktivá', meaning: 'writing, spelling', model: 'Mishkal קְטִילָה (Action)', note: 'Infix י + ending ה (-a) form a noun of process.' },
                    { id: 'mikhtav', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מכתב', nikkudParts: { p: 'מִ', r1: 'כְ', i1: '', r2: 'תָּ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'michtáv', meaning: 'letter (mail)', model: 'Mishkal מִקְטָל', note: 'The prefix מִ- turns an action into a resulting object.' },
                    { id: 'ktovet', prefix: '', infix1: '', infix2: 'ו', suffix: 'ת', scheme: 'ktovet', plain: 'כתובת', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'ת', i2: 'וֹ', r3: 'בֶ', r4: '', s: 'ת' }, translit: 'któvet', meaning: 'address, inscription', model: 'Mishkal קְטוֹלֶת', note: 'A feminine noun with infix ו and ending -ת.' },
                    { id: 'katuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'כתוב', nikkudParts: { p: '', r1: 'כָּ', i1: '', r2: 'ת', i2: 'וּ', r3: 'ב', r4: '', s: '' }, translit: 'katúv', meaning: 'written / it is written', model: 'Pa’ul (passive participle)', note: 'Infix וּ after the 2nd root letter.' },
                    { id: 'katvan', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'כתבן', nikkudParts: { p: '', r1: 'כַּ', i1: '', r2: 'תְ', i2: '', r3: 'בָ', r4: '', s: 'ן' }, translit: 'katván', meaning: 'typist, typesetter', model: 'Mishkal קַטְלָן (Profession)', note: 'The suffix -ן (-an) marks the doer of the action.' },
                    { id: 'mikhtavim', prefix: 'מ', infix1: '', infix2: '', suffix: 'ים', scheme: 'mikhtav', plain: 'מכתבים', nikkudParts: { p: 'מִ', r1: 'כְ', i1: '', r2: 'תָּ', i2: '', r3: 'בִ', r4: '', s: 'ים' }, translit: 'michtavím', meaning: 'letters (pl.)', model: 'Mishkal מִקְטָל + pl.', note: 'Prefix מִ- + plural ending -ים.' },
                    { id: 'hitkatvut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התכתבות', nikkudParts: { p: 'הִתְ', r1: 'כַּ', i1: '', r2: 'תְּ', i2: '', r3: 'ב', r4: '', s: 'וּת' }, translit: 'hitkatvút', meaning: 'correspondence (mutual)', model: 'Mishkal הִתְקַטְּלוּת', note: 'Prefix הת- + suffix -ות express a mutual process.' }
                ]
            },
            {
                id: 'lmd', level: 1, letters: ['ל', 'מ', 'ד'], display: 'ל-מ-ד',
                meaning: 'Study, learning, teaching', category: 'speech',
                words: [
                    { id: 'lamad', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'למד', nikkudParts: { p: '', r1: 'לָ', i1: '', r2: 'מַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'lamád', meaning: 'he learned / studied', model: 'Binyan Pa’al (past)', note: 'The basic verb stem.' },
                    { id: 'lomed', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'לומד', nikkudParts: { p: '', r1: 'ל', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'loméd', meaning: 'learns (pres.)', model: 'Binyan Pa’al (pres.)', note: 'Infix ו after the 1st root letter.' },
                    { id: 'lilmod', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'ללמוד', nikkudParts: { p: 'לִ', r1: 'לְ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ד', r4: '', s: '' }, translit: 'lilmód', meaning: 'to learn (infinitive)', model: 'Infinitive (Pa’al)', note: 'Prefix לִ- before the root letter ל.' },
                    { id: 'talmid', prefix: 'ת', infix1: '', infix2: 'י', suffix: '', scheme: 'mikhtav', plain: 'תלמיד', nikkudParts: { p: 'תַּ', r1: 'לְ', i1: '', r2: 'מִ', i2: 'י', r3: 'ד', r4: '', s: '' }, translit: 'talmíd', meaning: 'student', model: 'Mishkal תַּקְטִיל', note: 'Prefix תַ- + infix י form a noun (student).' },
                    { id: 'limudim', prefix: '', infix1: '', infix2: 'ו', suffix: 'ים', scheme: 'katuv', plain: 'לימודים', nikkudParts: { p: '', r1: 'לִ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'דִ', r4: '', s: 'ים' }, translit: 'limudím', meaning: 'studies, classes (pl.)', model: 'Mishkal קִטּוּל', note: 'Masculine plural ending -ים.' },
                    { id: 'yilmad', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'paal_fut', plain: 'ילמד', nikkudParts: { p: 'יִ', r1: 'לְ', i1: '', r2: 'מַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'yilmád', meaning: 'he will learn (fut.)', model: 'Binyan Pa’al (fut.)', note: 'Future-tense prefix יִ-.' },
                    { id: 'melamed', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מלמד', nikkudParts: { p: 'מְ', r1: 'לַ', i1: '', r2: 'מֵּ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'melaméd', meaning: 'teaches / teacher (Pi’el)', model: 'Binyan Pi’el (pres.)', note: 'The prefix מְ- before the root forms the present tense of binyan Pi’el.' },
                    { id: 'talmida', prefix: 'ת', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'mikhtav', plain: 'תלמידה', nikkudParts: { p: 'תַּ', r1: 'לְ', i1: '', r2: 'מִ', i2: 'י', r3: 'דָ', r4: '', s: 'ה' }, translit: 'talmidá', meaning: 'student (f.)', model: 'Mishkal תַּקְטִילָה', note: 'Feminine of תַּלְמִיד with the ending -ָה.' }
                ]
            },
            {
                id: 'shmr', level: 1, letters: ['ש', 'מ', 'ר'], display: 'ש-מ-ר',
                meaning: 'Guarding, keeping, protection', category: 'action',
                words: [
                    { id: 'shamar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמר', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'shamár', meaning: 'he guarded / kept', model: 'Binyan Pa’al (past)', note: 'The source verb.' },
                    { id: 'shomer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שומר', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'shomér', meaning: 'guard / guards', model: 'Binyan Pa’al (pres.)', note: 'The present-tense pattern often denotes a profession.' },
                    { id: 'lishmor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשמור', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'lishmór', meaning: 'to guard, to keep', model: 'Infinitive (Pa’al)', note: 'Prefix לִ + vowel ו.' },
                    { id: 'shmira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'שמירה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'מִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'shmirá', meaning: 'guarding, duty shift', model: 'Mishkal קְטִילָה', note: 'Verbal noun from the verb לשמור.' },
                    { id: 'shamur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שמור', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'shamúr', meaning: 'kept / reserved', model: 'Pa’ul (passive participle)', note: 'Infix וּ (u) after the 2nd root letter expresses the result of the action.' },
                    { id: 'mishmar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'משמר', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mishmár', meaning: 'guard, watch, guards unit', model: 'Mishkal מִקְטָל', note: 'The prefix מִ- turns an action into an institution or place.' },
                    { id: 'mishmeret', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'משמרת', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מֶ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'mishméret', meaning: 'work shift, duty', model: 'Mishkal מִקְטֶלֶת', note: 'Prefix מִ- + feminine ending -ת.' },
                    { id: 'yishmor', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_fut', plain: 'ישמור', nikkudParts: { p: 'יִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'yishmór', meaning: 'he will guard (fut.)', model: 'Binyan Pa’al (fut.)', note: 'Prefix יִ- + infix ו.' }
                ]
            },
            {
                id: 'ptkh', level: 1, letters: ['פ', 'ת', 'ח'], display: 'פ-ת-ח',
                meaning: 'Opening, beginning, opening in a wall', category: 'action',
                words: [
                    { id: 'patakh', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'פתח', nikkudParts: { p: '', r1: 'פָּ', i1: '', r2: 'תַ', i2: '', r3: 'ח', r4: '', s: '' }, translit: 'patách', meaning: 'he opened', model: 'Binyan Pa’al (past)', note: 'Basic form.' },
                    { id: 'poteakh', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'פותח', nikkudParts: { p: '', r1: 'פּ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'potéach', meaning: 'opens', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
                    { id: 'liftoakh', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לפתוח', nikkudParts: { p: 'לִ', r1: 'פְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'חַ', r4: '', s: '' }, translit: 'liftóach', meaning: 'to open (infinitive)', model: 'Infinitive (Pa’al)', note: 'Prefix לִ- + infix ו.' },
                    { id: 'mafteakh', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מפתח', nikkudParts: { p: 'מַ', r1: 'פְ', i1: '', r2: 'תֵּ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'maftéach', meaning: 'key', model: 'Mishkal מַקְטֵל (Tool)', note: 'The prefix מַ- forms tools: what you open with — a key!' },
                    { id: 'patuakh', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'פתוח', nikkudParts: { p: '', r1: 'פָּ', i1: '', r2: 'ת', i2: 'וּ', r3: 'חַ', r4: '', s: '' }, translit: 'patúach', meaning: 'open / it is open', model: 'Pa’ul (passive participle)', note: 'The sign on shop doors: פָּתוּחַ.' },
                    { id: 'ptikha', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'פתיחה', nikkudParts: { p: '', r1: 'פְּ', i1: '', r2: 'תִ', i2: 'י', r3: 'חָ', r4: '', s: 'ה' }, translit: 'ptichá', meaning: 'opening, introduction', model: 'Mishkal קְטִילָה', note: 'Verbal noun: infix י + ending -ָה.' },
                    { id: 'hitpatkhut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התפתחות', nikkudParts: { p: 'הִתְ', r1: 'פַּ', i1: '', r2: 'תְּ', i2: '', r3: 'ח', r4: '', s: 'וּת' }, translit: 'hitpatchút', meaning: 'development, evolution', model: 'Mishkal הִתְקַטְּלוּת', note: 'Prefix הת- + suffix -ות.' },
                    { id: 'mitpateakh', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'מתפתח', nikkudParts: { p: 'מִתְ', r1: 'פַּ', i1: '', r2: 'תֵּ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'mitpatéach', meaning: 'develops / developing', model: 'Binyan Hitpa’el (pres.)', note: 'Prefix מת- (mit-).' }
                ]
            },
            {
                id: 'akl', level: 1, letters: ['א', 'כ', 'ל'], display: 'א-כ-ל',
                meaning: 'Food, nutrition, meal', category: 'daily',
                words: [
                    { id: 'akhal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'אכל', nikkudParts: { p: '', r1: 'אָ', i1: '', r2: 'כַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'achál', meaning: 'he ate / has eaten', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
                    { id: 'okhel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'אוכל', nikkudParts: { p: '', r1: 'א', i1: 'וֹ', r2: 'כֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'ochél', meaning: 'eats (also: food — óchel)', model: 'Binyan Pa’al (pres.)', note: 'Written the same for the verb “eats” and the noun “food”.' },
                    { id: 'leekhol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לאכול', nikkudParts: { p: 'לֶ', r1: 'אֱ', i1: '', r2: 'כ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'leechól', meaning: 'to eat (infinitive)', model: 'Infinitive (Pa’al)', note: 'Prefix לֶ- + vowel ו.' },
                    { id: 'akhila', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'אכילה', nikkudParts: { p: '', r1: 'אֲ', i1: '', r2: 'כִ', i2: 'י', r3: 'לָ', r4: '', s: 'ה' }, translit: 'achilá', meaning: 'eating, meal (process)', model: 'Mishkal קְטִילָה', note: 'Verbal noun from the verb לאכול.' },
                    { id: 'maakhal', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מאכל', nikkudParts: { p: 'מַ', r1: 'אֲ', i1: '', r2: 'כָ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'maachál', meaning: 'dish, food', model: 'Mishkal מַקְטָל', note: 'The prefix מַ- denotes a specific product/dish.' },
                    { id: 'yokhal', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'paal_fut', plain: 'יאכל', nikkudParts: { p: 'יֹ', r1: 'א', i1: '', r2: 'כַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'yochál', meaning: 'he will eat (fut.)', model: 'Binyan Pa’al (fut.)', note: 'Future-tense prefix י-.' },
                    { id: 'akhlan', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'אכלן', nikkudParts: { p: '', r1: 'אַ', i1: '', r2: 'כְ', i2: '', r3: 'לָ', r4: '', s: 'ן' }, translit: 'achlán', meaning: 'glutton, eater', model: 'Mishkal קַטְלָן', note: 'The suffix -ן (-an) denotes the bearer of a quality.' }
                ]
            },

            // === УРОВЕНЬ 2: БАЗОВЫЙ ===
            {
                id: 'spr', level: 2, letters: ['ס', 'פ', 'ר'], display: 'ס-פ-ר',
                meaning: 'Counting, story, book, library', category: 'speech',
                words: [
                    { id: 'sefer', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'ספר', nikkudParts: { p: '', r1: 'סֵ', i1: '', r2: 'פֶ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'séfer', meaning: 'book', model: 'Segolate noun קֶטֶל', note: 'Pure root with the vowels e-e.' },
                    { id: 'mispar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מספר', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'פָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mispár', meaning: 'number', model: 'Mishkal מִקְטָל', note: 'Prefix מִ- + root.' },
                    { id: 'sipur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'סיפור', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'פּ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'sipúr', meaning: 'story, tale', model: 'Mishkal קִטּוּל (Pi’el)', note: 'A noun from binyan Pi’el.' },
                    { id: 'sifriya', prefix: '', infix1: '', infix2: '', suffix: 'יה', scheme: 'ktiva', plain: 'ספריה', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'פְ', i2: '', r3: 'רִ', r4: '', s: 'יָּה' }, translit: 'sifriyá', meaning: 'library', model: 'Mishkal קִטְלִיָּה (Place)', note: 'The ending -iya for a place of storage.' },
                    { id: 'safran', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'ספרן', nikkudParts: { p: '', r1: 'סַ', i1: '', r2: 'פְ', i2: '', r3: 'רָ', r4: '', s: 'ן' }, translit: 'safrán', meaning: 'librarian', model: 'Mishkal קַטְלָן (Profession)', note: 'The ending -ן (-an) denotes a profession.' },
                    { id: 'lesaper', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לספר', nikkudParts: { p: 'לְ', r1: 'סַ', i1: '', r2: 'פֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'lesapér', meaning: 'to tell / to cut hair (inf. Pi’el)', model: 'Pi’el infinitive', note: 'Prefix לְ- + root.' },
                    { id: 'mesaper', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מספר', nikkudParts: { p: 'מְ', r1: 'סַ', i1: '', r2: 'פֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mesapér', meaning: 'tells / storyteller', model: 'Binyan Pi’el (pres.)', note: 'Written like מִסְפָּר (number), but vocalized as מְסַפֵּר!' },
                    { id: 'sfarim', prefix: '', infix1: '', infix2: '', suffix: 'ים', scheme: 'paal_past', plain: 'ספרים', nikkudParts: { p: '', r1: 'סְ', i1: '', r2: 'פָ', i2: '', r3: 'רִ', r4: '', s: 'ים' }, translit: 'sfarím', meaning: 'books (pl.)', model: 'Plural -ים', note: 'Root + masculine plural ending -ים.' }
                ]
            },
            {
                id: 'khshv', level: 2, letters: ['ח', 'ש', 'ב'], display: 'ח-ש-ב',
                meaning: 'Thought, calculation, computer, calculator', category: 'speech',
                words: [
                    { id: 'khashav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'חשב', nikkudParts: { p: '', r1: 'חָ', i1: '', r2: 'שַׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'chasháv', meaning: 'he thought / counted', model: 'Binyan Pa’al (past)', note: 'Basic verb.' },
                    { id: 'khoshev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'חושב', nikkudParts: { p: '', r1: 'ח', i1: 'וֹ', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'choshév', meaning: 'thinks (pres.)', model: 'Binyan Pa’al (pres.)', note: 'Infix ו after the 1st root letter.' },
                    { id: 'lakhshov', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לחשוב', nikkudParts: { p: 'לַ', r1: 'חְ', i1: '', r2: 'שׁ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'lachshóv', meaning: 'to think (infinitive)', model: 'Infinitive (Pa’al)', note: 'Prefix לַ- + infix ו.' },
                    { id: 'makhshev', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מחשב', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'machshév', meaning: 'computer (calculating machine)', model: 'Mishkal מַקְטֵל (Device)', note: 'The prefix מַ- denotes a device/appliance.' },
                    { id: 'makhshava', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'מחשבה', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שָׁ', i2: '', r3: 'בָ', r4: '', s: 'ה' }, translit: 'machshavá', meaning: 'thought, idea', model: 'Mishkal מַקְטָלָה', note: 'Prefix מַ- + feminine ending -ָה.' },
                    { id: 'makhshvon', prefix: 'מ', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'מחשבון', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שְׁ', i2: '', r3: 'ב', r4: '', s: 'וֹן' }, translit: 'machshevón', meaning: 'calculator (“little computer”)', model: 'Mishkal מַקְטְלוֹן (device/dimin.)', note: 'Prefix מַ- + the productive suffix -וֹן (-on) form compact devices!' },
                    { id: 'kheshbon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'חשבון', nikkudParts: { p: '', r1: 'חֶ', i1: '', r2: 'שְׁ', i2: '', r3: 'בּ', r4: '', s: 'וֹן' }, translit: 'cheshbón', meaning: 'bill (in a café/bank), arithmetic', model: 'Mishkal קֶטְלוֹן', note: 'Root + suffix -וֹן.' },
                    { id: 'khashuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'חשוב', nikkudParts: { p: '', r1: 'חָ', i1: '', r2: 'שׁ', i2: 'וּ', r3: 'ב', r4: '', s: '' }, translit: 'chashúv', meaning: 'important, significant', model: 'Pa’ul (adjective)', note: 'Infix וּ after the 2nd root letter.' },
                    { id: 'khshiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'חשיבה', nikkudParts: { p: '', r1: 'חֲ', i1: '', r2: 'שִׁ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'chashivá', meaning: 'thinking (process)', model: 'Mishkal קְטִילָה', note: 'Verbal noun of a process.' }
                ]
            },
            {
                id: 'kwn', level: 2, gizra: 'Hollow root (ע״ו)', letters: ['כ', 'ו', 'ן'], display: 'כ-ו-ן',
                meaning: 'Precision, direction, machine, program', category: 'daily',
                words: [
                    { id: 'nakhon', prefix: 'נ', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נכון', nikkudParts: { p: 'נָ', r1: 'כ', i1: '', r2: 'וֹ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'nachón', meaning: 'correct, right', model: 'Binyan Nif’al (adj.)', note: 'Prefix נָ- + the preserved root letter ו.' },
                    { id: 'makhon', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מכון', nikkudParts: { p: 'מָ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'ן', r4: '', s: '' }, translit: 'machón', meaning: 'institute, institution', model: 'Mishkal מָקוֹם (ע״ו)', note: 'Prefix מָ- + infix וֹ after the dropped middle letter.' },
                    { id: 'mekhona', prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ה', dropped2: true, scheme: 'ktiva', plain: 'מכונה', nikkudParts: { p: 'מְ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'נָ', r4: '', s: 'ה' }, translit: 'mechoná', meaning: 'machine, apparatus, mechanism', model: 'Mishkal מְקוֹלָה (ע״ו)', note: 'Prefix מְ- + infix וֹ + ending -ָה.' },
                    { id: 'mekhonit', prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ית', dropped2: true, scheme: 'me_o_it', plain: 'מכונית', nikkudParts: { p: 'מְ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'נ', r4: '', s: 'ִית' }, translit: 'mechonít', meaning: 'car, automobile', model: 'Mishkal מְקוֹלִית (vehicles)', note: 'The productive suffix -ִית (-it) marks vehicles.' },
                    { id: 'tokhnit', prefix: 'ת', infix1: 'ו', infix2: '', suffix: 'ית', dropped2: true, scheme: 'me_o_it', plain: 'תוכנית', nikkudParts: { p: 'תּוֹ', r1: 'כְ', i1: '', r2: '', i2: '', r3: 'נ', r4: '', s: 'ִית' }, translit: 'tochnít', meaning: 'program, plan, broadcast', model: 'Mishkal תּוֹכְנִית', note: 'Prefix ת- + infix ו + suffix -ִית.' },
                    { id: 'lekhaven', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לכוון', nikkudParts: { p: 'לְ', r1: 'כַ', i1: '', r2: 'וֵּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'lechavén', meaning: 'to direct, to tune (inf. Pi’el)', model: 'Infinitive Pi’el (consonant ו)', note: 'Here the middle ו acts as an ordinary consonant in Binyan Pi’el.' },
                    { id: 'kivun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'כיוון', nikkudParts: { p: '', r1: 'כִּ', i1: '', r2: 'וּ', i2: 'וּ', r3: 'ן', r4: '', s: '' }, translit: 'kivún', meaning: 'direction, course', model: 'Mishkal קִטּוּל (Pi’el)', note: 'Action noun from Binyan Pi’el.' },
                    { id: 'mekhuvan', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'מכוון', nikkudParts: { p: 'מְ', r1: 'כֻ', i1: '', r2: 'וָּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'mechuván', meaning: 'directed, tuned', model: 'Binyan Pu’al (participle)', note: 'Prefix מְ- + consonant ו.' }
                ]
            },
            {
                id: 'evr', level: 2, letters: ['ע', 'ב', 'ר'], display: 'ע-ב-ר',
                meaning: 'Crossing, the past, the Hebrew language', category: 'speech',
                words: [
                    { id: 'avar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עבר', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'בַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'avár', meaning: 'he passed (also: the past)', model: 'Binyan Pa’al (past)', note: 'The basic verb and the noun “the past”.' },
                    { id: 'over', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עובר', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'בֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ovér', meaning: 'passes / moves (house)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
                    { id: 'laavor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעבור', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'la’avór', meaning: 'to pass, to cross (inf.)', model: 'Infinitive (Pa’al)', note: 'Prefix לַ- + vowel ו.' },
                    { id: 'ivrit', prefix: '', infix1: '', infix2: '', suffix: 'ית', scheme: 'me_o_it', plain: 'עברית', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'בְ', i2: '', r3: 'ר', r4: '', s: 'ִית' }, translit: 'ivrít', meaning: 'Hebrew (language)', model: 'Language suffix -ִית', note: 'The suffix -ִית (-it) is the standard marker of language names.' },
                    { id: 'maavar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מעבר', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ma’avár', meaning: 'crossing, passage', model: 'Mishkal מַקְטָל', note: 'Prefix of place/action מַ-.' },
                    { id: 'haavara', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'העברה', nikkudParts: { p: 'הַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'ha’avará', meaning: 'transfer (of money/data), handing over', model: 'Mishkal הַקְטָלָה (Hif’il)', note: 'Prefix הַ- + ending -ָה (from לְהַעֲבִיר — to transfer/hand over).' },
                    { id: 'lehaavir', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להעביר', nikkudParts: { p: 'לְהַ', r1: 'עֲ', i1: '', r2: 'בִ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'lehaavír', meaning: 'to transfer, to hand over (inf.)', model: 'Infinitive Hif’il (לְהַ-)', note: 'Compound prefix לה- + infix י.' },
                    { id: 'avera', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עבירה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'בֵ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'averá', meaning: 'offense, misdeed', model: 'Noun קְטֵלָה', note: 'Root + ending -ָה.' }
                ]
            },
            {
                id: 'qwm', level: 2, gizra: 'Hollow root (ע״ו)', letters: ['ק', 'ו', 'ם'], display: 'ק-ו-ם',
                meaning: 'Standing up, existing, place', category: 'action',
                words: [
                    { id: 'kam', prefix: '', infix1: '', infix2: '', suffix: '', dropped2: true, scheme: 'paal_past', plain: 'קם', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: '', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'kam', meaning: 'he stood up / stands up', model: 'Hollow root (ע״ו) — Pa’al', note: 'In hollow roots, the middle ו drops out in the past and present tense.' },
                    { id: 'lakum', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_inf', plain: 'לקום', nikkudParts: { p: 'לָ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'lakúm', meaning: 'to stand up (infinitive)', model: 'Infinitive of a hollow root', note: 'Prefix לָ- + infix וּ instead of the dropped middle letter.' },
                    { id: 'makom', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מקום', nikkudParts: { p: 'מָ', r1: 'ק', i1: '', r2: '', i2: 'וֹ', r3: 'ם', r4: '', s: '' }, translit: 'makóm', meaning: 'place (lit. “where one stands”)', model: 'Mishkal מָקוֹם (ע״ו)', note: 'Place prefix מָ- + infix וֹ after the dropped 2nd root letter.' },
                    { id: 'tkuma', prefix: 'ת', infix1: '', infix2: 'ו', suffix: 'ה', dropped2: true, scheme: 'ktiva', plain: 'תקומה', nikkudParts: { p: 'תְּ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'מָ', r4: '', s: 'ה' }, translit: 'tkumá', meaning: 'revival, rebirth', model: 'Mishkal תְּקוּמָה', note: 'Prefix תְּ- + infix וּ + ending -ָה.' },
                    { id: 'yakum', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_fut', plain: 'יקום', nikkudParts: { p: 'יָ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'yakúm', meaning: 'he will stand up (fut.)', model: 'Future tense of a hollow root (ע״ו)', note: 'Prefix יָ- + infix וּ instead of the dropped 2nd letter.' },
                    { id: 'hakama', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped2: true, scheme: 'mikhtav', plain: 'הקמה', nikkudParts: { p: 'הֲ', r1: 'קָ', i1: '', r2: '', i2: '', r3: 'מָ', r4: '', s: 'ה' }, translit: 'hakamá', meaning: 'founding, creation, erection', model: 'Action noun Hif’il (ע״ו)', note: 'From the verb לְהָקִים (to found): prefix הֲ- + ending -ָה.' },
                    { id: 'lehakim', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', dropped2: true, scheme: 'hifil', plain: 'להקים', nikkudParts: { p: 'לְהָ', r1: 'ק', i1: '', r2: '', i2: 'ִי', r3: 'ם', r4: '', s: '' }, translit: 'lehakím', meaning: 'to found, to create (inf.)', model: 'Infinitive Hif’il (ע״ו)', note: 'Compound prefix לה- + infix י after the dropped middle ו.' }
                ]
            },

            // === УРОВЕНЬ 3: ПРОДВИНУТЫЙ ===
            {
                id: 'qdm', level: 3, letters: ['ק', 'ד', 'ם'], display: 'ק-ד-ם',
                meaning: 'Advancement, progress, forward', category: 'nature',
                words: [
                    { id: 'kadam', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קדם', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'דַ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'kadám', meaning: 'preceded', model: 'Binyan Pa’al (past)', note: 'The basic stem.' },
                    { id: 'hitkadem', prefix: 'הת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'התקדם', nikkudParts: { p: 'הִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'hitkadém', meaning: 'he advanced', model: 'Binyan Hitpa’el (past)', note: 'The prefix הת- expresses a reflexive action.' },
                    { id: 'lehitkadem', prefix: 'להת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להתקדם', nikkudParts: { p: 'לְהִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'lehitkadém', meaning: 'to advance, to develop (inf.)', model: 'Infinitive Hitpa’el (לְהִתְ-)', note: 'Compound infinitive prefix of the reflexive binyan להת-.' },
                    { id: 'mitkadem', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'מתקדם', nikkudParts: { p: 'מִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'mitkadém', meaning: 'advanced / advances', model: 'Binyan Hitpa’el (pres.)', note: 'The prefix מת- (mit-) marks the present tense in Hitpa’el.' },
                    { id: 'hitkadmut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התקדמות', nikkudParts: { p: 'הִתְ', r1: 'קַ', i1: '', r2: 'דְּ', i2: '', r3: 'מ', r4: '', s: 'וּת' }, translit: 'hitkadmút', meaning: 'progress, advancement', model: 'Mishkal הִתְקַטְּלוּת', note: 'Prefix הת- + ending of abstract nouns ות (-ut).' },
                    { id: 'kadima', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'megama', plain: 'קדימה', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'דִ', i2: 'י', r3: 'מָ', r4: '', s: 'ה' }, translit: 'kadíma', meaning: 'forward!', model: 'Adverb of direction (הֵא הַמְּגַמָּה)', note: 'Unstressed ending -ָה (stress on the second-to-last syllable: kadíma).' },
                    { id: 'mukdam', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מוקדם', nikkudParts: { p: 'מֻ', r1: 'קְ', i1: '', r2: 'דָּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'mukdám', meaning: 'early', model: 'Binyan Huf’al (adverb)', note: 'Prefix מ- before the root.' },
                    { id: 'kidum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'קידום', nikkudParts: { p: '', r1: 'קִ', i1: '', r2: 'דּ', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'kidúm', meaning: 'promotion (at work / SEO)', model: 'Mishkal קִטּוּל (Pi’el)', note: 'Action noun from Binyan Pi’el (לְקַדֵּם — to promote).' },
                    { id: 'lekadem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לקדם', nikkudParts: { p: 'לְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'lekadém', meaning: 'to promote, to welcome (inf.)', model: 'Pi’el infinitive', note: 'Prefix לְ- + root.' }
                ]
            },
            {
                id: 'trgm', level: 3, gizra: '4-letter root (מרובעים)', letters: ['ת', 'ר', 'ג', 'ם'], display: 'ת-ר-ג-ם',
                meaning: 'Translation, translator, to translate', category: 'speech',
                words: [
                    { id: 'tirgem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'תרגם', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'tirgém', meaning: 'he translated (into another language)', model: 'Binyan Pi’el (4-letter)', note: 'Four-letter roots are always conjugated in Binyan Pi’el, Pu’al or Hitpa’el.' },
                    { id: 'letargem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לתרגם', nikkudParts: { p: 'לְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'letargém', meaning: 'to translate (infinitive)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root consonants with no infixes!' },
                    { id: 'metargem', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתרגם', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'metargém', meaning: 'translator / translates', model: 'Binyan Pi’el (pres. / profession)', note: 'Prefix מְ- (me-) + the 4 root consonants.' },
                    { id: 'tirgum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תרגום', nikkudParts: { p: '', r1: 'תַּ', i1: '', r2: 'רְ', i2: '', r3: 'גּ', r4: 'וּם', s: '' }, translit: 'targúm', meaning: 'translation (text/result)', model: 'Mishkal קִטּוּל (4-letter)', note: 'The infix וּ (shuruk) goes between the 3rd and 4th root consonants!' },
                    { id: 'meturgam', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתורגם', nikkudParts: { p: 'מְ', r1: 'ת', i1: 'וּ', r2: 'רְ', i2: '', r3: 'גָּ', r4: 'ם', s: '' }, translit: 'meturgám', meaning: 'translated (pass. part.)', model: 'Binyan Pu’al (4-letter)', note: 'Prefix מְ- before the 4 root consonants.' },
                    { id: 'metargemet', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'meruba_inf', plain: 'מתרגמת', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֶּ', r4: 'מֶ', s: 'ת' }, translit: 'metargémet', meaning: 'translator (f.)', model: 'Pi’el f. (4-letter)', note: 'Prefix מְ- + the 4 root letters + feminine ending -ת.' }
                ]
            },
            {
                id: 'tlpn', level: 3, gizra: '4-letter root (מרובעים)', letters: ['ט', 'ל', 'פ', 'ן'], display: 'ט-ל-פ-ן',
                meaning: 'Telephone, to phone', category: 'daily',
                words: [
                    { id: 'tilpen', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'טלפן', nikkudParts: { p: '', r1: 'טִ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'tilpén', meaning: 'he phoned', model: 'Binyan Pi’el (4-letter)', note: 'The root is formed from the borrowed word “telephone” (ט-ל-פ-ן).' },
                    { id: 'letalpen', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לטלפן', nikkudParts: { p: 'לְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'letalpén', meaning: 'to phone (infinitive)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root letters.' },
                    { id: 'metalpen', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מטלפן', nikkudParts: { p: 'מְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'metalpén', meaning: 'phones (pres.)', model: 'Binyan Pi’el (pres.)', note: 'Prefix מְ- + the 4 root letters.' },
                    { id: 'telefon', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'טלפון', nikkudParts: { p: '', r1: 'טֶ', i1: '', r2: 'לֶ', i2: '', r3: 'פ', r4: 'וֹן', s: '' }, translit: 'télefon', meaning: 'telephone', model: 'Basic noun (4-letter)', note: 'Infix וֹ between the 3rd and 4th consonants.' },
                    { id: 'yetalfen', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'יטלפן', nikkudParts: { p: 'יְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'yetalpén', meaning: 'he will phone (fut.)', model: 'Future tense Pi’el (4-letter)', note: 'Prefix יְ- + the 4 root consonants.' },
                    { id: 'telefonim', prefix: '', infix1: '', infix2: 'ו', suffix: 'ים', scheme: 'meruba_n', plain: 'טלפונים', nikkudParts: { p: '', r1: 'טֶ', i1: '', r2: 'לֶ', i2: '', r3: 'פ', r4: 'וֹנִ', s: 'ים' }, translit: 'telefónim', meaning: 'telephones (pl.)', model: 'Plural (4-letter)', note: 'Infix וֹ + plural ending -ים.' }
                ]
            },
            {
                id: 'npl', level: 3, gizra: '1st letter Nun (חפ״ן)', letters: ['נ', 'פ', 'ל'], display: 'נ-פ-ל',
                meaning: 'Falling, waterfall, attack', category: 'action',
                words: [
                    { id: 'nafal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נפל', nikkudParts: { p: '', r1: 'נָ', i1: '', r2: 'פַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'nafál', meaning: 'he fell', model: 'Binyan Pa’al (past)', note: 'Without a prefix, the 1st letter נ does not drop out.' },
                    { id: 'nofel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'נופל', nikkudParts: { p: '', r1: 'נ', i1: 'וֹ', r2: 'פֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'nofél', meaning: 'falls (pres.)', model: 'Binyan Pa’al (pres.)', note: 'The 1st letter נ stays in place.' },
                    { id: 'yipol', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped1: true, scheme: 'paal_fut', plain: 'יפול', nikkudParts: { p: 'יִ', r1: '', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'yipól', meaning: 'he will fall (fut.)', model: 'Future tense of 1st-Nun roots (חפ״ן)', note: 'When the root letter נ gets a prefix (יִ-) in front of it, the letter נ assimilates (drops out)!' },
                    { id: 'mapal', prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מפל', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'פָּ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'mapál', meaning: 'waterfall', model: 'Mishkal מַקְטָל (חפ״ן)', note: 'The prefix מַ- absorbs the 1st letter נ: the result is מַפָּל.' },
                    { id: 'linpol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לנפול', nikkudParts: { p: 'לִ', r1: 'נְ', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'linpól', meaning: 'to fall (infinitive)', model: 'Infinitive Pa’al (חפ״ן)', note: 'In the infinitive, the root letter נ is kept in writing!' },
                    { id: 'nefila', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'נפילה', nikkudParts: { p: '', r1: 'נְ', i1: '', r2: 'פִ', i2: 'י', r3: 'לָ', r4: '', s: 'ה' }, translit: 'nefilá', meaning: 'fall, failure', model: 'Mishkal קְטִילָה', note: 'Infix י + ending -ָה.' },
                    { id: 'hapala', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped1: true, scheme: 'mikhtav', plain: 'הפלה', nikkudParts: { p: 'הַ', r1: '', i1: '', r2: 'פָּ', i2: '', r3: 'לָ', r4: '', s: 'ה' }, translit: 'hapalá', meaning: 'overthrow, throwing down', model: 'Mishkal הַקְטָלָה (חפ״ן)', note: 'The prefix הַ- absorbs the 1st letter נ.' }
                ]
            },
            {
                id: 'ash', level: 3, gizra: '3rd letter Hey (ל״ה)', letters: ['ע', 'ש', 'ה'], display: 'ע-ש-ה',
                meaning: 'To do, action, deed, practical', category: 'action',
                words: [
                    { id: 'asa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עשה', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'שָׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'asá', meaning: 'he did / was doing', model: 'Binyan Pa’al (past ל״ה)', note: 'In the past tense, the 3rd letter ה stays.' },
                    { id: 'laasot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לעשות', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'שׂ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'la’asót', meaning: 'to do, to make (infinitive)', model: 'Infinitive of 3rd-Hey roots (ל״ה)', note: 'In the infinitive, the 3rd letter ה drops out and is replaced by the ending -וֹת!' },
                    { id: 'maase', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מעשה', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'שֶׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'ma’asé', meaning: 'deed, act, matter', model: 'Mishkal מַקְטֶה (ל״ה)', note: 'Prefix מַ- + the preserved 3rd letter ה.' },
                    { id: 'maasi', prefix: 'מ', infix1: '', infix2: '', suffix: 'י', dropped3: true, scheme: 'ma_a_i', plain: 'מעשי', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: '', r3: '', r4: '', s: 'י' }, translit: 'ma’así', meaning: 'practical, businesslike', model: 'Adjective with the suffix -ִי', note: 'When the suffix -ִי is added, the third letter ה drops out.' },
                    { id: 'ose', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עושה', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'שֶׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'osé', meaning: 'does (pres., m.)', model: 'Binyan Pa’al (pres. ל״ה)', note: 'Infix ו after the 1st root letter.' },
                    { id: 'asiya', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'עשייה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'asiyá', meaning: 'activity, creation', model: 'Mishkal קְטִילָה (ל״ה)', note: 'Infix י + ending -ָה when the 3rd ה drops out.' },
                    { id: 'taasiya', prefix: 'ת', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'תעשייה', nikkudParts: { p: 'תַּ', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'ta’asiyá', meaning: 'industry', model: 'Mishkal תַּקְטִילָה', note: 'Prefix תַ- + infix י + ending -ָה.' }
                ]
            },

            // === УРОВЕНЬ 4: МАСТЕР ===
            {
                id: 'mkhshv', level: 4, gizra: '4-letter root (מרובעים)', letters: ['מ', 'ח', 'ש', 'ב'], display: 'מ-ח-ש-ב',
                meaning: 'Computerization, automation', category: 'speech',
                words: [
                    { id: 'mikhshuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'מחשוב', nikkudParts: { p: '', r1: 'מִ', i1: '', r2: 'חְ', i2: '', r3: 'שׁ', r4: 'וּב', s: '' }, translit: 'michshúv', meaning: 'computerization, IT equipment', model: 'Mishkal קִטּוּל (4-letter)', note: 'The secondary 4-letter root מ-ח-ש-ב was created from the word מַחְשֵׁב (computer)!' },
                    { id: 'lemakhshev', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'למחשב', nikkudParts: { p: 'לְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שֵׁ', r4: 'ב', s: '' }, translit: 'lemachshév', meaning: 'to computerize (inf.)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 letters of the secondary root מ-ח-ש-ב.' },
                    { id: 'memukhashav', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ממוחשב', nikkudParts: { p: 'מְ', r1: 'מ', i1: 'וּ', r2: 'חְ', i2: '', r3: 'שָׁ', r4: 'ב', s: '' }, translit: 'memuchsháv', meaning: 'computerized', model: 'Binyan Pu’al (4-letter)', note: 'Prefix מְ- before the 4-letter root.' },
                    { id: 'memakhshev', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ממחשב', nikkudParts: { p: 'מְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שֵׁ', r4: 'ב', s: '' }, translit: 'memachshév', meaning: 'computerizes (pres.)', model: 'Binyan Pi’el (4-letter)', note: 'Prefix מְ- + the 4 root consonants.' },
                    { id: 'hitmakhshevut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התמחשבות', nikkudParts: { p: 'הִתְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שְׁב', r4: '', s: 'וּת' }, translit: 'hitmachshevút', meaning: 'digital transformation', model: 'Mishkal הִתְקַטְּלוּת (4-letter)', note: 'Prefix הת- + ending -ות.' }
                ]
            },
            {
                id: 'shmsh', level: 4, gizra: 'Metathesis of sibilants (הת + ש → השת)', letters: ['ש', 'מ', 'ש'], display: 'ש-מ-ש',
                meaning: 'Use, service, sun', category: 'action',
                words: [
                    { id: 'hishtamesh', prefix: 'הת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'השתמש', nikkudParts: { p: 'הִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'hishtamésh', meaning: 'he used', model: 'Hitpa’el with metathesis (הִשְׁתַּ-)', note: 'The prefix הת and the root letter ש swap places: הִתְשַׁמֵּשׁ → הִשְׁתַּמֵּשׁ!' },
                    { id: 'lehishtamesh', prefix: 'להת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להשתמש', nikkudParts: { p: 'לְהִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'lehishtamésh', meaning: 'to use (infinitive)', model: 'Infinitive Hitpa’el (metathesis)', note: 'The prefix להת + the root letter ש give לְהִשְׁתַּ-.' },
                    { id: 'mishtamesh', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'משתמש', nikkudParts: { p: 'מִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'mishtamésh', meaning: 'user / uses', model: 'Hitpa’el (pres. / noun)', note: 'Means “user” in IT.' },
                    { id: 'shimushi', prefix: '', infix1: '', infix2: 'ו', suffix: 'י', scheme: 'ma_a_i', plain: 'שימושי', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'שׁ', r4: '', s: 'ִי' }, translit: 'shimushí', meaning: 'useful, applied', model: 'Adjective with the suffix -ִי', note: 'Infix ו + adjective suffix -ִי.' },
                    { id: 'shimush', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שימוש', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'שׁ', r4: '', s: '' }, translit: 'shimúsh', meaning: 'use, application', model: 'Mishkal קִטּוּל (Pi’el)', note: 'Action noun from Binyan Pi’el.' },
                    { id: 'shamash', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמש', nikkudParts: { p: '', r1: 'שַׁ', i1: '', r2: 'מָּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'shamásh', meaning: 'attendant (in a synagogue) / sun (shémesh)', model: 'Noun קַטָּל', note: 'A pure root with no prefixes.' }
                ]
            },
            {
                id: 'bwa', level: 4, gizra: 'Hollow + 3rd Aleph (ע״ו + ל״א)', letters: ['ב', 'ו', 'א'], display: 'ב-ו-א',
                meaning: 'To come, to enter, arrival', category: 'action',
                words: [
                    { id: 'ba', prefix: '', infix1: '', infix2: '', suffix: '', dropped2: true, scheme: 'paal_past', plain: 'בא', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: '', i2: '', r3: 'א', r4: '', s: '' }, translit: 'ba', meaning: 'he came / comes', model: 'Hollow root (ע״ו) — Pa’al', note: 'The middle root ו drops out, leaving two letters: בָּא.' },
                    { id: 'lavo', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_inf', plain: 'לבוא', nikkudParts: { p: 'לָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'lavó', meaning: 'to come (infinitive)', model: 'Infinitive of a hollow root', note: 'Prefix לָ- + infix וֹ after the dropped middle letter.' },
                    { id: 'mavo', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מבוא', nikkudParts: { p: 'מָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'mavó', meaning: 'introduction, preface, entrance', model: 'Mishkal מָקוֹם (ע״ו)', note: 'Prefix מָ- + vowel וֹ.' },
                    { id: 'yavo', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_fut', plain: 'יבוא', nikkudParts: { p: 'יָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'yavó', meaning: 'he will come (fut.)', model: 'Future tense of a hollow root (ע״ו)', note: 'Prefix יָ- + infix וֹ.' },
                    { id: 'havaa', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped2: true, scheme: 'mikhtav', plain: 'הבאה', nikkudParts: { p: 'הֲ', r1: 'בָ', i1: '', r2: '', i2: '', r3: 'אָ', r4: '', s: 'ה' }, translit: 'havaá', meaning: 'delivery, bringing', model: 'Action noun Hif’il (ע״ו)', note: 'From the verb לְהָבִיא (to bring).' },
                    { id: 'lehavi', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', dropped2: true, scheme: 'hifil', plain: 'להביא', nikkudParts: { p: 'לְהָ', r1: 'ב', i1: '', r2: '', i2: 'ִי', r3: 'א', r4: '', s: '' }, translit: 'lehaví', meaning: 'to bring (inf.)', model: 'Infinitive Hif’il (ע״ו)', note: 'Compound prefix לה- + infix י.' }
                ]
            },
            // === ДОПОЛНИТЕЛЬНЫЕ ДЕТАЛЬНЫЕ КОРНИ (УРОВНИ 1–4) ===
            {
                id: 'dbr', level: 1, letters: ['ד', 'ב', 'ר'], display: 'ד-ב-ר',
                meaning: 'Speech, word, thing, conversation', category: 'speech',
                words: [
                    { id: 'davar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'דבר', nikkudParts: { p: '', r1: 'דָּ', i1: '', r2: 'בָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'davár', meaning: 'thing, word, matter', model: 'Noun קָטָל', note: 'A pure three-letter root.' },
                    { id: 'ledaber', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לדבר', nikkudParts: { p: 'לְ', r1: 'דַ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ledabér', meaning: 'to speak, to talk (inf.)', model: 'Pi’el infinitive', note: 'Prefix לְ- + root.' },
                    { id: 'medaber', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מדבר', nikkudParts: { p: 'מְ', r1: 'דַ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'medabér', meaning: 'speaks (pres.) / desert (midbár)', model: 'Binyan Pi’el (pres.)', note: 'Prefix מְ- before the root.' },
                    { id: 'dibur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'דיבור', nikkudParts: { p: '', r1: 'דִּ', i1: '', r2: 'בּ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'dibúr', meaning: 'speech, speaking', model: 'Mishkal קִטּוּל (Pi’el)', note: 'Action noun from Binyan Pi’el.' },
                    { id: 'dvarim', prefix: '', infix1: '', infix2: '', suffix: 'ים', scheme: 'paal_past', plain: 'דברים', nikkudParts: { p: '', r1: 'דְּ', i1: '', r2: 'בָ', i2: '', r3: 'רִ', r4: '', s: 'ים' }, translit: 'dvarím', meaning: 'things, words (pl.)', model: 'Plural -ים', note: 'Ending -ים.' }
                ]
            },
            {
                id: 'hlk', level: 1, letters: ['ה', 'ל', 'ך'], display: 'ה-ל-ך',
                meaning: 'Walking, movement, process', category: 'action',
                words: [
                    { id: 'halakh', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'הלך', nikkudParts: { p: '', r1: 'הָ', i1: '', r2: 'לַ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'halách', meaning: 'he walked / went away', model: 'Binyan Pa’al (past)', note: 'The basic form of the verb.' },
                    { id: 'holekh', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'הולך', nikkudParts: { p: '', r1: 'ה', i1: 'וֹ', r2: 'לֵ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'holéch', meaning: 'walks (pres.)', model: 'Binyan Pa’al (pres.)', note: 'Infix ו after the 1st root letter.' },
                    { id: 'lalekhet', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'ללכת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'לֶ', i2: '', r3: 'כֶ', r4: '', s: 'ת' }, translit: 'laléchet', meaning: 'to walk, to go (infinitive)', model: 'Infinitive with the 1st ה dropped', note: 'In the root ה-ל-ך, the 1st letter ה drops out in the infinitive and the ending -ת is added!' },
                    { id: 'halikha', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'הליכה', nikkudParts: { p: '', r1: 'הֲ', i1: '', r2: 'לִ', i2: 'י', r3: 'כָ', r4: '', s: 'ה' }, translit: 'halichá', meaning: 'walking, a walk', model: 'Mishkal קְטִילָה', note: 'Action noun.' },
                    { id: 'mahalakh', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מהלך', nikkudParts: { p: 'מַ', r1: 'הֲ', i1: '', r2: 'לָ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'mahalách', meaning: 'move, step, course of a process', model: 'Mishkal מַקְטָל', note: 'Prefix מַ-.' }
                ]
            },
            {
                id: 'avd', level: 2, letters: ['ע', 'ב', 'ד'], display: 'ע-ב-ד',
                meaning: 'Work, labor, laboratory, fact', category: 'daily',
                words: [
                    { id: 'avad', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עבד', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'בַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'avád', meaning: 'he worked', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
                    { id: 'oved', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עובד', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'בֵ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'ovéd', meaning: 'works / worker, employee', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
                    { id: 'laavod', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעבוד', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'ד', r4: '', s: '' }, translit: 'la’avód', meaning: 'to work (infinitive)', model: 'Infinitive (Pa’al)', note: 'Prefix לַ- + vowel ו.' },
                    { id: 'avoda', prefix: '', infix1: '', infix2: 'ו', suffix: 'ה', scheme: 'ktiva', plain: 'עבודה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'דָ', r4: '', s: 'ה' }, translit: 'avodá', meaning: 'work, labor', model: 'Mishkal קְטוֹלָה', note: 'Infix ו + feminine ending -ָה.' },
                    { id: 'maabada', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'מעבדה', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'דָ', r4: '', s: 'ה' }, translit: 'ma’abadá', meaning: 'laboratory', model: 'Mishkal מַקְטָלָה (place)', note: 'Place prefix מַ- + ending -ָה.' },
                    { id: 'uvda', prefix: '', infix1: 'ו', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עובדה', nikkudParts: { p: '', r1: 'ע', i1: 'וּ', r2: 'בְ', i2: '', r3: 'דָּ', r4: '', s: 'ה' }, translit: 'uvdá', meaning: 'fact', model: 'Noun קֻטְלָה', note: 'Infix וּ + ending -ָה.' }
                ]
            },
            {
                id: 'shpt', level: 2, letters: ['ש', 'פ', 'ט'], display: 'ש-פ-ט',
                meaning: 'Court, judge, sentence (grammar)', category: 'speech',
                words: [
                    { id: 'shafat', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שפט', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'פַ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'shafát', meaning: 'he judged', model: 'Binyan Pa’al (past)', note: 'Basic verb.' },
                    { id: 'shofet', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שופט', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'פֵ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'shofét', meaning: 'judge / judges', model: 'Binyan Pa’al (pres. / profession)', note: 'The present-tense pattern denotes the judge.' },
                    { id: 'lishpot', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשפוט', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ט', r4: '', s: '' }, translit: 'lishpót', meaning: 'to judge (infinitive)', model: 'Infinitive (Pa’al)', note: 'Prefix לִ- + infix ו.' },
                    { id: 'mishpat', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'משפט', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'פָּ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'mishpát', meaning: 'trial / sentence (phrase)', model: 'Mishkal מִקְטָל', note: 'Prefix מִ- + root.' },
                    { id: 'mishpati', prefix: 'מ', infix1: '', infix2: '', suffix: 'י', scheme: 'ma_a_i', plain: 'משפטי', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'פָּ', i2: '', r3: 'טִ', r4: '', s: 'י' }, translit: 'mishpatí', meaning: 'legal, judicial', model: 'Adjective with the suffix -ִי', note: 'Prefix מִ- + relational adjective suffix -ִי.' }
                ]
            },
            {
                id: 'sbr', level: 3, letters: ['ס', 'ב', 'ר'], display: 'ס-ב-ר',
                meaning: 'Explanation, opinion, probability', category: 'speech',
                words: [
                    { id: 'hisbir', prefix: 'ה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'הסביר', nikkudParts: { p: 'הִ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'hisbír', meaning: 'he explained', model: 'Binyan Hif’il (past)', note: 'Prefix הִ- + infix י after the 2nd root letter — the trademark of Hif’il.' },
                    { id: 'lehasbir', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להסביר', nikkudParts: { p: 'לְהַ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'lehasbír', meaning: 'to explain (infinitive)', model: 'Infinitive Hif’il (לְהַ-)', note: 'Compound Hif’il infinitive prefix לה- + infix י.' },
                    { id: 'masbir', prefix: 'מ', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'מסביר', nikkudParts: { p: 'מַ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'masbír', meaning: 'explains (pres.)', model: 'Binyan Hif’il (pres.)', note: 'Prefix מַ- + infix י.' },
                    { id: 'hesber', prefix: 'ה', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'הסבר', nikkudParts: { p: 'הֶ', r1: 'סְ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'hesbér', meaning: 'explanation, clarification', model: 'Mishkal הֶקְטֵל (Hif’il)', note: 'The prefix הֶ- without the infix י forms a noun from Hif’il.' },
                    { id: 'svara', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'סברה', nikkudParts: { p: '', r1: 'סְ', i1: '', r2: 'בָ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'svará', meaning: 'hypothesis, opinion, assumption', model: 'Noun קְטָלָה', note: 'Root + ending -ָה.' }
                ]
            },
            {
                id: 'kns', level: 3, letters: ['כ', 'נ', 'ס'], display: 'כ-נ-ס',
                meaning: 'Entrance, gathering, congress, introduction', category: 'action',
                words: [
                    { id: 'nikhnas', prefix: 'נ', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נכנס', nikkudParts: { p: 'נִ', r1: 'כְ', i1: '', r2: 'נַ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'nichnás', meaning: 'he entered / enters', model: 'Binyan Nif’al (past / pres.)', note: 'Prefix נִ- — the main marker of Binyan Nif’al.' },
                    { id: 'lehikanes', prefix: 'להי', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להיכנס', nikkudParts: { p: 'לְהִי', r1: 'כָּ', i1: '', r2: 'נֵ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'lehikanés', meaning: 'to enter, to come in (infinitive)', model: 'Nif’al infinitive (לְהִי-)', note: 'Compound Nif’al infinitive prefix להי-.' },
                    { id: 'knisa', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'כניסה', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'נִ', i2: 'י', r3: 'סָ', r4: '', s: 'ה' }, translit: 'knisá', meaning: 'entrance, doorway', model: 'Mishkal קְטִילָה', note: 'Infix י + ending -ָה.' },
                    { id: 'kenes', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'כנס', nikkudParts: { p: '', r1: 'כֶּ', i1: '', r2: 'נֶ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'kénes', meaning: 'congress, conference, convention', model: 'Segolate noun קֶטֶל', note: 'Pure root.' },
                    { id: 'hakhnasa', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'הכנסה', nikkudParts: { p: 'הַ', r1: 'כְ', i1: '', r2: 'נָ', i2: '', r3: 'סָ', r4: '', s: 'ה' }, translit: 'hachnasá', meaning: 'income, revenue, input', model: 'Mishkal הַקְטָלָה (Hif’il)', note: 'Prefix הַ- + ending -ָה.' }
                ]
            },
            {
                id: 'prsm', level: 3, gizra: '4-letter root (מרובעים)', letters: ['פ', 'ר', 'ס', 'ם'], display: 'פ-ר-ס-ם',
                meaning: 'Publication, advertising, fame', category: 'speech',
                words: [
                    { id: 'pirsem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'פרסם', nikkudParts: { p: '', r1: 'פִּ', i1: '', r2: 'רְ', i2: '', r3: 'סֵ', r4: 'ם', s: '' }, translit: 'pirsém', meaning: 'he published / advertised', model: 'Binyan Pi’el (4-letter)', note: '4-letter root.' },
                    { id: 'lefarsem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לפרסם', nikkudParts: { p: 'לְ', r1: 'פַ', i1: '', r2: 'רְ', i2: '', r3: 'סֵ', r4: 'ם', s: '' }, translit: 'lefarsém', meaning: 'to publish, to advertise (inf.)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root consonants.' },
                    { id: 'pirsum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'פרסום', nikkudParts: { p: '', r1: 'פִּ', i1: '', r2: 'רְ', i2: '', r3: 'ס', r4: 'וּם', s: '' }, translit: 'pirsúm', meaning: 'advertising, publication', model: 'Mishkal קִטּוּל (4-letter)', note: 'Insertion וּ between the 3rd and 4th consonants.' },
                    { id: 'mefursam', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_n', plain: 'מפורסם', nikkudParts: { p: 'מְ', r1: 'פ', i1: 'וּ', r2: 'רְ', i2: '', r3: 'סָ', r4: 'ם', s: '' }, translit: 'mefursám', meaning: 'famous, well-known', model: 'Binyan Pu’al (4-letter)', note: 'Prefix מְ- + infix ו + the 4 root letters.' }
                ]
            },
            {
                id: 'tslkh', level: 3, letters: ['צ', 'ל', 'ח'], display: 'צ-ל-ח',
                meaning: 'Success, luck, to succeed', category: 'daily',
                words: [
                    { id: 'hitsliakh', prefix: 'ה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'הצליח', nikkudParts: { p: 'הִ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'hitzlíach', meaning: 'he succeeded / managed', model: 'Binyan Hif’il (past)', note: 'Prefix הִ- + infix י.' },
                    { id: 'lehatsliakh', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להצליח', nikkudParts: { p: 'לְהַ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'lehatzlíach', meaning: 'to succeed, to achieve success (inf.)', model: 'Hif’il infinitive', note: 'Compound prefix לה- + infix י.' },
                    { id: 'matsliakh', prefix: 'מ', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'מצליח', nikkudParts: { p: 'מַ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'matzlíach', meaning: 'successful / succeeds', model: 'Binyan Hif’il (pres.)', note: 'Prefix מַ- + infix י.' },
                    { id: 'hatslakha', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'הצלחה', nikkudParts: { p: 'הַ', r1: 'צְ', i1: '', r2: 'לָ', i2: '', r3: 'חָ', r4: '', s: 'ה' }, translit: 'hatzlachá', meaning: 'success, luck', model: 'Mishkal הַקְטָלָה (Hif’il)', note: 'Prefix הַ- + ending -ָה.' }
                ]
            },
            {
                id: 'tkhn', level: 4, gizra: '4-letter root (מרובעים)', letters: ['ת', 'כ', 'נ', 'ת'], display: 'ת-כ-נ-ת',
                meaning: 'Programming, code, developer', category: 'speech',
                words: [
                    { id: 'tikhnet', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'תכנת', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'tichnét', meaning: 'he programmed', model: 'Binyan Pi’el (4-letter)', note: 'Secondary 4-letter root from the word תּוֹכְנִית (program).' },
                    { id: 'letakhnet', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לתכנת', nikkudParts: { p: 'לְ', r1: 'תַ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'letachnét', meaning: 'to program (infinitive)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root letters.' },
                    { id: 'metakhnet', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתכנת', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'metachnét', meaning: 'programmer / programs', model: 'Pi’el (profession, 4-letter)', note: 'Prefix מְ- + the 4 root consonants.' },
                    { id: 'tikhnut', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תכנות', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'כְ', i2: '', r3: 'נ', r4: 'וּת', s: '' }, translit: 'tichnút', meaning: 'programming (the process)', model: 'Mishkal קִטּוּל (4-letter)', note: 'Insertion וּ between the 3rd and 4th consonants.' }
                ]
            },
            {
                id: 'ntn', level: 4, gizra: '1st Nun + 3rd Nun (חפ״ן)', letters: ['נ', 'ת', 'ן'], display: 'נ-ת-ן',
                meaning: 'Giving, gift, data, transfer', category: 'action',
                words: [
                    { id: 'natan', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נתן', nikkudParts: { p: '', r1: 'נָ', i1: '', r2: 'תַ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'natán', meaning: 'he gave / presented', model: 'Binyan Pa’al (past)', note: 'All three letters are in place.' },
                    { id: 'noten', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'נותן', nikkudParts: { p: '', r1: 'נ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'notén', meaning: 'gives (pres.)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
                    { id: 'yiten', prefix: 'י', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'paal_fut', plain: 'יתן', nikkudParts: { p: 'יִ', r1: '', i1: '', r2: 'תֵּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'yitén', meaning: 'he will give (fut.)', model: 'Future tense of 1st Nun (חפ״ן)', note: 'The prefix יִ- swallows the first letter נ!' },
                    { id: 'matana', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', dropped1: true, scheme: 'mikhtav', plain: 'מתנה', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'תָּ', i2: '', r3: 'נָ', r4: '', s: 'ה' }, translit: 'mataná', meaning: 'gift', model: 'Mishkal מַקְטָלָה (חפ״ן)', note: 'The prefix מַ- swallows the 1st letter נ + ending -ָה.' },
                    { id: 'netina', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'נתינה', nikkudParts: { p: '', r1: 'נְ', i1: '', r2: 'תִ', i2: 'י', r3: 'נָ', r4: '', s: 'ה' }, translit: 'netiná', meaning: 'giving, donation', model: 'Mishkal קְטִילָה', note: 'Infix י + ending -ָה.' }
                ]
            },

            // === ДОПОЛНИТЕЛЬНАЯ БАЗА: ЕЩЁ 20 ПОДРОБНО РАЗОБРАННЫХ КОРНЕЙ ===

    // === 1. ק-ר-א (Читать, звать, призывать) — 6 слов ===
    {
        id: 'qra', level: 1, gizra: '3rd Alef (ל״א)', letters: ['ק', 'ר', 'א'], display: 'ק-ר-א',
        meaning: 'Reading, calling, reading aloud', category: 'speech',
        words: [
            { id: 'kara', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קרא', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'רָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'kara', meaning: 'he read / called', model: 'Binyan Pa’al (past tense, ל״א)', note: 'The silent 3rd letter א stays in writing.' },
            { id: 'kore', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'קורא', nikkudParts: { p: '', r1: 'ק', i1: 'וֹ', r2: 'רֵ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'kore', meaning: 'reads / reader', model: 'Binyan Pa’al (pres.)', note: 'Infix ו after the 1st root letter.' },
            { id: 'likro', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לקרוא', nikkudParts: { p: 'לִ', r1: 'קְ', i1: '', r2: 'ר', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'likro', meaning: 'to read, to call (infinitive)', model: 'Infinitive Pa’al (ל״א)', note: 'Prefix לִ- + inserted ו before the final א.' },
            { id: 'kria', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'קריאה', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'רִ', i2: 'י', r3: 'אָ', r4: '', s: 'ה' }, translit: 'kria', meaning: 'reading, call, exclamation', model: 'Mishkal קְטִילָה', note: 'Verbal noun: infix י + ending -ָה.' },
            { id: 'mikra', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מקרא', nikkudParts: { p: 'מִ', r1: 'קְ', i1: '', r2: 'רָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'mikra', meaning: 'Scripture (Tanakh), reader', model: 'Mishkal מִקְטָל', note: 'Prefix מִ- + root.' },
            { id: 'karui', prefix: '', infix1: '', infix2: 'ו', suffix: 'י', dropped3: true, scheme: 'katuv', plain: 'קרוי', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'ר', i2: 'וּ', r3: '', r4: '', s: 'י' }, translit: 'karuy', meaning: 'named (after someone)', model: 'Pa’ul (passive participle)', note: 'Inserted וּ + final yud.' }
        ]
    },

    // === 2. ש-מ-ע (Слышать, слушать, слух) — 5 слов ===
    {
        id: 'shma', level: 1, gizra: '3rd guttural (ל״ע)', letters: ['ש', 'מ', 'ע'], display: 'ש-מ-ע',
        meaning: 'Hearing, listening, obedience', category: 'speech',
        words: [
            { id: 'shama', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמע', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מַ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'shama', meaning: 'he heard', model: 'Binyan Pa’al (past)', note: 'A pure three-letter root.' },
            { id: 'shomea', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שומע', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'עַ', r4: '', s: '' }, translit: 'shome’a', meaning: 'hears / listener', model: 'Binyan Pa’al (pres.)', note: 'Infix ו after the 1st root letter.' },
            { id: 'lishmoa', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשמוע', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'עַ', r4: '', s: '' }, translit: 'lishmoa', meaning: 'to hear, to listen (infinitive)', model: 'Infinitive Pa’al', note: 'Prefix לִ- + infix ו.' },
            { id: 'shmua', prefix: '', infix1: '', infix2: 'ו', suffix: 'ה', scheme: 'ktiva', plain: 'שמועה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וּ', r3: 'עָ', r4: '', s: 'ה' }, translit: 'shmua', meaning: 'rumor, report, news', model: 'Mishkal קְטוּלָה', note: 'Inserted וּ + feminine ending -ָה.' },
            { id: 'mishmaat', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'משמעת', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מַ', i2: '', r3: 'עַ', r4: '', s: 'ת' }, translit: 'mishma’at', meaning: 'discipline, obedience', model: 'Mishkal מִקְטַלַת', note: 'Prefix מִ- + ending -ת.' }
        ]
    },

    // === 3. א-מ-ר (Сказать, высказывание, статья) — 5 слов ===
    {
        id: 'amr', level: 1, gizra: '1st Alef (פ״א)', letters: ['א', 'מ', 'ר'], display: 'א-מ-ר',
        meaning: 'Speech, utterance, article', category: 'speech',
        words: [
            { id: 'amar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'אמר', nikkudParts: { p: '', r1: 'אָ', i1: '', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'amar', meaning: 'he said', model: 'Binyan Pa’al (past)', note: 'The basic form of the verb.' },
            { id: 'omer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'אומר', nikkudParts: { p: '', r1: 'א', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'omer', meaning: 'says (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'lomar', prefix: 'ל', infix1: 'ו', infix2: '', suffix: '', dropped1: true, scheme: 'paal_inf', plain: 'לומר', nikkudParts: { p: 'ל', r1: '', i1: 'וֹ', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'lomar', meaning: 'to say (infinitive)', model: 'Special infinitive (לֹאמַר / לוֹמַר)', note: 'In modern writing the root letter א is often dropped after ל.' },
            { id: 'amira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'אמירה', nikkudParts: { p: '', r1: 'אֲ', i1: '', r2: 'מִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'amira', meaning: 'statement, declaration', model: 'Mishkal קְטִילָה', note: 'Action noun with inserted י and ending -ָה.' },
            { id: 'maamar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מאמר', nikkudParts: { p: 'מַ', r1: 'אֲ', i1: '', r2: 'מָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ma’amar', meaning: 'article, essay, treatise', model: 'Mishkal מַקְטָל', note: 'The prefix מַ- turns the act of speaking into a written text, an article.' }
        ]
    },

    // === 4. ש-א-ל (Спрашивать, вопрос, опросник) — 5 слов ===
    {
        id: 'shal', level: 1, letters: ['ש', 'א', 'ל'], display: 'ש-א-ל',
        meaning: 'Question, request, questionnaire', category: 'speech',
        words: [
            { id: 'shaal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שאל', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'אַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'sha’al', meaning: 'he asked', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'shoel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שואל', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'אֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'sho’el', meaning: 'asks (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'lishol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשאול', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'א', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'lish’ol', meaning: 'to ask (infinitive)', model: 'Infinitive Pa’al', note: 'Prefix לִ- + vowel ו.' },
            { id: 'sheela', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'שאלה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'אֵ', i2: '', r3: 'לָ', r4: '', s: 'ה' }, translit: 'she’ela', meaning: 'question', model: 'Noun קְטֵלָה', note: 'Root + feminine ending -ָה.' },
            { id: 'sheelon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'שאלון', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'אֵ', i2: '', r3: 'ל', r4: '', s: 'וֹן' }, translit: 'she’elon', meaning: 'questionnaire, survey, test form', model: 'Suffix -וֹן', note: 'Root + the productive suffix -וֹן (-on).' }
        ]
    },

    // === 5. ס-ג-ר (Закрывать, рамка, закрытый) — 5 слов ===
    {
        id: 'sgr', level: 1, letters: ['ס', 'ג', 'ר'], display: 'ס-ג-ר',
        meaning: 'Closing, lock, frame', category: 'action',
        words: [
            { id: 'sagar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'סגר', nikkudParts: { p: '', r1: 'סָ', i1: '', r2: 'גַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'sagar', meaning: 'he closed', model: 'Binyan Pa’al (past)', note: 'Basic verb.' },
            { id: 'soger', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'סוגר', nikkudParts: { p: '', r1: 'ס', i1: 'וֹ', r2: 'גֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'soger', meaning: 'closes (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'lisgor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לסגור', nikkudParts: { p: 'לִ', r1: 'סְ', i1: '', r2: 'גּ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'lisgor', meaning: 'to close (infinitive)', model: 'Infinitive Pa’al', note: 'Prefix לִ- + infix ו.' },
            { id: 'sagur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'סגור', nikkudParts: { p: '', r1: 'סָ', i1: '', r2: 'ג', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'sagur', meaning: 'closed', model: 'Pa’ul (passive participle)', note: 'Antonym of פָּתוּחַ (open).' },
            { id: 'misgeret', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'מסגרת', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'גֶּ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'misgeret', meaning: 'frame, format, system', model: 'Mishkal מִקְטֶלֶת', note: 'Prefix מִ- + ending -ת.' }
        ]
    },

    // === 6. ע-ז-ר (Помогать, помощь, помощник) — 5 слов ===
    {
        id: 'ezr', level: 1, letters: ['ע', 'ז', 'ר'], display: 'ע-ז-ר',
        meaning: 'Help, support, assistance', category: 'daily',
        words: [
            { id: 'azar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עזר', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'זַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'azar', meaning: 'he helped', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'ozer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עוזר', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'זֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ozer', meaning: 'helps / helper, assistant', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'laazor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעזור', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ז', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'la’azor', meaning: 'to help (infinitive)', model: 'Infinitive Pa’al', note: 'Prefix לַ- + infix ו.' },
            { id: 'ezra', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עזרה', nikkudParts: { p: '', r1: 'עֶ', i1: '', r2: 'זְ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'ezra', meaning: 'help (עֶזְרָה רִאשׁוֹנָה — first aid)', model: 'Noun קֶטְלָה', note: 'Root + ending -ָה.' },
            { id: 'ozeret', prefix: '', infix1: 'ו', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'עוזרת', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'זֶ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'ozeret', meaning: '(female) helper / housekeeper', model: 'Present tense, feminine -ת', note: 'Inserted ו + feminine ending -ת.' }
        ]
    },

    // === 7. ג-ד-ל (Расти, большой, рост) — 5 слов ===
    {
        id: 'gdl', level: 1, letters: ['ג', 'ד', 'ל'], display: 'ג-ד-ל',
        meaning: 'Growth, size, increase', category: 'nature',
        words: [
            { id: 'gadal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'גדל', nikkudParts: { p: '', r1: 'גָּ', i1: '', r2: 'דַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'gadal', meaning: 'he grew / was growing', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'gadol', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'גדול', nikkudParts: { p: '', r1: 'גָּ', i1: '', r2: 'ד', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'gadol', meaning: 'big, great', model: 'Adjective קָטוֹל', note: 'Inserted ו after the 2nd root letter.' },
            { id: 'ligdol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לגדול', nikkudParts: { p: 'לִ', r1: 'גְ', i1: '', r2: 'דּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'ligdol', meaning: 'to grow, to grow up (infinitive)', model: 'Infinitive Pa’al', note: 'Prefix לִ- + infix ו.' },
            { id: 'godel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'גודל', nikkudParts: { p: '', r1: 'גּ', i1: 'וֹ', r2: 'דֶ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'godel', meaning: 'size, magnitude', model: 'Segolate noun קֹטֶל', note: 'Insertion ו after the 1st letter.' },
            { id: 'lehagdil', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להגדיל', nikkudParts: { p: 'לְהַ', r1: 'גְ', i1: '', r2: 'דִּ', i2: 'י', r3: 'ל', r4: '', s: '' }, translit: 'lehagdil', meaning: 'to enlarge, to scale up (inf.)', model: 'Infinitive Hif’il (לְהַ-)', note: 'Compound prefix לה- + infix י.' }
        ]
    },

    // === 8. ק-נ-ה (Покупать, покупка, покупатель) — 5 слов ===
    {
        id: 'qnh', level: 2, gizra: '3rd letter Hey (ל״ה)', letters: ['ק', 'נ', 'ה'], display: 'ק-נ-ה',
        meaning: 'Purchase, acquisition, shopping', category: 'daily',
        words: [
            { id: 'kana', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קנה', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'נָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'kana', meaning: 'he bought', model: 'Binyan Pa’al (past, ל״ה)', note: 'In the past tense the 3rd letter ה is kept.' },
            { id: 'kone', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'קונה', nikkudParts: { p: '', r1: 'ק', i1: 'וֹ', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'kone', meaning: 'buys / buyer', model: 'Binyan Pa’al (pres., ל״ה)', note: 'Insertion ו after the 1st letter.' },
            { id: 'liknot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לקנות', nikkudParts: { p: 'לִ', r1: 'קְ', i1: '', r2: 'נ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'liknot', meaning: 'to buy (infinitive)', model: 'Infinitive in -וֹת (ל״ה)', note: 'The 3rd letter ה drops out and is replaced by the ending -וֹת.' },
            { id: 'kniya', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'קנייה', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'נִ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'kniya', meaning: 'purchase (sg.)', model: 'Mishkal קְטִילָה (ל״ה)', note: 'Inserted י + ending -ָה after the 3rd ה drops out.' },
            { id: 'kniyot', prefix: '', infix1: '', infix2: 'י', suffix: 'ות', dropped3: true, scheme: 'ktiva', plain: 'קניות', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'נִ', i2: 'יּ', r3: '', r4: '', s: 'וֹת' }, translit: 'kniyot', meaning: 'purchases, shopping (pl.)', model: 'Feminine plural -וֹת', note: 'Plural ending -וֹת.' }
        ]
    },

    // === 9. מ-כ-ר (Продавать, продажа, знакомый) — 5 слов ===
    {
        id: 'mkr', level: 2, letters: ['מ', 'כ', 'ר'], display: 'מ-כ-ר',
        meaning: 'Sale, trade', category: 'daily',
        words: [
            { id: 'makhar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'מכר', nikkudParts: { p: '', r1: 'מָ', i1: '', r2: 'כַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'machar', meaning: 'he sold', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'mokher', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'מוכר', nikkudParts: { p: '', r1: 'מ', i1: 'וֹ', r2: 'כֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mocher', meaning: 'sells / seller', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'limkor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'למכור', nikkudParts: { p: 'לִ', r1: 'מְ', i1: '', r2: 'כּ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'limkor', meaning: 'to sell (infinitive)', model: 'Infinitive Pa’al', note: 'Prefix לִ- + infix ו.' },
            { id: 'mekhira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'מכירה', nikkudParts: { p: '', r1: 'מְ', i1: '', r2: 'כִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'mechira', meaning: 'sale, clearance sale', model: 'Mishkal קְטִילָה', note: 'Action noun with inserted י and ending -ָה.' },
            { id: 'mimkar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'ממכר', nikkudParts: { p: 'מִ', r1: 'מְ', i1: '', r2: 'כָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mimkár', meaning: 'sale, goods for sale', model: 'Mishkal מִקְטָל', note: 'Prefix מִ- + root מ-כ-ר. Do not confuse with מֻכָּר (familiar) — that is the root נ-כ-ר.' },
        ]
    },

    // === 10. י-ש-ב (Сидеть, проживать, заседание, поселение) — 5 слов ===
    {
        id: 'yshv', level: 2, gizra: '1st Yud (נפ״יו)', letters: ['י', 'ש', 'ב'], display: 'י-ש-ב',
        meaning: 'Sitting, session, settlement', category: 'daily',
        words: [
            { id: 'yashav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ישב', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'שַׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'yashav', meaning: 'he sat / lived', model: 'Binyan Pa’al (past)', note: 'In the past tense the 1st letter י stays in place.' },
            { id: 'yoshev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יושב', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'yoshev', meaning: 'sits (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'lashevet', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לשבת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'שֶׁ', i2: '', r3: 'בֶ', r4: '', s: 'ת' }, translit: 'lashevet', meaning: 'to sit, to sit down (infinitive)', model: 'Infinitive of 1st-Yud roots (נפ״יו)', note: 'The 1st letter י drops out and the ending -ת is added at the end.' },
            { id: 'yeshiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'ישיבה', nikkudParts: { p: '', r1: 'יְ', i1: '', r2: 'שִׁ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'yeshiva', meaning: 'session, meeting / yeshiva', model: 'Mishkal קְטִילָה', note: 'Infix י + ending -ָה.' },
            { id: 'moshav', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מושב', nikkudParts: { p: 'מ', r1: '', i1: 'וֹ', r2: 'שָׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'moshav', meaning: 'seat, chair / moshav (village)', model: 'Mishkal מוֹקְטָל (נפ״יו)', note: 'Prefix מ- + inserted ו after the dropped 1st י.' }
        ]
    },

    // === 11. י-צ-א (Выходить, выход, результат, экспорт) — 5 слов ===
    {
        id: 'ytsa', level: 2, gizra: '1st Yud + 3rd Alef (נפ״יו + ל״א)', letters: ['י', 'צ', 'א'], display: 'י-צ-א',
        meaning: 'Exit, result, edition, export', category: 'action',
        words: [
            { id: 'yatsa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'יצא', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'צָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'yatza', meaning: 'he went out', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'yotse', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יוצא', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'צֵ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'yotze', meaning: 'goes out (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'latset', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לצאת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'צֵ', i2: '', r3: 'א', r4: '', s: 'ת' }, translit: 'latzet', meaning: 'to go out, to exit (infinitive)', model: 'Infinitive of 1st-Yud roots', note: 'The 1st letter י drops out, -ת is added at the end.' },
            { id: 'yetsia', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'יציאה', nikkudParts: { p: '', r1: 'יְ', i1: '', r2: 'צִ', i2: 'י', r3: 'אָ', r4: '', s: 'ה' }, translit: 'yetzia', meaning: 'exit (the Exit sign)', model: 'Mishkal קְטִילָה', note: 'Infix י + ending -ָה.' },
            { id: 'totsaa', prefix: 'ת', infix1: 'ו', infix2: '', suffix: 'ה', dropped1: true, scheme: 'ktiva', plain: 'תוצאה', nikkudParts: { p: 'תּ', r1: '', i1: 'וֹ', r2: 'צָ', i2: '', r3: 'אָ', r4: '', s: 'ה' }, translit: 'totza’a', meaning: 'result, outcome, game score', model: 'Mishkal תּוֹקְטָלָה (נפ״יו)', note: 'Prefix ת- + inserted ו + ending -ָה.' }
        ]
    },

    // === 12. ר-א-ה (Видеть, взгляд, зеркало, интервью) — 5 слов ===
    {
        id: 'rah', level: 2, gizra: '3rd letter Hey (ל״ה)', letters: ['ר', 'א', 'ה'], display: 'ר-א-ה',
        meaning: 'Sight, look, showing, mirror', category: 'nature',
        words: [
            { id: 'raa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ראה', nikkudParts: { p: '', r1: 'רָ', i1: '', r2: 'אָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'ra’a', meaning: 'he saw', model: 'Binyan Pa’al (past, ל״ה)', note: 'Pure root.' },
            { id: 'roe', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'רואה', nikkudParts: { p: '', r1: 'ר', i1: 'וֹ', r2: 'אֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'ro’e', meaning: 'sees (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'lirot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לראות', nikkudParts: { p: 'לִ', r1: 'רְ', i1: '', r2: 'א', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'lir’ot', meaning: 'to see, to look (infinitive)', model: 'Infinitive in -וֹת (ל״ה)', note: 'The 3rd letter ה is replaced by the ending -וֹת.' },
            { id: 'mare', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מראה', nikkudParts: { p: 'מַ', r1: 'רְ', i1: '', r2: 'אֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'mar’e', meaning: 'appearance, look / mirror (mar’a)', model: 'Mishkal מַקְטֶה (ל״ה)', note: 'Prefix מַ- + root.' },
            { id: 'reayon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'ראיון', nikkudParts: { p: '', r1: 'רֵ', i1: '', r2: 'אָ', i2: '', r3: 'י', r4: '', s: 'וֹן' }, translit: 're’ayon', meaning: 'interview, job interview', model: 'Noun with the suffix -וֹן', note: 'In the stem the root ה turns into yud before -וֹן.' }
        ]
    },

    // === 13. ב-נ-ה (Строить, здание, структура) — 5 слов ===
    {
        id: 'bnh', level: 2, gizra: '3rd letter Hey (ל״ה)', letters: ['ב', 'נ', 'ה'], display: 'ב-נ-ה',
        meaning: 'Building, structure, construction', category: 'daily',
        words: [
            { id: 'bana', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'בנה', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: 'נָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'bana', meaning: 'he built', model: 'Binyan Pa’al (past, ל״ה)', note: 'Pure root.' },
            { id: 'bone', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'בונה', nikkudParts: { p: '', r1: 'בּ', i1: 'וֹ', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'bone', meaning: 'builds / builder', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'livnot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לבנות', nikkudParts: { p: 'לִ', r1: 'בְ', i1: '', r2: 'נ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'livnot', meaning: 'to build (infinitive)', model: 'Infinitive in -וֹת (ל״ה)', note: 'The 3rd letter ה drops out before -וֹת.' },
            { id: 'binyan', prefix: '', infix1: '', infix2: '', suffix: 'ן', dropped3: true, scheme: 'paal_past', plain: 'בניין', nikkudParts: { p: '', r1: 'בִּ', i1: '', r2: 'נְ', i2: '', r3: 'יָ', r4: '', s: 'ן' }, translit: 'binyan', meaning: 'building / verb pattern (binyan)', model: 'Mishkal קִטְיָן (ל״ה)', note: 'Suffix -ן (-an), with the 3rd ה changing into yud.' },
            { id: 'mivne', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מבנה', nikkudParts: { p: 'מִ', r1: 'בְ', i1: '', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'mivne', meaning: 'structure, framework, construction', model: 'Mishkal מִקְטֶה (ל״ה)', note: 'Prefix מִ- + root.' }
        ]
    },

    // === 14. ש-ל-ם (Платить, мир, целый, совершенный) — 5 слов ===
    {
        id: 'shlm', level: 2, letters: ['ש', 'ל', 'ם'], display: 'ש-ל-ם',
        meaning: 'Wholeness, peace, payment, perfection', category: 'daily',
        words: [
            { id: 'shalom', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שלום', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'ל', i2: 'וֹ', r3: 'ם', r4: '', s: '' }, translit: 'shalom', meaning: 'peace, hello, well-being', model: 'Noun קָטוֹל', note: 'Inserted ו after the 2nd root letter.' },
            { id: 'shalem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שלם', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'לֵ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'shalem', meaning: 'whole, complete, unharmed', model: 'Adjective קָטֵל', note: 'Hence the term גִּזְרַת הַשְּׁלֵמִים («whole roots»).' },
            { id: 'leshalem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לשלם', nikkudParts: { p: 'לְ', r1: 'שַׁ', i1: '', r2: 'לֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'leshalem', meaning: 'to pay (Pi’el infinitive)', model: 'Pi’el infinitive', note: 'Prefix לְ- + root.' },
            { id: 'tashlum', prefix: 'ת', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תשלום', nikkudParts: { p: 'תַּ', r1: 'שְׁ', i1: '', r2: 'ל', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'tashlum', meaning: 'payment', model: 'Mishkal תַּקְטוּל', note: 'Prefix תַ- + inserted וּ.' },
            { id: 'mushlam', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מושלם', nikkudParts: { p: 'מֻ', r1: 'שְׁ', i1: '', r2: 'לָ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'mushlam', meaning: 'ideal, perfect', model: 'Binyan Huf’al (adjective)', note: 'Prefix מ- + root.' }
        ]
    },

    // === 15. ב-ד-ק (Проверять, проверка, осмотр) — 5 слов ===
    {
        id: 'bdk', level: 2, letters: ['ב', 'ד', 'ק'], display: 'ב-ד-ק',
        meaning: 'Checking, control, inspection', category: 'speech',
        words: [
            { id: 'badak', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'בדק', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: 'דַ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'badak', meaning: 'he checked', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'bodek', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'בודק', nikkudParts: { p: '', r1: 'בּ', i1: 'וֹ', r2: 'דֵ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'bodek', meaning: 'checks / inspector, tester', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'livdok', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לבדוק', nikkudParts: { p: 'לִ', r1: 'בְ', i1: '', r2: 'דּ', i2: 'וֹ', r3: 'ק', r4: '', s: '' }, translit: 'livdok', meaning: 'to check, to test (inf.)', model: 'Infinitive Pa’al', note: 'Prefix לִ- + infix ו.' },
            { id: 'bdika', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'בדיקה', nikkudParts: { p: '', r1: 'בְּ', i1: '', r2: 'דִ', i2: 'י', r3: 'קָ', r4: '', s: 'ה' }, translit: 'bdika', meaning: 'check, medical test', model: 'Mishkal קְטִילָה', note: 'Infix י + ending -ָה.' },
            { id: 'mivdak', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מבדק', nikkudParts: { p: 'מִ', r1: 'בְ', i1: '', r2: 'דָּ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'mivdak', meaning: 'test, trial, exam', model: 'Mishkal מִקְטָל', note: 'Prefix מִ- + root.' }
        ]
    },

    // === 16. י-ד-ע (Знать, наука, информация, объявление) — 5 слов ===
    {
        id: 'yda', level: 2, gizra: '1st Yud + 3rd Ayin (נפ״יו)', letters: ['י', 'ד', 'ע'], display: 'י-ד-ע',
        meaning: 'Knowledge, science, information, news', category: 'speech',
        words: [
            { id: 'yada', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ידע', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'דַ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'yada', meaning: 'he knew', model: 'Binyan Pa’al (past)', note: 'Pure root.' },
            { id: 'yodea', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יודע', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'דֵ', i2: '', r3: 'עַ', r4: '', s: '' }, translit: 'yode’a', meaning: 'knows (present tense)', model: 'Binyan Pa’al (pres.)', note: 'Insertion ו after the 1st letter.' },
            { id: 'ladaat', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לדעת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'דַ', i2: '', r3: 'עַ', r4: '', s: 'ת' }, translit: 'lada’at', meaning: 'to know (infinitive)', model: 'Infinitive of 1st-Yud roots (נפ״יו)', note: 'The 1st letter י drops out, -ת is added at the end.' },
            { id: 'mada', prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מדע', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'דָּ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'mada', meaning: 'science', model: 'Mishkal מַקְטָל (נפ״יו)', note: 'The prefix מַ- absorbs the 1st letter י.' },
            { id: 'hodaat', prefix: 'ה', infix1: 'ו', infix2: '', suffix: 'ה', dropped1: true, scheme: 'ktiva', plain: 'הודעה', nikkudParts: { p: 'ה', r1: '', i1: 'וֹ', r2: 'דָ', i2: '', r3: 'עָ', r4: '', s: 'ה' }, translit: 'hoda’a', meaning: 'message, notification, announcement', model: 'Hif’il action noun (הוֹקְטָלָה)', note: 'Prefix ה- + inserted ו + ending -ָה.' }
        ]
    },

    // === 17. ס-ד-ר (Упорядочивать, порядок, расписание, сериал) — 5 слов ===
    {
        id: 'sdr', level: 2, letters: ['ס', 'ד', 'ר'], display: 'ס-ד-ר',
        meaning: 'Order, organization, series, routine', category: 'daily',
        words: [
            { id: 'seder', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'סדר', nikkudParts: { p: '', r1: 'סֵ', i1: '', r2: 'דֶ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'seder', meaning: 'order, arrangement / Passover Seder', model: 'Segolate noun קֶטֶל', note: 'Pure root.' },
            { id: 'lesader', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לסדר', nikkudParts: { p: 'לְ', r1: 'סַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'lesader', meaning: 'to put in order, to arrange (inf.)', model: 'Pi’el infinitive', note: 'Prefix לְ- + root.' },
            { id: 'mesudar', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מסודר', nikkudParts: { p: 'מְ', r1: 'ס', i1: 'וּ', r2: 'דָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'mesudar', meaning: 'tidy, organized', model: 'Binyan Pu’al (adjective)', note: 'Prefix מְ- + root.' },
            { id: 'sidra', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'סדרה', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'דְ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'sidra', meaning: 'series, TV series, cycle', model: 'Noun קִטְלָה', note: 'Root + ending -ָה.' },
            { id: 'misdar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מסדר', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'דָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'misdar', meaning: 'formation, parade, order (of knights)', model: 'Mishkal מִקְטָל', note: 'Prefix מִ- + root.' }
        ]
    },

    // === 18. א-ר-ג-ן (Организовывать, организация — 4 буквы) — 4 слова ===
    {
        id: 'argn', level: 3, gizra: '4-letter root (מרובעים)', letters: ['א', 'ר', 'ג', 'ן'], display: 'א-ר-ג-ן',
        meaning: 'Organization, arrangement, event', category: 'daily',
        words: [
            { id: 'irgen', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ארגן', nikkudParts: { p: '', r1: 'אִ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ן', s: '' }, translit: 'irgen', meaning: 'he organized', model: 'Binyan Pi’el (4-letter)', note: '4-letter root.' },
            { id: 'leargen', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לארגן', nikkudParts: { p: 'לְ', r1: 'אַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ן', s: '' }, translit: 'le’argen', meaning: 'to organize (infinitive)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root consonants.' },
            { id: 'irgun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'ארגון', nikkudParts: { p: '', r1: 'אִ', i1: '', r2: 'רְ', i2: '', r3: 'גּ', r4: 'וּן', s: '' }, translit: 'irgun', meaning: 'organization (an institution / a process)', model: 'Mishkal קִטּוּל (4-letter)', note: 'Inserted וּ between the 3rd and 4th root consonants.' },
            { id: 'meurgan', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מאורגן', nikkudParts: { p: 'מְ', r1: 'א', i1: 'וּ', r2: 'רְ', i2: '', r3: 'גָּ', r4: 'ן', s: '' }, translit: 'me’urgan', meaning: 'organized (tour / group)', model: 'Binyan Pu’al (4-letter)', note: 'Prefix מְ- before the 4 root consonants.' }
        ]
    },

    // === 19. ע-ד-כ-ן (Обновлять, апдейт, актуальный — 4 буквы) — 4 слова ===
    {
        id: 'adkn', level: 4, gizra: '4-letter root (מרובעים)', letters: ['ע', 'ד', 'כ', 'ן'], display: 'ע-ד-כ-ן',
        meaning: 'Updating data, being up to date', category: 'speech',
        words: [
            { id: 'idken', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עדכן', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'דְ', i2: '', r3: 'כֵּ', r4: 'ן', s: '' }, translit: 'idken', meaning: 'he updated (the information)', model: 'Binyan Pi’el (4-letter)', note: 'A secondary 4-letter root from the abbreviation עַד כָּאן («up to here»).' },
            { id: 'leadken', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לעדכן', nikkudParts: { p: 'לְ', r1: 'עַ', i1: '', r2: 'דְ', i2: '', r3: 'כֵּ', r4: 'ן', s: '' }, translit: 'le’adken', meaning: 'to update, to keep informed (inf.)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root letters.' },
            { id: 'idkun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'עדכון', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'דְ', i2: '', r3: 'כּ', r4: 'וּן', s: '' }, translit: 'idkun', meaning: 'update, news summary', model: 'Mishkal קִטּוּל (4-letter)', note: 'Insertion וּ between the 3rd and 4th consonants.' },
            { id: 'meudkan', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מעודכן', nikkudParts: { p: 'מְ', r1: 'ע', i1: 'וּ', r2: 'דְ', i2: '', r3: 'כָּ', r4: 'ן', s: '' }, translit: 'me’udkan', meaning: 'updated, up to date', model: 'Binyan Pu’al (4-letter)', note: 'Prefix מְ- before the 4 root consonants.' }
        ]
    },

    // === 20. ש-ד-ר-ג (Апгрейдить, улучшать версию — 4 буквы) — 4 слова ===
    {
        id: 'shdrg', level: 4, gizra: '4-letter root (מרובעים)', letters: ['ש', 'ד', 'ר', 'ג'], display: 'ש-ד-ר-ג',
        meaning: 'Modernization, upgrade, raising the level', category: 'speech',
        words: [
            { id: 'shidreg', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שדרג', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'דְ', i2: '', r3: 'רֵ', r4: 'ג', s: '' }, translit: 'shidreg', meaning: 'he improved / upgraded', model: 'Binyan Pi’el (4-letter)', note: '4-letter root (ש + דרג «step / rank» merged).' },
            { id: 'leshadreg', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לשדרג', nikkudParts: { p: 'לְ', r1: 'שַׁ', i1: '', r2: 'דְ', i2: '', r3: 'רֵ', r4: 'ג', s: '' }, translit: 'leshadreg', meaning: 'to modernize, to improve (inf.)', model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ- + the 4 root letters.' },
            { id: 'shidrug', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'שדרוג', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'דְ', i2: '', r3: 'ר', r4: 'וּג', s: '' }, translit: 'shidrug', meaning: 'upgrade, modernization, improvement', model: 'Mishkal קִטּוּל (4-letter)', note: 'Inserted וּ between the 3rd and 4th root consonants.' },
            { id: 'meshudrag', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'משודרג', nikkudParts: { p: 'מְ', r1: 'שׁ', i1: 'וּ', r2: 'דְ', i2: '', r3: 'רָ', r4: 'ג', s: '' }, translit: 'meshudrag', meaning: 'improved, upgraded version', model: 'Binyan Pu’al (4-letter)', note: 'Prefix מְ- + the 4 root letters.' }
        ]
    }
        ];


const HUNDRED_ROOTS = [
            { letters: ['כ','ת','ב'], meaning: 'Writing, text', ex: 'כָּתַב, כְּתוֹבֶת, מִכְתָּב', cat: 'speech', level: 1, detailedId: 'ktv' },
            { letters: ['ל','מ','ד'], meaning: 'Learning, teaching', ex: 'לָמַד, תַּלְמִיד, לִימּוּדִים', cat: 'speech', level: 1, detailedId: 'lmd' },
            { letters: ['ש','מ','ר'], meaning: 'Guarding, keeping', ex: 'שָׁמַר, שׁוֹמֵר, שְׁמִירָה', cat: 'action', level: 1, detailedId: 'shmr' },
            { letters: ['פ','ת','ח'], meaning: 'Opening, beginning', ex: 'פָּתַח, מַפְתֵּחַ, פָּתוּחַ', cat: 'action', level: 1, detailedId: 'ptkh' },
            { letters: ['א','כ','ל'], meaning: 'Eating, food', ex: 'אָכַל, אוֹכֶל, אֲכִילָה', cat: 'daily', level: 1, detailedId: 'akl' },
            { letters: ['ס','פ','ר'], meaning: 'Counting, telling, book', ex: 'סֵפֶר, מִסְפָּר, סִפְרִיָּה', cat: 'speech', level: 2, detailedId: 'spr' },
            { letters: ['ח','ש','ב'], meaning: 'Thinking, computer, calculator', ex: 'חָשַׁב, מַחְשֵׁב, מַחְשְׁבוֹן', cat: 'speech', level: 2, detailedId: 'khshv' },
            { letters: ['כ','ו','ן'], meaning: 'Precision, machine, program (ע״ו)', ex: 'נָכוֹן, מְכוֹנִית, תּוֹכְנִית', cat: 'daily', level: 2, detailedId: 'kwn' },
            { letters: ['ע','ב','ר'], meaning: 'Crossing, past, Hebrew', ex: 'עָבַר, עִבְרִית, מַעֲבָר', cat: 'speech', level: 2, detailedId: 'evr' },
            { letters: ['ק','ו','ם'], meaning: 'Standing up, place (ע״ו)', ex: 'קָם, לָקוּם, מָקוֹם', cat: 'action', level: 2, detailedId: 'qwm' },
            { letters: ['ק','ד','ם'], meaning: 'Advancing, progress, forward', ex: 'הִתְקַדֵּם, לְהִתְקַדֵּם, קָדִימָה', cat: 'nature', level: 3, detailedId: 'qdm' },
            { letters: ['ת','ר','ג','ם'], meaning: 'Translation, to translate (4 letters)', ex: 'תִּרְגֵּם, לְתַרְגֵּם, תַּרְגּוּם', cat: 'speech', level: 3, detailedId: 'trgm', isQuad: true },
            { letters: ['ט','ל','פ','ן'], meaning: 'Telephone, to call (4 letters)', ex: 'טִלְפֵּן, לְטַלְפֵּן, טֶלֶפוֹן', cat: 'daily', level: 3, detailedId: 'tlpn', isQuad: true },
            { letters: ['נ','פ','ל'], meaning: 'Falling, waterfall (חפ״ן)', ex: 'נָפַל, יִפּוֹל, מַפָּל', cat: 'action', level: 3, detailedId: 'npl' },
            { letters: ['ע','ש','ה'], meaning: 'Doing, deed, practical (ל״ה)', ex: 'עָשָׂה, לַעֲשׂוֹת, מַעֲשִׂי', cat: 'action', level: 3, detailedId: 'ash' },
            { letters: ['מ','ח','ש','ב'], meaning: 'Computerization (4 letters)', ex: 'מִחְשׁוּב, לְמַחְשֵׁב, מְמֻחְשָׁב', cat: 'speech', level: 4, detailedId: 'mkhshv', isQuad: true },
            { letters: ['ש','מ','ש'], meaning: 'Using, user', ex: 'הִשְׁתַּמֵּשׁ, מִשְׁתַּמֵּשׁ, שִׁימּוּשׁ', cat: 'action', level: 4, detailedId: 'shmsh' },
            { letters: ['ב','ו','א'], meaning: 'Coming, entering (ע״ו)', ex: 'בָּא, לָבוֹא, מָבוֹא', cat: 'action', level: 4, detailedId: 'bwa' },
            // Остальные корни
            { letters: ['פ','ר','ס','ם'], meaning: 'Publishing, advertising (4 letters)', ex: 'פִּרְסֵם, לְפַרְסֵם, פִּרְסוּם', cat: 'speech', level: 3, isQuad: true, detailedId: 'prsm' },
            { letters: ['א','ר','ג','ן'], meaning: 'Organizing, organization (4 letters)', ex: 'אִרְגֵּן, לְאַרְגֵּן, אִרְגּוּן', cat: 'daily', level: 3, isQuad: true, detailedId: 'argn' },
            { letters: ['ע','ד','כ','ן'], meaning: 'Updating data, update (4 letters)', ex: 'עִדְכֵּן, לְעַדְכֵּן, עִדְכּוּן', cat: 'speech', level: 4, isQuad: true, detailedId: 'adkn' },
            { letters: ['ק','נ','ה'], meaning: 'Buying, purchase', ex: 'קָנָה, קוֹנֶה, קְנִיּוֹת', cat: 'daily', level: 2, detailedId: 'qnh' },
            { letters: ['מ','כ','ר'], meaning: 'Selling, sale', ex: 'מָכַר, מוֹכֵר, מְכִירָה', cat: 'daily', level: 2, detailedId: 'mkr' },
            { letters: ['נ','כ','ר'], meaning: 'To recognize, familiar, foreign', ex: 'הִכִּיר, מֻכָּר, נָכְרִי', cat: 'speech', level: 2 },
            { letters: ['ד','ב','ר'], meaning: 'Speaking, thing, word', ex: 'דִּבֵּר, מְדַבֵּר, דָּבָר', cat: 'speech', level: 2, detailedId: 'dbr' },
            { letters: ['ל','ב','ש'], meaning: 'Getting dressed, clothing', ex: 'לָבַשׁ, מַלְבּוּשׁ, לְבוּשׁ', cat: 'daily', level: 2 },
            { letters: ['ה','ל','ך'], meaning: 'Going, walking', ex: 'הָלַךְ, הֲלִיכָה, מַהֲלָךְ', cat: 'action', level: 1, detailedId: 'hlk' },
            { letters: ['י','צ','א'], meaning: 'Going out, result', ex: 'יָצָא, יְצִיאָה, תּוֹצָאָה', cat: 'action', level: 2, detailedId: 'ytsa' },
            { letters: ['י','ש','ב'], meaning: 'Sitting, residing', ex: 'יָשַׁב, לָשֶׁבֶת, מוֹשָׁב', cat: 'daily', level: 2, detailedId: 'yshv' },
            { letters: ['ע','מ','ד'], meaning: 'Standing, position', ex: 'עָמַד, עֶמְדָּה, מַעֲמָד', cat: 'action', level: 2 },
            { letters: ['א','מ','ר'], meaning: 'Saying, statement', ex: 'אָמַר, אֲמִירָה, מַאֲמָר', cat: 'speech', level: 1, detailedId: 'amr' },
            { letters: ['ש','מ','ע'], meaning: 'Hearing, listening', ex: 'שָׁמַע, שְׁמוּעָה, מִשְׁמַעַת', cat: 'speech', level: 1, detailedId: 'shma' },
            { letters: ['ר','א','ה'], meaning: 'Seeing, view', ex: 'רָאָה, מַרְאֶה, רְאִיָּה', cat: 'nature', level: 2, detailedId: 'rah' },
            { letters: ['י','ד','ע'], meaning: 'Knowing, science', ex: 'יָדַע, מַדָּע, יְדִיעָה', cat: 'speech', level: 2, detailedId: 'yda' },
            { letters: ['א','ה','ב'], meaning: 'Loving, love', ex: 'אָהַב, אַהֲבָה, אָהוּב', cat: 'daily', level: 1 },
            { letters: ['ר','צ','ה'], meaning: 'Wanting, desire', ex: 'רָצָה, רָצוֹן, מְרוּצֶה', cat: 'daily', level: 1 },
            { letters: ['י','כ','ל'], meaning: 'Being able, ability', ex: 'יָכוֹל, יְכוֹלֶת', cat: 'nature', level: 2 },
            { letters: ['צ','ר','ך'], meaning: 'Needing, need', ex: 'צָרִיךְ, צוֹרֶךְ, מִצְרָךְ', cat: 'daily', level: 2 },
            { letters: ['נ','ת','ן'], meaning: 'Giving, gift', ex: 'נָתַן, מַתָּנָה, נְתִינָה', cat: 'action', level: 3, detailedId: 'ntn' },
            { letters: ['ל','ק','ח'], meaning: 'Taking, customer', ex: 'לָקַח, לָקוֹחַ, לְקִיחָה', cat: 'action', level: 2 },
            { letters: ['ע','ב','ד'], meaning: 'Working, labor', ex: 'עָבַד, עֲבוֹדָה, מַעֲבָדָה', cat: 'daily', level: 2, detailedId: 'avd' },
            { letters: ['ש','ת','ה'], meaning: 'To drink, drink, feast', ex: 'שָׁתָה, שְׁתִיָּה, מִשְׁתֶּה', cat: 'daily', level: 1 },
            { letters: ['ש','ל','ם'], meaning: 'Paying, peace, whole', ex: 'שִׁלֵּם, שָׁלוֹם, תַּשְׁלוּם', cat: 'daily', level: 2, detailedId: 'shlm' },
            { letters: ['ג','ד','ל'], meaning: 'Growing, big', ex: 'גָּדַל, גָּדוֹל, גּוֹדֶל', cat: 'nature', level: 1, detailedId: 'gdl' },
            { letters: ['ק','ט','ן'], meaning: 'Shrinking, small', ex: 'קָטָן, קַטְנוּת, הַקְטָנָה', cat: 'nature', level: 1 },
            { letters: ['ח','ד','ש'], meaning: 'Renewing, new, month', ex: 'חָדָשׁ, חוֹדֶשׁ, חִדּוּשׁ', cat: 'nature', level: 2 },
            { letters: ['י','ש','ן'], meaning: 'Sleeping / old', ex: 'יָשֵׁן, שֵׁנָה, יָשָׁן', cat: 'daily', level: 1 },
            { letters: ['ש','ו','ב'], meaning: 'Returning, answer', ex: 'שָׁב, תְּשׁוּבָה, שִׁיבָה', cat: 'action', level: 2 },
            { letters: ['ש','א','ל'], meaning: 'Asking, question', ex: 'שָׁאַל, שְׁאֵלָה, מִשְׁאָל', cat: 'speech', level: 1, detailedId: 'shal' },
            { letters: ['ע','נ','ה'], meaning: 'Answering, answer', ex: 'עָנָה, מַעֲנֶה, עוֹנֶה', cat: 'speech', level: 2 },
            { letters: ['ק','ר','א'], meaning: 'Reading, calling', ex: 'קָרָא, קְרִיאָה, מִקְרָא', cat: 'speech', level: 1, detailedId: 'qra' },
            { letters: ['ס','ג','ר'], meaning: 'Closing, frame', ex: 'סָגַר, סָגוּר, מִסְגֶּרֶת', cat: 'action', level: 1, detailedId: 'sgr' },
            { letters: ['ב','נ','ה'], meaning: 'Building, building', ex: 'בָּנָה, בִּנְיָן, מִבְנֶה', cat: 'daily', level: 2, detailedId: 'bnh' },
            { letters: ['ג','ו','ר'], meaning: 'Living, residing', ex: 'גָּר, מְגוּרִים, מָגוֹר', cat: 'daily', level: 1 },
            { letters: ['נ','ס','ע'], meaning: 'Traveling, journey', ex: 'נָסַע, נְסִיעָה, מַסָּע', cat: 'action', level: 1 },
            { letters: ['ט','ו','ס'], meaning: 'Flying, airplane', ex: 'טָס, מָטוֹס, טִיסָה', cat: 'action', level: 2 },
            { letters: ['ר','ו','ץ'], meaning: 'Running, run', ex: 'רָץ, רִיצָה, מֵרוֹץ', cat: 'action', level: 1 },
            { letters: ['ש','ח','ק'], meaning: 'Playing, game', ex: 'שִׂיחֵק, מִשְׂחָק, שַׂחְקָן', cat: 'daily', level: 2 },
            { letters: ['ש','י','ר'], meaning: 'Singing, song', ex: 'שָׁר, שִׁיר, שִׁירָה', cat: 'daily', level: 1 },
            { letters: ['ר','ק','ד'], meaning: 'Dancing, dance', ex: 'רָקַד, רִקּוּד, רַקְדָן', cat: 'daily', level: 2 },
            { letters: ['צ','ח','ק'], meaning: 'Laughing, laughter', ex: 'צָחַק, צְחוֹק, מַצְחִיק', cat: 'daily', level: 2 },
            { letters: ['ב','כ','ה'], meaning: 'Crying, weeping', ex: 'בָּכָה, בְּכִי, בְּכִיָּה', cat: 'daily', level: 2 },
            { letters: ['ש','מ','ח'], meaning: 'Rejoicing, joy', ex: 'שָׂמַח, שִׂמְחָה, שָׂמֵחַ', cat: 'daily', level: 1 },
            { letters: ['פ','ח','ד'], meaning: 'Fearing, fear', ex: 'פָּחַד, פַּחַד, מַפְחִיד', cat: 'daily', level: 2 },
            { letters: ['ב','ט','ח'], meaning: 'Trusting, security', ex: 'בָּטַח, בִּטָּחוֹן, בָּטוּחַ', cat: 'daily', level: 3 },
            { letters: ['ע','ז','ר'], meaning: 'Helping, help', ex: 'עָזַר, עֶזְרָה, עוֹזֵר', cat: 'daily', level: 1, detailedId: 'ezr' },
            { letters: ['ש','ל','ח'], meaning: 'Sending, parcel', ex: 'שָׁלַח, מִשְׁלוֹחַ, שָׁלִיחַ', cat: 'action', level: 2 },
            { letters: ['ק','ב','ל'], meaning: 'Receiving, reception', ex: 'קִבֵּל, קַבָּלָה, מַקְבִּיל', cat: 'action', level: 2 },
            { letters: ['ח','כ','ה'], meaning: 'Waiting, expectation', ex: 'חִכָּה, חִכּוּי', cat: 'nature', level: 2 },
            { letters: ['מ','צ','א'], meaning: 'Finding, invention', ex: 'מָצָא, מְצִיאָה, הַמְצָאָה', cat: 'action', level: 3 },
            { letters: ['א','ב','ד'], meaning: 'Losing, loss', ex: 'אָבַד, אֲבֵדָה, אָבְדָן', cat: 'action', level: 3 },
            { letters: ['ח','פ','ש'], meaning: 'Searching, search', ex: 'חִפֵּשׂ, חִיפּוּשׂ', cat: 'action', level: 2 },
            { letters: ['ב','ק','ש'], meaning: 'Asking, request', ex: 'בִּקֵּשׁ, בַּקָּשָׁה, מְבֻקָּשׁ', cat: 'speech', level: 2 },
            { letters: ['ז','כ','ר'], meaning: 'Remembering, memory', ex: 'זָכַר, זִיכָּרוֹן, מַזְכִּירָה', cat: 'speech', level: 3 },
            { letters: ['ש','כ','ח'], meaning: 'Forgetting, forgetfulness', ex: 'שָׁכַח, שִׁכְחָה, שַׁכְחָן', cat: 'speech', level: 2 },
            { letters: ['ב','י','ן'], meaning: 'Understanding, reason', ex: 'הֵבִין, הֲבָנָה, בִּינָה', cat: 'speech', level: 3 },
            { letters: ['ש','י','ח'], meaning: 'To converse, conversation, bush', ex: 'שׂוֹחֵחַ, שִׂיחָה, שִׂיחַ', cat: 'speech', level: 2 },
            { letters: ['ס','ב','ר'], meaning: 'Explaining, opinion', ex: 'הִסְבִּיר, הֶסְבֵּר, סְבָרָה', cat: 'speech', level: 3, detailedId: 'sbr' },
            { letters: ['ח','ל','ט'], meaning: 'Deciding, decision', ex: 'הֶחְלִיט, הַחְלָטָה, מֻחְלָט', cat: 'speech', level: 3 },
            { letters: ['ב','ח','ר'], meaning: 'Choosing, elections', ex: 'בָּחַר, בְּחִירָה, בְּחִירוֹת', cat: 'daily', level: 2 },
            { letters: ['נ','ס','ה'], meaning: 'Trying, experience', ex: 'נִסָּה, נִסָּיוֹן, מְנוּסֶה', cat: 'action', level: 3 },
            { letters: ['צ','ל','ח'], meaning: 'Succeeding, success', ex: 'הִצְלִיחַ, הַצְלָחָה, מֻצְלָח', cat: 'daily', level: 3, detailedId: 'tslkh' },
            { letters: ['כ','ש','ל'], meaning: 'Stumbling, failure', ex: 'נִכְשַׁל, כִּישָּׁלוֹן, מִכְשׁוֹל', cat: 'action', level: 4 },
            { letters: ['ח','ל','ל'], meaning: 'Beginning / space', ex: 'הֵחֵל, הַתְחָלָה, חָלָל', cat: 'nature', level: 3 },
            { letters: ['ג','מ','ר'], meaning: 'Finishing, finale', ex: 'גָּמַר, גְּמָר, מוּגְמָר', cat: 'nature', level: 2 },
            { letters: ['ס','י','ם'], meaning: 'Completing, ending', ex: 'סִיֵּם, סִיּוּם', cat: 'nature', level: 2 },
            { letters: ['מ','ש','ך'], meaning: 'Pulling, continuation', ex: 'מָשַׁךְ, הֶמְשֵׁךְ, מְשִׁיכָה', cat: 'action', level: 3 },
            { letters: ['ע','צ','ר'], meaning: 'Stopping, stop', ex: 'עָצַר, עֲצִירָה, מַעְצוֹר', cat: 'action', level: 2 },
            { letters: ['מ','ה','ר'], meaning: 'Hurrying, speed', ex: 'מִהֵר, מָהִיר, מְהִירוּת', cat: 'nature', level: 2 },
            { letters: ['א','ח','ר'], meaning: 'Being late, other', ex: 'אֵחֵר, אַחֵר, אִחוּר', cat: 'nature', level: 2 },
            { letters: ['ע','ל','ה'], meaning: 'Going up, aliyah, elevator', ex: 'עָלָה, עֲלִיָּה, מַעֲלִית', cat: 'action', level: 2 },
            { letters: ['י','ר','ד'], meaning: 'Going down, descent', ex: 'יָרַד, יְרִידָה, מוֹרָד', cat: 'action', level: 2 },
            { letters: ['כ','נ','ס'], meaning: 'Entering, entrance', ex: 'נִכְנַס, כְּנִיסָה, כֶּנֶס', cat: 'action', level: 3, detailedId: 'kns' },
            { letters: ['ש','ב','ר'], meaning: 'Breaking, fracture / fraction', ex: 'שָׁבַר, שֶׁבֶר, מַשְׁבֵּר', cat: 'action', level: 3 },
            { letters: ['ת','ק','ן'], meaning: 'Repairing, norm', ex: 'תִּקֵּן, תִּקּוּן, תַּקָּנָה', cat: 'daily', level: 3 },
            { letters: ['נ','ק','ה'], meaning: 'Cleaning, clean', ex: 'נִקָּה, נָקִי, נִקָּיוֹן', cat: 'daily', level: 2 },
            { letters: ['ב','ש','ל'], meaning: 'Cooking, cooking', ex: 'בִּשֵּׁל, בִּשּׁוּל, מְבֻשָּׁל', cat: 'daily', level: 2 },
            { letters: ['ר','ח','ץ'], meaning: 'Washing, bathing', ex: 'רָחַץ, רְחִיצָה, מִרְחָץ', cat: 'daily', level: 2 },
            { letters: ['ח','ל','ה'], meaning: 'Being ill, illness', ex: 'חָלָה, חוֹלֶה, מַחֲלָה', cat: 'daily', level: 2 },
            { letters: ['ר','פ','א'], meaning: 'Healing, doctor', ex: 'רִפֵּא, רוֹפֵא, רְפוּאָה', cat: 'daily', level: 2 },
            { letters: ['ח','י','ה'], meaning: 'Living, life', ex: 'חַי, חַיִּים, חַיָּה', cat: 'nature', level: 2 },
            { letters: ['מ','ו','ת'], meaning: 'Dying, death', ex: 'מֵת, מָוֶת, תְּמוּתָה', cat: 'nature', level: 3 },
            { letters: ['י','ל','ד'], meaning: 'Giving birth, child', ex: 'יָלַד, יֶלֶד, מוֹלֶדֶת', cat: 'daily', level: 2 },
            { letters: ['ב','י','ת'], meaning: 'House, home, domestic', ex: 'בַּיִת, הַבַּיְתָה, בֵּיתִי', cat: 'daily', level: 2 },
            { letters: ['י','מ','ן'], meaning: 'Right, to the right', ex: 'יָמִין, יָמִינָה, יְמָנִי', cat: 'nature', level: 2 },
            { letters: ['ע','ת','ן'], meaning: 'Newspaper, journalist', ex: 'עִתּוֹן, עִתּוֹנַאי, עִתּוֹנוּת', cat: 'speech', level: 3 },
            { letters: ['מ','ש','ל'], meaning: 'Governing, government', ex: 'מָשַׁל, מֶמְשָׁלָה, מָשָׁל', cat: 'daily', level: 4 },
// === СЛЕДУЮЩИЕ 100+ ЧАСТОТНЫХ КОРНЕЙ (УРОВЕНЬ 2 ТРЕНАЖЁРА) ===
            { letters: ['ט','פ','ס','ר'], meaning: 'Processing paperwork, bureaucracy (4 letters)', ex: 'טִפְסֵר, לְטַפְסֵר', cat: 'daily', level: 4, isQuad: true },
            { letters: ['מ','ס','פ','ר'], meaning: 'Numbering, numeration (4 letters)', ex: 'מִסְפֵּר, לְמַסְפֵּר, מִסְפּוּר', cat: 'speech', level: 3, isQuad: true },
            { letters: ['כ','פ','ת','ר'], meaning: 'Buttoning, button (4 letters)', ex: 'כַּפְתּוֹר, לְכַפְתֵּר', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ת','ח','ז','ק'], meaning: 'Servicing, maintenance (4 letters)', ex: 'תִּחְזֵק, לְתַחְזֵק, תַּחְזוּקָה', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ש','כ','פ','ל'], meaning: 'Duplicating, copy (4 letters)', ex: 'שִׁכְפֵּל, לְשַׁכְפֵּל, שִׁכְפּוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','א','ר','ך'], meaning: 'Dating, date (4 letters)', ex: 'תַּאֲרִיךְ, לְתַאֲרֵךְ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ב','ז','ב','ז'], meaning: 'Wasting, wastefulness (4 letters)', ex: 'בִּזְבֵּז, לְבַזְבֵּז, בִּזְבּוּז', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ב','ל','ב','ל'], meaning: 'Confusing, confusion (4 letters)', ex: 'בִּלְבֵּל, לְבַלְבֵּל, בִּלְבּוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','ל','צ','ל'], meaning: 'Calling, phone call (4 letters)', ex: 'צִלְצֵל, לְצַלְצֵל, צִלְצוּל', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','ח','ר','ר'], meaning: 'Releasing, release (4 letters)', ex: 'שִׁחְרֵר, לְשַׁחְרֵר, שִׁחְרוּר', cat: 'action', level: 3, isQuad: true },
            { letters: ['ת','כ','נ','ן'], meaning: 'Planning, planning (4 letters)', ex: 'תִּכְנֵן, לְתַכְנֵן, תִּכְנוּן', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','כ','נ','ת'], meaning: 'Programming, programmer (4 letters)', ex: 'תִּכְנֵת, לְתַכְנֵת, מְתַכְנֵת', cat: 'speech', level: 3, isQuad: true, detailedId: 'tkhn' },
            { letters: ['ח','ק','ר'], meaning: 'Researching, research, scientist', ex: 'חָקַר, מֶחְקָר, חוֹקֵר', cat: 'speech', level: 3 },
            { letters: ['ב','ד','ק'], meaning: 'Checking, check', ex: 'בָּדַק, בְּדִיקָה, מִבְדָּק', cat: 'speech', level: 2, detailedId: 'bdk' },
            { letters: ['נ','ת','ח'], meaning: 'Analyzing, operating, analysis', ex: 'נִתֵּחַ, נִיתּוּחַ, מְנַתֵּחַ', cat: 'speech', level: 3 },
            { letters: ['פ','ת','ר'], meaning: 'Solving a problem, solution', ex: 'פָּתַר, פִּתְרוֹן, פָּתוּר', cat: 'speech', level: 2 },
            { letters: ['י','כ','ח'], meaning: 'Proving, proof', ex: 'הוֹכִיחַ, הוֹכָחָה', cat: 'speech', level: 3 },
            { letters: ['ט','ע','ן'], meaning: 'Claiming, charging, argument', ex: 'טָעַן, טַעֲנָה, מִטְעָן', cat: 'speech', level: 3 },
            { letters: ['ס','כ','ם'], meaning: 'Agreeing, summing up, sum', ex: 'הִסְכִּים, הַסְכָּמָה, סַכּוּם', cat: 'speech', level: 2 },
            { letters: ['ק','ש','ר'], meaning: 'Connecting, connection, contact', ex: 'קָשַׁר, קֶשֶׁר, תִּקְשׁוֹרֶת', cat: 'speech', level: 2 },
            { letters: ['ב','ט','א'], meaning: 'Expressing, pronunciation, expression', ex: 'בִּטֵּא, בִּיטּוּי, מִבְטָא', cat: 'speech', level: 3 },
            { letters: ['צ','י','ן'], meaning: 'Marking, grade, excellent', ex: 'צִיֵּן, צִיּוּן, מְצוּיָּן', cat: 'speech', level: 2 },
            { letters: ['ב','ח','ן'], meaning: 'Distinguishing, examining, test', ex: 'בָּחַן, מִבְחָן, בְּחִינָה', cat: 'speech', level: 2 },
            { letters: ['ת','א','ר'], meaning: 'Describing, degree, description', ex: 'תֵּאֵר, תֵּאוּר, תּוֹאַר', cat: 'speech', level: 2 },
            { letters: ['י','צ','ג'], meaning: 'Presenting, exhibition, representative', ex: 'הִצִּיג, תַּצּוּגָה, נָצִיג', cat: 'speech', level: 3 },
            { letters: ['ע','ר','ך'], meaning: 'Evaluating, editing, value', ex: 'עָרַךְ, עֵרֶךְ, מַעֲרֶכֶת', cat: 'speech', level: 3 },
            { letters: ['ש','ע','ר'], meaning: 'Assuming, gate, course / price', ex: 'שִׁעֵר, הַשְׁעָרָה, שַׁעַר', cat: 'speech', level: 3 },
            { letters: ['ח','ד','ד'], meaning: 'Clarifying, sharpening, sharp', ex: 'חִדֵּד, חַד, חִידּוּד', cat: 'speech', level: 4 },
            { letters: ['נ','מ','ק'], meaning: 'Arguing, argument', ex: 'נִמֵּק, נִימּוּק, מְנוּמָּק', cat: 'speech', level: 4 },
            { letters: ['צ','ט','ט'], meaning: 'Quoting, quotation', ex: 'צִטֵּט, צִיטּוּט', cat: 'speech', level: 3 },
            { letters: ['ת','ק','ש','ר'], meaning: 'Communicating, media (4 letters)', ex: 'תִּקְשֵׁר, לְתַקְשֵׁר, תִּקְשׁוֹרֶת', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ד','ח','ף'], meaning: 'Pushing, urgent, impulse', ex: 'דָּחַף, דָּחוּף, דְּחִיפָה', cat: 'action', level: 2 },
            { letters: ['ז','ר','ק'], meaning: 'Throwing, injection, throw', ex: 'זָרַק, זְרִיקָה', cat: 'action', level: 2 },
            { letters: ['ת','פ','ס'], meaning: 'Catching, taking up space, perception', ex: 'תָּפַס, תְּפִיסָה, תָּפוּס', cat: 'action', level: 2 },
            { letters: ['ה','פ','ך'], meaning: 'Turning over, becoming, the other way round', ex: 'הָפַךְ, הָפוּךְ, מַהְפֵּכָה', cat: 'action', level: 2 },
            { letters: ['ש','נ','ה'], meaning: 'Changing, differing, change', ex: 'שִׁנָּה, שִׁינּוּי, שׁוֹנֶה', cat: 'action', level: 2 },
            { letters: ['ג','ל','ה'], meaning: 'To uncover, to discover, discovery', ex: 'גִּלָּה, גִּילּוּי, תַּגְלִית', cat: 'action', level: 3 },
            { letters: ['כ','ס','ה'], meaning: 'Covering, lid, coating', ex: 'כִּסָּה, כִּיסּוּי, מִכְסֶה', cat: 'action', level: 3 },
            { letters: ['ח','ב','א'], meaning: 'Hiding, hiding place', ex: 'הֶחְבִּיא, מַחְבּוֹא', cat: 'action', level: 3 },
            { letters: ['ג','נ','ן'], meaning: 'Protecting, gardener, protection', ex: 'הֵגֵן, הֲגָנָה, גַּנָּן', cat: 'action', level: 3 },
            { letters: ['ת','ק','ף'], meaning: 'Attacking, acting (deadline)', ex: 'תָּקַף, הַתְקָפָה, תּוֹקֶף', cat: 'action', level: 3 },
            { letters: ['נ','צ','ח'], meaning: 'Winning, victory, eternity', ex: 'נִצֵּחַ, נִיצָּחוֹן, נֶצַח', cat: 'action', level: 2 },
            { letters: ['נ','צ','ל'], meaning: 'Rescuing / using, rescue', ex: 'הִצִּיל, הַצָּלָה, נִיצּוּל', cat: 'action', level: 3 },
            { letters: ['ג','נ','ב'], meaning: 'Stealing, thief, theft', ex: 'גָּנַב, גַּנָּב, גְּנֵבָה', cat: 'action', level: 2 },
            { letters: ['ב','ר','ח'], meaning: 'Running away, escape', ex: 'בָּרַח, בְּרִיחָה', cat: 'action', level: 2 },
            { letters: ['ר','ד','ף'], meaning: 'Pursuing, chase', ex: 'רָדַף, רְדִיפָה', cat: 'action', level: 3 },
            { letters: ['ע','ק','ב'], meaning: 'Tracking, following, trace', ex: 'עָקַב, מַעֲקָב, עֵקֶב', cat: 'action', level: 3 },
            { letters: ['ק','פ','ץ'], meaning: 'Jumping, jump', ex: 'קָפַץ, קְפִיצָה', cat: 'action', level: 1 },
            { letters: ['ש','ח','ה'], meaning: 'Swimming, swimming', ex: 'שָׂחָה, שְׂחִיָּה', cat: 'action', level: 2 },
            { letters: ['ט','י','ל'], meaning: 'Strolling, trip, tourist', ex: 'טִיֵּל, טִיּוּל, טַיָּל', cat: 'action', level: 1 },
            { letters: ['נ','ה','ג'], meaning: 'Driving, behaving, driver', ex: 'נָהַג, נֶהָג, נְהִיגָה', cat: 'action', level: 2 },
            { letters: ['ח','נ','ה'], meaning: 'Parking, parking lot, camp', ex: 'חָנָה, חֲנָיָה, מַחֲנֶה', cat: 'action', level: 2 },
            { letters: ['ח','צ','ה'], meaning: 'Crossing, half, intersection', ex: 'חָצָה, חֲצִיָּה, חֲצִי', cat: 'action', level: 3 },
            { letters: ['פ','נ','ה'], meaning: 'Turning, addressing, free', ex: 'פָּנָה, פְּנִיָּה, פָּנוּי', cat: 'action', level: 2 },
            { letters: ['ס','ב','ב'], meaning: 'Rotating, reason, around', ex: 'סוֹבֵב, סִיבּוּב, סִיבָּה', cat: 'action', level: 2 },
            { letters: ['ח','ז','ר'], meaning: 'Returning, repetition', ex: 'חָזַר, חֲזָרָה, מַחְזוֹר', cat: 'action', level: 1 },
            { letters: ['ש','א','ר'], meaning: 'Remaining, remainder', ex: 'נִשְׁאַר, שְׁאֵרִית, הִשְׁאִיר', cat: 'action', level: 2 },
            { letters: ['ע','ז','ב'], meaning: 'Leaving, abandoning, departure', ex: 'עָזַב, עֲזִיבָה', cat: 'action', level: 2 },
            { letters: ['ש','כ','ר'], meaning: 'Renting, hiring, salary', ex: 'שָׂכַר, שָׂכָר, שְׂכִירוּת', cat: 'daily', level: 2 },
            { letters: ['ח','ס','ך'], meaning: 'Saving, savings', ex: 'חָסַךְ, חִיסָּכוֹן', cat: 'daily', level: 2 },
            { letters: ['ש','ק','ע'], meaning: 'Investing, sinking, sunset', ex: 'הִשְׁקִיעַ, הַשְׁקָעָה, שְׁקִיעָה', cat: 'daily', level: 3 },
            { letters: ['ר','ו','ח'], meaning: 'Earning, profit / wind', ex: 'הִרְוִיחַ, רֶוַח, רוּחַ', cat: 'daily', level: 2 },
            { letters: ['פ','ס','ד'], meaning: 'Losing money, loss', ex: 'הִפְסִיד, הֶפְסֵד', cat: 'daily', level: 3 },
            { letters: ['ח','י','ב'], meaning: 'Obligating, debt, positive', ex: 'חִיֵּב, חוֹב, חִיּוּבִי', cat: 'daily', level: 3 },
            { letters: ['ז','כ','ה'], meaning: 'Winning, right, merit', ex: 'זָכָה, זְכוּת, זְכִיָּה', cat: 'daily', level: 3 },
            { letters: ['א','ש','ר'], meaning: 'Confirming, happiness, permission', ex: 'אִשֵּׁר, אִישּׁוּר, אוֹשֶׁר', cat: 'daily', level: 2 },
            { letters: ['ב','ט','ל'], meaning: 'Canceling, cancellation, idleness', ex: 'בִּטֵּל, בִּיטּוּל, מְבוּטָּל', cat: 'daily', level: 2 },
            { letters: ['ד','ח','ה'], meaning: 'Postponing, rejecting, delay', ex: 'דָּחָה, דְּחִיָּה', cat: 'daily', level: 3 },
            { letters: ['ק','ב','ע'], meaning: 'Setting, fixing, permanent', ex: 'קָבַע, קָבוּעַ, קְבִיעָה', cat: 'daily', level: 3 },
            { letters: ['ת','א','ם'], meaning: 'Coordinating, suiting, correspondence', ex: 'תֵּאֵם, תִּיאוּם, מַתְאִים', cat: 'daily', level: 2 },
            { letters: ['ש','ת','ף'], meaning: 'Cooperating, partner, common', ex: 'שִׁתֵּף, שׁוּתָּף, שִׁיתּוּף', cat: 'daily', level: 2 },
            { letters: ['נ','ה','ל'], meaning: 'Managing, director, management', ex: 'נִהֵל, מְנַהֵל, נִיהוּל', cat: 'daily', level: 2 },
            { letters: ['פ','ע','ל'], meaning: 'Acting, verb, activity', ex: 'פָּעַל, פּוֹעַל, פְּעִילוּת', cat: 'daily', level: 2 },
            { letters: ['י','צ','ר'], meaning: 'Producing, production, instinct', ex: 'יִצֵּר, יִיצּוּר, מוֹצָר', cat: 'daily', level: 3 },
            { letters: ['ס','פ','ק'], meaning: 'Supplying / being enough, doubt', ex: 'סִפֵּק, אַסְפָּקָה, סָפֵק', cat: 'daily', level: 3 },
            { letters: ['ז','מ','ן'], meaning: 'Ordering, inviting, time', ex: 'הִזְמִין, הַזְמָנָה, זְמַן', cat: 'daily', level: 1 },
            { letters: ['ח','ל','ק'], meaning: 'Dividing, part, smooth', ex: 'חִלֵּק, חֵלֶק, מַחְלָקָה', cat: 'daily', level: 2 },
            { letters: ['א','ס','ף'], meaning: 'Gathering, meeting, collection', ex: 'אָסַף, אֲסֵפָה, אוֹסֶף', cat: 'daily', level: 2 },
            { letters: ['פ','ז','ר'], meaning: 'Dispersing, scattering, absent-minded', ex: 'פִּזֵּר, פִּיזּוּר, מְפוּזָּר', cat: 'daily', level: 3 },
            { letters: ['ס','ד','ר'], meaning: 'Arranging, order, schedule', ex: 'סִדֵּר, סֵדֶר, מְסוּדָּר', cat: 'daily', level: 1, detailedId: 'sdr' },
            { letters: ['כ','ב','ס'], meaning: 'Laundering, laundry, laundromat', ex: 'כִּבֵּס, כְּבִיסָה, מְכוֹנַת כְּבִיסָה', cat: 'daily', level: 2 },
            { letters: ['ג','ה','ץ'], meaning: 'Ironing, iron', ex: 'גִּהֵץ, מַגְהֵץ, גִּיהוּץ', cat: 'daily', level: 3 },
            { letters: ['א','פ','ה'], meaning: 'Baking, bakery, pastry', ex: 'אָפָה, מַאֲפִיָּה, אֲפִיָּה', cat: 'daily', level: 2 },
            { letters: ['ט','ע','ם'], meaning: 'Tasting, taste, reason', ex: 'טָעַם, טַעַם, טָעִים', cat: 'daily', level: 2 },
            { letters: ['ר','ע','ב'], meaning: 'Starving, hunger, hungry', ex: 'רָעֵב, רָעָב', cat: 'daily', level: 1 },
            { letters: ['צ','מ','א'], meaning: 'Thirsting, thirst', ex: 'צָמֵא, צָמָא', cat: 'daily', level: 1 },
            { letters: ['ע','י','ף'], meaning: 'Getting tired, fatigue, tired', ex: 'עָיֵף, עֲיֵפוּת', cat: 'daily', level: 1 },
            { letters: ['ב','ר','א'], meaning: 'Creating / recovering, health', ex: 'בָּרָא, בְּרִיאוּת, בָּרִיא', cat: 'daily', level: 1 },
            { letters: ['כ','א','ב'], meaning: 'Hurting (of pain), pain', ex: 'כָּאַב, כְּאֵב', cat: 'daily', level: 1 },
            { letters: ['נ','ש','ם'], meaning: 'Breathing, breath, soul', ex: 'נָשַׁם, נְשִׁימָה, נְשָׁמָה', cat: 'daily', level: 2 },
            { letters: ['ג','ד','ר'], meaning: 'Defining, fencing in, definition', ex: 'הִגְדִּיר, הַגְדָּרָה, גָּדֵר', cat: 'speech', level: 3 },
            { letters: ['ח','מ','ם'], meaning: 'Heating, warm, warmth', ex: 'חִמֵּם, חַם, חוֹם', cat: 'nature', level: 1 },
            { letters: ['ק','ר','ר'], meaning: 'Cooling, cold, refrigerator', ex: 'קֵרֵר, קַר, מְקָרֵר', cat: 'nature', level: 1 },
            { letters: ['י','ב','ש'], meaning: 'Drying, dry, dry land', ex: 'יִבֵּשׁ, יָבֵשׁ, יַבָּשָׁה', cat: 'nature', level: 2 },
            { letters: ['ר','ט','ב'], meaning: 'Moistening, wet, humidity', ex: 'הִרְטִיב, רָטוֹב, רְטִיבוּת', cat: 'nature', level: 2 },
            { letters: ['מ','ל','א'], meaning: 'Filling, full, fullness', ex: 'מִלֵּא, מָלֵא, מִילּוּי', cat: 'nature', level: 1 },
            { letters: ['ר','י','ק'], meaning: 'Emptying, empty', ex: 'רוֹקֵן, רֵיק', cat: 'nature', level: 2 },
            { letters: ['כ','ב','ד'], meaning: 'Making heavy / honoring, heavy, respect', ex: 'כִּבֵּד, כָּבֵד, כָּבוֹד', cat: 'nature', level: 2 },
            { letters: ['ק','ל','ל'], meaning: 'Lightening, light, curse', ex: 'הֵקֵל, קַל, הֲקָלָה', cat: 'nature', level: 2 },
            { letters: ['ק','ר','ב'], meaning: 'Approaching, close, relative', ex: 'קָרַב, קָרוֹב, קִרְבָה', cat: 'nature', level: 1 },
            { letters: ['ר','ח','ק'], meaning: 'Moving away, far, distance', ex: 'הִתְרַחֵק, רָחוֹק, מֶרְחָק', cat: 'nature', level: 1 },
            { letters: ['ג','ב','ה'], meaning: 'Rising high, tall, height', ex: 'גָּבַהּ, גָּבוֹהַּ, גּוֹבַהּ', cat: 'nature', level: 2 },
            { letters: ['נ','מ','ך'], meaning: 'Descending, low, height (low)', ex: 'נָמוּךְ, הִנְמִיךְ', cat: 'nature', level: 2 },
            { letters: ['ר','ח','ב'], meaning: 'Widening, wide, street / square', ex: 'הִרְחִיב, רָחָב, רְחוֹב', cat: 'nature', level: 1 },
            { letters: ['צ','ר','ר'], meaning: 'Narrowing, narrow / trouble', ex: 'הֵצַר, צַר, צָרָה', cat: 'nature', level: 2 },
            { letters: ['א','ר','ך'], meaning: 'Lengthening, long, length', ex: 'הֶאֱרִיךְ, אָרוֹךְ, אוֹרֶךְ', cat: 'nature', level: 1 },
            { letters: ['ק','צ','ר'], meaning: 'Shortening, short, brevity', ex: 'קִצֵּר, קָצָר, קִיצּוּר', cat: 'nature', level: 1 },
            { letters: ['ח','ז','ק'], meaning: 'Strengthening, strong, strength', ex: 'חִזֵּק, חָזָק, חוֹזֶק', cat: 'nature', level: 1 },
            { letters: ['ח','ל','ש'], meaning: 'Weakening, weak, weakness', ex: 'נֶחֱלַשׁ, חַלָּשׁ, חוּלְשָׁה', cat: 'nature', level: 2 },
            { letters: ['י','פ','ה'], meaning: 'Beautifying, beautiful, beauty', ex: 'יָפֶה, יוֹפִי, יִפָּה', cat: 'nature', level: 1 },
            { letters: ['כ','ע','ר'], meaning: 'Disfiguring, ugly', ex: 'כִּעֵר, מְכוֹעָר', cat: 'nature', level: 2 },
            { letters: ['צ','מ','ח'], meaning: 'Growing (of plants), plant', ex: 'צָמַח, צֶמַח, צְמִיחָה', cat: 'nature', level: 2 },
            { letters: ['פ','ר','ח'], meaning: 'Blooming, flower, blossoming', ex: 'פָּרַח, פֶּרַח, פְּרִיחָה', cat: 'nature', level: 2 },
            { letters: ['נ','ש','ב'], meaning: 'Blowing (of wind), gust of wind', ex: 'נָשַׁב, מַשָּׁב', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ח'], meaning: 'Rising (of the sun), sunrise, east', ex: 'זָרַח, זְרִיחָה, מִזְרָח', cat: 'nature', level: 2 },
            { letters: ['ג','ש','ם'], meaning: 'Fulfilling / rain', ex: 'הִגְשִׁים, גֶּשֶׁם, הַגְשָׁמָה', cat: 'nature', level: 2 },
            { letters: ['ק','פ','א'], meaning: 'Freezing, frozen', ex: 'קָפָא, קָפוּא, קִפָּאוֹן', cat: 'nature', level: 3 },
            { letters: ['ר','ת','ח'], meaning: 'Boiling, boiling water', ex: 'רָתַח, רְתִיחָה', cat: 'nature', level: 3 },
            { letters: ['ב','ע','ר'], meaning: 'Burning, fire', ex: 'בָּעַר, תַּבְעֵרָה', cat: 'nature', level: 3 },
            { letters: ['כ','ב','ה'], meaning: 'Extinguishing, putting out, firefighter', ex: 'כִּבָּה, כַּבַּאי, כִּיבּוּי', cat: 'nature', level: 3 },
            { letters: ['ש','ק','ט'], meaning: 'Calming down, quiet, silence', ex: 'שָׁקַט, שֶׁקֶט', cat: 'nature', level: 1 },
            { letters: ['ר','ע','ש'], meaning: 'Making noise, noise', ex: 'רָעַשׁ, רַעַשׁ, רוֹעֵשׁ', cat: 'nature', level: 2 },
            { letters: ['נ','ע','ם'], meaning: 'Being pleasant, pleasant, melody', ex: 'נָעִים, נְעִימוּת', cat: 'nature', level: 1 },
            { letters: ['צ','ד','ק'], meaning: 'Being right, justice, righteous man', ex: 'צָדַק, צֶדֶק, צַדִּיק', cat: 'speech', level: 2 },
            { letters: ['ט','ע','ה'], meaning: 'Making mistakes, mistake', ex: 'טָעָה, טָעוּת', cat: 'speech', level: 1 },
            { letters: ['א','מ','ת'], meaning: 'Confirming the truth, truth', ex: 'אִמֵּת, אֱמֶת, אֲמִיתִּי', cat: 'speech', level: 2 },
            { letters: ['ש','ק','ר'], meaning: 'Lying, lie, liar', ex: 'שִׁקֵּר, שֶׁקֶר, שַׁקְרָן', cat: 'speech', level: 2 },
            { letters: ['כ','ע','ס'], meaning: 'Being angry, anger', ex: 'כָּעַס, כַּעַס', cat: 'daily', level: 2 },
            { letters: ['ד','א','ג'], meaning: 'Worrying, care, anxiety', ex: 'דָּאַג, דְּאָגָה', cat: 'daily', level: 2 },
            { letters: ['ק','ו','ה'], meaning: 'Hoping, hope', ex: 'קִוָּה, תִּקְוָה', cat: 'daily', level: 2 },
            { letters: ['ח','ל','ם'], meaning: 'Dreaming, having a dream, dream', ex: 'חָלַם, חֲלוֹם', cat: 'daily', level: 2 },
            // === СЛЕДУЮЩИЕ 100+ КОРНЕЙ (СЛОВАРНЫЙ ЗАПАС Б1–С1 И МЕРУБАИМ) ===
            { letters: ['ת','ש','ד','ר'], meaning: 'Broadcasting, transmitting a signal (4 letters)', ex: 'תִּשְׁדֵּר, לְתַשְׁדֵּר, תַּשְׁדִּיר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['א','ב','ח','ן'], meaning: 'Diagnosing, diagnosis (4 letters)', ex: 'אִבְחֵן, לְאַבְחֵן, אִבְחוּן', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ס','ב','ס','ד'], meaning: 'Subsidizing, subsidy (4 letters)', ex: 'סִבְסֵד, לְסַבְסֵד, סִבְסוּד', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ת','מ','ר','ן'], meaning: 'Maneuvering, maneuver (4 letters)', ex: 'תִּמְרֵן, לְתַמְרֵן, תַּמְרוּן', cat: 'action', level: 4, isQuad: true },
            { letters: ['ש','ד','ר','ג'], meaning: 'Upgrading, improving a version (4 letters)', ex: 'שִׁדְרֵג, לְשַׁדְרֵג, שִׁדְרוּג', cat: 'speech', level: 3, isQuad: true, detailedId: 'shdrg' },
            { letters: ['ת','פ','ע','ל'], meaning: 'Operating, operator (4 letters)', ex: 'תִּפְעֵל, לְתַפְעֵל, תִּפְעוּל', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ק','ט','ל','ג'], meaning: 'Cataloguing, catalogue (4 letters)', ex: 'קִטְלֵג, לְקַטְלֵג, קִטְלוּג', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','ר','ב','ת'], meaning: 'Cultivating, culture (4 letters)', ex: 'תַּרְבּוּת, לְתַרְבֵּת', cat: 'speech', level: 3, isQuad: true },
            { letters: ['מ','ס','ג','ר'], meaning: 'Framing, frame, carpenter (4 letters)', ex: 'מִסְגֵּר, לְמַסְגֵּר, מִסְגֶּרֶת', cat: 'daily', level: 3, isQuad: true },
            { letters: ['א','פ','ש','ר'], meaning: 'Allowing, possibility, possible (4 letters)', ex: 'אִפְשֵׁר, לְאַפְשֵׁר, אֶפְשָׁרוּת', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ש','כ','נ','ע'], meaning: 'Persuading, conviction (4 letters)', ex: 'שִׁכְנֵעַ, לְשַׁכְנֵעַ, שִׁכְנוּעַ', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','מ','צ','ם'], meaning: 'Cutting back, saving, reduction (4 letters)', ex: 'צִמְצֵם, לְצַמְצֵם, צִמְצוּם', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','פ','ט'], meaning: 'To judge, judge, sentence', ex: 'שָׁפַט, שׁוֹפֵט, מִשְׁפָּט', cat: 'speech', level: 2, detailedId: 'shpt' },
            { letters: ['ח','ק','ק'], meaning: 'To legislate, law', ex: 'חָקַק, חוֹק, חֻקָּה', cat: 'speech', level: 3 },
            { letters: ['מ','ל','ך'], meaning: 'To reign, king, kingdom', ex: 'מָלַךְ, מֶלֶךְ, מַמְלָכָה', cat: 'daily', level: 2 },
            { letters: ['ע','ו','ד'], meaning: 'To testify, testimony, still', ex: 'הֵעִיד, עֵדוּת, תְּעוּדָה', cat: 'speech', level: 3 },
            { letters: ['ד','ו','ן'], meaning: 'To discuss, to judge, discussion', ex: 'דָּן, דִּיּוּן, דִּין', cat: 'speech', level: 3 },
            { letters: ['י','ע','ץ'], meaning: 'To advise, adviser, consultation', ex: 'יָעַץ, יוֹעֵץ, עֵצָה', cat: 'speech', level: 3 },
            { letters: ['נ','א','ם'], meaning: 'To give a speech, speech/address', ex: 'נָאַם, נְאוּם', cat: 'speech', level: 3 },
            { letters: ['כ','ר','ז'], meaning: 'To announce, announcement, poster', ex: 'הִכְרִיז, הַכְרָזָה, כְּרָזָה', cat: 'speech', level: 3 },
            { letters: ['פ','ר','ש'], meaning: 'To interpret, explain / horseman', ex: 'פֵּרֵשׁ, פֵּירוּשׁ, פַּרְשָׁן', cat: 'speech', level: 3 },
            { letters: ['ב','א','ר'], meaning: 'To elucidate, commentary, well', ex: 'בֵּאֵר, בֵּיאוּר, בְּאֵר', cat: 'speech', level: 4 },
            { letters: ['ש','ב','ח'], meaning: 'To praise, praise, improvement', ex: 'שִׁיבֵּחַ, שֶׁבַח, מְשׁוּבָּח', cat: 'speech', level: 3 },
            { letters: ['ג','נ','ה'], meaning: 'To condemn, censure', ex: 'גִּינָּה, גִּינּוּי', cat: 'speech', level: 4 },
            { letters: ['ב','ק','ר'], meaning: 'To visit / criticize, visit, criticism', ex: 'בִּיקֵּר, בִּיקּוּר, בִּיקּוֹרֶת', cat: 'speech', level: 2 },
            { letters: ['ל','ו','ן'], meaning: 'To complain / stay overnight, complaint', ex: 'הִתְלוֹנֵן, תְּלוּנָה, מָלוֹן', cat: 'speech', level: 3 },
            { letters: ['נ','ח','ם'], meaning: 'To comfort, consolation', ex: 'נִיחֵם, נֶחָמָה', cat: 'speech', level: 3 },
            { letters: ['ע','ד','ד'], meaning: 'To encourage, encouragement', ex: 'עוֹדֵד, עִידּוּד', cat: 'speech', level: 3 },
            { letters: ['ה','ר','ה','ר'], meaning: 'To ponder, reflection (4 letters)', ex: 'הִרְהֵר, לְהַרְהֵר, הִרְהוּר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ס','ו','ג'], meaning: 'To classify, kind, sort', ex: 'סִיוֵּג, סוּג, סִיוּוּג', cat: 'speech', level: 3 },
            { letters: ['נ','ס','ח'], meaning: 'To formulate, wording, text', ex: 'נִיסֵּחַ, נִיסּוּחַ, נוֹסַח', cat: 'speech', level: 4 },
            { letters: ['ד','ו','ח'], meaning: 'To report, report', ex: 'דִּיוֵּחַ, דִּיוּוּחַ, דּוּ״חַ', cat: 'speech', level: 3 },
            { letters: ['ש','ד','ר'], meaning: 'To broadcast (radio/TV), broadcast', ex: 'שִׁידֵּר, שִׁידּוּר, שַׁדְּרָן', cat: 'speech', level: 3 },
            { letters: ['ק','פ','ל'], meaning: 'To fold, bend, fold', ex: 'קִיפֵּל, קִיפּוּל, מְקוּפָּל', cat: 'action', level: 2 },
            { letters: ['פ','ר','ס'], meaning: 'To spread, slice, slice', ex: 'פָּרַס, פְּרוּסָה', cat: 'action', level: 2 },
            { letters: ['כ','ר','ך'], meaning: 'To bind (a book), volume, wrap', ex: 'כָּרַךְ, כְּרִיכָה, כֶּרֶךְ', cat: 'action', level: 3 },
            { letters: ['ע','ט','ף'], meaning: 'To wrap, envelope, wrapper', ex: 'עָטַף, מַעֲטָפָה, עֲטִיפָה', cat: 'action', level: 2 },
            { letters: ['ד','ב','ק'], meaning: 'To glue, stick, glue', ex: 'הִדְבִּיק, דֶּבֶק, מַדְבֵּקָה', cat: 'action', level: 2 },
            { letters: ['ג','ז','ר'], meaning: 'To cut, to cut off, decree', ex: 'גָּזַר, גְּזֵרָה, גֶּזֶר', cat: 'action', level: 2 },
            { letters: ['ח','ת','ך'], meaning: 'To cut, incision, section', ex: 'חָתַךְ, חֲתִיכָה, חִיתּוּךְ', cat: 'action', level: 2 },
            { letters: ['צ','ב','ע'], meaning: 'To paint, color, paint', ex: 'צָבַע, צֶבַע, צְבִיעָה', cat: 'action', level: 1 },
            { letters: ['צ','י','ר'], meaning: 'To draw, artist, drawing', ex: 'צִיֵּר, צַיָּר, צִיּוּר', cat: 'action', level: 1 },
            { letters: ['פ','ס','ל'], meaning: 'To sculpt / disqualify, sculpture', ex: 'פִּיסֵּל, פֶּסֶל, פַּסָּל', cat: 'action', level: 3 },
            { letters: ['נ','ג','ן'], meaning: 'To play an instrument, melody, musician', ex: 'נִיגֵּן, נַגָּן, מַנְגִּינָה', cat: 'action', level: 2 },
            { letters: ['צ','ל','ם'], meaning: 'To photograph, photographer, photo', ex: 'צִילֵּם, צַלָּם, צִילּוּם', cat: 'action', level: 2 },
            { letters: ['ק','ל','ט'], meaning: 'To record, capture, absorption', ex: 'קָלַט, הַקְלָטָה, קְלִיטָה', cat: 'action', level: 3 },
            { letters: ['ש','מ','ט'], meaning: 'To miss, drop, debt cancellation', ex: 'שָׁמַט, שְׁמִיטָה', cat: 'action', level: 4 },
            { letters: ['ת','ל','ה'], meaning: 'To hang, depend, hanger', ex: 'תָּלָה, תָּלוּי, מִתְלֶה', cat: 'action', level: 2 },
            { letters: ['נ','ו','ח'], meaning: 'To rest, rest, comfortable', ex: 'נָח, מְנוּחָה, נוֹחַ', cat: 'action', level: 1 },
            { letters: ['ע','ו','ר'], meaning: 'To wake up, awaken, city', ex: 'הִתְעוֹרֵר, עֵר, עִיר', cat: 'action', level: 2 },
            { letters: ['נ','ע','ל'], meaning: 'To lock, put on shoes, shoe, lock', ex: 'נָעַל, נַעַל, מַנְעוּל', cat: 'action', level: 2 },
            { letters: ['ל','ח','ץ'], meaning: 'To press, squeeze, pressure, stress', ex: 'לָחַץ, לַחַץ, לְחִיצָה', cat: 'action', level: 2 },
            { letters: ['ש','פ','ך'], meaning: 'To spill, pour out, river mouth', ex: 'שָׁפַךְ, שְׁפִיכָה', cat: 'action', level: 2 },
            { letters: ['מ','ז','ג'], meaning: 'To pour / mix, weather, air conditioner', ex: 'מָזַג, מֶזֶג, מַזְגָן', cat: 'action', level: 2 },
            { letters: ['ט','ב','ל'], meaning: 'To dip, immerse, table', ex: 'טָבַל, טְבִילָה, טַבְלָה', cat: 'action', level: 3 },
            { letters: ['ש','ט','ף'], meaning: 'To wash floor/dishes, rinse, flood', ex: 'שָׁטַף, שְׁטִיפָה, שֶׁטֶף', cat: 'action', level: 2 },
            { letters: ['נ','ג','ב'], meaning: 'To wipe, towel, Negev (south)', ex: 'נִיגֵּב, מַגֶּבֶת, נֶגֶב', cat: 'action', level: 2 },
            { letters: ['ס','ר','ק'], meaning: 'To comb / scan, comb', ex: 'סֵרֵק, מַסְרֵק, סְרִיקָה', cat: 'action', level: 2 },
            { letters: ['ח','ב','ר'], meaning: 'To join, friend, notebook, company', ex: 'חָבֵר, חֶבְרָה, מַחְבֶּרֶת', cat: 'daily', level: 1 },
            { letters: ['פ','ג','ש'], meaning: 'To meet, meeting', ex: 'פָּגַשׁ, פְּגִישָׁה, מִפְגָּשׁ', cat: 'daily', level: 1 },
            { letters: ['ח','ת','ן'], meaning: 'To marry, wedding, groom', ex: 'הִתְחַתֵּן, חֲתוּנָּה, חָתָן', cat: 'daily', level: 2 },
            { letters: ['ג','ר','ש'], meaning: 'To divorce / expel, divorce', ex: 'הִתְגָּרֵשׁ, גֵּירוּשִׁין, גָּרוּשׁ', cat: 'daily', level: 3 },
            { letters: ['א','ר','ח'], meaning: 'To host guests, guest, hotel', ex: 'אֵרֵחַ, אוֹרֵחַ, אֵירוּחַ', cat: 'daily', level: 2 },
            { letters: ['ש','כ','ן'], meaning: 'To neighbor, neighbor, neighborhood', ex: 'שָׁכֵן, שְׁכוּנָה', cat: 'daily', level: 2 },
            { letters: ['א','ז','ר','ח'], meaning: 'To grant citizenship, citizen (4 letters)', ex: 'אֶזְרָח, אֶזְרָחוּת', cat: 'daily', level: 3, isQuad: true },
            { letters: ['נ','ס','ך'], meaning: 'Prince / to pour a libation', ex: 'נָסִיךְ, נְסִיכָה', cat: 'daily', level: 3 },
            { letters: ['צ','ב','א'], meaning: 'To serve in the army, army, military', ex: 'צָבָא, צְבָאִי', cat: 'daily', level: 2 },
            { letters: ['ל','ח','ם'], meaning: 'To fight / bread, war', ex: 'נִלְחַם, מִלְחָמָה, לֶחֶם', cat: 'daily', level: 2 },
            { letters: ['פ','ק','ד'], meaning: 'To command, commander, deposit', ex: 'פָּקַד, מְפַקֵּד, פִּיקָּדוֹן', cat: 'daily', level: 3 },
            { letters: ['ת','מ','ך'], meaning: 'To support, support', ex: 'תָּמַךְ, תְּמִיכָה, תּוֹמֵךְ', cat: 'daily', level: 3 },
            { letters: ['ס','י','ע'], meaning: 'To help, assistance, help', ex: 'סִיֵּעַ, סִיּוּעַ', cat: 'daily', level: 3 },
            { letters: ['ט','פ','ל'], meaning: 'To care for, treat, care', ex: 'טִיפֵּל, טִיפּוּל, מְטַפֵּל', cat: 'daily', level: 2 },
            { letters: ['ב','ר','ר'], meaning: 'To clarify, select, clear', ex: 'בֵּרֵר, בֵּירוּר, בָּרוּר', cat: 'daily', level: 2 },
            { letters: ['ו','ד','א'], meaning: 'To make sure, verify, exactly', ex: 'וִידֵּא, וַדַּאי, וַדָּאוּת', cat: 'daily', level: 3 },
            { letters: ['ש','פ','ר'], meaning: 'To improve, improvement', ex: 'שִׁיפֵּר, שִׁיפּוּר, מְשׁוּפָּר', cat: 'daily', level: 2 },
            { letters: ['ק','ל','ק','ל'], meaning: 'To spoil, break, breakdown (4 letters)', ex: 'קִלְקֵל, לְקַלְקֵל, קִלְקוּל', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ח','ל','ף'], meaning: 'To change, exchange, replacement', ex: 'הֶחֱלִיף, חִילוּף, תַּחֲלִיף', cat: 'daily', level: 2 },
            { letters: ['ת','ר','ם'], meaning: 'To donate, contribution, donation', ex: 'תָּרַם, תְּרוּמָה, תּוֹרֵם', cat: 'daily', level: 3 },
            { letters: ['ש','ו','ה'], meaning: 'To be equal, compare, equal', ex: 'שָׁוֶה, הַשְׁוָאָה, שִׁיוְיוֹן', cat: 'daily', level: 3 },
            { letters: ['ע','ד','ף'], meaning: 'To prefer, preference, change (money)', ex: 'הֶעֱדִיף, עֲדִיפוּת, עוֹדֶף', cat: 'daily', level: 3 },
            { letters: ['א','ו','ר'], meaning: 'To shine, light, lighting', ex: 'אוֹר, תְּאוּרָה, מָאוֹר', cat: 'nature', level: 1 },
            { letters: ['ח','ש','ך'], meaning: 'To grow dark, darkness', ex: 'חוֹשֶׁךְ, חֲשֵׁכָה, מַחְשָׁךְ', cat: 'nature', level: 1 },
            { letters: ['נ','צ','ץ'], meaning: 'To glitter, spark, bud', ex: 'נָצַץ, נִיצוֹץ', cat: 'nature', level: 4 },
            { letters: ['ר','ע','ם'], meaning: 'To thunder, thunder', ex: 'רָעַם, רַעַם', cat: 'nature', level: 3 },
            { letters: ['ב','ר','ק'], meaning: 'To flash, lightning, gleam', ex: 'בָּרַק, בָּרָק, מַבְרִיק', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ם'], meaning: 'To flow, stream, current, electric current', ex: 'זָרַם, זֶרֶם, זְרִימָה', cat: 'nature', level: 3 },
            { letters: ['ט','פ','ט','ף'], meaning: 'To drip, drizzle, drop (4 letters)', ex: 'טִפְטֵף, לְטַפְטֵף, טִפְטוּף', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','ב','ט'], meaning: 'To sprout, sprout', ex: 'נָבַט, נֶבֶט, הַנְבָּטָה', cat: 'nature', level: 4 },
            { letters: ['ק','ט','ף'], meaning: 'To pick fruit, harvest', ex: 'קָטַף, קְטִיף', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ע'], meaning: 'To sow, seed, sowing', ex: 'זָרַע, זֶרַע, זְרִיעָה', cat: 'nature', level: 3 },
            { letters: ['ח','ר','ש'], meaning: 'To plow / be deaf', ex: 'חָרַשׁ, חֲרִישָׁה, חֵרֵשׁ', cat: 'nature', level: 3 },
            { letters: ['ר','ק','ב'], meaning: 'To rot, rot', ex: 'רָקַב, רָקוּב, רִיקָּבוֹן', cat: 'nature', level: 3 },
            { letters: ['פ','ר','ד'], meaning: 'To separate, part, separate', ex: 'נִפְרַד, פְּרֵידָה, מוּפְרָד', cat: 'nature', level: 2 },
            { letters: ['א','ח','ד'], meaning: 'To unite, one, unity', ex: 'אִיחֵד, אֶחָד, אִחוּד', cat: 'nature', level: 2 },
            { letters: ['כ','פ','ל'], meaning: 'To multiply, double, double', ex: 'כָּפַל, כֶּפֶל, כָּפוּל', cat: 'nature', level: 2 },
            { letters: ['פ','ח','ת'], meaning: 'To reduce, less, minus', ex: 'פָּחַת, פָּחוֹת, הַפְחָתָה', cat: 'nature', level: 3 },
            { letters: ['י','ס','ף'], meaning: 'To add, addition', ex: 'הוֹסִיף, תּוֹסֶפֶת, הוֹסָפָה', cat: 'nature', level: 2 },
            { letters: ['מ','ע','ט'], meaning: 'To diminish, few, a little', ex: 'מְעַט, מִיעוּט', cat: 'nature', level: 2 },
            { letters: ['ר','ב','ה'], meaning: 'To increase, many, majority', ex: 'הִרְבָּה, הַרְבֵּה, רוֹב', cat: 'nature', level: 2 },
            { letters: ['ת','מ','ד'], meaning: 'To continue constantly, always', ex: 'הִתְמִיד, תָּמִיד, הַתְמָדָה', cat: 'nature', level: 3 },
            { letters: ['ע','ת','ד'], meaning: 'To prepare for the future, future', ex: 'עָתִיד, עֲתִידִי', cat: 'nature', level: 2 },
            { letters: ['ה','ו','ה'], meaning: 'To be, present tense, existence', ex: 'הָוָה, הוֹוֶה', cat: 'nature', level: 3 },
            { letters: ['ב','ה','ל'], meaning: 'To frighten, panic, fright', ex: 'נִבְהַל, בֶּהָלָה', cat: 'daily', level: 2 },
            { letters: ['פ','ל','א'], meaning: 'To amaze, wonder, wonderful', ex: 'הִתְפַּלֵּא, פֶּלֶא, נִפְלָא', cat: 'daily', level: 3 },
            { letters: ['ר','ג','ש'], meaning: 'To feel, excite, emotion', ex: 'הִרְגִּישׁ, רֶגֶשׁ, הַרְגָּשָׁה', cat: 'daily', level: 2 },
            { letters: ['ר','ג','ע'], meaning: 'To calm down, minute, calm', ex: 'נִרְגַּע, רֶגַע, רָגוּעַ', cat: 'daily', level: 2 },
            { letters: ['ע','צ','ב'], meaning: 'To be sad / design, sadness, nerve', ex: 'עָצוּב, עֶצֶב, עִיצּוּב', cat: 'daily', level: 2 },
            { letters: ['ג','א','ה'], meaning: 'To be proud, proud, pride', ex: 'גֵּאֶה, גַּאֲוָה', cat: 'daily', level: 3 },
            { letters: ['ב','ו','ש'], meaning: 'To be ashamed, shame, shy', ex: 'הִתְבַּיֵּשׁ, בּוּשָׁה, בַּיְשָׁן', cat: 'daily', level: 2 },
            { letters: ['ק','נ','א'], meaning: 'To be jealous, envy, jealousy', ex: 'קִנֵּא, קִנְאָה, קַנַּאי', cat: 'daily', level: 3 },
            { letters: ['ס','ל','ח'], meaning: 'To forgive, apology, forgiveness', ex: 'סָלַח, סְלִיחָה', cat: 'daily', level: 1 },
            { letters: ['נ','ק','ם'], meaning: 'To take revenge, revenge', ex: 'נָקַם, נְקָמָה', cat: 'daily', level: 4 },
            // === СЛЕДУЮЩИЕ 100+ КОРНЕЙ (ЯДРО СЛОВАРЯ 450+ КОРНЕЙ ИВРИТА) ===
            { letters: ['ת','ח','ק','ר'], meaning: 'To investigate, interrogate, survey (4 letters)', ex: 'תִּחְקֵר, לְתַחְקֵר, תַּחְקִיר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['מ','ל','כ','ד'], meaning: 'To trap, snare (4 letters)', ex: 'מִלְכֵּד, לְמַלְכֵּד, מַלְכּוֹדֶת', cat: 'action', level: 4, isQuad: true },
            { letters: ['ש','ר','ב','ט'], meaning: 'To sketch, scribble (4 letters)', ex: 'שִׁרְבֵּט, לְשַׁרְבֵּט, שִׁרְבּוּט', cat: 'action', level: 4, isQuad: true },
            { letters: ['פ','ע','נ','ח'], meaning: 'To decipher, decryption (4 letters)', ex: 'פִּעְנֵחַ, לְפַעְנֵחַ, פִּעְנוּחַ', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','ד','ל','ק'], meaning: 'To refuel, refueling (4 letters)', ex: 'תִּדְלֵק, לְתַדְלֵק, תִּדְלוּק', cat: 'daily', level: 3, isQuad: true },
            { letters: ['מ','ח','ז','ר'], meaning: 'To recycle, recycling (4 letters)', ex: 'מִחְזֵר, לְמַחְזֵר, מִחְזוּר', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ת','ק','צ','ב'], meaning: 'To budget, budget (4 letters)', ex: 'תִּקְצֵב, לְתַקְצֵב, תַּקְצִיב', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ח','ש','ב','ן'], meaning: 'To calculate, to reckon, account (4 letters)', ex: 'חִשְׁבֵּן, לְחַשְׁבֵּן, חֶשְׁבּוֹן', cat: 'speech', level: 4, isQuad: true },
            { letters: ['פ','ר','נ','ס'], meaning: 'To provide for a family, earn a living (4 letters)', ex: 'פִּרְנֵס, לְפַרְנֵס, פַּרְנָסָה', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ק','ר','צ','ף'], meaning: 'To scrub, brush (4 letters)', ex: 'קִרְצֵף, לְקַרְצֵף, קִרְצוּף', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ב','ר','כ','ש'], meaning: 'To bustle, swarm (4 letters)', ex: 'בִּרְכֵּשׁ, לְבַרְכֵּשׁ', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ט','א','ט','א'], meaning: 'To sweep, broom, brush (4 letters)', ex: 'טִאטֵא, לְטַאטֵא, מַטְאֲטֵא', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ג','ע','ג','ע'], meaning: 'To miss, long for, longing (4 letters)', ex: 'הִתְגַּעְגֵּעַ, לְהִתְגַּעְגֵּעַ, גַּעְגּוּעַ', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ש','ע','ש','ע'], meaning: 'To entertain, toy, entertainment (4 letters)', ex: 'שִׁעֲשֵׁעַ, לְשַׁעֲשֵׁעַ, שַׁעֲשׁוּעַ', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ד','ג','ד','ג'], meaning: 'To tickle, tickling (4 letters)', ex: 'דִּגְדֵּג, לְדַגְדֵּג, דִּגְדּוּג', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ת','ע','ד'], meaning: 'To document, document, certificate', ex: 'תִּיעֵד, תִּיעוּד, תְּעוּדָה', cat: 'speech', level: 3 },
            { letters: ['ס','ק','ר'], meaning: 'To survey, poll, overview', ex: 'סָקַר, סֶקֶר, סְקִירָה', cat: 'speech', level: 3 },
            { letters: ['ח','ז','ה'], meaning: 'To forecast / watch, forecast, play', ex: 'חָזָה, תַּחֲזִית, מַחֲזֶה', cat: 'speech', level: 3 },
            { letters: ['נ','ב','א'], meaning: 'To prophesy, prophet, prophecy', ex: 'נִבָּא, נָבִיא, נְבוּאָה', cat: 'speech', level: 4 },
            { letters: ['ה','ג','ה'], meaning: 'To pronounce / steering wheel, idea, syllable', ex: 'הָגָה, הֶגֶה, הֲגִיָּה', cat: 'speech', level: 4 },
            { letters: ['ל','ח','ש'], meaning: 'To whisper, whisper', ex: 'לָחַשׁ, לַחַשׁ, לְחִישָׁה', cat: 'speech', level: 3 },
            { letters: ['צ','ע','ק'], meaning: 'To shout, shout', ex: 'צָעַק, צְעָקָה', cat: 'speech', level: 1 },
            { letters: ['ז','ע','ק'], meaning: 'To cry out, call out, siren/alarm', ex: 'זָעַק, אַזְעָקָה, זְעָקָה', cat: 'speech', level: 3 },
            { letters: ['ש','ת','ק'], meaning: 'To be silent, quiet, silence', ex: 'שָׁתַק, שְׁתִיקָה', cat: 'speech', level: 1 },
            { letters: ['ב','ר','ך'], meaning: 'To bless, knee, greeting', ex: 'בֵּירֵךְ, בְּרָכָה, בֶּרֶךְ', cat: 'speech', level: 2 },
            { letters: ['ג','ד','ף'], meaning: 'To scold, insult, abuse', ex: 'גִּידֵּף, גִּידּוּף', cat: 'speech', level: 4 },
            { letters: ['ש','ד','ל'], meaning: 'To persuade, strive, lobbyist', ex: 'שִׁידֵּל, הִשְׁתַּדֵּל, שַׁדְּלָן', cat: 'speech', level: 3 },
            { letters: ['כ','ח','ש'], meaning: 'To deny, refute, denial', ex: 'הִכְחִישׁ, הַכְחָשָׁה', cat: 'speech', level: 4 },
            { letters: ['י','ד','ה'], meaning: 'To thank / confess, thanks', ex: 'הוֹדָה, תּוֹדָה, הוֹדָאָה', cat: 'speech', level: 2 },
            { letters: ['ע','ת','ר'], meaning: 'To petition, petition', ex: 'עָתַר, עֲתִירָה', cat: 'speech', level: 4 },
            { letters: ['ע','ר','ע','ר'], meaning: 'To appeal, appeal, shake loose (4 letters)', ex: 'עִרְעֵר, לְעַרְעֵר, עִרְעוּר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ח','ת','ם'], meaning: 'To sign, signature, seal', ex: 'חָתַם, חֲתִימָה, חוֹתֶמֶת', cat: 'speech', level: 2 },
            { letters: ['ר','ש','ם'], meaning: 'To write down, register, impression', ex: 'רָשַׁם, רְשִׁימָה, רוֹשֶׁם', cat: 'speech', level: 2 },
            { letters: ['מ','נ','ה'], meaning: 'To count, appoint, portion, subscriber', ex: 'מָנָה, מִנָּה, מָנוּי', cat: 'speech', level: 3 },
            { letters: ['צ','ל','ל'], meaning: 'To dive / ring, diving, submarine', ex: 'צָלַל, צְלִילָה, צוֹלֶלֶת', cat: 'action', level: 3 },
            { letters: ['ט','ב','ע'], meaning: 'To sink / mint, ring, nature', ex: 'טָבַע, טַבַּעַת, טֶבַע', cat: 'action', level: 3 },
            { letters: ['צ','ו','ף'], meaning: 'To float, surface, float', ex: 'צָף, מָצוֹף', cat: 'action', level: 3 },
            { letters: ['ג','ל','ש'], meaning: 'To ski/surf, surf the web', ex: 'גָּלַשׁ, גְּלִישָׁה, גּוֹלֵשׁ', cat: 'action', level: 2 },
            { letters: ['ר','כ','ב'], meaning: 'To ride a horse / a bike, train, train set', ex: 'רָכַב, רַכֶּבֶת, רֶכֶב', cat: 'action', level: 2 },
            { letters: ['ח','ת','ר'], meaning: 'To row / strive for a goal, rowing', ex: 'חָתַר, חֲתִירָה', cat: 'action', level: 4 },
            { letters: ['ש','ו','ט'], meaning: 'To sail, cruise, oar', ex: 'שָׁט, שַׁיִט, מָשׁוֹט', cat: 'action', level: 2 },
            { letters: ['נ','ח','ת'], meaning: 'To land, airplane landing', ex: 'נָחַת, נְחִיתָה', cat: 'action', level: 2 },
            { letters: ['נ','ס','ק'], meaning: 'To take off, sharp rise, takeoff', ex: 'נָסַק, נְסִיקָה', cat: 'action', level: 4 },
            { letters: ['ס','ע','ד'], meaning: 'To dine / support, restaurant, care', ex: 'סָעַד, מִסְעָדָה, סְעוּדָה', cat: 'daily', level: 2 },
            { letters: ['ק','צ','ץ'], meaning: 'To chop finely, patty, cold cuts', ex: 'קָצַץ, קְצִיצָה', cat: 'daily', level: 3 },
            { letters: ['ט','ח','ן'], meaning: 'To grind, mill, mill, tahini', ex: 'טָחַן, טְחִינָה, טַחֲנָה', cat: 'daily', level: 3 },
            { letters: ['ב','ח','ש'], meaning: 'To stir with a spoon, stirring', ex: 'בָּחַשׁ, בְּחִישָׁה', cat: 'daily', level: 3 },
            { letters: ['צ','ל','ה'], meaning: 'To roast on fire/grill, roast', ex: 'צָלָה, צָלִי, צְלִיָּה', cat: 'daily', level: 3 },
            { letters: ['ט','ג','ן'], meaning: 'To fry in a pan, fried', ex: 'טִיגֵּן, טִיגּוּן, מְטוּגָּן', cat: 'daily', level: 2 },
            { letters: ['ק','ל','ף'], meaning: 'To peel, peel, map', ex: 'קִילֵּף, קְלִיפָּה, קְלָף', cat: 'daily', level: 2 },
            { letters: ['ס','ח','ט'], meaning: 'To squeeze (juice/laundry), juicer', ex: 'סָחַט, סְחִיטָה, מַסְחֵטָה', cat: 'daily', level: 2 },
            { letters: ['ת','פ','ר'], meaning: 'To sew, seam, tailor', ex: 'תָּפַר, תֶּפֶר, תַּפָּר', cat: 'action', level: 2 },
            { letters: ['ס','ר','ג'], meaning: 'To knit, knitting, kippah', ex: 'סָרַג, סְרִיגָה, סְרִיג', cat: 'action', level: 3 },
            { letters: ['ר','ק','ם'], meaning: 'To embroider, embroidery, fabric', ex: 'רָקַם, רִקְמָה', cat: 'action', level: 3 },
            { letters: ['צ','ב','ר'], meaning: 'To accumulate, gather, heap', ex: 'צָבַר, צְבִירָה', cat: 'action', level: 3 },
            { letters: ['פ','ר','ק'], meaning: 'To take apart / unload, chapter', ex: 'פֵּירֵק, פֵּירוּק, פֶּרֶק', cat: 'action', level: 2 },
            { letters: ['ק','ד','ח'], meaning: 'To drill, drill, fever', ex: 'קָדַח, מַקְדֵּחָה, קַדַּחַת', cat: 'action', level: 3 },
            { letters: ['ד','פ','ק'], meaning: 'To knock, pulse, page', ex: 'דָּפַק, דּוֹפֶק, דְּפִיקָה', cat: 'action', level: 2 },
            { letters: ['ש','פ','ץ'], meaning: 'To renovate an apartment, renovation', ex: 'שִׁיפֵּץ, שִׁיפּוּץ', cat: 'daily', level: 2 },
            { letters: ['צ','י','ד'], meaning: 'To equip / hunt, equipment, hunting', ex: 'צִיֵּד, צִיוּד, צַיִד', cat: 'action', level: 2 },
            { letters: ['ח','ס','ן'], meaning: 'To vaccinate, strengthen, vaccination, immunity', ex: 'חִיסֵּן, חִיסּוּן, חוֹסֶן', cat: 'daily', level: 3 },
            { letters: ['ז','ה','ם'], meaning: 'To pollute, infect, infection, pollution', ex: 'זִיהֵם, זִיהוּם, מְזוֹהָם', cat: 'daily', level: 3 },
            { letters: ['ט','ה','ר'], meaning: 'To purify, pure (ritually), purity', ex: 'טִיהֵר, טָהוֹר, טָהֳרָה', cat: 'daily', level: 4 },
            { letters: ['פ','צ','ע'], meaning: 'To wound, wound, wounded', ex: 'פָּצַע, פֶּצַע, פָּצוּעַ', cat: 'daily', level: 2 },
            { letters: ['ח','ב','ש'], meaning: 'To bandage / wear a head covering, bandage', ex: 'חָבַשׁ, תַּחְבּוֹשֶׁת, חוֹבֵשׁ', cat: 'daily', level: 3 },
            { letters: ['ש','ע','ל'], meaning: 'To cough, cough', ex: 'הִשְׁתַּעֵל, שִׁיעוּל', cat: 'daily', level: 2 },
            { letters: ['ע','ט','ש'], meaning: 'To sneeze, sneeze', ex: 'הִתְעַטֵּשׁ, עִיטוּשׁ', cat: 'daily', level: 3 },
            { letters: ['ג','ר','ד'], meaning: 'To scratch, scrape, itch', ex: 'גֵּירֵד, גֵּירוּד', cat: 'daily', level: 3 },
            { letters: ['נ','פ','ח'], meaning: 'To inflate, volume, blacksmith', ex: 'נִיפֵּחַ, נֶפַח, נַפָּח', cat: 'daily', level: 3 },
            { letters: ['ע','ר','ב'], meaning: 'To vouch / mix, evening, guarantor', ex: 'עָרַב, עֶרֶב, עֲרֵבוּת', cat: 'daily', level: 3 },
            { letters: ['ל','ו','ה'], meaning: 'To borrow / accompany, loan, escort', ex: 'לָוָה, הַלְוָאָה, לִיוּוּי', cat: 'daily', level: 3 },
            { letters: ['פ','ר','ע'], meaning: 'To pay off a debt / disturb order', ex: 'פָּרַע, פֵּירָעוֹן, הַפְרָעָה', cat: 'daily', level: 4 },
            { letters: ['ק','נ','ס'], meaning: 'To fine, fine', ex: 'קָנַס, קְנָס', cat: 'daily', level: 3 },
            { letters: ['פ','צ','ה'], meaning: 'To compensate, compensation', ex: 'פִּיצָּה, פִּיצּוּי', cat: 'daily', level: 3 },
            { letters: ['ת','ב','ע'], meaning: 'To sue, demand, lawsuit', ex: 'תָּבַע, תְּבִיעָה, תּוֹבֵעַ', cat: 'daily', level: 3 },
            { letters: ['כ','ב','ש'], meaning: 'To conquer / pickle, occupation, pickles', ex: 'כָּבַשׁ, כִּיבּוּשׁ, כָּבוּשׁ', cat: 'daily', level: 3 },
            { letters: ['מ','ר','ד'], meaning: 'To rebel, uprising, rebel', ex: 'מָרַד, מֶרֶד, מוֹרֵד', cat: 'daily', level: 3 },
            { letters: ['ש','ל','ט'], meaning: 'To rule, control, remote control, sign', ex: 'שָׁלַט, שִׁילְטוֹן, שַׁלָּט', cat: 'daily', level: 2 },
            { letters: ['י','ס','ד'], meaning: 'To found, foundation, founder', ex: 'יִיסֵּד, יְסוֹד, מְיַיסֵּד', cat: 'daily', level: 3 },
            { letters: ['ק','י','ם'], meaning: 'To exist, fulfill, existence', ex: 'קִיֵּים, קִיּוּם, קַיָּים', cat: 'daily', level: 2 },
            { letters: ['ת','ו','ך'], meaning: 'To mediate, center, middle, mediator', ex: 'תִּיוֵּךְ, תָּוֶךְ, מְתַוֵּךְ', cat: 'daily', level: 3 },
            { letters: ['ג','ש','ר'], meaning: 'To build bridges, bridge, mediation', ex: 'גִּישֵּׁר, גֶּשֶׁר, גִּישׁוּר', cat: 'daily', level: 3 },
            { letters: ['ש','ק','ף'], meaning: 'To reflect, transparent, slide', ex: 'שִׁיקֵּף, שָׁקוּף, שְׁקִיפוּת', cat: 'nature', level: 3 },
            { letters: ['ס','נ','ו','ר'], meaning: 'To dazzle, glare (4 letters)', ex: 'סִנְוֵר, לְסַנְוֵר, סִנְווּר', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ע','מ','ם'], meaning: 'Dim, muted / people', ex: 'עָמוּם, עַם, עַמִּים', cat: 'nature', level: 4 },
            { letters: ['ח','ס','פ','ס'], meaning: 'To roughen, rough (4 letters)', ex: 'חִסְפֵּס, מְחוּסְפָּס', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ע','ג','ל'], meaning: 'To round, circle, round', ex: 'עִיגֵּל, עִיגּוּל, עָגוֹל', cat: 'nature', level: 2 },
            { letters: ['ר','ב','ע'], meaning: 'To square, square, quarter', ex: 'רִיבֵּעַ, רִיבּוּעַ, רֶבַע', cat: 'nature', level: 2 },
            { letters: ['ש','ל','ש'], meaning: 'To triple, triangle, third', ex: 'שִׁילֵּשׁ, מְשׁוּלָּשׁ, שְׁלִישִׁי', cat: 'nature', level: 2 },
            { letters: ['י','ש','ר'], meaning: 'To straighten, straight, honest', ex: 'יִישֵּׁר, יָשָׁר, יוֹשֶׁר', cat: 'nature', level: 2 },
            { letters: ['ע','ק','ם'], meaning: 'To bend, crooked, curve', ex: 'עִיקֵּם, עָקוֹם', cat: 'nature', level: 3 },
            { letters: ['ע','מ','ק'], meaning: 'To deepen, deep, valley, depth', ex: 'הֶעֱמִיק, עָמוֹק, עֵמֶק', cat: 'nature', level: 2 },
            { letters: ['ש','ט','ח'], meaning: 'To spread out, surface, territory, flat', ex: 'שָׁטַח, שֶׁטַח, שָׁטוּחַ', cat: 'nature', level: 2 },
            { letters: ['ג','ב','ל'], meaning: 'To border, border, limitation', ex: 'גָּבַל, גְּבוּל, הַגְבָּלָה', cat: 'nature', level: 2 },
            { letters: ['ק','צ','ה'], meaning: 'Edge, end, limit', ex: 'קָצֶה, קִיצוֹנִי', cat: 'nature', level: 3 },
            { letters: ['מ','ר','כ','ז'], meaning: 'To center, center, central (4 letters)', ex: 'מִרְכֵּז, מֶרְכָּז, מֶרְכָּזִי', cat: 'nature', level: 2, isQuad: true },
            { letters: ['פ','נ','ם'], meaning: 'To internalize, inward, face, inner', ex: 'הִפְנִים, פְּנִים, פְּנִימִי', cat: 'nature', level: 3 },
            { letters: ['ח','ו','ץ'], meaning: 'External, street, outside', ex: 'חוּץ, חִיצוֹנִי', cat: 'nature', level: 2 },
            { letters: ['א','ט','ט'], meaning: 'To slow down, slow, slowly', ex: 'הֵאֵט, אִיטִּי, לְאַט', cat: 'nature', level: 2 },
            { letters: ['ד','ל','ק'], meaning: 'To burn (light/fire), kindle, fuel', ex: 'דָּלַק, הִדְלִיק, דֶּלֶק', cat: 'nature', level: 2 },
            { letters: ['נ','ז','ל'], meaning: 'To leak, drip, liquid, runny nose', ex: 'נָזַל, נוֹזֵל, נַזֶּלֶת', cat: 'nature', level: 3 },
            { letters: ['ג','ז','ז'], meaning: 'To shear wool/mow the lawn, haircut', ex: 'גָּזַז, גֵּז', cat: 'nature', level: 4 },
            { letters: ['נ','ש','ר'], meaning: 'To fall (of leaves/hair), eagle', ex: 'נָשַׁר, נְשִׁירָה, נֶשֶׁר', cat: 'nature', level: 3 },
            { letters: ['ל','ב','ן'], meaning: 'To whiten, white, moon', ex: 'הִלְבִּין, לָבָן, לְבָנָה', cat: 'nature', level: 1 },
            { letters: ['ש','ח','ר'], meaning: 'To blacken, black, dawn', ex: 'הִשְׁחִיר, שָׁחוֹר, שַׁחַר', cat: 'nature', level: 1 },
            { letters: ['א','ד','ם'], meaning: 'To redden, red, man, earth', ex: 'הֶאֱדִים, אָדוֹם, אָדָם', cat: 'nature', level: 1 },
            { letters: ['י','ר','ק'], meaning: 'To turn green, green, vegetables', ex: 'יָרוֹק, יְרָקוֹת', cat: 'nature', level: 1 },
            { letters: ['כ','ח','ל'], meaning: 'To turn blue, blue, light blue', ex: 'כָּחוֹל, כְּחַלְחַל', cat: 'nature', level: 1 },
            { letters: ['צ','ה','ב'], meaning: 'To turn yellow, yellow', ex: 'הִצְהִיב, צָהוֹב', cat: 'nature', level: 1 },
            // === ЗОЛОТОЙ ФОНД 500+ КОРНЕЙ ИВРИТА ===
            { letters: ['ת','ר','ג','ל'], meaning: 'To train, exercise, training (4 letters)', ex: 'תִּרְגֵּל, לְתַרְגֵּל, תַּרְגִּיל', cat: 'speech', level: 2, isQuad: true },
            { letters: ['א','פ','י','ן'], meaning: 'To characterize, characteristic (4 letters)', ex: 'אִפְיֵן, לְאַפְיֵן, אִפְיוּן', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','מ','ח','ר'], meaning: 'To price, cost calculation (4 letters)', ex: 'תִּמְחֵר, לְתַמְחֵר, תִּמְחוּר', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ת','ק','צ','ר'], meaning: 'To summarize, summary, notes (4 letters)', ex: 'תִּקְצֵר, לְתַקְצֵר, תַּקְצִיר', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','ח','מ','ן'], meaning: 'To trick, get around the rules (4 letters)', ex: 'תִּחְמֵן, לְתַחְמֵן, תַּחְמוּן', cat: 'daily', level: 4, isQuad: true },
            { letters: ['מ','מ','ש','ק'], meaning: 'To interface, interface (4 letters)', ex: 'מִמְשֵׁק, מִמְשָׁק', cat: 'speech', level: 4, isQuad: true },
            { letters: ['א','ת','ג','ר'], meaning: 'To challenge, challenge (4 letters)', ex: 'אִתְגֵּר, לְאַתְגֵּר, אֶתְגָּר', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','כ','ל','ל'], meaning: 'To upgrade, modernization (4 letters)', ex: 'שִׁכְלֵל, לְשַׁכְלֵל, שִׁכְלוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ג','ל','ג','ל'], meaning: 'To roll, wheel, reincarnation (4 letters)', ex: 'גִּלְגֵּל, לְגַלְגֵּל, גַּלְגַּל', cat: 'action', level: 2, isQuad: true },
            { letters: ['נ','ד','נ','ד'], meaning: 'To swing, swing, pester (4 letters)', ex: 'נִדְנֵד, לְנַדְנֵד, נַדְנֵדָה', cat: 'action', level: 2, isQuad: true },
            { letters: ['צ','ח','צ','ח'], meaning: 'To brush teeth/shine shoes, polish (4 letters)', ex: 'צִחְצֵחַ, לְצַחְצֵחַ, צִחְצוּחַ', cat: 'daily', level: 2, isQuad: true },
            { letters: ['פ','ט','פ','ט'], meaning: 'To chatter, chatter, chatterbox (4 letters)', ex: 'פִּטְפֵּט, לְפַטְפֵּט, פַּטְפְּטָן', cat: 'speech', level: 2, isQuad: true },
            { letters: ['צ','פ','צ','ף'], meaning: 'To honk, beep, tweet/chirp (4 letters)', ex: 'צִפְצֵף, לְצַפְצֵף, צִפְצוּף', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ר','ש','ר','ש'], meaning: 'To rustle, rustle (4 letters)', ex: 'רִשְׁרֵשׁ, לְרַשְׁרֵשׁ, רִשְׁרוּשׁ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','צ','נ','ץ'], meaning: 'To flicker, blink, turn signal (4 letters)', ex: 'נִצְנֵץ, לְנַצְנֵץ, נִצְנוּץ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ט','ל','ט','ל'], meaning: 'To shake, rock, shock (4 letters)', ex: 'טִלְטֵל, לְטַלְטֵל, טִלְטוּל', cat: 'action', level: 4, isQuad: true },
            { letters: ['פ','ל','ל'], meaning: 'To pray, prayer, prayer book', ex: 'הִתְפַּלֵּל, תְּפִילָּה', cat: 'speech', level: 2 },
            { letters: ['ק','ד','ש'], meaning: 'To sanctify, holy, Kiddush, sanctuary', ex: 'קִידֵּשׁ, קָדוֹשׁ, קִידּוּשׁ', cat: 'speech', level: 2 },
            { letters: ['ח','ג','ג'], meaning: 'To celebrate, holiday, celebration', ex: 'חָגַג, חַג, חֲגִיגָה', cat: 'daily', level: 1 },
            { letters: ['צ','ו','ם'], meaning: 'To fast, fast', ex: 'צָם, צוֹם', cat: 'daily', level: 2 },
            { letters: ['נ','ד','ר'], meaning: 'To vow, vow, rarely', ex: 'נָדַר, נֶדֶר, נָדִיר', cat: 'speech', level: 4 },
            { letters: ['ש','ב','ע'], meaning: 'To swear / be satisfied, oath, full', ex: 'נִשְׁבַּע, שְׁבוּעָה, שָׂבֵעַ', cat: 'speech', level: 3 },
            { letters: ['ס','פ','ד'], meaning: 'To eulogize, eulogy', ex: 'סָפַד, הֶסְפֵּד', cat: 'speech', level: 4 },
            { letters: ['ב','ש','ר'], meaning: 'To herald, good news / meat', ex: 'בִּישֵּׂר, בְּשׂוֹרָה, בָּשָׂר', cat: 'speech', level: 3 },
            { letters: ['ח','י','ד'], meaning: 'To pose a riddle, riddle', ex: 'חָד, חִידָה', cat: 'speech', level: 2 },
            { letters: ['ח','ר','ז'], meaning: 'To rhyme / string, rhyme, bead', ex: 'חָרַז, חָרוּז', cat: 'speech', level: 3 },
            { letters: ['נ','ג','ד'], meaning: 'To oppose / to tell, against, telling (Aggadah)', ex: 'הִתְנַגֵּד, נֶגֶד, הִגִּיד, הַגָּדָה', cat: 'speech', level: 2 },
            { letters: ['ת','מ','ה'], meaning: 'To wonder, puzzlement', ex: 'תָּמַהּ, תְּמִיהָה', cat: 'speech', level: 4 },
            { letters: ['ס','ת','ר'], meaning: 'To contradict / hide, contradiction, secret', ex: 'סָתַר, סְתִירָה, סֵתֶר', cat: 'speech', level: 3 },
            { letters: ['ג','ל','ם'], meaning: 'To embody, cocoon, raw material', ex: 'גִּילֵּם, גּוֹלֶם, גְּלָמִי', cat: 'speech', level: 4 },
            { letters: ['ס','מ','ל'], meaning: 'To symbolize, symbol, emblem', ex: 'סִימֵּל, סֵמֶל', cat: 'speech', level: 2 },
            { letters: ['ר','מ','ז'], meaning: 'To hint, hint, traffic light', ex: 'רָמַז, רֶמֶז, רַמְזוֹר', cat: 'speech', level: 2 },
            { letters: ['ה','ס','ס'], meaning: 'To hesitate, indecision', ex: 'הִיסֵּס, הִיסּוּס', cat: 'speech', level: 3 },
            { letters: ['ח','ר','ט'], meaning: 'To regret, remorse / engrave', ex: 'הִתְחָרֵט, חֲרָטָה', cat: 'speech', level: 3 },
            { letters: ['ז','ו','ז'], meaning: 'To move, shift, movement', ex: 'זָז, הֵזִיז, תְּזוּזָה', cat: 'action', level: 1 },
            { letters: ['נ','ו','ע'], meaning: 'To move, motion, vowel', ex: 'נָע, תְּנוּעָה, מָנוֹעַ', cat: 'action', level: 2 },
            { letters: ['ס','ע','ר'], meaning: 'To rage, storm, gale', ex: 'סָעַר, סְעָרָה, סוֹעֵר', cat: 'nature', level: 3 },
            { letters: ['ר','ע','ד'], meaning: 'To tremble, trembling, earthquake', ex: 'רָעַד, רְעִידָה', cat: 'action', level: 3 },
            { letters: ['נ','ע','ר'], meaning: 'To shake out / youth, young people', ex: 'נִיעֵר, נַעַר, נוֹעַר', cat: 'action', level: 2 },
            { letters: ['ח','ב','ק'], meaning: 'To hug, embrace', ex: 'חִיבֵּק, חִיבּוּק', cat: 'action', level: 1 },
            { letters: ['נ','ש','ק'], meaning: 'To kiss / arm, kiss, weapon', ex: 'נִישֵּׁק, נְשִׁיקָה, נֶשֶׁק', cat: 'action', level: 1 },
            { letters: ['ל','ט','ף'], meaning: 'To stroke, caress, stroking', ex: 'לִיטֵּף, לִיטוּף', cat: 'action', level: 2 },
            { letters: ['מ','ח','א'], meaning: 'To applaud / protest, applause, protest', ex: 'מָחָא, מְחָאָה', cat: 'action', level: 3 },
            { letters: ['כ','ר','ע'], meaning: 'To kneel, lose heart', ex: 'כָּרַע, כְּרִיעָה', cat: 'action', level: 4 },
            { letters: ['ש','כ','ב'], meaning: 'To lie, lie down, layer', ex: 'שָׁכַב, שְׁכָבָה', cat: 'action', level: 1 },
            { letters: ['ז','ק','ף'], meaning: 'To straighten, raise, vertical', ex: 'זָקַף, זָקוּף', cat: 'action', level: 3 },
            { letters: ['כ','פ','ף'], meaning: 'To bend, subordinate, subordinate', ex: 'כָּפַף, כָּפוּף', cat: 'action', level: 3 },
            { letters: ['מ','ת','ח'], meaning: 'To stretch, strain, tension', ex: 'מָתַח, מֶתַח, מְתִיחָה', cat: 'action', level: 2 },
            { letters: ['ר','פ','ה'], meaning: 'To weaken, relax, weak', ex: 'רָפָה, הִרְפָּה, רָפוּי', cat: 'action', level: 3 },
            { letters: ['ס','ח','ב'], meaning: 'To drag, haul, red tape', ex: 'סָחַב, סְחִיבָה', cat: 'action', level: 3 },
            { letters: ['ג','ר','ר'], meaning: 'To tow, pull, tow truck', ex: 'גָּרַר, גְּרָר, גְּרִירָה', cat: 'action', level: 3 },
            { letters: ['ה','ד','ף'], meaning: 'To repel, fend off a blow', ex: 'הָדַף, הֲדִיפָה', cat: 'action', level: 4 },
            { letters: ['ב','ל','ם'], meaning: 'To brake, restrain, brake', ex: 'בָּלַם, בֶּלֶם, בְּלִימָה', cat: 'action', level: 3 },
            { letters: ['א','ו','ץ'], meaning: 'To hurry, accelerate, acceleration', ex: 'אָץ, הֵאִיץ, הַאֲצָה', cat: 'action', level: 3 },
            { letters: ['ע','ק','ף'], meaning: 'To overtake, go around, bypass', ex: 'עָקַף, עֲקִיפָה, עוֹקֵף', cat: 'action', level: 3 },
            { letters: ['ח','ל','ץ'], meaning: 'To rescue, save / take off shoes', ex: 'חִילֵּץ, חִילוּץ', cat: 'action', level: 3 },
            { letters: ['א','פ','ן'], meaning: 'To ride a bike, wheel, fashion', ex: 'אוֹפַן, אוֹפַנַּיִם, אוֹפְנָה', cat: 'daily', level: 2 },
            { letters: ['צ','ר','ף'], meaning: 'To join, to attach, goldsmith', ex: 'צֵירֵף, הִצְטָרֵף, צוֹרֵף', cat: 'daily', level: 2 },
            { letters: ['נ','ת','ק'], meaning: 'To disconnect, separate, break', ex: 'נִיתֵּק, נִיתּוּק', cat: 'daily', level: 2 },
            { letters: ['ע','מ','ס'], meaning: 'To load, load, traffic jam', ex: 'עָמַס, עוֹמֶס', cat: 'daily', level: 3 },
            { letters: ['א','ר','ז'], meaning: 'To pack, packaging, cedar', ex: 'אָרַז, אֲרִיזָה, אֶרֶז', cat: 'daily', level: 2 },
            { letters: ['ש','ק','ל'], meaning: 'To weigh, to consider, weight, shekel', ex: 'שָׁקַל, מִשְׁקָל, שֶׁקֶל', cat: 'daily', level: 1 },
            { letters: ['מ','ד','ד'], meaning: 'To measure, size, index', ex: 'מָדַד, מִידָּה, מָדָד', cat: 'daily', level: 2 },
            { letters: ['ז','ו','ל'], meaning: 'To get cheaper, cheap, price cut', ex: 'הוֹזִיל, זוֹל, הוֹזָלָה', cat: 'daily', level: 1 },
            { letters: ['י','ק','ר'], meaning: 'To get more expensive, expensive, high cost', ex: 'הִתְיַיקֵּר, יָקָר, יוֹקֶר', cat: 'daily', level: 1 },
            { letters: ['ע','ש','ר'], meaning: 'To grow rich, rich, wealth, ten', ex: 'הִתְעַשֵּׁר, עָשִׁיר, עוֹשֶׁר', cat: 'daily', level: 2 },
            { letters: ['ע','נ','י'], meaning: 'To grow poor, poor, poverty', ex: 'עָנִי, עוֹנִי', cat: 'daily', level: 2 },
            { letters: ['נ','ד','ב'], meaning: 'To donate, volunteer, generous', ex: 'הִתְנַדֵּב, מִתְנַדֵּב, נְדִיבוּת', cat: 'daily', level: 2 },
            { letters: ['ק','ב','ץ'], meaning: 'To gather, group, kibbutz', ex: 'קִיבֵּץ, קְבוּצָה, קִיבּוּץ', cat: 'daily', level: 2 },
            { letters: ['א','ג','ד'], meaning: 'To unite, union, cooperative', ex: 'אִיגֵּד, אִיגּוּד, אֲגֻדָּה', cat: 'daily', level: 3 },
            { letters: ['נ','ש','א'], meaning: 'To carry / to marry, president, topic', ex: 'נָשָׂא, נָשִׂיא, נוֹשֵׂא', cat: 'daily', level: 2 },
            { letters: ['פ','ט','ר'], meaning: 'To dismiss / to exempt, dismissal', ex: 'פִּיטֵּר, פִּיטּוּרִים, פָּטוּר', cat: 'daily', level: 2 },
            { letters: ['ע','ס','ק'], meaning: 'To deal with, to employ, business, matter', ex: 'עָסַק, עֵסֶק, תַּעֲסוּקָה', cat: 'daily', level: 2 },
            { letters: ['ס','ח','ר'], meaning: 'To trade, trade, merchant', ex: 'סָחַר, מִסְחָר, סוֹחֵר', cat: 'daily', level: 2 },
            { letters: ['י','ב','א'], meaning: 'To import, import, importer', ex: 'יִיבֵּא, יְבוּא, יְבוּאָן', cat: 'daily', level: 3 },
            { letters: ['ש','ו','ק'], meaning: 'To market, marketing, market', ex: 'שִׁיוֵּק, שִׁיוּוּק, שׁוּק', cat: 'daily', level: 2 },
            { letters: ['ד','מ','ם'], meaning: 'To bleed / to be silent, blood, silence', ex: 'דִּימֵּם, דָּם, דְּמָמָה', cat: 'nature', level: 3 },
            { letters: ['י','ז','ע'], meaning: 'To sweat, sweat', ex: 'הִזִּיעַ, זֵיעָה', cat: 'nature', level: 2 },
            { letters: ['ר','ד','ם'], meaning: 'To fall asleep, anesthesia, drowsiness', ex: 'נִרְדַּם, הַרְדָּמָה', cat: 'nature', level: 2 },
            { letters: ['ז','ק','ן'], meaning: 'To grow old, old, old man, beard', ex: 'הִזְדַּקֵּן, זָקֵן, זִקְנָה', cat: 'nature', level: 1 },
            { letters: ['צ','ע','ר'], meaning: 'To grow young / to grieve, young, regret', ex: 'צָעִיר, צַעַר', cat: 'nature', level: 1 },
            { letters: ['ב','ג','ר'], meaning: 'To grow up, adult, matriculation certificate', ex: 'הִתְבַּגֵּר, מְבוּגָּר, בַּגְרוּת', cat: 'nature', level: 2 },
            { letters: ['נ','ב','ל'], meaning: 'To wither, to fade, harp', ex: 'נָבַל, נְבִילָה, נֵבֶל', cat: 'nature', level: 3 },
            { letters: ['נ','ט','ע'], meaning: 'To plant trees, plantation, seedling', ex: 'נָטַע, מַטָּע, נְטִיעָה', cat: 'nature', level: 3 },
            { letters: ['ש','ק','ה'], meaning: 'To give drink, to water, beverage, irrigation', ex: 'הִשְׁקָה, מַשְׁקֶה, הַשְׁקָיָה', cat: 'nature', level: 2 },
            { letters: ['ל','ח','ח'], meaning: 'To moisten, humidity, humid', ex: 'לַח, לַחוּת', cat: 'nature', level: 3 },
            { letters: ['ג','ו','ן'], meaning: 'To diversify, shade, variety', ex: 'גִּיוֵּן, גָּוֶן, מְגֻוָּן', cat: 'nature', level: 3 },
            { letters: ['ל','כ','ל','ך'], meaning: 'To dirty, dirt, dirty (4 letters)', ex: 'לִכְלֵךְ, לְלַכְלֵךְ, לִכְלוּךְ', cat: 'daily', level: 1, isQuad: true },
            { letters: ['ב','ל','ג','ן'], meaning: 'To make a mess, mess (4 letters)', ex: 'בִּלְגֵּן, לְבַלְגֵּן, בָּלָגָן', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ח','ס','ר'], meaning: 'To be lacking, shortage, minus', ex: 'חָסֵר, חִיסָּרוֹן, חוֹסֶר', cat: 'nature', level: 1 },
            { letters: ['י','ת','ר'], meaning: 'To be left over, advantage, superfluous', ex: 'יוֹתֵר, יִתְרוֹן, מְיוּתָּר', cat: 'nature', level: 2 },
            { letters: ['מ','ת','ן'], meaning: 'To moderate, moderate, moderation', ex: 'מִיתֵּן, מָתוּן, מְתִינוּת', cat: 'nature', level: 3 },
            { letters: ['ק','צ','ן'], meaning: 'To aggravate, radicalization, officer', ex: 'הִקְצִין, הַקְצָנָה, קָצִין', cat: 'nature', level: 3 },
            { letters: ['ש','ע','מ','ם'], meaning: 'To bore, boredom, boring (4 letters)', ex: 'שִׁעֲמֵם, לְשַׁעֲמֵם, שִׁעֲמוּם', cat: 'action', level: 4, isQuad: true },
            { letters: ['א','פ','ס','ן'], meaning: 'To store in a warehouse, warehouse, hosting (4 letters)', ex: 'אִפְסֵן, לְאַפְסֵן, אִפְסוּן', cat: 'daily', level: 3, isQuad: true },
            { letters: ['פ','ט','ר','ל'], meaning: 'To patrol, patrol (4 letters)', ex: 'פִּטְרֵל, לְפַטְרֵל, פַּטְרוֹל', cat: 'action', level: 4, isQuad: true },
            { letters: ['כ','ר','ס','ם'], meaning: 'To gnaw, to corrode, rodent (4 letters)', ex: 'כִּרְסֵם, לְכַרְסֵם, כַּרְסוּם', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ק','ש','ק','ש'], meaning: 'To chatter, to babble, chatter (4 letters)', ex: 'קִשְׁקֵשׁ, לְקַשְׁקֵשׁ, קִשְׁקוּשׁ', cat: 'speech', level: 4, isQuad: true },
            { letters: ['מ','ל','מ','ל'], meaning: 'To mumble, to babble, mumbling (4 letters)', ex: 'מִלְמֵל, לְמַלְמֵל, מִלְמוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','מ','ר','ר'], meaning: 'To cause shivers, goosebumps (4 letters)', ex: 'צִמְרֵר, צְמַרְמוֹרֶת', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ג','מ','ג','ם'], meaning: 'To stutter, stuttering (4 letters)', ex: 'גִּמְגֵּם, לְגַמְגֵּם, גִּמְגוּם', cat: 'speech', level: 3, isQuad: true },
            { letters: ['פ','ר','פ','ר'], meaning: 'To flutter, butterfly (4 letters)', ex: 'פִּרְפֵּר, פַּרְפַּר', cat: 'nature', level: 3, isQuad: true },
            { letters: ['כ','כ','ב'], meaning: 'To shine, star, movie star', ex: 'כִּיכֵּב, כּוֹכָב', cat: 'nature', level: 2 },
            { letters: ['י','ר','ח'], meaning: 'To shine (of the moon), moon, month', ex: 'יָרֵחַ, יַרְחוֹן', cat: 'nature', level: 2 },
            { letters: ['ע','נ','ן'], meaning: 'To cloud over, cloud, cloudiness', ex: 'מְעוּנָּן, עָנָן, עֲנָנוּת', cat: 'nature', level: 2 },
            { letters: ['ש','ל','ג'], meaning: 'To snow, snow, snowy', ex: 'יָרַד שֶׁלֶג, שֶׁלֶג, מֻשְׁלָג', cat: 'nature', level: 2 },
            { letters: ['ב','ר','ד'], meaning: 'Hail (weather)', ex: 'בָּרָד', cat: 'nature', level: 3 },
            { letters: ['ק','ש','ת'], meaning: 'Rainbow, bow (weapon), archer', ex: 'קֶשֶׁת, קַשָּׁת', cat: 'nature', level: 3 },
            { letters: ['ג','ל','ל'], meaning: 'To roll, wave, scroll, because of', ex: 'גָּלַל, גַּל, מְגִילָּה', cat: 'nature', level: 3 },
            { letters: ['ח','ו','ף'], meaning: 'Shore, beach, coast', ex: 'חוֹף, חוֹפִים', cat: 'nature', level: 1 },
            { letters: ['ה','ר','ר'], meaning: 'Mountain, mountains, mountainous', ex: 'הַר, הָרִים, הֲרָרִי', cat: 'nature', level: 2 },
            { letters: ['י','ע','ר'], meaning: 'Forest, forest (adj.), afforestation', ex: 'יַעַר, יְעָרוֹת, יִיעוּר', cat: 'nature', level: 2 },
            { letters: ['ש','ד','ה'], meaning: 'Field, arena, agricultural', ex: 'שָׂדֶה, שָׂדוֹת', cat: 'nature', level: 2 },
            { letters: ['כ','פ','ר'], meaning: 'Village, rural / to deny', ex: 'כְּפָר, כַּפְרִי', cat: 'daily', level: 2 },
            { letters: ['ע','י','ר'], meaning: 'City, urban, city hall', ex: 'עִיר, עִירוֹנִי, עִירִיָּה', cat: 'daily', level: 1 },
            { letters: ['ב','נ','ק'], meaning: 'Banking, bank, banker', ex: 'בַּנְק, בַּנְקַאי, בַּנְקָאוּת', cat: 'daily', level: 2 },
            { letters: ['כ','ס','ף'], meaning: 'Silver, money, monetary', ex: 'כֶּסֶף, כַּסְפִּי, כַּסְפּוֹמָט', cat: 'daily', level: 1 },
            { letters: ['ז','ה','ב'], meaning: 'Gold, golden', ex: 'זָהָב, זָהוּב', cat: 'nature', level: 2 },
            { letters: ['ב','ר','ז','ל'], meaning: 'To clad with iron, iron (4 letters)', ex: 'בַּרְזֶל, בִּרְזֵל', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','ח','ש'], meaning: 'To guess, snake, copper', ex: 'נִיחֵשׁ, נָחָשׁ, נְחוֹשֶׁת', cat: 'speech', level: 2 },
            { letters: ['א','ב','ן'], meaning: 'To turn to stone, stone, gemstone', ex: 'אֶבֶן, אֲבָנִים, מְאוּבָּן', cat: 'nature', level: 2 },
            { letters: ['ח','ו','ל'], meaning: 'Sand, sands, dunes', ex: 'חוֹל, חוֹלוֹת', cat: 'nature', level: 2 },
            { letters: ['ק','ר','ק','ע'], meaning: 'To land, earth, soil (4 letters)', ex: 'קַרְקַע, קִרְקֵעַ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['צ','פ','ן'], meaning: 'To encrypt / to hide, north, code/cipher', ex: 'הִצְפִּין, צָפוֹן, צוֹפֶן', cat: 'nature', level: 3 },
            { letters: ['ד','ר','ם'], meaning: 'To head south, south, southern', ex: 'הִדְרִים, דָּרוֹם, דְּרוֹמִי', cat: 'nature', level: 2 },
            { letters: ['צ','ד','ד'], meaning: 'To take sides, side, profile', ex: 'צִידֵּד, צַד, צְדָדִי', cat: 'nature', level: 2 },
            { letters: ['ב','ט','ן'], meaning: 'Pregnancy, belly, lining', ex: 'בֶּטֶן, בִּטְנָה', cat: 'nature', level: 2 },
            { letters: ['ר','א','ש'], meaning: 'To head, head, chapter, first', ex: 'רֹאשׁ, רִאשׁוֹן, רָאשִׁי', cat: 'daily', level: 1 },
            { letters: ['ר','ג','ל'], meaning: 'To spy / to accustom, foot, on foot, habit', ex: 'רִיגֵּל, רֶגֶל, הֶרְגֵּל', cat: 'action', level: 2 },
            { letters: ['ע','י','ן'], meaning: 'To look over, eye, source/spring', ex: 'עִיֵּין, עַיִן, מַעְיָן', cat: 'speech', level: 2 },
            { letters: ['א','ז','ן'], meaning: 'To balance / to listen, ear, balance', ex: 'אִיזֵּן, אוֹזֶן, אִיזּוּן', cat: 'nature', level: 3 },
            { letters: ['ל','ב','ב'], meaning: 'To charm, heart, heartfelt', ex: 'לִיבֵּב, לֵב, לְבָבִי', cat: 'daily', level: 2 },
        ];
