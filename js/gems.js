// =====================================================================
//  v0.25: 상점의 보석 — 젬 💎 · 젬 상점 · 코스튬 뽑기 · 무한 랭크 칭호
//  (지금은 게임 안에서만 모아요. 실제 결제와는 연결되어 있지 않아요)
// =====================================================================
const GEM_ACH = 5;                 // 도전과제 하나 = 젬 5
const GEM_SHOP = [
  { key: 'pslot', name: '패시브 슬롯 +1', desc: '비전술사 패시브 칸이 영구로 한 칸 늘어나요', cost: 200, max: 1, need: () => townSpots().some(s => s.key === 'arcane') },
  { key: 'awk1',  name: '각성석 ×1',      desc: '훈련 교관 1차 스킬 각성 시련 재료 (하루 3개까지)', cost: 35, max: 0, day: 3, item: 'awk1', need: () => S.maxStage > 10 },
  { key: 'awk2',  name: '고급 각성석 ×1', desc: '2차 스킬 각성 시련 재료 (하루 2개까지)', cost: 80, max: 0, day: 2, item: 'awk2', need: () => S.maxStage > 55 },
  { key: 'auto',  name: '자동 사냥 효율', desc: '자동 사냥 데미지 영구 +5% (최대 3번, 직접 하는 것보다는 조금 약해요)', cost: 80, max: 3 },
  { key: 'bag',   name: '가방 +10칸',     desc: '장비 가방이 영구로 10칸 늘어나요', cost: 50, max: 5 },
  { key: 'boost', name: '하루 부스트',    desc: '24시간 동안 골드·경험치 +20% (실제 시간 기준)', cost: 30, max: 0 },
];
// ---------- 코스튬 ----------
const COS_GRADES = [
  { name: '일반', color: '#c0d0dc', rate: 70, dupe: 5,  cost: 40 },
  { name: '희귀', color: '#41a6f6', rate: 25, dupe: 15, cost: 100 },
  { name: '전설', color: '#ff9f1c', rate: 5,  dupe: 60, cost: 300 },
];
const COS_SLOTS = { hat: '모자', aura: '오라', spark: '타격 효과' };
const COSTUMES = [
  { id: 'catear',  slot: 'hat',   g: 0, name: '고양이 귀',   rows: ['k.......k', 'pk.....kp', 'ppk...kpp'], pal: { k: '#1a1c2c', p: '#ff9ff3' } },
  { id: 'bunny',   slot: 'hat',   g: 0, name: '토끼 귀',     rows: ['.kk...kk.', '.kpk.kpk.', '.kpk.kpk.', '.kwk.kwk.'], pal: { k: '#1a1c2c', p: '#ff9ff3', w: '#f4f4f4' } },
  { id: 'flower',  slot: 'hat',   g: 0, name: '꽃 화관',     rows: ['.r.y.r.y.', 'rgygrgygr'], pal: { r: '#ff6b8a', y: '#ffe14d', g: '#38b764' } },
  { id: 'ribbon',  slot: 'hat',   g: 0, name: '리본',        rows: ['rr.....rr', 'rrrkkkrrr', 'rr.....rr'], pal: { r: '#e43b44', k: '#9b1d3a' } },
  { id: 'wizard',  slot: 'hat',   g: 1, name: '마법사 모자', rows: ['....k....', '...kbk...', '..kbybk..', '.kbbbbbk.', 'kkkkkkkkk'], pal: { k: '#1a1c2c', b: '#3b5dc9', y: '#ffe14d' } },
  { id: 'horns',   slot: 'hat',   g: 1, name: '악마 뿔',     rows: ['k.......k', 'rk.....kr', '.rk...kr.'], pal: { k: '#1a1c2c', r: '#b13e53' } },
  { id: 'pirate',  slot: 'hat',   g: 1, name: '해적 두건',   rows: ['.kkkkkkk.', 'krrwrrrrk', 'kkkkkkkk.'], pal: { k: '#1a1c2c', r: '#b13e53', w: '#f4f4f4' } },
  { id: 'crown',   slot: 'hat',   g: 2, name: '황금 왕관',   rows: ['y...y...y', 'yy.yry.yy', 'yyyyyyyyy', 'ybyyryyby'], pal: { y: '#ffd86b', r: '#e43b44', b: '#41a6f6' } },
  { id: 'leaf',    slot: 'aura',  g: 0, name: '나뭇잎 오라', cols: ['#38b764', '#a7f070'] },
  { id: 'bubble',  slot: 'aura',  g: 0, name: '비눗방울 오라', cols: ['#bff7ff', '#ffffff'] },
  { id: 'sakura',  slot: 'aura',  g: 1, name: '벚꽃 오라',   cols: ['#ff9ff3', '#ffd3ff'] },
  { id: 'snow',    slot: 'aura',  g: 1, name: '눈송이 오라', cols: ['#ffffff', '#bff7ff'] },
  { id: 'note',    slot: 'aura',  g: 1, name: '음표 오라',   cols: ['#ffe14d', '#73eff7', '#ff9ff3'] },
  { id: 'star',    slot: 'aura',  g: 2, name: '별빛 오라',   cols: ['#fff4c2', '#ffe14d', '#ffffff'] },
  { id: 'rainbow', slot: 'aura',  g: 2, name: '무지개 오라', cols: null },
  { id: 'sgreen',  slot: 'spark', g: 0, name: '초록 타격',   col: '#7fd34a' },
  { id: 'spurple', slot: 'spark', g: 1, name: '보라 타격',   col: '#c88aff' },
  { id: 'spink',   slot: 'spark', g: 1, name: '분홍 타격',   col: '#ff9ff3' },
  { id: 'srain',   slot: 'spark', g: 2, name: '무지개 타격', col: null },
];
const cosById = id => COSTUMES.find(c => c.id === id);
function gemInit(s, obj) {
  s.gems = s.gems || 0;
  s.gemUp = Object.assign({ pslot: 0, auto: 0, bag: 0 }, s.gemUp);
  s.cos = Object.assign({ own: {}, eq: { hat: null, aura: null, spark: null }, shards: 0 }, s.cos);
  s.cos.eq = Object.assign({ hat: null, aura: null, spark: null }, s.cos.eq);
  // 업데이트 전에 이미 한 것들은 젬으로 소급 (한 번만)
  if (obj && !obj.gemInit) {
    let g = Object.keys(s.ach || {}).length * GEM_ACH;
    if (s.endless && s.endless.got) g += Object.keys(s.endless.got).reduce((a, k) => a + 10 * (ENDLESS_RANKS.findIndex(r => r.name === k) + 1), 0);
    if (s.codex && s.codex.got) g += ['p25', 'p50', 'p75', 'p100'].reduce((a, k, i) => a + (s.codex.got[k] ? [10, 20, 30, 50][i] : 0), 0);
    s.gems += g; s.gemBack = g;
  }
  s.gemInit = true;
  return s;
}
function addGems(n, why) {
  if (!n) return;
  S.gems = (S.gems || 0) + n;
  if (why) toast(`💎 젬 +${n} (${why})`, '#73eff7');
  uiDirty = true;
}
const boostOn = () => S && S.boostUntil && Date.now() < S.boostUntil;

// ---------- 뽑기 ----------
function rollCostume() {
  const x = Math.random() * 100;
  const g = x < COS_GRADES[2].rate ? 2 : x < COS_GRADES[2].rate + COS_GRADES[1].rate ? 1 : 0;
  return pick(COSTUMES.filter(c => c.g === g));
}
let gachaResult = [];
function doGacha(n) {
  const cost = n === 10 ? 270 : 30;
  if ((S.gems || 0) < cost) { toast('젬이 부족해요', '#ff5a5a'); sfx.error(); return; }
  S.gems -= cost;
  gachaResult = [];
  for (let i = 0; i < n; i++) {
    const c = rollCostume(), dupe = !!S.cos.own[c.id];
    if (dupe) S.cos.shards += COS_GRADES[c.g].dupe; else S.cos.own[c.id] = 1;
    gachaResult.push({ c, dupe });
  }
  const best = Math.max(...gachaResult.map(r => r.c.g));
  if (best === 2) { sfx.myth && sfx.myth(); flashT = Math.max(flashT, 0.5); } else sfx.levelup();
  saveState(); uiDirty = true;
}
function gemDaily(key, add = 0) {
  const today = new Date().toDateString();
  if (!S.gemDay || S.gemDay.d !== today) S.gemDay = { d: today, c: {} };
  if (add) S.gemDay.c[key] = (S.gemDay.c[key] || 0) + add;
  return S.gemDay.c[key] || 0;
}
function buyGem(key) {
  const it = GEM_SHOP.find(x => x.key === key); if (!it) return;
  const lv = S.gemUp[key] || 0;
  if (it.max && lv >= it.max) return;
  if (it.need && !it.need()) return;
  if (it.day && gemDaily(key) >= it.day) { toast('오늘은 다 샀어요 (내일 다시)', '#ff5a5a'); sfx.error(); return; }
  if ((S.gems || 0) < it.cost) { toast('젬이 부족해요', '#ff5a5a'); sfx.error(); return; }
  S.gems -= it.cost;
  if (it.item) { gemDaily(key, 1); addItem(it.item, 1); toast(`${ITEM_DEFS[it.item].name} 구매!`, '#73eff7'); }
  else if (key === 'boost') { S.boostUntil = Math.max(Date.now(), S.boostUntil || 0) + 86400000; toast('하루 부스트! 24시간 골드·경험치 +20%', '#73eff7'); }
  else { S.gemUp[key] = lv + 1; if (key === 'bag') S.invCap += 10; toast(`${it.name} 구매!`, '#73eff7'); }
  sfx.buy(); recalc(); saveState(); uiDirty = true;
}
function equipCos(id) {
  const c = cosById(id); if (!c || !S.cos.own[id]) return;
  S.cos.eq[c.slot] = S.cos.eq[c.slot] === id ? null : id;
  saveState(); uiDirty = true;
}
function exchangeCos(id) {
  const c = cosById(id); if (!c || S.cos.own[id]) return;
  const cost = COS_GRADES[c.g].cost;
  if (S.cos.shards < cost) { toast('코스튬 조각이 부족해요', '#ff5a5a'); sfx.error(); return; }
  S.cos.shards -= cost; S.cos.own[id] = 1; sfx.levelup(); toast(`${c.name} 획득!`, COS_GRADES[c.g].color);
  saveState(); uiDirty = true;
}
function gemShopHTML() {
  const per = g => (COS_GRADES[g].rate / COSTUMES.filter(c => c.g === g).length).toFixed(2);
  const owned = Object.keys(S.cos.own).length;
  return `<div class="gem-shop">
    <h4>💎 젬 상점 <small>보유 ${fmt(S.gems || 0)}젬 · 도전과제·출석·도감·무한 랭크·탑 기록으로 모아요</small></h4>
    ${GEM_SHOP.filter(it => !it.need || it.need()).map(it => { const lv = S.gemUp[it.key] || 0, done = (it.max && lv >= it.max) || (it.day && gemDaily(it.key) >= it.day);
      return `<div class="shop-row"><div class="shop-icon img gem-ic">${shopIconImg(it.key) || { pslot: '✦', auto: '⚙', bag: '▣', boost: '⇑', awk1: '◆', awk2: '◈' }[it.key]}</div><div class="shop-info"><b>${it.name}${it.max > 1 ? ` (${lv}/${it.max})` : ''}</b><div>${it.desc}${it.key === 'boost' && boostOn() ? ` · <b style="color:#73eff7">남은 시간 ${Math.ceil((S.boostUntil - Date.now()) / 3600000)}시간</b>` : ''}</div></div>
      <button class="small" data-gembuy="${it.key}" ${done || (S.gems || 0) < it.cost ? 'disabled' : ''}>${done ? '완료' : it.cost + '젬'}</button></div>`; }).join('')}
    <h4>👒 코스튬 상자 <small>외형만 바뀌어요 · 능력치 없음 · 모은 코스튬 ${owned}/${COSTUMES.length}</small></h4>
    <div class="gacha-rates">확률: ${COS_GRADES.map((g, i) => `<span style="color:${g.color}">${g.name} ${g.rate}% (하나당 ${per(i)}%)</span>`).join(' · ')}<br><small>이미 가진 코스튬이 나오면 코스튬 조각 (일반 ${COS_GRADES[0].dupe} · 희귀 ${COS_GRADES[1].dupe} · 전설 ${COS_GRADES[2].dupe})</small></div>
    <div class="set-row"><button class="small" data-gacha="1" ${(S.gems || 0) < 30 ? 'disabled' : ''}>1번 뽑기 · 30젬</button><button class="small" data-gacha="10" ${(S.gems || 0) < 270 ? 'disabled' : ''}>10번 뽑기 · 270젬</button></div>
    ${gachaResult.length ? `<div class="gacha-res">${gachaResult.map(r => `<span style="color:${COS_GRADES[r.c.g].color};border-color:${COS_GRADES[r.c.g].color}">${r.c.name}${r.dupe ? ' <small>(조각)</small>' : ' <b>NEW</b>'}</span>`).join('')}</div>` : ''}
    <h4>내 코스튬 <small>코스튬 조각 ${S.cos.shards}개 · 누르면 입기/벗기</small></h4>
    ${Object.keys(COS_SLOTS).map(sl => `<div class="cos-row"><span class="cos-slot">${COS_SLOTS[sl]}</span>${COSTUMES.filter(c => c.slot === sl).map(c => {
      const own = !!S.cos.own[c.id], on = S.cos.eq[sl] === c.id;
      return own ? `<button class="small cos ${on ? 'on' : ''}" style="--cc:${COS_GRADES[c.g].color}" data-cos="${c.id}">${c.name}${on ? ' ✓' : ''}</button>`
        : `<button class="small cos ghost locked" data-cosx="${c.id}" title="조각 ${COS_GRADES[c.g].cost}개로 교환">??? <small>${COS_GRADES[c.g].cost}조각</small></button>`;
    }).join('')}</div>`).join('')}
  </div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-gembuy],[data-gacha],[data-cos],[data-cosx]');
  if (!t || t.disabled || !S) return;
  if (t.dataset.gembuy) buyGem(t.dataset.gembuy);
  else if (t.dataset.gacha) doGacha(+t.dataset.gacha);
  else if (t.dataset.cos) equipCos(t.dataset.cos);
  else if (t.dataset.cosx) { const c = cosById(t.dataset.cosx); if (c && confirm(`코스튬 조각 ${COS_GRADES[c.g].cost}개로 "${c.name}"을(를) 얻을까요?`)) exchangeCos(c.id); }
  if (typeof renderShop === 'function') renderShop();
});

// ---------- 코스튬 그리기 ----------
const _hatCache = {};
function cosSparkColor(def) {
  const id = S && S.cos && S.cos.eq.spark; if (!id) return def;
  const c = cosById(id); return c.col || rainbow(Math.floor(Math.random() * 8), 70);
}
function drawCostume(hsx, hsy, flip) {
  if (!S || !S.cos || hero.dead) return;
  const hid = S.cos.eq.hat;
  if (hid) {
    const c = cosById(hid);
    if (!_hatCache[hid]) _hatCache[hid] = makeSprite(c.rows, c.pal);
    const img = _hatCache[hid];
    drawSpr(img, Math.round(heroCx() - img.width + (flip ? 1 : -1)), hsy - img.height * 2 + 6, 2, flip);
  }
  const aid = S.cos.eq.aura;
  if (aid && Math.random() < 0.3) {
    const c = cosById(aid);
    const col = c.cols ? pick(c.cols) : rainbow(Math.floor(Math.random() * 8), 70);
    parts.push({ x: heroCx() + rand(-14, 14), y: hero.y + rand(-4, 30), vx: rand(-6, 6), vy: aid === 'snow' || aid === 'sakura' || aid === 'leaf' ? rand(6, 16) : rand(-20, -6), g: 0, life: 0.9, max: 0.9, color: col, size: aid === 'bubble' || aid === 'star' ? 2 : 1 });
  }
}

// ---------- 무한 랭크 칭호 ----------
const titleRank = s => (s && !s.hideTitle && s.endless && s.endless.best ? rankOf(s.endless.best) : null);
const rankIdx = r => ENDLESS_RANKS.indexOf(r);
// 작은 픽셀 뱃지 (8×8)
function drawBadge(x, y, r) {
  if (!r) return;
  if (!isRetro()) { drawRankArt(x - 4, y - 4, 15, r); return; }
  const i = rankIdx(r), c = i === 7 ? rainbow(Math.floor(T * 6) % 8, 70) : r.color;
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, 10, 10);
  ctx.fillStyle = c;
  if (i <= 3) {   // 방패
    ctx.fillRect(x, y, 8, 5); ctx.fillRect(x + 1, y + 5, 6, 2); ctx.fillRect(x + 3, y + 7, 2, 1);
    if (i >= 2) { ctx.fillStyle = '#fff4c2'; ctx.fillRect(x + 3, y + 2, 2, 2); }
    if (i === 3) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y + 1, 1, 3); ctx.fillRect(x + 8, y + 1, 1, 3); }
  } else if (i === 4) {   // 다이아몬드
    ctx.fillRect(x + 1, y + 1, 6, 2); ctx.fillRect(x + 2, y + 3, 4, 2); ctx.fillRect(x + 3, y + 5, 2, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, y + 1, 1, 1);
  } else {   // 왕관
    ctx.fillRect(x, y + 3, 8, 4); ctx.fillRect(x, y + 1, 1, 2); ctx.fillRect(x + 3, y, 2, 3); ctx.fillRect(x + 7, y + 1, 1, 2);
    ctx.fillStyle = i === 6 ? '#ff6a1a' : '#ffe14d'; ctx.fillRect(x + 3, y + 4, 2, 2);
  }
}
function textW(str, size) { ctx.save(); ctx.font = `${size}px Galmuri11, Galmuri9, monospace`; const w = ctx.measureText(str).width; ctx.restore(); return w; }
// 화면 왼쪽 위 이름 줄
function drawNameLine() {
  const r = titleRank(S), nm = `${S.name || '용사'} Lv.${S.lv}`;
  if (!r) { text(nm, 6, 4, '#ffffff', 10); return; }
  drawBadge(6, 5, r);
  const tag = `[${r.name}] `;
  text(tag, 18, 5, r.color, 8);
  text(nm, 18 + textW(tag, 8), 4, '#ffffff', 9);
}
// 마을에서 머리 위
function drawHeadTitle() {
  const r = titleRank(S);
  if (!r || scene !== 'town' || hero.dead) return;
  const y = hero.y - (S.cos && S.cos.eq.hat ? 20 : 12), str = `[${r.name}] ${S.name}`;
  const w = textW(str, 7);
  drawBadge(Math.round(heroCx() - w / 2 - 11), y + 1, r);
  text(str, heroCx() + 1, y, r.color, 7, 'center');
}
