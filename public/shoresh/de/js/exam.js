/**
 * ============================================================================
 * МОДУЛЬ 7: ЭКЗАМЕН (БИЛЕТЫ ПО УРОВНЯМ СЛОЖНОСТИ)
 * ============================================================================
 */

function resetExamUI() {
    if (state.exam.timerInterval) clearInterval(state.exam.timerInterval);
    state.exam.active = false;
    document.getElementById('exam-intro-card').classList.remove('hidden');
    document.getElementById('exam-active-card').classList.add('hidden');
    document.getElementById('exam-result-card').classList.add('hidden');

    const best = state.exam.bestScores[state.level];
    document.getElementById('exam-best-record').textContent = typeof best === 'number' ? `${best} / 10` : 'Keine Versuche';
}

function startExam() {
    // Взвешенный пул: включая слабые корни на уровнях 2-4, без дубликатов слов
    const weightedRoots = getWeightedRootsForCurrentLevel();
    const seenWordIds = new Set();
    const allPairs = [];
    weightedRoots.sort(() => Math.random() - 0.5).forEach(r => {
        r.words.forEach(w => {
            if (!seenWordIds.has(w.id)) {
                seenWordIds.add(w.id);
                allPairs.push({ root: r, word: w });
            }
        });
    });

    const selected = allPairs.slice(0, Math.min(10, allPairs.length));

    const questions = selected.map((item, idx) => {
        const type = idx % 2 === 0 ? 'build' : 'analyze';
        return { type, root: item.root, word: item.word };
    });

    state.exam.active = true;
    state.exam.questions = questions;
    state.exam.currentIndex = 0;
    state.exam.score = 0;
    state.exam.answered = false;
    state.exam.timerSeconds = 0;
    state.exam.slots = { prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false };

    if (state.exam.timerInterval) clearInterval(state.exam.timerInterval);
    state.exam.timerInterval = setInterval(() => {
        state.exam.timerSeconds++;
        const mins = String(Math.floor(state.exam.timerSeconds / 60)).padStart(2, '0');
        const secs = String(state.exam.timerSeconds % 60).padStart(2, '0');
        const el = document.getElementById('exam-timer');
        if (el) el.textContent = `${mins}:${secs}`;
    }, 1000);

    document.getElementById('exam-intro-card').classList.add('hidden');
    document.getElementById('exam-result-card').classList.add('hidden');
    document.getElementById('exam-active-card').classList.remove('hidden');

    renderExamQuestion();
}

function renderExamQuestion() {
    const qIdx = state.exam.currentIndex;
    const q = state.exam.questions[qIdx];
    state.exam.answered = false;
    state.exam.slots = { prefix: '', infix1: '', infix2: '', suffix: '', dropped1: false, dropped2: false, dropped3: false };
    state.exam.selectedOption = null;

    document.getElementById('exam-q-counter').textContent = `Frage ${qIdx + 1} von ${state.exam.questions.length}`;
    document.getElementById('exam-score-live').textContent = state.exam.score;
    document.getElementById('exam-feedback-box').classList.add('hidden');
    document.getElementById('btn-exam-submit').classList.remove('hidden');
    document.getElementById('btn-exam-next').classList.add('hidden');

    const body = document.getElementById('exam-question-body');

    if (q.type === 'build') {
        document.getElementById('exam-q-type-badge').textContent = 'Aufgabe: Wort bauen';
        const isQuad = q.root.letters.length === 4;
        body.innerHTML = `
            <div class="mb-4">
                <div class="text-xs font-bold text-slate-400 uppercase">Wurzel: <span class="hebrew-font text-base text-slate-900 font-black">${q.root.display}</span> (${q.root.meaning})</div>
                <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
                    Bau ein Wort mit der Bedeutung: <span class="text-blue-600">«${q.word.meaning}»</span>
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">Muster: ${q.word.model}</p>
            </div>

            <div dir="rtl" class="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-2 my-4">
                <div onclick="examClearSlot('prefix')" class="w-16 h-20 rounded-xl border-2 border-blue-300 bg-white flex flex-col items-center justify-center cursor-pointer">
                    <span class="text-[9px] font-sans text-blue-500 font-bold">Präf.</span>
                    <span id="ex-slot-prefix" class="hebrew-serif text-2xl font-bold text-blue-600">—</span>
                </div>
                <div class="flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl border-2 border-slate-900">
                    <button type="button" onclick="examToggleDrop(1)" id="ex-root-btn-1" title="Tippe, wenn der 1. Buchstabe wegfällt" class="px-1.5 py-0.5 rounded-lg hover:bg-rose-50 transition">
                        <span id="ex-root-char-1" class="hebrew-serif text-3xl font-black">${q.root.letters[0]}</span>
                    </button>
                    <div onclick="examClearSlot('infix1')" class="w-10 h-14 rounded-lg border border-emerald-300 bg-emerald-50/50 flex flex-col items-center justify-center cursor-pointer">
                        <span class="text-[8px] font-sans text-emerald-600">Einf.1</span>
                        <span id="ex-slot-infix1" class="hebrew-serif text-xl font-bold text-emerald-600">·</span>
                    </div>
                    <button type="button" onclick="examToggleDrop(2)" id="ex-root-btn-2" title="Tippe, wenn der 2. Buchstabe wegfällt" class="px-1.5 py-0.5 rounded-lg hover:bg-rose-50 transition">
                        <span id="ex-root-char-2" class="hebrew-serif text-3xl font-black">${q.root.letters[1]}</span>
                    </button>
                    <div onclick="examClearSlot('infix2')" class="w-10 h-14 rounded-lg border border-emerald-300 bg-emerald-50/50 flex flex-col items-center justify-center cursor-pointer">
                        <span class="text-[8px] font-sans text-emerald-600">Einf.2</span>
                        <span id="ex-slot-infix2" class="hebrew-serif text-xl font-bold text-emerald-600">·</span>
                    </div>
                    <button type="button" onclick="examToggleDrop(3)" id="ex-root-btn-3" title="Tippe, wenn der 3. Buchstabe wegfällt" class="px-1.5 py-0.5 rounded-lg hover:bg-rose-50 transition">
                        <span id="ex-root-char-3" class="hebrew-serif text-3xl font-black">${q.root.letters[2]}</span>
                    </button>
                    ${isQuad ? `<span class="hebrew-serif text-3xl font-black text-purple-900">${q.root.letters[3]}</span>` : ''}
                </div>
                <div onclick="examClearSlot('suffix')" class="w-16 h-20 rounded-xl border-2 border-amber-300 bg-white flex flex-col items-center justify-center cursor-pointer">
                    <span class="text-[9px] font-sans text-amber-500 font-bold">End.</span>
                    <span id="ex-slot-suffix" class="hebrew-serif text-2xl font-bold text-amber-600">—</span>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div class="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100">
                    <div class="font-bold text-blue-700 mb-1.5">Präfixe:</div>
                    <div class="flex flex-wrap gap-1" dir="rtl">
                        ${['מ','ל','י','ת','ה','נ','הת','מת','להת','ית','לה','מה','להי'].map(m => `<button onclick="examSetMorph('prefix','${m}')" class="px-2 py-1 rounded bg-white border border-blue-200 font-bold text-blue-700 hebrew-font hover:bg-blue-600 hover:text-white">${m}</button>`).join('')}
                    </div>
                </div>
                <div class="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <div class="font-bold text-emerald-700 mb-1.5">Infixe (1 / 2):</div>
                    <div class="flex flex-wrap gap-1">
                        <button onclick="examSetMorph('infix1','ו')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">1: ו</button>
                        <button onclick="examSetMorph('infix1','י')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">1: י</button>
                        <button onclick="examSetMorph('infix2','ו')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">2: ו</button>
                        <button onclick="examSetMorph('infix2','י')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">2: י</button>
                    </div>
                </div>
                <div class="p-2.5 rounded-xl bg-amber-50/60 border border-amber-100">
                    <div class="font-bold text-amber-700 mb-1.5">Endungen:</div>
                    <div class="flex flex-wrap gap-1" dir="rtl">
                        ${['ת','ה','ים','ות','ן','י','ון','ית','אי'].map(m => `<button onclick="examSetMorph('suffix','${m}')" class="px-2 py-1 rounded bg-white border border-amber-200 font-bold text-amber-700 hebrew-font hover:bg-amber-600 hover:text-white">${m}</button>`).join('')}
                    </div>
                </div>
            </div>
        `;
    } else {
        document.getElementById('exam-q-type-badge').textContent = 'Morphemanalyse des Wortes';
        const np = q.word.nikkudParts;
        const distractors = DETAILED_ROOTS
            .flatMap(r => r.words)
            .filter(w => w.id !== q.word.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [q.word, ...distractors].sort(() => Math.random() - 0.5);

        body.innerHTML = `
            <div class="text-center my-3">
                <div class="text-xs font-bold text-slate-400 uppercase">Wurzel: ${q.root.display} (${q.root.meaning})</div>
                <div class="flex items-center justify-center gap-2.5 my-3">
                    <div class="hebrew-serif text-5xl inline-block bg-slate-50 px-6 py-3 rounded-2xl border border-slate-200">
                        <span class="morpheme-prefix">${np.p}</span><span class="morpheme-root">${np.r1}</span><span class="morpheme-infix">${np.i1}</span><span class="morpheme-root">${np.r2}</span><span class="morpheme-infix">${np.i2}</span><span class="morpheme-root">${np.r3}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s}</span>
                    </div>
                    <button onclick="speakHebrew('${q.word.plain}')" title="Vorlesen" class="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center text-lg shadow-sm">${iconHtml('volume', 'w-4 h-4')}</button>
                </div>
                <h3 class="text-base sm:text-lg font-extrabold text-slate-900">Bestimme die genaue Bedeutung und das Muster dieser Wortform:</h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4" id="exam-options-grid">
                ${options.map(opt => `
                    <button onclick="selectExamOption('${opt.id}', this)" class="exam-opt-btn p-3.5 rounded-2xl border-2 border-slate-200 text-left hover:border-blue-400 transition">
                        <div class="text-sm font-extrabold text-slate-900">${opt.meaning}</div>
                        <div class="text-xs text-slate-500 mt-0.5">${opt.model}</div>
                    </button>
                `).join('')}
            </div>
        `;
    }
}

function examSetMorph(slot, val) {
    if (state.exam.answered) return;
    state.exam.slots[slot] = (state.exam.slots[slot] === val) ? '' : val;
    updateExamMiniSlots();
}

function examClearSlot(slot) {
    if (state.exam.answered) return;
    state.exam.slots[slot] = '';
    updateExamMiniSlots();
}

function updateExamMiniSlots() {
    document.getElementById('ex-slot-prefix').textContent = state.exam.slots.prefix || '—';
    document.getElementById('ex-slot-infix1').textContent = state.exam.slots.infix1 || '·';
    document.getElementById('ex-slot-infix2').textContent = state.exam.slots.infix2 || '·';
    document.getElementById('ex-slot-suffix').textContent = state.exam.slots.suffix || '—';
}

function selectExamOption(optId, btnEl) {
    if (state.exam.answered) return;
    state.exam.selectedOption = optId;
    document.querySelectorAll('.exam-opt-btn').forEach(b => {
        b.classList.remove('border-blue-600', 'bg-blue-50');
        b.classList.add('border-slate-200');
    });
    btnEl.classList.remove('border-slate-200');
    btnEl.classList.add('border-blue-600', 'bg-blue-50');
}

function submitExamAnswer() {
    if (state.exam.answered) return;
    const q = state.exam.questions[state.exam.currentIndex];
    let isCorrect = false;

    if (q.type === 'build') {
        const s = state.exam.slots;
        isCorrect = (
            s.prefix === q.word.prefix &&
            s.infix1 === q.word.infix1 &&
            s.infix2 === q.word.infix2 &&
            s.suffix === q.word.suffix &&
            Boolean(s.dropped1) === Boolean(q.word.dropped1) &&
            Boolean(s.dropped2) === Boolean(q.word.dropped2) &&
            Boolean(s.dropped3) === Boolean(q.word.dropped3)
        );
    } else {
        if (!state.exam.selectedOption) {
            showToast('Wähle eine der Antworten!', 'error');
            return;
        }
        isCorrect = (state.exam.selectedOption === q.word.id);
    }

    state.exam.answered = true;
    if (isCorrect) state.exam.score++;
    document.getElementById('exam-score-live').textContent = state.exam.score;
    speakHebrew(q.word.plain);

    const fb = document.getElementById('exam-feedback-box');
    fb.classList.remove('hidden');
    const np = q.word.nikkudParts;
    const coloredWord = `<span class="hebrew-serif text-2xl mx-1"><span class="morpheme-prefix">${np.p}</span><span class="morpheme-root">${np.r1}</span><span class="morpheme-infix">${np.i1}</span><span class="morpheme-root">${np.r2}</span><span class="morpheme-infix">${np.i2}</span><span class="morpheme-root">${np.r3}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s}</span></span>`;

    if (isCorrect) {
        fb.className = 'mt-5 p-4 rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-950 text-xs sm:text-sm';
        fb.innerHTML = `<div class="font-extrabold text-emerald-700 mb-1">${iconHtml('check', 'w-4 h-4 inline mr-1')} Richtig! ${coloredWord} (${q.word.translit})</div><div>${q.word.note}</div>`;
    } else {
        fb.className = 'mt-5 p-4 rounded-2xl border border-rose-300 bg-rose-50 text-rose-950 text-xs sm:text-sm';
        fb.innerHTML = `<div class="font-extrabold text-rose-700 mb-1">${iconHtml('x', 'w-4 h-4 inline mr-1')} Falsch. Die richtige Form: ${coloredWord} (${q.word.translit})</div><div>${q.word.note}</div>`;
    }

    document.getElementById('btn-exam-submit').classList.add('hidden');
    const nextBtn = document.getElementById('btn-exam-next');
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = (state.exam.currentIndex === state.exam.questions.length - 1) ? 'Prüfung beenden' : 'Nächste Frage →';
}

function nextExamQuestion() {
    if (state.exam.currentIndex < state.exam.questions.length - 1) {
        state.exam.currentIndex++;
        renderExamQuestion();
    } else {
        finishExam();
    }
}

function finishExam() {
    if (state.exam.timerInterval) clearInterval(state.exam.timerInterval);
    document.getElementById('exam-active-card').classList.add('hidden');
    document.getElementById('exam-result-card').classList.remove('hidden');

    const total = state.exam.questions.length;
    const score = state.exam.score;
    const passed = score >= Math.ceil(total * 0.8);

    if (passed) shoreshEarn(`sh:x:${state.level}:${todayKey()}`);
    const prevBest = state.exam.bestScores[state.level] || 0;
    if (score > prevBest) {
        state.exam.bestScores[state.level] = score;
        saveProgress();
    }

    document.getElementById('exam-result-icon').innerHTML = passed ? iconHtml('award', 'w-10 h-10') : iconHtml('book', 'w-10 h-10');
    document.getElementById('exam-result-title').textContent = passed ? 'Prüfung bestanden!' : 'Du brauchst noch Übung';
    document.getElementById('exam-result-subtitle').textContent = passed
        ? `Bestätigt: Du beherrschst die Stufe „${LEVEL_META[state.level].name}»!`
        : 'Für die nächste Stufe brauchst du mindestens 8 von 10 Punkten.';

    document.getElementById('exam-final-score').textContent = `${score} / ${total}`;
    document.getElementById('exam-final-score').className = `text-3xl font-black ${passed ? 'text-emerald-600' : 'text-rose-600'}`;
    document.getElementById('exam-final-time').textContent = document.getElementById('exam-timer').textContent;

    const lvlUpBtn = document.getElementById('btn-exam-levelup');
    if (passed && state.level < 4) {
        lvlUpBtn.classList.remove('hidden');
    } else {
        lvlUpBtn.classList.add('hidden');
    }
}

function promoteToNextLevel() {
    if (state.level < 4) {
        setGlobalLevel(state.level + 1);
        switchMode('practice');
        showToast(`Glückwunsch! Freigeschaltet: ${LEVEL_META[state.level].name}!`, 'success');
    }
}

function abortExam() {
    resetExamUI();
}

function examToggleDrop(idx) {
    if (state.exam.answered) return;
    const key = 'dropped' + idx;
    state.exam.slots[key] = !state.exam.slots[key];
    const ch = document.getElementById('ex-root-char-' + idx);
    if (ch) {
        if (state.exam.slots[key]) {
            ch.classList.add('line-through', 'opacity-30', 'text-rose-600');
        } else {
            ch.classList.remove('line-through', 'opacity-30', 'text-rose-600');
        }
    }
}

function buyExamHint() {
    if (state.exam.answered) return;
    const q = state.exam.questions[state.exam.currentIndex];
    if (!q) return;
    if (!spendCoins()) return;

    if (q.type === 'build') {
        const parts = [];
        if (q.word.dropped1) parts.push('1. Wurzelbuchstaben entfernen');
        if (q.word.dropped2) parts.push('2. Wurzelbuchstaben entfernen');
        if (q.word.dropped3) parts.push('3. Wurzelbuchstaben entfernen');
        if (q.word.prefix) parts.push(`Vorsilbe «${q.word.prefix}»`);
        if (q.word.infix1) parts.push(`Einfügung «${q.word.infix1}» in Einf.1`);
        if (q.word.infix2) parts.push(`Einfügung «${q.word.infix2}» in Einf.2`);
        if (q.word.suffix) parts.push(`Endung «${q.word.suffix}»`);
        if (parts.length === 0) parts.push('reine Wurzel ohne Infixe');
        showToast(`Hinweis: du brauchst ${parts.join(' + ')}`, 'info');
    } else {
        showToast(`Hinweis: achte auf das Muster „${q.word.model}» (${q.word.translit})`, 'info');
    }
}
