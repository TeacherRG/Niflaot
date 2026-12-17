/**
 * ============================================================================
 * МОДУЛЬ 6: «РАЗОБРАТЬ СЛОВО» — РАСКРАСИТЬ БУКВЫ ПО ЧАСТЯМ
 * ============================================================================
 * Слово показывается буквами без огласовок. Игрок выбирает цвет (корень, приставка,
 * вставка, окончание) и нажимает на буквы. Какая буква чья — из полей слова в базе
 * (приставка, буквы корня, вставки, окончание, выпавшие буквы), в том же порядке,
 * что в конструкторе. Буква полного написания (י / ו для звука), которой нет в
 * полях слова, засчитывается при любом цвете.
 */

const DEC_BRUSHES = [
    { id: 'r', name: 'Die Wurzel', sub: 'Kern des Wortes' },
    { id: 'p', name: 'Vorsilbe', sub: 'am Anfang' },
    { id: 'i', name: 'Einfügung', sub: 'in der Wurzel' },
    { id: 's', name: 'Endung', sub: 'am Ende' }
];

const DEC_FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const decBase = ch => DEC_FINALS[ch] || ch;
const decLetters = t => Array.from(stripNikkud(t)).filter(c => c >= 'א' && c <= 'ת');

// части слова по порядку: [буква, роль]
function decFieldSequence(root, w) {
    const [r1, r2, r3, r4] = root.letters;
    const seq = [];
    const add = (txt, role) => decLetters(txt || '').forEach(c => seq.push([c, role]));
    const pre = w.prefix || '';
    const metathesis = ['הת', 'מת', 'להת', 'ית'].includes(pre) && ['ש', 'ס', 'צ', 'ז'].includes(r1) && !w.dropped1;
    if (metathesis) {
        add(pre.slice(0, -1), 'p');
        add(r1, 'r');
        add('ת', 'p');
    } else {
        add(pre, 'p');
        if (!w.dropped1) add(r1, 'r');
    }
    add(w.infix1, 'i');
    if (!w.dropped2) add(r2, 'r');
    if (r4) {
        if (!w.dropped3) add(r3, 'r');
        add(w.infix2, 'i');
        if (!w.dropped4) add(r4, 'r');
    } else {
        add(w.infix2, 'i');
        if (!w.dropped3) add(r3, 'r');
    }
    add(w.suffix, 's');
    return seq;
}

// буквы слова и их роли: выравнивание полей слова с его написанием (самая длинная общая цепочка)
function decExpected(root, w) {
    const plain = decLetters(w.plain);
    const seq = decFieldSequence(root, w);
    const n = plain.length, m = seq.length;
    const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let a = n - 1; a >= 0; a--) {
        for (let b = m - 1; b >= 0; b--) {
            L[a][b] = decBase(plain[a]) === decBase(seq[b][0]) ? L[a + 1][b + 1] + 1 : Math.max(L[a + 1][b], L[a][b + 1]);
        }
    }
    const roles = new Array(n).fill('m');
    let a = 0, b = 0;
    while (a < n && b < m) {
        if (decBase(plain[a]) === decBase(seq[b][0])) {
            roles[a] = seq[b][1];
            a++; b++;
        } else if (L[a + 1][b] >= L[a][b + 1]) a++;
        else b++;
    }
    return { letters: plain, roles };
}

function nextDeconstructWord() {
    const poolRoots = getWeightedRootsForCurrentLevel();
    const allItems = [];
    poolRoots.forEach(r => r.words.forEach(w => allItems.push({ root: r, word: w })));
    const fresh = allItems.filter(it => !state.deconstruct.solvedIds.has(it.word.id));
    const pool = fresh.length ? fresh : allItems;
    const prev = state.deconstruct.currentItem;
    let picked = pool[Math.floor(Math.random() * pool.length)];
    if (prev && pool.length > 1 && picked.word.id === prev.word.id) picked = pool[(pool.indexOf(picked) + 1) % pool.length];

    const exp = decExpected(picked.root, picked.word);
    state.deconstruct.currentItem = { ...picked, exp };
    state.deconstruct.paint = new Array(exp.letters.length).fill('');
    state.deconstruct.brush = state.deconstruct.brush || 'r';
    state.deconstruct.checked = false;
    document.getElementById('arena-deconstructor-wrapper').classList.remove('dec-done');

    document.getElementById('dec-target-meaning').textContent = `«${picked.word.meaning}»`;
    document.getElementById('deconstruct-solved-badge').textContent = state.deconstruct.solvedIds.size;
    const fb = document.getElementById('dec-feedback-box');
    fb.className = 'pr-feedback hidden';
    fb.innerHTML = '';
    document.getElementById('btn-dec-check').classList.remove('hidden');
    document.getElementById('dec-clear').classList.remove('hidden');
    document.getElementById('btn-dec-next').classList.add('hidden');
    renderDecBrushes();
    renderDecLetters();
}

function renderDecBrushes() {
    const box = document.getElementById('dec-brushes');
    if (!box) return;
    box.innerHTML = DEC_BRUSHES.map(b => `
        <button type="button" role="radio" aria-checked="${state.deconstruct.brush === b.id}" onclick="setDecBrush('${b.id}')"
                class="dec-brush ${b.id}${state.deconstruct.brush === b.id ? ' on' : ''}">
            <b>${b.name}</b><small>${b.sub}</small>
        </button>`).join('');
}

function setDecBrush(id) {
    state.deconstruct.brush = id;
    renderDecBrushes();
}

function renderDecLetters(result) {
    const item = state.deconstruct.currentItem;
    if (!item) return;
    const box = document.getElementById('dec-letters');
    box.style.setProperty('--n', item.exp.letters.length);
    box.innerHTML = item.exp.letters.map((ch, k) => {
        const role = state.deconstruct.paint[k];
        const mark = result ? (result[k] === true ? '<i class="ok">✓</i>' : result[k] === false ? '<i class="no">✗</i>' : '') : '';
        const label = role ? DEC_BRUSHES.find(b => b.id === role).name : 'nicht gefärbt';
        return `<button type="button" onclick="paintDecLetter(${k})" class="dec-letter ${role || 'none'}" aria-label="${ch}: ${label}"${state.deconstruct.checked ? ' disabled' : ''}>
            <span class="hebrew-serif">${ch}</span>${mark}</button>`;
    }).join('');
}

function paintDecLetter(k) {
    if (state.deconstruct.checked) return;
    const brush = state.deconstruct.brush;
    state.deconstruct.paint[k] = state.deconstruct.paint[k] === brush ? '' : brush;
    renderDecLetters();
}

function clearDeconstructPaint() {
    if (state.deconstruct.checked) return;
    state.deconstruct.paint = state.deconstruct.paint.map(() => '');
    renderDecLetters();
}

function checkDeconstructAnswer() {
    const item = state.deconstruct.currentItem;
    if (!item) return;
    const { roles } = item.exp;
    const paint = state.deconstruct.paint;
    const fb = document.getElementById('dec-feedback-box');
    const empty = roles.some((r, k) => r !== 'm' && !paint[k]);
    if (empty) {
        fb.className = 'pr-feedback info';
        fb.textContent = 'Färbe alle Buchstaben — jeder Buchstabe gehört zu einem Teil.';
        return;
    }
    const result = roles.map((r, k) => (r === 'm' ? null : paint[k] === r));
    const ok = result.every(x => x !== false);
    state.deconstruct.checked = true;

    const w = item.word;
    const hasMater = roles.includes('m');
    const word = `<span class="hebrew-serif pr-fb-word" dir="rtl">${coloredWordHtml(w)}</span> <span class="pr-fb-tr">[${escHtml(w.translit)}]</span>`;
    const parts = `<details class="pr-how"><summary>Wie ist es gebildet?</summary>${wordPartsList(w, item.root)}${hasMater ? '<p>Ein Buchstabe ohne Farbe ist volle Schreibung: er zeigt den Laut und gehört zu keinem Wortteil.</p>' : ''}<p>${escHtml(w.note)}</p></details>`;
    if (ok) {
        state.deconstruct.solvedIds.add(w.id);
        saveProgress();
        document.getElementById('deconstruct-solved-badge').textContent = state.deconstruct.solvedIds.size;
        fb.className = 'pr-feedback ok';
        fb.innerHTML = `<b>Richtig!</b> ${word}${parts}`;
        speakHebrew(w.plain);
    } else {
        fb.className = 'pr-feedback bad';
        fb.innerHTML = `<b>Nicht ganz.</b> Richtig: ${word} — Wurzel <b class="hebrew-font" dir="rtl">${item.root.display}</b>.${parts}`;
    }
    renderDecLetters(result);
    document.getElementById('arena-deconstructor-wrapper').classList.add('dec-done');
    document.getElementById('btn-dec-check').classList.add('hidden');
    document.getElementById('dec-clear').classList.add('hidden');
    document.getElementById('btn-dec-next').classList.remove('hidden');
}
