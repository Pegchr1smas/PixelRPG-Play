// =====================================================================
//  v0.21: 패시브 스킬 (비전술사에게 재료를 주고 만들어서 슬롯에 끼워요)
//  밸런스 기준: 기본 공격 피해량(DPS)을 100%로 볼 때
//   · 단일 대상 피해 패시브는 Lv.5에서 +12~18% 정도
//   · 슬롯 4칸을 다 채워도 +50% 안팎 (최고급 힘 물약 +40%, 강화 +15→+30은 ×3.6)
//   · 범위·생존·골드 패시브는 보스 상대 DPS가 0에 가까운 대신 효과가 확실하게
// =====================================================================
const PASSIVES = {
  wave:   { name: '소파동',     evo: '파동',          color: '#73eff7', unlock: 31, mats: {},                       desc: lv => `공격할 때 ${ppct(PV.wave.ch[lv])} 확률로 ${lv >= 6 ? '거대한 파동' : '작은 검기'} 발사 (공격력의 ${ppct(PV.wave.m[lv])}, 관통)` },
  gold:   { name: '황금 손',    evo: '미다스의 손',    color: '#ffd86b', unlock: 31, mats: {},                       desc: lv => `처치할 때 ${ppct(PV.gold.ch[lv])} 확률로 골드를 한 번 더` },
  bleed:  { name: '출혈',       evo: '대출혈',        color: '#e43b44', unlock: 31, mats: { poison: 2 },            desc: lv => `공격할 때 ${ppct(PV.bleed.ch[lv])} 확률로 출혈: 3초 동안 공격력의 ${ppct(PV.bleed.m[lv])} (겹치지 않고 새로 걸려요)` },
  frost:  { name: '얼음 파편',  evo: '빙결 파편',      color: '#bff7ff', unlock: 31, mats: { ice: 2 },               desc: lv => `공격할 때 ${ppct(PV.frost.ch[lv])} 확률로 얼음 파편: 공격력의 30% + ${lv >= 6 ? '2.2' : '1.5'}초 느려짐` },
  chain:  { name: '연쇄 번개',  evo: '폭풍 연쇄',      color: '#ffe14d', unlock: 31, mats: { bolt: 2, mana: 1 },     desc: lv => `공격할 때 ${ppct(PV.chain.ch[lv])} 확률로 주변 적 ${PV.chain.n[lv]}마리에게 번개 (공격력의 ${ppct(PV.chain.m[lv])})` },
  blast:  { name: '화염 폭발',  evo: '지옥 폭발',      color: '#ff6a1a', unlock: 36, mats: { fire: 2, crystal: 1 },  desc: lv => `적을 처치하면 폭발: 주변에 공격력의 ${ppct(PV.blast.m[lv])}` },
  counter:{ name: '반격',       evo: '응징',          color: '#b25df0', unlock: 36, mats: { mana: 2, crystal: 1 },  desc: lv => `맞으면 주변에 충격파: 공격력의 ${ppct(PV.counter.m[lv])} (${PV.counter.cd[lv]}초마다)` },
  drain:  { name: '흡혈',       evo: '흡정',          color: '#ff4d9d', unlock: 46, mats: { poison: 2, shard: 1 },  desc: lv => `공격이 맞으면 최대 체력의 ${PV.drain.h[lv]}% 회복 (0.4초마다 최대 1번)` },
  clone:  { name: '분신 베기',  evo: '그림자 군단',    color: '#c8c0ff', unlock: 61, mats: { shard: 2, crystal: 2 }, desc: lv => `공격할 때 ${ppct(PV.clone.ch[lv])} 확률로 그림자 분신이 ${lv >= 6 ? '두 번' : '한 번'} 더 벰 (공격력의 ${ppct(PV.clone.m[lv])})` },
  exec:   { name: '처형',       evo: '참수',          color: '#ff3a3a', unlock: 81, mats: { divine: 1, shard: 2 },  desc: lv => `체력 ${lv >= 6 ? '25' : '20'}% 아래인 적에게 피해 +${ppct(PV.exec.m[lv])}` },
};
// 레벨별 수치 (0번 칸은 비워 둬요: 1~5레벨, 6번 = 진화)
const PV = {
  wave:   { ch: [0, .15, .20, .25, .30, .35, .45], m: [0, .30, .33, .36, .40, .43, .60] },
  gold:   { ch: [0, .10, .15, .20, .25, .30, .45] },
  bleed:  { ch: [0, .20, .25, .30, .35, .40, .50], m: [0, .50, .60, .70, .85, 1.0, 1.4] },
  frost:  { ch: [0, .12, .15, .18, .21, .25, .33] },
  chain:  { ch: [0, .10, .12, .14, .17, .20, .28], n: [0, 2, 2, 3, 3, 4, 6], m: [0, .50, .60, .70, .80, .90, 1.2] },
  blast:  { m: [0, .8, 1.0, 1.2, 1.4, 1.6, 2.2], r: [0, 40, 44, 48, 52, 56, 68] },
  counter:{ m: [0, 1.5, 1.9, 2.3, 2.7, 3.0, 4.0], cd: [0, 3, 2.8, 2.6, 2.3, 2, 1.5] },
  drain:  { h: [0, .3, .4, .5, .6, .8, 1.2] },
  clone:  { ch: [0, .06, .07, .09, .10, .12, .18], m: [0, 1.0, 1.05, 1.1, 1.15, 1.2, 1.5] },
  exec:   { m: [0, .25, .35, .45, .52, .60, .85] },
};
const PASSIVE_MAX_LV = 5;
// v0.37: 패시브 진화 (Lv.5 → 진화, 최고급 각성석 사용) · 진화 시 plv가 6을 돌려줘서 더 강한 수치 적용
const PASSIVE_EVO_COST = key => ({ gold: Math.round(monsterStats(PASSIVES[key].unlock, false).gold * 30 * 8), items: { awk3: 3 } });
const pevo = key => !!(S.passive && S.passive.evo && S.passive.evo[key]);
const pName = key => (pevo(key) ? PASSIVES[key].evo : PASSIVES[key].name);
const ppct = v => Math.round(v * 100) + "%";
const passiveSlots = () => 2 + (S.maxStage > 40 ? 1 : 0) + (S.maxStage > 80 ? 1 : 0) + (S.gemUp && S.gemUp.pslot ? 1 : 0);   // v0.25: 젬 상점 +1
// 비용: 진행도에 맞춘 골드 + 재료 (레벨이 오를수록 많이)
function passiveCost(key, toLv) {
  const d = PASSIVES[key];
  // v0.22: 가격 고정 — 그 패시브가 열리는 스테이지 기준 (최고 기록이 올라도 비싸지지 않아요)
  const gold = Math.round(monsterStats(d.unlock, false).gold * 30 * Math.pow(toLv, 1.5));
  const items = {};
  for (const k in d.mats) items[k] = d.mats[k] * toLv;
  return { gold, items };
}
function pInit(s) {
  s.passive = Object.assign({ own: {}, slots: [null, null, null, null, null], evo: {} }, s.passive);
  s.passive.own = s.passive.own || {}; s.passive.evo = s.passive.evo || {}; s.passive.slots = (s.passive.slots || []).concat([null, null, null, null, null]).slice(0, 5);
}
// 지금 켜진 패시브 레벨 (차원의 탑 · 시련 · 멀티 복제 대상에서는 꺼져요) · 진화하면 6
function plv(key) {
  if (TR || !S.passive) return 0;
  const n = passiveSlots();
  for (let i = 0; i < n; i++) if (S.passive.slots[i] === key) return pevo(key) ? 6 : (S.passive.own[key] || 0);
  return 0;
}
let passiveHitting = false, drainT = 0, counterT = 0;
const pCd = {};   // 같은 패시브가 한 프레임에 여러 번 터지지 않게

function pHit(o, mult, dir, knock = 0.4) {
  if (!o || o.dead) return;
  passiveHitting = true; damageMon(o, mult, dir, knock, false); passiveHitting = false;
}
// 공격할 때 (휘두르기 한 번마다)
function passiveOnSwing() {
  if (!inCombat() && !dummyNear()) return;   // 마을에서는 허수아비 근처에서만
  const lv = plv('wave');
  if (lv && Math.random() < PV.wave.ch[lv]) {
    const big = lv >= 6;   // v0.37: 진화하면 거대한 파동
    world.projs.push({ kind: 'wave', big, x: hero.face > 0 ? hero.x + hero.w : hero.x - 12, y: hero.y + (big ? -2 : 6), w: big ? 20 : 10, h: big ? 34 : 18, vx: hero.face * (big ? 300 : 230), vy: 0, dist: 0, max: big ? 240 : 150, mult: PV.wave.m[lv], pierce: true, knock: big ? 1 : 0.4, hit: new Set(), face: hero.face, passive: true });
  }
}
// 피해를 데미지 계산 전에 바꾸는 패시브
function passiveDmgMul(m) {
  const lv = plv('exec');
  if (lv && m.hp < m.maxHp * 0.2) return 1 + PV.exec.m[lv];
  return 1;
}
// 공격이 맞았을 때
function passiveOnHit(m, dmg) {
  if (!inCombat() && !m.dummy) return;
  if (passiveHitting || allyHitting || TR || m.dead) return;
  const now = T;
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2, dir = Math.sign(cx - heroCx()) || 1;
  let lv = plv('bleed');
  if (lv && Math.random() < PV.bleed.ch[lv]) {
    const base = dmgCalc(stats.atk, m.def) * (autoActive() ? autoDmg() : 1);
    m.bleed = { t: 3, dps: base * PV.bleed.m[lv] / 3 };
  }
  lv = plv('frost');
  if (lv && !(pCd.frost > now) && Math.random() < PV.frost.ch[lv]) {
    pCd.frost = now + 0.15;
    m.slowT = Math.max(m.slowT || 0, 1.5); m.slowF = Math.max(m.slowF || 0, 0.3);
    for (let i = 0; i < 8; i++) parts.push({ x: cx, y: cy, vx: rand(-80, 80), vy: rand(-80, 20), g: 200, life: 0.4, max: 0.4, color: pick(['#bff7ff', '#ffffff']), size: 2 });
    pHit(m, 0.3, dir, 0.2);
  }
  lv = plv('chain');
  if (lv && !(pCd.chain > now) && Math.random() < PV.chain.ch[lv]) {
    pCd.chain = now + 0.2;
    const tg = world.mons.filter(o => o !== m && !o.dead && Math.abs(o.x + o.w / 2 - cx) < 100 && Math.abs(o.y - m.y) < 60).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x)).slice(0, PV.chain.n[lv]);
    let px = cx, py = cy;
    for (const o of tg) { zaps.push({ x1: px, y1: py, x2: o.x + o.w / 2, y2: o.y + o.h / 2, life: 0.25 }); px = o.x + o.w / 2; py = o.y + o.h / 2; pHit(o, PV.chain.m[lv], Math.sign(o.x - m.x) || 1, 0.3); }
    if (tg.length) sfx.thunder();
  }
  lv = plv('clone');
  if (lv && !(pCd.clone > now) && Math.random() < PV.clone.ch[lv]) {
    pCd.clone = now + 0.25;
    ghosts.push({ x: hero.x + hero.face * 10, y: hero.y, face: hero.face, life: 0.35, color: '#c8c0ff' });
    slashes.push({ x: cx, y: cy, ang: dir > 0 ? 0.7 : -0.7, life: 0.2, max: 0.2, len: Math.max(30, m.w * 1.4) });
    pHit(m, PV.clone.m[lv], dir, 0.5);
    if (lv >= 6) {   // v0.37: 그림자 군단 — 분신이 두 번
      ghosts.push({ x: hero.x - hero.face * 10, y: hero.y, face: hero.face, life: 0.35, color: '#a090ff' });
      slashes.push({ x: cx, y: cy, ang: dir > 0 ? -0.7 : 0.7, life: 0.2, max: 0.2, len: Math.max(30, m.w * 1.4) });
      pHit(m, PV.clone.m[lv], dir, 0.5);
    }
  }
  lv = plv('drain');
  if (lv && drainT <= now && !hero.dead) {
    drainT = now + 0.4;
    const h = stats.hp * PV.drain.h[lv] / 100;
    if (hero.hp < stats.hp) { hero.hp = Math.min(stats.hp, hero.hp + h); parts.push({ x: heroCx() + rand(-6, 6), y: hero.y + rand(4, 20), vx: 0, vy: -30, g: 0, life: 0.4, max: 0.4, color: '#ff4d9d', size: 2 }); }
  }
}
// 처치했을 때
function passiveOnKill(m, cx, cy) {
  if (TR || m.mirror) return;
  let lv = plv('gold');
  if (lv && Math.random() < PV.gold.ch[lv] && m.gold) {
    for (let i = 0; i < 4; i++) world.coins.push({ x: cx, y: cy, vx: rand(-60, 60), vy: rand(-170, -90), v: m.gold / 4, t: 0 });
    floaters.push({ x: cx, y: cy - 14, text: '황금 손!', color: '#ffd86b', size: 8, life: 0.6, max: 0.6 });
  }
  lv = plv('blast');
  if (lv && !passiveHitting) {
    const r = PV.blast.r[lv];
    burst(cx, cy, 16, '#ff6a1a'); burst(cx, cy, 8, '#ffcd75'); shake = Math.max(shake, 0.12);
    const tg = world.mons.filter(o => !o.dead && o !== m && Math.abs(o.x + o.w / 2 - cx) < r && Math.abs(o.y + o.h / 2 - cy) < r);
    for (const o of tg) pHit(o, PV.blast.m[lv], Math.sign(o.x - m.x) || 1, 0.8);
  }
}
// 맞았을 때
function passiveOnHurt() {
  const lv = plv('counter');
  if (!lv || counterT > T || hero.dead) return;
  counterT = T + PV.counter.cd[lv];
  const cx = heroCx(), cy = hero.y + 14;
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; parts.push({ x: cx, y: cy, vx: Math.cos(a) * 140, vy: Math.sin(a) * 90, g: 0, life: 0.3, max: 0.3, color: '#b25df0', size: 2 }); }
  for (const o of world.mons) if (!o.dead && Math.abs(o.x + o.w / 2 - cx) < 50 && Math.abs(o.y + o.h / 2 - cy) < 50) pHit(o, PV.counter.m[lv], Math.sign(o.x + o.w / 2 - cx) || 1, 1.4);
}
// 출혈 피해 (매 프레임)
function updatePassives(dt) {
  for (const m of world.mons) {
    if (!m.bleed || m.dead) continue;
    m.bleed.t -= dt;
    if (!m.mirror) { m.hp -= m.bleed.dps * dt; dpsAdd(m.bleed.dps * dt); }
    if (Math.random() < dt * 10) parts.push({ x: m.x + rand(2, m.w - 2), y: m.y + rand(2, m.h / 2), vx: 0, vy: rand(10, 40), g: 200, life: 0.4, max: 0.4, color: pick(['#e43b44', '#9b1d3a']), size: 2 });
    if (m.bleed.t <= 0) m.bleed = null;
    if (m.hp <= 0 && !m.dead && !m.mirror) killMonster(m);
  }
}

// ---------- 비전술사 화면 ----------
function matText(items) { return Object.keys(items).map(k => `<span style="color:${RARITIES[itemGrade(k)].color}">${ITEM_DEFS[k].name}</span> ${items[k]}`).join(' · '); }
function canPay(c) { return S.gold >= c.gold && Object.keys(c.items).every(k => (S.items[k] || 0) >= c.items[k]); }
function renderArcane() {
  pInit(S);
  const P = S.passive, n = passiveSlots();
  $('npc-title').textContent = '비전술사 · 패시브 스킬';
  let h = `<p class="hint">"재료를 가져오면 몸에 새기는 비전 스킬을 만들어 주지. 슬롯에 끼워야 힘이 깃든다."</p>
    <div class="pv-slots">${[0, 1, 2, 3, 4].map(i => {
      const k = P.slots[i], open = i < n;
      if (!open) return `<div class="pv-slot locked">🔒<small>${i >= n && i === 4 ? '💎 젬 상점' : i === 2 ? '41스테이지부터' : i === 3 ? '81스테이지부터' : '젬 상점'}</small></div>`;
      return k ? `<div class="pv-slot on" style="border-color:${PASSIVES[k].color}"><b style="color:${PASSIVES[k].color}">${pName(k)}</b><small>${pevo(k) ? '진화' : 'Lv.' + P.own[k]}</small><button class="small ghost" data-pvoff="${i}">빼기</button></div>`
        : `<div class="pv-slot"><small>빈 슬롯</small></div>`;
    }).join('')}</div>
    <p class="hint">차원의 탑에서는 패시브가 꺼져요. 무기 인챈트와는 따로 같이 쓸 수 있어요.</p><div class="pv-list">`;
  for (const k of Object.keys(PASSIVES)) {
    const d = PASSIVES[k], lv = P.own[k] || 0, locked = S.maxStage < d.unlock;
    if (locked) { h += `<div class="pv-row locked"><b>???</b><span>${d.unlock}스테이지에 도달하면 만들 수 있어요</span></div>`; continue; }
    const on = P.slots.slice(0, n).includes(k), max = lv >= PASSIVE_MAX_LV, evod = pevo(k), c = max ? null : passiveCost(k, lv + 1);
    const dispLv = evod ? 6 : lv;
    const ec = PASSIVE_EVO_COST(k);
    h += `<div class="pv-row ${on ? 'on' : ''} ${evod ? 'evolved' : ''}" style="--pc:${d.color}">
      <div class="pv-head"><b style="color:${d.color}">${pName(k)}</b> <small>${evod ? '✦ 진화 완료' : lv ? `Lv.${lv}/${PASSIVE_MAX_LV}` : '미제작'}</small></div>
      <div class="pv-desc">${lv ? d.desc(dispLv) : d.desc(1)}${!max && lv ? `<br><small>다음 Lv.${lv + 1}: ${d.desc(lv + 1)}</small>` : ''}${max && !evod ? `<br><small style="color:${d.color}">✦ 진화 → <b>${d.evo}</b>: ${d.desc(6)}</small>` : ''}</div>
      <div class="pv-btns">${max ? (evod ? '<span class="pv-max">✦ 진화 완료</span>' : `<button class="small ${canPay(ec) ? '' : 'ghost'}" data-pvevo="${k}" ${canPay(ec) ? '' : 'disabled'}>✦ 진화 · ${fmt(ec.gold)}G · ${matText(ec.items)}</button>`) : `<button class="small ${canPay(c) ? '' : 'ghost'}" data-pvup="${k}" ${canPay(c) ? '' : 'disabled'}>${lv ? '강화' : '제작'} · ${fmt(c.gold)}G${Object.keys(c.items).length ? ' · ' + matText(c.items) : ''}</button>`}
        ${lv ? (on ? '<span class="pv-eq">장착 중</span>' : `<button class="small" data-pvon="${k}">장착</button>`) : ''}</div></div>`;
  }
  $('npc-body').innerHTML = h + '</div>';
}
$('npc-body').addEventListener('click', e => {
  if ($('npc-modal').dataset.key !== 'arcane') return;
  pInit(S);
  const P = S.passive, n = passiveSlots();
  const up = e.target.closest('[data-pvup]'), on = e.target.closest('[data-pvon]'), off = e.target.closest('[data-pvoff]'), evo = e.target.closest('[data-pvevo]');
  if (evo) {
    const k = evo.dataset.pvevo;
    if ((P.own[k] || 0) < PASSIVE_MAX_LV || pevo(k)) return;
    const ec = PASSIVE_EVO_COST(k);
    if (!canPay(ec)) { toast('골드나 최고급 각성석이 부족해요!', '#ff5a5a'); sfx.error(); return; }
    S.gold -= ec.gold; for (const i in ec.items) S.items[i] -= ec.items[i];
    P.evo = P.evo || {}; P.evo[k] = true;
    sfx.awaken && sfx.awaken(); sfx.myth && sfx.myth(); flashT = Math.max(flashT, 0.8); shake = Math.max(shake, 0.4);
    toast(`패시브 진화! ${PASSIVES[k].name} → ${PASSIVES[k].evo}`, PASSIVES[k].color);
    log(`패시브 <b style="color:${PASSIVES[k].color}">${PASSIVES[k].name}</b>이(가) <b style="color:${PASSIVES[k].color}">${PASSIVES[k].evo}</b>(으)로 진화했어요!`, 'great');
    uiDirty = true; saveState(); renderArcane(); return;
  }
  if (up) {
    const k = up.dataset.pvup, lv = P.own[k] || 0;
    if (lv >= PASSIVE_MAX_LV || S.maxStage < PASSIVES[k].unlock) return;
    const c = passiveCost(k, lv + 1);
    if (!canPay(c)) { toast('골드나 재료가 부족해요!', '#ff5a5a'); sfx.error(); return; }
    S.gold -= c.gold; for (const i in c.items) S.items[i] -= c.items[i];
    P.own[k] = lv + 1; sfx.enhOk(); flashT = Math.max(flashT, 0.3);
    toast(`${PASSIVES[k].name} ${lv ? '강화' : '제작'}! Lv.${lv + 1}`, PASSIVES[k].color);
    log(`패시브 <b style="color:${PASSIVES[k].color}">${PASSIVES[k].name}</b> Lv.${lv + 1}`, 'great');
    if (!lv) { const free = P.slots.slice(0, n).indexOf(null); if (free >= 0) { P.slots[free] = k; toast(`${PASSIVES[k].name}을(를) 빈 슬롯에 장착했어요`, PASSIVES[k].color); } }
  }
  if (on) {
    const k = on.dataset.pvon;
    if (!P.own[k] || P.slots.slice(0, n).includes(k)) return;
    let i = P.slots.slice(0, n).indexOf(null);
    if (i < 0) { toast('슬롯이 가득 찼어요. 먼저 하나를 빼 주세요', '#ff9f5a'); sfx.error(); return; }
    P.slots[i] = k; sfx.click && sfx.click();
  }
  if (off) { P.slots[+off.dataset.pvoff] = null; }
  uiDirty = true; saveState(); renderArcane();
});
