/**
 * ============================================================================
 * МОДУЛЬ 6: ДЕКОНСТРУКТОР («РАЗБЕРИ СЛОВО» — ОБРАТНЫЙ МОРФЕМНЫЙ АНАЛИЗ)
 * ============================================================================
 */

function nextDeconstructWord() {
    const poolRoots = getWeightedRootsForCurrentLevel();
    const allItems = [];
    poolRoots.forEach(r => r.words.forEach(w => allItems.push({ root: r, word: w })));

    const picked = allItems[Math.floor(Math.random() * allItems.length)];
    state.deconstruct.currentItem = picked;
    state.deconstruct.selectedRootId = '';
    state.deconstruct.selectedPrefix = '';
    state.deconstruct.selectedInfix = '';
    state.deconstruct.selectedSuffix = '';
    state.deconstruct.checked = false;

    document.getElementById('dec-lvl-num').textContent = state.level;
    document.getElementById('dec-target-word').textContent = picked.word.plain;
    document.getElementById('dec-target-meaning').textContent = `Bedeutung: „${picked.word.meaning}»`;
    document.getElementById('dec-feedback-box').classList.add('hidden');
    document.getElementById('btn-dec-check').classList.remove('hidden');
    document.getElementById('btn-dec-next').classList.add('hidden');
    document.getElementById('deconstruct-solved-badge').textContent = state.deconstruct.solvedIds.size;

    const otherRoots = DETAILED_ROOTS.filter(r => r.id !== picked.root.id).sort(() => Math.random() - 0.5).slice(0, 3);
    const rootChoices = [picked.root, ...otherRoots].sort(() => Math.random() - 0.5);

    document.getElementById('dec-root-options').innerHTML = rootChoices.map(r => `
        <button onclick="setDecChoice('selectedRootId', '${r.id}', this, 'dec-root-opt')" class="dec-root-opt hebrew-font px-3.5 py-2 rounded-xl border-2 border-slate-200 bg-white font-black text-base hover:border-slate-500 transition">
            ${r.display}
        </button>
    `).join('');

    const prefixes = ['', 'מ', 'ל', 'י', 'ת', 'ה', 'נ', 'הת', 'מת', 'להת', 'לה', 'להי'];
    document.getElementById('dec-prefix-options').innerHTML = prefixes.map(p => `
        <button onclick="setDecChoice('selectedPrefix', '${p}', this, 'dec-pref-opt')" class="dec-pref-opt px-2.5 py-1.5 rounded-xl border ${p === '' ? 'border-blue-600 bg-blue-600 text-white' : 'border-blue-200 bg-white text-blue-700'} font-bold text-sm hebrew-font transition">
            ${p === '' ? 'Keine' : p}
        </button>
    `).join('');

    const infixes = [
        { val: '', label: 'Keine' },
        { val: 'ו', label: 'ו (o/u)' },
        { val: 'י', label: 'י (i)' }
    ];
    document.getElementById('dec-infix-options').innerHTML = infixes.map(inf => `
        <button onclick="setDecChoice('selectedInfix', '${inf.val}', this, 'dec-inf-opt')" class="dec-inf-opt px-3 py-1.5 rounded-xl border ${inf.val === '' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-emerald-200 bg-white text-emerald-700'} font-bold text-xs transition">
            ${inf.label}
        </button>
    `).join('');

    const suffixes = ['', 'ת', 'ה', 'ים', 'ות', 'ן', 'י', 'ון', 'ית', 'אי'];
    document.getElementById('dec-suffix-options').innerHTML = suffixes.map(s => `
        <button onclick="setDecChoice('selectedSuffix', '${s}', this, 'dec-suf-opt')" class="dec-suf-opt px-2.5 py-1.5 rounded-xl border ${s === '' ? 'border-amber-600 bg-amber-600 text-white' : 'border-amber-200 bg-white text-amber-700'} font-bold text-sm hebrew-font transition">
            ${s === '' ? 'Keine' : s}
        </button>
    `).join('');
}

function setDecChoice(field, val, btnEl, groupClass) {
    if (state.deconstruct.checked) return;
    state.deconstruct[field] = val;
    document.querySelectorAll('.' + groupClass).forEach(b => {
        b.classList.remove('bg-slate-900', 'bg-blue-600', 'bg-emerald-600', 'bg-amber-600', 'text-white', 'border-slate-900');
        if (groupClass === 'dec-root-opt') b.classList.add('bg-white', 'border-slate-200', 'text-slate-900');
        if (groupClass === 'dec-pref-opt') b.classList.add('bg-white', 'border-blue-200', 'text-blue-700');
        if (groupClass === 'dec-inf-opt') b.classList.add('bg-white', 'border-emerald-200', 'text-emerald-700');
        if (groupClass === 'dec-suf-opt') b.classList.add('bg-white', 'border-amber-200', 'text-amber-700');
    });
    btnEl.classList.remove('bg-white', 'text-slate-900', 'text-blue-700', 'text-emerald-700', 'text-amber-700');
    if (groupClass === 'dec-root-opt') btnEl.classList.add('bg-slate-900', 'text-white', 'border-slate-900');
    if (groupClass === 'dec-pref-opt') btnEl.classList.add('bg-blue-600', 'text-white');
    if (groupClass === 'dec-inf-opt') btnEl.classList.add('bg-emerald-600', 'text-white');
    if (groupClass === 'dec-suf-opt') btnEl.classList.add('bg-amber-600', 'text-white');
}

function checkDeconstructAnswer() {
    const item = state.deconstruct.currentItem;
    if (!item) return;
    if (!state.deconstruct.selectedRootId) {
        showToast('Wähle zuerst die Wurzel (Schoresch) dieses Wortes!', 'error');
        return;
    }

    const expectedInfix = item.word.infix1 || item.word.infix2 || '';
    const isCorrect =
        state.deconstruct.selectedRootId === item.root.id &&
        state.deconstruct.selectedPrefix === item.word.prefix &&
        state.deconstruct.selectedInfix === expectedInfix &&
        state.deconstruct.selectedSuffix === item.word.suffix;

    state.deconstruct.checked = true;
    const fb = document.getElementById('dec-feedback-box');
    fb.classList.remove('hidden');

    const np = item.word.nikkudParts;
    const coloredWord = `<span class="hebrew-serif text-3xl mx-2"><span class="morpheme-prefix">${np.p}</span><span class="morpheme-root">${np.r1}</span><span class="morpheme-infix">${np.i1}</span><span class="morpheme-root">${np.r2}</span><span class="morpheme-infix">${np.i2}</span><span class="morpheme-root">${np.r3}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s}</span></span>`;

    if (isCorrect) {
        state.deconstruct.solvedIds.add(item.word.id);
        saveProgress();
        document.getElementById('deconstruct-solved-badge').textContent = state.deconstruct.solvedIds.size;
        fb.className = 'mb-4 p-4 rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-950 text-xs sm:text-sm';
        fb.innerHTML = `<div class="font-extrabold text-emerald-700 mb-1">✅ Genaue Zerlegung in Morpheme! ${coloredWord} (${item.word.translit})</div><div>Muster: <b>${item.word.model}</b>. ${item.word.note}</div>`;
        speakHebrew(item.word.plain);
    } else {
        fb.className = 'mb-4 p-4 rounded-2xl border border-rose-300 bg-rose-50 text-rose-950 text-xs sm:text-sm';
        fb.innerHTML = `<div class="font-extrabold text-rose-700 mb-1">❌ Nicht ganz. Die richtige Zerlegung: ${coloredWord} (${item.word.translit})</div><div>Wurzel: <b>${item.root.display}</b>, Präfix: <b>${item.word.prefix || 'keins'}</b>, Infix: <b>${expectedInfix || 'keins'}</b>, Endung: <b>${item.word.suffix || 'keins'}</b>. ${item.word.note}</div>`;
    }

    document.getElementById('btn-dec-check').classList.add('hidden');
    document.getElementById('btn-dec-next').classList.remove('hidden');
}
