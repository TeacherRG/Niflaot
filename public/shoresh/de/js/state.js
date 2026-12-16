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
    coins: 15,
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
            coins: state.coins,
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
        if (typeof data.coins === 'number') state.coins = data.coins;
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
    state.coins = 15;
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
        const raw = prefix + (dropped1 ? '' : r1) + infix1 + (dropped2 ? '' : r2) + infix2 + (dropped3 ? '' : r3) + (r4 && !dropped4 ? r4 : '') + suffix;
        speakHebrew(raw);
    }
}

function speakDeconstructWord() {
    if (state.deconstruct.currentItem) {
        speakHebrew(state.deconstruct.currentItem.word.plain);
    }
}

function spendCoins(amount, reasonText) {
    if (state.coins < amount) {
        showToast(`Nicht genug Münzen! Du brauchst ${amount} Münzen (verdiene sie im Bereich „Spiele“).`, 'error');
        return false;
    }
    state.coins -= amount;
    saveProgress();
    if (reasonText) {
        showToast(`Abgebucht: ${amount} Münzen: ${reasonText}`, 'info');
    }
    return true;
}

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
