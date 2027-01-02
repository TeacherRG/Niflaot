/**
 * ============================================================================
 * МОДУЛЬ 9: ИГРОВАЯ АРЕНА («ОХОТНИК ЗА КОРНЯМИ», «ЧЕТВЁРТЫЙ ЛИШНИЙ», «АЛХИМИК»)
 * ============================================================================
 */

let gameState = {
    currentGame: null, // 'sniper' | 'odd' | 'alchemist'
    score: 0,
    streak: 0,
    lives: 3,
    timeLeft: 60,
    timerId: null,
    roundNum: 0,
    // Sniper specifics
    sniperChars: [],
    sniperTargetIndices: [],
    sniperSelectedIndices: new Set(),
    sniperWordObj: null,
    sniperRootObj: null,
    sniperLocked: false,
    sniperLastCorrect: null,
    // Odd one out specifics
    oddOptions: [],
    oddPickedIdx: -1,
    oddLocked: false,
    // Alchemist specifics
    alchRoot: null,
    alchFoundIds: new Set(),
    alchSlots: { prefix: '', infix1: '', infix2: '', suffix: '' },
    // Snake specifics
    snakeLoopId: null,
    snakeCols: 16,
    snakeRows: 12,
    snakeBody: [],
    snakeDir: { x: -1, y: 0 },
    snakeNextDir: { x: -1, y: 0 },
    snakeTargetWord: null,
    snakeTargetNew: [],    // new morphemes of the task (not in collected words)
    snakeTargetRoot: null,
    snakeNeededPieces: [], // [{ text, type, label, collected }]
    snakeFoodItems: [],    // [{ x, y, text, type, isTarget, targetIdx }]
    snakeWordsBuilt: 0,
    snakeHistory: [],      // [{ root, word }]
    snakeWaitText: '',
    snakeTouchStart: null
};

function stopMiniGameTimer() {
    if (gameState.timerId) {
        clearInterval(gameState.timerId);
        gameState.timerId = null;
    }
    if (typeof stopSnake2 === 'function') stopSnake2();
    if (gameState.snakeLoopId) {
        clearTimeout(gameState.snakeLoopId);
        gameState.snakeLoopId = null;
    }
    document.removeEventListener('keydown', handleSnakeKeydown);
    closeSnakeScreen();
}

function updateGamesLobbyUI() {
    document.getElementById('lobby-coins-count').textContent = state.coins;
    document.getElementById('best-game-sniper').textContent = `Rekord: ${state.gameBestScores.sniper || 0}`;
    document.getElementById('best-game-odd').textContent = `Rekord: ${state.gameBestScores.odd || 0}`;
    document.getElementById('best-game-alchemist').textContent = `Rekord: ${state.gameBestScores.alchemist || 0}`;
    const bestSnake = document.getElementById('best-game-snake');
    if (bestSnake) bestSnake.textContent = `Rekord: ${state.gameBestScores.snake || 0}`;
}

function exitMiniGame() {
    stopMiniGameTimer();
    gameState.currentGame = null;
    document.getElementById('games-lobby').classList.remove('hidden');
    document.getElementById('games-arena').classList.add('hidden');
    document.getElementById('games-gameover').classList.add('hidden');
    updateGamesLobbyUI();
}

function restartCurrentMiniGame() {
    if (gameState.currentGame) {
        startMiniGame(gameState.currentGame);
    }
}

function buyGameExtraTime() {
    if (!gameState.currentGame || gameState.currentGame === 'odd') return;
    if (!spendCoins()) return;
    gameState.timeLeft = Math.min(120, gameState.timeLeft + 15);
    updateGameHUD();
}

function startMiniGame(gameType) {
    stopMiniGameTimer();
    if (gameType === 'snake2') { startSnake2(); return; }
    gameState.currentGame = gameType;
    gameState.score = 0;
    gameState.streak = 0;
    gameState.lives = 3;
    gameState.roundNum = 0;
    gameState.timeLeft = 60;

    document.getElementById('games-lobby').classList.add('hidden');
    document.getElementById('games-gameover').classList.add('hidden');
    document.getElementById('games-arena').classList.remove('hidden');

    const titles = {
        sniper: '1. Wurzeljäger',
        odd: '2. Familie oder Fremder?',
        alchemist: '3. Wort-Alchemist',
        snake: '4. Morphem-Schlange'
    };
    document.getElementById('game-active-title').textContent = titles[gameType] || 'Spiel';
    updateGameHUD();

    const buyTimeBtn = document.getElementById('btn-game-buy-time');

    if (gameType === 'sniper') {
        document.getElementById('game-hud-lives').classList.add('hidden');
        document.getElementById('game-hud-timer-box').classList.remove('hidden');
        if (buyTimeBtn) buyTimeBtn.classList.remove('hidden');
        startCountdownTimer();
        nextSniperRound();
    } else if (gameType === 'odd') {
        document.getElementById('game-hud-lives').classList.remove('hidden');
        document.getElementById('game-hud-timer-box').classList.add('hidden');
        if (buyTimeBtn) buyTimeBtn.classList.add('hidden');
        nextOddRound();
    } else if (gameType === 'alchemist') {
        document.getElementById('game-hud-lives').classList.add('hidden');
        document.getElementById('game-hud-timer-box').classList.remove('hidden');
        if (buyTimeBtn) buyTimeBtn.classList.remove('hidden');
        startCountdownTimer();
        setupAlchemistRoot();
    } else if (gameType === 'snake') {
        document.getElementById('game-hud-lives').classList.remove('hidden');
        document.getElementById('game-hud-timer-box').classList.add('hidden');
        if (buyTimeBtn) buyTimeBtn.classList.add('hidden');
        initSnakeGame();
    }
}

function startCountdownTimer() {
    gameState.timerId = setInterval(() => {
        gameState.timeLeft--;
        updateGameHUD();
        if (gameState.timeLeft <= 0) {
            finishMiniGame();
        }
    }, 1000);
}

function updateGameHUD() {
    document.getElementById('game-hud-score').textContent = gameState.score;
    document.getElementById('game-hud-streak').textContent = `Serie: ${gameState.streak}`;
    document.getElementById('game-hud-timer').textContent = Math.max(0, gameState.timeLeft);
    document.getElementById('game-hud-lives').innerHTML = iconHtml('heartFull').repeat(Math.max(0, gameState.lives)) + iconHtml('heartEmpty').repeat(Math.max(0, 3 - gameState.lives));
}

function finishMiniGame() {
    stopMiniGameTimer();
    const gType = gameState.currentGame;
    // Pelecoin: +3 за первую игру каждого вида в этот день (страница сайта не даст второй раз)
    const earnedCoins = gameState.score > 0 && shoreshEarn(`sh:g:${gType}:${todayKey()}`) ? 3 : 0;

    const prevBest = state.gameBestScores[gType] || 0;
    const isNewRecord = gameState.score > prevBest;
    if (isNewRecord) {
        state.gameBestScores[gType] = gameState.score;
    }
    saveProgress();

    document.getElementById('games-arena').classList.add('hidden');
    document.getElementById('games-gameover').classList.remove('hidden');

    document.getElementById('gameover-title').textContent = isNewRecord ? 'Neuer Rekord!' : 'Tolles Spiel!';
    document.getElementById('gameover-subtitle').textContent = `Schwierigkeitsstufe: ${LEVEL_META[state.level].name}`;
    document.getElementById('gameover-score').textContent = gameState.score;
    document.getElementById('gameover-coins').textContent = `+${earnedCoins} Pelecoin`;
    document.getElementById('gameover-best').textContent = state.gameBestScores[gType];
    // Змейка: какие слова собраны за игру
    let words = document.getElementById('gameover-words');
    if (!words) {
        words = document.createElement('div');
        words.id = 'gameover-words';
        document.getElementById('gameover-best').closest('.my-6').after(words);
    }
    const list = gType === 'snake' ? gameState.snakeHistory : [];
    words.className = list.length ? 'snw-over' : 'hidden';
    words.innerHTML = list.length ? `<p class="snw-label">Gebaute Wörter: ${list.length}</p>${list.map(h => snakeWordCard(h, false)).join('')}` : '';
}

/* ============================================================================
 * ИГРА 1: ОХОТНИК ЗА КОРНЯМИ (ВЫДЕЛИ БУКВЫ КОРНЯ В СЛОВЕ БЕЗ ОГЛАСОВОК)
 * ============================================================================ */
function nextSniperRound() {
    const weightedRoots = getWeightedRootsForCurrentLevel(r => r.id !== 'shmsh');
    const pool = [];
    weightedRoots.forEach(r => {
        r.words.forEach(w => {
            // Исключаем "голые" корни без приставок, вставок и окончаний, чтобы всегда были приманки
            const hasAffix = Boolean(w.prefix || w.infix1 || w.infix2 || w.suffix);
            if (hasAffix && !w.dropped1 && !w.dropped2 && !w.dropped3 && !w.dropped4) {
                pool.push({ root: r, word: w });
            }
        });
    });

    const picked = pool[Math.floor(Math.random() * pool.length)];
    gameState.sniperRootObj = picked.root;
    gameState.sniperWordObj = picked.word;
    gameState.sniperSelectedIndices = new Set();
    gameState.sniperLocked = false;
    gameState.sniperLastCorrect = null;

    const w = picked.word;
    const r = picked.root;
    const chars = Array.from(w.plain);
    const rootIndices = [];

    let cursor = w.prefix.length;
    rootIndices.push(cursor);
    cursor += 1 + w.infix1.length;
    rootIndices.push(cursor);
    cursor += 1;

    if (r.letters.length === 4) {
        rootIndices.push(cursor);
        cursor += 1 + w.infix2.length;
        rootIndices.push(cursor);
    } else {
        cursor += w.infix2.length;
        rootIndices.push(cursor);
    }

    gameState.sniperChars = chars;
    gameState.sniperTargetIndices = rootIndices;

    renderSniperStage();
}

function renderSniperStage() {
    const r = gameState.sniperRootObj;
    const w = gameState.sniperWordObj;
    const needCount = gameState.sniperTargetIndices.length;

    const stage = document.getElementById('game-stage-body');
    stage.innerHTML = `
        <div class="text-center max-w-xl mx-auto">
            <div class="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                Tippe auf die <span class="underline">${needCount} Buchstaben der Wurzel</span> im Wort:
            </div>
            <div class="text-sm font-semibold text-slate-500 mb-5">
                Hinweis zur Bedeutung: „${w.meaning}» (${w.model})
            </div>

            <div dir="rtl" class="snp-row sh-panel rounded-3xl shadow-sm mb-5" style="--n:${gameState.sniperChars.length}">
                ${gameState.sniperChars.map((ch, idx) => {
                    const isSel = gameState.sniperSelectedIndices.has(idx);
                    const isTrueRoot = gameState.sniperTargetIndices.includes(idx);

                    let btnClass = 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100';
                    if (gameState.sniperLocked) {
                        if (isTrueRoot) {
                            btnClass = 'bg-emerald-500 text-slate-950 border-emerald-300 scale-105 shadow-lg';
                        } else if (isSel && !isTrueRoot) {
                            btnClass = 'bg-rose-600 text-white border-rose-400 opacity-90';
                        } else {
                            btnClass = 'bg-slate-100 text-slate-400 border-slate-200';
                        }
                    } else if (isSel) {
                        btnClass = 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow-lg';
                    }

                    return `
                        <button onclick="toggleSniperChar(${idx})"
                                class="snp-ch rounded-2xl hebrew-serif font-black transition transform active:scale-95 flex items-center justify-center border-2 ${btnClass}">
                            ${ch}
                        </button>
                    `;
                }).join('')}
            </div>

            <div class="flex items-center justify-center gap-3">
                <button onclick="speakHebrew('${w.plain}')" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition">
                    ${iconHtml('volume', 'w-4 h-4 inline mr-1')} Wort anhören
                </button>
                <span class="text-xs font-bold text-slate-500">
                    Gewählte Buchstaben: <b class="text-slate-900">${gameState.sniperSelectedIndices.size} / ${needCount}</b>
                </span>
            </div>
        </div>
    `;
}

function toggleSniperChar(idx) {
    if (gameState.sniperLocked) return;
    if (gameState.sniperSelectedIndices.has(idx)) {
        gameState.sniperSelectedIndices.delete(idx);
    } else {
        gameState.sniperSelectedIndices.add(idx);
    }

    const needCount = gameState.sniperTargetIndices.length;
    if (gameState.sniperSelectedIndices.size === needCount) {
        gameState.sniperLocked = true;
        const isExact = gameState.sniperTargetIndices.every(i => gameState.sniperSelectedIndices.has(i));
        gameState.sniperLastCorrect = isExact;
        renderSniperStage();

        if (isExact) {
            gameState.streak++;
            const pts = 10 + Math.min(gameState.streak * 2, 20);
            gameState.score += pts;
            gameState.timeLeft = Math.min(120, gameState.timeLeft + 2);
            updateGameHUD();
            speakHebrew(gameState.sniperWordObj.plain);
            showToast(`Genau! Wurzel ${gameState.sniperRootObj.display} (+${pts} Punkte, +2 Sek.)`, 'success');
            setTimeout(() => {
                if (gameState.currentGame === 'sniper' && gameState.timeLeft > 0) nextSniperRound();
            }, 850);
        } else {
            gameState.streak = 0;
            updateGameHUD();
            showToast(`Daneben! Die richtige Wurzel ist grün markiert: ${gameState.sniperRootObj.display}`, 'error');
            setTimeout(() => {
                if (gameState.currentGame === 'sniper' && gameState.timeLeft > 0) nextSniperRound();
            }, 1450);
        }
    } else {
        renderSniperStage();
    }
}

/* ============================================================================
 * ИГРА 2: СЕМЬЯ ИЛИ ЧУЖАК? (ЧЕТВЁРТЫЙ ЛИШНИЙ)
 * ============================================================================ */
function nextOddRound() {
    gameState.roundNum++;
    if (gameState.roundNum > 10 || gameState.lives <= 0) {
        finishMiniGame();
        return;
    }

    const weightedRoots = getWeightedRootsForCurrentLevel(r => r.words.length >= 3);
    const familyRoot = weightedRoots[Math.floor(Math.random() * weightedRoots.length)];
    const familyWords = [...familyRoot.words].sort(() => Math.random() - 0.5).slice(0, 3);

    const otherRoots = DETAILED_ROOTS.filter(r => r.id !== familyRoot.id);
    const alienRoot = otherRoots[Math.floor(Math.random() * otherRoots.length)];
    const alienWord = alienRoot.words[Math.floor(Math.random() * alienRoot.words.length)];

    const cards = [
        ...familyWords.map(w => ({ word: w, root: familyRoot, isAlien: false })),
        { word: alienWord, root: alienRoot, isAlien: true }
    ].sort(() => Math.random() - 0.5);

    gameState.oddOptions = cards;
    gameState.oddPickedIdx = -1;
    gameState.oddLocked = false;

    renderOddStage();
}

function renderOddStage() {
    const stage = document.getElementById('game-stage-body');
    stage.innerHTML = `
        <div class="text-center max-w-2xl mx-auto">
            <div class="text-xs font-extrabold uppercase tracking-wider text-purple-700 mb-1">
                Runde ${gameState.roundNum} von 10 • Finde das Wort mit einer ANDEREN Wurzel:
            </div>
            <p class="text-xs text-slate-500 mb-5">
                Drei Wörter gehören zu einer Wurzelfamilie, das vierte ist der „Fremdling“. Tippe auf den Fremdling!
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                ${gameState.oddOptions.map((c, idx) => {
                    let cardClass = 'border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-400';
                    let rootReveal = '';
                    if (gameState.oddLocked) {
                        rootReveal = `<span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full ${c.isAlien ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-700'}">Wurzel: ${c.root.display}</span>`;
                        if (c.isAlien) {
                            cardClass = 'border-emerald-500 bg-emerald-50';
                        } else if (idx === gameState.oddPickedIdx) {
                            cardClass = 'border-rose-500 bg-rose-50';
                        } else {
                            cardClass = 'border-slate-200 bg-white opacity-75';
                        }
                    }

                    return `
                        <button onclick="pickOddCard(${idx})"
                                class="p-5 rounded-2xl border-2 transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${cardClass}">
                            <span class="hebrew-serif text-4xl font-black text-slate-900">${c.word.plain}</span>
                            <span class="text-xs font-bold text-slate-600">${c.word.meaning}</span>
                            ${rootReveal}
                        </button>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

function pickOddCard(idx) {
    if (gameState.oddLocked) return;
    gameState.oddLocked = true;
    gameState.oddPickedIdx = idx;
    const picked = gameState.oddOptions[idx];

    renderOddStage();

    if (picked.isAlien) {
        gameState.streak++;
        const pts = 15 + gameState.streak * 3;
        gameState.score += pts;
        updateGameHUD();
        speakHebrew(picked.word.plain);
        showToast(`Richtig! Der Fremdling hat die Wurzel ${picked.root.display} (+${pts} Punkte)`, 'success');
    } else {
        gameState.streak = 0;
        gameState.lives--;
        updateGameHUD();
        showToast(`Falsch! Dieses Wort kommt von der gemeinsamen Wurzel ${picked.root.display}`, 'error');
    }

    setTimeout(() => {
        if (gameState.currentGame === 'odd') {
            if (gameState.lives <= 0) finishMiniGame();
            else nextOddRound();
        }
    }, 1300);
}

/* ============================================================================
 * ИГРА 3: СЛОВЕСНЫЙ АЛХИМИК (БЛИЦ-СБОРКА ГНЕЗДА НА ВРЕМЯ)
 * ============================================================================ */
function setupAlchemistRoot(isSkip = false) {
    if (isSkip && gameState.alchFoundIds.size < 2) {
        gameState.timeLeft = Math.max(1, gameState.timeLeft - 5);
        updateGameHUD();
        showToast('⏱ -5 Sekunden für vorzeitigen Wurzelwechsel (bau 2 Wörter für einen kostenlosen Wechsel)', 'info');
    }

    const weightedPool = getWeightedRootsForCurrentLevel(r => r.words.length >= 4 && !r.words.some(w => w.dropped1 || w.dropped2 || w.dropped3));
    const candidates = weightedPool.filter(r => !gameState.alchRoot || r.id !== gameState.alchRoot.id);
    const chosen = (candidates.length > 0 ? candidates : weightedPool)[Math.floor(Math.random() * (candidates.length || weightedPool.length))];

    gameState.alchRoot = chosen;
    gameState.alchFoundIds = new Set();
    gameState.alchSlots = { prefix: '', infix1: '', infix2: '', suffix: '' };
    renderAlchemistStage();
}

function renderAlchemistStage() {
    const r = gameState.alchRoot;
    const s = gameState.alchSlots;
    const [r1, r2, r3, r4] = r.letters;
    const isQuad = Boolean(r4);

    // Слово — одной строкой справа налево: приставка, буквы корня со слотами вставок между ними, окончание
    const slot = (name, kind) => s[name]
        ? `<button onclick="alchClearSlot('${name}')" class="alc-slot alc-${kind} on" title="Entfernen">${s[name]}</button>`
        : `<span class="alc-slot alc-${kind}" aria-hidden="true"></span>`;
    const letter = l => `<span class="alc-letter">${l}</span>`;
    const row = isQuad
        ? [slot('prefix', 'pre'), letter(r1), slot('infix1', 'ins'), letter(r2), letter(r3), slot('infix2', 'ins'), letter(r4), slot('suffix', 'suf')]
        : [slot('prefix', 'pre'), letter(r1), slot('infix1', 'ins'), letter(r2), slot('infix2', 'ins'), letter(r3), slot('suffix', 'suf')];

    const plainPreview = s.prefix + r1 + s.infix1 + r2 + (isQuad ? r3 + s.infix2 + r4 : s.infix2 + r3) + s.suffix;
    const coloredPreview = isQuad
        ? `<span class="alc-c-pre">${s.prefix}</span>${r1}<span class="alc-c-ins">${s.infix1}</span>${r2}${r3}<span class="alc-c-ins">${s.infix2}</span>${r4}<span class="alc-c-suf">${s.suffix}</span>`
        : `<span class="alc-c-pre">${s.prefix}</span>${r1}<span class="alc-c-ins">${s.infix1}</span>${r2}<span class="alc-c-ins">${s.infix2}</span>${r3}<span class="alc-c-suf">${s.suffix}</span>`;
    const freeSkipReady = gameState.alchFoundIds.size >= 2;

    const chip = (name, kind, val, hint) => `<button onclick="alchSetMorph('${name}','${val}')" class="alc-chip alc-${kind}${s[name] === val ? ' on' : ''}"><span class="alc-chip-he">${val}</span>${hint ? `<small>${hint}</small>` : ''}</button>`;
    const insChips = name => chip(name, 'ins', 'ו', '') + chip(name, 'ins', 'י', '');

    const stage = document.getElementById('game-stage-body');
    stage.innerHTML = `
        <div class="alc">
            <div class="alc-head">
                <div class="alc-meaning">
                    <small>Wurzel · Stufe ${r.level}</small>
                    <b>${r.meaning}</b>
                </div>
                <div class="alc-count" title="Gebaute Wörter">${gameState.alchFoundIds.size} / ${r.words.length}</div>
                <button onclick="setupAlchemistRoot(true)" class="alc-skip">${freeSkipReady ? 'Nächste Wurzel ↻' : 'Wechseln (-5 s) ↻'}</button>
            </div>

            <div class="alc-board">
                <div class="alc-row" dir="rtl">${row.join('')}</div>
                <div class="alc-legend"><i class="alc-pre"></i>Vorsilbe <i class="alc-ins"></i>Einschub <i class="alc-suf"></i>Endung</div>
                <div class="alc-word">
                    <span dir="rtl">${coloredPreview}</span>
                    <button onclick="speakHebrew('${plainPreview}')" title="Zusammengesetztes Wort anhören" class="alc-say">${iconHtml('volume', 'w-5 h-5')}</button>
                </div>
            </div>

            <div class="alc-tabs" role="tablist">
                <button onclick="alcGo(0)" class="alc-tab alc-pre" role="tab">Vorsilbe</button>
                <button onclick="alcGo(1)" class="alc-tab alc-ins" role="tab">Einfügung</button>
                <button onclick="alcGo(2)" class="alc-tab alc-suf" role="tab">Endung</button>
            </div>
            <div class="alc-pal" id="alc-pal">
                <section class="alc-sec alc-pre">
                    <h4>an den Wortanfang</h4>
                    <div class="alc-chips" dir="rtl">${PALETTE_PREFIXES.map(m => chip('prefix', 'pre', m.val, m.hint)).join('')}</div>
                </section>
                <section class="alc-sec alc-ins">
                    <h4>zwischen die Wurzelbuchstaben</h4>
                    <div class="alc-ins-row"><span>nach dem 1. Buchstaben</span><div class="alc-chips" dir="rtl">${insChips('infix1')}</div></div>
                    <div class="alc-ins-row"><span>${isQuad ? 'nach dem 3. Buchstaben' : 'nach dem 2. Buchstaben'}</span><div class="alc-chips" dir="rtl">${insChips('infix2')}</div></div>
                </section>
                <section class="alc-sec alc-suf">
                    <h4>ans Wortende</h4>
                    <div class="alc-chips" dir="rtl">${PALETTE_SUFFIXES.map(m => chip('suffix', 'suf', m.val, m.hint)).join('')}</div>
                </section>
            </div>

            <div class="alc-actions">
                <button onclick="alchResetSlots()" class="alc-clear">Leeren</button>
                <button onclick="alchSubmitWord()" class="alc-go">${iconHtml('flask', 'w-5 h-5')} Wort schmelzen!</button>
            </div>

            <div class="alc-found">
                ${r.words.map(w => {
                    const done = gameState.alchFoundIds.has(w.id);
                    return done
                        ? `<button onclick="speakHebrew('${w.plain}')" class="alc-w done"><span class="hebrew-font">${w.plain}</span> ${w.meaning}</button>`
                        : `<span class="alc-w">${w.meaning}</span>`;
                }).join('')}
            </div>
        </div>
    `;    alcBindPal();
}

/* Палитры — три страницы со свайпом вбок (владелец, 16.12.2026: «не листать, а свайпом влево-вправо»); страница помнится между нажатиями */
function alcBindPal() {
    const pal = document.getElementById('alc-pal');
    if (!pal) return;
    const page = gameState.alcPage || 0;
    pal.scrollLeft = page * pal.clientWidth;
    alcMarkTab(page);
    let t = null;
    pal.addEventListener('scroll', () => {
        clearTimeout(t);
        t = setTimeout(() => {
            const p = Math.round(pal.scrollLeft / Math.max(1, pal.clientWidth));
            gameState.alcPage = Math.max(0, Math.min(2, p));
            alcMarkTab(gameState.alcPage);
        }, 60);
    }, { passive: true });
}

function alcMarkTab(page) {
    document.querySelectorAll('.alc-tab').forEach((b, i) => {
        b.classList.toggle('on', i === page);
        b.setAttribute('aria-selected', i === page ? 'true' : 'false');
    });
}

function alcGo(page) {
    gameState.alcPage = page;
    const pal = document.getElementById('alc-pal');
    if (pal) pal.scrollTo({ left: page * pal.clientWidth, behavior: 'smooth' });
    alcMarkTab(page);
}

function alchSetMorph(slot, val) {
    gameState.alchSlots[slot] = (gameState.alchSlots[slot] === val) ? '' : val;
    renderAlchemistStage();
}

function alchClearSlot(slot) {
    gameState.alchSlots[slot] = '';
    renderAlchemistStage();
}

function alchResetSlots() {
    gameState.alchSlots = { prefix: '', infix1: '', infix2: '', suffix: '' };
    renderAlchemistStage();
}

function alchSubmitWord() {
    const r = gameState.alchRoot;
    const s = gameState.alchSlots;
    const match = r.words.find(w =>
        w.prefix === s.prefix &&
        w.infix1 === s.infix1 &&
        w.infix2 === s.infix2 &&
        w.suffix === s.suffix
    );

    if (!match) {
        gameState.streak = 0;
        updateGameHUD();
        showToast('So ein Wort gibt es in dieser Familie nicht! Versuch eine andere Kombination.', 'error');
        return;
    }

    if (gameState.alchFoundIds.has(match.id)) {
        showToast(`Das Wort «${match.plain}“ wurde schon geschmolzen! Bau ein anderes Wort dieser Wurzel.`, 'info');
        return;
    }

    gameState.alchFoundIds.add(match.id);
    gameState.streak++;
    const pts = 20 + gameState.streak * 5;
    gameState.score += pts;
    gameState.timeLeft = Math.min(120, gameState.timeLeft + 5);
    gameState.alchSlots = { prefix: '', infix1: '', infix2: '', suffix: '' };
    updateGameHUD();
    speakHebrew(match.plain);
    showToast(`+${pts} Punkte und +5 Sek.! Gebaut: ${match.plain} — ${match.meaning}`, 'success');

    if (gameState.alchFoundIds.size === r.words.length) {
        showToast(`Familie ${r.display} vollständig gebaut! Neue Wurzel!`, 'success');
        setupAlchemistRoot(false);
    } else {
        renderAlchemistStage();
    }
}

/* ============================================================================
 * ИГРА 4: МОРФЕМНАЯ ЗМЕЙКА (СЪЕДАЙ ЧАСТИ СЛОВА, ОБЪЕЗЖАЙ ЛОВУШКИ)
 * ============================================================================ */
/* Змейка — на весь экран (владелец, 16.12.2026: «чёрная, ничего не видно, слишком быстро с самого начала, всё мелкое,
 * нужно переходить в полноэкранный режим»): своё окно поверх приложения, страница сайта разворачивает iframe на весь экран
 * ({shoresh: 'full'}); светлое поле, клетка — по свободному месту (не меньше ~36 px); змейка стоит, пока игрок не выберет
 * направление, ползёт медленно (SNAKE_SLOW) и ускоряется с каждым собранным словом до SNAKE_FAST. */
const SNAKE_SLOW = 520;
const SNAKE_FAST = 220;
const SNAKE_STEP = 35;

function snakeDelay() {
    return Math.max(SNAKE_FAST, SNAKE_SLOW - gameState.snakeWordsBuilt * SNAKE_STEP - (state.level - 1) * 10);
}

function snakeFull(on) {
    // клавиши — этому окну: змейка могла открыться со страницы сайта, без нажатия внутри приложения
    if (on) window.focus();
    try { if (window.parent !== window) window.parent.postMessage({ shoresh: 'full', on }, location.origin); } catch (e) {}
    if (on) snakeRealFull();
    else snakeLeaveFull();
}

/* На весь экран по-настоящему — без адреса и кнопок браузера (владелец, 01.01.2027: «игра змейка на весь экран: только поле и элементы
 * управления, элементы слов»). Только телефон и планшет; браузер разрешает это лишь после нажатия, поэтому пробуем сразу и, если не
 * вышло, при первом касании. Игрок сам вышел из полного экрана — второй раз за игру не просим. iPhone так не умеет — остаётся окно сайта. */
let snakeFullDoc = null;
function snakeRealFull() {
    if (snakeFullDoc || !matchMedia('(pointer: coarse)').matches) return;
    let doc = document;
    try { if (window.parent !== window) doc = window.parent.document; } catch (e) {}
    if (!doc.documentElement.requestFullscreen || doc.fullscreenElement) return;
    const ask = () => {
        if (snakeFullDoc || !document.documentElement.classList.contains('snk-on')) return;
        doc.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => {
            // пока браузер отвечал, игру закрыли
            if (!document.documentElement.classList.contains('snk-on')) { doc.exitFullscreen().catch(() => {}); return; }
            snakeFullDoc = doc;
            document.removeEventListener('touchend', ask);
        }).catch(() => {});
    };
    document.addEventListener('touchend', ask, { passive: true });
    snakeRealFull.off = () => document.removeEventListener('touchend', ask);
    ask();
}
function snakeLeaveFull() {
    if (snakeRealFull.off) snakeRealFull.off();
    const doc = snakeFullDoc;
    snakeFullDoc = null;
    if (doc && doc.fullscreenElement) doc.exitFullscreen().catch(() => {});
}

function closeSnakeScreen() {
    const el = document.getElementById('snake-screen');
    if (!el) return;
    el.remove();
    document.documentElement.classList.remove('snk-on');
    window.removeEventListener('resize', resizeSnakeBoard);
    document.removeEventListener('visibilitychange', snakeVisibility);
    clearTimeout(gameState.snakeMsgId);
    snakeFull(false);
}

function initSnakeGame() {
    gameState.snakeWordsBuilt = 0;
    gameState.snakeHistory = [];
    gameState.lives = 3;
    gameState.score = 0;
    gameState.streak = 0;
    gameState.snakeStarted = false;
    gameState.snakePaused = false;
    updateGameHUD();

    openSnakeScreen();
    // Сначала задание и части слова (они занимают место над полем), потом — размер клетки по тому, что осталось
    gameState.snakeCols = 9; gameState.snakeRows = 9;
    gameState.snakeBody = [{ x: 4, y: 4, label: 'שׁ', type: 'head' }, { x: 5, y: 4, label: '·', type: 'tail' }];
    gameState.snakeEaten = [];
    gameState.snakeDir = { x: -1, y: 0 };
    gameState.snakeNextDir = { x: -1, y: 0 };
    setupSnakeWordTarget(true);
    layoutSnakeBoard();
    document.addEventListener('keydown', handleSnakeKeydown);
}

/** Поле — во всё свободное место, прямоугольное (владелец, 17.12.2026, 01.01.2027): по короткой стороне ~11 клеток (28–64 px), по длинной — сколько влезет */
function snakeGrid(w, h) {
    const cell = Math.max(28, Math.min(64, Math.floor(Math.min(w, h) / 11)));
    return { cols: Math.max(8, Math.min(40, Math.floor(w / cell))), rows: Math.max(8, Math.min(40, Math.floor(h / cell))) };
}

/** Раскладка поля до первого хода: змейка в середине, части — заново */
function layoutSnakeBoard() {
    const area = document.getElementById('snake-board');
    const { cols, rows } = snakeGrid(area.clientWidth, area.clientHeight);
    gameState.snakeCols = cols; gameState.snakeRows = rows;
    gameState.snakeBase = { cols, rows };
    const cx = Math.floor(cols / 2), cy = Math.floor(rows / 2);
    gameState.snakeBody = [
        { x: cx, y: cy, label: 'שׁ', type: 'head' },
        { x: cx + 1, y: cy, label: '·', type: 'tail' }
    ];
    spawnSnakeMorphemes();
    fitSnakeBoard();
}

/** Экран изменился: игра ещё не началась — поле раскладывается заново, иначе к нему добавляются клетки там, где есть место */
function resizeSnakeBoard() {
    const area = document.getElementById('snake-board');
    if (!area) return;
    if (!gameState.snakeStarted && !gameState.snakeHistory.length && !gameState.snakeEaten.length) return layoutSnakeBoard();
    const grown = snakeGrow(area, gameState.snakeCols, gameState.snakeRows, gameState.snakeBase);
    gameState.snakeCols = grown.cols; gameState.snakeRows = grown.rows;
    fitSnakeBoard();
}

/** …но не больше чем на пятую часть от начального: вернулся прежний экран — клетки не мельчают */
function snakeGrow(area, cols, rows, base) {
    const w = area.clientWidth, h = area.clientHeight;
    const cell = Math.floor(Math.min(w / cols, h / rows));
    if (cell < 26) return { cols, rows };
    return { cols: Math.max(cols, Math.min(Math.ceil(base.cols * 1.2), Math.floor(w / cell))), rows: Math.max(rows, Math.min(Math.ceil(base.rows * 1.2), Math.floor(h / cell))) };
}

function snakeLoop() {
    gameState.snakeLoopId = setTimeout(() => {
        gameState.snakeLoopId = null;
        if (gameState.currentGame !== 'snake' || gameState.snakePaused) return;
        tickSnakeGame();
        if (gameState.currentGame === 'snake' && gameState.snakeStarted && !gameState.snakePaused) snakeLoop();
    }, snakeDelay());
}

/** ✕ на карточке собранного слова: карточка уходит, змейка ждёт стрелку (владелец, 17.12.2026: «провести пальцем не помогает») */
function closeSnakeCard() {
    const wait = document.getElementById('snake-wait');
    if (!wait) return;
    wait.className = 'snk-wait';
    wait.textContent = 'Drück einen Pfeil oder wisch — die Schlange kriecht los';
}

function startSnakeIfWaiting() {
    if (gameState.snakeStarted) return;
    gameState.snakeStarted = true;
    const hint = document.getElementById('snake-wait');
    if (hint) hint.remove();
    snakeLoop();
}

/* Пауза — она же «Собранные слова» (владелец, 17.12.2026: «всплывающие окна закрывают кнопки управления; не видно предыдущего
 * собранного слова — в выпадающем меню и во время паузы»): окно внутри поля, кнопки управления не закрывает. */
function toggleSnakePause(force) {
    const on = typeof force === 'boolean' ? force : !gameState.snakePaused;
    if (on === gameState.snakePaused) return;
    gameState.snakePaused = on;
    document.querySelectorAll('#snake-pause, #snake-pause-pad').forEach(btn => {
        btn.textContent = on ? '▶' : '❚❚'; btn.title = on ? 'Weiter' : 'Pause'; btn.setAttribute('aria-label', btn.title);
    });
    const board = document.getElementById('snake-board');
    if (board) board.classList.toggle('paused', on);
    const panel = document.getElementById('snake-words');
    if (on) renderSnakeWords();
    if (panel) panel.hidden = !on;
    if (!on && gameState.snakeStarted && !gameState.snakeLoopId) snakeLoop();
}

/** Слово по частям цветом: приставка, буквы корня, вставки, окончание */
function snakeWordHtml(w) {
    const n = w.nikkudParts;
    if (!n) return `<span class="snw-r">${w.plain}</span>`;
    const part = (t, c) => t ? `<span class="snw-${c}">${t}</span>` : '';
    return part(n.p, 'p') + part(n.r1, 'r') + part(n.i1, 'i') + part(n.r2, 'r') + part(n.i2, 'i') + part(n.r3, 'r') + part(n.r4, 'r') + part(n.s, 's');
}

function snakeWordCard(h, big) {
    const w = h.word;
    return `<div class="snw-card${big ? ' big' : ''}">
        <button onclick="speakHebrew('${w.plain}')" class="snw-say" title="Anhören" aria-label="Anhören">${iconHtml('volume', 'w-5 h-5')}</button>
        <div class="snw-main">
            <span class="snw-he" dir="rtl" lang="he">${snakeWordHtml(w)}</span>
            <span class="snw-tr">${w.translit || ''}</span>
            <span class="snw-mean">${w.meaning}</span>
            <small>Wurzel ${h.root.display || h.root.letters.join('-')}</small>
            ${h.isNew ? '<small class="snw-new">✓ neues Wort — in der Sammlung der Wurzel</small>' : ''}
        </div>
    </div>`;
}

function renderSnakeWords() {
    const panel = document.getElementById('snake-words');
    if (!panel) return;
    const list = gameState.snakeHistory;
    const last = list[list.length - 1];
    panel.innerHTML = `
        <div class="snw-head"><b>Pause</b><span class="snk-lives" aria-label="Leben">${snakeHearts()}</span><span>Punkte: <b>${gameState.score}</b></span></div>
        <p class="snw-label">Gebaute Wörter: ${list.length}</p>
        ${last ? `<p class="snw-label">Letztes Wort</p>${snakeWordCard(last, true)}`
               : '<p class="snw-empty">Noch kein Wort. Sammle alle Teile des Wortes aus der Aufgabe, dann erscheint es hier.</p>'}
        ${list.length > 1 ? `<details class="snw-all"><summary>Alle gebauten Wörter ▾</summary>
            ${list.slice(0, -1).reverse().map(h => snakeWordCard(h, false)).join('')}</details>` : ''}
        <div class="snw-legend"><span class="snw-p">Vorsilbe</span><span class="snw-r">Wurzel</span><span class="snw-i">Einschub</span><span class="snw-s">Endung</span></div>
        <div class="snw-foot">
            <button onclick="exitMiniGame()" class="snk-exit">← Beenden</button>
            <button onclick="shoreshShare()" class="snk-share" title="Teilen" aria-label="Teilen">📤</button>
            <button onclick="toggleSnakePause(false)" class="snw-go">▶ Weiter</button>
        </div>`;
}

function snakeHearts() {
    return '♥'.repeat(Math.max(0, gameState.lives)) + '♡'.repeat(Math.max(0, 3 - gameState.lives));
}

/** Сообщение игры: на экране — только об ошибке (коротко поверх поля, с оставшимися жизнями), остальное — для читающих с экрана */
function snakeSay(text, type = 'info') {
    const el = document.getElementById('snake-msg');
    if (!el) return;
    el.className = `snk-msg ${type}`;
    el.textContent = type === 'error' ? `${text} ${snakeHearts()}` : text;
    clearTimeout(gameState.snakeMsgId);
    gameState.snakeMsgId = setTimeout(() => { el.textContent = ''; el.className = 'snk-msg'; }, 2800);
}

function snakeVisibility() {
    if (document.hidden && gameState.currentGame === 'snake' && gameState.snakeStarted) toggleSnakePause(true);
}

function openSnakeScreen() {
    closeSnakeScreen();
    const el = document.createElement('div');
    el.id = 'snake-screen';
    el.className = 'snk';
    el.innerHTML = `
        <div class="snk-word">
            <div id="snake-task" class="snk-task"></div>
            <div id="snake-checklist" class="snk-list" dir="rtl"></div>
            <button id="snake-pause" onclick="toggleSnakePause()" class="snk-pause" title="Pause" aria-label="Pause">❚❚</button>
        </div>
        <div id="snake-board" class="snk-board">
            <canvas id="snake-canvas"></canvas>
            <div id="snake-msg" class="snk-msg" role="status" aria-live="polite"></div>
            <div id="snake-words" class="snk-words" hidden></div>
            <div id="snake-wait" class="snk-wait">Drück einen Pfeil oder wisch — die Schlange kriecht los</div>
        </div>
        <div class="snk-pad">
            <button onclick="setSnakeDirection(-1, 0)" class="snk-key l" aria-label="Links">◀</button>
            <button onclick="setSnakeDirection(0, -1)" class="snk-key u" aria-label="Hoch">▲</button>
            <button onclick="setSnakeDirection(0, 1)" class="snk-key d" aria-label="Runter">▼</button>
            <button onclick="setSnakeDirection(1, 0)" class="snk-key r" aria-label="Rechts">▶</button>
            <button id="snake-pause-pad" onclick="toggleSnakePause()" class="snk-key p" title="Pause" aria-label="Pause">❚❚</button>
        </div>
    `;
    document.body.appendChild(el);
    document.documentElement.classList.add('snk-on');
    snakeFull(true);

    // Свайп — по всему полю
    const board = el.querySelector('#snake-board');
    const inPanel = (e) => e.target.closest && e.target.closest('#snake-words, .snk-wait-x, .snk-wait button');
    board.addEventListener('touchstart', (e) => {
        if (inPanel(e)) { gameState.snakeTouchStart = null; return; }
        if (e.touches.length > 0) gameState.snakeTouchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    board.addEventListener('touchend', (e) => {
        if (!gameState.snakeTouchStart || e.changedTouches.length === 0) return;
        const dx = e.changedTouches[0].clientX - gameState.snakeTouchStart.x;
        const dy = e.changedTouches[0].clientY - gameState.snakeTouchStart.y;
        gameState.snakeTouchStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) setSnakeDirection(dx > 0 ? 1 : -1, 0);
        else setSnakeDirection(0, dy > 0 ? 1 : -1);
    }, { passive: true });
    board.addEventListener('touchmove', (e) => { if (!inPanel(e)) e.preventDefault(); }, { passive: false });
    window.addEventListener('resize', resizeSnakeBoard);
    document.addEventListener('visibilitychange', snakeVisibility);
}

/** canvas — по размеру поля, чётко на любом экране (devicePixelRatio) */
function fitSnakeBoard() {
    const board = document.getElementById('snake-board');
    const canvas = document.getElementById('snake-canvas');
    if (!board || !canvas) return;
    const cell = Math.floor(Math.min(board.clientWidth / gameState.snakeCols, board.clientHeight / gameState.snakeRows));
    const w = cell * gameState.snakeCols, h = cell * gameState.snakeRows;
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gameState.snakeCell = cell;
    drawSnakeCanvas();
}

/* Змейка учит тому, чего игрок ещё не знает (владелец, 17.12.2026: «запоминать сыгранные слова, передавать в Шорашим, чтобы не
 * повторялось, и предлагать следующие морфемы»): собранное слово уходит в коллекцию корня (state.collectedByRoot — та же, что в
 * конструкторе), а задание — сначала слово с морфемой, которой нет ни в одном собранном слове, потом просто не собранное. */
function snakeAffixes(w) {
    const out = [];
    if (w.prefix) out.push('p:' + w.prefix);
    if (w.infix1) out.push('i:' + w.infix1);
    if (w.infix2) out.push('i:' + w.infix2);
    if (w.suffix) out.push('s:' + w.suffix);
    return out;
}

function snakeKnown() {
    const words = new Set(), morphs = new Set();
    DETAILED_ROOTS.forEach(r => {
        const got = state.collectedByRoot[r.id];
        if (!Array.isArray(got)) return;
        r.words.forEach(w => {
            if (!got.includes(w.id)) return;
            words.add(r.id + ':' + w.id);
            snakeAffixes(w).forEach(m => morphs.add(m));
        });
    });
    return { words, morphs };
}

function snakePool(roots) {
    const pool = [];
    roots.forEach(r => {
        r.words.forEach(w => {
            const hasAffix = Boolean(w.prefix || w.infix1 || w.infix2 || w.suffix);
            if (hasAffix && !w.dropped1 && !w.dropped2 && !w.dropped3 && !w.dropped4) pool.push({ root: r, word: w });
        });
    });
    return pool;
}

function pickSnakeWord() {
    const known = snakeKnown();
    const played = new Set(gameState.snakeHistory.map(h => h.root.id + ':' + h.word.id));
    const key = x => x.root.id + ':' + x.word.id;
    const fresh = x => !known.words.has(key(x)) && !played.has(key(x));
    const newMorph = x => snakeAffixes(x.word).some(m => !known.morphs.has(m));
    const any = list => list.length ? list[Math.floor(Math.random() * list.length)] : null;
    const notShmsh = r => r.id !== 'shmsh';
    const here = snakePool(getWeightedRootsForCurrentLevel(notShmsh));
    const next = snakePool(DETAILED_ROOTS.filter(r => notShmsh(r) && r.level === state.level + 1));
    const lower = snakePool(DETAILED_ROOTS.filter(r => notShmsh(r) && r.level <= state.level));
    const pick =
        any(here.filter(x => fresh(x) && newMorph(x))) ||
        any(here.filter(fresh)) ||
        any(lower.filter(fresh)) ||
        any(next.filter(x => fresh(x) && newMorph(x))) ||
        any(next.filter(fresh)) ||
        any(here.filter(x => !played.has(key(x)))) ||
        any(here);
    return { ...pick, isNew: !known.words.has(key(pick)), newMorphs: snakeAffixes(pick.word).filter(m => !known.morphs.has(m)) };
}

/** Собранное слово — в коллекцию корня Шореш-Лаба; true, если его там ещё не было */
function snakeRemember(root, word) {
    const set = getCollectedSetForRoot(root);
    const isNew = !set.has(word.id);
    set.add(word.id);
    state.collectedByRoot[root.id] = Array.from(set);
    saveProgress();
    return isNew;
}

function setupSnakeWordTarget(isFirst = false) {
    const picked = pickSnakeWord();
    gameState.snakeTargetRoot = picked.root;
    gameState.snakeTargetWord = picked.word;
    gameState.snakeTargetNew = picked.newMorphs;

    // Разбиваем слово на съедобные морфемы-детали
    const pieces = [];
    if (picked.word.prefix) {
        pieces.push({ text: picked.word.prefix, type: 'prefix', role: 'Vorsilbe', collected: false, fresh: picked.newMorphs.includes('p:' + picked.word.prefix) });
    }
    pieces.push({ text: picked.root.letters.join(''), type: 'root', role: 'Die Wurzel', collected: false });
    if (picked.word.infix1) {
        pieces.push({ text: picked.word.infix1, type: 'infix', role: 'Infix 1', collected: false, fresh: picked.newMorphs.includes('i:' + picked.word.infix1) });
    }
    if (picked.word.infix2) {
        pieces.push({ text: picked.word.infix2, type: 'infix', role: 'Infix 2', collected: false, fresh: picked.newMorphs.includes('i:' + picked.word.infix2) });
    }
    if (picked.word.suffix) {
        pieces.push({ text: picked.word.suffix, type: 'suffix', role: 'Endung', collected: false, fresh: picked.newMorphs.includes('s:' + picked.word.suffix) });
    }

    gameState.snakeNeededPieces = pieces;

    // Змейка не сжимается на новом слове: каждая съеденная часть остаётся в ней (владелец, 17.12.2026: «змейка при съедании должна увеличиваться»)

    spawnSnakeMorphemes();
    renderSnakeUI();
}

function spawnSnakeMorphemes() {
    const items = [];
    const occupied = new Set(gameState.snakeBody.map(s => `${s.x},${s.y}`));
    // Не ближе 3 клеток к голове (с учётом перехода через край): иначе первый же шаг «съедал» часть слова незаметно —
    // владелец, 17.12.2026: «нужно было съесть приставку, а этого не было»
    const head = gameState.snakeBody[0] || { x: 0, y: 0 };
    const near = (x, y) => {
        const dx = Math.abs(x - head.x), dy = Math.abs(y - head.y);
        return Math.min(dx, gameState.snakeCols - dx) + Math.min(dy, gameState.snakeRows - dy) < 3;
    };

    function getFreeCell() {
        for (let tries = 0; tries < 400; tries++) {
            const x = Math.floor(Math.random() * gameState.snakeCols);
            const y = Math.floor(Math.random() * gameState.snakeRows);
            const key = `${x},${y}`;
            if (!occupied.has(key) && (tries > 300 || !near(x, y))) {
                occupied.add(key);
                return { x, y };
            }
        }
        return { x: 1, y: 1 };
    }

    // 1. Размещаем все ещё не съеденные целевые части слова
    gameState.snakeNeededPieces.forEach((piece, idx) => {
        if (!piece.collected) {
            const pos = getFreeCell();
            items.push({
                x: pos.x,
                y: pos.y,
                text: piece.text,
                type: piece.type,
                isTarget: true,
                targetIdx: idx
            });
        }
    });

    // 2. Добавляем 3-4 ложные морфемы-ловушки (которых нет в целевом слове)
    const decoyCandidates = [
        { text: 'מ', type: 'prefix' },
        { text: 'ל', type: 'prefix' },
        { text: 'הת', type: 'prefix' },
        { text: 'ת', type: 'prefix' },
        { text: 'נ', type: 'prefix' },
        { text: 'ו', type: 'infix' },
        { text: 'י', type: 'infix' },
        { text: 'ות', type: 'suffix' },
        { text: 'ים', type: 'suffix' },
        { text: 'ה', type: 'suffix' },
        { text: 'ון', type: 'suffix' },
        { text: 'ית', type: 'suffix' },
        { text: 'גדל', type: 'root' },
        { text: 'הלך', type: 'root' },
        { text: 'דבר', type: 'root' }
    ];

    const usedTexts = new Set(gameState.snakeNeededPieces.map(p => p.text));
    const filteredDecoys = decoyCandidates.filter(d => !usedTexts.has(d.text)).sort(() => Math.random() - 0.5);
    const decoyCount = Math.min(4, 2 + state.level);

    for (let i = 0; i < decoyCount && i < filteredDecoys.length; i++) {
        const pos = getFreeCell();
        items.push({
            x: pos.x,
            y: pos.y,
            text: filteredDecoys[i].text,
            type: filteredDecoys[i].type,
            isTarget: false,
            targetIdx: -1
        });
    }

    gameState.snakeFoodItems = items;
}

function handleSnakeKeydown(e) {
    if (gameState.currentGame !== 'snake') return;
    const k = e.key;
    const dirs = {
        ArrowUp: [0, -1], w: [0, -1], W: [0, -1], 'ц': [0, -1], 'Ц': [0, -1],
        ArrowDown: [0, 1], s: [0, 1], S: [0, 1], 'ы': [0, 1], 'Ы': [0, 1],
        ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], 'ф': [-1, 0], 'Ф': [-1, 0],
        ArrowRight: [1, 0], d: [1, 0], D: [1, 0], 'в': [1, 0], 'В': [1, 0]
    };
    if (k === ' ' || k === 'p' || k === 'P') { e.preventDefault(); toggleSnakePause(); return; }
    if (k === 'Escape') { exitMiniGame(); return; }
    if (k === 'Enter' && gameState.snakePaused) { e.preventDefault(); toggleSnakePause(false); return; }
    const d = dirs[k];
    if (!d) return;
    e.preventDefault();
    setSnakeDirection(d[0], d[1]);
}

function setSnakeDirection(dx, dy) {
    if (gameState.currentGame !== 'snake') return;
    if (gameState.snakePaused) toggleSnakePause(false);
    const d = gameState.snakeDir;
    // запрет разворота на 180 градусов
    if (gameState.snakeStarted && dx === -d.x && dy === -d.y) return;
    gameState.snakeNextDir = { x: dx, y: dy };
    if (!gameState.snakeStarted) {
        // первый ход в сторону хвоста: короткая змейка — хвост переносится за голову, длинная — разворачивается (голова там, где был хвост)
        if (dx === -d.x && dy === -d.y) {
            const body = gameState.snakeBody;
            const head = body[0];
            if (body.length <= 2) {
                gameState.snakeBody = [head, { x: (head.x - dx + gameState.snakeCols) % gameState.snakeCols, y: (head.y - dy + gameState.snakeRows) % gameState.snakeRows, label: '·', type: 'tail' }];
            } else {
                const pos = body.map(b => ({ x: b.x, y: b.y })).reverse();
                gameState.snakeBody = body.map((b, i) => ({ ...b, x: pos[i].x, y: pos[i].y }));
                const a = pos[0], b2 = pos[1];
                const ddx = ((a.x - b2.x + gameState.snakeCols + 1) % gameState.snakeCols) - 1;
                const ddy = ((a.y - b2.y + gameState.snakeRows + 1) % gameState.snakeRows) - 1;
                // выбранное направление ведёт в тело — тогда туда, куда смотрит новая голова
                if ((ddx || ddy) && dx === -ddx && dy === -ddy) { dx = ddx; dy = ddy; gameState.snakeNextDir = { x: dx, y: dy }; }
            }
        }
        gameState.snakeDir = { x: dx, y: dy };
        startSnakeIfWaiting();
    }
}

function tickSnakeGame() {
    if (gameState.currentGame !== 'snake') return;

    gameState.snakeDir = { ...gameState.snakeNextDir };
    const head = gameState.snakeBody[0];

    // Тороидальное поле (проход сквозь стены с противоположной стороны — дружелюбнее для обучения!)
    const nextX = (head.x + gameState.snakeDir.x + gameState.snakeCols) % gameState.snakeCols;
    const nextY = (head.y + gameState.snakeDir.y + gameState.snakeRows) % gameState.snakeRows;

    // Проверка столкновения с собственным хвостом (кроме самого кончика, который уйдёт)
    const hitSelf = gameState.snakeBody.slice(0, -1).some(seg => seg.x === nextX && seg.y === nextY);
    if (hitSelf) {
        gameState.lives--;
        gameState.streak = 0;
        updateGameHUD();
        if (gameState.lives <= 0) {
            finishMiniGame();
            return;
        }
        snakeSay('Zusammenstoß mit dem Schwanz! −1 Leben. Wähle eine Richtung, dann kriecht die Schlange weiter.', 'error');
        gameState.snakeEaten = [];
        // Сбрасываем змейку в центр — и ждём, пока игрок снова выберет направление
        const cx = Math.floor(gameState.snakeCols / 2), cy = Math.floor(gameState.snakeRows / 2);
        gameState.snakeBody = [
            { x: cx, y: cy, label: 'שׁ', type: 'head' },
            { x: cx + 1, y: cy, label: '·', type: 'tail' }
        ];
        gameState.snakeDir = { x: -1, y: 0 };
        gameState.snakeNextDir = { x: -1, y: 0 };
        gameState.snakeStarted = false;
        renderSnakeUI();
        return;
    }

    // Проверяем, съела ли змейка морфему
    const foodIdx = gameState.snakeFoodItems.findIndex(f => f.x === nextX && f.y === nextY);
    let ateTarget = false;

    if (foodIdx !== -1) {
        const eaten = gameState.snakeFoodItems[foodIdx];
        if (eaten.isTarget) {
            ateTarget = true;
            gameState.snakeNeededPieces[eaten.targetIdx].collected = true;
            gameState.snakeEaten.unshift({ label: eaten.text, type: gameState.snakeNeededPieces[eaten.targetIdx].type });
            gameState.streak++;
            const pts = 15 + gameState.streak * 2;
            gameState.score += pts;
            updateGameHUD();
            snakeSay(`Teil «${eaten.text}» (+${pts} Punkte)`, 'success');

            // Удаляем съеденную морфему с поля
            gameState.snakeFoodItems.splice(foodIdx, 1);

            // Проверяем, все ли части слова собраны!
            const allCollected = gameState.snakeNeededPieces.every(p => p.collected);
            if (allCollected) {
                gameState.snakeWordsBuilt++;
                gameState.score += 30;
                updateGameHUD();
                speakHebrew(gameState.snakeTargetWord.plain);
                const isNew = snakeRemember(gameState.snakeTargetRoot, gameState.snakeTargetWord);
                gameState.snakeHistory.push({ root: gameState.snakeTargetRoot, word: gameState.snakeTargetWord, isNew });
                // Передышка: змейка ждёт направления, на поле — собранное слово, чтобы его разглядеть
                snakeGrowTo(nextX, nextY);
                gameState.snakeStarted = false;
                gameState.snakeWaitText = 'done';
                snakeSay(isNew ? `Wort gebaut und in die Sammlung der Wurzel aufgenommen! +30 Punkte` : `Wort gebaut! +30 Punkte`, 'success');
                setupSnakeWordTarget(false);
                return;
            }
        } else {
            // Съедена лишняя морфема-ловушка!
            gameState.lives--;
            gameState.streak = 0;
            updateGameHUD();
            gameState.snakeFoodItems.splice(foodIdx, 1);
            if (gameState.lives <= 0) {
                finishMiniGame();
                return;
            }
            snakeSay(`Teil «${eaten.text}» passt nicht zu diesem Wort! −1 Leben`, 'error');
        }
    }

    // Двигаем сегменты змейки
    const newHead = { x: nextX, y: nextY, label: 'שׁ', type: 'head' };
    const newBody = [newHead];

    // Тело — все съеденные части (последняя — у головы): каждая часть удлиняет змейку на клетку; не длиннее трети поля
    const maxLen = Math.max(6, Math.floor(gameState.snakeCols * gameState.snakeRows / 3));
    if (gameState.snakeEaten.length > maxLen - 1) gameState.snakeEaten.length = maxLen - 1;
    const collectedLabels = gameState.snakeEaten;

    // голова, съеденные части, кончик хвоста
    const targetLen = collectedLabels.length + 2;
    for (let i = 0; i < targetLen - 1; i++) {
        const prevSeg = gameState.snakeBody[i] || gameState.snakeBody[gameState.snakeBody.length - 1];
        const info = collectedLabels[i] || { label: '·', type: 'tail' };
        newBody.push({ x: prevSeg.x, y: prevSeg.y, label: info.label, type: info.type });
    }

    gameState.snakeBody = newBody;
    if (ateTarget) {
        renderSnakeChecklist();
    }
    drawSnakeCanvas();
}

// голова — на клетку (nextX, nextY), тело — по съеденным частям (как обычный шаг)
function snakeGrowTo(nextX, nextY) {
    const body = [{ x: nextX, y: nextY, label: 'שׁ', type: 'head' }];
    const labels = gameState.snakeEaten;
    for (let i = 0; i < labels.length + 1; i++) {
        const prev = gameState.snakeBody[i] || gameState.snakeBody[gameState.snakeBody.length - 1];
        const info = labels[i] || { label: '·', type: 'tail' };
        body.push({ x: prev.x, y: prev.y, label: info.label, type: info.type });
    }
    gameState.snakeBody = body;
}

function renderSnakeUI() {
    const w = gameState.snakeTargetWord;
    const task = document.getElementById('snake-task');
    if (!task) return;
    task.innerHTML = `
        <button onclick="speakHebrew('${w.plain}')" class="snk-goal" title="Wort anhören" aria-label="Wort anhören: ${w.meaning}">
            ${iconHtml('volume', 'w-5 h-5')}<b>${w.meaning}</b>
        </button>`;
    if (!gameState.snakeStarted) {
        let wait = document.getElementById('snake-wait');
        if (!wait) {
            wait = document.createElement('div');
            wait.id = 'snake-wait';
            document.getElementById('snake-board').appendChild(wait);
        }
        const last = gameState.snakeHistory[gameState.snakeHistory.length - 1];
        if (gameState.snakeWaitText === 'done' && last) {
            wait.className = 'snk-wait done';
            wait.innerHTML = `<button class="snk-wait-x" onclick="closeSnakeCard()" aria-label="Schließen" title="Schließen">✕</button><p class="snw-label">✓ Wort gebaut</p>${snakeWordCard(last, true)}<p class="snk-wait-go">Drück einen Pfeil oder wische — nächstes Wort</p>`;
        } else {
            wait.className = 'snk-wait';
            wait.textContent = 'Drück einen Pfeil oder wisch — die Schlange kriecht los';
            // в начале игры — дорога к игре вдвоём (js/snake2.js)
            if (!last) wait.insertAdjacentHTML('beforeend', `<button onclick="startMiniGame('snake2')" class="snk-two">Zu zweit spielen</button>`);
        }
        gameState.snakeWaitText = '';
    }
    renderSnakeChecklist();
    drawSnakeCanvas();
}

function renderSnakeChecklist() {
    const box = document.getElementById('snake-checklist');
    if (!box) return;
    const next = gameState.snakeNeededPieces.findIndex(p => !p.collected);
    box.style.setProperty('--n', gameState.snakeNeededPieces.length);
    box.innerHTML = gameState.snakeNeededPieces.map((p, i) => `
        <span class="snk-piece ${p.type}${p.collected ? ' done' : ''}${i === next ? ' active' : ''}${p.fresh ? ' fresh' : ''}" title="${p.role}">
            <span class="snk-piece-he">${p.text}</span>
        </span>`).join('');
}

function drawSnakeCanvas() {
    const canvas = document.getElementById('snake-canvas');
    if (!canvas || !gameState.snakeCell) return;
    paintSnakeBoard(canvas, {
        cell: gameState.snakeCell, cols: gameState.snakeCols, rows: gameState.snakeRows, food: gameState.snakeFoodItems,
        snakes: [{ body: gameState.snakeBody, dir: gameState.snakeDir }]
    });
}

/** Цвет змейки: голова и тело [светлый край, тёмный край]; вторая — для игры вдвоём (js/snake2.js) */
const SNAKE_SKINS = [
    { head: ['#26B982', '#08714C'], body: ['#24A979', '#08734E'], shade: '#0B674B38' },
    { head: ['#A779E8', '#5A2FA8'], body: ['#9A6BDD', '#5F36AB'], shade: '#4A258038' }
];

/** Поле, фишки и змейки: { cell, cols, rows, food, snakes: [{ body, dir, skin, faded }] } */
function paintSnakeBoard(canvas, G) {
    const ctx = canvas.getContext('2d');
    const dpr = canvas.width / (G.cell * G.cols);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = G.cell;
    const W = c * G.cols, H = c * G.rows;

    // Мятное поле: клетки — светлые скруглённые плитки
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#D9EADC';
    ctx.beginPath(); ctx.roundRect(0, 0, W, H, Math.min(16, c * 0.4)); ctx.fill();
    const gap = Math.max(2, Math.round(c * 0.07)), cr = Math.max(3, c * 0.14);
    for (let y = 0; y < G.rows; y++)
        for (let x = 0; x < G.cols; x++) {
            ctx.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.24)' : 'rgba(255,255,255,.42)';
            ctx.beginPath(); ctx.roundRect(x * c + gap / 2, y * c + gap / 2, c - gap, c - gap, cr); ctx.fill();
        }

    const grad = (x, y, s, a1, a2) => { const g = ctx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, a1); g.addColorStop(1, a2); return g; };
    const pal = {
        prefix: { a: '#F6C96C', b: '#E9A43E', text: '#ffffff', ring: '#FFF4D6', shade: '#B7803255' },
        root:   { a: '#FFFEFA', b: '#F2E7C7', text: '#252B2B', ring: '#D6B04C', shade: '#B7803240' },
        infix:  { a: '#7FA6EC', b: '#477DE0', text: '#ffffff', ring: '#E6EEFF', shade: '#2F5BB045' },
        suffix: { a: '#F59B77', b: '#E86F50', text: '#ffffff', ring: '#FFE6DC', shade: '#B4503855' }
    };
    const fitText = (text, max, weight) => {
        let size = Math.round(c * 0.6);
        ctx.font = `${weight} ${size}px Arial, 'Frank Ruhl Libre', sans-serif`;
        while (size > 10 && ctx.measureText(text).width > max) {
            size--;
            ctx.font = `${weight} ${size}px Arial, 'Frank Ruhl Libre', sans-serif`;
        }
    };
    const label = (text, x, y, color, inset) => {
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';
        fitText(text, c - inset * 2 - 6, 900);
        ctx.fillText(text, x * c + c / 2, y * c + c / 2 + 1);
    };
    const tile = (x, y, s, r, p) => {
        ctx.fillStyle = p.shade;
        ctx.beginPath(); ctx.roundRect(x, y + 3, s, s, r); ctx.fill();
        ctx.fillStyle = grad(x, y, s, p.a, p.b);
        ctx.beginPath(); ctx.roundRect(x, y, s, s, r); ctx.fill();
        ctx.strokeStyle = p.ring; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.roundRect(x + 3, y + 2, s - 6, Math.max(2, s * 0.12), s * 0.06); ctx.fill();
    };

    // Еда: фишки на всю клетку
    G.food.forEach(item => {
        const p = pal[item.type] || pal.prefix;
        const i = Math.max(2, c * 0.06);
        tile(item.x * c + i, item.y * c + i, c - 2 * i, c * 0.28, p);
        label(item.text, item.x, item.y, p.text, i);
    });

    // Змейка: зелёные звенья с бликом (съеденные части — фишками на спине), голова — с глазами
    G.snakes.forEach(snake => {
        const skin = SNAKE_SKINS[snake.skin || 0];
        ctx.globalAlpha = snake.faded ? 0.4 : 1;
        for (let idx = snake.body.length - 1; idx >= 0; idx--) {
            const seg = snake.body[idx];
            const i = idx === 0 ? Math.max(1, c * 0.03) : Math.max(2, c * 0.06);
            const x = seg.x * c + i, y = seg.y * c + i, s = c - 2 * i;
            ctx.fillStyle = skin.shade;
            ctx.beginPath(); ctx.roundRect(x, y + 3, s, s, s * 0.3); ctx.fill();
            ctx.fillStyle = idx === 0 ? grad(x, y, s, ...skin.head) : grad(x, y, s, ...skin.body);
            ctx.beginPath(); ctx.roundRect(x, y, s, s, s * 0.3); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.3)';
            ctx.beginPath(); ctx.roundRect(x + 3, y + 2, s - 6, Math.max(2, s * 0.12), s * 0.06); ctx.fill();
            if (idx === 0) {
                const d = snake.dir;
                const ex = seg.x * c + c / 2 + d.x * c * 0.16, ey = seg.y * c + c / 2 + d.y * c * 0.16;
                const ox = d.y !== 0 ? c * 0.17 : 0, oy = d.x !== 0 ? c * 0.17 : 0;
                for (const k of [-1, 1]) {
                    ctx.fillStyle = '#fff';
                    ctx.beginPath(); ctx.ellipse(ex + ox * k, ey + oy * k, c * 0.11, c * 0.13, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#263A37';
                    ctx.beginPath(); ctx.arc(ex + ox * k + d.x * c * 0.04, ey + oy * k + d.y * c * 0.04, c * 0.055, 0, Math.PI * 2); ctx.fill();
                }
            } else {
                const p = seg.type !== 'tail' ? pal[seg.type] : null;
                if (p && seg.label && seg.label !== '·') {
                    const j = Math.max(3, s * 0.12);
                    tile(x + j, y + j, s - 2 * j, s * 0.2, p);
                    label(seg.label, seg.x, seg.y, p.text, i + j);
                }
            }
        }
    });
    ctx.globalAlpha = 1;
}

