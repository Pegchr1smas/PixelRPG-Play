// =====================================================================
//  v0.24: 무한의 지역 (100스테이지 클리어 후) + 마을 허수아비
// =====================================================================
// ---------- 무한의 지역 ----------
// 들어갈 때마다 101에서 시작 → 쓰러지거나 마을로 가면 끝. 도달한 층이 기록이에요.
const ENDLESS_START = 101;
const ENDLESS_RANKS = [
  { name: '브론즈',       min: 101, color: '#c08a5a', reward: { items: { crystal: 10 } } },
  { name: '실버',         min: 111, color: '#c0d0dc', reward: { items: { crystal: 20, shard: 10 } } },
  { name: '골드',         min: 121, color: '#ffd86b', reward: { items: { divine: 2, crystal: 20 } } },
  { name: '플래티넘',     min: 136, color: '#73eff7', reward: { items: { divine: 4, awk2: 1 } } },
  { name: '다이아몬드',   min: 151, color: '#a9c4f2', reward: { items: { secret: 1, divine: 4 } } },
  { name: '마스터',       min: 171, color: '#b25df0', reward: { items: { secret: 2, divine: 6 } } },
  { name: '그랜드마스터', min: 201, color: '#ff4d9d', reward: { items: { secret: 3, divine: 10 } } },
  { name: '전설',         min: 251, color: '#fff4c2', reward: { items: { secret: 5, divine: 20 } } },
];
const EN = { on: false, cur: 0, t0: 0 };
const endlessOpen = () => S && (S.trueEnding || S.maxStage > 100);
function rankOf(best) { let r = null; for (const k of ENDLESS_RANKS) if (best >= k.min) r = k; return r; }
function nextRank(best) { return ENDLESS_RANKS.find(k => best < k.min) || null; }
function endlessInit(s) {
  s.endless = Object.assign({ best: 0, runs: 0, got: {} }, s.endless);
  // 예전 무한 모드(101~)로 올라간 캐릭터: 그 기록을 옮기고, 일반 스테이지는 100까지로
  if (s.maxStage > 101) { s.endless.best = Math.max(s.endless.best, s.maxStage - 1); s.maxStage = 101; s.endlessMoved = true; }
  if (s.stage > 100) s.stage = 100;
  return s;
}
function grantRanks(quiet) {
  const got = S.endless.got;
  for (const k of ENDLESS_RANKS) if (S.endless.best >= k.min && !got[k.name]) {
    got[k.name] = 1;
    for (const i in k.reward.items) addItem(i, k.reward.items[i]);
    if (typeof addGems === 'function') addGems(10 * (ENDLESS_RANKS.indexOf(k) + 1));
    if (!quiet) { banner = { rank: k, text: `랭크 달성: ${k.name}`, sub: `보상 ${rewardText(k.reward)}`, life: 3, max: 3, color: k.color }; sfx.myth && sfx.myth(); }
    toast(`무한의 지역 ${k.name} 달성! 보상: ${rewardText(k.reward)}`, k.color);
    log(`무한의 지역 랭크 <b style="color:${k.color}">${k.name}</b> 달성 · ${rewardText(k.reward)}`, 'great');
  }
}
function startEndless() {
  if (!endlessOpen() || TR) return;
  EN.on = true; EN.cur = ENDLESS_START; EN.t0 = T;
  S.endless.runs++;
  closeStageSel && closeStageSel();
  enterField(ENDLESS_START);
  banner = { text: '무한의 지역', sub: `쓰러질 때까지 올라가세요! 최고 기록 ${S.endless.best || '-'}`, life: 2.8, max: 2.8, color: '#b25df0' };
}
function endlessReach(n) {
  if (n <= S.endless.best) return;
  const prev = S.endless.best;
  S.endless.best = n;
  if (prev >= ENDLESS_START) floaters.push({ x: heroCx(), y: hero.y - 20, text: '최고 기록!', color: '#ffe14d', size: 10, life: 1.2, max: 1.2 });
  grantRanks(false);
}
function endEndless(why) {
  if (!EN.on) return;
  EN.on = false;
  const reached = EN.cur, r = rankOf(S.endless.best);
  log(`무한의 지역 종료 (${why}) · 도달 ${reached}층 · 최고 기록 ${S.endless.best}층${r ? ` · ${r.name}` : ''}`, 'great');
  toast(`무한의 지역 ${reached}층 도달 · 최고 ${S.endless.best}층`, '#b25df0');
  S.stage = Math.min(S.stage, 100);
  saveState();
}
function endlessSectionHTML() {
  if (!endlessOpen()) return '';
  const b = S.endless.best, r = rankOf(b), nx = nextRank(b);
  return `<div class="endless-box">
    <div><b>무한의 지역</b> <small>101층부터 쓰러질 때까지 · 마을로 돌아가도 끝나요</small></div>
    <div>최고 기록 <b>${b || '-'}${b ? '층' : ''}</b> ${r ? `<span class="rank" style="color:${r.color}">${rankImg(r, 30)}${r.name}</span>` : ''} · 도전 ${S.endless.runs}번${nx ? ` · 다음 랭크 <span style="color:${nx.color}">${nx.name}</span> ${nx.min}층` : ''}</div>
    <div class="rank-row">${ENDLESS_RANKS.map(k => `<span class="${b >= k.min ? 'on' : ''}" style="--rc:${k.color}">${rankImg(k, 58, b < k.min)}${k.name}<small>${k.min}</small></span>`).join('')}</div>
    <button class="big-btn" id="btn-endless">무한의 지역 도전</button></div>`;
}

// ---------- 마을 허수아비 ----------
const DUMMY_HP = 1e10;
const DUMMY_INF_HP = 1e13;   // v0.30: 무한의 무기를 끼면 무한 허수아비 (10조)
const dummyMaxHp = () => (S && S.eq.weapon && S.eq.weapon.tier >= INFINITE_TIER ? DUMMY_INF_HP : DUMMY_HP);
const DUMMY_X = 652;   // 차원술사와 포탈 사이 훈련장
let dummySprite = null;
function getDummySprite() {
  if (!dummySprite) dummySprite = makeSprite([
    '................',
    '......kkkk......',
    '.....kyyyyk.....',
    '.....kyrryk.....',
    '.....kyyyyk.....',
    '......kbbk......',
    '.kkkkkkbbkkkkkk.',
    '.kyyyyyyyyyyyyk.',
    '.kkkkkyyyykkkkk.',
    '.....kywwyk.....',
    '.....kwrrwk.....',
    '.....kywwyk.....',
    '.....kyyyyk.....',
    '......kbbk......',
    '......kbbk......',
    '.....kkbbkk.....',
  ], { k: '#3a2a1a', y: '#d8b878', b: '#6b4422', r: '#b13e53', w: '#f4f4f4' });
  return dummySprite;
}
function spawnDummy() {
  const ty = { bw: 10, bh: 15, cr: 8.5, speed: 0, hpM: 1, fly: false };
  const m = { name: '허수아비', type: 'dummy', boss: false, scale: 2, ty, w: 20, h: 30, x: DUMMY_X, y: GROUND - 30, vx: 0, vy: 0, kx: 0, face: -1,
    maxHp: dummyMaxHp(), hp: dummyMaxHp(), atk: 0, def: 0, gold: 0, sprite: getDummySprite(), onGround: true, dummy: true, flash: 0, squash: 0,
    lastHit: -99, total: 0, log: [], prevHp: dummyMaxHp(), peak: 0, downT: 0 };
  world.mons.push(m);
  return m;
}
const townDummy = () => scene === 'town' ? world.mons.find(m => m.dummy) : null;
const TRAIN_R = 110;   // 훈련장 반경 (허수아비 중심에서)
function dummyNear() { const d = townDummy(); return d && Math.abs(d.x + d.w / 2 - heroCx()) < TRAIN_R; }
function updateDummy(dt) {
  const d = townDummy();
  if (!d) return;
  if (d.maxHp !== dummyMaxHp() && !d.downT && T - d.lastHit > 2) { d.maxHp = d.hp = d.prevHp = dummyMaxHp(); d.total = 0; d.log = []; d.peak = 0; }
  d.flash = Math.max(0, (d.flash || 0) - dt); d.squash = Math.max(0, (d.squash || 0) - dt * 5); d.kx = 0; d.vy = 0; d.y = GROUND - d.h; d.onGround = true;
  if (d.downT > 0) { d.downT -= dt; if (d.downT <= 0) { d.dead = false; d.hp = d.maxHp; d.prevHp = d.hp; d.total = 0; d.log = []; d.peak = 0; floaters.push({ x: d.x + 10, y: d.y - 10, text: '부활...', color: '#d8b878', size: 9, life: 1, max: 1 }); } return; }
  updateDots(d, dt);
  // 이번 프레임에 받은 피해 (모든 피해 포함)
  const got = Math.max(0, d.prevHp - d.hp);
  if (got > 0) { d.total += got; d.log.push([T, got]); d.lastHit = T; }
  d.prevHp = d.hp;
  while (d.log.length && d.log[0][0] < T - 5) d.log.shift();
  // 10초 동안 안 맞으면 다시 가득
  if (T - d.lastHit > 10 && d.hp < d.maxHp) { d.hp = d.maxHp; d.prevHp = d.hp; d.total = 0; d.peak = 0; d.bleed = null; d.burn = null; d.pois = null; floaters.push({ x: d.x + 10, y: d.y - 10, text: '체력 회복', color: '#7fd34a', size: 8, life: 1, max: 1 }); }
}
function dummyDps(d) { let s = 0; for (const e of d.log) s += e[1]; const span = Math.max(1, Math.min(5, T - (d.log.length ? d.log[0][0] : T))); return d.log.length ? s / Math.max(span, 1) : 0; }
function drawTrainZone(d) {
  const L = Math.round(d.x + d.w / 2 - TRAIN_R), R = Math.round(d.x + d.w / 2 + TRAIN_R);
  ctx.fillStyle = 'rgba(255, 205, 117, 0.18)';
  for (let x = L; x < R; x += 8) ctx.fillRect(x, GROUND + 1, 4, 2);   // 땅에 점선
  // 왼쪽 경계 팻말
  ctx.fillStyle = '#6b4422'; ctx.fillRect(L, GROUND - 16, 2, 16);
  ctx.fillStyle = '#d8b878'; ctx.fillRect(L - 9, GROUND - 22, 20, 8); ctx.fillStyle = '#6b4422'; ctx.fillRect(L - 9, GROUND - 15, 20, 1);
  text('훈련장', L + 1, GROUND - 21, '#3a2a1a', 6, 'center', false);
}
function drawDummyInfo() {
  const d = townDummy();
  if (d) drawTrainZone(d);
  if (!d || d.downT > 0) { if (d && d.downT > 0) text('으악...', d.x + 10, d.y - 14, '#d8b878', 9, 'center'); return; }
  if (T - d.lastHit > 10) { text(d.maxHp >= DUMMY_INF_HP ? '무한 허수아비 (체력 10조)' : '허수아비 (체력 100억)', d.x + 10, d.y - 12, d.maxHp >= DUMMY_INF_HP ? '#c9bcff' : '#d8b878', 7, 'center'); return; }
  const v = dummyDps(d); if (v > d.peak) d.peak = v;
  bar(Math.round(d.x - 20), Math.round(d.y - 10), 60, 3, d.hp / d.maxHp, '#e43b44');
  text(`DPS ${fmtDmg(v)}`, d.x + 10, d.y - 34, '#ffcd75', 8, 'center');
  text(`최고 ${fmtDmg(d.peak)} · 총 ${fmtDmg(d.total)}`, d.x + 10, d.y - 24, '#d8c8a0', 7, 'center');
}
function dummyDown(d) {
  d.hp = 0; d.dead = true; d.downT = 4;
  shake = 0.5; flashT = 1; sfx.boss && sfx.boss();
  banner = { text: '허수아비가 쓰러졌다!?', sub: '100억 번 맞아 준 허수아비... 수고했어', life: 3, max: 3, color: '#d8b878' };
  S.dummyKills = (S.dummyKills || 0) + 1;
  for (let i = 0; i < 30; i++) parts.push({ x: d.x + 10, y: d.y + 10, vx: rand(-90, 90), vy: rand(-150, -40), g: 300, life: 1, max: 1, color: pick(['#d8b878', '#b5834e', '#ffe14d']), size: 2 });
  checkAch();
  saveState();
}
