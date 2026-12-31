/**
 * ============================================================================
 * ИГРА 4 ВДВОЁМ: ДВЕ ЗМЕЙКИ НА ОДНОМ ПОЛЕ
 * ============================================================================
 * Владелец, 31.12.2026: «морфемная змейка вдвоём на одном экране, две змейки бегают». Слово-задание общее: каждая его часть — очко
 * тому, кто съел её первым; чужая часть — минус очко. Врезался в себя или в соперника — минус очко, змейка снова короткая и
 * появляется на своём месте через несколько шагов. WORDS_2 слов — у кого больше очков, тот победил. Поле без стен, как в игре одному.
 * Стрелки — внизу слева и справа (телефон боком и компьютер — по бокам поля), клавиши — W A S D и стрелки. Всё стоит прямо для
 * обоих: играют, сидя рядом, поэтому буквы на поле никому не вверх ногами.
 * Каждый на своём экране (`?net=0|1`, владелец, 31.12.2026: «каждый на своём экране тоже»): поле считает экран первого игрока (net=0)
 * и шлёт его странице сайта, та — через комнату (src/core/raceRoom.ts) — второму; второй шлёт назад повороты. Змейкой управляют и
 * стрелки, и W A S D, на экране — одна крестовина, своя.
 * Слова и рисунок поля — общие с игрой одному (pickSnakeWord, paintSnakeBoard в js/games.js); шаг игры snake2Step — без страницы.
 */
const WORDS_2 = 5;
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
    return { cols, rows, snakes: [0, 1].map(k => ({ ...snake2Home(k, cols, rows), skin: k, score: 0, wait: 0 })), pieces: [], food: [] };
}

/** части слова и 3–4 чужие — на свободные клетки, не ближе 3 клеток к головам */
function snake2Spawn(G, pieces, decoys, rnd = Math.random) {
    G.pieces = pieces;
    const taken = new Set(G.snakes.flatMap(s => s.body.map(b => b.x + ',' + b.y)));
    const near = (x, y) => G.snakes.some(s => {
        const dx = Math.abs(x - s.body[0].x), dy = Math.abs(y - s.body[0].y);
        return Math.min(dx, G.cols - dx) + Math.min(dy, G.rows - dy) < 3;
    });
    const free = [];
    for (let x = 0; x < G.cols; x++) for (let y = 0; y < G.rows; y++) if (!taken.has(x + ',' + y)) free.push({ x, y, near: near(x, y) });
    const cell = () => {
        const far = free.filter(p => !p.near);
        const p = (far.length ? far : free)[Math.floor(rnd() * (far.length || free.length))];
        free.splice(free.indexOf(p), 1);
        return p;
    };
    G.food = [...pieces.map((p, i) => ({ text: p.text, type: p.type, idx: i })), ...decoys.map(d => ({ text: d.text, type: d.type, idx: -1 }))]
        .map(f => { const p = cell(); return { ...f, x: p.x, y: p.y }; });
}

/** Один шаг обеих змеек. Возвращает события: [{ k, t: 'eat' | 'wrong' | 'crash' | 'back', text }] */
function snake2Step(G) {
    const out = [];
    const lose = (s) => { s.score = Math.max(0, s.score - 1); };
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
            if (f.idx >= 0) {
                G.pieces[f.idx].by = k;
                s.score++;
                s.eaten.unshift({ label: f.text, type: f.type });
                s.eaten.length = Math.min(s.eaten.length, 12);
                out.push({ k, t: 'eat', text: f.text });
            } else {
                lose(s);
                s.eaten.shift();
                out.push({ k, t: 'wrong', text: f.text });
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
        const hello = () => { if (S2 && !S2.pick) { snake2Post({ hello: 1 }); S2.timer = setTimeout(hello, 700); } };
        hello();
        return;
    }
    snake2Task();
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
    if (NET2 !== 0 || !S2 || !S2.pick) return;
    const { cols, rows, food, snakes } = S2.G;
    snake2Post({ b: {
        cols, rows, food, n: S2.n, phase: S2.phase, c: S2.c || 0, w: [S2.pick.root.id, S2.pick.word.id], by: S2.pieces.map(p => p.by === undefined ? -1 : p.by),
        snakes: snakes.map(({ body, dir, score, wait, skin }) => ({ body, dir, score, wait, skin }))
    } });
}

function snake2Receive(b) {
    if (!S2) return;
    const w = S2.pick && [S2.pick.root.id, S2.pick.word.id];
    const fresh = !w || w[0] !== b.w[0] || w[1] !== b.w[1];
    const was = [S2.phase, S2.c, S2.G.cols, S2.G.rows].join();
    S2.n = b.n;
    if (fresh) {
        const root = DETAILED_ROOTS.find(x => x.id === b.w[0]);
        const word = root && root.words.find(x => x.id === b.w[1]);
        if (!word) return;
        // слово — на языке этого экрана; после последнего номер слова уже за концом
        snake2Task({ root, word });
    }
    const cell = S2.G.cell;
    const before = S2.G.snakes.map(s => s.score);
    S2.G = { cols: b.cols, rows: b.rows, food: b.food, snakes: b.snakes, pieces: S2.pieces, cell };
    S2.pieces.forEach((p, i) => { if (b.by[i] >= 0) p.by = b.by[i]; else delete p.by; });
    snake2List();
    b.snakes.forEach((s, k) => { if (s.score !== before[k]) snake2Bump(k, s.score > before[k]); });
    const card = b.phase === 'card' && S2.phase !== 'card';
    S2.phase = b.phase;
    S2.c = b.c;
    if (fresh || was !== [S2.phase, S2.c, b.cols, b.rows].join()) { snake2Show(); snake2Fit(); }
    else snake2Draw();
    if (card) { gameState.snakeHistory.push(S2.pick); speakHebrew(S2.pick.word.plain); }
}

window.addEventListener('message', (e) => {
    if (NET2 === null || e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.shoresh !== 's2' || !S2) return;
    const m = e.data.m || {};
    if (NET2 === 1) { if (m.b) snake2Receive(m.b); return; }
    if (m.hello) { if (S2.phase === 'wait') snake2Count(3); else snake2Send(); }
    else if (Array.isArray(m.turn)) { const [x, y] = m.turn; if (Math.abs(x) + Math.abs(y) === 1) snake2Turn(S2.G, 1, x, y); }
    else if (m.pause) snake2Pause(m.pause === 2);
    else if (m.next) snake2Next();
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
    // два экрана разного размера — поле одно: по экрану первого, но не больше 13 × 13
    const max = NET2 === null ? 30 : 13;
    const cell = Math.max(26, Math.min(52, Math.floor(Math.min(w, h) / 11)));
    S2.G = snake2New(Math.max(9, Math.min(max, Math.floor(w / cell))), Math.max(9, Math.min(max, 26, Math.floor(h / cell))));
    snake2Put();
    snake2Fit();
}

// страница сайта разворачивает приложение на весь экран не сразу — до первого шага поле раскладывается заново
function snake2Resize() {
    if (S2 && NET2 !== 1 && S2.n === 0 && !S2.begun) snake2Lay();
    else snake2Fit();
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
    const pad = (k) => `
        <div class="snk-pad s2-pad p${k}" role="group" aria-label="${k ? 'Rechter Spieler' : 'Linker Spieler'}">
            <button data-k="${k}" data-d="-1,0" class="snk-key l" aria-label="Links">◀</button>
            <button data-k="${k}" data-d="0,-1" class="snk-key u" aria-label="Hoch">▲</button>
            <button data-k="${k}" data-d="0,1" class="snk-key d" aria-label="Runter">▼</button>
            <button data-k="${k}" data-d="1,0" class="snk-key r" aria-label="Rechts">▶</button>
        </div>`;
    const el = document.createElement('div');
    el.id = 'snake2-screen';
    el.className = 'snk s2' + (NET2 === null ? '' : ' net');
    el.innerHTML = `
        <div class="snk-top">
            <button onclick="snake2Exit()" class="snk-exit">← Beenden</button>
            <span class="s2-score p0" aria-label="Grüne Schlange"><i></i><b id="s2-score0">0</b></span>
            <span class="s2-colon">:</span>
            <span class="s2-score p1" aria-label="Lila Schlange"><b id="s2-score1">0</b><i></i></span>
            <button id="s2-pause" onclick="snake2Pause()" class="s2-pause" title="Pause" aria-label="Pause">❚❚</button>
        </div>
        <div id="s2-task" class="snk-task"></div>
        <div id="s2-list" class="snk-list" dir="rtl"></div>
        <div class="snk-shell">
            <div id="s2-board" class="snk-board">
                <canvas id="s2-canvas"></canvas>
                <div id="s2-over" class="s2-over" role="status" aria-live="polite" hidden></div>
            </div>
        </div>
        <div class="s2-pads">${NET2 === null ? pad(0) + pad(1) : pad(NET2)}</div>`;
    document.body.appendChild(el);
    document.documentElement.classList.add('snk-on');
    snakeFull(true);
    // pointerdown: два пальца сразу — второму касанию телефон не даёт click
    el.querySelectorAll('.s2-pad button').forEach(b => {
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

/** следующее слово: задание над полем */
function snake2Task(given) {
    const pick = given || pickSnakeWord();
    S2.pick = pick;
    const w = pick.word;
    const p = (text, type, role) => text ? [{ text, type, role }] : [];
    S2.pieces = [...p(w.prefix, 'prefix', 'Vorsilbe'), ...p(pick.root.letters.join(''), 'root', 'Die Wurzel'), ...p(w.infix1, 'infix', 'Infix 1'),
        ...p(w.infix2, 'infix', 'Infix 2'), ...p(w.suffix, 'suffix', 'Endung')];
    snake2El('task').innerHTML = `
        <div class="snk-goal"><small>Wort ${Math.min(S2.n + (S2.phase === 'card' ? 0 : 1), WORDS_2)} / ${WORDS_2}</small><b>${w.meaning}</b></div>
        <button onclick="speakHebrew('${w.plain}')" class="snk-say" title="Hörhinweis" aria-label="Wort anhören">${iconHtml('volume', 'w-6 h-6')}</button>`;
    snake2List();
}

function snake2Put() {
    const used = new Set(S2.pieces.map(x => x.text));
    const decoys = SNAKE2_DECOYS.filter(d => !used.has(d.text)).sort(() => Math.random() - 0.5).slice(0, 4);
    snake2Spawn(S2.G, S2.pieces, decoys);
}

function snake2List() {
    const box = snake2El('list');
    box.style.setProperty('--n', S2.pieces.length);
    box.innerHTML = S2.pieces.map(p => `
        <span class="snk-piece ${p.type}${p.by === undefined ? '' : ' got' + p.by}">
            <small>${p.role}</small><span class="snk-piece-he">${p.text}</span>
        </span>`).join('');
    if (S2.G) S2.G.snakes.forEach((s, k) => { snake2El('score' + k).textContent = s.score; });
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
    if (n > 0) { S2.count = setTimeout(() => snake2Count(n - 1), S2.n === 0 && !S2.begun ? 1300 : 700); return; }
    S2.begun = true;
    snake2Loop();
}

/** окно над полем — по состоянию игры (одинаково на обоих экранах) */
function snake2Show() {
    const last = gameState.snakeHistory[gameState.snakeHistory.length - 1] || S2.pick;
    if (S2.phase === 'wait') return snake2Over('<b class="s2-t">Wir warten auf den anderen Spieler…</b>');
    if (S2.phase === 'count') {
        const who = NET2 === null
            ? `<p class="s2-who"><span class="p0"><i></i> Grün — die Pfeile links oder W A S D</span><span class="p1"><i></i> Lila — die Pfeile rechts oder ← ↑ ↓ →</span></p>`
            : `<p class="s2-who"><span class="p${NET2}"><i></i> ${NET2 ? 'Du bist die lila Schlange' : 'Du bist die grüne Schlange'}</span></p>`;
        return snake2Over(`<b class="s2-n">${S2.c}</b>${S2.n === 0 ? `${who}
        <p>Sammelt mehr Wortteile als der andere. Ein falscher Teil oder ein Zusammenstoß kostet einen Punkt.</p>` : ''}`);
    }
    if (S2.phase === 'card')
        return snake2Over(`<p class="snw-label">✓ Wort gebaut</p>${snakeWordCard(NET2 === 1 ? S2.pick : last, true)}<button onclick="snake2Next()" class="snw-go">Nächstes Wort →</button>`);
    if (S2.phase === 'pause')
        return snake2Over(`<b class="s2-t">Pause</b><button onclick="snake2Pause()" class="snw-go">▶ Weiter</button>`);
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
        if (ev.length) snake2List();
        ev.forEach(e => { if (e.t !== 'back') snake2Bump(e.k, e.t === 'eat'); });
        snake2Draw();
        if (S2.pieces.every(p => p.by !== undefined)) snake2WordDone();
        else { snake2Send(); snake2Loop(); }
    }, Math.max(FAST_2, SLOW_2 - S2.n * STEP_2));
}

function snake2WordDone() {
    const h = { root: S2.pick.root, word: S2.pick.word };
    gameState.snakeHistory.push(h);
    speakHebrew(h.word.plain);
    S2.n++;
    if (S2.n >= WORDS_2) return snake2Final();
    S2.phase = 'card';
    snake2Show();
    snake2Send();
}

function snake2Next() {
    if (!S2 || S2.phase !== 'card') return;
    if (NET2 === 1) { snake2Post({ next: 1 }); return; }
    S2.phase = 'next';
    snake2Task();
    snake2Put();
    snake2Fit();
    snake2Count(3);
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
    const [a, b] = S2.G.snakes.map(s => s.score);
    // на двух экранах итог показывает страница сайта — счёт комнаты, «ещё раз» и другие игры
    if (NET2 === 0) { snake2Over(''); snake2Post({ over: [a, b] }); return; }
    shoreshEarn(`sh:g:snake2:${todayKey()}`);
    const title = a === b ? 'Unentschieden!' : a > b ? 'Die grüne Schlange gewinnt!' : 'Die lila Schlange gewinnt!';
    snake2Over(`
        <b class="s2-t ${a === b ? '' : a > b ? 'p0' : 'p1'}">${title}</b>
        <b class="s2-sum">${a} : ${b}</b>
        <button onclick="startMiniGame('snake2')" class="snw-go">Noch einmal</button>
        <div class="s2-words">${gameState.snakeHistory.map(h => snakeWordCard(h, false)).join('')}</div>`);
}
