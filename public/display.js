const teamAName = document.getElementById('teamAName');
const teamAScore = document.getElementById('teamAScore');
const scoreTeamA = document.getElementById('scoreTeamA');
const currentTeamBanner = document.getElementById('currentTeamBanner');
const currentTeamPhotoWord = document.getElementById('currentTeamPhotoWord');
const currentTeamPhotoFinaleWord = document.getElementById('currentTeamPhotoFinaleWord');
const currentTeamPhotoFinaleGrab = document.getElementById('currentTeamPhotoFinaleGrab');
const teamANameTen = document.getElementById('teamANameTen');
const teamAScoreTen = document.getElementById('teamAScoreTen');
const scoreTeamATen = document.getElementById('scoreTeamATen');
const teamANameWord = document.getElementById('teamANameWord');
const teamANameGrab = document.getElementById('teamANameGrab');
const teamANameFinaleWord = document.getElementById('teamANameFinaleWord');
const teamANameFinaleGrab = document.getElementById('teamANameFinaleGrab');
const teamAScoreGrab = document.getElementById('teamAScoreGrab');
const scoreTeamAGrab = document.getElementById('scoreTeamAGrab');
const teamBName = document.getElementById('teamBName');
const teamBScore = document.getElementById('teamBScore');
const scoreTeamB = document.getElementById('scoreTeamB');
const teamBNameTen = document.getElementById('teamBNameTen');
const teamBNameWord = document.getElementById('teamBNameWord');
const teamBNameGrab = document.getElementById('teamBNameGrab');
const teamBNameFinaleWord = document.getElementById('teamBNameFinaleWord');
const teamBNameFinaleGrab = document.getElementById('teamBNameFinaleGrab');
const teamBScoreTen = document.getElementById('teamBScoreTen');
const scoreTeamBTen = document.getElementById('scoreTeamBTen');
const teamBScoreGrab = document.getElementById('teamBScoreGrab');
const scoreTeamBGrab = document.getElementById('scoreTeamBGrab');
const turnText = document.getElementById('turnText');
const patternText = document.getElementById('patternText');
const messageText = document.getElementById('messageText');
const turnTextTen = document.getElementById('turnTextTen');
const tenShuffleTrack = document.getElementById('tenShuffleTrack');
const messageTextTen = document.getElementById('messageTextTen');
const grabTeamText = document.getElementById('grabTeamText');
const grabRemaining = document.getElementById('grabRemaining');
const grabGreens = document.getElementById('grabGreens');
const grabLastBall = document.getElementById('grabLastBall');
const grabMessageText = document.getElementById('grabMessageText');
const grabCardGrid = document.getElementById('grabCardGrid');
const finaleTeamText = document.getElementById('finaleTeamText');
const finaleGrabTeamText = document.getElementById('finaleGrabTeamText');
const finaleSeconds = document.getElementById('finaleSeconds');
const finaleSolved = document.getElementById('finaleSolved');
const finaleDraws = document.getElementById('finaleDraws');
const finaleSolvedCard = document.getElementById('finaleSolvedCard');
const finaleDrawsCard = document.getElementById('finaleDrawsCard');
const finalePattern = document.getElementById('finalePattern');
const finaleLastBall = document.getElementById('finaleLastBall');
const finaleCardGrid = document.getElementById('finaleCardGrid');
const finaleMessageText = document.getElementById('finaleMessageText');
const finaleCardMessageText = document.getElementById('finaleCardMessageText');
const guessGrid = document.getElementById('guessGrid');
const finaleGuessGrid = document.getElementById('finaleGuessGrid');
const wordSolvedIndicator = document.getElementById('wordSolvedIndicator');
const teamAScoreFinaleWord = document.getElementById('teamAScoreFinaleWord');
const teamBScoreFinaleWord = document.getElementById('teamBScoreFinaleWord');
const teamAScoreFinaleGrab = document.getElementById('teamAScoreFinaleGrab');
const teamBScoreFinaleGrab = document.getElementById('teamBScoreFinaleGrab');
const scoreTeamAFinaleWord = document.getElementById('scoreTeamAFinaleWord');
const scoreTeamBFinaleWord = document.getElementById('scoreTeamBFinaleWord');
const scoreTeamAFinaleGrab = document.getElementById('scoreTeamAFinaleGrab');
const scoreTeamBFinaleGrab = document.getElementById('scoreTeamBFinaleGrab');
const teamAPhotoWord = document.getElementById('teamAPhotoWord');
const teamBPhotoWord = document.getElementById('teamBPhotoWord');
const teamAPhotoTen = document.getElementById('teamAPhotoTen');
const teamBPhotoTen = document.getElementById('teamBPhotoTen');
const teamAPhotoGrab = document.getElementById('teamAPhotoGrab');
const teamBPhotoGrab = document.getElementById('teamBPhotoGrab');
const teamAPhotoFinaleWord = document.getElementById('teamAPhotoFinaleWord');
const teamBPhotoFinaleWord = document.getElementById('teamBPhotoFinaleWord');
const teamAPhotoFinaleGrab = document.getElementById('teamAPhotoFinaleGrab');
const teamBPhotoFinaleGrab = document.getElementById('teamBPhotoFinaleGrab');
const teamANameLobby = document.getElementById('teamANameLobby');
const teamBNameLobby = document.getElementById('teamBNameLobby');
const teamAPhotoLobby = document.getElementById('teamAPhotoLobby');
const teamBPhotoLobby = document.getElementById('teamBPhotoLobby');
const teamANameStandings = document.getElementById('teamANameStandings');
const teamBNameStandings = document.getElementById('teamBNameStandings');
const teamAPhotoStandings = document.getElementById('teamAPhotoStandings');
const teamBPhotoStandings = document.getElementById('teamBPhotoStandings');
const teamAScoreStandings = document.getElementById('teamAScoreStandings');
const teamBScoreStandings = document.getElementById('teamBScoreStandings');
const lobbyTeams = document.getElementById('lobbyTeams');
const lobbyTeamBCard = document.getElementById('lobbyTeamBCard');
const standingsLayout = document.getElementById('standingsLayout');
const standingsTeamB = document.getElementById('standingsTeamB');
const scoreStripTen = document.getElementById('scoreStripTen');

const slideNoConnection = document.getElementById('slide-no-connection');
const slideWaiting = document.getElementById('slide-waiting');
const slideLobby = document.getElementById('slide-lobby');
const slideWord = document.getElementById('slide-word');
const slideTen = document.getElementById('slide-ten');
const slideGrab = document.getElementById('slide-grab');
const slideTussenstand = document.getElementById('slide-tussenstand');
const slideFinaleWord = document.getElementById('slide-finale-word');
const slideFinaleGrab = document.getElementById('slide-finale-grab');

const revealStates = {
  word: {
    displayedHistoryCount: 0,
    animating: false,
    shiftAnimating: false,
    shiftToken: null,
    lastRawHistoryCount: 0,
    lastShowBonusInputRow: false,
    revealedCells: 0,
    lossRevealAnimating: false,
    lossRevealCells: 0,
    lossRevealChars: null,
    lossRevealToken: null,
    lastWordToken: null,
    startPlayedToken: null,
    wonPlayedToken: null,
    lostPlayedToken: null,
    pendingOutcomeSound: null,
    pendingOutcomeToken: null,
    solvedAnimPlayed: false
  },
  finale: {
    displayedHistoryCount: 0,
    animating: false,
    shiftAnimating: false,
    shiftToken: null,
    lastRawHistoryCount: 0,
    lastShowBonusInputRow: false,
    revealedCells: 0,
    lossRevealAnimating: false,
    lossRevealCells: 0,
    lossRevealChars: null,
    lossRevealToken: null,
    lastWordToken: null,
    startPlayedToken: null,
    wonPlayedToken: null,
    lostPlayedToken: null,
    pendingOutcomeSound: null,
    pendingOutcomeToken: null,
    solvedAnimPlayed: false
  }
};

let latestState = null;
let previousState = null;
const audioManager = window.lingoAudioManager || null;
const tenRevealState = {
  lastToken: null,
  knownFixed: [],
  windows: new Map(),
  timers: []
};

function createCardAnimationState() {
  return {
    lastTeamKey: '',
    lastSignature: '',
    knownMarked: [],
    markWindows: new Map(),
    lingoShownSignature: '',
    lingoAnimation: null,
    newCardAnimation: null,
    timers: []
  };
}

const cardAnimationStates = {
  grab: createCardAnimationState(),
  finale: createCardAnimationState()
};

const SOUND_FILES = {
  begin: './sounds/begin.mp3',
  gewonnen: './sounds/gewonnen.mp3',
  verloren: './sounds/verloren.mp3',
  goed: './sounds/goed.mp3',
  oranje: './sounds/oranje.mp3',
  fout: './sounds/fout.mp3'
};

const SEQUENCE_SOUND_GAP_MS = 230;
const TEN_REVEAL_STAGGER_MS = 190;
const TEN_REVEAL_ANIM_MS = 520;

const TEAM_PHOTO_FALLBACK = './assets/avatar.png';

function applyDisplayTeamMode(singleTeamMode) {
  const hideTeamB = !!singleTeamMode;
  const teamBContainers = [
    scoreTeamBTen,
    scoreTeamBFinaleWord,
    scoreTeamBFinaleGrab,
    lobbyTeamBCard,
    standingsTeamB
  ];
  teamBContainers.forEach((element) => element?.classList.toggle('is-hidden', hideTeamB));
  scoreTeamB?.classList.toggle('is-empty-slot', hideTeamB);
  scoreTeamBGrab?.classList.toggle('is-empty-slot', hideTeamB);
  lobbyTeams?.classList.toggle('single-team', hideTeamB);
  standingsLayout?.classList.toggle('single-team', hideTeamB);
  scoreStripTen?.classList.toggle('single-team', hideTeamB);
}

function setTeamPhoto(imgEl, url, fallbackAlt) {
  if (!imgEl) return;
  const value = String(url || '').trim();
  imgEl.onerror = () => {
    if (imgEl.src.endsWith('/assets/avatar.png')) {
      imgEl.onerror = null;
      return;
    }
    imgEl.src = TEAM_PHOTO_FALLBACK;
  };
  imgEl.src = value || TEAM_PHOTO_FALLBACK;
  imgEl.alt = fallbackAlt || 'Team';
  imgEl.classList.remove('is-hidden');
}

function setAdaptiveTeamName(el, value) {
  if (!el) return;
  const text = String(value || '').trim() || 'TEAM';
  const length = text.length;
  el.textContent = text;
  el.classList.add('team-name-text');
  el.classList.toggle('is-long', length >= 12);
  el.classList.toggle('is-very-long', length >= 18);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = Math.floor(safe % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function playSound(name, fallbackMs = 420) {
  if (audioManager?.playMapped) {
    return audioManager.playMapped(name, { fallbackMs });
  }
  const src = SOUND_FILES[name];
  if (!src) return Promise.resolve();
  return new Promise((resolve) => {
    const audio = new Audio(src);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });
    audio.play().catch(finish);
    setTimeout(finish, fallbackMs);
  });
}

function getMarkedCountByTeam(state, teamIndex) {
  const marked = state?.teams?.[teamIndex]?.card?.marked;
  return Array.isArray(marked) ? marked.length : 0;
}

function getLastDrawKey(state) {
  const last = state?.pot?.lastDraws?.[0];
  if (!last) return '';
  return `${last.kind}:${last.value}`;
}

function handleTransitionSounds(previous, state) {
  if (!audioManager || !previous) return;

  const messageChanged = String(previous.message || '') !== String(state.message || '');
  const invalidWordRejected = messageChanged
    && /(woord staat niet in woordenlijst|ongeldige poging\/te laat)/i.test(String(state.message || ''));

  const inWordRound = state.phase === 'hoofdspel'
    && state.scene === 'woord'
    && !state.rounds?.completed
    && !state.grabPhase?.active
    && state.currentWord?.roundType === 'word';

  const turnSwitchedMidTurn = inWordRound
    && previous.activeTeam !== state.activeTeam
    && Number(state.currentWord?.attempts || 0) > 0
    && !invalidWordRejected
    && !state.currentWord?.solved;
  if (turnSwitchedMidTurn) {
    audioManager.playEvent('turnSwitch', { fallbackMs: 700 });
  }

  const prevLastDraw = getLastDrawKey(previous);
  const nextLastDraw = getLastDrawKey(state);
  const inGrabPhase = !!state.grabPhase?.active;
  if (inGrabPhase && nextLastDraw && prevLastDraw !== nextLastDraw) {
    audioManager.stopChannel?.('soundboardGreen');
    const drawKind = String(state.pot?.lastDraws?.[0]?.kind || '');
    if (drawKind === 'red') {
      audioManager.playEvent('grabRedBall', { fallbackMs: 900 });
    } else if (drawKind === 'green') {
      audioManager.playEvent('grabGreenBall', { fallbackMs: 900 });
    } else {
      audioManager.playEvent('grabDraw', { fallbackMs: 650 });
    }
  }

  const previousGreenToken = Number(previous.soundboard?.greenToken || 0);
  const currentGreenToken = Number(state.soundboard?.greenToken || 0);
  if (currentGreenToken > previousGreenToken) {
    audioManager.playEventOnChannel?.('soundboardGreen', 'soundboardGreen', { fallbackMs: 0 });
  }

  const markedIncreased = [0, 1].some((teamIndex) => getMarkedCountByTeam(state, teamIndex) > getMarkedCountByTeam(previous, teamIndex));
  if (markedIncreased) {
    audioManager.playEvent('cardMarked', { fallbackMs: 650 });
  }

  const lingoOrThreeGreenTriggered = [0, 1].some((teamIndex) => {
    const prevTeam = previous.teams?.[teamIndex] || {};
    const nextTeam = state.teams?.[teamIndex] || {};
    const lingoIncreased = Number(nextTeam.lingoCount || 0) > Number(prevTeam.lingoCount || 0);
    const hitThreeGreen = Number(nextTeam.greens || 0) >= 3 && Number(prevTeam.greens || 0) < 3;
    return lingoIncreased || hitThreeGreen;
  });
  if (lingoOrThreeGreenTriggered) {
    audioManager.playEvent('lingoOrThreeGreen', { fallbackMs: 900 });
  }

  const tenMessageChanged = messageChanged;
  const inTenRoundContext = state.phase === 'hoofdspel' && state.scene === 'tien';
  if (inTenRoundContext && tenMessageChanged) {
    const message = String(state.message || '').toLowerCase();
    if (message.includes('raadt het tienletterwoord')) {
      audioManager.playMapped('gewonnen', { fallbackMs: 900 });
    } else if (message.includes('antwoordt fout') || message.includes('beide teams antwoorden fout')) {
      audioManager.playMapped('verloren', { fallbackMs: 900 });
    }
  }

  if (invalidWordRejected) {
    audioManager.playEvent('invalidWord', { random: true, fallbackMs: 0 });
  }

  const inFinaleWordPhase = state.phase === 'finale'
    && state.scene === 'finale'
    && !state.finale?.cardPhase
    && !state.currentWord?.solved;

  if ((state.phase === 'hoofdspel' && state.scene === 'woord' && !state.rounds?.completed && !state.currentWord?.solved && !state.grabPhase?.active) || inFinaleWordPhase) {
    const attemptNow = Math.max(1, Math.min(6, Number(state.currentWord?.attempts || 0) + 1));
    audioManager.playAttemptMusic(attemptNow);
  } else {
    audioManager.stopMusic();
  }
}

function isBeginWord(state) {
  const roundType = state.currentWord?.roundType;
  const length = Number(state.currentWord?.length || 0);
  return (roundType === 'word' && [5, 6, 7, 8].includes(length)) || roundType === 'finale';
}

function getWordToken(state) {
  if (!state.currentWord) return null;
  const roundType = state.currentWord.roundType || '-';
  const length = Number(state.currentWord.length || 0);
  const firstLetter = state.currentWord.firstLetter || '-';
  const roundIndex = Number(state.rounds?.index ?? -1);
  const finaleSolved = Number(state.finale?.solved ?? 0);
  return `${state.phase}|${state.scene}|${roundIndex}|${roundType}|${length}|${firstLetter}|${finaleSolved}`;
}

function resetRevealState(manager, wordToken) {
  manager.displayedHistoryCount = 0;
  manager.animating = false;
  manager.shiftAnimating = false;
  manager.shiftToken = null;
  manager.lastRawHistoryCount = 0;
  manager.lastShowBonusInputRow = false;
  manager.revealedCells = 0;
  manager.lossRevealAnimating = false;
  manager.lossRevealCells = 0;
  manager.lossRevealChars = null;
  manager.lossRevealToken = null;
  manager.lastWordToken = wordToken;
  manager.wonPlayedToken = null;
  manager.lostPlayedToken = null;
  manager.pendingOutcomeSound = null;
  manager.pendingOutcomeToken = null;
}

function getOpenedSolutionChars(state) {
  const length = Number(state?.currentWord?.length || 0);
  if (!length) return null;
  const opened = Array.isArray(state?.currentWord?.opened)
    ? state.currentWord.opened.slice(0, length).map((letter) => String(letter || '').toUpperCase())
    : [];
  if (opened.length !== length) return null;
  if (opened.some((letter) => !letter || letter === '_')) return null;
  return opened;
}

function shouldRunLossRevealAnimation(manager, state, historyLength) {
  if (!manager || !state?.currentWord) return false;
  if (state.currentWord.solved) return false;
  if (!['word', 'finale'].includes(String(state.currentWord.roundType || ''))) return false;
  const message = String(state.message || '');
  const isExplicitLossState = !!state.rounds?.completed
    || /oplossing\s*:/i.test(message);
  if (!isExplicitLossState) return false;
  const token = getWordToken(state);
  if (!token || manager.lostPlayedToken === token) return false;
  if (manager.animating || manager.lossRevealAnimating) return false;
  if (manager.displayedHistoryCount < historyLength) return false;
  return !!getOpenedSolutionChars(state);
}

async function animateLossRevealRow(manager, state) {
  if (!manager || manager.lossRevealAnimating) return;
  const token = getWordToken(state);
  const chars = getOpenedSolutionChars(state);
  if (!token || !chars?.length) return;

  manager.lossRevealAnimating = true;
  manager.lossRevealToken = token;
  manager.lossRevealChars = chars;
  manager.lossRevealCells = 0;
  if (latestState) render(latestState);

  for (let col = 0; col < chars.length; col += 1) {
    manager.lossRevealCells = col + 1;
    if (latestState) render(latestState);
    await playSound('goed', 340);
    if (col < chars.length - 1) {
      await delay(SEQUENCE_SOUND_GAP_MS);
    }
  }

  manager.lossRevealAnimating = false;
  manager.lostPlayedToken = token;
  if (manager.shiftAnimating) {
    manager.shiftAnimating = false;
    manager.shiftToken = null;
  }
  if (latestState) render(latestState);
  await playSound('verloren', 900);
}

function queueOutcomeSound(manager, wordToken, soundName) {
  manager.pendingOutcomeSound = soundName;
  manager.pendingOutcomeToken = wordToken;
}

function maybePlayQueuedOutcome(manager, state) {
  if (!manager?.pendingOutcomeSound || !manager?.pendingOutcomeToken) return;
  const currentToken = getWordToken(state);
  if (!currentToken || currentToken !== manager.pendingOutcomeToken) return;
  const historyLen = (state.history || []).length;
  if (manager.animating || manager.displayedHistoryCount < historyLen) return;

  const soundName = manager.pendingOutcomeSound;
  manager.pendingOutcomeSound = null;
  manager.pendingOutcomeToken = null;
  if (soundName === 'gewonnen') manager.wonPlayedToken = currentToken;
  if (soundName === 'verloren') manager.lostPlayedToken = currentToken;
  playSound(soundName, 900);
}

async function animateNextGuess(manager, state, boardKey) {
  if (manager.animating) return;
  const history = state.history || [];
  const length = Number(state.currentWord?.length || 5);
  if (!length || manager.displayedHistoryCount >= history.length) return;

  manager.animating = true;
  manager.revealedCells = 0;
  const entry = history[manager.displayedHistoryCount];

  for (let col = 0; col < length; col += 1) {
    manager.revealedCells = col + 1;
    if (latestState) render(latestState);

    const cellState = entry?.result?.[col]?.state;
    const soundName = cellState === 'correct'
      ? 'goed'
      : cellState === 'present'
        ? 'oranje'
        : cellState === 'invalid'
          ? null
          : 'fout';
    if (soundName) playSound(soundName, 340);
    if (col < length - 1) {
      await delay(SEQUENCE_SOUND_GAP_MS);
    }
  }

  manager.displayedHistoryCount += 1;
  manager.revealedCells = 0;
  manager.animating = false;
  if (latestState) render(latestState);

  if (latestState && (latestState.history || []).length > manager.displayedHistoryCount) {
    await animateNextGuess(manager, latestState, boardKey);
    return;
  }

  if (manager.shiftAnimating && !shouldRunLossRevealAnimation(manager, latestState, (latestState?.history || []).length)) {
    await delay(200);
    manager.shiftAnimating = false;
    manager.shiftToken = null;
    if (latestState) render(latestState);
  }

  if (latestState) {
    maybePlayQueuedOutcome(manager, latestState);
  }
}

function wsUrl() {
  if (window.location.protocol === 'file:' || !window.location.host) {
    return 'ws://localhost:4310';
  }
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${window.location.host}`;
}

function getTenRoundToken(state) {
  if (!state || state.scene !== 'tien') return '';
  const roundIndex = Number(state.rounds?.index ?? -1);
  const roundType = String(state.currentWord?.roundType || '');
  const solution = String(state.currentWord?.solution || '');
  return `${state.phase}|${state.scene}|${roundIndex}|${roundType}|${solution}`;
}

function clearTenRevealTimers() {
  tenRevealState.timers.forEach((timer) => clearTimeout(timer));
  tenRevealState.timers = [];
}

function scheduleTenRevealRender(token, delayMs) {
  const timer = setTimeout(() => {
    if (!latestState) return;
    if (getTenRoundToken(latestState) !== token) return;
    render(latestState);
  }, Math.max(0, Number(delayMs || 0)));
  tenRevealState.timers.push(timer);
}

function scheduleTenRevealAudio(token, delayMs) {
  if (!audioManager?.playEvent) return;
  const timer = setTimeout(() => {
    if (!latestState) return;
    if (getTenRoundToken(latestState) !== token) return;
    audioManager.playEvent('tenLetterReveal', { fallbackMs: 380 });
  }, Math.max(0, Number(delayMs || 0)));
  tenRevealState.timers.push(timer);
}

function clearCardAnimationTimers(cardAnimState) {
  cardAnimState.timers.forEach((timer) => clearTimeout(timer));
  cardAnimState.timers = [];
}

function scheduleCardAnimationRender(cardAnimState, delayMs) {
  const timer = setTimeout(() => {
    if (latestState) render(latestState);
  }, Math.max(0, Number(delayMs || 0)));
  cardAnimState.timers.push(timer);
}

function getWinningLineIndexes(card) {
  const numbers = card?.numbers || [];
  const markedSet = new Set(card?.marked || []);
  if (numbers.length < 25) return null;

  for (let row = 0; row < 5; row += 1) {
    const indexes = Array.from({ length: 5 }, (_, offset) => row * 5 + offset);
    if (indexes.every((idx) => markedSet.has(numbers[idx]))) return indexes;
  }

  for (let col = 0; col < 5; col += 1) {
    const indexes = Array.from({ length: 5 }, (_, offset) => offset * 5 + col);
    if (indexes.every((idx) => markedSet.has(numbers[idx]))) return indexes;
  }

  const diagonalMain = [0, 6, 12, 18, 24];
  if (diagonalMain.every((idx) => markedSet.has(numbers[idx]))) return diagonalMain;

  const diagonalBottomLeftToTopRight = [20, 16, 12, 8, 4];
  if (diagonalBottomLeftToTopRight.every((idx) => markedSet.has(numbers[idx]))) return diagonalBottomLeftToTopRight;

  return null;
}

function getPotentialLingoIndexes(card) {
  const numbers = card?.numbers || [];
  const markedSet = new Set(card?.marked || []);
  if (numbers.length < 25) return new Set();

  const potentialIndexes = new Set();
  const allLines = [];

  // Alle rijen
  for (let row = 0; row < 5; row += 1) {
    allLines.push(Array.from({ length: 5 }, (_, offset) => row * 5 + offset));
  }

  // Alle kolommen
  for (let col = 0; col < 5; col += 1) {
    allLines.push(Array.from({ length: 5 }, (_, offset) => offset * 5 + col));
  }

  // Diagonalen
  allLines.push([0, 6, 12, 18, 24]);
  allLines.push([20, 16, 12, 8, 4]);

  // Voor elke lijn: alleen als precies 4 van de 5 cijfers zijn gemarkeerd, markeer het resterende cijfer
  allLines.forEach((lineIndexes) => {
    const unmarkedInLine = lineIndexes.filter((idx) => !markedSet.has(numbers[idx]));
    if (unmarkedInLine.length === 1) {
      // Precies 4 van de 5 zijn gemarkeerd, dus dit ene cijfer kan LINGO completeren
      unmarkedInLine.forEach((idx) => potentialIndexes.add(idx));
    }
  });

  return potentialIndexes;
}

function startNewCardAnimation(cardAnimState, markedCount) {
  const now = Date.now();
  const totalCells = 25;
  const targetCount = Math.max(0, Math.min(totalCells, Number(markedCount || 0)));
  const order = Array.from({ length: totalCells }, (_, idx) => idx).sort(() => Math.random() - 0.5);
  const stepMs = 58;
  const durationMs = stepMs * Math.max(1, targetCount) + 180;

  cardAnimState.newCardAnimation = {
    startAt: now,
    stepMs,
    order,
    targetCount,
    endAt: now + durationMs
  };

  for (let i = 0; i <= targetCount + 1; i += 1) {
    scheduleCardAnimationRender(cardAnimState, i * stepMs);
  }
  scheduleCardAnimationRender(cardAnimState, durationMs + 30);
}

function startLingoAnimation(cardAnimState, card) {
  const lineIndexes = getWinningLineIndexes(card);
  if (!lineIndexes || lineIndexes.length !== 5) return;
  const now = Date.now();
  const stepMs = 170;
  const holdMs = 900;
  const durationMs = stepMs * 5 + holdMs;

  cardAnimState.lingoAnimation = {
    startAt: now,
    stepMs,
    lineIndexes,
    endAt: now + durationMs
  };

  for (let i = 0; i <= 5; i += 1) {
    scheduleCardAnimationRender(cardAnimState, i * stepMs);
  }
  scheduleCardAnimationRender(cardAnimState, durationMs + 30);
}

function renderNumberCard(target, card, cardAnimState, teamKey) {
  if (!target) return;
  const numbers = card?.numbers || [];
  const marked = card?.marked || [];
  const signature = numbers.join(',');

  if (cardAnimState.lastTeamKey !== teamKey) {
    clearCardAnimationTimers(cardAnimState);
    cardAnimState.lastTeamKey = teamKey;
    cardAnimState.lastSignature = signature;
    cardAnimState.knownMarked = marked.slice();
    cardAnimState.markWindows = new Map();
    cardAnimState.newCardAnimation = null;
    cardAnimState.lingoAnimation = null;
    cardAnimState.lingoShownSignature = '';
  }

  const cardChanged = cardAnimState.lastSignature && signature && cardAnimState.lastSignature !== signature;
  if (cardChanged) {
    clearCardAnimationTimers(cardAnimState);
    cardAnimState.markWindows = new Map();
    cardAnimState.lingoAnimation = null;
    cardAnimState.lingoShownSignature = '';
    startNewCardAnimation(cardAnimState, marked.length);
    cardAnimState.knownMarked = marked.slice();
  } else {
    const previousMarked = new Set(cardAnimState.knownMarked || []);
    const newlyMarked = marked.filter((value) => !previousMarked.has(value));
    if (newlyMarked.length) {
      const now = Date.now();
      newlyMarked.forEach((value) => {
        const cellIndex = numbers.indexOf(value);
        if (cellIndex < 0) return;
        cardAnimState.markWindows.set(cellIndex, { startAt: now, endAt: now + 420 });
      });
      cardAnimState.knownMarked = marked.slice();
      scheduleCardAnimationRender(cardAnimState, 12);
      scheduleCardAnimationRender(cardAnimState, 460);
    }
  }

  if (card?.lingo && signature && cardAnimState.lingoShownSignature !== signature) {
    startLingoAnimation(cardAnimState, card);
    cardAnimState.lingoShownSignature = signature;
  }

  cardAnimState.lastSignature = signature;

  const now = Date.now();
  cardAnimState.markWindows.forEach((windowState, cellIndex) => {
    if (!windowState || Number(windowState.endAt || 0) < now) {
      cardAnimState.markWindows.delete(cellIndex);
    }
  });

  const newCardAnim = cardAnimState.newCardAnimation;
  const newCardActive = !!newCardAnim && now <= Number(newCardAnim.endAt || 0);
  if (!newCardActive) cardAnimState.newCardAnimation = null;
  const preMarkCount = newCardActive
    ? Math.max(0, Math.min(newCardAnim.targetCount, Math.floor((now - newCardAnim.startAt) / newCardAnim.stepMs) + 1))
    : 0;

  const lingoAnim = cardAnimState.lingoAnimation;
  const lingoActive = !!lingoAnim && now <= Number(lingoAnim.endAt || 0);
  if (!lingoActive) cardAnimState.lingoAnimation = null;
  const lingoLetterCount = lingoActive
    ? Math.max(0, Math.min(5, Math.floor((now - lingoAnim.startAt) / lingoAnim.stepMs) + 1))
    : 0;
  const lineIndexToLetter = new Map();
  if (lingoActive) {
    const letters = ['L', 'I', 'N', 'G', 'O'];
    lingoAnim.lineIndexes.forEach((cellIndex, letterIndex) => {
      if (letterIndex < lingoLetterCount) {
        lineIndexToLetter.set(cellIndex, letters[letterIndex]);
      }
    });
  }

  const markedSet = new Set(marked);
  const potentialIndexes = getPotentialLingoIndexes(card);
  
  target.innerHTML = '';
  for (let i = 0; i < 25; i += 1) {
    const value = numbers[i];
    const cell = document.createElement('div');
    cell.className = 'grab-card-cell';

    const isMarked = value != null && markedSet.has(value);
    const isPotential = !isMarked && potentialIndexes.has(i);
    const isPreMarked = newCardActive
      && newCardAnim.order.indexOf(i) >= 0
      && newCardAnim.order.indexOf(i) < preMarkCount;
    const markWindow = cardAnimState.markWindows.get(i);
    const isMarkAnimating = !!markWindow && now >= markWindow.startAt && now <= markWindow.endAt;

    if (isPreMarked) {
      cell.classList.add('pre-mark');
    } else if (isMarked) {
      cell.classList.add('marked');
    }
    if (isMarkAnimating) cell.classList.add('mark-pop');
    if (isPotential) cell.classList.add('potential-lingo');

    cell.textContent = value != null ? String(value) : '-';

    const lingoLetter = lineIndexToLetter.get(i);
    if (lingoLetter) {
      const overlay = document.createElement('span');
      overlay.className = 'lingo-letter';
      overlay.textContent = lingoLetter;
      cell.appendChild(overlay);
    }

    target.appendChild(cell);
  }
}

function splitLingoUnits(word) {
  const units = [];
  for (let i = 0; i < word.length; i += 1) {
    if (word[i] === 'i' && word[i + 1] === 'j') {
      units.push('ij');
      i += 1;
      continue;
    }
    units.push(word[i]);
  }
  return units;
}

function renderGuessGrid(target, state, manager, isActiveBoard) {
  if (!target) return;
  const length = Number(state.currentWord?.length || 5);
  const baseRows = 5;
  const rawHistory = state.history || [];
  const bonusAttemptActive = !!state.currentWord?.bonusAttemptActive;
  const showBonusInputRow = bonusAttemptActive && !state.currentWord?.solved && !state.rounds?.completed && rawHistory.length < 6;
  const wordToken = getWordToken(state);
  if (isActiveBoard && manager && wordToken && manager.lastWordToken !== wordToken) {
    resetRevealState(manager, wordToken);
  }
  const lossRevealActive = !!(manager
    && manager.lossRevealToken === wordToken
    && Array.isArray(manager.lossRevealChars)
    && manager.lossRevealChars.length === length);
  const reservedRows = (showBonusInputRow ? 1 : 0) + (lossRevealActive ? 1 : 0);
  const visibleHistoryRows = Math.max(0, baseRows - reservedRows);
  if (isActiveBoard && manager) {
    const previousRawHistoryCount = Number(manager.lastRawHistoryCount || 0);
    const rawHistoryIncreased = rawHistory.length > previousRawHistoryCount;
    const previousShowBonusInputRow = !!manager.lastShowBonusInputRow;
    const bonusRowActivated = showBonusInputRow && !previousShowBonusInputRow && rawHistory.length >= baseRows;
    const historyExceedsVisible = rawHistory.length > visibleHistoryRows;
    const shouldStartShift = (rawHistoryIncreased && historyExceedsVisible) || bonusRowActivated;

    if (shouldStartShift && wordToken) {
      const shiftToken = `${wordToken}|${rawHistory.length}|${lossRevealActive}|${bonusRowActivated}`;
      if (manager.shiftToken !== shiftToken) {
        manager.shiftAnimating = true;
        manager.shiftToken = shiftToken;
      }
    }

    manager.lastRawHistoryCount = rawHistory.length;
    manager.lastShowBonusInputRow = showBonusInputRow;
  }

  const shiftActive = !!(isActiveBoard && manager && manager.shiftAnimating);
  const displayRows = shiftActive ? visibleHistoryRows + 1 : visibleHistoryRows;
  const history = rawHistory.slice(-displayRows);
  const historyStartIndex = Math.max(0, rawHistory.length - history.length);
  const rows = Math.max(baseRows, history.length + (showBonusInputRow ? 1 : 0) + (lossRevealActive ? 1 : 0));
  const previewUnits = splitLingoUnits(String(state.liveGuessPreview || '')).slice(0, length);
  const previewRowIndex = history.length < rows ? history.length : -1;
  const opened = Array.isArray(state.currentWord?.opened)
    ? state.currentWord.opened.slice(0, length).map((letter) => String(letter || '').toUpperCase())
    : [];
  const canShowGifted = !state.currentWord?.solved && !state.rounds?.completed;
  if (isActiveBoard && manager && wordToken) {
    const shouldPlayBegin = isBeginWord(state)
      && !state.currentWord?.solved
      && !state.rounds?.completed
      && Number(state.currentWord?.attempts || 0) === 0
      && (state.history?.length || 0) === 0
      && manager.startPlayedToken !== wordToken;
    if (shouldPlayBegin) {
      manager.startPlayedToken = wordToken;
      playSound('begin', 900);
    }

    const shouldPlayWon = !!state.currentWord?.solved && manager.wonPlayedToken !== wordToken;
    if (shouldPlayWon) {
      queueOutcomeSound(manager, wordToken, 'gewonnen');
    }

  }

  if (isActiveBoard && manager && state.currentWord && ['word', 'finale'].includes(state.currentWord.roundType)) {
    if ((rawHistory.length < manager.displayedHistoryCount) || (rawHistory.length === 0 && manager.displayedHistoryCount !== 0)) {
      manager.displayedHistoryCount = rawHistory.length;
      manager.revealedCells = 0;
      manager.animating = false;
    }
    if (!manager.animating && rawHistory.length > manager.displayedHistoryCount) {
      animateNextGuess(manager, state, isActiveBoard ? 'active' : 'inactive');
    }

    if (shouldRunLossRevealAnimation(manager, state, rawHistory.length)) {
      animateLossRevealRow(manager, state);
    }

    maybePlayQueuedOutcome(manager, state);
  }

  const fullyRevealedRawCount = (isActiveBoard && manager) ? manager.displayedHistoryCount : rawHistory.length;
  const partialRowRawIndex = (isActiveBoard && manager && manager.animating) ? manager.displayedHistoryCount : -1;
  const partialRevealCells = (isActiveBoard && manager && manager.animating) ? manager.revealedCells : 0;

  target.innerHTML = '';
  target.style.setProperty('--grid-cols', String(length));
  target.classList.toggle('is-shifting', shiftActive);

  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    const row = document.createElement('div');
    row.className = 'guess-grid-row';

    const isLossRevealRow = lossRevealActive && rowIndex === history.length;
    const entry = history[rowIndex];
    const rawRowIndex = historyStartIndex + rowIndex;
    for (let col = 0; col < length; col += 1) {
      const cell = document.createElement('span');
      cell.className = 'guess-cell';
      if (isLossRevealRow) {
        const revealCount = Number(manager?.lossRevealCells || 0);
        const shown = col < revealCount || !manager?.lossRevealAnimating;
        cell.textContent = shown ? String(manager.lossRevealChars[col] || '·') : '·';
      } else if (entry?.result?.[col]) {
        const isFullyRevealedRow = rawRowIndex < fullyRevealedRawCount;
        const isPartialRevealCell = rawRowIndex === partialRowRawIndex && col < partialRevealCells;
        if (isFullyRevealedRow || isPartialRevealCell) {
          cell.classList.add(entry.result[col].state);
        }
        cell.textContent = entry.result[col].char;
      } else if (rowIndex === previewRowIndex && previewUnits.length > 0 && previewUnits[col]) {
        cell.classList.add('typing');
        cell.textContent = previewUnits[col].toUpperCase();
      } else if (canShowGifted && rowIndex === previewRowIndex && opened[col] && opened[col] !== '_') {
        cell.classList.add('gifted');
        cell.textContent = opened[col];
      } else {
        cell.textContent = '·';
      }
      row.appendChild(cell);
    }

    target.appendChild(row);
  }
}

function renderGrabCard(state) {
  if (!grabCardGrid) return;
  const grabTeamIndex = Number.isInteger(state.grabPhase?.teamIndex) ? state.grabPhase.teamIndex : state.activeTeam;
  const team = state.teams?.[grabTeamIndex];
  renderNumberCard(grabCardGrid, team?.card || null, cardAnimationStates.grab, `grab:${grabTeamIndex}`);
}

function renderFinaleCard(state) {
  if (!finaleCardGrid) return;
  const team = state.teams?.[state.activeTeam];
  renderNumberCard(finaleCardGrid, team?.card || null, cardAnimationStates.finale, `finale:${state.activeTeam}`);
}

function renderTenShuffle(state) {
  if (!tenShuffleTrack) return;
  const displayUnits = state.currentWord?.tenDisplay || [];
  const fixed = state.currentWord?.tenFixed || [];
  const token = getTenRoundToken(state);

  if (token !== tenRevealState.lastToken) {
    clearTenRevealTimers();
    tenRevealState.lastToken = token;
    tenRevealState.knownFixed = [];
    tenRevealState.windows = new Map();
  }

  const fixedFlags = displayUnits.map((_, index) => !!fixed[index]);
  const knownFixed = Array.isArray(tenRevealState.knownFixed) ? tenRevealState.knownFixed : [];
  const newlyFixedIndexes = [];
  for (let index = 0; index < fixedFlags.length; index += 1) {
    if (fixedFlags[index] && !knownFixed[index]) {
      newlyFixedIndexes.push(index);
    }
  }

  if (newlyFixedIndexes.length > 0 && token) {
    const now = Date.now();
    newlyFixedIndexes.forEach((cellIndex, order) => {
      const delayMs = order * TEN_REVEAL_STAGGER_MS;
      const startAt = now + delayMs;
      const endAt = startAt + TEN_REVEAL_ANIM_MS;
      tenRevealState.windows.set(cellIndex, { startAt, endAt });
      scheduleTenRevealAudio(token, delayMs);
      scheduleTenRevealRender(token, delayMs);
      scheduleTenRevealRender(token, delayMs + TEN_REVEAL_ANIM_MS + 24);
    });
  }

  tenRevealState.knownFixed = fixedFlags.slice();

  const now = Date.now();
  tenRevealState.windows.forEach((windowState, cellIndex) => {
    if (!windowState || Number(windowState.endAt || 0) < now - 24) {
      tenRevealState.windows.delete(cellIndex);
    }
  });

  tenShuffleTrack.innerHTML = '';
  displayUnits.forEach((unit, index) => {
    const cell = document.createElement('span');
    const isFixed = !!fixed[index];
    const revealWindow = tenRevealState.windows.get(index) || null;
    const revealPending = !!revealWindow && now < revealWindow.startAt;
    const revealAnimating = !!revealWindow && now >= revealWindow.startAt && now <= revealWindow.endAt;
    const showAsFixed = isFixed && !revealPending;

    cell.className = `ten-shuffle-cell${showAsFixed ? ' fixed' : ' shuffled'}`;
    if (revealAnimating) cell.classList.add('revealing');
    cell.textContent = revealPending
      ? '_'
      : String(unit || '_').toUpperCase();
    tenShuffleTrack.appendChild(cell);
  });
}

function showSlide(name) {
  [slideNoConnection, slideWaiting, slideLobby, slideWord, slideTen, slideGrab, slideTussenstand, slideFinaleWord, slideFinaleGrab].forEach((el) => el.classList.remove('is-active'));
  if (name === 'no-connection') slideNoConnection.classList.add('is-active');
  if (name === 'waiting') slideWaiting.classList.add('is-active');
  if (name === 'lobby') slideLobby.classList.add('is-active');
  if (name === 'word') slideWord.classList.add('is-active');
  if (name === 'ten') slideTen.classList.add('is-active');
  if (name === 'grab') slideGrab.classList.add('is-active');
  if (name === 'tussenstand') slideTussenstand.classList.add('is-active');
  if (name === 'finale-word') slideFinaleWord.classList.add('is-active');
  if (name === 'finale-grab') slideFinaleGrab.classList.add('is-active');
}

function render(state) {
  handleTransitionSounds(previousState, state);
  latestState = state;
  const singleTeamMode = state.gameMode === 'single';
  applyDisplayTeamMode(singleTeamMode);
  const a = state.teams?.[0];
  const b = state.teams?.[1];
  if (!a || !b) return;

  const isFirstWordLobby = state.phase === 'hoofdspel'
    && state.scene === 'woord'
    && Number(state.rounds?.index || 0) === 0
    && !state.rounds?.completed
    && state.currentWord?.roundType === 'word'
    && Number(state.currentWord?.attempts || 0) === 0
    && (state.history || []).length === 0
    && !state.currentWord?.solved
    && !state.firstWordStarted;

  if (state.phase === 'wachtkamer') showSlide('waiting');
  else if (isFirstWordLobby) showSlide('lobby');
  else if (state.scene === 'tussenstand') showSlide('tussenstand');
  else if (state.scene === 'grab' || state.grabPhase?.active) showSlide('grab');
  else if (state.scene === 'tien') showSlide('ten');
  else if (state.scene === 'finale') showSlide(state.finale?.cardPhase ? 'finale-grab' : 'finale-word');
  else showSlide('word');

  setAdaptiveTeamName(teamAName, a.name);
  setAdaptiveTeamName(teamANameWord, a.name);
  setAdaptiveTeamName(teamANameGrab, a.name);
  setAdaptiveTeamName(teamANameFinaleWord, a.name);
  setAdaptiveTeamName(teamANameFinaleGrab, a.name);
  setAdaptiveTeamName(teamANameLobby, a.name);
  teamAScore.textContent = a.score;
  setAdaptiveTeamName(teamANameTen, a.name);
  teamAScoreTen.textContent = a.score;
  if (teamAScoreGrab) teamAScoreGrab.textContent = a.score;

  if (singleTeamMode) {
    if (teamBName) teamBName.textContent = '';
    if (teamBNameWord) teamBNameWord.textContent = '';
    if (teamBNameGrab) teamBNameGrab.textContent = '';
    if (teamBNameFinaleWord) teamBNameFinaleWord.textContent = '';
    if (teamBNameFinaleGrab) teamBNameFinaleGrab.textContent = '';
    if (teamBNameLobby) teamBNameLobby.textContent = '';
    if (teamBScore) teamBScore.textContent = '';
    if (teamBNameTen) teamBNameTen.textContent = '';
    if (teamBScoreTen) teamBScoreTen.textContent = '';
    if (teamBScoreGrab) teamBScoreGrab.textContent = '';
    if (teamBPhotoGrab) teamBPhotoGrab.classList.add('is-hidden');
  } else {
    setAdaptiveTeamName(teamBName, b.name);
    setAdaptiveTeamName(teamBNameWord, b.name);
    setAdaptiveTeamName(teamBNameGrab, b.name);
    setAdaptiveTeamName(teamBNameFinaleWord, b.name);
    setAdaptiveTeamName(teamBNameFinaleGrab, b.name);
    setAdaptiveTeamName(teamBNameLobby, b.name);
    teamBScore.textContent = b.score;
    setAdaptiveTeamName(teamBNameTen, b.name);
    teamBScoreTen.textContent = b.score;
    if (teamBScoreGrab) teamBScoreGrab.textContent = b.score;
  }
  if (teamAScoreFinaleWord) teamAScoreFinaleWord.textContent = a.score;
  if (teamBScoreFinaleWord) teamBScoreFinaleWord.textContent = singleTeamMode ? '' : b.score;
  if (teamAScoreFinaleGrab) teamAScoreFinaleGrab.textContent = a.score;
  if (teamBScoreFinaleGrab) teamBScoreFinaleGrab.textContent = singleTeamMode ? '' : b.score;
  setTeamPhoto(teamAPhotoWord, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoWord, b.photoUrl, b.name);
  setTeamPhoto(teamAPhotoTen, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoTen, b.photoUrl, b.name);
  setTeamPhoto(teamAPhotoGrab, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoGrab, b.photoUrl, b.name);
  setTeamPhoto(teamAPhotoFinaleWord, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoFinaleWord, b.photoUrl, b.name);
  setTeamPhoto(teamAPhotoFinaleGrab, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoFinaleGrab, b.photoUrl, b.name);
  setTeamPhoto(teamAPhotoLobby, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoLobby, b.photoUrl, b.name);
  setAdaptiveTeamName(teamANameStandings, a.name);
  if (!singleTeamMode) setAdaptiveTeamName(teamBNameStandings, b.name);
  setTeamPhoto(teamAPhotoStandings, a.photoUrl, a.name);
  if (!singleTeamMode) setTeamPhoto(teamBPhotoStandings, b.photoUrl, b.name);
  if (teamAScoreStandings) teamAScoreStandings.textContent = a.score;
  if (teamBScoreStandings) teamBScoreStandings.textContent = singleTeamMode ? '' : b.score;

  scoreTeamA.classList.toggle('is-active-turn', state.activeTeam === 0);
  scoreTeamB.classList.toggle('is-active-turn', !singleTeamMode && state.activeTeam === 1);
  scoreTeamATen.classList.toggle('is-active-turn', state.activeTeam === 0);
  scoreTeamBTen.classList.toggle('is-active-turn', state.activeTeam === 1);
  if (scoreTeamAGrab) scoreTeamAGrab.classList.toggle('is-active-turn', state.activeTeam === 0);
  if (scoreTeamBGrab) scoreTeamBGrab.classList.toggle('is-active-turn', !singleTeamMode && state.activeTeam === 1);
  if (scoreTeamAFinaleWord) scoreTeamAFinaleWord.classList.toggle('is-active-turn', state.activeTeam === 0);
  if (scoreTeamBFinaleWord) scoreTeamBFinaleWord.classList.toggle('is-active-turn', state.activeTeam === 1);
  if (scoreTeamAFinaleGrab) scoreTeamAFinaleGrab.classList.toggle('is-active-turn', state.activeTeam === 0);
  if (scoreTeamBFinaleGrab) scoreTeamBFinaleGrab.classList.toggle('is-active-turn', state.activeTeam === 1);
  if (currentTeamBanner) {
    currentTeamBanner.textContent = (state.teams[state.activeTeam]?.name || '-').toUpperCase();
  }
  if (currentTeamPhotoWord) {
    const activeTeam = state.teams?.[state.activeTeam] || a;
    setTeamPhoto(currentTeamPhotoWord, activeTeam?.photoUrl, activeTeam?.name || 'Team');
  }
  if (currentTeamPhotoFinaleWord) {
    const activeTeam = state.teams?.[state.activeTeam] || a;
    setTeamPhoto(currentTeamPhotoFinaleWord, activeTeam?.photoUrl, activeTeam?.name || 'Finalist');
  }
  if (currentTeamPhotoFinaleGrab) {
    const activeTeam = state.teams?.[state.activeTeam] || a;
    setTeamPhoto(currentTeamPhotoFinaleGrab, activeTeam?.photoUrl, activeTeam?.name || 'Finalist');
  }

  if (turnText) turnText.textContent = `Beurt: ${state.teams[state.activeTeam]?.name || '-'}`;
  if (patternText) patternText.textContent = state.currentWord?.revealPattern || '_ _ _ _ _';
  if (messageText) messageText.textContent = state.message || '-';
  if (wordSolvedIndicator) {
    const isSolvedWordRound = state.phase === 'hoofdspel'
      && state.scene === 'woord'
      && state.currentWord?.roundType === 'word'
      && [5, 6, 7, 8].includes(Number(state.currentWord?.length || 0))
      && !!state.currentWord?.solved;
    const solvedEntry = (state.history || [])[Math.max(0, (state.history || []).length - 1)] || null;
    const solvedTeamIndex = Number.isInteger(solvedEntry?.team) ? solvedEntry.team : state.activeTeam;
    const solvedTeamName = (state.teams?.[solvedTeamIndex]?.name || 'TEAM').toUpperCase();
    const solvedPointsMatch = String(state.message || '').match(/verdient\s+(\d+)\s+punten/i);
    const solvedPoints = solvedPointsMatch ? Number(solvedPointsMatch[1]) : null;
    wordSolvedIndicator.textContent = solvedPoints != null
      ? `${solvedTeamName} HEEFT HET WOORD GERADEN (+${solvedPoints} punten)`
      : `${solvedTeamName} HEEFT HET WOORD GERADEN`;
    wordSolvedIndicator.classList.toggle('is-hidden', !isSolvedWordRound);
    
    // Trigger animatie wanneer het woord voor het eerst opgelost wordt
    const wordToken = getWordToken(state);
    const manager = revealStates.word;
    if (isSolvedWordRound && manager && wordToken && !manager.solvedAnimPlayed) {
      manager.solvedAnimPlayed = true;
      wordSolvedIndicator.classList.remove('word-solved-anim');
      void wordSolvedIndicator.offsetWidth; // Force reflow
      wordSolvedIndicator.classList.add('word-solved-anim');
      
      // Voeg ook animatie toe aan het grid
      if (guessGrid) {
        guessGrid.classList.remove('grid-solved-anim');
        void guessGrid.offsetWidth;
        guessGrid.classList.add('grid-solved-anim');
      }
    }
    
    // Reset animatie status bij nieuw woord
    if (manager && wordToken && manager.lastWordToken !== wordToken) {
      manager.solvedAnimPlayed = false;
    }
  }

  const tenTurnIndex = Number.isInteger(state.currentWord?.tenAwaitingTeam) ? state.currentWord.tenAwaitingTeam : null;
  turnTextTen.textContent = `Beurt: ${tenTurnIndex == null ? '-' : state.teams[tenTurnIndex]?.name || '-'}`;
  messageTextTen.textContent = state.message || '-';
  renderTenShuffle(state);

  const grabTeamIndex = Number.isInteger(state.grabPhase?.teamIndex) ? state.grabPhase.teamIndex : state.activeTeam;
  const lastBall = state.pot?.lastDraws?.[0] || null;
  if (grabTeamText) grabTeamText.textContent = (state.teams[grabTeamIndex]?.name || 'TEAM').toUpperCase();
  if (grabRemaining) grabRemaining.textContent = String(state.grabPhase?.remaining ?? 0);
  if (grabGreens) grabGreens.textContent = String(state.teams?.[grabTeamIndex]?.greens ?? 0);
  if (grabMessageText) grabMessageText.textContent = state.message || '-';
  if (grabLastBall) {
    const kind = lastBall?.kind || 'blue';
    const value = lastBall?.value != null ? String(lastBall.value) : '?';
    grabLastBall.className = `ball ${kind}`;
    grabLastBall.textContent = value;
  }
  renderGrabCard(state);

  const finaleTeamName = state.teams[state.activeTeam]?.name || '-';
  if (finaleTeamText) finaleTeamText.textContent = `FINALIST: ${finaleTeamName}`;
  if (finaleGrabTeamText) finaleGrabTeamText.textContent = `FINALIST: ${finaleTeamName}`;
  if (finaleSeconds) finaleSeconds.textContent = formatClock(state.finale?.secondsLeft ?? 0);
  if (finaleSolved) finaleSolved.textContent = String(state.finale?.solved ?? 0);
  if (finaleSolvedCard) finaleSolvedCard.textContent = String(state.finale?.solved ?? 0);
  if (finaleDraws) finaleDraws.textContent = String(state.finale?.drawsRemaining ?? 0);
  if (finaleDrawsCard) finaleDrawsCard.textContent = String(state.finale?.drawsRemaining ?? 0);
  if (finalePattern) finalePattern.textContent = state.currentWord?.revealPattern || '_ _ _ _ _ _';
  
  // Verberg meldingenregels in finale
  if (finaleMessageText) {
    finaleMessageText.classList.add('is-hidden');
    finaleMessageText.textContent = state.message || '-';
  }
  if (finaleCardMessageText) {
    finaleCardMessageText.classList.add('is-hidden');
    finaleCardMessageText.textContent = state.message || '-';
  }
  if (finaleLastBall) {
    const last = state.pot?.lastDraws?.[0];
    const kind = last?.kind || 'blue';
    finaleLastBall.className = `ball ${kind}`;
    finaleLastBall.textContent = last?.value != null ? String(last.value) : '?';
  }
  renderFinaleCard(state);

  renderGuessGrid(guessGrid, state, revealStates.word, slideWord?.classList.contains('is-active'));
  renderGuessGrid(finaleGuessGrid, state, revealStates.finale, slideFinaleWord?.classList.contains('is-active'));
  previousState = state;
}

function connect() {
  const socket = new WebSocket(wsUrl());
  socket.addEventListener('open', () => {
    showSlide('waiting');
  });
  socket.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.type === 'state') render(msg.state);
  });
  socket.addEventListener('close', () => {
    showSlide('no-connection');
    setTimeout(connect, 1000);
  });
}

showSlide('no-connection');
connect();
