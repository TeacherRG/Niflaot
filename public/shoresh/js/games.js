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
    snakeTargetRoot: null,
    snakeNeededPieces: [], // [{ text, type, label, collected }]
    snakeFoodItems: [],    // [{ x, y, text, type, isTarget, targetIdx }]
    snakeWordsBuilt: 0,
    snakeTouchStart: null
};

function stopMiniGameTimer() {
    if (gameState.timerId) {
        clearInterval(gameState.timerId);
        gameState.timerId = null;
    }
    if (gameState.snakeLoopId) {
        clearInterval(gameState.snakeLoopId);
        gameState.snakeLoopId = null;
    }
    document.removeEventListener('keydown', handleSnakeKeydown);
}

function updateGamesLobbyUI() {
    document.getElementById('lobby-coins-count').textContent = state.coins;
    document.getElementById('best-game-sniper').textContent = `Рекорд: ${state.gameBestScores.sniper || 0}`;
    document.getElementById('best-game-odd').textContent = `Рекорд: ${state.gameBestScores.odd || 0}`;
    document.getElementById('best-game-alchemist').textContent = `Рекорд: ${state.gameBestScores.alchemist || 0}`;
    const bestSnake = document.getElementById('best-game-snake');
    if (bestSnake) bestSnake.textContent = `Рекорд: ${state.gameBestScores.snake || 0}`;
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
        sniper: '1. Охотник за корнями',
        odd: '2. Семья или чужак?',
        alchemist: '3. Словесный Алхимик',
        snake: '4. Морфемная Змейка'
    };
    document.getElementById('game-active-title').textContent = titles[gameType] || 'Игра';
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
    document.getElementById('game-hud-streak').textContent = `Серия: ${gameState.streak}`;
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

    document.getElementById('gameover-title').textContent = isNewRecord ? 'Новый рекорд!' : 'Отличная игра!';
    document.getElementById('gameover-subtitle').textContent = `Уровень сложности: ${LEVEL_META[state.level].name}`;
    document.getElementById('gameover-score').textContent = gameState.score;
    document.getElementById('gameover-coins').textContent = `+${earnedCoins} Pelecoin`;
    document.getElementById('gameover-best').textContent = state.gameBestScores[gType];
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
                Нажми на <span class="underline">${needCount} буквы корня</span> внутри слова:
            </div>
            <div class="text-sm font-semibold text-slate-500 mb-5">
                Подсказка значения: «${w.meaning}» (${w.model})
            </div>

            <div dir="rtl" class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 bg-slate-900 p-6 sm:p-8 rounded-3xl shadow-lg mb-5">
                ${gameState.sniperChars.map((ch, idx) => {
                    const isSel = gameState.sniperSelectedIndices.has(idx);
                    const isTrueRoot = gameState.sniperTargetIndices.includes(idx);

                    let btnClass = 'bg-white/10 text-white border-white/20 hover:bg-white/20';
                    if (gameState.sniperLocked) {
                        if (isTrueRoot) {
                            btnClass = 'bg-emerald-500 text-slate-950 border-emerald-300 scale-105 shadow-lg';
                        } else if (isSel && !isTrueRoot) {
                            btnClass = 'bg-rose-600 text-white border-rose-400 opacity-90';
                        } else {
                            btnClass = 'bg-white/5 text-slate-500 border-white/10';
                        }
                    } else if (isSel) {
                        btnClass = 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow-lg';
                    }

                    return `
                        <button onclick="toggleSniperChar(${idx})"
                                class="w-14 h-16 sm:w-16 sm:h-20 rounded-2xl hebrew-serif text-4xl sm:text-5xl font-black transition transform active:scale-95 flex items-center justify-center border-2 ${btnClass}">
                            ${ch}
                        </button>
                    `;
                }).join('')}
            </div>

            <div class="flex items-center justify-center gap-3">
                <button onclick="speakHebrew('${w.plain}')" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition">
                    ${iconHtml('volume', 'w-4 h-4 inline mr-1')} Послушать слово
                </button>
                <span class="text-xs font-bold text-slate-500">
                    Выбрано букв: <b class="text-slate-900">${gameState.sniperSelectedIndices.size} / ${needCount}</b>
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
            showToast(`Точно! Корень ${gameState.sniperRootObj.display} (+${pts} очков, +2 сек)`, 'success');
            setTimeout(() => {
                if (gameState.currentGame === 'sniper' && gameState.timeLeft > 0) nextSniperRound();
            }, 850);
        } else {
            gameState.streak = 0;
            updateGameHUD();
            showToast(`Мимо! Зелёным подсвечен правильный корень: ${gameState.sniperRootObj.display}`, 'error');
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
                Раунд ${gameState.roundNum} из 10 • Найди слово с ДРУГИМ корнем:
            </div>
            <p class="text-xs text-slate-500 mb-5">
                Три слова принадлежат одной корневой семье, а четвёртое — «чужак». Нажми на чужака!
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                ${gameState.oddOptions.map((c, idx) => {
                    let cardClass = 'border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-400';
                    let rootReveal = '';
                    if (gameState.oddLocked) {
                        rootReveal = `<span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full ${c.isAlien ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-700'}">Корень: ${c.root.display}</span>`;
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
        showToast(`Верно! Чужак с корнем ${picked.root.display} (+${pts} очков)`, 'success');
    } else {
        gameState.streak = 0;
        gameState.lives--;
        updateGameHUD();
        showToast(`Ошибка! Это слово от общего корня ${picked.root.display}`, 'error');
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
        showToast('⏱ -5 секунд за досрочную смену корня (собери 2 слова для бесплатной смены)', 'info');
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

    // Цветной предпросмотр морфем как в основном конструкторе
    const coloredPreview = isQuad
        ? `<span class="text-blue-400">${s.prefix}</span><span class="text-white">${r1}</span><span class="text-emerald-400">${s.infix1}</span><span class="text-white">${r2}${r3}</span><span class="text-emerald-400">${s.infix2}</span><span class="text-white">${r4}</span><span class="text-amber-400">${s.suffix}</span>`
        : `<span class="text-blue-400">${s.prefix}</span><span class="text-white">${r1}</span><span class="text-emerald-400">${s.infix1}</span><span class="text-white">${r2}</span><span class="text-emerald-400">${s.infix2}</span><span class="text-white">${r3}</span><span class="text-amber-400">${s.suffix}</span>`;

    const plainPreview = s.prefix + r1 + s.infix1 + r2 + (isQuad ? r3 + s.infix2 + r4 : s.infix2 + r3) + s.suffix;
    const freeSkipReady = gameState.alchFoundIds.size >= 2;

    const stage = document.getElementById('game-stage-body');
    stage.innerHTML = `
        <div class="max-w-2xl mx-auto">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-4">
                <div>
                    <div class="text-[11px] font-bold uppercase text-emerald-700">Активный корень алхимика (Ур. ${r.level}):</div>
                    <div class="text-sm font-extrabold text-slate-900">${r.meaning}</div>
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-emerald-800 bg-white px-3 py-1 rounded-full border border-emerald-200">
                        Собрано: ${gameState.alchFoundIds.size} / ${r.words.length}
                    </span>
                    <button onclick="setupAlchemistRoot(true)" class="text-xs font-bold bg-slate-900 text-white px-3 py-1.5 rounded-xl hover:bg-slate-800 transition">
                        ${freeSkipReady ? 'Следующий корень ↻' : 'Сменить (-5с) ↻'}
                    </button>
                </div>
            </div>

            <!-- Мини-слоты с цветовым кодированием и озвучкой -->
            <div dir="rtl" class="bg-slate-900 text-white rounded-2xl p-5 text-center mb-4">
                <div class="flex flex-wrap items-center justify-center gap-2 mb-3">
                    <button onclick="alchClearSlot('prefix')" class="px-3 py-2 rounded-xl border border-blue-400 bg-blue-950/60 text-blue-300 hebrew-serif text-2xl font-bold">
                        ${s.prefix || 'прист.'}
                    </button>
                    <span class="hebrew-serif text-3xl font-black text-amber-300">${r.display}</span>
                    <button onclick="alchClearSlot('infix1')" class="px-2.5 py-2 rounded-xl border border-emerald-400 bg-emerald-950/60 text-emerald-300 hebrew-serif text-xl font-bold">
                        ${s.infix1 || 'вст.1'}
                    </button>
                    <button onclick="alchClearSlot('infix2')" class="px-2.5 py-2 rounded-xl border border-emerald-400 bg-emerald-950/60 text-emerald-300 hebrew-serif text-xl font-bold">
                        ${s.infix2 || 'вст.2'}
                    </button>
                    <button onclick="alchClearSlot('suffix')" class="px-3 py-2 rounded-xl border border-amber-400 bg-amber-950/60 text-amber-300 hebrew-serif text-2xl font-bold">
                        ${s.suffix || 'оконч.'}
                    </button>
                </div>
                <div class="flex items-center justify-center gap-3">
                    <div class="hebrew-serif text-4xl font-black tracking-wide">${coloredPreview}</div>
                    <button onclick="speakHebrew('${plainPreview}')" title="Озвучить сборку" class="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center text-sm">${iconHtml('volume', 'w-4 h-4')}</button>
                </div>
            </div>

            <!-- Синхронизированная полная палитра морфем -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4 text-xs">
                <div class="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                    <div class="font-bold text-blue-700 mb-1">Приставки:</div>
                    <div class="flex flex-wrap gap-1" dir="rtl">
                        ${PALETTE_PREFIXES.map(m => `<button onclick="alchSetMorph('prefix','${m.val}')" class="px-2 py-1 rounded bg-white border border-blue-200 font-bold text-blue-700 hebrew-font hover:bg-blue-600 hover:text-white">${m.val}</button>`).join('')}
                    </div>
                </div>
                <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                    <div class="font-bold text-emerald-700 mb-1">Вставки (1 / 2):</div>
                    <div class="flex flex-wrap gap-1">
                        <button onclick="alchSetMorph('infix1','ו')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">1: ו</button>
                        <button onclick="alchSetMorph('infix1','י')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">1: י</button>
                        <button onclick="alchSetMorph('infix2','ו')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">2: ו</button>
                        <button onclick="alchSetMorph('infix2','י')" class="px-2 py-1 rounded bg-white border border-emerald-200 font-bold text-emerald-700">2: י</button>
                    </div>
                </div>
                <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                    <div class="font-bold text-amber-700 mb-1">Окончания:</div>
                    <div class="flex flex-wrap gap-1" dir="rtl">
                        ${PALETTE_SUFFIXES.map(m => `<button onclick="alchSetMorph('suffix','${m.val}')" class="px-2 py-1 rounded bg-white border border-amber-200 font-bold text-amber-700 hebrew-font hover:bg-amber-600 hover:text-white">${m.val}</button>`).join('')}
                    </div>
                </div>
            </div>

            <div class="flex items-center justify-between gap-2 mb-4">
                <button onclick="alchResetSlots()" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                    Очистить слоты
                </button>
                <button onclick="alchSubmitWord()" class="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-md transition">
                    ${iconHtml('flask', 'w-4 h-4 inline mr-1')} Выплавить слово!
                </button>
            </div>

            <!-- Собранные в этом раунде слова -->
            <div class="flex flex-wrap gap-2">
                ${r.words.map(w => {
                    const done = gameState.alchFoundIds.has(w.id);
                    return done
                        ? `<span onclick="speakHebrew('${w.plain}')" class="cursor-pointer px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-extrabold hebrew-font">${iconHtml('volume', 'w-3.5 h-3.5 inline mr-1')} ${w.plain} (${w.meaning})</span>`
                        : `<span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">${w.meaning}</span>`;
                }).join('')}
            </div>
        </div>
    `;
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
        showToast('Такого слова нет в этом гнезде! Попробуй другую комбинацию.', 'error');
        return;
    }

    if (gameState.alchFoundIds.has(match.id)) {
        showToast(`Слово «${match.plain}» уже выплавлено! Собери другое слово этого корня.`, 'info');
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
    showToast(`+${pts} очков и +5 сек! Собрано: ${match.plain} — ${match.meaning}`, 'success');

    if (gameState.alchFoundIds.size === r.words.length) {
        showToast(`Гнездо ${r.display} полностью собрано! Новый корень!`, 'success');
        setupAlchemistRoot(false);
    } else {
        renderAlchemistStage();
    }
}

/* ============================================================================
 * ИГРА 4: МОРФЕМНАЯ ЗМЕЙКА (СЪЕДАЙ ЧАСТИ СЛОВА, ОБЪЕЗЖАЙ ЛОВУШКИ)
 * ============================================================================ */
function initSnakeGame() {
    gameState.snakeWordsBuilt = 0;
    gameState.lives = 3;
    gameState.score = 0;
    gameState.streak = 0;
    updateGameHUD();

    // Стартовая позиция змейки (3 сегмента в центре)
    gameState.snakeBody = [
        { x: 7, y: 6, label: 'שׁ', type: 'head' },
        { x: 8, y: 6, label: 'שׁ', type: 'tail' },
        { x: 9, y: 6, label: '·', type: 'tail' }
    ];
    gameState.snakeDir = { x: -1, y: 0 };
    gameState.snakeNextDir = { x: -1, y: 0 };

    document.addEventListener('keydown', handleSnakeKeydown);
    setupSnakeWordTarget(true);

    // Скорость плавно растет от уровня и числа собранных слов
    const baseInterval = Math.max(150, 250 - state.level * 15);
    gameState.snakeLoopId = setInterval(tickSnakeGame, baseInterval);
}

function setupSnakeWordTarget(isFirst = false) {
    // Выбираем слова, у которых есть минимум 2-3 морфемы (корень + приставка/вставка/окончание)
    const weightedRoots = getWeightedRootsForCurrentLevel(r => r.id !== 'shmsh');
    const pool = [];
    weightedRoots.forEach(r => {
        r.words.forEach(w => {
            const hasAffix = Boolean(w.prefix || w.infix1 || w.infix2 || w.suffix);
            if (hasAffix && !w.dropped1 && !w.dropped2 && !w.dropped3 && !w.dropped4) {
                pool.push({ root: r, word: w });
            }
        });
    });

    const picked = pool[Math.floor(Math.random() * pool.length)];
    gameState.snakeTargetRoot = picked.root;
    gameState.snakeTargetWord = picked.word;

    // Разбиваем слово на съедобные морфемы-детали
    const pieces = [];
    if (picked.word.prefix) {
        pieces.push({ text: picked.word.prefix, type: 'prefix', role: 'Приставка', collected: false });
    }
    pieces.push({ text: picked.root.letters.join('-'), type: 'root', role: 'Корень', collected: false });
    if (picked.word.infix1) {
        pieces.push({ text: picked.word.infix1, type: 'infix', role: 'Вставка 1', collected: false });
    }
    if (picked.word.infix2) {
        pieces.push({ text: picked.word.infix2, type: 'infix', role: 'Вставка 2', collected: false });
    }
    if (picked.word.suffix) {
        pieces.push({ text: picked.word.suffix, type: 'suffix', role: 'Окончание', collected: false });
    }

    gameState.snakeNeededPieces = pieces;

    // Сбрасываем длину змейки до головы + хвоста для нового слова (чтобы не заполнить всё поле)
    const head = gameState.snakeBody[0] || { x: 7, y: 6 };
    gameState.snakeBody = [
        { x: head.x, y: head.y, label: 'שׁ', type: 'head' },
        { x: (head.x + 1) % gameState.snakeCols, y: head.y, label: '·', type: 'tail' }
    ];

    spawnSnakeMorphemes();
    renderSnakeUI();
}

function spawnSnakeMorphemes() {
    const items = [];
    const occupied = new Set(gameState.snakeBody.map(s => `${s.x},${s.y}`));

    function getFreeCell() {
        for (let tries = 0; tries < 200; tries++) {
            const x = Math.floor(Math.random() * gameState.snakeCols);
            const y = Math.floor(Math.random() * gameState.snakeRows);
            const key = `${x},${y}`;
            if (!occupied.has(key)) {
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
        { text: 'ג-ד-ל', type: 'root' },
        { text: 'ה-ל-ך', type: 'root' },
        { text: 'ד-ב-ר', type: 'root' }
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
    const key = e.key;
    const d = gameState.snakeDir;

    if ((key === 'ArrowUp' || key === 'w' || key === 'W' || key === 'ц' || key === 'Ц') && d.y !== 1) {
        e.preventDefault();
        gameState.snakeNextDir = { x: 0, y: -1 };
    } else if ((key === 'ArrowDown' || key === 's' || key === 'S' || key === 'ы' || key === 'Ы') && d.y !== -1) {
        e.preventDefault();
        gameState.snakeNextDir = { x: 0, y: 1 };
    } else if ((key === 'ArrowLeft' || key === 'a' || key === 'A' || key === 'ф' || key === 'Ф') && d.x !== 1) {
        e.preventDefault();
        gameState.snakeNextDir = { x: -1, y: 0 };
    } else if ((key === 'ArrowRight' || key === 'd' || key === 'D' || key === 'в' || key === 'В') && d.x !== -1) {
        e.preventDefault();
        gameState.snakeNextDir = { x: 1, y: 0 };
    }
}

function setSnakeDirection(dx, dy) {
    if (gameState.currentGame !== 'snake') return;
    const d = gameState.snakeDir;
    if (dx === -d.x && dy === -d.y) return; // запрет разворота на 180 градусов
    gameState.snakeNextDir = { x: dx, y: dy };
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
        showToast('Столкновение с хвостом! -1 жизнь', 'error');
        // Сбрасываем змейку в центр
        gameState.snakeBody = [
            { x: 7, y: 6, label: 'שׁ', type: 'head' },
            { x: 8, y: 6, label: '·', type: 'tail' }
        ];
        gameState.snakeDir = { x: -1, y: 0 };
        gameState.snakeNextDir = { x: -1, y: 0 };
        drawSnakeCanvas();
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
            gameState.streak++;
            const pts = 15 + gameState.streak * 2;
            gameState.score += pts;
            updateGameHUD();
            showToast(`Собрана морфема «${eaten.text}» (+${pts} очков)`, 'success');

            // Удаляем съеденную морфему с поля
            gameState.snakeFoodItems.splice(foodIdx, 1);

            // Проверяем, все ли части слова собраны!
            const allCollected = gameState.snakeNeededPieces.every(p => p.collected);
            if (allCollected) {
                gameState.snakeWordsBuilt++;
                gameState.score += 30;
                updateGameHUD();
                speakHebrew(gameState.snakeTargetWord.plain);
                showToast(`Слово «${gameState.snakeTargetWord.plain}» (${gameState.snakeTargetWord.meaning}) собрано! +30 бонус!`, 'success');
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
            showToast(`Деталь «${eaten.text}» не подходит к этому слову! -1 жизнь`, 'error');
        }
    }

    // Двигаем сегменты змейки
    const newHead = { x: nextX, y: nextY, label: 'שׁ', type: 'head' };
    const newBody = [newHead];

    // Переносим метки съеденных морфем на сегменты тела змейки
    const collectedLabels = gameState.snakeNeededPieces
        .filter(p => p.collected)
        .map(p => ({ label: p.text, type: p.type }));

    const targetLen = Math.max(2, collectedLabels.length + 1);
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

function renderSnakeUI() {
    const w = gameState.snakeTargetWord;
    const r = gameState.snakeTargetRoot;
    const stage = document.getElementById('game-stage-body');

    stage.innerHTML = `
        <div class="max-w-3xl mx-auto">
            <!-- Задание сверху -->
            <div class="bg-slate-900 text-white rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
                <div>
                    <div class="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Собери змейкой слово (Собрано слов: ${gameState.snakeWordsBuilt})
                    </div>
                    <div class="text-base sm:text-lg font-black mt-0.5">
                        Значение: <span class="text-emerald-300">«${w.meaning}»</span>
                        <span class="text-xs font-normal text-slate-400 ml-1">(${w.model})</span>
                    </div>
                </div>
                <button onclick="speakHebrew('${w.plain}')" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shrink-0">
                    ${iconHtml('volume', 'w-4 h-4 inline mr-1')} Подсказка звука
                </button>
            </div>

            <!-- Чек-лист морфем, которые нужно скушать -->
            <div id="snake-checklist" class="flex flex-wrap items-center justify-center gap-2 mb-4" dir="rtl"></div>

            <!-- Игровое поле Canvas -->
            <div class="flex justify-center">
                <div class="relative rounded-2xl overflow-hidden border-4 border-slate-800 shadow-xl bg-slate-950 touch-none" id="snake-canvas-wrap">
                    <canvas id="snake-canvas" width="576" height="432" class="max-w-full h-auto block"></canvas>
                </div>
            </div>

            <!-- Экранная крестовина для телефонов и планшетов -->
            <div class="mt-4 flex flex-col items-center gap-1.5 sm:hidden">
                <button onclick="setSnakeDirection(0, -1)" class="w-14 h-12 rounded-xl bg-slate-200 active:bg-slate-300 font-black text-lg">▲</button>
                <div class="flex gap-3">
                    <button onclick="setSnakeDirection(-1, 0)" class="w-14 h-12 rounded-xl bg-slate-200 active:bg-slate-300 font-black text-lg">◀</button>
                    <button onclick="setSnakeDirection(0, 1)" class="w-14 h-12 rounded-xl bg-slate-200 active:bg-slate-300 font-black text-lg">▼</button>
                    <button onclick="setSnakeDirection(1, 0)" class="w-14 h-12 rounded-xl bg-slate-200 active:bg-slate-300 font-black text-lg">▶</button>
                </div>
            </div>
            <div class="text-center text-[11px] text-slate-400 mt-2 hidden sm:block">
                Управление: стрелки клавиатуры или клавиши WASD • Стены прозрачные (змейка выходит с другой стороны)
            </div>
        </div>
    `;

    // Поддержка свайпов пальцем по canvas
    const wrap = document.getElementById('snake-canvas-wrap');
    if (wrap) {
        wrap.addEventListener('touchstart', (e) => {
            if (e.touches.length > 0) {
                gameState.snakeTouchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        }, { passive: true });
        wrap.addEventListener('touchend', (e) => {
            if (!gameState.snakeTouchStart || e.changedTouches.length === 0) return;
            const dx = e.changedTouches[0].clientX - gameState.snakeTouchStart.x;
            const dy = e.changedTouches[0].clientY - gameState.snakeTouchStart.y;
            if (Math.abs(dx) > Math.abs(dy)) {
                setSnakeDirection(dx > 0 ? 1 : -1, 0);
            } else if (Math.abs(dy) > 10) {
                setSnakeDirection(0, dy > 0 ? 1 : -1);
            }
            gameState.snakeTouchStart = null;
        }, { passive: true });
    }

    renderSnakeChecklist();
    drawSnakeCanvas();
}

function renderSnakeChecklist() {
    const box = document.getElementById('snake-checklist');
    if (!box) return;
    const typeColors = {
        prefix: 'border-blue-300 bg-blue-50 text-blue-800',
        root: 'border-slate-800 bg-slate-100 text-slate-950',
        infix: 'border-emerald-300 bg-emerald-50 text-emerald-800',
        suffix: 'border-amber-300 bg-amber-50 text-amber-800'
    };

    box.innerHTML = gameState.snakeNeededPieces.map(p => {
        if (p.collected) {
            return `
                <div class="px-3.5 py-1.5 rounded-xl border-2 border-emerald-500 bg-emerald-500 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm">
                    ${iconHtml('check', 'w-4 h-4')}
                    <span class="hebrew-font text-base">${p.text}</span>
                    <span class="text-[10px] opacity-80">(${p.role})</span>
                </div>
            `;
        }
        return `
            <div class="px-3.5 py-1.5 rounded-xl border-2 border-dashed ${typeColors[p.type] || 'border-slate-300'} font-bold text-xs sm:text-sm flex items-center gap-1.5">
                <span class="hebrew-font text-base font-black">${p.text}</span>
                <span class="text-[10px] opacity-75">(${p.role})</span>
            </div>
        `;
    }).join('');
}

function drawSnakeCanvas() {
    const canvas = document.getElementById('snake-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cellW = canvas.width / gameState.snakeCols;
    const cellH = canvas.height / gameState.snakeRows;

    // Фон и мягкая сетка
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let c = 0; c <= gameState.snakeCols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cellW, 0);
        ctx.lineTo(c * cellW, canvas.height);
        ctx.stroke();
    }
    for (let r = 0; r <= gameState.snakeRows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * cellH);
        ctx.lineTo(canvas.width, r * cellH);
        ctx.stroke();
    }

    // Цвета карточек морфем на поле
    const badgePalette = {
        prefix: { bg: '#2563eb', border: '#93c5fd', text: '#ffffff' },
        root:   { bg: '#f8fafc', border: '#fbbf24', text: '#0f172a' },
        infix:  { bg: '#059669', border: '#6ee7b7', text: '#ffffff' },
        suffix: { bg: '#d97706', border: '#fcd34d', text: '#ffffff' }
    };

    // Отрисовка морфем-еды и ловушек
    gameState.snakeFoodItems.forEach(item => {
        const pal = badgePalette[item.type] || badgePalette.prefix;
        const px = item.x * cellW + 3;
        const py = item.y * cellH + 3;
        const w = cellW - 6;
        const h = cellH - 6;

        ctx.fillStyle = pal.bg;
        ctx.beginPath();
        ctx.roundRect(px, py, w, h, 8);
        ctx.fill();

        ctx.strokeStyle = pal.border;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = pal.text;
        ctx.font = item.text.length > 3 ? 'bold 11px Heebo, sans-serif' : '900 16px Heebo, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.text, item.x * cellW + cellW / 2, item.y * cellH + cellH / 2 + 1);
    });

    // Отрисовка сегментов змейки
    gameState.snakeBody.forEach((seg, idx) => {
        const px = seg.x * cellW + 2;
        const py = seg.y * cellH + 2;
        const w = cellW - 4;
        const h = cellH - 4;

        if (idx === 0) {
            // Голова змейки
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.roundRect(px, py, w, h, 10);
            ctx.fill();

            ctx.fillStyle = '#052e16';
            ctx.font = 'bold 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('שׁ', seg.x * cellW + cellW / 2, seg.y * cellH + cellH / 2 + 1);
        } else {
            // Сегменты тела с буквами съеденных морфем
            const pal = badgePalette[seg.type] || { bg: '#16a34a', border: '#86efac', text: '#ffffff' };
            ctx.fillStyle = seg.type === 'tail' ? '#15803d' : pal.bg;
            ctx.beginPath();
            ctx.roundRect(px, py, w, h, 8);
            ctx.fill();

            if (seg.label && seg.label !== '·') {
                ctx.fillStyle = seg.type === 'root' ? '#0f172a' : '#ffffff';
                ctx.font = seg.label.length > 3 ? 'bold 10px Heebo, sans-serif' : '900 14px Heebo, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(seg.label, seg.x * cellW + cellW / 2, seg.y * cellH + cellH / 2 + 1);
            }
        }
    });
}
