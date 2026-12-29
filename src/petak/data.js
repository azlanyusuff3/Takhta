// The tile trial: creatures, moves, things, maps and people. Everything a design brief may want to change is in this file and story.js.
export const TYPES = { biasa: ['Biasa', '#a08b6c'], daun: ['Daun', '#5b9a3c'], api: ['Api', '#d9622b'], air: ['Air', '#3b86c4'], batu: ['Batu', '#8a7763'], angin: ['Angin', '#6fa8b8'] };
/** What a move of one kind does to a creature of another: 2 strong, .5 weak. */
export const CHART = { daun: { air: 2, batu: 2, api: .5, daun: .5, angin: .5 }, api: { daun: 2, air: .5, api: .5, batu: .5 }, air: { api: 2, batu: 2, daun: .5, air: .5 }, batu: { api: 2, angin: 2, daun: .5 }, angin: { daun: 2, batu: .5 }, biasa: { batu: .5 } };
/** pow: harm, acc: chance to land, down/up: which value it lowers on the other or raises on itself, drain: share of the harm that heals. */
export const MOVES = {
  hentam: { name: 'Hentam', type: 'biasa', pow: 40, acc: 1 }, gigit: { name: 'Gigit', type: 'biasa', pow: 50, acc: .95 }, terkam: { name: 'Terkam', type: 'biasa', pow: 70, acc: .85 }, raung: { name: 'Raung', type: 'biasa', down: 'atk', acc: 1 }, renung: { name: 'Renung', type: 'biasa', down: 'def', acc: 1 }, keras: { name: 'Keraskan badan', type: 'batu', up: 'def' },
  spora: { name: 'Spora', type: 'daun', pow: 40, acc: 1 }, sedut: { name: 'Sedut akar', type: 'daun', pow: 35, acc: 1, drain: .34 }, hempas: { name: 'Hempas akar', type: 'daun', pow: 75, acc: .85 }, bara: { name: 'Bara', type: 'api', pow: 40, acc: 1 }, jilat: { name: 'Jilat api', type: 'api', pow: 60, acc: .95 }, letup: { name: 'Letupan', type: 'api', pow: 85, acc: .8 },
  buih: { name: 'Buih', type: 'air', pow: 40, acc: 1 }, pancut: { name: 'Pancutan', type: 'air', pow: 60, acc: .95 }, ombak: { name: 'Ombak', type: 'air', pow: 85, acc: .8 }, batu: { name: 'Baling batu', type: 'batu', pow: 50, acc: .9 }, kibas: { name: 'Kibas', type: 'angin', pow: 35, acc: 1 }, taufan: { name: 'Taufan kecil', type: 'angin', pow: 65, acc: .9 },
};
/** base: life, attack, defence, speed. rate: how easy to tame (255 easiest). learns: [level, move]. grows: [level, into]. */
export const BEASTS = {
  sporecap: { name: 'Cendawi', type: 'daun', base: [48, 48, 50, 42], rate: 45, xp: 62, about: 'Tidur berdiri. Kalau terkejut, topinya berpusing.', learns: [[1, 'hentam'], [1, 'raung'], [6, 'spora'], [9, 'sedut'], [13, 'hempas']] },
  ember_mite: { name: 'Baraki', type: 'api', base: [41, 54, 43, 60], rate: 45, xp: 62, about: 'Kutu bara. Selalu cari poket yang hangat.', learns: [[1, 'hentam'], [1, 'renung'], [6, 'bara'], [9, 'jilat'], [13, 'letup']] },
  bubbleback: { name: 'Buihku', type: 'air', base: [52, 46, 58, 38], rate: 45, xp: 62, about: 'Simpan hujan dalam cangkerang untuk hari panas.', learns: [[1, 'hentam'], [1, 'renung'], [6, 'buih'], [9, 'pancut'], [13, 'ombak']] },
  slime: { name: 'Lendi', type: 'air', base: [45, 38, 40, 30], rate: 255, xp: 40, about: 'Tak ada tulang, tapi ada pendirian.', learns: [[1, 'hentam'], [5, 'buih'], [9, 'keras'], [12, 'pancut']] },
  wolf: { name: 'Rimbau', type: 'biasa', base: [46, 58, 42, 62], rate: 150, xp: 58, about: 'Ikut dari jauh berhari-hari sebelum percaya.', learns: [[1, 'hentam'], [3, 'raung'], [6, 'gigit'], [12, 'terkam']], grows: [12, 'wolf_dire'] },
  wolf_dire: { name: 'Rimbaraja', type: 'biasa', base: [70, 84, 62, 80], rate: 60, xp: 130, about: 'Bila dia duduk, serigala lain pun duduk.', learns: [[1, 'hentam'], [3, 'raung'], [6, 'gigit'], [12, 'terkam']] },
  cloudray: { name: 'Awani', type: 'angin', base: [40, 50, 40, 70], rate: 140, xp: 60, about: 'Terapung di atas rumput bila angin dari laut.', learns: [[1, 'hentam'], [4, 'kibas'], [11, 'taufan']] },
  lantern_wisp: { name: 'Pelita', type: 'api', base: [38, 56, 38, 58], rate: 120, xp: 64, about: 'Cahaya dalam gua. Tak semua mahu tunjuk jalan keluar.', learns: [[1, 'renung'], [1, 'bara'], [10, 'jilat']] },
  ironjaw: { name: 'Rahang', type: 'batu', base: [60, 66, 72, 26], rate: 75, xp: 88, about: 'Kunyah batu untuk asah gigi.', learns: [[1, 'hentam'], [1, 'keras'], [6, 'batu'], [10, 'gigit']] },
  mossfang: { name: 'Taring Lumut', type: 'daun', base: [100, 52, 52, 44], rate: 0, xp: 190, about: 'Penjaga loceng di Lubang Akar.', learns: [[1, 'raung'], [1, 'gigit'], [1, 'sedut'], [1, 'spora']] },
};
export const STARTERS = ['sporecap', 'ember_mite', 'bubbleback'], RIVAL = { sporecap: 'ember_mite', ember_mite: 'bubbleback', bubbleback: 'sporecap' };
export const THINGS = { loceng: { name: 'Loceng jinak', about: 'Bunyikan pada raksasa liar yang dah lemah.', price: 10, icon: 'seal' }, ubat: { name: 'Ubat', about: 'Pulih 20 nyawa.', price: 8, heal: 20, icon: 'potion_red' }, ubat2: { name: 'Ubat kuat', about: 'Pulih 50 nyawa.', price: 22, heal: 50, icon: 'potion_blue' } };

/* Maps. One letter is one tile.
   . grass  , flowers  " tall grass  # tree  = path  ~ water  b bridge  f fence  r rock  L ledge (jump down)  s sign  o barrel  c crate
   indoors: w wall  _ floor  R rug  T table  B bed  K counter  S shelves  M way out;  cave: x rock  : floor  k crystal  M way out
   houses: x, y of the top left tile, w wide, h deep; the door is in the middle of the lowest row. */
export const MAPS = {
  seri: { name: 'Kampung Seri', back: 'desa', rows: [
    '##########==##########',
    '#########,==,#########',
    '##,.....,.==.,......##',
    '#.......,.==..........#'.slice(0, 22),
    '#.........==.........#',
    '#.........==.........#',
    '#.........==......,..#',
    '#...====s.==..====...#',
    '#...=.,...==.,...=...#',
    '#.,.======================='.slice(0, 21) + '#',
    '#........,==,........#',
    '#.........==.........#',
    '#.........==.........#',
    '#.........==.........#',
    '#..,....s.==.........#',
    '#...=============....#',
    '#,........==....=..,.#',
    '#..fffff..==..,.==...#',
    '#..f,,,f..==...~~~~..#',
    '#..f,,,=====..~~~~~~.#',
    '#..fffff.,....~~~~~~~#',
    '######################'],
    houses: [{ id: 'guild', x: 3, y: 2, w: 6, h: 5, roof: '#3f7f73', sign: 'Guild' }, { id: 'rosa', x: 14, y: 3, w: 5, h: 4, roof: '#c4492f', sign: 'Rumah Rosa' }, { id: 'kedai', x: 3, y: 11, w: 4, h: 4, roof: '#d59a3c', sign: 'Kedai' }, { id: 'rumah', x: 12, y: 11, w: 4, h: 4, roof: '#7d9a45', sign: '' }, { id: 'oswin', x: 17, y: 11, w: 4, h: 4, roof: '#54607e', sign: '' }],
    people: [{ id: 'teo', x: 10, y: 1, dir: 'down', unless: 'pilih' }, { id: 'pip', x: 7, y: 10, dir: 'right', roam: 1 }, { id: 'hilda', x: 5, y: 18, dir: 'down' }, { id: 'bront', x: 14, y: 16, dir: 'left', roam: 1 }],
    signs: { '8,7': 'GUILD SERI. "Kecil pintunya, besar ceritanya."', '8,14': 'Utara: Laluan Lalang. Jangan masuk rumput tinggi tanpa kawan.' }, items: [{ x: 2, y: 20, k: 'ubat', n: 1 }],
    exits: [{ x: 10, y: 0, to: 'laluan', tx: 9, ty: 32, dir: 'up' }, { x: 11, y: 0, to: 'laluan', tx: 10, ty: 32, dir: 'up' }] },
  laluan: { name: 'Laluan Lalang', back: 'padang', wild: [['slime', 40, 2, 4], ['wolf', 25, 3, 5], ['cloudray', 20, 3, 5], ['sporecap', 5, 4, 5], ['ember_mite', 5, 4, 5], ['bubbleback', 5, 4, 5]], night: [['lantern_wisp', 30, 4, 6]], rows: [
    '####################',
    '########rr##########',
    '#####,..==..,#######',
    '####....==....""####',
    '###..""".=...""""###',
    '##..""""".==..""""##',
    '##..""""..,==...""##',
    '##LLLLL....=====..##',
    '###.......r....=..##',
    '###..,....rr...=.###',
    '####...........=.###',
    '###rLLLLLLLLrr.=..##',
    '##.............=..##',
    '##..~~~~~......=.,##',
    '#..~~~~~~~..""".=..#',
    '#..~~~~~~~.""""".=.#',
    '#...~~~~~..""""".=.#',
    '##....,...."""...=.#',
    '##..======bbbb====.#'.replace(/bbbb/, '===='),
    '##..=.............##',
    '##..=..,....s.....##',
    '##..=...ffffff...###',
    '#...=...........,.##',
    '#...==..""""""....##',
    '##...=.""""""""...##',
    '##...=.""""""""..###',
    '###..=..""""""...###',
    '###..===.....,..####',
    '####...===......####',
    '####,....==....#####',
    '######...==..#######',
    '########.==,########',
    '#########==#########',
    '#########==#########'],
    people: [{ id: 'budin', x: 7, y: 20, dir: 'left', sees: 3 }, { id: 'ivy', x: 16, y: 12, dir: 'left', sees: 5 }, { id: 'kael2', x: 9, y: 3, dir: 'down', when: 'pilih', unless: 'kael2' }],
    signs: { '12,20': 'Laluan Lalang. Utara: Lubang Akar. Selatan: Kampung Seri.' }, items: [{ x: 3, y: 9, k: 'loceng', n: 3 }, { x: 2, y: 22, k: 'ubat', n: 2 }, { x: 16, y: 6, k: 'ubat2', n: 1 }],
    exits: [{ x: 9, y: 33, to: 'seri', tx: 10, ty: 1, dir: 'down' }, { x: 10, y: 33, to: 'seri', tx: 11, ty: 1, dir: 'down' }, { x: 8, y: 1, to: 'gua', tx: 8, ty: 16, dir: 'up', cave: true }, { x: 9, y: 1, to: 'gua', tx: 9, ty: 16, dir: 'up', cave: true }] },
  gua: { name: 'Lubang Akar', back: 'gua', cave: true, dark: true, wild: [['lantern_wisp', 35, 5, 7], ['ironjaw', 25, 5, 7], ['sporecap', 20, 5, 7], ['slime', 20, 5, 7]], rows: [
    'xxxxxxxxxxxxxxxxxx',
    'xxxxxxx:::xxxxxxxx',
    'xxxxx:k:::k:xxxxxx',
    'xxxxx:::::::xxxxxx',
    'xxxxxxx:::xxxxxxxx',
    'xxxxxxxx:xxxxxxxxx',
    'xx:::xxx::::xxxxxx',
    'xx:k:::xxxx:::xxxx',
    'xx:::x::::xx::::xx',
    'xxx:xx:xx:::xx::xx',
    'xxx:::::xxxx:x::xx',
    'xxxxx:xx::::::::xx',
    'xx::::xx:xxxxk::xx',
    'xx:k::x::::xxxxxxx',
    'xx::x::::::::xxxxx',
    'xxxxx::xx::::kxxxx',
    'xxxxxxxx::xxxxxxxx',
    'xxxxxxxxMMxxxxxxxx'],
    people: [{ id: 'suri', x: 11, y: 14, dir: 'left', sees: 4 }, { id: 'bos', x: 8, y: 2, dir: 'down', unless: 'loceng' }, { id: 'loceng', x: 8, y: 1, dir: 'down' }], items: [{ x: 2, y: 6, k: 'ubat2', n: 1 }, { x: 15, y: 8, k: 'loceng', n: 3 }, { x: 2, y: 14, k: 'ubat', n: 2 }],
    exits: [{ x: 8, y: 17, to: 'laluan', tx: 8, ty: 2, dir: 'down' }, { x: 9, y: 17, to: 'laluan', tx: 9, ty: 2, dir: 'down' }] },
  guild: { name: 'Guild', in: true, rows: ['wwwwwwwww', 'wSS_S_SSw', 'w_______w', 'w__RRR__w', 'w__RRR__w', 'wo_____cw', 'w_______w', 'wwwwMwwww'], people: [{ id: 'maelis', x: 4, y: 2, dir: 'down' }, { id: 'kael', x: 6, y: 4, dir: 'left', unless: 'kael1' }, { id: 'st0', x: 3, y: 3, dir: 'down', unless: 'pilih' }, { id: 'st1', x: 4, y: 3, dir: 'down', unless: 'pilih' }, { id: 'st2', x: 5, y: 3, dir: 'down', unless: 'pilih' }] },
  rosa: { name: 'Rumah Rosa', in: true, rows: ['wwwwwwww', 'wBB__SSw', 'w______w', 'wKKKK__w', 'w___TT_w', 'w______w', 'wwwMwwww'], people: [{ id: 'rosa', x: 2, y: 2, dir: 'down', over: true }, { id: 'nessa', x: 6, y: 3, dir: 'left' }] },
  kedai: { name: 'Kedai Mira', in: true, rows: ['wwwwwww', 'wSSSSSw', 'w_____w', 'wKKK__w', 'w____ow', 'w__R_cw', 'wwwMwww'], people: [{ id: 'mira', x: 2, y: 2, dir: 'down', over: true }] },
  rumah: { name: 'Rumah kau', in: true, rows: ['wwwwwww', 'wB_S_Sw', 'w_____w', 'w__TT_w', 'w_RR__w', 'w_RR__w', 'wwwMwww'], people: [{ id: 'nenek', x: 4, y: 2, dir: 'down' }] },
  oswin: { name: 'Kandang Oswin', in: true, rows: ['wwwwwww', 'wS__BBw', 'w_____w', 'wT___cw', 'w__R_cw', 'w____ow', 'wwwMwww'], people: [{ id: 'oswin', x: 3, y: 2, dir: 'down' }] },
};
const L = (ancestry, body, skin, face, eyes, hair, tint, wear, more = {}) => ({ ancestry, look: { body, skin, face, eyes, hair, tint, dye: 0 }, wear: { torso: wear, legs: 'trousers_patched', boots: 'boots_worn', ...more } });
/** team: who they fight with. gold: what losing costs them. */
export const PEOPLE = {
  kau: { name: 'Kau', spec: L('human', 0, 1, 0, 0, 0, 0, 'tunic_worn:2', { back: 'cloak_moss' }) },
  teo: { name: 'Teo', like: 'teo' }, mira: { name: 'Mira', like: 'mira' }, rosa: { name: 'Rosa', like: 'rosa' }, nessa: { name: 'Nessa', like: 'nessa' }, pip: { name: 'Pip', like: 'pip' }, hilda: { name: 'Hilda', like: 'hilda' }, bront: { name: 'Bront', like: 'bront' }, oswin: { name: 'Oswin', like: 'oswin' }, maelis: { name: 'Maelis', like: 'maelis' },
  nenek: { name: 'Nenek', spec: L('human', 1, 1, 3, 1, 5, 6, 'dress_linen:3') }, budin: { name: 'Budin', spec: L('human', 0, 3, 1, 0, 2, 0, 'shirt_linen:4'), team: [['slime', 3], ['slime', 4]], gold: 16 }, ivy: { name: 'Ivy', like: 'ivy', team: [['wolf', 5], ['cloudray', 5]], gold: 28 }, suri: { name: 'Suri', like: 'suri', team: [['lantern_wisp', 6], ['ironjaw', 7]], gold: 40 },
  kael: { name: 'Kael', like: 'kael' }, kael2: { name: 'Kael', like: 'kael' }, st0: { beast: 'sporecap' }, st1: { beast: 'ember_mite' }, st2: { beast: 'bubbleback' }, bos: { beast: 'mossfang', size: 1.5 }, loceng: { thing: 'bell' },
};
