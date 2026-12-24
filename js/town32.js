// ===================== 새 마을 · NPC (v0.42) =====================
// ---------- NPC (32칸) ----------
const _npcCv = new Map();
const NPC_LOOK = {
  smith:   { hair: '#6b3a1e', skin: '#e8a878', eye: '#3a2a1a', top: '#c8b090', pants: '#4a3a30', boots: '#3a2a22' },
  enchant: { hair: '#c86af0', skin: '#ffdcc4', eye: '#8a2be2', top: '#6a2c9a', pants: '#3b1d5a', boots: '#3b1d3f', f: 1, hs: 2 },
  trainer: { hair: '#2a2430', skin: '#d08a5a', eye: '#7a2020', top: '#5a7ab8', pants: '#3a4460', boots: '#2a2a38', hs: 1 },
  paladin: { hair: '#f0d070', skin: '#ffd8b0', eye: '#2f6cc8', top: '#e8edf8', pants: '#8a98b8', boots: '#6a7898' },
  museum:  { hair: '#d8d4d0', skin: '#ffcfa4', eye: '#4a3a20', top: '#8a5a34', pants: '#4a3426', boots: '#2e2018' },
  arcane:  { hair: '#e8e4ff', skin: '#c8b4e8', eye: '#ff6ae6', top: '#2a3a80', pants: '#1c2450', boots: '#141830', f: 1, hs: 2 },
  tower:   { hair: '#1c4a5a', skin: '#ffe0c8', eye: '#12b0a0', top: '#1f8a90', pants: '#1c4a68', boots: '#16324a' },
  santa:   { hair: '#ffffff', skin: '#ffc8a4', eye: '#2a4a8a', top: '#d0303a', pants: '#a82430', boots: '#22202a' },
};
function npcHD(key) {
  if (_npcCv.has(key)) return _npcCv.get(key);
  const N = NPC_LOOK[key]; if (!N) return null;
  const d = new Dots(), C = cloth5(N.top), P = cloth5(N.pants), B = cloth5(N.boots), sk = N.skin, f = !!N.f, robe = ['enchant', 'arcane', 'tower'].includes(key), wide = key === 'santa' || key === 'smith';
  const G = { a: '#fff4b0', b: '#ffd23f', y: '#f0a01e', Y: '#b8621b', O: '#6e3318' };
  const L = { hair: N.hair, skin: sk, eye: N.eye, hs: N.hs | 0 };
  const cen = (y, rows, pal) => d.half(y, rows, pal, HD_SH);
  if (key === 'paladin') for (let y = 17; y < 31; y++) { const w = 8 + Math.floor((y - 17) / 3); for (let x = -w; x < w; x++) d.at(x, y, (x + 30) % 5 === 0 ? '#1a4a9a' : x < 0 ? '#3a7ae0' : '#2a5cb8'); }
  if (key === 'santa') { d.rows(-19, 14, ['...www...', '..wlllm..', '.wllllmm.', 'wllllllmm', 'wlllllmmM', 'wllllmmmM', 'lllllmmmM', 'lllmmmmMM', 'lmmmmmmMM', '.mmmmMMM.'], cloth5('#b8763a')); d.rows(-18, 12, ['.g.', 'grg'], { g: '#5ad15a', r: '#ff5a5a' }); d.rows(-14, 10, ['bb', 'by', 'yy'], { b: '#ffe14d', y: '#e0941c' }); }
  hdBackHair(d, L);
  // 다리·신발
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const pal = j < 2 ? P : B, r = j < 2 ? '.lmM' : ['wlmM', 'lmmM', 'lmMM', 'MMDD'][j - 2]; for (let i = 0; i < 4; i++) if (r[i] !== '.') d.at(s < 0 ? -5 + i : 4 - i, 24 + j, pal[s < 0 ? r[i] : HD_SH[r[i]]]); }
  for (let j = 24; j < 30; j++) { d.at(-1, j, HD_INK); d.at(0, j, HD_INK); }
  cen(16, wide ? ['wlllllm', 'wllllmm', 'llllmmm', 'llmmmmm', 'lmmmmmM', 'lmmmmMM', 'DDDDDDD', 'mMMMMMM'] : HD_BODY.chest, C);
  const ax = wide ? 1 : 0;
  for (const s of [-1, 1]) for (let j = 0; j < 8; j++) { for (let i = 0; i < 3; i++) { const c = 'lmM'[i], x = s < 0 ? -10 - ax + i : 9 + ax - i, bare = key === 'smith' ? j > 1 : key === 'trainer' ? j > 0 : j > 5; d.at(x, 17 + j, bare ? (i === 2 ? lit(sk, -0.16) : sk) : C[s < 0 ? c : HD_SH[c]]); } d.at(s < 0 ? -7 - ax : 6 + ax, 17 + j, HD_INK); }
  if (robe) for (let y = 21; y < 30; y++) { const w = 6 + Math.floor((y - 20) * 0.45); for (let x = -w; x < w; x++) d.at(x, y, y === 29 ? C.w : (x + 20) % 5 === 0 ? C.D : x < -2 ? C.l : x < 3 ? C.m : C.M); }
  if (key === 'smith') { const A = cloth5('#7a4a2a'); for (let y = 18; y < 28; y++) { const w = y < 21 ? 4 : 6; for (let x = -w; x < w; x++) d.at(x, y, y === 18 || y === 22 ? A.w : x < -2 ? A.l : x < 3 ? A.m : A.M); } d.box(-2, 24, 4, 2, A.D); d.at(-4, 17, A.M); d.at(3, 17, A.M); d.box(-10 - ax, 21, 3, 2, '#5a4030'); d.box(8 + ax, 21, 3, 2, '#5a4030'); }
  if (key === 'enchant') { cen(16, ['..aaab', '...bby', '....yY'], G); d.box(-6, 22, 12, 1, G.b); d.box(-1, 22, 2, 2, '#7ff7ff'); for (const [x, y] of [[-6, 26], [3, 25], [-2, 27], [6, 28]]) d.at(x, y, '#ffe88a'); }
  if (key === 'trainer') { const M = cloth5('#8a98b0'); cen(16, ['wllllm', 'wllmmm', 'lmmMMM'], M); d.rows(-13, 15, ['.wll.', 'wlllm', 'lmmmM', '.MMD.'], M); d.rows(8, 15, ['.llm.', 'llmmM', 'mMMMD', '.MDD.'], M); d.box(-6, 21, 12, 2, '#c03a3a'); d.box(-6, 21, 12, 1, '#e85a50'); }
  if (key === 'paladin') { const M = cloth5('#c8d4ea'); cen(16, ['wwllll', 'wlllll', 'wllmmm', 'llmmmm', 'lmmmMM', 'mmMMMM'], M); d.rows(-13, 15, ['.wwl.', 'wwllm', 'lmmmM', 'abbyY'].map(r => r), Object.assign({}, M, G)); d.rows(8, 15, ['.llm.', 'wllmM', 'mmMMD', 'abbyY'], Object.assign({}, M, G)); d.box(-6, 22, 12, 1, G.b); d.rows(-2, 17, ['.ab.', 'abby', 'bbyY', '.yY.'], G); }
  if (key === 'museum') { d.box(-1, 17, 2, 6, '#f4f0e4'); d.box(-1, 18, 2, 1, '#c0392b'); d.at(-2, 17, '#c0392b'); d.at(1, 17, '#a02a20'); for (let y = 18; y < 23; y += 2) d.at(1, y, G.b); d.at(3, 19, G.b); d.at(4, 20, G.b); d.at(5, 20, G.y); }
  if (key === 'arcane') { d.box(-6, 22, 12, 1, '#7f6cf0'); for (const [x, y] of [[-4, 25], [2, 27], [5, 24], [-7, 28], [0, 18], [-3, 20]]) { d.at(x, y, '#c8bcff'); } }
  if (key === 'tower') { d.box(-1, 17, 2, 12, '#7ff7e8'); d.box(-6, 22, 12, 1, G.b); d.box(-2, 21, 4, 3, G.y); d.box(-1, 22, 2, 1, '#ffffff'); }
  if (key === 'santa') { d.box(-1, 16, 2, 7, '#ffffff'); d.box(-7, 21, 14, 2, '#22202a'); d.box(-2, 21, 4, 2, G.b); d.box(-1, 21, 2, 2, G.Y); d.box(-11, 23, 3, 1, '#ffffff'); d.box(8, 23, 3, 1, '#ffffff'); }
  for (let x = -5; x < 5; x++) d.at(x, 16, HD_INK);
  hdHead(d, L, key === 'santa', f);
  // 머리 장식
  if (key === 'smith') { const H = cloth5(N.hair); for (let y = 12; y < 20; y++) { const w = [6, 7, 7, 6, 6, 5, 4, 2][y - 12]; for (let x = -w; x < w; x++) if (!(y === 12 && x > -4 && x < 5)) d.at(x + 1, y, (x + y) % 4 === 0 ? H.M : x < 0 ? H.l : H.m); } d.box(0, 13, 3, 1, '#7a3a2a'); d.rows(-8, 1, ['wwllllllmmmmMMMM', 'MMMMMMMMMMMMMMMM'], cloth5('#5a6a80')); d.rows(-5, 0, ['.kkk..kkk.', 'kggkkkkggk', '.kkk..kkk.'].map(r => r), { k: '#2a2430', g: '#ffb84a' }); }
  if (key === 'enchant') { const H = cloth5('#7a34b4'); [[2, 11], [1, 9], [0, 7], [-1, 6], [-2, 5], [-3, 5], [-4, 4], [-5, 3], [-6, 3], [-7, 2], [-8, 2]].forEach(([y, w], i) => { const o = i > 5 ? (i - 5) : 0; for (let x = -w; x < w; x++) d.at(x + o, y + 1, x < -w / 3 ? H.l : x < w / 3 ? H.m : H.M); }); d.box(-7, 1, 14, 1, G.b); d.rows(-1, -2, ['.a.', 'abb', '.b.'], G); for (let x = -11; x < 11; x++) d.at(x, 4, H.D); d.box(-11, 3, 22, 1, H.l); }
  if (key === 'trainer') { d.box(-8, 5, 16, 2, '#d03a3a'); d.box(-8, 5, 8, 1, '#ff6a5a'); d.rows(-13, 5, ['.rrrr', 'rrRR.', 'rR...', 'R....'], { r: '#e84a44', R: '#a02a30' }); d.at(5, 9, '#a04a3a'); d.at(6, 10, '#a04a3a'); d.at(6, 11, '#a04a3a'); d.box(-3, 8, 4, 1, '#2a2430'); d.box(2, 8, 4, 1, '#2a2430'); }
  if (key === 'museum') { const H = cloth5('#7a5230'); [[-3, 5], [-2, 6], [-1, 6], [0, 7], [1, 7]].forEach(([y, w]) => { for (let x = -w; x < w; x++) d.at(x, y, x < -2 ? H.l : x < 3 ? H.m : H.M); }); d.box(-7, 2, 14, 2, '#c0392b'); for (let x = -11; x < 11; x++) { d.at(x, 4, H.l); d.at(x, 5, H.D); } d.box(-3, 13, 4, 1, '#f4f4f4'); d.box(1, 13, 5, 1, '#f4f4f4'); d.at(-4, 14, '#f4f4f4'); d.at(6, 14, '#d8d4d0'); for (const [x, y] of [[2, 8], [3, 8], [4, 8], [1, 9], [5, 9], [1, 10], [5, 10], [1, 11], [5, 11], [2, 12], [3, 13], [4, 13], [6, 12], [7, 13]]) d.at(x, y, G.b); }
  if (key === 'arcane') { const H = cloth5('#2c3f94'); for (let y = -2; y < 15; y++) { const w = [5, 7, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 7][y + 2]; for (let x = -w; x < w; x++) { const inn = y > 5 && x > -6 && x < 7; if (!inn) d.at(x, y, x < -3 ? H.l : x < 4 ? H.m : H.M); } } d.box(-6, 6, 13, 1, '#7f6cf0'); d.rows(-1, 1, ['.w.', 'wcw', '.w.'], { w: '#c8bcff', c: '#ff9ae8' }); }
  if (key === 'tower') { const H = cloth5('#1fa0a0'); for (let y = -1; y < 5; y++) { const w = [6, 7, 8, 8, 9, 9][y + 1]; for (let x = -w; x < w; x++) d.at(x, y, x < -3 ? H.l : x < 4 ? H.m : H.M); } d.box(-9, 4, 18, 1, G.b); d.rows(-2, 0, ['.ab.', 'awwy', 'bwky', '.yY.'], Object.assign({ w: '#ffffff', k: HD_INK }, G)); }
  if (key === 'santa') { const H = cloth5('#d0303a'); [[-6, 1, 7], [-5, 3, 6], [-4, 4, 4], [-3, 5, 2], [-2, 6, 1], [-1, 7, 0], [0, 7, 0], [1, 8, 0]].forEach(([y, w, o]) => { for (let x = -w; x < w; x++) d.at(x + o, y, x < -1 ? H.l : x < 3 ? H.m : H.M); }); d.box(-9, 2, 18, 3, '#ffffff'); d.box(-9, 4, 18, 1, '#c8d4e8'); d.rows(8, -5, ['.ww.', 'wwwl', 'wwll', '.ll.'], { w: '#ffffff', l: '#c8d4e8' }); for (let y = 12; y < 22; y++) { const w = [6, 8, 8, 8, 7, 7, 6, 5, 3, 2][y - 12]; for (let x = -w; x < w; x++) if (!(y === 12 && x > -3 && x < 4)) d.at(x + 1, y, (x * 3 + y) % 7 === 0 ? '#c8d4e8' : x < 4 ? '#ffffff' : '#dfe8f4'); } d.box(0, 13, 3, 1, '#c84a4a'); d.at(1, 11, '#ff8a7a'); d.at(2, 11, '#ff8a7a'); }
  // 손에 든 것
  if (key === 'smith') { d.box(12, 14, 2, 14, '#8a5a30'); d.at(12, 14, '#b8824a'); d.rows(9, 10, ['wllllmmM', 'llmmmmMM', 'lmmmmMMD', 'mMMMMMDD'], cloth5('#8a98b0')); }
  if (key === 'enchant') { d.box(11, 6, 2, 24, '#7a4a8a'); d.rows(9, 1, ['.aab..', 'aCccb.', 'bcccy.', 'bccCy.', '.byY..'], Object.assign({ C: '#ffffff', c: '#7ff7ff' }, G)); }
  if (key === 'trainer') { d.box(12, 4, 2, 26, '#9a6a3a'); d.rows(11, -2, ['.ww.', '.wl.', 'wllm', 'wllm', 'wlmm', '.lm.'], cloth5('#a8b8cc')); }
  if (key === 'paladin') { d.rows(8, 17, ['abbbyy', 'bwllmY', 'bwbylY', 'bbbyyY', 'bllymY', '.blmY.', '..yY..'], Object.assign(cloth5('#5a9af0'), G)); }
  if (key === 'museum') { d.rows(8, 21, ['wwwlll', 'wkkkkl', 'wwwlll', 'wkkkll', 'mmmmmm'], { w: '#fffbe8', l: '#e8dcb8', k: '#a89878', m: '#8a3a2a' }); }
  if (key === 'arcane') { d.rows(7, 17, ['.wcc.', 'wcccp', 'cccpP', 'ccpPP', '.pPP.', 'yyyyY'], { w: '#ffffff', c: '#f0a8ff', p: '#c050f0', P: '#6a20a8', y: G.b, Y: G.Y }); }
  if (key === 'tower') { d.box(11, 7, 2, 23, '#b8862a'); d.rows(8, -1, ['..abb...', '.awwwby.', 'awwkwwbY', 'bwwkkwyY', 'bwwwwwyY', '.bwwwyY.', '..yyY...'], Object.assign({ w: '#e8fffc', k: HD_INK }, G)); }
  d.outline(); const cv = d.canvas(); cv.hd32 = true; _npcCv.set(key, cv); return cv;
}
// 마을·우리·스토리에서 같이 쓰는 NPC 그림
function npcSpriteOf(s) { return (!isRetro() && s && npcHD(s.key)) || getSprite((s && s.spr) || 'npc', (s && s.ov) || {}); }

// 구출이 늘 때마다 마을 사람이 하나씩 돌아와서 거리를 걸어 다녀요
Object.assign(NPC_LOOK, { vil1: { hair: '#8a5a2a', skin: '#ffd8b8', eye: '#3a2a1a', top: '#5a9a6a', pants: '#5a4434', boots: '#3a2a22' }, vil2: { hair: '#e8b050', skin: '#ffe0c8', eye: '#2a6aa8', top: '#e87a8a', pants: '#a84a6a', boots: '#5a3430', f: 1, hs: 1 }, vil3: { hair: '#3a3040', skin: '#c88a5a', eye: '#2a1a10', top: '#d8a040', pants: '#3a4a6a', boots: '#2a2430' }, vil4: { hair: '#b84a3a', skin: '#ffd8c0', eye: '#3a7a3a', top: '#7a8ae0', pants: '#4a4a8a', boots: '#3a2a3a', f: 1, hs: 2 }, vil5: { hair: '#c8c8d0', skin: '#f0c8a0', eye: '#4a4a5a', top: '#8a6a9a', pants: '#4a3a4a', boots: '#2a2228' } });
function drawVillagers(op, on, G) {
  const n = ['smith', 'enchant', 'trainer', 'paladin', 'museum'].filter(k => op.includes(k)).length; ctx.save();
  for (let i = 0; i < n; i++) { const a = 60 + i * 118, len = 90 + i * 9, sp = 9 + i * 1.7, per = len * 2 / sp + 8, t = (T + i * 13.7) % per, w = len / sp; let x, f, mv = true; if (t < w) { x = a + t * sp; f = 1; } else if (t < w + 4) { x = a + len; f = 1; mv = false; } else if (t < w * 2 + 4) { x = a + len - (t - w - 4) * sp; f = -1; } else { x = a; f = -1; mv = false; } if (!on(x)) continue; const im = npcHD('vil' + (i + 1)), b = mv ? Math.floor(T * 6 + i) % 2 : 0, k = 0.55; ctx.save(); ctx.translate(Math.round(x), G - 1 - b); if (f < 0) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, -HD_X * k, -(HD_Y + 30) * k, im.width * k, im.height * k); ctx.restore(); }
  ctx.restore();
}

// ---------- 건물 ----------
const _town32 = new Map();
// v0.45: 구출하기 전 건물은 폐허예요. open = 문을 연 곳 이름들 (null이면 전부)
const townOpen = () => { if (!S || !S.inv) return null; if (RB) return RB.done ? RB.base.concat(RB.q[RB.i]) : RB.base; const o = townSpots().map(s => s.key); return o; };
function town32(TW, H, G, open = null) {
  const KEY = TW + ':' + (open ? ['smith', 'enchant', 'trainer', 'paladin', 'museum', 'arcane', 'tower'].map(k => (open.includes(k) ? 1 : 0)).join('') : 'all');
  if (_town32.has(KEY)) return _town32.get(KEY);
  const main = mkCanvas(TW, H), cv = main; let g = cv.getContext('2d'); const R = mulberry32(4242), ink = '#241c2c';
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const pal = c => ({ w: lit(c, 0.45), l: lit(c, 0.2), m: c, M: lit(c, -0.24), D: lit(c, -0.48) });
  const bricks = (x, y, w, h, c, bw = 8, bh = 4) => { const p = pal(c); box(x, y, w, h, p.M); for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) { const bx = x + i * bw + (j % 2 ? bw / 2 : 0), a = Math.max(x, bx), b = Math.min(x + w, bx + bw - 1), hh = Math.min(bh - 1, h - j * bh); if (b <= a) continue; const t = R(); box(a, y + j * bh, b - a, hh, t < 0.16 ? p.l : t < 0.3 ? mixHex(p.m, p.M, 0.5) : p.m); box(a, y + j * bh, b - a, 1, t < 0.3 ? p.w : p.l); } box(x + w - 3, y, 3, h, mixHex(p.M, p.D, 0.4)); };
  const plaster = (x, y, w, h, c) => { const p = pal(c); box(x, y, w, h, p.m); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i / w * 0.7 + (1 - j / h) * 0.25 > bayer(x + i, y + j) + 0.25) box(x + i, y + j, 1, 1, mixHex(p.m, p.M, 0.45)); };
  const wood = (x, y, w, h, c = '#7a4a2a') => { const p = pal(c); box(x, y, w, h, p.m); if (w > h) { box(x, y, w, 1, p.l); box(x, y + h - 1, w, 1, p.D); for (let i = 3; i < w - 3; i += 7) box(x + i, y + (h >> 1), 3, 1, p.M); } else { box(x, y, 1, h, p.l); box(x + w - 1, y, 1, h, p.D); for (let j = 3; j < h - 3; j += 7) box(x + (w >> 1), y + j, 1, 3, p.M); } };
  const roof = (cx, y, wTop, wBot, h, c) => { const p = pal(c); for (let j = 0; j < h; j++) { const w = wTop + (wBot - wTop) * j / (h - 1), x0 = Math.round(cx - w / 2), ww = Math.round(w), row = Math.floor(j / 4), k = j % 4; for (let i = 0; i < ww; i++) { const q = (i + x0 + (row % 2 ? 3 : 0)) % 6; box(x0 + i, y + j, 1, 1, k === 3 ? (q === 0 ? p.D : p.M) : q === 0 ? p.M : k === 0 ? (i < ww * 0.55 ? p.w : p.l) : i < ww * 0.4 ? p.l : i < ww * 0.75 ? p.m : mixHex(p.m, p.M, 0.6)); } } box(cx - wBot / 2 - 1, y + h, wBot + 2, 2, p.D); box(cx - wTop / 2, y - 2, wTop, 2, p.l); };
  const win = (x, y, w, h, on = '#ffd86b', fr = '#5a3a22') => { box(x - 1, y - 1, w + 2, h + 2, ink); box(x, y, w, h, on); box(x, y, w, h >> 1, lit(on, 0.35)); box(x + (w >> 1), y, 1, h, fr); box(x, y + (h >> 1), w, 1, fr); box(x - 2, y + h + 1, w + 4, 2, lit(fr, 0.25)); lights.push([x + w / 2, y + h / 2, Math.max(w, h)]); };
  const flowers = (x, y, w) => { box(x, y, w, 3, '#7a4a2a'); for (let i = 0; i < w; i++) { box(x + i, y - 2 - (i % 3 === 0 ? 1 : 0), 1, 2, i % 2 ? '#4a9a38' : '#2c6b2c'); if (i % 3 === 1) box(x + i, y - 3, 2, 2, ['#ff6a8a', '#ffe14d', '#ffffff'][(i / 3 | 0) % 3]); } };
  const door = (x, y, w, h, c = '#7a4a2a') => { box(x - 2, y - 2, w + 4, h + 2, '#4a3a3a'); box(x - 1, y - 3, w + 2, 1, '#6a5a58'); const p = pal(c); for (let i = 0; i < w; i++) box(x + i, y, 1, h, i % 4 === 3 ? p.D : i % 4 === 0 ? p.l : p.m); box(x, y + 3, w, 1, '#3a3a48'); box(x, y + h - 5, w, 1, '#3a3a48'); box(x + w - 3, y + (h >> 1), 2, 2, '#ffd23f'); };
  const sign = (x, y, c, art, ap) => { box(x + 6, y - 5, 1, 5, ink); box(x - 2, y - 6, 10, 1, '#3a3a48'); box(x - 1, y - 1, 15, 13, ink); box(x, y, 13, 11, c); box(x, y, 13, 1, lit(c, 0.4)); art.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') box(x + 2 + i, y + 2 + j, 1, 1, ap[r[i]]); }); };
  const barrel = (x, y = G) => { box(x, y - 13, 10, 13, ink); box(x + 1, y - 12, 8, 12, '#9a6234'); box(x + 1, y - 12, 2, 12, '#c08a50'); box(x + 7, y - 12, 2, 12, '#6b3f20'); box(x, y - 10, 10, 1, '#5a6478'); box(x, y - 4, 10, 1, '#5a6478'); box(x + 2, y - 13, 6, 1, '#c08a50'); };
  const crate = (x, y = G, s = 11) => { box(x, y - s, s, s, ink); box(x + 1, y - s + 1, s - 2, s - 2, '#b07a44'); box(x + 1, y - s + 1, s - 2, 1, '#d8a868'); for (let i = 1; i < s - 1; i++) box(x + i, y - s + i, 1, 1, '#7a4a26'); box(x + 1, y - 2, s - 2, 1, '#7a4a26'); };
  const bush = (x, w, h = 9) => { for (let i = 0; i < w; i++) { const t = Math.round(h * (0.6 + 0.4 * Math.sin((i + 0.5) / w * Math.PI)) - ((i * 7) % 3)); for (let j = 0; j < t; j++) box(x + i, G - j - 1, 1, 1, j === t - 1 ? '#8fd05a' : (i * 5 + j * 3) % 7 < 2 ? '#5aa83e' : j > t * 0.5 ? '#3f8a34' : '#2c6b2c'); } };
  const tree = (x, h) => { wood(x - 2, G - h * 0.55, 5, h * 0.55, '#6b4428'); for (const [ox, oy, r] of [[-8, 0.6, 10], [8, 0.58, 10], [0, 0.62, 12], [-5, 0.78, 10], [6, 0.76, 10], [0, 0.9, 9]]) { const cy = G - h * oy, cx = x + ox; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b < r * r - ((a * 3 + b * 5) & 3) * 3) { const v = (-a * 0.6 - b) / r; box(cx + a, cy + b, 1, 1, v > 0.55 ? '#a7dc62' : v > 0.05 ? ((a + b * 3) % 5 === 0 ? '#5aa83e' : '#6cbf48') : v > -0.5 ? '#3f8a34' : '#2a6630'); } } };
  const lights = [], smoke = [], lamps = [];
  // 건물 하나를 따로 그린 뒤, 아직 닫혀 있으면 무너진 모습으로 바꿔서 얹어요
  const build = (key, fn, x0, x1) => {
    if (!open || open.includes(key)) { fn(); return; }
    const nl = lights.length, ns = smoke.length, L = mkCanvas(TW, H), back = g; g = L.getContext('2d'); fn(); lights.length = nl; smoke.length = ns; g = back;
    if (key === 'arcane') { emptyLot(); return; }
    const lx = L.getContext('2d'), im = lx.getImageData(x0, 0, x1 - x0, H), D = im.data, w = x1 - x0, seed = x0 * 0.37; let top = H; for (let i = 3; i < D.length; i += 4) if (D[i]) { top = Math.floor(i / 4 / w); break; }
    const hgt = G - top, h1 = i => _h1(Math.floor(i) + seed);
    for (let x = 0; x < w; x++) { const cut = key === 'tower' ? 0 : top + hgt * (0.13 + 0.16 * h1(x / 9) + 0.05 * h1(x / 3 + 50)) + (Math.abs(x - w * 0.62) < 9 ? hgt * 0.2 : 0); for (let y = 0; y < H; y++) { const i = (y * w + x) * 4; if (!D[i + 3]) continue; if (y < cut) { D[i + 3] = 0; continue; } const r = D[i], q = D[i + 1], b = D[i + 2], l = r * 0.3 + q * 0.55 + b * 0.15, k = 0.62, dk = y < cut + 2 ? 0.45 : (h1((x >> 1) * 7 + (y >> 1) * 31) > 0.86 ? 0.68 : 0.86); D[i] = (l * k + r * (1 - k)) * dk; D[i + 1] = (l * k + q * (1 - k)) * dk; D[i + 2] = (l * k + b * (1 - k)) * dk + 8; } }
    lx.clearRect(0, 0, TW, H); lx.putImageData(im, x0, 0); g.drawImage(L, 0, 0); ruin(key, x0, x1, top + hgt * 0.4);
  };
  const plank = (x1, y1, x2, y2) => { const n = Math.abs(x2 - x1); for (let i = 0; i <= n; i++) { const y = Math.round(y1 + (y2 - y1) * i / n); box(x1 + i, y - 1, 1, 6, ink); box(x1 + i, y, 1, 4, i % 9 === 4 ? '#7a5230' : '#a87a4a'); box(x1 + i, y, 1, 1, '#d0a06a'); } for (const q of [2, n - 2]) box(x1 + q, Math.round(y1 + (y2 - y1) * q / n) + 1, 1, 1, '#e0e4ec'); };
  const web = (x, y, s) => { for (const a of [0.1, 0.55, 1, 1.45]) for (let r = 0; r < 15; r++) box(x + s * Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, '#c8ccd8'); for (const r of [6, 10, 14]) for (let a = 0.1; a < 1.45; a += 0.07) if (Math.floor(a * 14) % 6) box(x + s * Math.cos(a) * r * (1 - 0.08 * Math.sin(a * 14)), y + Math.sin(a) * r, 1, 1, '#aab0c0'); };
  const rubble = (x, n, c) => { for (let i = 0; i < n; i++) { const w = 4 + (i * 5) % 5, h = 3 + (i * 7) % 4, X = x + i * 5 - (i % 2) * 2; box(X, G - h, w, h, ink); box(X + 1, G - h + 1, w - 2, h - 1, c); box(X + 1, G - h + 1, w - 2, 1, lit(c, 0.3)); } };
  const vines = (x, y, n) => { for (let j = 0; j < n; j++) { const X = x + Math.round(Math.sin(j * 0.5) * 1.6); box(X, y + j, 1, 1, '#3a7030'); if (j % 4 === 1) box(X - 2, y + j, 2, 2, '#5a9a40'); if (j % 4 === 3) box(X + 1, y + j, 2, 2, '#4a8638'); } };
  const DOOR = { smith: [118, 158, 36], enchant: [213, 232, 24], trainer: [282, 304, 23], paladin: [349, 372, 26], museum: [424, 450, 32] };
  function ruin(key, x0, x1, yt) {
    if (key === 'tower') { const cx = 600; for (let y = -29; y < 28; y++) { const w = Math.floor(21 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(0, y) / 30, 2)))); for (let x = -w; x < w; x++) { const row = Math.floor((y + 40) / 7), bx = (x + 60 + (row % 2) * 6) % 12, k = (y + 42) % 7 === 0 || bx === 0; box(cx + x, G - 28 + y, 1, 1, k ? '#2c3444' : (y + 41) % 7 === 0 ? '#74809a' : _h1(row * 9 + Math.floor((x + 60 + (row % 2) * 6) / 12)) > 0.5 ? '#525e76' : '#5e6a84'); } }
      for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const x = cx + s * (i - 20), y = G - 50 + i * 1.05; if (i % 4 < 3) { box(x - 1, y - 1, 3, 3, ink); box(x, y, 1, 2, i % 4 === 1 ? '#d8dce8' : '#98a2b8'); } } g.fillStyle = ink; disc(g, cx, G - 29, 8); g.fillStyle = '#8a7440'; disc(g, cx, G - 29, 7); g.fillStyle = '#c8a850'; disc(g, cx - 1, G - 30, 5); box(cx - 1, G - 32, 2, 3, ink); box(cx, G - 30, 1, 4, ink); vines(577, G - 52, 26); vines(624, G - 46, 20); rubble(570, 3, '#6a7488'); return; }
    const d = DOOR[key]; plank(d[0] - 5, G - d[2] + 5, d[1] + 4, G - 9); plank(d[0] - 5, G - 10, d[1] + 4, G - d[2] + 6); if (d[1] - d[0] > 30) plank(d[0] - 6, G - 21, d[1] + 5, G - 20); web(x0 + 6, yt + 6, 1); web(x1 - 8, yt + 12, -1); vines(x0 + 5, yt + 14, Math.max(8, G - yt - 22)); vines(x1 - 9, yt + 22, Math.max(6, (G - yt) * 0.45)); rubble(x1 - 20, 4, { smith: '#6a7080', enchant: '#746a88', trainer: '#7a6450', paladin: '#a0a4b0', museum: '#a49c88' }[key]); rubble(x0 - 2, 2, '#76706c');
  }
  function emptyLot() { const cx = 516; for (const x of [-24, 24]) { wood(cx + x, G - 9, 2, 9, '#8a6a4a'); } for (let i = -24; i < 25; i++) box(cx + i, G - 7 + Math.round(3 * (1 - (i / 24) ** 2)), 1, 1, '#d8c8a0'); wood(cx - 1, G - 24, 3, 24); box(cx - 13, G - 27, 27, 11, ink); box(cx - 12, G - 26, 25, 9, '#a87a4a'); box(cx - 12, G - 26, 25, 1, '#d0a06a'); for (const [x, w] of [[-9, 7], [0, 4], [6, 4]]) box(cx + x, G - 23, w, 1, '#5a3a22'); box(cx - 8, G - 20, 15, 1, '#5a3a22'); for (let i = 0; i < 14; i++) box(cx - 30 + i * 4.4, G - 3 - (i % 3), 1, 4 + (i % 3), i % 2 ? '#5aa83e' : '#3f8a34'); }

  // 뒤쪽 낮은 돌담과 덤불 (깊이감)
  bricks(0, G - 13, TW, 13, '#a88a74', 11, 5); box(0, G - 15, TW, 2, '#d0b096'); for (let x = 6; x < TW; x += 46) bush(x + Math.floor(R() * 14), 16 + Math.floor(R() * 14), 17);
  tree(172, 84); tree(254, 74); tree(488, 92); tree(566, 72); tree(712, 86);

  // 1) 작은 집
  plaster(-6, G - 40, 34, 40, '#ead2a8'); wood(-6, G - 41, 34, 3); wood(24, G - 40, 4, 40); wood(8, G - 40, 3, 40); roof(11, G - 68, 22, 46, 26, '#c04a44'); box(-2, G - 78, 8, 18, ink); bricks(-1, G - 77, 6, 16, '#a86a58', 4, 3); smoke.push([2, G - 80]); win(13, G - 32, 8, 9); flowers(12, G - 20, 10); door(-3, G - 22, 9, 22);
  // 2) 상점: 2층 벽돌집 + 줄무늬 차양
  bricks(33, G - 46, 62, 46, '#c08a6a'); plaster(31, G - 74, 66, 29, '#f0dcb4'); wood(31, G - 47, 66, 3); wood(31, G - 75, 66, 3); for (const x of [31, 52, 73, 94]) wood(x, G - 74, 3, 28); roof(64, G - 102, 42, 78, 26, '#c8543c'); win(37, G - 67, 11, 12); win(80, G - 67, 11, 12); flowers(36, G - 53, 13); flowers(79, G - 53, 13); sign(56, G - 70, '#5a3a22', ['..aaa..', '.abbby.', '.abOby.', '.abbby.', '..yyy..'], { a: '#fff4b0', b: '#ffd23f', y: '#b8621b', O: '#b8621b' });
  for (let i = 0; i < 70; i++) { const c = Math.floor(i / 7) % 2, sc = i % 7 > 0 && i % 7 < 6 ? 6 : 5; box(29 + i, G - 46, 1, 3, c ? '#c8d0e0' : '#a83040'); box(29 + i, G - 43, 1, 6, c ? '#ffffff' : '#e8504e'); box(29 + i, G - 37, 1, sc - 3, c ? '#d8e0ee' : '#c03a44'); } box(29, G - 47, 70, 1, ink);
  box(33, G - 30, 62, 17, '#4a2c22'); for (let i = 0; i < 9; i++) { const x = 36 + i * 6.4, c = ['#e43b44', '#41a6f6', '#5ad15a', '#ffd23f', '#b25df0'][i % 5]; if (x > 48 && x < 78) continue; box(x, G - 24, 4, 5, c); box(x, G - 24, 1, 4, lit(c, 0.5)); box(x + 1, G - 26, 2, 2, '#e8e0d0'); } box(33, G - 19, 62, 2, '#8a5a34'); wood(30, G - 16, 68, 4, '#a86c3c'); wood(32, G - 12, 64, 12, '#8a5630'); for (let i = 0; i < 64; i += 8) box(32 + i, G - 12, 1, 12, '#5a3620'); wood(29, G - 38, 3, 38); wood(97, G - 38, 3, 38); crate(100); crate(103, G - 11, 9);
  // 3) 대장간: 돌벽 + 화로
  build('smith', () => {
  bricks(108, G - 58, 60, 58, '#7a8498', 9, 5); roof(138, G - 88, 46, 72, 28, '#4a5a80'); box(152, G - 104, 12, 24, ink); bricks(153, G - 103, 10, 22, '#6a6478', 5, 4); smoke.push([158, G - 106]); box(113, G - 40, 50, 40, ink); box(115, G - 38, 46, 38, '#2a2230'); box(113, G - 43, 50, 3, '#a8b2c4'); bricks(146, G - 24, 16, 24, '#5a4a50', 5, 4); box(149, G - 18, 10, 11, '#1a1016'); lights.push([154, G - 12, 26, 'forge']); wood(110, G - 61, 56, 3); sign(113, G - 56, '#3a4458', ['.....ww', '....wl.', '...wl..', 'y.wl...', '.yl....', 'b.y....'], { w: '#ffffff', l: '#a8b8cc', y: '#ffd23f', b: '#9a5a2a' });
  box(116, G - 32, 14, 1, '#6a4a34'); for (let i = 0; i < 4; i++) { box(118 + i * 3.4, G - 31, 1, 10 - i % 2 * 2, '#c8d4e4'); box(117 + i * 3.4, G - 31, 3, 1, '#ffd23f'); } box(118, G - 9, 14, 3, '#8a98b0'); box(116, G - 9, 5, 2, '#a8b8cc'); box(121, G - 6, 8, 2, '#5a6478'); box(119, G - 4, 12, 4, '#3a4458'); barrel(170); barrel(98 + 66);
  }, 100, 182);
  // 4) 마법부여사의 탑집
  build('enchant', () => {
  bricks(190, G - 62, 46, 62, '#8a78a8', 8, 5); wood(188, G - 63, 50, 3, '#4a3060'); roof(213, G - 106, 6, 60, 42, '#7a3cb0'); box(212, G - 116, 2, 9, '#ffd23f'); box(210, G - 114, 6, 2, '#ffd23f'); box(211, G - 116, 4, 6, '#ffe88a'); for (const [x, y] of [[204, 82], [219, 76], [211, 92], [226, 70]]) { box(x, G - y, 3, 1, '#ffe88a'); box(x + 1, G - y - 1, 1, 3, '#ffe88a'); }
  g.fillStyle = ink; disc(g, 213, G - 48, 9); g.fillStyle = '#b8f4ff'; disc(g, 213, G - 48, 7); g.fillStyle = '#7fd8f8'; disc(g, 214, G - 46, 5); box(213, G - 55, 1, 14, '#4a3060'); box(206, G - 48, 14, 1, '#4a3060'); lights.push([213, G - 48, 16, 'magic']); door(217, G - 24, 11, 24, '#5a3478'); win(195, G - 28, 9, 10, '#d8a0ff', '#4a3060');
  for (const [x, h, c] of [[186, 10, '#b25df0'], [190, 15, '#7ff7ff'], [194, 8, '#ff9ae8'], [234, 12, '#7ff7ff'], [238, 8, '#b25df0']]) { for (let j = 0; j < h; j++) { const w = Math.min(2, j >> 1); box(x - w, G - h + j, w, 1, lit(c, 0.4)); box(x, G - h + j, w + 1, 1, c); } }
  }, 182, 244);
  // 5) 훈련장: 막사 + 무기 거치대 + 과녁
  build('trainer', () => {
  wood(268, G - 46, 50, 46, '#9a6a40'); for (let j = 0; j < 46; j += 6) box(268, G - 46 + j, 50, 1, '#6b4224'); roof(293, G - 70, 36, 60, 22, '#5a7ab8'); for (const x of [272, 306]) { box(x, G - 44, 8, 22, '#c83a44'); box(x, G - 44, 2, 22, '#f0645a'); box(x + 1, G - 22, 2, 3, '#c83a44'); box(x + 5, G - 22, 2, 3, '#a02a34'); box(x + 2, G - 38, 4, 4, '#ffd23f'); } door(287, G - 23, 12, 23);
  for (const x of [262, 318]) { wood(x, G - 24, 3, 24); g.fillStyle = ink; disc(g, x + 1, G - 26, 9); g.fillStyle = '#f4f0e0'; disc(g, x + 1, G - 26, 8); g.fillStyle = '#d83a44'; disc(g, x + 1, G - 26, 6); g.fillStyle = '#f4f0e0'; disc(g, x + 1, G - 26, 4); g.fillStyle = '#d83a44'; disc(g, x + 1, G - 26, 2); }
  }, 250, 330);
  // 6) 성기사의 흰 돌 전당
  build('paladin', () => {
  bricks(332, G - 60, 56, 60, '#dfe4f0', 10, 5); roof(360, G - 92, 14, 68, 30, '#3a70c8'); box(356, G - 104, 9, 14, ink); box(357, G - 103, 7, 12, '#eef2fa'); g.fillStyle = '#ffd23f'; disc(g, 360, G - 97, 3); for (const x of [332, 384]) { box(x - 1, G - 60, 6, 60, '#f8faff'); box(x + 3, G - 60, 2, 60, '#a8b4d0'); box(x - 2, G - 62, 8, 3, '#ffffff'); }
  g.fillStyle = ink; disc(g, 360, G - 47, 9); ['#5ab8ff', '#ffd86b', '#ff7a9a', '#8ae88a'].forEach((c, i) => { g.fillStyle = c; const a = i * Math.PI / 2; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 52 && ((Math.atan2(y, x) + 6.28) % 6.28) >= a && ((Math.atan2(y, x) + 6.28) % 6.28) < a + Math.PI / 2) g.fillRect(360 + x, G - 47 + y, 1, 1); }); box(360, G - 54, 1, 15, ink); box(353, G - 47, 15, 1, ink); lights.push([360, G - 47, 16]); door(354, G - 26, 13, 26, '#8a98b8'); for (const x of [341, 374]) { box(x, G - 44, 8, 26, '#2f62c0'); box(x, G - 44, 2, 26, '#5a94f0'); box(x + 2, G - 36, 4, 6, '#ffd23f'); box(x + 1, G - 18, 6, 2, '#ffd23f'); }
  }, 326, 392);
  // 7) 박물관
  build('museum', () => {
  { const x = 394, w = 86, st = '#ece4d0'; bricks(x + 4, G - 56, w - 8, 56, '#d8ccb0', 12, 6); box(x + 8, G - 48, w - 16, 40, '#5a4a48'); door(x + 36, G - 34, 14, 26, '#7a4a2a'); win(x + 19, G - 36, 9, 14, '#ffe0a0', '#8a6a4a'); win(x + 58, G - 36, 9, 14, '#ffe0a0', '#8a6a4a'); for (let i = 0; i < 6; i++) { const cx = x + 7 + i * 13.4; if (i === 2 || i === 3) { if (i === 2) { pillar(cx - 1); } else pillar(cx + 1); } else pillar(cx); } function pillar(cx) { box(cx - 1, G - 54, 8, 3, '#fffaf0'); box(cx, G - 51, 6, 41, st); box(cx, G - 51, 2, 41, '#ffffff'); box(cx + 4, G - 51, 2, 41, '#b8ac94'); box(cx + 3, G - 51, 1, 41, '#d0c4ac'); box(cx - 1, G - 11, 8, 3, '#d8ccb4'); } box(x, G - 60, w, 5, '#fffaf0'); box(x, G - 56, w, 1, '#a89c84'); for (let j = 0; j < 20; j++) { box(x - 2 + j * 2.25, G - 61 - j, w + 4 - j * 4.5, 1, j < 1 ? '#c8bca4' : (j * 2.25 < 0 ? st : '#e0d6be')); box(x - 2 + j * 2.25, G - 61 - j, 3, 1, '#ffffff'); box(x + w - 1 - j * 2.25, G - 61 - j, 3, 1, '#b0a48c'); } g.fillStyle = '#b8621b'; disc(g, x + 43, G - 67, 6); g.fillStyle = '#ffd23f'; disc(g, x + 42, G - 68, 5); box(x + 40, G - 70, 5, 2, '#fff4b0'); box(x - 4, G - 8, w + 8, 3, '#fffaf0'); box(x - 4, G - 5, w + 8, 5, '#c8bca4'); box(x - 4, G - 3, w + 8, 1, '#a89c84'); }
  }, 390, 484);
  // 8) 비전술사 천막
  build('arcane', () => {
  { const cx = 516; for (let j = 0; j < 62; j++) { const w = 4 + Math.pow(j / 62, 1.25) * 58, x0 = Math.round(cx - w / 2); for (let i = 0; i < w; i++) { const k = Math.floor((i / w) * 7), c = k % 2 ? '#3b2a78' : '#5a3fb0', v = i / w; box(x0 + i, G - 66 + j, 1, 1, v < 0.18 ? lit(c, 0.2) : v > 0.75 ? lit(c, -0.3) : c); } } for (let i = 0; i < 64; i++) { box(cx - 32 + i, G - 5, 1, i % 6 < 3 ? 5 : 3, '#ffd23f'); box(cx - 32 + i, G - 6, 1, 1, '#fff4b0'); } box(cx - 1, G - 76, 2, 11, '#8a5a34'); box(cx, G - 77, 9, 5, '#ff6ae6'); box(cx, G - 77, 9, 1, '#ffc0f6'); for (let j = 0; j < 30; j++) { const w = 3 + j * 0.42; box(cx - w, G - 30 + j, w * 2, 1, j < 2 ? '#ffd23f' : '#150e30'); } lights.push([cx, G - 14, 20, 'arcane']); for (const [x, y] of [[-16, 26], [14, 36], [-8, 48], [20, 18], [-22, 12], [6, 54]]) { box(cx + x - 1, G - y, 3, 1, '#ffe88a'); box(cx + x, G - y - 1, 1, 3, '#ffe88a'); } }
  }, 480, 550);
  // 9) 차원의 문
  build('tower', () => {
  { const cx = 600; for (let a = 0; a < 200; a++) { const t = Math.PI + a / 199 * Math.PI, c = a % 22 < 2 ? '#3a4458' : a % 22 < 8 ? '#a8b8cc' : '#7a8aa4'; for (let r = 21; r < 28; r++) box(cx + Math.cos(t) * r, G - 32 + Math.sin(t) * r * 1.15, 2, 2, r > 26 ? lit(c, 0.35) : r < 22 ? lit(c, -0.4) : c); } bricks(cx - 28, G - 33, 8, 33, '#7a8aa4', 8, 6); bricks(cx + 21, G - 33, 8, 33, '#7a8aa4', 8, 6); box(cx - 32, G - 6, 16, 6, '#5a6a84'); box(cx + 17, G - 6, 16, 6, '#5a6a84'); box(cx - 32, G - 6, 16, 1, '#a8b8cc'); box(cx + 17, G - 6, 16, 1, '#a8b8cc'); for (const [x, y] of [[-26, 26], [-26, 16], [23, 26], [23, 16]]) { box(cx + x, G - y, 4, 1, '#3ff0e0'); box(cx + x + 1, G - y + 1, 1, 4, '#3ff0e0'); box(cx + x + 3, G - y + 3, 1, 2, '#3ff0e0'); } }
  }, 564, 636);
  // 10) 허수아비 울타리
  for (let x = 630; x < 694; x += 9) { wood(x, G - 17, 3, 17, '#a87444'); box(x, G - 18, 3, 1, '#e0b078'); } wood(628, G - 13, 68, 3, '#b8824a'); wood(628, G - 6, 68, 3, '#b8824a'); crate(696, G, 10); barrel(748);
  // 덤불·꽃
  for (const [x, w] of [[28, 0], [180, 10], [240, 12], [324, 8], [389, 7], [482, 8], [548, 12], [640, 0], [718, 14]]) if (w) bush(x, w, 9);
  for (let i = 0; i < 40; i++) { const x = Math.floor(R() * TW), c = ['#ff7a9a', '#ffe14d', '#ffffff', '#b28cff'][i % 4]; box(x, G - 3, 1, 3, '#3f8a34'); box(x - 1, G - 4, 3, 1, c); box(x, G - 5, 1, 1, c); }
  // 땅: 돌길
  groundStrip(g, TW, H, G, '#b89a6a', '#8a6a4a', '#6a4a32', R, false);
  box(0, G, TW, 8, '#6a5a50'); for (let row = 0; row < 2; row++) for (let x = -(row * 5); x < TW;) { const w = 7 + Math.floor(R() * 6), c = ['#b8a894', '#a89884', '#c8b8a2', '#9a8c7c'][Math.floor(R() * 4)]; box(x + 1, G + row * 4, w - 1, 3, c); box(x + 1, G + row * 4, w - 1, 1, lit(c, 0.3)); x += w; }
  // 가로등
  for (const x of [104, 250, 386, 556, 624]) { box(x - 1, G - 4, 6, 4, ink); box(x, G - 4, 4, 1, '#5a6478'); box(x + 1, G - 42, 2, 38, ink); box(x + 1, G - 42, 1, 38, '#5a6478'); box(x - 2, G - 52, 8, 10, ink); box(x - 1, G - 51, 6, 8, '#ffe08a'); box(x, G - 50, 3, 5, '#fffbe0'); box(x - 3, G - 53, 10, 1, '#3a4458'); box(x, G - 55, 4, 2, '#3a4458'); lamps.push([x + 2, G - 47]); }
  // 다섯 명을 모두 구하면 거리에 깃발 줄이 걸려요
  if (open && ['smith', 'enchant', 'trainer', 'paladin', 'museum'].every(k => open.includes(k))) for (const [a, b] of [[106, 251], [252, 387], [388, 557]]) for (let x = a; x < b; x++) { const u = (x - a) / (b - a), y = Math.round(G - 54 + Math.sin(u * Math.PI) * 11); box(x, y, 1, 1, '#f4e8c8'); if ((x - a) % 9 === 4) { const c = ['#ff6a6a', '#ffd84a', '#6ad0ff', '#8ae07a', '#d08aff'][Math.floor((x - a) / 9) % 5]; for (let j = 0; j < 6; j++) box(x - 2 + (j >> 1), y + 1 + j, 5 - (j >> 1) * 2, 1, j < 1 ? lit(c, 0.35) : c); } }
  const o = { cv, lights, smoke, lamps }; _town32.set(KEY, o); return o;
}
// 움직이는 것: 굴뚝 연기, 화로 불빛, 창문·가로등 빛, 차원의 문
function drawTownLife(G) {
  drawRebuild(G);
  const op = scene === 'town' ? townOpen() : null, o = town32(TOWN_W, H, G, op), on = (x, m = 40) => x > cam - m && x < cam + W + m;
  const glow = (x, y, r, c, a) => { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, c + '00'); ctx.globalAlpha = a; ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; };
  for (const [x, y] of o.smoke) if (on(x)) for (let i = 0; i < 6; i++) { const p = (T * 0.22 + i / 6) % 1, r = 1 + Math.round(p * 4); ctx.globalAlpha = 0.55 * (1 - p); ctx.fillStyle = i % 2 ? '#f4ece4' : '#d8ccc8'; const px = Math.round(x + p * 16 + Math.sin(p * 7 + i) * 3), py = Math.round(y - p * 34); ctx.fillRect(px - r, py - r + 1, r * 2, r * 2 - 2); ctx.fillRect(px - r + 1, py - r, r * 2 - 2, r * 2); } ctx.globalAlpha = 1;
  if (!gfx.low) for (const [x, y, r, k] of o.lights) { if (!on(x)) continue;
    if (k === 'forge') { const f = Math.floor(T * 10); for (let i = 0; i < 9; i++) { const h = 3 + Math.floor(_h1(f + i * 3) * 7); ctx.fillStyle = '#e4482a'; ctx.fillRect(x - 5 + i, y + 4 - h, 1, h); ctx.fillStyle = '#ffb02e'; ctx.fillRect(x - 5 + i, y + 4 - Math.ceil(h * 0.6), 1, Math.ceil(h * 0.6)); if (i % 3 === 1) { ctx.fillStyle = '#fff2a0'; ctx.fillRect(x - 5 + i, y + 2, 1, 2); } } glow(x, y, 30, '#ff8a2a', 0.38 + Math.sin(T * 9) * 0.06); if (Math.random() < 0.06) parts.push({ x: x + rand(-4, 4), y: y - 4, vx: rand(-8, 8), vy: rand(-40, -20), g: 30, life: 0.7, max: 0.7, color: '#ffcd75', size: 1 }); }
    else if (k === 'magic') { glow(x, y, 22, '#7ff7ff', 0.3 + Math.sin(T * 2) * 0.1); for (let i = 0; i < 3; i++) { const c = T * 0.5 + i / 3, p = c % 1; twinkle(ctx, x + (_h1(Math.floor(c) * 5 + i) - 0.5) * 44, y - 6 - p * 24, p, i % 2 ? '#d8a0ff' : '#7ff7ff'); } }
    else if (k === 'arcane') { glow(x, y, 26, '#c050f0', 0.38 + Math.sin(T * 2.6) * 0.12); for (let i = 0; i < 3; i++) { const c = T * 0.45 + i / 3, p = c % 1; twinkle(ctx, x + (_h1(Math.floor(c) * 7 + i) - 0.5) * 30, y - p * 34, p, '#ff9ae8'); } }
    else glow(x, y, r * 1.5, '#ffcf6a', 0.16 + Math.sin(T * 1.5 + x) * 0.03); }
  if (!gfx.low) for (const [x, y] of o.lamps) if (on(x)) glow(x, y, 20, '#ffe08a', 0.42 + Math.sin(T * 5 + x) * 0.05);
  if (op) drawVillagers(op, on, G);
  if (on(600) && op && !op.includes('tower')) { if (Math.sin(T * 1.3) > 0.7) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#3ff0e0'; ctx.fillRect(600, G - 30, 1, 4); ctx.globalAlpha = 1; } }
  else if (on(600)) { const cx = 600, cy = G - 28; for (let y = -27; y < 28; y++) { const w = Math.floor(20 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(0, y) / 28, 2)))); if (y > 0 && w < 1) continue; for (let x = -w; x < w; x += 2) { const a = Math.atan2(y, x), r = Math.hypot(x, y), v = Math.sin(a * 3 - r * 0.32 + T * 3.4); ctx.fillStyle = r < 4 ? '#ffffff' : v > 0.6 ? '#b8fff6' : v > 0 ? '#3ff0e0' : v > -0.6 ? '#2a86d8' : '#1c3f9c'; ctx.fillRect(cx + x, cy + y, 2, 1); } } }
}
