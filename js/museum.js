// =====================================================================
//  v0.20: 박물관 (몬스터 도감 · 장비 도감 · 완성 보상)
// =====================================================================
// 몬스터: 지역마다 일반 몬스터 + 보스 / 장비: 재질(10) × 부위(6)
const monKey = (ri, name) => ri + ':' + name;
function codexMonList(ri) {
  const r = REGIONS[ri];
  return r.mons.map(d => ({ key: monKey(ri, d.name), name: d.name, img: () => (!isRetro() && mobIconURL(d.name)) || getSprite(d.type, d.ov), trait: mobTrait(d.name), boss: false }))
    .concat([{ key: monKey(ri, r.boss.name), name: r.boss.name, img: () => (!isRetro() && bossIcon(r.boss.name)) || bossSprite(r.boss.name) || getSprite(r.boss.type, r.boss.ov), boss: true }]);
}
const gearKey = (tier, slot) => tier + ':' + slot;
const CODEX_TIERS = DIVINE_TIER + 1;   // 나무 ~ 신성석 (무한은 도감 밖)
// 보상
const monSetReward = ri => ({ gold: Math.round(monsterStats(ri * 5 + 5, false).gold * 60), items: ri >= 6 ? { crystal: 2 + Math.floor(ri / 4), protect: 1 } : { protect: 1 } });
const gearSetReward = t => ({ gold: Math.round(150 * Math.pow(2.1, t)), items: t >= 4 ? { crystal: t, protect: 2 } : { protect: 1 } });
const MON_SET_BONUS = 0.01;    // 지역 하나 완성마다 최대 체력 +1%
const GEAR_SET_BONUS = t => (t >= DIVINE_TIER ? 0.03 : 0.01);   // 재질 세트마다 공격력 +1% (신성 세트 +3%)
const CODEX_MILESTONES = [
  { pct: 25,  reward: { items: { protect: 3 }, gems: 10 } },
  { pct: 50,  reward: { items: { crystal: 10, awk1: 2 }, gems: 20 } },
  { pct: 75,  reward: { items: { crystal: 20, awk2: 1 }, gems: 30 } },
  { pct: 100, reward: { items: { crystal: 40, divine: 3 }, gems: 50 }, bonus: 0.05, title: '박물관의 전설' },
];

function codexInit(s) {
  s.codex = Object.assign({ mon: {}, gear: {}, got: {} }, s.codex);
  s.codex.mon = s.codex.mon || {}; s.codex.gear = s.codex.gear || {}; s.codex.got = s.codex.got || {};
  return s;
}
// 업데이트 전 캐릭터: 가진 장비와 이미 지나온 지역은 등록해 둬요
function codexMigrate(s, fresh) {
  codexInit(s);
  for (const it of s.inv.concat(Object.values(s.eq))) if (it) s.codex.gear[gearKey(it.tier, it.slot)] = 1;
  if (fresh) for (let ri = 0; ri < BASE_REGIONS; ri++) if (s.maxStage > ri * 5 + 5) for (const m of codexMonList(ri)) s.codex.mon[m.key] = 1;
}
function codexMon(m) {
  if (TR || world.trial || !S.codex) return;
  const ri = regionIndex(S.stage);
  const k = m.mimic ? 'mimic' : monKey(ri, m.name);
  if (!S.codex.mon[k]) { S.codex.mon[k] = 1; codexNew(m.mimic ? '미믹' : m.name); }
}
function codexGear(it) {
  if (TR || !S.codex || !it) return;
  const k = gearKey(it.tier, it.slot);
  if (!S.codex.gear[k]) { S.codex.gear[k] = 1; codexNew(`${MATERIALS[it.tier].name} ${SLOTS.find(s => s.key === it.slot).name}`); }
}
let codexToastT = 0;
function codexNew(name) {
  uiDirty = true;
  if (performance.now() - codexToastT > 2500) { codexToastT = performance.now(); toast(`도감 등록: ${name}`, '#c8a878'); }
  if (codexClaimable() > 0) document.body.classList.add('codex-ready');
}
function codexCounts() {
  let mon = 0, monN = 0, gear = 0, gearN = 0;
  for (let ri = 0; ri < BASE_REGIONS; ri++) for (const m of codexMonList(ri)) { monN++; if (S.codex.mon[m.key]) mon++; }
  monN++; if (S.codex.mon.mimic) mon++;
  for (let t = 0; t < CODEX_TIERS; t++) for (const s of SLOTS) { gearN++; if (S.codex.gear[gearKey(t, s.key)]) gear++; }
  return { mon, monN, gear, gearN, pct: Math.floor((mon + gear) / (monN + gearN) * 100) };
}
const monSetDone = ri => codexMonList(ri).every(m => S.codex.mon[m.key]);
const gearSetDone = t => SLOTS.every(s => S.codex.gear[gearKey(t, s.key)]);
function codexClaimable() {
  if (!S || !S.codex) return 0;
  let n = 0; const g = S.codex.got, pct = codexCounts().pct;
  for (let ri = 0; ri < BASE_REGIONS; ri++) if (monSetDone(ri) && !g['m' + ri]) n++;
  for (let t = 0; t < CODEX_TIERS; t++) if (gearSetDone(t) && !g['g' + t]) n++;
  for (const ms of CODEX_MILESTONES) if (pct >= ms.pct && !g['p' + ms.pct]) n++;
  return n;
}
// 받은 보상에 따른 영구 능력치 (recalc에서 써요)
function codexBonus() {
  const b = { hp: 0, atk: 0 };
  if (!S || !S.codex) return b;
  const g = S.codex.got;
  for (let ri = 0; ri < BASE_REGIONS; ri++) if (g['m' + ri]) b.hp += MON_SET_BONUS;
  for (let t = 0; t < CODEX_TIERS; t++) if (g['g' + t]) b.atk += GEAR_SET_BONUS(t);
  for (const ms of CODEX_MILESTONES) if (ms.bonus && g['p' + ms.pct]) { b.atk += ms.bonus; b.hp += ms.bonus; }
  return b;
}
function grantReward(r) {
  if (r.gold) S.gold += r.gold;
  if (r.gems) addGems(r.gems);
  if (r.items) for (const k in r.items) addItem(k, r.items[k]);
}

// ---------- 화면 ----------
let museumTab = 'mon';
const _sprUrl = new Map();
function sprUrl(cv) { if (!_sprUrl.has(cv)) _sprUrl.set(cv, cv.toDataURL()); return _sprUrl.get(cv); }
function renderMuseum() {
  codexInit(S);
  const c = codexCounts(), g = S.codex.got, b = codexBonus();
  const claimBtn = (id, done, got, r) => got ? '<span class="cx-got">받음</span>' : done ? `<button class="small cx-claim" data-cx="${id}">보상 받기</button>` : `<span class="cx-reward">${rewardText(r)}</span>`;
  $('npc-title').textContent = '박물관 · 도감';
  let body = `<p class="hint">"모험에서 만난 것들을 모아 보게. 한 줄을 다 채우면 보상을 주지."</p>
    <div class="cx-sum"><span>몬스터 <b>${c.mon}/${c.monN}</b></span><span>장비 <b>${c.gear}/${c.gearN}</b></span><span>전체 <b>${c.pct}%</b></span>
    <span>도감 보너스: 공격력 <b>+${Math.round(b.atk * 100)}%</b> · 체력 <b>+${Math.round(b.hp * 100)}%</b></span></div>
    <div class="cx-miles">${CODEX_MILESTONES.map(ms => `<div class="cx-mile ${c.pct >= ms.pct ? 'done' : ''}"><b>${ms.pct}%</b><small>${rewardText(ms.reward)}${ms.bonus ? ` + 공격·체력 +${ms.bonus * 100}%` : ''}</small>${claimBtn('p' + ms.pct, c.pct >= ms.pct, g['p' + ms.pct], ms.reward).replace('<span class="cx-reward">' + rewardText(ms.reward) + '</span>', '')}</div>`).join('')}</div>
    <div class="cx-tabs"><button class="small ${museumTab === 'mon' ? 'active' : 'ghost'}" data-cxtab="mon">몬스터 도감</button><button class="small ${museumTab === 'gear' ? 'active' : 'ghost'}" data-cxtab="gear">장비 도감</button><button class="small ${museumTab === 'cos' ? 'active' : 'ghost'}" data-cxtab="cos">코스튬 도감</button></div>`;
  if (museumTab === 'cos') {
    const own = Object.keys(S.cos.own).length;
    body += `<p class="hint">상인의 젬 상점 코스튬 상자에서 모아요 · ${own}/${COSTUMES.length}</p><div class="cx-list">` + Object.keys(COS_SLOTS).map(sl => `<div class="cx-row"><div class="cx-name">${COS_SLOTS[sl]}</div><div class="cx-cells cos-cells">${COSTUMES.filter(c => c.slot === sl).map(c => S.cos.own[c.id] ? `<span class="cos-chip" style="color:${COS_GRADES[c.g].color};border-color:${COS_GRADES[c.g].color}">${c.name}</span>` : '<span class="cos-chip off">???</span>').join('')}</div><div></div></div>`).join('') + '</div>';
  } else if (museumTab === 'mon') {
    body += '<div class="cx-list">';
    for (let ri = 0; ri < BASE_REGIONS; ri++) {
      const list = codexMonList(ri), seen = ri * 5 < S.maxStage;
      const done = monSetDone(ri);
      body += `<div class="cx-row ${done ? 'done' : ''}"><div class="cx-name">${seen ? REGIONS[ri].name : '???'}<small>${ri * 5 + 1}~${ri * 5 + 5}</small></div>
        <div class="cx-cells">${list.map(m => { const on = S.codex.mon[m.key], cv = m.img();
          return `<div class="cx-cell ${on ? '' : 'off'} ${m.boss ? 'boss' : ''}" title="${on ? m.name + (m.trait ? ' · ' + m.trait : '') : '???'}"><img src="${sprUrl(on ? cv : colorSprite(cv, '#1a1c2c'))}" alt=""></div>`; }).join('')}</div>
        <div class="cx-claim-box">${claimBtn('m' + ri, done, g['m' + ri], monSetReward(ri))}<small>+체력 1%</small></div></div>`;
    }
    const mm = S.codex.mon.mimic;
    body += `<div class="cx-row"><div class="cx-name">특별<small>상자</small></div><div class="cx-cells"><div class="cx-cell ${mm ? '' : 'off'}" title="${mm ? '미믹' : '???'}"><img src="${sprUrl(mm ? getSprite('mimic', {}) : colorSprite(getSprite('mimic', {}), '#1a1c2c'))}" alt=""></div></div><div class="cx-claim-box"></div></div>`;
    body += '</div>';
  } else {
    body += '<div class="cx-list">';
    const wt = CLASSES[S.cls].weapon || 'sword';
    for (let t = 0; t < CODEX_TIERS; t++) {
      const done = gearSetDone(t), known = t <= MAX_DROP_TIER || S.maxStage >= (t === DIVINE_TIER ? DIVINE_STAGE : SHARD_STAGE);
      body += `<div class="cx-row ${done ? 'done' : ''}"><div class="cx-name">${known ? MATERIALS[t].name : '???'}<small>세트</small></div>
        <div class="cx-cells">${SLOTS.map(s => { const on = S.codex.gear[gearKey(t, s.key)], u = itemIconURL({ slot: s.key, wtype: wt, tier: t, rarity: 0 });
          return `<div class="cx-cell ${on ? '' : 'off'}" title="${on ? `${MATERIALS[t].name} ${s.name}` : '???'}"><img src="${u}" alt=""></div>`; }).join('')}</div>
        <div class="cx-claim-box">${claimBtn('g' + t, done, g['g' + t], gearSetReward(t))}<small>+공격 ${Math.round(GEAR_SET_BONUS(t) * 100)}%</small></div></div>`;
    }
    body += '</div><p class="hint">무기는 종류와 상관없이 그 재질 무기를 하나라도 얻으면 등록돼요. 등급도 상관없어요.</p>';
  }
  $('npc-body').innerHTML = body;
}
$('npc-body').addEventListener('click', e => {
  if ($('npc-modal').dataset.key !== 'museum') return;
  const tb = e.target.closest('[data-cxtab]');
  if (tb) { museumTab = tb.dataset.cxtab; renderMuseum(); return; }
  const cb = e.target.closest('[data-cx]');
  if (!cb) return;
  const id = cb.dataset.cx, g = S.codex.got;
  if (g[id]) return;
  let r = null;
  if (id[0] === 'm') { const ri = +id.slice(1); if (!monSetDone(ri)) return; r = monSetReward(ri); }
  else if (id[0] === 'g') { const t = +id.slice(1); if (!gearSetDone(t)) return; r = gearSetReward(t); }
  else if (id[0] === 'p') { const ms = CODEX_MILESTONES.find(x => 'p' + x.pct === id); if (!ms || codexCounts().pct < ms.pct) return; r = ms.reward; if (ms.title) toast(`칭호 획득: ${ms.title}`, '#fff4c2'); }
  g[id] = 1; grantReward(r);
  sfx.levelup(); toast(`도감 보상: ${rewardText(r)}`, '#ffe14d');
  recalc(); document.body.classList.toggle('codex-ready', codexClaimable() > 0);
  uiDirty = true; saveState(); renderMuseum();
});
// 상자·합성·각성·우편 등 다른 길로 얻은 장비도 1초마다 확인해서 등록해요
function codexScan() {
  if (!S || !S.codex || TR) return;
  for (const it of S.inv) if (it) codexGear(it);
  for (const k in S.eq) if (S.eq[k]) codexGear(S.eq[k]);
}
