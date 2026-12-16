/**
 * ============================================================================
 * МОДУЛЬ 5: АТОМ-КОНСТРУКТОР, ПАЛИТРА МОРФЕМ И ДИАЛОГ С НАСТАВНИКОМ
 * ============================================================================
 */

function renderMorphemePalettes() {
    document.getElementById('palette-prefixes').innerHTML = PALETTE_PREFIXES.map(m => `
        <button id="chip-prefix-${m.val}" draggable="true" ondragstart="dragStart(event, 'prefix', '${m.val}')" onclick="selectMorpheme('prefix', '${m.val}')" class="draggable-chip px-3 py-1.5 rounded-xl bg-white border border-blue-200 shadow-sm hover:bg-blue-600 hover:text-white text-blue-700 font-bold text-base hebrew-font flex flex-col items-center">
            <span>${m.val}</span><span class="text-[9px] font-sans opacity-75">${m.hint}</span>
        </button>
    `).join('');

    document.getElementById('palette-infix1').innerHTML = PALETTE_INFIX1.map(m => `
        <button id="chip-infix1-${m.val}" draggable="true" ondragstart="dragStart(event, 'infix1', '${m.val}')" onclick="selectMorpheme('infix1', '${m.val}')" class="draggable-chip flex-1 py-1.5 rounded-xl bg-white border border-emerald-200 shadow-sm hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold text-base hebrew-font flex flex-col items-center">
            <span>${m.val}</span><span class="text-[9px] font-sans opacity-75">${m.hint}</span>
        </button>
    `).join('');

    document.getElementById('palette-infix2').innerHTML = PALETTE_INFIX2.map(m => `
        <button id="chip-infix2-${m.val}" draggable="true" ondragstart="dragStart(event, 'infix2', '${m.val}')" onclick="selectMorpheme('infix2', '${m.val}')" class="draggable-chip flex-1 py-1.5 rounded-xl bg-white border border-emerald-200 shadow-sm hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold text-base hebrew-font flex flex-col items-center">
            <span>${m.val}</span><span class="text-[9px] font-sans opacity-75">${m.hint}</span>
        </button>
    `).join('');

    document.getElementById('palette-suffixes').innerHTML = PALETTE_SUFFIXES.map(m => `
        <button id="chip-suffix-${m.val}" draggable="true" ondragstart="dragStart(event, 'suffix', '${m.val}')" onclick="selectMorpheme('suffix', '${m.val}')" class="draggable-chip px-3 py-1.5 rounded-xl bg-white border border-amber-200 shadow-sm hover:bg-amber-600 hover:text-white text-amber-700 font-bold text-base hebrew-font flex flex-col items-center">
            <span>${m.val}</span><span class="text-[9px] font-sans opacity-75">${m.hint}</span>
        </button>
    `).join('');
}

function startTutorialStep(idx) {
    state.tutorialStepIdx = idx;
    const stepData = TUTORIAL_STEPS[idx];
    const rootObj = DETAILED_ROOTS.find(r => r.id === stepData.rootId) || DETAILED_ROOTS[0];

    state.currentRoot = rootObj;
    updateCoreLettersUI(rootObj);

    if (idx === 2) {
        state.slots = { prefix: '', infix1: 'ו', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_pres' };
    } else if (idx === 3) {
        state.slots = { prefix: 'ל', infix1: '', infix2: 'ו', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_inf' };
    } else if (idx === 4) {
        state.slots = { prefix: 'מ', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'mikhtav' };
    } else if (idx === 6) {
        state.slots = { prefix: 'להת', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' };
    } else if (idx === 7) {
        state.slots = { prefix: 'הת', infix1: '', infix2: '', suffix: 'ות', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'hitpael' };
    } else if (idx === 13) {
        state.slots = { prefix: 'ל', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'meruba_inf' };
    } else {
        state.slots = { prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: rootObj.letters.length === 4 ? 'meruba_inf' : 'paal_past' };
    }

    saveProgress();
    renderVowelSchemeButtons();
    renderWorkspace();
    renderTutorialPanel();
}

function renderTutorialPanel() {
    const idx = state.tutorialStepIdx;
    const stepData = TUTORIAL_STEPS[idx];
    const isCompleted = state.tutorialCompletedSteps.has(idx) || stepData.validate(state.slots);

    if (isCompleted && !state.tutorialCompletedSteps.has(idx)) {
        state.tutorialCompletedSteps.add(idx);
        shoreshEarn('sh:t:' + idx);
        saveProgress();
    }

    document.getElementById('tutorial-step-badge').textContent = `Schritt ${idx + 1} / ${TUTORIAL_STEPS.length}`;
    const lvlTag = document.getElementById('tutorial-level-tag');
    if (lvlTag && stepData.level) {
        lvlTag.textContent = `Stufe ${stepData.level}`;
        lvlTag.className = `text-[10px] font-bold px-2 py-0.5 rounded ${LEVEL_META[stepData.level].badgeClass}`;
    }
    document.getElementById('tutorial-progress-bar').style.width = `${((idx + 1) / TUTORIAL_STEPS.length) * 100}%`;

    const dotsEl = document.getElementById('tutorial-steps-dots');
    dotsEl.innerHTML = TUTORIAL_STEPS.map((st, i) => {
        const done = state.tutorialCompletedSteps.has(i);
        const active = i === idx;
        return `<button onclick="startTutorialStep(${i})" class="flex-1 min-w-[16px] h-2.5 rounded-full transition ${active ? 'bg-blue-600 ring-2 ring-blue-200' : (done ? 'bg-emerald-500' : 'bg-slate-200')}" title="Lektion ${i + 1}: ${st.title}"></button>`;
    }).join('');

    const msgBox = document.getElementById('dialog-messages');
    let html = `
        <div class="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
            <div class="font-extrabold text-blue-700 mb-1">${stepData.title}</div>
            <div>${formatBold(stepData.mentorIntro)}</div>
        </div>
        <div class="bg-blue-50 border border-blue-200 rounded-2xl rounded-tl-none p-3.5 text-xs sm:text-sm text-blue-950 leading-relaxed">
            <div class="font-bold text-blue-800 text-[11px] uppercase tracking-wider mb-1">${iconHtml('target', 'w-3.5 h-3.5 inline mr-1')} Deine Aufgabe:</div>
            <div>${formatBold(stepData.mentorTask)}</div>
        </div>
    `;

    if (isCompleted && idx > 0) {
        html += `
            <div class="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 text-xs sm:text-sm text-emerald-950 leading-relaxed shadow-sm">
                <div class="font-extrabold text-emerald-700 mb-1">${iconHtml('check', 'w-3.5 h-3.5 inline mr-1')} Super gemacht!</div>
                <div>${formatBold(stepData.mentorSuccess)}</div>
            </div>
        `;
    }

    msgBox.innerHTML = html;

    document.getElementById('btn-tut-prev').disabled = idx === 0;
    const nextBtn = document.getElementById('btn-tut-next');
    if (idx === TUTORIAL_STEPS.length - 1) {
        nextBtn.textContent = 'Zum Üben →';
        nextBtn.onclick = () => switchMode('practice');
    } else {
        nextBtn.textContent = isCompleted ? 'Nächste Lektion →' : 'Überspringen →';
        nextBtn.onclick = nextTutorialStep;
    }

    clearTutorialHighlights();
    if (!isCompleted && stepData.highlightId) {
        const targetEl = document.getElementById(stepData.highlightId);
        if (targetEl) targetEl.classList.add('tutorial-highlight');
    }
}

function formatBold(text) {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-slate-900">$1</strong>');
}

function clearTutorialHighlights() {
    document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
}

function checkTutorialStepProgress() {
    const idx = state.tutorialStepIdx;
    const stepData = TUTORIAL_STEPS[idx];
    if (stepData.validate(state.slots)) {
        if (!state.tutorialCompletedSteps.has(idx)) {
            state.tutorialCompletedSteps.add(idx);
            shoreshEarn('sh:t:' + idx);
            if (stepData.autoSetup) {
                state.slots.scheme = stepData.autoSetup().scheme;
                renderVowelSchemeButtons();
                renderWorkspace();
            }
            saveProgress();
            showToast('Richtig! Der Mentor ist mit deinem Bau zufrieden.', 'success');
        }
        renderTutorialPanel();
    } else {
        renderTutorialPanel();
    }
}

function autoCompleteCurrentStep() {
    const stepData = TUTORIAL_STEPS[state.tutorialStepIdx];
    if (stepData.autoSetup) {
        state.slots = stepData.autoSetup();
        renderVowelSchemeButtons();
        renderWorkspace();
        checkTutorialStepProgress();
    }
}

function nextTutorialStep() {
    if (state.tutorialStepIdx < TUTORIAL_STEPS.length - 1) {
        startTutorialStep(state.tutorialStepIdx + 1);
    }
}

function prevTutorialStep() {
    if (state.tutorialStepIdx > 0) {
        startTutorialStep(state.tutorialStepIdx - 1);
    }
}

function updateCoreLettersUI(rootObj) {
    const isQuad = rootObj.letters.length === 4;
    document.getElementById('root-char-1').textContent = rootObj.letters[0] || '';
    document.getElementById('root-char-2').textContent = rootObj.letters[1] || '';
    document.getElementById('root-char-3').textContent = rootObj.letters[2] || '';

    const btn4 = document.getElementById('root-char-btn-4');
    const label = document.getElementById('core-atom-label');
    if (isQuad) {
        btn4.classList.remove('hidden');
        document.getElementById('root-char-4').textContent = rootObj.letters[3];
        label.textContent = 'Wurzelkern (4 Buchstaben • מרובעים)';
        label.className = 'text-[10px] font-sans font-extrabold text-white uppercase tracking-wider absolute -top-3 bg-purple-700 px-2 py-0.5 rounded-full';
    } else {
        btn4.classList.add('hidden');
        label.textContent = 'Wurzelkern (3 Buchstaben)';
        label.className = 'text-[10px] font-sans font-extrabold text-slate-900 uppercase tracking-wider absolute -top-3 bg-amber-300 px-2 py-0.5 rounded-full';
    }
}

function renderFeaturedRootsButtons() {
    const container = document.getElementById('featured-roots-list');
    const levelRoots = DETAILED_ROOTS.filter(r => r.level === state.level);
    container.innerHTML = levelRoots.map(r => `
        <button onclick="selectRootById('${r.id}')"
                class="hebrew-font px-3 py-1.5 rounded-xl text-sm font-bold border transition ${state.currentRoot.id === r.id ? 'bg-[#1F2421] text-white border-[#1F2421] shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'}">
            ${r.display}
        </button>
    `).join('');
}

function renderVowelSchemeButtons() {
    const container = document.getElementById('vowel-schemes-buttons');
    container.innerHTML = VOWEL_SCHEMES.map(vs => `
        <button onclick="selectVowelScheme('${vs.id}')"
                class="px-2 py-1.5 rounded-lg text-left text-[11px] font-semibold border transition flex items-center justify-between ${state.slots.scheme === vs.id ? 'bg-[#C2593F] text-white border-[#C2593F] shadow-sm' : 'bg-white text-slate-700 border-[#E5DFD2] hover:bg-[#F9EAE6]'}">
            <span class="truncate">${vs.name}</span>
            <span class="hebrew-font text-xs opacity-80 ml-1">${vs.label}</span>
        </button>
    `).join('');
}

function selectRootById(id) {
    const found = DETAILED_ROOTS.find(r => r.id === id);
    if (found) {
        if (found.level !== state.level) {
            setGlobalLevel(found.level);
        }
        loadRootIntoWorkspace(found);
        switchMode('practice');
        setPracticeSubmode('build');
    }
}

function nextChallengeRoot() {
    const levelRoots = DETAILED_ROOTS.filter(r => r.level === state.level);
    const idx = levelRoots.findIndex(r => r.id === state.currentRoot.id);
    const nextIdx = (idx + 1) % levelRoots.length;
    loadRootIntoWorkspace(levelRoots[nextIdx]);
}

function getCollectedSetForRoot(rootObj) {
    if (!state.collectedByRoot[rootObj.id]) {
        state.collectedByRoot[rootObj.id] = [rootObj.words[0].id];
    }
    return new Set(state.collectedByRoot[rootObj.id]);
}

function loadRootIntoWorkspace(rootObj) {
    state.currentRoot = rootObj;
    getCollectedSetForRoot(rootObj);

    document.getElementById('current-root-meaning').textContent = rootObj.meaning;
    document.getElementById('current-root-badge').textContent = rootObj.display;

    const gizraBadge = document.getElementById('current-root-gizra');
    if (gizraBadge) {
        gizraBadge.textContent = rootObj.gizra || 'Regelmäßig (שלמים)';
        gizraBadge.className = rootObj.gizra
            ? 'text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200'
            : 'text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 border border-purple-200';
    }

    updateCoreLettersUI(rootObj);
    resetSlots();
    renderFeaturedRootsButtons();
    renderCollectedWords();
}

function toggleRootDrop(charIndex) {
    const key = 'dropped' + charIndex;
    state.slots[key] = !state.slots[key];
    renderWorkspace();
    if (state.mode === 'tutorial') checkTutorialStepProgress();
}

// Какие морфемы можно поставить в ячейку: в середину корня — только ו или י,
// в начало — приставки, в конец — окончания.
function slotAccepts(slot, value) {
    if (slot === 'prefix') return PALETTE_PREFIXES.some(m => m.val === value);
    if (slot === 'suffix') return PALETTE_SUFFIXES.some(m => m.val === value);
    if (slot === 'infix1') return PALETTE_INFIX1.some(m => m.val === value);
    if (slot === 'infix2') return PALETTE_INFIX2.some(m => m.val === value);
    return false;
}

function refuseSlot(slot, value) {
    const msg = slot.startsWith('infix')
        ? 'Zwischen die Wurzelbuchstaben kommen nur ו oder י — «' + value + '» passt hier nicht hin.'
        : slot === 'prefix'
            ? '«' + value + '» ist keine Vorsilbe — nimm eine aus der Palette «Vorsilben».'
            : '«' + value + '» ist keine Endung — nimm eine aus der Palette «Endungen».';
    showToast(msg, 'error');
}

// Ячейка, выбранная нажатием: следующая нажатая морфема встанет в неё.
function setTargetSlot(slot) {
    state.targetSlot = slot;
    ['prefix', 'infix1', 'infix2', 'suffix'].forEach(s => {
        const el = document.getElementById('slot-' + s);
        if (el) el.classList.toggle('slot-target', s === slot);
    });
}

function placeMorpheme(slot, value) {
    state.slots[slot] = (state.slots[slot] === value) ? '' : value;
    setTargetSlot(null);
    renderWorkspace();
    if (state.mode === 'tutorial') checkTutorialStepProgress();
}

function selectMorpheme(slotType, value) {
    const target = state.targetSlot;
    if (target && target !== slotType) {
        if (slotAccepts(target, value)) return placeMorpheme(target, value);
        refuseSlot(target, value);
        return;
    }
    placeMorpheme(slotType, value);
}

function clearSingleSlot(slotType) {
    if (state.slots[slotType]) {
        state.slots[slotType] = '';
        setTargetSlot(null);
        renderWorkspace();
        if (state.mode === 'tutorial') checkTutorialStepProgress();
    } else {
        setTargetSlot(state.targetSlot === slotType ? null : slotType);
    }
}

function selectVowelScheme(schemeId) {
    state.slots.scheme = schemeId;
    renderVowelSchemeButtons();
    renderWorkspace();
}

function resetSlots() {
    state.slots = { prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false, dropped4: false, scheme: 'paal_past' };
    setTargetSlot(null);
    renderVowelSchemeButtons();
    renderWorkspace();
}

function dragStart(ev, type, val) {
    state.draggedItem = { type, val };
    ev.dataTransfer.setData('text/plain', JSON.stringify({ type, val }));
}

function allowDrop(ev) {
    ev.preventDefault();
    ev.currentTarget.classList.add('slot-active');
}

function leaveDrop(ev) {
    ev.currentTarget.classList.remove('slot-active');
}

// Морфема встаёт туда, куда её бросили, а не в ячейку своей палитры.
function handleDrop(ev, targetSlot) {
    ev.preventDefault();
    ev.currentTarget.classList.remove('slot-active');
    const item = state.draggedItem;
    state.draggedItem = null;
    if (!item) return;
    if (!slotAccepts(targetSlot, item.val)) {
        refuseSlot(targetSlot, item.val);
        return;
    }
    state.slots[targetSlot] = item.val;
    setTargetSlot(null);
    renderWorkspace();
    if (state.mode === 'tutorial') checkTutorialStepProgress();
}

function renderWorkspace() {
    const { prefix, infix1, infix2, suffix, dropped1, dropped2, dropped3, dropped4, scheme } = state.slots;
    const [r1, r2, r3, r4] = state.currentRoot.letters;
    const isQuad = Boolean(r4);
    const showNikkud = document.getElementById('toggle-nikkud').checked;

    document.getElementById('slot-prefix-val').textContent = prefix || '—';
    document.getElementById('slot-infix1-val').textContent = infix1 || '·';
    document.getElementById('slot-infix2-val').textContent = infix2 || '·';
    document.getElementById('slot-suffix-val').textContent = suffix || '—';

    [1, 2, 3, 4].forEach(idx => {
        const isDropped = state.slots['dropped' + idx];
        const charEl = document.getElementById('root-char-' + idx);
        const badgeEl = document.getElementById('root-drop-badge-' + idx);
        const btnEl = document.getElementById('root-char-btn-' + idx);
        if (charEl && badgeEl && btnEl) {
            if (isDropped) {
                charEl.classList.add('line-through', 'opacity-30', 'text-rose-600');
                badgeEl.classList.remove('hidden');
                btnEl.classList.add('bg-rose-50', 'border-rose-300');
            } else {
                charEl.classList.remove('line-through', 'opacity-30', 'text-rose-600');
                badgeEl.classList.add('hidden');
                btnEl.classList.remove('bg-rose-50', 'border-rose-300');
            }
        }
    });

    const vsObj = VOWEL_SCHEMES.find(v => v.id === scheme);
    document.getElementById('selected-vowel-scheme').textContent = vsObj ? vsObj.name : '';

    const match = findMatchingWord();
    let htmlWord = '';

    if (match) {
        const np = showNikkud ? match.nikkudParts : Object.fromEntries(Object.entries(match.nikkudParts).map(([k, v]) => [k, stripNikkud(v)]));
        htmlWord = `
            <span class="morpheme-prefix">${np.p}</span><span class="morpheme-root">${np.r1}</span><span class="morpheme-infix">${np.i1}</span><span class="morpheme-root">${np.r2}</span><span class="morpheme-infix">${np.i2}</span><span class="morpheme-root">${np.r3}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s}</span>
        `;
    } else {
        const vowels = showNikkud ? getApproxVowels(scheme) : { p: '', r1: '', r2: '', r3: '' };
        const activeR1 = dropped1 ? '' : r1;
        const activeR2 = dropped2 ? '' : r2;
        const activeR3 = dropped3 ? '' : r3;
        const activeR4 = (isQuad && !dropped4) ? r4 : '';

        if (isQuad) {
            const finalR4 = (!suffix && activeR4) ? toSofit(activeR4) : activeR4;
            htmlWord = `
                <span class="morpheme-prefix">${prefix ? prefix + vowels.p : ''}</span><span class="morpheme-root">${activeR1 + vowels.r1}</span><span class="morpheme-infix">${infix1}</span><span class="morpheme-root">${activeR2 + vowels.r2}</span><span class="morpheme-root">${activeR3 + vowels.r3}</span><span class="morpheme-infix">${infix2}</span><span class="morpheme-root">${finalR4}</span><span class="morpheme-suffix">${suffix}</span>
            `;
        } else {
            const finalR3 = (!suffix && !infix2 && activeR3) ? toSofit(activeR3) : activeR3;
            const rendered = applyHebrewMorphophonemics(prefix, activeR1, infix1, activeR2, infix2, finalR3, suffix, vowels);
            htmlWord = `
                <span class="morpheme-prefix">${rendered.prefix}</span><span class="morpheme-root">${rendered.r1}</span><span class="morpheme-infix">${infix1}</span><span class="morpheme-root">${rendered.r2}</span><span class="morpheme-infix">${infix2}</span><span class="morpheme-root">${rendered.r3}</span><span class="morpheme-suffix">${suffix}</span>
            `;
        }
    }

    document.getElementById('live-word-preview').innerHTML = htmlWord;
}

function slotTwins() {
    const { prefix, infix1, infix2, suffix, dropped1, dropped2, dropped3, dropped4 } = state.slots;
    return state.currentRoot.words.filter(w =>
        w.prefix === prefix &&
        w.infix1 === infix1 &&
        w.infix2 === infix2 &&
        w.suffix === suffix &&
        Boolean(w.dropped1) === Boolean(dropped1) &&
        Boolean(w.dropped2) === Boolean(dropped2) &&
        Boolean(w.dropped3) === Boolean(dropped3) &&
        Boolean(w.dropped4) === Boolean(dropped4)
    );
}

// одни и те же буквы дают два слова (מִסְפָּר и מְסַפֵּר) — решает огласовка
function findMatchingWord(strict) {
    const twins = slotTwins();
    if (twins.length < 2) return twins[0];
    return twins.find(w => w.scheme === state.slots.scheme) || (strict ? null : twins[0]);
}

function stripNikkud(text) {
    return (text || '').replace(/[\u0591-\u05C7]/g, '');
}

function handleWorkspaceAction() {
    if (state.mode === 'tutorial') {
        const idx = state.tutorialStepIdx;
        if (TUTORIAL_STEPS[idx].validate(state.slots)) {
            checkTutorialStepProgress();
            if (idx < TUTORIAL_STEPS.length - 1) nextTutorialStep();
        } else {
            showToast('Noch nicht ganz richtig — schau in die blaue Aufgabenkarte des Mentors!', 'error');
        }
        return;
    }

    const match = findMatchingWord(true);
    if (!match) {
        if (slotTwins().length > 1) {
            showToast('Diese Buchstaben ergeben mehr als ein Wort — wähle das Vokalmuster (Nikud)!', 'info');
            return;
        }
        showToast('So ein Wort gibt es in der Familie dieser Wurzel nicht. Ändere die Vorsilbe, die Einfügungen oder die Endung!', 'error');
        return;
    }

    const collectedSet = getCollectedSetForRoot(state.currentRoot);
    if (collectedSet.has(match.id)) {
        speakHebrew(match.plain);
        showToast(`Das Wort «${match.plain}» (${match.translit}) ist in der Familie schon freigeschaltet!`, 'info');
    } else {
        collectedSet.add(match.id);
        state.collectedByRoot[state.currentRoot.id] = Array.from(collectedSet);
        state.slots.scheme = match.scheme;
        saveProgress();
        renderVowelSchemeButtons();
        renderWorkspace();
        renderCollectedWords();
        speakHebrew(match.plain);
        showToast(`Bravo! Gebautes Wort: ${match.plain} (${match.translit}) — ${match.meaning}`, 'success');
    }
}

function renderCollectedWords() {
    const list = document.getElementById('collected-words-list');
    const total = state.currentRoot.words.length;
    const collectedSet = getCollectedSetForRoot(state.currentRoot);
    document.getElementById('progress-counter').textContent = `${collectedSet.size} / ${total}`;

    list.innerHTML = state.currentRoot.words.map(w => {
        const isUnlocked = collectedSet.has(w.id);
        const np = w.nikkudParts;
        if (isUnlocked) {
            return `
                <div onclick="loadWordIntoSlots('${w.id}')" class="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 cursor-pointer transition">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">${w.model}</span>
                        <div class="flex items-center gap-1.5">
                            <span class="hebrew-serif text-2xl tracking-wide">
                                <span class="morpheme-prefix">${np.p}</span><span class="morpheme-root">${np.r1}</span><span class="morpheme-infix">${np.i1}</span><span class="morpheme-root">${np.r2}</span><span class="morpheme-infix">${np.i2}</span><span class="morpheme-root">${np.r3}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s}</span>
                            </span>
                            <button onclick="event.stopPropagation(); speakHebrew('${w.plain}')" title="Vorlesen" class="w-7 h-7 rounded-lg bg-white border border-emerald-200 hover:bg-blue-50 text-xs flex items-center justify-center">${iconHtml('volume', 'w-3.5 h-3.5')}</button>
                        </div>
                    </div>
                    <div class="mt-1 flex items-baseline justify-between gap-2">
                        <span class="text-xs sm:text-sm font-bold text-slate-900">${w.meaning}</span>
                        <span class="text-[11px] font-semibold text-slate-500">[${w.translit}]</span>
                    </div>
                    <p class="text-[11px] text-slate-600 mt-1 leading-snug">${w.note}</p>
                </div>
            `;
        } else {
            return `
                <div class="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 flex flex-col gap-1.5">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-[10px] font-bold text-slate-400 uppercase">Ziel: ${w.model}</div>
                            <div class="text-xs font-bold text-slate-800 mt-0.5">${w.meaning}</div>
                        </div>
                        <button onclick="revealHint('${w.id}')" class="text-xs font-bold text-blue-600 hover:underline px-2 py-1 shrink-0">
                            Tipp
                        </button>
                    </div>
                    <div id="hint-box-${w.id}" class="hidden"></div>
                </div>
            `;
        }
    }).join('');
}

function loadWordIntoSlots(wordId) {
    const w = state.currentRoot.words.find(item => item.id === wordId);
    if (!w) return;
    state.slots = {
        prefix: w.prefix,
        infix1: w.infix1,
        infix2: w.infix2,
        suffix: w.suffix,
        dropped1: Boolean(w.dropped1),
        dropped2: Boolean(w.dropped2),
        dropped3: Boolean(w.dropped3),
        dropped4: Boolean(w.dropped4),
        scheme: w.scheme
    };
    renderVowelSchemeButtons();
    renderWorkspace();
}

function revealHint(wordId) {
    const w = state.currentRoot.words.find(item => item.id === wordId);
    if (!w) return;
    let hints = [];
    if (w.dropped1) hints.push('1. Wurzelbuchstaben entfernen');
    if (w.dropped2) hints.push('2. Wurzelbuchstaben entfernen');
    if (w.dropped3) hints.push('3. Wurzelbuchstaben entfernen');
    if (w.prefix) hints.push(`Vorsilbe «${w.prefix}»`);
    if (w.infix1) hints.push(`Einfügung «${w.infix1}» in Einf.1`);
    if (w.infix2) hints.push(`Einfügung «${w.infix2}» in Einf.2`);
    if (w.suffix) hints.push(`Endung «${w.suffix}»`);
    if (hints.length === 0) hints.push('reine Wurzel ohne Vorsilben und Einfügungen');
    const sameSlots = state.currentRoot.words.filter(o => o.prefix === w.prefix && o.infix1 === w.infix1 && o.infix2 === w.infix2 && o.suffix === w.suffix && Boolean(o.dropped1) === Boolean(w.dropped1) && Boolean(o.dropped2) === Boolean(w.dropped2) && Boolean(o.dropped3) === Boolean(w.dropped3) && Boolean(o.dropped4) === Boolean(w.dropped4));
    const vs = VOWEL_SCHEMES.find(v => v.id === w.scheme);
    if (sameSlots.length > 1 && vs) hints.push(`Vokalmuster «${vs.name}»`);

    const hintBox = document.getElementById('hint-box-' + wordId);
    if (hintBox) {
        hintBox.classList.remove('hidden');
        hintBox.innerHTML = `
            <div class="text-[11px] text-blue-800 bg-blue-50 border border-blue-200 rounded-lg p-2 mt-2 flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1">${iconHtml('bulb', 'w-3.5 h-3.5 text-[#C2593F]')} <span>Nötig: <b>${hints.join(' + ')}</b></span></span>
                <button onclick="autoAssembleWord('${wordId}')" class="shrink-0 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold px-2 py-1 rounded text-[10px]">
                    Zusammensetzen
                </button>
            </div>
        `;
    }
}

function autoAssembleWord(wordId) {
    if (!spendCoins()) return;
    loadWordIntoSlots(wordId);
    handleWorkspaceAction();
}
