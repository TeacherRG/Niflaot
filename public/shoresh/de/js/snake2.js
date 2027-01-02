/**
 * ============================================================================
 * ИГРА 4 ВДВОЁМ: ДВЕ ЗМЕЙКИ НА ОДНОМ ПОЛЕ
 * ============================================================================
 * Владелец, 31.12.2026: «морфемная змейка вдвоём на одном экране, две змейки бегают». На поле — части трёх слов сразу (владелец,
 * 01.01.2027: «хотя бы 2 или 3 слова на поле, потому что каждый должен успеть собрать слова»): первая съеденная часть свободного
 * слова делает его словом этой змейки, дальше она собирает только его; часть — очко. Часть не своего слова и лишняя — минус очко,
 * а нужная часть сразу появляется в другом месте, поэтому собрать можно каждое слово. Слово собрано — через несколько шагов на
 * его месте новое, игра не останавливается. Врезался в себя или в соперника — минус очко, змейка снова короткая и появляется на
 * своём месте через несколько шагов (слово остаётся её). WORDS_2 слов на двоих — у кого больше очков, тот победил. Поле без стен.
 * Стрелки — внизу слева и справа (телефон боком и компьютер — по бокам поля), клавиши — W A S D и стрелки. Всё стоит прямо для
 * обоих: играют, сидя рядом, поэтому буквы на поле никому не вверх ногами.
 * Каждый на своём экране (`?net=0|1`, владелец, 31.12.2026: «каждый на своём экране тоже»): поле считает экран первого игрока (net=0)
 * и шлёт его странице сайта, та — через комнату (src/core/raceRoom.ts) — второму; второй шлёт назад повороты. Змейкой управляют и
 * стрелки, и W A S D, на экране — одна крестовина, своя.
 * Слова и рисунок поля — общие с игрой одному (pickSnakeWord, paintSnakeBoard в js/games.js); шаг игры snake2Step и части на поле snake2Fill — без страницы.
 */
const WORDS_2 = 6;
/** слов на поле сразу */
const SLOTS_2 = 3;
/** шагов собранное слово видно в списке, потом новое */
const SHOW_2 = 8;
/** лишних частей на поле */
const EXTRA_2 = 2;
/** больше очков комната сайта не принимает (SNAKE_MAX в src/core/raceRoom.ts) */
const MAX_2 = 25;
// шагов до возвращения после столкновения
const WAIT_2 = 5;
const SLOW_2 = 440, FAST_2 = 260, STEP_2 = 40;

let S2 = null;
/** номер игрока, когда играют на двух экранах; null — оба на этом */
const NET2 = (() => {
    try { const p = new URLSearchParams(location.search).get('net'); return p === '0' || p === '1' ? Number(p) : null; } catch (e) { return null; }
})();

/** место и направление змейки в начале и после столкновения: левый игрок — внизу, правый — вверху */
function snake2Home(k, cols, rows) {
    const x = k ? Math.max(2, Math.floor(cols / 4)) : cols - 1 - Math.max(2, Math.floor(cols / 4));
    const y = k ? 1 : rows - 2;
    const dx = k ? 1 : -1;
    return {
        dir: { x: dx, y: 0 }, next: { x: dx, y: 0 }, eaten: [],
        body: [{ x, y, label: 'שׁ', type: 'head' }, { x: x - dx, y, label: '·', type: 'tail' }]
    };
}

function snake2New(cols, rows) {
    return { cols, rows, snakes: [0, 1].map(k => ({ ...snake2Home(k, cols, rows), skin: k, score: 0, wait: 0 })), words: [], food: [] };
}

/**
 * Части на поле: у каждой ещё не собранной части всех слов — своя фишка, и несколько лишних; не ближе 3 клеток к головам.
 * Зовётся после каждой съеденной фишки и каждого нового слова.
 */
function snake2Fill(G, decoys, rnd = Math.random) {
    const taken = new Set([...G.food, ...G.snakes.flatMap(s => s.body)].map(b => b.x + ',' + b.y));
    const near = (x, y) => G.snakes.some(s => {
        const dx = Math.abs(x - s.body[0].x), dy = Math.abs(y - s.body[0].y);
        return Math.min(dx, G.cols - dx) + Math.min(dy, G.rows - dy) < 3;
    });
    const free = [];
    for (let x = 0; x < G.cols; x++) for (let y = 0; y < G.rows; y++) if (!taken.has(x + ',' + y)) free.push({ x, y, near: near(x, y) });
    const put = ({ text, type }) => {
        const far = free.filter(p => !p.near);
        const from = far.length ? far : free;
        if (!from.length) return;
        const p = from[Math.floor(rnd() * from.length)];
        free.splice(free.indexOf(p), 1);
        G.food.push({ text, type, x: p.x, y: p.y });
    };
    const same = (a, b) => a.text === b.text && a.type === b.type;
    const spare = [...G.food];
    const needed = G.words.flatMap(w => w.pieces.filter(p => !p.got));
    needed.forEach(p => {
        const i = spare.findIndex(f => same(f, p));
        if (i >= 0) spare.splice(i, 1);
        else put(p);
    });
    const other = decoys.filter(d => !needed.some(p => same(p, d)) && !spare.some(f => same(f, d)));
    for (let n = spare.length; n < EXTRA_2 && other.length; n++) put(other.splice(Math.floor(rnd() * other.length), 1)[0]);
}

/** часть слова, которую съедает змейка k: своего начатого, а если его нет — свободного (оно становится её словом) */
function snake2Match(G, k, f) {
    const fits = p => !p.got && p.text === f.text && p.type === f.type;
    const own = G.words.find(w => w.by === k && !w.done && !w.old);
    const word = own || G.words.find(w => w.by === undefined && w.pieces.some(fits));
    const piece = word && word.pieces.find(fits);
    return piece ? { word, piece } : null;
}

/** Один шаг обеих змеек. Возвращает события: [{ k, t: 'eat' | 'word' | 'wrong' | 'crash' | 'back' }, { t: 'new', slot }] */
function snake2Step(G) {
    const out = [];
    const lose = (s) => { s.score = Math.max(0, s.score - 1); };
    // собранное слово постояло в списке — пора новому
    G.words.forEach((w, slot) => {
        if (w.done > 1) w.done--;
        else if (w.done === 1) { w.done = 0; w.old = true; out.push({ t: 'new', slot }); }
    });
    // время после столкновения вышло — змейка на своём месте снова ползёт
    G.snakes.forEach((s, k) => {
        if (s.wait > 0 && --s.wait === 0) out.push({ k, t: 'back' });
    });
    const go = G.snakes.map(s => {
        if (s.wait > 0) return null;
        s.dir = { ...s.next };
        return { x: (s.body[0].x + s.dir.x + G.cols) % G.cols, y: (s.body[0].y + s.dir.y + G.rows) % G.rows };
    });
    // столкновения считаются до того, как кто-то сдвинулся: порядок игроков ничего не решает (кончик хвоста уходит — не мешает)
    const hit = go.map((p, k) => p && (
        G.snakes.some(s => s.wait === 0 && s.body.slice(0, -1).some(b => b.x === p.x && b.y === p.y)) ||
        go.some((q, j) => j !== k && q && q.x === p.x && q.y === p.y)));
    G.snakes.forEach((s, k) => {
        const p = go[k];
        if (!p) return;
        if (hit[k]) {
            lose(s);
            Object.assign(s, snake2Home(k, G.cols, G.rows), { wait: WAIT_2 });
            out.push({ k, t: 'crash' });
            return;
        }
        const i = G.food.findIndex(f => f.x === p.x && f.y === p.y);
        if (i >= 0) {
            const f = G.food.splice(i, 1)[0];
            const found = snake2Match(G, k, f);
            if (found) {
                const { word, piece } = found;
                piece.got = true;
                word.by = k;
                s.score++;
                s.eaten.unshift({ label: f.text, type: f.type });
                s.eaten.length = Math.min(s.eaten.length, 12);
                out.push({ k, t: 'eat' });
                if (word.pieces.every(x => x.got)) {
                    word.done = SHOW_2;
                    out.push({ k, t: 'word', slot: G.words.indexOf(word) });
                }
            } else {
                lose(s);
                s.eaten.shift();
                out.push({ k, t: 'wrong' });
            }
        }
        const body = [{ x: p.x, y: p.y, label: 'שׁ', type: 'head' }];
        for (let n = 0; n < s.eaten.length + 1; n++) {
            const b = s.body[n] || s.body[s.body.length - 1];
            body.push({ x: b.x, y: b.y, label: (s.eaten[n] || { label: '·' }).label, type: (s.eaten[n] || { type: 'tail' }).type });
        }
        s.body = body;
    });
    return out;
}

/** направление игрока k; разворот на месте нельзя */
function snake2Turn(G, k, dx, dy) {
    const d = G.snakes[k].dir;
    if (dx === -d.x && dy === -d.y) return;
    G.snakes[k].next = { x: dx, y: dy };
}

const SNAKE2_DECOYS = [
    { text: 'מ', type: 'prefix' }, { text: 'ל', type: 'prefix' }, { text: 'הת', type: 'prefix' }, { text: 'ת', type: 'prefix' }, { text: 'נ', type: 'prefix' },
    { text: 'ו', type: 'infix' }, { text: 'י', type: 'infix' }, { text: 'ות', type: 'suffix' }, { text: 'ים', type: 'suffix' }, { text: 'ה', type: 'suffix' },
    { text: 'ון', type: 'suffix' }, { text: 'ית', type: 'suffix' }, { text: 'גדל', type: 'root' }, { text: 'הלך', type: 'root' }, { text: 'דבר', type: 'root' }
];

/* ---------- страница ---------- */

const snake2El = (id) => document.getElementById('s2-' + id);

function startSnake2() {
    gameState.currentGame = 'snake2';
    gameState.snakeHistory = [];
    openSnake2Screen();
    // задание — до размеров поля: оно занимает место над полем
    S2 = { G: snake2New(11, 11), n: 0, phase: 'wait', timer: null, count: null };
    if (NET2 === 1) {
        // второй экран ждёт поле первого: «я здесь» — пока оно не пришло
        snake2Show();
        const hello = () => { if (S2 && !S2.G.words.length) { const b = snake2El('board'); snake2Post({ hello: [b.clientWidth, b.clientHeight] }); S2.timer = setTimeout(hello, 700); } };
        hello();
        return;
    }
    for (let i = 0; i < SLOTS_2; i++) S2.G.words.push(snake2Word(snake2Pick()));
    snake2List();
    snake2Lay();
    if (NET2 === 0) snake2Show();
    else snake2Count(3);
}

/* ---------- два экрана: сообщения через страницу сайта ---------- */

function snake2Post(m) {
    try { window.parent.postMessage({ shoresh: 's2', m }, location.origin); } catch (e) {}
}

/** поле и состояние игры — второму экрану */
function snake2Send() {
    if (NET2 !== 0 || !S2) return;
    const { cols, rows, food, snakes, words } = S2.G;
    snake2Post({ b: {
        cols, rows, food, n: S2.n, phase: S2.phase, c: S2.c || 0,
        words: words.map(w => ({ id: [w.root.id, w.word.id], by: w.by === undefined ? -1 : w.by, done: w.done || 0, got: w.pieces.map(p => p.got ? 1 : 0) })),
        snakes: snakes.map(({ body, dir, score, wait, skin }) => ({ body, dir, score, wait, skin }))
    } });
}

function snake2Receive(b) {
    if (!S2 || !Array.isArray(b.words)) return;
    const old = S2.G;
    // слова — на языке этого экрана; то же место и то же слово — та же запись
    const words = b.words.map((x, i) => {
        const was = old.words[i];
        let w = was && was.root.id === x.id[0] && was.word.id === x.id[1] ? was : null;
        if (!w) {
            const root = DETAILED_ROOTS.find(r => r.id === x.id[0]);
            const word = root && root.words.find(y => y.id === x.id[1]);
            if (!word) return null;
            w = snake2Word({ root, word });
        }
        if (x.done && !w.done) speakHebrew(w.word.plain);
        if (x.by >= 0) w.by = x.by;
        w.done = x.done;
        w.pieces.forEach((p, j) => { p.got = Boolean(x.got[j]); });
        return w;
    });
    if (words.some(w => !w)) return;
    const first = !old.words.length;
    const was = [S2.phase, S2.c, old.cols, old.rows].join();
    S2.n = b.n;
    S2.phase = b.phase;
    S2.c = b.c;
    S2.G = { cols: b.cols, rows: b.rows, food: b.food, snakes: b.snakes, words, cell: old.cell };
    snake2List();
    b.snakes.forEach((s, k) => { if (s.score !== old.snakes[k].score) snake2Bump(k, s.score > old.snakes[k].score); });
    if (first || was !== [S2.phase, S2.c, b.cols, b.rows].join()) { snake2Show(); snake2Fit(); }
    else snake2Draw();
}

window.addEventListener('message', (e) => {
    if (NET2 === null || e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.shoresh !== 's2' || !S2) return;
    const m = e.data.m || {};
    if (NET2 === 1) { if (m.b) snake2Receive(m.b); return; }
    if (m.hello) {
        // поле — по обоим экранам сразу
        if (S2.phase === 'wait' && Array.isArray(m.hello)) { S2.peer = m.hello.map(Number); snake2Lay(); }
        if (S2.phase === 'wait') snake2Count(3); else snake2Send();
    }
    else if (Array.isArray(m.turn)) { const [x, y] = m.turn; if (Math.abs(x) + Math.abs(y) === 1) snake2Turn(S2.G, 1, x, y); }
    else if (m.pause) snake2Pause(m.pause === 2);
});

/** стрелка игрока k; на двух экранах — всегда своя змейка */
function snake2Press(k, x, y) {
    if (!S2) return;
    if (NET2 === 1) snake2Post({ turn: [x, y] });
    else snake2Turn(S2.G, NET2 === null ? k : NET2, x, y);
}

function snake2Exit() {
    if (NET2 !== null) snake2Post({ exit: 1 });
    else exitMiniGame();
}

/** поле — по свободному месту: по короткой стороне ~11 клеток, по длинной — сколько поместится */
function snake2Lay() {
    const board = snake2El('board');
    const w = board.clientWidth, h = board.clientHeight;
    const cell = Math.max(26, Math.min(64, Math.floor(Math.min(w, h) / 11)));
    // два экрана разного размера — поле одно: клетка и на втором экране не мельче 26 px (его размер ещё не известен — не больше 13 × 13)
    const [pw, ph] = NET2 === null ? [Infinity, Infinity] : S2.peer || [13 * 26, 13 * 26];
    const fit = (own, peer) => Math.max(9, Math.min(40, Math.floor(own / cell), Math.floor((peer || 0) / 26)));
    const words = S2.G.words;
    S2.G = snake2New(fit(w, pw), fit(h, ph));
    S2.base = { cols: S2.G.cols, rows: S2.G.rows };
    S2.G.words = words;
    snake2Fill(S2.G, SNAKE2_DECOYS);
    snake2Fit();
}

// страница сайта разворачивает приложение на весь экран не сразу — до первого шага поле раскладывается заново
function snake2Resize() {
    if (S2 && NET2 !== 1 && S2.n === 0 && !S2.begun) snake2Lay();
    else {
        // полный экран открылся уже в игре — к полю добавляются клетки там, где есть место (на двух экранах поле общее — не меняется)
        const board = snake2El('board');
        if (S2 && NET2 === null && board) Object.assign(S2.G, snakeGrow(board, S2.G.cols, S2.G.rows, S2.base));
        snake2Fit();
    }
}

function stopSnake2() {
    if (S2) { clearTimeout(S2.timer); clearTimeout(S2.count); }
    S2 = null;
    const el = document.getElementById('snake2-screen');
    if (!el) return;
    el.remove();
    document.documentElement.classList.remove('snk-on');
    document.removeEventListener('keydown', snake2Key);
    document.removeEventListener('visibilitychange', snake2Hidden);
    window.removeEventListener('resize', snake2Resize);
    snakeFull(false);
}

function openSnake2Screen() {
    const score = (k) => `<span class="s2-score p${k}" aria-label="${k ? 'Lila Schlange' : 'Grüne Schlange'}"><i></i><b id="s2-score${k}">0</b></span>`;
    const pause = (c) => `<button id="s2-pause" onclick="snake2Pause()" class="${c}" title="Pause" aria-label="Pause">❚❚</button>`;
    // счёт — в пустых углах стрелок: на экране только поле, слова и управление (владелец, 01.01.2027)
    const pad = (k) => `
        <div class="snk-pad s2-pad p${k}" role="group" aria-label="${k ? 'Rechter Spieler' : 'Linker Spieler'}">
            <button data-k="${k}" data-d="-1,0" class="snk-key l" aria-label="Links">◀</button>
            <button data-k="${k}" data-d="0,-1" class="snk-key u" aria-label="Hoch">▲</button>
            <button data-k="${k}" data-d="0,1" class="snk-key d" aria-label="Runter">▼</button>
            <button data-k="${k}" data-d="1,0" class="snk-key r" aria-label="Rechts">▶</button>
            ${NET2 === null ? score(k) : `<span class="s2-scores">${score(0)}${score(1)}</span>${pause('snk-key p')}`}
        </div>`;
    const el = document.createElement('div');
    el.id = 'snake2-screen';
    el.className = 'snk s2' + (NET2 === null ? '' : ' net');
    el.innerHTML = `
        <div id="s2-list" class="s2-list"></div>
        <div id="s2-board" class="snk-board">
            <canvas id="s2-canvas"></canvas>
            <div id="s2-over" class="s2-over" role="status" aria-live="polite" hidden></div>
        </div>
        <div class="s2-pads">${NET2 === null ? pad(0) + pause('s2-pause') + pad(1) : pad(NET2)}</div>`;
    document.body.appendChild(el);
    document.documentElement.classList.add('snk-on');
    snakeFull(true);
    // pointerdown: два пальца сразу — второму касанию телефон не даёт click
    el.querySelectorAll('.s2-pad [data-d]').forEach(b => {
        const turn = () => {
            const [x, y] = b.dataset.d.split(',').map(Number);
            snake2Press(Number(b.dataset.k), x, y);
        };
        b.addEventListener('pointerdown', turn);
        b.addEventListener('click', (e) => { if (e.detail === 0) turn(); });
    });
    document.addEventListener('keydown', snake2Key);
    document.addEventListener('visibilitychange', snake2Hidden);
    window.addEventListener('resize', snake2Resize);
}

function snake2Key(e) {
    if (!S2) return;
    const keys = {
        KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0],
        ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0]
    };
    if (e.code === 'Escape') { snake2Exit(); return; }
    if (e.code === 'Space') { e.preventDefault(); snake2Pause(); return; }
    const d = keys[e.code];
    if (!d) return;
    e.preventDefault();
    snake2Press(d[0], d[1], d[2]);
}

function snake2Hidden() {
    if (document.hidden && S2 && (S2.phase === 'play' || S2.phase === 'count')) snake2Pause(true);
}

function snake2Fit() {
    const board = snake2El('board'), canvas = snake2El('canvas');
    if (!S2 || !board || !canvas) return;
    const G = S2.G;
    G.cell = Math.max(8, Math.floor(Math.min(board.clientWidth / G.cols, board.clientHeight / G.rows)));
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = G.cell * G.cols + 'px';
    canvas.style.height = G.cell * G.rows + 'px';
    canvas.width = Math.round(G.cell * G.cols * dpr);
    canvas.height = Math.round(G.cell * G.rows * dpr);
    snake2Draw();
}

function snake2Draw() {
    const canvas = snake2El('canvas');
    if (!S2 || !canvas || !S2.G.cell) return;
    paintSnakeBoard(canvas, { ...S2.G, snakes: S2.G.snakes.map(s => ({ ...s, faded: s.wait > 0 })) });
}

/** слово на поле: его части и что из них собрано */
function snake2Word({ root, word }) {
    const p = (text, type) => text ? [{ text, type }] : [];
    return { root, word, pieces: [...p(word.prefix, 'prefix'), ...p(root.letters.join(''), 'root'), ...p(word.infix1, 'infix'), ...p(word.infix2, 'infix'), ...p(word.suffix, 'suffix')] };
}

/** ещё одно слово: другого корня и, если можно, без частей, общих со словами на поле, — чтобы было видно, чья часть */
function snake2Pick() {
    const now = S2.G.words.filter(w => !w.old);
    const pool = snakePool(DETAILED_ROOTS.filter(r => r.id !== 'shmsh' && r.level <= state.level));
    let best = null, cost = Infinity;
    for (let i = 0; i < 40 && cost > 0; i++) {
        const pick = i < 20 ? pickSnakeWord() : pool[Math.floor(Math.random() * pool.length)];
        if (!pick || !pick.root) continue;
        const mine = snake2Word(pick).pieces;
        const c = now.reduce((n, w) => n + (w.root.id === pick.root.id ? 10 : 0) + mine.filter(a => w.pieces.some(b => a.text === b.text && a.type === b.type)).length, 0);
        if (c < cost) { best = pick; cost = c; }
    }
    return best;
}

/** слова над полем: нажатие — послушать; слово, которое собирает змейка, — её цвета */
function snake2List() {
    const { words, snakes } = S2.G;
    snake2El('list').innerHTML = words.map(w => `
        <button onclick="speakHebrew('${w.word.plain}')" class="s2-word${w.by === undefined ? '' : ' p' + w.by}${w.done ? ' done' : ''}" title="${w.word.meaning}">
            <span class="s2-mean">${w.by === undefined ? '' : '<i></i>'}${w.word.meaning}</span>
            ${w.done ? `<span class="snw-he s2-ready" dir="rtl" lang="he">✓ ${snakeWordHtml(w.word)}</span>`
                : `<span class="s2-parts" dir="rtl" lang="he">${w.pieces.map(p => `<span class="s2-part ${p.type}${p.got ? ' got' : ''}">${p.text}</span>`).join('')}</span>`}
        </button>`).join('');
    snakes.forEach((s, k) => { snake2El('score' + k).textContent = s.score; });
}

function snake2Over(html) {
    const el = snake2El('over');
    el.hidden = !html;
    el.innerHTML = html || '';
}

/** 3, 2, 1 — и поползли */
function snake2Count(n) {
    if (!S2) return;
    S2.phase = n > 0 ? 'count' : 'play';
    S2.c = n;
    snake2Show();
    snake2Send();
    if (n > 0) { S2.count = setTimeout(() => snake2Count(n - 1), !S2.begun ? 1700 : 700); return; }
    S2.begun = true;
    snake2Loop();
}

/** окно над полем — по состоянию игры (одинаково на обоих экранах) */
function snake2Show() {
    if (S2.phase === 'wait') return snake2Over('<b class="s2-t">Wir warten auf den anderen Spieler…</b><button onclick="snake2Exit()" class="snk-exit">← Beenden</button>');
    if (S2.phase === 'count') {
        const who = NET2 === null
            ? `<p class="s2-who"><span class="p0"><i></i> Grün — die Pfeile links oder W A S D</span><span class="p1"><i></i> Lila — die Pfeile rechts oder ← ↑ ↓ →</span></p>`
            : `<p class="s2-who"><span class="p${NET2}"><i></i> ${NET2 ? 'Du bist die lila Schlange' : 'Du bist die grüne Schlange'}</span></p>`;
        return snake2Over(`<b class="s2-n">${S2.c}</b>${S2.n === 0 && !S2.G.snakes.some(s => s.score) ? `${who}
        <p>Auf dem Feld sind drei Wörter. Friss einen Teil eines freien Wortes, dann gehört es dir: Sammle es ganz, jeder Teil ist ein Punkt. Ein fremder Teil oder ein Zusammenstoß kostet einen Punkt.</p>` : ''}`);
    }
    if (S2.phase === 'pause')
        return snake2Over(`<b class="s2-t">Pause</b><p>Gebaute Wörter: ${S2.n} von ${WORDS_2}</p><button onclick="snake2Pause()" class="snw-go">▶ Weiter</button><button onclick="snake2Exit()" class="snk-exit">← Beenden</button>`);
    snake2Over('');
}

/** счёт вздрагивает: прибавилось или убавилось */
function snake2Bump(k, up) {
    const el = snake2El('score' + k).parentElement;
    el.classList.remove('up', 'down');
    void el.offsetWidth;
    el.classList.add(up ? 'up' : 'down');
}

function snake2Loop() {
    S2.timer = setTimeout(() => {
        if (!S2 || S2.phase !== 'play') return;
        const ev = snake2Step(S2.G);
        ev.forEach(e => {
            if (e.t === 'eat' || e.t === 'wrong' || e.t === 'crash') snake2Bump(e.k, e.t === 'eat');
            if (e.t === 'word') {
                const { root, word } = S2.G.words[e.slot];
                gameState.snakeHistory.push({ root, word, by: e.k });
                S2.n++;
                speakHebrew(word.plain);
            }
            if (e.t === 'new') S2.G.words[e.slot] = snake2Word(snake2Pick());
        });
        if (ev.length) {
            snake2Fill(S2.G, SNAKE2_DECOYS);
            snake2List();
        }
        snake2Draw();
        if (S2.n >= WORDS_2) return snake2Final();
        snake2Send();
        snake2Loop();
    }, Math.max(FAST_2, SLOW_2 - S2.n * STEP_2));
}

function snake2Pause(force) {
    if (!S2) return;
    if (NET2 === 1) { snake2Post({ pause: force === true ? 2 : 1 }); return; }
    if (S2.phase === 'pause' && force !== true) return snake2Count(3);
    if (S2.phase !== 'play' && S2.phase !== 'count') return;
    S2.phase = 'pause';
    clearTimeout(S2.timer);
    clearTimeout(S2.count);
    snake2Show();
    snake2Send();
}

function snake2Final() {
    S2.phase = 'final';
    const [a, b] = S2.G.snakes.map(s => Math.min(MAX_2, s.score));
    // на двух экранах итог показывает страница сайта — счёт комнаты, «ещё раз» и другие игры
    if (NET2 === 0) { snake2Over(''); snake2Post({ over: [a, b] }); return; }
    shoreshEarn(`sh:g:snake2:${todayKey()}`);
    const title = a === b ? 'Unentschieden!' : a > b ? 'Die grüne Schlange gewinnt!' : 'Die lila Schlange gewinnt!';
    snake2Over(`
        <b class="s2-t ${a === b ? '' : a > b ? 'p0' : 'p1'}">${title}</b>
        <b class="s2-sum">${a} : ${b}</b>
        <button onclick="startMiniGame('snake2')" class="snw-go">Noch einmal</button>
        <button onclick="snake2Exit()" class="snk-exit">← Beenden</button>
        <div class="s2-words">${gameState.snakeHistory.map(h => `<div class="s2-by p${h.by}">${snakeWordCard(h, false)}</div>`).join('')}</div>`);
}
