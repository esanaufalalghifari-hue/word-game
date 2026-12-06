// Vowel Heist: the screenshot scenes behind ?shot=start|play|end. Each one
// plays the real game forward from a fresh start, so the frame is what a real
// game looks like and the same seed always gives the same frame.
import { ROUNDS_PER_GAME } from './config.js';

function typeWord(game, word) {
  for (const ch of word) game.typeLetter(ch);
  game.submitGuess();
}

/**
 * Stage `name` on a fresh game and return the state to draw. start shows the
 * title screen; play is mid-heist in round 3 with two words already
 * recovered, one vowel bought back and a guess half typed; end plays a whole
 * heist (seven recovered, three skipped) and shows the score screen.
 */
export function stageShot(name, game) {
  const state = game.state;
  if (name !== 'play' && name !== 'end') return state; // title screen, as loaded
  game.startGame();
  if (name === 'play') {
    typeWord(game, state.words[0].word);
    // Fast-forward the locked reveal without waiting on the clock.
    while (state.locked) game.tick(1200);
    typeWord(game, state.words[1].word);
    while (state.locked) game.tick(1200);
    // Round 3: buy a vowel, then type the first three letters of the word.
    game.buyVowel();
    const word = state.entry.word;
    for (const ch of word.slice(0, 3)) game.typeLetter(ch);
    state.secondsLeft = 12;
    state.feedback = { text: 'Two down, eight to go — keep going!', kind: 'info' };
    return state;
  }
  // end: seven recovered, three skipped, in round order.
  for (let round = 1; round <= ROUNDS_PER_GAME; round += 1) {
    if (round === 4 || round === 7 || round === 9) game.skipWord();
    else typeWord(game, state.entry.word);
    while (state.locked) game.tick(1200);
  }
  return state;
}
