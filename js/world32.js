// ===================== 지역별 맵과 환경 (v0.44) =====================
// 지역마다 나오는 구조물(segs), 환경 이벤트(ev), 땅의 성질이 달라요. 상자 자리는 들어갈 때마다 바뀌어요.
// 구조물: hill 언덕, trunk 기둥 오르기, wall 건물, bridge 다리, lift 승강기, draft 상승 기류, warp 순간이동,
//        blink 깜빡이는 발판, alcove 가시 사이 보물, pend 흔들리는 칼날, zone 특별한 바닥, isles 떠 있는 섬들, ruin 부서진 기둥
const WR = {
  grass:  { segs: { open: 12, hill: 30, spring: 12, stairs: 8, pit: 8, bridge: 12, spike: 6 }, ev: 'fruit' },
  forest: { segs: { open: 8, trunk: 34, hill: 10, bridge: 14, spike: 10, spring: 8, alcove: 8 }, ev: 'fruit' },
  cave:   { segs: { open: 6, ruin: 18, hill: 16, pit: 10, alcove: 16, lift: 14, spike: 12, twolayer: 10 }, ev: 'rocks', dark: 0.72 },
  sand:   { segs: { open: 6, zone: 26, hill: 18, wall: 16, ruin: 10, alcove: 8, crumble: 8 }, zone: 'quick', ev: 'storm' },
  swamp:  { segs: { open: 6, zone: 26, trunk: 18, bridge: 20, alcove: 8, isles: 8, spike: 6 }, zone: 'mire', ev: 'gas' },
  snow:   { segs: { open: 8, zone: 26, hill: 22, pit: 10, ruin: 8, spike: 12, lift: 8 }, zone: 'slick', ev: 'blizzard' },
  lava:   { segs: { open: 6, isles: 20, crumble: 18, hill: 16, bridge: 12, alcove: 10, spike: 8, lift: 8 }, ev: 'erupt', geyser: 1 },
  castle: { segs: { open: 6, wall: 30, pend: 22, alcove: 10, lift: 12, spike: 12, warp: 6 }, ev: 'ghostfire', dark: 0.35 },
  cloud:  { segs: { open: 5, isles: 26, draft: 26, blink: 8, moving: 14, hill: 8 }, ev: 'gust', soft: 1 },
  coral:  { segs: { open: 6, hill: 18, draft: 18, ruin: 22, alcove: 12, lift: 8, spike: 8 }, ev: 'current', grav: 0.62, water: 1 },
  rift:   { segs: { open: 6, warp: 28, blink: 24, isles: 14, moving: 10, alcove: 8 }, ev: 'riftstorm', grav: 0.85 },
  hell:   { segs: { open: 5, pend: 20, crumble: 16, wall: 14, isles: 14, alcove: 10, spike: 10 }, ev: 'erupt', geyser: 1 },
  shroom: { segs: { open: 5, trunk: 34, spring: 26, zone: 10, bridge: 8, hill: 8 }, zone: 'mire', ev: 'glow', dark: 0.3 },
  gear:   { segs: { open: 5, zone: 26, lift: 22, moving: 14, pend: 14, wall: 10, crumble: 8 }, zone: 'belt', ev: 'steamvent' },
  star:   { segs: { open: 6, isles: 26, blink: 18, draft: 14, warp: 8, hill: 8 }, ev: 'starfall', grav: 0.6 },
  ash:    { segs: { open: 5, crumble: 28, ruin: 24, isles: 12, alcove: 10, wall: 10 }, ev: 'quake' },
  marble: { segs: { open: 6, wall: 22, blink: 26, lift: 14, ruin: 12, draft: 8 }, ev: 'lightbeam' },
  garden: { segs: { open: 8, trunk: 20, hill: 20, zone: 16, spring: 10, bridge: 10, warp: 4 }, zone: 'heal', ev: 'fruit' },
  sky:    { segs: { open: 5, wall: 24, draft: 16, lift: 14, moving: 12, pend: 10, isles: 8 }, ev: 'thunder', soft: 1 },
  throne: { segs: { open: 5, wall: 22, pend: 14, blink: 18, lift: 14, warp: 10, ruin: 8 }, ev: 'lightbeam' },
  void:   { segs: { open: 5, warp: 16, blink: 16, isles: 14, zone: 10, pend: 10, draft: 10, lift: 8, crumble: 8 }, zone: 'belt', ev: 'chaosmix', grav: 0.85 },
};
const wrOf = ri => WR[RG_STYLE[ri]] || WR.grass;
const EV_INFO = {   // 처음 겪을 때 보여주는 안내
  fruit: ['열매가 떨어져요', '주우면 체력이 차요'], rocks: ['동굴이 무너져요', '그림자가 보이는 곳을 피하세요'], storm: ['모래 폭풍', '바람에 밀려나요'], gas: ['독 안개', '웅덩이에서 독이 올라와요'],
  blizzard: ['눈보라', '눈덩이가 굴러와요'], erupt: ['화산 폭발!', '불덩이가 떨어져요'], ghostfire: ['도깨비불', '떠다니는 불을 피하세요'], gust: ['돌풍', '바람을 타면 멀리 뛰어요'],
  current: ['해류', '물살이 바뀌었어요'], riftstorm: ['차원 폭풍', '틈에서 번개가 쳐요'], glow: ['빛 포자', '주우면 체력이 차요'], steamvent: ['증기 배출', '김이 나는 곳을 피하세요'],
  starfall: ['별똥별', '떨어진 별은 골드가 돼요'], quake: ['땅이 흔들려요', '금 간 발판이 떨어져요'], lightbeam: ['심판의 빛', '빛이 모이는 곳을 피하세요'], thunder: ['뇌우', '번개가 떨어져요'], chaosmix: ['차원 붕괴', '무슨 일이 벌어질지 몰라요'],
};

function genLevel(stage) {
  const rng = mulberry32(stage * 7919 + 13), LW = levelWidth(stage), ri = regionIndex(stage), R = wrOf(ri), st = RG_STYLE[ri] || 'grass';
  const ground = [], pits = [], plats = [], spikes = [], chests = [], deco = [], spawnPts = [], springs = [], zones = [], back = [], pend = [], warps = [], drafts = [], spots = [];
  const endZone = LW - 300, pitMax = 30 + Math.min(18, stage), hard = Math.min(1, stage / 60), rr = (a, b) => a + rng() * (b - a), ri2 = (a, b) => Math.floor(rr(a, b + 1));
  const W8 = Object.assign({}, R.segs);
  // 지역 안에서도 스테이지마다 주인공 구조물이 달라요
  const names = Object.keys(W8).filter(k => k !== 'open'), star = names[(stage * 3 + ri) % names.length]; W8[star] = W8[star] * 1.6 + 8;
  for (const k of ['crumble', 'isles', 'pend', 'moving', 'blink']) if (W8[k]) W8[k] *= 0.55 + hard * 0.7;
  if (stage < 4) { for (const k of ['crumble', 'isles', 'pend', 'moving', 'alcove']) delete W8[k]; W8.spike = 8; }
  if (stage > 90) { if (W8.isles) W8.isles *= 0.5; }
  const tot = Object.values(W8).reduce((a, b) => a + b, 0), pickSeg = () => { let r = rng() * tot; for (const k in W8) { r -= W8[k]; if (r < 0) return k; } return 'open'; };
  let gStart = 0, x = 200, lastPit = 0; const used = {};
  const pit = (x0, pw) => { ground.push([gStart, x0]); pits.push([x0, x0 + pw]); lastPit = x0 + pw; gStart = x0 + pw; };
  const P = (px, py, w, o) => { const p = Object.assign({ x: Math.round(px), y: Math.round(py), w: Math.round(w) }, o); plats.push(p); return p; };
  const spot = (cx, y, v = 1) => spots.push({ x: cx, y, v });
  const mob = (px, plat = null) => spawnPts.push({ x: px, plat });
  const SEG = {
    open() { mob(x + 40); if (rng() < 0.5) spot(x + 60, GROUND, 0.4); x += rr(80, 130); },
    pit() { const pw = Math.round(rr(26, pitMax)); pit(x, pw); if (pw > 40 || rng() < 0.3) { const p = P(x + pw / 2 - 18, GROUND - 40, 36); if (rng() < 0.4) spot(p.x + 18, p.y); } x += pw + rr(60, 100); },
    spike() { const sw = 16 + ri2(0, 2) * 8; spikes.push({ x: Math.round(x), w: sw }); if (rng() < 0.4) P(x - 10, GROUND - 40, sw + 20); x += sw + rr(60, 100); },
    // 층층이 쌓인 언덕 (걸어서 앞을 지나갈 수 있어요)
    hill() { const n = ri2(2, 3), w0 = rr(130, 190), dir = rng() < 0.33 ? 0 : rng() < 0.5 ? 1 : -1, L = []; for (let i = 0; i < n; i++) { const w = w0 - i * rr(44, 58), y = GROUND - 34 - i * 34, cx = x + w0 / 2 + dir * i * rr(12, 20); const p = P(cx - w / 2, y, w, { hill: 1 }); L.push([p.x, p.y, p.w]); if (rng() < 0.6) mob(cx, p); if (i === n - 1) spot(cx, y, 1.2); else if (rng() < 0.3) spot(p.x + 12, y, 0.6); } back.push({ k: 'hill', x: Math.round(x), w: Math.round(w0), L }); mob(x + w0 * 0.25); x += w0 + rr(36, 70); },
    // 큰 나무·버섯을 좌우로 번갈아 오르기
    trunk() { const n = ri2(2, 3), cx = Math.round(x + 60), s0 = rng() < 0.5 ? 1 : -1; let lp; for (let i = 0; i < n; i++) { const s = i % 2 ? -s0 : s0, w = rr(44, 58); lp = P(cx + (s > 0 ? -8 : 8 - w), GROUND - 36 - i * 36, w); if (i < n - 1 && rng() < 0.5) mob(lp.x + w / 2, lp); if (rng() < 0.25) spot(lp.x + (s > 0 ? w - 10 : 10), lp.y, 0.7); } spot(lp.x + lp.w / 2, lp.y, 1.3); back.push({ k: 'trunk', x: cx, h: 40 + n * 36, s: s0, n }); mob(cx + 20); x += 130 + rr(20, 60); },
    // 지역 건물: 1층 창턱 → 2층 → 지붕
    wall() { const w = Math.round(rr(120, 170)), f = ri2(2, 3); let lp; for (let i = 0; i < f; i++) { const ww = i === f - 1 ? w * 0.5 : w * rr(0.6, 0.8), px = i === f - 1 ? x + w * 0.25 : rng() < 0.5 ? x + 4 : x + w - ww - 4; lp = P(px, GROUND - 38 - i * 36, ww); if (rng() < 0.6) mob(px + ww / 2, lp); if (rng() < 0.3 && i < f - 1) spot(px + 14, lp.y, 0.7); } spot(lp.x + lp.w / 2, lp.y, 1.3); back.push({ k: 'wall', x: Math.round(x), w, h: 30 + f * 36, f }); mob(x + w * 0.7); x += w + rr(40, 70); },
    // 넓은 구덩이 위 긴 다리 (가끔 다리 위쪽 비밀 발판)
    bridge() { const pw = Math.round(rr(84, 130)), br = stage > 12 && rng() < 0.35, n = Math.ceil(pw / 26); pit(x, pw); if (br) for (let i = 0; i < n; i++) P(x + i * pw / n, GROUND, pw / n, { crumble: true, ct: 0, plank: 1 }); else P(x - 2, GROUND, pw + 4, { plank: 1 }); back.push({ k: 'rope', x: Math.round(x), w: pw }); if (rng() < 0.55) { const p = P(x + pw / 2 - 20, GROUND - 42, 40); spot(p.x + 20, p.y); } x += pw + rr(60, 100); },
    lift() { const p = P(x + 6, GROUND - 14, 34, { el: { a: GROUND - 106, b: GROUND - 8, sp: rr(26, 36), dir: -1, w: 0 } }), t = P(x + 52, GROUND - 108, rr(44, 64)); back.push({ k: 'rail', x: p.x + 17, h: 118 }); spot(t.x + t.w / 2, t.y, 1.4); if (rng() < 0.5) { const m = P(x + 58, GROUND - 40, 48); mob(m.x + 24, m); } mob(x + 90); x += 130 + rr(20, 50); },
    draft() { const w = 30, t = P(x + 40, GROUND - rr(96, 114), rr(46, 70)); drafts.push({ x: Math.round(x), w, top: t.y - 26 }); spot(t.x + t.w / 2, t.y, 1.4); mob(x + 80); x += 125 + rr(10, 40); },
    warp() { const t = P(x + 70, GROUND - rr(96, 114), rr(50, 66)); warps.push({ x: Math.round(x + 10), y: GROUND, tx: t.x + 12, ty: t.y }); spot(t.x + t.w - 14, t.y, 1.5); if (rng() < 0.5) { const m = P(x + 40, GROUND - 40, 50); mob(m.x + 25, m); } mob(x + 100); x += 140 + rr(10, 40); },
    blink() { const n = ri2(3, 4), up = rng() < 0.6 ? 1 : 0; let px = x, py = GROUND - 34, lp; for (let i = 0; i < n; i++) { lp = P(px, py, 34, { ph: { t: 3.4, on: 2.1, o: i * 0.55 } }); px += 46; py = Math.max(GROUND - 112, py - 26 * up - (up ? 0 : i % 2 ? -14 : 14)); } const t = P(px, Math.max(GROUND - 114, py), 44); spot(t.x + 22, t.y, 1.5); mob(x + 60); mob(x + 120); x += n * 46 + 60 + rr(20, 40); },
    alcove() { const a = 16 + ri2(0, 1) * 8, gap = rr(48, 66); spikes.push({ x: Math.round(x), w: a }, { x: Math.round(x + a + gap), w: a }); P(x + a - 6, GROUND - 42, gap + 12); spot(x + a + gap / 2, GROUND, 1.6); if (rng() < 0.5) spot(x + a + gap / 2, GROUND - 42, 0.7); x += a * 2 + gap + rr(60, 90); },
    pend() { const n = ri2(1, 2); for (let i = 0; i < n; i++) pend.push({ x: Math.round(x + 36 + i * 62), len: rr(92, 104), a: 0.85, sp: rr(1.5, 2), o: i * 1.7 }); if (rng() < 0.7) { const p = P(x + n * 62 + 24, GROUND - 40, 46); spot(p.x + 23, p.y, 1.1); } mob(x + 50); x += n * 62 + 90 + rr(10, 40); },
    zone() { const w = Math.round(rr(80, 140)), k = R.zone; zones.push({ k, x: Math.round(x), w, dir: rng() < 0.5 ? 1 : -1 }); if (k !== 'heal' && rng() < 0.75) { const p = P(x + rr(4, 20), GROUND - 38, w * 0.4), q = P(p.x + p.w + rr(16, 26), GROUND - 38 - (rng() < 0.6 ? 32 : 0), 46); spot(q.x + 23, q.y, 1.2); mob(q.x + 23, q); } else spot(x + w / 2, GROUND, 1); mob(x + w * 0.6); x += w + rr(40, 70); },
    isles() { const n = ri2(2, 3), gap = ri2(28, 34), pw = n * 28 + (n - 1) * gap + 40; pit(x, pw); let hi = null; for (let i = 0; i < n; i++) { const p = P(x + 20 + i * (28 + gap), GROUND - 14 - (i % 2) * 14, 28); if (i % 2 || n === 1) hi = p; } if (hi && rng() < 0.6) { const u = P(hi.x - 6, hi.y - 38, 40); spot(u.x + 20, u.y, 1.3); } x += pw + rr(60, 90); },
    ruin() { const n = ri2(3, 5); let px = x, top = null; for (let i = 0; i < n; i++) { const h = [30, 58, 40, 74, 34][(i + stage) % 5], w = rr(22, 30); if (top && h - (GROUND - top.y) > 40) { px += 0; } const p = P(px, GROUND - Math.min(h, top ? GROUND - top.y + 38 : 36), w, { col: 1 }); back.push({ k: 'col', x: p.x, y: p.y, w: p.w }); if (rng() < 0.3) mob(p.x + w / 2, p); if (!top || p.y < top.y) top = p; else top = p; px += w + rr(18, 26); } const hi = plats.slice(-n).sort((a, b) => a.y - b.y)[0]; spot(hi.x + hi.w / 2, hi.y, 1.3); mob(x + 30); x = px + rr(40, 60); },
    moving() { const pw = ri2(84, 112); pit(x, pw); P(x + 6, GROUND - 24, 34, { mv: { a: x + 6, b: x + pw - 40, sp: 34 + rng() * 14, dir: 1 } }); if (rng() < 0.4) { const u = P(x + pw / 2 - 18, GROUND - 62, 36); spot(u.x + 18, u.y, 1.3); } x += pw + rr(60, 90); },
    crumble() { const sw = 48 + ri2(0, 2) * 8; spikes.push({ x: Math.round(x), w: sw }); const n = Math.ceil(sw / 26) + 1; for (let i = 0; i < n; i++) P(x - 10 + i * (sw - 4) / (n - 1), GROUND - 28, 24, { crumble: true, ct: 0 }); if (rng() < 0.5) { const u = P(x + sw / 2 - 20, GROUND - 66, 40, { crumble: true, ct: 0 }); spot(u.x + 20, u.y, 1.3); } x += sw + rr(60, 90); },
    spring() { springs.push({ x: Math.round(x), t: 0 }); const h = rr(96, 114), hp = P(x + 22, GROUND - h, 54); spot(hp.x + 27, hp.y, 1.3); if (rng() < 0.4) P(x + 90, GROUND - h + 20, 40); mob(x + 70); x += 110 + rr(0, 40); },
    stairs() { const n = ri2(2, 4); let px = x, py = GROUND - 30, lp; for (let i = 0; i < n; i++) { const w = rr(38, 60); lp = P(px, py, w); if (rng() < 0.4) mob(px + w / 2, lp); px += w + rr(14, 28); py = clamp(py - (rng() < 0.75 ? 28 : -14), GROUND - 112, GROUND - 30); } spot(lp.x + lp.w / 2, lp.y, 1.2); x = px + 30; },
    twolayer() { const len = rr(120, 180), up = P(x, GROUND - 42, len); spot(up.x + (rng() < 0.5 ? 16 : up.w - 16), up.y); mob(x + len * 0.3); mob(x + len * 0.7); if (rng() < 0.5) { const u = P(x + len * 0.4, GROUND - 78, 44); spot(u.x + 22, u.y, 1.2); } x += len + rr(50, 80); },
  };
  let last = ''; const PIT = { pit: 1, isles: 1, moving: 1, bridge: 1 };
  while (x < endZone) { let k = pickSeg(); for (let t = 0; t < 3 && (k === last || used[k] > 2); t++) k = pickSeg(); if (PIT[k] && x - lastPit < 110) k = SEG.zone && R.zone ? 'zone' : 'open'; used[k] = (used[k] || 0) + 1; SEG[k](); last = k; }
  ground.push([gStart, LW]);
  // 상자: 후보 자리 중에서 들어갈 때마다 다르게 2~4개. 어려운 자리일수록 뽑힐 확률이 높아요
  const pool = spots.slice(), nCh = Math.min(pool.length, stage < 3 ? 1 + (Math.random() < 0.5) : (LW < 900 ? 1 : 2) + (Math.random() < 0.6) + (Math.random() < 0.3) + (LW > 1400 ? 1 : 0));
  for (let i = 0; i < nCh; i++) { let r = Math.random() * pool.reduce((a, s) => a + s.v, 0), j = 0; while (j < pool.length - 1 && (r -= pool[j].v) > 0) j++; const s = pool.splice(j, 1)[0]; if (chests.some(c => Math.abs(c.x + 6 - s.x) < 30 && Math.abs(c.y + 10 - s.y) < 20)) continue; const c = mkChest(s.x, s.y, rng, stage); if (s.v >= 1.4 && c.kind === 'wood' && Math.random() < 0.4) c.kind = 'iron'; chests.push(c); }
  const inZone = dx => zones.some(z => dx > z.x - 12 && dx < z.x + z.w + 12) || drafts.some(d => dx > d.x - 14 && dx < d.x + d.w + 14) || warps.some(w => Math.abs(dx - w.x) < 26);
  // 장식: 그림 하나가 36칸이라 서로 40칸은 떨어지게, 바로 옆과 같은 그림은 피해요
  let lk = -1; for (let dx = 24 + rng() * 40; dx < LW - 60; dx += 40 + rng() * 46) { const x0 = Math.round(dx); if (pits.some(p => x0 > p[0] - 22 && x0 < p[1] + 16) || spikes.some(s => x0 > s.x - 22 && x0 < s.x + s.w + 20) || springs.some(s => Math.abs(x0 - s.x) < 30) || back.some(b => b.x != null && b.y == null && b.k !== 'rope' && Math.abs(x0 - b.x) < 24) || pend.some(s => Math.abs(x0 - s.x) < 14) || inZone(x0) || chests.some(c => c.y > GROUND - 20 && Math.abs(c.x - x0) < 30)) continue; const dn = (REGION_DECO32[ri] || REGION_DECO32[0]).length; let k = Math.floor(rng() * dn); if (k === lk) k = (k + 1) % dn; lk = k; deco.push({ x: x0, k }); }
  return { w: LW, ground, pits, plats, spikes, chests, deco, spawnPts, springs, endZone, portalX: LW - 28, zones, back, pend, warps, drafts, grav: R.grav || 1, ev: { k: R.ev, t: 7 + Math.random() * 5, on: 0, dir: 1 }, ri, st, items: [] };
}

// ---------- 움직이는 것들 ----------
const envSrc = () => ({ atk: monsterStats(statStage(), false).atk });   // 환경 피해는 그 층 몬스터 공격력 기준
const envOn = () => scene === 'field' && level.ev && !TR && !world.trial && !world.rush;
function platUpdate(p, dt) {
  if (p.el) { const e = p.el; if (e.w > 0) { e.w -= dt; return; } const o = p.y; p.y += e.dir * e.sp * dt; if (p.y <= e.a) { p.y = e.a; e.dir = 1; e.w = 1; } else if (p.y >= e.b) { p.y = e.b; e.dir = -1; e.w = 1; } if (hero.plat === p && hero.onGround) hero.y += p.y - o; if (ally && ally.plat === p && ally.onGround) ally.y += p.y - o; }
  if (p.ph) { const t = (T + p.ph.o) % p.ph.t, g = t > p.ph.on; if (g && !p.gone && hero.plat === p) { hero.plat = null; hero.onGround = false; } p.gone = g; p.fadeA = g ? Math.max(0.12, t - p.ph.t + 0.45 > 0 ? 0.5 : 0.12) : t > p.ph.on - 0.5 ? 0.45 + 0.4 * (Math.floor(T * 10) % 2) : 1; }
}
let warpCd = 0;
function envHero(dt, mv) {   // 바닥 성질·기류·순간이동
  hero.envV = hero.envV || 0; if (!level.zones || hero.dead) return; const cx = heroCx(), feet = hero.y + hero.h, auto = autoActive();
  let slick = false; hero.zone = null;
  if (hero.onGround && !hero.plat) for (const z of level.zones) if (cx > z.x && cx < z.x + z.w) { hero.zone = z.k;
    if (z.k === 'slick') { slick = true; if (!auto) hero.envV += (mv * 95 - hero.envV) * Math.min(1, dt * 1.6); }
    else if (z.k === 'belt') hero.x += z.dir * 42 * dt;
    else if (z.k === 'heal') { hero.zh = (hero.zh || 0) + dt; if (hero.zh > 1 && hero.hp < stats.hp) { hero.zh = 0; const v = stats.hp * 0.03; hero.hp = Math.min(stats.hp, hero.hp + v); floaters.push({ x: cx, y: hero.y - 6, text: '+' + fmt(v), color: '#7ff0a0', size: 8, life: 0.7, max: 0.7 }); } }
  }
  if (!auto) { if (slick) hero.x += (hero.envV - mv * 95 * 0.6) * dt * 0.8; else if (hero.onGround) hero.envV *= Math.pow(0.001, dt); else hero.x += hero.envV * 0.35 * dt; }
  for (const d of level.drafts) if (!auto && cx > d.x - 3 && cx < d.x + d.w + 3 && !hero.onGround && feet > d.top) { hero.vy = Math.max(-190, hero.vy - 1500 * dt); if (Math.random() < 0.4) parts.push({ x: cx + rand(-8, 8), y: feet, vx: 0, vy: -120, g: 0, life: 0.3, max: 0.3, color: '#ffffff', size: 1 }); }
  warpCd -= dt;
  if (!auto && warpCd <= 0) for (const w of level.warps) { const at = Math.abs(cx - w.x) < 7 && Math.abs(feet - w.y) < 6 && input.down, bt = Math.abs(cx - w.tx) < 7 && Math.abs(feet - w.ty) < 6 && input.down && false; if (at || bt) { warpCd = 0.8; burst(cx, feet - 14, 14, '#ff6ae6'); hero.x = w.tx - hero.w / 2 + 10; hero.y = w.ty - hero.h - 2; hero.vy = 0; hero.dropT = 0; sfx.portal(); burst(heroCx(), hero.y + 14, 14, '#7ff7ff'); } }
  const E = level.ev; if (E && E.on > 0 && E.wind && !hero.roll) hero.x += E.wind * (auto ? 0.35 : 1) * dt;
}
const zoneMul = () => (hero.zone === 'quick' || hero.zone === 'mire' ? (autoActive() ? 0.8 : 0.58) : 1);
const zoneJump = () => (hero.zone === 'quick' ? 0.8 : 1);
function envItem(k, x, y, o) { if (level.items.length < 14) level.items.push(Object.assign({ k, x, y, vx: 0, vy: 0, t: 0, life: 9 }, o)); }
const evFall = (kind, n, mult, o = {}) => { const m = envSrc(); for (let i = 0; i < n; i++) { const x = (i === 0 ? heroCx() + rand(-26, 26) : cam + rand(14, W - 14)); hazard(m, Object.assign({ kind, x: x - 8, w: 16, h: GROUND, y: 0, warn: 0.95 + i * 0.13, active: 0.34, mult, env: 1 }, o)); } };
const EVENTS = {   // tick: 일정 간격마다, dur: 이벤트 길이
  fruit: { dur: 5, gap: 0.8, tick() { envItem('fruit', cam + rand(20, W - 20), -8, { vy: 40 }); } },
  glow: { dur: 6, gap: 0.6, tick() { envItem('glow', cam + rand(20, W - 20), GROUND - rand(8, 20), { vy: -14, fl: 1 }); } },
  rocks: { dur: 4, gap: 0.9, shake: 0.12, tick() { evFall('stalac', 2, 0.55); } },
  storm: { dur: 6, gap: 1.3, wind: 44, tick() { const d = level.ev.dir; eShoot(envSrc(), { kind: 'tumble', x: d > 0 ? cam - 10 : cam + W + 10, y: GROUND - 12, vx: d * rand(110, 150), vy: -60, g: 300, hop: rand(90, 150), life: 4, w: 13, h: 13, mult: 0.35, env: 1 }); } },
  gas: { dur: 5, gap: 1.6, tick() { const z = level.zones.filter(q => q.x < cam + W && q.x + q.w > cam), q = z.length ? pick(z) : null, x = q ? q.x + rand(0, q.w) : cam + rand(20, W - 20); hazard(envSrc(), { kind: 'poison', x: x - 24, w: 48, h: 26, warn: 1, active: 1.6, mult: 0.25, env: 1 }); } },
  blizzard: { dur: 6, gap: 1.7, wind: 34, tick() { const d = level.ev.dir; eShoot(envSrc(), { kind: 'snow', x: d > 0 ? cam - 10 : cam + W + 10, y: GROUND - 8, vx: d * rand(80, 110), vy: 0, life: 5, w: 13, h: 13, mult: 0.45, ground: true, env: 1 }); } },
  erupt: { dur: 5.5, gap: 0.75, shake: 0.2, tick() { evFall('lavabomb', 2, 0.6); if (Math.random() < 0.6) sfx.thunder(); } },
  ghostfire: { dur: 6, gap: 1.5, tick() { const s = Math.random() < 0.5 ? -1 : 1; eShoot(envSrc(), { kind: 'wisp', x: heroCx() + s * 150, y: hero.y + rand(-40, 10), vx: -s * 40, vy: 0, homing: true, life: 4.2, w: 10, h: 10, mult: 0.45, env: 1 }); } },
  gust: { dur: 5, gap: 9, wind: 62, tick() {} },
  current: { dur: 6, gap: 9, wind: 46, tick() {} },
  riftstorm: { dur: 5, gap: 1, tick() { evFall('bolt', 1, 0.55); } },
  steamvent: { dur: 6, gap: 1.2, tick() { const m = envSrc(), x = cam + rand(20, W - 20); for (const q of [x, heroCx() + rand(-40, 40)]) hazard(m, { kind: 'ventjet', x: q - 9, w: 18, h: 62, warn: 0.9, active: 0.6, mult: 0.5, env: 1 }); } },
  starfall: { dur: 6, gap: 0.7, tick() { envItem('star', cam + rand(-20, W - 40), -10, { vx: 60, vy: 130 }); } },
  quake: { dur: 5, gap: 0.8, shake: 0.28, tick() { evFall('rubble', 2, 0.55); const p = pick(level.plats.filter(q => q.crumble && !q.gone && q.x > cam && q.x < cam + W)); if (p) p.ct = 5; } },
  lightbeam: { dur: 5, gap: 1.5, tick() { evFall('lightcol', 2, 0.6, { w: 30, active: 0.4 }); } },
  thunder: { dur: 5.5, gap: 1, wind: 20, tick() { evFall('bolt', 2, 0.55); if (Math.random() < 0.5) sfx.thunder(); } },
  chaosmix: { dur: 5, gap: 9, tick() {} },
};
function updateWorldEnv(dt) {
  if (!level.zones) return;
  for (const p of level.plats) if (p.el || p.ph) platUpdate(p, dt);
  for (const d of level.pend) { const a = Math.sin(T * d.sp + d.o) * d.a; d.bx = d.x + Math.sin(a) * d.len; d.by = -6 + Math.cos(a) * d.len + 20; if (!hero.dead && hero.inv <= 0 && Math.abs(d.bx - heroCx()) < 12 && Math.abs(d.by - (hero.y + 14)) < 18) damageHero(enemyDmg(envSrc(), 0.7), d.bx); }
  for (const it of level.items) {
    it.t += dt; it.x += it.vx * dt; if (it.fl) { it.y += (it.vy + Math.sin(T * 2 + it.x) * 5) * dt; } else if (it.y < GROUND - 5) { it.vy = Math.min(it.vy + 160 * dt, 150); it.y += it.vy * dt; if (it.y >= GROUND - 5) { it.y = GROUND - 5; it.vx = 0; if (level.pits.some(([a, b]) => it.x > a && it.x < b)) it.t = 99; else if (it.k === 'star') burst(it.x, it.y, 8, '#ffe88a'); } }
    if (!hero.dead && Math.abs(it.x - heroCx()) < 13 && Math.abs(it.y - (hero.y + 14)) < 20) { it.t = 99; if (it.k === 'star') { const v = Math.round(monsterStats(statStage(), false).gold * 0.5); world.coins.push({ x: it.x, y: it.y, vx: 0, vy: -60, v, t: 0 }); sfx.coin(); } else { const v = stats.hp * 0.05; hero.hp = Math.min(stats.hp, hero.hp + v); floaters.push({ x: it.x, y: it.y - 8, text: '+' + fmt(v), color: '#7ff0a0', size: 9, life: 0.7, max: 0.7 }); sfx.pickup(0); } }
  }
  level.items = level.items.filter(i => i.t < i.life && i.y > -30);
  if (!envOn()) return;
  if (wrOf(level.ri).geyser && !world.cleared) {   // 용암 구덩이에서 솟는 불기둥
    level.geyT = (level.geyT == null ? 3 : level.geyT) - dt;
    if (level.geyT <= 0) { level.geyT = rand(3.5, 6); const q = level.pits.filter(([a, b]) => b > cam && a < cam + W); if (q.length) { const [a, b] = pick(q), x = rand(a + 10, b - 10); hazard(envSrc(), { kind: 'lavajet', x: x - 8, w: 16, y: GROUND - 78, h: 100, warn: 1.1, active: 0.7, mult: 0.5, env: 1 }); } }
  }
  const E = level.ev; if (hero.dead) return;
  if (E.on <= 0) { E.t -= dt * (world.cleared ? 0 : 1); if (E.t <= 0) { E.a = E.k === 'chaosmix' ? pick(['erupt', 'riftstorm', 'quake', 'gust', 'starfall', 'lightbeam']) : E.k; const V = EVENTS[E.a]; E.on = V.dur; E.g = 0.4; E.dir = Math.random() < 0.5 ? 1 : -1; E.wind = (V.wind || 0) * E.dir; const I = EV_INFO[E.a]; if (!E.told) { E.told = 1; banner = { text: I[0], sub: I[1], life: 1.6, max: 1.6, color: '#ffcf7a' }; } if (V.shake) { shake = Math.max(shake, 0.5); sfx.boss(); } else if (V.wind) sfx.gust(); } return; }
  const V = EVENTS[E.a]; E.on -= dt; E.g -= dt; if (V.shake && Math.random() < dt * 5) shake = Math.max(shake, V.shake); if (E.g <= 0 && E.on > 0.6) { E.g = V.gap * (stageSoft() ? 1.8 : 1); V.tick(); } if (E.on <= 0) { E.t = rand(12, 19) * (stageSoft() ? 1.4 : 1); E.wind = 0; }
}
const stageSoft = () => S.stage < 8 || autoActive();
