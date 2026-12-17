/**
 * ============================================================================
 * МОДУЛЬ 8: ИНИЦИАЛИЗАЦИЯ, НАВИГАЦИЯ ПО РЕЖИМАМ, КАТАЛОГ КОРНЕЙ И УВЕДОМЛЕНИЯ
 * ============================================================================
 */

window.onload = function() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
    }
    document.querySelectorAll('[ondragover]').forEach(el => {
        el.addEventListener('dragleave', () => el.classList.remove('slot-active'));
    });

    loadProgress();
    renderMorphemePalettes();
    renderVowelSchemeButtons();
    renderRoots100Grid();
    updateSaveStatsBadge();
    setGlobalLevel(state.level);
    startTutorialStep(state.tutorialStepIdx);
    // ?game=snake — сразу игра (плитка «Морфемная змейка» на странице «Игры» сайта)
    // ?mode=exam — сразу раздел (ссылка «Поделиться»: #/lashon/roots/<раздел>)
    const startMode = new URLSearchParams(location.search).get('mode');
    if (['practice', 'exam', 'roots100', 'games', 'dictionary'].includes(startMode)) switchMode(startMode);
    const startGame = new URLSearchParams(location.search).get('game');
    if (['sniper', 'odd', 'alchemist', 'snake'].includes(startGame)) {
        switchMode('games');
        startMiniGame(startGame);
    }
};

function switchMode(newMode) {
    state.mode = newMode;
    shWhere();
    clearTutorialHighlights();

    const tabs = ['tutorial', 'practice', 'exam', 'roots100', 'games', 'dictionary'];
    tabs.forEach(t => {
        const btn = document.getElementById('tab-' + t);
        if (!btn) return;
        if (t === newMode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const viewWorkspace = document.getElementById('view-workspace');
    const viewExam = document.getElementById('view-exam');
    const viewRoots100 = document.getElementById('view-roots100');
    const viewGames = document.getElementById('view-games');
    const viewDictionary = document.getElementById('view-dictionary');
    const panelTutorial = document.getElementById('panel-tutorial-dialog');
    const panelPractice = document.getElementById('panel-practice-sidebar');

    viewWorkspace.classList.add('hidden');
    viewExam.classList.add('hidden');
    viewRoots100.classList.add('hidden');
    if (viewGames) viewGames.classList.add('hidden');
    if (viewDictionary) viewDictionary.classList.add('hidden');
    if (typeof stopMiniGameTimer === 'function') stopMiniGameTimer();

    if (newMode === 'tutorial') {
        viewWorkspace.classList.remove('hidden');
        panelTutorial.classList.remove('hidden');
        panelPractice.classList.add('hidden');
        setPracticeSubmode('build', true);
        document.getElementById('workspace-mode-badge').textContent = 'Interactive course with mentor Moreh Dan';
        document.getElementById('workspace-title').textContent = 'Learning Atom Constructor';
        startTutorialStep(state.tutorialStepIdx);
    } else if (newMode === 'practice') {
        viewWorkspace.classList.remove('hidden');
        panelTutorial.classList.add('hidden');
        panelPractice.classList.remove('hidden');
        panelPractice.classList.add('flex');
        document.getElementById('workspace-mode-badge').textContent = `Practice • ${LEVEL_META[state.level].name}`;
        document.getElementById('workspace-title').textContent = 'Free building of a word family';
        loadLevelFirstRoot();
        setPracticeSubmode(state.practiceSubmode);
    } else if (newMode === 'exam') {
        viewExam.classList.remove('hidden');
        resetExamUI();
    } else if (newMode === 'roots100') {
        viewRoots100.classList.remove('hidden');
        renderRoots100Grid();
    } else if (newMode === 'games') {
        if (viewGames) viewGames.classList.remove('hidden');
        exitMiniGame();
    } else if (newMode === 'dictionary') {
        if (viewDictionary) viewDictionary.classList.remove('hidden');
        if (typeof initDictionary === 'function') initDictionary();
    }
}

function setPracticeSubmode(submode, silent = false) {
    state.practiceSubmode = submode;
    const btnBuild = document.getElementById('submode-btn-build');
    const btnDec = document.getElementById('submode-btn-deconstruct');
    const arenaBuild = document.getElementById('arena-constructor-wrapper');
    const arenaDec = document.getElementById('arena-deconstructor-wrapper');
    const rootCard = document.getElementById('practice-root-card');
    const nestCard = document.getElementById('practice-nest-card');
    const decInfo = document.getElementById('practice-deconstruct-info');

    if (submode === 'build') {
        btnBuild.className = 'py-2 px-3 rounded-xl text-xs font-extrabold bg-[#1F2421] text-white shadow-sm transition flex items-center justify-center gap-1.5';
        btnDec.className = 'py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:text-slate-900 transition flex items-center justify-center gap-1.5';
        arenaBuild.classList.remove('hidden');
        arenaDec.classList.add('hidden');
        rootCard.classList.remove('hidden');
        nestCard.classList.remove('hidden');
        decInfo.classList.add('hidden');
    } else {
        btnDec.className = 'py-2 px-3 rounded-xl text-xs font-extrabold bg-[#C2593F] text-white shadow-sm transition flex items-center justify-center gap-1.5';
        btnBuild.className = 'py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:text-slate-900 transition flex items-center justify-center gap-1.5';
        arenaBuild.classList.add('hidden');
        arenaDec.classList.remove('hidden');
        rootCard.classList.add('hidden');
        nestCard.classList.add('hidden');
        decInfo.classList.remove('hidden');
        if (!silent) nextDeconstructWord();
    }
}

function setGlobalLevel(lvl) {
    state.level = lvl;
    const meta = LEVEL_META[lvl];

    const sel = document.getElementById('header-level-select');
    if (sel) {
        sel.value = String(lvl);
        sel.className = `text-xs font-extrabold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none ${meta.badgeClass}`;
    }

    document.getElementById('practice-level-label').textContent = `Roots of Level ${lvl}`;
    document.getElementById('exam-btn-lvl-num').textContent = lvl;
    document.getElementById('exam-intro-level-name').textContent = meta.name;
    saveProgress();

    if (state.mode === 'practice') {
        loadLevelFirstRoot();
        if (state.practiceSubmode === 'deconstruct') nextDeconstructWord();
    } else if (state.mode === 'exam') {
        resetExamUI();
    }
}

function loadLevelFirstRoot() {
    const levelRoots = DETAILED_ROOTS.filter(r => r.level === state.level);
    if (levelRoots.length > 0) {
        const target = levelRoots.find(r => r.id === state.currentRoot.id) || levelRoots[0];
        loadRootIntoWorkspace(target);
    }
}

function renderRoots100Grid() {
    const grid = document.getElementById('roots-100-grid');
    const query = document.getElementById('root-search').value.toLowerCase().trim();
    const lvlFilter = document.getElementById('root-level-filter').value;

    const filtered = HUNDRED_ROOTS.filter(r => {
        const matchesLvl = lvlFilter === 'all' ||
            (lvlFilter === 'detailed' && r.detailedId) ||
            (lvlFilter === 'quad' && r.letters.length === 4) ||
            (String(r.level) === lvlFilter);
        const rootStr = r.letters.join('-');
        const matchesQuery = !query ||
            r.meaning.toLowerCase().includes(query) ||
            rootStr.includes(query) ||
            r.letters.join('').includes(query) ||
            r.ex.includes(query);
        return matchesLvl && matchesQuery;
    });

    grid.innerHTML = filtered.map((r, index) => {
        const isInteractive = Boolean(r.detailedId);
        const isQuad = r.letters.length === 4;
        return `
            <div onclick="${isInteractive ? `selectRootById('${r.detailedId}')` : `loadCustomRootFrom100(${index})`}"
                 class="bg-white rounded-2xl border ${isInteractive ? 'border-[#C2593F]/40 ring-1 ring-[#F9EAE6]' : 'border-[#E5DFD2]'} p-4 shadow-sm hover:shadow-md hover:border-slate-400 transition cursor-pointer flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-[11px] font-bold text-slate-400">Lv. ${r.level} ${isQuad ? '• 4 letters' : ''}</span>
                        ${isInteractive
                            ? '<span class="text-[10px] font-bold bg-[#F9EAE6] text-[#C2593F] px-2 py-0.5 rounded-full">Full quest</span>'
                            : '<span class="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">Sandbox</span>'}
                    </div>
                    <div class="hebrew-serif text-2xl sm:text-3xl font-black text-black tracking-widest text-center my-2 py-2 bg-[#F8F6F1] border border-[#E5DFD2] rounded-xl">
                        ${r.letters.join(' - ')}
                    </div>
                    <div class="text-sm font-bold text-slate-900 mt-2">${r.meaning}</div>
                </div>
                <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <span class="text-[11px] text-slate-500">Examples:</span>
                    <span class="hebrew-font text-xs sm:text-sm font-semibold text-slate-800">${r.ex}</span>
                </div>
            </div>
        `;
    }).join('');
}

function filterRoots100() {
    renderRoots100Grid();
}

function loadCustomRootFrom100(filteredIdx) {
    const query = document.getElementById('root-search').value.toLowerCase().trim();
    const lvlFilter = document.getElementById('root-level-filter').value;
    const filtered = HUNDRED_ROOTS.filter(r => {
        const matchesLvl = lvlFilter === 'all' || (lvlFilter === 'detailed' && r.detailedId) || (lvlFilter === 'quad' && r.letters.length === 4) || (String(r.level) === lvlFilter);
        const rootStr = r.letters.join('-');
        const matchesQuery = !query || r.meaning.toLowerCase().includes(query) || rootStr.includes(query) || r.letters.join('').includes(query);
        return matchesLvl && matchesQuery;
    });

    const item = filtered[filteredIdx];
    if (!item) return;

    const isQuad = item.letters.length === 4;
    const [r1, r2, r3, r4] = item.letters;
    const generatedRoot = {
        id: 'custom_' + item.letters.join(''),
        level: item.level,
        gizra: isQuad ? '4-letter root (מרובעים)' : 'Regular (שלמים)',
        letters: item.letters,
        display: item.letters.join('-'),
        meaning: item.meaning,
        words: isQuad ? [
            { id: 'q_past', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: r1 + r2 + r3 + toSofit(r4), nikkudParts: { p: '', r1: r1 + 'ִ', i1: '', r2: r2 + 'ְ', i2: '', r3: r3 + 'ֵ', r4: toSofit(r4), s: '' }, translit: 'past tense (Pi’el)', meaning: `${item.meaning} (past)`, model: 'Binyan Pi’el (4-letter)', note: `Examples: ${item.ex}` },
            { id: 'q_inf', prefix: 'ל', infix1: '', infix2: '', suffix: '', scheme: 'meruba_inf', plain: 'ל' + r1 + r2 + r3 + toSofit(r4), nikkudParts: { p: 'לְ', r1: r1 + 'ַ', i1: '', r2: r2 + 'ְ', i2: '', r3: r3 + 'ֵ', r4: toSofit(r4), s: '' }, translit: 'infinitive', meaning: `to do what? (${item.meaning})`, model: 'Infinitive Pi’el (4-letter)', note: 'Prefix לְ + the 4 root consonants.' },
            { id: 'q_noun', prefix: '', infix1: '', infix2: 'ו', suffix: '', scheme: 'meruba_n', plain: r1 + r2 + r3 + 'ו' + toSofit(r4), nikkudParts: { p: '', r1: r1 + 'ִ', i1: '', r2: r2 + 'ְ', i2: '', r3: r3, r4: 'וּ' + toSofit(r4), s: '' }, translit: 'noun', meaning: `result: ${item.meaning}`, model: 'Mishkal קִטּוּל (4-letter)', note: 'Insertion וּ between the 3rd and 4th consonants.' }
        ] : [
            { id: 'c_past', prefix: '', infix1: '', infix2: '', suffix: '', scheme: 'paal_past', plain: r1 + r2 + toSofit(r3), nikkudParts: { p: '', r1: r1 + 'ָ', i1: '', r2: r2 + 'ַ', i2: '', r3: toSofit(r3), r4: '', s: '' }, translit: 'basic verb', meaning: `${item.meaning} (past)`, model: 'Binyan Pa’al', note: `Examples: ${item.ex}` },
            { id: 'c_pres', prefix: '', infix1: 'ו', infix2: '', suffix: '', scheme: 'paal_pres', plain: r1 + 'ו' + r2 + toSofit(r3), nikkudParts: { p: '', r1: r1, i1: 'וֹ', r2: r2 + 'ֵ', i2: '', r3: toSofit(r3), r4: '', s: '' }, translit: 'present tense', meaning: `${item.meaning} (pres.)`, model: 'Binyan Pa’al', note: 'Insertion ו after the 1st letter.' },
            { id: 'c_inf', prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', scheme: 'paal_inf', plain: 'ל' + r1 + r2 + 'ו' + toSofit(r3), nikkudParts: { p: 'לִ', r1: r1 + 'ְ', i1: '', r2: r2, i2: 'וֹ', r3: toSofit(r3), r4: '', s: '' }, translit: 'infinitive', meaning: `to do what? (${item.meaning})`, model: 'Infinitive (Pa’al)', note: 'Prefix לִ + vowel ו.' },
            { id: 'c_noun', prefix: '', infix1: '', infix2: 'י', suffix: 'ה', scheme: 'ktiva', plain: r1 + r2 + 'י' + r3 + 'ה', nikkudParts: { p: '', r1: r1 + 'ְ', i1: '', r2: r2 + 'ִ', i2: 'י', r3: r3 + 'ָ', r4: '', s: 'ה' }, translit: 'action noun', meaning: `process: ${item.meaning}`, model: 'Mishkal קְטִילָה', note: 'Verbal noun.' }
        ]
    };

    setGlobalLevel(item.level);
    loadRootIntoWorkspace(generatedRoot);
    switchMode('practice');
    setPracticeSubmode('build');
    showToast(`Root ${generatedRoot.display} loaded into the constructor!`, 'info');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const styles = {
        success: 'bg-[#2E6F52] text-white border-[#82C0A3]',
        error: 'bg-[#9E3B24] text-white border-[#F2A08D]',
        info: 'bg-[#1F2421] text-white border-[#C2593F]'
    };
    toast.className = `pointer-events-auto max-w-sm px-4 py-3 rounded-xl border-l-4 shadow-xl text-xs sm:text-sm font-medium transition-all transform translate-y-2 opacity-0 ${styles[type]}`;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
    }, 3800);
}
