const statusText = document.getElementById('statusText');
const phaseInfo = document.getElementById('phaseInfo');
const turnInfo = document.getElementById('turnInfo');
const hostWordInfo = document.getElementById('hostWordInfo');
const parityInfo = document.getElementById('parityInfo');
const teamCountSelect = document.getElementById('teamCountSelect');
const team2Settings = document.getElementById('team2Settings');
const tenTeamBWrap = document.getElementById('tenTeamBWrap');
const wordControls = document.getElementById('wordControls');
const wordGuessPhaseControls = document.getElementById('wordGuessPhaseControls');
const wordGrabPhaseControls = document.getElementById('wordGrabPhaseControls');
const tenControls = document.getElementById('tenControls');
const tussenstandControls = document.getElementById('tussenstandControls');
const finaleControls = document.getElementById('finaleControls');
const finaleWordControls = document.getElementById('finaleWordControls');
const finaleCardControls = document.getElementById('finaleCardControls');
const startFinaleBtn = document.getElementById('startFinaleBtn');
const startFinaleCardPhaseBtn = document.getElementById('startFinaleCardPhaseBtn');
const startFirstWordBtn = document.getElementById('startFirstWordBtn');
const proceedToFinaleBtn = document.getElementById('proceedToFinaleBtn');

const nextRoundBtn = document.getElementById('nextRoundBtn');
const submitGuessBtn = document.getElementById('submitGuessBtn');
const startGrabPhaseBtn = document.getElementById('startGrabPhaseBtn');
const drawBallsBtn = document.getElementById('drawBallsBtn');
const playGreenSoundBtn = document.getElementById('playGreenSoundBtn');
const dealGrabCardBtn = document.getElementById('dealGrabCardBtn');
const nextWordAfterGrabBtn = document.getElementById('nextWordAfterGrabBtn');
const nextWordAfterTenBtn = document.getElementById('nextWordAfterTenBtn');
const invalidSwitchBtn = document.getElementById('invalidSwitchBtn');
const revealBtn = document.getElementById('revealBtn');
const finaleGuessInput = document.getElementById('finaleGuessInput');
const finaleSubmitGuessBtn = document.getElementById('finaleSubmitGuessBtn');
const drawFinaleBallsBtn = document.getElementById('drawFinaleBallsBtn');
const tenTeamABtn = document.getElementById('tenTeamABtn');
const tenTeamBBtn = document.getElementById('tenTeamBBtn');
const startTenRoundBtn = document.getElementById('startTenRoundBtn');
const tenCorrectBtn = document.getElementById('tenCorrectBtn');
const tenWrongBtn = document.getElementById('tenWrongBtn');
const guessInput = document.getElementById('guessInput');
let previewTimer = null;

function apiBaseUrl() {
  if (window.location.protocol === 'file:' || !window.location.host) {
    return 'http://localhost:4310';
  }
  return window.location.origin;
}

function wsUrl() {
  if (window.location.protocol === 'file:' || !window.location.host) {
    return 'ws://localhost:4310';
  }
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${window.location.host}`;
}

async function action(actionName, payload = {}) {
  const res = await fetch(`${apiBaseUrl()}/api/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: actionName, payload })
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || 'Actie mislukt');
  }
}

async function refreshHostWord() {
  if (!hostWordInfo) return;
  try {
    const res = await fetch(`${apiBaseUrl()}/api/host-state`);
    if (!res.ok) return;
    const data = await res.json();
    const solution = data?.state?.currentWord?.solution;
    hostWordInfo.textContent = `Woord (host): ${solution ? String(solution).toUpperCase() : '-'}`;
  } catch {
    // noop
  }
}

function normalizeGuessInput(value) {
  return String(value || '').toLowerCase().replace(/[^a-z]/g, '');
}

function readImageFile(file) {
  if (!file) return Promise.resolve('');
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function sendTypingPreview(value) {
  try {
    await action('previewGuess', { guess: normalizeGuessInput(value) });
  } catch {
    // noop
  }
}

function queueTypingPreview(value = guessInput?.value || '') {
  if (previewTimer) clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    sendTypingPreview(value);
  }, 80);
}

async function submitCurrentGuess() {
  const guess = normalizeGuessInput(document.getElementById('guessInput').value);
  if (!guess) return;
  await action('submitGuess', { guess });
  document.getElementById('guessInput').value = '';
  sendTypingPreview('');
}

function setDisabled(element, disabled) {
  if (!element) return;
  element.disabled = disabled;
}

function applyTeamCountUi(teamCount) {
  const singleTeam = Number(teamCount) === 1;
  if (team2Settings) team2Settings.classList.toggle('is-hidden', singleTeam);
  if (tenTeamBWrap) tenTeamBWrap.classList.toggle('is-hidden', singleTeam);
}

function renderHostState(state) {
  const singlePlayerMode = state.gameMode === 'single';
  const activeTeamCount = Number(teamCountSelect?.value || 2);
  applyTeamCountUi(activeTeamCount);
  phaseInfo.textContent = `Fase: ${state.phase}`;
  turnInfo.textContent = `Beurt: ${state.teams?.[state.activeTeam]?.name || '-'}`;
  const teamANameCurrent = state.teams?.[0]?.name || 'TEAM 1';
  const teamBNameCurrent = state.teams?.[1]?.name || 'TEAM 2';
  const teamAParity = state.teams?.[0]?.parity === 'even' ? 'even' : 'oneven';
  const teamBParity = state.teams?.[1]?.parity === 'odd' ? 'oneven' : 'even';
  if (parityInfo) {
    parityInfo.textContent = singlePlayerMode
      ? `Modus: éénspeler · ${teamANameCurrent} speelt solo`
      : `Ballenverdeling: ${teamANameCurrent} = ${teamAParity} · ${teamBNameCurrent} = ${teamBParity}`;
  }
  if (tenTeamABtn) tenTeamABtn.textContent = `${teamANameCurrent} aan beurt`;
  if (tenTeamBBtn) tenTeamBBtn.textContent = `${teamBNameCurrent} aan beurt`;

  const inFinale = state.phase === 'finale';
  const inFinaleWordPhase = inFinale && !state.finale?.cardPhase;
  const inFinaleCardPhase = inFinale && !!state.finale?.cardPhase;
  const inTussenstand = state.scene === 'tussenstand';
  const inWordRound = state.phase === 'hoofdspel' && state.scene === 'woord' && !!state.currentWord && !state.rounds?.completed;
  const waitingFirstWordStart = inWordRound
    && Number(state.rounds?.index || 0) === 0
    && state.currentWord?.roundType === 'word'
    && Number(state.currentWord?.attempts || 0) === 0
    && (state.history || []).length === 0
    && !state.currentWord?.solved
    && !state.firstWordStarted;
  const inTenRound = state.phase === 'hoofdspel' && state.scene === 'tien' && !!state.currentWord && !state.rounds?.completed;
  const tenStarted = !!state.currentWord?.tenStarted;
  const postTenWaiting = state.phase === 'hoofdspel' && state.scene === 'tien' && !!state.rounds?.completed;
  const solvedWord = !!state.currentWord?.solved;
  const inGrabPhase = !!state.grabPhase?.active;
  const waitingGrabCard = inGrabPhase && !!state.grabPhase?.waitingForNewCard;
  const postGrabWaiting = state.phase === 'hoofdspel' && state.scene === 'grab' && !!state.rounds?.completed;
  const postWordWaiting = state.phase === 'hoofdspel' && state.scene === 'woord' && !!state.rounds?.completed;
  const canStartGrabPhase = inWordRound && solvedWord && !inGrabPhase && Number(state.grabPhase?.remaining || 0) > 0;
  const waitingForNextRound = !!state.rounds?.completed;

  wordControls.classList.toggle('is-hidden', inFinale || inTenRound || postTenWaiting || inTussenstand);
  const showWordGuessPhaseControls = (inWordRound && !solvedWord && !inGrabPhase) || postWordWaiting;
  const showWordGrabPhaseControls = inGrabPhase || (inWordRound && solvedWord) || postGrabWaiting;
  if (wordGuessPhaseControls) wordGuessPhaseControls.classList.toggle('is-hidden', !showWordGuessPhaseControls);
  if (wordGrabPhaseControls) wordGrabPhaseControls.classList.toggle('is-hidden', !showWordGrabPhaseControls);
  tenControls.classList.toggle('is-hidden', !(inTenRound || postTenWaiting));
  tussenstandControls.classList.toggle('is-hidden', !inTussenstand);
  finaleControls.classList.toggle('is-hidden', !inFinale);

  setDisabled(nextRoundBtn, !(waitingForNextRound || state.phase === 'wachtkamer' || state.phase === 'afgelopen') || state.scene === 'grab');
  setDisabled(submitGuessBtn, !inWordRound || inGrabPhase || solvedWord || waitingFirstWordStart);
  setDisabled(startGrabPhaseBtn, !canStartGrabPhase);
  setDisabled(drawBallsBtn, !inGrabPhase || waitingGrabCard);
  setDisabled(playGreenSoundBtn, !inGrabPhase);
  setDisabled(invalidSwitchBtn, !inWordRound || inGrabPhase || solvedWord || waitingFirstWordStart);
  setDisabled(revealBtn, !inWordRound || inGrabPhase || solvedWord || waitingFirstWordStart);
  setDisabled(guessInput, !inWordRound || inGrabPhase || solvedWord || waitingFirstWordStart);
  setDisabled(startTenRoundBtn, !inTenRound || tenStarted);
  setDisabled(tenTeamABtn, !inTenRound || !tenStarted);
  setDisabled(tenTeamBBtn, singlePlayerMode || !inTenRound || !tenStarted);
  setDisabled(tenCorrectBtn, !inTenRound || !tenStarted || !Number.isInteger(state.currentWord?.tenAwaitingTeam));
  setDisabled(tenWrongBtn, !inTenRound || !tenStarted || !Number.isInteger(state.currentWord?.tenAwaitingTeam));
  if (nextWordAfterGrabBtn) {
    nextWordAfterGrabBtn.classList.toggle('is-hidden', !postGrabWaiting);
    nextWordAfterGrabBtn.disabled = !postGrabWaiting;
  }
  if (dealGrabCardBtn) {
    dealGrabCardBtn.classList.toggle('is-hidden', !waitingGrabCard);
    dealGrabCardBtn.disabled = !waitingGrabCard;
  }
  if (nextWordAfterTenBtn) {
    nextWordAfterTenBtn.classList.toggle('is-hidden', !postTenWaiting);
    nextWordAfterTenBtn.disabled = !postTenWaiting;
  }
  if (startFirstWordBtn) {
    startFirstWordBtn.classList.toggle('is-hidden', !waitingFirstWordStart);
    startFirstWordBtn.disabled = !waitingFirstWordStart;
  }

  if (!inWordRound && guessInput && guessInput.value) {
    guessInput.value = '';
    sendTypingPreview('');
  }

  if (!inFinaleWordPhase && finaleGuessInput && finaleGuessInput.value) {
    finaleGuessInput.value = '';
    sendTypingPreview('');
  }

  const finaleCardPhase = !!state.finale?.cardPhase;
  const finaleActive = !!state.finale?.active;
  const finaleAwaitingCardPhaseStart = !!state.finale?.awaitingCardPhaseStart;
  const finaleDraws = Number(state.finale?.drawsRemaining || 0);
  if (finaleWordControls) finaleWordControls.classList.toggle('is-hidden', !inFinaleWordPhase);
  if (finaleCardControls) finaleCardControls.classList.toggle('is-hidden', !inFinaleCardPhase);
  setDisabled(startFinaleBtn, !inFinaleWordPhase || finaleActive || finaleAwaitingCardPhaseStart);
  setDisabled(startFinaleCardPhaseBtn, !inFinaleWordPhase || !finaleAwaitingCardPhaseStart);
  setDisabled(finaleGuessInput, !inFinaleWordPhase || !finaleActive || finaleAwaitingCardPhaseStart);
  setDisabled(finaleSubmitGuessBtn, !inFinaleWordPhase || !finaleActive || finaleAwaitingCardPhaseStart);
  setDisabled(drawFinaleBallsBtn, !inFinaleCardPhase || finaleDraws <= 0);
}

function bindControls() {
  document.getElementById('startGameBtn')?.addEventListener('click', async () => {
    const nameA = document.getElementById('teamAName').value.trim() || 'TEAM 1';
    const nameB = document.getElementById('teamBName').value.trim() || 'TEAM 2';
    const singlePlayer = String(teamCountSelect?.value || '2') === '1';
    const photoAFile = document.getElementById('teamAPhoto')?.files?.[0];
    const photoBFile = document.getElementById('teamBPhoto')?.files?.[0];
    const [photoA, photoB] = await Promise.all([
      readImageFile(photoAFile),
      readImageFile(photoBFile)
    ]);
    await action('startGame', { names: [nameA, nameB], photos: [photoA, photoB], singlePlayer });
  });

  document.getElementById('nextRoundBtn')?.addEventListener('click', async () => {
    await action('nextRound');
  });

  document.getElementById('resetBtn')?.addEventListener('click', async () => {
    await action('resetAll');
  });

  document.getElementById('submitGuessBtn')?.addEventListener('click', async () => {
    await submitCurrentGuess();
  });

  startFirstWordBtn?.addEventListener('click', async () => {
    await action('startFirstWord');
  });

  document.getElementById('startGrabPhaseBtn')?.addEventListener('click', async () => {
    await action('startGrabPhase');
  });

  document.getElementById('drawBallsBtn')?.addEventListener('click', async () => {
    await action('drawBalls');
  });

  playGreenSoundBtn?.addEventListener('click', async () => {
    await action('playGreenSoundboard');
  });

  document.getElementById('dealGrabCardBtn')?.addEventListener('click', async () => {
    await action('dealGrabCard');
  });

  document.getElementById('nextWordAfterGrabBtn')?.addEventListener('click', async () => {
    await action('nextRound');
  });

  document.getElementById('nextWordAfterTenBtn')?.addEventListener('click', async () => {
    await action('nextRound');
  });

  guessInput?.addEventListener('input', () => {
    const cleaned = normalizeGuessInput(guessInput.value);
    if (cleaned !== guessInput.value) guessInput.value = cleaned;
    queueTypingPreview(guessInput.value);
  });

  guessInput?.addEventListener('keydown', async (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    await submitCurrentGuess();
  });

  document.getElementById('invalidSwitchBtn')?.addEventListener('click', async () => {
    await action('invalidAndSwitch');
  });

  tenTeamABtn?.addEventListener('click', async () => {
    await action('tenSetTurn', { teamIndex: 0 });
  });

  startTenRoundBtn?.addEventListener('click', async () => {
    await action('startTenRound');
  });

  tenTeamBBtn?.addEventListener('click', async () => {
    await action('tenSetTurn', { teamIndex: 1 });
  });

  tenCorrectBtn?.addEventListener('click', async () => {
    await action('tenJudge', { correct: true });
  });

  tenWrongBtn?.addEventListener('click', async () => {
    await action('tenJudge', { correct: false });
  });

  document.getElementById('revealBtn')?.addEventListener('click', async () => {
    await action('revealSolution');
  });

  document.getElementById('finaleSubmitGuessBtn')?.addEventListener('click', async () => {
    const guess = normalizeGuessInput(finaleGuessInput?.value || '');
    if (!guess) return;
    await action('submitGuess', { guess });
    if (finaleGuessInput) finaleGuessInput.value = '';
    sendTypingPreview('');
  });

  finaleGuessInput?.addEventListener('input', () => {
    const cleaned = normalizeGuessInput(finaleGuessInput.value);
    if (cleaned !== finaleGuessInput.value) finaleGuessInput.value = cleaned;
    queueTypingPreview(finaleGuessInput.value);
  });

  finaleGuessInput?.addEventListener('keydown', async (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const guess = normalizeGuessInput(finaleGuessInput?.value || '');
    if (!guess) return;
    await action('submitGuess', { guess });
    finaleGuessInput.value = '';
    sendTypingPreview('');
  });

  document.getElementById('drawFinaleBallsBtn')?.addEventListener('click', async () => {
    await action('drawFinaleBalls');
  });

  startFinaleBtn?.addEventListener('click', async () => {
    await action('startFinale');
  });

  startFinaleCardPhaseBtn?.addEventListener('click', async () => {
    await action('startFinaleCardPhase');
  });

  proceedToFinaleBtn?.addEventListener('click', async () => {
    await action('proceedToFinale');
  });

  teamCountSelect?.addEventListener('change', () => {
    applyTeamCountUi(Number(teamCountSelect.value || 2));
  });

}

function connect() {
  const socket = new WebSocket(wsUrl());
  socket.addEventListener('open', () => {
    statusText.textContent = 'Verbonden';
  });
  socket.addEventListener('close', () => {
    statusText.textContent = 'Verbinding verbroken, opnieuw verbinden...';
    setTimeout(connect, 1000);
  });
  socket.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.type !== 'state') return;
    renderHostState(msg.state);
    refreshHostWord();
  });
}

bindControls();
applyTeamCountUi(Number(teamCountSelect?.value || 2));
connect();
