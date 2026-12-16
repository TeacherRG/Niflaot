/**
 * ============================================================================
 * МОДУЛЬ 3: ИНТЕРАКТИВНЫЕ УРОКИ В ДИАЛОГЕ С НАСТАВНИКОМ МОРЕ ДАНОМ (14 ШАГОВ)
 * ============================================================================
 */

const TUTORIAL_STEPS = [
            {
                step: 1, level: 1, title: 'What is a Shoresh (root) in Hebrew?', rootId: 'ktv',
                mentorIntro: 'Shalom! I am Reuven. In Hebrew almost every word is built like an atom around **three or four consonant letters of the root (שורש)**. Look at the root **כ-ת-ב** — its basic meaning is “writing”.',
                mentorTask: 'Right now the root stands in its pure form — this is the verb **כָּתַב** (*katáv* — “he wrote”). Press the **“Pronounce”** button to hear it, and then press **“Next →”**!',
                highlightId: 'btn-tut-next',
                validate: () => true,
                mentorSuccess: 'Excellent! On to the first building block.'
            },
            {
                step: 2, level: 1, title: 'Insertion inside the root: present tense (כּוֹתֵב)', rootId: 'ktv',
                mentorIntro: 'To turn the past “wrote” (**כָּתַב**) into the present “writes” (**כּוֹתֵב**), Hebrew inserts the vowel letter **ו** (the sound “o”) right inside the root — **after the 1st letter**.',
                mentorTask: 'Find the green **ו** button in the palette under “After letter 1 (ins.1)” and press it!',
                highlightId: 'chip-infix1-ו',
                validate: (s) => s.infix1 === 'ו' && s.prefix === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: 'ו', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_pres' }),
                mentorSuccess: 'Bravo! You got the word **כּוֹתֵב** (*kotév* — “writes”).'
            },
            {
                step: 3, level: 1, title: 'Prefix at the start of the word: infinitive (לִכְתּוֹב)', rootId: 'ktv',
                mentorIntro: 'Now let’s build the infinitive — **“to write”** (*lichtóv*). We need the prefix **ל** at the start of the word and the insertion **ו** after the 2nd root letter.',
                mentorTask: 'Remove **ו** from **ins.1**, press the blue prefix **ל** and the green insertion **ו** in the **ins.2** slot!',
                highlightId: 'chip-prefix-ל',
                validate: (s) => s.prefix === 'ל' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_inf' }),
                mentorSuccess: 'Right on target! **לִכְתּוֹב** (*lichtóv* — “to write”).'
            },
            {
                step: 4, level: 1, title: 'Prefix מ — creating a noun (מִכְתָּב)', rootId: 'ktv',
                mentorIntro: 'The prefix **מ** at the start of a word turns an action into an **object, result or place**.',
                mentorTask: 'Clear the insertion **ו** (click **ins.2**) and put the blue prefix **מ** at the start of the word!',
                highlightId: 'chip-prefix-מ',
                validate: (s) => s.prefix === 'מ' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'mikhtav' }),
                mentorSuccess: 'Magnificent! You built **מִכְתָּב** (*michtáv* — “letter”).'
            },
            {
                step: 5, level: 1, title: 'Endings (Sofit): action noun (כְּתִיבָה)', rootId: 'ktv',
                mentorIntro: 'To name the process itself (“writing, spelling”), Hebrew uses the pattern **קְטִילָה**: the insertion **י** after the 2nd letter + the ending **ה**.',
                mentorTask: 'Remove the prefix **מ**, put the green insertion **י** in the **ins.2** slot and add the amber ending **ה** to the end of the word!',
                highlightId: 'chip-suffix-ה',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'י' && s.suffix === 'ה',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'ktiva' }),
                mentorSuccess: 'Super! You got **כְּתִיבָה** (*ktivá* — “writing”).'
            },
            {
                step: 6, level: 3, title: 'Reflexive infinitive of Hitpa’el: building לְהִתְקַדֵּם', rootId: 'qdm',
                mentorIntro: 'Let’s take the root **ק-ד-ם** (“advance”) and build the reflexive verb **לְהִתְקַדֵּם** (*lehitkadém* — “to advance”). The infinitive of binyan Hitpa’el uses the compound prefix **להת**.',
                mentorTask: 'Tap the blue compound prefix **להת** in the prefix palette!',
                highlightId: 'chip-prefix-להת',
                validate: (s) => s.prefix === 'להת' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'להת', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' }),
                mentorSuccess: 'Excellent! **לְהִתְקַדֵּם** (*lehitkadém* — “to advance”) is built!'
            },
            {
                step: 7, level: 3, title: 'Abstract nouns in -ות: building הִתְקַדְּמוּת', rootId: 'qdm',
                mentorIntro: 'To say “progress, advancement” (**הִתְקַדְּמוּת**), we replace the infinitive prefix **להת** with the prefix **הת** and add the suffix **ות** (-ut) at the end.',
                mentorTask: 'Put the blue prefix **הת** at the start of the word and the amber ending **ות** at the end!',
                highlightId: 'chip-suffix-ות',
                validate: (s) => s.prefix === 'הת' && s.infix1 === '' && s.infix2 === '' && s.suffix === 'ות',
                autoSetup: () => ({ prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' }),
                mentorSuccess: 'Bravo! You built **הִתְקַדְּמוּת** (*hitkadmút* — “progress”)!'
            },
            {
                step: 8, level: 3, title: 'Adverbs of direction (Hei ha-megamah): building קָדִימָה', rootId: 'qdm',
                mentorIntro: 'The unstressed direction suffix **ה-** (*הֵא הַמְּגַמָּה*) answers the question “where to?” and does not pull the stress.',
                mentorTask: 'Clear the prefix and ending, put the infix **י** in slot **inf.2** and add the amber ending **ה** at the end of the word!',
                highlightId: 'chip-suffix-ה',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'י' && s.suffix === 'ה' && !s.dropped1 && !s.dropped2,
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'megama' }),
                mentorSuccess: 'Excellent! You built **קָדִימָה** (*kadíma* — “forward”).'
            },
            {
                step: 9, level: 3, title: 'Weak roots (חפ״ן): the 1st letter נ drops out in the word יִפּוֹל', rootId: 'npl',
                mentorIntro: 'In roots whose first letter is **נ** (for example, **נ-פ-ל** — “to fall”), when a prefix comes before the נ, the letter נ “drops out” (assimilates)!',
                mentorTask: 'Tap the 1st root letter **נ** right in the white “Root core” block so it gets crossed out (“drops out”), then put the blue prefix **י** and the infix **ו** in slot **inf.2**!',
                highlightId: 'root-char-btn-1',
                validate: (s) => s.dropped1 === true && s.prefix === 'י' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped1: true, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_fut' }),
                mentorSuccess: 'Bravo! You built **יִפּוֹל** (*yipól* — “he will fall”).'
            },
            {
                step: 10, level: 2, title: 'Hollow roots (ע״ו): the middle ו drops out in the word קָם', rootId: 'qwm',
                mentorIntro: 'In **“hollow” roots (ע״ו)** the second root letter is the vowel **ו** (for example, **ק-ו-ם** — “to get up”). In the past tense this middle letter disappears!',
                mentorTask: 'Tap the 2nd root letter **ו** in the root core so it drops out, and leave the word without prefixes or infixes!',
                highlightId: 'root-char-btn-2',
                validate: (s) => s.dropped2 === true && s.prefix === '' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: true, dropped3: false, dropped4: false, scheme: 'paal_past' }),
                mentorSuccess: 'Exactly! You built **קָם** (*kam* — “got up / gets up”).'
            },
            {
                step: 11, level: 2, title: 'Vehicles and machines (-ית): building מְכוֹנִית', rootId: 'kwn',
                mentorIntro: 'The productive suffix **ית** (`-it`) forms the names of **vehicles and languages**. Let’s take the hollow root **כ-ו-ן**.',
                mentorTask: 'Hide the 2nd root letter **ו** (click it in the core), put the blue prefix **מ**, the green infix **ו** in **inf.2** and the suffix **ית** at the end of the word!',
                highlightId: 'chip-suffix-ית',
                validate: (s) => s.dropped2 === true && s.prefix === 'מ' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === 'ית',
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ית', dropped1: false, dropped2: true, dropped3: false, dropped4: false, scheme: 'me_o_it' }),
                mentorSuccess: 'Magnificent! You built **מְכוֹנִית** (*mechonít* — “car”)!'
            },
            {
                step: 12, level: 2, title: 'Devices and diminutives (-ון): building מַחְשְׁבוֹן', rootId: 'khshv',
                mentorIntro: 'The suffix **ון** (`-on`) marks compact **devices** and periodicals. Let’s turn the root **ח-ש-ב** into **מַחְשְׁבוֹן** (*machshevón* — “calculator”)!',
                mentorTask: 'Put the blue prefix **מ** at the start of the word and the amber suffix **ון** at the end!',
                highlightId: 'chip-suffix-ון',
                validate: (s) => s.prefix === 'מ' && s.infix1 === '' && s.infix2 === '' && s.suffix === 'ון' && !s.dropped1 && !s.dropped2 && !s.dropped3,
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: '', suffix: 'ון', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'ma_e_on' }),
                mentorSuccess: 'Excellent! **מַחְשְׁבוֹן** (*machshevón* — “calculator”) is ready!'
            },
            {
                step: 13, level: 4, title: 'New in Stage 3: four-letter roots (מרובעים) — לְתַרְגֵּם', rootId: 'trgm',
                mentorIntro: 'Look at the root core on the right: it now has **4 consonants**: **ת-ר-ג-ם** (“translation”)! Four-letter roots (Meruba’im) are always conjugated in binyan Pi’el without inner infixes.',
                mentorTask: 'To build the infinitive **לְתַרְגֵּם** (*letargém* — “to translate”), just put the blue prefix **ל** at the start of the word!',
                highlightId: 'chip-prefix-ל',
                validate: (s) => s.prefix === 'ל' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'ל', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_inf' }),
                mentorSuccess: 'Bravo! **לְתַרְגֵּם** (*letargém* — “to translate”) is built!'
            },
            {
                step: 14, level: 4, title: 'Nouns from 4-letter roots: building תַּרְגּוּם', rootId: 'trgm',
                mentorIntro: 'And how do we form the noun **תַּרְגּוּם** (*targúm* — “translation”)? In 4-letter roots the vowel infix **וּ** goes between the 3rd and 4th root consonants (through slot **inf.2**)!',
                mentorTask: 'Remove the prefix **ל** and put the green infix **ו** in slot **inf.2**!',
                highlightId: 'chip-infix2-ו',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_n' }),
                mentorSuccess: 'Congratulations! You have mastered 4-letter roots (**תַּרְגּוּם**) and finished all 14 lessons! Go on to **Practice** (Builder + Deconstructor) or to the **Exam**!'
            }
        ];
