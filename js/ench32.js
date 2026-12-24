// ===================== 새 인챈트 이펙트 (v0.44) =====================
// 무기 속성은 무기 전체를 감싸고, 걸린 몬스터는 상태가 눈에 보여요. 위력은 그대로예요.
const _er = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function drawWeaponEnch(g, it, len, front) {   // 무기 좌표: 손잡이 0,0 → 끝 0,-len
  const k = it.ench.k, lv = it.ench.lv, L = Math.max(12, len - 8), A = g.globalAlpha, t = T;
  if (k === 'fire') {   // 날을 타고 오르는 불길. 단계가 오르면 넓어져요
    const n = 7 + lv * 5; for (let i = 0; i < n; i++) { if ((i % 3 === 0) === !front) continue; const c = t * (1.6 + _h1(i) * 1.1) + _h1(i + 9), p = c % 1, q = Math.floor(c), y = -7 - _h1(i * 3 + q) * L, s = (_h1(i + q * 5) - 0.5) * (6 + lv * 2), r = Math.max(1, Math.round((1 - p) * (1.6 + lv * 0.8))); g.globalAlpha = A * (1 - p * 0.6); _er(g, s + Math.sin(p * 6 + i) * 1.5 - r / 2, y - p * (6 + lv * 2) - r / 2, r, r + 1, p < 0.22 ? '#fff6b8' : p < 0.5 ? '#ffb82e' : p < 0.78 ? '#ff6a1a' : '#b8281e'); }
  } else if (k === 'ice') {   // 날에 돋은 서리 결정 + 떨어지는 눈송이
    if (!front) { for (let i = 0; i < 2 + lv; i++) { const y = -10 - (i + 0.5) / (2 + lv) * (L - 4), s = i % 2 ? 1 : -1, h = 3 + lv + (i % 2); for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round((h - j) * 0.6)); _er(g, s * (2 + j) - (s < 0 ? 0 : 0), y - j * 0.8 - w / 2, 1, w, j < 2 ? '#7fd8f8' : j < h - 1 ? '#c8f4ff' : '#ffffff'); } } }
    else for (let i = 0; i < 2 + lv * 2; i++) { const c = t * 0.7 + i / (2 + lv * 2), p = c % 1, q = Math.floor(c), x = (_h1(q + i * 7) - 0.5) * 16, y = -8 - _h1(q * 3 + i) * L + p * 9; g.globalAlpha = A * Math.sin(p * Math.PI); _er(g, x - 1, y, 3, 1, '#d8f8ff'); _er(g, x, y - 1, 1, 3, '#ffffff'); }
  } else if (k === 'bolt') {   // 날을 휘감는 전류
    const q = Math.floor(t * 14); for (let b = 0; b < lv; b++) { if ((b % 2 === 0) !== front) continue; let x = Math.round((_h1(q + b * 31) - 0.5) * 9); for (let y = -8; y > -8 - L; y -= 3) { const nx = Math.round((_h1(q * 3 + b * 17 + y) - 0.5) * (7 + lv * 2)); _er(g, Math.min(x, nx) - 1, y, Math.abs(nx - x) + 3, 1, '#c8901a'); _er(g, Math.min(x, nx), y, Math.abs(nx - x) + 1, 1, '#fff6a8'); _er(g, nx, y - 3, 1, 3, b ? '#ffe14d' : '#ffffff'); x = nx; } }
    if (front && _h1(q) > 0.5) { const y = -10 - _h1(q + 2) * L, s = _h1(q + 4) > 0.5 ? 1 : -1; for (let i = 0; i < 4 + lv; i++) _er(g, s * (3 + i), y + (_h1(q + i) > 0.5 ? 1 : -1), 1, 1, '#ffffff'); }
  } else if (k === 'poison') {   // 흘러내리는 독 + 방울
    for (let i = 0; i < 3 + lv; i++) { const p = (t * 0.55 + i * 0.37) % 1, y = -9 - ((i * 0.618) % 1) * (L - 4), h = 2 + Math.round(p * (4 + lv)); if (front) { g.globalAlpha = A * (1 - p * 0.5); _er(g, (i % 2 ? 1 : -3) + (i % 3), y, 2, h, '#5aa82a'); _er(g, (i % 2 ? 1 : -3) + (i % 3), y, 1, h - 1, '#c8ff7a'); } else { const b = (t * 0.8 + i * 0.29) % 1, x = (_h1(i * 9 + Math.floor(t * 0.8 + i * 0.29)) - 0.5) * 15, yy = y - b * 9; g.globalAlpha = A * (1 - b); _er(g, x, yy - 1, 2, 1, '#d8ff9a'); _er(g, x - 1, yy, 1, 2, '#8ad84a'); _er(g, x + 2, yy, 1, 2, '#5aa82a'); _er(g, x, yy + 2, 2, 1, '#5aa82a'); } }
  }
  g.globalAlpha = A;
}
function armorEnch() { let best = null; for (const s of SLOTS) { if (s.key === 'weapon') continue; const it = S.eq[s.key]; if (it && it.ench && (!best || it.ench.lv > best.lv)) best = it.ench; } return best; }
function drawArmorEnch(front) {   // 몸 둘레: 가시 고리 · 새싹 빛 · 수호 방패
  const e = armorEnch(); if (!e || hero.dead) return; const cx = heroCx(), cy = hero.y + 15, A = ctx.globalAlpha;
  if (e.k === 'thorns') { const n = 4 + e.lv * 2; for (let i = 0; i < n; i++) { const a = T * 1.4 + i / n * 6.283, z = Math.sin(a); if ((z > 0) !== front) continue; const x = cx + Math.cos(a) * 15, y = cy + 4 + z * 5; _fr(x - 1, y - 2, 3, 4, '#5a6a80'); _fr(x, y - 4, 1, 3, '#ffffff'); _fr(x - 1, y - 1, 1, 2, '#c0d0dc'); } }
  else if (e.k === 'regen') { for (let i = 0; i < 2 + e.lv; i++) { const p = (T * 0.45 + i / (2 + e.lv)) % 1, a = i * 2.4 + p * 3, z = Math.sin(a); if ((z > 0) !== front) continue; ctx.globalAlpha = A * Math.sin(p * Math.PI); const x = cx + Math.cos(a) * 12, y = hero.y + 28 - p * 30; _fr(x - 2, y, 2, 2, '#5ad15a'); _fr(x, y - 1, 2, 2, '#b8ff8a'); _fr(x, y + 1, 1, 2, '#2c8a3a'); } }
  else if (e.k === 'guard') { const n = 1 + e.lv; for (let i = 0; i < n; i++) { const a = T * 1.1 + i / n * 6.283, z = Math.sin(a); if ((z > 0) !== front) continue; const x = cx + Math.cos(a) * 16, y = cy + z * 4; ctx.globalAlpha = A * (front ? 0.95 : 0.6); _fr(x - 3, y - 4, 6, 5, '#b8781a'); _fr(x - 2, y - 3, 4, 4, '#ffd86b'); _fr(x - 2, y + 1, 4, 1, '#b8781a'); _fr(x - 1, y + 2, 2, 1, '#b8781a'); _fr(x - 2, y - 3, 1, 3, '#fff8d8'); } }
  ctx.globalAlpha = A;
}
function drawMobStatus(m) {   // 불타는·얼어붙은·중독된 몬스터
  if (m.dead) return; const x = m.x, w = m.w, b = m.ty.fly ? m.y + m.h : m.y + m.h, cx = x + w / 2, A = ctx.globalAlpha, s = m.boss ? 2 : 1;
  if (m.burn) for (let i = 0; i < 2 + s; i++) hzFlame(x + (i + 0.5) * w / (2 + s), b - (i % 2) * m.h * 0.25, 7 * s, (12 + Math.sin(T * 13 + i * 2) * 4) * s, i * 3 + m.homeX);
  if (m.slowT > 0) { ctx.globalAlpha = A * Math.min(1, m.slowT * 1.5); const n = 4 + s * 2; for (let i = 0; i < n; i++) { const xx = x - 2 + (i + 0.5) * (w + 4) / n, h = (5 + _h1(i * 7 + m.homeX) * 7) * s; for (let j = 0; j < h; j++) { const k = 2.4 * s * (1 - j / h); _fr(xx - k, b - j - 1, k * 2, 1, j > h - 3 ? '#ffffff' : '#a8ecff'); _fr(xx + k * 0.2, b - j - 1, k, 1, '#5ab8e8'); } } ctx.globalAlpha = A; }
  if (m.pois) { const n = m.pois.n || 1; for (let i = 0; i < n + 1; i++) { const p = (T * 0.9 + i * 0.31) % 1, bx = cx + Math.sin(i * 2.6 + T) * w * 0.45, y = b - p * (m.h + 8), r = 1 + (i % 2) + (s - 1); ctx.globalAlpha = A * (1 - p); fxRing(bx, y, r + 1, r + 1, 1, '#7fd34a'); _fr(bx - 1, y - 1, 1, 1, '#ffffff'); } ctx.globalAlpha = A; for (let i = 0; i < n; i++) { _fr(cx - n * 3 + i * 6, m.y - 15, 4, 4, '#1a1c2c'); _fr(cx - n * 3 + i * 6 + 1, m.y - 14, 2, 2, '#a8f04a'); } }
}
let enchHits = [];
function enchHitFx(m, k) { if (isRetro() || gfx.low || enchHits.length > 14 || T - (m.ehT || -9) < 0.12) return; m.ehT = T; enchHits.push({ k, x: m.x + m.w / 2 + rand(-4, 4), y: m.y + m.h * 0.45, t: 0, s: Math.random() * 99 }); }
function drawEnchHits() {
  for (const h of enchHits) { const p = h.t / 0.32, A = 1 - p; ctx.globalAlpha = Math.max(0, A); const C = { fire: FXC.fire, ice: FXC.ice, poison: FXC.green, bolt: FXC.gold }[h.k];
    if (h.k === 'fire') for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + h.s, r = 4 + p * 16; fxDisc(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r - p * 6, 3.5 * (1 - p), C[p < 0.3 ? 1 : p < 0.6 ? 2 : 3]); }
    else if (h.k === 'ice') for (let i = 0; i < 6; i++) fxLens(h.x + Math.cos(i * 1.047 + h.s) * (5 + p * 9), h.y + Math.sin(i * 1.047 + h.s) * (5 + p * 9), i * 1.047 + h.s, 10 * (1 - p * 0.4), 4 * (1 - p), C);
    else if (h.k === 'poison') for (let i = 0; i < 7; i++) { const a = i * 0.9 + h.s, r = 3 + p * 13; fxDisc(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r + p * p * 9, 3 * (1 - p) + 0.6, i % 2 ? C[2] : C[3]); }
    else for (let i = 0; i < 4; i++) { const a = i * 1.571 + h.s; fxBolt(h.x, h.y, h.x + Math.cos(a) * (10 + p * 12), h.y + Math.sin(a) * (10 + p * 12), h.s + i + Math.floor(h.t * 30), C, 1, false); }
  } ctx.globalAlpha = 1;
}
