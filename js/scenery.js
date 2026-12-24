// ===================== 배경 (v0.40) =====================
// 하늘(도트 그라데이션) → 구름(흘러감) → 먼 언덕 → 가까운 언덕 → 땅. 층마다 다른 속도로 움직여요.
const _bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (_bay[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixHex = (a, b, t) => { const p = hexRgb(a), q = hexRgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// 위에서 아래로, 색 사이를 점무늬로 부드럽게 이어요
function ditherSky(g, W, H, stops, steps = 5) {
  const pal = [], n = (stops.length - 1) * steps;
  for (let i = 0; i <= n; i++) { const k = Math.min(stops.length - 2, Math.floor(i / steps)); pal.push(hexRgb(mixHex(stops[k], stops[k + 1], (i - k * steps) / steps))); }
  const im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / (H - 1) * n, c = pal[Math.min(n, Math.floor(v) + (v % 1 > bayer(x, y) ? 1 : 0))], o = (y * W + x) * 4;
    im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
// 언덕: 능선 밝은 테두리 + 아래로 갈수록 다른 색이 점무늬로 섞여요
function ridge(g, W, base, hf, col, rim, low, step) {
  for (let x = 0; x < W; x++) {
    const h = Math.round(hf(Math.floor(x / step) * step)), top = base - h;
    g.fillStyle = col; g.fillRect(x, top, 1, h);
    g.fillStyle = low; for (let y = top + 4; y < base; y++) if ((y - top) / h * 1.15 - 0.25 > bayer(x, y)) g.fillRect(x, y, 1, 1);
    g.fillStyle = rim; g.fillRect(x, top, 1, 1); if ((x * 7 + h) % 5 < 2) g.fillRect(x, top + 1, 1, 1);
  }
}
function puffCloud(g, W, x, y, s, col, sh) {
  const put = (c, px, py, w, h) => { g.fillStyle = c; for (const o of [-W, 0, W]) g.fillRect(px + o, py, w, h); };
  const rows = [[8, 7], [5, 14], [2, 21], [0, 26], [1, 24]];
  rows.forEach(([o, w], i) => { put(i >= 3 ? sh : col, x + Math.round(o * s), y + i * 2, Math.round(w * s), 2); });
  put(col, x + Math.round(16 * s), y + 2, Math.round(8 * s), 4); put(sh, x + Math.round(5 * s), y + 6, Math.round(5 * s), 1);
}
function disc(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2, 1); } }
function glowDisc(g, W, cx, cy, r, col, a) { g.fillStyle = col; g.globalAlpha = a; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d < 1 && 1 - d > bayer(cx + x, cy + y)) g.fillRect(cx + x, cy + y, 1, 1); } g.globalAlpha = 1; }
function groundStrip(g, W, H, G, top, dark, dirt, rnd, grass) {
  const lit = mixHex(top, '#ffffff', 0.3), deep = mixHex(dirt, '#0b0a12', 0.38), pale = mixHex(dirt, '#ffffff', 0.16);
  g.fillStyle = dirt; g.fillRect(0, G, W, H - G);
  g.fillStyle = deep; for (let y = G + 8; y < H; y++) for (let x = 0; x < W; x++) if ((y - G - 8) / (H - G - 8) > bayer(x, y)) g.fillRect(x, y, 1, 1);
  for (let i = 0; i < W / 9; i++) {   // 흙 속 돌멩이
    const x = Math.floor(rnd() * W), y = G + 11 + Math.floor(rnd() * (H - G - 15)), w = 2 + Math.floor(rnd() * 4);
    g.fillStyle = deep; g.fillRect(x, y + 1, w, 2); g.fillStyle = pale; g.fillRect(x, y, w - 1, 1);
  }
  let d = 5;
  for (let x = 0; x < W; x++) {   // 울퉁불퉁 내려오는 겉흙·풀
    if (rnd() < 0.45) d = 4 + Math.floor(rnd() * 5);
    g.fillStyle = dark; g.fillRect(x, G, 1, d + 1); g.fillStyle = top; g.fillRect(x, G, 1, d - 1);
  }
  g.fillStyle = lit; g.fillRect(0, G, W, 1);
  if (grass) for (let i = 0; i < W / 7; i++) { const x = Math.floor(rnd() * W), h = 2 + Math.floor(rnd() * 3); g.fillStyle = i % 3 ? dark : top; g.fillRect(x, G - h, 1, h); g.fillRect(x + 2, G - h + 1, 1, h - 1); }
}
const _bgCache = new Map();
function getBgLayers(ri, W, H, GROUND) {
  const key = ri + ':' + W + ':' + H; if (_bgCache.has(key)) return _bgCache.get(key);
  const reg = REGIONS[ri], rnd = mulberry32(1234 + ri * 99), L = {}, G = GROUND;
  const layer = k => { L[k] = mkCanvas(W, H); return L[k].getContext('2d'); };
  const lum = hexRgb(reg.sky[2]).reduce((a, b) => a + b, 0) / 765, dark = lum < 0.35;
  // 하늘
  let g = layer('sky');
  ditherSky(g, W, G, [reg.sky[0], reg.sky[1], reg.sky[2], mixHex(reg.sky[2], reg.far, 0.35)]);
  if (reg.deco === 'sun') { glowDisc(g, W, 255, 44, 40, '#fff1b5', 0.55); g.fillStyle = '#fff1b5'; disc(g, 255, 44, 17); g.fillStyle = '#ffe08a'; disc(g, 255, 44, 14); g.fillStyle = '#fff6d0'; disc(g, 251, 40, 6); }
  if (reg.deco === 'moon' || (dark && reg.deco === 'cloud')) {
    for (let i = 0; i < 60; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * 95), big = rnd() < 0.12; g.fillStyle = rnd() < 0.5 ? '#f4f4f4' : '#b8a0c8'; g.fillRect(x, y, 1, 1); if (big) { g.globalAlpha = 0.5; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; } }
  }
  if (reg.deco === 'moon' && !['rift', 'void', 'ash', 'star'].includes(RG_STYLE[ri])) { glowDisc(g, W, 258, 52, 30, '#ffd0e0', 0.35); g.fillStyle = '#ffd0e0'; disc(g, 258, 52, 13); g.fillStyle = '#e0a8c4'; disc(g, 262, 55, 3); disc(g, 253, 48, 2); g.fillRect(256, 58, 3, 2); }
  // 구름
  g = layer('cloud');
  const cc = { cloud: '#ffffff', snow: '#eaf2ff', sun: mixHex(reg.sky[2], '#ffffff', 0.45) }[reg.deco] || null;
  if (cc) { const c = dark ? mixHex(reg.sky[1], '#ffffff', 0.3) : cc; for (let i = 0; i < 5; i++) puffCloud(g, W, Math.floor(i * W / 5 + rnd() * 40), 42 + Math.floor(rnd() * 34), 0.8 + rnd() * 0.7, c, mixHex(c, reg.sky[1], 0.45)); }
  else L.cloud = null;
  // 먼 언덕
  g = layer('far');
  const haze = mixHex(reg.far, reg.sky[2], dark ? 0.1 : 0.28);
  if (reg.deco === 'volcano') {
    g.fillStyle = mixHex(reg.far, '#0b0a12', 0.35); for (let y = 0; y < 74; y++) { const w = 22 + y * 1.5; g.fillRect((150 - w / 2) | 0, G - 104 + y, w | 0, 1); }
    glowDisc(g, W, 150, G - 106, 26, '#ff7a2a', 0.5);
    g.fillStyle = '#ff7a2a'; g.fillRect(139, G - 104, 22, 3); g.fillStyle = '#ffcd75'; g.fillRect(143, G - 105, 14, 2);
    for (let y = 0; y < 46; y++) { g.fillStyle = y % 7 < 2 ? '#ffcd75' : '#e4482a'; g.fillRect(146 + Math.round(Math.sin(y * 0.3) * 2), G - 101 + y, 2, 1); g.fillRect(153 + Math.round(Math.cos(y * 0.25) * 3) + (y >> 2), G - 101 + y, 2, 1); }
  }
  ridge(g, W, G, x => 57 + Math.sin(x * TAU2 + ri) * 14 + Math.sin(x * TAU5) * 7 + Math.sin(x * TAU9 * 3) * 1.6, haze, mixHex(haze, '#ffffff', dark ? 0.12 : 0.25), mixHex(reg.far, reg.near, 0.35), 2);
  if (reg.deco === 'snow') for (let x = 0; x < W; x += 2) { const h = 57 + Math.sin(x * TAU2 + ri) * 14 + Math.sin(x * TAU5) * 7; if (h > 60) { g.fillStyle = '#ffffff'; g.fillRect(x, Math.round(G - h), 2, 3 + Math.round((h - 60) * 0.5) + (x % 6 ? 0 : 3)); } }
  if (reg.deco === 'crystal') for (let i = 0; i < 9; i++) { const x = Math.floor(rnd() * (W - 8)) + 4, y = 66 + Math.floor(rnd() * 46), s = 5 + Math.floor(rnd() * 5); glowDisc(g, W, x, y + 3, 9, '#73eff7', 0.35); for (let k = 0; k < s; k++) { const w = k < 2 ? 1 : 2; g.fillStyle = '#73eff7'; g.fillRect(x - w, y - 2 + k, w, 1); g.fillStyle = '#41a6f6'; g.fillRect(x, y - 2 + k, w, 1); } }
  // 가까운 언덕
  g = layer('near');
  const nLow = mixHex(reg.near, '#0b0a12', 0.28);
  ridge(g, W, G, x => 26 + Math.sin(x * TAU3 + 2 + ri) * 8 + Math.sin(x * TAU9) * 3 + Math.sin(x * TAU9 * 4) * 1.2, reg.near, mixHex(reg.near, '#ffffff', dark ? 0.12 : 0.26), nLow, 1);
  if (reg.deco === 'tree') for (let i = 0; i < 11; i++) {
    const x = Math.floor(6 + i * W / 11 + rnd() * 12), h = 38 + Math.floor(rnd() * 30), c = mixHex(reg.near, '#06141a', i % 2 ? 0.3 : 0.48), hi = mixHex(c, '#ffffff', 0.13);
    for (const o of [-W, 0, W]) { g.fillStyle = '#2a1e18'; g.fillRect(x + o - 1, G - 9, 3, 9); for (let y = 0; y < h; y++) { const w = Math.max(1, Math.floor((y % 11) * 0.9 + y * 0.32)); g.fillStyle = c; g.fillRect(x + o - (w >> 1), G - 8 - h + y, w, 1); g.fillStyle = hi; g.fillRect(x + o - (w >> 1), G - 8 - h + y, Math.max(1, w >> 2), 1); } }
  }
  if (reg.deco === 'swamp') {
    for (let i = 0; i < 6; i++) { const x = Math.floor(18 + i * 54 + rnd() * 18), h = 34 + Math.floor(rnd() * 22); g.fillStyle = '#23241c'; g.fillRect(x, G - h, 3, h); g.fillRect(x - 1, G - 6, 5, 6); for (const [d, y, l] of [[-1, 0.75, 9], [1, 0.62, 11], [-1, 0.45, 6]]) for (let k = 0; k < l; k++) g.fillRect(x + 1 + d * (k + 1), Math.round(G - h * y - k * 0.7), 1, 2); }
    g.fillStyle = '#c8dcc8'; g.globalAlpha = 0.3; for (let y = G - 34; y < G; y++) for (let x = 0; x < W; x++) if ((Math.sin(y * 0.42) * 0.5 + Math.sin(x * TAU3 + y * 0.3) * 0.35) > bayer(x, y)) g.fillRect(x, y, 1, 1); g.globalAlpha = 1;
  }
  if (reg.deco === 'sun') for (let i = 0; i < 5; i++) { const x = Math.floor(20 + i * 62 + rnd() * 24), h = 12 + Math.floor(rnd() * 10); g.fillStyle = mixHex(reg.near, '#3f5a2a', 0.65); g.fillRect(x, G - h, 3, h); g.fillRect(x - 4, G - h + 5, 2, 5); g.fillRect(x - 4, G - h + 9, 4, 2); g.fillRect(x + 5, G - h + 3, 2, 5); g.fillRect(x + 3, G - h + 7, 4, 2); }
  bgFeature(L, ri, W, H, G, reg, rnd);   // v0.44: 지역마다 다른 풍경
  // 땅
  groundStrip(layer('ground'), W, H, G, reg.ground, reg.groundDark, reg.dirt, rnd, !['crystal', 'sun', 'volcano', 'snow'].includes(reg.deco));
  _bgCache.set(key, L); return L;
}
const _bgFlat = new Map();
function getBackground(ri, W, H, GROUND) {   // 스토리 장면용: 한 장으로 합친 것
  if (isRetro()) return retroBackground(ri, W, H, GROUND);
  const key = ri + ':' + W; if (_bgFlat.has(key)) return _bgFlat.get(key);
  const L = getBgLayers(ri, W, H, GROUND), cv = mkCanvas(W, H), g = cv.getContext('2d');
  for (const k of ['sky', 'cloud', 'far', 'near', 'ground']) if (L[k]) g.drawImage(L[k], 0, 0);
  _bgFlat.set(key, cv); return cv;
}
function drawBackground(ctx, ri, cam, W, H, GROUND, T, still) {
  if (isRetro()) { retroDrawBackground(ctx, ri, cam, W, H, GROUND); return; }
  const L = getBgLayers(ri, W, H, GROUND);
  const tile = (cv, off) => { const o = -(((Math.round(off) % W) + W) % W); ctx.drawImage(cv, o, 0); if (o) ctx.drawImage(cv, o + W, 0); };
  ctx.drawImage(L.sky, 0, 0);
  if (L.cloud) tile(L.cloud, cam * 0.08 + (still ? 0 : T * 2.5));
  tile(L.far, cam * 0.2); tile(L.near, cam * 0.45); tile(L.ground, cam);
}
let _townSky = null;
function getTownSky(W, H, GROUND) {
  if (isRetro()) return retroTownSky(W, H, GROUND);
  if (_townSky) return _townSky;
  const cv = mkCanvas(W, H), g = cv.getContext('2d');
  // v0.44: 맑고 파란 하늘
  ditherSky(g, W, GROUND, ['#2f8ae8', '#56aef4', '#8fd2fa', '#d4f2ff']);
  glowDisc(g, W, 262, 34, 34, '#fffbe0', 0.6); g.fillStyle = '#fff6c0'; disc(g, 262, 34, 11); g.fillStyle = '#ffffff'; disc(g, 260, 32, 7);
  const rnd = mulberry32(55);
  for (let i = 0; i < 6; i++) puffCloud(g, W, 8 + i * 54 + Math.floor(rnd() * 16), 34 + Math.floor(rnd() * 44), 0.8 + rnd() * 0.8, '#ffffff', '#c4e2f8');
  ridge(g, W, GROUND, x => 54 + Math.sin(x * TAU2 + 1) * 9 + Math.sin(x * TAU5) * 5, '#8cc4d8', '#b4e0e8', '#74aec8', 2);
  ridge(g, W, GROUND, x => 36 + Math.sin(x * TAU3) * 7 + Math.sin(x * TAU9) * 2, '#5cb070', '#8ad68a', '#4a9660', 1);
  _townSky = cv; return cv;
}
