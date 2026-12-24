// ===================== 맵 중간 이벤트 (v0.48): 떠돌이 상인 · 보물방 · 갈림길 =====================
const EV_MIN_STAGE = 4, FORK_MIN_STAGE = 6, VAULT_TIME = 24;
const evAlone = () => !(Multi.active() && Multi.count() > 0);   // 함께 하는 중엔 맵이 바뀌는 이벤트를 쉬어요
const evG = () => monsterStats(S.stage, false).gold;
let roughNext = false, VLT = null;   // VLT: 보물방에 들어가 있는 동안 원래 맵을 맡아 둬요
// ---------- 자리 잡기 ----------
function evFree(x, m = 30) {
  const L = level; return x > 160 && x < L.w - 190 && [-m, -m / 2, 0, m / 2, m].every(d => solidGroundAt(x + d)) && !L.pits.some(p => x > p[0] - m && x < p[1] + m) && !L.spikes.some(s => x > s.x - m && x < s.x + s.w + m) && !(L.springs || []).some(s => Math.abs(x - s.x - 7) < m + 6) && !(L.zones || []).some(z => x > z.x - m && x < z.x + z.w + m) && !(L.warps || []).some(w => Math.abs(x - w.x) < m + 8) && !(L.drafts || []).some(d => x > d.x - m && x < d.x + d.w + m)
    && !(L.pend || []).some(d => Math.abs(x - d.x) < m + 20) && !L.chests.some(c => c.y > GROUND - 30 && Math.abs(c.x + 6 - x) < m + 8) && !(L.cage && Math.abs(L.cage.x + 13 - x) < m + 40) && !(L.evs || []).some(e => Math.abs(e.x - x) < 200) && !L.plats.some(p => x > p.x - 20 && x < p.x + p.w + 16 && p.y > GROUND - 92);
}
// v0.49.1: 보물방은 한 번 들어가면 8스테이지를 더 깨야 다시 나와요. 오래 못 만나면(25번) 꼭 나와요
const VAULT_GAP = 8, VAULT_SURE = 25;
function vaultChance() { const n = S.vaultN || 0; if (n < VAULT_GAP) return 0; if (n >= VAULT_SURE) return 1; const want = typeof Q_BY !== 'undefined' && Object.keys(qs().act).some(i => Q_BY[i] && /^(vault|sweep)$/.test(Q_BY[i].goal[0])); return want ? 0.35 : 0.15; }
function placeEvents() {   // enterField 끝에서 불러요
  VLT = null; level.evs = []; level.fork = null; level.rough = level.rough || false; closeEv(); if (S.stage < EV_MIN_STAGE && !EN.on) return; const w = level.w;
  if (w <= 1120) return;
  const kinds = []; if (evAlone() && Math.random() < vaultChance()) kinds.push('vault'); else if (Math.random() < (w > 1600 ? 0.4 : 0.25)) kinds.push('shop');
  for (const k of kinds) for (let t = 0; t < 60; t++) { const x = Math.round(w * (0.3 + Math.random() * 0.5)); if (!evFree(x, 34)) continue; level.evs.push(k === 'shop' ? { k, x, ware: evWares() } : { k, x, used: false }); level.deco = level.deco.filter(d => Math.abs(d.x + 5 - x) > 44); break; }
}
function evWares() {
  const g = monsterStats(S.maxStage, false).gold, t = baseTierForStage(S.maxStage), bk = rollBuffKey(), it = (k, n, price, off) => ({ k, n, price: Math.max(10, Math.floor(price)), off }), el = pick(Object.keys(ELEMENT_NAMES));
  const a = [Math.random() < 0.5 ? it('potion', 5, potionPrice(S.maxStage) * 5 * 0.6, 40) : it(bk, 2, potionPrice(S.maxStage) * BUFFS[bk].price * 2 * 0.6, 40), it('box', 1, boxPrice(S.maxStage, true, 0) * 0.7, 30)], b = [];
  if (S.smithFreed) b.push(it('protect', 1, protectPrice(t) * 0.6, 40)); if (S.stage >= SHARD_STAGE) b.push(it('shard', 4, g * 45)); if (S.stage >= 40) b.push(it('crystal', 4, g * 60)); if (S.stage >= 10) b.push(it('awk1', 1, g * 150)); if (S.stage >= 55) b.push(it('awk2', 1, g * 320)); if (S.enchanterFreed) b.push(it(el, 2, g * 38), it('mana', 2, g * 38)); if (b.length < 2) b.push(it('potion', 3, potionPrice(S.maxStage) * 3 * 0.6, 40));
  b.sort(() => Math.random() - 0.5); return a.concat(b.slice(0, 2));
}
// ---------- 말 걸기 ----------
function nearEv() {
  if (scene !== 'field' || hero.dead || !level) return null; const x = heroCx(); if (Math.abs(hero.y + hero.h - GROUND) > 14) return null;
  if (level.vault) return Math.abs(x - level.vault.door) < 20 ? { k: 'exit', x: level.vault.door } : null; if (level.fork && world.cleared && Math.abs(x - level.fork.x) < 20) return { k: 'fork', x: level.fork.x };
  return (level.evs || []).find(e => Math.abs(e.x - x) < 26 && !e.used) || null;
}
function useEv() {
  if (evOpen()) { closeEv(); return true; } const e = nearEv(); if (!e) return false; input.left = input.right = input.attack = input.run = false;
  if (e.k === 'shop') { sfx.talk(); openEvShop(e); } else if (e.k === 'vault') enterVault(e); else if (e.k === 'exit') leaveVault('문으로 나왔어요'); else { roughNext = true; sfx.roar(); shake = 0.3; enterField(Math.min(S.maxStage, S.stage + 1)); } return true;
}
const evOpen = () => !$('ev-modal').classList.contains('hide');
function closeEv() { $('ev-modal').classList.add('hide'); }
let evCur = null, evAt = 0;
function openEvShop(e) { evCur = e; evAt = performance.now(); renderEvShop(); $('ev-modal').classList.remove('hide'); }
function renderEvShop() {
  const e = evCur; if (!e) return; const img = w => (w.k === 'box' ? shopIconImg('box2') || '' : `<img src="${itemDefIconURL(w.k)}" alt="">`), nm = w => (w.k === 'box' ? '수상한 보따리' : `${ITEM_DEFS[w.k].name}${w.n > 1 ? ' ×' + w.n : ''}`), ds = w => (w.k === 'box' ? '뭐가 들었는지는 열어 봐야 알아요 · 희귀 이상 장비 1개' : ITEM_DEFS[w.k].desc.split(' (')[0]);
  $('ev-body').innerHTML = `<p class="hint">"이런 데서 손님을 만나다니! 마을보다 싸게 줄게요. 딱 한 개씩만요."</p><p>가진 골드 <b class="ev-gold">${fmt(S.gold)}G</b></p>${e.ware.map((w, i) => `<div class="shop-row ${w.sold ? 'ev-sold' : ''}"><div class="shop-icon ${w.k === 'box' && isRetro() ? 'i-box2' : 'img'}">${img(w)}</div><div class="shop-info"><b>${nm(w)}</b>${w.off ? ` <em class="ev-off">${w.off}% 할인</em>` : ''}<div>${ds(w)}</div></div><button class="small" data-ev="${i}" ${w.sold || S.gold < w.price ? 'disabled' : ''}>${w.sold ? '팔렸어요' : `구매 · ${fmt(w.price)}G`}</button></div>`).join('')}
    <div class="shop-row"><div class="shop-icon img"><img src="${evTeaURL()}" alt=""></div><div class="shop-info"><b>따뜻한 차 한 잔</b><div>체력을 40% 회복해요</div></div><button class="small" data-evtea="1" ${e.tea ? 'disabled' : ''}>${e.tea ? '잘 마셨어요' : '무료'}</button></div>`;
}
let _tea = null; const evTeaURL = () => _tea || (_tea = evSpr('tea', 28, 28, d => { mring(d, 21, 17, 4, 4, '#c8d4e8'); mring(d, 21, 17, 3, 3, '#f4f8ff'); bpo(d, [[5, 11], [21, 11], [19, 23], [7, 23]], cloth5('#dfe8f8')); mel(d, 13, 11.5, 8, 2.4, cloth5('#a8622e')); mbx(d, 3, 23, 20, 2, cloth5('#c8d4e8')); for (const x of [9, 13, 17]) mli(d, x, 8, x + 1, 3, 1, '#ffffff'); }).toDataURL());
function buyEv(i) {
  const e = evCur, w = e && e.ware[i]; if (!w || w.sold || S.gold < w.price || scene !== 'field') { sfx.error(); return; }
  if (w.k !== 'box' && ITEM_DEFS[w.k].max && (S.items[w.k] || 0) + w.n > ITEM_DEFS[w.k].max) { toast('더 들 수 없어요', '#ffcd75'); sfx.error(); return; }
  S.gold -= w.price; w.sold = true; qEv('wander'); sfx.chest(); if (w.k === 'box') { dropItem(genItem(rollTier(S.stage), rollRarity(2, 2)), e.x, GROUND - 30); toast('보따리에서 장비가 나왔어요!', '#ffe14d'); } else { addItem(w.k, w.n); toast(`${ITEM_DEFS[w.k].name} ×${w.n} 샀어요`, '#a7f070'); } uiDirty = true; saveState(); renderEvShop();
}
$('ev-modal').addEventListener('click', e => { if (performance.now() - evAt < 400) return; const b = e.target.closest('[data-ev]'); if (b) { buyEv(+b.dataset.ev); return; } if (e.target.closest('[data-evtea]') && evCur && !evCur.tea) { evCur.tea = 1; hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.4); sfx.levelup && sfx.levelup(); renderEvShop(); return; } if (e.target === $('ev-modal') || e.target.closest('[data-evclose]')) closeEv(); });
// ---------- 보물방 ----------
const VAULTS = [
  { name: '황금 계단', plats: [[70, 36, 52], [130, 66, 52], [190, 92, 60], [258, 66, 52], [318, 36, 52]], top: [220, 92], ch: [[156, 66], [284, 66], [410, 0]], spikes: [], springs: [] },
  { name: '가시 창고', plats: [[78, 30, 40], [140, 52, 36], [198, 74, 40], [258, 52, 36], [316, 30, 40], [186, 95, 62]], top: [217, 95], ch: [[158, 52], [276, 52], [420, 0]], spikes: [[100, 250]], springs: [] },
  { name: '용수철 금고', plats: [[60, 84, 60], [170, 58, 76], [300, 84, 60], [180, 92, 56]], top: [208, 92], ch: [[90, 84], [330, 84], [430, 0]], spikes: [], springs: [130, 280] },
];
function enterVault(e) {
  e.used = true; S.vaultN = 0; qEv('vault'); const D = pick(VAULTS), w = 470, keep = {}; for (const k of ['mons', 'drops', 'coins', 'projs', 'eprojs', 'hazards', 'pfx', 'rain', 'pillars', 'kills', 'total', 'cleared', 'bossDead', 'hasBoss']) keep[k] = world[k];
  VLT = { level, keep, x: e.x }; for (const k in keep) world[k] = Array.isArray(keep[k]) ? [] : typeof keep[k] === 'number' ? 0 : false;
  const kinds = [Math.random() < 0.45 ? 'gold' : 'iron', Math.random() < 0.16 && S.stage > 10 ? 'mimic' : 'wood', pick(['gem', 'potion', 'iron']), pick(['wood', 'gem', 'potion'])], mk = (x, h, k) => ({ x: Math.round(x - 6), y: GROUND - h - 10, w: 12, h: 10, opened: false, kind: k, hp: 0, shk: 0 }), coins = [], v = evG() * 0.45, C = (x, y) => coins.push({ x, y, v, o: Math.random() * 6 });
  for (const [x, h, pw] of D.plats) for (let i = 0; i < Math.floor(pw / 16); i++) C(x + 9 + i * 16, GROUND - h - 12); for (let i = 0; i < 6; i++) C(370 + i * 14, GROUND - 12 - Math.sin(i / 5 * 3.14) * 26); for (let i = 0; i < 4; i++) C(D.top[0] - 21 + i * 14, GROUND - D.top[1] - 30);
  const cs = [mk(D.top[0], D.top[1], kinds[0]), ...D.ch.map(([x, h], i) => mk(x, h, kinds[i + 1]))]; for (let i = coins.length - 1; i >= 0; i--) if (cs.some(c => Math.abs(c.x + 6 - coins[i].x) < 13 && Math.abs(c.y + 5 - coins[i].y) < 15)) coins.splice(i, 1);
  level = { w, ground: [[0, w]], pits: [], plats: D.plats.map(([x, h, pw]) => ({ x, y: GROUND - h, w: pw })), spikes: D.spikes.map(([x, q]) => ({ x, w: q })), springs: D.springs.map(x => ({ x, t: 0 })), chests: cs, deco: [], spawnPts: [], endZone: w, portalX: 1e9, zones: [], back: [], pend: [], warps: [], drafts: [], items: [], evs: [], grav: 1, ev: null, ri: VLT.level.ri, st: VLT.level.st, vault: { t: VAULT_TIME, name: D.name, door: 28, coins, got: 0, n: coins.length, end: 0 } };
  moveHeroTo(28); sfx.warp(); setTimeout(() => sfx.holy(), 250); flashT = 0.4; banner = { text: `보물방 · ${D.name}`, sub: `${VAULT_TIME}초 동안 마음껏 챙기세요!`, life: 1.8, max: 1.8, color: '#ffe14d' }; uiDirty = true;
}
function moveHeroTo(x) { hero.x = x - hero.w / 2; hero.y = GROUND - hero.h; hero.vy = 0; hero.kx = 0; hero.onGround = true; hero.plat = null; hero.safeX = hero.x; hero.dash = null; hero.roll = null; hero.autoHop = null; hero.inv = Math.max(hero.inv, 0.8); if (ally) { ally.x = hero.x - 6; ally.y = GROUND - (ally.h || hero.h); ally.vy = 0; ally.plat = null; ally.onGround = true; } }
function leaveVault(why) {
  if (!VLT || !level.vault) return; const V = level.vault, x = VLT.x, got = V.got; collectLeftovers(); level = VLT.level; for (const k in VLT.keep) world[k] = VLT.keep[k]; VLT = null; moveHeroTo(x); sfx.portal(); flashT = 0.3; toast(`${why} · 금화 ${got}/${V.n}개`, '#ffe14d'); uiDirty = true; saveState();
}
function updateEvents(dt) {
  if (scene !== 'field' || !level) { if (evOpen()) closeEv(); return; }
  if (evOpen()) { hero.inv = Math.max(hero.inv, 0.2); if (!evCur || Math.abs(evCur.x - heroCx()) > 60) closeEv(); }
  const V = level.vault; if (!V || hero.dead) return; V.t -= dt;
  for (const c of V.coins) if (!c.got && Math.abs(c.x - heroCx()) < 13 && Math.abs(c.y - (hero.y + 14)) < 19) { c.got = 1; V.got++; S.gold += c.v; (sfx.coin || sfx.hit)(); if (!gfx.low) for (let i = 0; i < 3; i++) parts.push({ x: c.x, y: c.y, vx: rand(-30, 30), vy: rand(-50, -10), g: 90, life: 0.4, max: 0.4, color: '#ffe14d', size: 1 }); uiDirty = true; }
  if (!V.end && V.got === V.n && level.chests.every(c => c.opened)) { V.end = 1; qEv('sweep'); V.t = Math.min(V.t, 2.6); const k = S.stage >= SHARD_STAGE ? 'shard' : 'potion'; addItem(k, 3); sfx.fanfare(); banner = { text: '싹쓸이!', sub: `보너스 ${ITEM_DEFS[k].name} ×3`, life: 2, max: 2, color: '#ffe14d' }; }
  if (V.t <= 0) leaveVault(V.end ? '보물방을 싹 비웠어요' : '문이 닫혀요! 밖으로 나왔어요');
}
// ---------- 갈림길 ----------
function evOnClear() {   // 필드를 깼을 때
  if (scene !== 'field' || level.vault) return; S.vaultN = (S.vaultN || 0) + 1; if (level.rough) { qEv('rough'); const x = heroCx(); dropItem(genItem(rollTier(S.stage), rollRarity(3, 2)), x, hero.y); dropMat(S.stage >= 40 ? 'crystal' : S.stage >= SHARD_STAGE ? 'shard' : 'potion', x, hero.y, randi(2, 4)); if (S.stage >= 10 && Math.random() < 0.12) dropMat(S.stage >= 55 ? 'awk2' : 'awk1', x, hero.y, 1); log('<b style="color:#ff8a7a">험한 길</b>을 돌파했어요! 보상을 받았어요', 'great'); toast('험한 길 돌파! 보상이 떨어졌어요', '#ff9f5a'); }
  if (EN.on || !evAlone() || S.stage < FORK_MIN_STAGE || isBossStage(S.stage) || S.stage + 1 > Math.min(S.maxStage, 100) || isBossStage(S.stage + 1) || Math.random() > 0.5) return; const x = level.portalX - 78; if (level.pits.some(p => x > p[0] - 24 && x < p[1] + 24) || level.spikes.some(s => x > s.x - 24 && x < s.x + s.w + 24)) return; level.fork = { x }; level.deco = level.deco.filter(d => Math.abs(d.x + 5 - x) > 34);
}
function roughMon(m) { m.maxHp *= 1.6; m.hp = m.maxHp; m.atk *= 1.25; m.gold *= 2; m.rough = true; }
const roughLuck = () => (level && level.rough ? 1 : 0);
// ---------- 그림 ----------
const _evS = new Map();
const evSpr = (k, w, h, fn) => { if (!_evS.has(k)) { const d = new Dots(w, h); d.at = (x, y, c) => d.put(Math.floor(x), Math.floor(y), c); d.box = d.box2 = (x, y, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) d.at(x + i, y + j, c); }; fn(d); d.outline(); _evS.set(k, d.canvas()); } return _evS.get(k); };
NPC_LOOK.wander = { hair: '#5a4a8a', skin: '#e8b890', eye: '#3a2a5a', top: '#3f8a7a', pants: '#5a4030', boots: '#3a2a22', hs: 1 };
const cartSpr = () => evSpr('cart', 78, 70, d => { for (const x of [18, 58]) { mel(d, x, 59, 9, 9, cloth5('#8a5a34')); mel(d, x, 59, 6, 6, cloth5('#3a2a24')); for (let i = 0; i < 4; i++) mli(d, x - Math.cos(i * 0.785) * 7, 59 - Math.sin(i * 0.785) * 7, x + Math.cos(i * 0.785) * 7, 59 + Math.sin(i * 0.785) * 7, 2, cloth5('#a87a4a')); mel(d, x, 59, 2.4, 2.4, cloth5('#ffd23f')); } mbx(d, 6, 38, 66, 17, cloth5('#a8703a')); for (let y = 42; y < 55; y += 5) d.box(6, y, 66, 1, '#6a4020'); mbx(d, 5, 36, 68, 3, cloth5('#d8a050')); for (const x of [8, 68]) mbx(d, x, 14, 3, 24, cloth5('#8a5a34')); for (let x = 2; x < 76; x++) { const s = Math.floor((x - 2) / 9) % 2, c = cloth5(s ? '#f4ecd8' : '#8a4ac0'), y0 = 5 + Math.pow((x - 39) / 37, 2) * 8; for (let y = y0; y < 19 + ((x - 2) % 9 > 1 && (x - 2) % 9 < 7 ? 3 : 0); y++) d.at(x, y, y < y0 + 2 ? c.w : y < 14 ? c.m : c.M); } for (const [x, c] of [[14, '#e8384a'], [22, '#3a98f0'], [30, '#2ec86a']]) { mbx(d, x, 28, 5, 8, cloth5(c)); d.box(x + 1, 25, 3, 3, '#e8d8b8'); } mel(d, 45, 31, 6, 6, cloth5('#c89a4a')); d.box(43, 24, 4, 3, '#8a5a34'); mbx(d, 55, 27, 11, 9, cloth5('#8a3ac8')); d.box(59, 27, 3, 9, '#ffd23f'); });
const vaultDoorSpr = open => evSpr('vdoor' + open, 64, 62, d => { bpo(d, [[2, 61], [5, 34], [14, 14], [30, 4], [46, 9], [58, 28], [62, 61]], cloth5('#7a7488')); for (const [x, y, w, h] of [[8, 40, 8, 2], [48, 30, 7, 2], [12, 24, 7, 2], [50, 48, 8, 2]]) d.box(x, y, w, h, '#4a4658'); for (let y = 18; y < 61; y++) { const k = y < 34 ? Math.sqrt(1 - ((34 - y) / 16.5) ** 2) * 17 : 17; for (let x = -k; x < k; x++) d.at(32 + x, y, Math.abs(x) > k - 3 || y < 21 ? (x < 0 ? '#ffe28a' : '#e0a030') : open ? '#1c1228' : x < -5 ? '#b87a3a' : x < 6 ? '#9a6230' : '#7a4a24'); } if (!open) { for (const y of [30, 46]) d.box(18, y, 28, 3, '#5a6478'); d.box(31, 21, 1, 40, '#4a2c18'); mel(d, 32, 40, 5, 5, cloth5('#ffd23f')); d.box(31, 38, 2, 5, HD_INK); } for (const [x, c] of [[8, '#6ab84a'], [54, '#5aa83a'], [40, '#7ac84a']]) mel(d, x, x === 40 ? 8 : 58, 6, 4, cloth5(c)); });
function evPrompt(x, y, s, on) { text((on ? (isTouchUi() ? '대화 ▸ ' : `[${K('talk')[0] || 'E'}] `) : '') + s, Math.round(x), Math.round(y), on ? '#ffe14d' : '#ffffff', 8, 'center'); }
function drawEvents() {
  if (scene !== 'field' || !level) return; const nr = nearEv(); ctx.imageSmoothingEnabled = false;
  if (level.vault) { const V = level.vault, x = V.door; ctx.drawImage(vaultDoorSpr(1), x - 32, GROUND - 61); ctx.globalAlpha = 0.35 + Math.sin(T * 3) * 0.1; _pxR('#8ad0ff', x - 12, GROUND - 38, 24, 38); ctx.globalAlpha = 1; evPrompt(x, GROUND - 74, '나가기', nr && nr.k === 'exit'); for (const c of V.coins) { if (c.got) continue; const s = Math.abs(Math.cos(T * 4 + c.o)), y = c.y + Math.sin(T * 3 + c.o) * 1.5, w = Math.max(1, Math.round(s * 7)); _pxR('#6a4410', c.x - w / 2 - 1, y - 5, w + 2, 10); _pxR('#ffc93c', c.x - w / 2, y - 4, w, 8); _pxR('#fff0a0', c.x - w / 2, y - 4, Math.max(1, w * 0.35), 8); } return; }
  for (const e of level.evs || []) { if (e.x < cam - 70 || e.x > cam + W + 70) continue; const on = nr === e;
    if (e.k === 'shop') { shadow(e.x, 66, GROUND); ctx.drawImage(cartSpr(), e.x - 46, GROUND - 68); const im = npcHD('wander'), z = 1; ctx.save(); ctx.translate(e.x + 27, GROUND); if (heroCx() < e.x + 27) ctx.scale(-1, 1); ctx.drawImage(im, -HD_X * z, -(HD_Y + 30) * z); ctx.restore(); const lx = e.x - 40, ly = GROUND - 47; if (!gfx.low) { ctx.globalAlpha = 0.2 + Math.sin(T * 5) * 0.04; cDisc(lx, ly, 15, 15, '#ffd86b'); ctx.globalAlpha = 1; } _pxR('#241c2c', lx - 3, ly - 4, 6, 8); _pxR('#ffe08a', lx - 2, ly - 3, 4, 6); evPrompt(e.x, GROUND - 82, '떠돌이 상인', on); }
    else { shadow(e.x, 54, GROUND); if (!e.used && !gfx.low) { ctx.globalAlpha = 0.13 + Math.sin(T * 2.4) * 0.05; cDisc(e.x, GROUND - 26, 42, 36, '#ffd84a'); ctx.globalAlpha = 1; } ctx.drawImage(vaultDoorSpr(e.used ? 1 : 0), e.x - 32, GROUND - 61); if (!e.used) { for (let i = 0; i < 4; i++) { const c = T * 0.7 + i / 4, q = c % 1; twinkle(ctx, e.x + (_h1(Math.floor(c) * 5 + i) - 0.5) * 44, GROUND - 10 - _h1(Math.floor(c) + i * 7) * 46, q, i % 2 ? '#ffe88a' : '#ffffff'); } evPrompt(e.x, GROUND - 76, '보물방', on); } } }
  if (level.fork && world.cleared) { const x = level.fork.x; drawPortal(x, true); for (let i = 0; i < 8; i++) { const u = (T * 1.2 + _h1(i)) % 1; ctx.globalAlpha = 1 - u; _pxR(i % 2 ? '#ff7a1c' : '#ffc83a', x + (_h1(i * 3) - 0.5) * 34, GROUND - u * 44, 2, 3); } ctx.globalAlpha = 1; evPrompt(x, GROUND - 68, '험한 길', nr && nr.k === 'fork'); if (nr && nr.k === 'fork') text('적이 강해지고 보상은 두 배!', x, GROUND - 58, '#ffb0a0', 7, 'center'); }
}
function drawVaultBack() {   // 지형보다 먼저: 금고 벽
  const x0 = cam; _pxR('#2a2038', x0, 0, W, GROUND + 8); _pxR('#8a6420', x0, GROUND - 1, W, 8); for (let j = 0; j < 13; j++) for (let i = -1; i < 17; i++) { const bx = Math.floor(x0 / 24) * 24 + i * 24 + (j % 2) * 12, h = _h1(Math.floor(bx / 12) * 3 + j * 17); _pxR(h > 0.8 ? '#4a3a5c' : h > 0.4 ? '#3c2f4e' : '#342846', bx + 1, j * 12 + 1, 22, 10); _pxR('#54446a', bx + 1, j * 12 + 1, 22, 1); }
  for (let x = 90; x < level.w; x += 120) { if (x < x0 - 30 || x > x0 + W + 30) continue; _pxR('#241c2c', x - 1, 38, 3, 9); _pxR('#a87a4a', x - 2, 46, 5, 5); const f = Math.floor(T * 9 + x); for (let i = 0; i < 3; i++) _pxR(['#ff7a1c', '#ffc83a', '#fff0a0'][i], x - 3 + i, 38 - (f % 2) - i, 7 - i * 2, 8 - i * 2); if (!gfx.low) { ctx.globalAlpha = 0.13; cDisc(x, 40, 34, 34, '#ffb84a'); ctx.globalAlpha = 1; } }
  for (let i = 0; i < 11; i++) { const x = 60 + i * 41 + _h1(i) * 14, r = 14 + _h1(i + 4) * 13; if (x < x0 - 40 || x > x0 + W + 40) continue; for (let y = 0; y < r * 0.7; y++) { const w = r * (1 - (y / (r * 0.75)) ** 1.6) + 2; _pxR(y < 2 ? '#6a4a18' : '#8a6420', x - w, GROUND - y - 1, w * 2, 1); } for (let k = 0; k < 9; k++) { const q = _h1(i * 9 + k); _pxR(q > 0.5 ? '#c8962e' : '#a87a24', x + (q - 0.5) * r * 1.5, GROUND - 2 - _h1(k + i * 5) * r * 0.45, 3, 1); } if (Math.sin(T * 2 + i * 3) > 0.8) _pxR('#fff0a0', x + (_h1(i) - 0.5) * r, GROUND - r * 0.4, 2, 2); }
}
function drawRoughTint() { if (scene !== 'field' || !level) return; if (level.rough) { ctx.globalAlpha = 0.1 + Math.sin(T * 1.6) * 0.03; _pxR('#ff3a1c', 0, 0, W, H); ctx.globalAlpha = 1; for (let i = 0; i < (gfx.low ? 5 : 14); i++) { const u = (T * 0.35 + _h1(i)) % 1; ctx.globalAlpha = (1 - u) * 0.8; _pxR(i % 2 ? '#ff7a1c' : '#ffc83a', (_h1(i * 7) * W + Math.sin(T + i) * 12), GROUND - u * GROUND, 2, 2); } ctx.globalAlpha = 1; } if (isRetro() && level.vault) text(`보물방 ${Math.ceil(level.vault.t)}초 · 금화 ${level.vault.got}/${level.vault.n}`, W / 2, 38, '#ffe14d', 9, 'center'); else if (isRetro() && level.rough) text('험한 길', W / 2, 38, '#ff8a7a', 8, 'center'); }
