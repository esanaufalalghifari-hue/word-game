// Vowel Heist: everything the player sees. The renderer owns the DOM and
// paints the game state; it never changes the rules.
import { ROUNDS_PER_GAME, SECONDS_PER_WORD, VOWEL_COST_COINS } from './config.js';

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function createRenderer() {
  const el = (id) => document.getElementById(id);
  const statRound = el('stat-round');
  const statStreak = el('stat-streak');
  const statStreakBox = el('stat-streak-box');
  const statCoins = el('stat-coins');
  const statScore = el('stat-score');
  const clueCat = el('clue-cat');
  const clueText = el('clue-text');
  const timerbar = el('timerbar');
  const skeletonEl = el('skeleton');
  const guessEl = el('guess');
  const feedbackEl = el('feedback');
  const keyboardEl = el('keyboard');
  const btnVowel = el('btn-vowel');
  const btnSkip = el('btn-skip');
  const btnClear = el('btn-clear');
  const titleScreen = el('title-screen');
  const endScreen = el('end-screen');
  const titleBest = el('title-best');
  const status = el('status');

  let lastFeedback = '';

  function buildKeyboard(onKey) {
    keyboardEl.innerHTML = '';
    for (const row of ROWS) {
      const rowEl = document.createElement('div');
      rowEl.className = 'krow';
      for (const ch of row) {
        const key = document.createElement('button');
        key.className = 'key';
        key.textContent = ch;
        key.setAttribute('aria-label', `letter ${ch}`);
        key.addEventListener('click', () => onKey(ch));
        rowEl.appendChild(key);
      }
      if (row === 'ZXCVBNM') {
        const enter = document.createElement('button');
        enter.className = 'key wide';
        enter.textContent = 'ENTER';
        enter.addEventListener('click', () => onKey('ENTER'));
        rowEl.appendChild(enter);
        const back = document.createElement('button');
        back.className = 'key wide';
        back.textContent = '⌫';
        back.setAttribute('aria-label', 'erase a letter');
        back.addEventListener('click', () => onKey('BACKSPACE'));
        rowEl.appendChild(back);
      }
      keyboardEl.appendChild(rowEl);
    }
  }

  function tiles(container, letters, kind) {
    container.innerHTML = '';
    for (const slot of letters) {
      const tile = document.createElement('div');
      tile.className = `tile ${kind(slot)}`;
      tile.textContent = slot.text;
      container.appendChild(tile);
    }
  }

  function draw(state, game) {
    statRound.textContent = `${state.round}/${ROUNDS_PER_GAME}`;
    statStreak.textContent = String(state.streak);
    statStreakBox.classList.toggle('hot', state.streak >= 3);
    statCoins.textContent = String(state.coins);
    statScore.textContent = String(state.score);

    if (state.entry) {
      clueCat.textContent = state.entry.category;
      clueText.textContent = state.entry.clue;
    }
    const frac = Math.max(0, state.secondsLeft / SECONDS_PER_WORD);
    timerbar.style.width = `${frac * 100}%`;
    timerbar.classList.toggle('low', frac < 0.3);

    const skelSlots = state.skeleton.map((slot) => ({
      text: slot.shown ? slot.ch : '',
      cls: state.locked ? (slot.shown ? 'good' : 'blank')
        : !slot.shown ? 'blank'
        : slot.bought ? 'bought' : '',
    }));
    tiles(skeletonEl, skelSlots, (slot) => slot.cls);
    const wordLen = state.entry ? state.entry.word.length : 0;
    const guessSlots = Array.from({ length: wordLen }, (_, i) => ({
      text: state.guess[i] ?? '',
    }));
    tiles(guessEl, guessSlots, (slot) => (slot.text ? 'filled' : 'blank'));

    feedbackEl.textContent = state.feedback.text;
    feedbackEl.className = state.feedback.kind;
    if (state.feedback.text && state.feedback.text !== lastFeedback) {
      status.textContent = state.feedback.text;
      lastFeedback = state.feedback.text;
    }

    btnVowel.disabled = state.screen !== 'play' || state.locked || state.coins < VOWEL_COST_COINS;
    btnVowel.textContent = `Buy back a vowel — ${VOWEL_COST_COINS} coins`;
    btnSkip.disabled = state.screen !== 'play' || state.locked;
    btnClear.disabled = state.screen !== 'play' || state.locked || state.guess.length === 0;

    titleScreen.classList.toggle('hidden', state.screen !== 'title');
    endScreen.classList.toggle('hidden', state.screen !== 'over');
    if (state.screen === 'title') {
      titleBest.textContent = state.best > 0
        ? `Best heist so far: ${state.best} points. Beat it!`
        : 'No heist yet — your best score will live here.';
    }
    if (state.screen === 'over') {
      el('end-title').textContent = state.recovered === ROUNDS_PER_GAME
        ? 'Perfect heist — every vowel recovered!'
        : state.recovered >= 7 ? 'Heist complete!' : 'The vowels got away…';
      el('end-rank').textContent = game.rank();
      el('end-score').textContent = String(state.score);
      el('end-words').textContent = `${state.recovered} / ${ROUNDS_PER_GAME}`;
      el('end-streak').textContent = String(state.bestStreak);
      el('end-best').textContent = state.best > 0 ? `Best score: ${state.best}` : '';
    }
  }

  return { buildKeyboard, draw };
}
