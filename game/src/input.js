// Vowel Heist: keyboard and on-screen keys. Letters type, Enter checks the
// word, Backspace erases, Escape clears the guess.
export function createInput(game) {
  function onKey(key) {
    if (key === 'ENTER') game.submitGuess();
    else if (key === 'BACKSPACE') game.eraseLetter();
    else if (key === 'ESCAPE') game.clearGuess();
    else if (/^[A-Z]$/.test(key)) game.typeLetter(key);
  }

  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toUpperCase();
    if (key === 'ENTER' || key === 'BACKSPACE' || key === 'ESCAPE' || /^[A-Z]$/.test(key)) {
      event.preventDefault();
      onKey(key);
    }
  }

  window.addEventListener('keydown', onKeyDown);
  return { onKey };
}
