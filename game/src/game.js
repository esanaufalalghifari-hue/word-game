// Vowel Heist: the game itself — rounds, timer, scoring, coins, streaks and
// the vowel buy-back. No DOM in here: the renderer paints this state.
import {
  BEST_KEY,
  COINS_PER_WORD,
  ROUNDS_PER_GAME,
  SECONDS_PER_WORD,
  STREAK_BONUS_EVERY,
  VOWEL_COST_COINS,
  WRONG_GUESS_PENALTY_SECONDS,
  rankFor,
} from './config.js';
import { WORDS } from './words.js';

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const REVEAL_AFTER_MS = 1100;

export function createGame(random) {
  const state = {
    screen: 'title', // title | play | over
    round: 1,
    score: 0,
    coins: 0,
    streak: 0,
    bestStreak: 0,
    recovered: 0,
    words: [],
    entry: null, // { word, category, clue }
    skeleton: [], // { ch, shown, bought } per letter
    guess: '',
    secondsLeft: SECONDS_PER_WORD,
    feedback: { text: '', kind: '' },
    locked: false, // a word was just resolved; the reveal is showing
    lockMs: 0,
    best: 0,
  };

  function loadBest() {
    try {
      state.best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    } catch {
      state.best = 0;
    }
  }

  function saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(state.best));
    } catch {
      // Storage can be off: the best score then lasts this visit only.
    }
  }

  function buildSkeleton(word) {
    return word.split('').map((ch) => ({
      ch,
      shown: !VOWELS.has(ch),
      bought: false,
    }));
  }

  function startRound() {
    state.entry = state.words[state.round - 1];
    state.skeleton = buildSkeleton(state.entry.word);
    state.guess = '';
    state.secondsLeft = SECONDS_PER_WORD;
    state.locked = false;
    state.lockMs = 0;
    state.feedback = { text: '', kind: '' };
  }

  function startGame() {
    state.words = random.shuffle(WORDS).slice(0, ROUNDS_PER_GAME);
    state.round = 1;
    state.score = 0;
    state.coins = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.recovered = 0;
    state.screen = 'play';
    startRound();
  }

  function endGame() {
    state.screen = 'over';
    if (state.score > state.best) {
      state.best = state.score;
      saveBest();
    }
  }

  function advance() {
    if (state.round >= ROUNDS_PER_GAME) endGame();
    else {
      state.round += 1;
      startRound();
    }
  }

  function revealAll(correct) {
    for (const slot of state.skeleton) slot.shown = true;
    state.locked = true;
    state.lockMs = REVEAL_AFTER_MS;
    state.guess = '';
    if (!correct) state.streak = 0;
  }

  function submitGuess() {
    if (state.screen !== 'play' || state.locked) return;
    const guess = state.guess.toUpperCase();
    if (guess.length !== state.entry.word.length) {
      state.feedback = { text: `That word has ${state.entry.word.length} letters — keep typing!`, kind: 'info' };
      return;
    }
    if (guess === state.entry.word) {
      const base = 100 + 10 * state.entry.word.length;
      const timeBonus = 5 * Math.ceil(state.secondsLeft);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const mult = 1 + 0.25 * (state.streak - 1);
      const points = Math.round((base + timeBonus) * mult);
      state.score += points;
      state.coins += COINS_PER_WORD + (state.streak % STREAK_BONUS_EVERY === 0 ? 1 : 0);
      state.recovered += 1;
      state.feedback = { text: `Recovered! +${points} points`, kind: 'good' };
      revealAll(true);
    } else {
      state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_GUESS_PENALTY_SECONDS);
      state.streak = 0;
      state.guess = '';
      state.feedback = { text: `Not that one — minus ${WRONG_GUESS_PENALTY_SECONDS} seconds!`, kind: 'bad' };
    }
  }

  function typeLetter(ch) {
    if (state.screen !== 'play' || state.locked) return;
    if (state.guess.length < state.entry.word.length) state.guess += ch.toUpperCase();
  }

  function eraseLetter() {
    if (state.screen !== 'play' || state.locked) return;
    state.guess = state.guess.slice(0, -1);
  }

  function clearGuess() {
    if (state.screen !== 'play' || state.locked) return;
    state.guess = '';
  }

  function buyVowel() {
    if (state.screen !== 'play' || state.locked) return false;
    if (state.coins < VOWEL_COST_COINS) {
      state.feedback = { text: `A vowel costs ${VOWEL_COST_COINS} coins — recover more words first!`, kind: 'info' };
      return false;
    }
    const slot = state.skeleton.find((s) => VOWELS.has(s.ch) && !s.shown);
    if (!slot) {
      state.feedback = { text: 'No stolen vowels left in this word!', kind: 'info' };
      return false;
    }
    state.coins -= VOWEL_COST_COINS;
    slot.shown = true;
    slot.bought = true;
    state.feedback = { text: `Bought back the vowel “${slot.ch}”!`, kind: 'info' };
    return true;
  }

  function skipWord() {
    if (state.screen !== 'play' || state.locked) return;
    state.streak = 0;
    state.feedback = { text: `Skipped — the word was ${state.entry.word}.`, kind: 'bad' };
    revealAll(false);
  }

  function tick(dtMs) {
    if (state.screen !== 'play') return;
    if (state.locked) {
      state.lockMs -= dtMs;
      if (state.lockMs <= 0) {
        state.locked = false;
        advance();
      }
      return;
    }
    state.secondsLeft -= dtMs / 1000;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.feedback = { text: `Time ran out — the word was ${state.entry.word}.`, kind: 'bad' };
      revealAll(false);
    }
  }

  loadBest();
  return {
    state,
    startGame,
    submitGuess,
    typeLetter,
    eraseLetter,
    clearGuess,
    buyVowel,
    skipWord,
    tick,
    rank: () => rankFor(state.score),
  };
}
