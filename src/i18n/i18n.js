import ms from './ms.js';
import en from './en.js';
export const LANGS = { ms: ['BM', ms], en: ['English', en] };
let lang = 'ms';
export const setLang = l => { lang = LANGS[l] ? l : 'ms'; if (typeof document !== 'undefined') document.documentElement.lang = lang; };
export const t = (k, v = {}) => (LANGS[lang][1][k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n]);
