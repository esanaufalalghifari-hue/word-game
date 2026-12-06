// Vowel Heist: the numbers that tune the game. One place, so a tweak never
// means hunting through the logic.
export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_WORD = 20;
export const WRONG_GUESS_PENALTY_SECONDS = 2;
export const VOWEL_COST_COINS = 2;
export const COINS_PER_WORD = 1;
export const STREAK_BONUS_EVERY = 3;
export const BEST_KEY = 'vowel-heist-best';

// Ranks the end screen hands out by final score.
export const RANKS = [
  { min: 4500, title: 'Master Thief — the vowels fear you' },
  { min: 3200, title: 'Expert Burglar — clean getaway' },
  { min: 2000, title: 'Skilled Pickpocket — quick fingers' },
  { min: 1000, title: 'Sneaky Rookie — the crew notices you' },
  { min: 0, title: 'Wannabe Crook — the vowels got away' },
];

export function rankFor(score) {
  for (const rank of RANKS) if (score >= rank.min) return rank.title;
  return RANKS[RANKS.length - 1].title;
}
