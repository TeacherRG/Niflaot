/**
 * ============================================================================
 * МОДУЛЬ 1: МОРФЕМЫ, СХЕМЫ ОГЛАСОВОК (НИКУД) И УРОВНИ СЛОЖНОСТИ
 * ============================================================================
 */

const VOWEL_SCHEMES = [
    { id: 'paal_past', name: 'а - а (Пааль прош.)', label: 'כָּתַב' },
    { id: 'paal_pres', name: 'о - е (Пааль наст.)', label: 'כּוֹתֵב' },
    { id: 'paal_fut',  name: 'и - о (Пааль буд.)', label: 'יִכְתּוֹב' },
    { id: 'paal_inf',  name: 'и - о (Инфинитив)', label: 'לִכְתּוֹב' },
    { id: 'ktovet',    name: 'ь - о - е (Мишкаль)', label: 'כְּתוֹבֶת' },
    { id: 'ktiva',     name: 'ь - и - а (Действие)', label: 'כְּתִיבָה' },
    { id: 'mikhtav',   name: 'и - а (Место/Предмет)', label: 'מִכְתָּב' },
    { id: 'katuv',     name: 'а - у (Пауль/Страд.)', label: 'כָּתוּב' },
    { id: 'hifil',     name: 'и - и (Хифиль)', label: 'הִסְבִּיר' },
    { id: 'hitpael',   name: 'и - а - е (Хитпаэль)', label: 'הִתְקַדֵּם' },
    { id: 'megama',    name: 'а - и - а (Направление)', label: 'קָדִימָה' },
    { id: 'ma_e_on',   name: 'ма - е - он (Прибор)', label: 'מַחְשְׁבוֹן' },
    { id: 'me_o_it',   name: 'ме - о - ит (Транспорт)', label: 'מְכוֹנִית' },
    { id: 'ma_a_i',    name: 'ма - а - и (Прилагат.)', label: 'מַעֲשִׂי' },
    { id: 'meruba_inf',name: 'ле - а - е (Инф. 4-букв.)', label: 'לְתַרְגֵּם' },
    { id: 'meruba_n',  name: 'и - у (Сущ. 4-букв.)', label: 'תַּרְגּוּם' }
];

const LEVEL_META = {
    1: { name: 'Уровень 1 • Новичок (А1)', badgeClass: 'bg-emerald-100 text-emerald-800' },
    2: { name: 'Уровень 2 • Базовый (А2)', badgeClass: 'bg-blue-100 text-blue-800' },
    3: { name: 'Уровень 3 • Продвинутый (Б1)', badgeClass: 'bg-purple-100 text-purple-800' },
    4: { name: 'Уровень 4 • Мастер (Б2/С1)', badgeClass: 'bg-amber-100 text-amber-800' }
};

const PALETTE_PREFIXES = [
    { val: 'מ', hint: 'ме/ми/ма' },
    { val: 'ל', hint: 'ли/ле (инф.)' },
    { val: 'י', hint: 'йи (буд.)' },
    { val: 'ת', hint: 'ти/та' },
    { val: 'ה', hint: 'хи/ха' },
    { val: 'נ', hint: 'ни (нифаль)' },
    { val: 'הת', hint: 'хит-' },
    { val: 'מת', hint: 'мит-' },
    { val: 'להת', hint: 'лехит-' },
    { val: 'ית', hint: 'йит-' },
    { val: 'לה', hint: 'леха-' },
    { val: 'מה', hint: 'ма-' },
    { val: 'להי', hint: 'лехи-' }
];

const PALETTE_INFIX1 = [
    { val: 'ו', hint: 'о (Котев)' },
    { val: 'י', hint: 'и' }
];

const PALETTE_INFIX2 = [
    { val: 'ו', hint: 'о / у' },
    { val: 'י', hint: 'и (Ктива)' }
];

const PALETTE_SUFFIXES = [
    { val: 'ת', hint: '-ет' },
    { val: 'ה', hint: '-а / направл.' },
    { val: 'יה', hint: '-ия (место)' },
    { val: 'ים', hint: '-им' },
    { val: 'ות', hint: '-от (абстр.)' },
    { val: 'ן', hint: '-ан (деятель)' },
    { val: 'י', hint: '-и (прилаг.)' },
    { val: 'ון', hint: '-он (прибор)' },
    { val: 'ית', hint: '-ит (трансп.)' },
    { val: 'אי', hint: '-ай (проф.)' }
];

function getApproxVowels(scheme) {
    const map = {
        'paal_past': { p: '', r1: 'ָ', r2: 'ַ', r3: '' },
        'paal_pres': { p: '', r1: '', r2: 'ֵ', r3: '' },
        'paal_fut':  { p: 'ִ', r1: 'ְ', r2: '', r3: '' },
        'paal_inf':  { p: 'ִ', r1: 'ְ', r2: '', r3: '' },
        'ktovet':    { p: '', r1: 'ְ', r2: '', r3: 'ֶ' },
        'ktiva':     { p: '', r1: 'ְ', r2: 'ִ', r3: 'ָ' },
        'mikhtav':   { p: 'ִ', r1: 'ְ', r2: 'ָ', r3: '' },
        'katuv':     { p: '', r1: 'ָ', r2: '', r3: '' },
        'hifil':     { p: 'ִ', r1: 'ְ', r2: 'ִ', r3: '' },
        'hitpael':   { p: 'ִ', r1: 'ַ', r2: 'ֵ', r3: '' },
        'megama':    { p: '', r1: 'ָ', r2: 'ִ', r3: 'ָ' },
        'ma_e_on':   { p: 'ַ', r1: 'ְ', r2: 'ְ', r3: '' },
        'me_o_it':   { p: 'ְ', r1: '', r2: '', r3: '' },
        'ma_a_i':    { p: 'ַ', r1: 'ֲ', r2: 'ִ', r3: '' },
        'meruba_inf':{ p: 'ְ', r1: 'ַ', r2: 'ְ', r3: 'ֵ' },
        'meruba_n':  { p: '', r1: 'ַ', r2: 'ְ', r3: '' }
    };
    return map[scheme] || { p: '', r1: '', r2: '', r3: '' };
}

function toSofit(letter) {
    const sofiyot = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
    return sofiyot[letter] || letter;
}

function applyHebrewMorphophonemics(prefix, r1, infix1, r2, infix2, r3, suffix, vowels) {
    const sibilants = ['ש', 'ס', 'צ', 'ז'];
    const hitpaelPrefixes = ['הת', 'מת', 'להת', 'ית'];
    if (hitpaelPrefixes.includes(prefix) && sibilants.includes(r1)) {
        const base = prefix.slice(0, -1);
        const vPrefix = vowels.p ? 'ִ' : '';
        const vR1 = vowels.p ? 'ְ' : '';
        const vTav = vowels.r1 || '';
        return {
            prefix: base + vPrefix + r1 + vR1 + 'ת' + vTav,
            r1: '',
            r2: r2 + vowels.r2,
            r3: r3 + vowels.r3
        };
    }
    return {
        prefix: prefix ? prefix + vowels.p : '',
        r1: r1 ? r1 + vowels.r1 : '',
        r2: r2 ? r2 + vowels.r2 : '',
        r3: r3 ? r3 + vowels.r3 : ''
    };
}
