/**
 * ============================================================================
 * МОДУЛЬ 3: ИНТЕРАКТИВНЫЕ УРОКИ В ДИАЛОГЕ С НАСТАВНИКОМ МОРЕ ДАНОМ (14 ШАГОВ)
 * ============================================================================
 */

const TUTORIAL_STEPS = [
            {
                step: 1, level: 1, title: 'Was ist ein Schoresch (Wurzel) im Hebräischen?', rootId: 'ktv',
                mentorIntro: 'Schalom! Ich bin Reuven. Im Hebräischen wird fast jedes Wort wie ein Atom um **drei oder vier Konsonanten der Wurzel (שורש)** gebaut. Schau dir die Wurzel **כ-ת-ב** an — ihre Grundbedeutung ist „Schreiben“.',
                mentorTask: 'Gerade steht die Wurzel in reiner Form — das ist das Verb **כָּתַב** (*katáw* — „er schrieb“). Drück auf **„Vorlesen“**, um es zu hören, und dann auf **„Weiter →“**!',
                highlightId: 'btn-tut-next',
                validate: () => true,
                mentorSuccess: 'Ausgezeichnet! Weiter zum ersten Baustein.'
            },
            {
                step: 2, level: 1, title: 'Einfügung in die Wurzel: Gegenwart (כּוֹתֵב)', rootId: 'ktv',
                mentorIntro: 'Um die Vergangenheit „schrieb“ (**כָּתַב**) in die Gegenwart „schreibt“ (**כּוֹתֵב**) zu verwandeln, fügt das Hebräische den Vokalbuchstaben **ו** (Laut „o“) direkt in die Wurzel ein — **nach dem 1. Buchstaben**.',
                mentorTask: 'Finde in der Palette den grünen Knopf **ו** im Bereich „Nach dem 1. Buchstaben (Einf.1)“ und drück darauf!',
                highlightId: 'chip-infix1-ו',
                validate: (s) => s.infix1 === 'ו' && s.prefix === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: 'ו', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_pres' }),
                mentorSuccess: 'Bravo! Es entstand das Wort **כּוֹתֵב** (*kotéw* — „schreibt“).'
            },
            {
                step: 3, level: 1, title: 'Vorsilbe am Wortanfang: Infinitiv (לִכְתּוֹב)', rootId: 'ktv',
                mentorIntro: 'Jetzt bauen wir die Grundform des Verbs — **„schreiben“** (*lichtów*). Wir brauchen die Vorsilbe **ל** am Wortanfang und die Einfügung **ו** nach dem 2. Wurzelbuchstaben.',
                mentorTask: 'Nimm **ו** aus **Einf.1** heraus, drück die blaue Vorsilbe **ל** und die grüne Einfügung **ו** im Feld **Einf.2**!',
                highlightId: 'chip-prefix-ל',
                validate: (s) => s.prefix === 'ל' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_inf' }),
                mentorSuccess: 'Volltreffer! **לִכְתּוֹב** (*lichtów* — „schreiben“).'
            },
            {
                step: 4, level: 1, title: 'Vorsilbe מ — wir bilden ein Substantiv (מִכְתָּב)', rootId: 'ktv',
                mentorIntro: 'Die Vorsilbe **מ** am Wortanfang macht aus einer Handlung einen **Gegenstand, ein Ergebnis oder einen Ort**.',
                mentorTask: 'Leere die Einfügung **ו** (klick auf **Einf.2**) und setz die blaue Vorsilbe **מ** an den Wortanfang!',
                highlightId: 'chip-prefix-מ',
                validate: (s) => s.prefix === 'מ' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'mikhtav' }),
                mentorSuccess: 'Großartig! Du hast **מִכְתָּב** gebaut (*michtáw* — „Brief“).'
            },
            {
                step: 5, level: 1, title: 'Endungen (Sofit): Verbalsubstantiv (כְּתִיבָה)', rootId: 'ktv',
                mentorIntro: 'Um den Vorgang selbst zu benennen („das Schreiben, die Rechtschreibung“), nutzt das Hebräische das Muster **קְטִילָה**: Einfügung **י** nach dem 2. Buchstaben + Endung **ה**.',
                mentorTask: 'Nimm die Vorsilbe **מ** weg, setz die grüne Einfügung **י** in das Feld **Einf.2** und füg die bernsteinfarbene Endung **ה** ans Wortende an!',
                highlightId: 'chip-suffix-ה',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'י' && s.suffix === 'ה',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'ktiva' }),
                mentorSuccess: 'Super! Du hast **כְּתִיבָה** (*ktiwá* — „Schreiben“) gebaut.'
            },
            {
                step: 6, level: 3, title: 'Reflexiver Infinitiv im Hitpa’el: wir bauen לְהִתְקַדֵּם', rootId: 'qdm',
                mentorIntro: 'Nehmen wir die Wurzel **ק-ד-ם** („Fortschritt“) und bauen das reflexive Verb **לְהִתְקַדֵּם** (*lehitkadém* — „vorankommen“). Im Infinitiv des Binjan Hitpa’el steht die zusammengesetzte Vorsilbe **להת**.',
                mentorTask: 'Tippe auf die blaue zusammengesetzte Vorsilbe **להת** in der Vorsilben-Palette!',
                highlightId: 'chip-prefix-להת',
                validate: (s) => s.prefix === 'להת' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'להת', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' }),
                mentorSuccess: 'Toll! **לְהִתְקַדֵּם** (*lehitkadém* — „vorankommen“) ist gebaut!'
            },
            {
                step: 7, level: 3, title: 'Abstrakte Nomen auf -ות: wir bauen הִתְקַדְּמוּת', rootId: 'qdm',
                mentorIntro: 'Um „Fortschritt“ (**הִתְקַדְּמוּת**) zu sagen, ersetzen wir die Infinitiv-Vorsilbe **להת** durch die Vorsilbe **הת** und hängen am Ende die Endung **ות** (-ut) an.',
                mentorTask: 'Setze die blaue Vorsilbe **הת** an den Wortanfang und die bernsteinfarbene Endung **ות** ans Ende!',
                highlightId: 'chip-suffix-ות',
                validate: (s) => s.prefix === 'הת' && s.infix1 === '' && s.infix2 === '' && s.suffix === 'ות',
                autoSetup: () => ({ prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' }),
                mentorSuccess: 'Bravo! Du hast **הִתְקַדְּמוּת** (*hitkadmút* — „Fortschritt“) gebaut!'
            },
            {
                step: 8, level: 3, title: 'Richtungsadverbien (He ha-Megama): wir bauen קָדִימָה', rootId: 'qdm',
                mentorIntro: 'Die unbetonte Richtungsendung **ה-** (*הֵא הַמְּגַמָּה*) antwortet auf die Frage „wohin?“ und zieht die Betonung nicht auf sich.',
                mentorTask: 'Lösche Vorsilbe und Endung, setze den Einschub **י** in den Slot **Ein.2** und füge die bernsteinfarbene Endung **ה** ans Wortende!',
                highlightId: 'chip-suffix-ה',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'י' && s.suffix === 'ה' && !s.dropped1 && !s.dropped2,
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'י', suffix: 'ה', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'megama' }),
                mentorSuccess: 'Toll! Du hast **קָדִימָה** (*kadíma* — „vorwärts“) gebaut.'
            },
            {
                step: 9, level: 3, title: 'Schwache Wurzeln (חפ״ן): der 1. Buchstabe נ fällt im Wort יִפּוֹל weg', rootId: 'npl',
                mentorIntro: 'Bei Wurzeln mit erstem Buchstaben **נ** (zum Beispiel **נ-פ-ל** — „fallen“) „fällt“ das נ weg (es assimiliert sich), wenn vor dem נ eine Vorsilbe steht!',
                mentorTask: 'Tippe direkt auf den 1. Wurzelbuchstaben **נ** im weißen Block „Wurzelkern“, damit er durchgestrichen wird („wegfällt“), setze die blaue Vorsilbe **י** und den Einschub **ו** in den Slot **Ein.2**!',
                highlightId: 'root-char-btn-1',
                validate: (s) => s.dropped1 === true && s.prefix === 'י' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: 'י', infix1: '', infix2: 'ו', suffix: '', dropped1: true, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_fut' }),
                mentorSuccess: 'Bravo! Du hast **יִפּוֹל** (*jipól* — „er wird fallen“) gebaut.'
            },
            {
                step: 10, level: 2, title: 'Hohle Wurzeln (ע״ו): das mittlere ו fällt im Wort קָם weg', rootId: 'qwm',
                mentorIntro: 'Bei **„hohlen“ Wurzeln (ע״ו)** ist der zweite Wurzelbuchstabe der Vokal **ו** (zum Beispiel **ק-ו-ם** — „aufstehen“). In der Vergangenheit verschwindet dieser mittlere Buchstabe!',
                mentorTask: 'Tippe auf den 2. Wurzelbuchstaben **ו** im Wurzelkern, damit er wegfällt, und lass das Wort ohne Vorsilben und Einschübe!',
                highlightId: 'root-char-btn-2',
                validate: (s) => s.dropped2 === true && s.prefix === '' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: true, dropped3: false, dropped4: false, scheme: 'paal_past' }),
                mentorSuccess: 'Genau! Du hast **קָם** (*kam* — „stand auf / steht auf“) gebaut.'
            },
            {
                step: 11, level: 2, title: 'Fahrzeuge und Maschinen (-ית): wir bauen מְכוֹנִית', rootId: 'kwn',
                mentorIntro: 'Die produktive Endung **ית** (`-it`) bildet Namen von **Fahrzeugen und Sprachen**. Nehmen wir die hohle Wurzel **כ-ו-ן**.',
                mentorTask: 'Verstecke den 2. Wurzelbuchstaben **ו** (klick ihn im Kern an), setze die blaue Vorsilbe **מ**, den grünen Einschub **ו** in **Ein.2** und die Endung **ית** ans Wortende!',
                highlightId: 'chip-suffix-ית',
                validate: (s) => s.dropped2 === true && s.prefix === 'מ' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === 'ית',
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: 'ו', suffix: 'ית', dropped1: false, dropped2: true, dropped3: false, dropped4: false, scheme: 'me_o_it' }),
                mentorSuccess: 'Großartig! Du hast **מְכוֹנִית** (*mechonít* — „Auto“) gebaut!'
            },
            {
                step: 12, level: 2, title: 'Geräte und Verkleinerungen (-ון): wir bauen מַחְשְׁבוֹן', rootId: 'khshv',
                mentorIntro: 'Die Endung **ון** (`-on`) bezeichnet kleine **Geräte** und Zeitschriften. Machen wir aus der Wurzel **ח-ש-ב** das Wort **מַחְשְׁבוֹן** (*machschewón* — „Taschenrechner“)!',
                mentorTask: 'Setze die blaue Vorsilbe **מ** an den Wortanfang und die bernsteinfarbene Endung **ון** ans Ende!',
                highlightId: 'chip-suffix-ון',
                validate: (s) => s.prefix === 'מ' && s.infix1 === '' && s.infix2 === '' && s.suffix === 'ון' && !s.dropped1 && !s.dropped2 && !s.dropped3,
                autoSetup: () => ({ prefix: 'מ', infix1: '', infix2: '', suffix: 'ון', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'ma_e_on' }),
                mentorSuccess: 'Toll! **מַחְשְׁבוֹן** (*machschewón* — „Taschenrechner“) ist fertig!'
            },
            {
                step: 13, level: 4, title: 'Neu in Stufe 3: Vier-Buchstaben-Wurzeln (מרובעים) — לְתַרְגֵּם', rootId: 'trgm',
                mentorIntro: 'Schau auf den Wurzelkern rechts: Er hat jetzt **4 Konsonanten**: **ת-ר-ג-ם** („Übersetzung“)! Vier-Buchstaben-Wurzeln (Meruba’im) werden immer im Binjan Pi’el konjugiert, ohne innere Einschübe.',
                mentorTask: 'Um den Infinitiv **לְתַרְגֵּם** (*letargém* — „übersetzen“) zu bauen, setze einfach die blaue Vorsilbe **ל** an den Wortanfang!',
                highlightId: 'chip-prefix-ל',
                validate: (s) => s.prefix === 'ל' && s.infix1 === '' && s.infix2 === '' && s.suffix === '',
                autoSetup: () => ({ prefix: 'ל', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_inf' }),
                mentorSuccess: 'Bravo! **לְתַרְגֵּם** (*letargém* — „übersetzen“) ist gebaut!'
            },
            {
                step: 14, level: 4, title: 'Nomen aus Vier-Buchstaben-Wurzeln: wir bauen תַּרְגּוּם', rootId: 'trgm',
                mentorIntro: 'Und wie bildet man das Nomen **תַּרְגּוּם** (*targúm* — „Übersetzung“)? Bei Vier-Buchstaben-Wurzeln steht der Vokal-Einschub **וּ** zwischen dem 3. und 4. Wurzelkonsonanten (über den Slot **Ein.2**)!',
                mentorTask: 'Nimm die Vorsilbe **ל** weg und setze den grünen Einschub **ו** in den Slot **Ein.2**!',
                highlightId: 'chip-infix2-ו',
                validate: (s) => s.prefix === '' && s.infix1 === '' && s.infix2 === 'ו' && s.suffix === '',
                autoSetup: () => ({ prefix: '', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_n' }),
                mentorSuccess: 'Herzlichen Glückwunsch! Du beherrschst Vier-Buchstaben-Wurzeln (**תַּרְגּוּם**) und hast alle 14 Lektionen geschafft! Weiter zur **Übung** (Baukasten + Zerleger) oder zur **Prüfung**!'
            }
        ];
