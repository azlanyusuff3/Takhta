// Who somebody can be. Text lives in src/i18n under the same keys.
export const ATTRS = ['str', 'agi', 'vit', 'mind', 'will', 'cha'];
/** size: body scale. ears, horns, tail, beard: extra parts. mod: attribute points. */
export const ANCESTRIES = {
  human: { size: 1, ears: 'human', mod: { cha: 1, mind: 1 } },
  elf: { size: 1.02, ears: 'elf', mod: { mind: 2, agi: 1, vit: -1 } },
  dwarf: { size: .84, ears: 'human', beard: true, mod: { vit: 2, str: 1, agi: -1 } },
  beastkin: { size: 1, ears: 'beast', tail: 'beast', mod: { agi: 2, will: 1, mind: -1 } },
  demonkin: { size: 1.02, ears: 'half', horns: 'demon', tail: 'demon', mod: { str: 1, will: 2, cha: -1 } },
  dragonkin: { size: 1.05, ears: 'half', horns: 'dragon', tail: 'dragon', mod: { vit: 2, will: 1, agi: -1 } },
  half_elf: { size: 1, ears: 'half', mod: { cha: 1, agi: 1 } },
};
/** ready: its first day can be played. The rest open in the batch named. */
export const ORIGINS = { adventurer: { ready: true, gold: 12 }, commoner: { ready: true, gold: 5 }, student: { ready: true, gold: 8 }, chief: { ready: true, gold: 15 }, merchant: { batch: 9 }, soldier: { batch: 11 }, heir: { batch: 13 } };
export const CLASSES = {
  warrior: { mod: 'str', main: 'sword_rusty' }, guardian: { mod: 'vit', main: 'sword_rusty', off: 'buckler' }, archer: { mod: 'agi', main: 'bow_short' }, mage: { mod: 'mind', main: 'staff_ash' }, healer: { mod: 'will', main: 'staff_ash' }, rogue: { mod: 'agi', main: 'dagger' },
  tamer: { mod: 'will', main: 'staff_ash' }, summoner: { mod: 'mind', main: 'staff_ash' }, alchemist: { mod: 'mind', main: 'dagger' }, monk: { mod: 'agi', main: 'staff_ash' }, blacksmith: { mod: 'str', main: 'sword_rusty' },
};
export const TRAITS = { brawny: 'str', nimble: 'agi', hardy: 'vit', curious: 'mind', steady: 'will', charming: 'cha' };
/** live: does something now. The others are chosen now and start working in the batch named. */
export const TALENTS = { appraisal: { live: true }, storage: { live: true, room: 10 }, whisperer: { live: true }, absorption: { batch: 4, live: true }, crafting: { live: true }, merchant: { live: true }, authority: { live: true }, fusion: { live: true }, language: { live: true }, evolution: { batch: 4, live: true } };

export const SKINS = ['#f8c9a0', '#eebb93', '#dda37a', '#c68c63', '#a56d48', '#7f5136', '#5b3a29', '#a9b7a0'];
export const HAIRS = ['#4b4042', '#5b3b28', '#8a5a34', '#c08a48', '#e3c57c', '#a8432c', '#d9d5d2', '#8f98ad', '#5c7a4a', '#7a5a96'];
export const EYES = ['#5a3a22', '#7d8c3a', '#3f7a52', '#3b6ea5', '#7d59a6', '#c98a25'];
export const DYES = ['#4d5372', '#8a4a3c', '#4f7350', '#8c6a35', '#6d4d78', '#3f7078', '#57504f', '#cdbf9f'];   // the first six can be chosen for a tunic
export const LOOK = { body: 2, skin: SKINS.length, face: 6, eyes: EYES.length, hair: 8, tint: HAIRS.length, dye: 6 };
export const DEFAULT_LOOK = { body: 0, skin: 0, face: 0, eyes: 0, hair: 0, tint: 0, dye: 0 };
export const DEFAULT_HERO = { name: 'Pengembara', ancestry: 'human', origin: 'adventurer', cls: 'warrior', trait: 'curious', talent: 'appraisal', look: DEFAULT_LOOK };
