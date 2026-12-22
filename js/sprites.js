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
  // v0.39 여성 NPC (미소녀): y 머리카락 · g/G 드레스 · s 피부 · e 눈 (ov로 색 지정)
  npcf: [
    '.....krrrrk.....',
    '....krrrrrrk....',
    '...krrrrrrrrk...',
    '...kyyyyyyyyk...',
    '..kyyssssssyyk..',
    '..kyseesseesyk..',
    '..kysossssoyk...',
    '...kyssssssyk...',
    '....kwwwwwwk....',
    '...kyggggggyk...',
    '...kyggggggyk...',
    '....kggbbggk....',
    '..kggggggggggk..',
    '..kwwwwwwwwwwk..',
    '....kbk..kbk....',
    '....kkk..kkk....',
  ],
  // v0.39 크리스마스 산타 (r 빨강 · w 흰색 · b 검정 · ov로 색 지정)
  santa: [
    '................',
    '.....krrk.......',
    '....krrrrwk.....',
    '...kwwwwwwwk....',
    '...kssssssk.....',
    '...ksesessk.....',
    '...kssssssk.....',
    '...kwwwwwwk.....',
    '....kwwwwk......',
    '...krrrrrrk.....',
    '...krbbbbrk.....',
    '...krrrrrrk.....',
    '...krrrrrrk.....',
    '....krrrrk......',
    '...kbk..kbk.....',
    '...kkk..kkk.....',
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

// v0.39 상인 미소녀 — 이미지 스프라이트 (레퍼런스 기반, 배경 제거·색 정리한 30x38 도트)
const SHOP_IMG = new Image();
SHOP_IMG.src = 'data:image/png;base64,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';
const NPC_IMAGES = { shop: SHOP_IMG };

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
// v0.39 여성: 얼굴·장비 정렬은 그대로, 하체를 치마로 (머리 길게 고르면 미소녀 느낌)
const HERO_BASE_F = [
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
  '...kttttttttk...',
  '..kTTTTTTTTTTk..',
  '....kok..kok....',
];
const HERO_WALK_LEGS_F = '...kok....kok...';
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
  const key = ['helmet', 'armor', 'gloves', 'boots'].map(k => eq[k] ? eq[k].tier + ':' + eq[k].rarity : '-').join('|') + (walking ? 'w' : '') + (rb ? '~' + (Math.floor(performance.now() / 120) % 12) : '') + '#' + [L.sex, L.hs, L.hc, L.sc, L.ec, L.cc].join(',');
  if (_heroCache.has(key)) return _heroCache.get(key);
  if (_heroCache.size > 600) _heroCache.clear();
  const pal = Object.assign({}, HERO_COLORS, lookPalette(L));
  if (eq.gloves) pal.n = MATERIALS[eq.gloves.tier].m;
  if (eq.boots) { pal.o = MATERIALS[eq.boots.tier].M; pal.q = MATERIALS[eq.boots.tier].m; }
  const rows = (L.sex ? HERO_BASE_F : HERO_BASE).slice();
  if (walking) {
    if (L.sex) { rows[15] = HERO_WALK_LEGS_F; }
    else { rows[14] = HERO_WALK_LEGS[0]; rows[15] = HERO_WALK_LEGS[1]; }
  }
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
