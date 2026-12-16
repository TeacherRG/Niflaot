/**
 * ============================================================================
 * МОДУЛЬ 10: СЛОВООБРАЗОВАТЕЛЬНЫЙ СЛОВАРЬ (5 000+ СЛОВОФОРМ) С УМНЫМ ПОИСКОМ
 * ============================================================================
 */

let dictState = {
    initialized: false,
    entries: [],
    letterFilter: '',
    visibleLimit: 60
};

const HEBREW_ALPHABET = [
    'א','ב','ג','ד','ה','ו','ז','ח','ט','י','כ','ל','מ','נ','ס','ע','פ','צ','ק','ר','ש','ת'
];

function stripNikkud(str) {
    return (str || '').replace(/[\u0591-\u05C7]/g, '').trim();
}

function normalizeSearchText(str) {
    return stripNikkud(str)
        .toLowerCase()
        .replace(/ך/g, 'כ')
        .replace(/ם/g, 'מ')
        .replace(/ן/g, 'נ')
        .replace(/ף/g, 'פ')
        .replace(/ץ/g, 'צ')
        .trim();
}

function generateMorphologicalFamily(r) {
    const [r1, r2, r3, r4] = r.letters;
    const isQuad = r.letters.length === 4;
    const forms = [];

    if (isQuad) {
        const r4Sofit = toSofit(r4);
        forms.push(
            { plain: `${r1}${r2}${r3}${r4Sofit}`, display: `${r1}ִ${r2}ְ${r3}ֵ${r4Sofit}`, model: 'Биньян Пиэль (Прош. вр., 4-букв.)', suffixMeaning: ' (он сделал, прош. вр.)' },
            { plain: `ל${r1}${r2}${r3}${r4Sofit}`, display: `לְ${r1}ַ${r2}ְ${r3}ֵ${r4Sofit}`, model: 'Инфинитив Пиэль (4-букв.)', suffixMeaning: ' (инфинитив)' },
            { plain: `מ${r1}${r2}${r3}${r4Sofit}`, display: `מְ${r1}ַ${r2}ְ${r3}ֵ${r4Sofit}`, model: 'Причастие / Деятель (4-букв.)', suffixMeaning: ' (наст. вр. / исполнитель)' },
            { plain: `י${r1}${r2}${r3}${r4Sofit}`, display: `יְ${r1}ַ${r2}ְ${r3}ֵ${r4Sofit}`, model: 'Будущее время Пиэль (4-букв.)', suffixMeaning: ' (он сделает, буд. вр.)' },
            { plain: `${r1}${r2}${r3}ו${r4Sofit}`, display: `${r1}ִ${r2}ְ${r3}וּ${r4Sofit}`, model: 'Мишкаль קִטּוּל (4-букв.)', suffixMeaning: ' (результат / процесс)' },
            { plain: `מ${r1}${r2}${r3}ו${r4Sofit}`, display: `מְ${r1}ֻ${r2}ְ${r3}ָ${r4Sofit}`, model: 'Биньян Пуаль (Страд., 4-букв.)', suffixMeaning: ' (страд. причастие)' },
            { plain: `להת${r1}${r2}${r3}${r4Sofit}`, display: `לְהִתְ${r1}ַ${r2}ְ${r3}ֵ${r4Sofit}`, model: 'Инфинитив Хитпаэль (4-букв.)', suffixMeaning: ' (возвратный инфинитив)' }
        );
        return forms;
    }

    const r3Sofit = toSofit(r3);
    const isHollow = (r2 === 'ו' || r2 === 'י');
    const isLamedHeh = (r3 === 'ה');
    const isPehNun = (r1 === 'נ');
    const isPehYod = (r1 === 'י');

    if (isHollow) {
        // Пустые корни (ע״ו / ע״י), напр. ק-ו-ם, ב-ו-א, ש-י-ר
        forms.push(
            { plain: `${r1}${r3Sofit}`, display: `${r1}ָ${r3Sofit}`, model: 'Пустой корень Пааль (Прош./Наст.)', suffixMeaning: ' (прош./наст. вр.)' },
            { plain: `ל${r1}${r2}${r3Sofit}`, display: `לָ${r1}${r2}ּ${r3Sofit}`, model: 'Инфинитив пустого корня (ע״ו)', suffixMeaning: ' (инфинитив)' },
            { plain: `י${r1}${r2}${r3Sofit}`, display: `יָ${r1}${r2}ּ${r3Sofit}`, model: 'Будущее время (ע״ו)', suffixMeaning: ' (буд. вр.)' },
            { plain: `מ${r1}ו${r3Sofit}`, display: `מָ${r1}וֹ${r3Sofit}`, model: 'Мишкаль מָקוֹם (Место/предмет)', suffixMeaning: ' (место / результат)' },
            { plain: `לה${r1}י${r3Sofit}`, display: `לְהָ${r1}ִי${r3Sofit}`, model: 'Инфинитив Хифиль (ע״ו)', suffixMeaning: ' (каузативный инфинитив)' },
            { plain: `מ${r1}י${r3Sofit}`, display: `מֵ${r1}ִי${r3Sofit}`, model: 'Наст. время Хифиль (ע״ו)', suffixMeaning: ' (наст. вр. Хифиль)' }
        );
    } else if (isLamedHeh) {
        // Корни на 3-ю Хей (ל״ה), напр. ע-ש-ה, ב-נ-ה, ק-נ-ה
        forms.push(
            { plain: `${r1}${r2}ה`, display: `${r1}ָ${r2}ָה`, model: 'Биньян Пааль (Прош. вр., ל״ה)', suffixMeaning: ' (прош. вр.)' },
            { plain: `${r1}ו${r2}ה`, display: `${r1}וֹ${r2}ֶה`, model: 'Биньян Пааль (Наст. вр., ל״ה)', suffixMeaning: ' (наст. вр.)' },
            { plain: `ל${r1}${r2}ות`, display: `לִ${r1}ְ${r2}וֹת`, model: 'Инфинитив на -וֹת (ל״ה)', suffixMeaning: ' (инфинитив)' },
            { plain: `י${r1}${r2}ה`, display: `יִ${r1}ְ${r2}ֶה`, model: 'Будущее время (ל״ה)', suffixMeaning: ' (буд. вр.)' },
            { plain: `${r1}${r2}יית`, display: `${r1}ְ${r2}ִיָּה`, model: 'Имя действия (קְטִיָּה, ל״ה)', suffixMeaning: ' (процесс / действие)' },
            { plain: `מ${r1}${r2}ה`, display: `מַ${r1}ְ${r2}ֶה`, model: 'Мишкаль מַקְטֶה (ל״ה)', suffixMeaning: ' (результат / предмет)' },
            { plain: `${r1}${r2}וי`, display: `${r1}ָ${r2}וּי`, model: 'Страд. причастие Пауль (ל״ה)', suffixMeaning: ' (состояние / результат)' }
        );
    } else if (isPehNun) {
        // Корни на 1-ю Нун (חפ״ן), напр. נ-פ-ל, נ-ת-ן, נ-ס-ע
        forms.push(
            { plain: `${r1}${r2}${r3Sofit}`, display: `${r1}ָ${r2}ַ${r3Sofit}`, model: 'Биньян Пааль (Прош. вр.)', suffixMeaning: ' (прош. вр.)' },
            { plain: `${r1}ו${r2}${r3Sofit}`, display: `${r1}וֹ${r2}ֵ${r3Sofit}`, model: 'Биньян Пааль (Наст. вр.)', suffixMeaning: ' (наст. вр.)' },
            { plain: `ל${r1}${r2}ו${r3Sofit}`, display: `לִ${r1}ְ${r2}וֹ${r3Sofit}`, model: 'Инфинитив Пааль (לִקְטוֹל)', suffixMeaning: ' (инфинитив)' },
            { plain: `י${r2}ו${r3Sofit}`, display: `יִ${r2}ּוֹ${r3Sofit}`, model: 'Буд. время с выпадением Нун (חפ״ן)', suffixMeaning: ' (буд. вр.)' },
            { plain: `${r1}${r2}י${r3}ה`, display: `${r1}ְ${r2}ִ${r3}ָה`, model: 'Имя действия (קְטִילָה)', suffixMeaning: ' (процесс / действие)' },
            { plain: `מ${r2}${r3Sofit}`, display: `מַ${r2}ָּ${r3Sofit}`, model: 'Мишкаль מַקְטָל (ассимиляция Нун)', suffixMeaning: ' (предмет / явление)' }
        );
    } else if (isPehYod) {
        // Корни на 1-ю Йод (נפ״יו), напр. י-ש-ב, י-ר-ד, י-צ-א
        forms.push(
            { plain: `${r1}${r2}${r3Sofit}`, display: `${r1}ָ${r2}ַ${r3Sofit}`, model: 'Биньян Пааль (Прош. вр.)', suffixMeaning: ' (прош. вр.)' },
            { plain: `${r1}ו${r2}${r3Sofit}`, display: `${r1}וֹ${r2}ֵ${r3Sofit}`, model: 'Биньян Пааль (Наст. вр.)', suffixMeaning: ' (наст. вр.)' },
            { plain: `מו${r2}${r3Sofit}`, display: `מוֹ${r2}ָ${r3Sofit}`, model: 'Мишкаль מוֹקְטָל (1-я Йод → ו)', suffixMeaning: ' (место / результат)' },
            { plain: `הו${r2}י${r3Sofit}`, display: `הוֹ${r2}ִי${r3Sofit}`, model: 'Биньян Хифиль (1-я Йод → ו)', suffixMeaning: ' (каузативное действие)' },
            { plain: `להו${r2}י${r3Sofit}`, display: `לְהוֹ${r2}ִי${r3Sofit}`, model: 'Инфинитив Хифиль (לְהוֹ-)', suffixMeaning: ' (инфинитив Хифиль)' },
            { plain: `${r1}${r2}י${r3}ה`, display: `${r1}ְ${r2}ִ${r3}ָה`, model: 'Имя действия (קְטִילָה)', suffixMeaning: ' (процесс / действие)' }
        );
    } else {
        // Целые трёхбуквенные корни (שלמים) — полный словообразовательный веер (10 моделей!)
        forms.push(
            { plain: `${r1}${r2}${r3Sofit}`, display: `${r1}ָ${r2}ַ${r3Sofit}`, model: 'Биньян Пааль (Прош. вр.)', suffixMeaning: ' (прош. вр.)' },
            { plain: `ל${r1}${r2}ו${r3Sofit}`, display: `לִ${r1}ְ${r2}וֹ${r3Sofit}`, model: 'Инфинитив Пааль (לִקְטוֹל)', suffixMeaning: ' (инфинитив)' },
            { plain: `${r1}ו${r2}${r3Sofit}`, display: `${r1}וֹ${r2}ֵ${r3Sofit}`, model: 'Наст. время / Деятель (קוֹטֵל)', suffixMeaning: ' (наст. вр. / деятель)' },
            { plain: `י${r1}${r2}ו${r3Sofit}`, display: `יִ${r1}ְ${r2}וֹ${r3Sofit}`, model: 'Будущее время (יִקְטוֹל)', suffixMeaning: ' (буд. вр.)' },
            { plain: `${r1}${r2}י${r3}ה`, display: `${r1}ְ${r2}ִ${r3}ָה`, model: 'Имя действия (קְטִילָה)', suffixMeaning: ' (процесс / действие)' },
            { plain: `מ${r1}${r2}${r3Sofit}`, display: `מִ${r1}ְ${r2}ָ${r3Sofit}`, model: 'Мишкаль מִקְטָל (Результат/место)', suffixMeaning: ' (результат / предмет)' },
            { plain: `${r1}${r2}ו${r3Sofit}`, display: `${r1}ָ${r2}וּ${r3Sofit}`, model: 'Страд. причастие (קָטוּל)', suffixMeaning: ' (состояние / результат)' },
            { plain: `ל${r1}${r2}${r3Sofit}`, display: `לְ${r1}ַ${r2}ֵּ${r3Sofit}`, model: 'Инфинитив Пиэль (לְקַטֵּל)', suffixMeaning: ' (интенсивное действие, инф.)' },
            { plain: `מ${r1}${r2}${r3Sofit}`, display: `מְ${r1}ַ${r2}ֵּ${r3Sofit}`, model: 'Наст. время Пиэль (מְקַטֵּל)', suffixMeaning: ' (интенсивное действие, наст.)' },
            { plain: `${r1}${r2}ו${r3Sofit}`, display: `${r1}ִ${r2}ּוּ${r3Sofit}`, model: 'Мишкаль קִטּוּל (Сущ. Пиэль)', suffixMeaning: ' (результат действия)' },
            { plain: `לה${r1}${r2}י${r3Sofit}`, display: `לְהַ${r1}ְ${r2}ִי${r3Sofit}`, model: 'Инфинитив Хифиль (לְהַקְטִיל)', suffixMeaning: ' (каузативное действие, инф.)' }
        );
    }

    return forms;
}

function buildDictionaryIndex() {
    const entries = [];
    const seenPlainAndModel = new Set();

    // 1. Детально разобранные слова из DETAILED_ROOTS
    DETAILED_ROOTS.forEach(root => {
        root.words.forEach(w => {
            const plainClean = stripNikkud(w.plain);
            const key = `${root.id}_${plainClean}_${w.model}`;
            seenPlainAndModel.add(key);

            const np = w.nikkudParts;
            const coloredHtml = `<span class="morpheme-prefix">${np.p}</span><span class="morpheme-root">${np.r1}</span><span class="morpheme-infix">${np.i1}</span><span class="morpheme-root">${np.r2}</span><span class="morpheme-infix">${np.i2}</span><span class="morpheme-root">${np.r3}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s}</span>`;

            entries.push({
                id: 'det_' + w.id,
                hebrewPlain: plainClean,
                hebrewDisplayHtml: coloredHtml,
                translit: w.translit,
                meaning: w.meaning,
                model: w.model,
                note: w.note,
                rootLetters: root.letters,
                rootDisplay: root.display,
                rootMeaning: root.meaning,
                category: root.category || 'speech',
                level: root.level,
                isDetailed: true,
                detailedRootId: root.id,
                isQuad: root.letters.length === 4,
                searchBlob: normalizeSearchText(`${plainClean} ${w.translit} ${w.meaning} ${w.model} ${root.letters.join('')} ${root.display} ${root.meaning}`)
            });
        });
    });

    // 2. Словарные примеры + морфологический веер для всех корней каталога
    HUNDRED_ROOTS.forEach((r, rIdx) => {
        const rootDisplay = r.letters.join('-');
        const examples = (r.ex || '').split(',').map(s => s.trim()).filter(Boolean);

        examples.forEach((exWordWithNikkud, exIdx) => {
            const plainClean = stripNikkud(exWordWithNikkud);
            const dedupKey = `${r.detailedId || rootDisplay}_${plainClean}_ex`;
            if (seenPlainAndModel.has(dedupKey)) return;
            seenPlainAndModel.add(dedupKey);

            entries.push({
                id: `cat_${rIdx}_${exIdx}`,
                hebrewPlain: plainClean,
                hebrewDisplayHtml: `<span class="font-black text-slate-900">${exWordWithNikkud}</span>`,
                translit: '',
                meaning: r.meaning,
                model: r.letters.length === 4 ? 'Словарь (4-буквенный корень)' : 'Словарь гнезда корня',
                note: `Другие слова этого корня: ${r.ex}`,
                rootLetters: r.letters,
                rootDisplay: rootDisplay,
                rootMeaning: r.meaning,
                category: r.cat || 'daily',
                level: r.level || 2,
                isDetailed: Boolean(r.detailedId),
                detailedRootId: r.detailedId || null,
                catalogIndex: rIdx,
                isQuad: r.letters.length === 4,
                searchBlob: normalizeSearchText(`${plainClean} ${exWordWithNikkud} ${r.meaning} ${r.letters.join('')} ${rootDisplay}`)
            });
        });

        const generatedFamily = generateMorphologicalFamily(r);
        generatedFamily.forEach((sf, sfIdx) => {
            const plainClean = stripNikkud(sf.plain);
            const dedupKey = `${r.detailedId || rootDisplay}_${plainClean}_${sf.model}`;
            if (seenPlainAndModel.has(dedupKey)) return;
            seenPlainAndModel.add(dedupKey);

            entries.push({
                id: `syn_${rIdx}_${sfIdx}`,
                hebrewPlain: plainClean,
                hebrewDisplayHtml: `<span class="font-bold text-slate-800">${sf.display}</span>`,
                translit: '',
                meaning: r.meaning + sf.suffixMeaning,
                model: sf.model,
                note: `Словообразовательная модель от корня ${rootDisplay}. Словарь: ${r.ex}`,
                rootLetters: r.letters,
                rootDisplay: rootDisplay,
                rootMeaning: r.meaning,
                category: r.cat || 'daily',
                level: r.level || 2,
                isDetailed: Boolean(r.detailedId),
                detailedRootId: r.detailedId || null,
                catalogIndex: rIdx,
                isQuad: r.letters.length === 4,
                searchBlob: normalizeSearchText(`${plainClean} ${sf.display} ${r.meaning} ${sf.model} ${r.letters.join('')} ${rootDisplay}`)
            });
        });
    });

    dictState.entries = entries;
}

function initDictionary() {
    if (!dictState.initialized) {
        buildDictionaryIndex();
        renderDictAlphabetBar();
        dictState.initialized = true;
    }
    const totalEl = document.getElementById('dict-total-badge');
    if (totalEl) totalEl.textContent = `${dictState.entries.length} словоформ`;
    renderDictionary(true);
}

function renderDictAlphabetBar() {
    const bar = document.getElementById('dict-alphabet-bar');
    if (!bar) return;
    bar.innerHTML = HEBREW_ALPHABET.map(letter => {
        const active = dictState.letterFilter === letter;
        return `
            <button onclick="setDictLetterFilter('${letter}')"
                    class="w-8 h-8 rounded-lg hebrew-font font-black text-sm transition flex items-center justify-center border ${active ? 'bg-[#C2593F] text-white border-[#C2593F] shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-[#F9EAE6] hover:border-[#C2593F]/40'}">
                ${letter}
            </button>
        `;
    }).join('');
}

function setDictLetterFilter(letter) {
    dictState.letterFilter = (dictState.letterFilter === letter) ? '' : letter;
    const clearBtn = document.getElementById('dict-letter-clear');
    if (clearBtn) {
        if (dictState.letterFilter) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }
    renderDictAlphabetBar();
    renderDictionary(true);
}

function clearDictionarySearch() {
    const input = document.getElementById('dict-search-input');
    if (input) input.value = '';
    dictState.letterFilter = '';
    const clearBtn = document.getElementById('dict-letter-clear');
    if (clearBtn) clearBtn.classList.add('hidden');
    renderDictAlphabetBar();
    renderDictionary(true);
}

function loadMoreDictionaryItems() {
    dictState.visibleLimit += 60;
    renderDictionary(false);
}

function renderDictionary(resetLimit = true) {
    if (!dictState.initialized) buildDictionaryIndex();
    if (resetLimit) dictState.visibleLimit = 60;

    const queryRaw = (document.getElementById('dict-search-input')?.value || '').trim();
    const queryNorm = normalizeSearchText(queryRaw);
    const catFilter = document.getElementById('dict-category-filter')?.value || 'all';
    const lvlFilter = document.getElementById('dict-level-filter')?.value || 'all';
    const typeFilter = document.getElementById('dict-type-filter')?.value || 'all';

    const filtered = dictState.entries.filter(item => {
        if (dictState.letterFilter && item.rootLetters[0] !== dictState.letterFilter) return false;
        if (catFilter !== 'all' && item.category !== catFilter) return false;
        if (lvlFilter !== 'all' && String(item.level) !== lvlFilter) return false;
        if (typeFilter === 'detailed' && !item.isDetailed) return false;
        if (typeFilter === 'quad' && !item.isQuad) return false;

        if (!queryNorm) return true;
        const tokens = queryNorm.split(/\s+/);
        return tokens.every(tok => item.searchBlob.includes(tok));
    });

    const foundEl = document.getElementById('dict-found-badge');
    if (foundEl) foundEl.textContent = filtered.length;

    const grid = document.getElementById('dict-results-grid');
    const loadMoreWrap = document.getElementById('dict-load-more-wrap');

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full bg-white rounded-3xl border border-slate-200 p-10 text-center">
                <div class="w-12 h-12 rounded-2xl bg-[#F2EFE7] text-[#C2593F] flex items-center justify-center mx-auto mb-3">${iconHtml('search', 'w-6 h-6')}</div>
                <div class="text-base font-extrabold text-slate-900">Ничего не найдено по запросу «${queryRaw}»</div>
                <p class="text-xs text-slate-500 mt-1">Попробуйте ввести корень без огласовок (например, כתב) или более общее русское слово.</p>
                <button onclick="clearDictionarySearch()" class="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                    Сбросить фильтры
                </button>
            </div>
        `;
        if (loadMoreWrap) loadMoreWrap.classList.add('hidden');
        return;
    }

    const slice = filtered.slice(0, dictState.visibleLimit);

    grid.innerHTML = slice.map(item => {
        const openAction = item.detailedRootId
            ? `selectRootById('${item.detailedRootId}')`
            : `openDictRootInConstructor(${item.catalogIndex})`;

        return `
            <div class="bg-white rounded-2xl border ${item.isDetailed ? 'border-[#D8CEBC]' : 'border-slate-200'} p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                    <div class="flex items-start justify-between gap-2 mb-2">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">Ур. ${item.level}</span>
                            <span class="text-[10px] font-bold px-2 py-0.5 rounded-md ${item.isDetailed ? 'bg-[#EAF1F8] text-[#26547C]' : 'bg-slate-50 text-slate-500'}">
                                ${item.model}
                            </span>
                        </div>
                        <button onclick="speakHebrew('${item.hebrewPlain}')" title="Озвучить слово" class="w-8 h-8 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white flex items-center justify-center text-sm transition shrink-0">${iconHtml('volume', 'w-4 h-4')}</button>
                    </div>

                    <div class="flex items-baseline justify-between gap-3 my-2 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div class="hebrew-serif text-3xl tracking-wide">${item.hebrewDisplayHtml}</div>
                        <div class="hebrew-font text-sm font-black text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shrink-0" title="Корень (Шореш)">
                            ${item.rootDisplay}
                        </div>
                    </div>

                    <div class="mt-2">
                        <div class="text-sm font-extrabold text-slate-900">
                            ${item.meaning}
                            ${item.translit ? `<span class="text-xs font-semibold text-slate-500 ml-1">[${item.translit}]</span>` : ''}
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1 leading-snug">${item.note}</p>
                    </div>
                </div>

                <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span class="text-[10px] font-semibold text-slate-400 truncate">Корень: ${item.rootMeaning}</span>
                    <button onclick="${openAction}" class="shrink-0 text-[11px] font-extrabold text-[#C2593F] hover:text-[#A94830] bg-[#F9EAE6] hover:bg-[#F2DCD6] px-2.5 py-1 rounded-lg transition">
                        В конструктор →
                    </button>
                </div>
            </div>
        `;
    }).join('');

    if (loadMoreWrap) {
        if (filtered.length > dictState.visibleLimit) {
            loadMoreWrap.classList.remove('hidden');
        } else {
            loadMoreWrap.classList.add('hidden');
        }
    }
}

function openDictRootInConstructor(catalogIndex) {
    const item = HUNDRED_ROOTS[catalogIndex];
    if (!item) return;

    const isQuad = item.letters.length === 4;
    const [r1, r2, r3, r4] = item.letters;
    const generatedRoot = {
        id: 'custom_' + item.letters.join(''),
        level: item.level,
        gizra: isQuad ? '4-буквенный корень (מרובעים)' : 'Целый (שלמים)',
        letters: item.letters,
        display: item.letters.join('-'),
        meaning: item.meaning,
        words: isQuad ? [
            { id: 'q_past', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: r1 + r2 + r3 + toSofit(r4), nikkudParts: { p: '', r1: r1 + 'ִ', i1: '', r2: r2 + 'ְ', i2: '', r3: r3 + 'ֵ', r4: toSofit(r4), s: '' }, translit: 'прош. время (Пиэль)', meaning: `${item.meaning} (прош. вр.)`, model: 'Биньян Пиэль (4-букв.)', note: `Примеры: ${item.ex}` },
            { id: 'q_inf', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ל' + r1 + r2 + r3 + toSofit(r4), nikkudParts: { p: 'לְ', r1: r1 + 'ַ', i1: '', r2: r2 + 'ְ', i2: '', r3: r3 + 'ֵ', r4: toSofit(r4), s: '' }, translit: 'инфинитив', meaning: `что делать? (${item.meaning})`, model: 'Инфинитив Пиэль (4-букв.)', note: 'Приставка לְ + 4 согласные корня.' },
            { id: 'q_noun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: r1 + r2 + r3 + 'ו' + toSofit(r4), nikkudParts: { p: '', r1: r1 + 'ִ', i1: '', r2: r2 + 'ְ', i2: '', r3: r3, r4: 'וּ' + toSofit(r4), s: '' }, translit: 'существительное', meaning: `результат: ${item.meaning}`, model: 'Мишкаль קִטּוּל (4-букв.)', note: 'Вставка וּ между 3-й и 4-й согласными.' }
        ] : [
            { id: 'c_past', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: r1 + r2 + toSofit(r3), nikkudParts: { p: '', r1: r1 + 'ָ', i1: '', r2: r2 + 'ַ', i2: '', r3: toSofit(r3), r4: '', s: '' }, translit: 'базовый глагол', meaning: `${item.meaning} (прош. вр.)`, model: 'Биньян Пааль', note: `Примеры: ${item.ex}` },
            { id: 'c_pres', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: r1 + 'ו' + r2 + toSofit(r3), nikkudParts: { p: '', r1: r1, i1: 'וֹ', r2: r2 + 'ֵ', i2: '', r3: toSofit(r3), r4: '', s: '' }, translit: 'наст. время', meaning: `${item.meaning} (наст. вр.)`, model: 'Биньян Пааль', note: 'Вставка ו после 1-й буквы.' },
            { id: 'c_inf', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'ל' + r1 + r2 + 'ו' + toSofit(r3), nikkudParts: { p: 'לִ', r1: r1 + 'ְ', i1: '', r2: r2, i2: 'וֹ', r3: toSofit(r3), r4: '', s: '' }, translit: 'инфинитив', meaning: `что делать? (${item.meaning})`, model: 'Инфинитив (Пааль)', note: 'Приставка לִ + огласовка ו.' },
            { id: 'c_noun', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: r1 + r2 + 'י' + r3 + 'ה', nikkudParts: { p: '', r1: r1 + 'ְ', i1: '', r2: r2 + 'ִ', i2: 'י', r3: r3 + 'ָ', r4: '', s: 'ה' }, translit: 'имя действия', meaning: `процесс: ${item.meaning}`, model: 'Мишкаль קְטִילָה', note: 'Отглагольное существительное.' }
        ]
    };

    setGlobalLevel(item.level);
    loadRootIntoWorkspace(generatedRoot);
    switchMode('practice');
    setPracticeSubmode('build');
    showToast(`Корень ${generatedRoot.display} загружен из словаря в конструктор!`, 'info');
}
