// ===================== 새 스테이지 물건 (v0.43): 상자·점프대·발판·가시·장식·포탈 =====================
const _st = new Map();
function stSpr(key, w, h, fn) { let cv = _st.get(key); if (cv) return cv; const d = new Dots(w, h); d.at = (x, y, c) => d.put(Math.floor(x), Math.floor(y), c); fn(d); d.outline(); cv = d.canvas(); _st.set(key, cv); return cv; }
const stNoise = (a, b) => _h1(a * 7.3 + b * 131.7);
// ---------- 상자 ---------- 24×24, 바닥 y=22, 가운데 x=12
const CHEST_ART = {
  wood: (d, o) => { const w = cloth5('#a8693a'), g = cloth5('#d8a83a'); cBase(d, w, g, o, true); },
  iron: (d, o) => { const w = cloth5('#7a8aa0'), g = cloth5('#d8e0ec'); cBase(d, w, g, o); for (const x of [4, 19]) for (const y of [15, 19]) d.at(x, y, '#ffffff'); if (!o) { mring(d, 12, 16, 2, 2, '#ffd23f'); d.box(10, 17, 5, 4, '#e8b83a'); d.at(12, 18, HD_INK); d.at(12, 19, HD_INK); } },
  gold: (d, o) => { const w = cloth5('#f0b42a'), g = cloth5('#fff4c8'); cBase(d, w, g, o); if (!o) { mel(d, 12, 16, 3, 3, cloth5('#e0304a')); d.at(11, 15, '#ffffff'); for (const x of [5, 12, 19]) mtri(d, x, 5, 4, 3, cloth5('#ffe88a')); } },
  gem: (d, o) => { const w = cloth5('#7a3ac0'), g = cloth5('#7ff0ff'); cBase(d, w, g, o); if (!o) { for (const [x, h, c] of [[6, 5, '#ff8ae0'], [12, 7, '#7ff0ff'], [18, 5, '#a8ff8a']]) mtri(d, x, 7, 5, h, cloth5(c)); mel(d, 12, 16, 2.5, 3, cloth5('#7ff0ff')); } },
  potion: (d, o) => { const w = cloth5('#c83a48'), g = cloth5('#f4f0ec'); cBase(d, w, g, o); d.box(5, 17, 5, 1, '#ffffff'); d.box(7, 15, 1, 5, '#ffffff'); if (!o) { for (const [x, c] of [[7, '#ff5a6a'], [16, '#5ab8ff']]) { d.box(x, 2, 2, 2, '#c8a878'); mel(d, x + 1, 6, 3, 3, cloth5(c)); } d.box(4, 8, 17, 1, w.D); } },
};
function cBase(d, w, g, open, plank) {
  mbx(d, 2, 13, 21, 9, w); d.box(2, 21, 21, 1, w.D); if (plank) for (const y of [16, 19]) d.box(2, y, 21, 1, w.M);
  if (open) { mbx(d, 2, 3, 21, 5, w); d.box(3, 6, 19, 2, w.D); d.box(2, 8, 21, 5, '#160c18'); d.box(4, 11, 17, 2, '#2a1a2c'); d.box(2, 13, 21, 1, g.m); for (const x of [2, 20]) mbx(d, x, 13, 3, 9, g); return; }
  for (let y = 6; y < 13; y++) { const k = y < 8 ? 9 - (7 - y) * 2 + 1 : 10.5; for (let x = 12.5 - k; x < 12.5 + k; x++) d.at(x, y, y < 8 ? w.w : x < 8 ? w.l : x < 17 ? w.m : w.M); } if (plank) d.box(3, 10, 19, 1, w.M);
  d.box(2, 12, 21, 2, g.M); d.box(2, 12, 21, 1, g.l); for (const x of [3, 19]) mbx(d, x, 7, 3, 15, g); mbx(d, 10, 11, 5, 5, g); d.box(12, 13, 1, 2, HD_INK);
}
function drawChestHD(c) {
  const K = CHEST_KINDS[c.kind || 'wood'], k = K.mimic ? 'wood' : c.kind || 'wood';
  if (c.shk > 0) c.shk -= 1 / 60;
  const tw = K.mimic && !c.opened && Math.floor(T * 1.3 + c.x) % 4 === 0 && Math.sin(T * 40) > 0 ? -1 : 0, x = c.x + 6 + (c.shk > 0 ? Math.round(rand(-1, 1)) : 0), b = c.y + 10 + tw;
  const cv = stSpr('chest_' + k + (c.opened ? 1 : 0), 26, 25, d => CHEST_ART[k](d, c.opened));
  if (K.glow && !c.opened) { const a = 0.16 + Math.sin(T * 4) * 0.06; for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(x, b - 9); ctx.rotate(T * 0.4 + i * 0.785); ctx.globalAlpha = a; ctx.fillStyle = K.glow; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, -4); ctx.lineTo(22, 4); ctx.fill(); ctx.restore(); } }
  if (c.opened) ctx.globalAlpha = 0.6; ctx.drawImage(cv, Math.round(x - 12.5), Math.round(b - 22)); ctx.globalAlpha = 1;
  if (c.opened) { for (let i = 0; i < 7; i++) { _pxR(HD_INK, x - 5 + i, b - 27 - (i < 3 ? -i : i - 4), 2, 3); } for (let i = 0; i < 7; i++) _pxR('#8aff6a', x - 5 + i, b - 27 - (i < 3 ? -i : i - 4), 1, 2); return; }
  if (K.hits > 1) for (let i = 0; i < K.hits; i++) { _pxR(HD_INK, x - K.hits * 2 + i * 4, b - 26, 4, 4); _pxR(i < c.hp ? '#5a5a66' : '#ffe14d', x - K.hits * 2 + i * 4 + 1, b - 25, 2, 2); }
  if (Math.random() < (K.glow ? 0.15 : 0.05)) parts.push({ x: x + rand(-10, 10), y: b - rand(2, 18), vx: 0, vy: -12, g: 0, life: 0.5, max: 0.5, color: K.glow || '#ffe14d', size: 1 });
}
// ---------- 점프대: 자연 지역은 통통 버섯, 나머지는 태엽 발판 ----------
const RG_STYLE = ['grass', 'forest', 'cave', 'sand', 'swamp', 'snow', 'lava', 'castle', 'cloud', 'coral', 'rift', 'hell', 'shroom', 'gear', 'star', 'ash', 'marble', 'garden', 'sky', 'throne', 'void'];
const SPRING_COL = { grass: '#ff6a7a', forest: '#ffb02e', swamp: '#b8e04a', shroom: '#4fdcf8', garden: '#ff8ac8', coral: '#ff8a6a' };
function drawSpringHD(sp, ri) {
  const st = RG_STYLE[ri] || 'gear', q = sp.t > 0 ? 1 : 0, x = Math.round(sp.x + 7), mc = SPRING_COL[st], bob = Math.sin(T * 5 + sp.x) > 0.6 ? 1 : 0;
  const cv = mc ? stSpr('sp_' + st + q, 28, 24, d => { const h = q ? 5 : 0; mel(d, 13, 19, 4, 5, cloth5('#f4e4c8'), 22); const c = cloth5(mc); for (let y = 5 + h; y < 16; y++) { const w = Math.sqrt(Math.max(0, 1 - ((15 - y) / (11 - h)) ** 2)) * (q ? 12 : 10.5); for (let i = -w; i < w; i++) d.at(13 + i, y, i < -w * 0.3 && y < 10 + h ? c.w : i < 0 ? c.l : i < w * 0.6 ? c.m : c.M); } d.box(4, 15, 19, 1, c.D); for (const [a, b2] of [[8, 11], [14, 8], [18, 12]]) mel(d, a, b2 + h, 1.8, 1.4, cloth5('#ffffff')); })
    : stSpr('sp_' + st + q, 28, 24, d => { const m = cloth5({ snow: '#8adcf8', lava: '#ff7a2a', hell: '#e0304a', castle: '#8a5ad0', cave: '#7a8aa8', sand: '#e0a040', cloud: '#6ab8f0', star: '#ffd84a', marble: '#f0d890', throne: '#ffc42e', void: '#8a5af0', rift: '#b05af0', ash: '#c83a48', sky: '#7a9af0' }[st] || '#c8924a'); mbx(d, 4, 19, 19, 4, cloth5('#5a6474')); const top = q ? 14 : 7; for (let y = top + 3, i = 0; y < 19; y += 2, i++) { mli(d, 8, y, 18, y + 1, 1, i % 2 ? '#e8eef4' : '#9aa8b8'); } mbx(d, 3, top, 21, 4, m); d.box(9, top + 1, 8, 1, '#ffffff'); });
  ctx.drawImage(cv, x - 14, GROUND - 23);
  if (!q) { for (let i = 0; i < 2; i++) { const a = ((T * 1.4 + i * 0.5) % 1); ctx.globalAlpha = 1 - a; const y = GROUND - 24 - a * 12; for (let k = 0; k < 4; k++) { _pxR('#ffe14d', x - 4 + k, y + 3 - k, 2, 1); _pxR('#ffe14d', x + 3 - k, y + 3 - k, 2, 1); } } ctx.globalAlpha = 1; }
}
// ---------- 발판 ----------
function platArt(st, reg, w, kind) {
  return stSpr(`pl_${st}_${w}_${kind}`, w + 4, 26, d => {
    const g = cloth5(reg.ground), dt = cloth5(lit(reg.dirt, 0.12)), Y = 7;
    if (kind === 'mv') { const m = cloth5('#8a9ab0'); mbx(d, 2, Y, w, 7, m); d.box(2, Y + 6, w, 1, m.D); for (let x = 5; x < w; x += 8) for (let i = 0; i < 4; i++) d.box(x + i, Y + 2, 1, 3, i < 2 ? '#ffd23f' : '#2a2c3a'); for (const x of [2, w - 2]) mbx(d, x, Y, 4, 7, cloth5('#c8924a')); for (const x of [w * 0.25 + 2, w * 0.75 + 2]) { mel(d, x, Y + 9, 3, 3, cloth5('#c8924a')); d.at(x, Y + 9, HD_INK); } return; }
    const stone = ['castle', 'cave', 'hell', 'gear', 'ash', 'marble', 'throne', 'sky', 'star', 'rift', 'void', 'coral'].includes(st), H = kind === 'crumble' ? 6 : 8;
    for (let x = 0; x < w; x++) { const dep = H + (stone ? (x > 2 && x < w - 3 ? 1 : 0) : Math.round(Math.sin(x / w * 3.14) * 4 + stNoise(x >> 1, w) * 2)); for (let y = 0; y < dep; y++) d.at(x + 2, Y + y, y < 1 ? g.w : y < 3 ? g.m : y === 3 ? g.D : stone ? ((y - 4) % 4 === 3 || (x + (y > 7 ? 5 : 0)) % 10 === 0 ? dt.D : x % 10 < 4 ? dt.l : dt.m) : stNoise(x >> 1, y >> 1) > 0.78 ? dt.l : y > dep - 3 ? dt.D : stNoise(x >> 1, y >> 1) < 0.2 ? dt.M : dt.m); }
    const deco = { grass: 1, forest: 1, garden: 1, cloud: 1, swamp: 1, shroom: 1 }[st];
    if (deco) for (let x = 0; x < w; x++) { const n = stNoise(x, w); if (n > 0.55) d.at(x + 2, Y - 1, g.l); if (n > 0.8) d.at(x + 2, Y - 2, g.w); if (n < 0.35) for (let j = 0; j < 2 + n * 8; j++) d.at(x + 2, Y + 3 + j, j < 2 ? g.m : g.M); }
    if (st === 'snow') for (let x = 0; x < w; x++) { d.at(x + 2, Y - 1, '#ffffff'); if (stNoise(x >> 2, 3) > 0.4) d.at(x + 2, Y - 2, '#ffffff'); if (x % 7 === 3) for (let j = 0; j < 3 + (x * 5) % 5; j++) d.at(x + 2, Y + H + 2 + j, j < 2 ? '#e4fbff' : '#8adcf8'); }
    if (st === 'sand') for (let x = 0; x < w; x++) if (stNoise(x >> 2, 5) > 0.5) d.at(x + 2, Y - 1, g.l);
    if (st === 'lava' || st === 'hell') for (let x = 4; x < w - 3; x += 9) { d.box(x + 2, Y + 4, 1, 3, '#ff8a24'); d.box(x + 3, Y + 6, 3, 1, '#ffcf4a'); }
    if (st === 'star' || st === 'void' || st === 'rift') for (let x = 5; x < w - 3; x += 8) { const c = st === 'star' ? '#ffe88a' : st === 'void' ? '#3ff0e0' : '#ff6ae6'; d.at(x + 2, Y + 5, c); d.at(x + 3, Y + 6, c); if (x % 3 === 0) d.at(x + 5, Y + 11, c); }
    if (st === 'marble' || st === 'throne' || st === 'sky') { d.box(2, Y, w, 1, '#ffffff'); d.box(2, Y + 3, w, 1, '#ffd23f'); for (let x = 6; x < w - 4; x += 12) mtri(d, x + 2, Y + 9, 6, 4, '#ffd23f', -1); }
    if (st === 'gear') for (let x = 8; x < w - 4; x += 14) { mel(d, x + 2, Y + 6, 2.5, 2.5, cloth5('#e8b84a')); d.at(x + 2, Y + 6, HD_INK); }
    if (st === 'coral') for (let x = 4; x < w - 2; x += 9) { mli(d, x + 2, Y, x + 1, Y - 4, 2, '#ff8a9a'); d.at(x + 4, Y - 3, '#ffb0b8'); }
    if (st === 'shroom') for (const x of [6, w - 8]) { d.box(x + 1, Y - 2, 1, 2, '#f4e4c8'); d.box(x, Y - 4, 4, 2, '#4fdcf8'); }
    if (st === 'castle') for (const x of [5, w - 5]) for (let j = 0; j < 7; j += 2) d.box(x + 2, Y + H + 1 + j, 1, 1, '#8a94a8');
    if (kind === 'crumble') { for (const x of [w * 0.25, w * 0.55, w * 0.8]) { let q = x; for (let y = 0; y < 8; y++) { d.at(q + 2, Y + y, HD_INK); q += y % 2 ? 1 : -0.6; } } }
  });
}
function drawPlatHD(p, reg, ri) { const st = RG_STYLE[ri] || 'grass', sh = p.crumble && p.ct > 0.3 ? Math.round(rand(-1, 1)) : 0, cv = platArt(st, reg, Math.round(p.w), p.mv ? 'mv' : p.crumble ? 'crumble' : 'n'); ctx.drawImage(cv, Math.round(p.x) - 2 + sh, Math.round(p.y) - 7); if (p.mv && !gfx.low) { for (const k of [0.25, 0.75]) hzFlameDown(p.x + p.w * k, p.y + 13); } }
const hzFlameDown = (x, y) => { const h = 4 + (Math.floor(T * 20) % 3); for (let j = 0; j < h; j++) { const w = 4 * (1 - j / h); _pxR(j < 2 ? '#e4fbff' : '#4fb8f8', x - w / 2, y + j, w, 1); } };
// ---------- 가시 ----------
const SPIKE_COL = { grass: ['#8a5a34', '#c89a5a'], forest: ['#5a7a34', '#a8c85a'], swamp: ['#5a7a34', '#b8d84a'], garden: ['#3a8a4a', '#a8f07a'], shroom: ['#3a6a5a', '#8af0d0'], snow: ['#5ab8e8', '#ffffff'], cave: ['#5a6a8a', '#b8c8e8'], sand: ['#b88a4a', '#fff0c8'], lava: ['#5a2a20', '#ff8a24'], hell: ['#5a1a1a', '#ff5a3a'], coral: ['#d85a6a', '#ffd0c8'], rift: ['#6a3ab8', '#ff8af0'], void: ['#4a2a98', '#3ff0e0'], star: ['#4a5ab8', '#ffe88a'] };
function drawSpikeHD(s, ri) {
  const st = RG_STYLE[ri], C = SPIKE_COL[st] || ['#7a8498', '#ffffff'], w = Math.round(s.w), near = Math.abs(heroCx() - (s.x + s.w / 2)) < s.w / 2 + 40;
  const cv = stSpr(`sk_${st}_${w}`, w + 6, 20, d => { for (let x = 0; x < w; x += 7) { const h = 12 + (x % 3) * 2, lean = x % 2 ? 1 : -1; for (let j = 0; j < h; j++) { const k = 3.6 * (1 - j / h); for (let i = -k; i < k; i++) d.at(x + 6 + i + lean * j * 0.1, 18 - j, i < -k * 0.2 ? C[1] : j > h - 5 ? '#ff5a4a' : C[0]); } } d.box(2, 17, w + 1, 2, lit(C[0], -0.4)); });
  if (near && Math.floor(T * 6) % 2 === 0) { ctx.globalAlpha = 0.3; _pxR('#ff3a3a', s.x - 2, GROUND - 17, s.w + 4, 17); ctx.globalAlpha = 1; }
  ctx.drawImage(cv, Math.round(s.x) - 3, GROUND - 19); const gx = (Math.floor(T * 3) * 7) % w; _pxR('#ffffff', s.x + gx + 2, GROUND - 9, 1, 2);
}
// ---------- 땅 장식 ---------- 36×44, 바닥 y=42, 가운데 x=18
const tuft = (d, x, c, n = 5) => { for (let i = 0; i < n; i++) { const h = 3 + (i * 5) % 5; mli(d, x + i * 2, 42, x + i * 2 + (i - n / 2) * 0.7, 42 - h, 1, i % 2 ? c.l : c.m); } };
const DECO_ART = {
  flowers: (d, r) => { tuft(d, 8, cloth5(r.ground), 10); for (const [x, h, c] of [[10, 9, '#ff6a8a'], [17, 13, '#ffd23f'], [24, 8, '#ffffff']]) { mli(d, x, 42, x, 42 - h, 1, '#3a8a3a'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) mel(d, x + a + .5, 41 - h + b, 1.5, 1.5, cloth5(c)); d.box(x, 41 - h, 1, 1, '#ff9a2a'); } },
  fence: (d) => { const c = cloth5('#a8764a'); for (const x of [4, 15, 26]) { mbx(d, x, 28, 4, 14, c); mtri(d, x + 2, 28, 4, 3, c); } mbx(d, 2, 32, 31, 2, c); mbx(d, 2, 37, 31, 2, c); },
  sign: (d) => { const c = cloth5('#a8764a'); mbx(d, 17, 28, 3, 14, cloth5('#7a5230')); mbx(d, 8, 21, 19, 9, c); mtri(d, 28, 30, 1, 1, c); for (let j = 0; j < 9; j++) d.box(27, 21 + j, 4 - Math.abs(4 - j), 1, c.m); d.box(11, 25, 11, 1, c.D); d.box(20, 24, 1, 3, c.D); d.box(19, 23, 1, 5, c.D); },
  bush: (d, r) => { const c = cloth5(lit(r.ground, -0.08)); mel(d, 10, 36, 8, 7, c, 42); mel(d, 25, 36, 8, 7, c, 42); mel(d, 18, 32, 9, 9, c, 42); for (const [x, y] of [[9, 34], [18, 29], [25, 35], [14, 38], [21, 36]]) mel(d, x, y, 1.6, 1.6, cloth5('#ff5a6a')); },
  rock: (d, r) => { const c = cloth5(lit(r.dirt, 0.4)); mel(d, 14, 37, 10, 8, c, 42); mel(d, 25, 39, 6, 5, c, 42); d.box(12, 35, 1, 4, c.D); d.box(13, 38, 3, 1, c.D); for (let x = 7; x < 20; x++) if (stNoise(x, 2) > 0.4) d.at(x, 31 + Math.abs(x - 13) * 0.35, cloth5(r.ground).l); },
  stump: (d) => { const c = cloth5('#7a5230'); mbx(d, 10, 30, 16, 12, c); for (const [x, s] of [[9, -1], [26, 1]]) mli(d, x, 39, x + s * 5, 42, 3, c); mel(d, 18, 30, 8.5, 3, cloth5('#d8a868')); mring(d, 18, 30, 4, 1.4, '#a8764a'); mel(d, 27, 35, 4, 2, cloth5('#ff8a5a')); d.box(15, 28, 1, 1, '#a8764a'); },
  toad: (d, r, c0 = '#e04858') => { for (const [x, h, w] of [[12, 13, 9], [23, 8, 6], [29, 5, 4]]) { mbx(d, x - 1, 42 - h, 3, h, cloth5('#f4e4c8')); const c = cloth5(c0); for (let j = 0; j < w * 0.7; j++) { const k = w * Math.sqrt(1 - (j / (w * 0.7)) ** 2); for (let i = -k; i < k; i++) d.at(x + i + .5, 42 - h - j, i < -k * 0.3 ? c.l : i < k * 0.4 ? c.m : c.M); } d.box(x - 3, 40 - h, 2, 1, '#ffffff'); d.box(x + 2, 39 - h, 1, 1, '#ffffff'); } },
  gshroom: (d, r) => DECO_ART.toad(d, r, '#3ad8d0'),
  fern: (d, r) => { const c = cloth5('#4a9a4a'); for (let i = 0; i < 7; i++) { const a = -2.8 + i * 0.42; for (let k = 0; k < 15; k++) { const x = 18 + Math.cos(a) * k, y = 42 + Math.sin(a) * k + k * k * 0.03; d.box(x, y - 1, 2, 2, i % 2 ? c.l : c.m); } } },
  crystals: (d, r, c0 = '#5ab8f8') => { for (const [x, h, w] of [[9, 11, 6], [18, 20, 8], [26, 14, 7], [14, 8, 5]]) mtri(d, x, 42, w, h, cloth5(c0)); d.box(16, 28, 1, 7, '#ffffff'); },
  pcrystals: (d, r) => DECO_ART.crystals(d, r, '#b86af8'), scrystals: (d, r) => DECO_ART.crystals(d, r, '#8a9aff'),
  stalag: (d, r) => { const c = cloth5(lit(r.dirt, 0.35)); for (const [x, h, w] of [[10, 13, 9], [20, 24, 11], [29, 10, 7]]) mtri(d, x, 42, w, h, c); },
  minecart: (d) => { const c = cloth5('#7a6a5a'); mbx(d, 7, 28, 22, 10, c); d.box(6, 27, 24, 2, '#a8b0bc'); for (const x of [11, 25]) { mel(d, x, 39, 3, 3, cloth5('#5a6474')); d.at(x, 39, '#ffffff'); } for (const [x, k] of [[11, '#ffd23f'], [17, '#5ab8f8'], [23, '#ffd23f']]) mel(d, x, 26, 3.5, 3, cloth5(k)); },
  cactus: (d) => { const c = cloth5('#4aa85a'); mli(d, 18, 41, 18, 22, 7, c); mel(d, 18, 20, 3.5, 3.5, c); mli(d, 18, 33, 9, 33, 4, c); mli(d, 9, 33, 9, 26, 4, c); mli(d, 18, 30, 27, 30, 4, c); mli(d, 27, 30, 27, 21, 4, c); for (const [x, y] of [[16, 24], [19, 28], [16, 34], [19, 38], [9, 28], [27, 25]]) d.at(x, y, '#f4ffd0'); mel(d, 18, 16, 2.5, 2, cloth5('#ff6aa8')); },
  skull: (d) => { const c = cloth5('#f0e4cc'); mel(d, 18, 35, 9, 7, c); d.box(12, 33, 4, 4, HD_INK); d.box(20, 33, 4, 4, HD_INK); d.at(18, 38, HD_INK); mbx(d, 14, 39, 9, 3, c); for (const x of [16, 18, 20]) d.box(x, 40, 1, 2, HD_INK); for (const s of [-1, 1]) { mli(d, 18 + s * 8, 32, 18 + s * 13, 29, 3, c); mli(d, 18 + s * 13, 29, 18 + s * 14, 24, [3, 1], c); } },
  palm: (d) => { for (let j = 0; j < 24; j++) { const x = 16 + Math.sin(j / 24 * 1.4) * 5; d.box(x, 42 - j, 4, 1, j % 4 ? '#a8764a' : '#7a5230'); d.box(x, 42 - j, 1, 1, '#d8a868'); } const c = cloth5('#4aa84a'); for (const a of [-2.7, -2.1, -1.2, -0.6, -0.1, 3.2]) for (let k = 0; k < 13; k++) d.box(22 + Math.cos(a) * k, 17 + Math.sin(a) * k * 0.7 + k * k * 0.05, 3, 2, k % 3 ? c.m : c.l); mel(d, 21, 20, 2, 2, cloth5('#8a5a34')); },
  reed: (d) => { for (const [x, h] of [[9, 20], [14, 27], [20, 23], [26, 17]]) { mli(d, x, 42, x + 1, 42 - h, 1, '#7a9a4a'); mbx(d, x, 42 - h - 2, 3, 7, cloth5('#9a6234')); } tuft(d, 7, cloth5('#7aa84a'), 11); },
  log: (d) => { const c = cloth5('#7a5230'); mbx(d, 4, 32, 26, 10, c); for (const y of [35, 39]) d.box(4, y, 24, 1, c.M); mel(d, 30, 37, 4, 5, cloth5('#d8a868')); mring(d, 30, 37, 2, 2.5, '#a8764a'); mel(d, 11, 32, 4, 2, cloth5('#7ac84a')); mel(d, 19, 32, 3, 1.5, cloth5('#7ac84a')); },
  icerock: (d, r) => DECO_ART.crystals(d, r, '#8ae0ff'),
  snowman: (d) => { const c = cloth5('#f0f8ff'); mel(d, 18, 36, 8, 7, c, 42); mel(d, 18, 25, 6, 5.5, c); d.box(15, 23, 2, 2, HD_INK); d.box(20, 23, 2, 2, HD_INK); d.box(18, 26, 4, 1, '#ff8a2a'); d.box(12, 29, 13, 2, '#e04848'); mbx(d, 23, 30, 3, 6, cloth5('#e04848')); mbx(d, 13, 13, 11, 6, cloth5('#3a4050')); d.box(10, 19, 17, 2, '#3a4050'); mli(d, 10, 33, 4, 28, 1, '#7a5230'); mli(d, 26, 33, 32, 28, 1, '#7a5230'); },
  pine: (d) => { mbx(d, 16, 37, 4, 5, cloth5('#7a5230')); const c = cloth5('#2f7a5a'); for (const [y, w] of [[38, 24], [30, 19], [22, 13]]) { mtri(d, 18, y, w, 11, c); for (let i = 0; i < w / 2 - 1; i++) d.box(18 - w / 2 + i * 2 + 1, y - 1 - Math.min(i, w / 2 - i) * 0.4, 1, 1, '#ffffff'); } d.box(17, 11, 2, 3, '#ffffff'); },
  vent: (d) => { const c = cloth5('#5a3a34'); for (let y = 26; y < 43; y++) { const w = 6 + (y - 26) * 0.55; for (let x = -w; x < w; x++) d.at(18 + x, y, x < -w * 0.3 ? c.l : x < w * 0.4 ? c.m : c.M); } mel(d, 18, 26, 6, 2, cloth5('#ffb02e')); d.box(14, 28, 2, 7, '#ff7a1c'); d.box(20, 27, 2, 10, '#ff7a1c'); },
  brazier: (d) => { const c = cloth5('#5a5468'); mbx(d, 16, 30, 4, 10, c); mbx(d, 12, 40, 12, 2, c); mbx(d, 10, 26, 16, 4, c); d.box(10, 26, 16, 1, '#ffb02e'); },
  tomb: (d) => { const c = cloth5('#7a8498'); mbx(d, 10, 26, 16, 16, c); mel(d, 18, 26, 8, 6, c, 27); d.box(17, 25, 2, 9, c.D); d.box(14, 28, 8, 2, c.D); d.box(12, 38, 3, 1, c.D); tuft(d, 7, cloth5('#5a6a5a'), 4); },
  banner: (d, r, c0 = '#8a2a4a') => { mbx(d, 8, 12, 3, 30, cloth5('#8a94a8')); mel(d, 9, 11, 2.5, 2.5, cloth5('#ffd23f')); const c = cloth5(c0); for (let y = 0; y < 18; y++) { const w = 15 - (y > 13 ? 0 : 0); for (let x = 0; x < w; x++) if (!(y > 13 && Math.abs(x - 7) < y - 13)) d.at(11 + x, 14 + y, x < 4 ? c.l : x < 11 ? c.m : c.M); } mel(d, 18, 21, 3, 3, cloth5('#ffd23f')); },
  gbanner: (d, r) => DECO_ART.banner(d, r, '#4a7ae0'), wbanner: (d, r) => DECO_ART.banner(d, r, '#e8e0d0'),
  chain: (d) => { const c = cloth5('#6a7280'); mel(d, 14, 38, 8, 5, c, 42); for (let i = 0; i < 6; i++) mring(d, 20 + i * 2, 36 - i * 4, 2, 2.4, i % 2 ? '#a8b0bc' : '#6a7280'); d.box(12, 34, 3, 3, HD_INK); },
  puffs: (d) => { const c = cloth5('#ffffff'); for (const [x, y, r] of [[9, 38, 6], [18, 35, 8], [27, 38, 6]]) mel(d, x, y, r, r * 0.8, c, 42); },
  windmill: (d) => { mbx(d, 17, 24, 2, 18, cloth5('#d8d0c0')); for (const [a, c] of [[0.4, '#ff6a7a'], [1.97, '#ffd23f'], [3.54, '#5ab8f8'], [5.11, '#7ad85a']]) mli(d, 18, 22, 18 + Math.cos(a) * 9, 22 + Math.sin(a) * 9, [1, 6], cloth5(c)); mel(d, 18, 22, 2, 2, cloth5('#ffffff')); },
  coral: (d) => { for (const [x, c, h] of [[9, '#ff7a8a', 15], [19, '#ffb04a', 21], [28, '#b88aff', 13]]) { const k = cloth5(c); mli(d, x, 42, x, 42 - h, 3, k); mli(d, x, 42 - h * 0.45, x - 5, 40 - h * 0.8, 2, k); mli(d, x, 42 - h * 0.6, x + 4, 40 - h * 0.95, 2, k); } },
  shell: (d) => { const c = cloth5('#ffc8d8'); for (let y = 0; y < 13; y++) { const w = Math.sqrt(1 - (1 - y / 13) ** 2) * 11; for (let x = -w; x < w; x++) d.at(18 + x, 29 + y, Math.abs(Math.round(x / (w + 1) * 5) % 2) ? c.l : c.M); } mel(d, 18, 40, 3, 3, cloth5('#ffffff'), 42); },
  weed: (d) => { for (const [x, h, c] of [[8, 20, '#3a9a6a'], [15, 27, '#5ac88a'], [22, 23, '#3a9a6a'], [28, 15, '#5ac88a']]) for (let j = 0; j < h; j++) d.box(x + Math.sin(j * 0.45 + x) * 2, 42 - j, 3, 1, j % 6 < 2 ? lit(c, 0.25) : c); },
  rift: (d) => { mel(d, 18, 26, 6, 15, cloth5('#ff6ae6')); mel(d, 18, 26, 4, 12, cloth5('#1a0a2e')); for (const [x, y] of [[17, 20], [19, 27], [16, 31]]) d.at(x, y, '#7ff7ff'); mbx(d, 5, 34, 6, 5, cloth5('#6a5a98')); mbx(d, 26, 30, 5, 5, cloth5('#6a5a98')); mbx(d, 25, 15, 4, 4, cloth5('#6a5a98')); },
  gears: (d) => { for (const [x, y, r, c] of [[13, 33, 7, '#c8924a'], [26, 37, 4.5, '#8a94a8']]) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; mbx(d, Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 3, 3, cloth5(c)); } mel(d, x, y, r, r, cloth5(c)); mel(d, x, y, r * 0.35, r * 0.35, cloth5('#3a2a1a')); } },
  pipe: (d) => { const c = cloth5('#8a94a8'); mbx(d, 12, 24, 9, 18, c); mbx(d, 10, 22, 13, 4, cloth5('#c8924a')); mbx(d, 21, 33, 11, 6, c); mbx(d, 30, 31, 3, 10, cloth5('#c8924a')); mel(d, 16, 32, 3, 3, cloth5('#f4f4f4')); d.box(16, 30, 1, 3, '#e04848'); },
  starlamp: (d) => { mbx(d, 17, 24, 2, 18, cloth5('#7a8ac8')); mbx(d, 13, 40, 10, 2, cloth5('#7a8ac8')); mstar(d, 18, 18, 8, cloth5('#ffd84a')); },
  ruin: (d, r, c0 = '#b8b8c0') => { const c = cloth5(c0); mbx(d, 6, 16, 9, 26, c); for (let x = 8; x < 14; x += 2) d.box(x, 19, 1, 20, c.M); mbx(d, 4, 39, 13, 3, c); for (let i = 0; i < 9; i++) d.box(6 + i, 16, 1, (i * 7) % 5, HD_INK); mbx(d, 20, 35, 12, 7, c); for (let x = 22; x < 31; x += 3) d.box(x, 36, 1, 5, c.M); },
  pillar: (d, r, c0 = '#fff4dc') => { const c = cloth5(c0); mbx(d, 13, 14, 10, 25, c); for (let x = 15; x < 22; x += 2) d.box(x, 17, 1, 20, c.M); mbx(d, 10, 10, 16, 4, cloth5('#ffd23f')); mbx(d, 10, 39, 16, 3, cloth5('#ffd23f')); },
  swordg: (d) => { mblade(18, 22, 0, '#fff')(d); const c = cloth5('#c8d4e0'); for (let j = 0; j < 18; j++) for (let i = -2; i < 2; i++) d.at(18 + i, 24 + j, i < 0 ? c.w : c.M); d.box(12, 22, 12, 3, '#c83a48'); d.box(17, 14, 2, 8, '#5a3a28'); mel(d, 18, 13, 2, 2, cloth5('#ffd23f')); mel(d, 18, 42, 8, 3, cloth5('#8a8a92'), 42); },
  roses: (d) => { DECO_ART.fern(d); for (const [x, y] of [[10, 33], [18, 28], [26, 34], [21, 37]]) { mel(d, x, y, 3, 3, cloth5('#ff5a9a')); d.at(x, y, '#ffd0e4'); } },
  fount: (d) => { const c = cloth5('#e8e4f0'); mbx(d, 7, 36, 22, 6, c); d.box(9, 36, 18, 2, '#6ad8f8'); mbx(d, 16, 26, 4, 10, c); mbx(d, 12, 25, 12, 3, c); mli(d, 18, 25, 18, 19, 2, '#8ae8ff'); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) d.box(18 + s * k, 19 + k * k * 0.2, 1, 2, '#c8f8ff'); },
  angel: (d) => { const c = cloth5('#e8ecf8'); mbx(d, 11, 37, 14, 5, c); for (let y = 24; y < 37; y++) { const w = 3 + (y - 24) * 0.28; for (let x = -w; x < w; x++) d.at(18 + x, y, x < 0 ? c.l : c.M); } mel(d, 18, 20, 4, 4, c); for (const s of [-1, 1]) for (let i = 0; i < 10; i++) for (let j = 0; j < 9 - i * 0.7; j++) d.at(18 + s * (3 + i), 25 - i * 0.9 + j, (i + j) % 3 ? c.l : c.M); mring(d, 18, 14, 4, 1.2, '#ffd23f'); },
  chime: (d) => { const c = cloth5('#ffd23f'); mli(d, 8, 42, 8, 16, 2, cloth5('#8a5a34')); mli(d, 28, 42, 28, 16, 2, cloth5('#8a5a34')); mbx(d, 6, 14, 25, 3, cloth5('#a8764a')); for (let y = 0; y < 12; y++) { const w = 3 + y * 0.45; for (let x = -w; x < w; x++) d.at(18 + x, 19 + y, x < -1 ? c.w : x < 2 ? c.m : c.M); } mel(d, 18, 32, 2, 2, c); },
  obelisk: (d) => { const c = cloth5('#4a2a98'); for (let y = 14; y < 42; y++) { const w = 3 + (y - 14) * 0.16; for (let x = -w; x < w; x++) d.at(18 + x, y, x < -1 ? c.l : x < 2 ? c.m : c.M); } mtri(d, 18, 14, 6, 6, cloth5('#3ff0e0')); for (const y of [20, 26, 32]) { d.box(17, y, 3, 1, '#3ff0e0'); d.box(17, y, 1, 3, '#3ff0e0'); } },
};
const REGION_DECO32 = [
  ['flowers', 'fence', 'bush', 'sign'], ['stump', 'fern', 'toad', 'bush'], ['crystals', 'minecart', 'stalag', 'rock'], ['cactus', 'palm', 'skull', 'rock'],
  ['reed', 'log', 'fern', 'toad'], ['icerock', 'snowman', 'pine', 'rock'], ['vent', 'rock', 'skull', 'vent'], ['brazier', 'tomb', 'banner', 'chain'],
  ['puffs', 'windmill', 'flowers', 'puffs'], ['coral', 'shell', 'weed', 'rock'], ['pcrystals', 'rift', 'rock', 'rift'], ['brazier', 'skull', 'chain', 'vent'],
  ['gshroom', 'fern', 'gshroom', 'stump'], ['gears', 'pipe', 'rock', 'gears'], ['starlamp', 'scrystals', 'rock', 'starlamp'], ['ruin', 'swordg', 'tomb', 'ruin'],
  ['pillar', 'wbanner', 'angel', 'flowers'], ['roses', 'fount', 'bush', 'angel'], ['gbanner', 'chime', 'pillar', 'puffs'], ['pillar', 'brazier', 'angel', 'wbanner'],
  ['obelisk', 'rift', 'pcrystals', 'obelisk'],
];
function drawDecoHD(d0, reg, ri) {
  const L = REGION_DECO32[ri] || REGION_DECO32[0], k = L[(d0.k + (Math.floor(d0.x) % 2) * 3) % L.length];
  const cv = stSpr(`dc_${k}_${ri}`, 36, 44, d => { DECO_ART[k](d, reg); for (const [q, c] of d.m) d.m.set(q, mixHex(c, reg.groundDark, 0.26)); }), x = Math.round(d0.x + 5);
  ctx.drawImage(cv, x - 18, GROUND - 42);
  if (k === 'brazier') hzFlame(x, GROUND - 16, 12, 13 + Math.sin(T * 9 + x) * 2, x);
  if (k === 'vent' && Math.random() < 0.05) parts.push({ x: x + rand(-3, 3), y: GROUND - 18, vx: rand(-4, 4), vy: -25, g: 0, life: 1, max: 1, color: pick(['#8a7a7a', '#ff9a2a']), size: 2 });
  if ((k === 'crystals' || k === 'pcrystals' || k === 'scrystals' || k === 'icerock' || k === 'starlamp') && Math.floor(T * 2 + x) % 5 === 0) { _pxR('#ffffff', x - 3, GROUND - 22, 5, 1); _pxR('#ffffff', x - 1, GROUND - 24, 1, 5); }
}
// ---------- 포탈 ----------
function drawPortalHD(x, red) {
  const C = red ? ['#5a0f1c', '#e43b44', '#ffcd75'] : ['#2a1258', '#8a4af0', '#7ff7ff'], cy = GROUND - 24;
  for (let y = -20; y <= 20; y++) { const w = 11 * Math.sqrt(1 - (y / 21) ** 2); _pxR(C[0], x - w, cy + y, w * 2, 1); }
  for (let i = 0; i < 90; i++) { const u = (i / 90 + T * 0.18) % 1, a = i * 0.42 + T * 2.6, r = 1 - u; _pxR(u > 0.7 ? '#ffffff' : i % 3 ? C[1] : C[2], x + Math.cos(a) * 10 * r, cy + Math.sin(a) * 20 * r, 2, 1); }
  const cv = stSpr('portal' + (red ? 1 : 0), 44, 56, d => { const s = cloth5(red ? '#6a4a52' : '#7a7a98'); for (let a = -3.35; a < 0.22; a += 0.05) for (let r = 0; r < 6; r++) d.at(22 + Math.cos(a) * (13 + r), 30 + Math.sin(a) * (21 + r), Math.floor((a + 4) * 3.2) % 2 ? (r < 2 ? s.D : r > 4 ? s.w : s.m) : r < 2 ? s.D : s.l); for (const s1 of [-1, 1]) mbx(d, 22 + s1 * 16 - 4, 31, 8, 21, s); mbx(d, 1, 51, 13, 3, s); mbx(d, 31, 51, 13, 3, s); mel(d, 22, 6, 4, 4, cloth5(C[2])); for (const s1 of [-1, 1]) for (const y of [35, 42]) d.box(22 + s1 * 16 - 1, y, 2, 4, C[2]); });
  ctx.drawImage(cv, Math.round(x - 22), GROUND - 54);
  if (Math.random() < 0.3) parts.push({ x: x + rand(-10, 10), y: cy + rand(-18, 18), vx: 0, vy: -18, g: 0, life: 0.6, max: 0.6, color: C[2], size: 1 });
}
// ---------- 보스방 ---------- 지역 색을 입힌 무대
function drawArenaHD(reg) {
  const w = level.wall || 12, c = cloth5(mixHex(lit(reg.dirt, 0.25), '#5a5470', 0.55)), acc = lit(reg.ground, 0.15);
  const key = 'arena' + reg.ground, cv = stSpr(key, 44, 160, d => { mbx(d, 14, 0, w, 156, c); for (let y = 6; y < 150; y += 13) { d.box(14, y, w, 1, c.D); d.box(14 + (y % 2 ? 4 : 8), y, 1, 13, c.D); } mbx(d, 12, 0, w + 4, 7, c); mbx(d, 12, 143, w + 4, 7, c); for (const y of [9, 138]) d.box(14, y, w, 2, acc); });
  for (let x = 0; x < W; x += 20) { const o = (x / 20) % 2; _pxR(o ? c.m : c.M, x, GROUND, 20, 9); _pxR(c.l, x, GROUND + 1, 19, 1); _pxR(HD_INK, x + 19, GROUND, 1, 9); } _pxR(acc, 0, GROUND, W, 1); _pxR(HD_INK, 0, GROUND + 9, W, 1);
  for (const x of [0, W - w]) { ctx.drawImage(cv, x - 14, 0); const bx = x ? x - 5 : x + w + 5; _pxR(HD_INK, bx - 6, 66, 12, 5); _pxR(c.l, bx - 5, 67, 10, 2); hzFlame(bx, 66, 10, 13 + Math.sin(T * 9 + x) * 2, x); }
}
