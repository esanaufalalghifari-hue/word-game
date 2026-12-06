// Vowel Heist: boot and the one loop. The game runs on a timer tick (the
// world advances in real time), and the renderer paints what is there. The
// game moves between three screens: title, play and game over.
//
// ?seed=N fixes the word order. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { createRandom } from './random.js';
import { createGame } from './game.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(createRandom(seed));
const renderer = createRenderer();
const input = createInput(game);
const status = document.getElementById('status');

function announce(message) {
  status.textContent = message;
}

document.getElementById('btn-start').addEventListener('click', () => {
  game.startGame();
  announce('Playing. Ten cases to solve.');
});
document.getElementById('btn-again').addEventListener('click', () => {
  game.startGame();
  announce('Playing. Ten cases to solve.');
});
document.getElementById('btn-vowel').addEventListener('click', () => game.buyVowel());
document.getElementById('btn-skip').addEventListener('click', () => game.skipWord());
document.getElementById('btn-clear').addEventListener('click', () => game.clearGuess());
renderer.buildKeyboard((key) => input.onKey(key));

function runShot(name) {
  const state = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(state, game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(250, now - last);
    last = now;
    game.tick(dt);
    renderer.draw(game.state, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
