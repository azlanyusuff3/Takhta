// The first chapter: "The bell under the ground". One goal at a time, each opening another side of the game. Text lives in src/i18n/wild.*.js.
/** to: where the goal is. gives: a small reward. */
export const STEPS = [
  { key: 'arrive', to: 'town' }, { key: 'mira', to: 'shop', gives: { potion_red: 2 } }, { key: 'fight', to: 'field', wins: 3, gold: 8 }, { key: 'guild', to: 'guild', gives: { bread: 3 } }, { key: 'job', to: 'job', gives: { potion_blue: 1 } },
  { key: 'roam', to: 'find', n: 3, gold: 12 }, { key: 'friend', to: 'friend', gives: { stew: 2 } }, { key: 'cave', to: 'cave', gives: { potion_red: 2 } }, { key: 'bell', to: 'cave', gold: 30, gives: { shield_iron: 1 } }, { key: 'rank', to: 'guild', gold: 25 }, { key: 'land', to: 'land', gives: { wood: 10, stone: 6 } },
];
