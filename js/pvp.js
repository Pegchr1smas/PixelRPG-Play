'use strict';
// =====================================================================
//  pvp.js — 결투장 (v0.26)
//  · 멀티 방에 같이 있는 친구에게 마을에서 결투를 신청해요
//  · 실력전: 모두 같은 능력치 (치명 10% · 치명 피해 150% · 공속/이속 같게)
//            스킬은 전부 열리고 각성·전용 스킬·필살기는 없어요. 무기 종류는 각자 고른 것
//  · 장비전: 지금 내 능력치·장비·스킬 그대로. 전투력 차이만큼 피해가 커지거나 작아져요
//  · 내 캐릭터는 내 화면에서 움직이고, 상대를 맞히면 "몇 배로 맞혔는지"만 보내요.
//    맞은 쪽이 자기 체력에서 깎아요 (그래서 체력이 서로 어긋나지 않아요)
//  · 체력이 0이 되거나 90초가 지나면 끝 (시간이 다 되면 남은 체력 비율이 높은 쪽 승리)
// =====================================================================
const DUEL_TIME = 90;        // 제한 시간 (초)
const DUEL_K = 0.05;         // 기본 공격(1배)이 상대 최대 체력의 5%
const DUEL_INV = 0.35;       // 맞은 뒤 잠깐 무적 (연타로 한 번에 녹지 않게)
const DUEL_INVITE_T = 15;    // 신청 대기 시간
const DUEL_GEAR_TIER = 2;     // 실력전 기본 장비 재질 (철)
const ARENA = Object.assign({}, BOSS_ROOM, { portalX: 1e9 });
let DUEL = { on: false };
let duelPending = null;      // 내가 보낸 신청
let duelInvite = null;       // 내가 받은 신청

const duelSkillMode = () => DUEL.on && DUEL.mode === 'skill';
const duelFighting = () => DUEL.on && DUEL.phase === 'fight';
const duelName = mode => (mode === 'skill' ? '실력전' : '장비전');
function duelRec() {
  if (!S.pvp) S.pvp = {};
  for (const k of ['skill', 'gear']) if (!S.pvp[k]) S.pvp[k] = { w: 0, l: 0, d: 0 };
  return S.pvp;
}

// ---------- 멀티 창: 이름 옆 신청 버튼 · 전적 ----------
function duelButtons(p) {
  const pr = p.presence || {};
  if (DUEL.on || scene !== 'town' || pr.pl !== 'town' || pr.dd) return '';
  return `<span class="duel-btns"><button class="small ghost" data-duel="skill" data-peer="${escapeHtml(p.peer)}">실력전</button><button class="small ghost" data-duel="gear" data-peer="${escapeHtml(p.peer)}">장비전</button></span>`;
}
function duelRecordHTML() {
  if (!S) return '';
  const r = duelRec(), f = x => `${x.w}승 ${x.l}패${x.d ? ' ' + x.d + '무' : ''}`;
  return `<p class="hint">결투 기록 · 실력전 <b>${f(r.skill)}</b> · 장비전 <b>${f(r.gear)}</b></p>`;
}
$('multi-body').addEventListener('click', e => {
  const b = e.target.closest('[data-duel]');
  if (b) duelRequest(b.dataset.peer, b.dataset.duel);
});

// ---------- 신청 · 수락 ----------
function duelRequest(peer, mode) {
  if (!Multi.active()) return;
  if (scene !== 'town' || hero.dead || DUEL.on) { toast('마을에서만 결투를 신청할 수 있어요', '#ff9f5a'); return; }
  const p = Multi.peerById(peer);
  if (!p || !p.presence || p.presence.pl !== 'town') { toast('상대가 마을에 있어야 해요', '#ff9f5a'); return; }
  const id = (Multi.myId() || 'x').slice(0, 6) + Date.now().toString(36);
  duelPending = { id, to: peer, mode, t: DUEL_INVITE_T, name: String(p.presence.n || '상대').slice(0, NAME_MAX) };
  Multi.emitDuel({ k: 'req', to: peer, id, mode, n: S.name });
  toast(`${duelPending.name} 님에게 ${duelName(mode)}을 신청했어요`, '#73eff7');
  $('multi-modal').classList.add('hide');
}
const duelModal = document.createElement('div');
duelModal.id = 'duel-modal'; duelModal.className = 'modal hide';
duelModal.innerHTML = '<div class="modal-box duel-box"><div id="duel-body"></div></div>';
document.body.appendChild(duelModal);
function showInvite() {
  const iv = duelInvite; if (!iv) return;
  $('duel-body').innerHTML = `<h4>⚔ 결투 신청</h4><p><b>${escapeHtml(iv.name)}</b> 님이 <b>${duelName(iv.mode)}</b>을 신청했어요.</p>
    <p class="hint">${iv.mode === 'skill' ? '실력전: 둘 다 같은 기본 장비(철 세트)를 받고 같은 능력치로 싸워요. 각성·전용 스킬·필살기·물약은 못 써요.' : '장비전: 지금 내 장비·능력치 그대로 싸워요. 물약은 못 써요.'}</p>
    <p class="hint" id="duel-left">${Math.ceil(iv.t)}초 안에 고르세요</p>
    <div class="btns"><button id="btn-duel-yes" class="small">수락</button><button id="btn-duel-no" class="small ghost">거절</button></div>`;
  duelModal.classList.remove('hide');
}
duelModal.addEventListener('click', e => {
  if (!duelInvite) return;
  if (e.target.id === 'btn-duel-yes') {
    const iv = duelInvite; duelInvite = null; duelModal.classList.add('hide');
    if (scene !== 'town' || hero.dead) { Multi.emitDuel({ k: 'busy', to: iv.from, id: iv.id }); toast('마을에서만 결투할 수 있어요', '#ff9f5a'); return; }
    Multi.emitDuel({ k: 'acc', to: iv.from, id: iv.id });
    duelStart(iv.id, iv.mode, iv.from, iv.name);
  } else if (e.target.id === 'btn-duel-no') {
    Multi.emitDuel({ k: 'dec', to: duelInvite.from, id: duelInvite.id });
    duelInvite = null; duelModal.classList.add('hide');
  }
});

Multi.onDuel(msg => {
  const d = msg.data;
  if (!d || typeof d !== 'object' || d.to !== Multi.myId()) return;
  const from = msg.peer;
  if (d.k === 'req') {
    if (DUEL.on || duelInvite || scene !== 'town' || hero.dead || storyOn) { Multi.emitDuel({ k: 'busy', to: from, id: d.id }); return; }
    const mode = d.mode === 'gear' ? 'gear' : 'skill';
    duelInvite = { from, id: String(d.id).slice(0, 40), mode, name: String(d.n || '상대').slice(0, NAME_MAX), t: DUEL_INVITE_T };
    sfx.boss(); showInvite();
  } else if (d.k === 'acc') {
    if (duelPending && duelPending.id === d.id && duelPending.to === from) { const p = duelPending; duelPending = null; duelStart(p.id, p.mode, from, p.name); }
  } else if (d.k === 'dec' || d.k === 'busy') {
    if (duelPending && duelPending.id === d.id) { toast(d.k === 'dec' ? `${duelPending.name} 님이 결투를 거절했어요` : `${duelPending.name} 님은 지금 결투할 수 없어요`, '#8a82a6'); duelPending = null; }
  } else if (d.k === 'hit') {
    if (duelFighting() && d.id === DUEL.id && from === DUEL.opp) duelTakeHit(d);
  } else if (d.k === 'end') {
    if (DUEL.on && d.id === DUEL.id && from === DUEL.opp && DUEL.phase !== 'end') duelFinish(d.win === 'draw' ? 'draw' : d.win === Multi.myId() ? 'win' : 'lose');
  }
});

// ---------- 결투 시작 ----------
function duelStart(id, mode, opp, name) {
  ['multi-modal', 'class-modal', 'stage-modal', 'mail-modal'].forEach(k => { const el = $(k); if (el) el.classList.add('hide'); });
  closeDrawer();
  if (S.auto && S.auto.on) autoResume = 0;
  DUEL = { on: true, id, mode, opp, oppName: name, phase: 'count', t: 3.2, time: DUEL_TIME, seen: performance.now(), arrived: false, waitEnd: 0 };
  scene = 'arena'; level = ARENA;
  // v0.26.1: 실력전은 차원의 탑처럼 둘 다 같은 기본 장비(철 세트 +0)를 받아요. 겉모습도 기본 장비로 보여요
  if (mode === 'skill') {
    DUEL.bak = { eq: S.eq };
    S.eq = {};
    for (const slot of ['weapon', 'helmet', 'armor', 'gloves', 'boots']) S.eq[slot] = towerGearItem(slot, DUEL_GEAR_TIER, 0);
  }
  resetWorld();
  uiDirty = true; if (typeof setHTML === 'function') { const sk = $('skills'); if (sk) sk._h = null; }
  if (typeof haloUsed !== 'undefined') haloUsed = true;   // 신성 투구 부활은 결투에서 안 돼요
  recalc();
  hero.hp = stats.hp; hero.dead = false; hero.deadT = 0; hero.inv = 0; hero.shield = 0;
  for (const k in hero.cds) hero.cds[k] = 0;
  hero.potCd = 0;
  const left = (Multi.myId() || '') < opp;
  hero.x = left ? 50 : W - 50 - hero.w; hero.y = GROUND - hero.h; hero.face = left ? 1 : -1; hero.vy = 0; hero.kx = 0;
  world.mons.push({ pvp: true, mirror: true, name, type: 'pvp', boss: false, scale: 2, ty: { bw: 7, bh: 14, cr: 8, speed: 0, hpM: 1, fly: false },
    x: left ? W - 50 - hero.w : 50, y: GROUND - hero.h, w: hero.w, h: hero.h, hp: 1, maxHp: 1, atk: 0, def: 0, gold: 0, dead: false, deadT: 0,
    flash: 0, stun: 0, kx: 0, vy: 0, onGround: true, face: left ? -1 : 1, contactCd: 999, uid: 'pvp' });
  Sound.setTrack('b' + (mode === 'skill' ? 9 : 14)); sfx.bossIntro();
  banner = { text: `⚔ ${duelName(mode)}`, sub: `${name} 님과의 결투 · ${DUEL_TIME}초`, life: 2.6, max: 2.6, color: '#ffcd75' };
  uiDirty = true;
}
// 상대 대역: 멀티 위치를 그대로 따라가요 (맞힐 수 있는 상자)
function duelFollow(m, dt) {
  const p = Multi.peerById(DUEL.opp);
  if (!p || !p.presence) return;
  const pr = p.presence;
  if (pr.pl !== 'duel:' + DUEL.id) return;
  DUEL.seen = performance.now(); DUEL.arrived = true;
  const s = Multi.smoothOf(DUEL.opp) || pr;
  m.x = +s.x || 0; m.y = +s.y || 0; m.w = +pr.w || hero.w; m.h = +pr.h || hero.h;
  m.hp = clamp(+pr.hp || 0, 0, 1); m.maxHp = 1; m.dead = false; m.kx = 0; m.vy = 0; m.stun = 0;
  m.flash = Math.max(0, (m.flash || 0) - dt);
}
// ---------- 맞히기 (내 화면) ----------
let duelHitT = 0, duelEst = '';
function duelHit(m, dmg, mult0, crit, dir) {
  duelEst = '';
  if (!duelFighting()) return;
  const r = duelSkillMode() ? mult0 * (crit ? 1.5 : 1) : dmg / Math.max(1, stats.atk);
  // 내 화면에는 "상대 체력의 몇 %쯤"으로 보여줘요 (실제로는 상대 화면에서 깎여요)
  let ratio = 1;
  if (DUEL.mode === 'gear') { const p = Multi.peerById(DUEL.opp), op = p && p.presence ? +p.presence.pw || 1 : 1; ratio = clamp(Math.pow(Math.max(1, stats.power || 1) / Math.max(1, op), 0.6), 0.25, 4); }
  duelEst = Math.max(1, Math.round(clamp(r, 0, 30) * DUEL_K * ratio * 100)) + '%';
  Multi.emitDuel({ k: 'hit', to: DUEL.opp, id: DUEL.id, r: Math.round(clamp(r, 0, 30) * 1000) / 1000, d: dir > 0 ? 1 : -1, c: crit ? 1 : 0 });
  duelHitT = T;
}
// ---------- 맞기 (상대가 보낸 것) ----------
function duelTakeHit(d) {
  if (hero.dead) return;
  if (hero.roll || hero.inv > 0) { if (hero.roll) floaters.push({ x: heroCx(), y: hero.y - 8, text: '회피!', color: '#73eff7', size: 9, life: 0.5, max: 0.5 }); return; }
  const r = clamp(+d.r || 0, 0, 30);
  let ratio = 1;
  if (DUEL.mode === 'gear') {
    const p = Multi.peerById(DUEL.opp), op = p && p.presence ? +p.presence.pw || 1 : 1;
    ratio = clamp(Math.pow(Math.max(1, op) / Math.max(1, stats.power || 1), 0.6), 0.25, 4);
  }
  let dmg = stats.hp * DUEL_K * r * ratio;
  if (DUEL.mode === 'gear') {
    dmg *= 1 - (stats.guard || 0);
    if (typeof setHurtMul === 'function') dmg *= setHurtMul();
    if (hero.shield > 0) { const a = Math.min(hero.shield, dmg); hero.shield -= a; dmg -= a; }
  }
  if (dmg <= 0) return;
  hero.hp -= dmg; hero.inv = DUEL_INV;
  hero.kx = (d.d > 0 ? 1 : -1) * 150; hero.vy = -110; hero.onGround = false;
  shake = Math.max(shake, d.c ? 0.2 : 0.12); sfx.hurt();
  floaters.push({ x: heroCx(), y: hero.y - 6, text: '-' + Math.round(dmg / stats.hp * 100) + '%', color: d.c ? '#ffe14d' : '#ff5a5a', size: d.c ? 13 : 11, life: 0.8, max: 0.8 });
  if (hero.hp <= 0) {
    hero.hp = 0; hero.dead = true; hero.deadT = 0; sfx.die();
    Multi.emitDuel({ k: 'end', to: DUEL.opp, id: DUEL.id, win: DUEL.opp });
    duelFinish('lose');
  }
}
// ---------- 매 프레임 ----------
function duelUpdate(dt) {
  if (!DUEL.on) return;
  const now = performance.now();
  if (DUEL.phase === 'count') {
    DUEL.t -= dt;
    if (!DUEL.arrived && DUEL.t < -10) { toast('상대가 결투장에 오지 않았어요', '#8a82a6'); duelLeave(); return; }
    if (DUEL.t <= 0 && DUEL.arrived) { DUEL.phase = 'fight'; banner = { text: 'FIGHT!', sub: '', life: 1, max: 1, color: '#ff5a6a' }; sfx.boss(); }
    // 시작 전에는 제자리
    hero.x = clamp(hero.x, 8, W - 8 - hero.w);
    return;
  }
  if (DUEL.phase === 'fight') {
    DUEL.time -= dt;
    if (now - DUEL.seen > 6000) { toast('상대가 결투장을 떠났어요', '#8a82a6'); duelFinish('win'); return; }
    if (DUEL.time <= 0) {
      // 시간 끝: 라벨이 작은 쪽이 판정해서 알려요 (못 받으면 3초 뒤 각자 판정)
      const p = Multi.peerById(DUEL.opp), oh = p && p.presence ? clamp(+p.presence.hp || 0, 0, 1) : 0, mh = hero.hp / stats.hp;
      const judge = () => (mh - oh > 0.02 ? 'win' : oh - mh > 0.02 ? 'lose' : 'draw');
      if ((Multi.myId() || '') < DUEL.opp) {
        const res = judge();
        Multi.emitDuel({ k: 'end', to: DUEL.opp, id: DUEL.id, win: res === 'draw' ? 'draw' : res === 'win' ? Multi.myId() : DUEL.opp });
        duelFinish(res);
      } else { DUEL.waitEnd += dt; if (DUEL.waitEnd > 3) duelFinish(judge()); }
    }
    return;
  }
  if (DUEL.phase === 'end') { DUEL.t -= dt; if (DUEL.t <= 0) duelLeave(); }
}
function duelFinish(res) {
  if (!DUEL.on || DUEL.phase === 'end') return;
  DUEL.phase = 'end'; DUEL.t = 3.5; DUEL.res = res;
  const r = duelRec()[DUEL.mode];
  if (res === 'win') r.w++; else if (res === 'lose') r.l++; else r.d++;
  banner = res === 'win' ? { text: '승리!', sub: `${DUEL.oppName} 님을 이겼어요 · ${duelName(DUEL.mode)}`, life: 3.4, max: 3.4, color: '#ffe14d' }
    : res === 'lose' ? { text: '패배...', sub: `${DUEL.oppName} 님에게 졌어요 · 다음엔 이길 수 있어요!`, life: 3.4, max: 3.4, color: '#ff7a7a' }
    : { text: '무승부', sub: '남은 체력이 같아요', life: 3.4, max: 3.4, color: '#ffffff' };
  if (res === 'win') { sfx.fanfare(); flashT = 0.6; } else sfx.error();
  log(`결투 ${duelName(DUEL.mode)} · ${DUEL.oppName} 님과 ${res === 'win' ? '승리' : res === 'lose' ? '패배' : '무승부'}`, res === 'win' ? 'great' : 'bad');
  saveState();
}
function duelLeave() {
  if (DUEL.bak) S.eq = DUEL.bak.eq;   // 내 장비로 돌려놔요
  DUEL = { on: false };
  recalc(); hero.hp = stats.hp; hero.dead = false; hero.deadT = 0;
  enterTown();
}
// 기권 (마을로 버튼 · 창 닫기 등)
function duelForfeit() {
  if (DUEL.phase !== 'end') {
    Multi.emitDuel({ k: 'end', to: DUEL.opp, id: DUEL.id, win: DUEL.opp });
    duelRec()[DUEL.mode].l++;
    toast('기권했어요', '#8a82a6');
    saveState();
  }
  duelLeave();
}
// 실력전: 모두 같은 능력치
function duelStatFix() {
  if (!duelSkillMode()) return;
  stats.crit = 10; stats.critDmg = 150; stats.spd = 0; stats.move = 1.15; stats.guard = 0;
}
// 신청 대기 시간
setInterval(() => {
  if (duelPending) { duelPending.t -= 1; if (duelPending.t <= 0) { toast(`${duelPending.name} 님이 대답하지 않았어요`, '#8a82a6'); duelPending = null; } }
  if (duelInvite) {
    duelInvite.t -= 1;
    const el = $('duel-left'); if (el) el.textContent = `${Math.max(0, Math.ceil(duelInvite.t))}초 안에 고르세요`;
    if (duelInvite.t <= 0) { Multi.emitDuel({ k: 'dec', to: duelInvite.from, id: duelInvite.id }); duelInvite = null; duelModal.classList.add('hide'); }
  }
}, 1000);

// ---------- 화면 위 표시 ----------
function duelHud() {
  if (!DUEL.on) return;
  const p = Multi.peerById(DUEL.opp), oh = p && p.presence ? clamp(+p.presence.hp || 0, 0, 1) : 1;
  text(`⚔ ${duelName(DUEL.mode)} · ${Math.max(0, Math.ceil(DUEL.phase === 'count' ? DUEL_TIME : DUEL.time))}초`, W / 2, 4, '#ffcd75', 10, 'center');
  // 양쪽 체력 (내가 왼쪽에 있으면 왼쪽)
  const left = (Multi.myId() || '') < DUEL.opp;
  const mine = [S.name, hero.hp / stats.hp, '#38b764'], theirs = [DUEL.oppName, oh, '#e43b44'];
  const [L, R] = left ? [mine, theirs] : [theirs, mine];
  const y = 48;
  bar(W / 2 - 112, y, 100, 6, L[1], L[2]); text(`${L[0]} ${Math.ceil(L[1] * 100)}%`, W / 2 - 112, y + 8, '#ffffff', 7);
  bar(W / 2 + 12, y, 100, 6, R[1], R[2]); text(`${Math.ceil(R[1] * 100)}% ${R[0]}`, W / 2 + 112, y + 8, '#ffffff', 7, 'right');
  text('VS', W / 2, y - 1, '#ffe14d', 8, 'center');
  if (DUEL.phase === 'count') {
    const n = Math.ceil(DUEL.t);
    text(DUEL.arrived ? (n > 0 ? String(n) : '') : '상대를 기다리는 중...', W / 2, 70, '#ffffff', DUEL.arrived ? 28 : 10, 'center');
  }
}
