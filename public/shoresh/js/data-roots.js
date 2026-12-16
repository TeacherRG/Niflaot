/**
 * ============================================================================
 * МОДУЛЬ 2: БАЗА ДЕТАЛЬНО РАЗОБРАННЫХ КОРНЕЙ И КАТАЛОГ 100+ КОРНЕЙ ИВРИТА
 * ============================================================================
 */

const DETAILED_ROOTS = [
            // === УРОВЕНЬ 1: НОВИЧОК ===
            {
                id: 'ktv', level: 1, letters: ['כ', 'ת', 'ב'], display: 'כ-ת-ב',
                meaning: 'Письмо, запись, текст', category: 'speech',
                words: [
                    { id: 'katav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'כתב', nikkudParts: { p: '', r1: 'כָּ', i1: '', r2: 'תַ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'ката́в', meaning: 'он писал / написал', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый трехбуквенный корень без приставок и окончаний.' },
                    { id: 'kotev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'כותב', nikkudParts: { p: '', r1: 'כּ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'коте́в', meaning: 'пишет (наст. вр., м.р.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו (звук «о») после 1-й буквы корня.' },
                    { id: 'yikhtov', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_fut', plain: 'יכתוב', nikkudParts: { p: 'יִ', r1: 'כְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'йихто́в', meaning: 'он напишет (буд. вр.)', model: 'Биньян Пааль (Буд. вр.)', note: 'Приставка будущего времени יִ- + вставка ו.' },
                    { id: 'likhtov', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לכתוב', nikkudParts: { p: 'לִ', r1: 'כְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'лихто́в', meaning: 'писать (инфинитив)', model: 'Инфинитив (Шем ха-поаль)', note: 'Приставка инфинитива לִ- в начале слова.' },
                    { id: 'ktiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'כתיבה', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'תִ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'ктива́', meaning: 'писание, правописание', model: 'Мишкаль קְטִילָה (Действие)', note: 'Вставка י + окончание ה (-а) образуют существительное процесса.' },
                    { id: 'mikhtav', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מכתב', nikkudParts: { p: 'מִ', r1: 'כְ', i1: '', r2: 'תָּ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'михта́в', meaning: 'письмо (почтовое)', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- превращает действие в предмет-результат.' },
                    { id: 'ktovet', prefix: '', infix1: '', infix2: 'ו', suffix: 'ת', scheme: 'ktovet', plain: 'כתובת', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'ת', i2: 'וֹ', r3: 'בֶ', r4: '', s: 'ת' }, translit: 'кто́вет', meaning: 'адрес, надпись', model: 'Мишкаль קְטוֹלֶת', note: 'Существительное ж.р. с вставкой ו и окончанием -ת.' },
                    { id: 'katuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'כתוב', nikkudParts: { p: '', r1: 'כָּ', i1: '', r2: 'ת', i2: 'וּ', r3: 'ב', r4: '', s: '' }, translit: 'кату́в', meaning: 'написанный / написано', model: 'Пауль (Страд. причастие)', note: 'Вставка וּ после 2-й буквы корня.' },
                    { id: 'katvan', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'כתבן', nikkudParts: { p: '', r1: 'כַּ', i1: '', r2: 'תְ', i2: '', r3: 'בָ', r4: '', s: 'ן' }, translit: 'катва́н', meaning: 'машинист, наборщик текста', model: 'Мишкаль קַטְלָן (Профессия)', note: 'Суффикс -ן (-ан) обозначает исполнителя действия.' },
                    { id: 'mikhtavim', prefix: 'מ', infix1: '', infix2: '', suffix: 'ים', scheme: 'mikhtav', plain: 'מכתבים', nikkudParts: { p: 'מִ', r1: 'כְ', i1: '', r2: 'תָּ', i2: '', r3: 'בִ', r4: '', s: 'ים' }, translit: 'михтави́м', meaning: 'письма (мн.ч.)', model: 'Мишкаль מִקְטָל + мн.ч.', note: 'Приставка מִ- + окончание мн.ч. -ים.' },
                    { id: 'hitkatvut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התכתבות', nikkudParts: { p: 'הִתְ', r1: 'כַּ', i1: '', r2: 'תְּ', i2: '', r3: 'ב', r4: '', s: 'וּת' }, translit: 'хиткатву́т', meaning: 'переписка (взаимная)', model: 'Мишкаль הִתְקַטְּלוּת', note: 'Приставка הת- + суффикс -ות выражают взаимный процесс.' }
                ]
            },
            {
                id: 'lmd', level: 1, letters: ['ל', 'מ', 'ד'], display: 'ל-מ-ד',
                meaning: 'Учёба, изучение, обучение', category: 'speech',
                words: [
                    { id: 'lamad', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'למד', nikkudParts: { p: '', r1: 'לָ', i1: '', r2: 'מַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'лама́д', meaning: 'он учился / изучал', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовая глагольная основа.' },
                    { id: 'lomed', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'לומד', nikkudParts: { p: '', r1: 'ל', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'ломе́д', meaning: 'учится (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы корня.' },
                    { id: 'lilmod', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'ללמוד', nikkudParts: { p: 'לִ', r1: 'לְ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ד', r4: '', s: '' }, translit: 'лильмо́д', meaning: 'учиться (инфинитив)', model: 'Инфинитив (Пааль)', note: 'Приставка לִ- перед корневой ל.' },
                    { id: 'talmid', prefix: 'ת', infix1: '', infix2: 'י', suffix: '', scheme: 'mikhtav', plain: 'תלמיד', nikkudParts: { p: 'תַּ', r1: 'לְ', i1: '', r2: 'מִ', i2: 'י', r3: 'ד', r4: '', s: '' }, translit: 'тальми́д', meaning: 'ученик', model: 'Мишкаль תַּקְטִיל', note: 'Приставка תַ- + вставка י образуют существительное (ученик).' },
                    { id: 'limudim', prefix: '', infix1: '', infix2: 'ו', suffix: 'ים', scheme: 'katuv', plain: 'לימודים', nikkudParts: { p: '', r1: 'לִ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'דִ', r4: '', s: 'ים' }, translit: 'лимуди́м', meaning: 'учёба, занятия (мн.ч.)', model: 'Мишкаль קִטּוּל', note: 'Окончание множественного числа мужского рода -ים.' },
                    { id: 'yilmad', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'paal_fut', plain: 'ילמד', nikkudParts: { p: 'יִ', r1: 'לְ', i1: '', r2: 'מַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'йильма́д', meaning: 'он будет учиться (буд. вр.)', model: 'Биньян Пааль (Буд. вр.)', note: 'Приставка будущего времени יִ-.' },
                    { id: 'melamed', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מלמד', nikkudParts: { p: 'מְ', r1: 'לַ', i1: '', r2: 'מֵּ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'меламе́д', meaning: 'преподаёт / учитель (Пиэль)', model: 'Биньян Пиэль (Наст. вр.)', note: 'Приставка מְ- перед корнем образует настоящее время биньяна Пиэль.' },
                    { id: 'talmida', prefix: 'ת', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'mikhtav', plain: 'תלמידה', nikkudParts: { p: 'תַּ', r1: 'לְ', i1: '', r2: 'מִ', i2: 'י', r3: 'דָ', r4: '', s: 'ה' }, translit: 'тальмида́', meaning: 'ученица (ж.р.)', model: 'Мишкаль תַּקְטִילָה', note: 'Женский род от תַּלְמִיד с окончанием -ָה.' }
                ]
            },
            {
                id: 'shmr', level: 1, letters: ['ש', 'מ', 'ר'], display: 'ש-מ-ר',
                meaning: 'Охрана, сохранение, защита', category: 'action',
                words: [
                    { id: 'shamar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמר', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'шама́р', meaning: 'он охранял / сохранил', model: 'Биньян Пааль (Прош. вр.)', note: 'Исходный глагол.' },
                    { id: 'shomer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שומר', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'шоме́р', meaning: 'охранник / охраняет', model: 'Биньян Пааль (Наст. вр.)', note: 'Модель настоящего времени часто обозначает профессию.' },
                    { id: 'lishmor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשמור', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'лишмо́р', meaning: 'охранять, беречь', model: 'Инфинитив (Пааль)', note: 'Приставка לִ + огласовка ו.' },
                    { id: 'shmira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'שמירה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'מִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'шмира́', meaning: 'охрана, дежурство', model: 'Мишкаль קְטִילָה', note: 'Имя действия от глагола לשמור.' },
                    { id: 'shamur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שמור', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'шаму́р', meaning: 'сохранённый / забронировано', model: 'Пауль (Страд. причастие)', note: 'Вставка וּ (у) после 2-й буквы корня выражает результат действия.' },
                    { id: 'mishmar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'משמר', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'мишма́р', meaning: 'стража, караул, гвардия', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- превращает действие в институт или место.' },
                    { id: 'mishmeret', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'משמרת', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מֶ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'мишме́рет', meaning: 'рабочая смена, дежурство', model: 'Мишкаль מִקְטֶלֶת', note: 'Приставка מִ- + окончание женского рода -ת.' },
                    { id: 'yishmor', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_fut', plain: 'ישמור', nikkudParts: { p: 'יִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'йишмо́р', meaning: 'он будет охранять (буд. вр.)', model: 'Биньян Пааль (Буд. вр.)', note: 'Приставка יִ- + вставка ו.' }
                ]
            },
            {
                id: 'ptkh', level: 1, letters: ['פ', 'ת', 'ח'], display: 'פ-ת-ח',
                meaning: 'Открытие, начало, проём', category: 'action',
                words: [
                    { id: 'patakh', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'פתח', nikkudParts: { p: '', r1: 'פָּ', i1: '', r2: 'תַ', i2: '', r3: 'ח', r4: '', s: '' }, translit: 'пата́х', meaning: 'он открыл', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовая форма.' },
                    { id: 'poteakh', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'פותח', nikkudParts: { p: '', r1: 'פּ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'поте́ах', meaning: 'открывает', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
                    { id: 'liftoakh', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לפתוח', nikkudParts: { p: 'לִ', r1: 'פְ', i1: '', r2: 'תּ', i2: 'וֹ', r3: 'חַ', r4: '', s: '' }, translit: 'лифто́ах', meaning: 'открывать (инфинитив)', model: 'Инфинитив (Пааль)', note: 'Приставка לִ- + вставка ו.' },
                    { id: 'mafteakh', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מפתח', nikkudParts: { p: 'מַ', r1: 'פְ', i1: '', r2: 'תֵּ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'мафте́ах', meaning: 'ключ', model: 'Мишкаль מַקְטֵל (Инструмент)', note: 'Приставка מַ- образует инструменты: то, чем открывают — ключ!' },
                    { id: 'patuakh', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'פתוח', nikkudParts: { p: '', r1: 'פָּ', i1: '', r2: 'ת', i2: 'וּ', r3: 'חַ', r4: '', s: '' }, translit: 'пату́ах', meaning: 'открытый / открыто', model: 'Пауль (Страд. причастие)', note: 'Табличка на дверях магазинов: פָּתוּחַ.' },
                    { id: 'ptikha', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'פתיחה', nikkudParts: { p: '', r1: 'פְּ', i1: '', r2: 'תִ', i2: 'י', r3: 'חָ', r4: '', s: 'ה' }, translit: 'птиха́', meaning: 'открытие, вступление', model: 'Мишкаль קְטִילָה', note: 'Имя действия: вставка י + окончание -ָה.' },
                    { id: 'hitpatkhut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התפתחות', nikkudParts: { p: 'הִתְ', r1: 'פַּ', i1: '', r2: 'תְּ', i2: '', r3: 'ח', r4: '', s: 'וּת' }, translit: 'хитпатху́т', meaning: 'развитие, эволюция', model: 'Мишкаль הִתְקַטְּלוּת', note: 'Приставка הת- + суффикс -ות.' },
                    { id: 'mitpateakh', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'מתפתח', nikkudParts: { p: 'מִתְ', r1: 'פַּ', i1: '', r2: 'תֵּ', i2: '', r3: 'חַ', r4: '', s: '' }, translit: 'митпате́ах', meaning: 'развивается / развивающийся', model: 'Биньян Хитпаэль (Наст. вр.)', note: 'Приставка מת- (мит-).' }
                ]
            },
            {
                id: 'akl', level: 1, letters: ['א', 'כ', 'ל'], display: 'א-כ-ל',
                meaning: 'Еда, питание, приём пищи', category: 'daily',
                words: [
                    { id: 'akhal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'אכל', nikkudParts: { p: '', r1: 'אָ', i1: '', r2: 'כַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'аха́ль', meaning: 'он ел / поел', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
                    { id: 'okhel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'אוכל', nikkudParts: { p: '', r1: 'א', i1: 'וֹ', r2: 'כֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'охе́ль', meaning: 'ест (также: еда — о́хель)', model: 'Биньян Пааль (Наст. вр.)', note: 'Пишется одинаково для глагола «ест» и существительного «еда».' },
                    { id: 'leekhol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לאכול', nikkudParts: { p: 'לֶ', r1: 'אֱ', i1: '', r2: 'כ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'леэхо́ль', meaning: 'есть, кушать (инфинитив)', model: 'Инфинитив (Пааль)', note: 'Приставка לֶ- + огласовка ו.' },
                    { id: 'akhila', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'אכילה', nikkudParts: { p: '', r1: 'אֲ', i1: '', r2: 'כִ', i2: 'י', r3: 'לָ', r4: '', s: 'ה' }, translit: 'ахила́', meaning: 'приём пищи, еда (процесс)', model: 'Мишкаль קְטִילָה', note: 'Имя действия от глагола לאכול.' },
                    { id: 'maakhal', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מאכל', nikkudParts: { p: 'מַ', r1: 'אֲ', i1: '', r2: 'כָ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'мааха́ль', meaning: 'блюдо, кушанье', model: 'Мишкаль מַקְטָל', note: 'Приставка מַ- обозначает конкретный продукт/блюдо.' },
                    { id: 'yokhal', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'paal_fut', plain: 'יאכל', nikkudParts: { p: 'יֹ', r1: 'א', i1: '', r2: 'כַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'йоха́ль', meaning: 'он будет есть (буд. вр.)', model: 'Биньян Пааль (Буд. вр.)', note: 'Приставка будущего времени י-.' },
                    { id: 'akhlan', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'אכלן', nikkudParts: { p: '', r1: 'אַ', i1: '', r2: 'כְ', i2: '', r3: 'לָ', r4: '', s: 'ן' }, translit: 'ахла́н', meaning: 'обжора, едок', model: 'Мишкаль קַטְלָן', note: 'Суффикс -ן (-ан) обозначает носителя качества.' }
                ]
            },

            // === УРОВЕНЬ 2: БАЗОВЫЙ ===
            {
                id: 'spr', level: 2, letters: ['ס', 'פ', 'ר'], display: 'ס-פ-ר',
                meaning: 'Счёт, рассказ, книга, библиотека', category: 'speech',
                words: [
                    { id: 'sefer', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'ספר', nikkudParts: { p: '', r1: 'סֵ', i1: '', r2: 'פֶ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'се́фер', meaning: 'книга', model: 'Сеголатное сущ. קֶטֶל', note: 'Чистый корень с огласовками э-э.' },
                    { id: 'mispar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מספר', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'פָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'миспа́р', meaning: 'число, номер', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- + корень.' },
                    { id: 'sipur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'סיפור', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'פּ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'сипу́р', meaning: 'рассказ, история', model: 'Мишкаль קִטּוּל (Пиэль)', note: 'Существительное от биньяна Пиэль.' },
                    { id: 'sifriya', prefix: '', infix1: '', infix2: '', suffix: 'יה', scheme: 'ktiva', plain: 'ספריה', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'פְ', i2: '', r3: 'רִ', r4: '', s: 'יָּה' }, translit: 'сифрия́', meaning: 'библиотека', model: 'Мишкаль קִטְלִיָּה (Место)', note: 'Окончание -ия для места хранения.' },
                    { id: 'safran', prefix: '', infix1: '', infix2: '', suffix: 'ן', scheme: 'paal_past', plain: 'ספרן', nikkudParts: { p: '', r1: 'סַ', i1: '', r2: 'פְ', i2: '', r3: 'רָ', r4: '', s: 'ן' }, translit: 'сафра́н', meaning: 'библиотекарь', model: 'Мишкаль קַטְלָן (Профессия)', note: 'Окончание -ן (-ан) обозначает профессию.' },
                    { id: 'lesaper', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לספר', nikkudParts: { p: 'לְ', r1: 'סַ', i1: '', r2: 'פֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'лесапе́р', meaning: 'рассказывать / стричь (инф. Пиэль)', model: 'Инфинитив Пиэль', note: 'Приставка לְ- + корень.' },
                    { id: 'mesaper', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מספר', nikkudParts: { p: 'מְ', r1: 'סַ', i1: '', r2: 'פֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'месапе́р', meaning: 'рассказывает / рассказчик', model: 'Биньян Пиэль (Наст. вр.)', note: 'Пишется как מִסְפָּר (число), но огласуется как מְסַפֵּר!' },
                    { id: 'sfarim', prefix: '', infix1: '', infix2: '', suffix: 'ים', scheme: 'paal_past', plain: 'ספרים', nikkudParts: { p: '', r1: 'סְ', i1: '', r2: 'פָ', i2: '', r3: 'רִ', r4: '', s: 'ים' }, translit: 'сфари́м', meaning: 'книги (мн.ч.)', model: 'Множественное число -ים', note: 'Корень + окончание мужского рода множественного числа -ים.' }
                ]
            },
            {
                id: 'khshv', level: 2, letters: ['ח', 'ש', 'ב'], display: 'ח-ש-ב',
                meaning: 'Мысль, расчёт, компьютер, калькулятор', category: 'speech',
                words: [
                    { id: 'khashav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'חשב', nikkudParts: { p: '', r1: 'חָ', i1: '', r2: 'שַׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'хаша́в', meaning: 'он думал / считал', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовый глагол.' },
                    { id: 'khoshev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'חושב', nikkudParts: { p: '', r1: 'ח', i1: 'וֹ', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'хоше́в', meaning: 'думает (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы корня.' },
                    { id: 'lakhshov', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לחשוב', nikkudParts: { p: 'לַ', r1: 'חְ', i1: '', r2: 'שׁ', i2: 'וֹ', r3: 'ב', r4: '', s: '' }, translit: 'лахшо́в', meaning: 'думать (инфинитив)', model: 'Инфинитив (Пааль)', note: 'Приставка לַ- + вставка ו.' },
                    { id: 'makhshev', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מחשב', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'махше́в', meaning: 'компьютер (вычислитель)', model: 'Мишкаль מַקְטֵל (Прибор)', note: 'Приставка מַ- обозначает прибор/устройство.' },
                    { id: 'makhshava', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'מחשבה', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שָׁ', i2: '', r3: 'בָ', r4: '', s: 'ה' }, translit: 'махшава́', meaning: 'мысль, идея', model: 'Мишкаль מַקְטָלָה', note: 'Приставка מַ- + окончание женского рода -ָה.' },
                    { id: 'makhshvon', prefix: 'מ', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'מחשבון', nikkudParts: { p: 'מַ', r1: 'חְ', i1: '', r2: 'שְׁ', i2: '', r3: 'ב', r4: '', s: 'וֹן' }, translit: 'махшево́н', meaning: 'калькулятор («маленький компьютер»)', model: 'Мишкаль מַקְטְלוֹן (Прибор/уменьш.)', note: 'Приставка מַ- + продуктивный суффикс -וֹן (-он) образуют компактные приборы!' },
                    { id: 'kheshbon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'חשבון', nikkudParts: { p: '', r1: 'חֶ', i1: '', r2: 'שְׁ', i2: '', r3: 'בּ', r4: '', s: 'וֹן' }, translit: 'хешбо́н', meaning: 'счёт (в кафе/банке), арифметика', model: 'Мишкаль קֶטְלוֹן', note: 'Корень + суффикс -וֹן.' },
                    { id: 'khashuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'חשוב', nikkudParts: { p: '', r1: 'חָ', i1: '', r2: 'שׁ', i2: 'וּ', r3: 'ב', r4: '', s: '' }, translit: 'хашу́в', meaning: 'важный, значимый', model: 'Пауль (Прилагательное)', note: 'Вставка וּ после 2-й буквы корня.' },
                    { id: 'khshiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'חשיבה', nikkudParts: { p: '', r1: 'חֲ', i1: '', r2: 'שִׁ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'хашива́', meaning: 'мышление (процесс)', model: 'Мишкаль קְטִילָה', note: 'Отглагольное существительное процесса.' }
                ]
            },
            {
                id: 'kwn', level: 2, gizra: 'Пустой корень (ע״ו)', letters: ['כ', 'ו', 'ן'], display: 'כ-ו-ן',
                meaning: 'Точность, направление, машина, программа', category: 'daily',
                words: [
                    { id: 'nakhon', prefix: 'נ', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נכון', nikkudParts: { p: 'נָ', r1: 'כ', i1: '', r2: 'וֹ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'нахо́н', meaning: 'верный, правильный', model: 'Биньян Нифаль (прилаг.)', note: 'Приставка נָ- + сохранившаяся корневая ו.' },
                    { id: 'makhon', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מכון', nikkudParts: { p: 'מָ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'ן', r4: '', s: '' }, translit: 'махо́н', meaning: 'институт, учреждение', model: 'Мишкаль מָקוֹם (ע״ו)', note: 'Приставка מָ- + вставка וֹ после выпавшей средней буквы.' },
                    { id: 'mekhona', prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ה', dropped2: true, scheme: 'ktiva', plain: 'מכונה', nikkudParts: { p: 'מְ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'נָ', r4: '', s: 'ה' }, translit: 'мехона́', meaning: 'машина, аппарат, механизм', model: 'Мишкаль מְקוֹלָה (ע״ו)', note: 'Приставка מְ- + вставка וֹ + окончание -ָה.' },
                    { id: 'mekhonit', prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ית', dropped2: true, scheme: 'me_o_it', plain: 'מכונית', nikkudParts: { p: 'מְ', r1: 'כ', i1: '', r2: '', i2: 'וֹ', r3: 'נ', r4: '', s: 'ִית' }, translit: 'мехони́т', meaning: 'автомобиль, легковая машина', model: 'Мишкаль מְקוֹלִית (Транспорт)', note: 'Продуктивный суффикс -ִית (-ит) обозначает транспортные средства.' },
                    { id: 'tokhnit', prefix: 'ת', infix1: 'ו', infix2: '', suffix: 'ית', dropped2: true, scheme: 'me_o_it', plain: 'תוכנית', nikkudParts: { p: 'תּוֹ', r1: 'כְ', i1: '', r2: '', i2: '', r3: 'נ', r4: '', s: 'ִית' }, translit: 'тохни́т', meaning: 'программа, план, передача', model: 'Мишкаль תּוֹכְנִית', note: 'Приставка ת- + вставка ו + суффикс -ִית.' },
                    { id: 'lekhaven', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לכוון', nikkudParts: { p: 'לְ', r1: 'כַ', i1: '', r2: 'וֵּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'лехаве́н', meaning: 'направлять, настраивать (инф. Пиэль)', model: 'Инфинитив Пиэль (согл. ו)', note: 'Здесь средняя ו выступает как обычная согласная в биньяне Пиэль.' },
                    { id: 'kivun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'כיוון', nikkudParts: { p: '', r1: 'כִּ', i1: '', r2: 'וּ', i2: 'וּ', r3: 'ן', r4: '', s: '' }, translit: 'киву́н', meaning: 'направление, курс', model: 'Мишкаль קִטּוּל (Пиэль)', note: 'Имя действия от биньяна Пиэль.' },
                    { id: 'mekhuvan', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'מכוון', nikkudParts: { p: 'מְ', r1: 'כֻ', i1: '', r2: 'וָּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'мехува́н', meaning: 'направленный, настроенный', model: 'Биньян Пуаль (Причастие)', note: 'Приставка מְ- + согласная ו.' }
                ]
            },
            {
                id: 'evr', level: 2, letters: ['ע', 'ב', 'ר'], display: 'ע-ב-ר',
                meaning: 'Переход, прошлое, язык иврит', category: 'speech',
                words: [
                    { id: 'avar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עבר', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'בַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ава́р', meaning: 'он прошёл (также: прошлое)', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовый глагол и существительное «прошлое».' },
                    { id: 'over', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עובר', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'בֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ове́р', meaning: 'проходит / переезжает', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
                    { id: 'laavor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעבור', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'лааво́р', meaning: 'проходить, переходить (инф.)', model: 'Инфинитив (Пааль)', note: 'Приставка לַ- + огласовка ו.' },
                    { id: 'ivrit', prefix: '', infix1: '', infix2: '', suffix: 'ית', scheme: 'me_o_it', plain: 'עברית', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'בְ', i2: '', r3: 'ר', r4: '', s: 'ִית' }, translit: 'иври́т', meaning: 'иврит (язык)', model: 'Суффикс языков -ִית', note: 'Суффикс -ִית (-ит) является стандартным показателем названий языков.' },
                    { id: 'maavar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מעבר', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'маава́р', meaning: 'переход, переезд', model: 'Мишкаль מַקְטָל', note: 'Приставка места/действия מַ-.' },
                    { id: 'haavara', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'העברה', nikkudParts: { p: 'הַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'хаавара́', meaning: 'перевод (денег/данных), передача', model: 'Мишкаль הַקְטָלָה (Хифиль)', note: 'Приставка הַ- + окончание -ָה (от לְהַעֲבִיר — переводить/передавать).' },
                    { id: 'lehaavir', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להעביר', nikkudParts: { p: 'לְהַ', r1: 'עֲ', i1: '', r2: 'בִ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'лехаави́р', meaning: 'переводить, передавать (инф.)', model: 'Инфинитив Хифиль (לְהַ-)', note: 'Составная приставка לה- + вставка י.' },
                    { id: 'avera', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עבירה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'בֵ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'авера́', meaning: 'правонарушение, проступок', model: 'Существительное קְטֵלָה', note: 'Корень + окончание -ָה.' }
                ]
            },
            {
                id: 'qwm', level: 2, gizra: 'Пустой корень (ע״ו)', letters: ['ק', 'ו', 'ם'], display: 'ק-ו-ם',
                meaning: 'Вставать, существовать, место', category: 'action',
                words: [
                    { id: 'kam', prefix: '', infix1: '', infix2: '', suffix: '', dropped2: true, scheme: 'paal_past', plain: 'קם', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: '', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'кам', meaning: 'он встал / встаёт', model: 'Пустой корень (ע״ו) — Пааль', note: 'В пустых корнях средняя ו в прошедшем и настоящем времени выпадает.' },
                    { id: 'lakum', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_inf', plain: 'לקום', nikkudParts: { p: 'לָ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'лаку́м', meaning: 'вставать (инфинитив)', model: 'Инфинитив пустого корня', note: 'Приставка לָ- + вставка וּ вместо выпавшей средней буквы.' },
                    { id: 'makom', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מקום', nikkudParts: { p: 'מָ', r1: 'ק', i1: '', r2: '', i2: 'וֹ', r3: 'ם', r4: '', s: '' }, translit: 'мако́м', meaning: 'место (букв. «где стоят»)', model: 'Мишкаль מָקוֹם (ע״ו)', note: 'Приставка места מָ- + вставка וֹ после выпавшей 2-й буквы корня.' },
                    { id: 'tkuma', prefix: 'ת', infix1: '', infix2: 'ו', suffix: 'ה', dropped2: true, scheme: 'ktiva', plain: 'תקומה', nikkudParts: { p: 'תְּ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'מָ', r4: '', s: 'ה' }, translit: 'ткума́', meaning: 'возрождение, становление', model: 'Мишкаль תְּקוּמָה', note: 'Приставка תְּ- + вставка וּ + окончание -ָה.' },
                    { id: 'yakum', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_fut', plain: 'יקום', nikkudParts: { p: 'יָ', r1: 'ק', i1: '', r2: '', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'яку́м', meaning: 'он встанет (буд. вр.)', model: 'Будущее время пустого корня (ע״ו)', note: 'Приставка יָ- + вставка וּ вместо выпавшей 2-й буквы.' },
                    { id: 'hakama', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped2: true, scheme: 'mikhtav', plain: 'הקמה', nikkudParts: { p: 'הֲ', r1: 'קָ', i1: '', r2: '', i2: '', r3: 'מָ', r4: '', s: 'ה' }, translit: 'хакама́', meaning: 'основание, создание, возведение', model: 'Имя действия Хифиль (ע״ו)', note: 'От глагола לְהָקִים (основать): приставка הֲ- + окончание -ָה.' },
                    { id: 'lehakim', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', dropped2: true, scheme: 'hifil', plain: 'להקים', nikkudParts: { p: 'לְהָ', r1: 'ק', i1: '', r2: '', i2: 'ִי', r3: 'ם', r4: '', s: '' }, translit: 'лехаки́м', meaning: 'основывать, создавать (инф.)', model: 'Инфинитив Хифиль (ע״ו)', note: 'Составная приставка לה- + вставка י после выпавшей средней ו.' }
                ]
            },

            // === УРОВЕНЬ 3: ПРОДВИНУТЫЙ ===
            {
                id: 'qdm', level: 3, letters: ['ק', 'ד', 'ם'], display: 'ק-ד-ם',
                meaning: 'Продвижение, прогресс, вперёд', category: 'nature',
                words: [
                    { id: 'kadam', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קדם', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'דַ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'када́м', meaning: 'предшествовал', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовая основа.' },
                    { id: 'hitkadem', prefix: 'הת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'התקדם', nikkudParts: { p: 'הִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'хиткаде́м', meaning: 'он продвинулся', model: 'Биньян Хитпаэль (Прош. вр.)', note: 'Приставка הת- выражает возвратное действие.' },
                    { id: 'lehitkadem', prefix: 'להת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להתקדם', nikkudParts: { p: 'לְהִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'лехиткаде́м', meaning: 'продвигаться, развиваться (инф.)', model: 'Инфинитив Хитпаэль (לְהִתְ-)', note: 'Составная приставка инфинитива возвратного биньяна להת-.' },
                    { id: 'mitkadem', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'מתקדם', nikkudParts: { p: 'מִתְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'миткаде́м', meaning: 'продвинутый / продвигается', model: 'Биньян Хитпаэль (Наст. вр.)', note: 'Приставка מת- (мит-) — маркер настоящего времени в Хитпаэль.' },
                    { id: 'hitkadmut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התקדמות', nikkudParts: { p: 'הִתְ', r1: 'קַ', i1: '', r2: 'דְּ', i2: '', r3: 'מ', r4: '', s: 'וּת' }, translit: 'хиткадму́т', meaning: 'прогресс, продвижение', model: 'Мишкаль הִתְקַטְּלוּת', note: 'Приставка הת- + окончание абстрактных понятий ות (-ут).' },
                    { id: 'kadima', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'megama', plain: 'קדימה', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'דִ', i2: 'י', r3: 'מָ', r4: '', s: 'ה' }, translit: 'кади́ма', meaning: 'вперёд!', model: 'Наречие направления (הֵא הַמְּגַמָּה)', note: 'Безударное окончание -ָה (ударение на предпоследний слог: кади́ма).' },
                    { id: 'mukdam', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מוקדם', nikkudParts: { p: 'מֻ', r1: 'קְ', i1: '', r2: 'דָּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'мукда́м', meaning: 'рано, ранний', model: 'Биньян Хуфаль (Наречие)', note: 'Приставка מ- перед корнем.' },
                    { id: 'kidum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'קידום', nikkudParts: { p: '', r1: 'קִ', i1: '', r2: 'דּ', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'киду́м', meaning: 'продвижение (по службе / SEO)', model: 'Мишкаль קִטּוּל (Пиэль)', note: 'Имя действия от биньяна Пиэль (לְקַדֵּם — продвигать).' },
                    { id: 'lekadem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לקדם', nikkudParts: { p: 'לְ', r1: 'קַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'лекаде́м', meaning: 'продвигать, приветствовать (инф.)', model: 'Инфинитив Пиэль', note: 'Приставка לְ- + корень.' }
                ]
            },
            {
                id: 'trgm', level: 3, gizra: '4-буквенный корень (מרובעים)', letters: ['ת', 'ר', 'ג', 'ם'], display: 'ת-ר-ג-ם',
                meaning: 'Перевод, переводчик, переводить', category: 'speech',
                words: [
                    { id: 'tirgem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'תרגם', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'тирге́м', meaning: 'он перевёл (на другой язык)', model: 'Биньян Пиэль (4-буквенный)', note: 'Четырёхбуквенные корни всегда спрягаются в биньянах Пиэль, Пуаль или Хитпаэль.' },
                    { id: 'letargem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לתרגם', nikkudParts: { p: 'לְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'летарге́м', meaning: 'переводить (инфинитив)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 согласные корня без вставок!' },
                    { id: 'metargem', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתרגם', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ם', s: '' }, translit: 'метарге́м', meaning: 'переводчик / переводит', model: 'Биньян Пиэль (Наст. вр. / Проф.)', note: 'Приставка מְ- (ме-) + 4 согласные корня.' },
                    { id: 'tirgum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תרגום', nikkudParts: { p: '', r1: 'תַּ', i1: '', r2: 'רְ', i2: '', r3: 'גּ', r4: 'וּם', s: '' }, translit: 'таргу́м', meaning: 'перевод (текст/результат)', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ (шурук) ставится между 3-й и 4-й согласными корня!' },
                    { id: 'meturgam', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתורגם', nikkudParts: { p: 'מְ', r1: 'ת', i1: 'וּ', r2: 'רְ', i2: '', r3: 'גָּ', r4: 'ם', s: '' }, translit: 'метурга́м', meaning: 'переведённый (страд. прич.)', model: 'Биньян Пуаль (4-букв.)', note: 'Приставка מְ- перед 4 согласными корня.' },
                    { id: 'metargemet', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'meruba_inf', plain: 'מתרגמת', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'רְ', i2: '', r3: 'גֶּ', r4: 'מֶ', s: 'ת' }, translit: 'метарге́мет', meaning: 'переводчица (ж.р.)', model: 'Пиэль ж.р. (4-букв.)', note: 'Приставка מְ- + 4 буквы корня + окончание ж.р. -ת.' }
                ]
            },
            {
                id: 'tlpn', level: 3, gizra: '4-буквенный корень (מרובעים)', letters: ['ט', 'ל', 'פ', 'ן'], display: 'ט-ל-פ-ן',
                meaning: 'Телефон, звонить по телефону', category: 'daily',
                words: [
                    { id: 'tilpen', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'טלפן', nikkudParts: { p: '', r1: 'טִ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'тильпе́н', meaning: 'он позвонил по телефону', model: 'Биньян Пиэль (4-буквенный)', note: 'Корень образован от заимствованного слова «телефон» (ט-ל-פ-ן).' },
                    { id: 'letalpen', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לטלפן', nikkudParts: { p: 'לְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'летальпе́н', meaning: 'звонить (инфинитив)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 буквы корня.' },
                    { id: 'metalpen', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מטלפן', nikkudParts: { p: 'מְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'метальпе́н', meaning: 'звонит (наст. вр.)', model: 'Биньян Пиэль (Наст. вр.)', note: 'Приставка מְ- + 4 буквы корня.' },
                    { id: 'telefon', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'טלפון', nikkudParts: { p: '', r1: 'טֶ', i1: '', r2: 'לֶ', i2: '', r3: 'פ', r4: 'וֹן', s: '' }, translit: 'те́лефон', meaning: 'телефон', model: 'Базовое сущ. (4-букв.)', note: 'Вставка וֹ между 3-й и 4-й согласными.' },
                    { id: 'yetalfen', prefix: 'י', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'יטלפן', nikkudParts: { p: 'יְ', r1: 'טַ', i1: '', r2: 'לְ', i2: '', r3: 'פֵּ', r4: 'ן', s: '' }, translit: 'йетальпе́н', meaning: 'он позвонит (буд. вр.)', model: 'Будущее время Пиэль (4-букв.)', note: 'Приставка יְ- + 4 согласные корня.' },
                    { id: 'telefonim', prefix: '', infix1: '', infix2: 'ו', suffix: 'ים', scheme: 'meruba_n', plain: 'טלפונים', nikkudParts: { p: '', r1: 'טֶ', i1: '', r2: 'לֶ', i2: '', r3: 'פ', r4: 'וֹנִ', s: 'ים' }, translit: 'телефо́ним', meaning: 'телефоны (мн.ч.)', model: 'Множественное число (4-букв.)', note: 'Вставка וֹ + окончание мн.ч. -ים.' }
                ]
            },
            {
                id: 'npl', level: 3, gizra: '1-я Нун (חפ״ן)', letters: ['נ', 'פ', 'ל'], display: 'נ-פ-ל',
                meaning: 'Падение, водопад, нападение', category: 'action',
                words: [
                    { id: 'nafal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נפל', nikkudParts: { p: '', r1: 'נָ', i1: '', r2: 'פַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'нафа́л', meaning: 'он упал', model: 'Биньян Пааль (Прош. вр.)', note: 'Без приставки 1-я буква נ не выпадает.' },
                    { id: 'nofel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'נופל', nikkudParts: { p: '', r1: 'נ', i1: 'וֹ', r2: 'פֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'нофе́ль', meaning: 'падает (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: '1-я буква נ на месте.' },
                    { id: 'yipol', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped1: true, scheme: 'paal_fut', plain: 'יפול', nikkudParts: { p: 'יִ', r1: '', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'йипо́ль', meaning: 'он упадёт (буд. вр.)', model: 'Будущее время корней 1-й Нун (חפ״ן)', note: 'Когда перед корневой נ встаёт приставка (יִ-), буква נ ассимилируется (выпадает)!' },
                    { id: 'mapal', prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מפל', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'פָּ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'мапа́ль', meaning: 'водопад', model: 'Мишкаль מַקְטָל (חפ״ן)', note: 'Приставка מַ- поглощает 1-ю букву נ: получается מַפָּל.' },
                    { id: 'linpol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לנפול', nikkudParts: { p: 'לִ', r1: 'נְ', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'линпо́ль', meaning: 'падать, упасть (инфинитив)', model: 'Инфинитив Пааль (חפ״ן)', note: 'В инфинитиве корневая נ сохраняется на письме!' },
                    { id: 'nefila', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'נפילה', nikkudParts: { p: '', r1: 'נְ', i1: '', r2: 'פִ', i2: 'י', r3: 'לָ', r4: '', s: 'ה' }, translit: 'нефила́', meaning: 'падение, провал', model: 'Мишкаль קְטִילָה', note: 'Вставка י + окончание -ָה.' },
                    { id: 'hapala', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped1: true, scheme: 'mikhtav', plain: 'הפלה', nikkudParts: { p: 'הַ', r1: '', i1: '', r2: 'פָּ', i2: '', r3: 'לָ', r4: '', s: 'ה' }, translit: 'хапала́', meaning: 'свержение, сбрасывание', model: 'Мишкаль הַקְטָלָה (חפ״ן)', note: 'Приставка הַ- поглощает 1-ю букву נ.' }
                ]
            },
            {
                id: 'ash', level: 3, gizra: '3-я Хей (ל״ה)', letters: ['ע', 'ש', 'ה'], display: 'ע-ש-ה',
                meaning: 'Делать, действие, поступок, практический', category: 'action',
                words: [
                    { id: 'asa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עשה', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'שָׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'аса́', meaning: 'он сделал / делал', model: 'Биньян Пааль (Прош. вр. ל״ה)', note: 'В прошедшем времени 3-я буква ה остаётся.' },
                    { id: 'laasot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לעשות', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'שׂ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'лаасо́т', meaning: 'делать, сделать (инфинитив)', model: 'Инфинитив корней 3-й Хей (ל״ה)', note: 'В инфинитиве 3-я буква ה выпадает и заменяется на окончание -וֹת!' },
                    { id: 'maase', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מעשה', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'שֶׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'маасэ́', meaning: 'поступок, деяние, дело', model: 'Мишкаль מַקְטֶה (ל״ה)', note: 'Приставка מַ- + сохранившаяся 3-я буква ה.' },
                    { id: 'maasi', prefix: 'מ', infix1: '', infix2: '', suffix: 'י', dropped3: true, scheme: 'ma_a_i', plain: 'מעשי', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: '', r3: '', r4: '', s: 'י' }, translit: 'мааси́', meaning: 'практический, деловой', model: 'Прилагательное с суффиксом -ִי', note: 'При добавлении суффикса -ִי третья буква ה выпадает.' },
                    { id: 'ose', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עושה', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'שֶׂ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'осэ́', meaning: 'делает (наст. вр., м.р.)', model: 'Биньян Пааль (Наст. вр. ל״ה)', note: 'Вставка ו после 1-й буквы корня.' },
                    { id: 'asiya', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'עשייה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'асия́', meaning: 'деятельность, созидание', model: 'Мишкаль קְטִילָה (ל״ה)', note: 'Вставка י + окончание -ָה при выпадении 3-й ה.' },
                    { id: 'taasiya', prefix: 'ת', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'תעשייה', nikkudParts: { p: 'תַּ', r1: 'עֲ', i1: '', r2: 'שִׂ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'таасия́', meaning: 'промышленность, индустрия', model: 'Мишкаль תַּקְטִילָה', note: 'Приставка תַ- + вставка י + окончание -ָה.' }
                ]
            },

            // === УРОВЕНЬ 4: МАСТЕР ===
            {
                id: 'mkhshv', level: 4, gizra: '4-буквенный корень (מרובעים)', letters: ['מ', 'ח', 'ש', 'ב'], display: 'מ-ח-ש-ב',
                meaning: 'Компьютеризация, автоматизация', category: 'speech',
                words: [
                    { id: 'mikhshuv', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'מחשוב', nikkudParts: { p: '', r1: 'מִ', i1: '', r2: 'חְ', i2: '', r3: 'שׁ', r4: 'וּב', s: '' }, translit: 'михшу́в', meaning: 'компьютеризация, IT-оснащение', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вторичный 4-буквенный корень מ-ח-ש-ב создан из слова מַחְשֵׁב (компьютер)!' },
                    { id: 'lemakhshev', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'למחשב', nikkudParts: { p: 'לְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שֵׁ', r4: 'ב', s: '' }, translit: 'лемахше́в', meaning: 'компьютеризировать (инф.)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 буквы вторичного корня מ-ח-ש-ב.' },
                    { id: 'memukhashav', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ממוחשב', nikkudParts: { p: 'מְ', r1: 'מ', i1: 'וּ', r2: 'חְ', i2: '', r3: 'שָׁ', r4: 'ב', s: '' }, translit: 'мемухша́в', meaning: 'компьютеризированный', model: 'Биньян Пуаль (4-букв.)', note: 'Приставка מְ- перед 4-буквенным корнем.' },
                    { id: 'memakhshev', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ממחשב', nikkudParts: { p: 'מְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שֵׁ', r4: 'ב', s: '' }, translit: 'мемахше́в', meaning: 'компьютеризирует (наст. вр.)', model: 'Биньян Пиэль (4-букв.)', note: 'Приставка מְ- + 4 согласные корня.' },
                    { id: 'hitmakhshevut', prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', scheme: 'hitpael', plain: 'התמחשבות', nikkudParts: { p: 'הִתְ', r1: 'מַ', i1: '', r2: 'חְ', i2: '', r3: 'שְׁב', r4: '', s: 'וּת' }, translit: 'хитмахшеву́т', meaning: 'переход на цифровые технологии', model: 'Мишкаль הִתְקַטְּלוּת (4-букв.)', note: 'Приставка הת- + окончание -ות.' }
                ]
            },
            {
                id: 'shmsh', level: 4, gizra: 'Метатеза шипящих (הת + ש → השת)', letters: ['ש', 'מ', 'ש'], display: 'ש-מ-ש',
                meaning: 'Использование, служба, солнце', category: 'action',
                words: [
                    { id: 'hishtamesh', prefix: 'הת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'השתמש', nikkudParts: { p: 'הִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'хиштаме́ш', meaning: 'он использовал', model: 'Хитпаэль с метатезой (הִשְׁתַּ-)', note: 'Приставка הת + корневая ש меняют буквы местами: הִתְשַׁמֵּשׁ → הִשְׁתַּמֵּשׁ!' },
                    { id: 'lehishtamesh', prefix: 'להת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להשתמש', nikkudParts: { p: 'לְהִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'лехиштаме́ш', meaning: 'использовать (инфинитив)', model: 'Инфинитив Хитпаэль (метатеза)', note: 'Приставка להת + корневая ש дают לְהִשְׁתַּ-.' },
                    { id: 'mishtamesh', prefix: 'מת', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'משתמש', nikkudParts: { p: 'מִשְׁתַּ', r1: '', i1: '', r2: 'מֵּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'миштаме́ш', meaning: 'пользователь / использует', model: 'Хитпаэль (Наст. вр. / Сущ.)', note: 'Обозначает «пользователь» в IT.' },
                    { id: 'shimushi', prefix: '', infix1: '', infix2: 'ו', suffix: 'י', scheme: 'ma_a_i', plain: 'שימושי', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'שׁ', r4: '', s: 'ִי' }, translit: 'шимуши́', meaning: 'полезный, прикладной', model: 'Прилагательное с суффиксом -ִי', note: 'Вставка ו + суффикс прилагательного -ִי.' },
                    { id: 'shimush', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שימוש', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'מּ', i2: 'וּ', r3: 'שׁ', r4: '', s: '' }, translit: 'шиму́ш', meaning: 'использование, применение', model: 'Мишкаль קִטּוּל (Пиэль)', note: 'Имя действия от биньяна Пиэль.' },
                    { id: 'shamash', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמש', nikkudParts: { p: '', r1: 'שַׁ', i1: '', r2: 'מָּ', i2: '', r3: 'שׁ', r4: '', s: '' }, translit: 'шама́ш', meaning: 'служитель (в синагоге) / солнце (ше́меш)', model: 'Существительное קַטָּל', note: 'Чистый корень без приставок.' }
                ]
            },
            {
                id: 'bwa', level: 4, gizra: 'Пустой + 3-я Алеф (ע״ו + ל״א)', letters: ['ב', 'ו', 'א'], display: 'ב-ו-א',
                meaning: 'Приходить, входить, прибытие', category: 'action',
                words: [
                    { id: 'ba', prefix: '', infix1: '', infix2: '', suffix: '', dropped2: true, scheme: 'paal_past', plain: 'בא', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: '', i2: '', r3: 'א', r4: '', s: '' }, translit: 'ба', meaning: 'он пришёл / приходит', model: 'Пустой корень (ע״ו) — Пааль', note: 'Средняя корневая ו выпадает, оставляя две буквы: בָּא.' },
                    { id: 'lavo', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_inf', plain: 'לבוא', nikkudParts: { p: 'לָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'лаво́', meaning: 'приходить, прийти (инфинитив)', model: 'Инфинитив пустого корня', note: 'Приставка לָ- + вставка וֹ после выпавшей средней буквы.' },
                    { id: 'mavo', prefix: 'מ', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'mikhtav', plain: 'מבוא', nikkudParts: { p: 'מָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'маво́', meaning: 'введение, предисловие, вход', model: 'Мишкаль מָקוֹם (ע״ו)', note: 'Приставка מָ- + огласовка וֹ.' },
                    { id: 'yavo', prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped2: true, scheme: 'paal_fut', plain: 'יבוא', nikkudParts: { p: 'יָ', r1: 'ב', i1: '', r2: '', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'яво́', meaning: 'он придёт (буд. вр.)', model: 'Будущее время пустого корня (ע״ו)', note: 'Приставка יָ- + вставка וֹ.' },
                    { id: 'havaa', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', dropped2: true, scheme: 'mikhtav', plain: 'הבאה', nikkudParts: { p: 'הֲ', r1: 'בָ', i1: '', r2: '', i2: '', r3: 'אָ', r4: '', s: 'ה' }, translit: 'хаваа́', meaning: 'доставка, привоз, приведение', model: 'Имя действия Хифиль (ע״ו)', note: 'От глагола לְהָבִיא (приносить/привозить).' },
                    { id: 'lehavi', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', dropped2: true, scheme: 'hifil', plain: 'להביא', nikkudParts: { p: 'לְהָ', r1: 'ב', i1: '', r2: '', i2: 'ִי', r3: 'א', r4: '', s: '' }, translit: 'лехави́', meaning: 'приносить, привозить (инф.)', model: 'Инфинитив Хифиль (ע״ו)', note: 'Составная приставка לה- + вставка י.' }
                ]
            },
            // === ДОПОЛНИТЕЛЬНЫЕ ДЕТАЛЬНЫЕ КОРНИ (УРОВНИ 1–4) ===
            {
                id: 'dbr', level: 1, letters: ['ד', 'ב', 'ר'], display: 'ד-ב-ר',
                meaning: 'Речь, слово, вещь, разговор', category: 'speech',
                words: [
                    { id: 'davar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'דבר', nikkudParts: { p: '', r1: 'דָּ', i1: '', r2: 'בָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'дава́р', meaning: 'вещь, слово, дело', model: 'Существительное קָטָל', note: 'Чистый трёхбуквенный корень.' },
                    { id: 'ledaber', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לדבר', nikkudParts: { p: 'לְ', r1: 'דַ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ледабе́р', meaning: 'говорить, разговаривать (инф.)', model: 'Инфинитив Пиэль', note: 'Приставка לְ- + корень.' },
                    { id: 'medaber', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מדבר', nikkudParts: { p: 'מְ', r1: 'דַ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'медабе́р', meaning: 'говорит (наст. вр.) / пустыня (мидба́р)', model: 'Биньян Пиэль (Наст. вр.)', note: 'Приставка מְ- перед корнем.' },
                    { id: 'dibur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'דיבור', nikkudParts: { p: '', r1: 'דִּ', i1: '', r2: 'בּ', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'дибу́р', meaning: 'речь, говорение', model: 'Мишкаль קִטּוּל (Пиэль)', note: 'Имя действия от биньяна Пиэль.' },
                    { id: 'dvarim', prefix: '', infix1: '', infix2: '', suffix: 'ים', scheme: 'paal_past', plain: 'דברים', nikkudParts: { p: '', r1: 'דְּ', i1: '', r2: 'בָ', i2: '', r3: 'רִ', r4: '', s: 'ים' }, translit: 'двари́м', meaning: 'вещи, слова (мн.ч.)', model: 'Множественное число -ים', note: 'Окончание -ים.' }
                ]
            },
            {
                id: 'hlk', level: 1, letters: ['ה', 'ל', 'ך'], display: 'ה-ל-ך',
                meaning: 'Ходьба, движение, процесс', category: 'action',
                words: [
                    { id: 'halakh', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'הלך', nikkudParts: { p: '', r1: 'הָ', i1: '', r2: 'לַ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'хала́х', meaning: 'он шёл / ушёл', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовая форма глагола.' },
                    { id: 'holekh', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'הולך', nikkudParts: { p: '', r1: 'ה', i1: 'וֹ', r2: 'לֵ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'холе́х', meaning: 'идёт (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы корня.' },
                    { id: 'lalekhet', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'ללכת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'לֶ', i2: '', r3: 'כֶ', r4: '', s: 'ת' }, translit: 'лале́хет', meaning: 'идти, ходить (инфинитив)', model: 'Инфинитив с выпадением 1-й ה', note: 'У корня ה-ל-ך в инфинитиве 1-я буква ה выпадает и добавляется окончание -ת!' },
                    { id: 'halikha', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'הליכה', nikkudParts: { p: '', r1: 'הֲ', i1: '', r2: 'לִ', i2: 'י', r3: 'כָ', r4: '', s: 'ה' }, translit: 'халиха́', meaning: 'ходьба, прогулка пешком', model: 'Мишкаль קְטִילָה', note: 'Имя действия.' },
                    { id: 'mahalakh', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מהלך', nikkudParts: { p: 'מַ', r1: 'הֲ', i1: '', r2: 'לָ', i2: '', r3: 'ךְ', r4: '', s: '' }, translit: 'махала́х', meaning: 'ход, шаг, течение процесса', model: 'Мишкаль מַקְטָל', note: 'Приставка מַ-.' }
                ]
            },
            {
                id: 'avd', level: 2, letters: ['ע', 'ב', 'ד'], display: 'ע-ב-ד',
                meaning: 'Работа, труд, лаборатория, факт', category: 'daily',
                words: [
                    { id: 'avad', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עבד', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'בַ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'ава́д', meaning: 'он работал', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
                    { id: 'oved', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עובד', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'בֵ', i2: '', r3: 'ד', r4: '', s: '' }, translit: 'ове́д', meaning: 'работает / работник, сотрудник', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
                    { id: 'laavod', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעבוד', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'ד', r4: '', s: '' }, translit: 'лааво́д', meaning: 'работать (инфинитив)', model: 'Инфинитив (Пааль)', note: 'Приставка לַ- + огласовка ו.' },
                    { id: 'avoda', prefix: '', infix1: '', infix2: 'ו', suffix: 'ה', scheme: 'ktiva', plain: 'עבודה', nikkudParts: { p: '', r1: 'עֲ', i1: '', r2: 'ב', i2: 'וֹ', r3: 'דָ', r4: '', s: 'ה' }, translit: 'авода́', meaning: 'работа, труд', model: 'Мишкаль קְטוֹלָה', note: 'Вставка ו + окончание женского рода -ָה.' },
                    { id: 'maabada', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'מעבדה', nikkudParts: { p: 'מַ', r1: 'עֲ', i1: '', r2: 'בָ', i2: '', r3: 'דָ', r4: '', s: 'ה' }, translit: 'маабада́', meaning: 'лаборатория', model: 'Мишкаль מַקְטָלָה (Место)', note: 'Приставка места מַ- + окончание -ָה.' },
                    { id: 'uvda', prefix: '', infix1: 'ו', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עובדה', nikkudParts: { p: '', r1: 'ע', i1: 'וּ', r2: 'בְ', i2: '', r3: 'דָּ', r4: '', s: 'ה' }, translit: 'увда́', meaning: 'факт', model: 'Существительное קֻטְלָה', note: 'Вставка וּ + окончание -ָה.' }
                ]
            },
            {
                id: 'shpt', level: 2, letters: ['ש', 'פ', 'ט'], display: 'ש-פ-ט',
                meaning: 'Суд, судья, предложение (грамматика)', category: 'speech',
                words: [
                    { id: 'shafat', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שפט', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'פַ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'шафа́т', meaning: 'он судил', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовый глагол.' },
                    { id: 'shofet', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שופט', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'פֵ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'шофе́т', meaning: 'судья / судит', model: 'Биньян Пааль (Наст. вр. / Проф.)', note: 'Модель настоящего времени обозначает судью.' },
                    { id: 'lishpot', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשפוט', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'פּ', i2: 'וֹ', r3: 'ט', r4: '', s: '' }, translit: 'лишпо́т', meaning: 'судить (инфинитив)', model: 'Инфинитив (Пааль)', note: 'Приставка לִ- + вставка ו.' },
                    { id: 'mishpat', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'משפט', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'פָּ', i2: '', r3: 'ט', r4: '', s: '' }, translit: 'мишпа́т', meaning: 'судебный процесс / предложение (фраза)', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- + корень.' },
                    { id: 'mishpati', prefix: 'מ', infix1: '', infix2: '', suffix: 'י', scheme: 'ma_a_i', plain: 'משפטי', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'פָּ', i2: '', r3: 'טִ', r4: '', s: 'י' }, translit: 'мишпати́', meaning: 'юридический, правовой', model: 'Прилагательное с суффиксом -ִי', note: 'Приставка מִ- + суффикс относительного прилагательного -ִי.' }
                ]
            },
            {
                id: 'sbr', level: 3, letters: ['ס', 'ב', 'ר'], display: 'ס-ב-ר',
                meaning: 'Объяснение, мнение, вероятность', category: 'speech',
                words: [
                    { id: 'hisbir', prefix: 'ה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'הסביר', nikkudParts: { p: 'הִ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'хисби́р', meaning: 'он объяснил', model: 'Биньян Хифиль (Прош. вр.)', note: 'Приставка הִ- + вставка י после 2-й буквы корня — фирменный знак Хифиль.' },
                    { id: 'lehasbir', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להסביר', nikkudParts: { p: 'לְהַ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'лехасби́р', meaning: 'объяснять (инфинитив)', model: 'Инфинитив Хифиль (לְהַ-)', note: 'Составная приставка инфинитива Хифиль לה- + вставка י.' },
                    { id: 'masbir', prefix: 'מ', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'מסביר', nikkudParts: { p: 'מַ', r1: 'סְ', i1: '', r2: 'בִּ', i2: 'י', r3: 'ר', r4: '', s: '' }, translit: 'масби́р', meaning: 'объясняет (наст. вр.)', model: 'Биньян Хифиль (Наст. вр.)', note: 'Приставка מַ- + вставка י.' },
                    { id: 'hesber', prefix: 'ה', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'הסבר', nikkudParts: { p: 'הֶ', r1: 'סְ', i1: '', r2: 'בֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'хесбе́р', meaning: 'объяснение, разъяснение', model: 'Мишкаль הֶקְטֵל (Хифиль)', note: 'Приставка הֶ- без вставки י образует существительное от Хифиль.' },
                    { id: 'svara', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'סברה', nikkudParts: { p: '', r1: 'סְ', i1: '', r2: 'בָ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'свара́', meaning: 'гипотеза, мнение, предположение', model: 'Существительное קְטָלָה', note: 'Корень + окончание -ָה.' }
                ]
            },
            {
                id: 'kns', level: 3, letters: ['כ', 'נ', 'ס'], display: 'כ-נ-ס',
                meaning: 'Вход, собрание, съезд, введение', category: 'action',
                words: [
                    { id: 'nikhnas', prefix: 'נ', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נכנס', nikkudParts: { p: 'נִ', r1: 'כְ', i1: '', r2: 'נַ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'нихна́с', meaning: 'он вошёл / входит', model: 'Биньян Нифаль (Прош./Наст.)', note: 'Приставка נִ- — главный маркер биньяна Нифаль.' },
                    { id: 'lehikanes', prefix: 'להי', infix1: '', infix2: '', suffix: '', scheme: 'hitpael', plain: 'להיכנס', nikkudParts: { p: 'לְהִי', r1: 'כָּ', i1: '', r2: 'נֵ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'лехикане́с', meaning: 'входить, зайти (инфинитив)', model: 'Инфинитив Нифаль (לְהִי-)', note: 'Составная приставка инфинитива Нифаль להי-.' },
                    { id: 'knisa', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'כניסה', nikkudParts: { p: '', r1: 'כְּ', i1: '', r2: 'נִ', i2: 'י', r3: 'סָ', r4: '', s: 'ה' }, translit: 'книса́', meaning: 'вход, подъезд', model: 'Мишкаль קְטִילָה', note: 'Вставка י + окончание -ָה.' },
                    { id: 'kenes', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'כנס', nikkudParts: { p: '', r1: 'כֶּ', i1: '', r2: 'נֶ', i2: '', r3: 'ס', r4: '', s: '' }, translit: 'ке́нес', meaning: 'съезд, конференция, конгресс', model: 'Сеголатное сущ. קֶטֶל', note: 'Чистый корень.' },
                    { id: 'hakhnasa', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'הכנסה', nikkudParts: { p: 'הַ', r1: 'כְ', i1: '', r2: 'נָ', i2: '', r3: 'סָ', r4: '', s: 'ה' }, translit: 'хахнаса́', meaning: 'доход, выручка, ввод', model: 'Мишкаль הַקְטָלָה (Хифиль)', note: 'Приставка הַ- + окончание -ָה.' }
                ]
            },
            {
                id: 'prsm', level: 3, gizra: '4-буквенный корень (מרובעים)', letters: ['פ', 'ר', 'ס', 'ם'], display: 'פ-ר-ס-ם',
                meaning: 'Публикация, реклама, известность', category: 'speech',
                words: [
                    { id: 'pirsem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'פרסם', nikkudParts: { p: '', r1: 'פִּ', i1: '', r2: 'רְ', i2: '', r3: 'סֵ', r4: 'ם', s: '' }, translit: 'пирсе́м', meaning: 'он опубликовал / прорекламировал', model: 'Биньян Пиэль (4-букв.)', note: '4-буквенный корень.' },
                    { id: 'lefarsem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לפרסם', nikkudParts: { p: 'לְ', r1: 'פַ', i1: '', r2: 'רְ', i2: '', r3: 'סֵ', r4: 'ם', s: '' }, translit: 'лефарсе́м', meaning: 'публиковать, рекламировать (инф.)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 согласные корня.' },
                    { id: 'pirsum', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'פרסום', nikkudParts: { p: '', r1: 'פִּ', i1: '', r2: 'רְ', i2: '', r3: 'ס', r4: 'וּם', s: '' }, translit: 'пирсу́м', meaning: 'реклама, публикация', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ между 3-й и 4-й согласными.' },
                    { id: 'mefursam', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_n', plain: 'מפורסם', nikkudParts: { p: 'מְ', r1: 'פ', i1: 'וּ', r2: 'רְ', i2: '', r3: 'סָ', r4: 'ם', s: '' }, translit: 'мефурса́м', meaning: 'знаменитый, известный', model: 'Биньян Пуаль (4-букв.)', note: 'Приставка מְ- + вставка ו + 4 буквы корня.' }
                ]
            },
            {
                id: 'tslkh', level: 3, letters: ['צ', 'ל', 'ח'], display: 'צ-ל-ח',
                meaning: 'Успех, удача, преуспевать', category: 'daily',
                words: [
                    { id: 'hitsliakh', prefix: 'ה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'הצליח', nikkudParts: { p: 'הִ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'хицли́ах', meaning: 'он преуспел / смог', model: 'Биньян Хифиль (Прош. вр.)', note: 'Приставка הִ- + вставка י.' },
                    { id: 'lehatsliakh', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להצליח', nikkudParts: { p: 'לְהַ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'лехацли́ах', meaning: 'преуспеть, добиться успеха (инф.)', model: 'Инфинитив Хифиль', note: 'Составная приставка לה- + вставка י.' },
                    { id: 'matsliakh', prefix: 'מ', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'מצליח', nikkudParts: { p: 'מַ', r1: 'צְ', i1: '', r2: 'לִ', i2: 'י', r3: 'חַ', r4: '', s: '' }, translit: 'мацли́ах', meaning: 'успешный / преуспевает', model: 'Биньян Хифиль (Наст. вр.)', note: 'Приставка מַ- + вставка י.' },
                    { id: 'hatslakha', prefix: 'ה', infix1: '', infix2: '', suffix: 'ה', scheme: 'mikhtav', plain: 'הצלחה', nikkudParts: { p: 'הַ', r1: 'צְ', i1: '', r2: 'לָ', i2: '', r3: 'חָ', r4: '', s: 'ה' }, translit: 'хацлаха́', meaning: 'успех, удача', model: 'Мишкаль הַקְטָלָה (Хифиль)', note: 'Приставка הַ- + окончание -ָה.' }
                ]
            },
            {
                id: 'tkhn', level: 4, gizra: '4-буквенный корень (מרובעים)', letters: ['ת', 'כ', 'נ', 'ת'], display: 'ת-כ-נ-ת',
                meaning: 'Программирование, код, разработчик', category: 'speech',
                words: [
                    { id: 'tikhnet', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'תכנת', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'тихне́т', meaning: 'он программировал', model: 'Биньян Пиэль (4-букв.)', note: 'Вторичный 4-буквенный корень от слова תּוֹכְנִית (программа).' },
                    { id: 'letakhnet', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לתכנת', nikkudParts: { p: 'לְ', r1: 'תַ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'летахне́т', meaning: 'программировать (инфинитив)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 буквы корня.' },
                    { id: 'metakhnet', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מתכנת', nikkudParts: { p: 'מְ', r1: 'תַ', i1: '', r2: 'כְ', i2: '', r3: 'נֵ', r4: 'ת', s: '' }, translit: 'метахне́т', meaning: 'программист / программирует', model: 'Пиэль (Профессия, 4-букв.)', note: 'Приставка מְ- + 4 согласные корня.' },
                    { id: 'tikhnut', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תכנות', nikkudParts: { p: '', r1: 'תִּ', i1: '', r2: 'כְ', i2: '', r3: 'נ', r4: 'וּת', s: '' }, translit: 'тихну́т', meaning: 'программирование (процесс)', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ между 3-й и 4-й согласными.' }
                ]
            },
            {
                id: 'ntn', level: 4, gizra: '1-я Нун + 3-я Нун (חפ״ן)', letters: ['נ', 'ת', 'ן'], display: 'נ-ת-ן',
                meaning: 'Дарение, подарок, данные, передача', category: 'action',
                words: [
                    { id: 'natan', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'נתן', nikkudParts: { p: '', r1: 'נָ', i1: '', r2: 'תַ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'ната́н', meaning: 'он дал / подарил', model: 'Биньян Пааль (Прош. вр.)', note: 'Все три буквы на месте.' },
                    { id: 'noten', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'נותן', nikkudParts: { p: '', r1: 'נ', i1: 'וֹ', r2: 'תֵ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'ноте́н', meaning: 'даёт (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
                    { id: 'yiten', prefix: 'י', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'paal_fut', plain: 'יתן', nikkudParts: { p: 'יִ', r1: '', i1: '', r2: 'תֵּ', i2: '', r3: 'ן', r4: '', s: '' }, translit: 'йите́н', meaning: 'он даст (буд. вр.)', model: 'Будущее время 1-й Нун (חפ״ן)', note: 'Приставка יִ- поглощает первую букву נ!' },
                    { id: 'matana', prefix: 'מ', infix1: '', infix2: '', suffix: 'ה', dropped1: true, scheme: 'mikhtav', plain: 'מתנה', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'תָּ', i2: '', r3: 'נָ', r4: '', s: 'ה' }, translit: 'матана́', meaning: 'подарок', model: 'Мишкаль מַקְטָלָה (חפ״ן)', note: 'Приставка מַ- поглощает 1-ю букву נ + окончание -ָה.' },
                    { id: 'netina', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'נתינה', nikkudParts: { p: '', r1: 'נְ', i1: '', r2: 'תִ', i2: 'י', r3: 'נָ', r4: '', s: 'ה' }, translit: 'нетина́', meaning: 'отдача, дарение', model: 'Мишкаль קְטִילָה', note: 'Вставка י + окончание -ָה.' }
                ]
            },

            // === ДОПОЛНИТЕЛЬНАЯ БАЗА: ЕЩЁ 20 ПОДРОБНО РАЗОБРАННЫХ КОРНЕЙ ===

    // === 1. ק-ר-א (Читать, звать, призывать) — 6 слов ===
    {
        id: 'qra', level: 1, gizra: '3-я Алеф (ל״א)', letters: ['ק', 'ר', 'א'], display: 'ק-ר-א',
        meaning: 'Чтение, призыв, чтение вслух', category: 'speech',
        words: [
            { id: 'kara', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קרא', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'רָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'кара́', meaning: 'он читал / позвал', model: 'Биньян Пааль (Прош. вр., ל״א)', note: 'Немая 3-я буква א сохраняется на письме.' },
            { id: 'kore', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'קורא', nikkudParts: { p: '', r1: 'ק', i1: 'וֹ', r2: 'רֵ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'корэ́', meaning: 'читает / читатель', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы корня.' },
            { id: 'likro', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לקרוא', nikkudParts: { p: 'לִ', r1: 'קְ', i1: '', r2: 'ר', i2: 'וֹ', r3: 'א', r4: '', s: '' }, translit: 'ликро́', meaning: 'читать, звать (инфинитив)', model: 'Инфинитив Пааль (ל״א)', note: 'Приставка לִ- + вставка ו перед финальной א.' },
            { id: 'kria', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'קריאה', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'רִ', i2: 'י', r3: 'אָ', r4: '', s: 'ה' }, translit: 'криа́', meaning: 'чтение, призыв, возглас', model: 'Мишкаль קְטִילָה', note: 'Имя действия: вставка י + окончание -ָה.' },
            { id: 'mikra', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מקרא', nikkudParts: { p: 'מִ', r1: 'קְ', i1: '', r2: 'רָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'микра́', meaning: 'Писание (Танах), хрестоматия', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- + корень.' },
            { id: 'karui', prefix: '', infix1: '', infix2: 'ו', suffix: 'י', dropped3: true, scheme: 'katuv', plain: 'קרוי', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'ר', i2: 'וּ', r3: '', r4: '', s: 'י' }, translit: 'кару́й', meaning: 'названный (в честь кого-то)', model: 'Пауль (Страд. причастие)', note: 'Вставка וּ + финальный йод.' }
        ]
    },

    // === 2. ש-מ-ע (Слышать, слушать, слух) — 5 слов ===
    {
        id: 'shma', level: 1, gizra: '3-я гортанная (ל״ע)', letters: ['ש', 'מ', 'ע'], display: 'ש-מ-ע',
        meaning: 'Слух, слушание, послушание', category: 'speech',
        words: [
            { id: 'shama', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שמע', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'מַ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'шама́', meaning: 'он слышал / услышал', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый трёхбуквенный корень.' },
            { id: 'shomea', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שומע', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'עַ', r4: '', s: '' }, translit: 'шоме́а', meaning: 'слышит / слушатель', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы корня.' },
            { id: 'lishmoa', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשמוע', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וֹ', r3: 'עַ', r4: '', s: '' }, translit: 'лишмо́а', meaning: 'слышать, слушать (инфинитив)', model: 'Инфинитив Пааль', note: 'Приставка לִ- + вставка ו.' },
            { id: 'shmua', prefix: '', infix1: '', infix2: 'ו', suffix: 'ה', scheme: 'ktiva', plain: 'שמועה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'מ', i2: 'וּ', r3: 'עָ', r4: '', s: 'ה' }, translit: 'шмуа́', meaning: 'слух, молва, весть', model: 'Мишкаль קְטוּלָה', note: 'Вставка וּ + окончание женского рода -ָה.' },
            { id: 'mishmaat', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'משמעת', nikkudParts: { p: 'מִ', r1: 'שְׁ', i1: '', r2: 'מַ', i2: '', r3: 'עַ', r4: '', s: 'ת' }, translit: 'мишма́ат', meaning: 'дисциплина, послушание', model: 'Мишкаль מִקְטַלַת', note: 'Приставка מִ- + окончание -ת.' }
        ]
    },

    // === 3. א-מ-ר (Сказать, высказывание, статья) — 5 слов ===
    {
        id: 'amr', level: 1, gizra: '1-я Алеф (פ״א)', letters: ['א', 'מ', 'ר'], display: 'א-מ-ר',
        meaning: 'Речь, высказывание, статья', category: 'speech',
        words: [
            { id: 'amar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'אמר', nikkudParts: { p: '', r1: 'אָ', i1: '', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'ама́р', meaning: 'он сказал', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовая форма глагола.' },
            { id: 'omer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'אומר', nikkudParts: { p: '', r1: 'א', i1: 'וֹ', r2: 'מֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'оме́р', meaning: 'говорит (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'lomar', prefix: 'ל', infix1: 'ו', infix2: '', suffix: '', dropped1: true, scheme: 'paal_inf', plain: 'לומר', nikkudParts: { p: 'ל', r1: '', i1: 'וֹ', r2: 'מַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'лома́р', meaning: 'сказать (инфинитив)', model: 'Особый инфинитив (לֹאמַר / לוֹמַר)', note: 'На современном письме корневая א часто опускается после ל.' },
            { id: 'amira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'אמירה', nikkudParts: { p: '', r1: 'אֲ', i1: '', r2: 'מִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'амира́', meaning: 'высказывание, заявление', model: 'Мишкаль קְטִילָה', note: 'Имя действия с вставкой י и окончанием -ָה.' },
            { id: 'maamar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מאמר', nikkudParts: { p: 'מַ', r1: 'אֲ', i1: '', r2: 'מָ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'маама́р', meaning: 'статья, очерк, трактат', model: 'Мишкаль מַקְטָל', note: 'Приставка מַ- превращает действие речи в текст-статью.' }
        ]
    },

    // === 4. ש-א-ל (Спрашивать, вопрос, опросник) — 5 слов ===
    {
        id: 'shal', level: 1, letters: ['ש', 'א', 'ל'], display: 'ש-א-ל',
        meaning: 'Вопрос, просьба, анкета', category: 'speech',
        words: [
            { id: 'shaal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שאל', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'אַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'шаа́ль', meaning: 'он спросил', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'shoel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'שואל', nikkudParts: { p: '', r1: 'שׁ', i1: 'וֹ', r2: 'אֵ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'шоэ́ль', meaning: 'спрашивает (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'lishol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לשאול', nikkudParts: { p: 'לִ', r1: 'שְׁ', i1: '', r2: 'א', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'лиш’о́ль', meaning: 'спрашивать (инфинитив)', model: 'Инфинитив Пааль', note: 'Приставка לִ- + огласовка ו.' },
            { id: 'sheela', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'שאלה', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'אֵ', i2: '', r3: 'לָ', r4: '', s: 'ה' }, translit: 'шеэла́', meaning: 'вопрос', model: 'Существительное קְטֵלָה', note: 'Корень + окончание женского рода -ָה.' },
            { id: 'sheelon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'שאלון', nikkudParts: { p: '', r1: 'שְׁ', i1: '', r2: 'אֵ', i2: '', r3: 'ל', r4: '', s: 'וֹן' }, translit: 'шеэло́н', meaning: 'анкета, опросник, бланк теста', model: 'Суффикс -וֹן', note: 'Корень + продуктивный суффикс -וֹן (-он).' }
        ]
    },

    // === 5. ס-ג-ר (Закрывать, рамка, закрытый) — 5 слов ===
    {
        id: 'sgr', level: 1, letters: ['ס', 'ג', 'ר'], display: 'ס-ג-ר',
        meaning: 'Закрытие, затвор, рамка', category: 'action',
        words: [
            { id: 'sagar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'סגר', nikkudParts: { p: '', r1: 'סָ', i1: '', r2: 'גַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'сага́р', meaning: 'он закрыл', model: 'Биньян Пааль (Прош. вр.)', note: 'Базовый глагол.' },
            { id: 'soger', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'סוגר', nikkudParts: { p: '', r1: 'ס', i1: 'וֹ', r2: 'גֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'соге́р', meaning: 'закрывает (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'lisgor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לסגור', nikkudParts: { p: 'לִ', r1: 'סְ', i1: '', r2: 'גּ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'лисго́р', meaning: 'закрывать (инфинитив)', model: 'Инфинитив Пааль', note: 'Приставка לִ- + вставка ו.' },
            { id: 'sagur', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'סגור', nikkudParts: { p: '', r1: 'סָ', i1: '', r2: 'ג', i2: 'וּ', r3: 'ר', r4: '', s: '' }, translit: 'сагу́р', meaning: 'закрытый / закрыто', model: 'Пауль (Страд. причастие)', note: 'Антоним к פָּתוּחַ (открыто).' },
            { id: 'misgeret', prefix: 'מ', infix1: '', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'מסגרת', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'גֶּ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'мисге́рет', meaning: 'рамка, формат, система', model: 'Мишкаль מִקְטֶלֶת', note: 'Приставка מִ- + окончание -ת.' }
        ]
    },

    // === 6. ע-ז-ר (Помогать, помощь, помощник) — 5 слов ===
    {
        id: 'ezr', level: 1, letters: ['ע', 'ז', 'ר'], display: 'ע-ז-ר',
        meaning: 'Помощь, поддержка, содействие', category: 'daily',
        words: [
            { id: 'azar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עזר', nikkudParts: { p: '', r1: 'עָ', i1: '', r2: 'זַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'аза́р', meaning: 'он помог', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'ozer', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'עוזר', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'זֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'озе́р', meaning: 'помогает / помощник, ассистент', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'laazor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לעזור', nikkudParts: { p: 'לַ', r1: 'עֲ', i1: '', r2: 'ז', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'лаазо́р', meaning: 'помогать (инфинитив)', model: 'Инфинитив Пааль', note: 'Приставка לַ- + вставка ו.' },
            { id: 'ezra', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'עזרה', nikkudParts: { p: '', r1: 'עֶ', i1: '', r2: 'זְ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'эзра́', meaning: 'помощь (עֶזְרָה רִאשׁוֹנָה — первая помощь)', model: 'Существительное קֶטְלָה', note: 'Корень + окончание -ָה.' },
            { id: 'ozeret', prefix: '', infix1: 'ו', infix2: '', suffix: 'ת', scheme: 'ktovet', plain: 'עוזרת', nikkudParts: { p: '', r1: 'ע', i1: 'וֹ', r2: 'זֶ', i2: '', r3: 'רֶ', r4: '', s: 'ת' }, translit: 'озе́рет', meaning: 'помощница / домработница', model: 'Наст. вр. женского рода -ת', note: 'Вставка ו + окончание ж.р. -ת.' }
        ]
    },

    // === 7. ג-ד-ל (Расти, большой, рост) — 5 слов ===
    {
        id: 'gdl', level: 1, letters: ['ג', 'ד', 'ל'], display: 'ג-ד-ל',
        meaning: 'Рост, величина, увеличение', category: 'nature',
        words: [
            { id: 'gadal', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'גדל', nikkudParts: { p: '', r1: 'גָּ', i1: '', r2: 'דַ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'гада́ль', meaning: 'он вырос / рос', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'gadol', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'גדול', nikkudParts: { p: '', r1: 'גָּ', i1: '', r2: 'ד', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'гадо́ль', meaning: 'большой, великий', model: 'Прилагательное קָטוֹל', note: 'Вставка ו после 2-й буквы корня.' },
            { id: 'ligdol', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לגדול', nikkudParts: { p: 'לִ', r1: 'גְ', i1: '', r2: 'דּ', i2: 'וֹ', r3: 'ל', r4: '', s: '' }, translit: 'лигдо́ль', meaning: 'расти, вырасти (инфинитив)', model: 'Инфинитив Пааль', note: 'Приставка לִ- + вставка ו.' },
            { id: 'godel', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'גודל', nikkudParts: { p: '', r1: 'גּ', i1: 'וֹ', r2: 'דֶ', i2: '', r3: 'ל', r4: '', s: '' }, translit: 'го́дель', meaning: 'размер, величина', model: 'Сеголатное сущ. קֹטֶל', note: 'Вставка ו после 1-й буквы.' },
            { id: 'lehagdil', prefix: 'לה', infix1: '', infix2: 'י', suffix: '', scheme: 'hifil', plain: 'להגדיל', nikkudParts: { p: 'לְהַ', r1: 'גְ', i1: '', r2: 'דִּ', i2: 'י', r3: 'ל', r4: '', s: '' }, translit: 'лехагди́ль', meaning: 'увеличивать, масштабировать (инф.)', model: 'Инфинитив Хифиль (לְהַ-)', note: 'Составная приставка לה- + вставка י.' }
        ]
    },

    // === 8. ק-נ-ה (Покупать, покупка, покупатель) — 5 слов ===
    {
        id: 'qnh', level: 2, gizra: '3-я Хей (ל״ה)', letters: ['ק', 'נ', 'ה'], display: 'ק-נ-ה',
        meaning: 'Покупка, приобретение, шопинг', category: 'daily',
        words: [
            { id: 'kana', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'קנה', nikkudParts: { p: '', r1: 'קָ', i1: '', r2: 'נָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'кана́', meaning: 'он купил', model: 'Биньян Пааль (Прош. вр., ל״ה)', note: 'В прошедшем времени 3-я буква ה сохраняется.' },
            { id: 'kone', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'קונה', nikkudParts: { p: '', r1: 'ק', i1: 'וֹ', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'конэ́', meaning: 'покупает / покупатель', model: 'Биньян Пааль (Наст. вр., ל״ה)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'liknot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לקנות', nikkudParts: { p: 'לִ', r1: 'קְ', i1: '', r2: 'נ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'ликно́т', meaning: 'покупать, купить (инфинитив)', model: 'Инфинитив на -וֹת (ל״ה)', note: '3-я буква ה выпадает и заменяется окончанием -וֹת.' },
            { id: 'kniya', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped3: true, scheme: 'ktiva', plain: 'קנייה', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'נִ', i2: 'יּ', r3: '', r4: '', s: 'ָה' }, translit: 'кния́', meaning: 'покупка (ед.ч.)', model: 'Мишкаль קְטִילָה (ל״ה)', note: 'Вставка י + окончание -ָה после выпадения 3-й ה.' },
            { id: 'kniyot', prefix: '', infix1: '', infix2: 'י', suffix: 'ות', dropped3: true, scheme: 'ktiva', plain: 'קניות', nikkudParts: { p: '', r1: 'קְ', i1: '', r2: 'נִ', i2: 'יּ', r3: '', r4: '', s: 'וֹת' }, translit: 'книйо́т', meaning: 'покупки, шопинг (мн.ч.)', model: 'Множественное число ж.р. -וֹת', note: 'Окончание множественного числа -וֹת.' }
        ]
    },

    // === 9. מ-כ-ר (Продавать, продажа, знакомый) — 5 слов ===
    {
        id: 'mkr', level: 2, letters: ['מ', 'כ', 'ר'], display: 'מ-כ-ר',
        meaning: 'Продажа, торговля', category: 'daily',
        words: [
            { id: 'makhar', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'מכר', nikkudParts: { p: '', r1: 'מָ', i1: '', r2: 'כַ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'маха́р', meaning: 'он продал', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'mokher', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'מוכר', nikkudParts: { p: '', r1: 'מ', i1: 'וֹ', r2: 'כֵ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'мохе́р', meaning: 'продаёт / продавец', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'limkor', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'למכור', nikkudParts: { p: 'לִ', r1: 'מְ', i1: '', r2: 'כּ', i2: 'וֹ', r3: 'ר', r4: '', s: '' }, translit: 'лимко́р', meaning: 'продавать (инфинитив)', model: 'Инфинитив Пааль', note: 'Приставка לִ- + вставка ו.' },
            { id: 'mekhira', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'מכירה', nikkudParts: { p: '', r1: 'מְ', i1: '', r2: 'כִ', i2: 'י', r3: 'רָ', r4: '', s: 'ה' }, translit: 'мехира́', meaning: 'продажа, распродажа', model: 'Мишкаль קְטִילָה', note: 'Имя действия с вставкой י и окончанием -ָה.' },
            { id: 'mimkar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'ממכר', nikkudParts: { p: 'מִ', r1: 'מְ', i1: '', r2: 'כָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'мимка́р', meaning: 'продажа, товар на продажу', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- + корень מ-כ-ר. Не путать с מֻכָּר (знакомый) — это корень נ-כ-ר.' },
        ]
    },

    // === 10. י-ש-ב (Сидеть, проживать, заседание, поселение) — 5 слов ===
    {
        id: 'yshv', level: 2, gizra: '1-я Йод (נפ״יו)', letters: ['י', 'ש', 'ב'], display: 'י-ש-ב',
        meaning: 'Сидение, заседание, поселение', category: 'daily',
        words: [
            { id: 'yashav', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ישב', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'שַׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'яша́в', meaning: 'он сидел / проживал', model: 'Биньян Пааль (Прош. вр.)', note: 'В прошедшем времени 1-я буква י на месте.' },
            { id: 'yoshev', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יושב', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'שֵׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'йоше́в', meaning: 'сидит (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'lashevet', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לשבת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'שֶׁ', i2: '', r3: 'בֶ', r4: '', s: 'ת' }, translit: 'лаше́вет', meaning: 'сидеть, садиться (инфинитив)', model: 'Инфинитив корней 1-й Йод (נפ״יו)', note: '1-я буква י выпадает, в конец добавляется окончание -ת.' },
            { id: 'yeshiva', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'ישיבה', nikkudParts: { p: '', r1: 'יְ', i1: '', r2: 'שִׁ', i2: 'י', r3: 'בָ', r4: '', s: 'ה' }, translit: 'йешива́', meaning: 'заседание, собрание / иешива', model: 'Мишкаль קְטִילָה', note: 'Вставка י + окончание -ָה.' },
            { id: 'moshav', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מושב', nikkudParts: { p: 'מ', r1: '', i1: 'וֹ', r2: 'שָׁ', i2: '', r3: 'ב', r4: '', s: '' }, translit: 'моша́в', meaning: 'сиденье, кресло / мошав (посёлок)', model: 'Мишкаль מוֹקְטָל (נפ״יו)', note: 'Приставка מ- + вставка ו после выпавшей 1-й י.' }
        ]
    },

    // === 11. י-צ-א (Выходить, выход, результат, экспорт) — 5 слов ===
    {
        id: 'ytsa', level: 2, gizra: '1-я Йод + 3-я Алеф (נפ״יו + ל״א)', letters: ['י', 'צ', 'א'], display: 'י-צ-א',
        meaning: 'Выход, результат, издание, экспорт', category: 'action',
        words: [
            { id: 'yatsa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'יצא', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'צָ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'яца́', meaning: 'он вышел', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'yotse', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יוצא', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'צֵ', i2: '', r3: 'א', r4: '', s: '' }, translit: 'йоцэ́', meaning: 'выходит (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'latset', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לצאת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'צֵ', i2: '', r3: 'א', r4: '', s: 'ת' }, translit: 'лацэ́т', meaning: 'выходить, выйти (инфинитив)', model: 'Инфинитив корней 1-й Йод', note: '1-я буква י выпадает, в конце добавляется -ת.' },
            { id: 'yetsia', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'יציאה', nikkudParts: { p: '', r1: 'יְ', i1: '', r2: 'צִ', i2: 'י', r3: 'אָ', r4: '', s: 'ה' }, translit: 'йециа́', meaning: 'выход (табличка «Выход»)', model: 'Мишкаль קְטִילָה', note: 'Вставка י + окончание -ָה.' },
            { id: 'totsaa', prefix: 'ת', infix1: 'ו', infix2: '', suffix: 'ה', dropped1: true, scheme: 'ktiva', plain: 'תוצאה', nikkudParts: { p: 'תּ', r1: '', i1: 'וֹ', r2: 'צָ', i2: '', r3: 'אָ', r4: '', s: 'ה' }, translit: 'тоцаа́', meaning: 'результат, итог, счёт в игре', model: 'Мишкаль תּוֹקְטָלָה (נפ״יו)', note: 'Приставка ת- + вставка ו + окончание -ָה.' }
        ]
    },

    // === 12. ר-א-ה (Видеть, взгляд, зеркало, интервью) — 5 слов ===
    {
        id: 'rah', level: 2, gizra: '3-я Хей (ל״ה)', letters: ['ר', 'א', 'ה'], display: 'ר-א-ה',
        meaning: 'Зрение, взгляд, показ, зеркало', category: 'nature',
        words: [
            { id: 'raa', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ראה', nikkudParts: { p: '', r1: 'רָ', i1: '', r2: 'אָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'раа́', meaning: 'он видел / увидел', model: 'Биньян Пааль (Прош. вр., ל״ה)', note: 'Чистый корень.' },
            { id: 'roe', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'רואה', nikkudParts: { p: '', r1: 'ר', i1: 'וֹ', r2: 'אֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'роэ́', meaning: 'видит (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'lirot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לראות', nikkudParts: { p: 'לִ', r1: 'רְ', i1: '', r2: 'א', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'лир’о́т', meaning: 'видеть, смотреть (инфинитив)', model: 'Инфинитив на -וֹת (ל״ה)', note: '3-я буква ה заменяется окончанием -וֹת.' },
            { id: 'mare', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מראה', nikkudParts: { p: 'מַ', r1: 'רְ', i1: '', r2: 'אֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'мар’э́', meaning: 'вид, облик / зеркало (мар’а́)', model: 'Мишкаль מַקְטֶה (ל״ה)', note: 'Приставка מַ- + корень.' },
            { id: 'reayon', prefix: '', infix1: '', infix2: '', suffix: 'ון', scheme: 'ma_e_on', plain: 'ראיון', nikkudParts: { p: '', r1: 'רֵ', i1: '', r2: 'אָ', i2: '', r3: 'י', r4: '', s: 'וֹן' }, translit: 'реайо́н', meaning: 'интервью, собеседование', model: 'Существительное с суффиксом -וֹן', note: 'В основе корня ה переходит в йод перед -וֹן.' }
        ]
    },

    // === 13. ב-נ-ה (Строить, здание, структура) — 5 слов ===
    {
        id: 'bnh', level: 2, gizra: '3-я Хей (ל״ה)', letters: ['ב', 'נ', 'ה'], display: 'ב-נ-ה',
        meaning: 'Строительство, здание, конструкция', category: 'daily',
        words: [
            { id: 'bana', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'בנה', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: 'נָ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'бана́', meaning: 'он построил', model: 'Биньян Пааль (Прош. вр., ל״ה)', note: 'Чистый корень.' },
            { id: 'bone', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'בונה', nikkudParts: { p: '', r1: 'בּ', i1: 'וֹ', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'бонэ́', meaning: 'строит / строитель', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'livnot', prefix: 'ל', infix1: '', infix2: '', suffix: 'ות', dropped3: true, scheme: 'paal_inf', plain: 'לבנות', nikkudParts: { p: 'לִ', r1: 'בְ', i1: '', r2: 'נ', i2: '', r3: '', r4: '', s: 'וֹת' }, translit: 'ливно́т', meaning: 'строить (инфинитив)', model: 'Инфинитив на -וֹת (ל״ה)', note: '3-я буква ה выпадает перед -וֹת.' },
            { id: 'binyan', prefix: '', infix1: '', infix2: '', suffix: 'ן', dropped3: true, scheme: 'paal_past', plain: 'בניין', nikkudParts: { p: '', r1: 'בִּ', i1: '', r2: 'נְ', i2: '', r3: 'יָ', r4: '', s: 'ן' }, translit: 'бинья́н', meaning: 'здание / глагольная порода (биньян)', model: 'Мишкаль קִטְיָן (ל״ה)', note: 'Суффикс -ן (-ан) при чередовании 3-й ה в йод.' },
            { id: 'mivne', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מבנה', nikkudParts: { p: 'מִ', r1: 'בְ', i1: '', r2: 'נֶ', i2: '', r3: 'ה', r4: '', s: '' }, translit: 'мивнэ́', meaning: 'строение, структура, конструкция', model: 'Мишкаль מִקְטֶה (ל״ה)', note: 'Приставка מִ- + корень.' }
        ]
    },

    // === 14. ש-ל-ם (Платить, мир, целый, совершенный) — 5 слов ===
    {
        id: 'shlm', level: 2, letters: ['ש', 'ל', 'ם'], display: 'ש-ל-ם',
        meaning: 'Целостность, мир, оплата, совершенство', category: 'daily',
        words: [
            { id: 'shalom', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'katuv', plain: 'שלום', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'ל', i2: 'וֹ', r3: 'ם', r4: '', s: '' }, translit: 'шало́м', meaning: 'мир, здравствуйте, благополучие', model: 'Существительное קָטוֹל', note: 'Вставка ו после 2-й буквы корня.' },
            { id: 'shalem', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שלם', nikkudParts: { p: '', r1: 'שָׁ', i1: '', r2: 'לֵ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'шале́м', meaning: 'целый, полный, невредимый', model: 'Прилагательное קָטֵל', note: 'Отсюда термин גִּזְרַת הַשְּׁלֵמִים («целые корни»).' },
            { id: 'leshalem', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לשלם', nikkudParts: { p: 'לְ', r1: 'שַׁ', i1: '', r2: 'לֵּ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'лешале́м', meaning: 'платить, оплачивать (инф. Пиэль)', model: 'Инфинитив Пиэль', note: 'Приставка לְ- + корень.' },
            { id: 'tashlum', prefix: 'ת', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'תשלום', nikkudParts: { p: 'תַּ', r1: 'שְׁ', i1: '', r2: 'ל', i2: 'וּ', r3: 'ם', r4: '', s: '' }, translit: 'ташлу́м', meaning: 'платёж, оплата', model: 'Мишкаль תַּקְטוּל', note: 'Приставка תַ- + вставка וּ.' },
            { id: 'mushlam', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מושלם', nikkudParts: { p: 'מֻ', r1: 'שְׁ', i1: '', r2: 'לָ', i2: '', r3: 'ם', r4: '', s: '' }, translit: 'мушла́м', meaning: 'идеальный, совершенный', model: 'Биньян Хуфаль (Прилагательное)', note: 'Приставка מ- + корень.' }
        ]
    },

    // === 15. ב-ד-ק (Проверять, проверка, осмотр) — 5 слов ===
    {
        id: 'bdk', level: 2, letters: ['ב', 'ד', 'ק'], display: 'ב-ד-ק',
        meaning: 'Проверка, контроль, инспекция', category: 'speech',
        words: [
            { id: 'badak', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'בדק', nikkudParts: { p: '', r1: 'בָּ', i1: '', r2: 'דַ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'бада́к', meaning: 'он проверил', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'bodek', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'בודק', nikkudParts: { p: '', r1: 'בּ', i1: 'וֹ', r2: 'דֵ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'боде́к', meaning: 'проверяет / инспектор, тестировщик', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'livdok', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'לבדוק', nikkudParts: { p: 'לִ', r1: 'בְ', i1: '', r2: 'דּ', i2: 'וֹ', r3: 'ק', r4: '', s: '' }, translit: 'ливдо́к', meaning: 'проверять, протестировать (инф.)', model: 'Инфинитив Пааль', note: 'Приставка לִ- + вставка ו.' },
            { id: 'bdika', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: 'בדיקה', nikkudParts: { p: '', r1: 'בְּ', i1: '', r2: 'דִ', i2: 'י', r3: 'קָ', r4: '', s: 'ה' }, translit: 'бдика́', meaning: 'проверка, медицинский анализ', model: 'Мишкаль קְטִילָה', note: 'Вставка י + окончание -ָה.' },
            { id: 'mivdak', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מבדק', nikkudParts: { p: 'מִ', r1: 'בְ', i1: '', r2: 'דָּ', i2: '', r3: 'ק', r4: '', s: '' }, translit: 'мивда́к', meaning: 'тест, испытание, контрольная работа', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- + корень.' }
        ]
    },

    // === 16. י-ד-ע (Знать, наука, информация, объявление) — 5 слов ===
    {
        id: 'yda', level: 2, gizra: '1-я Йод + 3-я Аин (נפ״יו)', letters: ['י', 'ד', 'ע'], display: 'י-ד-ע',
        meaning: 'Знание, наука, информация, новость', category: 'speech',
        words: [
            { id: 'yada', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ידע', nikkudParts: { p: '', r1: 'יָ', i1: '', r2: 'דַ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'яда́', meaning: 'он знал', model: 'Биньян Пааль (Прош. вр.)', note: 'Чистый корень.' },
            { id: 'yodea', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: 'יודע', nikkudParts: { p: '', r1: 'י', i1: 'וֹ', r2: 'דֵ', i2: '', r3: 'עַ', r4: '', s: '' }, translit: 'йодэ́а', meaning: 'знает (наст. вр.)', model: 'Биньян Пааль (Наст. вр.)', note: 'Вставка ו после 1-й буквы.' },
            { id: 'ladaat', prefix: 'ל', infix1: '', infix2: '', suffix: 'ת', dropped1: true, scheme: 'ktovet', plain: 'לדעת', nikkudParts: { p: 'לָ', r1: '', i1: '', r2: 'דַ', i2: '', r3: 'עַ', r4: '', s: 'ת' }, translit: 'лада́ат', meaning: 'знать (инфинитив)', model: 'Инфинитив корней 1-й Йод (נפ״יו)', note: '1-я буква י выпадает, в конце добавляется -ת.' },
            { id: 'mada', prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: true, scheme: 'mikhtav', plain: 'מדע', nikkudParts: { p: 'מַ', r1: '', i1: '', r2: 'דָּ', i2: '', r3: 'ע', r4: '', s: '' }, translit: 'мада́', meaning: 'наука', model: 'Мишкаль מַקְטָל (נפ״יו)', note: 'Приставка מַ- поглощает 1-ю букву י.' },
            { id: 'hodaat', prefix: 'ה', infix1: 'ו', infix2: '', suffix: 'ה', dropped1: true, scheme: 'ktiva', plain: 'הודעה', nikkudParts: { p: 'ה', r1: '', i1: 'וֹ', r2: 'דָ', i2: '', r3: 'עָ', r4: '', s: 'ה' }, translit: 'ходаа́', meaning: 'сообщение, уведомление, объявление', model: 'Имя действия Хифиль (הוֹקְטָלָה)', note: 'Приставка ה- + вставка ו + окончание -ָה.' }
        ]
    },

    // === 17. ס-ד-ר (Упорядочивать, порядок, расписание, сериал) — 5 слов ===
    {
        id: 'sdr', level: 2, letters: ['ס', 'ד', 'ר'], display: 'ס-ד-ר',
        meaning: 'Порядок, организация, серия, режим', category: 'daily',
        words: [
            { id: 'seder', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'ktovet', plain: 'סדר', nikkudParts: { p: '', r1: 'סֵ', i1: '', r2: 'דֶ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'сэ́дер', meaning: 'порядок, строй / Пасхальный седер', model: 'Сеголатное сущ. קֶטֶל', note: 'Чистый корень.' },
            { id: 'lesader', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לסדר', nikkudParts: { p: 'לְ', r1: 'סַ', i1: '', r2: 'דֵּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'лесадэ́р', meaning: 'наводить порядок, устроить (инф.)', model: 'Инфинитив Пиэль', note: 'Приставка לְ- + корень.' },
            { id: 'mesudar', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מסודר', nikkudParts: { p: 'מְ', r1: 'ס', i1: 'וּ', r2: 'דָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'месуда́р', meaning: 'аккуратный, организованный', model: 'Биньян Пуаль (Прилагательное)', note: 'Приставка מְ- + корень.' },
            { id: 'sidra', prefix: '', infix1: '', infix2: '', suffix: 'ה', scheme: 'ktiva', plain: 'סדרה', nikkudParts: { p: '', r1: 'סִ', i1: '', r2: 'דְ', i2: '', r3: 'רָ', r4: '', s: 'ה' }, translit: 'сидра́', meaning: 'серия, сериал, цикл', model: 'Существительное קִטְלָה', note: 'Корень + окончание -ָה.' },
            { id: 'misdar', prefix: 'מ', infix1: '', infix2: '', suffix: '', scheme: 'mikhtav', plain: 'מסדר', nikkudParts: { p: 'מִ', r1: 'סְ', i1: '', r2: 'דָּ', i2: '', r3: 'ר', r4: '', s: '' }, translit: 'мисда́р', meaning: 'построение, смотр, орден', model: 'Мишкаль מִקְטָל', note: 'Приставка מִ- + корень.' }
        ]
    },

    // === 18. א-ר-ג-ן (Организовывать, организация — 4 буквы) — 4 слова ===
    {
        id: 'argn', level: 3, gizra: '4-буквенный корень (מרובעים)', letters: ['א', 'ר', 'ג', 'ן'], display: 'א-ר-ג-ן',
        meaning: 'Организация, устройство, мероприятие', category: 'daily',
        words: [
            { id: 'irgen', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'ארגן', nikkudParts: { p: '', r1: 'אִ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ן', s: '' }, translit: 'ирге́н', meaning: 'он организовал', model: 'Биньян Пиэль (4-букв.)', note: '4-буквенный корень.' },
            { id: 'leargen', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לארגן', nikkudParts: { p: 'לְ', r1: 'אַ', i1: '', r2: 'רְ', i2: '', r3: 'גֵּ', r4: 'ן', s: '' }, translit: 'леарге́н', meaning: 'организовывать (инфинитив)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 согласные корня.' },
            { id: 'irgun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'ארגון', nikkudParts: { p: '', r1: 'אִ', i1: '', r2: 'רְ', i2: '', r3: 'גּ', r4: 'וּן', s: '' }, translit: 'иргу́н', meaning: 'организация (учреждение / процесс)', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ между 3-й и 4-й согласными корня.' },
            { id: 'meurgan', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מאורגן', nikkudParts: { p: 'מְ', r1: 'א', i1: 'וּ', r2: 'רְ', i2: '', r3: 'גָּ', r4: 'ן', s: '' }, translit: 'меурга́н', meaning: 'организованный (тур / группа)', model: 'Биньян Пуаль (4-букв.)', note: 'Приставка מְ- перед 4 согласными корня.' }
        ]
    },

    // === 19. ע-ד-כ-ן (Обновлять, апдейт, актуальный — 4 буквы) — 4 слова ===
    {
        id: 'adkn', level: 4, gizra: '4-буквенный корень (מרובעים)', letters: ['ע', 'ד', 'כ', 'ן'], display: 'ע-ד-כ-ן',
        meaning: 'Обновление данных, актуальность', category: 'speech',
        words: [
            { id: 'idken', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'עדכן', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'דְ', i2: '', r3: 'כֵּ', r4: 'ן', s: '' }, translit: 'идке́н', meaning: 'он обновил (информацию)', model: 'Биньян Пиэль (4-букв.)', note: 'Вторичный 4-буквенный корень от аббревиатуры עַד כָּאן («до сих пор»).' },
            { id: 'leadken', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לעדכן', nikkudParts: { p: 'לְ', r1: 'עַ', i1: '', r2: 'דְ', i2: '', r3: 'כֵּ', r4: 'ן', s: '' }, translit: 'леадке́н', meaning: 'обновлять, держать в курсе (инф.)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 буквы корня.' },
            { id: 'idkun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'עדכון', nikkudParts: { p: '', r1: 'עִ', i1: '', r2: 'דְ', i2: '', r3: 'כּ', r4: 'וּן', s: '' }, translit: 'идку́н', meaning: 'обновление, апдейт, сводка новостей', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ между 3-й и 4-й согласными.' },
            { id: 'meudkan', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'מעודכן', nikkudParts: { p: 'מְ', r1: 'ע', i1: 'וּ', r2: 'דְ', i2: '', r3: 'כָּ', r4: 'ן', s: '' }, translit: 'меудка́н', meaning: 'обновлённый, актуальный', model: 'Биньян Пуаль (4-букв.)', note: 'Приставка מְ- перед 4 согласными корня.' }
        ]
    },

    // === 20. ש-ד-ר-ג (Апгрейдить, улучшать версию — 4 буквы) — 4 слова ===
    {
        id: 'shdrg', level: 4, gizra: '4-буквенный корень (מרובעים)', letters: ['ש', 'ד', 'ר', 'ג'], display: 'ש-ד-ר-ג',
        meaning: 'Модернизация, апгрейд, повышение класса', category: 'speech',
        words: [
            { id: 'shidreg', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: 'שדרג', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'דְ', i2: '', r3: 'רֵ', r4: 'ג', s: '' }, translit: 'шидре́г', meaning: 'он улучшил / проапгрейдил', model: 'Биньян Пиэль (4-букв.)', note: '4-буквенный корень (слияние ש + דרג «ступень/ранг»).' },
            { id: 'leshadreg', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'לשדרג', nikkudParts: { p: 'לְ', r1: 'שַׁ', i1: '', r2: 'דְ', i2: '', r3: 'רֵ', r4: 'ג', s: '' }, translit: 'лешадре́г', meaning: 'модернизировать, улучшать (инф.)', model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ- + 4 буквы корня.' },
            { id: 'shidrug', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: 'שדרוג', nikkudParts: { p: '', r1: 'שִׁ', i1: '', r2: 'דְ', i2: '', r3: 'ר', r4: 'וּג', s: '' }, translit: 'шидру́г', meaning: 'апгрейд, модернизация, улучшение', model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ между 3-й и 4-й согласными корня.' },
            { id: 'meshudrag', prefix: 'מ', infix1: 'ו', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'משודרג', nikkudParts: { p: 'מְ', r1: 'שׁ', i1: 'וּ', r2: 'דְ', i2: '', r3: 'רָ', r4: 'ג', s: '' }, translit: 'мешудра́г', meaning: 'улучшенный, обновлённой версии', model: 'Биньян Пуаль (4-букв.)', note: 'Приставка מְ- + 4 буквы корня.' }
        ]
    }
        ];


const HUNDRED_ROOTS = [
            { letters: ['כ','ת','ב'], meaning: 'Писать, текст', ex: 'כָּתַב, כְּתוֹבֶת, מִכְתָּב', cat: 'speech', level: 1, detailedId: 'ktv' },
            { letters: ['ל','מ','ד'], meaning: 'Учиться, обучать', ex: 'לָמַד, תַּלְמִיד, לִימּוּדִים', cat: 'speech', level: 1, detailedId: 'lmd' },
            { letters: ['ש','מ','ר'], meaning: 'Охранять, беречь', ex: 'שָׁמַר, שׁוֹמֵר, שְׁמִירָה', cat: 'action', level: 1, detailedId: 'shmr' },
            { letters: ['פ','ת','ח'], meaning: 'Открывать, начало', ex: 'פָּתַח, מַפְתֵּחַ, פָּתוּחַ', cat: 'action', level: 1, detailedId: 'ptkh' },
            { letters: ['א','כ','ל'], meaning: 'Есть, еда', ex: 'אָכַל, אוֹכֶל, אֲכִילָה', cat: 'daily', level: 1, detailedId: 'akl' },
            { letters: ['ס','פ','ר'], meaning: 'Считать, рассказывать, книга', ex: 'סֵפֶר, מִסְפָּר, סִפְרִיָּה', cat: 'speech', level: 2, detailedId: 'spr' },
            { letters: ['ח','ש','ב'], meaning: 'Думать, компьютер, калькулятор', ex: 'חָשַׁב, מַחְשֵׁב, מַחְשְׁבוֹן', cat: 'speech', level: 2, detailedId: 'khshv' },
            { letters: ['כ','ו','ן'], meaning: 'Точность, машина, программа (ע״ו)', ex: 'נָכוֹן, מְכוֹנִית, תּוֹכְנִית', cat: 'daily', level: 2, detailedId: 'kwn' },
            { letters: ['ע','ב','ר'], meaning: 'Переходить, прошлое, иврит', ex: 'עָבַר, עִבְרִית, מַעֲבָר', cat: 'speech', level: 2, detailedId: 'evr' },
            { letters: ['ק','ו','ם'], meaning: 'Вставать, место (ע״ו)', ex: 'קָם, לָקוּם, מָקוֹם', cat: 'action', level: 2, detailedId: 'qwm' },
            { letters: ['ק','ד','ם'], meaning: 'Продвигаться, прогресс, вперёд', ex: 'הִתְקַדֵּם, לְהִתְקַדֵּם, קָדִימָה', cat: 'nature', level: 3, detailedId: 'qdm' },
            { letters: ['ת','ר','ג','ם'], meaning: 'Перевод, переводить (4 буквы)', ex: 'תִּרְגֵּם, לְתַרְגֵּם, תַּרְגּוּם', cat: 'speech', level: 3, detailedId: 'trgm', isQuad: true },
            { letters: ['ט','ל','פ','ן'], meaning: 'Телефон, звонить (4 буквы)', ex: 'טִלְפֵּן, לְטַלְפֵּן, טֶלֶפוֹן', cat: 'daily', level: 3, detailedId: 'tlpn', isQuad: true },
            { letters: ['נ','פ','ל'], meaning: 'Падать, водопад (חפ״ן)', ex: 'נָפַל, יִפּוֹל, מַפָּל', cat: 'action', level: 3, detailedId: 'npl' },
            { letters: ['ע','ש','ה'], meaning: 'Делать, поступок, практический (ל״ה)', ex: 'עָשָׂה, לַעֲשׂוֹת, מַעֲשִׂי', cat: 'action', level: 3, detailedId: 'ash' },
            { letters: ['מ','ח','ש','ב'], meaning: 'Компьютеризация (4 буквы)', ex: 'מִחְשׁוּב, לְמַחְשֵׁב, מְמֻחְשָׁב', cat: 'speech', level: 4, detailedId: 'mkhshv', isQuad: true },
            { letters: ['ש','מ','ש'], meaning: 'Использовать, пользователь', ex: 'הִשְׁתַּמֵּשׁ, מִשְׁתַּמֵּשׁ, שִׁימּוּשׁ', cat: 'action', level: 4, detailedId: 'shmsh' },
            { letters: ['ב','ו','א'], meaning: 'Приходить, входить (ע״ו)', ex: 'בָּא, לָבוֹא, מָבוֹא', cat: 'action', level: 4, detailedId: 'bwa' },
            // Остальные корни
            { letters: ['פ','ר','ס','ם'], meaning: 'Публиковать, реклама (4 буквы)', ex: 'פִּרְסֵם, לְפַרְסֵם, פִּרְסוּם', cat: 'speech', level: 3, isQuad: true, detailedId: 'prsm' },
            { letters: ['א','ר','ג','ן'], meaning: 'Организовывать, организация (4 буквы)', ex: 'אִרְגֵּן, לְאַרְגֵּן, אִרְגּוּן', cat: 'daily', level: 3, isQuad: true, detailedId: 'argn' },
            { letters: ['ע','ד','כ','ן'], meaning: 'Обновлять данные, апдейт (4 буквы)', ex: 'עִדְכֵּן, לְעַדְכֵּן, עִדְכּוּן', cat: 'speech', level: 4, isQuad: true, detailedId: 'adkn' },
            { letters: ['ק','נ','ה'], meaning: 'Покупать, покупка', ex: 'קָנָה, קוֹנֶה, קְנִיּוֹת', cat: 'daily', level: 2, detailedId: 'qnh' },
            { letters: ['מ','כ','ר'], meaning: 'Продавать, продажа', ex: 'מָכַר, מוֹכֵר, מְכִירָה', cat: 'daily', level: 2, detailedId: 'mkr' },
            { letters: ['נ','כ','ר'], meaning: 'Узнавать, знакомый, чужой', ex: 'הִכִּיר, מֻכָּר, נָכְרִי', cat: 'speech', level: 2 },
            { letters: ['ד','ב','ר'], meaning: 'Говорить, вещь, слово', ex: 'דִּבֵּר, מְדַבֵּר, דָּבָר', cat: 'speech', level: 2, detailedId: 'dbr' },
            { letters: ['ל','ב','ש'], meaning: 'Одеваться, одежда', ex: 'לָבַשׁ, מַלְבּוּשׁ, לְבוּשׁ', cat: 'daily', level: 2 },
            { letters: ['ה','ל','ך'], meaning: 'Идти, ходить', ex: 'הָלַךְ, הֲלִיכָה, מַהֲלָךְ', cat: 'action', level: 1, detailedId: 'hlk' },
            { letters: ['י','צ','א'], meaning: 'Выходить, результат', ex: 'יָצָא, יְצִיאָה, תּוֹצָאָה', cat: 'action', level: 2, detailedId: 'ytsa' },
            { letters: ['י','ש','ב'], meaning: 'Сидеть, проживать', ex: 'יָשַׁב, לָשֶׁבֶת, מוֹשָׁב', cat: 'daily', level: 2, detailedId: 'yshv' },
            { letters: ['ע','מ','ד'], meaning: 'Стоять, позиция', ex: 'עָמַד, עֶמְדָּה, מַעֲמָד', cat: 'action', level: 2 },
            { letters: ['א','מ','ר'], meaning: 'Сказать, высказывание', ex: 'אָמַר, אֲמִירָה, מַאֲמָר', cat: 'speech', level: 1, detailedId: 'amr' },
            { letters: ['ש','מ','ע'], meaning: 'Слышать, слушать', ex: 'שָׁמַע, שְׁמוּעָה, מִשְׁמַעַת', cat: 'speech', level: 1, detailedId: 'shma' },
            { letters: ['ר','א','ה'], meaning: 'Видеть, взгляд', ex: 'רָאָה, מַרְאֶה, רְאִיָּה', cat: 'nature', level: 2, detailedId: 'rah' },
            { letters: ['י','ד','ע'], meaning: 'Знать, наука', ex: 'יָדַע, מַדָּע, יְדִיעָה', cat: 'speech', level: 2, detailedId: 'yda' },
            { letters: ['א','ה','ב'], meaning: 'Любить, любовь', ex: 'אָהַב, אַהֲבָה, אָהוּב', cat: 'daily', level: 1 },
            { letters: ['ר','צ','ה'], meaning: 'Хотеть, желание', ex: 'רָצָה, רָצוֹן, מְרוּצֶה', cat: 'daily', level: 1 },
            { letters: ['י','כ','ל'], meaning: 'Мочь, способность', ex: 'יָכוֹל, יְכוֹלֶת', cat: 'nature', level: 2 },
            { letters: ['צ','ר','ך'], meaning: 'Нуждаться, потребность', ex: 'צָרִיךְ, צוֹרֶךְ, מִצְרָךְ', cat: 'daily', level: 2 },
            { letters: ['נ','ת','ן'], meaning: 'Давать, подарок', ex: 'נָתַן, מַתָּנָה, נְתִינָה', cat: 'action', level: 3, detailedId: 'ntn' },
            { letters: ['ל','ק','ח'], meaning: 'Брать, клиент', ex: 'לָקַח, לָקוֹחַ, לְקִיחָה', cat: 'action', level: 2 },
            { letters: ['ע','ב','ד'], meaning: 'Работать, труд', ex: 'עָבַד, עֲבוֹדָה, מַעֲבָדָה', cat: 'daily', level: 2, detailedId: 'avd' },
            { letters: ['ש','ת','ה'], meaning: 'Пить, напиток, пир', ex: 'שָׁתָה, שְׁתִיָּה, מִשְׁתֶּה', cat: 'daily', level: 1 },
            { letters: ['ש','ל','ם'], meaning: 'Платить, мир, целый', ex: 'שִׁלֵּם, שָׁלוֹם, תַּשְׁלוּם', cat: 'daily', level: 2, detailedId: 'shlm' },
            { letters: ['ג','ד','ל'], meaning: 'Расти, большой', ex: 'גָּדַל, גָּדוֹל, גּוֹדֶל', cat: 'nature', level: 1, detailedId: 'gdl' },
            { letters: ['ק','ט','ן'], meaning: 'Уменьшаться, маленький', ex: 'קָטָן, קַטְנוּת, הַקְטָנָה', cat: 'nature', level: 1 },
            { letters: ['ח','ד','ש'], meaning: 'Обновлять, новый, месяц', ex: 'חָדָשׁ, חוֹדֶשׁ, חִדּוּשׁ', cat: 'nature', level: 2 },
            { letters: ['י','ש','ן'], meaning: 'Спать / старый', ex: 'יָשֵׁן, שֵׁנָה, יָשָׁן', cat: 'daily', level: 1 },
            { letters: ['ש','ו','ב'], meaning: 'Возвращаться, ответ', ex: 'שָׁב, תְּשׁוּבָה, שִׁיבָה', cat: 'action', level: 2 },
            { letters: ['ש','א','ל'], meaning: 'Спрашивать, вопрос', ex: 'שָׁאַל, שְׁאֵלָה, מִשְׁאָל', cat: 'speech', level: 1, detailedId: 'shal' },
            { letters: ['ע','נ','ה'], meaning: 'Отвечать, ответ', ex: 'עָנָה, מַעֲנֶה, עוֹנֶה', cat: 'speech', level: 2 },
            { letters: ['ק','ר','א'], meaning: 'Читать, звать', ex: 'קָרָא, קְרִיאָה, מִקְרָא', cat: 'speech', level: 1, detailedId: 'qra' },
            { letters: ['ס','ג','ר'], meaning: 'Закрывать, рамка', ex: 'סָגַר, סָגוּר, מִסְגֶּרֶת', cat: 'action', level: 1, detailedId: 'sgr' },
            { letters: ['ב','נ','ה'], meaning: 'Строить, здание', ex: 'בָּנָה, בִּנְיָן, מִבְנֶה', cat: 'daily', level: 2, detailedId: 'bnh' },
            { letters: ['ג','ו','ר'], meaning: 'Жить, проживать', ex: 'גָּר, מְגוּרִים, מָגוֹר', cat: 'daily', level: 1 },
            { letters: ['נ','ס','ע'], meaning: 'Ехать, путешествие', ex: 'נָסַע, נְסִיעָה, מַסָּע', cat: 'action', level: 1 },
            { letters: ['ט','ו','ס'], meaning: 'Лететь, самолёт', ex: 'טָס, מָטוֹס, טִיסָה', cat: 'action', level: 2 },
            { letters: ['ר','ו','ץ'], meaning: 'Бежать, бег', ex: 'רָץ, רִיצָה, מֵרוֹץ', cat: 'action', level: 1 },
            { letters: ['ש','ח','ק'], meaning: 'Играть, игра', ex: 'שִׂיחֵק, מִשְׂחָק, שַׂחְקָן', cat: 'daily', level: 2 },
            { letters: ['ש','י','ר'], meaning: 'Петь, песня', ex: 'שָׁר, שִׁיר, שִׁירָה', cat: 'daily', level: 1 },
            { letters: ['ר','ק','ד'], meaning: 'Танцевать, танец', ex: 'רָקַד, רִקּוּד, רַקְדָן', cat: 'daily', level: 2 },
            { letters: ['צ','ח','ק'], meaning: 'Смеяться, смех', ex: 'צָחַק, צְחוֹק, מַצְחִיק', cat: 'daily', level: 2 },
            { letters: ['ב','כ','ה'], meaning: 'Плакать, плач', ex: 'בָּכָה, בְּכִי, בְּכִיָּה', cat: 'daily', level: 2 },
            { letters: ['ש','מ','ח'], meaning: 'Радоваться, радость', ex: 'שָׂמַח, שִׂמְחָה, שָׂמֵחַ', cat: 'daily', level: 1 },
            { letters: ['פ','ח','ד'], meaning: 'Бояться, страх', ex: 'פָּחַד, פַּחַד, מַפְחִיד', cat: 'daily', level: 2 },
            { letters: ['ב','ט','ח'], meaning: 'Доверять, безопасность', ex: 'בָּטַח, בִּטָּחוֹן, בָּטוּחַ', cat: 'daily', level: 3 },
            { letters: ['ע','ז','ר'], meaning: 'Помогать, помощь', ex: 'עָזַר, עֶזְרָה, עוֹזֵר', cat: 'daily', level: 1, detailedId: 'ezr' },
            { letters: ['ש','ל','ח'], meaning: 'Посылать, посылка', ex: 'שָׁלַח, מִשְׁלוֹחַ, שָׁלִיחַ', cat: 'action', level: 2 },
            { letters: ['ק','ב','ל'], meaning: 'Получать, приём', ex: 'קִבֵּל, קַבָּלָה, מַקְבִּיל', cat: 'action', level: 2 },
            { letters: ['ח','כ','ה'], meaning: 'Ждать, ожидание', ex: 'חִכָּה, חִכּוּי', cat: 'nature', level: 2 },
            { letters: ['מ','צ','א'], meaning: 'Находить, изобретение', ex: 'מָצָא, מְצִיאָה, הַמְצָאָה', cat: 'action', level: 3 },
            { letters: ['א','ב','ד'], meaning: 'Терять, потеря', ex: 'אָבַד, אֲבֵדָה, אָבְדָן', cat: 'action', level: 3 },
            { letters: ['ח','פ','ש'], meaning: 'Искать, поиск', ex: 'חִפֵּשׂ, חִיפּוּשׂ', cat: 'action', level: 2 },
            { letters: ['ב','ק','ש'], meaning: 'Просить, просьба', ex: 'בִּקֵּשׁ, בַּקָּשָׁה, מְבֻקָּשׁ', cat: 'speech', level: 2 },
            { letters: ['ז','כ','ר'], meaning: 'Помнить, память', ex: 'זָכַר, זִיכָּרוֹן, מַזְכִּירָה', cat: 'speech', level: 3 },
            { letters: ['ש','כ','ח'], meaning: 'Забывать, забывчивость', ex: 'שָׁכַח, שִׁכְחָה, שַׁכְחָן', cat: 'speech', level: 2 },
            { letters: ['ב','י','ן'], meaning: 'Понимать, разум', ex: 'הֵבִין, הֲבָנָה, בִּינָה', cat: 'speech', level: 3 },
            { letters: ['ש','י','ח'], meaning: 'Беседовать, разговор, куст', ex: 'שׂוֹחֵחַ, שִׂיחָה, שִׂיחַ', cat: 'speech', level: 2 },
            { letters: ['ס','ב','ר'], meaning: 'Объяснять, мнение', ex: 'הִסְבִּיר, הֶסְבֵּר, סְבָרָה', cat: 'speech', level: 3, detailedId: 'sbr' },
            { letters: ['ח','ל','ט'], meaning: 'Решать, решение', ex: 'הֶחְלִיט, הַחְלָטָה, מֻחְלָט', cat: 'speech', level: 3 },
            { letters: ['ב','ח','ר'], meaning: 'Выбирать, выборы', ex: 'בָּחַר, בְּחִירָה, בְּחִירוֹת', cat: 'daily', level: 2 },
            { letters: ['נ','ס','ה'], meaning: 'Пробовать, опыт', ex: 'נִסָּה, נִסָּיוֹן, מְנוּסֶה', cat: 'action', level: 3 },
            { letters: ['צ','ל','ח'], meaning: 'Преуспевать, успех', ex: 'הִצְלִיחַ, הַצְלָחָה, מֻצְלָח', cat: 'daily', level: 3, detailedId: 'tslkh' },
            { letters: ['כ','ש','ל'], meaning: 'Спотыкаться, провал', ex: 'נִכְשַׁל, כִּישָּׁלוֹן, מִכְשׁוֹל', cat: 'action', level: 4 },
            { letters: ['ח','ל','ל'], meaning: 'Начинать / пространство', ex: 'הֵחֵל, הַתְחָלָה, חָלָל', cat: 'nature', level: 3 },
            { letters: ['ג','מ','ר'], meaning: 'Заканчивать, финал', ex: 'גָּמַר, גְּמָר, מוּגְמָר', cat: 'nature', level: 2 },
            { letters: ['ס','י','ם'], meaning: 'Завершать, окончание', ex: 'סִיֵּם, סִיּוּם', cat: 'nature', level: 2 },
            { letters: ['מ','ש','ך'], meaning: 'Тянуть, продолжение', ex: 'מָשַׁךְ, הֶמְשֵׁךְ, מְשִׁיכָה', cat: 'action', level: 3 },
            { letters: ['ע','צ','ר'], meaning: 'Останавливать, остановка', ex: 'עָצַר, עֲצִירָה, מַעְצוֹר', cat: 'action', level: 2 },
            { letters: ['מ','ה','ר'], meaning: 'Спешить, быстрота', ex: 'מִהֵר, מָהִיר, מְהִירוּת', cat: 'nature', level: 2 },
            { letters: ['א','ח','ר'], meaning: 'Опаздывать, другой', ex: 'אֵחֵר, אַחֵר, אִחוּר', cat: 'nature', level: 2 },
            { letters: ['ע','ל','ה'], meaning: 'Подниматься, репатриация, лифт', ex: 'עָלָה, עֲלִיָּה, מַעֲלִית', cat: 'action', level: 2 },
            { letters: ['י','ר','ד'], meaning: 'Спускаться, спуск', ex: 'יָרַד, יְרִידָה, מוֹרָד', cat: 'action', level: 2 },
            { letters: ['כ','נ','ס'], meaning: 'Входить, вход', ex: 'נִכְנַס, כְּנִיסָה, כֶּנֶס', cat: 'action', level: 3, detailedId: 'kns' },
            { letters: ['ש','ב','ר'], meaning: 'Ломать, перелом/дробь', ex: 'שָׁבַר, שֶׁבֶר, מַשְׁבֵּר', cat: 'action', level: 3 },
            { letters: ['ת','ק','ן'], meaning: 'Чинить, норма', ex: 'תִּקֵּן, תִּקּוּן, תַּקָּנָה', cat: 'daily', level: 3 },
            { letters: ['נ','ק','ה'], meaning: 'Чистить, чистый', ex: 'נִקָּה, נָקִי, נִקָּיוֹן', cat: 'daily', level: 2 },
            { letters: ['ב','ש','ל'], meaning: 'Варить, готовка', ex: 'בִּשֵּׁל, בִּשּׁוּל, מְבֻשָּׁל', cat: 'daily', level: 2 },
            { letters: ['ר','ח','ץ'], meaning: 'Мыться, купание', ex: 'רָחַץ, רְחִיצָה, מִרְחָץ', cat: 'daily', level: 2 },
            { letters: ['ח','ל','ה'], meaning: 'Болеть, болезнь', ex: 'חָלָה, חוֹלֶה, מַחֲלָה', cat: 'daily', level: 2 },
            { letters: ['ר','פ','א'], meaning: 'Лечить, врач', ex: 'רִפֵּא, רוֹפֵא, רְפוּאָה', cat: 'daily', level: 2 },
            { letters: ['ח','י','ה'], meaning: 'Жить, жизнь', ex: 'חַי, חַיִּים, חַיָּה', cat: 'nature', level: 2 },
            { letters: ['מ','ו','ת'], meaning: 'Умирать, смерть', ex: 'מֵת, מָוֶת, תְּמוּתָה', cat: 'nature', level: 3 },
            { letters: ['י','ל','ד'], meaning: 'Рождать, ребёнок', ex: 'יָלַד, יֶלֶד, מוֹלֶדֶת', cat: 'daily', level: 2 },
            { letters: ['ב','י','ת'], meaning: 'Дом, домой, домашний', ex: 'בַּיִת, הַבַּיְתָה, בֵּיתִי', cat: 'daily', level: 2 },
            { letters: ['י','מ','ן'], meaning: 'Право, направо', ex: 'יָמִין, יָמִינָה, יְמָנִי', cat: 'nature', level: 2 },
            { letters: ['ע','ת','ן'], meaning: 'Газета, журналист', ex: 'עִתּוֹן, עִתּוֹנַאי, עִתּוֹנוּת', cat: 'speech', level: 3 },
            { letters: ['מ','ש','ל'], meaning: 'Править, правительство', ex: 'מָשַׁל, מֶמְשָׁלָה, מָשָׁל', cat: 'daily', level: 4 },
// === СЛЕДУЮЩИЕ 100+ ЧАСТОТНЫХ КОРНЕЙ (УРОВЕНЬ 2 ТРЕНАЖЁРА) ===
            { letters: ['ט','פ','ס','ר'], meaning: 'Оформлять, бюрократия (4 буквы)', ex: 'טִפְסֵר, לְטַפְסֵר', cat: 'daily', level: 4, isQuad: true },
            { letters: ['מ','ס','פ','ר'], meaning: 'Нумеровать, нумерация (4 буквы)', ex: 'מִסְפֵּר, לְמַסְפֵּר, מִסְפּוּר', cat: 'speech', level: 3, isQuad: true },
            { letters: ['כ','פ','ת','ר'], meaning: 'Застёгивать, кнопка, пуговица (4 буквы)', ex: 'כַּפְתּוֹר, לְכַפְתֵּר', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ת','ח','ז','ק'], meaning: 'Обслуживать, техобслуживание (4 буквы)', ex: 'תִּחְזֵק, לְתַחְזֵק, תַּחְזוּקָה', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ש','כ','פ','ל'], meaning: 'Дублировать, копия (4 буквы)', ex: 'שִׁכְפֵּל, לְשַׁכְפֵּל, שִׁכְפּוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','א','ר','ך'], meaning: 'Датировать, дата (4 буквы)', ex: 'תַּאֲרִיךְ, לְתַאֲרֵךְ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ב','ז','ב','ז'], meaning: 'Тратить впустую, расточительство (4 буквы)', ex: 'בִּזְבֵּז, לְבַזְבֵּז, בִּזְבּוּז', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ב','ל','ב','ל'], meaning: 'Путать, путаница (4 буквы)', ex: 'בִּלְבֵּל, לְבַלְבֵּל, בִּלְבּוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','ל','צ','ל'], meaning: 'Звонить, звонок (4 буквы)', ex: 'צִלְצֵל, לְצַלְצֵל, צִלְצוּל', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','ח','ר','ר'], meaning: 'Освобождать, освобождение (4 буквы)', ex: 'שִׁחְרֵר, לְשַׁחְרֵר, שִׁחְרוּר', cat: 'action', level: 3, isQuad: true },
            { letters: ['ת','כ','נ','ן'], meaning: 'Планировать, планирование (4 буквы)', ex: 'תִּכְנֵן, לְתַכְנֵן, תִּכְנוּן', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','כ','נ','ת'], meaning: 'Программировать, программист (4 буквы)', ex: 'תִּכְנֵת, לְתַכְנֵת, מְתַכְנֵת', cat: 'speech', level: 3, isQuad: true, detailedId: 'tkhn' },
            { letters: ['ח','ק','ר'], meaning: 'Исследовать, исследование, учёный', ex: 'חָקַר, מֶחְקָר, חוֹקֵר', cat: 'speech', level: 3 },
            { letters: ['ב','ד','ק'], meaning: 'Проверять, проверка', ex: 'בָּדַק, בְּדִיקָה, מִבְדָּק', cat: 'speech', level: 2, detailedId: 'bdk' },
            { letters: ['נ','ת','ח'], meaning: 'Анализировать, оперировать, анализ', ex: 'נִתֵּחַ, נִיתּוּחַ, מְנַתֵּחַ', cat: 'speech', level: 3 },
            { letters: ['פ','ת','ר'], meaning: 'Решать задачу, решение', ex: 'פָּתַר, פִּתְרוֹן, פָּתוּר', cat: 'speech', level: 2 },
            { letters: ['י','כ','ח'], meaning: 'Доказывать, доказательство', ex: 'הוֹכִיחַ, הוֹכָחָה', cat: 'speech', level: 3 },
            { letters: ['ט','ע','ן'], meaning: 'Утверждать, заряжать, аргумент', ex: 'טָעַן, טַעֲנָה, מִטְעָן', cat: 'speech', level: 3 },
            { letters: ['ס','כ','ם'], meaning: 'Соглашаться, подытоживать, сумма', ex: 'הִסְכִּים, הַסְכָּמָה, סַכּוּם', cat: 'speech', level: 2 },
            { letters: ['ק','ש','ר'], meaning: 'Связывать, связь, контакт', ex: 'קָשַׁר, קֶשֶׁר, תִּקְשׁוֹרֶת', cat: 'speech', level: 2 },
            { letters: ['ב','ט','א'], meaning: 'Выражать, произношение, выражение', ex: 'בִּטֵּא, בִּיטּוּי, מִבְטָא', cat: 'speech', level: 3 },
            { letters: ['צ','י','ן'], meaning: 'Отмечать, оценка, отличный', ex: 'צִיֵּן, צִיּוּן, מְצוּיָּן', cat: 'speech', level: 2 },
            { letters: ['ב','ח','ן'], meaning: 'Различать, экзаменовать, тест', ex: 'בָּחַן, מִבְחָן, בְּחִינָה', cat: 'speech', level: 2 },
            { letters: ['ת','א','ר'], meaning: 'Описывать, степень, описание', ex: 'תֵּאֵר, תֵּאוּר, תּוֹאַר', cat: 'speech', level: 2 },
            { letters: ['י','צ','ג'], meaning: 'Представлять, выставка, представитель', ex: 'הִצִּיג, תַּצּוּגָה, נָצִיג', cat: 'speech', level: 3 },
            { letters: ['ע','ר','ך'], meaning: 'Оценивать, редактировать, ценность', ex: 'עָרַךְ, עֵרֶךְ, מַעֲרֶכֶת', cat: 'speech', level: 3 },
            { letters: ['ש','ע','ר'], meaning: 'Предполагать, ворота, курс/цена', ex: 'שִׁעֵר, הַשְׁעָרָה, שַׁעַר', cat: 'speech', level: 3 },
            { letters: ['ח','ד','ד'], meaning: 'Уточнять, заострять, острый', ex: 'חִדֵּד, חַד, חִידּוּד', cat: 'speech', level: 4 },
            { letters: ['נ','מ','ק'], meaning: 'Аргументировать, довод', ex: 'נִמֵּק, נִימּוּק, מְנוּמָּק', cat: 'speech', level: 4 },
            { letters: ['צ','ט','ט'], meaning: 'Цитировать, цитата', ex: 'צִטֵּט, צִיטּוּט', cat: 'speech', level: 3 },
            { letters: ['ת','ק','ש','ר'], meaning: 'Коммуницировать, СМИ (4 буквы)', ex: 'תִּקְשֵׁר, לְתַקְשֵׁר, תִּקְשׁוֹרֶת', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ד','ח','ף'], meaning: 'Толкать, срочный, импульс', ex: 'דָּחַף, דָּחוּף, דְּחִיפָה', cat: 'action', level: 2 },
            { letters: ['ז','ר','ק'], meaning: 'Бросать, инъекция, бросок', ex: 'זָרַק, זְרִיקָה', cat: 'action', level: 2 },
            { letters: ['ת','פ','ס'], meaning: 'Ловить, занимать место, восприятие', ex: 'תָּפַס, תְּפִיסָה, תָּפוּס', cat: 'action', level: 2 },
            { letters: ['ה','פ','ך'], meaning: 'Переворачивать, становиться, наоборот', ex: 'הָפַךְ, הָפוּךְ, מַהְפֵּכָה', cat: 'action', level: 2 },
            { letters: ['ש','נ','ה'], meaning: 'Менять, отличаться, изменение', ex: 'שִׁנָּה, שִׁינּוּי, שׁוֹנֶה', cat: 'action', level: 2 },
            { letters: ['ג','ל','ה'], meaning: 'Открывать, обнаруживать, открытие', ex: 'גִּלָּה, גִּילּוּי, תַּגְלִית', cat: 'action', level: 3 },
            { letters: ['כ','ס','ה'], meaning: 'Покрывать, крышка, покрытие', ex: 'כִּסָּה, כִּיסּוּי, מִכְסֶה', cat: 'action', level: 3 },
            { letters: ['ח','ב','א'], meaning: 'Прятать, тайник', ex: 'הֶחְבִּיא, מַחְבּוֹא', cat: 'action', level: 3 },
            { letters: ['ג','נ','ן'], meaning: 'Защищать, садовник, защита', ex: 'הֵגֵן, הֲגָנָה, גַּנָּן', cat: 'action', level: 3 },
            { letters: ['ת','ק','ף'], meaning: 'Атаковать, действовать (срок)', ex: 'תָּקַף, הַתְקָפָה, תּוֹקֶף', cat: 'action', level: 3 },
            { letters: ['נ','צ','ח'], meaning: 'Побеждать, победа, вечность', ex: 'נִצֵּחַ, נִיצָּחוֹן, נֶצַח', cat: 'action', level: 2 },
            { letters: ['נ','צ','ל'], meaning: 'Спасать / использовать, спасение', ex: 'הִצִּיל, הַצָּלָה, נִיצּוּל', cat: 'action', level: 3 },
            { letters: ['ג','נ','ב'], meaning: 'Красть, вор, кража', ex: 'גָּנַב, גַּנָּב, גְּנֵבָה', cat: 'action', level: 2 },
            { letters: ['ב','ר','ח'], meaning: 'Убегать, побег', ex: 'בָּרַח, בְּרִיחָה', cat: 'action', level: 2 },
            { letters: ['ר','ד','ף'], meaning: 'Преследовать, погоня', ex: 'רָדַף, רְדִיפָה', cat: 'action', level: 3 },
            { letters: ['ע','ק','ב'], meaning: 'Следить, следовать, след', ex: 'עָקַב, מַעֲקָב, עֵקֶב', cat: 'action', level: 3 },
            { letters: ['ק','פ','ץ'], meaning: 'Прыгать, прыжок', ex: 'קָפַץ, קְפִיצָה', cat: 'action', level: 1 },
            { letters: ['ש','ח','ה'], meaning: 'Плавать, плавание', ex: 'שָׂחָה, שְׂחִיָּה', cat: 'action', level: 2 },
            { letters: ['ט','י','ל'], meaning: 'Гулять, путешествие, турист', ex: 'טִיֵּל, טִיּוּל, טַיָּל', cat: 'action', level: 1 },
            { letters: ['נ','ה','ג'], meaning: 'Водить машину, вести себя, водитель', ex: 'נָהַג, נֶהָג, נְהִיגָה', cat: 'action', level: 2 },
            { letters: ['ח','נ','ה'], meaning: 'Парковаться, стоянка, лагерь', ex: 'חָנָה, חֲנָיָה, מַחֲנֶה', cat: 'action', level: 2 },
            { letters: ['ח','צ','ה'], meaning: 'Пересекать, половина, перекрёсток', ex: 'חָצָה, חֲצִיָּה, חֲצִי', cat: 'action', level: 3 },
            { letters: ['פ','נ','ה'], meaning: 'Поворачивать, обращаться, свободный', ex: 'פָּנָה, פְּנִיָּה, פָּנוּי', cat: 'action', level: 2 },
            { letters: ['ס','ב','ב'], meaning: 'Вращаться, причина, вокруг', ex: 'סוֹבֵב, סִיבּוּב, סִיבָּה', cat: 'action', level: 2 },
            { letters: ['ח','ז','ר'], meaning: 'Возвращаться, повторение', ex: 'חָזַר, חֲזָרָה, מַחְזוֹר', cat: 'action', level: 1 },
            { letters: ['ש','א','ר'], meaning: 'Оставаться, остаток', ex: 'נִשְׁאַר, שְׁאֵרִית, הִשְׁאִיר', cat: 'action', level: 2 },
            { letters: ['ע','ז','ב'], meaning: 'Покидать, оставлять, уход', ex: 'עָזַב, עֲזִיבָה', cat: 'action', level: 2 },
            { letters: ['ש','כ','ר'], meaning: 'Арендовать, нанимать, зарплата', ex: 'שָׂכַר, שָׂכָר, שְׂכִירוּת', cat: 'daily', level: 2 },
            { letters: ['ח','ס','ך'], meaning: 'Экономить, сбережения', ex: 'חָסַךְ, חִיסָּכוֹן', cat: 'daily', level: 2 },
            { letters: ['ש','ק','ע'], meaning: 'Инвестировать, тонуть, закат', ex: 'הִשְׁקִיעַ, הַשְׁקָעָה, שְׁקִיעָה', cat: 'daily', level: 3 },
            { letters: ['ר','ו','ח'], meaning: 'Зарабатывать, прибыль / ветер', ex: 'הִרְוִיחַ, רֶוַח, רוּחַ', cat: 'daily', level: 2 },
            { letters: ['פ','ס','ד'], meaning: 'Терять деньги, убыток', ex: 'הִפְסִיד, הֶפְסֵד', cat: 'daily', level: 3 },
            { letters: ['ח','י','ב'], meaning: 'Обязывать, долг, положительный', ex: 'חִיֵּב, חוֹב, חִיּוּבִי', cat: 'daily', level: 3 },
            { letters: ['ז','כ','ה'], meaning: 'Выигрывать, право, заслуга', ex: 'זָכָה, זְכוּת, זְכִיָּה', cat: 'daily', level: 3 },
            { letters: ['א','ש','ר'], meaning: 'Подтверждать, счастье, разрешение', ex: 'אִשֵּׁר, אִישּׁוּר, אוֹשֶׁר', cat: 'daily', level: 2 },
            { letters: ['ב','ט','ל'], meaning: 'Отменять, отмена, безделье', ex: 'בִּטֵּל, בִּיטּוּל, מְבוּטָּל', cat: 'daily', level: 2 },
            { letters: ['ד','ח','ה'], meaning: 'Откладывать, отклонять, отсрочка', ex: 'דָּחָה, דְּחִיָּה', cat: 'daily', level: 3 },
            { letters: ['ק','ב','ע'], meaning: 'Назначать, фиксировать, постоянный', ex: 'קָבַע, קָבוּעַ, קְבִיעָה', cat: 'daily', level: 3 },
            { letters: ['ת','א','ם'], meaning: 'Согласовывать, подходить, соответствие', ex: 'תֵּאֵם, תִּיאוּם, מַתְאִים', cat: 'daily', level: 2 },
            { letters: ['ש','ת','ף'], meaning: 'Сотрудничать, партнёр, общий', ex: 'שִׁתֵּף, שׁוּתָּף, שִׁיתּוּף', cat: 'daily', level: 2 },
            { letters: ['נ','ה','ל'], meaning: 'Управлять, директор, управление', ex: 'נִהֵל, מְנַהֵל, נִיהוּל', cat: 'daily', level: 2 },
            { letters: ['פ','ע','ל'], meaning: 'Действовать, глагол, активность', ex: 'פָּעַל, פּוֹעַל, פְּעִילוּת', cat: 'daily', level: 2 },
            { letters: ['י','צ','ר'], meaning: 'Производить, производство, инстинкт', ex: 'יִצֵּר, יִיצּוּר, מוֹצָר', cat: 'daily', level: 3 },
            { letters: ['ס','פ','ק'], meaning: 'Снабжать / хватать, сомнение', ex: 'סִפֵּק, אַסְפָּקָה, סָפֵק', cat: 'daily', level: 3 },
            { letters: ['ז','מ','ן'], meaning: 'Заказывать, приглашать, время', ex: 'הִזְמִין, הַזְמָנָה, זְמַן', cat: 'daily', level: 1 },
            { letters: ['ח','ל','ק'], meaning: 'Делить, часть, гладкий', ex: 'חִלֵּק, חֵלֶק, מַחְלָקָה', cat: 'daily', level: 2 },
            { letters: ['א','ס','ף'], meaning: 'Собирать, собрание, коллекция', ex: 'אָסַף, אֲסֵפָה, אוֹסֶף', cat: 'daily', level: 2 },
            { letters: ['פ','ז','ר'], meaning: 'Рассеивать, разбрасывать, рассеянный', ex: 'פִּזֵּר, פִּיזּוּר, מְפוּזָּר', cat: 'daily', level: 3 },
            { letters: ['ס','ד','ר'], meaning: 'Упорядочивать, порядок, расписание', ex: 'סִדֵּר, סֵדֶר, מְסוּדָּר', cat: 'daily', level: 1, detailedId: 'sdr' },
            { letters: ['כ','ב','ס'], meaning: 'Стирать, стирка, прачечная', ex: 'כִּבֵּס, כְּבִיסָה, מְכוֹנַת כְּבִיסָה', cat: 'daily', level: 2 },
            { letters: ['ג','ה','ץ'], meaning: 'Гладить, утюг', ex: 'גִּהֵץ, מַגְהֵץ, גִּיהוּץ', cat: 'daily', level: 3 },
            { letters: ['א','פ','ה'], meaning: 'Печь, пекарня, выпечка', ex: 'אָפָה, מַאֲפִיָּה, אֲפִיָּה', cat: 'daily', level: 2 },
            { letters: ['ט','ע','ם'], meaning: 'Пробовать на вкус, вкус, причина', ex: 'טָעַם, טַעַם, טָעִים', cat: 'daily', level: 2 },
            { letters: ['ר','ע','ב'], meaning: 'Голодать, голод, голодный', ex: 'רָעֵב, רָעָב', cat: 'daily', level: 1 },
            { letters: ['צ','מ','א'], meaning: 'Жаждать, жажда', ex: 'צָמֵא, צָמָא', cat: 'daily', level: 1 },
            { letters: ['ע','י','ף'], meaning: 'Уставать, усталость, уставший', ex: 'עָיֵף, עֲיֵפוּת', cat: 'daily', level: 1 },
            { letters: ['ב','ר','א'], meaning: 'Творить / выздоравливать, здоровье', ex: 'בָּרָא, בְּרִיאוּת, בָּרִיא', cat: 'daily', level: 1 },
            { letters: ['כ','א','ב'], meaning: 'Болеть (о боли), боль', ex: 'כָּאַב, כְּאֵב', cat: 'daily', level: 1 },
            { letters: ['נ','ש','ם'], meaning: 'Дышать, дыхание, душа', ex: 'נָשַׁם, נְשִׁימָה, נְשָׁמָה', cat: 'daily', level: 2 },
            { letters: ['ג','ד','ר'], meaning: 'Определять, огораживать, определение', ex: 'הִגְדִּיר, הַגְדָּרָה, גָּדֵר', cat: 'speech', level: 3 },
            { letters: ['ח','מ','ם'], meaning: 'Греть, тёплый, тепло', ex: 'חִמֵּם, חַם, חוֹם', cat: 'nature', level: 1 },
            { letters: ['ק','ר','ר'], meaning: 'Охлаждать, холодный, холодильник', ex: 'קֵרֵר, קַר, מְקָרֵר', cat: 'nature', level: 1 },
            { letters: ['י','ב','ש'], meaning: 'Сушить, сухой, суша', ex: 'יִבֵּשׁ, יָבֵשׁ, יַבָּשָׁה', cat: 'nature', level: 2 },
            { letters: ['ר','ט','ב'], meaning: 'Увлажнять, мокрый, влажность', ex: 'הִרְטִיב, רָטוֹב, רְטִיבוּת', cat: 'nature', level: 2 },
            { letters: ['מ','ל','א'], meaning: 'Наполнять, полный, полнота', ex: 'מִלֵּא, מָלֵא, מִילּוּי', cat: 'nature', level: 1 },
            { letters: ['ר','י','ק'], meaning: 'Опустошать, пустой', ex: 'רוֹקֵן, רֵיק', cat: 'nature', level: 2 },
            { letters: ['כ','ב','ד'], meaning: 'Утяжелять / уважать, тяжёлый, уважение', ex: 'כִּבֵּד, כָּבֵד, כָּבוֹד', cat: 'nature', level: 2 },
            { letters: ['ק','ל','ל'], meaning: 'Облегчать, лёгкий, проклятие', ex: 'הֵקֵל, קַל, הֲקָלָה', cat: 'nature', level: 2 },
            { letters: ['ק','ר','ב'], meaning: 'Приближаться, близкий, родственник', ex: 'קָרַב, קָרוֹב, קִרְבָה', cat: 'nature', level: 1 },
            { letters: ['ר','ח','ק'], meaning: 'Отдаляться, далёкий, расстояние', ex: 'הִתְרַחֵק, רָחוֹק, מֶרְחָק', cat: 'nature', level: 1 },
            { letters: ['ג','ב','ה'], meaning: 'Подниматься ввысь, высокий, высота', ex: 'גָּבַהּ, גָּבוֹהַּ, גּוֹבַהּ', cat: 'nature', level: 2 },
            { letters: ['נ','מ','ך'], meaning: 'Снижаться, низкий, высота (малая)', ex: 'נָמוּךְ, הִנְמִיךְ', cat: 'nature', level: 2 },
            { letters: ['ר','ח','ב'], meaning: 'Расширять, широкий, улица/площадь', ex: 'הִרְחִיב, רָחָב, רְחוֹב', cat: 'nature', level: 1 },
            { letters: ['צ','ר','ר'], meaning: 'Сужать, узкий / беда', ex: 'הֵצַר, צַר, צָרָה', cat: 'nature', level: 2 },
            { letters: ['א','ר','ך'], meaning: 'Удлинять, длинный, длина', ex: 'הֶאֱרִיךְ, אָרוֹךְ, אוֹרֶךְ', cat: 'nature', level: 1 },
            { letters: ['ק','צ','ר'], meaning: 'Укорачивать, короткий, краткость', ex: 'קִצֵּר, קָצָר, קִיצּוּר', cat: 'nature', level: 1 },
            { letters: ['ח','ז','ק'], meaning: 'Укреплять, сильный, сила', ex: 'חִזֵּק, חָזָק, חוֹזֶק', cat: 'nature', level: 1 },
            { letters: ['ח','ל','ש'], meaning: 'Ослабевать, слабый, слабость', ex: 'נֶחֱלַשׁ, חַלָּשׁ, חוּלְשָׁה', cat: 'nature', level: 2 },
            { letters: ['י','פ','ה'], meaning: 'Украшать, красивый, красота', ex: 'יָפֶה, יוֹפִי, יִפָּה', cat: 'nature', level: 1 },
            { letters: ['כ','ע','ר'], meaning: 'Уродовать, некрасивый', ex: 'כִּעֵר, מְכוֹעָר', cat: 'nature', level: 2 },
            { letters: ['צ','מ','ח'], meaning: 'Расти (о растениях), растение', ex: 'צָמַח, צֶמַח, צְמִיחָה', cat: 'nature', level: 2 },
            { letters: ['פ','ר','ח'], meaning: 'Цвести, цветок, цветение', ex: 'פָּרַח, פֶּרַח, פְּרִיחָה', cat: 'nature', level: 2 },
            { letters: ['נ','ש','ב'], meaning: 'Дуть (о ветре), порыв ветра', ex: 'נָשַׁב, מַשָּׁב', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ח'], meaning: 'Восходить (о солнце), восход, восток', ex: 'זָרַח, זְרִיחָה, מִזְרָח', cat: 'nature', level: 2 },
            { letters: ['ג','ש','ם'], meaning: 'Осуществлять / дождь', ex: 'הִגְשִׁים, גֶּשֶׁם, הַגְשָׁמָה', cat: 'nature', level: 2 },
            { letters: ['ק','פ','א'], meaning: 'Замерзать, замороженный', ex: 'קָפָא, קָפוּא, קִפָּאוֹן', cat: 'nature', level: 3 },
            { letters: ['ר','ת','ח'], meaning: 'Кипеть, кипяток', ex: 'רָתַח, רְתִיחָה', cat: 'nature', level: 3 },
            { letters: ['ב','ע','ר'], meaning: 'Гореть, пожар', ex: 'בָּעַר, תַּבְעֵרָה', cat: 'nature', level: 3 },
            { letters: ['כ','ב','ה'], meaning: 'Гасить, тушить, пожарный', ex: 'כִּבָּה, כַּבַּאי, כִּיבּוּי', cat: 'nature', level: 3 },
            { letters: ['ש','ק','ט'], meaning: 'Успокаиваться, тихий, тишина', ex: 'שָׁקַט, שֶׁקֶט', cat: 'nature', level: 1 },
            { letters: ['ר','ע','ש'], meaning: 'Шуметь, шум', ex: 'רָעַשׁ, רַעַשׁ, רוֹעֵשׁ', cat: 'nature', level: 2 },
            { letters: ['נ','ע','ם'], meaning: 'Быть приятным, приятный, мелодия', ex: 'נָעִים, נְעִימוּת', cat: 'nature', level: 1 },
            { letters: ['צ','ד','ק'], meaning: 'Быть правым, справедливость, праведник', ex: 'צָדַק, צֶדֶק, צַדִּיק', cat: 'speech', level: 2 },
            { letters: ['ט','ע','ה'], meaning: 'Ошибаться, ошибка', ex: 'טָעָה, טָעוּת', cat: 'speech', level: 1 },
            { letters: ['א','מ','ת'], meaning: 'Подтверждать истину, правда', ex: 'אִמֵּת, אֱמֶת, אֲמִיתִּי', cat: 'speech', level: 2 },
            { letters: ['ש','ק','ר'], meaning: 'Лгать, ложь, лжец', ex: 'שִׁקֵּר, שֶׁקֶר, שַׁקְרָן', cat: 'speech', level: 2 },
            { letters: ['כ','ע','ס'], meaning: 'Злиться, гнев', ex: 'כָּעַס, כַּעַס', cat: 'daily', level: 2 },
            { letters: ['ד','א','ג'], meaning: 'Беспокоиться, забота, тревога', ex: 'דָּאַג, דְּאָגָה', cat: 'daily', level: 2 },
            { letters: ['ק','ו','ה'], meaning: 'Надеяться, надежда', ex: 'קִוָּה, תִּקְוָה', cat: 'daily', level: 2 },
            { letters: ['ח','ל','ם'], meaning: 'Мечтать, видеть сон, мечта', ex: 'חָלַם, חֲלוֹם', cat: 'daily', level: 2 },
            // === СЛЕДУЮЩИЕ 100+ КОРНЕЙ (СЛОВАРНЫЙ ЗАПАС Б1–С1 И МЕРУБАИМ) ===
            { letters: ['ת','ש','ד','ר'], meaning: 'Транслировать, передавать сигнал (4 буквы)', ex: 'תִּשְׁדֵּר, לְתַשְׁדֵּר, תַּשְׁדִּיר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['א','ב','ח','ן'], meaning: 'Диагностировать, диагноз (4 буквы)', ex: 'אִבְחֵן, לְאַבְחֵן, אִבְחוּן', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ס','ב','ס','ד'], meaning: 'Субсидировать, субсидия (4 буквы)', ex: 'סִבְסֵד, לְסַבְסֵד, סִבְסוּד', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ת','מ','ר','ן'], meaning: 'Маневрировать, манёвр (4 буквы)', ex: 'תִּמְרֵן, לְתַמְרֵן, תַּמְרוּן', cat: 'action', level: 4, isQuad: true },
            { letters: ['ש','ד','ר','ג'], meaning: 'Апгрейдить, улучшать версию (4 буквы)', ex: 'שִׁדְרֵג, לְשַׁדְרֵג, שִׁדְרוּג', cat: 'speech', level: 3, isQuad: true, detailedId: 'shdrg' },
            { letters: ['ת','פ','ע','ל'], meaning: 'Эксплуатировать, оператор (4 буквы)', ex: 'תִּפְעֵל, לְתַפְעֵל, תִּפְעוּל', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ק','ט','ל','ג'], meaning: 'Каталогизировать, каталог (4 буквы)', ex: 'קִטְלֵג, לְקַטְלֵג, קִטְלוּג', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','ר','ב','ת'], meaning: 'Окультуривать, культура (4 буквы)', ex: 'תַּרְבּוּת, לְתַרְבֵּת', cat: 'speech', level: 3, isQuad: true },
            { letters: ['מ','ס','ג','ר'], meaning: 'Обрамлять, рамка, столяр (4 буквы)', ex: 'מִסְגֵּר, לְמַסְגֵּר, מִסְגֶּרֶת', cat: 'daily', level: 3, isQuad: true },
            { letters: ['א','פ','ש','ר'], meaning: 'Позволять, возможность, возможный (4 буквы)', ex: 'אִפְשֵׁר, לְאַפְשֵׁר, אֶפְשָׁרוּת', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ש','כ','נ','ע'], meaning: 'Убеждать, убеждение (4 буквы)', ex: 'שִׁכְנֵעַ, לְשַׁכְנֵעַ, שִׁכְנוּעַ', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','מ','צ','ם'], meaning: 'Сокращать, экономить, сокращение (4 буквы)', ex: 'צִמְצֵם, לְצַמְצֵם, צִמְצוּם', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','פ','ט'], meaning: 'Судить, судья, предложение', ex: 'שָׁפַט, שׁוֹפֵט, מִשְׁפָּט', cat: 'speech', level: 2, detailedId: 'shpt' },
            { letters: ['ח','ק','ק'], meaning: 'Законодательствовать, закон', ex: 'חָקַק, חוֹק, חֻקָּה', cat: 'speech', level: 3 },
            { letters: ['מ','ל','ך'], meaning: 'Царствовать, царь, королевство', ex: 'מָלַךְ, מֶלֶךְ, מַמְלָכָה', cat: 'daily', level: 2 },
            { letters: ['ע','ו','ד'], meaning: 'Свидетельствовать, свидетельство, ещё', ex: 'הֵעִיד, עֵדוּת, תְּעוּדָה', cat: 'speech', level: 3 },
            { letters: ['ד','ו','ן'], meaning: 'Обсуждать, судить, дискуссия', ex: 'דָּן, דִּיּוּן, דִּין', cat: 'speech', level: 3 },
            { letters: ['י','ע','ץ'], meaning: 'Советовать, советник, консультация', ex: 'יָעַץ, יוֹעֵץ, עֵצָה', cat: 'speech', level: 3 },
            { letters: ['נ','א','ם'], meaning: 'Выступать с речью, речь/выступление', ex: 'נָאַם, נְאוּם', cat: 'speech', level: 3 },
            { letters: ['כ','ר','ז'], meaning: 'Объявлять, объявление, плакат', ex: 'הִכְרִיז, הַכְרָזָה, כְּרָזָה', cat: 'speech', level: 3 },
            { letters: ['פ','ר','ש'], meaning: 'Толковать, объяснять / всадник', ex: 'פֵּרֵשׁ, פֵּירוּשׁ, פַּרְשָׁן', cat: 'speech', level: 3 },
            { letters: ['ב','א','ר'], meaning: 'Разъяснять, комментарий, колодец', ex: 'בֵּאֵר, בֵּיאוּר, בְּאֵר', cat: 'speech', level: 4 },
            { letters: ['ש','ב','ח'], meaning: 'Хвалить, похвала, улучшение', ex: 'שִׁיבֵּחַ, שֶׁבַח, מְשׁוּבָּח', cat: 'speech', level: 3 },
            { letters: ['ג','נ','ה'], meaning: 'Осуждать, порицание', ex: 'גִּינָּה, גִּינּוּי', cat: 'speech', level: 4 },
            { letters: ['ב','ק','ר'], meaning: 'Посещать / критиковать, визит, критика', ex: 'בִּיקֵּר, בִּיקּוּר, בִּיקּוֹרֶת', cat: 'speech', level: 2 },
            { letters: ['ל','ו','ן'], meaning: 'Жаловаться / ночевать, жалоба', ex: 'הִתְלוֹנֵן, תְּלוּנָה, מָלוֹן', cat: 'speech', level: 3 },
            { letters: ['נ','ח','ם'], meaning: 'Утешать, утешение', ex: 'נִיחֵם, נֶחָמָה', cat: 'speech', level: 3 },
            { letters: ['ע','ד','ד'], meaning: 'Подбадривать, поощрение', ex: 'עוֹדֵד, עִידּוּד', cat: 'speech', level: 3 },
            { letters: ['ה','ר','ה','ר'], meaning: 'Размышлять, раздумье (4 буквы)', ex: 'הִרְהֵר, לְהַרְהֵר, הִרְהוּר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ס','ו','ג'], meaning: 'Классифицировать, вид, сорт', ex: 'סִיוֵּג, סוּג, סִיוּוּג', cat: 'speech', level: 3 },
            { letters: ['נ','ס','ח'], meaning: 'Формулировать, формулировка, текст', ex: 'נִיסֵּחַ, נִיסּוּחַ, נוֹסַח', cat: 'speech', level: 4 },
            { letters: ['ד','ו','ח'], meaning: 'Отчитываться, отчёт', ex: 'דִּיוֵּחַ, דִּיוּוּחַ, דּוּ״חַ', cat: 'speech', level: 3 },
            { letters: ['ש','ד','ר'], meaning: 'Передавать (радио/ТВ), передача', ex: 'שִׁידֵּר, שִׁידּוּר, שַׁדְּרָן', cat: 'speech', level: 3 },
            { letters: ['ק','פ','ל'], meaning: 'Складывать, сгибать, складка', ex: 'קִיפֵּל, קִיפּוּל, מְקוּפָּל', cat: 'action', level: 2 },
            { letters: ['פ','ר','ס'], meaning: 'Расстилать, нарезать, ломоть', ex: 'פָּרַס, פְּרוּסָה', cat: 'action', level: 2 },
            { letters: ['כ','ר','ך'], meaning: 'Переплетать, том, обёртывать', ex: 'כָּרַךְ, כְּרִיכָה, כֶּרֶךְ', cat: 'action', level: 3 },
            { letters: ['ע','ט','ף'], meaning: 'Заворачивать, конверт, обёртка', ex: 'עָטַף, מַעֲטָפָה, עֲטִיפָה', cat: 'action', level: 2 },
            { letters: ['ד','ב','ק'], meaning: 'Клеить, прилипать, клей', ex: 'הִדְבִּיק, דֶּבֶק, מַדְבֵּקָה', cat: 'action', level: 2 },
            { letters: ['ג','ז','ר'], meaning: 'Резать, отрезать, указ', ex: 'גָּזַר, גְּזֵרָה, גֶּזֶר', cat: 'action', level: 2 },
            { letters: ['ח','ת','ך'], meaning: 'Резать, разрез, срез', ex: 'חָתַךְ, חֲתִיכָה, חִיתּוּךְ', cat: 'action', level: 2 },
            { letters: ['צ','ב','ע'], meaning: 'Красить, цвет, краска', ex: 'צָבַע, צֶבַע, צְבִיעָה', cat: 'action', level: 1 },
            { letters: ['צ','י','ר'], meaning: 'Рисовать, художник, рисунок', ex: 'צִיֵּר, צַיָּר, צִיּוּר', cat: 'action', level: 1 },
            { letters: ['פ','ס','ל'], meaning: 'Ваять / дисквалифицировать, скульптура', ex: 'פִּיסֵּל, פֶּסֶל, פַּסָּל', cat: 'action', level: 3 },
            { letters: ['נ','ג','ן'], meaning: 'Играть на инструменте, мелодия, музыкант', ex: 'נִיגֵּן, נַגָּן, מַנְגִּינָה', cat: 'action', level: 2 },
            { letters: ['צ','ל','ם'], meaning: 'Фотографировать, фотограф, снимок', ex: 'צִילֵּם, צַלָּם, צִילּוּם', cat: 'action', level: 2 },
            { letters: ['ק','ל','ט'], meaning: 'Записывать, улавливать, абсорбция', ex: 'קָלַט, הַקְלָטָה, קְלִיטָה', cat: 'action', level: 3 },
            { letters: ['ש','מ','ט'], meaning: 'Упускать, ронять, списание долга', ex: 'שָׁמַט, שְׁמִיטָה', cat: 'action', level: 4 },
            { letters: ['ת','ל','ה'], meaning: 'Вешать, зависеть, вешалка', ex: 'תָּלָה, תָּלוּי, מִתְלֶה', cat: 'action', level: 2 },
            { letters: ['נ','ו','ח'], meaning: 'Отдыхать, отдых, удобный', ex: 'נָח, מְנוּחָה, נוֹחַ', cat: 'action', level: 1 },
            { letters: ['ע','ו','ר'], meaning: 'Просыпаться, будить, город', ex: 'הִתְעוֹרֵר, עֵר, עִיר', cat: 'action', level: 2 },
            { letters: ['נ','ע','ל'], meaning: 'Запирать, обувать, туфля, замок', ex: 'נָעַל, נַעַל, מַנְעוּל', cat: 'action', level: 2 },
            { letters: ['ל','ח','ץ'], meaning: 'Нажимать, давить, давление, стресс', ex: 'לָחַץ, לַחַץ, לְחִיצָה', cat: 'action', level: 2 },
            { letters: ['ש','פ','ך'], meaning: 'Проливать, выливать, устье', ex: 'שָׁפַךְ, שְׁפִיכָה', cat: 'action', level: 2 },
            { letters: ['מ','ז','ג'], meaning: 'Наливать / смешивать, погода, кондиционер', ex: 'מָזַג, מֶזֶג, מַזְגָן', cat: 'action', level: 2 },
            { letters: ['ט','ב','ל'], meaning: 'Окунать, погружаться, таблица', ex: 'טָבַל, טְבִילָה, טַבְלָה', cat: 'action', level: 3 },
            { letters: ['ש','ט','ף'], meaning: 'Мыть пол/посуду, ополаскивать, поток', ex: 'שָׁטַף, שְׁטִיפָה, שֶׁטֶף', cat: 'action', level: 2 },
            { letters: ['נ','ג','ב'], meaning: 'Вытирать, полотенце, Негев (юг)', ex: 'נִיגֵּב, מַגֶּבֶת, נֶגֶב', cat: 'action', level: 2 },
            { letters: ['ס','ר','ק'], meaning: 'Расчёсывать / сканировать, расчёска', ex: 'סֵרֵק, מַסְרֵק, סְרִיקָה', cat: 'action', level: 2 },
            { letters: ['ח','ב','ר'], meaning: 'Соединять, друг, тетрадь, компания', ex: 'חָבֵר, חֶבְרָה, מַחְבֶּרֶת', cat: 'daily', level: 1 },
            { letters: ['פ','ג','ש'], meaning: 'Встречать, встреча', ex: 'פָּגַשׁ, פְּגִישָׁה, מִפְגָּשׁ', cat: 'daily', level: 1 },
            { letters: ['ח','ת','ן'], meaning: 'Жениться, свадьба, жених', ex: 'הִתְחַתֵּן, חֲתוּנָּה, חָתָן', cat: 'daily', level: 2 },
            { letters: ['ג','ר','ש'], meaning: 'Разводиться / изгонять, развод', ex: 'הִתְגָּרֵשׁ, גֵּירוּשִׁין, גָּרוּשׁ', cat: 'daily', level: 3 },
            { letters: ['א','ר','ח'], meaning: 'Принимать гостей, гость, отель', ex: 'אֵרֵחַ, אוֹרֵחַ, אֵירוּחַ', cat: 'daily', level: 2 },
            { letters: ['ש','כ','ן'], meaning: 'Соседствовать, сосед, район', ex: 'שָׁכֵן, שְׁכוּנָה', cat: 'daily', level: 2 },
            { letters: ['א','ז','ר','ח'], meaning: 'Давать гражданство, гражданин (4 буквы)', ex: 'אֶזְרָח, אֶזְרָחוּת', cat: 'daily', level: 3, isQuad: true },
            { letters: ['נ','ס','ך'], meaning: 'Князь / возливать', ex: 'נָסִיךְ, נְסִיכָה', cat: 'daily', level: 3 },
            { letters: ['צ','ב','א'], meaning: 'Служить в армии, армия, военный', ex: 'צָבָא, צְבָאִי', cat: 'daily', level: 2 },
            { letters: ['ל','ח','ם'], meaning: 'Воевать / хлеб, война', ex: 'נִלְחַם, מִלְחָמָה, לֶחֶם', cat: 'daily', level: 2 },
            { letters: ['פ','ק','ד'], meaning: 'Приказывать, командир, депозит', ex: 'פָּקַד, מְפַקֵּד, פִּיקָּדוֹן', cat: 'daily', level: 3 },
            { letters: ['ת','מ','ך'], meaning: 'Поддерживать, поддержка', ex: 'תָּמַךְ, תְּמִיכָה, תּוֹמֵךְ', cat: 'daily', level: 3 },
            { letters: ['ס','י','ע'], meaning: 'Помогать, содействие, помощь', ex: 'סִיֵּעַ, סִיּוּעַ', cat: 'daily', level: 3 },
            { letters: ['ט','פ','ל'], meaning: 'Ухаживать, лечить, уход', ex: 'טִיפֵּל, טִיפּוּל, מְטַפֵּל', cat: 'daily', level: 2 },
            { letters: ['ב','ר','ר'], meaning: 'Выяснять, отбирать, ясно', ex: 'בֵּרֵר, בֵּירוּר, בָּרוּר', cat: 'daily', level: 2 },
            { letters: ['ו','ד','א'], meaning: 'Убеждаться, удостоверять, точно', ex: 'וִידֵּא, וַדַּאי, וַדָּאוּת', cat: 'daily', level: 3 },
            { letters: ['ש','פ','ר'], meaning: 'Улучшать, улучшение', ex: 'שִׁיפֵּר, שִׁיפּוּר, מְשׁוּפָּר', cat: 'daily', level: 2 },
            { letters: ['ק','ל','ק','ל'], meaning: 'Портить, ломать, поломка (4 буквы)', ex: 'קִלְקֵל, לְקַלְקֵל, קִלְקוּל', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ח','ל','ף'], meaning: 'Менять, обменивать, замена', ex: 'הֶחֱלִיף, חִילוּף, תַּחֲלִיף', cat: 'daily', level: 2 },
            { letters: ['ת','ר','ם'], meaning: 'Жертвовать, вклад, пожертвование', ex: 'תָּרַם, תְּרוּמָה, תּוֹרֵם', cat: 'daily', level: 3 },
            { letters: ['ש','ו','ה'], meaning: 'Быть равным, сравнивать, равный', ex: 'שָׁוֶה, הַשְׁוָאָה, שִׁיוְיוֹן', cat: 'daily', level: 3 },
            { letters: ['ע','ד','ף'], meaning: 'Предпочитать, предпочтение, сдача', ex: 'הֶעֱדִיף, עֲדִיפוּת, עוֹדֶף', cat: 'daily', level: 3 },
            { letters: ['א','ו','ר'], meaning: 'Светить, свет, освещение', ex: 'אוֹר, תְּאוּרָה, מָאוֹר', cat: 'nature', level: 1 },
            { letters: ['ח','ש','ך'], meaning: 'Темнеть, темнота', ex: 'חוֹשֶׁךְ, חֲשֵׁכָה, מַחְשָׁךְ', cat: 'nature', level: 1 },
            { letters: ['נ','צ','ץ'], meaning: 'Блестеть, искра, почка', ex: 'נָצַץ, נִיצוֹץ', cat: 'nature', level: 4 },
            { letters: ['ר','ע','ם'], meaning: 'Греметь, гром', ex: 'רָעַם, רַעַם', cat: 'nature', level: 3 },
            { letters: ['ב','ר','ק'], meaning: 'Сверкать, молния, блеск', ex: 'בָּרַק, בָּרָק, מַבְרִיק', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ם'], meaning: 'Течь, поток, течение, ток', ex: 'זָרַם, זֶרֶם, זְרִימָה', cat: 'nature', level: 3 },
            { letters: ['ט','פ','ט','ף'], meaning: 'Капать, моросить, капля (4 буквы)', ex: 'טִפְטֵף, לְטַפְטֵף, טִפְטוּף', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','ב','ט'], meaning: 'Прорастать, росток', ex: 'נָבַט, נֶבֶט, הַנְבָּטָה', cat: 'nature', level: 4 },
            { letters: ['ק','ט','ף'], meaning: 'Срывать плоды, сбор урожая', ex: 'קָטַף, קְטִיף', cat: 'nature', level: 3 },
            { letters: ['ז','ר','ע'], meaning: 'Сеять, семя, посев', ex: 'זָרַע, זֶרַע, זְרִיעָה', cat: 'nature', level: 3 },
            { letters: ['ח','ר','ש'], meaning: 'Пахать / быть глухим', ex: 'חָרַשׁ, חֲרִישָׁה, חֵרֵשׁ', cat: 'nature', level: 3 },
            { letters: ['ר','ק','ב'], meaning: 'Гнить, гниль', ex: 'רָקַב, רָקוּב, רִיקָּבוֹן', cat: 'nature', level: 3 },
            { letters: ['פ','ר','ד'], meaning: 'Разделять, расставаться, отдельный', ex: 'נִפְרַד, פְּרֵידָה, מוּפְרָד', cat: 'nature', level: 2 },
            { letters: ['א','ח','ד'], meaning: 'Объединять, один, единство', ex: 'אִיחֵד, אֶחָד, אִחוּד', cat: 'nature', level: 2 },
            { letters: ['כ','פ','ל'], meaning: 'Умножать, удваивать, двойной', ex: 'כָּפַל, כֶּפֶל, כָּפוּל', cat: 'nature', level: 2 },
            { letters: ['פ','ח','ת'], meaning: 'Уменьшать, меньше, минус', ex: 'פָּחַת, פָּחוֹת, הַפְחָתָה', cat: 'nature', level: 3 },
            { letters: ['י','ס','ף'], meaning: 'Добавлять, дополнение', ex: 'הוֹסִיף, תּוֹסֶפֶת, הוֹסָפָה', cat: 'nature', level: 2 },
            { letters: ['מ','ע','ט'], meaning: 'Уменьшать, мало, немного', ex: 'מְעַט, מִיעוּט', cat: 'nature', level: 2 },
            { letters: ['ר','ב','ה'], meaning: 'Умножать, много, большинство', ex: 'הִרְבָּה, הַרְבֵּה, רוֹב', cat: 'nature', level: 2 },
            { letters: ['ת','מ','ד'], meaning: 'Постоянно продолжать, всегда', ex: 'הִתְמִיד, תָּמִיד, הַתְמָדָה', cat: 'nature', level: 3 },
            { letters: ['ע','ת','ד'], meaning: 'Готовить к будущему, будущее', ex: 'עָתִיד, עֲתִידִי', cat: 'nature', level: 2 },
            { letters: ['ה','ו','ה'], meaning: 'Быть, настоящее время, бытие', ex: 'הָוָה, הוֹוֶה', cat: 'nature', level: 3 },
            { letters: ['ב','ה','ל'], meaning: 'Пугать, паника, испуг', ex: 'נִבְהַל, בֶּהָלָה', cat: 'daily', level: 2 },
            { letters: ['פ','ל','א'], meaning: 'Удивлять, чудо, удивительный', ex: 'הִתְפַּלֵּא, פֶּלֶא, נִפְלָא', cat: 'daily', level: 3 },
            { letters: ['ר','ג','ש'], meaning: 'Чувствовать, волновать, эмоция', ex: 'הִרְגִּישׁ, רֶגֶשׁ, הַרְגָּשָׁה', cat: 'daily', level: 2 },
            { letters: ['ר','ג','ע'], meaning: 'Успокаиваться, минута, спокойный', ex: 'נִרְגַּע, רֶגַע, רָגוּעַ', cat: 'daily', level: 2 },
            { letters: ['ע','צ','ב'], meaning: 'Грустить / оформлять, грусть, нерв', ex: 'עָצוּב, עֶצֶב, עִיצּוּב', cat: 'daily', level: 2 },
            { letters: ['ג','א','ה'], meaning: 'Гордиться, гордый, гордость', ex: 'גֵּאֶה, גַּאֲוָה', cat: 'daily', level: 3 },
            { letters: ['ב','ו','ש'], meaning: 'Стыдиться, стыд, застенчивый', ex: 'הִתְבַּיֵּשׁ, בּוּשָׁה, בַּיְשָׁן', cat: 'daily', level: 2 },
            { letters: ['ק','נ','א'], meaning: 'Ревновать, завидовать, ревность', ex: 'קִנֵּא, קִנְאָה, קַנַּאי', cat: 'daily', level: 3 },
            { letters: ['ס','ל','ח'], meaning: 'Прощать, извинение, прощение', ex: 'סָלַח, סְלִיחָה', cat: 'daily', level: 1 },
            { letters: ['נ','ק','ם'], meaning: 'Мстить, месть', ex: 'נָקַם, נְקָמָה', cat: 'daily', level: 4 },
            // === СЛЕДУЮЩИЕ 100+ КОРНЕЙ (ЯДРО СЛОВАРЯ 450+ КОРНЕЙ ИВРИТА) ===
            { letters: ['ת','ח','ק','ר'], meaning: 'Расследовать, допрашивать, опрос (4 буквы)', ex: 'תִּחְקֵר, לְתַחְקֵר, תַּחְקִיר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['מ','ל','כ','ד'], meaning: 'Заманивать в ловушку, капкан (4 буквы)', ex: 'מִלְכֵּד, לְמַלְכֵּד, מַלְכּוֹדֶת', cat: 'action', level: 4, isQuad: true },
            { letters: ['ש','ר','ב','ט'], meaning: 'Набрасывать эскиз, черкать (4 буквы)', ex: 'שִׁרְבֵּט, לְשַׁרְבֵּט, שִׁרְבּוּט', cat: 'action', level: 4, isQuad: true },
            { letters: ['פ','ע','נ','ח'], meaning: 'Расшифровывать, дешифровка (4 буквы)', ex: 'פִּעְנֵחַ, לְפַעְנֵחַ, פִּעְנוּחַ', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','ד','ל','ק'], meaning: 'Заправлять топливом, заправка (4 буквы)', ex: 'תִּדְלֵק, לְתַדְלֵק, תִּדְלוּק', cat: 'daily', level: 3, isQuad: true },
            { letters: ['מ','ח','ז','ר'], meaning: 'Перерабатывать вторсырьё, рециклинг (4 буквы)', ex: 'מִחְזֵר, לְמַחְזֵר, מִחְזוּר', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ת','ק','צ','ב'], meaning: 'Бюджетировать, бюджет (4 буквы)', ex: 'תִּקְצֵב, לְתַקְצֵב, תַּקְצִיב', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ח','ש','ב','ן'], meaning: 'Подсчитывать, вести расчёт, счёт (4 буквы)', ex: 'חִשְׁבֵּן, לְחַשְׁבֵּן, חֶשְׁבּוֹן', cat: 'speech', level: 4, isQuad: true },
            { letters: ['פ','ר','נ','ס'], meaning: 'Кормить семью, зарабатывать на жизнь (4 буквы)', ex: 'פִּרְנֵס, לְפַרְנֵס, פַּרְנָסָה', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ק','ר','צ','ף'], meaning: 'Скрести, чистить щёткой (4 буквы)', ex: 'קִרְצֵף, לְקַרְצֵף, קִרְצוּף', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ב','ר','כ','ש'], meaning: 'Копошиться, роиться (4 буквы)', ex: 'בִּרְכֵּשׁ, לְבַרְכֵּשׁ', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ט','א','ט','א'], meaning: 'Подметать, метла, веник (4 буквы)', ex: 'טִאטֵא, לְטַאטֵא, מַטְאֲטֵא', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ג','ע','ג','ע'], meaning: 'Скучать, тосковать, тоска (4 буквы)', ex: 'הִתְגַּעְגֵּעַ, לְהִתְגַּעְגֵּעַ, גַּעְגּוּעַ', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ש','ע','ש','ע'], meaning: 'Развлекать, игрушка, развлечение (4 буквы)', ex: 'שִׁעֲשֵׁעַ, לְשַׁעֲשֵׁעַ, שַׁעֲשׁוּעַ', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ד','ג','ד','ג'], meaning: 'Щекотать, щекотка (4 буквы)', ex: 'דִּגְדֵּג, לְדַגְדֵּג, דִּגְדּוּג', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ת','ע','ד'], meaning: 'Документировать, документ, удостоверение', ex: 'תִּיעֵד, תִּיעוּד, תְּעוּדָה', cat: 'speech', level: 3 },
            { letters: ['ס','ק','ר'], meaning: 'Обозревать, опрос, обзор', ex: 'סָקַר, סֶקֶר, סְקִירָה', cat: 'speech', level: 3 },
            { letters: ['ח','ז','ה'], meaning: 'Прогнозировать / смотреть, прогноз, пьеса', ex: 'חָזָה, תַּחֲזִית, מַחֲזֶה', cat: 'speech', level: 3 },
            { letters: ['נ','ב','א'], meaning: 'Предсказывать, пророк, пророчество', ex: 'נִבָּא, נָבִיא, נְבוּאָה', cat: 'speech', level: 4 },
            { letters: ['ה','ג','ה'], meaning: 'Произносить / руль, идея, слог', ex: 'הָגָה, הֶגֶה, הֲגִיָּה', cat: 'speech', level: 4 },
            { letters: ['ל','ח','ש'], meaning: 'Шептать, шёпот', ex: 'לָחַשׁ, לַחַשׁ, לְחִישָׁה', cat: 'speech', level: 3 },
            { letters: ['צ','ע','ק'], meaning: 'Кричать, крик', ex: 'צָעַק, צְעָקָה', cat: 'speech', level: 1 },
            { letters: ['ז','ע','ק'], meaning: 'Вопить, взывать, сирена/тревога', ex: 'זָעַק, אַזְעָקָה, זְעָקָה', cat: 'speech', level: 3 },
            { letters: ['ש','ת','ק'], meaning: 'Молчать, тишина, молчание', ex: 'שָׁתַק, שְׁתִיקָה', cat: 'speech', level: 1 },
            { letters: ['ב','ר','ך'], meaning: 'Благословлять, колено, поздравление', ex: 'בֵּירֵךְ, בְּרָכָה, בֶּרֶךְ', cat: 'speech', level: 2 },
            { letters: ['ג','ד','ף'], meaning: 'Ругать, оскорблять, брань', ex: 'גִּידֵּף, גִּידּוּף', cat: 'speech', level: 4 },
            { letters: ['ש','ד','ל'], meaning: 'Уговаривать, стараться, лоббист', ex: 'שִׁידֵּל, הִשְׁתַּדֵּל, שַׁדְּלָן', cat: 'speech', level: 3 },
            { letters: ['כ','ח','ש'], meaning: 'Отрицать, опровергать, отрицание', ex: 'הִכְחִישׁ, הַכְחָשָׁה', cat: 'speech', level: 4 },
            { letters: ['י','ד','ה'], meaning: 'Благодарить / признаваться, спасибо', ex: 'הוֹדָה, תּוֹדָה, הוֹדָאָה', cat: 'speech', level: 2 },
            { letters: ['ע','ת','ר'], meaning: 'Подавать петицию, ходатайство', ex: 'עָתַר, עֲתִירָה', cat: 'speech', level: 4 },
            { letters: ['ע','ר','ע','ר'], meaning: 'Обжаловать, апелляция, расшатывать (4 буквы)', ex: 'עִרְעֵר, לְעַרְעֵר, עִרְעוּר', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ח','ת','ם'], meaning: 'Подписывать, подпись, печать', ex: 'חָתַם, חֲתִימָה, חוֹתֶמֶת', cat: 'speech', level: 2 },
            { letters: ['ר','ש','ם'], meaning: 'Записывать, регистрировать, впечатление', ex: 'רָשַׁם, רְשִׁימָה, רוֹשֶׁם', cat: 'speech', level: 2 },
            { letters: ['מ','נ','ה'], meaning: 'Считать, назначать, порция, подписчик', ex: 'מָנָה, מִנָּה, מָנוּי', cat: 'speech', level: 3 },
            { letters: ['צ','ל','ל'], meaning: 'Нырять / звенеть, дайвинг, подводная лодка', ex: 'צָלַל, צְלִילָה, צוֹלֶלֶת', cat: 'action', level: 3 },
            { letters: ['ט','ב','ע'], meaning: 'Тонуть / чеканить, кольцо, природа', ex: 'טָבַע, טַבַּעַת, טֶבַע', cat: 'action', level: 3 },
            { letters: ['צ','ו','ף'], meaning: 'Плыть по поверхности, всплывать, поплавок', ex: 'צָף, מָצוֹף', cat: 'action', level: 3 },
            { letters: ['ג','ל','ש'], meaning: 'Кататься на лыжах/сёрфе, сёрфить в сети', ex: 'גָּלַשׁ, גְּלִישָׁה, גּוֹלֵשׁ', cat: 'action', level: 2 },
            { letters: ['ר','כ','ב'], meaning: 'Ехать верхом / на велосипеде, поезд, состав', ex: 'רָכַב, רַכֶּבֶת, רֶכֶב', cat: 'action', level: 2 },
            { letters: ['ח','ת','ר'], meaning: 'Грести / стремиться к цели, гребля', ex: 'חָתַר, חֲתִירָה', cat: 'action', level: 4 },
            { letters: ['ש','ו','ט'], meaning: 'Плыть на судне, круиз, весло', ex: 'שָׁט, שַׁיִט, מָשׁוֹט', cat: 'action', level: 2 },
            { letters: ['נ','ח','ת'], meaning: 'Приземляться, посадка самолёта', ex: 'נָחַת, נְחִיתָה', cat: 'action', level: 2 },
            { letters: ['נ','ס','ק'], meaning: 'Взлетать, резкий рост, взлёт', ex: 'נָסַק, נְסִיקָה', cat: 'action', level: 4 },
            { letters: ['ס','ע','ד'], meaning: 'Обедать / поддерживать, ресторан, уход', ex: 'סָעַד, מִסְעָדָה, סְעוּדָה', cat: 'daily', level: 2 },
            { letters: ['ק','צ','ץ'], meaning: 'Мелко рубить, котлета, нарезка', ex: 'קָצַץ, קְצִיצָה', cat: 'daily', level: 3 },
            { letters: ['ט','ח','ן'], meaning: 'Молоть, перемалывать, мельница, тхина', ex: 'טָחַן, טְחִינָה, טַחֲנָה', cat: 'daily', level: 3 },
            { letters: ['ב','ח','ש'], meaning: 'Помешивать ложкой, размешивание', ex: 'בָּחַשׁ, בְּחִישָׁה', cat: 'daily', level: 3 },
            { letters: ['צ','ל','ה'], meaning: 'Жарить на огне/гриле, жаркое', ex: 'צָלָה, צָלִי, צְלִיָּה', cat: 'daily', level: 3 },
            { letters: ['ט','ג','ן'], meaning: 'Жарить на сковороде, жареный', ex: 'טִיגֵּן, טִיגּוּן, מְטוּגָּן', cat: 'daily', level: 2 },
            { letters: ['ק','ל','ף'], meaning: 'Чистить кожуру, кожура, карта', ex: 'קִילֵּף, קְלִיפָּה, קְלָף', cat: 'daily', level: 2 },
            { letters: ['ס','ח','ט'], meaning: 'Выжимать (сок/бельё), соковыжималка', ex: 'סָחַט, סְחִיטָה, מַסְחֵטָה', cat: 'daily', level: 2 },
            { letters: ['ת','פ','ר'], meaning: 'Шить, шов, портной', ex: 'תָּפַר, תֶּפֶר, תַּפָּר', cat: 'action', level: 2 },
            { letters: ['ס','ר','ג'], meaning: 'Вязать, вязание, кипа', ex: 'סָרַג, סְרִיגָה, סְרִיג', cat: 'action', level: 3 },
            { letters: ['ר','ק','ם'], meaning: 'Вышивать, вышивка, ткань', ex: 'רָקַם, רִקְמָה', cat: 'action', level: 3 },
            { letters: ['צ','ב','ר'], meaning: 'Накапливать, собирать, куча', ex: 'צָבַר, צְבִירָה', cat: 'action', level: 3 },
            { letters: ['פ','ר','ק'], meaning: 'Разбирать на части / разгружать, глава', ex: 'פֵּירֵק, פֵּירוּק, פֶּרֶק', cat: 'action', level: 2 },
            { letters: ['ק','ד','ח'], meaning: 'Сверлить, дрель, лихорадка', ex: 'קָדַח, מַקְדֵּחָה, קַדַּחַת', cat: 'action', level: 3 },
            { letters: ['ד','פ','ק'], meaning: 'Стучать, пульс, страница', ex: 'דָּפַק, דּוֹפֶק, דְּפִיקָה', cat: 'action', level: 2 },
            { letters: ['ש','פ','ץ'], meaning: 'Ремонтировать квартиру, ремонт', ex: 'שִׁיפֵּץ, שִׁיפּוּץ', cat: 'daily', level: 2 },
            { letters: ['צ','י','ד'], meaning: 'Снаряжать / охотиться, оборудование, охота', ex: 'צִיֵּד, צִיוּד, צַיִד', cat: 'action', level: 2 },
            { letters: ['ח','ס','ן'], meaning: 'Вакцинировать, укреплять, прививка, иммунитет', ex: 'חִיסֵּן, חִיסּוּן, חוֹסֶן', cat: 'daily', level: 3 },
            { letters: ['ז','ה','ם'], meaning: 'Загрязнять, инфицировать, инфекция, загрязнение', ex: 'זִיהֵם, זִיהוּם, מְזוֹהָם', cat: 'daily', level: 3 },
            { letters: ['ט','ה','ר'], meaning: 'Очищать, чистый (ритуально), чистота', ex: 'טִיהֵר, טָהוֹר, טָהֳרָה', cat: 'daily', level: 4 },
            { letters: ['פ','צ','ע'], meaning: 'Ранить, рана, раненый', ex: 'פָּצַע, פֶּצַע, פָּצוּעַ', cat: 'daily', level: 2 },
            { letters: ['ח','ב','ש'], meaning: 'Перевязывать / носить головной убор, повязка', ex: 'חָבַשׁ, תַּחְבּוֹשֶׁת, חוֹבֵשׁ', cat: 'daily', level: 3 },
            { letters: ['ש','ע','ל'], meaning: 'Кашлять, кашель', ex: 'הִשְׁתַּעֵל, שִׁיעוּל', cat: 'daily', level: 2 },
            { letters: ['ע','ט','ש'], meaning: 'Чихать, чихание', ex: 'הִתְעַטֵּשׁ, עִיטוּשׁ', cat: 'daily', level: 3 },
            { letters: ['ג','ר','ד'], meaning: 'Чесать, царапать, зуд', ex: 'גֵּירֵד, גֵּירוּד', cat: 'daily', level: 3 },
            { letters: ['נ','פ','ח'], meaning: 'Надувать, объём, кузнец', ex: 'נִיפֵּחַ, נֶפַח, נַפָּח', cat: 'daily', level: 3 },
            { letters: ['ע','ר','ב'], meaning: 'Ручаться / смешивать, вечер, поручитель', ex: 'עָרַב, עֶרֶב, עֲרֵבוּת', cat: 'daily', level: 3 },
            { letters: ['ל','ו','ה'], meaning: 'Брать в долг / сопровождать, ссуда, сопровождение', ex: 'לָוָה, הַלְוָאָה, לִיוּוּי', cat: 'daily', level: 3 },
            { letters: ['פ','ר','ע'], meaning: 'Оплачивать долг / нарушать порядок', ex: 'פָּרַע, פֵּירָעוֹן, הַפְרָעָה', cat: 'daily', level: 4 },
            { letters: ['ק','נ','ס'], meaning: 'Штрафовать, штраф', ex: 'קָנַס, קְנָס', cat: 'daily', level: 3 },
            { letters: ['פ','צ','ה'], meaning: 'Компенсировать, компенсация', ex: 'פִּיצָּה, פִּיצּוּי', cat: 'daily', level: 3 },
            { letters: ['ת','ב','ע'], meaning: 'Подавать иск, требовать, иск', ex: 'תָּבַע, תְּבִיעָה, תּוֹבֵעַ', cat: 'daily', level: 3 },
            { letters: ['כ','ב','ש'], meaning: 'Завоёвывать / мариновать, оккупация, соленья', ex: 'כָּבַשׁ, כִּיבּוּשׁ, כָּבוּשׁ', cat: 'daily', level: 3 },
            { letters: ['מ','ר','ד'], meaning: 'Бунтовать, восстание, бунтарь', ex: 'מָרַד, מֶרֶד, מוֹרֵד', cat: 'daily', level: 3 },
            { letters: ['ש','ל','ט'], meaning: 'Властвовать, управлять, пульт, вывеска', ex: 'שָׁלַט, שִׁילְטוֹן, שַׁלָּט', cat: 'daily', level: 2 },
            { letters: ['י','ס','ד'], meaning: 'Основывать, фундамент, основатель', ex: 'יִיסֵּד, יְסוֹד, מְיַיסֵּד', cat: 'daily', level: 3 },
            { letters: ['ק','י','ם'], meaning: 'Существовать, выполнять, существование', ex: 'קִיֵּים, קִיּוּם, קַיָּים', cat: 'daily', level: 2 },
            { letters: ['ת','ו','ך'], meaning: 'Посредничать, центр, середина, посредник', ex: 'תִּיוֵּךְ, תָּוֶךְ, מְתַוֵּךְ', cat: 'daily', level: 3 },
            { letters: ['ג','ש','ר'], meaning: 'Наводить мосты, мост, медиация', ex: 'גִּישֵּׁר, גֶּשֶׁר, גִּישׁוּר', cat: 'daily', level: 3 },
            { letters: ['ש','ק','ף'], meaning: 'Отражать, прозрачный, слайд', ex: 'שִׁיקֵּף, שָׁקוּף, שְׁקִיפוּת', cat: 'nature', level: 3 },
            { letters: ['ס','נ','ו','ר'], meaning: 'Ослеплять, ослепление (4 буквы)', ex: 'סִנְוֵר, לְסַנְוֵר, סִנְווּר', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ע','מ','ם'], meaning: 'Тусклый, приглушённый / народ', ex: 'עָמוּם, עַם, עַמִּים', cat: 'nature', level: 4 },
            { letters: ['ח','ס','פ','ס'], meaning: 'Делать шершавым, грубый (4 буквы)', ex: 'חִסְפֵּס, מְחוּסְפָּס', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ע','ג','ל'], meaning: 'Округлять, круг, круглый', ex: 'עִיגֵּל, עִיגּוּל, עָגוֹל', cat: 'nature', level: 2 },
            { letters: ['ר','ב','ע'], meaning: 'Возводить в квадрат, квадрат, четверть', ex: 'רִיבֵּעַ, רִיבּוּעַ, רֶבַע', cat: 'nature', level: 2 },
            { letters: ['ש','ל','ש'], meaning: 'Утраивать, треугольник, третий', ex: 'שִׁילֵּשׁ, מְשׁוּלָּשׁ, שְׁלִישִׁי', cat: 'nature', level: 2 },
            { letters: ['י','ש','ר'], meaning: 'Выпрямлять, прямой, честный', ex: 'יִישֵּׁר, יָשָׁר, יוֹשֶׁר', cat: 'nature', level: 2 },
            { letters: ['ע','ק','ם'], meaning: 'Искривлять, кривой, изгиб', ex: 'עִיקֵּם, עָקוֹם', cat: 'nature', level: 3 },
            { letters: ['ע','מ','ק'], meaning: 'Углублять, глубокий, долина, глубина', ex: 'הֶעֱמִיק, עָמוֹק, עֵמֶק', cat: 'nature', level: 2 },
            { letters: ['ש','ט','ח'], meaning: 'Расстилать, поверхность, территория, плоский', ex: 'שָׁטַח, שֶׁטַח, שָׁטוּחַ', cat: 'nature', level: 2 },
            { letters: ['ג','ב','ל'], meaning: 'Граничить, граница, ограничение', ex: 'גָּבַל, גְּבוּל, הַגְבָּלָה', cat: 'nature', level: 2 },
            { letters: ['ק','צ','ה'], meaning: 'Край, конец, предел', ex: 'קָצֶה, קִיצוֹנִי', cat: 'nature', level: 3 },
            { letters: ['מ','ר','כ','ז'], meaning: 'Центрировать, центр, центральный (4 буквы)', ex: 'מִרְכֵּז, מֶרְכָּז, מֶרְכָּזִי', cat: 'nature', level: 2, isQuad: true },
            { letters: ['פ','נ','ם'], meaning: 'Усваивать, внутрь, лицо, внутренний', ex: 'הִפְנִים, פְּנִים, פְּנִימִי', cat: 'nature', level: 3 },
            { letters: ['ח','ו','ץ'], meaning: 'Внешний, улица, наружу', ex: 'חוּץ, חִיצוֹנִי', cat: 'nature', level: 2 },
            { letters: ['א','ט','ט'], meaning: 'Замедлять, медленный, медленно', ex: 'הֵאֵט, אִיטִּי, לְאַט', cat: 'nature', level: 2 },
            { letters: ['ד','ל','ק'], meaning: 'Гореть (о свете/огне), зажигать, топливо', ex: 'דָּלַק, הִדְלִיק, דֶּלֶק', cat: 'nature', level: 2 },
            { letters: ['נ','ז','ל'], meaning: 'Течь, капать, жидкость, насморк', ex: 'נָזַל, נוֹזֵל, נַזֶּלֶת', cat: 'nature', level: 3 },
            { letters: ['ג','ז','ז'], meaning: 'Стричь шерсть/газон, стрижка', ex: 'גָּזַז, גֵּז', cat: 'nature', level: 4 },
            { letters: ['נ','ש','ר'], meaning: 'Опадать (о листьях/волосах), орёл', ex: 'נָשַׁר, נְשִׁירָה, נֶשֶׁר', cat: 'nature', level: 3 },
            { letters: ['ל','ב','ן'], meaning: 'Отбеливать, белый, луна', ex: 'הִלְבִּין, לָבָן, לְבָנָה', cat: 'nature', level: 1 },
            { letters: ['ש','ח','ר'], meaning: 'Чернеть, чёрный, рассвет', ex: 'הִשְׁחִיר, שָׁחוֹר, שַׁחַר', cat: 'nature', level: 1 },
            { letters: ['א','ד','ם'], meaning: 'Краснеть, красный, человек, земля', ex: 'הֶאֱדִים, אָדוֹם, אָדָם', cat: 'nature', level: 1 },
            { letters: ['י','ר','ק'], meaning: 'Зеленеть, зелёный, овощи', ex: 'יָרוֹק, יְרָקוֹת', cat: 'nature', level: 1 },
            { letters: ['כ','ח','ל'], meaning: 'Синеть, синий, голубой', ex: 'כָּחוֹל, כְּחַלְחַל', cat: 'nature', level: 1 },
            { letters: ['צ','ה','ב'], meaning: 'Желтеть, жёлтый', ex: 'הִצְהִיב, צָהוֹב', cat: 'nature', level: 1 },
            // === ЗОЛОТОЙ ФОНД 500+ КОРНЕЙ ИВРИТА ===
            { letters: ['ת','ר','ג','ל'], meaning: 'Тренироваться, упражнение, тренировка (4 буквы)', ex: 'תִּרְגֵּל, לְתַרְגֵּל, תַּרְגִּיל', cat: 'speech', level: 2, isQuad: true },
            { letters: ['א','פ','י','ן'], meaning: 'Характеризовать, характеристика (4 буквы)', ex: 'אִפְיֵן, לְאַפְיֵן, אִפְיוּן', cat: 'speech', level: 4, isQuad: true },
            { letters: ['ת','מ','ח','ר'], meaning: 'Оценивать стоимость, калькуляция цен (4 буквы)', ex: 'תִּמְחֵר, לְתַמְחֵר, תִּמְחוּר', cat: 'daily', level: 4, isQuad: true },
            { letters: ['ת','ק','צ','ר'], meaning: 'Сокращать текст, резюме, конспект (4 буквы)', ex: 'תִּקְצֵר, לְתַקְצֵר, תַּקְצִיר', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ת','ח','מ','ן'], meaning: 'Хитрить, обходить правила (4 буквы)', ex: 'תִּחְמֵן, לְתַחְמֵן, תַּחְמוּן', cat: 'daily', level: 4, isQuad: true },
            { letters: ['מ','מ','ש','ק'], meaning: 'Сопрягать, интерфейс (4 буквы)', ex: 'מִמְשֵׁק, מִמְשָׁק', cat: 'speech', level: 4, isQuad: true },
            { letters: ['א','ת','ג','ר'], meaning: 'Бросать вызов, сложная задача (4 буквы)', ex: 'אִתְגֵּר, לְאַתְגֵּר, אֶתְגָּר', cat: 'daily', level: 3, isQuad: true },
            { letters: ['ש','כ','ל','ל'], meaning: 'Совершенствовать, модернизация (4 буквы)', ex: 'שִׁכְלֵל, לְשַׁכְלֵל, שִׁכְלוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ג','ל','ג','ל'], meaning: 'Катить, колесо, реинкарнация (4 буквы)', ex: 'גִּלְגֵּל, לְגַלְגֵּל, גַּלְגַּל', cat: 'action', level: 2, isQuad: true },
            { letters: ['נ','ד','נ','ד'], meaning: 'Качать, качели, надоедать (4 буквы)', ex: 'נִדְנֵד, לְנַדְנֵד, נַדְנֵדָה', cat: 'action', level: 2, isQuad: true },
            { letters: ['צ','ח','צ','ח'], meaning: 'Чистить зубы/обувь, полировка (4 буквы)', ex: 'צִחְצֵחַ, לְצַחְצֵחַ, צִחְצוּחַ', cat: 'daily', level: 2, isQuad: true },
            { letters: ['פ','ט','פ','ט'], meaning: 'Болтать, болтовня, болтун (4 буквы)', ex: 'פִּטְפֵּט, לְפַטְפֵּט, פַּטְפְּטָן', cat: 'speech', level: 2, isQuad: true },
            { letters: ['צ','פ','צ','ף'], meaning: 'Сигналить, пищать, твит/чириканье (4 буквы)', ex: 'צִפְצֵף, לְצַפְצֵף, צִפְצוּף', cat: 'speech', level: 3, isQuad: true },
            { letters: ['ר','ש','ר','ש'], meaning: 'Шуршать, шелест (4 буквы)', ex: 'רִשְׁרֵשׁ, לְרַשְׁרֵשׁ, רִשְׁרוּשׁ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','צ','נ','ץ'], meaning: 'Мерцать, мигать, поворотник (4 буквы)', ex: 'נִצְנֵץ, לְנַצְנֵץ, נִצְנוּץ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['ט','ל','ט','ל'], meaning: 'Трясти, качать, потрясение (4 буквы)', ex: 'טִלְטֵל, לְטַלְטֵל, טִלְטוּל', cat: 'action', level: 4, isQuad: true },
            { letters: ['פ','ל','ל'], meaning: 'Молиться, молитва, молитвенник', ex: 'הִתְפַּלֵּל, תְּפִילָּה', cat: 'speech', level: 2 },
            { letters: ['ק','ד','ש'], meaning: 'Освящать, святой, Кидуш, святыня', ex: 'קִידֵּשׁ, קָדוֹשׁ, קִידּוּשׁ', cat: 'speech', level: 2 },
            { letters: ['ח','ג','ג'], meaning: 'Праздновать, праздник, торжество', ex: 'חָגַג, חַג, חֲגִיגָה', cat: 'daily', level: 1 },
            { letters: ['צ','ו','ם'], meaning: 'Поститься, пост', ex: 'צָם, צוֹם', cat: 'daily', level: 2 },
            { letters: ['נ','ד','ר'], meaning: 'Давать обет, обет, редко', ex: 'נָדַר, נֶדֶר, נָדִיר', cat: 'speech', level: 4 },
            { letters: ['ש','ב','ע'], meaning: 'Клясться / насыщаться, клятва, сытый', ex: 'נִשְׁבַּע, שְׁבוּעָה, שָׂבֵעַ', cat: 'speech', level: 3 },
            { letters: ['ס','פ','ד'], meaning: 'Оплакивать, надгробная речь', ex: 'סָפַד, הֶסְפֵּד', cat: 'speech', level: 4 },
            { letters: ['ב','ש','ר'], meaning: 'Возвещать, радостная весть / мясо', ex: 'בִּישֵּׂר, בְּשׂוֹרָה, בָּשָׂר', cat: 'speech', level: 3 },
            { letters: ['ח','י','ד'], meaning: 'Загадывать, загадка', ex: 'חָד, חִידָה', cat: 'speech', level: 2 },
            { letters: ['ח','ר','ז'], meaning: 'Рифмовать / нанизывать, рифма, бусина', ex: 'חָרַז, חָרוּז', cat: 'speech', level: 3 },
            { letters: ['נ','ג','ד'], meaning: 'Противостоять / рассказывать, против, рассказ (Агада)', ex: 'הִתְנַגֵּד, נֶגֶד, הִגִּיד, הַגָּדָה', cat: 'speech', level: 2 },
            { letters: ['ת','מ','ה'], meaning: 'Удивляться, недоумение', ex: 'תָּמַהּ, תְּמִיהָה', cat: 'speech', level: 4 },
            { letters: ['ס','ת','ר'], meaning: 'Противоречить / скрывать, противоречие, тайна', ex: 'סָתַר, סְתִירָה, סֵתֶר', cat: 'speech', level: 3 },
            { letters: ['ג','ל','ם'], meaning: 'Воплощать, кокон, сырьё', ex: 'גִּילֵּם, גּוֹלֶם, גְּלָמִי', cat: 'speech', level: 4 },
            { letters: ['ס','מ','ל'], meaning: 'Символизировать, символ, эмблема', ex: 'סִימֵּל, סֵמֶל', cat: 'speech', level: 2 },
            { letters: ['ר','מ','ז'], meaning: 'Намекать, намёк, светофор', ex: 'רָמַז, רֶמֶז, רַמְזוֹר', cat: 'speech', level: 2 },
            { letters: ['ה','ס','ס'], meaning: 'Колебаться, нерешительность', ex: 'הִיסֵּס, הִיסּוּס', cat: 'speech', level: 3 },
            { letters: ['ח','ר','ט'], meaning: 'Сожалеть, раскаяние / гравировать', ex: 'הִתְחָרֵט, חֲרָטָה', cat: 'speech', level: 3 },
            { letters: ['ז','ו','ז'], meaning: 'Двигаться, сдвигать, движение', ex: 'זָז, הֵזִיז, תְּזוּזָה', cat: 'action', level: 1 },
            { letters: ['נ','ו','ע'], meaning: 'Перемещаться, движение, гласная', ex: 'נָע, תְּנוּעָה, מָנוֹעַ', cat: 'action', level: 2 },
            { letters: ['ס','ע','ר'], meaning: 'Бушевать, буря, шторм', ex: 'סָעַר, סְעָרָה, סוֹעֵר', cat: 'nature', level: 3 },
            { letters: ['ר','ע','ד'], meaning: 'Дрожать, дрожь, землетрясение', ex: 'רָעַד, רְעִידָה', cat: 'action', level: 3 },
            { letters: ['נ','ע','ר'], meaning: 'Встряхивать / юноша, молодёжь', ex: 'נִיעֵר, נַעַר, נוֹעַר', cat: 'action', level: 2 },
            { letters: ['ח','ב','ק'], meaning: 'Обнимать, объятие', ex: 'חִיבֵּק, חִיבּוּק', cat: 'action', level: 1 },
            { letters: ['נ','ש','ק'], meaning: 'Целовать / вооружать, поцелуй, оружие', ex: 'נִישֵּׁק, נְשִׁיקָה, נֶשֶׁק', cat: 'action', level: 1 },
            { letters: ['ל','ט','ף'], meaning: 'Гладить, ласкать, поглаживание', ex: 'לִיטֵּף, לִיטוּף', cat: 'action', level: 2 },
            { letters: ['מ','ח','א'], meaning: 'Аплодировать / протестовать, аплодисменты, протест', ex: 'מָחָא, מְחָאָה', cat: 'action', level: 3 },
            { letters: ['כ','ר','ע'], meaning: 'Преклонять колени, падать духом', ex: 'כָּרַע, כְּרִיעָה', cat: 'action', level: 4 },
            { letters: ['ש','כ','ב'], meaning: 'Лежать, ложиться, слой', ex: 'שָׁכַב, שְׁכָבָה', cat: 'action', level: 1 },
            { letters: ['ז','ק','ף'], meaning: 'Выпрямлять, поднимать, вертикальный', ex: 'זָקַף, זָקוּף', cat: 'action', level: 3 },
            { letters: ['כ','פ','ף'], meaning: 'Сгибать, подчинять, подчинённый', ex: 'כָּפַף, כָּפוּף', cat: 'action', level: 3 },
            { letters: ['מ','ת','ח'], meaning: 'Натягивать, напрягать, напряжение', ex: 'מָתַח, מֶתַח, מְתִיחָה', cat: 'action', level: 2 },
            { letters: ['ר','פ','ה'], meaning: 'Ослаблять, расслаблять, слабый', ex: 'רָפָה, הִרְפָּה, רָפוּי', cat: 'action', level: 3 },
            { letters: ['ס','ח','ב'], meaning: 'Тащить, волочить, волокита', ex: 'סָחַב, סְחִיבָה', cat: 'action', level: 3 },
            { letters: ['ג','ר','ר'], meaning: 'Буксировать, тащить, эвакуатор', ex: 'גָּרַר, גְּרָר, גְּרִירָה', cat: 'action', level: 3 },
            { letters: ['ה','ד','ף'], meaning: 'Отталкивать, отражать удар', ex: 'הָדַף, הֲדִיפָה', cat: 'action', level: 4 },
            { letters: ['ב','ל','ם'], meaning: 'Тормозить, сдерживать, тормоз', ex: 'בָּלַם, בֶּלֶם, בְּלִימָה', cat: 'action', level: 3 },
            { letters: ['א','ו','ץ'], meaning: 'Торопиться, ускорять, ускорение', ex: 'אָץ, הֵאִיץ, הַאֲצָה', cat: 'action', level: 3 },
            { letters: ['ע','ק','ף'], meaning: 'Обгонять, объезжать, обход', ex: 'עָקַף, עֲקִיפָה, עוֹקֵף', cat: 'action', level: 3 },
            { letters: ['ח','ל','ץ'], meaning: 'Выручать, спасать / снимать обувь', ex: 'חִילֵּץ, חִילוּץ', cat: 'action', level: 3 },
            { letters: ['א','פ','ן'], meaning: 'Ездить на велосипеде, колесо, мода', ex: 'אוֹפַן, אוֹפַנַּיִם, אוֹפְנָה', cat: 'daily', level: 2 },
            { letters: ['צ','ר','ף'], meaning: 'Присоединять, присоединяться, ювелир', ex: 'צֵירֵף, הִצְטָרֵף, צוֹרֵף', cat: 'daily', level: 2 },
            { letters: ['נ','ת','ק'], meaning: 'Отключать, разъединять, разрыв', ex: 'נִיתֵּק, נִיתּוּק', cat: 'daily', level: 2 },
            { letters: ['ע','מ','ס'], meaning: 'Нагружать, нагрузка, пробка/затор', ex: 'עָמַס, עוֹמֶס', cat: 'daily', level: 3 },
            { letters: ['א','ר','ז'], meaning: 'Упаковывать, упаковка, кедр', ex: 'אָרַז, אֲרִיזָה, אֶרֶז', cat: 'daily', level: 2 },
            { letters: ['ש','ק','ל'], meaning: 'Взвешивать, обдумывать, вес, шекель', ex: 'שָׁקַל, מִשְׁקָל, שֶׁקֶל', cat: 'daily', level: 1 },
            { letters: ['מ','ד','ד'], meaning: 'Измерять, мерить, размер, индекс', ex: 'מָדַד, מִידָּה, מָדָד', cat: 'daily', level: 2 },
            { letters: ['ז','ו','ל'], meaning: 'Дешеветь, дешёвый, удешевление', ex: 'הוֹזִיל, זוֹל, הוֹזָלָה', cat: 'daily', level: 1 },
            { letters: ['י','ק','ר'], meaning: 'Дорожать, дорогой, дороговизна', ex: 'הִתְיַיקֵּר, יָקָר, יוֹקֶר', cat: 'daily', level: 1 },
            { letters: ['ע','ש','ר'], meaning: 'Богатеть, богатый, богатство, десять', ex: 'הִתְעַשֵּׁר, עָשִׁיר, עוֹשֶׁר', cat: 'daily', level: 2 },
            { letters: ['ע','נ','י'], meaning: 'Беднеть, бедный, бедность', ex: 'עָנִי, עוֹנִי', cat: 'daily', level: 2 },
            { letters: ['נ','ד','ב'], meaning: 'Жертвовать, волонтёр, щедрый', ex: 'הִתְנַדֵּב, מִתְנַדֵּב, נְדִיבוּת', cat: 'daily', level: 2 },
            { letters: ['ק','ב','ץ'], meaning: 'Собирать, группа, кибуц', ex: 'קִיבֵּץ, קְבוּצָה, קִיבּוּץ', cat: 'daily', level: 2 },
            { letters: ['א','ג','ד'], meaning: 'Объединять, союз, кооператив', ex: 'אִיגֵּד, אִיגּוּד, אֲגֻדָּה', cat: 'daily', level: 3 },
            { letters: ['נ','ש','א'], meaning: 'Нести / жениться, президент, тема', ex: 'נָשָׂא, נָשִׂיא, נוֹשֵׂא', cat: 'daily', level: 2 },
            { letters: ['פ','ט','ר'], meaning: 'Увольнять / освобождать, увольнение', ex: 'פִּיטֵּר, פִּיטּוּרִים, פָּטוּר', cat: 'daily', level: 2 },
            { letters: ['ע','ס','ק'], meaning: 'Заниматься, нанимать, бизнес, дело', ex: 'עָסַק, עֵסֶק, תַּעֲסוּקָה', cat: 'daily', level: 2 },
            { letters: ['ס','ח','ר'], meaning: 'Торговать, торговля, торговец', ex: 'סָחַר, מִסְחָר, סוֹחֵר', cat: 'daily', level: 2 },
            { letters: ['י','ב','א'], meaning: 'Импортировать, импорт, импортёр', ex: 'יִיבֵּא, יְבוּא, יְבוּאָן', cat: 'daily', level: 3 },
            { letters: ['ש','ו','ק'], meaning: 'Продвигать на рынке, маркетинг, рынок', ex: 'שִׁיוֵּק, שִׁיוּוּק, שׁוּק', cat: 'daily', level: 2 },
            { letters: ['ד','מ','ם'], meaning: 'Кровоточить / молчать, кровь, тишина', ex: 'דִּימֵּם, דָּם, דְּמָמָה', cat: 'nature', level: 3 },
            { letters: ['י','ז','ע'], meaning: 'Потеть, пот', ex: 'הִזִּיעַ, זֵיעָה', cat: 'nature', level: 2 },
            { letters: ['ר','ד','ם'], meaning: 'Засыпать, анестезия, сонливость', ex: 'נִרְדַּם, הַרְדָּמָה', cat: 'nature', level: 2 },
            { letters: ['ז','ק','ן'], meaning: 'Стареть, старый, старик, борода', ex: 'הִזְדַּקֵּן, זָקֵן, זִקְנָה', cat: 'nature', level: 1 },
            { letters: ['צ','ע','ר'], meaning: 'Молодеть / огорчать, молодой, сожаление', ex: 'צָעִיר, צַעַר', cat: 'nature', level: 1 },
            { letters: ['ב','ג','ר'], meaning: 'Взрослеть, взрослый, аттестат зрелости', ex: 'הִתְבַּגֵּר, מְבוּגָּר, בַּגְרוּת', cat: 'nature', level: 2 },
            { letters: ['נ','ב','ל'], meaning: 'Вянуть, увядать, арфа', ex: 'נָבַל, נְבִילָה, נֵבֶל', cat: 'nature', level: 3 },
            { letters: ['נ','ט','ע'], meaning: 'Сажать деревья, плантация, саженец', ex: 'נָטַע, מַטָּע, נְטִיעָה', cat: 'nature', level: 3 },
            { letters: ['ש','ק','ה'], meaning: 'Поить, поливать, напиток, орошение', ex: 'הִשְׁקָה, מַשְׁקֶה, הַשְׁקָיָה', cat: 'nature', level: 2 },
            { letters: ['ל','ח','ח'], meaning: 'Увлажнять, влажность, влажный', ex: 'לַח, לַחוּת', cat: 'nature', level: 3 },
            { letters: ['ג','ו','ן'], meaning: 'Разнообразить, оттенок, разнообразие', ex: 'גִּיוֵּן, גָּוֶן, מְגֻוָּן', cat: 'nature', level: 3 },
            { letters: ['ל','כ','ל','ך'], meaning: 'Пачкать, грязь, грязный (4 буквы)', ex: 'לִכְלֵךְ, לְלַכְלֵךְ, לִכְלוּךְ', cat: 'daily', level: 1, isQuad: true },
            { letters: ['ב','ל','ג','ן'], meaning: 'Устраивать беспорядок, бардак (4 буквы)', ex: 'בִּלְגֵּן, לְבַלְגֵּן, בָּלָגָן', cat: 'daily', level: 2, isQuad: true },
            { letters: ['ח','ס','ר'], meaning: 'Не хватать, недостаток, минус', ex: 'חָסֵר, חִיסָּרוֹן, חוֹסֶר', cat: 'nature', level: 1 },
            { letters: ['י','ת','ר'], meaning: 'Оставаться лишним, преимущество, лишний', ex: 'יוֹתֵר, יִתְרוֹן, מְיוּתָּר', cat: 'nature', level: 2 },
            { letters: ['מ','ת','ן'], meaning: 'Смягчать, умеренный, умеренность', ex: 'מִיתֵּן, מָתוּן, מְתִינוּת', cat: 'nature', level: 3 },
            { letters: ['ק','צ','ן'], meaning: 'Обострять, радикализация, офицер', ex: 'הִקְצִין, הַקְצָנָה, קָצִין', cat: 'nature', level: 3 },
            { letters: ['ש','ע','מ','ם'], meaning: 'Наскучить, скука, скучный (4 буквы)', ex: 'שִׁעֲמֵם, לְשַׁעֲמֵם, שִׁעֲמוּם', cat: 'action', level: 4, isQuad: true },
            { letters: ['א','פ','ס','ן'], meaning: 'Хранить на складе, склад, хостинг (4 буквы)', ex: 'אִפְסֵן, לְאַפְסֵן, אִפְסוּן', cat: 'daily', level: 3, isQuad: true },
            { letters: ['פ','ט','ר','ל'], meaning: 'Патрулировать, патруль (4 буквы)', ex: 'פִּטְרֵל, לְפַטְרֵל, פַּטְרוֹל', cat: 'action', level: 4, isQuad: true },
            { letters: ['כ','ר','ס','ם'], meaning: 'Грызть, разъедать, грызун (4 буквы)', ex: 'כִּרְסֵם, לְכַרְסֵם, כַּרְסוּם', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ק','ש','ק','ש'], meaning: 'Болтать попусту, трещать, болтовня (4 буквы)', ex: 'קִשְׁקֵשׁ, לְקַשְׁקֵשׁ, קִשְׁקוּשׁ', cat: 'speech', level: 4, isQuad: true },
            { letters: ['מ','ל','מ','ל'], meaning: 'Бормотать, лепетать, бормотание (4 буквы)', ex: 'מִלְמֵל, לְמַלְמֵל, מִלְמוּל', cat: 'speech', level: 3, isQuad: true },
            { letters: ['צ','מ','ר','ר'], meaning: 'Вызывать дрожь, мурашки (4 буквы)', ex: 'צִמְרֵר, צְמַרְמוֹרֶת', cat: 'nature', level: 4, isQuad: true },
            { letters: ['ג','מ','ג','ם'], meaning: 'Заикаться, заикание (4 буквы)', ex: 'גִּמְגֵּם, לְגַמְגֵּם, גִּמְגוּם', cat: 'speech', level: 3, isQuad: true },
            { letters: ['פ','ר','פ','ר'], meaning: 'Трепетать, бабочка (4 буквы)', ex: 'פִּרְפֵּר, פַּרְפַּר', cat: 'nature', level: 3, isQuad: true },
            { letters: ['כ','כ','ב'], meaning: 'Блистать, звезда, кинозвезда', ex: 'כִּיכֵּב, כּוֹכָב', cat: 'nature', level: 2 },
            { letters: ['י','ר','ח'], meaning: 'Светить (о луне), луна, месяц', ex: 'יָרֵחַ, יַרְחוֹן', cat: 'nature', level: 2 },
            { letters: ['ע','נ','ן'], meaning: 'Заволакивать тучами, облако, облачность', ex: 'מְעוּנָּן, עָנָן, עֲנָנוּת', cat: 'nature', level: 2 },
            { letters: ['ש','ל','ג'], meaning: 'Идти (о снеге), снег, заснеженный', ex: 'יָרַד שֶׁלֶג, שֶׁלֶג, מֻשְׁלָג', cat: 'nature', level: 2 },
            { letters: ['ב','ר','ד'], meaning: 'Град (погода)', ex: 'בָּרָד', cat: 'nature', level: 3 },
            { letters: ['ק','ש','ת'], meaning: 'Радуга, лук (оружие), стрелок', ex: 'קֶשֶׁת, קַשָּׁת', cat: 'nature', level: 3 },
            { letters: ['ג','ל','ל'], meaning: 'Катить, волна, свиток, из-за', ex: 'גָּלַל, גַּל, מְגִילָּה', cat: 'nature', level: 3 },
            { letters: ['ח','ו','ף'], meaning: 'Берег, пляж, побережье', ex: 'חוֹף, חוֹפִים', cat: 'nature', level: 1 },
            { letters: ['ה','ר','ר'], meaning: 'Гора, горы, горный', ex: 'הַר, הָרִים, הֲרָרִי', cat: 'nature', level: 2 },
            { letters: ['י','ע','ר'], meaning: 'Лес, лесной, лесопосадка', ex: 'יַעַר, יְעָרוֹת, יִיעוּר', cat: 'nature', level: 2 },
            { letters: ['ש','ד','ה'], meaning: 'Поле, арена, сельскохозяйственный', ex: 'שָׂדֶה, שָׂדוֹת', cat: 'nature', level: 2 },
            { letters: ['כ','פ','ר'], meaning: 'Деревня, сельский / отрицать', ex: 'כְּפָר, כַּפְרִי', cat: 'daily', level: 2 },
            { letters: ['ע','י','ר'], meaning: 'Город, городской, мэрия', ex: 'עִיר, עִירוֹנִי, עִירִיָּה', cat: 'daily', level: 1 },
            { letters: ['ב','נ','ק'], meaning: 'Банковское дело, банк, банкир', ex: 'בַּנְק, בַּנְקַאי, בַּנְקָאוּת', cat: 'daily', level: 2 },
            { letters: ['כ','ס','ף'], meaning: 'Серебро, деньги, денежный', ex: 'כֶּסֶף, כַּסְפִּי, כַּסְפּוֹמָט', cat: 'daily', level: 1 },
            { letters: ['ז','ה','ב'], meaning: 'Золото, золотой', ex: 'זָהָב, זָהוּב', cat: 'nature', level: 2 },
            { letters: ['ב','ר','ז','ל'], meaning: 'Оковывать железом, железо (4 буквы)', ex: 'בַּרְזֶל, בִּרְזֵל', cat: 'nature', level: 3, isQuad: true },
            { letters: ['נ','ח','ש'], meaning: 'Угадывать, змея, медь', ex: 'נִיחֵשׁ, נָחָשׁ, נְחוֹשֶׁת', cat: 'speech', level: 2 },
            { letters: ['א','ב','ן'], meaning: 'Каменеть, камень, драгоценный камень', ex: 'אֶבֶן, אֲבָנִים, מְאוּבָּן', cat: 'nature', level: 2 },
            { letters: ['ח','ו','ל'], meaning: 'Песок, пески, дюны', ex: 'חוֹל, חוֹלוֹת', cat: 'nature', level: 2 },
            { letters: ['ק','ר','ק','ע'], meaning: 'Приземляться, земля, почва (4 буквы)', ex: 'קַרְקַע, קִרְקֵעַ', cat: 'nature', level: 3, isQuad: true },
            { letters: ['צ','פ','ן'], meaning: 'Шифровать / прятать, север, код/шифр', ex: 'הִצְפִּין, צָפוֹן, צוֹפֶן', cat: 'nature', level: 3 },
            { letters: ['ד','ר','ם'], meaning: 'Направляться на юг, юг, южный', ex: 'הִדְרִים, דָּרוֹם, דְּרוֹמִי', cat: 'nature', level: 2 },
            { letters: ['צ','ד','ד'], meaning: 'Поддерживать сторону, сторона, профиль', ex: 'צִידֵּד, צַד, צְדָדִי', cat: 'nature', level: 2 },
            { letters: ['ב','ט','ן'], meaning: 'Беременность, живот, подкладка', ex: 'בֶּטֶן, בִּטְנָה', cat: 'nature', level: 2 },
            { letters: ['ר','א','ש'], meaning: 'Возглавлять, голова, глава, первый', ex: 'רֹאשׁ, רִאשׁוֹן, רָאשִׁי', cat: 'daily', level: 1 },
            { letters: ['ר','ג','ל'], meaning: 'Шпионить / приучать, нога, пешком, привычка', ex: 'רִיגֵּל, רֶגֶל, הֶרְגֵּל', cat: 'action', level: 2 },
            { letters: ['ע','י','ן'], meaning: 'Просматривать, глаз, источник/родник', ex: 'עִיֵּין, עַיִן, מַעְיָן', cat: 'speech', level: 2 },
            { letters: ['א','ז','ן'], meaning: 'Балансировать / слушать, ухо, баланс', ex: 'אִיזֵּן, אוֹזֶן, אִיזּוּן', cat: 'nature', level: 3 },
            { letters: ['ל','ב','ב'], meaning: 'Очаровывать, сердце, сердечный', ex: 'לִיבֵּב, לֵב, לְבָבִי', cat: 'daily', level: 2 },
        ];
