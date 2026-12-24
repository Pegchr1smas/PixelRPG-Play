// ===================== 무한의 무기 연출 + 새 허수아비 (v0.42.1) =====================
// 그림만이에요. 필살기 위력·타격 횟수·타이밍은 skills.js 그대로예요.
const INF_NEB = ['#07031c', '#12083a', '#26126e', '#4a22a8', '#8a34d8', '#d84ae0', '#ff9af0'];
let _infNeb = null, _nebWait = false;
function infNebula() {   // 옆으로 이어지는 성운 그림 한 장
  if (_infNeb) return _infNeb;
  const cv = mkCanvas(W, H), g = cv.getContext('2d'), t1 = Math.PI * 2 / W;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = x * t1, v = Math.sin(a * 2 + y * 0.035) + Math.sin(a * 3 - y * 0.05 + 1.7) * 0.8 + Math.sin(a * 5 + Math.sin(y * 0.06) * 2) * 0.5 + Math.sin(y * 0.045 + 0.6) * 0.7;
    const k = Math.max(0, Math.min(6, (v + 1.5) * 1.35)), i = Math.floor(k); g.fillStyle = INF_NEB[Math.min(6, i + (k - i > bayer(x, y) ? 1 : 0))]; g.fillRect(x, y, 1, 1);
  }
  _infNeb = cv; return cv;
}
const infUltOn = () => ultFx && ultFx.inf && !isRetro() && !gfx.low;
const infWep = () => { const w = S.eq.weapon; return w ? heldWeapon(w) : { spr: swordSprite(10), k: 1 }; };
const infHue = i => ['#ffffff', '#7ff7ff', '#a08cff', '#ff6ae6', '#ffe28a'][((i % 5) + 5) % 5];
// 몬스터 뒤 배경 전체가 우주로 바뀌어요
function drawInfVoid() {
  if (!infUltOn()) return;
  const U = ultFx, a = Math.min(1, U.t * 5) * Math.min(1, Math.max(0, U.dur - U.t) * 2), nb = infNebula(), hole = U.t > 1.75 && U.t < 2.28, spd = U.t < 1.75 ? 26 : hole ? 90 : 12;
  ctx.save(); ctx.globalAlpha = a; const o = Math.round(U.t * spd) % W; ctx.drawImage(nb, -o, 0); ctx.drawImage(nb, W - o, 0);
  for (let i = 0; i < 110; i++) {   // 가운데에서 쏟아지는 별 (워프)
    const c = _h1(i) + U.t * (0.35 + _h1(i + 9) * 0.7), q = hole ? 1 - (c % 1) : c % 1, an = _h1(i * 3) * 6.283, r = q * q * 230 + 4, L = 1 + q * 13, dx = Math.cos(an), dy = Math.sin(an) * 0.7; ctx.globalAlpha = a * Math.min(1, q * 2.2); ctx.fillStyle = infHue(i);
    for (let k = 0; k < L; k++) ctx.fillRect(Math.round(W / 2 + dx * (r + k)), Math.round(66 + dy * (r + k)), 1, 1);
  }
  // 유리 같은 바닥
  ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#0c0630'; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.globalAlpha = a; ctx.fillStyle = '#7ff7ff'; ctx.fillRect(0, GROUND, W, 1);
  for (let i = -12; i <= 12; i++) { ctx.fillStyle = '#5a3cc8'; for (let y = 1; y < H - GROUND; y++) ctx.fillRect(Math.round(W / 2 + i * (14 + y * 1.5)), GROUND + y, 1, 1); }
  for (let j = 0; j < 4; j++) { const y = ((j / 4 + U.t * 0.8) % 1) ** 2 * (H - GROUND); ctx.fillStyle = '#8a6cff'; ctx.fillRect(0, Math.round(GROUND + 1 + y), W, 1); }
  ctx.restore();
}
function infSigil(x, y, sc, a, spin) {   // 겹겹의 ∞ 문양
  ctx.globalAlpha = a;
  for (let L = 0; L < 3; L++) { const s = sc * (1 - L * 0.13), n = 170; for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + spin * (L % 2 ? -1 : 1), d = 1 + Math.sin(t) ** 2, px = s * 1.7 * Math.cos(t) / d, py = s * 1.7 * Math.sin(t) * Math.cos(t) / d, hot = (i / n * 3 + T * 1.4 + L * 0.3) % 1 < 0.14, w = L === 0 ? 3 : 1; ctx.fillStyle = hot ? '#ffffff' : ['#a08cff', '#7ff7ff', '#ff6ae6'][L]; ctx.fillRect(Math.round(x + px - w / 2), Math.round(y + py - w / 2), hot ? w + 1 : w, hot ? w + 1 : w); } }
  for (const [rx, ry, n, c, v] of [[sc * 2.05, sc * 1.02, 28, '#c8bcff', 0.5], [sc * 2.25, sc * 1.14, 44, '#ff9ae8', -0.35]]) for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + T * v; ctx.fillStyle = c; ctx.fillRect(Math.round(x + Math.cos(t) * rx), Math.round(y + Math.sin(t) * ry), i % 4 ? 1 : 3, i % 4 ? 1 : 3); }
  ctx.globalAlpha = 1;
}
function infSwordAt(x, y, ang, s, a = 1, tint = null) {   // 내 무기를 그대로 크게 (칼끝 방향 ang, 0 = 위)
  const w = infWep(), im = tint ? colorSprite(w.spr, tint) : w.spr, k = w.k * s; ctx.save(); ctx.globalAlpha *= a; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang); ctx.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); ctx.restore();
}
// drawUltHD가 먼저 물어봐요. true면 여기서 그린 것
function drawInfUltHD(f, p, U) {
  const mx = cam + W / 2, my = 66, A = ctx.globalAlpha;
  if (f.k === 'ivoid') {
    // 무기 군단: 등 뒤에 부채꼴로 떠올랐다가, 베기 순서대로 날아가요
    const cx = heroCx(), cy = hero.y + 6;
    for (let i = 0; i < 12; i++) { const born = 0.08 + i * 0.025, go = 0.45 + i * 0.1, t = U.t; if (t < born || t > go) continue; const e = 1 - Math.pow(1 - Math.min(1, (t - born) * 5), 3), an = -1.45 + i / 11 * 2.9, r = (46 + (i % 2) * 22) * e, x = cx + Math.sin(an) * r, y = cy - Math.cos(an) * r + Math.sin(T * 5 + i) * 1.5; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) infSwordAt(x + ox, y + oy, an, 0.75, e, infHue(1 + i % 3)); infSwordAt(x, y, an, 0.75, e); }
    // 발밑 마법진과 솟는 기운
    const g = Math.min(1, U.t * 4) * Math.min(1, Math.max(0, U.dur - U.t) * 2); ctx.globalAlpha = g; for (let i = 0; i < 3; i++) fxRing(cx, GROUND - 1, 26 + i * 9 + Math.sin(T * 6 + i) * 2, 5 + i * 1.8, 1, infHue(i + 1), T * (i % 2 ? -2 : 2), T * (i % 2 ? -2 : 2) + 6.283, 5 + i);
    for (let i = 0; i < 16; i++) { const q = (T * 1.3 + i / 16) % 1; ctx.globalAlpha = g * (1 - q); _fr(cx + Math.sin(i * 2.4 + q * 4) * (12 + (i % 4) * 5), GROUND - q * 74, 1, 7 * (1 - q) + 1, infHue(i)); } ctx.globalAlpha = A; return true;
  }
  if (f.k === 'sigil') { const a = Math.min(1, p * 3) * Math.min(1, Math.max(0, 2.25 - U.t) * 5); if (a > 0) infSigil(mx, my, 24 + Math.min(1, p * 2.5) * 26 - Math.max(0, U.t - 1.75) * 60, a, p * 1.3); return true; }
  if (f.k === 'islash') {   // 무기가 날아가 베고, 공간에 금이 남아요
    const L = 330, c = Math.cos(f.ang), s = Math.sin(f.ang), seed = Math.floor(f.x * 7 + f.ang * 100);
    if (p < 0.16) { const q = p / 0.16, x = f.x + c * (q - 0.5) * 260, y = f.y + s * (q - 0.5) * 260; for (let i = 3; i > 0; i--) infSwordAt(x - c * i * 15, y - s * i * 15, f.ang + Math.PI / 2, 0.75, 0.3 / i, infHue(i)); infSwordAt(x, y, f.ang + Math.PI / 2, 0.75); }
    if (p < 0.4) { const q = p / 0.4; fxLens(f.x, f.y, f.ang, L * (0.7 + q * 0.4), 17 * (1 - q) + 1, seed % 2 ? FXC.inf : FXC.pink, 1 - q * q); fxLens(f.x + s * 7, f.y - c * 7, f.ang, L * 0.6, 6 * (1 - q) + 1, FXC.cyan, 0.8 * (1 - q)); }
    if (U.t < 2.27) { ctx.globalAlpha = 0.45 + Math.sin(T * 16 + seed) * 0.2; let px = f.x - c * 150, py = f.y - s * 150; for (let i = 1; i <= 24; i++) { const o = (_h1(seed + i) - 0.5) * 6, nx = f.x + c * (i * 12.5 - 150) - s * o, ny = f.y + s * (i * 12.5 - 150) + c * o; for (let k = 0; k < 12; k++) _fr(px + (nx - px) * k / 12, py + (ny - py) * k / 12, i % 5 ? 1 : 2, 1, i % 3 ? '#c8fbff' : '#ffffff'); px = nx; py = ny; } ctx.globalAlpha = A; }
    return true;
  }
  if (f.k === 'implode') {   // 블랙홀 + 하늘에서 내려오는 거대한 무기
    if (p > 0.52) return true; const q = p / 0.5, R = 8 + q * 24;
    for (let i = 0; i < 90; i++) { const an = i * 2.4 + T * 9 + q * 4, r = R * 1.1 + (1 - ((q * 1.6 + _h1(i)) % 1)) * 95; ctx.globalAlpha = Math.min(1, 26 / (r - R + 6) + 0.2); _fr(mx + Math.cos(an) * r, my + Math.sin(an) * r * 0.42, 3, 1, infHue(i)); }
    ctx.globalAlpha = 1; for (let i = 0; i < 4; i++) fxRing(mx, my, R + 5 + i * 4, (R + 5 + i * 4) * 0.36, 2, ['#ffffff', '#ffe28a', '#ff6ae6', '#8a6cff'][i], Math.PI, 6.2832); fxDisc(mx, my, R + 2, '#ffffff'); fxDisc(mx, my, R, '#040010'); for (let i = 0; i < 4; i++) fxRing(mx, my, R + 5 + i * 4, (R + 5 + i * 4) * 0.36, 2, ['#ffffff', '#ffe28a', '#ff6ae6', '#8a6cff'][i], 0, Math.PI);
    ctx.globalAlpha = q * 0.5; for (let i = -3; i <= 3; i++) _fr(mx + i * 9 - 1, 0, 3, GROUND, infHue(i + 3)); ctx.globalAlpha = A; return true;
  }
  if (f.k === 'colossus') {
    const im = infWep().spr, s = 190 / im.height / infWep().k, y = p < 0.42 ? -120 + Math.pow(p / 0.42, 3) * (GROUND + 32) : GROUND - 88, land = p - 0.42, a = Math.min(1, Math.max(0, 1.05 - p) * 3); if (a <= 0) return true;
    ctx.globalAlpha = a; if (land < 0) for (let i = 4; i > 0; i--) infSwordAt(mx, y - i * 22, Math.PI, s, a * 0.22, infHue(i)); const sh2 = land > 0 && land < 0.2 ? rand(-2, 2) : 0;
    for (const [ox, oy, c] of [[-3, 0, '#7ff7ff'], [3, 0, '#ff6ae6'], [0, -3, '#ffffff']]) infSwordAt(mx + ox + sh2, y + oy, Math.PI, s, a * 0.55, c); infSwordAt(mx + sh2, y, Math.PI, s, a); ctx.globalAlpha = A; return true;
  }
  if (f.k === 'nova') {
    if (p > 1.3) return true; const al = Math.max(0, 1 - p / 1.1), e = 1 - Math.pow(1 - Math.min(1, p / 0.9), 2), r = e * 250, gy = GROUND - 8;
    if (p < 0.16) { ctx.globalAlpha = 1 - p / 0.16; ctx.fillStyle = '#ffffff'; ctx.fillRect(cam, 0, W, H); }
    ctx.globalAlpha = al * 0.9; for (let i = 0; i < 18; i++) { const an = -Math.PI * (i + 0.5) / 18 + Math.sin(i) * 0.05, len = 200 * e + 60; fxLens(mx + Math.cos(an) * len * 0.5, gy + Math.sin(an) * len * 0.5, an, len, (i % 3 ? 8 : 15) * al + 1, [FXC.inf, FXC.pink, FXC.cyan][i % 3]); }
    ctx.globalAlpha = al; for (const [k, w, c] of [[1, 4, '#ffffff'], [0.95, 4, '#7ff7ff'], [0.88, 3, '#a08cff'], [0.8, 3, '#ff6ae6'], [0.6, 2, '#ffe28a'], [0.42, 2, '#ffffff']]) { fxRing(mx, gy, r * k, r * k * 0.86, w, c, Math.PI, 6.2832); fxRing(mx, GROUND + 6, r * k * 1.2, 14 * k, 2, c); }
    for (let i = 0; i < 8; i++) { const d = i - 3.5, x = mx + d * 42 * Math.min(1, p * 6), w = 9 * al * (1 + 0.2 * Math.sin(T * 30 + i)); ctx.globalAlpha = al * 0.75; _fr(x - w, 0, w * 2, GROUND, infHue(i)); _fr(x - w * 0.45, 0, w * 0.9, GROUND, '#ffffff'); }
    // 깨진 공간 조각이 날아가요
    for (let i = 0; i < 46; i++) { const an = _h1(i) * 6.283, v = 70 + _h1(i + 5) * 220, x = mx + Math.cos(an) * v * p, y = 78 + Math.sin(an) * v * p * 0.75 + p * p * 95, z = (3 + _h1(i + 9) * 9) * (1 - p * 0.55), ro = p * (4 + i % 5) + i; if (z < 1) continue; ctx.globalAlpha = Math.min(1, al * 1.8); ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ro); for (let k = 0; k < z * 1.6; k++) { const ww = z * (1 - k / (z * 1.6)); ctx.fillStyle = k < 1.5 ? '#ffffff' : i % 3 ? '#5a3cc8' : '#c050f0'; ctx.fillRect(-ww / 2, k - z * 0.8, ww, 1); } ctx.fillStyle = '#7ff7ff'; ctx.fillRect(-z / 2, -z * 0.8, z, 1); ctx.restore(); }
    ctx.globalAlpha = A; return true;
  }
  if (f.k === 'after') {   // 별가루 여운과 마지막 ∞
    const a = Math.min(1, p * 4) * Math.min(1, Math.max(0, U.dur - U.t) * 2.5); infSigil(mx, 58, 30 + p * 9, a * 0.9, -p * 1.1); for (let i = 0; i < 46; i++) { const c = p * 0.7 + _h1(i), q = c % 1; ctx.globalAlpha = a; twinkle(ctx, cam + _h1(i * 7 + Math.floor(c)) * W, q * GROUND, q, infHue(i)); } ctx.globalAlpha = A; return true;
  }
  return false;
}
// ---------- 무한 무기 평타·스킬: 별빛 낙하와 이중 궤적 ----------
let infFalls = [], infFallT = 0;
function drawInfHits() {
  const dt = clamp(T - infFallT, 0, 0.1); infFallT = T; for (const f of infFalls) f.t += dt; infFalls = infFalls.filter(f => f.t < 0.6);
  for (const f of infFalls) { const p = f.t / 0.6;
    if (f.t < 0.12) { const q = f.t / 0.12, y = -30 + q * (f.y + 20); for (let i = 3; i > 0; i--) infSwordAt(f.x, y - i * 14, Math.PI, 0.7, 0.3, infHue(i)); infSwordAt(f.x, y, Math.PI, 0.7); }
    else { const q = (f.t - 0.12) / 0.48, a = 1 - q; ctx.globalAlpha = a; _fr(f.x - 6 * a, 0, 12 * a, f.y + 6, '#8a6cff'); _fr(f.x - 3 * a, 0, 6 * a, f.y + 6, '#c8fbff'); _fr(f.x - 1, 0, 2, f.y + 6, '#ffffff'); if (q < 0.5) infSwordAt(f.x, f.y - 12, Math.PI, 0.7, a); for (let i = 0; i < 6; i++) fxLens(f.x, f.y, i * Math.PI / 6 + 0.2, 58 * (0.5 + q), 5 * a + 1, i % 2 ? FXC.inf : FXC.pink); for (let i = 0; i < 44; i++) { const t = i / 44 * 6.2832, d = 1 + Math.sin(t) ** 2, s = 14 + q * 16; _fr(f.x + s * 1.5 * Math.cos(t) / d, f.y + s * 1.5 * Math.sin(t) * Math.cos(t) / d, 2, 2, infHue(i)); } fxRing(f.x, f.y + 8, 30 * q + 6, 6 * q + 2, 1, '#7ff7ff'); ctx.globalAlpha = 1; } }
  const w = S.eq.weapon; if (!w || w.tier < INFINITE_TIER || TR) return;
  if (!_infNeb && !_nebWait) { _nebWait = true; setTimeout(infNebula, 300); }   // 필살기 첫 순간에 끊기지 않게 미리 그려 둬요
  if (hero.swing > 0 && hero.swingMult > 0 && hero.swingStyle === 'swing') { const pr = 1 - hero.swing / hero.swingDur, e = 1 - Math.pow(1 - Math.min(1, pr * 1.35), 2.4), a1 = -2 + e * 3.1, al = pr < 0.55 ? 1 : 1 - (pr - 0.55) / 0.45, a0 = Math.max(-2, a1 - 2.1), x = heroCx() + hero.face * 2, y = hero.y + 12; fxCrescent(x, y, 47, a0, a1, 6, FXC.pink, { face: hero.face, alpha: al * 0.9, tail: 1.1 }); fxCrescent(x, y, 25, a0, a1, 5, FXC.cyan, { face: hero.face, alpha: al * 0.8, tail: 1.1 }); for (let i = 0; i < 7; i++) { const a = a0 + (a1 - a0) * (i + 1) / 7; ctx.globalAlpha = al; twinkle(ctx, x + Math.cos(a) * (34 + (i % 3) * 8) * hero.face, y + Math.sin(a) * (34 + (i % 3) * 8), (pr * 2 + i * 0.17) % 1, infHue(i)); } ctx.globalAlpha = 1; }
}
// ---------- 새 허수아비 ----------
const _dumCv = {};
function dummyHD(inf, hurt) {
  const key = (inf ? 'i' : 'n') + (hurt ? 'h' : ''); if (_dumCv[key]) return _dumCv[key];
  const d = new Dots(), S5 = cloth5(inf ? '#a890d8' : '#d8b060'), Wd = cloth5('#8a5a34'), C = cloth5(inf ? '#4a2a98' : '#b8503c');
  const line = (y, w, pal, o = 0) => { for (let x = -w; x < w; x++) d.at(x + o, y, x < -w * 0.45 ? pal.l : x < w * 0.35 ? pal.m : pal.M); };
  for (let y = 24; y < 30; y++) line(y, 2, Wd); line(28, 7, Wd); line(29, 9, Wd); d.box(-9, 28, 18, 1, Wd.w);        // 받침
  for (let x = -17; x < 17; x++) { d.at(x, 15, Wd.w); d.at(x, 16, Wd.m); d.at(x, 17, Wd.D); }                          // 가로 막대
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s < 0 ? -13 - i : 12 + i, h = 3 + (i > 2 ? 1 + (i % 2) : 0); for (let y = -h + 1; y <= h; y++) d.at(x, 16 + y, (i + y) % 3 ? S5.m : (y < 0 ? S5.w : S5.M)); }   // 짚 손
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let y = 13; y < 20; y++) d.at(s < 0 ? -12 + i : 11 - i, y, y === 13 ? C.w : i === 0 ? C.D : s < 0 ? C.l : C.M);   // 소매
  for (let y = 12; y < 26; y++) { const w = y < 14 ? 6 : y < 22 ? 8 : 7; line(y, w, C); }                               // 조끼 몸통
  for (let y = 13; y < 25; y++) for (let x = -3; x < 3; x++) d.at(x, y, (x + y * 2) % 4 === 0 ? S5.M : S5.l);
  for (let x = -7; x < 7; x++) { d.at(x, 21, '#e8d0a0'); d.at(x, 22, '#8a6a3a'); } for (let x = -7; x < 7; x += 1) { const h = 1 + ((x * 5 + 40) % 3); for (let k = 0; k < h; k++) d.at(x, 26 + k, k ? S5.M : S5.m); }
  if (inf) [[-4, 16], [-3, 15], [-2, 15], [-1, 16], [0, 17], [1, 18], [2, 18], [3, 17], [3, 16], [2, 15], [1, 15], [0, 16], [-1, 17], [-2, 18], [-3, 18], [-4, 17]].forEach(([x, y]) => d.at(x, y, '#7ff7ff'));
  else for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const r = x * x + y * y; if (r <= 26) d.at(x, 16 + y, r > 15 ? '#f4f0e4' : r > 6 ? '#e04850' : r > 1 ? '#f4f0e4' : '#e04850'); }   // 과녁
  [5, 7, 8, 8, 9, 9, 9, 9, 8, 8, 7, 5].forEach((w, j) => { for (let x = -w; x < w; x++) d.at(x, 1 + j, (x + j * 3 + 90) % 13 === 0 && j > 7 ? S5.M : x < -4 ? S5.w : x < 3 ? S5.l : S5.m); });   // 자루 머리
  const ink = '#4a2c1e'; if (hurt) for (const ex of [-5, 3]) [[0, 0], [1, 1], [2, 2], [2, 0], [0, 2]].forEach(([x, y]) => d.at(ex + x, 5 + y, ink)); else { for (const ex of [-5, 3]) { d.box(ex, 5, 3, 3, ink); d.at(ex, 5, '#ffffff'); } }
  for (let x = -4; x < 5; x++) d.at(x, hurt ? 10 + (x & 1) : 10, ink); if (!hurt) for (const x of [-4, -1, 2, 4]) { d.at(x, 9, ink); d.at(x, 11, ink); } d.at(-7, 9, '#f09a7a'); d.at(-6, 9, '#f09a7a'); d.at(6, 9, '#f09a7a'); d.at(7, 9, '#f09a7a');
  d.box(4, 2, 4, 3, inf ? '#ff9ae8' : '#6aa8d8'); d.at(4, 2, '#ffffff'); d.at(7, 4, ink);                                // 헝겊 조각
  const Ht = cloth5(inf ? '#3a2480' : '#8a6238'); line(1, 12, Ht); d.box(-12, 0, 24, 1, Ht.w); for (let y = -7; y < 0; y++) line(y, 5 + Math.floor((y + 7) * 0.45), Ht, y < -4 ? 1 : 0); d.box(-7, -1, 15, 1, inf ? '#7ff7ff' : '#e04850'); [[-10, -1], [9, -1], [-6, 2], [7, 2]].forEach(([x, y]) => { d.at(x, y, S5.w); d.at(x + 1, y - 1, S5.m); });   // 밀짚모자
  [[9, 7], [10, 6], [11, 5], [12, 4], [13, 3]].forEach(([x, y]) => d.at(x, y, '#c89058')); d.box(13, 1, 2, 3, '#ffffff'); d.at(15, 2, '#e04850'); [[-8, 24], [-9, 25], [-10, 26], [-11, 27]].forEach(([x, y]) => d.at(x, y, '#c89058')); d.box(-13, 27, 2, 2, '#ffffff');   // 박힌 화살
  d.outline(); const cv = d.canvas(); cv.hd32 = true; return (_dumCv[key] = cv);
}
function drawDummyHD(m, flashing, alpha) {
  const inf = m.maxHp >= DUMMY_INF_HP, hit = T - m.lastHit, cv = dummyHD(inf, hit < 0.35 || m.dead), cx = m.x + m.w / 2, by = m.y + m.h, sw = hit < 1.2 ? Math.sin(hit * 22) * 0.2 * Math.exp(-hit * 3.4) * (heroCx() < cx ? 1 : -1) : Math.sin(T * 1.3) * 0.012;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(Math.round(cx), Math.round(by)); ctx.rotate(m.dead ? Math.min(1.4, m.deadT * 6) : sw); hdBlit(ctx, flashing ? flashSprite(cv) : cv, -16, -32); ctx.restore();
  if (inf && !m.dead && !gfx.low) for (let i = 0; i < 4; i++) { const p = (T * 0.6 + i / 4) % 1; twinkle(ctx, cx + (_h1(i + Math.floor(T * 0.6 + i / 4) * 3) - 0.5) * 38, by - 6 - p * 30, p, infHue(i + 1)); }
}
