/**
 * ============================================================================
 * МОДУЛЬ 3: ИНТЕРАКТИВНЫЕ УРОКИ В ДИАЛОГЕ С НАСТАВНИКОМ МОРЕ ДАНОМ (14 ШАГОВ)
 * ============================================================================
 */

const TUTORIAL_STEPS = [
            {
                step: 1, level: 1, title: 'Что такое Шореш (Корень) в иврите?', rootId: 'ktv',
                mentorIntro: 'Шалом! Я — Реувен. В иврите почти каждое слово строится как атом вокруг **трёх или четырёх согласных букв корня (שורש)**. Посмотри на корень **כ-ת-ב** — его базовый смысл «письмо».',
                mentorTask: 'Сейчас корень стоит в чистом виде — это глагол **כָּתַב** (*ката́в* — «он писал»). Нажми на кнопку **«Озвучить»**, чтобы послушать его, а затем нажми **«Дальше →»**!',
                highlightId: 'btn-tut-next',
                validate: () => true,
                mentorSuccess: 'Отлично! Переходим к первому строительному блоку.'
            },
            {
                step: 2, level: 1, title: 'Вставка внутрь корня: настоящее время (כּוֹתֵב)', rootId: 'ktv',
                mentorIntro: 'Чтобы превратить прошедшее время «писал» (**כָּתַב**) в настоящее «пишет» (**כּוֹתֵב**), иврит вставляет гласную букву **ו** (звук «о») прямо внутрь корня — **после 1-й буквы**.',
                mentorTask: 'Найди в палитре зелёную кнопку **ו** в разделе «После 1-й буквы (вст.1)» и нажми на неё!',
                highlightId: 'chip-infix1-ו',
                validate: (s) => s.infix1 === 'ו' && s.prefix === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: 'ו', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_pres' }),
                mentorSuccess: 'Браво! Получилось слово **כּוֹתֵב** (*коте́в* — «пишет»).'
            },
            {
                step: 3, level: 1, title: 'Приставка в начало слова: инфинитив (לִכְתּוֹב)', rootId: 'ktv',
                mentorIntro: 'Теперь соберём неопределённую форму глагола — **«писать»** (*лихто́в*). Нужна приставка **ל** в начале слова и вставка **ו** после 2-й буквы корня.',
                mentorTask: 'Убери **ו** из **вст.1**, нажми синюю приставку **ל** и зелёную вставку **ו** в слоте **вст.2**!',
                highlightId: 'chip-prefix-ל',
                validate: (s) => s.prefix === 'ל' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_inf' }),
                mentorSuccess: 'Точно в цель! **לִכְתּוֹב** (*лихто́в* — «писать»).'
            },
            {
                step: 4, level: 1, title: 'Приставка מ — создаём существительное (מִכְתָּב)', rootId: 'ktv',
                mentorIntro: 'Приставка **מ** в начале слова превращает действие в **предмет, результат или место**.',
                mentorTask: 'Очисти вставку **ו** (кликни по **вст.2**) и поставь в начало слова синюю приставку **מ**!',
                highlightId: 'chip-prefix-מ',
                validate: (s) => s.prefix === 'מ' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'mikhtav' }),
                mentorSuccess: 'Великолепно! Ты собрал **מִכְתָּב** (*михта́в* — «письмо»).'
            },
            {
                step: 5, level: 1, title: 'Окончания (Софит): имя действия (כְּתִיבָה)', rootId: 'ktv',
                mentorIntro: 'Чтобы назвать сам процесс («писание, правописание»), иврит использует модель **קְטִילָה**: вставка **י** после 2-й буквы + окончание **ה**.',
                mentorTask: 'Убери приставку **מ**, поставь зелёную вставку **י** в слот **вст.2** и добавь янтарное окончание **ה** в конец слова!',
                highlightId: 'chip-suffix-ה',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'י' && s.suffix === 'ה',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'ktiva' }),
                mentorSuccess: 'Супер! Получилось **כְּתִיבָה** (*ктива́* — «писание»).'
            },
            {
                step: 6, level: 3, title: 'Возвратный инфинитив Ґитпаэль: собираем לְהִתְקַדֵּם', rootId: 'qdm',
                mentorIntro: 'Возьмём корень **ק-ד-ם** («продвижение») и соберём возвратный глагол **לְהִתְקַדֵּם** (*леґиткаде́м* — «продвигаться»). В инфинитиве биньяна Ґитпаэль используется составная приставка **להת**.',
                mentorTask: 'Нажми на синюю составную приставку **להת** в палитре приставок!',
                highlightId: 'chip-prefix-להת',
                validate: (s) => s.prefix === 'להת' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'להת', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' }),
                mentorSuccess: 'Отлично! **לְהִתְקַדֵּם** (*леґиткаде́м* — «продвигаться») собран!'
            },
            {
                step: 7, level: 3, title: 'Абстрактные существительные на -ות: собираем הִתְקַדְּמוּת', rootId: 'qdm',
                mentorIntro: 'Чтобы сказать «прогресс, продвижение» (**הִתְקַדְּמוּת**), заменяем приставку инфинитива **להת** на приставку **הת**, а в конец добавляем суффикс **ות** (-ут).',
                mentorTask: 'Поставь синюю приставку **הת** в начало слова и янтарное окончание **ות** в конец!',
                highlightId: 'chip-suffix-ות',
                validate: (s) => s.prefix === 'הת' && s.infix1 === '' && s.infix2 === '' && s.suffix === 'ות',
                autoSetup: () => ({ prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' }),
                mentorSuccess: 'Браво! Ты собрал **הִתְקַדְּמוּת** (*ґиткадму́т* — «прогресс»)!'
            },
            {
                step: 8, level: 3, title: 'Наречия направления (Ґей ґа-мегама): собираем קָדִימָה', rootId: 'qdm',
                mentorIntro: 'Безударный суффикс направления **ה-** (*הֵא הַמְּגַמָּה*) отвечает на вопрос «куда?» и не перетягивает ударение.',
                mentorTask: 'Очисти приставку и окончание, поставь вставку **י** в слот **вст.2** и добавь янтарное окончание **ה** в конец слова!',
                highlightId: 'chip-suffix-ה',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'י' && s.suffix === 'ה' && !s.dropped1 && !s.dropped2,
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'megama' }),
                mentorSuccess: 'Отлично! Ты собрал **קָדִימָה** (*кади́ма* — «вперёд»).'
            },
            {
                step: 9, level: 3, title: 'Слабые корни (חפ״ן): выпадение 1-й буквы נ в слове יִפּוֹל', rootId: 'npl',
                mentorIntro: 'В корнях с первой **נ** (например, **נ-פ-ל** — «падать»), когда перед נ встаёт приставка, буква נ «выпадает» (ассимилируется)!',
                mentorTask: 'Нажми прямо на 1-ю букву корня **נ** в белом блоке «Ядро корня», чтобы она стала перечёркнутой («выпала»), поставь синюю приставку **י** и вставку **ו** в слот **вст.2**!',
                highlightId: 'root-char-btn-1',
                validate: (s) => s.dropped1 === true && s.prefix === 'י' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped1: true, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_fut' }),
                mentorSuccess: 'Браво! Ты собрал **יִפּוֹל** (*йипо́ль* — «он упадёт»).'
            },
            {
                step: 10, level: 2, title: 'Пустые корни (ע״ו): выпадение средней ו в слове קָם', rootId: 'qwm',
                mentorIntro: 'У **«пустых» корней (ע״ו)** вторая буква корня — гласная **ו** (например, **ק-ו-ם** — «вставать»). В прошедшем времени эта средняя буква исчезает!',
                mentorTask: 'Нажми на 2-ю букву корня **ו** в ядре корня, чтобы она выпала, и оставь слово без приставок и вставок!',
                highlightId: 'root-char-btn-2',
                validate: (s) => s.dropped2 === true && s.prefix === '' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: true, dropped3: false, dropped4: false, scheme: 'paal_past' }),
                mentorSuccess: 'Точно! Ты собрал **קָם** (*кам* — «встал / встаёт»).'
            },
            {
                step: 11, level: 2, title: 'Транспорт и механизмы (-ית): собираем מְכוֹנִית', rootId: 'kwn',
                mentorIntro: 'Продуктивный суффикс **ית** (`-ит`) образует названия **транспорта и языков**. Возьмём пустой корень **כ-ו-ן**.',
                mentorTask: 'Скрой 2-ю букву корня **ו** (кликни по ней в ядре), поставь синюю приставку **מ**, зелёную вставку **ו** в **вст.2** и суффикс **ית** в конец слова!',
                highlightId: 'chip-suffix-ית',
                validate: (s) => s.dropped2 === true && s.prefix === 'מ' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === 'ית',
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ית', dropped1: false, dropped2: true, dropped3: false, dropped4: false, scheme: 'me_o_it' }),
                mentorSuccess: 'Великолепно! Ты собрал **מְכוֹנִית** (*мехони́т* — «автомобиль»)!'
            },
            {
                step: 12, level: 2, title: 'Приборы и уменьшительные (-ון): собираем מַחְשְׁבוֹן', rootId: 'khshv',
                mentorIntro: 'Суффикс **ון** (`-он`) обозначает компактные **приборы** и периодику. Превратим корень **ח-ש-ב** в **מַחְשְׁבוֹן** (*махшево́н* — «калькулятор»)!',
                mentorTask: 'Поставь синюю приставку **מ** в начало слова и янтарный суффикс **ון** в конец слова!',
                highlightId: 'chip-suffix-ון',
                validate: (s) => s.prefix === 'מ' && s.infix1 === '' && s.infix2 === '' && s.suffix === 'ון' && !s.dropped1 && !s.dropped2 && !s.dropped3,
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: '', suffix: 'ון', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'ma_e_on' }),
                mentorSuccess: 'Отлично! **מַחְשְׁבוֹן** (*махшево́н* — «калькулятор») готов!'
            },
            {
                step: 13, level: 4, title: 'Новое в Этапе 3: Четырёхбуквенные корни (מרובעים) — לְתַרְגֵּם', rootId: 'trgm',
                mentorIntro: 'Посмотри на ядро корня справа: в нём теперь **4 согласные буквы**: **ת-ר-ג-ם** («перевод»)! Четырёхбуквенные корни (Мерубаим) всегда спрягаются в биньяне Пиэль без внутренних вставок.',
                mentorTask: 'Чтобы собрать инфинитив **לְתַרְגֵּם** (*летарге́м* — «переводить»), просто поставь синюю приставку **ל** в начало слова!',
                highlightId: 'chip-prefix-ל',
                validate: (s) => s.prefix === 'ל' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'ל', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_inf' }),
                mentorSuccess: 'Браво! **לְתַרְגֵּם** (*летарге́м* — «переводить») собран!'
            },
            {
                step: 14, level: 4, title: 'Существительные от 4-буквенных корней: собираем תַּרְגּוּם', rootId: 'trgm',
                mentorIntro: 'А как образовать существительное **תַּרְגּוּם** (*таргу́м* — «перевод»)? В 4-буквенных корнях гласная вставка **וּ** ставится между 3-й и 4-й согласными корня (через слот **вст.2**)!',
                mentorTask: 'Убери приставку **ל** и поставь зелёную вставку **ו** в слот **вст.2**!',
                highlightId: 'chip-infix2-ו',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_n' }),
                mentorSuccess: 'Поздравляю! Ты освоил 4-буквенные корни (**תַּרְגּוּם**) и прошёл все 14 уроков! Переходи в **Практику** (Сборка + Деконструктор) или на **Экзамен**!'
            }
        ];
