/**
 * ============================================================================
 * МОДУЛЬ 9: «2. ПРАКТИКА» — ОДИН ЭКРАН: КОРЕНЬ, ЗАДАНИЕ, СБОРКА; ОСТАЛЬНОЕ — ЛИСТАМИ
 * ============================================================================
 * Данные и правила образования слов — прежние (DETAILED_ROOTS, палитры, findMatchingWord):
 * здесь только то, как это показано. Задание — первое ещё не собранное слово гнезда;
 * палитра морфем, справочник и гнездо открываются листом снизу, по одному.
 */

const PR_PARTS = { p: 'Vorsilbe', r: 'Die Wurzel', i: 'Einfügung', s: 'Endung' };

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
    if (w.prefix) parts.push(`<li><span class="pr-dot p"></span>Vorsilbe <b class="hebrew-font" dir="rtl">${w.prefix}</b> — am Wortanfang</li>`);
    const drops = [1, 2, 3, 4].filter(n => w['dropped' + n]);
    parts.push(`<li><span class="pr-dot r"></span>Die Wurzel <b class="hebrew-font" dir="rtl">${root ? root.display : ''}</b>${drops.map(n => ` — fällt weg: Buchstabe Nr.${n}`).join('')}</li>`);
    if (w.infix1) parts.push(`<li><span class="pr-dot i"></span>Einfügung <b class="hebrew-font" dir="rtl">${w.infix1}</b> — nach dem 1. Wurzelbuchstaben</li>`);
    if (w.infix2) parts.push(`<li><span class="pr-dot i"></span>Einfügung <b class="hebrew-font" dir="rtl">${w.infix2}</b> — nach dem 2. Wurzelbuchstaben</li>`);
    if (w.suffix) parts.push(`<li><span class="pr-dot s"></span>Endung <b class="hebrew-font" dir="rtl">${w.suffix}</b> — am Wortende</li>`);
    const vs = VOWEL_SCHEMES.find(v => v.id === w.scheme);
    if (vs) parts.push(`<li><span class="pr-dot v"></span>Vokale: ${escHtml(vs.name)}</li>`);
    return `<ul class="pr-parts">${parts.join('')}</ul>`;
}

/* ---------- верхняя полоса: статистика, режим, корень ---------- */

function renderPracticeTop() {
    const words = DETAILED_ROOTS.reduce((a, r) => a + r.words.length, 0);
    const got = Object.values(state.collectedByRoot).reduce((a, arr) => a + (Array.isArray(arr) ? arr.length : 0), 0);
    const st = document.getElementById('pr-stats');
    if (st) st.textContent = `${DETAILED_ROOTS.length} Wurzeln · ${words} Wörter · ✓ ${got}`;

    const sel = document.getElementById('pr-root-select');
    if (sel) {
        const custom = !DETAILED_ROOTS.includes(state.currentRoot);
        const groups = [1, 2, 3, 4].map(l => {
            const roots = DETAILED_ROOTS.filter(r => r.level === l);
            if (!roots.length) return '';
            return `<optgroup label="Stufe ${l}">${roots.map(r => {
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
    goal.textContent = w ? `«${w.meaning}»` : 'alle Wörter gebaut!';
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
        practiceFeedback('ok', `<b>Alle ${state.currentRoot.words.length} Wörter der Wurzel ${state.currentRoot.display} sind gebaut!</b> Tippe noch einmal — weiter zur nächsten Wurzel.`);
        document.getElementById('pr-next-btn').textContent = 'Nächste Wurzel →';
        return;
    }
    state.prDoneShown = false;
    document.getElementById('pr-next-btn').textContent = 'Nächstes Wort →';
    state.prTarget = pickPracticeTarget(state.prTarget);
    resetSlots();
    practiceFeedback(null);
    practiceShowNext(false);
    renderPracticeTask();
}

function showPracticeHint() {
    const w = practiceTargetWord();
    if (!w) return;
    practiceFeedback('hint', `<b>Nötige Teile:</b>${wordPartsList(w)}<button type="button" class="pr-link" onclick="autoAssembleWord('${w.id}')">Für mich bauen</button>`);
}

// «Проверить» в практике: ответ — прямо под словом, без всплывающих окон
function practiceCheck() {
    const match = findMatchingWord(true);
    const target = practiceTargetWord();
    if (!match) {
        if (slotTwins().length > 1) {
            practiceFeedback('info', 'Aus diesen Buchstaben entstehen mehrere Wörter — der Klang unterscheidet sie. Öffne «Wortteile wählen» → «Vokalzeichen» und wähle.');
        } else {
            practiceFeedback('bad', 'Diese Wurzel hat kein solches Wort. Ändere die Teile oder tippe auf <b>«Hinweis»</b>.');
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
        practiceFeedback('ok', `<b>Richtig!</b> ${word} <button type="button" class="pr-say small" onclick="speakHebrew('${match.plain}')" aria-label="Anhören">🔊</button>`);
        practiceShowNext(true);
    } else {
        practiceFeedback('info', `${word}<br>${isNew ? 'Auch ein Wort dieser Wurzel — gezählt. ' : ''}Aber die Aufgabe ist <b>«${escHtml(target.meaning)}»</b>.`);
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
    prefix: '<b>Vorsilbe</b> (Morphem am Wortanfang) — Buchstaben vor der Wurzel. Sie ändern die Wortart: «tun», «er wird», «Ort» usw.',
    infix: '<b>Einfügung</b> (Buchstabe in der Wurzel) — ו oder י zwischen Wurzelbuchstaben. Meist zeigt er den Laut «o», «u» oder «i».',
    suffix: '<b>Endung</b> (Morphem am Wortende) — Buchstaben nach der Wurzel: weiblich, Mehrzahl, Gegenstand, Ort…',
    vowel: '<b>Vokale</b> (Nikud) — Punkte und Striche an den Buchstaben. Dieselben Buchstaben mit anderen Vokalen klingen anders und ergeben ein anderes Wort.'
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
    return `<button type="button" class="pr-ex" onclick="speakHebrew('${w.plain}')" title="Anhören">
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
            ...PALETTE_INFIX1.map(m => ({ big: m.val, hint: `nach dem 1. Wurzelbuchstaben · ${m.hint}`, ex: refExamples(w => w.infix1 === m.val), cls: 'i' })),
            ...PALETTE_INFIX2.map(m => ({ big: m.val, hint: `nach dem 2. Wurzelbuchstaben · ${m.hint}`, ex: refExamples(w => w.infix2 === m.val), cls: 'i' }))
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
                    ${c.say ? `<button type="button" class="pr-say small" onclick="speakHebrew('${c.say}')" aria-label="Anhören">🔊</button>` : ''}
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
    document.getElementById('pr-nest-title').innerHTML = `Alle Wörter der Wurzel <span class="hebrew-serif" dir="rtl">${root.display}</span>`;
    const open = got.has(w.id);
    const card = open ? `
        <div class="pr-nest-card open">
            <div class="pr-nest-word"><span class="hebrew-serif" dir="rtl">${coloredWordHtml(w)}</span>
                <button type="button" class="pr-say" onclick="speakHebrew('${w.plain}')" aria-label="Anhören">🔊</button></div>
            <div class="pr-nest-tr">[${escHtml(w.translit)}]</div>
            <div class="pr-nest-mean">${escHtml(w.meaning)}</div>
            <div class="pr-nest-model">${escHtml(w.model)}</div>
            <details class="pr-how"><summary>Wie ist es gebildet?</summary>${wordPartsList(w)}<p>${escHtml(w.note)}</p></details>
        </div>` : `
        <div class="pr-nest-card">
            <div class="pr-nest-lock">🔒 Noch nicht gebaut</div>
            <div class="pr-nest-mean">${escHtml(w.meaning)}</div>
            <div class="pr-nest-model">${escHtml(w.model)}</div>
            <button type="button" class="pr-btn" onclick="practiceTargetFromNest('${w.id}')">Dieses Wort bauen</button>
        </div>`;
    body.innerHTML = `
        <div class="pr-nest-bar">
            <button type="button" class="pr-icon" onclick="stepNest(-1)" aria-label="Vorheriges Wort">‹</button>
            <span>Wort ${i + 1} von ${words.length} · gebaut ${got.size}</span>
            <button type="button" class="pr-icon" onclick="stepNest(1)" aria-label="Nächstes Wort">›</button>
        </div>
        ${card}
        <div class="pr-nest-dots">${words.map((x, k) => `<button type="button" onclick="state.prNestIdx=${k};renderNest()" class="${k === i ? 'on ' : ''}${got.has(x.id) ? 'got' : ''}" aria-label="Wort ${k + 1}"></button>`).join('')}</div>`;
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
