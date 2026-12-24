// =====================================================================
//  v0.31: 보스 러시 (100스테이지 창조신의 그림자를 잡으면 열려요)
//   · 본편 보스 20마리를 차례로 · 모두 100스테이지 보스 수준으로 강해져요 (뒤로 갈수록 더)
//   · 보스 사이에 체력 25% 회복 · 쓰러지면 끝, 잡은 보스 수만큼 보상
// =====================================================================
const RUSH_HP_STEP = 0.08, RUSH_ATK_STEP = 0.03, RUSH_HEAL = 0.25;
const rushOpen = () => !!(S && (S.maxStage > 90 || S.trueEnding || (S.rush && S.rush.runs)));   // v0.32: 90스테이지 보스를 잡으면
const rushList = () => REGIONS.map((r, i) => ({ r: i, def: r.boss })).filter(x => x.def && x.r <= regionIndex(100));   // 본편 보스 20마리
function rushInit(s) { s.rush = Object.assign({ best: 0, bestT: 0, runs: 0, clears: 0, hiddenClears: 0 }, s.rush); return s; }
function rushSectionHTML() {
  if (!rushOpen()) return '';
  rushInit(S);
  const R = S.rush, n = rushList().length;
  const hid = S.trueEnding ? `<div class="hint" style="color:#b9a8ff">★ 진엔딩 달성! 모든 보스를 완주하면 <b>비밀 스테이지</b>의 히든 보스 <b>${RUSH_HIDDEN.name}</b>가 나타나요${R.hiddenClears ? ` · 정복 ${R.hiddenClears}번` : ''}</div>` : '';
  return `<div class="endless-box rush-box">
    <div><b>보스 러시</b> <small>본편 보스 ${n}마리 연속 · 전부 100스테이지 이상으로 강해져요 · 보스 사이 체력 ${Math.round(RUSH_HEAL * 100)}% 회복</small></div>
    <div>최고 기록 <b>${R.best}/${n}</b>${R.bestT ? ` · 완주 최고 시간 <b>${fmtTime(R.bestT)}</b>` : ''} · 도전 ${R.runs}번 · 완주 ${R.clears}번</div>
    <div class="hint">보상: 보스마다 골드·결정·조각 즉시 지급 · 5마리마다 신성석+각성석 · 완주: 고급 각성석 2·신성석 5·태초의 숨결·젬 50 (첫 완주: 젬 +150·심연의 핵 3·태초의 숨결 +1)</div>
    ${hid}
    <button class="big-btn" id="btn-rush">보스 러시 도전</button></div>`;
}
const fmtTime = s => `${Math.floor(s / 60)}분 ${String(Math.floor(s % 60)).padStart(2, '0')}초`;
function startRush() {
  if (!rushOpen() || TR || scene !== 'town') { toast('마을에서 시작할 수 있어요', '#ff5a5a'); return; }
  if (Multi.active()) { toast('보스 러시는 혼자일 때만 할 수 있어요 (멀티 방에서 나가 주세요)', '#ff5a5a'); sfx.error(); return; }
  rushInit(S);
  S.rush.runs++;
  if (typeof closeStageSel === 'function') closeStageSel();
  collectLeftovers();
  scene = 'boss'; level = BOSS_ROOM; resetWorld();
  hero.x = 30; hero.y = GROUND - hero.h; hero.face = 1; hero.hp = stats.hp; hero.dead = false;
  world.rush = { i: 0, beaten: 0, t0: T, done: false, list: rushList() };
  rushSpawn();
  saveState();
}
function rushSpawn() {
  const R = world.rush; if (!R || R.done) return;
  const B = R.list[R.i];
  world.mons = world.mons.filter(m => !m.dead || m.deadT < 1);
  world.eprojs = []; world.hazards = [];
  const m = spawnMonster(B.def, { x: 236, plat: null }, true);
  // v0.33: 각 보스의 원래 스테이지 기준 체력 × 러시 배수 (뒤로 갈수록 더 강해짐)
  const bossStage = (B.r + 1) * 5;                       // 보스의 원래 등장 스테이지
  const st = monsterStats(bossStage, true);
  const rushMul = 1 + R.i * RUSH_HP_STEP;                // 순서 배수
  const lateBoost = bossStage >= 80 ? 1.0 : Math.max(1.0, 2.5 - bossStage / 50);  // 초반 보스 약간 버프
  m.maxHp = m.hp = st.hp * MON_TYPES[B.def.type].hpM * rushMul * lateBoost;
  m.atk = st.atk * (1 + R.i * RUSH_ATK_STEP); m.def = st.def; m.gold = 0;
  m.rushBoss = true; m.intro = 1.2; m.face = -1;
  world.hasBoss = true; world.bossDead = false; world.cleared = false;
  Sound.setTrack('b' + B.r); sfx.bossIntro && sfx.bossIntro(); sfx.boss();
  banner = { text: `BOSS ${R.i + 1} / ${R.list.length}`, sub: `${B.def.name}`, life: 1.8, max: 1.8, color: '#ff7a7a' };
  uiDirty = true;
}
function rushKill(m) {
  const R = world.rush;
  m.dead = true; m.deadT = 0; m.hp = 0;
  for (const o of world.mons) if (o.minion && !o.dead) { o.dead = true; o.deadT = 0; }
  world.eprojs = []; world.hazards = [];
  burst(m.x + m.w / 2, m.y + m.h / 2, 30, '#ffe14d'); shake = 0.5; sfx.kill(); sfx.clear && sfx.clear();
  S.stat.boss++; qEv('boss');
  // v0.36: 히든 보스 처치 → 비밀 스테이지 완전 클리어
  if (m.hiddenBoss) { rushHiddenClear(R); return; }
  R.beaten++; R.i++;
  // v0.33: 각 보스 처치 즉시 보상 + 5마리 마일스톤
  const stepGold = Math.floor(monsterStats((R.list[R.i - 1].r + 1) * 5, true).gold * 3);
  S.gold += stepGold; addItem('crystal', 2); addItem('shard', 2);
  let stepTxt = `${fmt(stepGold)}G · 결정 2 · 조각 2`;
  if (R.beaten % 5 === 0) {
    addItem('divine', 2); addItem('awk1', 1);
    stepTxt += ' · 신성석 2 · 각성석 1';
    if (R.beaten >= 10) { addItem('awk2', 1); stepTxt += ' · 고급각성석 1'; }
  }
  floaters.push({ x: heroCx(), y: hero.y - 30, text: stepTxt, color: '#ffe14d', size: 8, life: 2, max: 2 });
  if (R.beaten >= R.list.length) {
    // v0.36: 진엔딩(신 처치)을 본 플레이어는 마지막 보스 뒤에 히든보스 비밀 스테이지
    if (S.trueEnding && !R.hidden) { enterRushHidden(R); return; }
    rushEnd(true); return;
  }
  hero.hp = Math.min(stats.hp, hero.hp + stats.hp * RUSH_HEAL);
  floaters.push({ x: heroCx(), y: hero.y - 16, text: `+${Math.round(RUSH_HEAL * 100)}% 회복`, color: '#7fd34a', size: 10, life: 1.2, max: 1.2 });
  banner = { text: `${R.beaten} / ${R.list.length} 처치!`, sub: '다음 보스가 와요...', life: 1.4, max: 1.4, color: '#ffe14d' };
  Sound.setTrack(null);
  setTimeout(() => { if (world.rush === R && !R.done && !hero.dead) rushSpawn(); }, 1800);
}
// v0.36: 비밀 스테이지 — 히든 보스 등장 (완주 보상은 먼저 지급해서, 히든보스에 져도 완주는 인정)
function enterRushHidden(R) {
  R.hidden = true;
  grantRushClear(R);
  hero.hp = stats.hp; hero.shield = 0;
  flashT = 1.2; shake = 0.6; slowT = 1; sfx.fanfare && sfx.fanfare(); sfx.myth && sfx.myth();
  banner = { text: '비밀 스테이지', sub: '모든 보스를 넘어선 자에게... 태초의 공허가 눈을 뜬다', life: 3.2, max: 3.2, color: '#b9a8ff' };
  Sound.setTrack(null);
  setTimeout(() => { if (world.rush === R && !R.done && !hero.dead) spawnRushHidden(R); }, 3000);
}
function spawnRushHidden(R) {
  world.mons = world.mons.filter(m => !m.dead || m.deadT < 1);
  world.eprojs = []; world.hazards = [];
  hero.x = 40; hero.y = GROUND - hero.h; hero.vy = 0; hero.onGround = true; hero.dead = false; hero.waitRetry = false;   // v0.38.3: 영웅 접지 (낙하 방지)
  const m = spawnMonster(RUSH_HIDDEN, { x: 236, plat: null }, true);
  const st = monsterStats(100, true);
  m.maxHp = m.hp = st.hp * MON_TYPES[RUSH_HIDDEN.type].hpM * 6;   // 최종 보스급의 몇 배
  m.atk = st.atk * 1.5; m.def = st.def * 1.5; m.gold = 0;
  m.rushBoss = true; m.hiddenBoss = true; m.intro = 1.6; m.face = -1;
  m.scale = 5; m.w = m.ty.bw * 5; m.h = m.ty.bh * 5; m.y = GROUND - m.h;   // v0.38.3: 크기 키운 뒤 바닥에 맞춰요 (공중 낙하 방지)
  m.bounds = [level.wall || 0, level.w - (level.wall || 0)];
  world.hasBoss = true; world.bossDead = false; world.cleared = false;
  Sound.setTrack('b' + regionIndex(100)); sfx.bossIntro && sfx.bossIntro(); sfx.boss();
  banner = { text: '★ HIDDEN BOSS ★', sub: `${RUSH_HIDDEN.name}`, life: 2.4, max: 2.4, color: '#b9a8ff' };
  uiDirty = true;
}
function rushHiddenClear(R) {
  if (R.done) return;
  R.done = true;
  S.rush.hiddenClears = (S.rush.hiddenClears || 0) + 1;
  const first = S.rush.hiddenClears === 1;
  const rw = { secret: 3, godShard: 2, hardCore: 5, divine: 10, awk2: 3 };
  if (first) { rw.secret += 2; rw.godShard += 1; }
  for (const k in rw) addItem(k, rw[k]);
  const gems = first ? 500 : 200;
  if (typeof addGems === 'function') addGems(gems, '히든 보스');
  const gold = Math.floor(monsterStats(100, false).gold * 60);
  S.gold += gold;
  const txt = [`${fmt(gold)}G`].concat(Object.entries(rw).map(([k, v]) => `${ITEM_DEFS[k].name} ${v}`)).concat([`💎${gems}`]).join(' · ');
  world.cleared = true;
  slowT = 1; flashT = 1.3; shake = 0.8; sfx.fanfare(); sfx.myth && sfx.myth();
  log(`<b class="inf-t">★ 히든 보스 ${RUSH_HIDDEN.name} 처치! ★</b> · 보상 ${txt}`, 'great');
  toast(`히든 보스 처치! ${txt}`, '#b9a8ff');
  banner = { text: '★ 비밀 스테이지 정복! ★', sub: txt, life: 4.5, max: 4.5, color: '#b9a8ff' };
  saveState();
  setTimeout(() => { if (world.rush === R) { world.rush = null; enterTown(); } }, 4600);
}
// 완주 보상 지급 (히든 스테이지 진입 때도 먼저 지급) · 보상 설명 텍스트 반환
function grantRushClear(R) {
  const n = R.beaten, tm = T - R.t0;
  rushInit(S);
  const rw = { divine: Math.floor(n / 5) + 5, awk2: 2, secret: 1 };
  let gems = 50;
  if (!S.rush.clears) { gems += 150; rw.hardCore = 3; rw.secret += 1; }
  S.rush.clears++;
  if (!S.rush.bestT || tm < S.rush.bestT) S.rush.bestT = tm;
  S.rush.best = Math.max(S.rush.best, n);
  for (const k in rw) if (rw[k] > 0) addItem(k, rw[k]);
  if (gems && typeof addGems === 'function') addGems(gems, '보스 러시');
  const gold = Math.floor(monsterStats(100, false).gold * 30 * n);
  S.gold += gold;
  const txt = [`${fmt(gold)}G`].concat(Object.entries(rw).filter(([, v]) => v > 0).map(([k, v]) => `${ITEM_DEFS[k].name} ${v}`)).concat(gems ? [`💎${gems}`] : []).join(' · ');
  log(`보스 러시 <b>완주!</b> · ${n}/${R.list.length} · ${fmtTime(tm)} · 보상 ${txt}`, 'great');
  toast(`보스 러시 완주! ${txt}`, '#ffe14d');
  return { txt, tm };
}
// 끝 (완주 · 쓰러짐 · 마을로)
function rushEnd(clear) {
  const R = world.rush; if (!R || R.done) return;
  R.done = true;
  const n = R.beaten, tm = T - R.t0;
  rushInit(S);
  if (clear) {
    const { txt } = grantRushClear(R);
    world.cleared = true;
    slowT = 1; flashT = 1; shake = 0.6; sfx.fanfare(); sfx.myth && sfx.myth();
    banner = { text: '보스 러시 완주!', sub: `${fmtTime(tm)} · ${txt}`, life: 4, max: 4, color: '#ffe14d' };
    setTimeout(() => { if (world.rush === R) { world.rush = null; enterTown(); } }, 4200);
  } else {
    // 중도 종료: 잡은 수만큼 소정의 보상 (단계별 보상은 이미 받았어요)
    S.rush.best = Math.max(S.rush.best, n);
    const dv = Math.floor(n / 5), gold = Math.floor(monsterStats(100, false).gold * 30 * n);
    if (dv > 0) addItem('divine', dv);
    S.gold += gold;
    log(`보스 러시 종료 · ${n}/${R.list.length} · ${fmtTime(tm)} · ${fmt(gold)}G${dv ? ` · 신성석 ${dv}` : ''}`, 'good');
  }
  saveState();
}
function drawRushHud() {
  const R = world.rush; if (!R) return false;
  if (R.hidden) text(`★ 비밀 스테이지 · 히든 보스 · ${fmtTime(R.done ? 0 : T - R.t0)}`, W / 2, 4, '#b9a8ff', 11, 'center');
  else text(`보스 러시 ${Math.min(R.beaten + 1, R.list.length)} / ${R.list.length} · ${fmtTime(R.done ? 0 : T - R.t0)}`, W / 2, 4, '#ffe14d', 11, 'center');
  return true;
}
