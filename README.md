# Vowel Heist

**The vowels have been stolen. Recover the words!**

A small, complete word game that runs in a desktop browser from its own
files — no install, no network. Open `game/index.html` (or serve `game/`
with any static server) and play.

## How to play

Each case shows a word with its vowels stolen — only the consonants remain
(for example, `C _ M P _ T _ R`). Read the clue, then type the full word
before the 20-second timer runs out. Ten cases make one heist.

## Controls

- **Type** on your keyboard, or **tap** the letters on screen.
- **Enter** checks your word. **Backspace** erases a letter. **Esc** clears.
- **Buy back a vowel** (2 coins) reveals one missing vowel.
- **Skip this word** moves on, but breaks your streak.

## The wordplay at its heart

The twist is that vowels are the loot. Every word you recover earns coins,
and coins buy vowels back — so a word you cannot crack is never a dead end,
it is a purchase decision. Streaks multiply your points, a wrong guess costs
2 seconds, and skipping breaks the streak: the game is a small economy of
letters, nerve and timing, not just a spelling test.

## Scoring

Base 100 + 10 per letter, plus 5 per second left on the clock, times a
streak multiplier (up to ×2). A coin per recovered word, and a bonus coin
every third word in a streak. Ranks run from *Wannabe Crook* to
*Master Thief*. Your best score is kept in the browser.

## Files

- `game/index.html` — the page (structure + styling)
- `game/src/main.js` — boot and the game loop
- `game/src/game.js` — rounds, timer, scoring, coins, streaks
- `game/src/render.js` — everything the player sees
- `game/src/input.js` — keyboard and on-screen keys
- `game/src/words.js` — 70 words with clues, across 9 categories
- `game/src/config.js` — the numbers that tune the game
- `game/src/random.js` — seeded random, so `?seed=N` replays a game
- `game/src/shots.js` — the `?shot=start|play|end` screenshot scenes
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 3 screenshots: title, a round in progress, the end screen
