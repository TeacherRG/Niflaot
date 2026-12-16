/**
 * ============================================================================
 * МОДУЛЬ 1: МОРФЕМЫ, СХЕМЫ ОГЛАСОВОК (НИКУД) И УРОВНИ СЛОЖНОСТИ
 * ============================================================================
 */

const VOWEL_SCHEMES = [
    { id: 'paal_past', name: 'a - a (Pa’al past)', label: 'כָּתַב' },
    { id: 'paal_pres', name: 'o - e (Pa’al pres.)', label: 'כּוֹתֵב' },
    { id: 'paal_fut',  name: 'i - o (Pa’al fut.)', label: 'יִכְתּוֹב' },
    { id: 'paal_inf',  name: 'i - o (Infinitive)', label: 'לִכְתּוֹב' },
    { id: 'ktovet',    name: 'ə - o - e (Mishkal)', label: 'כְּתוֹבֶת' },
    { id: 'ktiva',     name: 'ə - i - a (Action)', label: 'כְּתִיבָה' },
    { id: 'mikhtav',   name: 'i - a (Place/Object)', label: 'מִכְתָּב' },
    { id: 'katuv',     name: 'a - u (Pa’ul/Passive)', label: 'כָּתוּב' },
    { id: 'hifil',     name: 'i - i (Hif’il)', label: 'הִסְבִּיר' },
    { id: 'hitpael',   name: 'i - a - e (Hitpa’el)', label: 'הִתְקַדֵּם' },
    { id: 'megama',    name: 'a - i - a (Direction)', label: 'קָדִימָה' },
    { id: 'ma_e_on',   name: 'ma - e - on (Device)', label: 'מַחְשְׁבוֹן' },
    { id: 'me_o_it',   name: 'me - o - it (Vehicle)', label: 'מְכוֹנִית' },
    { id: 'ma_a_i',    name: 'ma - a - i (Adj.)', label: 'מַעֲשִׂי' },
    { id: 'meruba_inf',name: 'le - a - e (Inf. 4-letter)', label: 'לְתַרְגֵּם' },
    { id: 'meruba_n',  name: 'i - u (Noun 4-letter)', label: 'תַּרְגּוּם' }
];

const LEVEL_META = {
    1: { name: 'Level 1 • Beginner (A1)', badgeClass: 'bg-emerald-100 text-emerald-800' },
    2: { name: 'Level 2 • Basic (A2)', badgeClass: 'bg-blue-100 text-blue-800' },
    3: { name: 'Level 3 • Advanced (B1)', badgeClass: 'bg-purple-100 text-purple-800' },
    4: { name: 'Level 4 • Master (B2/C1)', badgeClass: 'bg-amber-100 text-amber-800' }
};

const PALETTE_PREFIXES = [
    { val: 'מ', hint: 'me/mi/ma' },
    { val: 'ל', hint: 'li/le (inf.)' },
    { val: 'י', hint: 'yi (fut.)' },
    { val: 'ת', hint: 'ti/ta' },
    { val: 'ה', hint: 'hi/ha' },
    { val: 'נ', hint: 'ni (Nif’al)' },
    { val: 'הת', hint: 'hit-' },
    { val: 'מת', hint: 'mit-' },
    { val: 'להת', hint: 'lehit-' },
    { val: 'ית', hint: 'yit-' },
    { val: 'לה', hint: 'leha-' },
    { val: 'מה', hint: 'ma-' },
    { val: 'להי', hint: 'lehi-' }
];

const PALETTE_INFIX1 = [
    { val: 'ו', hint: 'o (Kotev)' },
    { val: 'י', hint: 'и' }
];

const PALETTE_INFIX2 = [
    { val: 'ו', hint: 'o / u' },
    { val: 'י', hint: 'i (Ktiva)' }
];

const PALETTE_SUFFIXES = [
    { val: 'ת', hint: '-et' },
    { val: 'ה', hint: '-a / dir.' },
    { val: 'יה', hint: '-iya (place)' },
    { val: 'ים', hint: '-im' },
    { val: 'ות', hint: '-ot (abstr.)' },
    { val: 'ן', hint: '-an (agent)' },
    { val: 'י', hint: '-i (adj.)' },
    { val: 'ון', hint: '-on (device)' },
    { val: 'ית', hint: '-it (vehicle)' },
    { val: 'אי', hint: '-ai (prof.)' }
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
