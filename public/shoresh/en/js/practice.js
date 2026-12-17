/**
 * ============================================================================
 * МОДУЛЬ 9: «2. ПРАКТИКА» — ОДИН ЭКРАН: КОРЕНЬ, ЗАДАНИЕ, СБОРКА; ОСТАЛЬНОЕ — ЛИСТАМИ
 * ============================================================================
 * Данные и правила образования слов — прежние (DETAILED_ROOTS, палитры, findMatchingWord):
 * здесь только то, как это показано. Задание — первое ещё не собранное слово гнезда;
 * палитра морфем, справочник и гнездо открываются листом снизу, по одному.
 */

const PR_PARTS = { p: 'Prefix', r: 'Root', i: 'Insertion', s: 'Ending' };

function escHtml(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// слово по частям, теми же цветами, что везде в курсе
function coloredWordHtml(w, withNikkud = true) {
    const np = withNikkud ? w.nikkudParts : Object.fromEntries(Object.entries(w.nikkudParts).map(([k, v]) => [k, stripNikkud(v)]));
    return `<span class="morpheme-prefix">${np.p || ''}</span><span class="morpheme-root">${np.r1 || ''}</span><span class="morpheme-infix">${np.i1 || ''}</span><span class="morpheme-root">${np.r2 || ''}</span><span class="morpheme-infix">${np.i2 || ''}</span><span class="morpheme-root">${np.r3 || ''}${np.r4 || ''}</span><span class="morpheme-suffix">${np.s || ''}</span>`;
}

// из чего слово собрано — список частей простыми словами (по полям слова, ничего не выдумывая)
function wordPartsList(w, root = state.currentRoot) {
    const parts = [];
    if (w.prefix) parts.push(`<li><span class="pr-dot p"></span>Prefix <b class="hebrew-font" dir="rtl">${w.prefix}</b> — at the start of the word</li>`);
    const drops = [1, 2, 3, 4].filter(n => w['dropped' + n]);
    parts.push(`<li><span class="pr-dot r"></span>Root <b class="hebrew-font" dir="rtl">${root ? root.display : ''}</b>${drops.map(n => ` — drops out: letter no.${n}`).join('')}</li>`);
    if (w.infix1) parts.push(`<li><span class="pr-dot i"></span>Insertion <b class="hebrew-font" dir="rtl">${w.infix1}</b> — after the 1st root letter</li>`);
    if (w.infix2) parts.push(`<li><span class="pr-dot i"></span>Insertion <b class="hebrew-font" dir="rtl">${w.infix2}</b> — after the 2nd root letter</li>`);
    if (w.suffix) parts.push(`<li><span class="pr-dot s"></span>Ending <b class="hebrew-font" dir="rtl">${w.suffix}</b> — at the end of the word</li>`);
    const vs = VOWEL_SCHEMES.find(v => v.id === w.scheme);
    if (vs) parts.push(`<li><span class="pr-dot v"></span>Vowels: ${escHtml(vs.name)}</li>`);
    return `<ul class="pr-parts">${parts.join('')}</ul>`;
}

/* ---------- верхняя полоса: статистика, режим, корень ---------- */

function renderPracticeTop() {
    const words = DETAILED_ROOTS.reduce((a, r) => a + r.words.length, 0);
    const got = Object.values(state.collectedByRoot).reduce((a, arr) => a + (Array.isArray(arr) ? arr.length : 0), 0);
    const st = document.getElementById('pr-stats');
    if (st) st.textContent = `${DETAILED_ROOTS.length} roots · ${words} words · ✓ ${got}`;

    const sel = document.getElementById('pr-root-select');
    if (sel) {
        const custom = !DETAILED_ROOTS.includes(state.currentRoot);
        const groups = [1, 2, 3, 4].map(l => {
            const roots = DETAILED_ROOTS.filter(r => r.level === l);
            if (!roots.length) return '';
            return `<optgroup label="Level ${l}">${roots.map(r => {
                const n = (state.collectedByRoot[r.id] || []).length;
                return `<option value="${r.id}"${r.id === state.currentRoot.id ? ' selected' : ''}>${r.display} — ${escHtml(r.meaning)} (${n}/${r.words.length})</option>`;
            }).join('')}</optgroup>`;
        }).join('');
        sel.innerHTML = (custom ? `<option value="" selected>${state.currentRoot.display} — ${escHtml(state.currentRoot.meaning)}</option>` : '') + groups;
    }
}

/* ---------- задание «Собрать слово» ---------- */

function practiceTargetWord() {
    return state.currentRoot.words.find(w => w.id === state.prTarget) || null;
}

function pickPracticeTarget(afterId) {
    const words = state.currentRoot.words;
    const got = getCollectedSetForRoot(state.currentRoot);
    const start = afterId ? words.findIndex(w => w.id === afterId) + 1 : 0;
    for (let k = 0; k < words.length; k++) {
        const w = words[(start + k) % words.length];
        if (!got.has(w.id) && w.id !== afterId) return w.id;
    }
    // всё собрано — задание любое (повторение), кроме текущего
    if (afterId) {
        const i = words.findIndex(w => w.id === afterId);
        return words[(i + 1) % words.length].id;
    }
    return null;
}

function renderPracticeTask() {
    const root = state.currentRoot;
    const goal = document.getElementById('pr-goal-text');
    if (!goal) return;
    const w = practiceTargetWord();
    goal.textContent = w ? `«${w.meaning}»` : 'all words built!';
    const got = getCollectedSetForRoot(root);
    const nc = document.getElementById('pr-nest-count');
    if (nc) nc.textContent = `${got.size}/${root.words.length}`;
}

function practiceFeedback(kind, html) {
    const fb = document.getElementById('pr-feedback');
    if (!fb) return;
    const card = fb.closest('.ws-card');
    if (card) card.classList.toggle('has-fb', Boolean(kind) && kind !== 'hint');
    if (!kind) {
        fb.className = 'pr-feedback hidden';
        fb.innerHTML = '';
        return;
    }
    fb.className = `pr-feedback ${kind}`;
    fb.innerHTML = html;
}

function practiceShowNext(on) {
    document.getElementById('pr-next-btn').classList.toggle('hidden', !on);
    document.getElementById('pr-check-btn').classList.toggle('hidden', on);
}

function nextPracticeTarget(fromButton) {
    const got = getCollectedSetForRoot(state.currentRoot);
    if (fromButton && got.size >= state.currentRoot.words.length && practiceTargetWord() && got.has(state.prTarget)) {
        // гнездо собрано — дальше следующий корень
        if (state.prDoneShown) {
            state.prDoneShown = false;
            nextChallengeRoot();
            return;
        }
        state.prDoneShown = true;
        practiceFeedback('ok', `<b>All ${state.currentRoot.words.length} words of the root ${state.currentRoot.display} are built!</b> Tap again to go to the next root.`);
        document.getElementById('pr-next-btn').textContent = 'Next root →';
        return;
    }
    state.prDoneShown = false;
    document.getElementById('pr-next-btn').textContent = 'Next word →';
    state.prTarget = pickPracticeTarget(state.prTarget);
    resetSlots();
    practiceFeedback(null);
    practiceShowNext(false);
    renderPracticeTask();
}

function showPracticeHint() {
    const w = practiceTargetWord();
    if (!w) return;
    practiceFeedback('hint', `<b>Parts needed:</b>${wordPartsList(w)}<button type="button" class="pr-link" onclick="autoAssembleWord('${w.id}')">Build it for me</button>`);
}

// «Проверить» в практике: ответ — прямо под словом, без всплывающих окон
function practiceCheck() {
    const match = findMatchingWord(true);
    const target = practiceTargetWord();
    if (!match) {
        if (slotTwins().length > 1) {
            practiceFeedback('info', 'These letters make several words — the sound tells them apart. Open «Choose word parts» → «Vowel marks» and pick one.');
        } else {
            practiceFeedback('bad', 'This root has no such word. Change the parts or tap <b>«Hint»</b>.');
        }
        return;
    }
    const got = getCollectedSetForRoot(state.currentRoot);
    const isNew = !got.has(match.id);
    if (isNew) {
        got.add(match.id);
        state.collectedByRoot[state.currentRoot.id] = Array.from(got);
        state.slots.scheme = match.scheme;
        saveProgress();
        renderVowelSchemeButtons();
        renderWorkspace();
        renderCollectedWords();
    }
    speakHebrew(match.plain);
    const word = `<span class="hebrew-serif pr-fb-word" dir="rtl">${coloredWordHtml(match)}</span> <span class="pr-fb-tr">[${escHtml(match.translit)}]</span> — ${escHtml(match.meaning)}`;
    if (!target || match.id === target.id) {
        practiceFeedback('ok', `<b>Correct!</b> ${word} <button type="button" class="pr-say small" onclick="speakHebrew('${match.plain}')" aria-label="Listen">🔊</button>`);
        practiceShowNext(true);
    } else {
        practiceFeedback('info', `${word}<br>${isNew ? 'Also a word of this root — counted. ' : ''}But the task is <b>«${escHtml(target.meaning)}»</b>.`);
    }
    renderPracticeTask();
    renderPracticeTop();
}

/* ---------- листы снизу: части слова, справочник, гнездо ---------- */

function openPracticeSheet(which) {
    closePracticeSheet(true);
    document.getElementById('pr-backdrop').classList.remove('hidden');
    if (which === 'parts') {
        document.body.classList.add('pr-parts-open');
        syncSheetPreview();
    } else if (which === 'ref') {
        document.getElementById('pr-ref').classList.remove('hidden');
        renderReference(state.prRefTab || 'prefix');
    } else if (which === 'nest') {
        document.getElementById('pr-nest').classList.remove('hidden');
        renderCollectedWords();
    }
    state.prSheet = which;
}

function closePracticeSheet(quiet) {
    document.body.classList.remove('pr-parts-open');
    ['pr-ref', 'pr-nest', 'pr-backdrop'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });
    state.prSheet = null;
}

function syncSheetPreview() {
    const src = document.getElementById('live-word-preview');
    const dst = document.getElementById('pr-sheet-preview');
    if (src && dst) dst.innerHTML = src.innerHTML;
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.prSheet) closePracticeSheet();
});

// в листе «Части слова» раскрыт один раздел
document.addEventListener('toggle', e => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.open || !d.classList.contains('pal-fold')) return;
    if (state.mode !== 'practice') return;
    document.querySelectorAll('#palette-card .pal-fold[open]').forEach(o => { if (o !== d) o.open = false; });
}, true);

/* ---------- справочник: приставки, вставки, окончания, огласовки ---------- */

const REF_INTRO = {
    prefix: '<b>Prefix</b> (morpheme at the start of the word) — letters before the root. They change the kind of word: «to do», «he will», «place» and so on.',
    infix: '<b>Insertion</b> (letter inside the root) — ו or י between root letters. Mostly it shows the sound «o», «u» or «i».',
    suffix: '<b>Ending</b> (morpheme at the end of the word) — letters after the root: feminine, plural, object, place…',
    vowel: '<b>Vowels</b> (nikud) — dots and dashes by the letters. The same letters with other vowels sound different and make another word.'
};

// примеры — настоящие слова из гнёзд курса (сначала — текущего корня)
function refExamples(test) {
    const roots = [state.currentRoot, ...DETAILED_ROOTS.filter(r => r !== state.currentRoot)];
    const out = [];
    for (const r of roots) {
        for (const w of r.words) {
            if (test(w)) {
                out.push(w);
                break;
            }
        }
        if (out.length >= 2) break;
    }
    return out;
}

function refExampleHtml(w) {
    return `<button type="button" class="pr-ex" onclick="speakHebrew('${w.plain}')" title="Listen">
        <span class="hebrew-serif" dir="rtl">${coloredWordHtml(w)}</span>
        <span class="pr-ex-m">${escHtml(w.meaning)}</span><span class="pr-ex-say" aria-hidden="true">🔊</span></button>`;
}

function renderReference(tab) {
    state.prRefTab = tab;
    document.querySelectorAll('#pr-ref [data-ref]').forEach(b => {
        const on = b.dataset.ref === tab;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    let cards = [];
    if (tab === 'prefix') {
        cards = PALETTE_PREFIXES.map(m => ({ big: m.val, hint: m.hint, ex: refExamples(w => w.prefix === m.val), cls: 'p' }));
    } else if (tab === 'suffix') {
        cards = PALETTE_SUFFIXES.map(m => ({ big: m.val, hint: m.hint, ex: refExamples(w => w.suffix === m.val), cls: 's' }));
    } else if (tab === 'infix') {
        cards = [
            ...PALETTE_INFIX1.map(m => ({ big: m.val, hint: `after the 1st root letter · ${m.hint}`, ex: refExamples(w => w.infix1 === m.val), cls: 'i' })),
            ...PALETTE_INFIX2.map(m => ({ big: m.val, hint: `after the 2nd root letter · ${m.hint}`, ex: refExamples(w => w.infix2 === m.val), cls: 'i' }))
        ];
    } else {
        cards = VOWEL_SCHEMES.map(v => ({ big: v.label, hint: v.name, ex: refExamples(w => w.scheme === v.id), cls: 'v', say: v.label }));
    }
    document.getElementById('pr-ref-body').innerHTML = `
        <p class="pr-ref-intro">${REF_INTRO[tab]}</p>
        <div class="pr-ref-grid">${cards.map(c => `
            <div class="pr-ref-card ${c.cls}">
                <div class="pr-ref-top">
                    <span class="pr-ref-big hebrew-serif" dir="rtl">${c.big}</span>
                    <span class="pr-ref-hint">${escHtml(c.hint)}</span>
                    ${c.say ? `<button type="button" class="pr-say small" onclick="speakHebrew('${c.say}')" aria-label="Listen">🔊</button>` : ''}
                </div>
                ${c.ex.length ? `<div class="pr-ref-ex">${c.ex.map(refExampleHtml).join('')}</div>` : ''}
            </div>`).join('')}
        </div>`;
}

/* ---------- гнездо: все слова корня, по одному ---------- */

function renderNest() {
    const body = document.getElementById('pr-nest-body');
    if (!body) return;
    const root = state.currentRoot;
    const got = getCollectedSetForRoot(root);
    const words = root.words;
    if (state.prNestIdx == null || state.prNestIdx >= words.length) state.prNestIdx = 0;
    const i = state.prNestIdx;
    const w = words[i];
    document.getElementById('pr-nest-title').innerHTML = `All words from the root <span class="hebrew-serif" dir="rtl">${root.display}</span>`;
    const open = got.has(w.id);
    const card = open ? `
        <div class="pr-nest-card open">
            <div class="pr-nest-word"><span class="hebrew-serif" dir="rtl">${coloredWordHtml(w)}</span>
                <button type="button" class="pr-say" onclick="speakHebrew('${w.plain}')" aria-label="Listen">🔊</button></div>
            <div class="pr-nest-tr">[${escHtml(w.translit)}]</div>
            <div class="pr-nest-mean">${escHtml(w.meaning)}</div>
            <div class="pr-nest-model">${escHtml(w.model)}</div>
            <details class="pr-how"><summary>How is it formed?</summary>${wordPartsList(w)}<p>${escHtml(w.note)}</p></details>
        </div>` : `
        <div class="pr-nest-card">
            <div class="pr-nest-lock">🔒 Not built yet</div>
            <div class="pr-nest-mean">${escHtml(w.meaning)}</div>
            <div class="pr-nest-model">${escHtml(w.model)}</div>
            <button type="button" class="pr-btn" onclick="practiceTargetFromNest('${w.id}')">Build this word</button>
        </div>`;
    body.innerHTML = `
        <div class="pr-nest-bar">
            <button type="button" class="pr-icon" onclick="stepNest(-1)" aria-label="Previous word">‹</button>
            <span>Word ${i + 1} of ${words.length} · built ${got.size}</span>
            <button type="button" class="pr-icon" onclick="stepNest(1)" aria-label="Next word">›</button>
        </div>
        ${card}
        <div class="pr-nest-dots">${words.map((x, k) => `<button type="button" onclick="state.prNestIdx=${k};renderNest()" class="${k === i ? 'on ' : ''}${got.has(x.id) ? 'got' : ''}" aria-label="Word ${k + 1}"></button>`).join('')}</div>`;
}

function stepNest(d) {
    const n = state.currentRoot.words.length;
    state.prNestIdx = ((state.prNestIdx || 0) + d + n) % n;
    renderNest();
}

function practiceTargetFromNest(id) {
    state.prTarget = id;
    closePracticeSheet();
    resetSlots();
    practiceFeedback(null);
    practiceShowNext(false);
    renderPracticeTask();
}

// свайп по карточке гнезда — соседнее слово
(function () {
    let x0 = null;
    document.addEventListener('touchstart', e => {
        if (e.target.closest && e.target.closest('#pr-nest-body')) x0 = e.touches[0].clientX;
    }, { passive: true });
    document.addEventListener('touchend', e => {
        if (x0 == null) return;
        const dx = e.changedTouches[0].clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) stepNest(dx < 0 ? 1 : -1);
    }, { passive: true });
})();
