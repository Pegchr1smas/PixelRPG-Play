// ===================== 새 스킬 이펙트 (v0.42) =====================
// 그림만 바뀌어요. 위력·판정·시간은 game.js / skills.js 그대로예요.
const FXC = {   // [가장자리 빛, 밝은색, 본색, 어두운색]
  steel: ['#ffffff', '#e8f4ff', '#9cc4e8', '#4a78b8'], cyan: ['#ffffff', '#c8fbff', '#4fdcf8', '#1c78c8'], gold: ['#ffffff', '#fff2a8', '#ffc42e', '#d8701a'],
  fire: ['#fffbe0', '#ffe27a', '#ff8a24', '#c8321e'], void: ['#ffffff', '#f4c0ff', '#b84df0', '#4a1a9a'], green: ['#ffffff', '#dcffb0', '#7fe04a', '#2a8a3a'],
  holy: ['#ffffff', '#fffbe0', '#ffe28a', '#e8a83a'], ice: ['#ffffff', '#d8f8ff', '#7fd8f8', '#2a80c8'], red: ['#ffffff', '#ffc0b0', '#f0504a', '#8a1a34'], inf: ['#ffffff', '#c8f8ff', '#9a80ff', '#4a2ab8'], pink: ['#ffffff', '#ffd0f0', '#ff5ab0', '#8a1a7a'],
};
const _fr = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const fxHueSet = o => [ '#ffffff', rainbow(o, 86), rainbow(o + 2, 68), rainbow(o + 5, 45) ];
// 끝이 뾰족한 초승달 (베기)
function fxCrescent(cx, cy, r, a0, a1, th, C, { face = 1, sy = 1, alpha = 1, tail = 0 } = {}) {
  const n = Math.max(10, Math.ceil(r * Math.abs(a1 - a0) * 1.25)), A = ctx.globalAlpha;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + (a1 - a0) * u, w = th * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)), 0.8) * (0.35 + 0.65 * u), ca = Math.cos(a) * face, sa = Math.sin(a) * sy;
    ctx.globalAlpha = A * alpha * (tail ? 0.15 + 0.85 * Math.pow(u, tail) : 1);
    for (let k = 0; k < w; k++) { const q = k / th; ctx.fillStyle = k < 1.2 ? C[0] : q < 0.4 ? C[1] : q < 0.75 ? C[2] : C[3]; ctx.fillRect(Math.round(cx + ca * (r - k)), Math.round(cy + sa * (r - k)), 1, 2); }
  }
  ctx.globalAlpha = A;
}
// 양 끝이 뾰족한 빛줄기
function fxLens(x, y, ang, len, th, C, alpha = 1) {
  const A = ctx.globalAlpha, c = Math.cos(ang), s = Math.sin(ang), n = Math.ceil(len); ctx.globalAlpha = A * alpha;
  for (let i = 0; i <= n; i++) { const u = i / n, w = th * Math.pow(Math.sin(Math.PI * u), 1.3), d = (u - 0.5) * len, px = x + c * d, py = y + s * d;
    const h = Math.max(1, w); ctx.fillStyle = C[2]; if (Math.abs(c) > Math.abs(s)) { ctx.fillRect(Math.round(px), Math.round(py - h / 2), 1, Math.ceil(h)); if (h > 2) { ctx.fillStyle = C[0]; ctx.fillRect(Math.round(px), Math.round(py - h / 4), 1, Math.ceil(h / 2)); } } else { ctx.fillRect(Math.round(px - h / 2), Math.round(py), Math.ceil(h), 1); if (h > 2) { ctx.fillStyle = C[0]; ctx.fillRect(Math.round(px - h / 4), Math.round(py), Math.ceil(h / 2), 1); } } }
  ctx.globalAlpha = A;
}
function fxDisc(cx, cy, r, c, sy = 1) { ctx.fillStyle = c; const R = Math.max(0, r * sy); for (let y = -Math.floor(R); y <= R; y++) { const w = Math.sqrt(Math.max(0, 1 - (y / (R || 1)) ** 2)) * r; if (w >= 0.5) ctx.fillRect(Math.round(cx - w), Math.round(cy + y), Math.max(1, Math.round(w * 2)), 1); } }
function fxRing(cx, cy, rx, ry, w, c, from = 0, to = 6.2832, gap = 0) { const n = Math.ceil(Math.max(rx, ry) * 6.4 * (to - from) / 6.2832); ctx.fillStyle = c; for (let i = 0; i < n; i++) { if (gap && i % gap === 0) continue; const a = from + (to - from) * i / n; ctx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), w, w); } }
function fxBolt(x1, y1, x2, y2, seed, C, w = 1, branch = true) {
  const n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / 9)), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; let px = x1, py = y1;
  const seg = (ax, ay, bx, by, k) => { const m = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let i = 0; i <= m; i++) { const x = ax + (bx - ax) * i / m, y = ay + (by - ay) * i / m; if (k > 1) { ctx.fillStyle = C[3]; ctx.globalAlpha = _ba * 0.45; ctx.fillRect(Math.round(x - k), Math.round(y - 1), k * 2 + 1, 3); ctx.globalAlpha = _ba; } ctx.fillStyle = C[2]; ctx.fillRect(Math.round(x - k / 2), Math.round(y), k + 1, 1); ctx.fillStyle = C[0]; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, k - 1), 1); } };
  const _ba = ctx.globalAlpha;
  for (let i = 1; i <= n; i++) { const o = i === n ? 0 : (_h1(seed + i * 7.3) - 0.5) * 13, x = x1 + dx * i / n + nx * o, y = y1 + dy * i / n + ny * o; seg(px, py, x, y, w); if (branch && _h1(seed + i * 3.1) > 0.68 && i < n) { const s = _h1(seed + i) > 0.5 ? 1 : -1, bx = x + s * (6 + _h1(seed + i * 2) * 10), by = y + 5 + _h1(seed + i * 5) * 10; seg(x, y, bx, by, 1); } px = x; py = y; }
}
function fxFlame(x, y, h, w, seed, C, dirx = 0, diry = -1) {   // 살아 있는 불꽃 덩어리
  for (let i = 0; i < 12; i++) { const c = T * (2 + _h1(seed + i)) + _h1(seed + i * 3), p = c % 1, o = (_h1(seed + i * 5 + Math.floor(c)) - 0.5) * w * (1 - p * 0.5), r = Math.max(1, (1 - p) * w * 0.36); fxDisc(x + o + dirx * p * h, y + diry * p * h + Math.sin(p * 6 + i) * 1.2 * dirx, r, p < 0.2 ? C[1] : p < 0.5 ? C[2] : C[3]); }
}
function fxSpikes(x, w, dir, h, seed, C, stone) {   // 땅에서 솟는 바위 가시
  const n = Math.max(3, Math.round(w / 5));
  for (let i = 0; i < n; i++) { const k = dir > 0 ? i / (n - 1) : 1 - i / (n - 1), hh = h * (0.45 + 0.55 * k) * (0.7 + 0.5 * _h1(seed + i)), bx = x + (i + 0.5) * w / n, bw = 3 + hh * 0.2;
    for (let j = 0; j < hh; j++) { const u = j / hh, ww = bw * (1 - u), lx = bx - ww + dir * u * 4; ctx.fillStyle = stone[2]; ctx.fillRect(Math.round(lx), Math.round(GROUND - j - 1), Math.ceil(ww * 2), 1); ctx.fillStyle = stone[0]; ctx.fillRect(Math.round(lx), Math.round(GROUND - j - 1), Math.max(1, Math.ceil(ww * 0.7)), 1); if (u > 0.72) { ctx.fillStyle = C[1]; ctx.fillRect(Math.round(lx), Math.round(GROUND - j - 1), Math.max(1, Math.ceil(ww * 2)), 1); } }
    _fr(bx - bw, GROUND - 2, bw * 2, 2, C[2]); _fr(bx - bw + 1, GROUND - 1, bw * 2 - 2, 1, C[0]); }
}
const fxLastCd = {}; let fxCast = [], fxCastT = 0;
const CAST_COL = { smash: 'gold', wave: 'cyan', spin: 'steel', heal: 'green', special: 'pink' };
const swingSet = it => (hero.big ? FXC.fire : it && (it.inf || it.tier >= INFINITE_TIER) ? FXC.inf : it && it.tier >= DIVINE_TIER ? FXC.holy : it && it.ench ? ({ fire: FXC.fire, ice: FXC.ice, poison: FXC.green, bolt: FXC.gold })[it.ench.k] || FXC.steel : it && it.tier === AWAKEN_TIER ? fxHueSet(Math.floor(T * 12)) : it && it.tier === 7 ? FXC.fire : it && it.tier === 6 ? FXC.pink : it && it.tier === 5 ? FXC.cyan : it && it.tier === 4 ? FXC.gold : FXC.steel);

function drawEffectsHD() {
  const dt = clamp(T - fxCastT, 0, 0.1); fxCastT = T;
  const hx = heroCx(), hy = hero.y + 14, it = S.eq.weapon, F = hero.face;
  // 스킬을 쓰는 순간: 발밑 마법진
  for (const k in hero.cds) { const v = hero.cds[k], o = fxLastCd[k] || 0; if (v > o + 0.4 && scene !== 'title') { const lv = (S.skillLv && S.skillLv[k]) || 0; fxCast.push({ k, t: 0, lv, x: hx }); if (k === 'heal') for (let i = 0; i < 14; i++) parts.push({ x: hx + rand(-16, 16), y: hero.y + rand(4, 28), vx: 0, vy: rand(-45, -18), g: 0, life: rand(0.5, 1), max: 1, color: pick(['#dcffb0', '#7fe04a', '#ffffff']), size: 1 }); } fxLastCd[k] = v; }
  for (const c of fxCast) { c.t += dt; const p = c.t / 0.55; if (p >= 1) continue; const C = c.lv >= 3 ? FXC.void : c.lv >= 2 ? FXC.gold : FXC[CAST_COL[c.k] || 'cyan'], r = 10 + Math.sqrt(p) * (16 + c.lv * 4), y = hero.y + 28;
    ctx.globalAlpha = 1 - p; fxRing(hx, y, r, r * 0.28, 1, C[2]); fxRing(hx, y, r * 0.72, r * 0.2, 1, C[1], T * 5, T * 5 + 6.2832, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + T * 4; _fr(hx + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.24 - p * 14, 1, 5 * (1 - p) + 1, C[1]); }
    if (c.k === 'heal') { ctx.globalAlpha = (1 - p) * 0.35; for (let i = -9; i <= 9; i++) _fr(hx + i, hero.y - 26 + Math.abs(i) * 1.5, 1, 54 - Math.abs(i) * 1.5, Math.abs(i) < 3 ? C[0] : C[1]); ctx.globalAlpha = 1 - p; for (let i = 0; i < 4; i++) { const q = (p + i * 0.2) % 1, px = hx + [-13, 11, -5, 15][i], py = hero.y + 22 - q * 34; _fr(px - 2, py, 5, 1, C[2]); _fr(px, py - 2, 1, 5, C[2]); _fr(px, py, 1, 1, '#ffffff'); } } }
  ctx.globalAlpha = 1; fxCast = fxCast.filter(c => c.t < 0.55);

  // 기본 공격 베기
  if (hero.swing > 0 && hero.swingMult > 0 && hero.swingStyle === 'swing') {
    const pr = 1 - hero.swing / hero.swingDur, C = swingSet(it), e = 1 - Math.pow(1 - Math.min(1, pr * 1.35), 2.4), big = hero.big, r = ({ 22: 20, 30: 31, 38: 37 }[weaponType().range] || 30) * (big ? 1.35 : 1), al = pr < 0.55 ? 1 : 1 - (pr - 0.55) / 0.45, a1 = -2.0 + e * 3.1, a0 = Math.max(-2.0, a1 - 2.3 * (1 - pr * 0.45));
    fxCrescent(hx + F * 2, hy - 2, r, a0, a1, big ? 13 : 8, C, { face: F, alpha: al, tail: 1.1 });
    if (big) fxCrescent(hx + F * 2, hy - 2, r * 0.68, a0 + 0.25, a1 - 0.1, 6, C, { face: F, alpha: al * 0.7, tail: 1.3 });
    if (Math.random() < 0.8 * al) { const a = a1; parts.push({ x: hx + F * (2 + Math.cos(a) * r), y: hy - 2 + Math.sin(a) * r, vx: F * rand(10, 50), vy: rand(-25, 25), g: big ? 60 : 0, life: 0.3, max: 0.3, color: pick([C[1], C[2]]), size: big ? 2 : 1 }); }
  }
  if (hero.swing > 0 && hero.swingStyle === 'thrust' && hero.swingMult > 0) {
    const pr = 1 - hero.swing / hero.swingDur, C = swingSet(it), L = Math.sin(pr * Math.PI) * hero.swingRange + 8, x0 = F > 0 ? hero.x + hero.w - 4 : hero.x + 4;
    fxLens(x0 + F * L * 0.55, hero.y + 12, 0, L * 1.1, hero.big ? 11 : 6, C, 0.95); if (L > 14) for (let i = 0; i < 3; i++) fxRing(x0 + F * L * (0.35 + i * 0.25), hero.y + 12, 2 - i * 0.4, 6 - i * 1.6, 1, C[1], F > 0 ? -1.5 : 1.6, F > 0 ? 1.5 : 4.7);
  }
  // 회전 스킬
  if (hero.spin > 0) {
    const R = hero.spinR || 46, st = hero.spinStyle, C = hero.spin3 || hero.spinLv >= 3 ? FXC.void : st === 'axe' ? FXC.fire : st === 'spear' ? FXC.cyan : st === 'blade' ? FXC.red : hero.spinLv >= 2 ? FXC.gold : FXC.steel, sp = T * (st === 'blade' ? 24 : 17), n = hero.spinLv >= 2 ? 3 : 2;
    for (let i = 0; i < n; i++) { const a = sp + i * 6.2832 / n; fxCrescent(hx, hy + 2, R, a - 1.9, a, 8 + (hero.spinLv || 0) * 1.5, C, { sy: 0.4, tail: 1.4 }); fxCrescent(hx, hy - 6, R * 0.72, a - 1.2 + 0.9, a + 0.9, 4, C, { sy: 0.4, tail: 1.6, alpha: 0.6 }); }
    ctx.globalAlpha = 0.5; fxRing(hx, hero.y + 28, R * (0.8 + (T * 2.2 % 1) * 0.35), 5, 1, C[1], 0, 6.2832, 3); ctx.globalAlpha = 1;
    if (Math.random() < 0.7) parts.push({ x: hx + rand(-R, R), y: hero.y + rand(18, 28), vx: rand(-20, 20), vy: rand(-70, -20), g: 60, life: 0.4, max: 0.4, color: pick([C[1], C[2], '#c8b89a']), size: 1 });
  }
  drawInfHits();
  for (const p of world.projs) fxProj(p);
  // 창 꿰뚫기 · 화염구
  const th = world.thrust;
  if (th) { const a = th.t / 0.25, L = Math.abs(th.x1 - th.x0), d = Math.sign(th.x1 - th.x0) || 1, C = th.lv >= 3 ? FXC.void : th.lv >= 2 ? FXC.gold : FXC.cyan, x0 = d > 0 ? th.x0 : th.x0 - L;
    for (let i = 0; i < L; i += 1) { const u = d > 0 ? i / L : 1 - i / L, w = (3 + th.lv * 2) * a * (1 - Math.pow(u, 5)) * (0.75 + 0.25 * Math.sin(i * 0.5 - T * 60)); _fr(x0 + i, th.y - w, 1, w * 2, C[2]); _fr(x0 + i, th.y - w * 0.5, 1, w, C[0]); }
    ctx.globalAlpha = a; for (let i = 0; i < 4 + th.lv; i++) { const q = i / (4 + th.lv), rr = (6 + th.lv * 2) * (1.6 - a); fxRing(th.x0 + d * L * (0.12 + q * 0.75), th.y, rr * 0.35, rr, 1, C[1]); } ctx.globalAlpha = 1; }
  const fb = world.fireball;
  if (fb) fxBlast(fb.x, fb.y, fb.r, 1 - fb.t / 0.3, FXC.fire, 3);
  // 타격 불꽃
  for (const s of sparks) { if (s.size > 40) {   // 아주 큰 폭발: 캐릭터를 덮지 않게 퍼져 나가는 고리로
      const p = 1 - s.life / s.max, R = s.size * (0.35 + Math.sqrt(p) * 0.85), c1 = lit(s.color[0] === '#' ? s.color : '#ffffff', 0.55); ctx.globalAlpha = 1 - p; fxRing(s.x, s.y, R, R * 0.8, 3, s.color); fxRing(s.x, s.y, R * 0.9, R * 0.72, 1, '#ffffff'); fxRing(s.x, GROUND - 2, R * 1.15, 6, 1, c1);
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + s.x, d = R * 1.05; fxLens(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.8, a, 18 * (1 - p) + 4, 3, ['#ffffff', c1, s.color, s.color]); } continue; }
    const p = 1 - s.life / s.max, r = s.size * (0.55 + p * 0.75), C = [ '#ffffff', lit(s.color[0] === '#' ? s.color : '#ffffff', 0.55), s.color, s.color ]; ctx.globalAlpha = 1 - p * p; const n = s.size > 20 ? 8 : 4, off = s.size > 20 ? 0 : 0.5; for (let i = 0; i < n; i++) fxLens(s.x, s.y, off + i * Math.PI / n, r * (i % 2 ? 1.15 : 2), Math.max(1, s.size * 0.16 * (1 - p)), C); if (s.size > 10) { ctx.globalAlpha = (1 - p) * 0.8; fxRing(s.x, s.y, r * 0.8, r * 0.8, 1, C[1]); } fxDisc(s.x, s.y, s.size * 0.22 * (1 - p), '#ffffff'); }
  ctx.globalAlpha = 1;
  for (const s of slashes) { const p = 1 - s.life / s.max, c = s.color || '#ffd23f', C = ['#ffffff', lit(c, 0.5), c, c]; fxLens(s.x, s.y, s.ang, s.len * (0.9 + p * 0.7), 6 * (1 - p) + 1, C, Math.min(1, s.life / s.max * 2.2)); }
  const tick = Math.floor(T * 22);
  for (const z of zaps) { ctx.globalAlpha = Math.min(1, z.life * 8); fxBolt(z.x1, z.y1, z.x2, z.y2, tick + z.x1, FXC.gold, 1, false); fxDisc(z.x2, z.y2, 3, '#ffffff'); }
  for (const b of bolts) { const a = Math.min(1, b.life * 5); ctx.globalAlpha = a; const sd = b.x * 0.7 + tick, C = S.cls === 'mage' ? FXC.inf : FXC.gold; fxBolt(b.x + (_h1(sd) - 0.5) * 30, -4, b.x, b.y, sd, C, 3); ctx.globalAlpha = a * 0.8; fxDisc(b.x, b.y - 2, 9 * a + 3, C[2], 0.4); fxDisc(b.x, b.y - 2, 6 * a + 1, '#ffffff', 0.4); fxRing(b.x, b.y - 1, 20 * (1.3 - a), 5 * (1.3 - a), 1, C[1]); if (Math.random() < 0.5) parts.push({ x: b.x, y: b.y - 3, vx: rand(-90, 90), vy: rand(-90, -20), g: 220, life: 0.35, max: 0.35, color: pick([C[1], C[2]]), size: 1 }); }
  ctx.globalAlpha = 1;
}
// 폭발: 번쩍 → 불덩이 → 연기 고리
function fxBlast(x, y, r, p, C, seed) {
  const A = ctx.globalAlpha;
  if (p < 0.35) { ctx.globalAlpha = A * (1 - p / 0.35); fxDisc(x, y, r * (0.5 + p * 1.4), '#ffffff'); }
  ctx.globalAlpha = A * Math.max(0, 1 - Math.pow(p, 3));
  for (let i = 0; i < 16; i++) { const a = _h1(seed + i) * 6.283, d = Math.sqrt(_h1(seed + i * 3)) * r * (0.35 + p * 0.7), s = r * (0.2 + _h1(seed + i * 7) * 0.2) * (1.15 - p * 0.8); fxDisc(x + Math.cos(a) * d, y + Math.sin(a) * d - p * 6, s, p > 0.6 ? C[3] : C[2]); if (p < 0.75) fxDisc(x + Math.cos(a) * d - s * 0.2, y + Math.sin(a) * d - p * 6 - s * 0.2, s * 0.6, p < 0.4 ? C[0] : C[1]); }
  ctx.globalAlpha = A * (1 - p); fxRing(x, y, r * (0.6 + p * 0.7), r * (0.6 + p * 0.7), 2, C[1]); fxRing(x, y, r * (0.4 + p), r * (0.4 + p) * 0.3, 1, C[0]);
  ctx.globalAlpha = A;
}
// 회복 구역: 땅에 피는 마법진과 빛 기둥
function drawSanctHD(z) {
  const a = Math.min(1, z.t), x = z.x, C = FXC.green; ctx.globalAlpha = a * 0.22; for (let i = -36; i < 36; i++) { const h = 26 + Math.sin(i * 0.35 + T * 3) * 8 + Math.cos(i * 0.14 - T * 2) * 6; _fr(x + i, GROUND - h, 1, h, Math.abs(i) > 32 ? C[2] : C[1]); }
  ctx.globalAlpha = a; fxRing(x, GROUND - 1, 36, 6, 1, C[2]); fxRing(x, GROUND - 1, 28, 4.5, 1, C[1], T * 1.4, T * 1.4 + 6.28, 4); for (let i = 0; i < 8; i++) { const c = T * 0.55 + i / 8, q = c % 1, px = x + (_h1(i + Math.floor(c) * 3) - 0.5) * 66; ctx.globalAlpha = a * Math.sin(q * Math.PI); _fr(px - 1, GROUND - 6 - q * 36, 3, 1, i % 2 ? '#fff4c2' : C[1]); _fr(px, GROUND - 7 - q * 36, 1, 3, i % 2 ? '#fff4c2' : C[1]); } ctx.globalAlpha = 1;
}
function fxProj(p) {
  const x = p.x, y = p.y, d = p.face || Math.sign(p.vx) || 1, cy = y + p.h / 2, sd = Math.floor(p.dist / 14) + (p.y | 0);
  if (p.kind === 'wave') {
    const C = p.rainbow ? fxHueSet(Math.floor(T * 14)) : p.voidP || p.v3 ? FXC.void : p.big ? FXC.gold : FXC.cyan, r = p.h * 0.62, th = p.big ? 13 : 8, cx = d > 0 ? x + p.w - r : x + r;
    for (let i = 2; i > 0; i--) fxCrescent(cx - d * i * (p.big ? 9 : 6), cy, r * (1 - i * 0.08), -1.15, 1.15, th * 0.6, C, { face: d, alpha: 0.3 / i });
    const n = Math.ceil(r * 2.8); for (let i = 0; i <= n; i++) { const u = i / n, a = -1.25 + 2.5 * u, w = th * Math.pow(Math.sin(Math.PI * u), 0.75); for (let k = 0; k < w; k++) { const q = k / th; _fr(cx + Math.cos(a) * (r - k) * d, cy + Math.sin(a) * (r - k), 1, 2, k < 1.5 ? C[0] : q < 0.4 ? C[1] : q < 0.72 ? C[2] : C[3]); } }
    if (p.big) { ctx.globalAlpha = 0.75; for (let i = 0; i < 5; i++) { const q = (T * 5 + i * 0.2) % 1; _fr(x + p.w / 2 - d * q * 34, cy + (_h1(i + Math.floor(T * 5 + i * 0.2)) - 0.5) * p.h, 8 * (1 - q), 1, C[1]); } ctx.globalAlpha = 1; }
  } else if (p.kind === 'tornado') {
    const mx = x + p.w / 2, big = p.w > 40, C = big ? FXC.void : ['#ffffff', '#e4fbff', '#a4e0f4', '#5a9ac8'];
    for (let j = 0; j < p.h; j++) { const u = j / p.h, w = (4 + u * u * p.w * 0.62 + u * 5), ox = Math.sin(T * 9 + u * 5) * 4 * (1 - u * 0.4), yy = p.y + p.h - j; ctx.globalAlpha = 0.5; _fr(mx - w + ox, yy, w * 2, 1, C[2]); ctx.globalAlpha = 0.9; const ph = (u * 7 - T * 5); for (let s = 0; s < 3; s++) { const a = ph * 1.6 + s * 2.1, c = Math.cos(a); if (Math.sin(a) > -0.25) _fr(mx + ox + c * w - 2, yy, 2 + w * 0.32 * (1 - Math.abs(c)), 1, s ? C[1] : C[0]); } ctx.globalAlpha = 0.8; _fr(mx + w + ox - 2, yy, 2, 1, C[3]); }
    ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) { const a = T * 8 + i, u = (T * 0.8 + i / 6) % 1, w = 6 + u * p.w * 0.7; _fr(mx + Math.cos(a) * w, p.y + p.h - u * p.h + Math.sin(a) * 3, 2, 2, ['#c8a878', '#8fd05a', C[0]][i % 3]); } fxRing(mx, GROUND - 1, p.w * 0.7, 3, 1, C[1], T * 6, T * 6 + 6.28, 3);
  } else if (p.kind === 'arrow' || p.kind === 'rain') {
    const v = p.kind === 'rain', C = p.big ? FXC.fire : FXC.green, a = v ? Math.PI / 2 : Math.atan2(p.vy, p.vx); ctx.save(); ctx.translate(Math.round(x + p.w / 2), Math.round(cy)); ctx.rotate(a);
    ctx.globalAlpha = 0.75; for (let i = 0; i < (p.big ? 26 : 14); i++) _fr(-9 - i, -((p.big ? 3 : 1.5) * (1 - i / 26)) / 1, 1, (p.big ? 6 : 3) * (1 - i / 26), i < 8 ? C[1] : i < 16 ? C[2] : C[3]); ctx.globalAlpha = 1;
    _fr(-9, -1, 17, 3, HD_INK); _fr(-8, 0, 14, 1, '#c08a50'); _fr(-10, -2, 4, 1, '#ffffff'); _fr(-10, 2, 4, 1, '#ffffff'); _fr(-9, -3, 2, 1, C[2]); _fr(-9, 3, 2, 1, C[2]); _fr(5, -3, 3, 7, HD_INK); _fr(6, -2, 2, 5, '#e8f4ff'); _fr(8, -1, 2, 3, '#ffffff'); _fr(10, 0, 2, 1, '#ffffff'); if (p.big) { ctx.globalAlpha = 0.7; fxDisc(8, 0, 5, C[1]); ctx.globalAlpha = 1; fxDisc(8, 0, 2.5, '#ffffff'); } ctx.restore();
  } else if (p.kind === 'magic') {
    const c = p.divine ? '#ffe28a' : p.col, C = ['#ffffff', lit(c, 0.55), c, lit(c, -0.4)], mx = x + 4, my = y + 4, sp = Math.hypot(p.vx, p.vy) || 1; for (let i = 6; i > 0; i--) { ctx.globalAlpha = 0.6 - i * 0.08; fxDisc(mx - p.vx / sp * i * 4 + Math.sin(T * 20 + i) * 1, my - p.vy / sp * i * 4, 4.5 - i * 0.6, i % 2 ? C[2] : C[3]); } ctx.globalAlpha = 0.35; fxDisc(mx, my, 8 + Math.sin(T * 20), C[2]); ctx.globalAlpha = 1; fxDisc(mx, my, 5, C[3]); fxDisc(mx, my, 4, C[2]); fxDisc(mx - 1, my - 1, 2.4, C[1]); _fr(mx - 2, my - 2, 2, 2, '#ffffff'); for (let i = 0; i < 3; i++) { const a = T * 11 + i * 2.09; _fr(mx + Math.cos(a) * 7, my + Math.sin(a) * 4, 1, 1, '#ffffff'); }
  } else if (p.kind === 'meteor') {
    const C = p.voidP ? FXC.void : FXC.fire, mx = x + p.w / 2, my = y + p.h / 2, r = Math.max(6, p.w * 0.55); ctx.globalAlpha = 0.9; for (let i = 16; i > 0; i--) { const u = i / 16; fxDisc(mx + Math.sin(T * 24 + i) * 2 * u, my - i * 2.6, r * (1 - u * 0.85), u < 0.3 ? C[1] : u < 0.62 ? C[2] : C[3]); } ctx.globalAlpha = 0.3; fxDisc(mx, my, r + 5, C[2]); ctx.globalAlpha = 1; fxDisc(mx, my, r + 1, HD_INK); fxDisc(mx, my, r, p.voidP ? '#3a1a5a' : '#5a3a34'); fxDisc(mx - 1, my - 2, r * 0.7, p.voidP ? '#5a2a8a' : '#7a5044'); _fr(mx - 3, my, 5, 1, C[1]); _fr(mx + 1, my - 3, 1, 5, C[2]); _fr(mx - 2, my + 2, 2, 2, C[2]); fxRing(mx, my + 1, r, r, 1, C[2], 0.3, 2.8); if (Math.random() < 0.8) parts.push({ x: mx + rand(-r, r), y: my - 4, vx: rand(-25, 25), vy: rand(-80, -20), g: 0, life: 0.4, max: 0.4, color: pick([C[1], C[2]]), size: 1 });
  } else if (p.kind === 'shock') {
    const cx = p.w > 22; fxSpikes(x - 2, p.w + 4, d, cx ? 24 : 17, sd * 3, FXC.fire, ['#b8a08a', '#8a7060', '#5a443c']); ctx.globalAlpha = 0.6; for (let i = 0; i < 4; i++) { const q = (T * 3 + i / 4) % 1; fxDisc(x + p.w / 2 - d * (6 + q * 18), GROUND - 2 - q * 8, 3.5 * (1 - q) + 1, i % 2 ? '#d8c4ac' : '#a89078'); } ctx.globalAlpha = 1;
  } else if (p.kind === 'knife') {
    const C = FXC.red; ctx.save(); ctx.translate(Math.round(x + 5), Math.round(y + 3)); ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.globalAlpha = 0.6; for (let i = 0; i < 14; i++) _fr(-7 - i, -1.5 * (1 - i / 14), 1, 3 * (1 - i / 14), i < 5 ? C[1] : C[2]); ctx.globalAlpha = 1; _fr(-6, -2, 6, 5, HD_INK); _fr(0, -3, 7, 7, HD_INK); _fr(7, -1, 3, 3, HD_INK); _fr(-5, -1, 5, 1, '#d84a5a'); _fr(-5, 0, 5, 2, '#8a2038'); _fr(0, -2, 6, 2, '#ffffff'); _fr(0, 0, 6, 3, '#9ab0c8'); _fr(6, -1, 2, 3, '#e8f4ff'); _fr(8, 0, 2, 1, '#ffffff'); ctx.restore();
  } else if (p.kind === 'axeb') {
    const mx = x + p.w / 2, my = cy, r = p.w * 0.62, a = p.spinA || 0, C = p.w > 16 ? FXC.fire : FXC.steel; for (let i = 0; i < 2; i++) fxCrescent(mx, my, r + 4, a + i * Math.PI - 1.7, a + i * Math.PI, 5, C, { tail: 1.5, alpha: 0.8 }); ctx.save(); ctx.translate(Math.round(mx), Math.round(my)); ctx.rotate(a); const s = p.w / 14; const q = (X, Y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X * s, Y * s, w * s, h * s); }; q(-1.6, -8, 3.2, 16, HD_INK); q(-1, -7.5, 2, 15, '#a86c3c'); for (const m of [-1, 1]) { q(m > 0 ? 1 : -8, -6.5, 7, 9, HD_INK); q(m > 0 ? 1.5 : -7, -5.5, 5.5, 7, '#8aa0bc'); q(m > 0 ? 5 : -7, -5.5, 2, 7, '#ffffff'); q(m > 0 ? 1.5 : -4, -5.5, 2.5, 2, '#d8e8f4'); } q(-1.5, -3.5, 3, 3, '#ffd23f'); ctx.restore();
  } else if (p.kind === 'jav' || p.kind === 'parrow' || p.kind === 'ice') {
    const C = p.kind === 'ice' ? FXC.ice : p.kind === 'parrow' ? (p.big ? FXC.cyan : FXC.green) : p.big ? FXC.gold : FXC.steel, L = p.w, a = Math.atan2(p.vy, p.vx), H2 = Math.max(3, p.h * 0.5) + (p.big ? 2 : 1); ctx.save(); ctx.translate(Math.round(x + L / 2), Math.round(cy)); ctx.rotate(a);
    ctx.globalAlpha = 0.55; for (let i = 0; i < L * 0.9; i++) { const u = i / (L * 0.9); _fr(-L / 2 - i, -H2 * (1 - u) * 0.7, 1, H2 * 1.4 * (1 - u), u < 0.3 ? C[1] : u < 0.65 ? C[2] : C[3]); } ctx.globalAlpha = 1;
    if (p.kind === 'ice') { for (let i = -L / 2; i < L / 2; i++) { const u = (i + L / 2) / L, h = u < 0.25 ? H2 * (0.4 + u * 2.4) : H2 * (1 - (u - 0.25) / 0.75); _fr(i, -h - 1, 1, h * 2 + 2, HD_INK); } for (let i = -L / 2 + 1; i < L / 2 - 1; i++) { const u = (i + L / 2) / L, h = Math.max(0.5, u < 0.25 ? H2 * (0.4 + u * 2.4) : H2 * (1 - (u - 0.25) / 0.75)); _fr(i, -h, 1, h, (i & 7) < 1 ? '#ffffff' : C[1]); _fr(i, 0, 1, h, (i & 7) < 1 ? C[1] : C[2]); _fr(i, h * 0.6, 1, h * 0.4, C[3]); } _fr(-L / 4, -H2 * 0.5, L / 3, 1, '#ffffff'); }
    else { const shaft = p.kind === 'jav' ? '#a86c3c' : C[1]; _fr(-L / 2, -1.5, L * 0.75, 3, p.kind === 'jav' ? HD_INK : C[2]); _fr(-L / 2, -0.5, L * 0.75, 1, shaft); for (let i = 0; i < (p.big ? 15 : 9); i++) { const n = p.big ? 15 : 9, u = i / n, h = H2 * (u < 0.3 ? 0.5 + u * 1.9 : 1.1 * (1 - (u - 0.3) / 0.72)); const X = L / 2 - n + i + 2; _fr(X, -h - 1, 1, h * 2 + 2, HD_INK); _fr(X, -h, 1, h, C[0]); _fr(X, 0, 1, Math.max(0.6, h), C[2]); } if (p.kind === 'parrow') for (let i = 0; i < L; i += 2) _fr(-L / 2 + i, Math.sin(i * 0.5 - T * 30) * H2 * 0.8, 1, 1, '#ffffff'); if (p.big) { ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) fxRing(L / 2 - 6 - i * 10, 0, 2, H2 + 3 - i, 1, C[1], -1.5, 1.5); } }
    ctx.restore(); if (Math.random() < 0.6) parts.push({ x: x + rand(0, L), y: cy + rand(-3, 3), vx: -d * 25, vy: rand(-18, 18), g: 0, life: 0.35, max: 0.35, color: pick([C[1], C[2]]), size: 1 });
  } else if (typeof drawClassProj === 'function') drawClassProj(p);
}
// ---------- 필살기 ----------
function drawUltHD(f, p, U) {
  if (U.inf && drawInfUltHD(f, p, U)) return true;
  const C = U.inf ? FXC.inf : U.divine ? FXC.holy : fxHueSet(Math.floor(T * 14)), A = ctx.globalAlpha, mid = GROUND - 46;
  if (f.k === 'crescent') { if (p > 0.55) return true; const e = 1 - Math.pow(1 - Math.min(1, p * 3), 2), al = p < 0.25 ? 1 : 1 - (p - 0.25) / 0.3, a1 = -2.1 + e * 3.4; fxCrescent(f.x, mid, 78, Math.max(-2.1, a1 - 2.8), a1, 24, C, { face: f.dir, alpha: al, tail: 0.8 }); fxCrescent(f.x, mid, 54, Math.max(-2.1, a1 - 2.4), a1 - 0.15, 10, C, { face: f.dir, alpha: al * 0.7, tail: 1 }); return true; }
  if (f.k === 'bigsword') { const y = Math.min(GROUND - 6, -130 + p * 640), im = swordSprite(9, 0, false), s = 2; ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 5; i++) _fr(f.x - 16 + i * 8, 0, 3, Math.max(0, y - 70), C[2]); ctx.globalAlpha = 1; ctx.translate(Math.round(f.x), Math.round(y)); ctx.scale(1, -1); ctx.drawImage(im, -SWORD_W / 2 * s, 0, SWORD_W * s, SWORD_H * s); ctx.restore(); if (y >= GROUND - 7) { fxRing(f.x, GROUND - 2, 30 + (T * 60 % 30), 6, 1, C[1]); } return true; }
  if (f.k === 'cross') { if (p > 0.9) return true; const r = Math.min(1, p * 4) * 220, al = 1 - p / 0.9, w = 9 * al + 1; ctx.globalAlpha = al; for (const [h, c] of [[w * 1.9, C[2]], [w * 1.2, C[1]], [w * 0.5, '#ffffff']]) { _fr(f.x - r, mid - h, r * 2, h * 2, c); _fr(f.x - h, 0, h * 2, GROUND, c); } for (let i = 0; i < 3; i++) fxRing(f.x, mid, p * (120 + i * 70), p * (120 + i * 70), 2, i % 2 ? C[1] : C[2]); ctx.globalAlpha = A; return true; }
  if (f.k === 'slash' || f.k === 'islash') { const D = f.k === 'islash' ? 0.32 : 0.26; if (p > D) return true; const q = p / D, L = f.k === 'islash' ? 170 : 84; fxLens(f.x, f.y, f.ang, L * (0.6 + q * 0.6), (f.k === 'islash' ? 11 : 8) * (1 - q) + 1, f.k === 'islash' ? FXC.inf : U.divine ? FXC.holy : FXC.pink, 1 - q * q); return true; }
  if (f.k === 'wave') { if (p > 0.7) return true; ctx.globalAlpha = 1 - p / 0.7; for (const d of [-1, 1]) fxSpikes(f.x + d * p * 300 - 20, 40, d, 42 * (1 - p), Math.floor(p * 30), C, ['#c8b09a', '#8a7060', '#5a443c']); fxRing(f.x, GROUND - 2, p * 300, 8, 2, C[1]); ctx.globalAlpha = A; return true; }
  if (f.k === 'pillar') { if (p > 0.65) return true; const g = Math.min(1, p * 7), al = 1 - p / 0.65, w = 15 * g * (0.5 + al * 0.5); ctx.globalAlpha = al * 0.5; _fr(f.x - w * 1.5, 0, w * 3, GROUND, C[3]); ctx.globalAlpha = al; for (const [k, c] of [[1, C[2]], [0.68, C[1]], [0.34, '#ffffff']]) _fr(f.x - w * k, 0, w * k * 2, GROUND, c); for (let y = 0; y < GROUND; y += 2) { const a = y * 0.12 - T * 16; _fr(f.x + Math.sin(a) * w * 1.35, y, 2, 2, C[0]); _fr(f.x - Math.sin(a) * w * 1.35, y, 2, 2, C[1]); } fxDisc(f.x, GROUND - 2, w * 2.4, C[1], 0.25); fxRing(f.x, GROUND - 2, 20 + p * 70, 4 + p * 9, 1, C[0]); ctx.globalAlpha = A; return true; }
  if (f.k === 'spear') { if (p > 0.22) return true; const y = -50 + (p / 0.18) * (GROUND + 40); ctx.globalAlpha = 0.6; for (let i = 0; i < 60; i++) _fr(f.x - 3 * (1 - i / 60), y - 60 - i, 6 * (1 - i / 60), 1, i < 20 ? C[1] : C[2]); ctx.globalAlpha = 1; _fr(f.x - 2, y - 62, 5, 52, HD_INK); _fr(f.x - 1, y - 62, 3, 52, C[2]); _fr(f.x - 1, y - 62, 1, 52, '#ffffff'); _fr(f.x - 7, y - 14, 15, 4, HD_INK); _fr(f.x - 6, y - 13, 13, 2, '#ffd23f'); for (let i = 0; i < 18; i++) { const w = i < 4 ? 3 + i : 7 * (1 - (i - 4) / 14); _fr(f.x - w - 1, y - 10 + i, w * 2 + 3, 1, HD_INK); _fr(f.x - w, y - 10 + i, w, 1, '#ffffff'); _fr(f.x, y - 10 + i, w + 1, 1, C[2]); } return true; }
  if (f.k === 'impact') { if (p > 0.4) return true; const q = p / 0.4; ctx.globalAlpha = 1 - q; fxDisc(f.x, GROUND - 2, 14 + q * 46, C[2], 0.18); fxDisc(f.x, GROUND - 2, 8 + q * 26, '#ffffff', 0.18); fxSpikes(f.x - 18, 18, -1, 22 * (1 - q), 3, C, ['#c8b09a', '#8a7060', '#5a443c']); fxSpikes(f.x, 18, 1, 22 * (1 - q), 5, C, ['#c8b09a', '#8a7060', '#5a443c']); _fr(f.x - 3 * (1 - q), 0, 6 * (1 - q), GROUND, C[1]); ctx.globalAlpha = A; return true; }
  if (f.k === 'rain') { for (let i = 0; i < 30; i++) { const x = cam + ((i * 37 + Math.floor((p * 520 + i * 53) / (GROUND + 60)) * 61) % W), y = ((p * 520 + i * 53) % (GROUND + 60)) - 30, H1 = fxHueSet(i + Math.floor(T * 10)); if (y > GROUND) continue; ctx.globalAlpha = 0.75; for (let j = 0; j < 22; j++) _fr(x - j * 0.25, y - j, j < 8 ? 2 : 1, 1, j < 7 ? H1[1] : H1[2]); ctx.globalAlpha = 1; _fr(x - 2, y, 5, 2, HD_INK); _fr(x - 1, y, 3, 3, '#ffffff'); _fr(x, y + 3, 1, 2, '#ffffff'); if (y > GROUND - 10) fxRing(x, GROUND - 1, 7, 2, 1, H1[1]); } return true; }
  if (f.k === 'angel') { const al = Math.min(1, p * 2) * Math.min(1, (U.dur - U.t) * 2), cv = hdBack(9, false), fl = 1 + Math.sin(T * 5) * 0.08, cx = heroCx() - hero.face * 10, y = hero.y - 78; ctx.globalAlpha = al * 0.4; fxDisc(cx, y + 60, 54, C[1]); ctx.globalAlpha = al * 0.95; if (cv) ctx.drawImage(cv, Math.round(cx - HD_X * 2.4 * fl), Math.round(y), HD_W * 2.4 * fl, HD_H * 2.4); fxRing(cx, y + 18, 20, 5, 2, '#ffd23f'); fxRing(cx, y + 17, 20, 5, 1, '#ffffff', T * 3, T * 3 + 1.4); ctx.globalAlpha = A; return true; }
  if (f.k === 'beam') { if (p > 1.4) return true; const al = Math.min(1, (1.4 - p) * 3, p * 12), d = hero.face, x0 = heroCx() + d * 8, y = hero.y + 10; for (let i = 0; i < W + 40; i += 1) { const o = Math.sin(i * 0.12 - T * 34) * 2.2, w = (17 + Math.sin(i * 0.05 - T * 20) * 2) * al * Math.min(1, 0.35 + i / 26), X = x0 + d * i; _fr(X, y - w + o * 0.4, 1, w * 2, C[3]); _fr(X, y - w * 0.8, 1, w * 1.6, C[2]); _fr(X, y - w * 0.55 + o * 0.3, 1, w * 1.1, C[1]); _fr(X, y - w * 0.28, 1, w * 0.56, '#ffffff'); } for (let i = 0; i < 6; i++) { const q = (T * 2.4 + i / 6) % 1; fxRing(x0 + d * q * W, y, 5, 24 * al, 1, '#ffffff', d > 0 ? -1.6 : 1.55, d > 0 ? 1.6 : 4.75); } fxDisc(x0, y, 16 * al, '#ffffff'); return true; }
  if (f.k === 'implode') { if (p > 0.5) return true; const q = p / 0.5; for (let i = 0; i < 46; i++) { const a = i * 2.4 + q * 3, r = (1 - q) * (90 + _h1(i) * 130), x = f.x + Math.cos(a) * r, y = GROUND / 2 + Math.sin(a) * r * 0.75, L = 14 * (1 - q) + 3; ctx.globalAlpha = 0.35 + q * 0.65; fxLens(x, y, Math.atan2(Math.sin(a) * 0.75, Math.cos(a)), L, 2, i % 3 ? FXC.inf : FXC.pink); } ctx.globalAlpha = 1; fxDisc(f.x, GROUND / 2, 5 + q * 16, '#120830'); fxRing(f.x, GROUND / 2, 6 + q * 16, 6 + q * 16, 2, '#ffffff'); fxRing(f.x, GROUND / 2, 12 + q * 24, 4 + q * 5, 2, '#7ff7ff', T * 9, T * 9 + 5); ctx.globalAlpha = A; return true; }
  if (f.k === 'nova') { if (p > 0.9) return true; const al = 1 - p / 0.9, r = p * 430; ctx.globalAlpha = al * 0.55; fxDisc(f.x, GROUND / 2, r * 0.55, '#8a6cff'); ctx.globalAlpha = al; for (const [k, w, c] of [[1, 4, '#ffffff'], [0.93, 3, '#7ff7ff'], [0.84, 3, '#9a80ff'], [0.72, 2, '#ff6ae6']]) fxRing(f.x, GROUND / 2, r * k, r * k, w, c); for (let i = 0; i < 12; i++) fxLens(f.x, GROUND / 2, i * Math.PI / 12 + p, r * 1.7, 7 * al, i % 2 ? FXC.inf : FXC.pink, 0.8); fxDisc(f.x, GROUND / 2, 34 * al, '#ffffff'); ctx.globalAlpha = A; return true; }
  return false;
}
