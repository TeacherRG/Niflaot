/**
 * ============================================================================
 * МОДУЛЬ 4: ГЛОБАЛЬНОЕ СОСТОЯНИЕ, LOCALSTORAGE И ОЗВУЧКА TTS (HE-IL)
 * ============================================================================
 */

const STORAGE_KEY = 'shoresh_lab_progress_v3';

let state = {
    mode: 'tutorial', // 'tutorial' | 'practice' | 'exam' | 'roots100'
    practiceSubmode: 'build', // 'build' | 'deconstruct'
    level: 1,
    currentRoot: DETAILED_ROOTS[0],
    slots: {
        prefix: '', infix1: '', infix2: '', suffix: '',
        dropped1: false, dropped2: false, dropped3: false, dropped4: false,
        scheme: 'paal_past'
    },
    collectedByRoot: { ktv: ['katav'] },
    draggedItem: null,
    tutorialStepIdx: 0,
    tutorialCompletedSteps: new Set(),
    deconstruct: {
        currentItem: null,
        selectedRootId: '',
        selectedPrefix: '',
        selectedInfix: '',
        selectedSuffix: '',
        solvedIds: new Set(),
        checked: false
    },
    // Pelecoin сайта: баланс присылает страница «Святого языка» (postMessage), своих монет нет
    coins: 0,
    gameBestScores: { sniper: 0, odd: 0, alchemist: 0, snake: 0 },
    exam: {
        active: false,
        questions: [],
        currentIndex: 0,
        score: 0,
        answered: false,
        timerSeconds: 0,
        timerInterval: null,
        bestScores: {},
        slots: { prefix: '', infix1: '', infix2: '', suffix: '' }
    }
};

function saveProgress() {
    try {
        const payload = {
            level: state.level,
            tutorialStepIdx: state.tutorialStepIdx,
            tutorialCompletedSteps: Array.from(state.tutorialCompletedSteps),
            collectedByRoot: state.collectedByRoot,
            deconstructSolved: Array.from(state.deconstruct.solvedIds),
            examBestScores: state.exam.bestScores,
            gameBestScores: state.gameBestScores
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        updateSaveStatsBadge();
    } catch (e) {
        console.warn('Speichern in localStorage fehlgeschlagen', e);
    }
}

function loadProgress() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.level) state.level = data.level;
        if (typeof data.tutorialStepIdx === 'number') state.tutorialStepIdx = Math.min(data.tutorialStepIdx, TUTORIAL_STEPS.length - 1);
        if (Array.isArray(data.tutorialCompletedSteps)) state.tutorialCompletedSteps = new Set(data.tutorialCompletedSteps);
        if (data.collectedByRoot && typeof data.collectedByRoot === 'object') state.collectedByRoot = data.collectedByRoot;
        if (Array.isArray(data.deconstructSolved)) state.deconstruct.solvedIds = new Set(data.deconstructSolved);
        if (data.examBestScores) state.exam.bestScores = data.examBestScores;
        if (data.gameBestScores) state.gameBestScores = { ...state.gameBestScores, ...data.gameBestScores };
    } catch (e) {
        console.warn('Fehler beim Lesen des Fortschritts', e);
    }
}

function updateSaveStatsBadge() {
    const totalWords = Object.values(state.collectedByRoot).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
    const el = document.getElementById('save-stats-text');
    if (el) {
        el.textContent = `Lektionen: ${state.tutorialCompletedSteps.size}/${TUTORIAL_STEPS.length} • Wörter: ${totalWords}`;
    }
    const coinsHeader = document.getElementById('header-coins-text');
    if (coinsHeader) coinsHeader.textContent = state.coins;
    const coinsLobby = document.getElementById('lobby-coins-count');
    if (coinsLobby) coinsLobby.textContent = state.coins;
    const coinsMobile = document.getElementById('mobile-coins-mirror');
    if (coinsMobile) coinsMobile.textContent = state.coins;
}

function openResetModal() {
    document.getElementById('reset-modal').classList.remove('hidden');
}

function closeResetModal() {
    document.getElementById('reset-modal').classList.add('hidden');
}

function confirmResetProgress() {
    localStorage.removeItem(STORAGE_KEY);
    state.level = 1;
    state.tutorialStepIdx = 0;
    state.tutorialCompletedSteps = new Set();
    state.collectedByRoot = { ktv: ['katav'] };
    state.deconstruct.solvedIds = new Set();
    state.exam.bestScores = {};
    state.gameBestScores = { sniper: 0, odd: 0, alchemist: 0, snake: 0 };
    closeResetModal();
    updateSaveStatsBadge();
    setGlobalLevel(1);
    switchMode('tutorial');
    startTutorialStep(0);
    showToast('Der gesamte gespeicherte Fortschritt wurde zurückgesetzt!', 'info');
}

function speakHebrew(text) {
    if (!text) return;
    const cleanText = text.replace(/[\u0591-\u05C7]/g, '').trim();
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'he-IL';
        utterance.rate = 0.85;
        const voices = window.speechSynthesis.getVoices();
        const heVoice = voices.find(v => v.lang.toLowerCase().includes('he'));
        if (heVoice) utterance.voice = heVoice;
        window.speechSynthesis.speak(utterance);
    } else {
        showToast('Dein Browser unterstützt keine Sprachausgabe.', 'info');
    }
}

function speakCurrentLiveWord() {
    const match = findMatchingWord();
    if (match) {
        speakHebrew(match.plain);
        showToast(`Audio: ${match.plain} [${match.translit}]`, 'info');
    } else {
        const { prefix, infix1, infix2, suffix, dropped1, dropped2, dropped3, dropped4 } = state.slots;
        const [r1, r2, r3, r4] = state.currentRoot.letters;
        const raw = r4
            ? prefix + (dropped1 ? '' : r1) + infix1 + (dropped2 ? '' : r2) + (dropped3 ? '' : r3) + infix2 + (dropped4 ? '' : r4) + suffix
            : prefix + (dropped1 ? '' : r1) + infix1 + (dropped2 ? '' : r2) + infix2 + (dropped3 ? '' : r3) + suffix;
        speakHebrew(raw);
    }
}

function speakDeconstructWord() {
    if (state.deconstruct.currentItem) {
        speakHebrew(state.deconstruct.currentItem.word.plain);
    }
}

/**
 * Pelecoin — монеты сайта niflaot.app. Своих монет у Шореш-Лаба нет: награды уходят странице «Святого языка» (она — родитель
 * этого iframe и начисляет их по правилам сайта: +3 за каждое id один раз), баланс приходит оттуда же. Платного здесь нет —
 * подсказки, автосборка и «+15 с» бесплатны, как подсказки на всём сайте.
 */
const PELE = { inFrame: window.parent !== window, on: true };

function spendCoins() {
    return true;
}

// за что Pelecoin уже получены — чтобы не писать «+3» второй раз (сайт и так не даст)
const PELE_KEY = 'shoresh_lab_pele';
function peleClaimed() {
    try {
        const a = JSON.parse(localStorage.getItem(PELE_KEY) || '[]');
        return Array.isArray(a) ? a : [];
    } catch (e) {
        return [];
    }
}

function shoreshEarn(id) {
    if (!PELE.inFrame || !PELE.on) return false;
    const claimed = peleClaimed();
    if (claimed.includes(id)) return false;
    try {
        localStorage.setItem(PELE_KEY, JSON.stringify([...claimed, id].slice(-300)));
    } catch (e) {}
    try {
        window.parent.postMessage({ shoresh: 'earn', id }, location.origin);
        return true;
    } catch (e) {
        return false;
    }
}

const todayKey = () => new Date().toISOString().slice(0, 10);

window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.shoresh !== 'coins') return;
    state.coins = Number(e.data.balance) || 0;
    PELE.on = e.data.on !== false;
    document.documentElement.classList.toggle('no-pele', !PELE.on);
    updateSaveStatsBadge();
});
if (!PELE.inFrame) document.documentElement.classList.add('no-pele');

/**
 * Взвешенный подбор корней для текущего уровня:
 * ~70% из текущего уровня (state.level), ~30% на повторение предыдущих уровней
 */
function getWeightedRootsForCurrentLevel(filterFn = null) {
    const currentLvlRoots = DETAILED_ROOTS.filter(r => r.level === state.level && (!filterFn || filterFn(r)));
    const prevLvlRoots = DETAILED_ROOTS.filter(r => r.level < state.level && (!filterFn || filterFn(r)));

    if (prevLvlRoots.length === 0) return currentLvlRoots;
    if (currentLvlRoots.length === 0) return prevLvlRoots;

    // Возвращаем массив с весовым дублированием текущего уровня (3x), чтобы ~75% выборок приходилось на актуальную сложность
    return [...currentLvlRoots, ...currentLvlRoots, ...currentLvlRoots, ...prevLvlRoots];
}


/* ───── Звуки игр (владелец, 17.12.2026: «змейке — звуки: съела правильное — хороший звук, плохое — плохой»).
 * Web Audio, без файлов; только после касания или клавиши. Общая настройка звука игр сайта — `niflaot:lashon-sound`
 * (src/core/fx.ts, та же страница-источник), вибрация — `niflaot:lashon-vibe`. ───── */
let shSfxCtx = null;
function shSoundOn() { try { return localStorage.getItem('niflaot:lashon-sound') !== '0'; } catch (e) { return true; } }
function shVibeOn() { try { return localStorage.getItem('niflaot:lashon-vibe') !== '0'; } catch (e) { return true; } }
function setShSound(on) { try { localStorage.setItem('niflaot:lashon-sound', on ? '1' : '0'); } catch (e) {} }
/** вызвать на касании: после него браузер разрешает звук */
function shAudio() {
    try {
        shSfxCtx = shSfxCtx || new (window.AudioContext || window.webkitAudioContext)();
        if (shSfxCtx.state === 'suspended') shSfxCtx.resume();
    } catch (e) { shSfxCtx = null; }
    return shSfxCtx;
}
function shTone(ctx, f0, f1, at, len, type, vol) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + len + 0.02);
}
/** eat — нужная часть (n — сколько подряд: каждая на полтона выше), word — слово собрано, bad — лишняя часть,
 *  crash — в свой хвост, over — жизни кончились, go — змейка поползла */
function shSfx(kind, n) {
    if (shVibeOn() && navigator.vibrate) {
        if (kind === 'bad') navigator.vibrate(90);
        else if (kind === 'crash') navigator.vibrate([60, 40, 60]);
        else if (kind === 'over') navigator.vibrate(220);
    }
    if (!shSoundOn()) return;
    const ctx = shAudio();
    if (!ctx) return;
    const up = Math.pow(2, Math.min(10, Math.max(0, (n || 1) - 1)) / 12);
    if (kind === 'eat') {
        shTone(ctx, 660 * up, 660 * up, 0, 0.09, 'sine', 0.22);
        shTone(ctx, 990 * up, 1320 * up, 0.07, 0.14, 'triangle', 0.18);
    } else if (kind === 'word') {
        [523, 659, 784, 1047].forEach((f, i) => shTone(ctx, f, f, i * 0.09, 0.22, 'triangle', 0.2));
        shTone(ctx, 1568, 1568, 0.36, 0.35, 'sine', 0.12);
    } else if (kind === 'bad') {
        shTone(ctx, 240, 110, 0, 0.32, 'square', 0.12);
        shTone(ctx, 180, 90, 0.05, 0.3, 'sawtooth', 0.08);
    } else if (kind === 'crash') {
        shTone(ctx, 160, 50, 0, 0.4, 'sawtooth', 0.16);
        shTone(ctx, 90, 40, 0, 0.45, 'sine', 0.3);
    } else if (kind === 'over') {
        [392, 330, 262, 196].forEach((f, i) => shTone(ctx, f, f * 0.97, i * 0.18, 0.3, 'triangle', 0.18));
    } else if (kind === 'go') {
        shTone(ctx, 440, 660, 0, 0.1, 'sine', 0.12);
    }
}
