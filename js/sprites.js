// =====================================================================
//  sprites.js — 픽셀 아트
//  그림은 글자 지도로 그립니다. 글자 하나 = 픽셀 하나, '.' = 투명.
//  글자를 바꿔서 직접 캐릭터를 고쳐 보세요!
// =====================================================================

// 기본 팔레트 (글자 → 색)
const PAL = {
  k: '#1a1c2c', // 외곽선
  w: '#f4f4f4', // 흰색
  s: '#ffcd9e', // 피부
  e: '#29366f', // 눈
  a: '#94b0c2', // 갑옷
  A: '#566c86', // 갑옷 그림자
  r: '#b13e53', // 빨강
  y: '#ffcd75', // 노랑
  o: '#ef7d57', // 주황
  b: '#8b5a2b', // 갈색
  B: '#5a3a1e', // 진한 갈색
  g: '#38b764', // 초록
  G: '#257179', // 진한 초록
  p: '#8a4fa0', // 보라
  P: '#5d275d', // 진한 보라
  x: '#f4f4f4', // 칼날 (장착한 무기 재질 색으로 바뀜)
  m: '#c0d0dc', // 아이콘 재질 색
  M: '#6d84a0', // 아이콘 재질 그림자
  c: '#41a6f6', // 아이콘 보석 (등급 색으로 바뀜)
};

const SPR = {
  // 미믹: 상자인 척하다 이빨을 드러내요
  mimic: [
    '................',
    '................',
    '................',
    '..kkkkkkkkkkkk..',
    '.kllllllllllllk.',
    '.klLLLLLLLLLLlk.',
    '.kwkwkwkwkwkwkk.',
    '.kkrrrrrrrrrrkk.',
    '.kwkwkwkwkwkwkk.',
    '.kbbbbyybbbbbbk.',
    '.kbbbbyybbbbbbk.',
    '.kbBBBBBBBBBBbk.',
    '.kbbbbbbbbbbbbk.',
    '..kkkkkkkkkkkk..',
    '..kbk......kbk..',
    '..kkk......kkk..',
  ],
  slime: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '......kkkk......',
    '....kkggggkk....',
    '...kgggggwggk...',
    '..kggggggwwggk..',
    '..kgggkgggkggk..',
    '.kggggkgggkgggk.',
    '.kgggggggggggGk.',
    '.kGgggggggggGGk.',
    '.kGGGgggggGGGGk.',
    '..kkGGGGGGGGkk..',
    '....kkkkkkkk....',
  ],
  bat: [
    '................',
    '................',
    '................',
    'kk............kk',
    'kPk....kk....kPk',
    'kPPk..kppk..kPPk',
    'kPpPkkppppkkPpPk',
    '.kPppppwpwppppk.',
    '.kPppppkpkpppPk.',
    '..kPPpppppppPk..',
    '...kk.kpppk.kk..',
    '......kwkwk.....',
    '.......k.k......',
    '................',
    '................',
    '................',
  ],
  skeleton: [
    '................',
    '.....kkkkkk.....',
    '....kwwwwwwk....',
    '...kwwwwwwwwk...',
    '...kwkkwwkkwk...',
    '...kwkrwwkrwk...',
    '...kwwwkkwwwk...',
    '....kwkwkwkk....',
    '.....kkkkkk.....',
    '....kkwwwwkk....',
    '...kw.kwwk.wk...',
    '..kw.kwkkwk.wk..',
    '....kwwwwwwk....',
    '.....kw..wk.....',
    '.....kw..wk.....',
    '....kkk..kkk....',
  ],
  goblin: [
    '................',
    '................',
    '.k..........k...',
    '.kgk.kkkkk.kgk..',
    '..kgkgggggkgk...',
    '...kgggggggk....',
    '...kgrgggrgk....',
    '...kgggggggk....',
    '....kgwkwgk.....',
    '...kkkkkkkkk....',
    '..kgkbbbbbkgk.y.',
    '..kgkbbbbbkgkky.',
    '...kkbBBBbkk.kb.',
    '....kbbkbbk.....',
    '....kgk.kgk.....',
    '....kkk.kkk.....',
  ],
  mushroom: [
    '................',
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkrrwrrrkk...',
    '..krrwwrrrwwrk..',
    '.krrrrrrrrrrrrk.',
    '.krwwrrrrwwrrrk.',
    '.kkkkkkkkkkkkkk.',
    '....kssssssk....',
    '....ksekkesk....',
    '....kssssssk....',
    '....kssssssk....',
    '.....kkkkkk.....',
    '....kbk..kbk....',
    '....kkk..kkk....',
  ],
  npc: [
    '................',
    '......kkkk......',
    '.....kyyyyk.....',
    '...kkyyyyyykk...',
    '...kkkkkkkkkk...',
    '....kssssssk....',
    '....ksesesk.....',
    '....kssssssk....',
    '.....kkkkkk.....',
    '....kggggggk....',
    '...kgkggggkgk...',
    '...kskggggksk...',
    '....kggggggk....',
    '....kGGkkGGk....',
    '....kbk..kbk....',
    '....kkk..kkk....',
  ],
  ghost: [
    '................',
    '................',
    '.....kkkkkk.....',
    '....kwwwwwwk....',
    '...kwwwwwwwwk...',
    '...kwkkwwkkwk...',
    '...kwkewwkewk...',
    '...kwwwwwwwwk...',
    '...kwwwkkwwwk...',
    '...kwwwwwwwwk...',
    '...kwwwwwwwwk...',
    '...kwwwwwwwwk...',
    '...kwkwwkwwkwk..',
    '...kk.kk.kk.kk..',
    '................',
    '................',
  ],
  golem: [
    '................',
    '....kkkkkkkk....',
    '...kGGGGGGGGk...',
    '...kGggggggGk...',
    '...kgrggggrgk...',
    '...kggggggggk...',
    '.kkkkggggggkkkk.',
    'kGggkGGGGGGkggGk',
    'kgggkggyyggkgggk',
    'kGgk.kggggk.kgGk',
    '.kk..kggggk..kk.',
    '.....kGGGGk.....',
    '....kggkkggk....',
    '....kGGk.kGGk...',
    '...kGGGk.kGGGk..',
    '...kkkkk.kkkkk..',
  ],
  crown: [
    'y..y..y',
    'yy.y.yy',
    'yyyyyyy',
    'yryyyry',
    'yyyyyyy',
  ],
};

// 장비 아이콘 (16x16)
const ICONS = {
  w_sword: [
    '................',
    '.............kk.',
    '............kwwk',
    '...........kwmk.',
    '..........kwmk..',
    '.........kwmk...',
    '........kwmk....',
    '...kk..kwmk.....',
    '...kykkwmk......',
    '....kyymk.......',
    '.....kyyk.......',
    '....kbkkyk......',
    '...kbk..kyk.....',
    '..kck....kk.....',
    '..kkk...........',
    '................',
  ],
  w_dagger: [
    '................',
    '................',
    '................',
    '..........kk....',
    '.........kwwk...',
    '........kwmk....',
    '.......kwmk.....',
    '......kwmk......',
    '...kk.kmk.......',
    '...kykkk........',
    '....kyyk........',
    '....kbkyk.......',
    '...kbk.kk.......',
    '..kck...........',
    '..kk............',
    '................',
  ],
  w_axe: [
    '................',
    '........kkkk....',
    '.......kmmmmk...',
    '......kmwmmmMk..',
    '......kmwmmMMk..',
    '.....kbkmmMMk...',
    '....kbk.kkkk....',
    '...kbk..........',
    '..kbk...........',
    '.kbk............',
    '.kck............',
    '.kk.............',
    '................',
    '................',
    '................',
    '................',
  ],
  w_spear: [
    '.............kk.',
    '............kwmk',
    '...........kwmMk',
    '..........kmMMk.',
    '.........kckkk..',
    '........kbk.....',
    '.......kbk......',
    '......kbk.......',
    '.....kbk........',
    '....kbk.........',
    '...kbk..........',
    '..kbk...........',
    '.kbk............',
    '.kk.............',
    '................',
    '................',
  ],
  w_bow: [
    '................',
    '....kk..........',
    '....kmk.........',
    '....kwmk........',
    '....kw.mk.......',
    '....kw..mk......',
    '....kw..kMk.....',
    '....kw..kck.....',
    '....kw..kMk.....',
    '....kw..mk......',
    '....kw.mk.......',
    '....kwmk........',
    '....kmk.........',
    '....kk..........',
    '................',
    '................',
  ],
  potion: [
    '................',
    '......kkkk......',
    '......kbbk......',
    '.......kk.......',
    '......kwwk......',
    '.....kwmmwk.....',
    '....kmwmmmmk....',
    '...kmwmmmmmMk...',
    '...kmmmmmmmMk...',
    '...kmmmmmmMMk...',
    '....kMMMMMMk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
  ],
  scroll: [
    '................',
    '................',
    '...kkkkkkkkkk...',
    '..kbwwwwwwwwbk..',
    '..kbkkkkkkkkbk..',
    '...kwwwwwwwwk...',
    '...kwmmmmmmwk...',
    '...kwwwwwwwwk...',
    '...kwmmmmwwwk...',
    '...kwwwmmwwwk...',
    '...kwwwwwwwwk...',
    '..kbkkkkkkkkbk..',
    '..kbwwwwwwwwbk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
  ],
  anvil: [
    '................',
    '................',
    '................',
    '.kkkkkkkkkkkk...',
    'kmmmmmmmmmmmmkk.',
    'kmwwmmmmmmmmmmMk',
    '.kMMMMMMMMMMMkk.',
    '....kMMMMMMk....',
    '.....kMMMMk.....',
    '.....kMMMMk.....',
    '....kMMMMMMk....',
    '...kMMMMMMMMk...',
    '...kkkkkkkkkk...',
    '.......c........',
    '................',
    '................',
  ],
  gem: [
    '................',
    '................',
    '................',
    '.....kkkkkk.....',
    '....kwmmmmMk....',
    '...kwwmmmmMMk...',
    '..kkkkkkkkkkkk..',
    '..kmmmmmmmmMMk..',
    '...kmmmmmmMMk...',
    '....kmmmmMMk....',
    '.....kmmMMk.....',
    '......kmMk......',
    '.......kk.......',
    '................',
    '................',
    '................',
  ],
  shard: [
    '................',
    '.......kk.......',
    '......kwmk......',
    '......kwmk......',
    '.....kwwmMk.....',
    '..kk.kwmmMk.....',
    '.kwmkkwmmMk.kk..',
    '.kwmMkwmmMkkmMk.',
    '..kmMkmmmMkmmk..',
    '..kmMMkmMMkmMk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  helmet: [
    '................',
    '................',
    '......kkkk......',
    '....kkmmmmkk....',
    '...kmmwwmmmmk...',
    '..kmmwmmmmmmMk..',
    '..kmwmmmcmmmMk..',
    '..kmmmmmmmmmMk..',
    '..kMkkkkkkkkMk..',
    '..kMk......kMk..',
    '..kMkk....kkMk..',
    '..kMMk....kMMk..',
    '...kkk....kkk...',
    '................',
    '................',
    '................',
  ],
  armor: [
    '................',
    '................',
    '...kkk....kkk...',
    '..kmmmkkkkmmmk..',
    '.kmmwmmmmmmmmMk.',
    '.kmwmmmmmmmmMMk.',
    '.kkkmmmcmmmMkkk.',
    '...kmmmmmmmMk...',
    '...kmmmmmmmMk...',
    '...kmwmmmmMMk...',
    '...kmmmmmmmMk...',
    '...kMMMMMMMMk...',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
  ],
  gloves: [
    '................',
    '................',
    '......kkk.......',
    '....kkmwmkk.....',
    '...kmkmwmkmk....',
    '...kmkmmmkmk....',
    '...kmmmmmmmk.kk.',
    '...kmmmmmmmkkmk.',
    '...kmmmmmmmmmk..',
    '....kmmmmmmMk...',
    '....kcccccccck..',
    '....kMMMMMMMk...',
    '....kkkkkkkkk...',
    '................',
    '................',
    '................',
  ],
  boots: [
    '................',
    '................',
    '....kkkkk.......',
    '....kmmwk.......',
    '....kmmwk.......',
    '....kmmmk.......',
    '....kmmmk.......',
    '....kcccckk.....',
    '....kmmmmmmk....',
    '...kmmmmmmmmk...',
    '...kMMMMMMMMk...',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
  ],
  ring: [
    '................',
    '................',
    '......kkkk......',
    '.....kcwcck.....',
    '......kcck......',
    '.....kykkyk.....',
    '....kyk..kyk....',
    '...kyk....kyk...',
    '...kyk....kyk...',
    '...kyk....kyk...',
    '....kyk..kyk....',
    '.....kyyyyk.....',
    '......kkkk......',
    '................',
    '................',
    '................',
  ],
};

// 글자 지도 → 캔버스
function makeSprite(rows, ov = {}) {
  const h = rows.length;
  const w = Math.max(...rows.map(r => r.length));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '.' || ch === ' ') continue;
      const col = ov[ch] || PAL[ch];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(i, j, 1, 1);
    }
  });
  return cv;
}

const _sprCache = new Map();
function getSprite(name, ov = {}, src = SPR) {
  const key = name + JSON.stringify(ov);
  if (!_sprCache.has(key)) _sprCache.set(key, makeSprite(src[name], ov));
  return _sprCache.get(key);
}

// 맞았을 때 하얗게 번쩍이는 버전
const _flashCache = new WeakMap();
function flashSprite(cv) {
  if (!_flashCache.has(cv)) {
    const f = document.createElement('canvas');
    f.width = cv.width; f.height = cv.height;
    const g = f.getContext('2d');
    g.drawImage(cv, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, f.width, f.height);
    _flashCache.set(cv, f);
  }
  return _flashCache.get(cv);
}

// 아이템 아이콘
const iconKey = it => (it.slot === 'weapon' ? 'w_' + (it.wtype || 'sword') : it.slot);
function itemIcon(it) {
  const mat = MATERIALS[it.tier];
  // v0.25.11: 재질마다 다른 그림 (gear.js)
  if (typeof gearIconRows === 'function') {
    const k = iconKey(it);
    // v0.34: 무한의 무기는 강화 단계(+25/30/35/40)마다 ∞ 문양·색이 화려해져요
    if (it.tier >= INFINITE_TIER && it.slot === 'weapon') {
      const st = infStage(it.lvl), name = 'g_inf_' + k + st;
      return getSprite(name, infPalStage(st), { [name]: infIconRows(k, st) });
    }
    const rows = gearIconRows(k, it.tier);
    if (rows) { const name = 'g_' + k + it.tier; return getSprite(name, it.inf ? infPal() : gearPal(it.tier, it.rarity), { [name]: rows }); }
  }
  return getSprite(iconKey(it), { m: mat.m, M: mat.M, c: RARITIES[it.rarity].color }, ICONS);
}
const _urlCache = new Map();
function itemIconURL(it) {
  const cv = itemIcon(it);
  if (!_urlCache.has(cv)) _urlCache.set(cv, cv.toDataURL());
  return _urlCache.get(cv);
}

// 한 가지 색으로 칠한 실루엣 (아우라, 빛나는 무기용)
const _colorCache = new Map();
function colorSprite(cv, color) {
  let m = _colorCache.get(cv);
  if (!m) { m = new Map(); _colorCache.set(cv, m); }
  if (!m.has(color)) {
    const f = document.createElement('canvas');
    f.width = cv.width; f.height = cv.height;
    const g = f.getContext('2d');
    g.drawImage(cv, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, f.width, f.height);
    m.set(color, f);
  }
  return m.get(color);
}

// ---------- 용사 (맨몸 + 부위별 장비 겹치기) ----------
// h 머리카락, s 피부, e 눈, t 옷, T 옷 그림자, p 바지, q 정강이, o 신발, n 손
const HERO_BASE = [
  '................',
  '.....kkkkkk.....',
  '....khhhhhhk....',
  '....khhhhhhk....',
  '....khhssssk....',
  '....khsesesk....',
  '....khsssssk....',
  '.....kssssk.....',
  '......kssk......',
  '....kttttttk....',
  '...kttttttttk...',
  '...ktkttttktk...',
  '...knkTTTTknk...',
  '....kppppppk....',
  '....kqk..kqk....',
  '...kook..kook...',
];
const HERO_WALK_LEGS = [
  '...kqk....kqk...',
  '..kook....kook..',
];
const HERO_HELMET = [
  '................',
  '.....kkkkkk.....',
  '....kmmmmmmk....',
  '....kmwmmmmk....',
  '....kMMMcMMk....',
  '.....M..........',
  '.....M..........',
];
const HERO_ARMOR = [
  '................', '................', '................', '................',
  '................', '................', '................', '................',
  '................',
  '...kmmmmmmmmk...',
  '...kmMmmwmmMk...',
  '...kmkmmcmkmk...',
  '.....kMMMMk.....',
  '....kMMMMMMk....',
];
const HERO_COLORS = { h: '#5a3a1e', s: '#ffcd9e', e: '#29366f', t: '#c8a878', T: '#9a7a50', p: '#5a4a3a', q: '#5a4a3a', o: '#3a2a1a', n: '#ffcd9e' };

// 머리 모양 (기본 위에 덧그려요)
const HAIR_LAYERS = [
  {},
  { 0: '.....k.kk.k.....', 1: '....khkhhkhk....' },
  { 5: '...kh......hk...', 6: '...kh......hk...', 7: '...kh......hk...', 8: '...kh......hk...', 9: '...kk......kk...' },
  { 2: '...kk...........', 3: '..khhk..........', 4: '..khk...........', 5: '.khk............', 6: '.khk............', 7: '..kk............' },
  { 4: '....khhhhhhk....', 3: '....khhhhhhk....' },
];
const HAIR_ROWS = HAIR_LAYERS.map(L => Array.from({ length: 16 }, (_, i) => L[i] || '................'));
function lookPalette(look) {
  const L = look || defaultLook();
  const c = (arr, i) => arr[Math.max(0, Math.min(arr.length - 1, i | 0))];
  const cloth = c(CLOTH_COLORS, L.cc), skin = c(SKIN_COLORS, L.sc);
  return { h: c(HAIR_COLORS, L.hc), s: skin, n: skin, e: c(EYE_COLORS, L.ec), t: cloth, T: shade(cloth) };
}
const _heroCache = new Map();
function heroSprite(eq, walking, look) {
  const rb = ['helmet', 'armor', 'gloves', 'boots'].some(k => eq[k] && (eq[k].tier === AWAKEN_TIER || eq[k].rarity === MYTH));
  const L = look || defaultLook();
  const key = ['helmet', 'armor', 'gloves', 'boots'].map(k => eq[k] ? eq[k].tier + ':' + eq[k].rarity : '-').join('|') + (walking ? 'w' : '') + (rb ? '~' + (Math.floor(performance.now() / 120) % 12) : '') + '#' + [L.hs, L.hc, L.sc, L.ec, L.cc].join(',');
  if (_heroCache.has(key)) return _heroCache.get(key);
  if (_heroCache.size > 600) _heroCache.clear();
  const pal = Object.assign({}, HERO_COLORS, lookPalette(L));
  if (eq.gloves) pal.n = MATERIALS[eq.gloves.tier].m;
  if (eq.boots) { pal.o = MATERIALS[eq.boots.tier].M; pal.q = MATERIALS[eq.boots.tier].m; }
  const rows = HERO_BASE.slice();
  if (walking) { rows[14] = HERO_WALK_LEGS[0]; rows[15] = HERO_WALK_LEGS[1]; }
  const cv = makeSprite(rows, pal);
  const g = cv.getContext('2d');
  const hs = Math.max(0, Math.min(HAIR_ROWS.length - 1, L.hs | 0));
  if (hs && !eq.helmet) g.drawImage(makeSprite(HAIR_ROWS[hs], pal), 0, 0);
  else if (hs === 2 || hs === 3) g.drawImage(makeSprite(HAIR_ROWS[hs].map((r, i) => (i >= 5 ? r : '................')), pal), 0, 0);   // 투구를 써도 뒷머리는 보여요
  const layer = (it, map) => {
    if (!it) return;
    const mat = MATERIALS[it.tier];
    const pal = typeof gearPal === 'function' ? Object.assign(gearPal(it.tier, it.rarity), { w: '#ffffff' }) : { m: mat.m, M: mat.M, c: RARITIES[it.rarity].color, w: '#ffffff' };
    g.drawImage(makeSprite(map, pal), 0, 0);
  };
  // v0.25.11: 재질마다 다른 투구·갑옷 모양
  layer(eq.armor, (eq.armor && typeof heroArmorRows === 'function' && heroArmorRows(eq.armor.tier)) || HERO_ARMOR);
  layer(eq.helmet, (eq.helmet && typeof heroHelmetRows === 'function' && heroHelmetRows(eq.helmet.tier)) || HERO_HELMET);
  _heroCache.set(key, cv);
  return cv;
}

// ---------- 손에 든 무기 (손잡이가 회전 중심) ----------
const HELD = {
  sword: { px: 2.5, py: 9.5, rows: [
    '..k..', '.kxk.', '.kxk.', '.kxk.', '.kxk.', '.kxk.', '.kxk.', '.kXk.', 'kyyyk', '.kbk.', '.kbk.', '..c..'] },
  dagger: { px: 2.5, py: 6, rows: [
    '..k..', '.kxk.', '.kxk.', '.kXk.', 'kyyyk', '.kbk.', '..c..'] },
  axe: { px: 2.5, py: 8.5, rows: [
    '..kkkk.', '.kbxxxk', '.kbxxXk', '.kbxXXk', '.kbkkk.', '.kbk...', '.kbk...', '.kbk...', '.kbk...', '.kck...', '..k....'] },
  spear: { px: 2.5, py: 14, rows: [
    '..k..', '.kxk.', 'kxxXk', '.kXk.', '.kck.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '.kbk.', '..k..'] },
  bow: { px: 4.5, py: 6.5, rows: [
    'kkk...', 'w.kxk.', 'w..kxk', 'w..kxk', 'w..kxk', 'w..kXk', 'w..kyk', 'w..kXk', 'w..kxk', 'w..kxk', 'w..kxk', 'w.kxk.', 'kkk...'] },
};
function heldWeapon(it) {
  const type = it.wtype || 'sword';
  const mat = MATERIALS[it.tier];
  if (typeof gearHeld === 'function') {   // v0.25.11: 재질마다 다른 무기 모양
    const h = gearHeld(type, it.tier);
    if (h) {
      // v0.34: 무한의 무기는 강화 단계마다 색이 화려해져요
      if (it.tier >= INFINITE_TIER) { const st = infStage(it.lvl), name = 'gh_inf_' + type + st; return { spr: getSprite(name, infPalStage(st), { [name]: h.rows }), px: h.px, py: h.py }; }
      const name = 'gh_' + type + it.tier; return { spr: getSprite(name, it.inf ? infPal() : gearPal(it.tier, it.rarity), { [name]: h.rows }), px: h.px, py: h.py };
    }
  }
  const spr = getSprite(type, { x: mat.m, X: mat.M, c: RARITIES[it.rarity].color, w: '#e8e6f0' }, HELD_ROWS);
  return { spr, px: HELD[type].px, py: HELD[type].py };
}
const HELD_ROWS = Object.fromEntries(Object.entries(HELD).map(([k, v]) => [k, v.rows]));

// ---------- 배경 ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU2 = Math.PI * 2 * 2 / 320, TAU3 = Math.PI * 2 * 3 / 320, TAU5 = Math.PI * 2 * 5 / 320, TAU9 = Math.PI * 2 * 9 / 320;
const _bgCache = new Map();
function getBackground(ri, W, H, GROUND) {
  if (_bgCache.has(ri)) return _bgCache.get(ri);
  const reg = REGIONS[ri];
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const rnd = mulberry32(1234 + ri * 99);

  // 하늘 (3단 띠)
  const bands = [0, 45, 85, GROUND];
  for (let i = 0; i < 3; i++) { g.fillStyle = reg.sky[i]; g.fillRect(0, bands[i], W, bands[i + 1] - bands[i]); }

  // 장식
  if (reg.deco === 'sun') {
    g.fillStyle = '#fff1b5'; circle(g, 255, 40, 18);
    g.fillStyle = '#ffe08a'; circle(g, 255, 40, 14);
  } else if (reg.deco === 'moon') {
    for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < 0.5 ? '#f4f4f4' : '#b8a0c8'; g.fillRect((rnd() * W) | 0, (rnd() * 90) | 0, 1, 1); }
    g.fillStyle = '#ffd0e0'; circle(g, 260, 34, 14);
    g.fillStyle = reg.sky[0]; circle(g, 266, 30, 12);
  } else if (reg.deco === 'cloud') {
    for (let i = 0; i < 5; i++) cloud(g, (rnd() * W) | 0, 10 + ((rnd() * 50) | 0), '#ffffff');
  } else if (reg.deco === 'snow') {
    for (let i = 0; i < 4; i++) cloud(g, (rnd() * W) | 0, 10 + ((rnd() * 40) | 0), '#dce8fa');
  }

  // 먼 언덕
  g.fillStyle = reg.far;
  for (let x = 0; x < W; x += 4) {
    const h = 55 + Math.sin(x * TAU2 + ri) * 14 + Math.sin(x * TAU5) * 7;
    g.fillRect(x, (GROUND - h) | 0, 4, Math.ceil(h));
  }
  if (reg.deco === 'crystal') {
    for (let i = 0; i < 8; i++) {
      const x = (rnd() * W) | 0, y = 60 + ((rnd() * 50) | 0);
      g.fillStyle = '#73eff7'; g.fillRect(x, y, 2, 6); g.fillRect(x - 1, y + 2, 4, 2);
      g.fillStyle = '#41a6f6'; g.fillRect(x + 1, y + 1, 1, 5);
    }
  }
  if (reg.deco === 'volcano') {
    // 화산
    g.fillStyle = '#2a0e0a';
    for (let y = 0; y < 70; y++) { const w = 20 + y * 1.4; g.fillRect((90 - w / 2) | 0, GROUND - 100 + y, w | 0, 1); }
    g.fillStyle = '#ff7a2a'; g.fillRect(80, GROUND - 100, 20, 3);
    g.fillStyle = '#ffcd75'; g.fillRect(84, GROUND - 101, 12, 2);
    g.fillStyle = '#e4482a';
    for (let y = 0; y < 40; y++) { g.fillRect(86 + Math.round(Math.sin(y * 0.3) * 2), GROUND - 97 + y, 2, 1); g.fillRect(93 + Math.round(Math.cos(y * 0.25) * 3) + (y >> 2), GROUND - 97 + y, 2, 1); }
  }
  // 가까운 언덕
  g.fillStyle = reg.near;
  for (let x = 0; x < W; x += 3) {
    const h = 24 + Math.sin(x * TAU3 + 2 + ri) * 8 + Math.sin(x * TAU9) * 3;
    g.fillRect(x, (GROUND - h) | 0, 3, Math.ceil(h));
  }
  if (reg.deco === 'tree') {
    for (let i = 0; i < 9; i++) pine(g, 10 + i * 36 + ((rnd() * 14) | 0), GROUND, 36 + ((rnd() * 26) | 0), i % 2 ? '#1f4f3f' : '#174030');
  }
  if (reg.deco === 'swamp') {
    for (let i = 0; i < 5; i++) deadTree(g, 20 + i * 66 + ((rnd() * 20) | 0), GROUND, 30 + ((rnd() * 20) | 0));
    g.fillStyle = 'rgba(200,220,200,0.18)';
    g.fillRect(0, GROUND - 30, W, 10); g.fillRect(0, GROUND - 14, W, 8);
  }
  // 땅
  g.fillStyle = reg.ground; g.fillRect(0, GROUND, W, 5);
  g.fillStyle = reg.groundDark; g.fillRect(0, GROUND + 5, W, 2);
  g.fillStyle = reg.dirt; g.fillRect(0, GROUND + 7, W, H - GROUND - 7);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = rnd() < 0.5 ? reg.groundDark : reg.ground;
    g.fillRect((rnd() * W) | 0, GROUND + 9 + ((rnd() * (H - GROUND - 10)) | 0), 2, 1);
  }
  // 풀/돌
  for (let i = 0; i < 26; i++) {
    const x = (rnd() * W) | 0;
    g.fillStyle = reg.groundDark;
    g.fillRect(x, GROUND - 2, 1, 2); g.fillRect(x + 2, GROUND - 3, 1, 3);
  }
  _bgCache.set(ri, cv);
  return cv;

  function circle(g, cx, cy, r) {
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y));
      g.fillRect(cx - w, cy + y, w * 2, 1);
    }
  }
  function pine(g, x, base, h, col) {
    g.fillStyle = '#3a2a1a'; g.fillRect(x - 1, base - 8, 3, 8);
    g.fillStyle = col;
    for (let y = 0; y < h; y++) { const w = Math.max(1, ((y % 10) + y * 0.35) | 0); g.fillRect(x - (w >> 1), base - 8 - h + y, w, 1); }
  }
  function deadTree(g, x, base, h) {
    g.fillStyle = '#2a2a20';
    g.fillRect(x, base - h, 3, h);
    g.fillRect(x - 8, base - h + 6, 8, 2); g.fillRect(x - 8, base - h + 2, 2, 4);
    g.fillRect(x + 3, base - h + 12, 7, 2); g.fillRect(x + 8, base - h + 7, 2, 5);
  }
  function cloud(g, x, y, col) {
    g.fillStyle = col;
    g.fillRect(x, y + 4, 28, 6);
    g.fillRect(x + 5, y, 12, 6);
    g.fillRect(x + 14, y + 2, 9, 4);
  }
}

// ---------- 마을 배경 ----------
let _townBG = null;
function getTownBackground(W, H, GROUND) {
  if (_townBG) return _townBG;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const rnd = mulberry32(777);
  const sky = ['#ffb38a', '#ffd3a0', '#fff0c8'];
  [[0, 45], [45, 85], [85, GROUND]].forEach(([a, b], i) => { g.fillStyle = sky[i]; g.fillRect(0, a, W, b - a); });
  g.fillStyle = '#fff6d8';
  for (let y = -12; y <= 12; y++) { const w = Math.floor(Math.sqrt(144 - y * y)); g.fillRect(60 - w, 40 + y, w * 2, 1); }
  g.fillStyle = '#c89a7a';
  for (let x = 0; x < W; x += 4) { const h = 40 + Math.sin(x * 0.03) * 10; g.fillRect(x, (GROUND - h) | 0, 4, Math.ceil(h)); }
  // 집들
  const houses = [[4, 44, '#b13e53'], [210, 50, '#3b5dc9'], [262, 40, '#257179']];
  for (const [x, w, roof] of houses) {
    const top = GROUND - 44;
    g.fillStyle = '#e8d0a8'; g.fillRect(x, top, w, 44);
    g.fillStyle = '#b89878'; g.fillRect(x, top, w, 2);
    g.fillStyle = roof;
    for (let i = 0; i < 16; i++) g.fillRect(x - 4 + i, top - i, w + 8 - i * 2, 1);
    g.fillStyle = '#5a3a1e'; g.fillRect(x + (w >> 1) - 5, GROUND - 16, 10, 16);
    g.fillStyle = '#ffe08a'; g.fillRect(x + 5, top + 10, 8, 8); g.fillRect(x + w - 13, top + 10, 8, 8);
    g.fillStyle = '#1a1c2c'; g.fillRect(x + 8, top + 10, 2, 8); g.fillRect(x + w - 10, top + 10, 2, 8);
  }
  // 상점 노점
  const sx = 78;
  g.fillStyle = '#6b4422'; g.fillRect(sx, GROUND - 40, 3, 40); g.fillRect(sx + 41, GROUND - 40, 3, 40);
  for (let i = 0; i < 11; i++) { g.fillStyle = i % 2 ? '#f4f4f4' : '#b13e53'; g.fillRect(sx - 4 + i * 4, GROUND - 46, 4, 8); }
  g.fillStyle = '#8b5a2b'; g.fillRect(sx, GROUND - 14, 44, 14);
  g.fillStyle = '#5a3a1e'; g.fillRect(sx, GROUND - 14, 44, 2);
  g.fillStyle = '#e43b44'; g.fillRect(sx + 6, GROUND - 18, 4, 4);
  g.fillStyle = '#41a6f6'; g.fillRect(sx + 32, GROUND - 18, 4, 4);
  // 대장간
  const bx = 150;
  g.fillStyle = '#566c86'; g.fillRect(bx - 4, GROUND - 38, 44, 38);
  g.fillStyle = '#333c57'; g.fillRect(bx - 6, GROUND - 42, 48, 4);
  g.fillStyle = '#ff7a2a'; g.fillRect(bx + 24, GROUND - 20, 12, 10);
  g.fillStyle = '#ffcd75'; g.fillRect(bx + 27, GROUND - 17, 6, 5);
  g.fillStyle = '#29366f'; g.fillRect(bx + 4, GROUND - 10, 14, 4); g.fillRect(bx + 8, GROUND - 6, 6, 6);
  // 땅
  g.fillStyle = '#b89a6a'; g.fillRect(0, GROUND, W, 5);
  g.fillStyle = '#8a6a4a'; g.fillRect(0, GROUND + 5, W, 2);
  g.fillStyle = '#6a4a32'; g.fillRect(0, GROUND + 7, W, H - GROUND - 7);
  for (let i = 0; i < 70; i++) { g.fillStyle = rnd() < 0.5 ? '#8a6a4a' : '#b89a6a'; g.fillRect((rnd() * W) | 0, GROUND + 9 + ((rnd() * (H - GROUND - 10)) | 0), 3, 1); }
  // 가로등
  for (const lx of [60, 200]) {
    g.fillStyle = '#1a1c2c'; g.fillRect(lx, GROUND - 34, 2, 34);
    g.fillStyle = '#ffe08a'; g.fillRect(lx - 2, GROUND - 38, 6, 5);
  }
  _townBG = cv;
  return cv;
}

// 소지품 아이콘
function itemDefIcon(key) {
  const d = ITEM_DEFS[key];
  const c = d.rainbow ? rainbow(0, 80) : d.color;
  const M = d.rainbow ? rainbow(4, 55) : shade(d.color);
  return getSprite(d.icon, { m: c, M, c: '#ffe14d', b: '#8b5a2b', w: '#f4f0e0' }, ICONS);
}
const _defUrl = new Map();
function itemDefIconURL(key) {
  const cv = itemDefIcon(key);
  if (!_defUrl.has(cv)) _defUrl.set(cv, cv.toDataURL());
  return _defUrl.get(cv);
}
function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.round(v * 0.6)).toString(16).padStart(2, '0');
  return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
}

// =====================================================================
//  v0.18: 본편 보스 전용 그림 (32×32, 화면에는 2배로 그려요)
// =====================================================================
const BOSS_ART = {
  "킹 슬라임": { pal: {"a": "#38b764", "b": "#257179", "c": "#a7f070", "w": "#ffffff", "e": "#1a1c2c", "y": "#ffcd75", "r": "#e43b44", "s": "#c0d0dc"}, rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '..........k..k..k..k.k..........',
    '.........kykkykkykkykyk.........',
    '.........kykkykkykkykyk.........',
    '.........kykkykkykkykyk.........',
    '.........kyyyyyyyyyyyyk.........',
    '.........kyyryyyryyryyk.........',
    '.........kyyyyyyyyyyyyk.........',
    '.........kkkaaaaaaaabkkk........',
    '.......kkaaaaaaaaaaaaaabkk......',
    '......kacccccaaaaaaaayyyybk.....',
    '.....kacccccccaaaaaaayyyyabk....',
    '....kaacccccccaaaaaaaassaaabk...',
    '...kaaacccccccaaaaaaaassaaaabk..',
    '..kaaaaacccccaaaaaaaaasssaaaabk.',
    '..kaaaaaaaaweaaaaaaweasssaaaabk.',
    '.kaaaaaaaaaeeaaaaaaeeaassaaaaabk',
    '.kaaaaaaaaaeeaaaaaaeeaassaaaaabk',
    '.kaaaaaaaaaeeaaaaaaeeaassaaaaabk',
    '.kaaaaaaaaaaaaaaaaaaaaaassaaaabk',
    '.kbaaaaaaaaaaaaaaaaaaaaassaaaabk',
    '..kaaaaaaaaaabbbbbbaaaaassaaabk.',
    '..kbaaaaaaaaaaaaaaaaaaaasssaabk.',
    '...kaaaaaaaaaaaaaaaaaaaaaaaabk..',
    '...kaaaaaaaaaaaaaaaaaaaaaaabk...',
    '...kabbbbbbbbbbbbbbbbbbbbbbbk...',
    '...kabbbbbbbbbbbbbbbbbbbbbbbk...',
    '...kbbbbbbbbbbbbbbbbbbbbbbbbk...',
  ] },
  "고블린 대장": { pal: {"a": "#7fd34a", "b": "#38763a", "m": "#9aa8c0", "n": "#566c86", "r": "#b13e53", "w": "#f4f4f4", "e": "#ffe14d", "d": "#8b5a2b", "y": "#ffcd75"}, rows: [
    '................................',
    '...........k.........k..........',
    '..........kwk...k...kwk.........',
    '..........kwkkkkrkkkkwk...kkkk..',
    '.........knnnnnnnnnnnnnk.kwdddk.',
    '.....k...knnnnnnnnnnnnnk.kddddwk',
    '....kbkkkknnnnnnnnnnnnnkkddddddd',
    '.....kbabkkaaaaaaaaaabkabddddddd',
    '......kbaaaaaaaaaaaaaaabkwdddddw',
    '.......kbaaaaeeaaaeeaabk.kdddddk',
    '........kbaaaeeaaaeeaabk..kdddk.',
    '.........kaaaaaaaaaaaabk.kdddk..',
    '.........kbaaabbbbbaaabk.kddk...',
    '.....kkk..kbaaawawaaabk..kddk...',
    '....krrrk..kaaaaaaaabk..kdddk...',
    '...krrrrrk.kaaaaaaaabk..kddk....',
    '..krrrrrrrkammmmmmmmmbk.kddk....',
    '..krrrrrrraammmmmmmmmabkdddk....',
    '.krrrrrrrrrannnnnnnnnaaaddk.....',
    '.krrryyyrrrammmmmmmmmaaaddk.....',
    '.krrryyyrrrammmmmmmmmaaaddk.....',
    '.krrryyyrrrammmmmmmmmaabkk......',
    '.krrrrrrrrraaaaaaaaaaaabk.......',
    '..krrrrrrrdddddddddddddk........',
    '..krrrrrrrdddddddddddddk........',
    '...krrrrrkkbaaaaaaaabkk.........',
    '....krrrk.kbbbbbbbabbk..........',
    '.....kkk..kbbbkkkkbbbk..........',
    '..........kbbbk..kbbbk..........',
    '..........kbbbk..kbbbk..........',
    '.........knnnnnkknnnnnk.........',
    '.........knnnnnkknnnnnk.........',
  ] },
  "해골 기사": { pal: {"w": "#f4f4f4", "g": "#c0d0dc", "m": "#566c86", "n": "#333c57", "e": "#ff4d4d", "r": "#5d275d", "y": "#ffcd75", "d": "#8b5a2b"}, rows: [
    '.............krrrk..............',
    '..........kkkrrkrkkkkkk.........',
    '.........knnnnnnrnnnnnnk........',
    '.........knnnnnnnnnnnnnk..k.....',
    '.........knnnnnnnnnnnnnk.kwk....',
    '..........kkwwwwwwwwwkk..kwk....',
    '..........kwwwwwwwwwwwk..kwk....',
    '..........kwweewwweewwk..kwk....',
    '..........kwweewwweewwk..kwk....',
    '..........kwwwwwwwwwwwk..kwk....',
    '.........krwwwwwwwwwwwk..kwk....',
    '.........krrwgggggggwrk..kwk....',
    '.........krrrgkgkgkgrrk..kwk....',
    '...kkkkkkrrrrgggggggrrrk.kwk....',
    '..knnnnnnnrmmmmnnnmmmmrk.kwk....',
    '..knnnwnnnrmmmmnnnmmmmrk.kwk....',
    '..knnnwnnnrmmmmnnnmmmmrk.kwk....',
    '..knnnwnnnrmmmmnnnmmmmrk.kwk....',
    '..knnnwnnnrmmmmnnnmmmmrk.kwk....',
    '..knwwwwwnrnnnnnnnnnnnrk.kwk....',
    '..knnnwnnnrmmmmnnnmmmmrrkkwk....',
    '..knnnwnnnrmmmmnnnmmmmrrkkwk....',
    '..knnnwnnnrmmmmnnnmmmmrrkkwkkk..',
    '..knnnwnnnrmmmmnnnmmmmryyyyyyyk.',
    '..knnnwnnnrmmmmnnnmmmmryyyyyyyk.',
    '..knnnnnnnrrwwrrrrwwrrrrkddkkk..',
    '...kkkkkrrrrwwrrrrwwrrrrkddk....',
    '......krrrrrwwrrrrwwrrrrrddk....',
    '......krrrrrwwrrrrwwrrrrrddk....',
    '......krrrrnnnnrrnnnnrrrrkk.....',
    '.......kkkknnnnkknnnnkkkk.......',
    '..........knnnnkknnnnk..........',
  ] },
  "미라 왕": { pal: {"w": "#e8d8b0", "g": "#b8a070", "y": "#ffcd75", "u": "#3b5dc9", "e": "#73eff7", "r": "#e43b44"}, rows: [
    '..............kkrkk.............',
    '.............kyyyyyk............',
    '.........kkkkkyyyyykkkk.........',
    '........kyyyyyyyyyyyyyyk........',
    '........kuyyyuwwwwwyyuyk........',
    '........kuyyywwwwwwwyuyk........',
    '.......kyuyywwwwwwwwwuyyk.......',
    '.......kyuywwwwwwwwwwwyyk.......',
    '.......kyuywwwwwwwwwwwyyk.......',
    '.......kyuuwwweeweewwwuyk.......',
    '.......kyyuwwweeweewwwuyk.......',
    '.......kyyugwwwwwwwwwwuyk.......',
    '......kyyyukwwgggggwwyuyyk......',
    '......kyyyuyuyyuyyuyyuuyyk......',
    '.....kkyyyuyyyyyyyyyyyuyykkk....',
    '....kwwwwwwwwwwwwwwwwwwwwwwgk...',
    '....kggggggggggggwwwwgggggggk...',
    '....kggggggwwwwwgggggwggggggk...',
    '.....kkkkkkwwwwwwwwwwgkkkkkk....',
    '..........kggggggwwwwgk.........',
    '..........kwwwwwggggggk.........',
    '..........kwwwwwwwwwwgk.........',
    '..........kggggggwwwwgk.........',
    '..........kwwwwwggggggk.........',
    '..........kwwwwwwwwwwgk.........',
    '..........kggggggwwwwgk.........',
    '..........kwwwwwggggggk.........',
    '..........kwwwwgkwwwwgk.........',
    '..........kggggggwwwwgk.........',
    '..........kwwwwwggggggk.........',
    '..........kwwwwgkwwwwgk.........',
    '..........kgggggkgggggk.........',
  ] },
  "늪의 군주": { pal: {"a": "#5a8a3a", "b": "#2f4a2a", "c": "#c8d878", "e": "#ffe14d", "r": "#b13e53", "m": "#7fd34a"}, rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '.................k..............',
    '......kkkkk...k.kmk...kkkkk.....',
    '.....kaaaabk.kmk.k..kkaaaabk....',
    '....kaaaaaabk.k....kmaaaaaabk...',
    '...kaaaaaaaabk.....kaaaaaaaabk..',
    '...kaaaeeeaabk.....kaaaeeeaabk..',
    '...kaaaekeaabkkkkkkkaaaekeaabk..',
    '...kaaaeeeaaaaaaaaaaaaaeeeaabk..',
    '...kbmaaamaaamaaaamaaamaaamabk..',
    '....kmaaamaaamaaaamaaamaaambk...',
    '....kmaaamaaamaaaamaaamaaambk...',
    '...kamaaaaaaamaaaaaaaamaaamabk..',
    '..kaamarrrrrrrrrrrrrrrrrrrmaabk.',
    '..kaaaaabbbbbbbbbbbbbbbbbaaaabk.',
    '.kaaaaaaaacccccccccccccaaaaaaabk',
    '.kaaaaaaacccccccccccccccaaaaaabk',
    '.kaaaaaacccccccccccccccccaaaaabk',
    '.kaaaaaacccccccccccccccccaaaaabk',
    '.kbaaaaacccccccccccccccccaaaaabk',
    '..kaaaaacccccccccccccccccaaaabk.',
    '..kaaaaacccccccccccccccccaaaabk.',
    '.kbbbbbbacccccccccccccccbbbbbbk.',
    '.kbbbbbbaacccccccccccccabbbbbbk.',
    '.kbbbbbbbaacccccccccccaabbbbbbk.',
    '.kbbbbbbkbbbbcccccccbbbbbbbbbbk.',
  ] },
  "서리 거인": { pal: {"a": "#a9c4f2", "b": "#3b5dc9", "c": "#e8f4ff", "i": "#73eff7", "w": "#ffffff", "e": "#73eff7", "f": "#c0d0dc"}, rows: [
    '...........k..kkckk..k...kcccccc',
    '..........kckkckckckkck..kcicccc',
    '..........kccccccccccck..kcicccc',
    '..........kccccccccccck..kcciccc',
    '...........kaaaaaaaabk...kcciccc',
    '...........kaaaaaaaabk...kcciccc',
    '..........kaaeeaaaeeabk..kcciicc',
    '..........kaaeeaaaeeabk..kcccicc',
    '..........kaaaaaaaaaabk..kcccicc',
    '..........kwwwwwwwwwwk...kcccicc',
    '...kkkkk...kwwwwwwwwbk..kaccccic',
    '..kaaaabk.kaawwwwwwaabk.kaccccic',
    '..kaaaabkkaaawwwwwwaaabkkacccccc',
    '..kaaaabkaaaaawwwwaaaaabkaaabkkk',
    '..kaaaaaaaaaaawwwwaaaaaaaaaabk..',
    '..kaaaaaaaaaaaawwaaaaaaaaaaabk..',
    '..kaaaaaaaaaaaaaaaaaaaaaaaaabk..',
    '..kaaaaaaaaaaaaaaaaaaaaaaaaabk..',
    '..kaaaaaaaaaaaaaaaaaaaaaaaaabk..',
    '..kaaaaaaaaaaaaaaaaaaaaaaaaabk..',
    '..kaaaaaaaaaaaaaaaaaaaaaaaaabk..',
    '..kaaaaaaaaaaaaaaaaaaaaaabbbbk..',
    '..kaaaaafffffffffffffffffkkkk...',
    '..kaaaaafffffffffffffffffk......',
    '..kbbbbbfffffffffffffffffk......',
    '...kkkkkfffffffffffffffffk......',
    '........kkbbbaabbbaabbbkk.......',
    '.........kbbbbbkkkbbbbbk........',
    '........kfffffffkfffffffk.......',
    '........kfffffffkfffffffk.......',
    '........kfffffffkfffffffk.......',
    '........kfffffffkfffffffk.......',
  ] },
  "화염 마수": { pal: {"a": "#b13e53", "b": "#5a1a24", "f": "#ff9f1c", "y": "#ffe14d", "w": "#f4f4f4", "e": "#ffe14d"}, rows: [
    '.....................kkk........',
    '.................kkkkfffk.......',
    '................kfffffyffkkk....',
    '.............kkkffyffyyyffffk...',
    '............kffffyyyfyyyffyffk..',
    '...........kffyffyyyfyyyfyyyffk.',
    '..........kffyyyfyyyffywfyyyfffk',
    '..........kffyyyffyffffwfyyyfywf',
    '..........kffyyyffffffffwfyfyyyf',
    '..kkkk....kfffyfffffffffwfffyyyf',
    '.kyyyfk...kfffffffffkkkaaaaayyyf',
    'kyyyyyfk...kfffffkkk.kaaaaaaayff',
    'kyyyyyfk....kfffk...kaaaaaeeaaff',
    'kyyyyyffk...kkkkkkkkaaaaaaeeaaaf',
    'kyyyyyffkkkkaaaaaaaaaaaaaaaaaabk',
    'kyyyyyffkaaaaaaaaaaaaaaaaaaaaabk',
    'kfyyyfffaaaaaaaaaaaaaaaaaaaaaabk',
    'kfffffffaaaaaaaaaaaaaaaaaaabwbwb',
    '.kfffffaaaaaaaaaaaaaaaaaaaabbbbb',
    '.kfffffaaaaaaaaaaaaaaaaaaaabbwbb',
    '..kfffaaaaaaaaaaaaaaaaaaaaabkkkk',
    '...kkbaaaaaaaaaaaaaaaaaaaaabk...',
    '.....kaaaaaaaaaaaaaaaaaaaabk....',
    '.....kbaaaaaaaaaaaaaaaaaaabk....',
    '......kbbbbabbbaaaabbbabbbk.....',
    '.......kbbbbbbbaaaabbbbbbbk.....',
    '.......kbbbkbbbbbbbbbbkbbbk.....',
    '.......kbbbkbbbkkkkbbbkbbbk.....',
    '.......kbbbkbbbk..kbbbkbbbk.....',
    '.......kbbbkbbbk..kbbbkbbbk.....',
    '.......kbbbkbbbk..kbbbkbbbk.....',
    '.......kbbbkbbbk..kbbbkbbbk.....',
  ] },
  "마왕": { pal: {"r": "#5d275d", "q": "#3b1d3f", "a": "#333c57", "n": "#29366f", "p": "#8a4fa0", "w": "#f4f4f4", "e": "#ff4d4d", "y": "#ffcd75", "s": "#c0d0dc"}, rows: [
    '.......kwkwk.........kwkwk......',
    '........kwwkk.......kkwwk.....kk',
    '.......kwwwwwkkkkkkkwwwwwk...ksr',
    '........kkwwwwpppppwwwwkk...kssr',
    '..........kkwwwpppwwwkk.....ksrk',
    '...........kpppppppppk......ksrk',
    '...........kpppppppppk.....kssrk',
    '...........kppeeppeepk.....ksrk.',
    '........kkkkpppppppppkkkk..ksrk.',
    '.......kwnnnpppppppppnnnwkkssrk.',
    '.......knnnnnppkkkppnnnnnkksrk..',
    '......knnnnnnnpppppnnnnnnnksrk..',
    '......knnnnnnnaanaannnnnnnssrk..',
    '......knnnnnnnaanaannnnnnnsrk...',
    '.......knnnnnaaanaaannnnnksrk...',
    '.......krnnnaaaanaaaannnkssrk...',
    '.......krrraaaaanaaaaaqrksrk....',
    '.......krrraaaaanaaaaaqqksrk....',
    '......krrrraaaaanaaaaaqyyyyyk...',
    '......krrrraaaaanaaaaaqyyyyyk...',
    '......krrrraaaaanaaaaaqqqkkk....',
    '......krrrryyyyyyyyyyyqqqk......',
    '.....krrrrryyyyyyyyyyyqqqrk.....',
    '.....krrrrraaaaaaaaaaaqqqqk.....',
    '.....krrrrraaaaaaaaaaaqqqqk.....',
    '....krrrrrrraaarrqaaaqqqqqk.....',
    '....krrrrrrraaarrraaaqqqqqqk....',
    '....krrrrrrraaarrraaaqqqqqqk....',
    '....krrrrrrraaarrraaaqqqqqqk....',
    '...krrrrrrrraaarrraaaqqqqqqqk...',
    '...krrrrrrrraaarrraaaqqqqqqqk...',
    '....kkkkkkkknnnkkknnnkkkkkkk....',
  ] },
  "폭풍의 그리폰": { pal: {"a": "#c8a878", "b": "#8b5a2b", "w": "#ffffff", "y": "#ffcd75", "u": "#41a6f6", "c": "#a9c4f2", "e": "#1a1c2c", "z": "#ffe14d"}, rows: [
    '..........k.....................',
    '.k.......kzk....................',
    'kukk......k.k...................',
    'kuuukkk..kkkuk..................',
    '.kuuuuukkuuuuuk............k....',
    '.kucuuuuuuuuuuuk..........kzk...',
    '.kucuucuuuuuuuuuk..........k....',
    '..kucucuucuuuuuuuk..............',
    '..kucuucucuucuuuuk.....kkkkk....',
    '..kzucucuucucuucuk....kwwwwwk...',
    '...kuccucucucuucuuk..kwwwwwwwk..',
    '...kuucucuccucucuuk.kwwwwwwwwwk.',
    '...kuuucucucucuccuk.kwwwwwewywk.',
    '....kuucucucuucucuukkwwwwwwwyyk.',
    '....kuuucucucucucuukwwwwwwwwyyk.',
    '....kuuucucucucuckkwwwwwwwwwywk.',
    '.....kuuukkkaaaaaawwwwwwwwwwwk..',
    '......kkkaaaaaaaaawwwwwwwwwwk...',
    '.......kaaaaaaaaaawwwwwwwkkk....',
    '......kaaaaaaaaaaaawwwwwk.......',
    '.....kaaaaaaaaaaaaaawwwabk......',
    '...kkaaaaaaaaaaaaaaaaaaabk...k..',
    '..kaaabaaaaaaaaaaaaaaaaabk..kzk.',
    'kkaaabkbaaaaaaaaaaaaaaabk....k..',
    'ababbk.kbaaaaaaaaaaaaabk........',
    'bbbkk...kbbbaaaaaaabbbk.........',
    'bbbk....kbbkbbbbbbbbbk..........',
    'bbbk....kbbkkkkkkkkbbk..........',
    'kbk.....kbbk......kbbk..........',
    '.k......kbbk......kbbk..........',
    '.......kyyyyk....kyyyyk.........',
    '........kkkk......kkkk..........',
  ] },
  "심연의 크라켄": { pal: {"a": "#8a2a5a", "c": "#c85a8a", "b": "#3b1d3f", "e": "#ffe14d", "w": "#f4b0c8"}, rows: [
    '.............kkkkkkk............',
    '...........kkaaaaaabkk..........',
    '..........kaaaaaaaaaabk.........',
    '.........kaaaaaccaaaaabk........',
    '........kaaaaaaaaaaaaaabk.......',
    '.......kaaaaaaaaaaaaccaabk......',
    '.......kaaccaaaaaaaaaaaabk......',
    '......kaaaaaaaaaaaaaaaaaabk.....',
    '......kaaaaaaaaaaaaaaaaaabk.....',
    '......kaaaaaaaaaaaaaaaaaabk.....',
    '......kaaaaaaaaaaaaaaaaccbk.....',
    '......kaaaaaaaaaaaaaaaaaabk.....',
    '......kaaaaeeeaaaaaeeeaaabk.....',
    '......kbaaaekeaaaaaekeaaabk.....',
    '.......kaaaeeeaaaaaeeeaabk......',
    '.......kbaaaaaaaaaaaaaaabk......',
    '......kkkbaaaaaaaaaaaaabk.kk....',
    '.....kabkkaaaaaaaaaaaabk.kbbk...',
    '.....kaawabaaaaaaaaabawk..kawk..',
    '.....kaaabkaabbbaabbkbbk..kabk..',
    '....kaaabkkabkkkbbkk.kbbkkkabk..',
    '...kaawawkkawk..kbawk.kaawkaawk.',
    '...kabkabkkbbk...kbbk.kabkkabk..',
    '..kabkkabk.kbbk...kabkkabkabk...',
    '..kawkkbawk.kbwk..kaawkaaabwk...',
    '..kabk.kbbk..kabk.kabkaaabkk....',
    '..kbbk..kbbk.kabk.kabkababk.....',
    '...kbwk..kawkkaawkkawawkawk.....',
    '....kabk.kabkkabkkababkkabk.....',
    '....kbbkkkabkkabkabkabkkbbk.....',
    '.....kbbwkbbwbwkbbwkbwk.kbwk....',
    '......kkk.kkkkk.kkk.kk...kk.....',
  ] },
  "시간의 파수꾼": { pal: {"y": "#c88a20", "c": "#ffcd75", "b": "#6a4a1a", "w": "#f4f4f4", "n": "#9aa8c0", "e": "#73eff7"}, rows: [
    '.....k........kccck.............',
    '.k.kknk......kkccckk............',
    'knknnnk....kkyycccybkk..........',
    '.knnnnnkkkkyyyyyyyyyybkk........',
    'knnbbbnnnyyyyyyyyyyyyyybk.......',
    'knnbbbnnnyyyyywwwwwyyyyybk......',
    'nnnbbbnnyyyywwwwbwwwwyyyybk.....',
    'kknnnnnyyywwbwwwkwwwbwwyybk.....',
    '..knnnnnyywwwwwwkwwwwwwyyybk....',
    '.knkkkyyywwwwwwwkwwwwwwwyybk....',
    '..k.kyyyywbwwwwwkwwwwwbwyyybk...',
    '....kyyywwwwwwwwkwwwwwwwwyybk...',
    '....kyyywwwwwwwwkwwwwwwwwyybk...',
    '....kyyywbwwwwwwekkwwwwbwyybk...',
    '....kyyywwwwwwwwwwkkkwwwwyybk...',
    '....kyyywwwwwwwwwwwwwwwwwyybk...',
    '....kbyyywwwwwwwwwwwwwbwyyybk...',
    '.....kyyywbwwwwwwwwwwwwwyybk....',
    '.....kbyyywwwwwwwwwwwwwyyybk....',
    '......kyyywwbwwwwwwwbwwyybk.....',
    '......kbyyyywwwwbwwwwyyyybkkkk..',
    '.......kbyyyyywwwwwyyyyybkknnnk.',
    '........kbbyyyyyyyyyyybbkknnnnnk',
    '.........kkyyyyyyyyyybkkknnbbbnn',
    '..........knnybbbbbynnk.knnbbbnn',
    '..........knnnkkkkknnnk.knnbbbnn',
    '..........knnnk...knnnk..knnnnnk',
    '..........knnnk...knnnk...knnnk.',
    '..........knnnk...knnnk....kkk..',
    '.........kknnnk...knnnkk........',
    '........kbbbbbbk.kbbbbbbk.......',
    '........kbbbbbbk.kbbbbbbk.......',
  ] },
  "혼돈의 군주": { pal: {"a": "#3b1d3f", "r": "#b13e53", "e": "#ff4dff", "w": "#ffffff", "v": "#b25df0"}, rows: [
    '...........k.krkkkrk.k..........',
    '..........krkkrararkkrk.........',
    '..........kraarararaark...kkk...',
    '..........kaaaaaaaaaaak..kvvvk..',
    '..........kaaakkkkkaaak..kvvvk..',
    '.........kaaakkkkkkkaaak.kvvvk..',
    '.........kaakkkkkkkkkaak..kkk...',
    '.........kaakkkkkkkkkaak........',
    '..kkk....kaakkekkkekkaak........',
    '.kvvvk...krakkkkkkkkkaak........',
    'kvvvvvk.karakkkkkkkkkaak....kkk.',
    'kvvvvvk.karaakkkkkkkaaak...kvvvk',
    'kvvvvvk.kraaaakkkkkaaaak..kvvvvv',
    '.kvvvk..kraaaaaaaaaawaak..kvvvvv',
    '..kkk..karaaaaaaaaaaeeaak.kvvvvv',
    '.......karwaaaaaaaaaaaaak..kvvvk',
    '.......kareeaaaaaaaaaaaak...kkk.',
    '.......karaaaaaaaaaaaaaak.......',
    '......karaaaaaaaaaaaaaaaak......',
    '......karaaaaaaaaaaaaaaaak......',
    '......karaaaaaawaaaaaaaaak......',
    '.....kaaraaaaaaeeaaaaaaaaak.....',
    '.....karaaaaaaaaaaaaaaaaaak.....',
    '.....karaaaaaaaaaaaaaaaaaak.....',
    '.....karaaaaaaaaaaaaaaawaak.....',
    '....kaarwaaaaaaaaaaaaaaeeaak....',
    '....kaareeaaaaaaaaaaaaaaaaak....',
    '....kaaraaaaaaaaawaaaaaaaaak....',
    '....karaaaaaaaaaaeeaaaaaaaak....',
    '...kaaraaaaaaaaaaaaaaaaaaaaak...',
    '...kaaraaaaaaaaaaaaaaaaaaaaak...',
    '...krrrrrrrrrrrrrrrrrrrrrrrrrk..',
  ] },
  "버섯 대왕": { pal: {"r": "#b13e53", "w": "#f4f4f4", "c": "#f4e0c0", "g": "#c8a878", "e": "#1a1c2c", "y": "#ffcd75", "u": "#41a6f6", "b": "#7a2236"}, rows: [
    '...........kykkkykkkyk..........',
    '...........kyyyyyyyyyk..........',
    '...........kyyyyuyyyyk..........',
    '........kkkryyyyyyyyybkkk.......',
    '......kkrrrrrrrwwwrrrrrrbkk.....',
    '....kkrrrrrrrrwwwwwrrrrrrrbkk...',
    '...krrrrrrrrrrwwwwwrrrrrrrrrbk..',
    '..krrrrwwwrrrrwwwwwrrrrwwwrrrbk.',
    '.krrrrwwwwwrrrrwwwrrrrwwwwwrrrbk',
    'krrrrrwwwwwrrrrrrrrrrrwwwwwrrrrb',
    'krrrrrwwwwwrrrrrrrrrrrwwwwwrrrrb',
    'krrrrrrwwwrwwwrrrrrrwwwwwwrrrrrb',
    'krrrrrrrrrrwwwrrrrrrwwwrrrrrrrrb',
    'kbrrrrrrrrrwwwrrrrrrwwwrrrrrrrrb',
    '.kbbgggggggggggggggggggggggggbbk',
    '..kkgggggggggggggggggggggggggkk.',
    '....kkkkkccccccccccccccckkkkk...',
    '.....kkkkccccccccccccccckkkk....',
    '....kccccccccccccccccccccccck...',
    '....kccccccceeccccceeccccccck...',
    '....kccccccceeccccceeccccccck...',
    '....kccccccccccccccccccccccck...',
    '.....kkkkccccccccccccccckkkk....',
    '........kcccccgggggccccck.......',
    '........kccccccccccccccck.......',
    '........kccccccccccccccck.......',
    '........kccccccccccccccck.......',
    '........kccccccccccccccck.......',
    '.......kgggggggggggggggggk......',
    '.......kgggggggggggggggggk......',
    '.......kgggggggggggggggggk......',
    '.......kgggggggggggggggggk......',
  ] },
  "고대 거신": { pal: {"a": "#7a7a8a", "c": "#a8a8b8", "b": "#4a4a5a", "u": "#73eff7", "m": "#38b764"}, rows: [
    '................................',
    '............kkkkkkkkk...........',
    '...........kamaaaaambk..........',
    '...........kaaaaaaaabk..........',
    '...........kaaaaaaaabk..........',
    '...........kauuuuuuubk..........',
    '...........kaaaaaaaabk..........',
    '...........kaaaaaaaabk..........',
    '...........kaaaaaaaabk..........',
    '.kkkkkkkkkkkaaaaaaaabkkkkkkkkkkk',
    'kaaaaaammaaaaaaaaaaaaaaaamaaaaab',
    'kaaaaaaabaaaaaaaaaaaaaaaaaaaaaab',
    'kaaaaaaabaaaaaaaaaaaaaaabaaaaaab',
    'kaaaaaaaabuuaaaaaaaaaauubaaaaaab',
    'kaaaaaaaabaaaaaaaaaaaaaabaaaaaab',
    'kaaaaaaaabaaaaaauuaaaaabaaaaaaab',
    'kaaaaaaaaabaaaaaaaaaaaabaaaaaaab',
    'kaaaaaaaaabaaaaaaaaaaaabaaaaaaab',
    'kaaaaaaaaabaaaaaaaaaaaabaaaaaaab',
    'kaaaaaaaaaabuuaaaaaauubaaaaaaaab',
    'kaaaaaaaaaabaaaaaaaaaabaaaaaaaab',
    'kaaaaaaaaaaaaaaaaaaaaabaaaaaaaab',
    'kaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab',
    'kaaaaabbbaaaaaabbbaaaaaabbbaaaab',
    'kaaaabkkkaaaaabkkkaaaaabkkkaaaab',
    'kaaaabk.kaaaaabk.kaaaaabk.kaaaab',
    'kbbbbbk.kaaaaabk.kaaaaabk.kbbbbb',
    '.kkkkk..kaaaaabk.kaaaaabk..kkkkk',
    '........kaaaaabk.kaaaaabk.......',
    '........kaaaaabk.kaaaaabk.......',
    '........kaaaaabk.kaaaaabk.......',
    '........kbbbbbbk.kbbbbbbk.......',
  ] },
  "별의 수호자": { pal: {"a": "#29366f", "c": "#41a6f6", "y": "#ffe14d", "w": "#ffffff", "u": "#5d275d"}, rows: [
    '.............k.kwk.k.....kyk....',
    '..........k.kyk.k.kyk.k.kyyyk...',
    '.........kwk.kkkkkkk.kwkkyyyk...',
    '.........kk..kaaaaak..kk.kywk...',
    '........kyk.kaaaaaaak.kyk.kwk...',
    '....k....k.kaaaaaaaaak.k..kwk...',
    '...kyk..k..kaaaaaaaaak..k.kwk...',
    '....k..kwk.kacccccccak.kwkkwk...',
    '........k..kacccccccak..k.kwk...',
    '.........kkkaaaaaaaaak.k..kwk...',
    '........kyuuuaaaaaaauukyk.kwk...',
    '.........kuuuuaaaaauuukk..kwk...',
    '.........kuaaaaaaaaaaawk..kwk...',
    '..k.....kuuaaaaaaaaaaauk..kwk...',
    '.kyk....kuuaaaaayaaaaauk..kwk...',
    '..k.....kuuaaaaaaaaaaauk..kwk...',
    '........kuuaaaaaaaaaaauk..kwk...',
    '........kuucccccccccccuk..kwk.k.',
    '........kuucccccccccccuk..kwkkyk',
    '......k.kuuaaaaaaaaaaauk..kwk.k.',
    '.....kykuuuaaaaaaaaaaauuk.kwk...',
    '......kkuuuaaaaaaaaaaauuk.kwk...',
    '.......kuuuaaaaaaaaaaauuk.kwk...',
    '.......kuuuaaaaaaaaaaauuk.kwk...',
    '.......kuuuaaaaaaaaaaauuk.kwk...',
    '.......kuuuuaaauuuaaauuuk.kwk...',
    '.......kuuuuaaauuuaaauuuk.kwk...',
    '......kuuuuuaaauuuaaauuuukkwk...',
    '......kuuuuuaaauuuaaauuuukkwk...',
    '......kuuuuuaaauuuaaauuuukkwk...',
    '.......kkkkkaaakkkaaakkkk.kwk...',
    '...........kaaak.kaaak.....k....',
  ] },
  "종말의 거신": { pal: {"a": "#3a3046", "c": "#4a4466", "r": "#ff4d4d", "f": "#ff9f1c", "e": "#ff4d4d", "n": "#566c86"}, rows: [
    '...knk.....................knk..',
    '...knnk...................knnk..',
    '...knnnk.................knnnk..',
    '....knnk.................knnk...',
    '....knnnk....kkkkkkk....knnnk...',
    '.....knnk.kkkaaaaaaakkk.knnk....',
    '.....knnnkaaaaaaaaaaaaaknnnk....',
    '......knnaaaaaaaaaaaaaaannk.....',
    '......knnnnakkkkkkkkkannnnk.....',
    '..kkkkaannaakeekkkeekaannaakkkk.',
    '.kaaaaaananakkkkkkkkkananaaaaaak',
    '.kaaaaaaaaaaaaaaaaaaaaaaaaaaaaak',
    '.kaaaaaaaaaaaaaaaaaaaaaaaaaaaaak',
    '.kaaaaaaaaaaaaaaaaaaaaraaaaraaak',
    '.kaaafaaaaraaaaaaaaaaaraaaaraaak',
    '.kaaafaaaaraaaaaaaaaaraaaaaraaak',
    '.kaaafaaaaaraaaaaaaarraaaaaraaak',
    '.kaaafaaaaaraaaaaaaaraaaaaaraaak',
    '.kaaffaaaaarraaaaaaaraaaaaarraak',
    '.kaafaaaaaaaraaaaaaraaaaaaaaraak',
    '.kaafaaaaaaaraaaaaaraaaaaaaaraak',
    '.kaafaaaaaaaaraaaaaaaaaaaaaaraak',
    '.kaafaaaaaaaaffaaaaaaaaaaaaaraak',
    '.kaaaaaaaaaaaaafaaaaaaaaaaaaraak',
    '.kaaaaaaaaaaaaaaffaaaaaaaaaaaaak',
    '.kaaaaaaaaaaaaaaaaaaaaaaaaaaaaak',
    '.kaaaaaaaaaaaaakkkaaaaaaaaaaaaak',
    '.kaaaaaaaaaaaaak.kaaaaaaaaaaaaak',
    '..kkkkkkaaaaaaak.kaaaaaaakkkkkk.',
    '.......kaaaaaaak.kaaaaaaak......',
    '.......kaaaaaaak.kaaaaaaak......',
    '.......kaaaaaaak.kaaaaaaak......',
  ] },
  "타락 천사": { pal: {"b": "#2a2235", "c": "#5a5470", "r": "#5d275d", "p": "#d8d0ee", "e": "#ff4d4d", "y": "#ffd86b"}, rows: [
    '..........kkyyyk.kyyyk..........',
    '.........kyyykk...kkyyk.........',
    '..........kkk.kkkkk.kkyk........',
    'k............kpppppk..k.......k.',
    'bkk.........kpppppppk........kbk',
    'bbbk.......kpppppppppk.....kkbk.',
    'kbbbkk.....kpppppppppk...kkbbbk.',
    'kbbcbbkk...kppeepeeppk..kbbbcbk.',
    'kbbbccbbkk.kpppppppppkkkbbccbk..',
    '.kbbbbccbbkkpppppppppkbbccbbbk..',
    '.kbbbbbbcbbkkpppppppbbbbcbbbbk..',
    'kbbbccbbccbbbkpppppbbbccbbccbk..',
    'kbbbbbccbbccpppppppppcbbccbbbbk.',
    'kbbbbbbbcbbbpppppppppbbcbbbbbbk.',
    'bbbbbbbbbccbpppppppppccbbbbbbbk.',
    'bbbbbccbbbbrpppppppppbbbbccbbbbk',
    'kbbbbbbccccrrrrrrrrrrccccbbbbbk.',
    '.kkkbbbbbbbrrrrrrrrrrbbbbbbkkk..',
    '....kbbbbbbrrrrrrrrrrbbbbbk.....',
    '...kbbcccccrrrrrrrrrrcccccbk....',
    '..kbbbbbbbbrrrrrrrrrrbbbbbbbk...',
    '.kbbbbbkkkrrrrrrrrrrrkkkbbbbbk..',
    'kbbkkkk..krrrrrrrrrrrrk.kkkkbbk.',
    '.kk......krrrrrrrrrrrrk.....kk..',
    '.........krrrrrrrrrrrrk.........',
    '.........krrrrrrrrrrrrk.........',
    '.........krrrrrrrrrrrrk.........',
    '.........krrrrrrrrrrrrk.........',
    '........krrrrrrrrrrrrrrk........',
    '........krrrrrrrrrrrrrrk........',
    '........krrrrrrrrrrrrrrk........',
    '.........kkkkkkkkkkkkkk.........',
  ] },
  "정원의 거신상": { pal: {"a": "#e8e6d0", "g": "#b8b0a0", "m": "#38b764", "r": "#ff9ff3", "y": "#ffe14d", "e": "#7fe0a0"}, rows: [
    '.............k.....k......kkk...',
    '............krkkkkkyk....kmrmk..',
    '...........kmmmmmmmmmk..kmmmmmk.',
    '............kaaaaaagk...kmmmmmk.',
    '...........kaaaaaaaagk..kmmmmmk.',
    '...........kaaaaaaaagk...kmmmk..',
    '...........kaaeeaeeagk...kaagk..',
    '...........kaaaaaaaagk...kaagk..',
    '...........kgaaaaaaagk...kaagk..',
    '...........kkaaaaaagk....kaagk..',
    '.....kkkkkkaaamaaaaagkkkkkaagk..',
    '....kaaaaaaaaaaaaamagkaaaaaagk..',
    '...kaaaaaaaaaaaaaaaaamaaaaaagk..',
    '...kaaagggaaaaaaaaaaaamggggggk..',
    '...kaagkkkaryaaaaaaaamkkkkkkk...',
    '...kaagk.kaaaaaaaamaagk.........',
    '...kaagk.kaaaaamaaaaagk.........',
    '...kaagk.kaamaaaaaaaagk.........',
    '...kaagkkamaaaaaaaaaryk.........',
    '...kaagkkamaaaaaaaaaaagk........',
    '...kgggkkaaaamaaaaaaaagk........',
    '....kkk.kaaaaaaamaaaaagk........',
    '........kaaaaaaaaaaamagk........',
    '........kaaaaaaaaaaaaamk........',
    '.......kaaaaaryaaaaaaamgk.......',
    '.......kaaaaaaaaaaaryaagk.......',
    '......kkaaaaaaaaamaaaaagkkk.....',
    '.....kgggggggggggggggggggggk....',
    '.....kggrygggggggggggggggggk....',
    '.....kgggggggggggggggggryggk....',
    '.....kgggggggggggggggggggggk....',
    '.....kgggggggggggggggggggggk....',
  ] },
  "천공 대장군": { pal: {"a": "#c0d0dc", "y": "#ffcd75", "u": "#3b5dc9", "r": "#e43b44", "w": "#ffffff", "s": "#9aa8c0", "e": "#73eff7", "g": "#7a8aa8"}, rows: [
    '...............krkkrrrk....ksk..',
    '.......k.......krrrrkk..k.kwwk..',
    '......kwk.....kkrkkk...kwkkwwk..',
    '.......kwk...kaaragk..kwkkwwwwk.',
    '.......kwwk.kaaaraagkkwwk.kkskk.',
    '........kwkkaaaaaaaagkwk.kyyyyyk',
    '.........k.kagagggaggkk...kkskk.',
    '...........kgkekkkekgk.....ksk..',
    '...........kgkkkkkkkgk.....ksk..',
    '.........kkkaaaaaaaagkkk...ksk..',
    '........kaaauaaaaaaauaagk..ksk..',
    '.......kaaaaauaaaaauaaaagk.ksk..',
    '.......kaaaaaaaayaaaaaaagk.ksk..',
    '.......kgaaaaaaayaaaaaaagk.ksk..',
    '........kaaaaaaayaaaaaagk..ksk..',
    '........kuuaaaaayaaaaauk...ksk..',
    '........kuuaaaaayaaaaauk...ksk..',
    '.......kuuuaaaaayaaaaauk...ksk..',
    '.......kuuuaaaaayaaaaauuk..ksk..',
    '.......kuuuaaaaayaaaaauuk..ksk..',
    '.......kuuuyyyyyyyyyyyuuk..ksk..',
    '.......kuuuyyyyyyyyyyyuuk..ksk..',
    '......kuuuuaaaaaaaaaaauuk..ksk..',
    '......kuuuuaaaaaaaaaaauuuk.ksk..',
    '......kuuuuaaaaaaaaaaauuuk.ksk..',
    '......kuuuuuaaauuuaaauuuuk.ksk..',
    '......kuuuuuaaauuuaaauuuuk.ksk..',
    '.....kuuuuuuaaauuuaaauuuuk.ksk..',
    '.....kuuuuuuaaauuuaaauuuuukksk..',
    '.....kuuuuuyyyyyuyyyyyuuuukksk..',
    '......kkkkkyyyyykyyyyykkkk.ksk..',
    '..........kyyyyykyyyyyk....ksk..',
  ] },
  "창조신의 그림자": { pal: {"w": "#fffbea", "y": "#ffd86b", "v": "#3b1d3f", "q": "#b25df0", "r": "#ff4d4d", "e": "#ffffff"}, rows: [
    '.............k..k..k............',
    '............kykkykkrk...........',
    '..........k..kkkkkkkk.k.........',
    '........kkyk.kwwvvvvvkrkk.......',
    '.......kykk.kwwwvvvvvkkkrk......',
    '........k..kwwwwvvvvvk..k.......',
    '......k....kwwwwvvvvvk....k.....',
    '.....kyk...kwwywvvrvvk...krk....',
    '......k....kwwwwvvvvvk....k.....',
    '.....kyk...kwwwwvvvvvk...krk....',
    '......k...kwwwwwvvvvvk....k.....',
    '...kkkykkkwwwwwwvvvvvkkkkkrkkk..',
    '.kkwwwwwwwywwwwwvvvvvvqvvvvvvvkk',
    'kwwwwwwwwwwwwwwwvvvvvvvvvvvvvvvv',
    'kwwwwwwwwwwwwwwwvvvvvvvvvvvvvvvv',
    'kwwwwwwwwwywwwwwvvvvvvqvvvvvvvvv',
    'kwwwkkkkkwwwwwwwvvvvvvvkkkkkkvvv',
    'kwwwk..kwwwwwwweeevvvvvk....kvvv',
    'kwwwk..kwwywwweeeeevvvqvk...kvvv',
    'kwwwk..kwwwwwweeeeevvvvvk...kvvv',
    'kwwwk.kwwwwwwweeeeevvvvvk...kvvv',
    'kwwwk.kwwwywwwweeevvvvqvvk..kvvv',
    'kwwwk.kwwwwwwwwwvvvvvvvvvk..kvvv',
    '.kkk.kwwwwwwwwwwvvvvvvvvvk...kkk',
    '.....kwwwwywwwwwvvvvvvqvvvk.....',
    '.....kwwwwwwwwwwvvvvvvvvvvk.....',
    '....kwwwwwwwwwwwvvvvvvvvvvk.....',
    '....kwwwwwywwwwwvvvvvvqvvvvk....',
    '....kwwwwwwwwwwwvvvvvvvvvvvk....',
    '...kwwwwwwwwwwwwvvvvvvvvvvvk....',
    '...kwwwwwwywwwwwvvvvvvqvvvvvk...',
    '....kkkkkkkkkkkkkkkkkkkkkkkk....',
  ] },
};
// 분노: 눈이 붉게 · 최종 보스 2페이즈: 빛과 어둠이 붉게 물들어요
const BOSS_VARIANT = {
  rage: { e: '#ff3a3a' },
  p2: { w: '#ff4d4d', y: '#ffe14d', v: '#1a0a12', q: '#ff4d4d', r: '#ffe14d', e: '#ff0000' },
};
const _bossCache = new Map();
function bossSprite(name, variant = 'n') {
  const art = BOSS_ART[name];
  if (!art) return null;
  const key = name + '|' + variant;
  if (!_bossCache.has(key)) {
    const pal = Object.assign({ k: '#1a1c2c' }, art.pal, variant === 'n' ? {} : BOSS_VARIANT[variant]);
    // 원래 눈 색이 없는 그림은 분노 때 'e' 대신 그대로
    _bossCache.set(key, makeSprite(art.rows, pal));
  }
  return _bossCache.get(key);
}

// =====================================================================
//  v0.20: 넓어진 마을 (하늘은 고정, 거리는 화면을 따라 움직여요)
// =====================================================================
let _townSky = null, _townStreet = null;
function getTownSky(W, H, GROUND) {
  if (_townSky) return _townSky;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const sky = ['#ffb38a', '#ffd3a0', '#fff0c8'];
  [[0, 45], [45, 85], [85, GROUND]].forEach(([a, b], i) => { g.fillStyle = sky[i]; g.fillRect(0, a, W, b - a); });
  g.fillStyle = '#fff6d8';
  for (let y = -12; y <= 12; y++) { const w = Math.floor(Math.sqrt(144 - y * y)); g.fillRect(60 - w, 40 + y, w * 2, 1); }
  g.fillStyle = '#c89a7a';
  for (let x = 0; x < W; x += 4) { const h = 40 + Math.sin(x * 0.03) * 10; g.fillRect(x, (GROUND - h) | 0, 4, Math.ceil(h)); }
  _townSky = cv; return cv;
}
function getTownStreet(TW, H, GROUND) {
  if (_townStreet) return _townStreet;
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = H;
  const g = cv.getContext('2d');
  const rnd = mulberry32(778);
  function house(x, w, roof, h = 44) {
    const top = GROUND - h;
    g.fillStyle = '#e8d0a8'; g.fillRect(x, top, w, h);
    g.fillStyle = '#b89878'; g.fillRect(x, top, w, 2);
    g.fillStyle = roof;
    for (let i = 0; i < 16; i++) g.fillRect(x - 4 + i, top - i, w + 8 - i * 2, 1);
    g.fillStyle = '#5a3a1e'; g.fillRect(x + (w >> 1) - 5, GROUND - 16, 10, 16);
    g.fillStyle = '#ffe08a'; g.fillRect(x + 5, top + 10, 8, 8); g.fillRect(x + w - 13, top + 10, 8, 8);
    g.fillStyle = '#1a1c2c'; g.fillRect(x + 8, top + 10, 2, 8); g.fillRect(x + w - 10, top + 10, 2, 8);
  }
  // 왼쪽: 집 · 상점 노점 · 대장간 · 마법부여사의 집
  house(0, 30, '#b13e53', 38);
  const sx = 38;
  g.fillStyle = '#6b4422'; g.fillRect(sx, GROUND - 40, 3, 40); g.fillRect(sx + 41, GROUND - 40, 3, 40);
  for (let i = 0; i < 11; i++) { g.fillStyle = i % 2 ? '#f4f4f4' : '#b13e53'; g.fillRect(sx - 4 + i * 4, GROUND - 46, 4, 8); }
  g.fillStyle = '#8b5a2b'; g.fillRect(sx, GROUND - 14, 44, 14);
  g.fillStyle = '#5a3a1e'; g.fillRect(sx, GROUND - 14, 44, 2);
  g.fillStyle = '#e43b44'; g.fillRect(sx + 6, GROUND - 18, 4, 4);
  g.fillStyle = '#41a6f6'; g.fillRect(sx + 32, GROUND - 18, 4, 4);
  const bx = 120;
  g.fillStyle = '#566c86'; g.fillRect(bx - 4, GROUND - 38, 44, 38);
  g.fillStyle = '#333c57'; g.fillRect(bx - 6, GROUND - 42, 48, 4);
  g.fillStyle = '#ff7a2a'; g.fillRect(bx + 24, GROUND - 20, 12, 10);
  g.fillStyle = '#ffcd75'; g.fillRect(bx + 27, GROUND - 17, 6, 5);
  g.fillStyle = '#29366f'; g.fillRect(bx + 4, GROUND - 10, 14, 4); g.fillRect(bx + 8, GROUND - 6, 6, 6);
  house(188, 48, '#8a4fa0');
  g.fillStyle = '#ffe14d'; g.fillRect(210, GROUND - 52, 4, 4); g.fillRect(209, GROUND - 51, 6, 2);   // 별 간판
  // 가운데: 훈련장 · 성기사 천막 · 박물관
  for (const dx of [258, 314]) {
    g.fillStyle = '#6b4422'; g.fillRect(dx + 4, GROUND - 26, 2, 26);
    g.fillStyle = '#d8b878'; g.fillRect(dx, GROUND - 26, 10, 12); g.fillRect(dx + 1, GROUND - 32, 8, 6);
    g.fillStyle = '#b13e53'; g.fillRect(dx + 3, GROUND - 22, 4, 4);
  }
  const tx = 336;
  g.fillStyle = '#f4f4f4';
  for (let i = 0; i < 22; i++) g.fillRect(tx + 22 - i, GROUND - 40 + i * 1.8, i * 2, 2);
  g.fillStyle = '#c0d0dc'; g.fillRect(tx, GROUND - 2, 44, 2);
  g.fillStyle = '#ffd86b'; g.fillRect(tx + 21, GROUND - 30, 2, 14); g.fillRect(tx + 16, GROUND - 25, 12, 2);
  g.fillStyle = '#6b4422'; g.fillRect(tx + 21, GROUND - 52, 1, 12); g.fillStyle = '#3b5dc9'; g.fillRect(tx + 22, GROUND - 52, 8, 5);
  const mx = 396;   // 박물관
  g.fillStyle = '#e8e6d0'; g.fillRect(mx, GROUND - 50, 80, 50);
  g.fillStyle = '#c8c0a8'; g.fillRect(mx - 4, GROUND - 4, 88, 4); g.fillRect(mx - 2, GROUND - 8, 84, 4);
  for (let i = 0; i < 5; i++) { g.fillStyle = '#f4f4f0'; g.fillRect(mx + 6 + i * 16, GROUND - 46, 6, 38); g.fillStyle = '#c8c0a8'; g.fillRect(mx + 10 + i * 16, GROUND - 46, 2, 38); }
  g.fillStyle = '#c8a878';
  for (let i = 0; i < 14; i++) g.fillRect(mx - 4 + i * 3, GROUND - 52 - i, 88 - i * 6, 1);
  g.fillStyle = '#8b5a2b'; g.fillRect(mx + 30, GROUND - 60, 20, 5); g.fillStyle = '#ffd86b'; g.fillRect(mx + 32, GROUND - 59, 16, 3);
  g.fillStyle = '#5a3a1e'; g.fillRect(mx + 34, GROUND - 26, 12, 18);
  // 오른쪽: 차원의 틈 · 집
  // v0.21: 비전술사의 천막 (보랏빛 천막 + 수정 구슬)
  const ax = 488;
  g.fillStyle = '#3b1d3f';
  for (let i = 0; i < 20; i++) g.fillRect(ax + 26 - i * 1.2, GROUND - 44 + i * 2.2, i * 2.4, 3);
  g.fillStyle = '#5d275d'; g.fillRect(ax + 25, GROUND - 44, 2, 44);
  g.fillStyle = '#ffe14d'; g.fillRect(ax + 10, GROUND - 28, 2, 2); g.fillRect(ax + 38, GROUND - 22, 2, 2); g.fillRect(ax + 18, GROUND - 14, 2, 2);
  g.fillStyle = '#6b4422'; g.fillRect(ax + 44, GROUND - 12, 12, 12);
  g.fillStyle = '#b25df0'; g.fillRect(ax + 46, GROUND - 20, 8, 8); g.fillStyle = '#ffd3ff'; g.fillRect(ax + 47, GROUND - 19, 3, 3);
  const rx = 600;
  for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; g.fillStyle = a % 2 ? '#3ff0e0' : '#3b5dc9'; g.fillRect(rx + Math.cos(t) * 14, GROUND - 28 + Math.sin(t) * 24, 2, 2); }
  // v0.24: 허수아비 훈련장 (울타리)
  g.fillStyle = '#8b5a2b'; for (const fx of [630, 690]) { g.fillRect(fx, GROUND - 14, 3, 14); } g.fillRect(630, GROUND - 11, 63, 2); g.fillRect(630, GROUND - 6, 63, 2);
  // 땅
  g.fillStyle = '#b89a6a'; g.fillRect(0, GROUND, TW, 5);
  g.fillStyle = '#8a6a4a'; g.fillRect(0, GROUND + 5, TW, 2);
  g.fillStyle = '#6a4a32'; g.fillRect(0, GROUND + 7, TW, H - GROUND - 7);
  for (let i = 0; i < 140; i++) { g.fillStyle = rnd() < 0.5 ? '#8a6a4a' : '#b89a6a'; g.fillRect((rnd() * TW) | 0, GROUND + 9 + ((rnd() * (H - GROUND - 10)) | 0), 3, 1); }
  // 가로등
  for (const lx of [100, 250, 384, 560, 640]) {
    g.fillStyle = '#1a1c2c'; g.fillRect(lx, GROUND - 34, 2, 34);
    g.fillStyle = '#ffe08a'; g.fillRect(lx - 2, GROUND - 38, 6, 5);
  }
  _townStreet = cv; return cv;
}
