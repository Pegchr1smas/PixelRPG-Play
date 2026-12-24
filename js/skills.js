// =====================================================================
//  v0.31: 직업별 스킬 (검사는 원래 스킬 그대로 · game.js useSkill)
//   1 smash · 2 wave · 3 spin · 4 heal 칸은 같고, 이름·효과·그림이 직업마다 달라요
// =====================================================================
const classWeapon = () => (S && CLASSES[S.cls] ? CLASSES[S.cls].weapon : 'sword');
function skProj(o) {
  world.projs.push(Object.assign({ x: heroCx(), y: hero.y + 10, w: 10, h: 6, vx: hero.face * 260, vy: 0, dist: 0, max: 260, mult: 1, pierce: false, knock: 0.6, hit: new Set(), face: hero.face }, o));
}
const front = (d = 0) => heroCx() + hero.face * d;
function stunHit(m, t) { if (m.boss) { if (m.ai) m.ai.wait += t * 0.4; } else m.stun = Math.max(m.stun || 0, t); }
function nearMons(r) { return world.mons.filter(m => !m.dead && Math.abs(m.x + m.w / 2 - heroCx()) < r && Math.abs(m.y + m.h / 2 - (hero.y + 14)) < 90).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x)); }
function areaHit(cx, cy, r, mult, knock = 1, stun = 0) {
  let n = 0;
  for (const m of world.mons) {
    if (m.dead) continue;
    if (Math.abs(m.x + m.w / 2 - cx) < r + m.w / 2 && Math.abs(m.y + m.h / 2 - cy) < r + m.h / 2) { damageMon(m, mult, Math.sign(m.x + m.w / 2 - cx) || hero.face, knock); if (stun) stunHit(m, stun); n++; }
  }
  // 결투 상대 (실력전) 도 맞아요
  return n;
}
function boom(cx, cy, r, col) {
  for (let i = 0; i < 18 + r / 2; i++) { const a = rand(0, Math.PI * 2), s = rand(40, 40 + r * 3); parts.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 60, life: 0.5, max: 0.5, color: pick(col), size: 2 }); }
  sparks.push({ x: cx, y: cy, life: 0.25, max: 0.25, size: r * 0.7, color: col[0] });
}

// v0.37: 초월·무한 등급 무기 고유 스킬 — 기본 공격 때 확률로 낙뢰 (검사의 낙뢰처럼)
let _tierCd = 0;
function tierStrike() {
  if (TR || (!inCombat() && !dummyNear())) return;
  const w = S.eq.weapon; if (!w) return;
  const inf = w.tier >= INFINITE_TIER, trans = inf || w.rarity >= TRANS;
  if (!trans) return;
  if (T < _tierCd) return;
  if (Math.random() >= (inf ? 0.20 : 0.13)) return;
  const targets = nearMons(inf ? 160 : 115).slice(0, inf ? 3 : 1);
  if (!targets.length) return;
  _tierCd = T + (inf ? 0.25 : 0.35);
  const col = inf ? '#b9a8ff' : '#ffe14d';
  for (const m of targets) {
    const mx = m.x + m.w / 2, my = m.y + m.h / 2;
    for (let i = 0; i < 14; i++) parts.push({ x: mx + rand(-5, 5), y: my - 130 + i * 9.5, vx: rand(-12, 12), vy: rand(50, 110), g: 0, life: 0.26, max: 0.26, color: Math.random() < 0.4 ? '#ffffff' : col, size: 2 });
    if (inf && !isRetro() && !gfx.low) infFalls.push({ x: mx, y: my, t: 0 });
    burst(mx, my, inf ? 20 : 14, col);
    sparks.push({ x: mx, y: my, life: 0.2, max: 0.2, size: inf ? 30 : 22, color: col });
    pHit(m, inf ? 2.6 : 1.6, mx < heroCx() ? -1 : 1, 0.8);
    stunHit(m, inf ? 1.2 : 0.7);
  }
  shake = Math.max(shake, inf ? 0.3 : 0.18); sfx.thunder && sfx.thunder();
}

// 직업 스킬 쓰기 · true 를 돌려주면 처리 끝
function useClassSkill(key, lv, w) {
  const cw = classWeapon();
  if (cw === 'sword' || !CLASS_SKILLS[cw]) return false;
  hero.spinR = 46; hero.spinTickT = 0.15; hero.spinEnd = null; hero.spinMult = 0.9;
  if (key === 'heal') { classHeal(cw, lv); return true; }
  const K = ({ dagger: skDagger, axe: skAxe, spear: skSpear, bow: skBow, staff: skStaff })[cw];
  K(key, lv, w);
  return true;
}

// ---------- 회복 칸 (직업마다) ----------
function classHeal(cw, lv) {
  const pv = scene === 'arena' ? 0.5 : 1;
  const H = {
    dagger: { heal: [0.25, 0.35, 0.45, 0.55], inv: [2, 2.5, 3, 3.5], haste: [3, 4, 5, 6], shield: [0, 0, 0.2, 0.3], col: ['#8a82a6', '#c0d0dc'] },
    axe:    { heal: [0.3, 0.4, 0.45, 0.55], inv: [0, 0, 1.5, 2], rage: [[6, 0.2], [6, 0.3], [8, 0.4], [9, 0.5]], col: ['#ff6a1a', '#ffd86b'] },
    spear:  { heal: [0.3, 0.4, 0.5, 0.6], inv: [0, 1.5, 1.5, 2], shield: [0.15, 0.25, 0.35, 0.45], sanct: 2, col: ['#c0d0dc', '#ffffff'] },
    bow:    { heal: [0.35, 0.45, 0.5, 0.6], inv: [0, 0, 0, 0], haste: [3, 4, 5, 6], shield: [0, 0.15, 0.25, 0.35], sanct: 2, col: ['#a7f070', '#38b764'] },
    staff:  { heal: [0.25, 0.35, 0.45, 0.55], inv: [0, 1.5, 2, 2.5], shield: [0.3, 0.45, 0.6, 0.7], col: ['#73eff7', '#b25df0'] },
  }[cw];
  hero.hp = Math.min(stats.hp, hero.hp + stats.hp * H.heal[lv] * pv);
  const inv = scene === 'arena' ? Math.min(0.5, H.inv[lv]) : H.inv[lv];
  if (inv) { hero.inv = Math.max(hero.inv, inv); hero.healInv = hero.inv; }
  if (H.shield && H.shield[lv]) hero.shield = Math.max(hero.shield || 0, stats.hp * H.shield[lv] * pv);
  if (H.haste) hero.hasteT = H.haste[lv];
  if (H.rage) { hero.rageT = H.rage[lv][0]; hero.rageMul = 1 + H.rage[lv][1]; floaters.push({ x: heroCx(), y: hero.y - 30, text: `공격력 +${Math.round(H.rage[lv][1] * 100)}%`, color: '#ff9f1c', size: 9, life: 1, max: 1 }); shake = 0.3; }
  if (H.sanct && lv >= H.sanct) world.sanct = { x: heroCx(), t: 5 };
  if (cw === 'dagger') for (let k = 0; k < 30; k++) parts.push({ x: heroCx() + rand(-20, 20), y: hero.y + rand(0, 28), vx: rand(-30, 30), vy: rand(-20, 5), g: 0, life: 1, max: 1, color: pick(['#5a5a66', '#8a82a6', '#c0d0dc']), size: 3 });
  sfx.heal();
  for (let k = 0; k < 18 + lv * 12; k++) parts.push({ x: heroCx() + rand(-12, 12), y: hero.y + rand(0, 28), vx: 0, vy: rand(-50, -20), g: 0, life: 0.9, max: 0.9, color: pick(H.col), size: 2 });
}

// ---------- 도적 ----------
function skDagger(key, lv, w) {
  if (key === 'smash') {
    const m = nearMons(130)[0];
    if (m) {
      ghosts.push({ x: hero.x, y: hero.y, face: hero.face, life: 0.3, color: '#5a5a66' });
      const side = heroCx() < m.x + m.w / 2 ? 1 : -1;   // 적 뒤쪽으로
      hero.x = clamp(m.x + m.w / 2 + side * (m.w / 2 + 6) - hero.w / 2, 0, level.w - hero.w); hero.face = -side;
    }
    startSwing(w, 0, false);
    const mult = [3, 5, 6, 8][lv];
    if (lv) ultCrit = true;
    const n = areaHit(front(16), hero.y + 14, lv >= 3 ? 28 : 22, mult, 1.2);
    ultCrit = false;
    slashes.push({ x: front(14), y: hero.y + 14, ang: hero.face > 0 ? -0.3 : 3.44, len: 30, life: 0.2, max: 0.2, color: '#c0d0dc' });
    if (lv >= 2) setTimeout(() => { if (inCombat() || scene === 'town' || scene === 'arena') { ultCrit = true; areaHit(front(16), hero.y + 14, 26, 3, 0.8); ultCrit = false; slashes.push({ x: front(14), y: hero.y + 12, ang: hero.face > 0 ? 0.4 : 2.7, len: 34, life: 0.2, max: 0.2, color: '#b13e53' }); sfx.swing(); } }, 300);
    if (!n && !m) shake = 0.1;
    sfx.swing();
  } else if (key === 'wave') {
    startSwing(w, 0, false);
    const n = [3, 5, 9, 13][lv], mult = [1.2, 1.5, 2, 2.5][lv], spread = lv >= 2 ? 160 : 90;
    for (let i = 0; i < n; i++) { const vy = n === 1 ? 0 : -spread / 2 + spread * i / (n - 1); skProj({ kind: 'knife', y: hero.y + 10, vx: hero.face * 300, vy, mult, pierce: lv > 0, max: 230, knock: 0.4 }); }
    sfx.swing();
  } else if (key === 'spin') {
    hero.spin = [1, 1.6, 2, 2.6][lv]; hero.spinTick = 0; hero.spinLv = lv; hero.spinR = lv >= 3 ? 48 : 40; hero.spinTickT = lv ? 0.08 : 0.1; hero.spinMult = 0.55;
    hero.spinStyle = 'blade';
    if (lv >= 2) { const kn = lv >= 3 ? 12 : 8; hero.spinEnd = () => { for (let i = 0; i < kn; i++) { const a = i / kn * Math.PI * 2; skProj({ kind: 'knife', x: heroCx(), y: hero.y + 12, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, mult: lv >= 3 ? 2 : 1.6, pierce: true, max: 200, face: Math.cos(a) >= 0 ? 1 : -1 }); } sfx.swing(); }; }
  }
}
// ---------- 전사 ----------
function skAxe(key, lv, w) {
  if (key === 'smash') {
    startSwing(w, [3, 5, 6, 8][lv] / w.mult, true, 1.4);
    shake = 0.3 + lv * 0.15;
    const sm = [1.5, 2.5, 4, 5.5][lv];
    for (const d of [-1, 1]) world.projs.push({ kind: 'shock', x: heroCx() - 8, y: GROUND - 20, w: lv >= 2 ? 24 : 16, h: 20, vx: d * 230, vy: 0, dist: 0, max: lv >= 2 ? 240 : 170, mult: sm, pierce: true, knock: 1.6, hit: new Set(), face: d });
    if (lv) for (const m of nearMons(60)) stunHit(m, 1.2);
    sfx.thunder && sfx.thunder();
  } else if (key === 'wave') {
    startSwing(w, 0, false);
    const n = [1, 2, 3, 4][lv], mult = [2.2, 2.8, 3.5, 4.3][lv], big = lv >= 2;
    for (let i = 0; i < n; i++) {
      const vy = n === 1 ? 0 : (i - (n - 1) / 2) * 50;
      skProj({ kind: 'axeb', x: heroCx() - (big ? 10 : 7), y: hero.y + (big ? 2 : 6), w: big ? 20 : 14, h: big ? 20 : 14, vx: hero.face * 260, vy, mult, pierce: true, max: 9999, knock: 0.9, out: 150, back: false, rehit: 0.35, rt: 0.35 });
    }
    sfx.swing();
  } else if (key === 'spin') {
    hero.spin = [0.9, 1.6, 2.2, 2.8][lv]; hero.spinTick = 0; hero.spinLv = lv; hero.spinR = [60, 70, 76, 84][lv]; hero.spinTickT = 0.17; hero.spinMult = 1.1; hero.spinStyle = 'axe';
    if (lv >= 2) hero.spinEnd = () => { for (const d of [-1, 1]) world.projs.push({ kind: 'shock', x: heroCx() - 12, y: GROUND - 20, w: lv >= 3 ? 28 : 24, h: 20, vx: d * 240, vy: 0, dist: 0, max: lv >= 3 ? 280 : 240, mult: lv >= 3 ? 4.5 : 3, pierce: true, knock: 1.8, hit: new Set(), face: d }); shake = 0.4; };
  }
}
// ---------- 창병 ----------
function skSpear(key, lv, w) {
  if (key === 'smash') {
    startSwing(w, 0, true, 1.2);
    const len = [110, 160, W, W][lv], mult = [3, 5, 6, 8][lv];
    const x0 = heroCx(), x1 = x0 + hero.face * len;
    for (const m of world.mons) {
      if (m.dead) continue;
      const mx = m.x + m.w / 2;
      if ((mx - x0) * hero.face >= -6 && Math.abs(mx - x0) <= len + m.w / 2 && Math.abs(m.y + m.h / 2 - (hero.y + 14)) < 30 + m.h / 2) { damageMon(m, mult, hero.face, 1.5); if (lv) stunHit(m, 1.2); }
    }
    world.thrust = { x0, x1, y: hero.y + 13, t: 0.25, lv };
    shake = 0.2 + lv * 0.1; sfx.swing();
  } else if (key === 'wave') {
    startSwing(w, 0, false);
    if (lv >= 2) { skProj({ kind: 'jav', big: true, x: hero.face > 0 ? hero.x + hero.w : hero.x - 40, y: hero.y + 6, w: 40, h: 10, vx: hero.face * 360, mult: lv >= 3 ? 11 : 8, pierce: true, max: 420, knock: 2 }); if (lv >= 3) for (const vy of [-40, 40]) skProj({ kind: 'jav', x: hero.face > 0 ? hero.x + hero.w : hero.x - 24, y: hero.y + 6, w: 24, h: 5, vx: hero.face * 340, vy, mult: 4, pierce: true, max: 360, knock: 1.2 }); }
    else for (let i = 0; i < lv + 1; i++) skProj({ kind: 'jav', x: hero.face > 0 ? hero.x + hero.w : hero.x - 24, y: hero.y + 8 - i * 10, w: 24, h: 5, vx: hero.face * 330, vy: i ? -20 : 0, mult: [2.4, 3][lv], pierce: true, max: 300, knock: 1.2 });
    sfx.swing();
  } else if (key === 'spin') {
    hero.spin = [0.9, 1.6, 1.6, 2.2][lv]; hero.spinTick = 0; hero.spinLv = lv; hero.spinR = lv >= 3 ? 64 : 56; hero.spinTickT = 0.15; hero.spinMult = lv >= 3 ? 1.1 : 0.95; hero.spinStyle = 'spear';
    if (lv >= 3) hero.spinEnd = () => { skProj({ kind: 'jav', big: true, x: hero.face > 0 ? hero.x + hero.w : hero.x - 40, y: hero.y + 6, w: 40, h: 10, vx: hero.face * 360, mult: 6, pierce: true, max: 420, knock: 2 }); sfx.swing(); };
  }
}
// ---------- 궁수 ----------
function skBow(key, lv, w) {
  if (key === 'smash') {
    startSwing(w, 0, true, 1.2);
    const n = [1, 3, 5, 7][lv], mult = [3, 5, 6, 8][lv];
    for (let i = 0; i < n; i++) world.projs.push({ kind: 'arrow', big: true, x: hero.face > 0 ? hero.x + hero.w : hero.x - 12, y: hero.y + 11, w: 12, h: 4, vx: hero.face * 380, vy: n === 1 ? 0 : (i - (n - 1) / 2) * 40, dist: 0, max: 300, mult, pierce: lv >= 3, knock: 3, hit: new Set(), face: hero.face, stun: lv >= 2 ? 1.2 : 0 });
    sfx.bow();
  } else if (key === 'wave') {
    startSwing(w, 0, false);
    if (lv >= 2) { skProj({ kind: 'parrow', big: true, x: hero.face > 0 ? hero.x + hero.w : hero.x - 40, y: hero.y + 4, w: 40, h: 12, vx: hero.face * 420, mult: lv >= 3 ? 9 : 7, pierce: true, max: W + 60, knock: 2 }); if (lv >= 3) for (const vy of [-45, 45]) skProj({ kind: 'parrow', x: hero.face > 0 ? hero.x + hero.w : hero.x - 22, y: hero.y + 8, w: 22, h: 4, vx: hero.face * 420, vy, mult: 3.5, pierce: true, max: W, knock: 1 }); }
    else for (const vy of (lv ? [-50, 0, 50] : [0])) skProj({ kind: 'parrow', x: hero.face > 0 ? hero.x + hero.w : hero.x - 22, y: hero.y + 10, w: 22, h: 4, vx: hero.face * 400, vy, mult: lv ? 2.6 : 2.2, pierce: true, max: 340, knock: 1 });
    sfx.bow();
  } else if (key === 'spin') {
    hero.rapid = { t: [0.9, 1.6, 2, 2.6][lv], tick: 0, gap: lv >= 3 ? 0.05 : lv ? 0.07 : 0.09, lv };
  }
}
// ---------- 마법사 ----------
function skStaff(key, lv, w) {
  if (key === 'smash') {
    startSwing(w, 0, false);
    const r = [34, 44, 60, 72][lv], mult = [3, 5, 6, 8][lv], cx = front(46), cy = hero.y + 10;
    areaHit(cx, cy, r, mult, 1.4, lv ? 1.2 : 0);
    if (lv >= 2) for (const m of world.mons) if (!m.dead && Math.abs(m.x + m.w / 2 - cx) < r + m.w / 2) m.burn = { t: 3, dps: dmgCalc(stats.atk, m.def) * 0.5 };
    boom(cx, cy, r, ['#ff7a1c', '#ffe14d', '#e43b44']);
    world.fireball = { x: cx, y: cy, r, t: 0.3 };
    shake = 0.25 + lv * 0.1; sfx.thunder && sfx.thunder();
  } else if (key === 'wave') {
    startSwing(w, 0, false);
    if (lv >= 2) { skProj({ kind: 'ice', big: true, x: hero.face > 0 ? hero.x + hero.w : hero.x - 36, y: hero.y + 2, w: 36, h: 16, vx: hero.face * 320, mult: lv >= 3 ? 9 : 7, pierce: true, max: 420, knock: 1.4, slow: lv >= 3 ? 0.75 : 0.6 }); if (lv >= 3) for (const vy of [-45, 45]) skProj({ kind: 'ice', x: hero.face > 0 ? hero.x + hero.w : hero.x - 18, y: hero.y + 6, w: 18, h: 6, vx: hero.face * 320, vy, mult: 3.5, pierce: true, max: 340, knock: 0.8, slow: 0.5 }); }
    else for (const vy of (lv ? [-50, 0, 50] : [0])) skProj({ kind: 'ice', x: hero.face > 0 ? hero.x + hero.w : hero.x - 18, y: hero.y + 9, w: 18, h: 6, vx: hero.face * 300, vy, mult: lv ? 2.6 : 2.2, pierce: true, max: 300, knock: 0.8, slow: 0.4 });
    sfx.magic && sfx.magic();
  } else if (key === 'spin') {
    hero.storm = { t: [0.9, 1.6, 2, 2.6][lv], tick: 0, gap: lv >= 3 ? 0.11 : lv ? 0.14 : 0.2, n: lv >= 3 ? 3 : lv >= 2 ? 2 : 1, mult: lv >= 3 ? 1.5 : lv >= 2 ? 1.3 : 1, lv };
  }
}

// ---------- 매 프레임 ----------
function updateClassSkills(dt) {
  if (hero.rageT > 0) hero.rageT -= dt;
  if (hero.hasteT > 0) { hero.hasteT -= dt; if (Math.random() < dt * 20) parts.push({ x: heroCx() - hero.face * 8, y: hero.y + rand(6, 26), vx: -hero.face * 40, vy: 0, g: 0, life: 0.3, max: 0.3, color: '#c0d0dc', size: 1 }); }
  if (hero.rageT > 0 && Math.random() < dt * 14) parts.push({ x: heroCx() + rand(-10, 10), y: hero.y + rand(0, 28), vx: 0, vy: rand(-40, -15), g: 0, life: 0.5, max: 0.5, color: pick(['#ff6a1a', '#ffd86b']), size: 2 });
  if (world.thrust) { world.thrust.t -= dt; if (world.thrust.t <= 0) world.thrust = null; }
  if (world.fireball) { world.fireball.t -= dt; if (world.fireball.t <= 0) world.fireball = null; }
  if (hero.dead) { hero.rapid = null; hero.storm = null; return; }
  const R = hero.rapid;
  if (R) {
    R.t -= dt; R.tick -= dt;
    if (R.tick <= 0) {
      R.tick = R.gap;
      const vys = R.lv >= 2 ? [-35, 0, 35] : [rand(-8, 8)];
      for (const vy of vys) world.projs.push({ kind: 'arrow', x: hero.face > 0 ? hero.x + hero.w : hero.x - 12, y: hero.y + 11, w: 12, h: 4, vx: hero.face * 360, vy, dist: 0, max: 240, mult: R.lv >= 2 ? 0.75 : 0.7, pierce: R.lv >= 1, knock: 0.2, hit: new Set(), face: hero.face });
      sfx.bow();
    }
    if (R.t <= 0) hero.rapid = null;
  }
  const St = hero.storm;
  if (St) {
    St.t -= dt; St.tick -= dt;
    if (St.tick <= 0) {
      St.tick = St.gap;
      const tg = nearMons(150);
      for (let i = 0; i < St.n; i++) {
        const m = tg.length ? tg[(Math.random() * Math.min(tg.length, 4)) | 0] : null;
        if (m) { bolts.push({ x: m.x + m.w / 2, y: m.y + m.h, life: 0.25 }); damageMon(m, St.mult, Math.sign(m.x - hero.x) || 1, 0.5); }
        else bolts.push({ x: heroCx() + rand(-90, 90), y: GROUND, life: 0.2 });
      }
      if (Math.random() < 0.5) sfx.thunder && sfx.thunder();
    }
    if (St.t <= 0) hero.storm = null;
  }
}
// 돌아오는 도끼 · 유도탄
function updateClassProj(p, dt) {
  if (p.kind === 'axeb') {
    p.spinA = (p.spinA || 0) + dt * 18;
    if (!p.back && p.dist >= p.out) { p.back = true; p.vx = -p.vx; p.vy = -p.vy * 0.5; p.hit.clear(); }
    if (p.back) { const dx = heroCx() - (p.x + p.w / 2), dy = hero.y + 10 - (p.y + p.h / 2); p.vy += Math.sign(dy) * 300 * dt; p.vy = clamp(p.vy, -180, 180); if (Math.abs(dx) < 14 && Math.abs(dy) < 24) p.gone = true; if (p.dist > 900) p.gone = true; }
  }
  if (p.home) {
    let t = p.tgt;
    if (!t || t.dead) { t = p.tgt = world.mons.filter(m => !m.dead && !m.pvp && Math.abs(m.x - p.x) < 220).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null; }
    if (t) {
      const dx = t.x + t.w / 2 - (p.x + p.w / 2), dy = t.y + t.h / 2 - (p.y + p.h / 2), d = Math.hypot(dx, dy) || 1, sp = 260, k = Math.min(1, dt * 7);
      p.vx += (dx / d * sp - p.vx) * k; p.vy += (dy / d * sp - p.vy) * k;
      p.face = p.vx >= 0 ? 1 : -1;
    }
    p.dist = Math.min(p.dist, p.max - 1); p.life = (p.life || 1.6) - dt; if (p.life <= 0) p.gone = true;
  }
}
function drawClassProj(p) {
  const x = Math.round(p.x), y = Math.round(p.y);
  if (p.kind === 'knife') {
    ctx.save(); ctx.translate(x + 5, y + 3); ctx.rotate(Math.atan2(p.vy, p.vx));
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(-6, -2, 13, 4);
    ctx.fillStyle = '#e8e6f0'; ctx.fillRect(-1, -1, 7, 2); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-5, -1, 4, 2);
    ctx.restore(); return true;
  }
  if (p.kind === 'axeb') {
    ctx.save(); ctx.translate(x + p.w / 2, y + p.h / 2); ctx.rotate(p.spinA || 0);
    const s = p.w / 14;
    ctx.fillStyle = '#6b4422'; ctx.fillRect(-1 * s, -6 * s, 2 * s, 12 * s);
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(-7 * s, -6 * s, 6 * s, 6 * s); ctx.fillRect(1 * s, 0, 6 * s, 6 * s);
    ctx.fillStyle = '#c0d0dc'; ctx.fillRect(-6 * s, -5 * s, 5 * s, 4 * s); ctx.fillRect(1 * s, 1 * s, 5 * s, 4 * s);
    ctx.restore(); return true;
  }
  if (p.kind === 'jav') {
    const L = p.w, d = p.face;
    ctx.fillStyle = '#6b4422'; ctx.fillRect(x, y + p.h / 2 - 1, L, 2);
    ctx.fillStyle = p.big ? '#ffd86b' : '#e8e6f0';
    const tip = d > 0 ? x + L : x;
    for (let i = 0; i < (p.big ? 8 : 5); i++) ctx.fillRect(tip - d * i - (d > 0 ? 0 : 1), y + p.h / 2 - (p.big ? 4 : 2) + Math.floor(i / 2), 1, (p.big ? 8 : 4) - Math.floor(i / 2) * 2);
    if (p.big && Math.random() < 0.6) parts.push({ x: x + rand(0, L), y: y + p.h / 2, vx: -d * 40, vy: rand(-10, 10), g: 0, life: 0.3, max: 0.3, color: '#ffd86b', size: 2 });
    return true;
  }
  if (p.kind === 'parrow') {
    const L = p.w;
    ctx.fillStyle = p.big ? '#73eff7' : '#a7f070'; ctx.fillRect(x, y + Math.floor(p.h / 2) - (p.big ? 2 : 1), L, p.big ? 4 : 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(p.face > 0 ? x + L - 4 : x, y + Math.floor(p.h / 2) - (p.big ? 4 : 2), 4, p.big ? 8 : 4);
    if (Math.random() < 0.7) parts.push({ x: x + rand(0, L), y: y + p.h / 2, vx: -p.face * 30, vy: 0, g: 0, life: 0.25, max: 0.25, color: p.big ? '#73eff7' : '#a7f070', size: 1 });
    return true;
  }
  if (p.kind === 'ice') {
    const L = p.w, h = p.h;
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, L + 2, h + 2);
    ctx.fillStyle = '#73eff7'; ctx.fillRect(x, y, L, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, y + 1, L - 4, Math.max(1, h / 3));
    if (Math.random() < 0.6) parts.push({ x: x + rand(0, L), y: y + rand(0, h), vx: -p.face * 20, vy: rand(-10, 10), g: 0, life: 0.35, max: 0.35, color: pick(['#bff7ff', '#ffffff']), size: 1 });
    return true;
  }
  return false;
}
function drawClassFx() {
  const th = world.thrust;
  if (th) {
    const a = th.t / 0.25, L = Math.abs(th.x1 - th.x0), d = Math.sign(th.x1 - th.x0) || 1;
    ctx.globalAlpha = a; ctx.fillStyle = th.lv >= 2 ? '#ffd86b' : '#e8e6f0';
    ctx.fillRect(Math.round(d > 0 ? th.x0 : th.x0 - L), Math.round(th.y - 2), Math.round(L), 4);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(d > 0 ? th.x0 : th.x0 - L), Math.round(th.y - 1), Math.round(L), 1);
    ctx.globalAlpha = 1;
  }
  const fb = world.fireball;
  if (fb) {
    const a = fb.t / 0.3, r = fb.r * (1.2 - a * 0.4);
    ctx.globalAlpha = a * 0.6; ctx.fillStyle = '#ff7a1c'; ctx.beginPath(); ctx.arc(fb.x, fb.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(fb.x, fb.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// 클래스를 바꾸면 각성 초기화 + 각성석 돌려받기
function skillRefund() {
  let a1 = 0, a2 = 0, a3 = 0; const items = {};
  for (const k in (S.skillLv || {})) {
    const lv = S.skillLv[k] || 0;
    if (lv >= 1) a1 += TRIAL[1].need;
    if (lv >= 2) a2 += TRIAL[2].need;
    if (lv >= 3) { a3 += TRIAL[3].need; for (const ik in (TRIAL[3].items || {})) items[ik] = (items[ik] || 0) + TRIAL[3].items[ik]; }
  }
  return { a1, a2, a3, items };
}
function resetSkillsForClass() {
  const r = skillRefund();
  if (r.a1) addItem('awk1', r.a1);
  if (r.a2) addItem('awk2', r.a2);
  if (r.a3) addItem('awk3', r.a3);
  for (const ik in r.items) addItem(ik, r.items[ik]);
  S.skillLv = {};
  return r;
}

// ---------- v0.31: 무한 무기 초필살기 ----------
function useInfUlt(w, type) {
  const name = INF_ULT_NAMES[type] || '무한 붕괴';
  const total = ULT_MULT * (w.rarity >= MYTH ? 1.5 : 1) * (w.rarity >= TRANS ? 1.3 : 1) * 1.5 * 1.5;
  ultFx = { type, divine: true, inf: true, t: 0, dur: isRetro() ? 3.1 : 3.7, total, ev: [], fx: [], home: { x: hero.x, y: hero.y }, freeze: false };
  const E = (at, fn) => ultFx.ev.push({ at, fn });
  const fx = ultFx.fx;
  E(0.05, () => { fx.push({ k: 'ivoid', t: 0 }); fx.push({ k: 'sigil', x: cam + W / 2, y: 62, t: 0 }); sfx.myth && sfx.myth(); });
  for (let i = 0; i < 12; i++) E(0.45 + i * 0.1, () => {
    const list = onScreen(), m = list.length ? list[i % list.length] : null;
    const x = m ? m.x + m.w / 2 : cam + rand(40, W - 40), y = m ? m.y + m.h / 2 : rand(60, GROUND - 20);
    fx.push({ k: 'islash', x, y, ang: rand(-1.2, 1.2), t: 0 });
    ultCrit = true; ultHitAll(total * 0.04, 0.4); ultCrit = false;
    shake = 0.2; sfx.swing();
  });
  E(1.75, () => fx.push({ k: 'implode', x: cam + W / 2, t: 0 }));
  if (!isRetro()) { E(1.83, () => fx.push({ k: 'colossus', t: 0 })); E(2.75, () => fx.push({ k: 'after', t: 0 })); }   // 그림만
  E(2.25, () => {
    fx.push({ k: 'nova', x: cam + W / 2, t: 0 });
    ultHitAll(total * 0.52, 3);
    for (const m of onScreen()) { m.vulnT = Math.max(m.vulnT || 0, 6); if (m.boss) { if (m.ai) m.ai.wait += 1.5; } else m.stun = 2.5; }
    shake = 1; flashT = 1; sfx.thunder(); sfx.ult();
  });
  hero.inv = Math.max(hero.inv, 3.6);
  slowT = 0.4; flashT = 0.8; shake = 0.5;
  S.stat.ults++; S.stat.infUlt = (S.stat.infUlt || 0) + 1;
  sfx.ult();
  banner = { text: name + '!', sub: '∞ 끝없는 힘이 세상을 가른다', life: 2, max: 2, color: '#c9bcff' };
  log(`초필살기 <b class="inf-t">${name}</b>!`, 'great');
}
function drawInfFx(f, p, U) {
  if (f.k === 'ivoid') {
    // 별이 흐르는 공허
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) { const x = cam + ((i * 97 + Math.floor(p * 40) * (i % 3 + 1)) % W), y = (i * 53) % GROUND; ctx.globalAlpha = 0.4 + ((i + Math.floor(T * 8)) % 3) * 0.2; ctx.fillRect(x, y, 1, 1); }
    ctx.globalAlpha = 1;
  } else if (f.k === 'sigil') {
    const a = Math.min(1, p * 2) * Math.min(1, (U.dur - U.t) * 2), sc = 26 + Math.min(1, p * 3) * 18, rot = p * 1.2;
    ctx.globalAlpha = a;
    for (let i = 0; i < 90; i++) {
      const t = i / 90 * Math.PI * 2 + rot, d = 1 + Math.sin(t) ** 2, px = sc * 1.6 * Math.cos(t) / d, py = sc * 1.6 * Math.sin(t) * Math.cos(t) / d;
      ctx.fillStyle = (i + Math.floor(T * 30)) % 9 === 0 ? '#ffffff' : i % 3 === 0 ? '#ff4dd2' : i % 2 ? '#c9bcff' : '#7ff7ff';
      ctx.fillRect(Math.round(f.x + px) - 1, Math.round(f.y + py) - 1, 3, 3);
    }
    ctx.globalAlpha = 1;
  } else if (f.k === 'islash') {
    if (p > 0.3) return;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.globalAlpha = 1 - p / 0.3;
    ctx.fillStyle = '#8a7dff'; ctx.fillRect(-60, -3, 120, 6); ctx.fillStyle = '#7ff7ff'; ctx.fillRect(-50, -1.5, 100, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(-40, -0.5, 80, 1);
    ctx.restore(); ctx.globalAlpha = 1;
  } else if (f.k === 'implode') {
    if (p > 0.5) return;
    const r = (1 - p / 0.5) * 200;
    ctx.globalAlpha = 0.8; ctx.strokeStyle = '#c9bcff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, GROUND / 2, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ff4dd2'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f.x, GROUND / 2, r * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (f.k === 'nova') {
    if (p > 0.8) return;
    const r = p * 420, al = 1 - p / 0.8;
    ctx.globalAlpha = al * 0.5; ctx.fillStyle = '#8a7dff'; ctx.beginPath(); ctx.arc(f.x, GROUND / 2, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = al; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.x, GROUND / 2, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#7ff7ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, GROUND / 2, r * 0.7, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
