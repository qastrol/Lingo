const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 4310;
const PUBLIC_DIR = __dirname;
const BASIS_WORDS_PATH = path.join(__dirname, 'basiswoorden-gekeurd.txt');
const NL_FULL_WORDS_PATH = path.join(__dirname, 'nl_full.txt');
const NL_50K_WORDS_PATH = path.join(__dirname, 'nl_50k.txt');
const VALIDATION_WORD_LENGTHS = new Set([5, 6, 7, 8]);
const GAME_WORD_LENGTHS = new Set([5, 6, 7, 8, 10]);

const ROUND_SEQUENCE = [
  { key: 'r1', type: 'word', length: 5, label: '2x 5-letterwoorden (1/2)' },
  { key: 'r2', type: 'word', length: 5, label: '2x 5-letterwoorden (2/2)' },
  { key: 'r3', type: 'ten', length: 10, label: '1x Tienletterwoord', singleAttempt: true },
  { key: 'r4', type: 'word', length: 6, label: '2x 6-letterwoorden (1/2)' },
  { key: 'r5', type: 'word', length: 6, label: '2x 6-letterwoorden (2/2)' },
  { key: 'r6', type: 'ten', length: 10, label: '1x Tienletterwoord', singleAttempt: true },
  { key: 'r7', type: 'word', length: 7, label: '2x 7-letterwoorden (1/2)' },
  { key: 'r8', type: 'word', length: 7, label: '2x 7-letterwoorden (2/2)' },
  { key: 'r9', type: 'word', length: 8, label: '1x 8-letterwoord' },
  { key: 'r10', type: 'ten', length: 10, label: '1x Tienletterwoord', singleAttempt: true },
  { key: 'finale', type: 'finale', label: 'Finale' }
];

const cfg = {
  pointsPerWord: 20,
  lingoReward: 100,
  greensReward: 100,
  tenRevealIntervalMs: 4000,
  tenInitialReveals: 3,
  tenMinShuffledLeft: 2,
  maxGuesses: 5
};

let tenRevealTimer = null;
let finaleTimer = null;

function range(min, max) {
  const out = [];
  for (let i = min; i <= max; i += 1) out.push(i);
  return out;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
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

function lingoLength(word) {
  return splitLingoUnits(word).length;
}

function toDisplayUnit(unit) {
  return unit.toUpperCase();
}

function normalizeWord(word) {
  return String(word || '').trim().toLowerCase();
}

function isAllowedWordShape(word) {
  return /^[a-z]+$/.test(word);
}

function extractWordFromSourceLine(rawLine) {
  const tokens = String(rawLine || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (isAllowedWordShape(token)) return token;
  }
  return '';
}

function parseSourceWords(lines, opts = {}) {
  const onlyGameLengths = !!opts.onlyGameLengths;
  const allowedLengths = opts.allowedLengths instanceof Set ? opts.allowedLengths : null;
  const grouped = {};
  lines.forEach((rawLine) => {
    const word = extractWordFromSourceLine(rawLine);
    if (!word || !isAllowedWordShape(word)) return;
    const len = lingoLength(word);
    if (onlyGameLengths && !GAME_WORD_LENGTHS.has(len)) return;
    if (allowedLengths && !allowedLengths.has(len)) return;
    if (!grouped[len]) grouped[len] = new Set();
    grouped[len].add(word);
  });

  const out = {};
  Object.keys(grouped).forEach((key) => {
    out[key] = [...grouped[key]].sort();
  });
  return out;
}

function loadWordsFromTextFile(filePath, opts = {}) {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf-8');
  return parseSourceWords(raw.split(/\r?\n/), opts);
}

function mergeGroupedWordLists(...sources) {
  const groupedSets = {};
  sources.forEach((source) => {
    Object.keys(source || {}).forEach((lengthKey) => {
      if (!groupedSets[lengthKey]) groupedSets[lengthKey] = new Set();
      (source[lengthKey] || []).forEach((word) => groupedSets[lengthKey].add(word));
    });
  });

  const merged = {};
  Object.keys(groupedSets).forEach((lengthKey) => {
    merged[lengthKey] = [...groupedSets[lengthKey]].sort();
  });
  return merged;
}

const DICTIONARY_WORDS = mergeGroupedWordLists(
  loadWordsFromTextFile(NL_FULL_WORDS_PATH, { allowedLengths: VALIDATION_WORD_LENGTHS }),
  loadWordsFromTextFile(BASIS_WORDS_PATH, { allowedLengths: VALIDATION_WORD_LENGTHS })
);

const GAME_WORDS = loadWordsFromTextFile(NL_50K_WORDS_PATH, { onlyGameLengths: true });

const dictionaryCount = Object.values(DICTIONARY_WORDS).reduce((sum, bucket) => sum + (Array.isArray(bucket) ? bucket.length : 0), 0);
const gameWordCount = Object.values(GAME_WORDS).reduce((sum, bucket) => sum + (Array.isArray(bucket) ? bucket.length : 0), 0);
if (!dictionaryCount) {
  console.warn('Woordenboek is leeg. Controleer nl_full.txt en basiswoorden-gekeurd.txt.');
}
if (!gameWordCount) {
  console.warn('Spelwoordenlijst is leeg. Controleer nl_50k.txt.');
}

function createCard(parity, preMarked) {
  const base = range(1, 70).filter((n) => (parity === 'odd' ? n % 2 === 1 : n % 2 === 0));
  const chosen = shuffle(base).slice(0, 25).sort((a, b) => a - b);
  const marked = new Set(shuffle(chosen).slice(0, preMarked));
  return { numbers: chosen, marked: Array.from(marked), lingo: false };
}

function createBag() {
  const blueNumbers = shuffle(range(1, 70)).slice(0, 17).map((n) => ({ kind: 'blue', value: n }));
  return shuffle([
    ...blueNumbers,
    { kind: 'question', value: '?' },
    { kind: 'red', value: 'R' },
    { kind: 'red', value: 'R' },
    { kind: 'red', value: 'R' },
    { kind: 'green', value: 'G' },
    { kind: 'green', value: 'G' },
    { kind: 'green', value: 'G' }
  ]);
}

function createTeam(name, parity) {
  const card = createCard(parity, 8);
  return {
    name,
    photoUrl: '',
    parity,
    score: 0,
    greens: 0,
    card,
    lingoCount: 0,
    initialCardSignature: card.numbers.join(',')
  };
}

function createInitialState() {
  return {
    gameMode: 'multi',
    phase: 'wachtkamer',
    scene: 'intro',
    message: 'Wacht op start',
    teams: [createTeam('TEAM 1', 'odd'), createTeam('TEAM 2', 'even')],
    activeTeam: 0,
    currentWord: null,
    history: [],
    liveGuessPreview: '',
    grabPhase: { active: false, teamIndex: null, remaining: 0, waitingForNewCard: false, pendingTeamIndex: null },
    guessedThisTurn: [],
    allowKraken: true,
    soundboard: { greenToken: 0 },
    pot: { bag: createBag(), lastDraws: [] },
    finale: { active: false, secondsLeft: 150, solved: 0, cardPhase: false, awaitingCardPhaseStart: false, drawsRemaining: 0, numberBag: [] },
    firstWordStarted: false,
    coinTossWinner: null,
    lastWordFirstLetter: null,
    rounds: {
      sequence: ROUND_SEQUENCE,
      index: -1,
      current: null,
      completed: false
    }
  };
}

const state = createInitialState();

function getWord(length, firstLetter, avoidFirstLetter) {
  const first = firstLetter ? normalizeWord(firstLetter) : null;
  const avoid = avoidFirstLetter ? normalizeWord(avoidFirstLetter) : null;
  const all = GAME_WORDS[length] || DICTIONARY_WORDS[length] || [];
  const pool = all.filter((word) => {
    if (!first) return true;
    return splitLingoUnits(word)[0] === first;
  });
  let source = pool.length ? pool : all;
  if (avoid) {
    const withoutSameStart = source.filter((word) => splitLingoUnits(word)[0] !== avoid);
    if (withoutSameStart.length) source = withoutSameStart;
  }
  if (!source.length) return null;
  return shuffle(source)[0];
}

function evaluateGuess(solution, guess) {
  const solutionUnits = splitLingoUnits(solution);
  const guessUnits = splitLingoUnits(guess);
  const result = Array.from({ length: solutionUnits.length }, (_, i) => ({
    char: toDisplayUnit(guessUnits[i] || ''),
    state: 'absent'
  }));
  const used = Array(solutionUnits.length).fill(false);

  for (let i = 0; i < solutionUnits.length; i += 1) {
    if (guessUnits[i] === solutionUnits[i]) {
      result[i].state = 'correct';
      used[i] = true;
    }
  }

  for (let i = 0; i < solutionUnits.length; i += 1) {
    if (result[i].state === 'correct') continue;
    for (let j = 0; j < solutionUnits.length; j += 1) {
      if (!used[j] && guessUnits[i] === solutionUnits[j]) {
        result[i].state = 'present';
        used[j] = true;
        break;
      }
    }
  }

  return result;
}

function createInvalidGuessResult(length) {
  const safeLength = Math.max(1, Number(length || 0));
  return Array.from({ length: safeLength }, () => ({
    char: '·',
    state: 'invalid'
  }));
}

function pushHistoryEntry(entry, maxEntries) {
  state.history.push(entry);
  const limit = Math.max(1, Number(maxEntries || cfg.maxGuesses));
  if (state.history.length > limit) {
    state.history = state.history.slice(-limit);
  }
}

function switchTurn() {
  if (isSinglePlayerMode()) return;
  state.activeTeam = state.activeTeam === 0 ? 1 : 0;
}

function isSinglePlayerMode() {
  return state.gameMode === 'single';
}

function makeBonusLetter(word, opened) {
  const units = splitLingoUnits(word);
  for (let i = 0; i < units.length; i += 1) {
    if (!opened[i] || opened[i] === '_') {
      return { index: i, letter: toDisplayUnit(units[i]) };
    }
  }
  return null;
}

function countHiddenLetters(opened) {
  return (opened || []).filter((cell) => !cell || cell === '_').length;
}

function revealCurrentWordSolution() {
  if (!state.currentWord?.solution || !Array.isArray(state.currentWord?.opened)) return;
  const units = splitLingoUnits(state.currentWord.solution);
  for (let index = 0; index < units.length; index += 1) {
    state.currentWord.opened[index] = toDisplayUnit(units[index]);
  }
}

function applyInvalidDictionaryPenalty(opts = {}) {
  if (!state.currentWord) return;
  const shouldSwitch = opts.switchTurn !== false;
  const shouldGiveBonus = opts.giveBonus !== false;
  if (shouldSwitch) switchTurn();
  const hiddenCount = countHiddenLetters(state.currentWord.opened);
  let bonusGiven = false;
  if (shouldGiveBonus && hiddenCount > 1) {
    const bonus = makeBonusLetter(state.currentWord.solution, state.currentWord.opened);
    if (bonus) {
      state.currentWord.opened[bonus.index] = bonus.letter;
      bonusGiven = true;
    }
  }
  const switchText = shouldSwitch
    ? `Beurt wisselt naar ${state.teams[state.activeTeam].name}`
    : `Beurt blijft bij ${state.teams[state.activeTeam].name}`;
  state.message = bonusGiven
    ? `Ongeldig: woord staat niet in woordenlijst (poging kwijt). ${switchText}; bonusletter gegeven.`
    : `Ongeldig: woord staat niet in woordenlijst (poging kwijt). ${switchText}; geen bonusletter (zou het woord volledig onthullen).`;
}

function activatePostFiveBonusAttempt(baseMessage) {
  if (isSinglePlayerMode()) return false;
  if (!state.currentWord || state.currentWord.singleAttempt || state.currentWord.bonusAttemptUsed) return false;
  switchTurn();
  const hiddenCount = countHiddenLetters(state.currentWord.opened);
  let bonusGiven = false;
  if (hiddenCount > 1) {
    const bonus = makeBonusLetter(state.currentWord.solution, state.currentWord.opened);
    if (bonus) {
      state.currentWord.opened[bonus.index] = bonus.letter;
      bonusGiven = true;
    }
  }
  state.currentWord.bonusAttemptActive = true;
  state.currentWord.bonusAttemptUsed = true;
  const prefix = String(baseMessage || 'Vijf pogingen voorbij.').trim();
  state.message = bonusGiven
    ? `${prefix} Beurtwissel: ${state.teams[state.activeTeam].name} krijgt een letter cadeau en nog één kans.`
    : `${prefix} Beurtwissel: ${state.teams[state.activeTeam].name} krijgt nog één kans (geen cadeauletter, anders wordt het woord volledig onthuld).`;
  return true;
}

function getMaxPlayableAttemptsForCurrentWord() {
  if (!state.currentWord) return cfg.maxGuesses;
  if (state.currentWord.singleAttempt) return 1;
  if (isSinglePlayerMode()) return cfg.maxGuesses;
  if (state.currentWord.length === 8) return 6;
  return cfg.maxGuesses + 1;
}

function clearTenRevealTimer() {
  if (!tenRevealTimer) return;
  clearInterval(tenRevealTimer);
  tenRevealTimer = null;
}

function clearFinaleTimer() {
  if (!finaleTimer) return;
  clearInterval(finaleTimer);
  finaleTimer = null;
}

function shuffledCopy(units) {
  if (units.length <= 1) return [...units];
  for (let attempts = 0; attempts < 20; attempts += 1) {
    const candidate = shuffle(units);
    if (!candidate.every((unit, idx) => unit === units[idx])) return candidate;
  }
  const rotated = [...units];
  rotated.push(rotated.shift());
  return rotated;
}

function remainingTenShuffled(wordState) {
  if (!wordState?.tenFixed) return 0;
  return wordState.tenFixed.filter((fixed) => !fixed).length;
}

function revealTenIndex(index) {
  const wordState = state.currentWord;
  if (!wordState || wordState.roundType !== 'ten') return;
  const units = splitLingoUnits(wordState.solution);
  if (wordState.tenFixed?.[index]) return;

  const required = toDisplayUnit(units[index]);
  const current = toDisplayUnit(wordState.tenDisplay?.[index] || '');

  if (current !== required) {
    let swapIndex = -1;
    for (let i = 0; i < wordState.tenDisplay.length; i += 1) {
      if (i === index || wordState.tenFixed?.[i]) continue;
      if (toDisplayUnit(wordState.tenDisplay[i] || '') === required) {
        swapIndex = i;
        break;
      }
    }

    if (swapIndex >= 0) {
      const temp = wordState.tenDisplay[index];
      wordState.tenDisplay[index] = wordState.tenDisplay[swapIndex];
      wordState.tenDisplay[swapIndex] = temp;
    } else {
      wordState.tenDisplay[index] = required;
    }
  }

  wordState.tenFixed[index] = true;
  wordState.opened[index] = required;
}

function revealRandomTenLetter() {
  const wordState = state.currentWord;
  if (!wordState || wordState.roundType !== 'ten' || !wordState.tenStarted || state.rounds.completed) return false;
  const remaining = wordState.tenFixed
    .map((fixed, index) => ({ fixed, index }))
    .filter((item) => !item.fixed)
    .map((item) => item.index);
  if (!remaining.length) return false;
  const index = remaining[Math.floor(Math.random() * remaining.length)];
  revealTenIndex(index);
  return true;
}

function revealThreeConsecutiveTenLetters() {
  const wordState = state.currentWord;
  if (!wordState || wordState.roundType !== 'ten') return;
  const length = Number(wordState.length || 10);
  if (length < 3) {
    revealTenIndex(0);
    return;
  }
  const startIndex = Math.floor(Math.random() * (length - 2));
  revealTenIndex(startIndex);
  revealTenIndex(startIndex + 1);
  revealTenIndex(startIndex + 2);
}

function revealAllTenLetters() {
  const wordState = state.currentWord;
  if (!wordState || wordState.roundType !== 'ten') return;
  for (let i = 0; i < wordState.length; i += 1) {
    revealTenIndex(i);
  }
}

function ensureTenRevealTimer() {
  clearTenRevealTimer();
  if (!state.currentWord || state.currentWord.roundType !== 'ten' || !state.currentWord.tenStarted) return;
  tenRevealTimer = setInterval(() => {
    const wordState = state.currentWord;
    if (!wordState || wordState.roundType !== 'ten' || !wordState.tenStarted || state.rounds.completed) {
      clearTenRevealTimer();
      return;
    }
    if (remainingTenShuffled(wordState) <= cfg.tenMinShuffledLeft) {
      state.message = `Nog ${cfg.tenMinShuffledLeft} letters gehusseld. Wachten op antwoord.`;
      clearTenRevealTimer();
      broadcastState();
      return;
    }
    if (Number.isInteger(wordState.tenAwaitingTeam)) {
      return;
    }
    if (revealRandomTenLetter()) {
      state.message = 'Nieuwe letter op juiste plaats gezet.';
      broadcastState();
    }
    if (remainingTenShuffled(wordState) <= cfg.tenMinShuffledLeft) {
      state.message = `Nog ${cfg.tenMinShuffledLeft} letters gehusseld. Wachten op antwoord.`;
      clearTenRevealTimer();
      broadcastState();
    }
  }, cfg.tenRevealIntervalMs);
}

function checkLingo(card) {
  const grid = Array.from({ length: 5 }, (_, r) => card.numbers.slice(r * 5, r * 5 + 5));
  const markedSet = new Set(card.marked);
  for (let r = 0; r < 5; r += 1) if (grid[r].every((n) => markedSet.has(n))) return true;
  for (let c = 0; c < 5; c += 1) if (grid.every((row) => markedSet.has(row[c]))) return true;
  const d1 = [0, 1, 2, 3, 4].every((i) => markedSet.has(grid[i][i]));
  const d2 = [0, 1, 2, 3, 4].every((i) => markedSet.has(grid[i][4 - i]));
  return d1 || d2;
}

function markNumberOnCard(card, number) {
  if (!card?.numbers?.includes(number)) return false;
  if (!card.marked.includes(number)) card.marked.push(number);
  return true;
}

function createFinaleCard(parity, initialSignature) {
  for (let attempts = 0; attempts < 250; attempts += 1) {
    const numbers = createCard(parity, 0).numbers;
    const signature = numbers.join(',');
    if (initialSignature && signature === initialSignature) continue;

    const grid = Array.from({ length: 5 }, (_, row) => numbers.slice(row * 5, row * 5 + 5));
    const lineType = Math.random() < 0.5 ? 'row' : 'col';
    const lineIndex = Math.floor(Math.random() * 5);
    const lineNumbers = lineType === 'row'
      ? [...grid[lineIndex]]
      : grid.map((row) => row[lineIndex]);

    const missingInLine = lineNumbers[Math.floor(Math.random() * lineNumbers.length)];
    const markedSet = new Set(lineNumbers.filter((num) => num !== missingInLine));

    const extras = shuffle(numbers.filter((num) => num !== missingInLine && !markedSet.has(num)));
    for (const num of extras) {
      if (markedSet.size >= 11) break;
      markedSet.add(num);
    }

    const card = { numbers, marked: Array.from(markedSet), lingo: false };
    if (card.marked.length !== 11) continue;
    if (checkLingo(card)) continue;
    return card;
  }

  const fallback = createCard(parity, 11);
  return { ...fallback, lingo: false };
}

function setupFinaleWord() {
  const solution = getWord(6, null, state.lastWordFirstLetter) || getWord(6) || 'kaartje';
  const units = splitLingoUnits(solution);
  const opened = Array.from({ length: 6 }, () => '_');
  const bonusIndex = 1 + Math.floor(Math.random() * 5);

  state.currentWord = {
    solution,
    length: 6,
    attempts: 0,
    firstLetter: units[0],
    opened,
    solved: false,
    singleAttempt: false,
    bonusAttemptActive: false,
    bonusAttemptUsed: false,
    roundType: 'finale',
    finaleGiftIndex: bonusIndex,
    finaleGiftRevealed: false
  };
  state.history = [];
  state.guessedThisTurn = [];
  state.liveGuessPreview = '';
  state.lastWordFirstLetter = units[0] || null;
}

function revealFinaleGiftLetters() {
  if (!state.currentWord || state.currentWord.roundType !== 'finale') return;
  if (state.currentWord.finaleGiftRevealed) return;
  const units = splitLingoUnits(state.currentWord.solution);
  const bonusIndex = Number.isInteger(state.currentWord.finaleGiftIndex)
    ? state.currentWord.finaleGiftIndex
    : 1 + Math.floor(Math.random() * Math.max(1, units.length - 1));
  state.currentWord.opened[0] = toDisplayUnit(units[0]);
  if (units[bonusIndex]) state.currentWord.opened[bonusIndex] = toDisplayUnit(units[bonusIndex]);
  state.currentWord.finaleGiftIndex = bonusIndex;
  state.currentWord.finaleGiftRevealed = true;
}

function revealFinaleSolutionWord() {
  if (!state.currentWord || state.currentWord.roundType !== 'finale') return;
  const units = splitLingoUnits(state.currentWord.solution);
  for (let index = 0; index < units.length; index += 1) {
    state.currentWord.opened[index] = toDisplayUnit(units[index]);
  }
}

function startFinaleCardPhase() {
  clearFinaleTimer();
  const finalist = state.teams[state.activeTeam];
  state.finale.cardPhase = true;
  state.finale.awaitingCardPhaseStart = false;
  state.finale.active = false;
  state.finale.secondsLeft = 0;
  state.currentWord = null;
  state.history = [];
  state.guessedThisTurn = [];
  finalist.card = createFinaleCard(finalist.parity, finalist.initialCardSignature);
  state.finale.numberBag = shuffle((finalist.card?.numbers || []).map((n) => ({ kind: 'blue', value: n })));
  state.message = `Lingokaart gestart. ${state.finale.drawsRemaining} ballen beschikbaar.`;
}

function ensureFinaleTimer() {
  clearFinaleTimer();
  if (state.phase !== 'finale' || !state.finale.active || state.finale.cardPhase) return;
  finaleTimer = setInterval(() => {
    if (state.phase !== 'finale' || !state.finale.active || state.finale.cardPhase) {
      clearFinaleTimer();
      return;
    }
    state.finale.secondsLeft = Math.max(0, Number(state.finale.secondsLeft || 0) - 1);
    if (state.finale.secondsLeft <= 0) {
      clearFinaleTimer();
      state.finale.active = false;
      state.finale.awaitingCardPhaseStart = true;
      revealFinaleSolutionWord();
      state.liveGuessPreview = '';
      state.message = `Tijd is op. Oplossing: ${state.currentWord?.solution?.toUpperCase() || '-'}. Klik om naar de Lingokaart te gaan.`;
      broadcastState();
      return;
    }
    broadcastState();
  }, 1000);
}

function applyFinaleGuess(rawGuess) {
  if (state.phase !== 'finale' || !state.currentWord || state.finale.cardPhase) return;
  if (!state.finale.active) {
    state.message = 'Start eerst handmatig de finale.';
    return;
  }
  if (Number(state.currentWord.attempts || 0) >= cfg.maxGuesses) {
    state.message = 'Maximaal 5 pogingen voor dit finalewoord bereikt. Wacht op het volgende woord.';
    return;
  }

  state.liveGuessPreview = '';
  const validation = validateGuess(rawGuess);
  if (!validation.ok) {
    if (validation.code === 'not_in_dictionary') {
      const guessTeam = state.activeTeam;
      state.currentWord.attempts += 1;
      pushHistoryEntry({
        guess: '',
        invalid: true,
        result: createInvalidGuessResult(state.currentWord.length),
        team: guessTeam
      }, cfg.maxGuesses);
      applyInvalidDictionaryPenalty();

      if (state.currentWord.attempts >= cfg.maxGuesses) {
        revealFinaleSolutionWord();
        state.message = `Finale: 5 pogingen voorbij. Oplossing: ${state.currentWord.solution.toUpperCase()}. Volgend woord.`;
        setTimeout(() => {
          if (state.phase !== 'finale' || state.finale.cardPhase || !state.finale.active) return;
          setupFinaleWord();
          revealFinaleGiftLetters();
          broadcastState();
        }, 2000);
      }
    } else {
      state.message = `Ongeldig: ${validation.reason}`;
    }
    return;
  }

  const guess = validation.word;
  state.guessedThisTurn.push(guess);
  state.currentWord.attempts += 1;
  const result = evaluateGuess(state.currentWord.solution, guess);
  pushHistoryEntry({ guess: guess.toUpperCase(), result, team: state.activeTeam }, cfg.maxGuesses);

  result.forEach((cell, idx) => {
    if (cell.state === 'correct') state.currentWord.opened[idx] = cell.char;
  });

  if (guess === state.currentWord.solution) {
    state.currentWord.solved = true;
    state.finale.solved += 1;
    state.finale.drawsRemaining += 1;
    state.message = `Finale: woord goed. Ballen beschikbaar: ${state.finale.drawsRemaining}.`;
    // Wacht zodat de letter-voor-letter sequentie + gewonnen-geluid kan afspelen
    setTimeout(() => {
      setupFinaleWord();
      revealFinaleGiftLetters();
      broadcastState();
    }, 2000);
    return;
  }

  if (state.currentWord.attempts >= cfg.maxGuesses) {
    revealFinaleSolutionWord();
    state.message = `Finale: 5 pogingen voorbij. Oplossing: ${state.currentWord.solution.toUpperCase()}. Volgend woord.`;
    setTimeout(() => {
      if (state.phase !== 'finale' || state.finale.cardPhase || !state.finale.active) return;
      setupFinaleWord();
      revealFinaleGiftLetters();
      broadcastState();
    }, 2000);
  }
}

function drawFinaleNumberBall() {
  if (state.phase !== 'finale' || !state.finale.cardPhase) {
    state.message = 'Lingokaart is niet actief.';
    return;
  }
  if (state.finale.drawsRemaining <= 0) {
    state.message = 'Geen ballen meer over in de finale.';
    return;
  }
  if (!state.finale.numberBag.length) {
    state.message = 'Geen cijferballen meer beschikbaar.';
    return;
  }

  const ball = state.finale.numberBag.pop();
  state.pot.lastDraws = [ball];
  state.finale.drawsRemaining -= 1;

  const finalist = state.teams[state.activeTeam];
  markNumberOnCard(finalist.card, ball.value);

  if (checkLingo(finalist.card)) {
    finalist.card.lingo = true;
    finalist.score += 1000;
    state.phase = 'afgelopen';
    state.rounds.completed = true;
    state.finale.active = false;
    state.message = `${finalist.name} wint de finale met LINGO! +1000 punten. Totaal: ${finalist.score} punten.`;
    clearFinaleTimer();
    return;
  }

  // Check of er geen ballen meer zijn zonder LINGO
  if (state.finale.drawsRemaining === 0) {
    state.phase = 'afgelopen';
    state.rounds.completed = true;
    state.finale.active = false;
    clearFinaleTimer();
    
    // Bepaal de winnaar op basis van score
    const otherTeam = state.teams[1 - state.activeTeam];
    if (otherTeam.score > finalist.score) {
      state.message = `Finale verloren! ${otherTeam.name} wint Lingo met ${otherTeam.score} punten.`;
    } else {
      state.message = `Finale niet gehaald, maar ${finalist.name} wint Lingo met ${finalist.score} punten!`;
    }
    return;
  }

  state.message = `Finale: bal ${ball.value}. Nog ${state.finale.drawsRemaining} ballen.`;
}

function refillRedBalls() {
  const nonRed = state.pot.bag.filter((b) => b.kind !== 'red');
  state.pot.bag = shuffle([...nonRed, { kind: 'red', value: 'R' }, { kind: 'red', value: 'R' }, { kind: 'red', value: 'R' }]);
}

function refillGreenBalls() {
  const nonGreen = state.pot.bag.filter((b) => b.kind !== 'green');
  state.pot.bag = shuffle([...nonGreen, { kind: 'green', value: 'G' }, { kind: 'green', value: 'G' }, { kind: 'green', value: 'G' }]);
}

function autoQuestionMarkNumber(team) {
  const unmarked = team.card.numbers.filter((n) => !team.card.marked.includes(n));
  return unmarked[0] || null;
}

function pickCardNumberForBlueDraw(team) {
  const unmarked = team.card.numbers.filter((n) => !team.card.marked.includes(n));
  const source = unmarked.length ? unmarked : team.card.numbers;
  if (!source.length) return null;
  return shuffle(source)[0];
}

function markNumber(team, number, opts = {}) {
  const autoNewCard = opts.autoNewCard !== false;
  const autoSwitchOnLingo = opts.autoSwitchOnLingo !== false;
  if (!team.card.numbers.includes(number)) return { marked: false, lingo: false };
  if (!team.card.marked.includes(number)) team.card.marked.push(number);
  if (!checkLingo(team.card)) return { marked: true, lingo: false };

  team.card.lingo = true;
  team.score += cfg.lingoReward;
  team.lingoCount += 1;
  refillRedBalls();

  if (autoNewCard) team.card = createCard(team.parity, 8);
  if (autoSwitchOnLingo) switchTurn();
  return { marked: true, lingo: true };
}

function drawForTeam(teamIndex, count) {
  const team = state.teams[teamIndex];
  let remaining = count;
  const draws = [];
  let forceSwitch = false;

  while (remaining > 0 && state.pot.bag.length > 0) {
    const ball = state.pot.bag.pop();
    draws.push(ball);
    remaining -= 1;

    if (ball.kind === 'blue') markNumber(team, ball.value);
    if (ball.kind === 'question') {
      const chosen = autoQuestionMarkNumber(team);
      if (chosen) markNumber(team, chosen);
    }
    if (ball.kind === 'green') {
      team.greens += 1;
      remaining += 1;
    }
    if (ball.kind === 'red') forceSwitch = true;
  }

  state.pot.lastDraws = draws;
  if (forceSwitch) switchTurn();
}

function performGrabDraw() {
  if (!state.grabPhase.active || state.grabPhase.remaining <= 0) return;
  if (state.grabPhase.waitingForNewCard) {
    const pendingTeam = state.teams[state.grabPhase.pendingTeamIndex ?? state.grabPhase.teamIndex];
    state.message = `${pendingTeam?.name || 'Team'} heeft Lingo. Deel eerst een nieuwe kaart uit.`;
    return;
  }
  if (state.pot.bag.length <= 0) {
    finishRound('Ballenbak is leeg.');
    return;
  }

  const teamIndex = state.grabPhase.teamIndex;
  const team = state.teams[teamIndex];
  const skippedGreens = [];
  let ball = null;
  while (state.pot.bag.length > 0) {
    const candidate = state.pot.bag.pop();
    if (team.greens >= 3 && candidate.kind === 'green') {
      skippedGreens.push(candidate);
      continue;
    }
    ball = candidate;
    break;
  }

  if (skippedGreens.length) {
    state.pot.bag = shuffle([...state.pot.bag, ...skippedGreens]);
  }

  if (!ball) {
    finishRound('Geen geldige bal beschikbaar.');
    return;
  }

  state.pot.lastDraws = [ball];
  state.grabPhase.remaining -= 1;

  if (ball.kind === 'blue') {
    const forcedNumber = pickCardNumberForBlueDraw(team);
    if (forcedNumber != null) {
      ball.value = forcedNumber;
    }
    const result = markNumber(team, ball.value, { autoNewCard: false, autoSwitchOnLingo: false });
    if (result?.lingo) {
      state.grabPhase.waitingForNewCard = true;
      state.grabPhase.pendingTeamIndex = teamIndex;
      state.message = `${team.name} heeft Lingo. Deel eerst handmatig een nieuwe kaart uit.`;
    }
  }

  if (ball.kind === 'question') {
    const chosen = autoQuestionMarkNumber(team);
    const result = chosen ? markNumber(team, chosen, { autoNewCard: false, autoSwitchOnLingo: false }) : null;
    if (result?.lingo) {
      state.grabPhase.waitingForNewCard = true;
      state.grabPhase.pendingTeamIndex = teamIndex;
      state.message = `${team.name} heeft Lingo. Deel eerst handmatig een nieuwe kaart uit.`;
    }
  }

  if (ball.kind === 'green') {
    if (team.greens >= 3) {
      state.message = `${team.name} heeft al 3 groene ballen.`;
    } else {
      team.greens += 1;
      state.grabPhase.remaining += 1;
      if (team.greens === 3) {
        team.score += cfg.greensReward;
        state.message = `Groene bal! ${team.name} krijgt ${cfg.greensReward} punten!`;
      } else {
        state.message = `Groene bal! Eén extra bal grabbelen.`;
      }
    }
  }

  if (ball.kind === 'red') {
    state.grabPhase.remaining = 0;
    if (!isSinglePlayerMode()) {
      switchTurn();
      finishRound('Rode bal! De beurt wisselt.');
    } else {
      finishRound('Rode bal! Je mag niet verder grabbelen.');
    }
    return;
  }

  if (state.grabPhase.remaining <= 0) {
    state.scene = 'grab';
    finishRound('Klaar.');
  }
}

function resetWordTurn(round) {
  const fallback = { 5: 'water', 6: 'kamera', 7: 'aankoop', 8: 'achteruit', 10: 'aankoopplan' };
  const solution = getWord(round.length, null, state.lastWordFirstLetter) || getWord(round.length) || fallback[round.length] || 'water';
  const units = splitLingoUnits(solution);
  const opened = Array.from({ length: round.length }, () => '_');
  if (round.type !== 'ten') opened[0] = toDisplayUnit(units[0]);

  state.currentWord = {
    solution,
    length: round.length,
    attempts: 0,
    firstLetter: units[0],
    opened,
    solved: false,
    singleAttempt: !!round.singleAttempt,
    bonusAttemptActive: false,
    bonusAttemptUsed: false,
    roundType: round.type,
    tenDisplay: null,
    tenFixed: null,
    tenStarted: false,
    tenAwaitingTeam: null,
    tenBlockedTeams: null
  };

  if (round.type === 'ten') {
    const displayUnits = shuffledCopy(units).map(toDisplayUnit);
    const fixed = Array.from({ length: round.length }, () => false);
    state.currentWord.tenDisplay = displayUnits;
    state.currentWord.tenFixed = fixed;
    state.currentWord.tenBlockedTeams = isSinglePlayerMode() ? [false, true] : [false, false];
  }

  state.guessedThisTurn = [];
  state.history = [];
  state.liveGuessPreview = '';
  state.lastWordFirstLetter = units[0] || null;
}

function finishRound(message, nextLabel = 'Volgende ronde') {
  clearTenRevealTimer();
  clearFinaleTimer();
  state.rounds.completed = true;
  state.liveGuessPreview = '';
  state.grabPhase = { active: false, teamIndex: null, remaining: 0, waitingForNewCard: false, pendingTeamIndex: null };
  state.message = `${message} Klik op ${nextLabel} om door te gaan.`;
}

function startRoundByIndex(index) {
  clearTenRevealTimer();
  clearFinaleTimer();
  const round = ROUND_SEQUENCE[index];
  if (!round) {
    state.phase = 'afgelopen';
    state.scene = 'einde';
    state.rounds.current = null;
    state.currentWord = null;
    state.message = 'Spel afgelopen.';
    return;
  }

  state.rounds.index = index;
  state.rounds.current = round;
  state.rounds.completed = false;

  if (round.type === 'finale') {
    // Check if we should show tussenstand first
    if (state.scene !== 'tussenstand') {
      state.phase = 'hoofdspel';
      state.scene = 'tussenstand';
      state.message = 'Tussenstand! Klik op "Start Finale" om door te gaan.';
      return;
    }
    
    // Actually start the finale
    const winner = isSinglePlayerMode()
      ? 0
      : (state.teams[0].score >= state.teams[1].score ? 0 : 1);
    state.phase = 'finale';
    state.scene = 'finale';
    state.activeTeam = winner;
    state.currentWord = null;
    state.history = [];
    state.guessedThisTurn = [];
    state.finale.active = false;
    state.finale.secondsLeft = 150;
    state.finale.solved = 0;
    state.finale.cardPhase = false;
    state.finale.awaitingCardPhaseStart = false;
    state.finale.drawsRemaining = 0;
    state.finale.numberBag = [];
    setupFinaleWord();
    state.message = `${state.teams[winner].name} staat klaar voor de finale. Start de timer.`;
    return;
  }

  state.phase = 'hoofdspel';
  state.scene = round.type === 'ten' ? 'tien' : 'woord';
  resetWordTurn(round);
  state.message = `${round.label} gestart — ${state.teams[state.activeTeam].name} is aan de beurt.`;
}

function goToNextRound() {
  const nextIndex = state.rounds.index + 1;
  if (nextIndex > 0) {
    state.firstWordStarted = true;
  }
  startRoundByIndex(nextIndex);
}

function isWaitingForFirstWordStart() {
  return state.phase === 'hoofdspel'
    && state.scene === 'woord'
    && Number(state.rounds?.index || 0) === 0
    && !state.rounds?.completed
    && state.currentWord?.roundType === 'word'
    && Number(state.currentWord?.attempts || 0) === 0
    && (state.history || []).length === 0
    && !state.currentWord?.solved
    && !state.firstWordStarted;
}

function validateGuess(guess) {
  if (!state.currentWord) return { ok: false, reason: 'Geen actief woord.' };

  const normalized = normalizeWord(guess);
  const dictionary = DICTIONARY_WORDS[state.currentWord.length] || [];
  if (!dictionary.includes(normalized)) {
    return { ok: false, reason: 'Woord staat niet in woordenlijst.', code: 'not_in_dictionary' };
  }

  return { ok: true, word: normalized };
}

function applyGuess(rawGuess, opts = {}) {
  if (!state.currentWord || state.rounds.completed) return;

  if (isWaitingForFirstWordStart()) {
    state.message = 'Start eerst het eerste woord vanuit de lobbyscène.';
    return;
  }

  if (state.currentWord.roundType === 'ten') {
    state.message = 'Bij tienletterwoord gebruik je Team beurt + Goed/Fout.';
    return;
  }

  state.liveGuessPreview = '';

  const team = state.teams[state.activeTeam];
  const validation = validateGuess(rawGuess);

  if (!validation.ok) {
    if (validation.code === 'not_in_dictionary') {
      const guessTeam = state.activeTeam;
      state.currentWord.attempts += 1;
      pushHistoryEntry({
        guess: '',
        invalid: true,
        result: createInvalidGuessResult(state.currentWord.length),
        team: guessTeam
      }, getMaxPlayableAttemptsForCurrentWord());
      const isEightLetterWord = state.currentWord.length === 8 && !isSinglePlayerMode();
      const reachedFiveBoundary = !isEightLetterWord
        && state.currentWord.attempts === cfg.maxGuesses
        && !isSinglePlayerMode()
        && !state.currentWord.bonusAttemptUsed;
      applyInvalidDictionaryPenalty({ switchTurn: !reachedFiveBoundary, giveBonus: !reachedFiveBoundary });

      if (isEightLetterWord) {
        if (state.currentWord.attempts >= 6) {
          revealCurrentWordSolution();
          finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
          return;
        }
        state.guessedThisTurn = [];
        return;
      }

      if (state.currentWord.attempts < cfg.maxGuesses) return;

      if (state.currentWord.attempts === cfg.maxGuesses && !isSinglePlayerMode() && !state.currentWord.bonusAttemptUsed) {
        activatePostFiveBonusAttempt('Ongeldig woord. Vijf pogingen voorbij.');
        return;
      }

      revealCurrentWordSolution();
      finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
      return;
    } else {
      state.message = `Ongeldig: ${validation.reason}`;
      if (opts.penaltySwitch) switchTurn();
    }
    return;
  }

  const guess = validation.word;
  state.guessedThisTurn.push(guess);
  state.currentWord.attempts += 1;

  const result = evaluateGuess(state.currentWord.solution, guess);
  pushHistoryEntry({ guess: guess.toUpperCase(), result, team: state.activeTeam }, getMaxPlayableAttemptsForCurrentWord());

  result.forEach((cell, idx) => {
    if (cell.state === 'correct') state.currentWord.opened[idx] = cell.char;
  });

  if (guess === state.currentWord.solution) {
    const solvedBy = state.activeTeam;
    state.currentWord.solved = true;
    const points = cfg.pointsPerWord;
    team.score += points;
    state.grabPhase = { active: false, teamIndex: solvedBy, remaining: 2, waitingForNewCard: false, pendingTeamIndex: null };
    if (state.currentWord.length === 8) {
      switchTurn();
    }
    state.message = `${team.name} raadt het woord en verdient ${points} punten.`;
    return;
  }

  // Voor 8-letterwoorden: beurt wisselt na elke poging
  if (state.currentWord.length === 8 && !isSinglePlayerMode()) {
    const maxAttempts = 6;
    if (state.currentWord.attempts >= maxAttempts) {
      revealCurrentWordSolution();
      finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
      return;
    }
    switchTurn();
    state.guessedThisTurn = [];
    return;
  }

  const maxAttempts = getMaxPlayableAttemptsForCurrentWord();
  if (!isSinglePlayerMode() && !state.currentWord.singleAttempt && state.currentWord.bonusAttemptActive) {
    state.currentWord.bonusAttemptUsed = true;
    state.message = `Zesde poging gemist.`;
    setTimeout(() => {
      if (!state.currentWord || state.currentWord.solved || state.rounds.completed) return;
      state.currentWord.bonusAttemptActive = false;
      revealCurrentWordSolution();
      finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
      broadcastState();
    }, 3500);
    return;
  }

  if (state.currentWord.attempts >= maxAttempts) {
    if (state.currentWord.roundType === 'ten') {
      finishRound(`Tienletterwoord niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
      return;
    }

    if (!isSinglePlayerMode() && !state.currentWord.singleAttempt && !state.currentWord.bonusAttemptUsed) {
      activatePostFiveBonusAttempt('Vijf pogingen voorbij.');
      return;
    }

    revealCurrentWordSolution();
    finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
  }
}

function getSafeState() {
  return {
    ...state,
    currentWord: state.currentWord
      ? {
          ...state.currentWord,
          solution: undefined,
          revealPattern: Array.from({ length: state.currentWord.length }, (_, i) => state.currentWord.opened[i] || '_').join(' ')
        }
      : null
  };
}

function applyAction(action, payload = {}) {
  switch (action) {
    case 'startGame': {
      const names = payload.names || ['TEAM 1', 'TEAM 2'];
      const photos = Array.isArray(payload.photos) ? payload.photos : [];
      state.gameMode = payload.singlePlayer ? 'single' : 'multi';
      state.teams[0].name = names[0] || state.teams[0].name;
      state.teams[1].name = names[1] || state.teams[1].name;
      state.teams[0].photoUrl = String(photos[0] || '').trim();
      state.teams[1].photoUrl = String(photos[1] || '').trim();
      state.teams.forEach((team) => {
        team.initialCardSignature = team.card?.numbers?.join(',') || team.initialCardSignature;
      });
      state.coinTossWinner = isSinglePlayerMode() ? 0 : (Math.random() < 0.5 ? 0 : 1);
      state.activeTeam = state.coinTossWinner;
      state.rounds.index = -1;
      state.rounds.current = null;
      state.rounds.completed = false;
      state.lastWordFirstLetter = null;
      state.firstWordStarted = false;
      state.scene = 'woord';
      state.phase = 'hoofdspel';
      goToNextRound();
      state.message = isSinglePlayerMode()
        ? `${state.teams[0].name} begint. Klaar in de lobby — klik op Start eerste woord.`
        : `${state.teams[state.activeTeam].name} begint (muntworp). Klaar in de lobby — klik op Start eerste woord.`;
      break;
    }
    case 'startFirstWord':
      if (isWaitingForFirstWordStart()) {
        state.firstWordStarted = true;
        state.message = `${state.rounds.current?.label || 'Eerste woord'} gestart — ${state.teams[state.activeTeam].name} is aan de beurt.`;
      } else {
        state.message = 'Eerste woord kan nu niet gestart worden.';
      }
      break;
    case 'submitGuess':
      if (state.phase === 'finale') {
        applyFinaleGuess(payload.guess || '');
      } else {
        applyGuess(payload.guess || '', { penaltySwitch: !!payload.penaltySwitch });
      }
      break;
    case 'previewGuess':
      if (
        (state.phase === 'hoofdspel' && state.currentWord && !state.rounds.completed)
        || (state.phase === 'finale' && state.currentWord && state.finale.active && !state.finale.cardPhase)
      ) {
        state.liveGuessPreview = normalizeWord(payload.guess || '');
      } else {
        state.liveGuessPreview = '';
      }
      break;
    case 'invalidAndSwitch':
      if (state.currentWord && !state.rounds.completed) {
        if (state.currentWord.roundType === 'ten') {
          state.message = 'Bij tienletterwoord gebruik je Team beurt + Goed/Fout.';
          break;
        }
        if (isWaitingForFirstWordStart()) {
          state.message = 'Start eerst het eerste woord vanuit de lobbyscène.';
          break;
        }

        state.liveGuessPreview = '';
        state.currentWord.attempts += 1;
        pushHistoryEntry({
          guess: '',
          invalid: true,
          result: createInvalidGuessResult(state.currentWord.length),
          team: state.activeTeam
        }, getMaxPlayableAttemptsForCurrentWord());

        const isEightLetterWord = state.currentWord.length === 8 && !isSinglePlayerMode();
        const reachedFiveBoundary = !isEightLetterWord
          && state.currentWord.attempts === cfg.maxGuesses
          && !isSinglePlayerMode()
          && !state.currentWord.bonusAttemptUsed;
        applyInvalidDictionaryPenalty({ switchTurn: !reachedFiveBoundary, giveBonus: !reachedFiveBoundary });

        if (isEightLetterWord) {
          if (state.currentWord.attempts >= 6) {
            revealCurrentWordSolution();
            finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
            break;
          }
          state.guessedThisTurn = [];
          break;
        }

        if (state.currentWord.attempts < cfg.maxGuesses) break;

        if (state.currentWord.attempts === cfg.maxGuesses && !isSinglePlayerMode() && !state.currentWord.bonusAttemptUsed) {
          activatePostFiveBonusAttempt('Ongeldige poging/te laat. Vijf pogingen voorbij.');
          break;
        }

        revealCurrentWordSolution();
        finishRound(`Niet geraden. Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
      }
      break;
    case 'nextRound':
      if (state.grabPhase.active || Number(state.grabPhase.remaining || 0) > 0) {
        state.message = 'Ronde nog niet klaar.';
        break;
      }
      if (state.rounds.index === -1 || state.rounds.completed || !state.currentWord) {
        goToNextRound();
      } else {
        state.message = 'Ronde loopt nog. Rond deze eerst af of toon de oplossing.';
      }
      break;
    case 'tenSetTurn':
      if (state.phase === 'hoofdspel' && state.scene === 'tien' && state.currentWord && !state.rounds.completed) {
        if (!state.currentWord.tenStarted) {
          state.message = 'Start eerst het tienletterwoord.';
          break;
        }
        const teamIndex = isSinglePlayerMode() ? 0 : (payload.teamIndex === 1 ? 1 : 0);
        if (state.currentWord.tenBlockedTeams?.[teamIndex]) {
          state.message = `${state.teams[teamIndex].name} mag niet meer antwoorden na een fout antwoord.`;
          break;
        }
        state.activeTeam = teamIndex;
        state.currentWord.tenAwaitingTeam = teamIndex;
        state.message = `${state.teams[teamIndex].name} mag antwoorden.`;
      }
      break;
    case 'tenJudge':
      if (state.phase === 'hoofdspel' && state.scene === 'tien' && state.currentWord && !state.rounds.completed) {
        if (!state.currentWord.tenStarted) {
          state.message = 'Start eerst het tienletterwoord.';
          break;
        }
        const answeringTeam = Number.isInteger(state.currentWord.tenAwaitingTeam)
          ? state.currentWord.tenAwaitingTeam
          : state.activeTeam;
        if (payload.correct) {
          const remaining = Math.max(cfg.tenMinShuffledLeft, remainingTenShuffled(state.currentWord));
          const points = remaining * 10;
          revealAllTenLetters();
          state.activeTeam = answeringTeam;
          state.currentWord.solved = true;
          state.teams[answeringTeam].score += points;
          finishRound(`${state.teams[answeringTeam].name} raadt het tienletterwoord en verdient ${points} punten.`, 'Volgend woord');
        } else {
          if (isSinglePlayerMode()) {
            state.currentWord.tenAwaitingTeam = null;
            state.message = `${state.teams[0].name} antwoordt fout. Husselen gaat verder.`;
            break;
          }
          if (Array.isArray(state.currentWord.tenBlockedTeams)) {
            state.currentWord.tenBlockedTeams[answeringTeam] = true;
          }
          state.currentWord.tenAwaitingTeam = null;
          const availableTeams = [0, 1].filter((index) => !state.currentWord.tenBlockedTeams?.[index]);
          if (!availableTeams.length) {
            finishRound(`Beide teams antwoorden fout. Oplossing: ${state.currentWord.solution.toUpperCase()}.`, 'Volgend woord');
          } else {
            state.message = `${state.teams[answeringTeam].name} antwoordt fout. Husselen gaat verder.`;
          }
        }
      }
      break;
    case 'startTenRound':
      if (state.phase === 'hoofdspel' && state.scene === 'tien' && state.currentWord && !state.rounds.completed) {
        if (state.currentWord.tenStarted) {
          state.message = 'Tienletterwoord is al gestart.';
          break;
        }
        state.currentWord.tenStarted = true;
        revealThreeConsecutiveTenLetters();
        ensureTenRevealTimer();
        state.message = 'Tienletterwoord gestart.';
      }
      break;
    case 'startGrabPhase':
      if (state.phase === 'hoofdspel' && state.currentWord?.solved && !state.grabPhase.active && Number(state.grabPhase.remaining || 0) > 0) {
        state.grabPhase.active = true;
        state.grabPhase.waitingForNewCard = false;
        state.grabPhase.pendingTeamIndex = null;
        state.scene = 'grab';
        state.message = `${state.teams[state.grabPhase.teamIndex]?.name || 'Team'} is aan de beurt.`;
      } else {
        state.message = 'Kan niet starten.';
      }
      break;
    case 'dealGrabCard':
      if (state.grabPhase.active && state.grabPhase.waitingForNewCard) {
        const teamIndex = Number.isInteger(state.grabPhase.pendingTeamIndex) ? state.grabPhase.pendingTeamIndex : state.grabPhase.teamIndex;
        const team = state.teams[teamIndex];
        if (team) {
          team.card = createCard(team.parity, 8);
          state.grabPhase.waitingForNewCard = false;
          state.grabPhase.pendingTeamIndex = null;
          state.message = `${team.name} krijgt een nieuwe Lingokaart.`;
        }
      } else {
        state.message = 'Er wacht geen nieuwe Lingokaart op uitdeling.';
      }
      break;
    case 'drawBalls':
      if (state.grabPhase.active) {
        performGrabDraw();
      } else {
        state.message = 'Niet beschikbaar.';
      }
      break;
    case 'playGreenSoundboard':
      state.soundboard.greenToken = Number(state.soundboard?.greenToken || 0) + 1;
      break;
    case 'setTurn':
      state.message = 'Handmatig beurt wisselen is uitgeschakeld. Beurten gaan automatisch over.';
      break;
    case 'kraken': {
      if (!state.currentWord || !state.allowKraken || state.rounds.completed) break;
      const caller = payload.teamIndex === 1 ? 1 : 0;
      const word = normalizeWord(payload.guess || '');
      if (word === state.currentWord.solution) {
        state.teams[caller].score *= 2;
        state.activeTeam = caller;
        finishRound(`${state.teams[caller].name} kraakt correct: score verdubbeld.`);
      } else {
        state.teams[caller].score = Math.floor(state.teams[caller].score / 2);
        state.message = `${state.teams[caller].name} kraakt fout: score gehalveerd.`;
      }
      break;
    }
    case 'drawFinaleBalls':
      drawFinaleNumberBall();
      break;
    case 'startFinaleCardPhase':
      if (state.phase === 'finale' && state.scene === 'finale' && !state.finale.cardPhase && state.finale.awaitingCardPhaseStart) {
        startFinaleCardPhase();
      } else {
        state.message = 'Kan nu niet handmatig gestart worden.';
      }
      break;
    case 'revealSolution':
      if (state.currentWord) {
        revealCurrentWordSolution();
        finishRound(`Oplossing: ${state.currentWord.solution.toUpperCase()}.`);
      }
      break;
    case 'proceedToFinale':
      if (state.scene === 'tussenstand') {
        // Continue to actually start the finale
        const finaleIndex = ROUND_SEQUENCE.findIndex(r => r.type === 'finale');
        if (finaleIndex !== -1) {
          startRoundByIndex(finaleIndex);
        } else {
          state.message = 'Finale ronde niet gevonden.';
        }
      } else {
        state.message = 'Kan alleen doorgaan naar finale vanuit tussenstand.';
      }
      break;
    case 'startFinale':
      if (state.phase === 'finale' && state.scene === 'finale' && !state.finale.cardPhase) {
        if (state.finale.awaitingCardPhaseStart) {
          state.message = 'Tijd is op. Start eerst handmatig.';
          break;
        }
        if (state.finale.active) {
          state.message = 'Finale loopt al.';
          break;
        }
        state.finale.active = true;
        state.finale.awaitingCardPhaseStart = false;
        state.finale.secondsLeft = 150;
        revealFinaleGiftLetters();
        ensureFinaleTimer();
        state.message = `Finale gestart. ${state.teams[state.activeTeam].name} heeft 150 seconden.`;
      } else {
        state.message = 'Finale kan nu niet gestart worden.';
      }
      break;
    case 'newWord':
    case 'startLastWord':
    case 'tiebreak':
      state.message = 'Deze actie is uitgeschakeld: de rondevolgorde staat vast.';
      break;
    case 'resetAll': {
      clearTenRevealTimer();
      clearFinaleTimer();
      const fresh = createInitialState();
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
      break;
    }
    default:
      break;
  }
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function setApiCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Body te groot'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function mimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.js') return 'application/javascript; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.txt') return 'text/plain; charset=utf-8';
  if (ext === '.bat') return 'text/plain; charset=utf-8';
  if (ext === '.py') return 'text/plain; charset=utf-8';
  return 'text/plain; charset=utf-8';
}

function serveStatic(req, res) {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/host.html';
  const normalized = path.normalize(reqPath).replace(/^\\+/, '').replace(/^\/+/, '');
  const filePath = path.join(PUBLIC_DIR, normalized);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Niet gevonden');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeType(filePath) });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/')) {
    setApiCorsHeaders(res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
  }

  if (req.method === 'GET' && req.url.startsWith('/api/state')) {
    return sendJson(res, 200, { ok: true, state: getSafeState() });
  }

  if (req.method === 'GET' && req.url.startsWith('/api/host-state')) {
    return sendJson(res, 200, { ok: true, state });
  }

  if (req.method === 'POST' && req.url.startsWith('/api/action')) {
    try {
      const body = await readBody(req);
      applyAction(body.action, body.payload);
      broadcastState();
      return sendJson(res, 200, { ok: true, state: getSafeState() });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  return serveStatic(req, res);
});

const wss = new WebSocketServer({ server });

function broadcastState() {
  const payload = JSON.stringify({ type: 'state', state: getSafeState() });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(payload);
  });
}

wss.on('connection', (socket) => {
  socket.send(JSON.stringify({ type: 'state', state: getSafeState() }));
});

server.listen(PORT, () => {
  console.log(`Lingo server draait op http://localhost:${PORT}`);
});
