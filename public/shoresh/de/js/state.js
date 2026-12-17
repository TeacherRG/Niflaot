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

// «Поделиться» изнутри приложения: на весь экран верхняя панель сайта не видна — меню открывает страница сайта
function shoreshShare() {
    if (PELE.inFrame) {
        try {
            window.parent.postMessage({ shoresh: 'share' }, location.origin);
            return;
        } catch (e) {}
    }
    const url = location.href;
    if (navigator.share) navigator.share({ title: document.title, url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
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
