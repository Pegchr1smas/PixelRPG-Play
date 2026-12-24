// =====================================================================
//  game.js — 픽셀 RPG v0.7
//  조작, 맵(지형), 전투, 드롭, 합성, 강화, 상점, 사운드, 화면(UI)
// =====================================================================
'use strict';

// ===================== 유틸 =====================
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) { if (n < 1000 && n > -1000) return '' + n; const a = Math.abs(n), s = '' + (a % 1000); return (n < 0 ? '-' : '') + Math.floor(a / 1000) + ',' + '000'.slice(s.length) + s; }
  if (LANG === 'en') { for (const [v, u] of [[1e15, 'Q'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M']]) if (n >= v) return (n / v).toFixed(1) + u + '\u2009'; if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K\u2009'; }
  if (n < 1e8) return (n / 1e4).toFixed(1) + '만';
  if (n < 1e12) return (n / 1e8).toFixed(1) + '억';
  return (n / 1e12).toFixed(1) + '조';
}
const fmtStat = (k, v) => (STATS[k].pct ? v.toFixed(1) + '%' : fmt(v));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const pct = v => (v * 100 >= 10 ? (v * 100).toFixed(1) : (v * 100).toFixed(2)) + '%';

// ===================== 저장 =====================
const SAVE_KEY = 'pixel-rpg-save-v2';
const IS_PC = !!window.prpgPC;   // v0.50: PC용 실행 파일로 켰는지
function newState() {
  return {
    name: '', cls: 'sword', lv: 1, xp: 0, lastPlayed: 0, shakeOn: true, auto: { on: false, advance: false },
    gold: 0, stage: 1, maxStage: 1, hard: false, hardClr: {},
    inv: [], invCap: INV_START,
    eq: { weapon: null, helmet: null, armor: null, gloves: null, boots: null, ring: null },
    nextId: 1,
    autoSell: [false, false, false, false, false],
    kills: 0, bestEnh: 0, synths: 0,
    items: { potion: 3, protect: 0, anvil: 0, crystal: 0, shard: 0, awk1: 0, awk2: 0, divine: 0, secret: 0, fire: 0, poison: 0, bolt: 0, ice: 0, mana: 0 },
    transUnlocked: false, secretSeen: false, trueEnding: false,
    skillLv: { smash: 0, wave: 0, spin: 0, heal: 0 }, dmgFull: false, dpsOn: false, moveSet: 0, fx: { lvl: 3, critText: true, critFlash: true, critSound: true, size: 1, calm: true }, autoSellTier: -1, autoSellKeep: true, boxDay: '', daily: { last: '', day: 0, total: 0 }, mailGot: {},
    paladinFreed: false, ally: { lv: 1 }, tower: { best: 0, runs: 0, shards: 0, cos: {} },
    look: defaultLook(), ach: {}, tut: { step: 0, done: false, tips: {} }, stat: { crits: 0, ults: 0, boss: 0, dodges: 0, potions: 0, coop: 0, bestR: 0, bestT: 0, playT: 0, deaths: 0, bestHit: 0 },
    endless: { best: 0, runs: 0, got: {} }, dummyKills: 0, gems: 0, gemUp: { pslot: 0, auto: 0, bag: 0 }, cos: { own: {}, eq: { hat: null, aura: null, spark: null }, shards: 0 }, boostUntil: 0, hideTitle: false, gemInit: true, farm: 1, passive: { own: {}, slots: [null, null, null, null, null] }, storyFlags: {}, codex: { mon: {}, gear: {}, got: {} }, buff: {}, autoUp: { dmg: 0, spd: 0 }, autoCfg: { potAt: 40, buff: false },
    autoSynth: { on: true, max: 2 }, enchanterFreed: false,
    smithFreed: false, trainerFreed: false, museumFreed: false,   // v0.39 온보딩: 신규는 구출해야 열려요
    xmasGift: false,   // v0.39 크리스마스 선물 수령 여부
    codesUsed: {},   // v0.39 사용한 쿠폰 코드
    trainAtk: 0, trainHp: 0,
    bgm: true, sfx: true, bgmVol: 60, sfxVol: 70,
    devUnlocked: false, dev: { god: false, onehit: false, nocd: false, anywhere: false, skills: false },
  };
}
// 저장 데이터를 최신 형식으로 맞추기 (예전 버전 저장도 불러올 수 있게)
function parseState(obj) {
  {
    const s = Object.assign(newState(), obj), D0 = newState();
    for (const k in D0) if (D0[k] !== null && s[k] == null || typeof D0[k] === 'number' && !Number.isFinite(s[k])) s[k] = D0[k];   // v0.49.1: 빠지거나 깨진 값은 기본값으로
    if (!obj.tut) s.tut = { step: 0, done: true, tips: { smith: 1, boss: 1, auto: 1, ult: 1, spike: 1 } };   // 예전 세이브는 튜토리얼 생략
    if (!('smithFreed' in obj)) { s.smithFreed = s.trainerFreed = s.museumFreed = true; }   // v0.39 이전 세이브는 모든 NPC 해금 유지 (구출 대상 아님)
    s.tut.tips = s.tut.tips || {};
    if (IS_PC) s.devUnlocked = false;
    s.auto = Object.assign(newState().auto, s.auto);
    s.eq = Object.assign(newState().eq, s.eq);
    s.dev = Object.assign(newState().dev, s.dev);
    s.items = Object.assign(newState().items, s.items);
    if (s.potions != null) { s.items.potion = s.potions; delete s.potions; }      // v0.4 이전 저장 데이터
    if (s.protects != null) { s.items.protect = s.protects; delete s.protects; }
    s.autoSynth = Object.assign(newState().autoSynth, s.autoSynth);
    s.look = Object.assign(defaultLook(), s.look);
    s.ach = s.ach || {};
    s.skillLv = Object.assign(newState().skillLv, s.skillLv);
    s.ally = Object.assign({ lv: 1 }, s.ally);
    s.tower = Object.assign(newState().tower, s.tower);
    s.stat = Object.assign(newState().stat, s.stat);
    s.storyFlags = Object.assign({}, s.storyFlags);
    s.buff = Object.assign({}, s.buff);
    if (typeof gemInit === 'function') gemInit(s, obj);
    if (typeof endlessInit === 'function') endlessInit(s); else s.endless = Object.assign({ best: 0, runs: 0, got: {} }, s.endless);
    s.passive = Object.assign({ own: {}, slots: [] }, s.passive); s.passive.slots = (s.passive.slots || []).concat([null, null, null, null, null]).slice(0, 5);
    // 도감 정리 (실패해도 세이브는 절대 숨기지 않아요)
    try { if (typeof codexMigrate === 'function') { if (!obj.codex) codexMigrate(s, true); else codexInit(s); } else if (!obj.codex) s.codex = null; } catch (e) { console.warn('codex', e); }
    s.autoUp = Object.assign({ dmg: 0, spd: 0 }, s.autoUp);
    s.autoCfg = Object.assign({ potAt: 40, buff: false }, s.autoCfg);
    s.fx = Object.assign(newState().fx, s.fx);
    s.autoSell = (s.autoSell || []).concat([false, false, false, false, false]).slice(0, 5);
    if (!obj.storyFlags) { if (s.maxStage > 40) s.storyFlags.mid40 = true; if (s.maxStage > 80) s.storyFlags.mid80 = true; }   // v0.19 이전 캐릭터: 지난 장면은 건너뛰어요
    for (const it of s.inv.concat(Object.values(s.eq))) if (it) { s.stat.bestR = Math.max(s.stat.bestR, it.rarity); s.stat.bestT = Math.max(s.stat.bestT, it.tier); }
    // v0.2 저장 데이터: 무기 종류가 없으면 검으로
    for (const it of s.inv.concat(Object.values(s.eq))) if (it && it.slot === 'weapon' && !it.wtype) it.wtype = 'sword';
    if (!obj.cls) s.cls = (s.eq.weapon && s.eq.weapon.wtype) || 'sword';   // v0.5 이전: 들고 있던 무기로 클래스 결정
    return s;
  }
}
// ---------- 세이브 슬롯 ----------
const slotKey = i => 'pixel-rpg-slot-' + i;
let currentSlot = null;
function readSlot(i) {
  const load = raw => { const o = JSON.parse(raw); if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('bad'); return parseState(o); };
  let raw = null; try { raw = localStorage.getItem(slotKey(i)); } catch (e) { return null; }
  if (raw == null) return null;
  try { return load(raw); } catch (e) { console.warn('save', e); }
  try { return load(localStorage.getItem(slotKey(i) + '-bak')); } catch (e) { return null; }   // v0.49.1: 저장이 깨졌으면 예비 저장으로
}
let bakT = 0;
function backupSlot() { if (currentSlot == null || TR) return; bakT = Date.now(); try { localStorage.setItem(slotKey(currentSlot) + '-bak', localStorage.getItem(slotKey(currentSlot))); } catch (e) { /* 무시 */ } }
function migrateOldSave() {
  try {
    const old = localStorage.getItem(SAVE_KEY);
    if (old && !localStorage.getItem(slotKey(1))) { localStorage.setItem(slotKey(1), old); localStorage.removeItem(SAVE_KEY); }
  } catch (e) { /* 저장소를 못 쓰면 무시 */ }
}
const encodeSave = st => 'PRPG1:' + btoa(unescape(encodeURIComponent(JSON.stringify(st))));
function decodeSave(code) {
  code = (code || '').trim().replace(/\s+/g, '');
  if (!code.startsWith('PRPG1:')) throw new Error('bad');
  const obj = JSON.parse(decodeURIComponent(escape(atob(code.slice(6)))));
  if (!obj || !obj.eq || !Array.isArray(obj.inv)) throw new Error('bad');
  return parseState(obj);
}
let resetting = false;
let TR = null, ally = null, allyHitting = false, storyOn = false;   // v0.14: 차원의 탑 진행 상태, 성기사 동료
function saveState() {
  if (resetting || currentSlot == null) return;
  S.lastPlayed = Date.now();
  const data = TR ? Object.assign({}, S, TR.backup, { items: Object.assign({}, S.items, { potion: TR.backup.potion }), auto: Object.assign({}, S.auto, { on: TR.backup.autoOn }) })
    : typeof DUEL !== 'undefined' && DUEL.on && DUEL.bak ? Object.assign({}, S, { eq: DUEL.bak.eq }) : S;   // v0.26.1: 실력전 기본 장비는 저장하지 않아요
  try { localStorage.setItem(slotKey(currentSlot), JSON.stringify(data)); } catch (e) { /* 저장 실패는 무시 */ }
  if (Date.now() - bakT > 300000) backupSlot();   // v0.49.1: 5분마다 예비 저장
  scheduleBackup(data);   // v0.38: 서버에도 백업 (서버 접속 플레이일 때)
}
// v0.38: 서버 세이브 백업 (이름 기준) — origin이 달라도 세이브가 사라지지 않게
let _bkLast = 0, _bkTimer = null, _bkData = null;
function sendBackup() {
  _bkLast = Date.now(); _bkTimer = null;
  const data = _bkData; _bkData = null;
  if (!data || !data.name) return;
  try {
    const meta = { name: data.name, cls: data.cls, lv: data.lv, maxStage: Math.min(100, data.maxStage || 1), gold: data.gold || 0, endlessBest: (data.endless && data.endless.best) || 0 };
    fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: data.name, slot: currentSlot, code: encodeSave(data), meta }) }).catch(() => {});
  } catch (e) { /* 무시 */ }
}
function scheduleBackup(data) {
  if (typeof onServerMode !== 'function' || !onServerMode() || currentSlot == null || !data || !data.name) return;
  _bkData = data;
  const now = Date.now();
  if (now - _bkLast > 20000) { sendBackup(); }
  else if (!_bkTimer) { _bkTimer = setTimeout(sendBackup, 20000); }
}

// ===================== 사운드 (효과음 + 배경음, 전부 코드로 만든 소리) =====================
const Sound = (() => {
  let ac = null, sfxGain = null, bgmGain = null, noiseBuf = null;
  let track = null, step = 0, nextT = 0, lastCoin = 0;

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
    sfxGain = ac.createGain(); sfxGain.connect(master);
    bgmGain = ac.createGain(); bgmGain.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol();
    setInterval(schedule, 25);
  }
  function applyVol() {
    if (!ac) return;
    sfxGain.gain.value = S.sfx ? 0.5 * S.sfxVol / 100 : 0;
    bgmGain.gain.value = S.bgm ? 0.16 * S.bgmVol / 100 : 0;
  }
  function tone(freq, dur, type = 'square', vol = 0.3, slide = 0, delay = 0) {
    if (!ac || !S.sfx) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.3, freq = 2000, delay = 0) {
    if (!ac || !S.sfx) return;
    const t = ac.currentTime + delay;
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + dur + 0.02);
  }
  const arp = (notes, gap, type = 'square', vol = 0.16, dur = 0.12) => notes.forEach((f, i) => tone(f, dur, type, vol, 0, i * gap));
  const sfx = {
    swing() { noise(0.07, 0.22, 3500); },
    bow() { tone(600, 0.08, 'triangle', 0.15, 0.5); noise(0.05, 0.15, 5000); },
    magic() { tone(660, 0.1, 'sine', 0.14, 1.8); tone(990, 0.08, 'triangle', 0.08, 1.2, 0.03); },
    hit() { tone(220, 0.07, 'square', 0.18, 0.5); noise(0.05, 0.18, 1200); },
    crit() { tone(520, 0.1, 'square', 0.2, 0.4); noise(0.09, 0.28, 1800); },
    crit2() { tone(1400, 0.12, 'square', 0.16, 0.6); tone(2100, 0.18, 'triangle', 0.14, 0.8, 0.02); noise(0.12, 0.32, 3000); },
    hitW(t) {
      if (t === 'axe') { tone(110, 0.12, 'sawtooth', 0.22, 0.4); noise(0.1, 0.32, 500); }
      else if (t === 'dagger') { tone(520, 0.05, 'square', 0.14, 0.6); noise(0.04, 0.18, 4500); }
      else if (t === 'spear') { tone(260, 0.08, 'triangle', 0.22, 0.5); noise(0.06, 0.22, 2000); }
      else if (t === 'bow') { tone(700, 0.05, 'triangle', 0.16, 0.5); noise(0.05, 0.2, 3200); }
      else if (t === 'staff') { tone(880, 0.09, 'sine', 0.16, 1.6); tone(440, 0.12, 'triangle', 0.1, 0.5); noise(0.06, 0.12, 6000); }
      else { tone(320, 0.07, 'square', 0.17, 0.5); noise(0.06, 0.22, 2600); }
    },
    ult() { tone(80, 1.2, 'sawtooth', 0.25, 4); arp([523, 659, 784, 1047, 1319, 1568, 2093, 2637], 0.08, 'triangle', 0.2, 0.4); noise(1.0, 0.3, 2500, 0.3); },
    kill() { tone(380, 0.16, 'square', 0.16, 0.3); },
    coin() { if (!ac || ac.currentTime - lastCoin < 0.05) return; lastCoin = ac.currentTime; tone(988, 0.05, 'square', 0.1); tone(1319, 0.1, 'square', 0.1, 0, 0.05); },
    drop(r) { if (r >= 2) arp([1047, 1319, 1568].slice(0, r - 1).concat(r >= 3 ? [2093] : []), 0.06, 'triangle', 0.18, 0.2); },
    pickup(r) { arp([523, 659, 784, 1047, 1319].slice(0, Math.min(5, r + 2)), 0.06); if (r >= 3) tone(1568, 0.45, 'triangle', 0.2, 0, 0.35); },
    jump() { tone(280, 0.1, 'square', 0.1, 2); },
    levelup() { arp([523, 659, 784, 1047, 784, 1047, 1319], 0.07, 'square', 0.16, 0.14); },
    dodge() { noise(0.15, 0.2, 1500); tone(400, 0.12, 'triangle', 0.1, 0.5); },
    myth() { arp([523, 659, 784, 1047, 1319, 1568, 2093], 0.07, 'triangle', 0.2, 0.3); tone(2093, 0.9, 'sine', 0.2, 0, 0.5); },
    awaken() { arp([262, 330, 392, 523, 659, 784, 1047, 1319], 0.06, 'square', 0.16, 0.2); noise(0.6, 0.2, 3000, 0.3); },
    hurt() { tone(170, 0.2, 'sawtooth', 0.22, 0.5); },
    fall() { tone(500, 0.5, 'square', 0.18, 0.2); },
    skill() { tone(180, 0.25, 'sawtooth', 0.18, 3); noise(0.2, 0.2, 900); },
    special() { tone(120, 0.5, 'sawtooth', 0.22, 6); noise(0.4, 0.3, 600); arp([784, 1047, 1568], 0.06, 'triangle', 0.15, 0.2); },
    thunder() { noise(0.5, 0.45, 400); tone(80, 0.4, 'sawtooth', 0.25, 0.5); },
    gust() { noise(1.1, 0.16, 700); noise(0.9, 0.1, 1500, 0.3); },
    heal() { arp([523, 659, 784, 1047], 0.08, 'triangle', 0.2, 0.15); },
    chest() { arp([392, 523, 659, 784, 1047], 0.05, 'square', 0.14, 0.12); },
    talk() { arp([660, 880], 0.07, 'square', 0.12, 0.08); },
    hammer() { tone(180 + Math.random() * 60, 0.05, 'square', 0.14, 0.6); noise(0.05, 0.2, 2600); tone(900 + Math.random() * 300, 0.06, 'triangle', 0.08, 0.7); },
    chain() { for (let i = 0; i < 3; i++) tone(1500 + Math.random() * 900, 0.05, 'square', 0.05, 0.8, i * 0.035); noise(0.07, 0.12, 4200); },
    slam() { tone(70, 0.4, 'sine', 0.4, 0.4); noise(0.28, 0.35, 500); }, rumble() { noise(0.8, 0.22, 180); tone(48, 0.8, 'sawtooth', 0.12, 1.3); },
    shatter() { noise(0.3, 0.32, 3200); for (let i = 0; i < 5; i++) tone(700 + Math.random() * 1500, 0.12, 'triangle', 0.08, 0.6, i * 0.04); }, splat() { tone(240, 0.16, 'sine', 0.25, 0.35); noise(0.12, 0.18, 900); },
    roar() { tone(110, 0.6, 'sawtooth', 0.2, 0.55); tone(82, 0.7, 'square', 0.12, 0.6); noise(0.5, 0.2, 700); }, wind() { noise(0.9, 0.16, 1400); noise(0.5, 0.1, 2600); },
    warp() { tone(220, 0.7, 'sine', 0.18, 3.2); tone(330, 0.6, 'triangle', 0.09, 2.4, 0.08); }, eerie() { tone(196, 0.9, 'sine', 0.14, 0.92); tone(207, 0.9, 'sine', 0.12, 0.94); }, holy() { arp([523, 659, 784, 1047], 0.09); },
    enhOk() { arp([523, 659, 784, 1047, 1319], 0.06); },
    enhFail() { tone(300, 0.15, 'square', 0.2, 0.5); tone(200, 0.3, 'square', 0.2, 0.5, 0.15); },
    anvil() { tone(1800, 0.08, 'square', 0.14, 0.7); noise(0.06, 0.25, 4000); },
    clear() { arp([523, 659, 784, 659, 784, 1047], 0.1, 'square', 0.16, 0.14); },
    portal() { tone(200, 0.5, 'sine', 0.25, 4); },
    buy() { tone(784, 0.08, 'square', 0.14); tone(1175, 0.15, 'square', 0.14, 0, 0.08); },
    error() { tone(150, 0.15, 'square', 0.18); },
    die() { arp([392, 330, 262, 196], 0.18, 'square', 0.18, 0.25); },
    boss() { tone(110, 0.8, 'sawtooth', 0.25, 0.5); noise(0.6, 0.2, 300); },
    bossIntro() { tone(55, 1.4, 'sawtooth', 0.22, 2); noise(1.2, 0.18, 200); arp([220, 262, 330, 392, 440], 0.16, 'square', 0.12, 0.6); },
    fanfare() { arp([523, 659, 784, 1047], 0.1, 'square', 0.18, 0.25); arp([784, 988, 1175, 1568], 0.12, 'triangle', 0.16, 0.9); },
    synth() { arp([392, 523, 659, 784, 1047, 1319], 0.05, 'triangle', 0.18, 0.18); },
  };

  // 배경음: 8분음표 32개 = 4마디. 숫자는 음 높이(MIDI), null은 쉼표
  const TRACKS = {
    town: {
      bpm: 96, drum: false,
      lead: [65, null, 69, 72, 70, 69, 67, null, 65, 67, 69, null, 67, null, null, null,
             62, null, 65, 69, 67, 65, 64, null, 65, null, 60, null, 65, null, null, null],
      bass: [41, 38, 34, 36],
    },
    field: {
      bpm: 132, drum: true,
      lead: [72, null, 76, 79, 77, 76, 74, null, 72, null, 74, 76, 74, 72, 71, null,
             69, null, 72, 76, 74, 72, 71, 72, 74, null, 71, 67, 69, 71, 72, null],
      bass: [36, 33, 29, 31],
    },
    final: {
      bpm: 168, drum: true, wave: 'sawtooth', style: 'heavy',
      lead: [64, 67, 71, 74, 72, 71, 67, 64, 65, 68, 72, 75, 74, 72, 68, 65,
             64, 67, 71, 76, 74, 72, 71, 68, 69, 71, 72, 74, 76, 75, 76, null],
      bass: [28, 29, 28, 27],
    },
    story: {
      bpm: 76, drum: false, wave: 'triangle',
      lead: [72, null, 76, 79, 77, null, 76, 74, 72, null, 74, null, 71, null, null, null,
             69, null, 72, 76, 74, null, 72, 71, 72, null, 67, null, 72, null, null, null],
      bass: [48, 45, 41, 43],
    },
    ending: {
      bpm: 104, drum: true, wave: 'triangle', style: 'soft',
      lead: [67, 72, 76, 79, 77, 76, 74, 76, 72, null, 74, 76, 77, 79, 81, null,
             84, null, 81, 79, 77, 76, 74, 72, 74, null, 76, 74, 72, null, 72, null],
      bass: [48, 45, 41, 43],
    },
    boss: {
      bpm: 152, drum: true,
      lead: [69, 72, 76, 72, 69, 72, 76, 77, 76, 74, 72, 71, 72, 71, 69, 68,
             69, 72, 76, 72, 69, 72, 77, 76, 74, 72, 71, 72, 71, 69, 68, null],
      bass: [33, 29, 31, 28],
    },
  };
  function genBossTrack(c) {
    const t = genTrack(c);
    if (c.long) { const t2 = genTrack(Object.assign({}, c, { seed: c.seed + 1 })); t.lead = t.lead.concat(t2.lead.map((n, i) => (n != null && i % 8 < 4 ? n + 12 : n))); }
    t.style = c.drum; t.arp = !!c.arp; t.pad = !!c.pad; t.mod = c.mod || 0;
    return t;
  }
  let rage = false;
  function setRage(v) { rage = !!v; }
  function setTrack(name) {
    if (name && !TRACKS[name] && name[0] === 'r') TRACKS[name] = genTrack(REGION_MUSIC[+name.slice(1)] || REGION_MUSIC[0]);
    if (name && !TRACKS[name] && name[0] === 'b') TRACKS[name] = genBossTrack(name === 'bp2' ? BOSS_MUSIC_P2 : (BOSS_MUSIC[+name.slice(1)] || BOSS_MUSIC[0]));
    if (track === name) return;
    if (!name && typeof OST !== 'undefined') OST.stop();
    track = name; step = 0; rage = false;
    if (ac) nextT = ac.currentTime + 0.1;
  }
  // 지역 곡 만들기: 음계 안에서 걷듯이 움직이는 멜로디 + 코드 진행 베이스
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
    harm: [0, 2, 3, 5, 7, 8, 11], penta: [0, 2, 4, 7, 9], mpenta: [0, 3, 5, 7, 10], lydian: [0, 2, 4, 6, 7, 9, 11], whole: [0, 2, 4, 6, 8, 10] };
  function genTrack(c) {
    const rnd = mulberry32(c.seed), sc = SCALES[c.scale], n = sc.length;
    const noteOf = d => c.root + Math.floor(d / n) * 12 + sc[((d % n) + n) % n];
    const phrase = () => {
      const out = []; let d = n + 2;
      for (let i = 0; i < 16; i++) {
        if (i % 8 === 0) d = n + [0, 2, 4][Math.floor(rnd() * 3)];
        else d = clamp(d + [-2, -1, -1, 1, 1, 2, 0, 3, -3][Math.floor(rnd() * 9)], 0, n * 2);
        out.push(rnd() < c.rest && i % 4 !== 0 ? null : noteOf(d));
      }
      return out;
    };
    const A = phrase(), B = phrase();
    const A2 = A.slice(0, 12).concat(B.slice(12));
    return { bpm: c.bpm, drum: true, style: c.drum, wave: c.wave, lead: A.concat(B, A2, B), bass: c.prog.map(p => noteOf(p) - 24) };
  }
  const DRUMS = {
    basic:  'k-h-s-h-k-h-s-h-',
    soft:   'k---h---s---h---',
    sparse: 'k-------h-------',
    tribal: 'k--k--s-k-k-s--h',
    heavy:  'k-hkshk-k-hksshk',
    mech:   'khhhshhhkhhhshhh',
  };
  function note(m, dur, type, vol, t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(bgmGain); o.start(t); o.stop(t + dur + 0.02);
  }
  function padNote(m, dur, t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + dur * 0.25); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bgmGain); o.start(t); o.stop(t + dur + 0.05);
  }
  function drum(t, hat) {
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = hat ? 'highpass' : 'lowpass'; f.frequency.value = hat ? 6000 : 200;
    const g = ac.createGain(); g.gain.setValueAtTime(hat ? 0.15 : 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + (hat ? 0.04 : 0.1));
    src.connect(f); f.connect(g); g.connect(bgmGain); src.start(t); src.stop(t + 0.12);
  }
  function snare(t) {
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
    const g = ac.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(f); f.connect(g); g.connect(bgmGain); src.start(t); src.stop(t + 0.14);
  }
  function schedule() {
    if (!ac || !track || !S.bgm) return;
    if (typeof OST !== 'undefined' && ostNew()) { OST.tick(ac, bgmGain, noiseBuf, track, rage); return; }
    const tr = TRACKS[track];
    const sd = 60 / (tr.bpm * (rage ? 1.15 : 1)) / 2;
    if (nextT < ac.currentTime - 0.2) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.12) {
      const i = step % tr.lead.length;
      const tp = tr.mod && Math.floor(step / tr.lead.length) % 2 ? tr.mod : 0;   // 한 바퀴마다 키가 올라가요
      if (tr.lead[i] != null) note(tr.lead[i] + tp, sd * 0.9, tr.wave || 'square', tr.wave === 'sawtooth' ? 0.12 : tr.wave === 'triangle' ? 0.3 : 0.18, nextT);
      const root = tr.bass[Math.floor(i / 8) % tr.bass.length] + tp;
      const b = root + (i % 2 ? 12 : 0);
      note(b, sd * 0.85, 'triangle', 0.35, nextT);
      if (tr.arp) note(root + 24 + [0, 7, 12, 15, 12, 7][i % 6], sd * 0.6, 'square', rage ? 0.07 : 0.05, nextT);
      if (tr.pad && i % 16 === 0) for (const iv of [12, 19, 24]) padNote(root + iv, sd * 15, nextT);
      if (rage && tr.style && i % 2 === 1) drum(nextT, true);
      if (tr.style) {
        const ch = DRUMS[tr.style][i % 16];
        if (ch === 'k') drum(nextT, false); else if (ch === 'h') drum(nextT, true); else if (ch === 's') snare(nextT);
      } else if (tr.drum) { if (i % 4 === 0) drum(nextT, false); if (i % 2 === 1) drum(nextT, true); }
      nextT += sd; step++;
    }
  }
  return { init, sfx, setTrack, setRage, applyVol };
})();
const sfx = Sound.sfx;

// ===================== 아이템 =====================
function rollRarity(boost = 0, min = 0) {
  const total = RARITIES.reduce((s, r) => s + r.weight, 0);
  const one = () => {
    let x = Math.random() * total;
    for (let i = 0; i < RARITIES.length; i++) { x -= RARITIES[i].weight; if (x < 0) return i; }
    return 0;
  };
  let r = one();
  for (let i = 0; i < boost; i++) r = Math.max(r, one());
  if (S && S.buff && Math.random() < luckUp()) r = Math.max(r, one());   // v0.22: 운 물약
  return Math.max(r, min);
}
// 등급 확률 계산 (설정 창 표시용): boost번 더 굴려서 가장 좋은 것, 최소 min
function rarityDist(boost, min) {
  const total = RARITIES.reduce((s, r) => s + r.weight, 0);
  let c = 0;
  const F = RARITIES.map(r => (c += r.weight / total));
  const n = boost + 1;
  const P = F.map((f, i) => Math.pow(f, n) - (i ? Math.pow(F[i - 1], n) : 0));
  for (let i = 0; i < min; i++) { P[min] += P[i]; P[i] = 0; }
  return P;
}
function rollTier(stage) {
  let t = baseTierForStage(stage);
  const x = Math.random();
  if (x < TIER_UP_2) t += 2; else if (x < TIER_UP_2 + TIER_UP_1) t += 1;
  return Math.min(MAX_DROP_TIER, t);
}
function makeInfinity(wtype, lvl = 0) {
  const it = genItem(INFINITE_TIER, TRANS, 'weapon', wtype);
  it.main.v = MAIN_BASE[it.main.k](INFINITE_TIER) * RARITIES[TRANS].mult * 1.1 * INF_MULT;
  for (const s of it.subs) s.v = SUB_BASE[s.k](INFINITE_TIER) * INF_MULT;
  it.inf = true; it.locked = true; it.lvl = clamp(lvl | 0, 0, MAX_ENH);
  return it;
}
function genItem(tier, rarity, slotKey = null, wtype = null) {
  const slot = slotKey ? SLOTS.find(s => s.key === slotKey) : pick(SLOTS);
  const R = RARITIES[rarity];
  const pool = Object.keys(SUB_BASE).filter(k => k !== slot.main && (k !== 'stam' || slot.key === 'boots'));
  const subs = [];
  for (let i = 0; i < R.subs; i++) {
    const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    subs.push({ k, v: SUB_BASE[k](tier) * rand(0.5, 1.0) });
  }
  const it = {
    id: S.nextId++, slot: slot.key, tier, rarity, lvl: 0,
    main: { k: slot.main, v: MAIN_BASE[slot.main](tier) * R.mult * rand(0.9, 1.1) },
    subs,
  };
  if (slot.key === 'weapon') it.wtype = wtype || CLASSES[S.cls].weapon;   // 클래스 무기만 드롭
  return it;
}
const slotInfo = key => SLOTS.find(s => s.key === key);
const noun = it => (it.slot === 'weapon' ? WEAPON_TYPES[it.wtype || 'sword'].name : slotInfo(it.slot).noun);
const itemName = it => it.name || (it.inf ? INF_NAMES[it.wtype || 'sword'] : it.tier >= INFINITE_TIER ? `무한의 ${noun(it)}` : it.tier >= DIVINE_TIER ? `신의 ${it.slot === 'weapon' ? noun(it) : DIVINE_NOUNS[it.slot]}` : `${MATERIALS[it.tier].name} ${noun(it)}`);
const skillLv = key => (typeof DUEL !== 'undefined' && DUEL.on && DUEL.mode === 'skill' ? 0 : (S.skillLv && S.skillLv[key]) || 0);
// v0.31: 직업마다 다른 스킬 (검사는 원래 스킬)
const skillBase = sk => classSkill(sk.key) || { name: sk.name, desc: sk.desc, evo: SKILL_EVO[sk.key] };
const skillName = sk => (skillLv(sk.key) ? skillBase(sk).evo[skillLv(sk.key) - 1].name : skillBase(sk).name);
const skillDesc = sk => (skillLv(sk.key) ? skillBase(sk).evo[skillLv(sk.key) - 1].desc : skillBase(sk).desc);
// v0.21.3: DPS 표시 (최근 5초 동안 준 피해 / 초)
let dpsLog = [], dpsT0 = 0, dpsPeak = 0;
function dpsAdd(d) { if (!S || !S.dpsOn || !inCombat() || !(d > 0)) return; dpsLog.push([T, d]); }
function dpsNow() {
  while (dpsLog.length && dpsLog[0][0] < T - 5) dpsLog.shift();
  let s = 0; for (const e of dpsLog) s += e[1];
  const v = s / Math.max(1, Math.min(5, T - dpsT0));
  if (v > dpsPeak) dpsPeak = v;
  return v;
}
// v0.22: 타격감 설정
const FX_MUL = [0, 0.25, 0.55, 1];
const fxMul = () => FX_MUL[(S && S.fx && S.fx.lvl != null) ? S.fx.lvl : 3];
let critFxT = 0;   // 치명타 연출 자동 완화 (짧은 시간에 계속 터지면 가끔만)
const fmtDmg = n => (S.dmgFull ? Math.round(n).toLocaleString('en-US') : fmt(n));
const maxRarity = () => (S.transUnlocked ? TRANS : MYTH);
const fullName = it => `${it.inf ? '∞' : RARITIES[it.rarity].name} ${itemName(it)}${it.lvl ? ' +' + it.lvl : ''}${it.eng ? ' ◈' + it.eng : ''}`;
const mainValue = it => it.main.v * enhMult(it.lvl);
const synthKey = it => `${it.slot}|${it.wtype || ''}|${it.tier}|${it.rarity}`;

// ===================== 능력치 =====================
function noteBest() {
  for (const it of S.inv.concat(SLOTS.map(x => S.eq[x.key]).filter(Boolean))) { if (it.rarity > S.stat.bestR) S.stat.bestR = it.rarity; if (it.tier > S.stat.bestT) S.stat.bestT = it.tier; }
}
function calcStats(eq = S.eq) {
  const st = { hp: 120 * Math.pow(LEVEL_HP, S.lv - 1), atk: 10, def: 2, crit: 5, critDmg: 150, spd: 0, gold: 0, stam: 0 };
  for (const k in eq) {
    const it = eq[k];
    if (!it) continue;
    st[it.main.k] += mainValue(it);
    for (const s of it.subs) st[s.k] += s.v;
  }
  // 인챈트: 무기 속성 + 방어구 효과(합산)
  st.thorns = 0; st.regen = 0; st.guard = 0; st.wench = null;
  for (const k in eq) {
    const it = eq[k];
    if (!it || !it.ench) continue;
    const E = ENCHANTS[it.ench.k], v = E.vals[it.ench.lv - 1];
    if (E.weapon) st.wench = { k: it.ench.k, v, lv: it.ench.lv };
    else st[it.ench.k] += v;
  }
  st.guard = Math.min(st.guard, 0.4);
  const cb = CLASSES[S.cls].bonus;
  st.hp *= 1 + (cb.hp || 0); st.atk *= 1 + (cb.atk || 0); st.def *= 1 + (cb.def || 0); st.crit += cb.crit || 0; st.spd += cb.spd || 0;
  st.move = 1 + (cb.move || 0);
  st.atk *= 1 + S.trainAtk * TRAIN_BONUS;
  if (!TR && typeof codexBonus === 'function') { const cb2 = codexBonus(); st.atk *= 1 + cb2.atk; st.hp *= 1 + cb2.hp; }
  if (!TR && typeof questBonus === 'function') { const q2 = questBonus(); st.atk *= 1 + q2.atk / 100; st.hp *= 1 + q2.hp / 100; st.gold += q2.gold; }
  st.hp *= 1 + S.trainHp * TRAIN_BONUS;
  st.crit = Math.min(st.crit, 100);
  st.spd = Math.min(st.spd, 200);
  if (!TR && typeof setStatMods === 'function') setStatMods(st, eq);
  if (!TR && typeof boostOn === 'function' && boostOn()) st.gold += 20;   // v0.25: 하루 부스트
  st.move *= 1 + bootsMove(eq.boots);   // v0.25.5: 신발 이동 속도   // v0.23 세트
  if (TR) towerStatMods(st);
  st.aps = 1 + st.spd / 100;
  const w = eq.weapon ? WEAPON_TYPES[eq.weapon.wtype || 'sword'] : UNARMED;
  const dps = st.atk * w.mult / w.cd * st.aps * (1 + (st.crit / 100) * (st.critDmg / 100 - 1));
  st.power = Math.round(dps * 1.26 + st.hp * 0.5 + st.def * 4);
  return st;
}
const dmgCalc = (atk, def) => (atk * atk) / (atk + def);
const weaponType = () => (S.eq.weapon ? WEAPON_TYPES[S.eq.weapon.wtype || 'sword'] : UNARMED);

// ===================== 상태 =====================
let S = newState();   // 슬롯을 고르기 전 임시 상태
migrateOldSave();
let stats = calcStats();

const canvas = $('battle');
const ctx = canvas.getContext('2d');
const W = 320, H = 180, GROUND = 150, SCALE = canvas.width / W;
const GRAV = 700;

let scene = 'title';  // 'title' | 'town' | 'field' | 'boss'
const inCombat = () => scene === 'field' || scene === 'boss';
// v0.26: 하드 모드
const isHard = () => !!(S && S.hard) && !TR && !world.trial && !world.rush && !(typeof EN !== 'undefined' && EN.on) && hardOpen(S.stage, S.maxStage);
const statStage = () => S.stage + (isHard() ? HARD_SHIFT : 0);
// 멀티 기능 자리 (multi.js가 불러와지면 진짜로 바뀌어요. 혼자 할 때는 아무것도 안 해요)
let Multi = { tick() {}, hit() {}, onKill() {}, updateMirror() {}, targetFor() { return null; }, drawPeers() {}, leave() {}, active() { return false; }, isHost() { return true; }, count() { return 0; }, emitSkill() {} };
// 몬스터가 노리는 대상 (멀티에서는 가장 가까운 사람)
let aiT = null;
const tgtCx = () => (aiT ? aiT.x : heroCx());
const tgtY = () => (aiT ? aiT.y : hero.y);
const tgtFace = () => (aiT ? aiT.face : hero.face);
const fieldTrack = () => 'r' + regionIndex(S.stage);
const autoActive = () => S.auto.on && inCombat() && !world.trial && !world.rush && !TR && manualT <= 0 && !hero.dead;
// 방치 기록: 자동 사냥을 켠 뒤로 얼마나 벌었는지
let autoSess = null, autoResume = 0, autoDeaths = { stage: 0, n: 0 };
function autoSessStart() { autoSess = { t0: performance.now(), gold0: S.gold, kills0: S.kills, items: 0, deaths: 0 }; }
function autoReport(why) {
  if (!autoSess) return;
  const min = Math.max(1, Math.round((performance.now() - autoSess.t0) / 60000));
  const g = Math.max(0, S.gold - autoSess.gold0), k = S.kills - autoSess.kills0;
  log(`<b>자동 사냥 기록</b> (${why}) · ${min}분 · 처치 ${fmt(k)} · 골드 +${fmt(g)} · 장비 ${autoSess.items}개 · 쓰러짐 ${autoSess.deaths}번`, 'great');
  toast(`자동 사냥 기록: 처치 ${fmt(k)} · 골드 +${fmt(g)} · 장비 ${autoSess.items}개`, '#73eff7');
}
function toggleAuto() {
  S.auto.on = !S.auto.on;
  if (S.auto.on) autoSessStart(); else { autoReport('종료'); autoSess = null; autoResume = 0; }
  toast(S.auto.on ? '자동 사냥 ON (직접 할 때보다 약하고 느려요)' : '자동 사냥 OFF', S.auto.on ? '#73eff7' : '#8a82a6');
  uiDirty = true; saveState();
}
// v0.40: 자동 사냥 길찾기 — 높은 발판에 있는 몬스터·아이템까지 발판을 차례로 밟고 올라가요
const HOP_RISE = 42, HOP_GAP = 34;   // 한 번에 오를 수 있는 높이 / 건널 수 있는 간격
function hopOk(a, b) {   // a: 지금 발판(null = 땅), b: 다음 발판
  const top = a ? a.y : GROUND;
  if (top - b.y > HOP_RISE) return false;
  if (!a) return true;
  const air = (255 + Math.sqrt(Math.max(0, 255 * 255 - 2 * GRAV * (top - b.y)))) / GRAV;   // 높을수록 멀리 못 건너요
  return Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)) <= Math.min(HOP_GAP, air * 95 * AUTO_MOVE * 0.85);
}
function autoNextHop(goal) {   // 목표 발판에서 거꾸로 찾아서, 지금 자리에서 밟을 다음 발판을 돌려줘요
  const from = hero.plat && !hero.plat.plank ? hero.plat : null, plats = level.plats.filter(p => !p.mv && !p.gone && !p.el && !p.ph && !p.plank);
  if (from === goal || !plats.includes(goal)) return null;
  const seen = new Set([goal]); let q = [goal];
  while (q.length) {
    const nq = [];
    for (const b of q) {
      if (hopOk(from, b)) return { to: b };
      const sp = !from && (level.springs || []).find(k => b.x - k.x < 50 && k.x - (b.x + b.w) < 50 && GROUND - b.y < 125);
      if (sp) return { to: b, spring: sp };
      for (const a of plats) if (!seen.has(a) && hopOk(a, b)) { seen.add(a); nq.push(a); }
    }
    q = nq;
  }
  return from ? { drop: true } : null;   // 이 발판에선 길이 없어요 → 내려가서 다시
}
function autoClimb(c, goal) {   // 길을 따라 움직였으면 true
  const hx = heroCx(), air = !hero.onGround;
  if (!air || !hero.autoHop) hero.autoHop = air ? null : autoNextHop(goal);
  const h = hero.autoHop;
  if (!h) return false;
  if (h.drop) { c.down = true; return true; }
  const b = h.to, aim = clamp(hx, b.x + 7, b.x + b.w - 7);
  if (air) { c.mv = Math.abs(aim - hx) > 2 ? Math.sign(aim - hx) : 0; return true; }
  let off = aim;
  if (hero.plat) off = clamp(aim, hero.plat.x + 1, hero.plat.x + hero.plat.w - 1);
  else if (h.spring) off = h.spring.x + 7;
  else for (const [l, r] of level.pits.concat(level.spikes.map(k => [k.x, k.x + k.w]))) if (off > l - 9 && off < r + 9) off = hx < (l + r) / 2 ? l - 10 : r + 10;
  if (Math.abs(off - hx) > 3) {
    c.mv = Math.sign(off - hx);
    const ahead = hx + c.mv * 22;   // 가는 길의 구덩이·가시는 뛰어넘어요
    if (!hero.plat && (level.pits.some(([l, r]) => ahead > l - 4 && ahead < r && Math.abs(off - hx) > 26) || level.spikes.some(k => ahead > k.x - 6 && ahead < k.x + k.w && Math.abs(off - hx) > 26))) { c.jump = true; hero.autoHop = null; }
  } else { c.jump = true; c.mv = Math.sign(Math.abs(aim - hx) > 2 ? aim - hx : 0); }
  return true;
}
// 자동 사냥: 가까운 몬스터 → 떨어진 아이템 → 클리어 후 반복 또는 다음 스테이지
function autoControl(dt) {
  const c = { mv: 0, jump: false, attack: false, down: false, run: false };
  if (S.autoCfg.buff) autoBuff();
  if (hero.hp < stats.hp * (S.autoCfg.potAt / 100) && S.items.potion > 0 && hero.potCd <= 0) usePotion();
  const hx = heroCx(), w = weaponType();
  // v0.40: 한 몬스터를 8초 동안 한 대도 못 때리면 잠깐 미뤄 두고 다른 몬스터부터 잡아요
  const alive = world.mons.filter(x => !x.dead), able = alive.filter(x => !(x.skipT > T));
  const m = (able.length ? able : alive).sort((a, b) => Math.abs(a.x + a.w / 2 - hx) - Math.abs(b.x + b.w / 2 - hx))[0];
  if (m && m === hero.autoTgt && m.hp === hero.autoTgtHp) { hero.autoTgtT += dt; if (hero.autoTgtT > 8 && !m.boss) { m.skipT = T + 8; hero.autoTgtT = 0; } }
  else { hero.autoTgt = m; hero.autoTgtHp = m && m.hp; hero.autoTgtT = 0; }
  // v0.41: 그래도 25초 동안 아무것도 못 때리면 그 몬스터 곁으로 옮겨 줘요 (자동 사냥이 멈추지 않게)
  const left = alive.reduce((a, x) => a + x.hp, 0);
  if (m && scene === 'field' && left === hero.autoLeft) { hero.autoIdle = (hero.autoIdle || 0) + dt; if (hero.autoIdle > 25) { hero.autoIdle = 0; { let gx = clamp(m.x + m.w / 2, 20, level.w - 20); for (let k = 0; k < 12 && !m.plat && !solidGroundAt(gx); k++) gx = clamp(m.x + m.w / 2 + (k % 2 ? -1 : 1) * (k + 1) * 8, 20, level.w - 20); hero.x = gx - 7; } hero.y = Math.min(GROUND, m.y + m.h) - hero.h - 2; hero.vy = 0; hero.plat = null; hero.autoHop = null; m.skipT = 0; } }
  else { hero.autoLeft = left; hero.autoIdle = 0; }
  let tx = null, ty = hero.y, goal = null;
  const cg = !m && level.cage && !level.cage.broken ? level.cage : null;   // v0.49.2: 몬스터를 다 잡으면 갇힌 사람부터 구해요
  if (cg) {
    tx = cg.x + cg.w / 2; const cd = tx - hx;
    if (Math.abs(cd) <= (w.style === 'shoot' ? 40 : 20)) { hero.face = Math.sign(cd) || 1; c.attack = true; return c; }
  }
  else if (m) { tx = m.x + m.w / 2; ty = m.y; if (!m.ty.fly && m.plat) goal = m.plat; }
  else {
    const d = world.drops.filter(x => x.onGround && !(x.skipT > 6)).sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx))[0];
    if (d) { d.skipT = (d.skipT || 0) + (Math.abs(d.x + 8 - hx) < 60 ? dt : 0); tx = d.x + 8; ty = d.y; goal = level.plats.find(p => !p.mv && d.x + 8 > p.x - 8 && d.x + 8 < p.x + p.w + 8 && Math.abs(d.y + (d.h || 12) - p.y) < 8); }
    else if (world.cleared) {
      if (S.auto.advance || EN.on || (scene === 'field' && isBossStage(S.stage))) tx = level.portalX + 12;   // 보스 스테이지면 보스방까지 들어가요
      else { hero.autoWait = (hero.autoWait || 0) + dt; if (hero.autoWait > 1.5) { hero.autoWait = 0; enterField(S.stage); } return c; }
    }
  }
  if (tx == null) return c;
  const dx = tx - hx;
  if (goal && goal !== hero.plat && !goal.mv && !(hero.y + hero.h <= goal.y + 2 && Math.abs(dx) < 40) && autoClimb(c, goal)) {
    if (m && hero.onGround && Math.abs(dx) < w.range && Math.abs(m.y + m.h / 2 - hero.y - 12) < 16) { hero.face = Math.sign(dx) || hero.face; c.attack = true; }
    return c;
  }
  let reach = m ? Math.max(14, w.range - 6) : 3;
  // 활: 화살이 수평으로 날아가서, 높이가 다르면 가까이 가서 점프하며 쏴요
  const vdiff = m ? Math.abs(m.y + m.h / 2 - (hero.y + 12)) : 0;
  if (m && w.style === 'shoot' && vdiff > 14) reach = 34;
  if (Math.abs(dx) > reach) c.mv = Math.sign(dx);
  else if (m) { hero.face = Math.sign(dx) || hero.face; c.attack = true; if (w.style === 'shoot' && vdiff > 14 && hero.onGround) c.jump = true; }
  const dir = c.mv || hero.face, ahead = hx + dir * 22;
  if (c.mv && (level.pits.some(([a, b]) => ahead > a - 4 && ahead < b) || level.spikes.some(s => ahead > s.x - 6 && ahead < s.x + s.w))) c.jump = true;
  if (m && !m.ty.fly && m.y + m.h < hero.y - 4 && Math.abs(dx) < 70) c.jump = true;
  if (m && m.ty.fly && m.y + m.h < hero.y + 4 && Math.abs(dx) < 26) c.jump = true;
  if (ty > hero.y + hero.h + 4 && hero.plat && Math.abs(dx) < 60) c.down = true;
  hero.autoStuck = c.mv && Math.abs(hero.x - (hero.autoLastX == null ? hero.x : hero.autoLastX)) < 0.2 ? (hero.autoStuck || 0) + dt : 0;
  hero.autoLastX = hero.x;
  if (hero.autoStuck > 0.6) { c.jump = true; hero.autoStuck = 0; }
  // 움직이는 발판: 가까이 올 때까지 기다렸다가 타고, 끝까지 가면 내려요
  if (c.mv) {
    const mp = level.plats.find(p => p.mv && ahead > p.mv.a - 30 && ahead < p.mv.b + p.w + 10);
    if (mp && !hero.plat) {
      // 발판이 이쪽 끝에 와서 막 출발할 때 뛰어요 (발판과 같은 방향으로 날아가서 안전해요)
      const near = dir > 0 ? mp.x <= mp.mv.a + 5 && mp.mv.dir === 1 : mp.x >= mp.mv.b - 5 && mp.mv.dir === -1;
      const edge = level.pits.some(([a, b]) => ahead > a - 4 && ahead < b);
      if (edge && hero.onGround) { if (near) c.jump = true; else { c.mv = 0; c.jump = false; } }
      else if (!hero.onGround) c.jump = false;
    } else if (mp && hero.plat === mp) {
      const atEnd = dir > 0 ? mp.x >= mp.mv.b - 2 : mp.x <= mp.mv.a + 2;
      if (!atEnd && hero.onGround) { c.mv = 0; c.jump = false; }
    }
  }
  return c;
}
let T = 0, shake = 0, cam = 0;
let banner = null;
let floaters = [], parts = [], popups = [], bolts = [], ghosts = [], zaps = [];
let uiDirty = true;
let auraR = -1;
let flashT = 0;   // 신화 드롭 등 화면 번쩍임
let hitStop = 0, slowT = 0, critFlash = 0;   // 타격감: 역경직, 슬로모션, 치명타 번쩍임
let sparks = [], slashes = [];
let manualT = 0;  // 자동 사냥 중 직접 조작하면 2초간 자동 멈춤
const access = { shop: false, smith: false, enchant: false, trainer: false };   // NPC와 대화해야 열리는 탭
const devOn = k => S.devUnlocked && S.dev[k];
const hasAccess = k => access[k] || devOn('anywhere');

const hero = {
  x: 40, y: GROUND - 28, w: 14, h: 28, vy: 0, kx: 0, face: 1, onGround: true, plat: null,
  hp: stats.hp, atkT: 0, swing: 0, swingDur: 0, swingMult: 1, swingRange: 30, swingKnock: 1, swingStyle: 'swing', swingHit: new Set(), big: false,
  inv: 0, walkT: 0, dead: false, deadT: 0, spin: 0, spinTick: 0, potCd: 0, fullMsgT: 0, dropT: 0, safeX: 30, dash: null, ghostT: 0,
  cds: { smash: 0, wave: 0, spin: 0, heal: 0, special: 0 }, specialMax: 1,
  st: STAMINA_MAX, stT: 0, stFlash: 0, roll: null, running: false, ult: 0,
};
const world = { mons: [], drops: [], coins: [], projs: [], rain: [], amb: [], eprojs: [], hazards: [], kills: 0, total: 0, bossDead: false, hasBoss: false, cleared: false };
const TOWN_W = 760;   // v0.20: 마을이 화면 2칸으로 넓어졌어요
const TOWN_LEVEL = { w: TOWN_W, ground: [[0, TOWN_W]], pits: [], plats: [], spikes: [], springs: [], chests: [], deco: [], spawnPts: [], portalX: TOWN_W - 24, endZone: TOWN_W };
// 보스방: 양옆이 벽으로 막힌 평평한 한 화면
const BOSS_ROOM = { w: W, ground: [[0, W]], pits: [], plats: [], spikes: [], springs: [], chests: [], deco: [], spawnPts: [], portalX: 290, endZone: 0, wall: 12, arena: true };
let level = TOWN_LEVEL;

function recalc() {
  const ratio = hero.hp / stats.hp;
  stats = calcStats();
  if (typeof duelStatFix === 'function') duelStatFix();
  hero.hp = Math.max(1, Math.min(stats.hp, stats.hp * ratio));
  auraR = Math.max(-1, ...SLOTS.map(s => (S.eq[s.key] ? S.eq[s.key].rarity : -1)));
  noteBest();
  uiDirty = true;
}
recalc();
hero.hp = stats.hp;
const isBossStage = s => s % BOSS_EVERY === 0 && s <= 100;   // v0.24: 101~ 무한의 지역에는 보스방이 없어요
const heroCx = () => hero.x + hero.w / 2;

// ===================== 맵 만들기 =====================
// 맵 모양은 js/world32.js 의 genLevel 이 만들어요
// 움직이는 발판 · 무너지는 발판 · 점프대
function updateLevelExtras(dt) {
  if (!level.plats) return;
  updateWorldEnv(dt);
  for (const p of level.plats) {
    if (p.mv) {
      const old = p.x;
      p.x += p.mv.dir * p.mv.sp * dt;
      if (p.x >= p.mv.b) { p.x = p.mv.b; p.mv.dir = -1; } else if (p.x <= p.mv.a) { p.x = p.mv.a; p.mv.dir = 1; }
      if (hero.plat === p && hero.onGround) hero.x += p.x - old;
      if (ally && ally.plat === p && ally.onGround) ally.x += p.x - old;
    }
    if (p.crumble && !p.ph) {
      if (p.gone) { p.rt -= dt; if (p.rt <= 0) { p.gone = false; p.ct = 0; } continue; }
      if (hero.plat === p && hero.onGround) p.ct += dt;
      else if (p.ct > 0 && p.ct < 0.35) p.ct = Math.max(0, p.ct - dt);
      if (p.ct > (autoActive() ? 1.4 : 0.9)) { p.gone = true; p.rt = 3.5; if (hero.plat === p) { hero.plat = null; hero.onGround = false; } burst(p.x + p.w / 2, p.y + 2, 10, REGIONS[regionIndex(S.stage)].groundDark); sfx.hit(); }
    }
  }
  for (const sp of level.springs || []) {
    sp.t = Math.max(0, sp.t - dt);
    if (!hero.dead && hero.vy >= 0 && overlap(heroBox(), { x: sp.x, y: GROUND - 6, w: 14, h: 6 })) {
      hero.vy = -440; hero.onGround = false; hero.plat = null; sp.t = 0.25; sfx.jump();
      floaters.push({ x: sp.x + 7, y: GROUND - 20, text: '점프대!', color: '#7fd34a', size: 8, life: 0.6, max: 0.6 });
    }
  }
}
function drawLevelExtras() {
  if (scene === 'field') drawWorldFx();
  for (const sp of level.springs || []) {
    if (sp.x > cam + W || sp.x < cam - 20) continue;
    if (!isRetro()) { drawSpringHD(sp, regionIndex(S.stage)); continue; }
    const h = sp.t > 0 ? 3 : 6;
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(sp.x - 1, GROUND - h - 2, 16, h + 2);
    ctx.fillStyle = '#9aa8c0'; for (let i = 0; i < h; i += 2) ctx.fillRect(sp.x + 2, GROUND - i - 2, 10, 1);
    ctx.fillStyle = '#7fd34a'; ctx.fillRect(sp.x, GROUND - h - 1, 14, 2);
    if (Math.floor(T * 3) % 2) { ctx.fillStyle = '#ffe14d'; ctx.fillRect(sp.x + 6, GROUND - h - 6, 2, 3); }
  }
  if (world.sanct && !isRetro()) drawSanctHD(world.sanct);
  else if (world.sanct) {
    const a = Math.min(1, world.sanct.t);
    ctx.globalAlpha = 0.25 * a; ctx.fillStyle = '#a7f070'; ctx.fillRect(world.sanct.x - 36, GROUND - 40, 72, 40);
    ctx.globalAlpha = 0.8 * a; ctx.fillStyle = '#fff4c2'; ctx.fillRect(world.sanct.x - 36, GROUND - 2, 72, 2);
    ctx.globalAlpha = 1;
    if (Math.random() < 0.5) parts.push({ x: world.sanct.x + rand(-34, 34), y: GROUND - 2, vx: 0, vy: rand(-30, -14), g: 0, life: 0.8, max: 0.8, color: pick(['#a7f070', '#fff4c2']), size: 2 });
  }
}
const groundSegAt = x => level.ground.find(([a, b]) => x >= a && x <= b);
const solidGroundAt = x => level.ground.some(([a, b]) => x >= a + 10 && x <= b - 10) && !level.spikes.some(s => x > s.x - 14 && x < s.x + s.w + 14);

// ===================== 물리 =====================
function physStep(e, dt, ignorePlats = false) {
  const prevBottom = e.y + e.h;
  const gm = e === hero && scene === 'field' && level.grav && !autoActive() ? level.grav : 1;   // v0.44: 물속·별빛에서는 천천히 떨어져요
  e.vy = Math.min(e.vy + GRAV * gm * dt, gm < 1 ? 420 * gm : 420);
  e.y += e.vy * dt;
  e.onGround = false;
  if (e.vy < 0) return;
  const bottom = e.y + e.h, l = e.x + 3, r = e.x + e.w - 3;
  if (prevBottom <= GROUND + 0.5 && bottom >= GROUND && level.ground.some(([a, b]) => r > a && l < b)) { land(e, GROUND, null); return; }
  if (!ignorePlats) for (const p of level.plats) {
    if (p.gone) continue;
    if (prevBottom <= p.y + 0.5 && bottom >= p.y && r > p.x && l < p.x + p.w) { land(e, p.y, p); return; }
  }
}
function land(e, y, plat) { e.y = y - e.h; e.vy = 0; e.onGround = true; e.plat = plat; }
function surfaceBounds(e) {
  if (e.plat) return [e.plat.x, e.plat.x + e.plat.w];
  const seg = groundSegAt(e.x + e.w / 2);
  return seg ? [seg[0], seg[1]] : [0, level.w];
}

// ===================== 입력 =====================
const input = { left: false, right: false, down: false, jump: false, attack: false, run: false, dodge: false };
// v0.15: 키는 설정에서 바꿀 수 있어요 (이 기기에 저장)
let BINDS = (() => { try { const b = JSON.parse(localStorage.getItem('prpg-keys') || 'null'); if (b) return Object.assign(JSON.parse(JSON.stringify(DEFAULT_KEYS)), b); } catch (e) { /* 무시 */ } return JSON.parse(JSON.stringify(DEFAULT_KEYS)); })();
let KEYMAP = {};
function rebuildKeys() {
  KEYMAP = {};
  for (const a of Object.keys(BINDS)) for (const c of BINDS[a]) if (c && !KEYMAP[c]) KEYMAP[c] = a;
  try { localStorage.setItem('prpg-keys', JSON.stringify(BINDS)); } catch (e) { /* 무시 */ }
  renderKeysHelp();
}
const HOLD_ACTS = ['left', 'right', 'jump', 'down', 'attack', 'run', 'dodge'];
let rebinding = null;   // { act, slot }
window.addEventListener('keydown', e => {
  if (rebinding) { e.preventDefault(); e.stopPropagation(); finishRebind(e.code); return; }
  if (storyOn) { Story.key(e); return; }
  if ((e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') || e.target.tagName === 'SELECT') return;
  if (!$('settings').classList.contains('hide')) { if (e.code === 'Escape') closeSettings(); return; }
  if ($('guide-modal') && !$('guide-modal').classList.contains('hide')) { if (e.code === 'Escape') closeGuide(); return; }
  if (scene === 'title') { if (e.code === 'Enter' && titleView.mode === 'new') createChar(); return; }
  if (e.code === 'Enter' && hero.waitRetry) { retryStage(); return; }
  if (e.code === 'Enter' && Multi.active() && typeof openChatBox === 'function') { e.preventDefault(); openChatBox(); return; }   // v0.27.2: 채팅
  if (e.code === 'Escape' && evOpen()) { closeEv(); return; }
  if (e.code === 'Escape') { if ($('drawer').classList.contains('open')) closeDrawer(); else openSettings(); return; }
  const a = KEYMAP[e.code];
  if (!a) return;
  e.preventDefault();
  if (HOLD_ACTS.includes(a)) {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (a === 'jump') input.jumpHeld = true;
    if (a === 'jump' || a === 'dodge') { if (!e.repeat) input[a] = true; } else input[a] = true;
    return;
  }
  if (e.repeat) return;
  if (a[0] === 's' && a[1] === 'k') useSkill(+a[2] - 1);
  else if (a === 'special') useSpecial();
  else if (a === 'potion') usePotion();
  else if (a === 'talk') interact();
  else if (a === 'bag') toggleDrawer();
  else if (a === 'full') toggleFullscreen();
  else if (a === 'auto') toggleAuto();
  else if (a === 'ult') useUlt();
});
window.addEventListener('keyup', e => {
  const a = KEYMAP[e.code];
  if (a === 'jump') input.jumpHeld = false;
  if (a && HOLD_ACTS.includes(a) && a !== 'jump' && a !== 'dodge') input[a] = false;
});
rebuildKeys();
window.addEventListener('blur', () => { input.left = input.right = input.attack = input.down = input.run = input.jumpHeld = false; });

// 터치 버튼
// v0.25.12: 모바일 달리기는 누를 때마다 켜기/끄기
let touchRun = false;
function setTouchRun(v) {
  touchRun = v;
  document.querySelectorAll('[data-touch=run]').forEach(b => { b.classList.toggle('toggled', v); b.textContent = v ? '달리기 ON' : '달리기'; });
}
document.querySelectorAll('[data-touch]').forEach(btn => {
  const a = btn.dataset.touch;
  const on = e => {
    e.preventDefault(); btn.classList.add('on');
    if (a === 'run') { setTouchRun(!touchRun); return; }
    if (a === 'jump') input.jumpHeld = true;
    if (a === 'jump' || a === 'dodge') input[a] = true;
    else if (a === 'talk') interact();
    else if (a === 'bag') toggleDrawer();
    else if (a[0] === 's' && a[1] === 'k') useSkill(+a[2]);
    else if (a === 'special') useSpecial();
    else if (a === 'potion') usePotion();
    else if (a === 'ult') useUlt();
    else input[a] = true;
  };
  const off = () => { if (a === 'jump') input.jumpHeld = false; if (['left', 'right', 'down', 'attack'].includes(a)) input[a] = false; btn.classList.remove('on'); };
  btn.addEventListener('pointerdown', on);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, off));
});

// ===================== 장면 전환 =====================
function resetWorld() {
  world.mons = []; world.drops = []; world.coins = []; world.projs = []; world.rain = []; world.eprojs = []; world.hazards = []; world.pfx = [];
  world.kills = 0; world.total = 0; world.bossDead = false; world.hasBoss = false; world.cleared = false;
  floaters = []; parts = []; bolts = []; ghosts = []; sparks = []; slashes = [];
  dpsLog = []; dpsT0 = T; dpsPeak = 0;
  world.pillars = []; if (typeof haloUsed !== 'undefined') { haloUsed = false; setAtkN = 0; judgeT = 3; }
  hero.spin = 0; hero.swing = 0; hero.dash = null; hero.roll = null; hero.autoHop = null; hero.autoTgt = null; hero.vy = 0; hero.kx = 0; hero.plat = null; hero.st = staminaMax();
  hero.rapid = null; hero.storm = null; hero.rageT = 0; hero.hasteT = 0; world.thrust = null; world.fireball = null;
}
function startGame(slot, fresh) {
  tutStart = true; tutTipT = 0;
  if (fresh) { S = fresh; } else { const st = readSlot(slot); if (!st) return; S = st; }
  if (S.trialHold) { for (const k in S.trialHold) S.items[k] = (S.items[k] || 0) + S.trialHold[k]; delete S.trialHold; setTimeout(() => toast('시련 도중에 꺼져서 각성 재료를 돌려드렸어요', '#8ae08a'), 2500); }   // v0.49.1
  autoSess = null; autoResume = 0; if (S.auto && S.auto.on) autoSessStart();
  mailT = 0; setTimeout(() => { checkDaily(); updateMailBtn(); }, 1200);
  currentSlot = slot;
  Sound.init(); Sound.applyVol();
  recalc(); hero.hp = stats.hp; hero.st = staminaMax();
  selectedId = null; enhTargetId = null; logs.length = 0;
  $('title-screen').classList.add('hide');
  closeSettings();
  enterTown(true);
  if (!S.name) { S.name = '용사'; setTimeout(() => { openSettings(); toast('예전 저장 데이터예요. 설정 창에서 캐릭터 이름을 정해 주세요!', '#ffe14d'); const r = $('rename'); if (r) { r.focus(); r.select(); } }, 600); }
  log(`${S.name} (${CLASSES[S.cls].name} Lv.${S.lv}) 접속! 픽셀 RPG ${VERSION}`, 'good');
  storyNoticeOnLoad();
  if (S.endlessMoved) { delete S.endlessMoved; setTimeout(() => toast(`101층 이후 기록(${S.endless.best}층)이 무한의 지역 기록으로 옮겨졌어요`, '#b25df0'), 3000); }
  EN.on = false; grantRanks(true);
  if (S.gemBack) { const g = S.gemBack; delete S.gemBack; setTimeout(() => toast(`💎 젬 ${g}개를 받았어요 (지금까지 달성한 도전과제·랭크·도감 보상)`, '#73eff7'), 4000); }
  if (!S.codex || !S.codex.mon) codexMigrate(S, true);
  saveState(); backupSlot();
  canvas.focus();
}
function backToTitle() {
  $('tut-box').classList.add('hide'); tutShown = '';
  // v0.49.1: 탑·시련·러시 도중에 나가면 먼저 마을로 정리해요 (안 그러면 다음에 고른 캐릭터에 장비가 덮어써졌어요)
  if (scene !== 'town' || TR) { hero.dead = false; enterTown(); }
  saveState();
  Multi.leave(true);
  collectLeftovers();
  scene = 'title'; level = TOWN_LEVEL; resetWorld(); cam = 0;
  currentSlot = null;
  $('drawer').classList.remove('open');
  closeSettings();
  Sound.setTrack('town');
  talkT = 3.5; bubble = null; talkQ = [];
  renderTitle();
  $('title-screen').classList.remove('hide');
}
// ---------- 타이틀: 세이브 슬롯 ----------
let titleView = { mode: 'list', slot: null, cls: 'sword', confirmDel: null, codeSlot: null, importSlot: 1, confirmImp: false };
function renderTitle() {
  const v = titleView;
  const el = $('title-body');
  if (v.mode === 'new') {
    el.innerHTML = `<div class="t-panel">
      <h4>${v.slot}번 슬롯 · 새 캐릭터</h4>
      <label class="t-label">이름 (최대 ${NAME_MAX}자)<input id="new-name" maxlength="${NAME_MAX}" placeholder="용사" autocomplete="off"></label>
      <div class="t-label">클래스</div>
      <div class="class-grid">${CLASS_KEYS.map(k => `<button class="class-btn ${v.cls === k ? 'sel' : ''}" data-cls="${k}">
        <img src="${itemIconURL({ slot: 'weapon', wtype: CLASSES[k].weapon, tier: 2, rarity: 0 })}" alt=""><b>${CLASSES[k].name}</b><span>${WEAPON_TYPES[CLASSES[k].weapon].name} · ${CLASSES[k].desc}</span></button>`).join('')}</div>
      <div class="t-label">외형</div>
      <div class="look-wrap" id="new-look">${lookEditorHTML(v.look || (v.look = defaultLook()), 'look-prev-new')}</div>
      <div class="btns"><button id="btn-create" class="big-start small-start">시작하기</button><button data-t="back" class="ghost small">뒤로</button></div>
    </div>`;
    setTimeout(() => { const n = $('new-name'); if (n) n.focus(); drawLookPreview('look-prev-new', v.look); }, 0);
    return;
  }
  const cards = [];
  for (let i = 1; i <= SAVE_SLOTS; i++) {
    const st = readSlot(i);
    if (!st) { cards.push(`<div class="slot-card empty"><div class="slot-no">${i}</div><div class="slot-info">빈 슬롯</div><button data-t="new" data-slot="${i}" class="small">새 캐릭터</button></div>`); continue; }
    const w = st.eq.weapon;
    const date = st.lastPlayed ? new Date(st.lastPlayed).toLocaleString(LANG === 'en' ? 'en-US' : 'ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
    cards.push(`<div class="slot-card">
      <div class="slot-no">${i}</div>
      <div class="slot-icon">${w ? `<img src="${itemIconURL(w)}" alt="">` : ''}</div>
      <div class="slot-info"><b>${titleRank(st) ? `${rankImg(titleRank(st), 22)}<span style="color:${titleRank(st).color}">[${titleRank(st).name}]</span> ` : ''}${escapeHtml(st.name || '이름 없음')}</b> <span class="cls">${CLASSES[st.cls] ? CLASSES[st.cls].name : ''} Lv.${st.lv}</span>
        <div>최고 스테이지 ${Math.min(100, st.maxStage)}${st.endless && st.endless.best ? ` · 무한 ${st.endless.best}층 ${(rankOf(st.endless.best) || {}).name || ''}` : ''} · ${fmt(st.gold)}G · 마지막 ${date}</div></div>
      <div class="slot-btns"><button data-t="load" data-slot="${i}" class="small">이어하기</button>
        <button data-t="code" data-slot="${i}" class="small">💾 백업</button>
        <button data-t="del" data-slot="${i}" class="ghost small danger">${v.confirmDel === i ? '정말 삭제?' : '삭제'}</button></div>
      ${v.codeSlot === i ? `<div class="code-box"><textarea readonly id="code-out">${encodeSave(st)}</textarea><button data-t="copy" class="small">복사</button></div>` : ''}
    </div>`);
  }
  const bk = v.bk || (v.bk = { name: '', slots: null, loading: false });
  const bkSection = onServerMode() ? `
    <details class="t-import" ${v.bkOpen ? 'open' : ''}><summary>☁ 서버 백업 불러오기 <small>(다른 기기·주소에서도 이름으로 세이브를 되찾아요)</small></summary>
      <div class="btns"><input id="bk-name" placeholder="캐릭터 이름" maxlength="${NAME_MAX}" value="${escapeHtml(bk.name)}" style="flex:1">
      <button data-t="bkload" class="small">${bk.loading ? '찾는 중...' : '찾기'}</button></div>
      ${bk.slots ? (bk.slots.length ? bk.slots.map(s => `<div class="bk-row">
        <span><b>${s.meta && s.meta.name ? escapeHtml(String(s.meta.name)) : bk.name}</b> ${s.meta && CLASSES[s.meta.cls] ? CLASSES[s.meta.cls].name : ''} Lv.${s.meta ? s.meta.lv || '?' : '?'} · 스테이지 ${s.meta ? s.meta.maxStage || '?' : '?'}${s.meta && s.meta.endlessBest ? ` · 무한 ${s.meta.endlessBest}층` : ''} · ${s.t ? new Date(s.t).toLocaleString(LANG === 'en' ? 'en-US' : 'ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}</span>
        <select class="bk-to" data-src="${s.slot}">${[1, 2, 3].map(i => `<option value="${i}">${i}번 슬롯에</option>`).join('')}</select>
        <button data-t="bkrestore" data-slot="${s.slot}" class="small">복원</button></div>`).join('') : '<div class="hint">그 이름으로 저장된 백업이 없어요.</div>') : '<div class="hint">서버에 접속해서 플레이하면 자동으로 백업돼요. 이름을 넣고 찾아보세요.</div>'}
    </details>` : '';
  const tipSeen = (() => { try { return localStorage.getItem('prpg-backup-tip') === '1'; } catch (e) { return false; } })();
  const tip = tipSeen || IS_PC ? '' : `<div class="backup-tip">💾 <b>세이브는 이 브라우저에만 저장돼요.</b> 업데이트·기기 변경 시 사라질 수 있으니, 각 캐릭터의 <b>백업</b> 버튼으로 코드를 복사해 메모장 등 안전한 곳에 보관해 두세요. <button data-t="tipclose" class="ghost small">알겠어요</button></div>`;
  el.innerHTML = `${tip}${cards.join('')}
    <details class="t-import" ${v.importOpen ? 'open' : ''}><summary>세이브 코드로 가져오기</summary>
      <textarea id="code-in" placeholder="PRPG1:..."></textarea>
      <div class="btns"><select id="imp-slot">${[1, 2, 3].map(i => `<option value="${i}" ${v.importSlot === i ? 'selected' : ''}>${i}번 슬롯에</option>`).join('')}</select>
      <button data-t="import" class="small">${v.confirmImp ? '덮어쓰기 확인' : '가져오기'}</button></div>
    </details>${bkSection}`;
}
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function titleAction(t, slot) {
  const v = titleView;
  if (t === 'new') { v.mode = 'new'; v.slot = slot; v.cls = 'sword'; }
  else if (t === 'back') { v.mode = 'list'; }
  else if (t === 'load') { startGame(slot); return; }
  else if (t === 'code') { v.codeSlot = v.codeSlot === slot ? null : slot; }
  else if (t === 'tipclose') { try { localStorage.setItem('prpg-backup-tip', '1'); } catch (e) { /* 무시 */ } renderTitle(); return; }
  else if (t === 'copy') {
    const ta = $('code-out'); ta.select();
    try { navigator.clipboard.writeText(ta.value).then(() => toast('세이브 코드를 복사했어요'), () => toast('코드를 길게 눌러 직접 복사해 주세요', '#8a82a6')); } catch (e) { toast('코드를 직접 복사해 주세요', '#8a82a6'); }
    return;
  }
  else if (t === 'del') {
    if (v.confirmDel !== slot) { v.confirmDel = slot; setTimeout(() => { if (v.confirmDel === slot) { v.confirmDel = null; renderTitle(); } }, 3000); }
    else { try { localStorage.removeItem(slotKey(slot)); localStorage.removeItem(slotKey(slot) + '-bak'); } catch (e) { /* 무시 */ } v.confirmDel = null; toast(`${slot}번 슬롯을 지웠어요`); }
  }
  else if (t === 'import') {
    const target = +$('imp-slot').value;
    let st;
    try { st = decodeSave($('code-in').value); } catch (e) { toast('세이브 코드가 올바르지 않아요', '#ff5a5a'); return; }
    if (readSlot(target) && !v.confirmImp) { v.confirmImp = true; v.importSlot = target; v.importOpen = true; renderTitle(); $('code-in').value = encodeSave(st); toast(`${target}번 슬롯에 캐릭터가 있어요. 한 번 더 누르면 덮어써요`, '#ff9f5a'); return; }
    try { localStorage.setItem(slotKey(target), JSON.stringify(st)); } catch (e) { toast('저장할 수 없어요', '#ff5a5a'); return; }
    v.confirmImp = false; v.importOpen = false;
    toast(`${target}번 슬롯으로 가져왔어요: ${st.name}`);
  }
  else if (t === 'bkload') { loadServerBackups(); return; }
  else if (t === 'bkrestore') { restoreServerBackup(slot); return; }
  renderTitle();
}
// v0.38: 서버 세이브 백업 불러오기/복원
async function loadServerBackups() {
  const v = titleView, bk = v.bk || (v.bk = {});
  const nm = ($('bk-name') ? $('bk-name').value : '').trim();
  v.bkOpen = true;
  if (!nm) { toast('캐릭터 이름을 넣어 주세요', '#ff9f5a'); return; }
  bk.name = nm; bk.loading = true; bk.slots = null; renderTitle();
  try {
    const r = await fetch('/api/save?name=' + encodeURIComponent(nm), { cache: 'no-store' });
    const j = await r.json();
    bk.slots = Array.isArray(j.slots) ? j.slots.sort((a, b) => a.slot - b.slot) : [];
  } catch (e) { bk.slots = []; toast('서버에 연결할 수 없어요', '#ff5a5a'); }
  bk.loading = false; renderTitle();
}
async function restoreServerBackup(srcSlot) {
  const v = titleView, bk = v.bk || {};
  const sel = document.querySelector(`.bk-to[data-src="${srcSlot}"]`);
  const target = sel ? +sel.value : 1;
  if (readSlot(target) && v.bkConfirm !== srcSlot + '-' + target) { v.bkConfirm = srcSlot + '-' + target; toast(`${target}번 슬롯에 캐릭터가 있어요. 한 번 더 누르면 덮어써요`, '#ff9f5a'); setTimeout(() => { if (v.bkConfirm === srcSlot + '-' + target) { v.bkConfirm = null; } }, 3000); return; }
  v.bkConfirm = null;
  try {
    const r = await fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: bk.name, slot: srcSlot, getOne: true }) });
    const j = await r.json();
    if (!j.code) { toast('백업을 찾지 못했어요', '#ff5a5a'); return; }
    const st = decodeSave(j.code);
    localStorage.setItem(slotKey(target), JSON.stringify(st));
    toast(`${target}번 슬롯으로 복원했어요: ${st.name}`, '#7fd34a');
    renderTitle();
  } catch (e) { toast('복원하지 못했어요', '#ff5a5a'); }
}
function createChar() {
  const name = ($('new-name').value || '').trim().slice(0, NAME_MAX) || '용사';
  const st = newState();
  st.name = name; st.cls = titleView.cls; st.look = Object.assign(defaultLook(), titleView.look); titleView.look = null;
  S = st;
  st.eq.weapon = genItem(0, 0, 'weapon', CLASSES[st.cls].weapon);
  titleView.mode = 'list';
  startGame(titleView.slot, st);
  introForNewChar();
}
function enterTown(first = false) {
  if (typeof DUEL !== 'undefined' && DUEL.on) { duelForfeit(); return; }
  if (EN.on) endEndless(hero.dead ? '쓰러짐' : '마을로');
  hero.waitRetry = false;
  if (TR && !TR.ending) { towerEnd(false); return; }
  ally = null;
  if (world.trial && !world.trial.done) {
    const tr = TRIAL[world.trial.lv];
    // v0.25.15: 실패해도 각성석은 전부 돌려받아요 (입장료만 사라져요) → 바로 다시 도전 가능
    delete S.trialHold;
    addItem(tr.stone, tr.need);
    for (const k in (tr.items || {})) addItem(k, tr.items[k]);   // v0.38: 3차 추가 재료도 반환
    const extraTxt = Object.keys(tr.items || {}).map(k => `${ITEM_DEFS[k].name} ${tr.items[k]}`).join(' · ');
    toast(`시련 실패... ${ITEM_DEFS[tr.stone].name} ${tr.need}개${extraTxt ? ' · ' + extraTxt : ''}는 모두 돌려받았어요 · 훈련 교관에게 가면 바로 다시 도전할 수 있어요`, '#ff9f5a');
    log(`스킬 각성 시련 실패 · ${ITEM_DEFS[tr.stone].name} ${tr.need}개${extraTxt ? ' · ' + extraTxt : ''} 반환 (입장료만 소모)`, 'bad');
    world.trial = null;
  }
  if (world.rush) { if (!world.rush.done) rushEnd(false); world.rush = null; }
  collectLeftovers();
  world.projs = [];
  scene = 'town';
  level = TOWN_LEVEL;
  resetWorld();
  hero.x = 30; hero.y = GROUND - hero.h; hero.dead = false; hero.safeX = 30;
  hero.hp = stats.hp;
  spawnDummy(); bossFalls = [];
  Sound.setTrack('town');
  banner = { text: '마을', sub: first ? (isTouchUi() ? '상인 앞에서 대화 버튼, 오른쪽 포탈로 출발' : '상인 앞에서 E키, 오른쪽 포탈로 출발') : '체력이 회복됐어요', life: 2, max: 2, color: '#ffe14d' };
  startRebuild();
  uiDirty = true;
  saveState();
}
function enterField(stage) {
  collectLeftovers();
  S.stage = EN.on ? stage : clamp(stage, 1, Math.min(S.maxStage, 100));
  if (S.hard && !EN.on && !hardOpen(S.stage, S.maxStage)) { S.hard = false; toast('여기는 아직 하드가 안 열렸어요 (지역 보스를 노말로 먼저 깨야 해요) · 노말로 갈게요', '#ff9f5a'); }
  if (EN.on) { EN.cur = S.stage; endlessReach(S.stage); }
  scene = 'field';
  access.shop = access.smith = access.enchant = false;
  level = genLevel(S.stage);
  resetWorld();
  hero.x = 20; hero.y = GROUND - hero.h; hero.safeX = 20;
  // v0.49.2: 마법부여사·성기사도 놓치면 다음 스테이지에 다시 나와요
  if (!EN.on && S.stage >= RESCUE_STAGE && !S.enchanterFreed) placeCage('enchant');
  else if (!EN.on && S.stage >= ALLY_STAGE && !S.paladinFreed) placeCage('paladin');
  // v0.39 온보딩: 핵심 NPC는 해당 스테이지부터 구출할 때까지 계속 갇혀 나와요 (놓쳐도 다음 층에)
  if (!level.cage) {
    const ob = [['smith', 'smithFreed', SMITH_STAGE], ['trainer', 'trainerFreed', TRAINER_STAGE], ['museum', 'museumFreed', MUSEUM_STAGE]]
      .find(([k, f, st]) => S.stage >= st && !S[f]);
    if (ob) placeCage(ob[0]);
  }
  level.rough = roughNext && !EN.on; roughNext = false;   // v0.48: 험한 길
  spawnAlly();
  populate();
  placeEvents();
  Sound.setTrack(fieldTrack());
  sfx.portal();
  const reg = REGIONS[regionIndex(S.stage)];
  let sub = isBossStage(S.stage) ? `몬스터 ${world.total}마리를 쓰러뜨리면 보스방이 열려요` : `몬스터 ${world.total}마리를 쓰러뜨리고 맵 끝 포탈로`;
  if (level.evs && level.evs.length) sub = level.evs.map(e => (e.k === 'shop' ? '떠돌이 상인이 지나가고 있어요' : '어딘가에 보물방이 숨어 있어요')).join(' · ');
  if (level.rough) sub = '험한 길! 적이 강하고 보상이 두 배예요';
  if (level.cage) sub = '어딘가에서 누군가 도움을 청하고 있어요...';
  banner = { text: EN.on ? `무한의 지역 ${S.stage}층` : `${isHard() ? '[하드] ' : ''}${reg.name} ${S.stage}`, sub: isHard() ? `몬스터가 ${HARD_SHIFT}스테이지 위만큼 강해요 · 보상 UP` : sub, life: 2.2, max: 2.2, color: EN.on ? '#d0a0ff' : isHard() ? '#ff5a6a' : '#ffffff' };
  uiDirty = true;
  saveState();
}
function enterBoss() {
  setTimeout(spawnAlly, 0);
  collectLeftovers();
  scene = 'boss';
  level = BOSS_ROOM;
  resetWorld();
  hero.x = 30; hero.y = GROUND - hero.h; hero.face = 1;
  const reg = REGIONS[regionIndex(S.stage)];
  const m = spawnMonster(reg.boss, { x: 236, plat: null }, true);
  { const met = S.bossMet || (S.bossMet = {}); m.intro = met[m.name] ? 1.5 : 2.6; met[m.name] = 1; } m.face = -1;   // v0.47: 처음 만나는 보스는 등장 장면을 길게
  world.hasBoss = true; world.total = 0;
  if (willNow()) toast(`도전 의지 ${willN}단계! 공격력 +${Math.round(willN * WILL_ATK * 100)}% · 받는 피해 -${Math.round(willN * WILL_DEF * 100)}%`, '#ffb35a');
  Sound.setTrack('b' + regionIndex(S.stage)); sfx.bossIntro();
  sfx.boss();
  banner = { text: reg.boss.final ? 'TRUE FINAL BOSS' : reg.boss.gate ? 'FINAL BOSS' : reg.boss.divine ? 'DIVINE BOSS' : 'BOSS', sub: `${reg.boss.name} · ${BOSS_PATTERNS[reg.boss.pattern].desc}`, life: 2.2, max: 2.2, color: '#ff5a5a' };
  uiDirty = true;
  saveState();
}
// 바닥에 남은 아이템/골드는 떠날 때 자동으로 챙겨요
// v0.32: 스테이지 다시하기 (보스방이면 보스부터 바로)
const retryOk = () => inCombat() && !TR && !world.trial && !world.rush && !EN.on && !(typeof DUEL !== 'undefined' && DUEL.on);
function retryStage() {
  if (!retryOk()) return;
  const boss = scene === 'boss';
  hero.dead = false; hero.deadT = 0; hero.waitRetry = false; hero.hp = stats.hp; hero.shield = 0; hero.ult = hero.ult || 0;
  if (boss) enterBoss(); else enterField(S.stage);
  hero.hp = stats.hp; hero.inv = Math.max(hero.inv, 1);
  toast(boss ? '보스 다시 도전!' : `${S.stage}스테이지 다시하기`, '#ffe14d');
  uiDirty = true;
}
// v0.49.1: 보스에게 졌을 때 지금 가장 도움이 될 한 가지
function bossTip() {
  const w = S.eq.weapon, L = Object.values(S.eq), g = L.filter(Boolean), need = Math.min(baseTierForStage(S.stage), AWAKEN_TIER - 1), av = g.reduce((a, i) => a + i.lvl, 0) / Math.max(1, g.length);
  if (!w || L.some(i => !i)) return '팁: 비어 있는 장비 칸부터 채워 보세요';
  if (S.stage >= 60 && w.tier < AWAKEN_TIER) return '팁: 성광 조각을 모아 대장장이에게 무기를 각성해 보세요. 훨씬 세져요';
  if (g.some(i => i.tier < need - 1)) return '팁: 오래된 장비가 있어요. 이 근처 스테이지에서 새 장비를 구해 보세요';
  if (av < 7) return '팁: 대장장이에게 장비를 +7까지 강화해 보세요';
  if (!S.items.potion) return '팁: 체력 물약을 챙겨 오면 훨씬 버티기 쉬워요';
  if (S.enchanterFreed && !g.some(i => i.ench)) return '팁: 마법부여사에게 장비 인챈트를 받아 보세요';
  return '팁: 바닥이 빨갛게 빛나면 굴러서 피하세요. 구르는 동안은 안 맞아요';
}
function collectLeftovers() {
  for (const c of world.coins) S.gold += c.v;
  for (const d of world.drops) pickupItem(d, true);
  world.coins = []; world.drops = [];
}

// ===================== 몬스터 =====================
function farmMult() { return !TR && !world.trial && regionClearedFor(S.stage, S.maxStage) ? (S.farm || 1) : 1; }
function cycleFarm() {
  S.farm = FARM_MULTS[(FARM_MULTS.indexOf(S.farm || 1) + 1) % FARM_MULTS.length];
  toast(regionClearedFor(S.stage, S.maxStage) ? `적 수 ×${S.farm} · 다음 스테이지부터 적용돼요` : `적 수 ×${S.farm} · 보스까지 깬 지역에서만 적용돼요`, '#ff9ff3');
  uiDirty = true; saveState();
}
function populate() {
  const reg = REGIONS[regionIndex(S.stage)];
  const limit = level.w - 70;
  const pts = level.spawnPts.filter(p => p.x > 200 && p.x < limit).slice();
  for (let gx = 200; gx < limit; gx += 40) if (solidGroundAt(gx)) pts.push({ x: gx, plat: null });
  pts.sort((a, b) => a.x - b.x);
  // v0.36: 무한층 50층마다 강력한 보스
  if (EN.on && S.stage > 100 && S.stage % EN_MILESTONE === 0) { populateEndlessBoss(reg, pts); return; }
  const n = Math.min(KILLS_PER_STAGE, pts.length);
  const used = new Set();
  // v0.36: 일반 사냥터 미니보스 랜덤 출현
  const miniIdx = (!EN.on && !isBossStage(S.stage) && S.stage >= 5 && !world.trial && !world.rush && !TR && Math.random() < MINIBOSS_CHANCE) ? Math.floor(n / 2) : -1;
  for (let i = 0; i < n; i++) {
    let idx = Math.floor((i + 0.5) * pts.length / n);
    while (used.has(idx)) idx = (idx + 1) % pts.length;
    used.add(idx);
    spawnMonster(pick(reg.mons), pts[idx], false, i === miniIdx);
  }
  if (miniIdx >= 0) { setTimeout(() => { if (inCombat()) { banner = { text: '미니보스 출현!', sub: '강하지만 보상도 두둑해요', life: 2, max: 2, color: '#ff9f5a' }; sfx.boss && sfx.boss(); } }, 300); }
  // 파밍 모드: 같은 자리 근처에 더 소환 (보스까지 깬 지역만)
  const fm = farmMult();
  let extra = 0;
  for (let k = 1; k < fm; k++) for (const idx of used) {
    const p = pts[idx], nx = p.x + (k % 2 ? 18 : -18);
    const ok = p.plat ? nx > p.plat.x + 4 && nx < p.plat.x + p.plat.w - 4 : solidGroundAt(nx);
    spawnMonster(pick(reg.mons), ok ? { x: nx, plat: p.plat } : p, false); extra++;
  }
  world.total = n + extra;
}
// v0.36: 무한층 마일스톤 보스 (호위 몹 몇 + 강력한 보스)
function populateEndlessBoss(reg, pts) {
  const guard = Math.min(4, pts.length);
  const used = new Set();
  for (let i = 0; i < guard; i++) {
    let idx = Math.floor((i + 0.5) * pts.length / guard);
    while (used.has(idx)) idx = (idx + 1) % pts.length;
    used.add(idx);
    spawnMonster(pick(reg.mons), pts[idx], false);
  }
  world.total = guard;
  const bx = Math.min(level.w - 90, 236 + (pts.length ? 0 : 0));
  const m = spawnMonster(reg.boss, { x: bx, plat: null }, true);
  m.maxHp = m.hp = m.maxHp * EN_BOSS_HP; m.atk *= EN_BOSS_ATK;
  m.enBoss = true; m.name = '무한의 수호자'; m.intro = 1.2; m.face = -1;
  world.hasBoss = true; world.bossDead = false;
  Sound.setTrack('b' + regionIndex(100)); sfx.bossIntro && sfx.bossIntro(); sfx.boss();
  banner = { text: `무한의 수호자 · ${S.stage}층`, sub: '강력한 보스를 쓰러뜨리세요! 보상이 가득해요', life: 2.6, max: 2.6, color: '#b25df0' };
}
function spawnMonster(def, pt, boss, mini) {
  const ty = MON_TYPES[def.type];
  const scale = boss ? 4 : mini ? 3 : 2;
  const st = monsterStats(statStage(), boss);
  if (isHard()) st.gold *= HARD_GOLD;
  const w = ty.bw * scale, h = ty.bh * scale;
  const baseY = pt.plat ? pt.plat.y : GROUND;
  const m = {
    name: def.name, dn: def.name, type: def.type, boss, scale, ty, w, h,
    sprite: getSprite(def.type, def.ov),
    x: pt.x - w / 2, y: ty.fly ? Math.max(20, baseY - 60 - rand(0, 20)) : baseY - h,
    homeX: pt.x, homeY: Math.max(26, baseY - 60),   // v0.40: 높은 발판 위 비행 몬스터가 화면 밖에 떠 있던 문제
    vy: 0, kx: 0, onGround: !ty.fly, plat: pt.plat,
    maxHp: st.hp * ty.hpM, hp: st.hp * ty.hpM, atk: st.atk, def: st.def, gold: st.gold, hard: isHard(),
    flash: 0, stun: 0, contactCd: 0.5, hopT: rand(0.3, 1), t: rand(0, 6), hopVx: 0,
    patrolDir: Math.random() < 0.5 ? -1 : 1, patrolT: rand(1.5, 3.5),
    dashCd: 2.5, tele: 0, dash: 0, dashDir: 1, face: -1, awake: false,
    dead: false, deadT: 0,
  };
  if (mini) {   // v0.36: 미니보스 (덩치 크고 튼튼한 일반 몹)
    m.mini = true; m.name = '거대 ' + def.name;
    m.maxHp = m.hp = st.hp * ty.hpM * MINIBOSS_HP;
    m.atk = st.atk * MINIBOSS_ATK; m.gold = st.gold * MINIBOSS_GOLD;
  }
  m.bounds = boss ? [level.wall || 0, level.w - (level.wall || 0)] : surfaceBounds(m);
  if (boss && ty.fly) { m.y = GROUND - 110; m.hoverY = m.y; }
  m.defIdx = boss ? -1 : REGIONS[regionIndex(S.stage)].mons.indexOf(def);
  if (boss && def.final) { m.maxHp *= FINAL_BOSS_HP; m.hp = m.maxHp; m.atk *= FINAL_BOSS_ATK; m.isFinal = true; }
  if (boss) { m.pattern = def.pattern || 'goblinlord'; m.ai = { wait: 1.2, atk: null, last: null, t: 0 }; m.final = !!(def.final || def.gate || def.divine); }
  if (level.rough && !boss) roughMon(m);
  world.mons.push(m);
  return m;
}

function updateMonsters(dt) {
  if (ultFx && ultFx.freeze) return;
  for (const m of world.mons) {
    if (m.dead) { m.deadT += dt; continue; }
    if (m.mirror) { Multi.updateMirror(m, dt); continue; }
    aiT = Multi.targetFor(m) || allyTarget(m);
    updateDots(m, dt);
    if (m.dead) continue;
    m.t += dt; m.flash -= dt; m.stun -= dt; if (m.vulnT > 0) m.vulnT -= dt; m.contactCd -= dt; m.patrolT -= dt;
    m.squash = Math.max(0, (m.squash || 0) - dt * 7);
    const mcx = m.x + m.w / 2;
    const dx = tgtCx() - mcx, dy = (tgtY() + hero.h) - (m.y + m.h);
    const aggro = (aiT || !hero.dead) && Math.abs(dx) < (m.boss ? 230 : 150) && Math.abs(dy) < (m.ty.fly ? 135 : 46);
    if (m.patrolT <= 0) { m.patrolDir *= -1; m.patrolT = rand(1.5, 3.5); }
    const dir = aggro ? Math.sign(dx) || 1 : m.patrolDir;
    let vx = 0;
    const [b0, b1] = m.bounds;
    const canMove = nx => nx >= b0 && nx + m.w <= b1;

    if (m.stun > 0) {
      vx = 0;
    } else if (m.boss) {
      if (!m.awake) { m.intro = (m.intro || 0) - dt; if (m.intro <= 0) { m.awake = true; shake = 0.4; } }
      if (m.awake) vx = updateBoss(m, dt, dir);
    } else if (m.ty.fly) {
      m.face = dir;
      const tx = aggro ? tgtCx() : m.homeX + Math.sin(m.t * 0.8) * 50;
      const ty = (aggro ? tgtY() - 4 : m.homeY) + Math.sin(m.t * 3) * 14;
      vx = clamp((tx - mcx) * 2, -m.ty.speed, m.ty.speed);
      if (m.ty.ghost && aggro) {
        m.tpT = (m.tpT == null ? rand(2, 4) : m.tpT) - dt;
        if (m.tpT <= 0 && Math.abs(dx) > 50) {
          m.tpT = rand(3, 5);
          burst(mcx, m.y + m.h / 2, 10, '#d0a0ff');
          m.x = clamp(tgtCx() + (Math.random() < 0.5 ? -48 : 48) - m.w / 2, 0, level.w - m.w);
          m.y = tgtY() - 10;
          burst(m.x + m.w / 2, m.y + m.h / 2, 10, '#d0a0ff');
        }
      }
      m.y += clamp((ty - m.y) * 1.8, -60, 60) * dt;
      m.face = Math.sign(tx - mcx) || m.face;
    } else if (m.type === 'slime') {
      m.face = dir;
      m.hopT -= dt;
      if (m.onGround && m.hopT <= 0) {
        let hv = dir * m.ty.speed * 1.8;
        if (!canMove(m.x + hv * 0.5)) hv = canMove(m.x - hv * 0.5) && !aggro ? -hv : 0;
        if (hv < 0 !== dir < 0 && !aggro) m.patrolDir *= -1;
        m.vy = -170; m.onGround = false; m.hopT = rand(0.7, 1.3); m.hopVx = hv;
      }
      vx = m.onGround ? 0 : m.hopVx;
    } else {
      m.face = dir;
      const sp = m.ty.speed * (aggro ? 1 : 0.5);
      if (aggro && Math.abs(dx) < 4) vx = 0;
      else if (canMove(m.x + dir * sp * dt * 4)) vx = dir * sp;
      else { vx = 0; if (!aggro) m.patrolDir *= -1; }
    }

    if (!m.boss && !(m.stun > 0)) {   // v0.43: 몬스터마다 다른 기술
      const v0 = vx; vx = monAbility(m, dt, vx, dx, aggro);
      if (m.ab && !m.ty.fly && vx !== v0 && ((vx < 0 && m.x + vx * dt < b0) || (vx > 0 && m.x + m.w + vx * dt > b1))) vx = 0;
    }
    if (m.slowT > 0) vx *= 1 - m.slowF;
    m.x += (vx + m.kx) * dt;
    m.kx *= Math.pow(0.02, dt);
    if (m.boss) m.x = clamp(m.x, b0, b1 - m.w);
    if (m.boss && m.ty.fly) m.y = clamp(m.y, 20, GROUND - m.h);
    if (!m.ty.fly) {
      const wasGround = m.onGround;
      physStep(m, dt);
      if (m.onGround && !wasGround && !m.boss) m.bounds = surfaceBounds(m);
    }
    // 맵 양 끝(보스방은 벽 안쪽) 밖으로는 못 나가요
    { const lo = level.wall || 0; m.x = clamp(m.x, lo, level.w - lo - m.w); }
    if (m.y > H + 20) {
      // v0.22: 90 이후에는 떨어져도 죽지 않고 다시 올라와요
      if (S.stage > 90 && !TR && !m.mirror) { const gx = clamp(heroCx() + (Math.random() < 0.5 ? -60 : 60), 20, level.w - 40); m.x = solidGroundAt(gx) ? gx : clamp(hero.x, 20, level.w - 40); m.y = GROUND - m.h - 60; m.vy = 0; m.kx = 0; burst(m.x + m.w / 2, m.y + m.h, 10, '#ff5a5a'); floaters.push({ x: m.x + m.w / 2, y: m.y - 6, text: '복귀!', color: '#ff9f9f', size: 8, life: 0.8, max: 0.8 }); continue; }
      fellInPit(m); continue;
    }

    // 몸통 박치기
    if (!hero.dead && hero.inv <= 0 && m.contactCd <= 0 && !(m.burrow > 0) && !(m.fade < 0.6) && overlap(heroBox(), m)) { m.contactCd = 0.8; hurtHero(m); }
  }
  aiT = null;
  world.mons = world.mons.filter(m => !(m.dead && m.deadT > 0.5));
}
function fellInPit(m) {
  Multi.onKill(m);
  m.dead = true; m.deadT = 1;
  if (m.minion) return;
  gainXp(monsterXp(statStage(), m.boss) * (isHard() ? HARD_XP : 1));
  const g = Math.round(m.gold * (1 + stats.gold / 100));
  S.gold += g;
  floaters.push({ x: clamp(m.x, 20, level.w - 20), y: GROUND - 20, text: `추락! +${fmt(g)}G`, color: '#ffcd75', size: 9, life: 1, max: 1 });
  sfx.coin();
  S.kills++; qKill(m);
  if (m.boss) world.bossDead = true; else world.kills++;
  checkClear();
  uiDirty = true;
}

function damageMon(m, mult, knockDir, knock = 1, proc = true) {
  if (m.dead) return;
  if (m.burrow > 0) return;
  if (mobGuarded(m, knockDir)) {   // v0.43: 방패 든 몬스터는 앞에서 때리면 거의 안 아파요
    mult *= 0.2; knock = 0;
    if (!(m.gdT > T)) { m.gdT = T + 0.25; sfx.hit(); floaters.push({ x: m.x + m.w / 2, y: m.y - 14, text: '막음!', color: '#c0d0dc', size: 9, life: 0.5, max: 0.5 }); sparks.push({ x: m.x + m.w / 2 - knockDir * m.w * 0.5, y: m.y + m.h / 2, life: 0.12, max: 0.12, size: 10, color: '#e8f4ff' }); }
  }
  const mult0 = mult;   // v0.26: 결투(실력전)는 스킬 기본 배율만 써요
  const crit = !allyHitting && (ultCrit || Math.random() * 100 < stats.crit);
  if (crit) S.stat.crits++;
  if (TR) mult *= towerDmgMult(m);
  if (TR && crit && TR.augs.boom && !towerProc) {
    towerProc = true; burst(m.x + m.w / 2, m.y + m.h / 2, 10, '#ffe14d');
    for (const o of world.mons) if (!o.dead && o !== m && Math.abs(o.x + o.w / 2 - (m.x + m.w / 2)) < 40 && Math.abs(o.y - m.y) < 40) damageMon(o, 0.4, Math.sign(o.x - m.x) || 1, 0.5, false);
    towerProc = false;
  }
  if (m.vulnT > 0) mult *= 1.3;
  if (autoActive()) mult *= autoDmg();
  mult *= 1 + WILL_ATK * willNow();
  if (hero.rageT > 0 && !allyHitting) mult *= hero.rageMul || 1;
  if (!TR && !allyHitting && S.buff.atk && S.buff.atk.t > 0) mult *= 1 + S.buff.atk.v;
  if (!TR && !allyHitting) mult *= passiveDmgMul(m);
  let dmg = Math.max(1, dmgCalc(stats.atk, m.def) * mult * rand(0.9, 1.1) * (crit ? stats.critDmg / 100 : 1));
  if (devOn('onehit')) dmg = Math.max(dmg, m.hp + 1);
  if (!allyHitting && !TR && dmg > (S.stat.bestHit || 0)) S.stat.bestHit = dmg;
  if (m.pvp) duelHit(m, dmg, mult0, crit, knockDir); else if (m.mirror) Multi.hit(m, dmg, knockDir); else m.hp -= dmg;
  if (!allyHitting) dpsAdd(Math.min(dmg, Math.max(0, m.hp + dmg)));
  m.flash = 0.1;
  if (m.boss) { m.kx = knockDir * 30 * knock; if (!m.awake) { m.awake = true; } }
  else if (knock > 0) { m.kx = knockDir * 130 * knock; m.stun = 0.18 + 0.08 * knock; if (!m.ty.fly && m.onGround) { m.vy = -60 * knock; m.onGround = false; } }
  const cx = m.x + m.w / 2;
  const cy = m.y + m.h / 2;
  const big = dmg >= 1e7 ? 3 : dmg >= 1e6 ? 2 : dmg >= 1e5 ? 1 : 0;
  floaters.push({ x: cx + rand(-6, 6), y: m.y - 4, text: m.pvp ? (duelEst || '빗나감') : fmtDmg(dmg), color: big === 3 ? '#ffd86b' : big === 2 ? '#ff4d4d' : crit ? '#ffe14d' : big === 1 || mult > 1.5 ? '#ff9f1c' : '#ffffff',
    size: ((crit ? 15 : 10) + [0, 2, 4, 6][big]) * [0.8, 1, 1.2][S.fx.size != null ? S.fx.size : 1], life: 0.75 + big * 0.15, max: 0.75 + big * 0.15, pop: true, jit: big >= 2, glow: big === 3 });
  burst(cx, cy, crit ? 12 : 5, crit ? '#ffe14d' : '#ffffff');
  m.squash = 1;
  sparks.push({ x: cx + rand(-4, 4), y: cy + rand(-4, 4), life: 0.12, max: 0.12, size: crit ? 12 : 7, color: crit ? '#ffe14d' : cosSparkColor('#ffffff') });
  if (proc) hitStop = Math.max(hitStop, (crit ? 0.09 : 0.04) * fxMul());
  const showCrit = crit && (!S.fx.calm || T - critFxT > 0.7);
  if (showCrit) critFxT = T;
  if (crit) {
    if (showCrit && S.fx.critFlash && fxMul() > 0) critFlash = 0.07 * fxMul(); shake = Math.max(shake, 0.14 * fxMul());
    slashes.push({ x: cx, y: cy, ang: knockDir > 0 ? -0.7 : 0.7, life: 0.18, max: 0.18, len: Math.max(30, m.w * 1.6) });
    if (showCrit && S.fx.critText) floaters.push({ x: cx, y: m.y - 18, text: 'CRITICAL!', color: '#ffe14d', size: 9, life: 0.6, max: 0.6 });
    if (S.fx.critSound && showCrit) sfx.crit2(); else sfx.hitW(S.eq.weapon ? S.eq.weapon.wtype : 'none');
  } else sfx.hitW(S.eq.weapon ? S.eq.weapon.wtype : 'none');
  if (proc && S.eq.weapon && S.eq.weapon.tier >= AWAKEN_TIER) hero.ult = Math.min(ULT_MAX, (hero.ult || 0) + (crit ? ULT_PER_CRIT : ULT_PER_HIT) * setUltMul());
  if (m.mirror) return;
  if (m.hp <= 0) { killMonster(m); return; }
  if (proc && stats.wench) applyElement(m, dmg, mult);
  if (proc) passiveOnHit(m, dmg);
  if (proc && crit && !m.dead) setOnCrit(m);
}

// ---------- 속성 (인챈트) ----------
function elementMul(k) {
  const reg = REGIONS[regionIndex(S.stage)];
  return reg.weak === k ? 1.5 : reg.resist === k ? 0.5 : 1;
}
function applyElement(m, dmg, mult) {
  const { k, v } = stats.wench;
  enchHitFx(m, k);
  const wm = elementMul(k);
  if (wm !== 1 && (m.weakT || 0) <= 0) {
    m.weakT = 1.5;
    floaters.push({ x: m.x + m.w / 2, y: m.y - 16, text: wm > 1 ? '약점!' : '저항', color: wm > 1 ? ENCHANTS[k].color : '#8a82a6', size: 9, life: 0.8, max: 0.8 });
  }
  if (k === 'fire') m.burn = { t: 3, dps: dmg * v * wm };
  else if (k === 'poison') m.pois = { t: 4, n: Math.min(5, ((m.pois && m.pois.n) || 0) + 1), per: stats.atk * v * wm };
  else if (k === 'ice') {
    m.slowT = 2; m.slowF = v;
    m.hp -= dmg * 0.1 * wm;
    if (m.hp <= 0) killMonster(m);
  } else if (k === 'bolt' && Math.random() < v) {
    const cx = m.x + m.w / 2;
    const tg = world.mons.filter(o => o !== m && !o.dead && Math.abs(o.x + o.w / 2 - cx) < 90).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x)).slice(0, 2);
    for (const o of tg) {
      zaps.push({ x1: cx, y1: m.y + m.h / 2, x2: o.x + o.w / 2, y2: o.y + o.h / 2, life: 0.2 });
      damageMon(o, mult * 0.5 * wm, Math.sign(o.x - m.x) || 1, 0.3, false);
    }
    if (tg.length) sfx.thunder();
  }
}
function updateDots(m, dt) {
  let d = 0;
  if (m.burn) { d += m.burn.dps * dt; m.burn.t -= dt; if (m.burn.t <= 0) m.burn = null; else if (Math.random() < dt * 12) parts.push({ x: m.x + rand(0, m.w), y: m.y + rand(0, m.h), vx: 0, vy: rand(-40, -20), g: 0, life: 0.4, max: 0.4, color: pick(['#ff6a1a', '#ffcd75']), size: 2 }); }
  if (m.pois) { d += m.pois.n * m.pois.per * dt; m.pois.t -= dt; if (m.pois.t <= 0) m.pois = null; else if (Math.random() < dt * 6) parts.push({ x: m.x + rand(0, m.w), y: m.y + m.h, vx: 0, vy: rand(-25, -10), g: 0, life: 0.6, max: 0.6, color: '#7fd34a', size: 2 }); }
  if (m.slowT > 0) m.slowT -= dt;
  m.weakT = (m.weakT || 0) - dt;
  if (!d) return;
  m.hp -= d; dpsAdd(d); m.dotAcc = (m.dotAcc || 0) + d; m.dotT = (m.dotT || 0) - dt;
  if (m.dotT <= 0) {
    m.dotT = 0.5;
    floaters.push({ x: m.x + m.w / 2 + rand(-6, 6), y: m.y, text: fmt(m.dotAcc), color: m.burn ? '#ff9f5a' : '#a7f070', size: 8, life: 0.5, max: 0.5 });
    m.dotAcc = 0;
  }
  if (m.hp <= 0) killMonster(m);
}

function killMonster(m) {
  if (m.dummy) { dummyDown(m); return; }
  if (TR) { towerKill(m); return; }
  if (world.trial && m.trialGuard) { m.dead = true; m.deadT = 0; m.hp = 0; trialSuccess(); return; }
  if (world.rush && m.rushBoss) { rushKill(m); return; }   // v0.31: 보스 러시
  Multi.onKill(m);
  m.dead = true; m.deadT = 0; m.hp = 0;
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
  sfx.kill();
  burst(cx, cy, 18, '#f4f4f4');
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; parts.push({ x: cx, y: cy, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, g: 0, life: 0.25, max: 0.25, color: '#ffffff', size: 2 }); }
  if (m.boss) { slowT = 0.9; flashT = Math.max(flashT, 0.4); shake = 0.6; }
  if (m.minion) { world.coins.push({ x: cx, y: cy, vx: rand(-40, 40), vy: -120, v: m.gold * 0.3, t: 0 }); gainXp(monsterXp(S.stage, false) * 0.2); return; }
  mobOnDeath(m);
  S.kills++; qKill(m);
  codexMon(m);
  passiveOnKill(m, cx, cy);
  if (m.mimic) {
    S.stat.mimic = (S.stat.mimic || 0) + 1;
    gainXp(monsterXp(S.stage, false) * 4);
    for (let i = 0; i < 10; i++) world.coins.push({ x: cx, y: cy, vx: rand(-70, 70), vy: rand(-180, -90), v: m.gold / 10, t: 0 });
    dropItem(genItem(rollTier(S.stage), rollRarity(2, 2)), cx, cy);
    if (Math.random() < 0.5) dropItem(genItem(rollTier(S.stage), rollRarity(2, 2)), cx, cy);
    floaters.push({ x: cx, y: cy - 16, text: '미믹 처치! 보상 듬뿍', color: '#ffe14d', size: 10, life: 1.2, max: 1.2 });
    uiDirty = true; return;
  }
  if (m.boss) S.stat.boss++;
  if (Multi.active() && Multi.count() > 0) S.stat.coop++;
  gainXp(monsterXp(statStage(), m.boss) * (isHard() ? HARD_XP : 1));
  const total = m.gold * (1 + stats.gold / 100);
  const n = m.boss ? 14 : randi(2, 4);
  if (m.boss) world.mons.forEach(o => { if (o.minion && !o.dead) { o.dead = true; o.deadT = 0; } });
  for (let i = 0; i < n; i++) world.coins.push({ x: cx, y: cy, vx: rand(-70, 70), vy: rand(-180, -90), v: total / n, t: 0 });
  if (m.boss) {
    for (let i = 0; i < 2; i++) {
      const rr = S.transUnlocked && S.stage >= DIVINE_STAGE && Math.random() < TRANS_BOSS_CHANCE * (isHard() ? 2 : 1) ? TRANS : Math.random() < MYTH_BOSS_CHANCE * (isHard() ? 2 : 1) ? MYTH : rollRarity(isHard() ? 3 : 2, 1);
      dropItem(genItem(rollTier(S.stage), rr), cx, cy);
    }
    if (S.stage >= DIVINE_STAGE && Math.random() < DIVINE_BOSS_CHANCE) dropMat('divine', cx, cy, 1);
    if (isHard() && S.stage >= HARD_CORE_STAGE && Math.random() < HARD_CORE_BOSS) dropMat('hardCore', cx, cy, 1);
    if (isHard()) dropMat('abyss', cx, cy, randi(3, 6));
    if (EN.on && Math.random() < INF_ESS_BOSS) dropMat('infEssence', cx, cy, 1);
    if (S.stage === 100 && !EN.on && !TR && !world.trial && Math.random() < (isHard() ? GOD_SHARD_HARD : GOD_SHARD_CHANCE)) dropMat('godShard', cx, cy, 1);
    // v0.33: 무한모드 층별 보너스 — 각성석/재료 보너스 대폭 증가
    const enFloor = EN.on ? Math.max(0, S.stage - 100) : 0;
    const awkM = (isHard() || EN.on ? 2 : 1) + enFloor * 0.02;   // 무한 10층마다 +20%
    if (S.stage >= 10 && Math.random() < AWK1_CHANCE * awkM) dropMat('awk1', cx, cy, 1);
    if (S.stage >= 55 && Math.random() < AWK2_CHANCE * awkM) dropMat('awk2', cx, cy, 1);
    if (S.stage >= SHARD_STAGE) dropMat('shard', cx, cy, EN.on ? randi(4, 6) + Math.floor(enFloor / 20) : S.stage >= LATE_AWK_STAGE ? randi(3, 5) : randi(1, 2));
    // v0.33: 무한모드 고층 보너스 드롭
    if (EN.on) {
      if (enFloor >= 20 && Math.random() < 0.06 + enFloor * 0.001) dropMat('divine', cx, cy, 1);         // 20층+ 신성석
      if (enFloor >= 30 && Math.random() < 0.03 + enFloor * 0.0005) dropMat('hardCore', cx, cy, 1);      // 30층+ 심연의 핵
      if (enFloor >= 30 && Math.random() < 0.05 + enFloor * 0.0008) dropMat('awk3', cx, cy, 1);          // 130층+ 최고급 각성석 (v0.37)
      if (enFloor >= 50 && Math.random() < 0.04) dropMat('crystal', cx, cy, randi(2, 4));                // 50층+ 결정
    }
    if (S.stage >= LATE_AWK_STAGE && !TR && !world.trial && Math.random() < LATE_AWK_BOSS) dropItem(genItem(AWAKEN_TIER, rollRarity(2, 1)), cx, cy);
    if (!TR && Math.random() < 0.08) dropMat(rollBuffKey(), cx, cy, 1);
    if (S.stage >= ENH_CRYSTAL_STAGE && !TR) dropMat('crystal', cx, cy, randi(1, 2) + Math.floor(S.stage / 40));
    if (S.enchanterFreed && S.stage >= RESCUE_STAGE) { dropMat(pick(Object.keys(ELEMENT_NAMES)), cx, cy, randi(2, 3)); dropMat('mana', cx, cy, randi(1, 2)); }
    // v0.36: 무한의 수호자(마일스톤 보스) 추가 보상
    if (m.enBoss) {
      const mile = Math.floor(S.stage / EN_MILESTONE);   // 150→3, 200→4 ...
      dropMat('divine', cx, cy, 3); dropMat('hardCore', cx, cy, 2); dropMat('infEssence', cx, cy, 2);
      dropMat('awk2', cx, cy, 2); dropMat('awk3', cx, cy, randi(1, 2)); dropMat('crystal', cx, cy, randi(5, 8));
      if (Math.random() < 0.5) dropMat('godShard', cx, cy, 1);
      if (Math.random() < 0.3 + mile * 0.05) dropMat('secret', cx, cy, 1);
      dropItem(genItem(AWAKEN_TIER, rollRarity(3, 2)), cx, cy);
      if (typeof addGems === 'function') addGems(30 + mile * 10, '무한의 수호자');
      flashT = 1; slowT = 1; banner = { text: '무한의 수호자 처치!', sub: '보상이 쏟아져요 · 다음 층으로', life: 3, max: 3, color: '#b25df0' };
    }
    world.bossDead = true;
    Sound.setTrack(null); if (!TR && !world.trial) sfx.fanfare(); setTimeout(() => { if (inCombat() && world.bossDead) Sound.setTrack(fieldTrack()); }, 1800);
    world.eprojs = []; world.hazards = [];
    for (const mm of world.mons) if (mm.minion && !mm.dead) { mm.dead = true; mm.deadT = 0; burst(mm.x + mm.w / 2, mm.y + mm.h / 2, 8, '#ffffff'); }
  } else {
    world.kills++;
    if (Math.random() < DROP_CHANCE * (1 + luckV()) * (isHard() ? 1.3 : 1)) dropItem(genItem(rollTier(S.stage), rollRarity(isHard() ? 1 : 0)), cx, cy);
    const lk = (1 + luckV()) * (isHard() ? HARD_MAT : 1);
    if (S.stage >= SHARD_STAGE && Math.random() < SHARD_CHANCE * lk * shardMul()) dropMat('shard', cx, cy, 1);
    const enFloorM = EN.on ? Math.max(0, S.stage - 100) : 0;
    const awkM = (isHard() || EN.on ? 2 : 1) + enFloorM * 0.02;
    if (S.stage >= 10 && !TR && Math.random() < AWK1_MOB * awkM) dropMat('awk1', cx, cy, 1);
    if (S.stage >= 55 && !TR && Math.random() < AWK2_MOB * awkM) dropMat('awk2', cx, cy, 1);
    if (S.stage >= LATE_AWK_STAGE && !TR && Math.random() < LATE_AWK_MOB * lk) dropItem(genItem(AWAKEN_TIER, rollRarity(1, 0)), cx, cy);
    if (S.stage >= DIVINE_STAGE && Math.random() < DIVINE_CHANCE * lk) dropMat('divine', cx, cy, 1);
    // v0.33: 무한모드 고층 고등급 장비 확률 증가
    if (EN.on && enFloorM >= 30 && Math.random() < 0.003 + enFloorM * 0.00005) dropItem(genItem(AWAKEN_TIER, rollRarity(2, 1)), cx, cy);
    if (EN.on && enFloorM >= 30 && Math.random() < 0.004 + enFloorM * 0.00003) dropMat('awk3', cx, cy, 1);   // v0.37: 최고급 각성석 (무한 몹)
    if (isHard() && S.stage >= HARD_CORE_STAGE && Math.random() < HARD_CORE_CHANCE * (1 + luckV())) dropMat('hardCore', cx, cy, 1);
    if (isHard() && Math.random() < ABYSS_CHANCE * (1 + luckV())) dropMat('abyss', cx, cy, 1);
    if (EN.on && Math.random() < INF_ESS_CHANCE * (1 + luckV())) dropMat('infEssence', cx, cy, 1);
    if (S.stage >= 40 && !TR && Math.random() < 0.006 * lk) dropMat('crystal', cx, cy, 1);
    if (S.stage <= SECRET_STAGE_MAX && Math.random() < SECRET_CHANCE * (autoActive() ? SECRET_AUTO_MULT : 1) * (1 + luckV() * 0.3)) dropMat('secret', cx, cy, 1);
    if (S.enchanterFreed && S.stage >= RESCUE_STAGE && Math.random() < STONE_CHANCE * lk) dropMat(Math.random() < 0.3 ? 'mana' : pick(Object.keys(ELEMENT_NAMES)), cx, cy, 1);
    // v0.36: 미니보스 추가 보상
    if (m.mini) {
      S.stat.mini = (S.stat.mini || 0) + 1;
      for (let i = 0; i < 6; i++) world.coins.push({ x: cx, y: cy, vx: rand(-70, 70), vy: rand(-180, -90), v: m.gold * 0.4, t: 0 });
      dropItem(genItem(rollTier(S.stage), rollRarity(2, 1)), cx, cy);
      if (Math.random() < 0.5) dropItem(genItem(rollTier(S.stage), rollRarity(2, 1)), cx, cy);
      dropMat('crystal', cx, cy, randi(2, 4));
      if (S.stage >= 10 && Math.random() < 0.25) dropMat('awk1', cx, cy, 1);
      if (S.stage >= 40 && Math.random() < 0.15) dropMat('divine', cx, cy, 1);
      burst(cx, cy, 24, '#ff9f5a'); flashT = Math.max(flashT, 0.4); shake = 0.3;
      floaters.push({ x: cx, y: cy - 16, text: '미니보스 처치! 보상 듬뿍', color: '#ff9f5a', size: 10, life: 1.4, max: 1.4 });
    }
  }
  checkClear();
  uiDirty = true;
}

function checkClear() {
  if (world.cleared || !inCombat() || world.trial || world.rush || level.vault) return;
  if (TR) { towerCheckClear(); return; }
  if (world.kills < world.total) return;
  if (world.hasBoss && !world.bossDead) return;
  world.cleared = true; if (scene === 'boss' || !isBossStage(S.stage)) qEv('clear'); evOnClear();
  const breg = REGIONS[regionIndex(S.stage)];
  if (scene === 'boss' && !TR) storyOnBossClear(S.stage, breg);
  if (scene === 'boss' && breg.boss.gate && !S.ending) {
    S.ending = true;
    setTimeout(() => { banner = { text: '최종장 개방', sub: `${S.name}, 세계의 끝 너머로 빛의 길이 열렸어요... (81~100스테이지)`, life: 4.5, max: 4.5, color: '#fff4c2' }; sfx.clear(); }, 2600);
    log('<b>종말의 거신 처치!</b> 세계의 끝 너머 <b style="color:#fff4c2">최종장</b>이 열렸어요.', 'great');
  }
  if (scene === 'boss' && S.stage === TRANS_UNLOCK_STAGE && !S.transUnlocked) {
    S.transUnlocked = true;
    setTimeout(() => { banner = { text: '새로운 힘이 깨어났다', sub: '초월 등급 해금! 신화 3개를 합성하면 초월이 돼요', life: 4.5, max: 4.5, color: '#fff4c2' }; flashT = 1; sfx.myth(); }, 2600);
    log('<b style="color:#fff4c2">초월 등급</b>이 해금됐어요! 신화 3개 합성, 또는 최종장 보스에게서 아주 드물게', 'great');
  }
  if (scene === 'boss' && breg.boss.final && !S.trueEnding && S.stage <= 100) {
    S.trueEnding = true;
    setTimeout(() => { banner = { text: 'TRUE ENDING', sub: `${S.name}, 신의 옥좌에 올랐어요! 이제부터는 무한 모드예요`, life: 5, max: 5, color: '#ffffff' }; flashT = 1.2; sfx.clear(); }, 2600);
    log('<b>창조신의 그림자 처치!</b> 진엔딩을 봤어요. 이후 스테이지는 무한 모드예요.', 'great');
  }
  if (scene === 'field' && isBossStage(S.stage)) {
    // 보스 스테이지: 몬스터를 다 잡으면 보스방 포탈
    sfx.portal();
    banner = { text: '보스방이 열렸어요!', sub: '맵 오른쪽 끝 붉은 포탈로 들어가세요', life: 2.4, max: 2.4, color: '#ff7a7a' };
    return;
  }
  if (EN.on) {
    hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.5); sfx.clear();
    const nx = nextRank(S.stage + 1);
    const nxTxt = nx ? ` · 다음 ${nx.name}까지 ${nx.min - S.stage - 1}층` : '';
    banner = { text: `무한의 지역 ${S.stage}층 클리어!`, sub: `포탈로 ${S.stage + 1}층으로${nxTxt}`, life: 2.2, max: 2.2, color: '#b25df0' };
    saveState(); return;
  }
  if (isHard()) {
    S.hardClr = S.hardClr || {};
    const first = !S.hardClr[S.stage];
    S.hardClr[S.stage] = 1;
    hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.5); sfx.clear();
    let sub = '맵 오른쪽 끝 포탈로 가세요!';
    if (first && isBossStage(S.stage) && scene === 'boss') { if (typeof addGems === 'function') addGems(HARD_GEMS); sub = `하드 보스 첫 처치! 💎 ${HARD_GEMS}`; log(`하드 ${S.stage} 보스 첫 처치! 💎 ${HARD_GEMS}`, 'great'); }
    banner = { text: 'HARD CLEAR!', sub, life: 2.4, max: 2.4, color: '#ff5a6a' };
    log(`하드 ${S.stage} 클리어!`, 'good');
    saveState(); return;
  }
  const wasNew = S.stage + 1 > S.maxStage && S.stage < 101;
  S.maxStage = Math.max(S.maxStage, Math.min(101, S.stage + 1));
  if (wasNew && S.boxBuys) { S.boxBuys = 0; }   // 새 최고 스테이지: 상자 가격 원래대로
  hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.5);
  sfx.clear();
  const unlocked = wasNew ? SKILLS.find(sk => sk.unlock === S.stage + 1) : null;
  banner = { text: 'STAGE CLEAR!', sub: unlocked ? `새 스킬 해금: ${skillBase(unlocked).name}` : '맵 오른쪽 끝 포탈로 가세요!', life: 2.4, max: 2.4, color: '#ffe14d' };
  log(`스테이지 ${S.stage} 클리어!`, 'good');
  if (unlocked) { log(`새 스킬 <b>${skillBase(unlocked).name}</b> 해금! (${unlocked.hot}번 키)`, 'great'); toast(`새 스킬 해금: ${skillBase(unlocked).name}`, '#ffe14d'); }
  saveState();
}

// ===================== 보스 패턴 =====================
// 보스는 "걷기 → 기술 → 걷기 → 기술..." 순서로 움직여요. 체력이 절반 아래면 분노해서 더 자주 공격해요.
const enemyDmg = (m, mult) => Math.max(1, dmgCalc(m.atk * mult, stats.def) * rand(0.9, 1.1));
function eShoot(m, o) { world.eprojs.push(Object.assign({ g: 0, life: 4, w: 6, h: 6, vy: 0, dmg: enemyDmg(m, o.mult || 0.8), pow: m.atk * (o.mult || 0.8) }, o)); }
function hazard(m, o) { world.hazards.push(Object.assign({ warn: 0.8, active: 0.35, t: 0, y: GROUND - (o.h || 40), dmg: enemyDmg(m, o.mult || 1), pow: m.atk * (o.mult || 1) }, o)); }
const bossCx = m => m.x + m.w / 2;
// 같은 기술도 보스에 따라 모양이 달라요
const KIND = (m, base, def) => (({
  pillars: { demon: 'dark', kraken: 'tentacle', chaos: 'dark', apocalypse: 'dark' },
  icicles: { warden: 'shard', starlord: 'shard', apocalypse: 'shard' },
  spores:  { kraken: 'ink' },
  orbs:    { kraken: 'bubble', warden: 'torb', starlord: 'torb' },
})[base] || {})[m.pattern] || def;

const BOSS_ATTACKS = {
  // 돌진: 번쩍이며 준비했다가 빠르게 돌진
  dash: {
    start(m, a) { m.tele = 0.7; a.t = 1.5; },
    update(m, a, dt) {
      if (m.tele > 0) { m.tele -= dt; if (m.tele <= 0) { m.dash = 0.55; m.dashDir = Math.sign(tgtCx() - bossCx(m)) || 1; shake = 0.2; sfx.hurt(); } return 0; }
      if (m.dash > 0) { m.dash -= dt; return m.dashDir * 220; }
      a.t = 0; return 0;
    },
  },
  // 점프 내려찍기: 착지하면 양옆으로 충격파
  jumpslam: {
    start(m, a) { m.vy = -360; m.onGround = false; a.air = true; a.vx = clamp((tgtCx() - bossCx(m)) / 0.95, -170, 170); a.t = 9; },
    update(m, a) {
      if (!a.air) return 0;
      if (!m.onGround) return a.vx;
      a.air = false; a.t = 0.6; shake = 0.45; sfx.boss();
      for (const d of [-1, 1]) eShoot(m, { kind: 'shock', x: bossCx(m) - 6, y: GROUND - 10, w: 12, h: 10, vx: d * 170, life: 1.2, mult: 0.9 });
      burst(bossCx(m), GROUND - 2, 16, '#c8a878');
      return 0;
    },
  },
  // 졸개 소환 (최대 4마리)
  summon: {
    start(m, a) { m.tele = 0.5; a.t = 1.1; a.done = false; },
    update(m, a, dt) {
      m.tele = Math.max(0, m.tele - dt);
      if (!a.done && a.t < 0.6) {
        a.done = true;
        const alive = world.mons.filter(x => x.minion && !x.dead).length;
        const reg = REGIONS[regionIndex(S.stage)];
        const type = m.pattern === 'mummy' ? reg.mons.find(x => x.type === 'skeleton') || reg.mons[0] : reg.mons.find(x => x.type === 'slime') || reg.mons[0];
        for (let i = 0; i < Math.min(2, 4 - alive); i++) {
          const mm = spawnMonster(type, { x: clamp(bossCx(m) + (i ? 34 : -34), m.bounds[0] + 10, m.bounds[1] - 20), plat: null }, false);
          mm.minion = true; mm.bounds = m.bounds.slice(); mm.y -= 20; mm.vy = -120; mm.onGround = false;
          burst(mm.x + mm.w / 2, mm.y + mm.h / 2, 10, '#d0a0ff');
        }
        sfx.portal();
      }
      return 0;
    },
  },
  // 3연속 투척 (뼈 / 단검)
  throw3: {
    start(m, a) { a.t = 1.3; a.n = 0; a.cd = 0.35; },
    update(m, a, dt) {
      a.cd -= dt;
      if (a.cd <= 0 && a.n < 3) {
        a.cd = 0.25; a.n++;
        const d = Math.sign(tgtCx() - bossCx(m)) || 1, dist = Math.abs(tgtCx() - bossCx(m));
        eShoot(m, { kind: m.pattern === 'goblinlord' ? 'dagger' : 'bone', x: bossCx(m), y: m.y + 10, vx: d * clamp(dist * 1.1, 80, 230) * rand(0.8, 1.2), vy: -230, g: 480, mult: 0.7 });
        sfx.swing();
      }
      return 0;
    },
  },
  // 발밑에서 솟는 기둥 (모래 / 어둠)
  pillars: {
    start(m, a) {
      a.t = 1.6;
      const kind = KIND(m, 'pillars', 'sand');
      for (const i of [0, -1, 1]) hazard(m, { kind, x: tgtCx() - 10 + i * 60, w: 20, h: 70, warn: 0.8 + Math.abs(i) * 0.2, active: 0.4, mult: 1.1 });
    },
  },
  // 하늘에서 떨어지는 고드름
  icicles: {
    start(m, a) {
      a.t = 1.9;
      const kind = KIND(m, 'icicles', 'ice');
      // 가운데 + 양옆 70px 간격: 사이사이에 피할 자리가 항상 있어요
      for (const o of [0, -70, 70, -140, 140]) hazard(m, { kind, x: tgtCx() - 6 + o, w: 12, h: GROUND, y: 0, warn: 0.7 + Math.abs(o) / 70 * 0.1, active: 0.3, mult: 0.9 });
    },
  },
  // 따라오는 독 포자
  spores: {
    start(m, a) {
      a.t = 1.4;
      const d = Math.sign(tgtCx() - bossCx(m)) || 1;
      for (let i = 0; i < 4; i++) eShoot(m, { kind: KIND(m, 'spores', 'spore'), x: bossCx(m), y: m.y + 8, vx: d * rand(30, 70), vy: rand(-70, -20), life: 4.5, w: 7, h: 7, mult: 0.6, homing: true });
      sfx.skill();
    },
  },
  // 바닥에 남는 독 구름
  cloud: {
    start(m, a) { a.t = 1.2; hazard(m, { kind: 'poison', x: tgtCx() - 32, w: 64, h: 26, warn: 0.6, active: 3, mult: 0.45 }); },
  },
  // 불꽃 브레스
  breath: {
    start(m, a) {
      m.tele = 0.6; a.t = 1.8;
      const d = Math.sign(tgtCx() - bossCx(m)) || 1;
      m.face = d; a.lockFace = d;
      hazard(m, { kind: 'fire', x: d > 0 ? m.x + m.w - 4 : m.x - 136, w: 140, h: 36, warn: 0.6, active: 1.1, mult: 0.5 });
    },
    update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); m.face = a.lockFace; return 0; },
  },
  // 운석 낙하
  meteor: {
    start(m, a) {
      a.t = 2.1;
      const mo = rand(-30, 30);
      for (let i = 0; i < 5; i++) hazard(m, { kind: 'meteor', x: tgtCx() - 8 + mo + (i - 2) * 62, w: 16, h: GROUND, y: 0, warn: 0.8 + i * 0.14, active: 0.3, mult: 1 });
      sfx.special();
    },
  },
  // 순간이동 후 베기
  teleport: {
    start(m, a) { a.t = 1.1; a.phase = 0; },
    update(m, a, dt) {
      if (a.phase === 0 && a.t < 0.8) {
        a.phase = 1;
        burst(bossCx(m), m.y + m.h / 2, 14, '#b25df0');
        m.x = clamp(tgtCx() - tgtFace() * 60 - m.w / 2, m.bounds[0], m.bounds[1] - m.w);
        burst(bossCx(m), m.y + m.h / 2, 14, '#b25df0');
        sfx.portal(); m.tele = 0.35;
      }
      if (a.phase === 1) { m.tele = Math.max(0, m.tele - dt); if (m.tele <= 0) { a.phase = 2; m.dash = 0.3; m.dashDir = Math.sign(tgtCx() - bossCx(m)) || 1; sfx.hurt(); } }
      if (m.dash > 0) { m.dash -= dt; return m.dashDir * 250; }
      return 0;
    },
  },
  // 사방으로 퍼지는 어둠 구슬
  orbs: {
    start(m, a) { m.tele = 0.5; a.t = 1.2; a.fired = false; a.rot = Math.random(); },
    update(m, a, dt) {
      m.tele = Math.max(0, m.tele - dt);
      if (!a.fired && a.t < 0.7) {
        a.fired = true;
        const ok = KIND(m, 'orbs', 'orb'), n = 10, sp = m.enraged ? 125 : 100;   // 분노해도 개수는 그대로, 속도만
        for (let i = 0; i < n; i++) { const ang = (i / n) * Math.PI * 2 + (a.rot || 0); eShoot(m, { kind: ok, x: bossCx(m), y: m.y + m.h / 2, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 3, mult: 0.8 }); }
        sfx.special();
      }
      return 0;
    },
  },
  // 그리폰: 급강하
  swoop: {
    start(m, a) { m.tele = 0.6; a.t = 9; a.phase = 0; },
    update(m, a, dt) {
      if (a.phase === 0) {
        m.tele -= dt;
        if (m.tele <= 0) { a.phase = 1; a.tx = tgtCx(); a.ty = tgtY(); a.dt = 0.75; m.dash = 0.75; m.dashDir = Math.sign(a.tx - bossCx(m)) || 1; sfx.hurt(); }
        return 0;
      }
      if (a.phase === 1) {
        a.dt -= dt;
        const dx = a.tx - bossCx(m), dy = a.ty - (m.y + m.h / 2), d = Math.hypot(dx, dy) || 1;
        m.y += (dy / d) * 260 * dt;
        if (a.dt <= 0 || d < 10 || m.y + m.h >= GROUND - 2) { a.phase = 2; m.dash = 0; shake = 0.2; }
        return (dx / d) * 260;
      }
      m.y -= 120 * dt;
      if (m.y <= m.hoverY) { m.y = m.hoverY; a.t = 0; }
      return 0;
    },
  },
  // 그리폰: 번개 낙하
  lightning: {
    start(m, a) {
      a.t = 1.8;
      for (let i = 0; i < 5; i++) hazard(m, { kind: 'bolt', x: tgtCx() - 7 + (i - 2) * 60, w: 14, h: GROUND, y: 0, warn: 0.65 + Math.abs(i - 2) * 0.15, active: 0.25, mult: 1 });
    },
  },
  // 그리폰: 깃털 부채 공격
  feathers: {
    start(m, a) {
      a.t = 1.0;
      const ang0 = Math.atan2(tgtY() + 12 - (m.y + m.h / 2), tgtCx() - bossCx(m));
      for (let i = -2; i <= 2; i++) { const ang = ang0 + i * 0.26; eShoot(m, { kind: 'feather', x: bossCx(m), y: m.y + m.h / 2, vx: Math.cos(ang) * 170, vy: Math.sin(ang) * 170, life: 3, mult: 0.7 }); }
      sfx.swing();
    },
  },
  // 크라켄: 촉수 / 먹물 / 파수꾼: 차원 파편 (모양만 바꾼 기존 기술)
  tentacles: { start(m, a) { BOSS_ATTACKS.pillars.start(m, a); a.t = 1.8; } },
  ink:       { start(m, a) { BOSS_ATTACKS.spores.start(m, a); } },
  shards:    { start(m, a) { BOSS_ATTACKS.icicles.start(m, a); } },
};

function updateBoss(m, dt, dir) {
  const a = m.ai;
  if (!m.enraged && m.hp < m.maxHp / 2) {
    m.enraged = true; sfx.boss(); shake = 0.4; if (!TR && !world.trial) Sound.setRage(true);
    if (m.isFinal) {
      // 최종 보스 2페이즈: 진정한 모습
      m.phase2 = true; Sound.setTrack(null); setTimeout(() => { if (scene === 'boss') Sound.setTrack('bp2'); }, 1400); m.atk *= 1.25; m.pattern = 'creator2'; a.wait = 1.6; a.atk = null; m.tele = 0;
      flashT = 1.2; shake = 0.8; slowT = 1; sfx.ult();
      world.eprojs = []; world.hazards = [];
      banner = { text: '진정한 모습', sub: `${m.name}이(가) 본모습을 드러냈어요!`, life: 2.6, max: 2.6, color: '#ff4d4d' };
    } else banner = { text: '분노!', sub: `${m.name}이(가) 더 사나워졌어요`, life: 1.5, max: 1.5, color: '#ff5a5a' };
  }
  if (!a.atk) {
    m.face = dir;
    a.wait -= dt;
    if (a.wait <= 0) {
      // 앞 공격의 바닥 경고·낙하물이 남아 있으면 겹치지 않게 잠깐 기다려요
      if (world.hazards.some(z => !['poison', 'fire', 'goo', 'spore'].includes(z.kind))) { a.wait = 0.2; return 0; }
      const list = BOSS_PATTERNS[m.pattern].attacks;
      let k = pick(list);
      if (k === a.last && list.length > 1) k = pick(list.filter(x => x !== k));
      a.atk = k; a.last = k; a.air = false;
      BOSS_ATTACKS[k].start(m, a);
      return 0;
    }
    if (m.ty.fly) {
      m.y += clamp((m.hoverY + Math.sin(T * 2) * 10 - m.y) * 2, -80, 80) * dt;
      const tx = tgtCx() + (bossCx(m) > tgtCx() ? 70 : -70);
      return clamp((tx - bossCx(m)) * 1.5, -60, 60);
    }
    return Math.abs(tgtCx() - bossCx(m)) > 24 ? dir * m.ty.speed * (m.enraged ? 1.1 : 0.8) : 0;
  }
  if (m.dash > 0) m.face = m.dashDir;
  a.t -= dt;
  const upd = BOSS_ATTACKS[a.atk].update;
  const vx = upd ? upd(m, a, dt) : 0;
  if (a.t <= 0 && !(m.dash > 0) && !a.air) { a.atk = null; m.tele = 0; a.wait = rand(1.2, 2.2) * (m.enraged ? 0.55 : 1) * (m.final ? 0.7 : 1) * (m.phase2 ? 0.75 : 1); }
  return vx;
}

function updateEnemyFx(dt) {
  if (ultFx && ultFx.freeze) return;
  for (const p of world.eprojs) {
    p.life -= dt;
    if (p.hold > 0) { p.hold -= dt; if (p.hold <= 0 && p.aim) { const an = Math.atan2(hero.y + 14 - p.y, heroCx() - p.x); p.vx = Math.cos(an) * p.aim; p.vy = Math.sin(an) * p.aim; } continue; }
    eprojStep(p, dt); if (p.gone) continue;
    if (p.homing) {
      const dx = heroCx() - p.x, dy = hero.y + 12 - p.y, d = Math.hypot(dx, dy) || 1;
      p.vx += (dx / d) * 90 * dt; p.vy += (dy / d) * 90 * dt;
      const sp = Math.hypot(p.vx, p.vy); if (sp > 75) { p.vx *= 75 / sp; p.vy *= 75 / sp; }
    }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.g > 0 && p.y > GROUND - 4 && p.fuse == null && !p.hop) { p.gone = true; burst(p.x, GROUND - 2, 4, '#e8e6f0'); eprojLand(p); }
    if (!hero.dead && hero.inv <= 0 && overlap(heroHurtBox(), { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h })) {
      if (!p.pierce) p.gone = true;
      if (p.boom) eprojLand(p); else { damageHero(p.dmg, p.x); if (scene === 'field') hero.kx *= 0.35; }
    }
  }
  world.eprojs = world.eprojs.filter(p => !p.gone && p.life > 0 && p.x > -40 && p.x < level.w + 40 && p.y < H + 20);
  for (const z of world.hazards) {
    z.t += dt; hazardStep(z, dt);
    const act = z.t >= z.warn && z.t < z.warn + z.active;
    if (act && !z.fired) { z.fired = true; if (['ice', 'meteor', 'sand', 'dark', 'boom', 'crush', 'judge', 'lightcol', 'star', 'mine', 'spearfall', 'vine', 'spike', 'beam', 'starline'].includes(z.kind)) { shake = Math.max(shake, 0.15); sfx.hit(); } if (z.kind === 'fire') sfx.special(); }
    if (act && z.mult !== 0 && !hero.dead && hero.inv <= 0 && hazardHits(z, heroHurtBox())) {
      if (damageHero(z.dmg, z.x + z.w / 2)) log('몬스터의 공격에 쓰러졌습니다...', 'bad');
      if (z.pull) hero.kx = z.pull * 230; else if (scene === 'field') hero.kx *= 0.35;
      if (['poison', 'fire', 'goo', 'flood', 'whirl', 'spore'].includes(z.kind)) { hero.inv = 0.5; hero.kx *= 0.3; }
    }
    if (act && z.kind === 'poison' && Math.random() < dt * 10) parts.push({ x: z.x + rand(0, z.w), y: z.y + rand(0, z.h), vx: 0, vy: -12, g: 0, life: 0.6, max: 0.6, color: '#a7f070', size: 2 });
  }
  world.hazards = world.hazards.filter(z => z.t < z.warn + z.active);
}

// v0.18: 본편 보스 전용 그림 — 숨쉬기, 공격 준비 때 떨림과 빛, 분노 때 붉은 기운
function drawBossArt(m, img, flashing, alpha, sq) {
  const size = 64, cx = m.x + m.w / 2;
  const breathe = m.dead ? 0 : Math.sin(T * 3 + m.x * 0.01) * 0.04;
  const sxm = (1 + 0.2 * sq) * (1 - breathe * 0.5), sym = (1 - 0.15 * sq) * (1 + breathe);
  const dw = size * sxm, dh = size * sym;
  const bottom = m.ty.fly ? m.y + m.h / 2 + size / 2 : m.y + m.h + 1;
  const tx = m.tele > 0 && !m.dead ? Math.round(Math.sin(T * 60) * 1.2) : 0;
  const dx0 = cx - dw / 2 + tx, dy0 = bottom - dh + (m.dead ? m.deadT * 16 : 0) + (m.ty.fly ? Math.sin(T * 2.2) * 3 : 0);
  // 분노 또는 공격 준비: 몸 뒤로 번지는 기운
  if (!m.dead && (m.enraged || m.tele > 0)) {
    const col = m.phase2 ? '#ffe14d' : m.tele > 0 ? '#ffffff' : '#e43b44';
    const a = (m.tele > 0 ? 0.45 : 0.28) + Math.sin(T * 8) * 0.1;
    ctx.save(); ctx.globalAlpha = Math.max(0, a) * alpha;
    const glow = colorSprite(img, col);
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.drawImage(glow, Math.round(dx0 + ox), Math.round(dy0 + oy), dw, dh);
    ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = alpha;
  const pic = flashing ? flashSprite(img) : img;
  if (m.face < 0) { ctx.translate(Math.round(dx0 + dw), Math.round(dy0)); ctx.scale(-1, 1); ctx.drawImage(pic, 0, 0, dw, dh); }
  else ctx.drawImage(pic, Math.round(dx0), Math.round(dy0), dw, dh);
  ctx.restore();
  if (!m.dead && m.slowT > 0) { ctx.save(); ctx.globalAlpha = 0.35; ctx.drawImage(colorSprite(img, '#73eff7'), Math.round(dx0), Math.round(dy0), dw, dh); ctx.restore(); }
  if (!m.dead && m.pois) { ctx.save(); ctx.globalAlpha = 0.2; ctx.drawImage(colorSprite(img, '#7fd34a'), Math.round(dx0), Math.round(dy0), dw, dh); ctx.restore(); }
  // 최종 보스 2페이즈: 주위를 도는 빛 조각
  if (!m.dead && m.phase2) {
    for (let i = 0; i < 6; i++) {
      const t = T * 1.8 + i * Math.PI / 3, r = 38;
      ctx.fillStyle = i % 2 ? '#ffe14d' : '#ff4d4d';
      ctx.fillRect(Math.round(cx + Math.cos(t) * r), Math.round(bottom - 32 + Math.sin(t) * r * 0.6), 2, 2);
    }
  }
}
function drawEnemyFx() {
  for (const z of world.hazards) {
    if (z.kind !== 'safe' && z.x > cam + W + 200) continue;
    if (drawHazHD(z)) continue;
    const warn = z.t < z.warn;
    if (warn) {
      // 경고: 바닥에 빨간 표시가 깜빡여요
      ctx.globalAlpha = 0.35 + 0.35 * (Math.floor(z.t * 10) % 2);
      ctx.fillStyle = '#ff3a3a';
      ctx.fillRect(Math.round(z.x), GROUND - 2, z.w, 2);
      if (z.kind === 'fire' || z.kind === 'poison') { ctx.globalAlpha *= 0.4; ctx.fillRect(Math.round(z.x), Math.round(z.y), z.w, z.h); }
      if (z.kind === 'ice' || z.kind === 'meteor') { ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.fillRect(Math.round(z.x - 2), GROUND - 3, z.w + 4, 3); }
      ctx.globalAlpha = 1;
      continue;
    }
    const p = (z.t - z.warn) / z.active;
    const x = Math.round(z.x);
    if (z.kind === 'tentacle') {
      const h = Math.round(z.h * Math.min(1, p * 3));
      ctx.fillStyle = '#5d275d'; ctx.fillRect(x + 2, GROUND - h, z.w - 4, h);
      ctx.fillStyle = '#b25df0'; ctx.fillRect(x + 4, GROUND - h, z.w - 10, h);
      ctx.fillStyle = '#ffcde8'; for (let y = GROUND - h + 4; y < GROUND; y += 8) ctx.fillRect(x + z.w - 7, y, 2, 2);
    } else if (z.kind === 'bolt') {
      ctx.fillStyle = '#ffffff';
      let bx = x + z.w / 2;
      for (let y = 0; y < GROUND; y += 8) { const nx = x + z.w / 2 + rand(-5, 5); ctx.fillStyle = '#ffe14d'; ctx.fillRect(Math.round(Math.min(bx, nx)) - 1, y, Math.round(Math.abs(nx - bx)) + 3, 8); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(nx), y, 1, 8); bx = nx; }
    } else if (z.kind === 'shard') {
      const y = Math.round(-20 + p * (GROUND - 4));
      ctx.fillStyle = '#b25df0'; ctx.fillRect(x + 3, y, 6, 14); ctx.fillStyle = '#73eff7'; ctx.fillRect(x + 4, y + 2, 2, 10); ctx.fillStyle = '#b25df0'; ctx.fillRect(x + 4, y + 14, 4, 4);
      if (p > 0.85) burst(x + z.w / 2, GROUND - 2, 3, '#b25df0');
    } else if (z.kind === 'sand' || z.kind === 'dark') {
      const h = Math.round(z.h * Math.min(1, p * 3));
      ctx.fillStyle = z.kind === 'sand' ? '#c99a4c' : '#5d275d'; ctx.fillRect(x, GROUND - h, z.w, h);
      ctx.fillStyle = z.kind === 'sand' ? '#e8c170' : '#b25df0'; ctx.fillRect(x + 4, GROUND - h, z.w - 8, h);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + z.w / 2 - 1, GROUND - h, 2, Math.min(h, 10));
    } else if (z.kind === 'ice' || z.kind === 'meteor') {
      const y = Math.round(-20 + p * (GROUND - 4));
      if (z.kind === 'ice') {
        ctx.fillStyle = '#e4f8ff'; ctx.fillRect(x + 3, y, 6, 14); ctx.fillStyle = '#a9e6f7'; ctx.fillRect(x + 4, y + 14, 4, 4); ctx.fillRect(x + 5, y + 18, 2, 3);
      } else {
        ctx.fillStyle = '#ff6a1a'; ctx.fillRect(x + 2, y - 10, 12, 4); ctx.fillStyle = '#ffcd75'; ctx.fillRect(x + 4, y - 6, 8, 8); ctx.fillStyle = '#ff9f1c'; ctx.fillRect(x + 2, y - 4, 12, 6);
      }
      if (p > 0.85) burst(x + z.w / 2, GROUND - 2, 3, z.kind === 'ice' ? '#e4f8ff' : '#ff9f1c');
    } else if (z.kind === 'fire') {
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = pick(['#ff6a1a', '#ffcd75', '#ff9f1c', '#e43b44']);
        const fx = x + rand(0, z.w), fh = rand(6, z.h);
        ctx.fillRect(Math.round(fx), Math.round(GROUND - fh), 5, Math.round(fh));
      }
    } else if (z.kind === 'poison') {
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#6f8f3f' : '#a7f070';
        ctx.fillRect(Math.round(x + i * z.w / 6 + Math.sin(T * 2 + i) * 3), Math.round(z.y + 6 + Math.sin(T * 3 + i) * 3), Math.round(z.w / 5), z.h - 8);
      }
      ctx.globalAlpha = 1;
    }
  }
  for (const p of world.eprojs) {
    if (drawEprojHD(p)) continue;
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.kind === 'bone') { ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 4, y - 2, 9, 4); ctx.fillStyle = '#f4f4f4'; Math.floor(T * 12) % 2 ? ctx.fillRect(x - 3, y - 1, 7, 2) : ctx.fillRect(x - 1, y - 3, 2, 7); }
    else if (p.kind === 'dagger') { ctx.fillStyle = '#c0d0dc'; ctx.fillRect(x - 4, y - 1, 7, 2); ctx.fillStyle = '#8b5a2b'; ctx.fillRect(p.vx > 0 ? x - 6 : x + 3, y - 1, 3, 2); }
    else if (p.kind === 'spore') { ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#a7f070'; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillStyle = '#6f8f3f'; ctx.fillRect(x - 1, y - 1, 2, 2); }
    else if (p.kind === 'feather') { ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 4, y - 2, 9, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - 1, 7, 2); ctx.fillStyle = '#ffe14d'; ctx.fillRect(x + (p.vx > 0 ? 2 : -3), y - 1, 2, 2); }
    else if (p.kind === 'ink') { ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#3b1d5a'; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillStyle = '#8a4fa0'; ctx.fillRect(x - 2, y - 2, 2, 2); }
    else if (p.kind === 'bubble') { ctx.fillStyle = '#a9e6f7'; ctx.fillRect(x - 3, y - 4, 6, 1); ctx.fillRect(x - 3, y + 3, 6, 1); ctx.fillRect(x - 4, y - 3, 1, 6); ctx.fillRect(x + 3, y - 3, 1, 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 2, 2, 2); }
    else if (p.kind === 'torb') { ctx.fillStyle = '#29366f'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#73eff7'; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillStyle = '#ffe14d'; ctx.fillRect(x, y - 3, 1, 3); ctx.fillRect(x, y, 2, 1); }
    else if (p.kind === 'orb') { ctx.fillStyle = '#5d275d'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#b25df0'; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, 2, 2); }
    else if (p.kind === 'shock') { ctx.fillStyle = '#ff9f1c'; for (let i = 0; i < 3; i++) ctx.fillRect(x - 6 + i * 4, GROUND - 4 - ((i * 5 + Math.floor(T * 30)) % 8), 3, 4 + ((i * 3) % 6)); }
  }
}

// ===================== 드롭 & 보물 상자 =====================
function dropItem(it, x, y) {
  world.drops.push({ it, x: x - 8, y: y - 8, w: 16, h: 16, vx: rand(-50, 50), vy: -200, t: 0, onGround: false, plat: null });
  sfx.drop(it.rarity);
  if (it.rarity >= MYTH) { flashT = it.rarity >= TRANS ? 1.2 : 0.8; sfx.myth(); }
  if (it.rarity >= 3) {
    banner = { text: `${RARITIES[it.rarity].name} 장비 드롭!`, sub: itemName(it), life: 1.6, max: 1.6, color: RARITIES[it.rarity].color };
    shake = 0.2;
  }
}
function dropMat(mat, x, y, n) {
  world.drops.push({ mat, n, x: x - 8, y: y - 8, w: 16, h: 16, vx: rand(-60, 60), vy: -190, t: 0, onGround: false, plat: null });
}
function addItem(key, n) {
  const d = ITEM_DEFS[key];
  S.items[key] = Math.min(d.max || 9999, (S.items[key] || 0) + n);
  uiDirty = true;
}
function pickupItem(d, silent = false) {
  if (!d.mat && autoSess && autoActive()) autoSess.items++;
  if (d.mat) {
    if (d.mat === 'secret' && !S.secretSeen) {
      S.secretSeen = true; flashT = 1; shake = 0.4; slowT = 0.8; sfx.myth();
      banner = { text: '비밀의 물질 발견!', sub: '태초의 숨결 · 세상이 처음 생길 때의 숨결', life: 3.2, max: 3.2, color: '#c8f7ff' };
      log('<b>비밀의 물질</b>을 발견했어요: <b style="color:#c8f7ff">태초의 숨결</b>', 'great');
    }
    if (d.mat === 'divine') { sfx.awaken(); toast('신성석 획득!', '#fff4c2'); }
    addItem(d.mat, d.n);
    if (!silent) { popups.unshift({ mat: d.mat, text: `${ITEM_DEFS[d.mat].name} ×${d.n}`, life: 3 }); sfx.pickup(2); }
    return true;
  }
  const it = d.it, R = RARITIES[it.rarity];
  codexGear(it);
  if (autoSellMatch(it)) {
    const p = sellPrice(it); S.gold += p;
    if (!silent) popups.unshift({ it, text: `자동 판매 +${fmt(p)}G`, life: 2.5 });
    return true;
  }
  if (S.inv.length >= S.invCap) {
    if (silent) { const p = sellPrice(it); S.gold += p; log(`가방이 가득 차서 ${fullName(it)} 판매 (+${fmt(p)}G)`, 'dim'); return true; }
    return false;
  }
  S.inv.push(it);
  log(`<span style="color:${R.color}">${fullName(it)}</span> 획득`, it.rarity >= 3 ? 'great' : '');
  autoSynth(it);
  if (!silent) {
    popups.unshift({ it, text: fullName(it), life: 3.5 });
    sfx.pickup(it.rarity);
    if (it.rarity >= 3) toast(`${fullName(it)} 획득!`, R.color);
    if (S.tut && S.tut.done && S.maxStage <= 15) tutTip('bagGear');   // v0.39 첫 장비 안내 (장착·판매)
  }
  uiDirty = true;
  return true;
}
function mkChest(cx, surfaceY, rng, stage) {
  return { x: Math.round(cx - 6), y: surfaceY - 10, w: 12, h: 10, opened: false, kind: (rng(), rollChestKind(Math.random, stage)), hp: 0, shk: 0 };
}
// 닿으면 열리는 상자 / 때려야 열리는 상자 / 미믹
function touchChest(c) {
  const K = CHEST_KINDS[c.kind || 'wood'];
  if (K.mimic) { revealMimic(c); return; }
  if (K.hits > 1) { if (!c.told) { c.told = true; floaters.push({ x: c.x + 6, y: c.y - 14, text: `${K.name}: 공격해서 열어요!`, color: '#e8e6f0', size: 8, life: 1.2, max: 1.2 }); } return; }
  openChest(c);
}
function chestHitBy(box) {
  if (!level.chests || scene !== 'field') return false;
  for (const c of level.chests) {
    if (c.opened || !overlap(box, c)) continue;
    if (box.hit) { if (box.hit.has(c)) continue; box.hit.add(c); }
    const K = CHEST_KINDS[c.kind || 'wood'];
    if (K.mimic) { revealMimic(c); return true; }
    c.hp++; c.shk = 0.2; sfx.hit(); burst(c.x + 6, c.y + 5, 4, K.lid);
    if (c.hp >= K.hits) openChest(c);
    return true;
  }
  return false;
}
function revealMimic(c) {
  c.opened = true; c.gone = true;
  const m = spawnMonster({ type: 'mimic', name: '미믹', ov: { l: '#b5834e', L: '#8b5a2b', b: '#8b5a2b', B: '#5a3a1e', y: '#ffd86b', w: '#ffffff', r: '#e43b44' } }, { x: c.x + 6, plat: null }, false);
  m.y = c.y + c.h - m.h; m.mimic = true; m.defIdx = 0; m.atk *= 1.3; m.gold *= 6; m.awake = true; m.onGround = false; m.vy = -160;
  shake = 0.3; sfx.boss();
  floaters.push({ x: c.x + 6, y: c.y - 16, text: '미믹이다!', color: '#ff5a5a', size: 11, life: 1.2, max: 1.2 });
}
function openChest(c) {
  c.opened = true; qEv('chest');
  sfx.chest();
  const K = CHEST_KINDS[c.kind || 'wood'], kind = c.kind || 'wood';
  const g = monsterStats(S.stage, false).gold * ({ wood: 4, iron: 10, gold: 25, gem: 3, potion: 2 }[kind] || 4);
  for (let i = 0; i < 8; i++) world.coins.push({ x: c.x + 6, y: c.y, vx: rand(-60, 60), vy: rand(-200, -120), v: g / 8, t: 0 });
  if (kind === 'wood' && Math.random() < CHEST_ITEM_CHANCE) dropItem(genItem(rollTier(S.stage), rollRarity(1)), c.x + 6, c.y - 4);
  if (kind === 'iron') dropItem(genItem(rollTier(S.stage), rollRarity(1, 1)), c.x + 6, c.y - 4);
  if (kind === 'gold') for (let i = 0; i < 2; i++) dropItem(genItem(rollTier(S.stage), rollRarity(2, 2)), c.x + 6, c.y - 4);
  if (kind === 'potion') { if (Math.random() < 0.3) dropMat(rollBuffKey(), c.x + 6, c.y, 1); else dropMat('potion', c.x + 6, c.y, randi(1, 3)); }
  else if (Math.random() < 0.03) dropMat(rollBuffKey(), c.x + 6, c.y - 6, 1);
  if (kind === 'gem') {
    if (S.stage >= DIVINE_STAGE && Math.random() < 0.02) dropMat('divine', c.x + 6, c.y, 1);
    else if (S.stage >= SHARD_STAGE && Math.random() < 0.5) dropMat('shard', c.x + 6, c.y, randi(1, 3));
    else if (S.enchanterFreed) dropMat(Math.random() < 0.3 ? 'mana' : pick(Object.keys(ELEMENT_NAMES)), c.x + 6, c.y, randi(1, 3));
    else dropMat('potion', c.x + 6, c.y, 1);
  }
  for (let i = 0; i < 16; i++) parts.push({ x: c.x + 6, y: c.y + 2, vx: rand(-50, 50), vy: rand(-90, -30), g: 120, life: 0.7, max: 0.7, color: K.glow || '#ffe14d', size: 2 });
  floaters.push({ x: c.x + 6, y: c.y - 14, text: K.name + '!', color: K.glow || '#ffe14d', size: 10, life: 1, max: 1 });
}
function updateDrops(dt) {
  const hb = heroBox();
  for (const d of world.drops) {
    d.t += dt;
    if (!d.onGround) {
      d.x += d.vx * dt;
      physStep(d, dt);
      if (d.onGround) d.vx = 0;
      d.x = clamp(d.x, 2, level.w - 18);
      if (d.y > H + 10) { d.x = hero.safeX; d.y = GROUND - 40; d.vy = 0; }
    } else physStep(d, dt);
    if (d.t > 0.35 && !hero.dead && overlap(hb, d)) {
      if (pickupItem(d)) d.gone = true;
      else if (hero.fullMsgT <= 0) { hero.fullMsgT = 1.5; floaters.push({ x: heroCx(), y: hero.y - 10, text: '가방이 가득 찼어요!', color: '#ff7a7a', size: 10, life: 1.2, max: 1.2 }); sfx.error(); }
    }
    if (d.it && d.it.rarity >= 3 && Math.random() < dt * 8) parts.push({ x: d.x + rand(0, 16), y: d.y + rand(0, 14), vx: 0, vy: -20, g: 0, life: 0.6, max: 0.6, color: RARITIES[d.it.rarity].color, size: 1 });
    if (d.mat === 'shard' && Math.random() < dt * 6) parts.push({ x: d.x + rand(0, 16), y: d.y + rand(0, 14), vx: 0, vy: -15, g: 0, life: 0.6, max: 0.6, color: rainbow(randi(0, 11), 75), size: 1 });
  }
  world.drops = world.drops.filter(d => !d.gone);

  for (const c of world.coins) {
    c.t += dt;
    if (c.t < 0.5) {
      c.vy += 500 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.y > GROUND - 4 && c.vy > 0) { c.y = GROUND - 4; c.vy *= -0.4; c.vx *= 0.6; }
    } else {
      const dx = heroCx() - c.x, dy = hero.y + 14 - c.y, dist = Math.hypot(dx, dy) || 1;
      const sp = 160 + c.t * 220;
      c.x += (dx / dist) * sp * dt; c.y += (dy / dist) * sp * dt;
      if (dist < 8) { c.gone = true; S.gold += c.v; sfx.coin(); }
    }
  }
  world.coins = world.coins.filter(c => !c.gone);

  for (const c of level.chests) if (!c.opened && !hero.dead && overlap(hb, c)) touchChest(c);
}

// ===================== 용사 =====================
function heroBox() { return { x: hero.x, y: hero.y, w: hero.w, h: hero.h }; }
function heroHurtBox() { return { x: hero.x + 2, y: hero.y + 5, w: hero.w - 4, h: hero.h - 6 }; }   // 보스 공격 판정

// v0.40: 도전 의지 — 같은 보스에게 질 때마다 조금씩 강해져요 (깨면 사라져요)
const WILL_MAX = 5, WILL_ATK = 0.08, WILL_DEF = 0.06;
let willN = 0, willStage = 0;
const willOk = () => scene === 'boss' && !TR && !world.trial && !world.rush && !EN.on && !isHard() && !Multi.active();
const willNow = () => (willN && willStage === S.stage && willOk() ? willN : 0);
function damageHero(dmg, fromX, color = '#ff5a5a') {
  if (devOn('god')) { hero.inv = 0.3; floaters.push({ x: heroCx(), y: hero.y - 6, text: '무적', color: '#73eff7', size: 9, life: 0.5, max: 0.5 }); return false; }
  dmg *= 1 - stats.guard;
  dmg *= setHurtMul();
  dmg *= 1 - WILL_DEF * willNow();
  if (!TR && S.buff.def && S.buff.def.t > 0) dmg *= 1 - S.buff.def.v;
  if (hero.shield > 0) { const a = Math.min(hero.shield, dmg); hero.shield -= a; dmg -= a; floaters.push({ x: heroCx() + 8, y: hero.y - 14, text: '보호막', color: '#fff4c2', size: 8, life: 0.5, max: 0.5 }); if (dmg <= 0) { hero.inv = 0.5; sfx.hit(); return false; } }
  hero.hp -= dmg;
  hero.inv = 0.8;
  passiveOnHurt();
  hero.kx = (heroCx() < fromX ? -1 : 1) * 170;
  hero.vy = -130; hero.onGround = false;
  shake = 0.15;
  sfx.hurt();
  floaters.push({ x: heroCx(), y: hero.y - 6, text: '-' + fmt(dmg), color, size: 11, life: 0.8, max: 0.8 });
  if (TR && hero.hp > 0) towerOnHurt();
  if (hero.hp <= 0 && TR && TR.augs.phoenix && !TR.phoenixUsed) {
    TR.phoenixUsed = true; hero.hp = stats.hp * 0.3; hero.inv = 2; flashT = 0.8; sfx.heal();
    banner = { text: '불사조!', sub: '한 번 더 일어났어요', life: 1.6, max: 1.6, color: '#ff9f1c' };
    return false;
  }
  if (hero.hp <= 0 && setTryRevive()) return false;
  if (hero.hp <= 0) {
    hero.hp = 0; hero.dead = true; hero.deadT = 0;
    if (willOk()) { willN = willStage === S.stage ? Math.min(WILL_MAX, willN + 1) : 1; willStage = S.stage; }
    sfx.die();
    Sound.setTrack(null);
    return true;
  }
  return false;
}
function hurtHero(m) {
  const mult = m.dash > 0 ? 1.6 : 1;
  const dmg = Math.max(1, dmgCalc(m.atk, stats.def) * mult * rand(0.9, 1.1));
  if (damageHero(dmg, m.x + m.w / 2)) { log(`${m.name}에게 쓰러졌습니다...`, 'bad'); return; }
  setOnHurtBy(m);
  if (stats.thorns > 0 && !m.dead) {
    const r = dmg * stats.thorns;
    m.hp -= r; m.flash = 0.1;
    floaters.push({ x: m.x + m.w / 2, y: m.y - 4, text: '가시 ' + fmt(r), color: '#c0d0dc', size: 9, life: 0.7, max: 0.7 });
    if (m.hp <= 0) killMonster(m);
  }
}

function startSwing(w, mult, big = false, durMul = 1) {
  hero.swing = w.dur * durMul; hero.swingDur = hero.swing;
  hero.swingMult = mult * w.mult; hero.swingRange = w.range * (big ? 1.5 : 1); hero.swingKnock = w.knock * (big ? 2.5 : 1);
  hero.swingStyle = w.style; hero.big = big;
  hero.swingHit = new Set();
  w.magic ? sfx.magic() : w.style === 'shoot' ? sfx.bow() : sfx.swing();
}
// v0.27: 마법사 — 마법 구슬 (맞으면 주변 폭발 · 성광석 이상은 폭발이 커요)
function fireMagic(mult, big = false) {
  const it = S.eq.weapon, col = it ? RARITIES[it.rarity].color : '#73eff7';
  // v0.31: 신의·무한 지팡이는 유도탄 3발 (합쳐서 1.35배 · 무한은 1.5배)
  if (it && it.tier >= DIVINE_TIER && !(typeof duelSkillMode === 'function' && duelSkillMode())) {
    const inf = it.tier >= INFINITE_TIER, n = 3, each = mult * (inf ? 0.5 : 0.45);
    for (let i = 0; i < n; i++) world.projs.push({ kind: 'magic', home: true, x: heroCx() - 4, y: hero.y + 6, w: 8, h: 8, vx: hero.face * 180, vy: (i - 1) * 140, dist: 0, max: 9999, life: 1.6,
      mult: each, pierce: false, knock: 0.4, hit: new Set(), face: hero.face, col: inf ? '#b9a8ff' : col, splash: big ? 30 : 20, divine: true, inf });
    return;
  }
  world.projs.push({ kind: 'magic', x: hero.face > 0 ? hero.x + hero.w : hero.x - 8, y: hero.y + 8, w: 8, h: 8, vx: hero.face * 250, vy: 0, dist: 0, max: WEAPON_TYPES.staff.range,
    mult, pierce: false, knock: 0.5, hit: new Set(), face: hero.face, col, splash: big ? 46 : 30, divine: it && it.tier >= DIVINE_TIER });
}
function meteorBoom(p) {
  if (p.gone) return;
  p.gone = true;
  const cx = p.x + p.w / 2;
  for (const o of world.mons) if (!o.dead && !p.hit.has(o) && Math.abs(o.x + o.w / 2 - cx) < 40 && o.y + o.h > GROUND - 90) damageMon(o, p.mult, Math.sign(o.x - cx) || 1, 1.2, false);
  burst(cx, Math.min(GROUND - 4, p.y + p.h), 16, '#ff9f1c'); shake = Math.max(shake, 0.2); sfx.hit();
  sparks.push({ x: cx, y: Math.min(GROUND - 6, p.y + 6), life: 0.22, max: 0.22, size: 26, color: '#ffe14d' });
}
function magicBurst(p, hitM) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  for (const o of world.mons) if (!o.dead && o !== hitM && !o.pvp && Math.abs(o.x + o.w / 2 - cx) < p.splash && Math.abs(o.y + o.h / 2 - cy) < p.splash) damageMon(o, p.mult * 0.5, Math.sign(o.x - cx) || 1, 0.4, false);
  burst(cx, cy, 10, p.col); sparks.push({ x: cx, y: cy, life: 0.18, max: 0.18, size: p.splash * 0.5, color: p.col });
}
function fireArrow(mult, big = false) {
  world.projs.push({ kind: 'arrow', x: hero.face > 0 ? hero.x + hero.w : hero.x - 12, y: hero.y + 11, w: 12, h: 4, vx: hero.face * (big ? 380 : 320), vy: 0, dist: 0, max: big ? 300 : WEAPON_TYPES.bow.range, mult, pierce: big, knock: big ? 2 : 0.6, hit: new Set(), face: hero.face, big });
}
// v0.25.11: 마을은 안전구역 · 허수아비 훈련장에서만 싸울 수 있어요
const canFightHere = () => inCombat() || dummyNear() || (scene === 'arena' && duelFighting());
let safeHintT = 0;
function safeZoneBlock() {
  if (canFightHere()) return false;
  if (scene === 'town' && T - safeHintT > 2.5) { safeHintT = T; floaters.push({ x: heroCx(), y: hero.y - 12, text: '안전구역 · 훈련장(허수아비)에서만 싸울 수 있어요', color: '#73eff7', size: 8, life: 1.4, max: 1.4 }); }
  return true;
}
function attack() {
  if (scene === 'town' && safeZoneBlock()) { hero.atkT = 0.25; return; }
  const w = weaponType();
  if (!TR && (inCombat() || dummyNear())) { passiveOnSwing(); if (typeof tierStrike === 'function') tierStrike(); setOnAttack(); }
  if (TR) { TR.atkN = (TR.atkN || 0) + 1; if (TR.augs.swave) world.projs.push({ kind: 'wave', x: hero.face > 0 ? hero.x + hero.w : hero.x - 14, y: hero.y + 4, w: 10, h: 20, vx: hero.face * 220, vy: 0, dist: 0, max: 160, mult: 0.25, pierce: true, knock: 0.5, hit: new Set(), face: hero.face }); }
  hero.atkT = w.cd / stats.aps * (autoActive() ? autoAtkCd() : 1);
  startSwing(w, 1);
  if (w.magic) { fireMagic(w.mult, !TR && S.eq.weapon && S.eq.weapon.tier >= AWAKEN_TIER); return; }
  if (w.style === 'shoot') {
    // v0.23: 성광석 이상 활은 3발 동시 (한 발 40%, 한 마리에 다 맞으면 120%)
    if (!TR && S.eq.weapon && S.eq.weapon.tier >= AWAKEN_TIER) { for (const vy of [-26, 0, 26]) { fireArrow(w.mult * 0.4); world.projs[world.projs.length - 1].vy = vy; world.projs[world.projs.length - 1].tri = true; } }
    else fireArrow(w.mult);
  }
}

const isTouchUi = () => document.body.classList.contains('touch-mode');
const enterKey = () => (isTouchUi() ? '' : ' (Enter)');
function updateHero(dt) {
  if (hero.dead) {
    hero.deadT += dt;
    if (scene === 'arena') return;
    if (hero.deadT > 2 && TR) { towerEnd(false); return; }
    if (hero.waitRetry) return;   // v0.32: 다시하기 / 마을로 고르는 중
    if (hero.deadT > 2) {
      S.stat.deaths = (S.stat.deaths || 0) + 1;
      const wasAuto = S.auto.on && !world.trial && !world.rush, st = S.stage;
      if (!wasAuto && retryOk()) {
        hero.waitRetry = true; uiDirty = true;
        if (scene === 'boss') toast(bossTip(), '#ffd86b');
        banner = { text: '쓰러졌어요...', sub: scene === 'boss' ? `아래 "보스 다시 도전"${enterKey()} 또는 "마을로"` : `아래 "다시하기"${enterKey()} 또는 "마을로"`, life: 3, max: 3, color: '#ff7a7a' };
        return;
      }
      enterTown();
      if (wasAuto) {
        // 방치 모드: 쉬었다가 다시 출발. 같은 곳에서 2번 연속 쓰러지면 한 단계 낮춰요
        if (autoDeaths.stage === st) autoDeaths.n++; else autoDeaths = { stage: st, n: 1 };
        if (autoSess) autoSess.deaths++;
        if (autoDeaths.n >= 2 && st > 1) { S.stage = st - 1; S.auto.advance = false; autoDeaths = { stage: 0, n: 0 }; log(`${st}스테이지에서 계속 쓰러져서 ${st - 1}스테이지로 내려가 사냥을 계속해요.`, 'bad'); }
        autoResume = 3;
        toast('쓰러졌어요. 3초 뒤 자동 사냥을 다시 시작해요', '#ff9f5a');
      } else toast('쓰러졌어요. 장비를 강화하고 다시 도전하세요!', '#ff5a5a');
    }
    return;
  }
  for (const k in hero.cds) hero.cds[k] = Math.max(0, hero.cds[k] - dt);
  hero.atkT -= dt; hero.inv -= dt; hero.healInv = (hero.healInv || 0) - dt; hero.potCd -= dt; hero.fullMsgT -= dt; hero.dropT -= dt;

  // 조작: 직접 누르면 내가, 아니면 자동 사냥이
  if (input.left || input.right || input.attack || input.jump || input.down) manualT = 2; else manualT -= dt;
  const ctl = autoActive() ? autoControl(dt) : { mv: (input.right ? 1 : 0) - (input.left ? 1 : 0), jump: input.jump, attack: input.attack, down: input.down, run: input.run || touchRun };
  if (scene !== 'field' && scene !== 'boss' && scene !== 'town' && scene !== 'arena') return;
  let mv = ctl.mv;
  if (mv && hero.swing <= 0 && !hero.dash && !hero.roll) hero.face = mv;

  // 스태미나 · 달리기 · 회피
  hero.stT -= dt; hero.stFlash -= dt;
  if (hero.stT <= 0) hero.st = Math.min(staminaMax(), hero.st + staminaRegen() * setStamMul() * dt);
  if (input.dodge) { input.dodge = false; tryDodge(mv); }
  hero.running = ctl.run && mv !== 0 && !hero.roll && hero.swing <= 0 && hero.onGround !== undefined && hero.st > 1;
  if (ctl.run && mv && hero.st <= 1 && hero.stFlash <= 0) hero.stFlash = 0.4;
  if (hero.running) useStamina(RUN_COST * dt);
  if (hero.running && hero.onGround && Math.random() < dt * 14) parts.push({ x: heroCx() - hero.face * 6, y: hero.y + hero.h - 2, vx: -hero.face * rand(10, 30), vy: rand(-20, -5), g: 60, life: 0.3, max: 0.3, color: '#c8b89a', size: 2 });
  const speed = (hero.swing > 0 ? 60 : hero.running ? 95 * RUN_MULT : 95) * moveMul() * (autoActive() ? AUTO_MOVE : 1) * zoneMul();
  if (ctl.jump && hero.onGround) {
    if (ctl.down && hero.plat && !hero.plat.plank) hero.dropT = 0.25;   // ↓ + 점프: 발판 아래로
    else { hero.vy = -255 * zoneJump(); hero.onGround = false; sfx.jump(); tutFlags.jump = 1; hero.dj = false; }
  }
  else if (ctl.jump && !hero.onGround && TR && TR.augs.djump && !hero.dj && !hero.roll) { hero.dj = true; hero.vy = -240; sfx.jump(); burst(heroCx(), hero.y + 26, 6, '#3ff0e0'); }
  if (ctl.down && hero.onGround && hero.plat && !hero.plat.plank && !ctl.jump) hero.dropT = 0.25;
  input.jump = false;

  // 회피 구르기: 짧게 무적, 그동안 공격 불가
  if (hero.roll) {
    hero.roll.t -= dt;
    hero.x += hero.roll.dir * DODGE_SPEED * dt;
    hero.inv = Math.max(hero.inv, 0.05);
    hero.ghostT -= dt;
    if (hero.ghostT <= 0) { hero.ghostT = 0.04; ghosts.push({ x: hero.x, y: hero.y, face: hero.face, life: 0.2, color: '#ffffff' }); }
    if (hero.roll.t <= 0) hero.roll = null;
  } else if (hero.dash) {
    const d = hero.dash;
    d.t -= dt;
    hero.x += d.vx * dt;
    hero.ghostT -= dt;
    if (hero.ghostT <= 0) { hero.ghostT = 0.03; ghosts.push({ x: hero.x, y: hero.y, face: hero.face, life: 0.25 }); }
    for (const m of world.mons) {
      if (m.dead || d.hit.has(m) || !overlap({ x: hero.x - 6, y: hero.y - 4, w: hero.w + 12, h: hero.h + 8 }, m)) continue;
      d.hit.add(m);
      for (let i = 0; i < d.hits; i++) damageMon(m, d.mult, Math.sign(d.vx), d.knock);
    }
    if (d.t <= 0) hero.dash = null;
  } else {
    hero.x += (mv * speed + hero.kx) * dt;
  }
  hero.kx *= Math.pow(0.004, dt);
  if (scene === 'field') envHero(dt, mv);
  physStep(hero, dt, hero.dropT > 0);
  hero.x = clamp(hero.x, level.wall || 0, level.w - (level.wall || 0) - hero.w);
  hero.walkT = mv && hero.onGround ? hero.walkT + dt : 0;
  if (hero.onGround && !hero.plat && solidGroundAt(heroCx())) hero.safeX = hero.x;

  // 구덩이 & 가시
  if (hero.y > H + 20) {
    sfx.fall();
    if (autoActive()) {   // v0.44: 자동 사냥이 같은 구덩이에 자꾸 빠지면 건너편으로 옮겨 줘요
      const pt = level.pits.find(([a, b]) => heroCx() > a - 12 && heroCx() < b + 12), F = hero.pitF && pt && hero.pitF.a === pt[0] && hero.pitF.lv === level ? hero.pitF : (hero.pitF = { a: pt ? pt[0] : -1, lv: level, n: 0 });
      if (pt && ++F.n >= 3) { F.n = 0; hero.safeX = hero.safeX < pt[0] ? Math.min(level.w - 30, pt[1] + 16) : Math.max(4, pt[0] - 30); }
    }
    hero.x = hero.safeX; hero.y = GROUND - hero.h - 30; hero.vy = 0; hero.kx = 0;
    if (!damageHero(Math.max(1, stats.hp * PIT_DAMAGE), hero.x + 99, '#ff9f5a')) { hero.inv = 1.2; floaters.push({ x: heroCx(), y: hero.y - 16, text: '구덩이에 빠졌어요!', color: '#ff9f5a', size: 9, life: 1.2, max: 1.2 }); }
    else log('구덩이에 빠져 쓰러졌습니다...', 'bad');
  }
  if (hero.inv <= 0) for (const s of level.spikes) {
    if (overlap(heroBox(), { x: s.x + 2, y: GROUND - 10, w: s.w - 4, h: 10 })) {
      tutTip('spike');
      if (damageHero(Math.max(1, stats.hp * SPIKE_DAMAGE), heroCx() + (hero.face > 0 ? 10 : -10), '#ff9f5a')) log('가시 함정에 쓰러졌습니다...', 'bad');
      hero.vy = -230; hero.inv = 0.9;
      break;
    }
  }

  // 공격
  if (ctl.attack && hero.atkT <= 0 && hero.swing <= 0 && !hero.dash && !hero.roll) attack();
  if (stats.regen > 0 && hero.hp < stats.hp) hero.hp = Math.min(stats.hp, hero.hp + stats.hp * stats.regen * dt);
  if (hero.swing > 0) {
    hero.swing -= dt;
    const active = hero.swing > hero.swingDur * 0.25;
    if (active) {
      const shoot = hero.swingStyle === 'shoot';   // 활·지팡이: 피해는 투사체로, 스윙 박스는 옆 상자/우리를 열어요 (v0.38.2)
      const thrust = hero.swingStyle === 'thrust';
      const r = shoot ? 34 : hero.swingRange;       // 원거리 무기는 짧은 근접 상자
      const box = thrust
        ? { x: hero.face > 0 ? hero.x + hero.w - 4 : hero.x - r + 4, y: hero.y + 4, w: r, h: 16 }
        : { x: hero.face > 0 ? hero.x + hero.w - 6 : hero.x - r + 6, y: hero.y - 8, w: r, h: hero.h + 12 };
      if (!shoot && hero.swingMult > 0) for (const m of world.mons) {
        if (!m.dead && !hero.swingHit.has(m) && overlap(box, m)) { hero.swingHit.add(m); damageMon(m, hero.swingMult, hero.face, hero.swingKnock); }
      }
      const c = level.cage;
      if (c && !c.broken && !hero.swingHit.has(c) && overlap(box, c)) { hero.swingHit.add(c); hitCage(); }
      chestHitBy(Object.assign({ hit: hero.swingHit }, box));
    }
  }
  if (typeof updateClassSkills === 'function') updateClassSkills(dt);
  if (hero.spin > 0) {
    hero.spin -= dt; hero.spinTick -= dt;
    if (hero.spinLv) { const pr = hero.spin3 ? 160 : 110, ps = hero.spin3 ? 150 : 60; for (const m of world.mons) if (!m.dead && (!m.boss || hero.spin3) && Math.abs(m.x + m.w / 2 - heroCx()) < pr) m.x += Math.sign(heroCx() - (m.x + m.w / 2)) * ps * dt; if (hero.spin3 && Math.random() < 0.6) parts.push({ x: heroCx() + rand(-44, 44), y: hero.y + rand(-2, 26), vx: rand(-24, 24), vy: rand(-34, -4), g: 0, life: 0.4, max: 0.4, color: pick(['#b25df0', '#e86bff', '#ffffff']), size: 2 }); }
    if (hero.spin <= 0 && hero.spinLv >= 2 && hero.spinEnd) hero.spinEnd();
    else if (hero.spin <= 0 && hero.spinLv >= 2) world.projs.push({ kind: 'tornado', x: heroCx() - 14 + hero.face * 10, y: hero.y - 18, w: 28, h: 46, vx: hero.face * 120, vy: 0, dist: 0, max: 260, mult: 1.4, pierce: true, knock: 0.6, hit: new Set(), face: hero.face, rehit: 0.25, rt: 0.25 });
    if (hero.spinTick <= 0) {
      hero.spinTick = hero.spinTickT || 0.15;
      sfx.swing();
      for (const m of world.mons) {
        if (m.dead) continue;
        const dx = m.x + m.w / 2 - heroCx(), dy = m.y + m.h / 2 - (hero.y + 14);
        if (Math.hypot(dx, dy) < (hero.spinR || 46) + m.w / 2) damageMon(m, hero.spinMult || 0.9, dx < 0 ? -1 : 1, 0.6);
      }
    }
  }

  // 신의 장비: 하얀 깃털이 천천히 떨어져요
  const dvc = divineCount(S.eq);
  if (dvc && Math.random() < dt * (2 + dvc * 1.5)) parts.push({ x: heroCx() + rand(-16, 16), y: hero.y - rand(2, 10), vx: rand(-6, 6), vy: rand(8, 16), g: 0, life: 1.6, max: 1.6, color: Math.random() < 0.7 ? '#ffffff' : '#ffd86b', size: 2 });
  // 아우라 입자
  if (auraR >= 3 && Math.random() < dt * (auraR >= TRANS ? 26 : auraR >= 4 ? 18 : 8)) {
    const c = auraR >= TRANS ? pick(['#ffffff', '#fff4c2', '#ffd86b', '#c8f7ff']) : auraR >= MYTH ? rainbow(randi(0, 11), 70) : auraR >= 4 ? pick(['#ff9f1c', '#ffe14d', '#ff6a1a']) : pick(['#b25df0', '#d8a0ff']);
    parts.push({ x: heroCx() + rand(-9, 9), y: hero.y + rand(auraR >= 4 ? 18 : 4, 28), vx: rand(-4, 4), vy: rand(-36, -16), g: 0, life: 0.7, max: 0.7, color: c, size: auraR >= 4 && Math.random() < 0.5 ? 2 : 1 });
  }
}

function useStamina(n) {
  if (devOn('nocd')) return;
  hero.st = Math.max(0, hero.st - n);
  hero.stT = STAMINA_DELAY;
}
function tryDodge(mv) {
  if (hero.roll || hero.dead || hero.dash || scene === 'title') return;
  const dc = DODGE_COST * (TR && synCount('이동') >= 3 ? 0.5 : 1);
  if (hero.st < dc && !devOn('nocd')) { hero.stFlash = 0.5; sfx.error(); return; }
  useStamina(dc);
  const dir = mv || hero.face;
  hero.face = dir; hero.swing = 0; hero.spin = 0;
  hero.roll = { t: DODGE_TIME, dir }; S.stat.dodges++; qEv('dodge');
  if (TR && TR.augs.dwave) for (const d of [-1, 1]) world.projs.push({ kind: 'shock', x: heroCx() - 8, y: GROUND - 20, w: 16, h: 20, vx: d * 220, vy: 0, dist: 0, max: 150, mult: 1.0, pierce: true, knock: 1.4, hit: new Set(), face: d });
  hero.ghostT = 0;
  sfx.dodge();
}

// v0.34: 멀티 스킬 이펙트 색
function skillColor(key, lv) {
  if (lv >= 3) return '#e86bff';   // v0.38.5: 3차는 보랏빛 공허
  if (key === 'heal') return '#a7f070';
  const w = S.eq.weapon;
  if (w && w.tier >= INFINITE_TIER) return '#b9a8ff';
  if (w && w.tier >= DIVINE_TIER) return '#fff4c2';
  if (w && w.rarity >= 2) return RARITIES[w.rarity].color;
  return lv >= 2 ? '#fff4c2' : '#73eff7';
}
// v0.38.5: 3차 각성 "극의" — 슬롯마다 2차에 없는 고유 메커니즘/연출 (공허 테마)
function fire3rd(key, lv) {
  hero.spin3 = (lv >= 3 && key === 'spin');
  if (lv < 3) return;
  // 공통: 보랏빛 공허 파동 + 잔상 + 번쩍임
  ghosts.push({ x: hero.x, y: hero.y, face: hero.face, life: 0.4, color: '#b25df0' });
  for (let i = 0; i < 3; i++) slashes.push({ x: heroCx(), y: hero.y + 14, ang: i * 2.1, life: 0.3, max: 0.3, len: 42 + i * 8, color: i % 2 ? '#e86bff' : '#ffffff' });
  sparks.push({ x: heroCx(), y: hero.y + 12, life: 0.28, max: 0.28, size: 46, color: '#b25df0' });
  for (let i = 0; i < 20; i++) { const a = Math.random() * Math.PI * 2; parts.push({ x: heroCx(), y: hero.y + 14, vx: Math.cos(a) * rand(40, 130), vy: Math.sin(a) * rand(30, 90) - 20, g: 40, life: 0.5, max: 0.5, color: Math.random() < 0.4 ? '#ffffff' : '#e86bff', size: 2 }); }
  flashT = Math.max(flashT, 0.5);
  if (key === 'smash') {   // 하늘에서 공허 기둥이 내리꽂혀요
    const fx = heroCx() + hero.face * 40;
    sfx.thunder && sfx.thunder();
    for (let i = 0; i < 3; i++) setTimeout(() => { if (inCombat() || scene === 'town' || scene === 'arena' || dummyNear()) world.projs.push({ kind: 'meteor', voidP: true, x: fx + (i - 1) * 42 - 6, y: -30, w: 12, h: 12, vx: 0, vy: 480, dist: 0, max: 9999, mult: 3.5, pierce: true, knock: 1.8, hit: new Set(), face: hero.face, col: '#e86bff' }); }, i * 90);
  } else if (key === 'wave') {   // 지나간 자리에 공허 균열 장판 (지속 피해)
    world.pfx.push({ x: heroCx() + hero.face * 34, w: 96, t: 0, life: 2.4, tick: 0, gap: 0.3, mult: 1.3, col: '#b25df0' });
  } else if (key === 'heal') {   // 공허 노바: 치유와 함께 주변 적을 날려요
    areaHit(heroCx(), hero.y + 14, 92, 3, 2.2, 0.6);
    sparks.push({ x: heroCx(), y: hero.y + 12, life: 0.3, max: 0.3, size: 88, color: '#e86bff' });
    sfx.thunder && sfx.thunder();
  }
  // spin3 는 스핀 틱에서 강한 흡입 + 공허 오라로 처리돼요
}
function useSkill(i) {
  const sk = SKILLS[i];
  if (!sk || hero.dead || hero.dash || hero.roll || safeZoneBlock()) return;
  if (S.maxStage < sk.unlock && !devOn('skills') && !duelSkillMode()) { toast(`${skillBase(sk).name}: 스테이지 ${sk.unlock}에 도달하면 해금돼요`, '#8a82a6'); sfx.error(); return; }
  if (hero.cds[sk.key] > 0) return;
  hero.cds[sk.key] = devOn('nocd') ? 0.2 : sk.cd * setCdMul();
  tutFlags.skill = 1; qEv('skill');
  sfx.skill();
  const w = weaponType(), lv = skillLv(sk.key);
  if (lv) floaters.push({ x: heroCx(), y: hero.y - 22, text: skillName(sk) + '!', color: lv >= 3 ? '#e86bff' : lv >= 2 ? '#fff4c2' : '#ffd86b', size: 10, life: 0.8, max: 0.8 });
  Multi.emitSkill(sk.key, lv, skillName(sk), skillColor(sk.key, lv));   // v0.34: 상대에게 스킬 이펙트 전송
  fire3rd(sk.key, lv);   // v0.38.5: 3차 각성 슬롯별 "극의" 고유 효과
  if (typeof useClassSkill === 'function' && useClassSkill(sk.key, lv, w)) return;   // v0.31: 직업별 스킬
  if (sk.key === 'smash') {
    const mult = [3, 5, 6, 8][lv];
    if (w.style === 'shoot') { startSwing(w, 0, true, 1.4); fireArrow(mult, true); }
    else startSwing(w, mult / w.mult, true, 1.4);
    shake = 0.2 + lv * 0.15;
    if (lv) for (const m of world.mons) if (!m.dead && Math.abs(m.x + m.w / 2 - (heroCx() + hero.face * 30)) < (lv >= 3 ? 70 : 46) && Math.abs(m.y - hero.y) < 50) { if (m.boss) { if (m.ai) m.ai.wait += 0.6; } else m.stun = 1.2; }
    if (lv >= 2) { const sm = lv >= 3 ? 6 : 4, sw = lv >= 3 ? 26 : 16; for (const d of [-1, 1]) world.projs.push({ kind: 'shock', x: heroCx() - 8, y: GROUND - 20, w: sw, h: 20, vx: d * 240, vy: 0, dist: 0, max: lv >= 3 ? 260 : 200, mult: sm, pierce: true, knock: 2, hit: new Set(), face: d }); sfx.thunder(); if (lv >= 3) shake = 0.6; }
  } else if (sk.key === 'wave') {
    startSwing(w, 0, false);
    const x0 = hero.face > 0 ? hero.x + hero.w : hero.x - 14;
    if (lv === 0) world.projs.push({ kind: 'wave', x: x0, y: hero.y - 2, w: 14, h: 30, vx: hero.face * 240, vy: 0, dist: 0, max: 260, mult: 2.2, pierce: true, knock: 1.2, hit: new Set(), face: hero.face });
    else if (lv === 1) for (const vy of [-55, 0, 55]) world.projs.push({ kind: 'wave', x: x0, y: hero.y - 2, w: 14, h: 30, vx: hero.face * 250, vy, dist: 0, max: 280, mult: 2.6, pierce: true, knock: 1.2, hit: new Set(), face: hero.face });
    else if (lv === 2) { world.projs.push({ kind: 'wave', big: true, x: hero.face > 0 ? hero.x + hero.w : hero.x - 26, y: hero.y - 20, w: 26, h: 56, vx: hero.face * 300, vy: 0, dist: 0, max: 420, mult: 7, pierce: true, knock: 2, hit: new Set(), face: hero.face }); shake = 0.3; }
    else { const bx = hero.face > 0 ? hero.x + hero.w : hero.x - 32; world.projs.push({ kind: 'wave', big: true, x: bx, y: hero.y - 26, w: 32, h: 68, vx: hero.face * 340, vy: 0, dist: 0, max: W + 80, mult: 10, pierce: true, knock: 2.5, hit: new Set(), face: hero.face }); for (const vy of [-70, 70]) world.projs.push({ kind: 'wave', x: bx, y: hero.y - 2, w: 18, h: 34, vx: hero.face * 300, vy, dist: 0, max: 360, mult: 4, pierce: true, knock: 1.5, hit: new Set(), face: hero.face }); shake = 0.5; }
  } else if (sk.key === 'spin') {
    hero.spin = [0.9, 1.6, 1.6, 2.2][lv]; hero.spinTick = 0; hero.spinLv = lv; hero.spinR = lv >= 3 ? 54 : 46; hero.spinTickT = 0.15; hero.spinMult = lv >= 3 ? 1.05 : 0.9; hero.spinStyle = null;
    hero.spinEnd = lv >= 3 ? () => { for (const d of [-1, 1]) world.projs.push({ kind: 'shock', x: heroCx() - 10, y: GROUND - 20, w: 22, h: 20, vx: d * 240, vy: 0, dist: 0, max: 240, mult: 4, pierce: true, knock: 1.8, hit: new Set(), face: d }); shake = 0.4; sfx.thunder && sfx.thunder(); } : null;
  } else if (sk.key === 'heal') {
    const pv = scene === 'arena' ? 0.5 : 1;   // 결투에서는 치유 절반 · 무적 짧게
    hero.hp = Math.min(stats.hp, hero.hp + stats.hp * [0.35, 0.45, 0.5, 0.6][lv] * pv);
    hero.inv = scene === 'arena' ? 0.5 : lv >= 3 ? 2.5 : lv >= 2 ? 2 : 1.5; hero.healInv = hero.inv;
    if (lv) hero.shield = Math.max(hero.shield || 0, stats.hp * (lv >= 3 ? 0.4 : lv >= 2 ? 0.3 : 0.2));
    if (lv >= 2) world.sanct = { x: heroCx(), t: lv >= 3 ? 7 : 5 };
    sfx.heal();
    for (let k = 0; k < 20 + lv * 15; k++) parts.push({ x: heroCx() + rand(-12, 12), y: hero.y + rand(0, 28), vx: 0, vy: rand(-50, -20), g: 0, life: 0.9, max: 0.9, color: lv ? pick(['#a7f070', '#fff4c2']) : '#a7f070', size: 2 });
  }
}

// 무기 전용 스킬 (영웅 이상 무기)
function useSpecial() {
  const it = S.eq.weapon;
  if (hero.dead || hero.dash || hero.roll || safeZoneBlock()) return;
  if (duelSkillMode()) { toast('실력전에서는 전용 스킬을 쓸 수 없어요', '#8a82a6'); return; }
  if (!it || it.rarity < SPECIAL_MIN_RARITY) { toast('영웅 등급 이상 무기를 장착하면 전용 스킬을 쓸 수 있어요', '#b25df0'); sfx.error(); return; }
  if (hero.cds.special > 0) return;
  const type = it.wtype || 'sword';
  const sp = SPECIALS[type];
  const leg = it.rarity >= 4, myth = it.rarity >= MYTH, pm = it.rarity >= TRANS ? 2.5 : myth ? 2 : leg ? 1.5 : 1;
  hero.cds.special = hero.specialMax = devOn('nocd') ? 0.2 : sp.cd * (myth ? 0.7 : leg ? 0.8 : 1);
  sfx.special();
  shake = 0.3;
  floaters.push({ x: heroCx(), y: hero.y - 18, text: sp.name + '!', color: RARITIES[it.rarity].color, size: 12, life: 1, max: 1 });
  if (type === 'sword') {
    const targets = world.mons.filter(m => !m.dead && Math.abs(m.x + m.w / 2 - heroCx()) < 180).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x)).slice(0, leg ? 5 : 3);
    sfx.thunder();
    for (const m of targets) { bolts.push({ x: m.x + m.w / 2, y: m.y + m.h, life: 0.35 }); damageMon(m, 3 * pm, Math.sign(m.x - hero.x) || 1, 1.5); }
    if (!targets.length) bolts.push({ x: heroCx() + hero.face * 40, y: GROUND, life: 0.35 });
  } else if (type === 'dagger') {
    startSwing(WEAPON_TYPES.dagger, 0, false);
    hero.dash = { t: 0.24, vx: hero.face * 330, hits: 4, mult: 0.9 * pm, knock: 0.4, hit: new Set() };
    hero.inv = Math.max(hero.inv, 0.5);
  } else if (type === 'axe') {
    startSwing(WEAPON_TYPES.axe, 0, true);
    for (const d of [-1, 1]) world.projs.push({ kind: 'shock', x: heroCx() - 8, y: GROUND - 20, w: 16, h: 20, vx: d * 210, vy: 0, dist: 0, max: 160, mult: 3 * pm, pierce: true, knock: 1.6, hit: new Set(), face: d });
  } else if (type === 'spear') {
    startSwing(WEAPON_TYPES.spear, 0, true, 1.6);
    hero.dash = { t: 0.32, vx: hero.face * 320, hits: 1, mult: 3.5 * pm, knock: 2.5, hit: new Set() };
    hero.inv = Math.max(hero.inv, 0.5);
  } else if (type === 'staff') {
    startSwing(WEAPON_TYPES.staff, 0, false);
    const tg = world.mons.filter(m => !m.dead && Math.abs(m.x + m.w / 2 - heroCx()) < 200).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x)).slice(0, leg ? 5 : 3);
    const xs = tg.length ? tg.map(m => m.x + m.w / 2) : [heroCx() + hero.face * 50, heroCx() + hero.face * 90, heroCx() + hero.face * 130];
    xs.forEach((x, i) => setTimeout(() => { if (inCombat() || scene === 'town' || scene === 'arena') world.projs.push({ kind: 'meteor', x: x - 6, y: -20, w: 12, h: 12, vx: 0, vy: 420, dist: 0, max: 9999, mult: 3 * pm, pierce: true, knock: 1.2, hit: new Set(), face: hero.face }); }, i * 140));
  } else if (type === 'bow') {
    startSwing(WEAPON_TYPES.bow, 0, false);
    const cx = heroCx() + hero.face * 95;
    for (let i = 0; i < 14; i++) world.rain.push({ t: i * 0.07, x: cx + rand(-48, 48), mult: 1.1 * pm, face: hero.face });
  }
}

// 성광석 이상 무기 장착 시: 공격을 맞힐 때마다 게이지가 차고, 가득 차면 6번(R)
// 클래스(무기)마다 연출이 다르고, 신의 무기는 변신 궁극기가 돼요
function ultReady() { const w = S.eq.weapon; return !!w && w.tier >= AWAKEN_TIER; }
let ultFx = null, ultCrit = false;
const onScreen = () => world.mons.filter(m => !m.dead && m.x + m.w > cam - 10 && m.x < cam + W + 10);
function ultHitAll(mult, knock = 1.5) { for (const m of onScreen()) damageMon(m, mult, Math.sign(m.x - hero.x) || 1, knock, false); }
function useUlt() {
  if (hero.dead || hero.roll || ultFx || safeZoneBlock()) return;
  if (duelSkillMode()) { toast('실력전에서는 필살기를 쓸 수 없어요', '#8a82a6'); return; }
  if (!ultReady()) { toast(`${MATERIALS[AWAKEN_TIER].name} 이상 무기를 장착하면 필살기를 쓸 수 있어요`, '#ff4d9d'); sfx.error(); return; }
  if (hero.ult < ULT_MAX && !devOn('nocd')) { toast(`필살기 게이지 ${Math.floor(hero.ult)}% · 공격을 맞혀서 채워요`, '#8a82a6'); sfx.error(); return; }
  hero.ult = 0;
  const w = S.eq.weapon, type = w.wtype || 'sword', divine = w.tier >= DIVINE_TIER;
  if (w.tier >= INFINITE_TIER && typeof useInfUlt === 'function') { useInfUlt(w, type); return; }   // v0.31: 무한 초필살기
  const name = (divine ? DIVINE_ULT_NAMES : ULT_NAMES)[type];
  const total = ULT_MULT * (w.rarity >= MYTH ? 1.5 : 1) * (w.rarity >= TRANS ? 1.3 : 1) * (divine ? 1.5 : 1);
  ultFx = { type, divine, t: 0, dur: divine ? 2.4 : 1.8, total, ev: [], fx: [], home: { x: hero.x, y: hero.y } };
  const E = (at, fn) => ultFx.ev.push({ at, fn });
  const fx = ultFx.fx;
  if (type === 'sword') {
    [0.25, 0.6, 0.95].forEach((at, i) => E(at, () => { fx.push({ k: 'crescent', x: cam + W * (0.25 + i * 0.25), t: 0, dir: i % 2 ? -1 : 1 }); ultHitAll(total * (divine ? 0.2 : 1 / 3)); sfx.swing(); shake = 0.3; }));
    if (divine) {
      E(1.1, () => fx.push({ k: 'bigsword', x: cam + W / 2, t: 0 }));
      E(1.55, () => { fx.push({ k: 'cross', x: cam + W / 2, t: 0 }); ultHitAll(total * 0.4, 2.5); for (const m of onScreen()) { if (m.boss) { if (m.ai) m.ai.wait += 1.5; } else m.stun = 2.5; } shake = 0.8; flashT = 0.6; sfx.thunder(); });
    }
  } else if (type === 'dagger') {
    const n = divine ? 16 : 8, gap = divine ? 0.09 : 0.14;
    if (divine) { ultFx.freeze = true; ultCrit = true; }
    for (let i = 0; i < n; i++) E(0.2 + i * gap, () => {
      const list = onScreen();
      if (!list.length) return;
      const m = list[i % list.length], side = i % 2 ? -1 : 1;
      ghosts.push({ x: hero.x, y: hero.y, face: hero.face, life: 0.3, color: divine ? '#fff4c2' : '#ff4d9d' });
      hero.x = clamp(m.x + m.w / 2 - hero.w / 2 + side * (m.w / 2 + 6), 0, level.w - hero.w); hero.face = -side;
      for (const o of onScreen()) if (Math.abs(o.x + o.w / 2 - (m.x + m.w / 2)) < 34) damageMon(o, total / n * 1.15, -side, 0.6, false);
      fx.push({ k: 'slash', x: m.x + m.w / 2, y: m.y + m.h / 2, t: 0, ang: rand(-1, 1) });
      sfx.swing();
    });
    E(0.25 + n * gap, () => { hero.x = ultFx.home.x; hero.y = ultFx.home.y; ultFx.freeze = false; ultCrit = false; });
  } else if (type === 'axe') {
    E(0.05, () => { hero.vy = -320; hero.onGround = false; sfx.jump(); });
    E(0.5, () => { fx.push({ k: 'wave', x: heroCx(), t: 0 }); ultHitAll(total * 0.4, 2); shake = 0.6; sfx.thunder(); });
    const np = divine ? 8 : 4;
    for (let i = 0; i < np; i++) E(0.65 + i * (divine ? 0.12 : 0.15), () => {
      const off = (Math.floor(i / 2) + 1) * (divine ? 32 : 44) * (i % 2 ? -1 : 1);
      fx.push({ k: 'pillar', x: heroCx() + off, t: 0 });
      ultHitAll(total * 0.6 / np, 1);
      if (divine) for (const m of onScreen()) { m.vulnT = 6; if (!m.boss && !m.ty.fly) { m.vy = -200; m.onGround = false; } }
      sfx.hit();
    });
  } else if (type === 'spear') {
    const n = divine ? 12 : 6, gap = divine ? 0.11 : 0.18;
    for (let i = 0; i < n; i++) E(0.25 + i * gap, () => {
      const list = onScreen();
      const tx = list.length ? list[i % list.length].x + list[i % list.length].w / 2 + rand(-10, 10) : cam + rand(30, W - 30);
      fx.push({ k: 'spear', x: tx, t: 0 });
      E(ultFx.t + 0.18, () => {
        fx.push({ k: 'impact', x: tx, t: 0 });
        ultHitAll(total / n, 1);
        if (divine) for (const m of onScreen()) if (Math.abs(m.x + m.w / 2 - tx) < 40) { if (m.boss) { if (m.ai) m.ai.wait += 0.4; } else m.stun = 2; }
        shake = 0.25; sfx.hit();
      });
    });
  } else if (type === 'staff') {
    // 마법사: 하늘에서 빛의 기둥이 연달아 (신성: 더 많이 · 맞은 적 약화)
    const n = divine ? 10 : 5, gap = divine ? 0.12 : 0.2;
    for (let i = 0; i < n; i++) E(0.25 + i * gap, () => {
      const list = onScreen();
      const tx = list.length ? list[i % list.length].x + list[i % list.length].w / 2 + rand(-8, 8) : cam + rand(30, W - 30);
      fx.push({ k: 'pillar', x: tx, t: 0 });
      ultHitAll(total / n, 0.8);
      if (divine) for (const m of onScreen()) m.vulnT = Math.max(m.vulnT || 0, 4);
      shake = 0.2; sfx.thunder();
    });
  } else if (type === 'bow') {
    if (divine) {
      E(0.1, () => fx.push({ k: 'angel', t: 0 }));
      for (let i = 0; i < 6; i++) E(0.8 + i * 0.22, () => { ultHitAll(total / 6, 0.8); shake = 0.25; if (i === 0) sfx.thunder(); });
      E(0.8, () => fx.push({ k: 'beam', t: 0 }));
      E(2.2, () => { hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.3); sfx.heal(); floaters.push({ x: heroCx(), y: hero.y - 10, text: '+30% 회복', color: '#7fd34a', size: 10, life: 1, max: 1 }); });
    } else {
      fx.push({ k: 'rain', t: 0 });
      for (let i = 0; i < 6; i++) E(0.3 + i * 0.22, () => { ultHitAll(total / 6, 0.6); sfx.bow(); });
    }
  }
  hero.inv = Math.max(hero.inv, ultFx.dur + 0.4);
  slowT = divine ? 0.3 : 0.5; flashT = divine ? 1 : 0.8; shake = 0.6;
  S.stat.ults++;
  sfx.ult();
  banner = { text: name + '!', sub: divine ? '신의 무기가 진정한 힘을 드러내요' : '성광석의 힘이 쏟아져요', life: 1.6, max: 1.6, color: divine ? '#fff4c2' : '#ff4d9d' };
  log(`필살기 <b class="${divine ? '' : 'rb'}" style="${divine ? 'color:#fff4c2' : ''}">${name}</b>!`, 'great');
}
function updateUlt(dt) {
  if (!ultFx) return;
  ultFx.t += dt;
  for (const e of ultFx.ev) if (!e.done && ultFx.t >= e.at) { e.done = true; e.fn(); }
  for (const f of ultFx.fx) f.t += dt;
  if (ultFx.type === 'dagger') { hero.vy = 0; }
  if (ultFx.t >= ultFx.dur && ultFx.ev.every(e => e.done)) { ultFx.freeze = false; ultCrit = false; ultFx = null; }
}
function drawUlt() {
  if (!ultFx) return;
  const U = ultFx, dv = U.divine, a = Math.min(1, (U.dur - U.t) * 2, U.t * 4);
  const gold = i => (i % 2 ? '#ffd86b' : '#fff4c2');
  const col = i => (dv ? gold(i) : rainbow(i * 3 + Math.floor(T * 20), 70));
  // 화면 색
  ctx.globalAlpha = (infUltOn() ? 0 : U.inf ? 0.55 : U.freeze ? 0.45 : 0.16) * a; ctx.fillStyle = U.inf ? '#120c2e' : U.freeze ? '#2a2a3a' : dv ? '#fff4c2' : rainbow(0, 70); ctx.fillRect(cam, 0, W, H); ctx.globalAlpha = 1;
  for (const f of U.fx) {
    const p = f.t;
    if (!isRetro() && !gfx.low && drawUltHD(f, p, U)) continue;
    if (f.k === 'crescent') {
      if (p > 0.5) continue;
      drawArc(f.x, GROUND - 46, dv ? 62 : 52, f.dir, Math.min(1, p * 3), col(0), dv ? 7 : 6);
      drawArc(f.x, GROUND - 46, dv ? 54 : 44, f.dir, Math.min(1, p * 3), '#ffffff', 2);
    } else if (f.k === 'bigsword') {
      const y = Math.min(GROUND - 100, -110 + p * 420);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#fff4c2'; ctx.fillRect(f.x - 9, y, 18, 92); ctx.fillStyle = '#ffffff'; ctx.fillRect(f.x - 4, y, 8, 92);
      ctx.fillStyle = '#e8b84a'; ctx.fillRect(f.x - 26, y - 6, 52, 8); ctx.fillRect(f.x - 4, y - 26, 8, 20);
      ctx.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) ctx.fillRect(f.x - 9 + i, y + 92 + i, 18 - i * 2, 1);
      ctx.globalAlpha = 1;
    } else if (f.k === 'cross') {
      if (p > 0.8) continue;
      const r = p * 260, al = 1 - p / 0.8;
      ctx.globalAlpha = al; ctx.fillStyle = '#ffffff';
      ctx.fillRect(f.x - r, GROUND - 52, r * 2, 10); ctx.fillRect(f.x - 5, 0, 10, GROUND);
      ctx.fillStyle = '#ffd86b'; ctx.fillRect(f.x - r, GROUND - 56, r * 2, 2); ctx.globalAlpha = 1;
    } else if (f.k === 'slash') {
      if (p > 0.25) continue;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.globalAlpha = 1 - p * 4;
      ctx.fillStyle = dv ? '#fff4c2' : '#ff4d9d'; ctx.fillRect(-26, -1.5, 52, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(-20, -0.5, 40, 1);
      ctx.restore();
    } else if (f.k === 'wave') {
      if (p > 0.7) continue;
      const r = p * 300; ctx.globalAlpha = 1 - p / 0.7;
      for (const d of [-1, 1]) { ctx.fillStyle = col(1); ctx.fillRect(f.x + d * r - 6, GROUND - 10, 12, 10); ctx.fillStyle = '#ffffff'; ctx.fillRect(f.x + d * r - 2, GROUND - 16, 4, 16); }
      ctx.globalAlpha = 1;
    } else if (f.k === 'pillar') {
      if (p > 0.6) continue;
      const h = Math.min(1, p * 6) * GROUND, al = 1 - p / 0.6;
      ctx.globalAlpha = al * 0.8; ctx.fillStyle = col(2); ctx.fillRect(f.x - 10, GROUND - h, 20, h);
      ctx.globalAlpha = al; ctx.fillStyle = '#ffffff'; ctx.fillRect(f.x - 3, GROUND - h, 6, h); ctx.globalAlpha = 1;
    } else if (f.k === 'spear') {
      if (p > 0.22) continue;
      const y = -60 + (p / 0.18) * (GROUND - 10);
      ctx.fillStyle = dv ? '#fff4c2' : rainbow(4, 70); ctx.fillRect(f.x - 2, y - 56, 4, 56);
      ctx.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) ctx.fillRect(f.x - 6 + i * 0.75, y + i, 12 - i * 1.5, 1);
      if (dv) { ctx.fillStyle = '#e8b84a'; ctx.fillRect(f.x - 7, y - 4, 14, 3); }
    } else if (f.k === 'impact') {
      if (p > 0.35) continue;
      ctx.globalAlpha = 1 - p / 0.35; ctx.fillStyle = col(3);
      const r = 10 + p * 80; ctx.fillRect(f.x - r, GROUND - 4, r * 2, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(f.x - 2, GROUND - 60 + p * 100, 4, 50);
      ctx.globalAlpha = 1;
    } else if (f.k === 'rain') {
      for (let i = 0; i < 26; i++) {
        const x = cam + ((i * 37 + Math.floor(p * 60) * 13) % W), y = ((p * 520 + i * 53) % (GROUND + 40)) - 30;
        ctx.fillStyle = rainbow(i, 72); ctx.fillRect(x, y, 2, 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 12, 2, 3);
      }
    } else if (f.k === 'angel') {
      const al = Math.min(1, p * 2) * a;
      ctx.save(); ctx.globalAlpha = al * 0.9; ctx.translate(heroCx() - hero.face * 18, hero.y - 26); ctx.scale(3, 3);
      drawWings(0, -8, hero.face, true, 1); drawHalo(0, -10, 1);
      ctx.fillStyle = '#fff4c2'; ctx.globalAlpha = al * 0.5; ctx.fillRect(-4, -6, 8, 16);
      ctx.restore(); ctx.globalAlpha = 1;
    } else if (f.k === 'beam') {
      if (p > 1.4) continue;
      const al = Math.min(1, (1.4 - p) * 3), dir = hero.face, x0 = heroCx(), len = W + 40, y = hero.y + 10;
      ctx.globalAlpha = al * 0.55; ctx.fillStyle = '#fff4c2'; ctx.fillRect(dir > 0 ? x0 : x0 - len, y - 14 - Math.sin(T * 40) * 2, len, 28);
      ctx.globalAlpha = al; ctx.fillStyle = '#ffffff'; ctx.fillRect(dir > 0 ? x0 : x0 - len, y - 5, len, 10); ctx.globalAlpha = 1;
    } else if (typeof drawInfFx === 'function') drawInfFx(f, p, U);
  }
  if (Math.random() < 0.8) parts.push({ x: cam + rand(0, W), y: rand(0, GROUND), vx: 0, vy: dv ? 18 : -30, g: 0, life: 0.6, max: 0.6, color: U.inf ? pick(['#b9a8ff', '#7ff7ff', '#ffffff', '#ff4dd2']) : dv ? gold(randi(0, 1)) : rainbow(randi(0, 11), 75), size: 2 });
}

// v0.22: 운 물약 (드롭 확률, 높은 등급)
const luckV = () => (!TR && S.buff.luck && S.buff.luck.t > 0 ? S.buff.luck.v : 0) + roughLuck();
const luckUp = () => (!TR && S.buff.luck && S.buff.luck.t > 0 ? (BUFFS[S.buff.luck.key] || {}).up || 0 : 0);
// v0.22: 버프 물약 드롭 (진행도에 맞는 단계)
function rollBuffKey() {
  const type = pick(['atk', 'def', 'luck', 'spd']), s = S.stage, x = Math.random();
  const lv = s <= 30 ? 1 : s <= 60 ? (x < 0.4 ? 2 : 1) : (x < 0.15 ? 3 : x < 0.6 ? 2 : 1);
  return type + lv;
}
// v0.25.5: 이동 속도 = 장비·클래스·세트 × 신속 물약, 최대 160%. 설정에서 고른 속도로 낮출 수 있어요 (자동 사냥은 항상 최대)
const moveMax = () => Math.min(MOVE_CAP * (hero.hasteT > 0 ? 1.3 : 1), (stats.move || 1) * (1 + (!TR && S.buff.spd && S.buff.spd.t > 0 ? S.buff.spd.v : 0)) * (hero.hasteT > 0 ? 1.3 : 1));
const moveMul = () => { const mx = moveMax(); return S.moveSet && !autoActive() ? Math.min(mx, S.moveSet / 100) : mx; };
function useBuff(key, quiet = false) {
  const B = BUFFS[key];
  if (!B || !(S.items[key] > 0) || hero.dead || scene === 'title') return false;
  if (TR) { if (!quiet) { toast('차원의 탑에서는 버프 물약을 쓸 수 없어요', '#8a82a6'); sfx.error(); } return false; }
  const cur = S.buff[B.type];
  if (cur && cur.t > 0 && cur.v > B.v) { if (!quiet) { toast('더 좋은 물약 효과가 이미 걸려 있어요', '#8a82a6'); sfx.error(); } return false; }
  S.items[key]--;
  S.buff[B.type] = { v: B.v, t: BUFF_TIME, key };
  sfx.heal();
  const col = ITEM_DEFS[key].color;
  for (let k = 0; k < 14; k++) parts.push({ x: heroCx() + rand(-10, 10), y: hero.y + rand(0, 28), vx: 0, vy: rand(-40, -20), g: 0, life: 0.7, max: 0.7, color: col, size: 2 });
  if (!quiet) toast(`${ITEM_DEFS[key].name}: 3분 동안 ${({ atk: '공격력 +', def: '받는 피해 -', luck: '드롭 +', spd: '이동 속도 +' })[B.type]}${Math.round(B.v * 100)}%`, col);
  uiDirty = true; saveState();
  return true;
}
// 자동 사냥: 효과가 없으면 가진 것 중 가장 좋은 버프 물약을 마셔요
function autoBuff() {
  if (TR || !inCombat()) return;
  for (const type of ['atk', 'def', 'luck', 'spd']) {
    if (S.buff[type] && S.buff[type].t > 0) continue;
    const k = [3, 2, 1].map(n => type + n).find(k => S.items[k] > 0);
    if (k) useBuff(k, true);
  }
}
function usePotion() {
  if (hero.dead || scene === 'title') return;
  if (scene === 'arena') { toast('결투에서는 물약을 쓸 수 없어요', '#8a82a6'); return; }
  if (hero.potCd > 0) { if (!autoActive()) { toast(`물약 대기 중 · ${Math.ceil(hero.potCd)}초`, '#8a82a6'); sfx.error(); } return; }
  if (S.items.potion <= 0) { toast('물약이 없어요. 마을 상점에서 살 수 있어요.', '#8a82a6'); sfx.error(); return; }
  if (hero.hp >= stats.hp) return;
  if (hero.healInv > 0) { if (!autoActive()) { toast('치유의 빛 무적 중에는 물약을 못 써요', '#8a82a6'); sfx.error(); } return; }
  S.items.potion--; hero.potCd = POTION_CD; S.stat.potions++;
  hero.hp = Math.min(stats.hp, hero.hp + stats.hp * POTION_HEAL);
  sfx.heal();
  for (let k = 0; k < 12; k++) parts.push({ x: heroCx() + rand(-10, 10), y: hero.y + rand(0, 28), vx: 0, vy: rand(-40, -20), g: 0, life: 0.7, max: 0.7, color: '#ff6b8a', size: 2 });
  uiDirty = true;
}

// v0.38.5: 플레이어 공허 장판 (3차 wave) — 일정 시간 동안 그 자리의 적에게 지속 피해
function updatePfx(dt) {
  for (let i = world.pfx.length - 1; i >= 0; i--) {
    const z = world.pfx[i]; z.t += dt; z.tick -= dt;
    if (z.tick <= 0) {
      z.tick = z.gap;
      for (const m of world.mons) if (!m.dead && Math.abs(m.x + m.w / 2 - z.x) < z.w / 2 + m.w / 2 && m.y + m.h > GROUND - 56) damageMon(m, z.mult, Math.sign(m.x + m.w / 2 - z.x) || 1, 0.2);
    }
    if (Math.random() < 0.7) parts.push({ x: z.x + rand(-z.w / 2, z.w / 2), y: GROUND - rand(0, 32), vx: rand(-10, 10), vy: rand(-46, -12), g: 0, life: 0.5, max: 0.5, color: pick(['#b25df0', '#e86bff', '#ffffff']), size: 2 });
    if (z.t >= z.life) world.pfx.splice(i, 1);
  }
}
function drawPfx() {
  if (!world.pfx) return;
  for (const z of world.pfx) {
    const a = 0.22 + Math.sin(T * 8) * 0.08, fade = Math.min(1, (z.life - z.t) * 2);
    ctx.save(); ctx.globalAlpha = a * fade;
    const grd = ctx.createLinearGradient(0, GROUND - 40, 0, GROUND);
    grd.addColorStop(0, 'rgba(178,93,240,0)'); grd.addColorStop(1, '#b25df0');
    ctx.fillStyle = grd; ctx.fillRect(Math.round(z.x - z.w / 2), GROUND - 40, z.w, 40);
    ctx.globalAlpha = (0.5 + Math.sin(T * 10) * 0.2) * fade; ctx.fillStyle = '#e86bff';
    ctx.fillRect(Math.round(z.x - z.w / 2), GROUND - 2, z.w, 2);
    ctx.restore();
  }
}
function updateProjs(dt) {
  for (const r of world.rain) {
    r.t -= dt;
    if (r.t <= 0) { r.done = true; world.projs.push({ kind: 'rain', x: r.x, y: -10, w: 3, h: 12, vx: r.face * 30, vy: 330, dist: 0, max: 9999, mult: r.mult, pierce: false, knock: 0.4, hit: new Set(), face: r.face }); }
  }
  world.rain = world.rain.filter(r => !r.done);
  for (const p of world.projs) {
    if (typeof updateClassProj === 'function') updateClassProj(p, dt);
    p.x += p.vx * dt; p.y += p.vy * dt; p.dist += Math.abs(p.vx) * dt;
    if (p.rehit && (p.rt -= dt) <= 0) { p.rt = p.rehit; p.hit.clear(); }
    if (p.kind === 'tornado' && Math.random() < 0.9) parts.push({ x: p.x + rand(0, p.w), y: p.y + rand(0, p.h), vx: rand(-40, 40), vy: rand(-40, -10), g: 0, life: 0.3, max: 0.3, color: pick(['#bff7ff', '#ffffff', '#73eff7']), size: 2 });
    if (!p.home && chestHitBy(p) && !p.pierce) p.gone = true;   // v0.38.2: 유도 구체는 상자에 소모되지 않고 통과 (몬스터만 노려요)
    for (const m of world.mons) {
      if (m.dead || p.hit.has(m) || !overlap(p, m)) continue;
      p.hit.add(m);
      if (p.passive) { passiveHitting = true; damageMon(m, p.mult, p.face, p.knock, false); passiveHitting = false; }
      else damageMon(m, p.mult, p.face, p.knock);
      if (p.slow && !m.dead) { m.slowT = 2.5; m.slowF = p.slow; }
      if (p.stun && !m.dead) { if (m.boss) { if (m.ai) m.ai.wait += 0.4; } else m.stun = p.stun; }
      if (p.kind === 'magic') magicBurst(p, m);
      if (p.kind === 'meteor') { meteorBoom(p); break; }
      if (!p.pierce) { p.gone = true; break; }
    }
    const c = level.cage;
    if (c && !c.broken && !p.hit.has(c) && overlap(p, c)) { p.hit.add(c); hitCage(); if (!p.pierce) p.gone = true; }
    if (p.kind === 'rain' && p.y > GROUND - 4) { p.gone = true; burst(p.x, GROUND - 2, 3, '#c8a878'); }
    if (p.kind === 'magic' && Math.random() < 0.7) parts.push({ x: p.x + 4, y: p.y + 4, vx: -p.vx * 0.05, vy: rand(-10, 10), g: 0, life: 0.25, max: 0.25, color: p.divine ? '#fff4c2' : p.col, size: 2 });
    if (p.kind === 'meteor' && !p.gone && p.y + p.h >= GROUND) meteorBoom(p);
    if (p.kind === 'wave' && Math.random() < 0.6) parts.push({ x: p.x + rand(0, p.w), y: p.y + rand(0, p.h), vx: -p.vx * 0.1, vy: 0, g: 0, life: 0.25, max: 0.25, color: p.rainbow ? rainbow(Math.floor(Math.random() * 8), 70) : '#73eff7', size: p.rainbow ? 2 : 1 });
    if (p.kind === 'shock' && Math.random() < 0.8) parts.push({ x: p.x + rand(0, p.w), y: GROUND - rand(0, 6), vx: 0, vy: rand(-60, -20), g: 200, life: 0.35, max: 0.35, color: REGIONS[regionIndex(S.stage)].dirt, size: 2 });
  }
  world.projs = world.projs.filter(p => !p.gone && p.dist < p.max && p.x > -30 && p.x < level.w + 30);
}

// ===================== 마을 =====================
const TOWN_SPOTS = [
  // v0.20 배치: 왼쪽 장비(상인·대장장이·마법부여사) · 가운데(교관·성기사·박물관) · 오른쪽(차원술사·포탈)
  { key: 'shop',    x: 44,  name: '상인',       label: '상점', spr: 'npcf', img: 'shop', ov: { r: '#c0392b', y: '#f0d8a0', e: '#4a2a30', o: '#ff9eb0', g: '#b13e53', G: '#7a2838', w: '#f3e6c8', b: '#8b5a2b' } },
  { key: 'smith',   x: 120, name: '대장장이',   label: '강화 · 합성 · 각성', ov: { y: '#566c86', g: '#5a3a1e', G: '#3a2a1a' }, need: 'smithFreed' },
  { key: 'enchant', x: 196, name: '마법부여사', label: '인챈트', ov: { y: '#8a4fa0', g: '#5d275d', G: '#3b1d3f' }, need: 'enchanterFreed' },
  { key: 'trainer', x: 276, name: '훈련 교관', label: '클래스 변경', ov: { y: '#b13e53', g: '#566c86', G: '#333c57' }, need: 'trainerFreed' },
  { key: 'paladin', x: 344, name: '성기사', label: '동료 강화', ov: { y: '#e8e6f0', g: '#9aa8c0', G: '#566c86' }, need: 'paladinFreed' },
  { key: 'museum',  x: 420, name: '박물관장', label: '도감', ov: { y: '#c8a878', g: '#6b4422', G: '#3a2a1a' }, need: 'museumFreed' },
  { key: 'arcane',  x: 498, name: '비전술사', label: '패시브 스킬', ov: { y: '#b25df0', g: '#29366f', G: '#1a1c2c' }, need: () => S.maxStage > 30 || Object.keys((S.passive && S.passive.own) || {}).length > 0 },
  { key: 'board',   x: 541, name: '의뢰 게시판', label: '오늘의 의뢰', ov: {}, need: () => S.maxStage >= 3 },   // v0.49
  { key: 'tower',   x: 584, name: '차원술사', label: '차원의 탑', ov: { y: '#3ff0e0', g: '#3b5dc9', G: '#29366f' }, need: () => S.maxStage > TOWER_OPEN || S.tower.runs > 0 },
  { key: 'santa',   x: 684, name: '산타', label: '🎄 크리스마스 선물', spr: 'santa', ov: { r: '#c0392b', w: '#f4f4f4', b: '#1a1c2c' }, need: () => isXmasEvent() },   // v0.39 크리스마스 이벤트
];
const townSpots = () => TOWN_SPOTS.filter(s => !s.need || (typeof s.need === 'function' ? s.need() : S[s.need]));
function nearSpot(r = 22) {
  if (scene !== 'town') return null;
  return townSpots().find(s => Math.abs(heroCx() - (s.x + 16)) < r) || null;
}
function interact() {
  if (scene === 'field') { useEv(); return; }
  const s = nearSpot();
  if (!s) return;
  tutFlags.talk = 1;
  if (questTalk(s.key)) return;   // v0.49: 할 얘기가 있으면 대화부터
  openSpot(s);
}
function openSpot(s) {
  if (!s) return;
  sfx.talk();
  if (s.key === 'board') { switchTab('quest'); uiDirty = true; return; }
  if (typeof guideFirstVisit === 'function') guideFirstVisit(s.key);   // v0.29: 처음 만나면 소개 카드
  if (s.key === 'smith') tutTip('smith');
  if (s.key === 'santa') { claimSanta(); return; }
  if (s.key === 'trainer') { openClassModal(); return; }
  if (s.key === 'paladin') { openNpc('paladin'); return; }
  if (s.key === 'tower') { openNpc('tower'); return; }
  if (s.key === 'museum') { openNpc('museum'); return; }
  if (s.key === 'arcane') { openNpc('arcane'); return; }
  access[s.key] = true;
  switchTab({ shop: 'shop', smith: 'enhance', enchant: 'enchant' }[s.key]);
  floaters.push({ x: s.x + 16, y: GROUND - 64, text: { shop: '어서 오세요!', smith: '뭘 두드려 줄까?', enchant: '구해 줘서 고마워요!' }[s.key], color: '#ffffff', size: 9, life: 1.4, max: 1.4 });
  uiDirty = true;
}
// v0.39 크리스마스: 산타에게 클래스 전용 선물 무기 받기 (5스테이지 보스 처치 조건)
function claimSanta() {
  if (!isXmasEvent()) return;
  if (S.xmasGift) { sfx.talk(); toast('메리 크리스마스! 🎄 선물은 이미 받았어요', '#5ad15a'); banner = { text: '산타', sub: '메리 크리스마스! 🎄', life: 2.2, max: 2.2, color: '#c0392b' }; return; }
  if (S.maxStage <= BOSS_EVERY) { sfx.talk(); toast(`${BOSS_EVERY}스테이지 보스를 잡고 오면 선물을 줄게! 🎁`, '#ff9f5a'); banner = { text: '산타', sub: `${BOSS_EVERY}스테이지 보스를 잡고 오렴 🎁`, life: 2.6, max: 2.6, color: '#c0392b' }; return; }
  if (S.inv.length >= S.invCap) { toast('가방이 가득 찼어요! 자리를 비우고 오세요', '#ff5a5a'); sfx.error(); return; }
  const g = XMAS_GIFTS[S.cls] || XMAS_GIFTS.sword;
  const it = genItem(g.tier, g.rarity, 'weapon', CLASSES[S.cls].weapon);
  it.name = g.name; it.lvl = Math.min(g.lvl, gearMaxLvl(g.tier)); it.xmas = true;
  it.main.v *= 1.25;   // 선물 보너스
  S.inv.push(it);
  S.xmasGift = true;
  S.stat.bestR = Math.max(S.stat.bestR, it.rarity); S.stat.bestT = Math.max(S.stat.bestT, it.tier);
  recalc(); renderUI(); uiDirty = false;
  if (sfx.myth) sfx.myth(); shake = 0.3;
  banner = { text: '🎄 산타의 선물!', sub: `${g.name} 획득!`, life: 3, max: 3, color: '#ff4d4d' };
  log(`산타에게 <b>${g.name}</b>을(를) 받았어요! 메리 크리스마스! 🎄`, 'great');
  toast(`🎄 ${g.name} 획득! 가방(I)에서 장착하세요`, '#5ad15a');
  saveState();
}
// v0.39 쿠폰 코드 지급 (설정 창)
function redeemCode(raw) {
  const code = (raw || '').trim().toLowerCase();
  if (!code) return;
  const def = REDEEM_CODES[code];
  if (!def) { toast('없는 코드예요. 다시 확인해 주세요.', '#ff5a5a'); sfx.error(); return; }
  if (!S.codesUsed) S.codesUsed = {};
  if (S.codesUsed[code]) { toast('이미 사용한 코드예요.', '#ff9f5a'); sfx.error(); return; }
  S.codesUsed[code] = true;
  for (const [k, n] of Object.entries(def.items || {})) addItem(k, n);
  if (def.gold) S.gold += def.gold;
  if (def.gems && typeof addGems === 'function') addGems(def.gems);
  recalc(); renderUI();
  if (sfx.myth) sfx.myth();
  banner = { text: '🎁 코드 보상!', sub: def.desc, life: 3, max: 3, color: '#5ad15a' };
  log(`쿠폰 코드 <b>${code}</b> 사용! <b>${def.desc}</b> 받았어요.`, 'great');
  toast(`🎁 ${def.desc} 받았어요!`, '#5ad15a');
  const inp = $('redeem-code'); if (inp) inp.value = '';
  saveState();
}
function updateAccess() {
  for (const s of townSpots()) {
    if (access[s.key] && (scene !== 'town' || Math.abs(heroCx() - (s.x + 16)) > 44)) { access[s.key] = false; uiDirty = true; }
  }
}
function checkPortal() {
  if (TR) return;
  const open = scene === 'town' || (inCombat() && world.cleared);
  if (!open || hero.dead) return;
  if (heroCx() > level.portalX - 8) {
    // v0.22: 각성 시련은 포탈이 곧바로 마을로 (스테이지 포탈과 겹치던 문제)
    if (world.trial) { if (world.trial.done) { world.trial = null; enterTown(); } return; }
    if (world.rush) { if (world.rush.done) { world.rush = null; enterTown(); } return; }
    if (scene === 'town') enterField(S.stage);
    else if (scene === 'field' && isBossStage(S.stage)) enterBoss();
    else if (EN.on) enterField(S.stage + 1);
    else if (S.stage >= 100) enterTown();
    else enterField(Math.min(S.maxStage, S.stage + 1));
  }
}

// ===================== 업데이트 =====================
function burst(x, y, n, color) {
  if (gfx.low) n = Math.ceil(n / 3);
  if (parts.length > (gfx.low ? 120 : 400)) return;
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: rand(-80, 80), vy: rand(-80, 40), g: 150, life: 0.35, max: 0.35, color, size: 2 });
}
function updateAmbient(dt) {
  const amb = inCombat() ? REGIONS[regionIndex(S.stage)].amb : (scene === 'town' && isXmasEvent() ? 'snow' : null);   // v0.39 크리스마스: 마을에 눈
  if (amb && !gfx.low && Math.random() < dt * 14) {
    const p = { amb, x: rand(0, W), y: -4, vx: 0, vy: 0, life: 6 };
    if (amb === 'snow') { p.vx = rand(-8, 8); p.vy = rand(15, 30); p.color = '#ffffff'; }
    else if (amb === 'leaf') { p.vx = rand(-25, -10); p.vy = rand(15, 25); p.color = Math.random() < 0.5 ? '#a7f070' : '#ffcd75'; }
    else if (amb === 'sand') { p.x = W + 2; p.y = rand(40, GROUND); p.vx = rand(-90, -60); p.vy = rand(-3, 3); p.color = '#ffe0a0'; }
    else if (amb === 'ember') { p.y = GROUND + 2; p.vx = rand(-6, 6); p.vy = rand(-35, -18); p.color = Math.random() < 0.5 ? '#ff7a2a' : '#ffcd75'; }
    else if (amb === 'spore') { p.y = GROUND + 2; p.vx = rand(-4, 4); p.vy = rand(-22, -10); p.color = Math.random() < 0.5 ? '#a7f070' : '#73eff7'; }
    else if (amb === 'feather') { p.vx = rand(-20, -8); p.vy = rand(8, 16); p.color = '#ffffff'; }
    else if (amb === 'bubble') { p.y = GROUND + 2; p.vx = rand(-3, 3); p.vy = rand(-30, -15); p.color = '#a9e6f7'; }
    else if (amb === 'spark') { p.y = rand(0, GROUND); p.vx = rand(-4, 4); p.vy = rand(-10, -4); p.color = '#d070ff'; p.life = 2; }
    world.amb.push(p);
  }
  for (const p of world.amb) { p.x += (p.vx + Math.sin(T * 2 + p.y * 0.1) * 6) * dt; p.y += p.vy * dt; p.life -= dt; }
  world.amb = world.amb.filter(p => p.life > 0 && p.y < H + 4 && p.y > -10 && p.x > -10 && p.x < W + 10);
}

function update(dt) {
  T += dt;
  if (scene === 'title') return;
  if (updateRebuild(dt)) { updateTouchUi(); return; }   // v0.47: 건물 고치는 장면
  { const fc = gfx.low ? 30 : 70; if (floaters.length > fc) floaters.splice(0, floaters.length - fc); }
  S.stat.playT = (S.stat.playT || 0) + dt;
  if (!TR) for (const k of ['atk', 'def', 'luck', 'spd']) { const b = S.buff[k]; if (b && b.t > 0) { b.t -= dt; if (b.t <= 0) { delete S.buff[k]; toast(`${({ atk: '힘', def: '방어', luck: '운', spd: '신속' })[k]} 물약 효과가 끝났어요`, '#8a82a6'); uiDirty = true; } } }
  updateHero(dt);
  if (scene === 'field') updateLevelExtras(dt);
  updateEvents(dt);
  if (inCombat()) updateAlly(dt);
  if (TR) updateTower(dt);
  if (inCombat()) { updatePassives(dt); updateSets(dt); }
  if (inCombat()) { updateMonsters(dt); updateProjs(dt); updateEnemyFx(dt); updateUlt(dt); }
  else if (scene === 'arena') { updateMonsters(dt); updateProjs(dt); if (ultFx) updateUlt(dt); duelUpdate(dt); }
  if (world.pfx && world.pfx.length) updatePfx(dt);   // v0.38.5: 공허 장판 (3차 wave)
  else if (scene === 'town') { if (world.projs.length) updateProjs(dt); if (ultFx) updateUlt(dt); updateDummy(dt); if (townDummy()) { updatePassives(dt); updateSets(dt); } }   // v0.22: 마을에서 쏜 화살도 날아가서 사라져요
  if (scene === 'title') return;
  updateDrops(dt);
  updateTownTalk(dt);
  updateTut(dt);
  updateTapGoal(); updateTouchUi();
  mailT -= dt; if (mailT <= 0) { mailT = 60; fetchMail(); }
  if (scene === 'town' && autoResume > 0 && S.auto.on) {
    autoResume -= dt;
    if (autoResume <= 0) {
      if (S.autoPotion !== false && S.items.potion < 5) {
        const price = potionPrice(S.maxStage), n = Math.min(5 - S.items.potion, Math.floor(S.gold * 0.3 / price));
        if (n > 0) { S.gold -= n * price; S.items.potion += n; log(`자동 사냥: 물약 ${n}개를 샀어요 (${fmt(n * price)}G)`); }
      }
      enterField(S.stage);
    }
  }
  if (world.trial && !world.trial.done && !hero.dead) { world.trial.t -= dt; if (world.trial.t <= 0) { toast('시간 초과!', '#ff5a5a'); sfx.error(); enterTown(); } }
  if (world.sanct) { world.sanct.t -= dt; if (Math.abs(heroCx() - world.sanct.x) < 36 && !hero.dead) hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.04 * dt); if (world.sanct.t <= 0) world.sanct = null; }
  achT -= dt; if (achT <= 0) { achT = 1; checkAch(); codexScan(); qTick(); }
  updateAccess();
  checkPortal();
  updateAmbient(dt);
  cam = Math.round(clamp(heroCx() - 130, 0, Math.max(0, level.w - W)));

  shake = Math.max(0, shake - dt);
  for (const f of floaters) { f.y -= 22 * dt; f.life -= dt; }
  floaters = floaters.filter(f => f.life > 0);
  for (const p of parts) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
  for (const b of bolts) b.life -= dt;
  bolts = bolts.filter(b => b.life > 0);
  for (const g of ghosts) g.life -= dt;
  ghosts = ghosts.filter(g => g.life > 0);
  for (const z of zaps) z.life -= dt;
  if (enchHits.length) { for (const h of enchHits) h.t += dt; enchHits = enchHits.filter(h => h.t < 0.32); }
  zaps = zaps.filter(z => z.life > 0);
  for (const p of sparks) p.life -= dt;
  sparks = sparks.filter(p => p.life > 0);
  for (const p of slashes) p.life -= dt;
  slashes = slashes.filter(p => p.life > 0);
  for (const p of popups) p.life -= dt;
  popups = popups.filter(p => p.life > 0).slice(0, 5);
  flashT = Math.max(0, flashT - dt);
  if (banner) { banner.life -= dt; if (banner.life <= 0) banner = null; }
}

// ===================== 그리기 =====================
function drawSpr(cv, x, y, scale, flip = false, alpha = 1) {
  if (cv.hd32) { ctx.save(); ctx.globalAlpha *= alpha; hdBlit(ctx, cv, x, y, scale / 2, flip); ctx.restore(); return; }
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (flip) {
    ctx.translate(Math.round(x + cv.width * scale), Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(cv, 0, 0, cv.width * scale, cv.height * scale);
  } else ctx.drawImage(cv, Math.round(x), Math.round(y), cv.width * scale, cv.height * scale);
  ctx.restore();
}
// 글자는 3배 해상도로 따로 그려서 또렷하게
// v0.25.8: 같은 글자는 한 번만 그려 두고 그림처럼 복사해요 (모바일에서 글자 그리기가 제일 무거웠어요)
const _txtCache = new Map();
const _txtMeasure = document.createElement('canvas').getContext('2d');
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => _txtCache.clear());
// v0.25.10: 픽셀 글꼴(갈무리)이 다 받아지기 전에는 저장해 두지 않아요 (흐린 기본 글꼴이 남는 걸 막아요)
let _txtFontOk = !document.fonts, _txtFontT = performance.now();
function txtFontReady() {
  if (_txtFontOk) return true;
  if (document.fonts.check('12px Galmuri11') || performance.now() - _txtFontT > 10000) { _txtFontOk = true; _txtCache.clear(); }
  return _txtFontOk;
}
function text(str, x, y, color = '#fff', size = 11, align = 'left', outline = true) {
  const m = ctx.getTransform();
  const dx = m.a * x + m.e, dy = m.d * y + m.f, s = m.a;
  if (typeof color === 'string' && m.b === 0 && m.c === 0 && s > 0 && txtFontReady()) {
    const px = Math.round(size * s), key = px + '|' + color + (outline ? '|o|' : '|n|') + str;
    let c = _txtCache.get(key);
    if (!c) {
      if (_txtCache.size > 800) _txtCache.clear();
      const lw = Math.max(3, size * s * 0.28), pad = Math.ceil(lw / 2) + 1, font = `${px}px Galmuri11, Galmuri9, monospace`;
      _txtMeasure.font = font;
      const tw = _txtMeasure.measureText(str).width;
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.ceil(tw) + pad * 2); cv.height = Math.ceil(px * 1.4) + pad * 2;
      const g = cv.getContext('2d');
      g.font = font; g.textAlign = 'left'; g.textBaseline = 'top'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = '#1a1c2c';
      if (outline) g.strokeText(str, pad, pad);
      g.fillStyle = color; g.fillText(str, pad, pad);
      c = { cv, tw, pad };
      _txtCache.set(key, c);
    }
    const ox = align === 'center' ? c.tw / 2 : align === 'right' ? c.tw : 0;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(c.cv, Math.round(dx - ox) - c.pad, Math.round(dy) - c.pad);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `${Math.round(size * s)}px Galmuri11, Galmuri9, monospace`;
  ctx.textAlign = align; ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * s * 0.28);
  ctx.strokeStyle = '#1a1c2c';
  if (outline) ctx.strokeText(str, Math.round(dx), Math.round(dy));
  ctx.fillStyle = color;
  ctx.fillText(str, Math.round(dx), Math.round(dy));
  ctx.restore();
}
function bar(x, y, w, h, ratio, color) {
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#3a2030'; ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, Math.round(w * clamp(ratio, 0, 1)));
  ctx.fillStyle = color; ctx.fillRect(x, y, fw, h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, fw, 1);
}
function shadow(cx, w, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(Math.round(cx - w / 2), Math.round(y) + 1, Math.round(w), 3);
}
function drawArc(cx, cy, r, face, prog, color, thick) {
  const a0 = -1.9, a1 = 0.9;
  const aEnd = a0 + (a1 - a0) * Math.min(1, prog * 1.4);
  const aStart = Math.max(a0, aEnd - 1.7);
  ctx.fillStyle = color;
  for (let a = aStart; a <= aEnd; a += 0.07) {
    for (let k = 0; k < thick; k++) ctx.fillRect(Math.round(cx + Math.cos(a) * (r - k) * face), Math.round(cy + Math.sin(a) * (r - k)), 2, 2);
  }
}
function drawPortal(x, red = false) {
  if (!isRetro()) { drawPortalHD(x, red); return; }
  const cy = GROUND - 22;
  ctx.fillStyle = red ? 'rgba(228,59,68,0.3)' : 'rgba(178,93,240,0.25)';
  for (let y = -20; y <= 20; y++) { const w = Math.round(9 * Math.sqrt(1 - (y / 21) ** 2)); ctx.fillRect(x - w, cy + y, w * 2, 1); }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + T * 2.5;
    ctx.fillStyle = red ? (i % 2 ? '#e43b44' : '#ffcd75') : (i % 2 ? '#b25df0' : '#73eff7');
    ctx.fillRect(Math.round(x + Math.cos(a) * 10), Math.round(cy + Math.sin(a) * 21), 2, 2);
  }
  if (Math.random() < 0.3) parts.push({ x: x + rand(-8, 8), y: cy + rand(-18, 18), vx: 0, vy: -15, g: 0, life: 0.5, max: 0.5, color: '#d0a0ff', size: 1 });
}
function drawDropItem(d, i) {
  if (!isRetro()) { drawDropHD(d, i); return; }
  if (d.mat) {
    const D = ITEM_DEFS[d.mat], col = D.rainbow ? rainbow(0) : D.color;
    const bob = d.onGround ? Math.round(Math.sin(T * 4 + d.x) * 1.5) : 0;
    ctx.globalAlpha = 0.3 + Math.sin(T * 5) * 0.05; ctx.fillStyle = col;
    ctx.fillRect(Math.round(d.x + 6), Math.round(d.y - 30), 4, 42); ctx.globalAlpha = 1;
    drawSpr(itemDefIcon(d.mat), d.x, d.y + bob, 1);
    if (d.onGround) text(`${D.name} ×${d.n}`, Math.round(d.x + 8), Math.round(d.y - 12 - (i % 2) * 10 + bob), col, 8, 'center');
    return;
  }
  const R = RARITIES[d.it.rarity];
  const bob = d.onGround ? Math.round(Math.sin(T * 4 + d.x) * 1.5) : 0;
  const cx = d.x + 8;
  if (d.it.rarity >= 1) {
    const bw = 2 + d.it.rarity * 2;
    ctx.globalAlpha = 0.12 + d.it.rarity * 0.07 + Math.sin(T * 5) * 0.04;
    ctx.fillStyle = R.color;
    ctx.fillRect(Math.round(cx - bw / 2), 0, bw, Math.round(d.y + 12));
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = R.color;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(Math.round(d.x - 1), Math.round(d.y + 13 + bob), 18, 3);
  ctx.globalAlpha = 1;
  { const ic = itemIcon(d.it); if (ic.hd) { ctx.imageSmoothingEnabled = true; { const z = ic.dz || 21.34; ctx.drawImage(ic, d.x + 8 - z / 2, d.y + bob + 16 - z, z, z); } ctx.imageSmoothingEnabled = false; } else drawSpr(ic, d.x, d.y + bob, 16 / ic.width); }   // v0.26.2: 24칸 검 아이콘도 같은 크기로
  if (d.onGround && d.it.rarity >= 1) text(itemName(d.it), Math.round(cx), Math.round(d.y - 12 - (i % 2) * 10 + bob), R.color, 8, 'center');
}

// ---------- 지형 그리기 ----------
const REGION_DECO = [
  ['flower', 'rock', 'bush'], ['stump', 'bush', 'mush'], ['crystal', 'rock', 'stalag'], ['cactus', 'rock', 'bone'],
  ['reed', 'log', 'bush'], ['ice', 'rock', 'snowpile'], ['vent', 'rock', 'bone'], ['torch', 'tomb', 'rock'],
  ['flower', 'rock', 'bush'], ['crystal', 'reed', 'rock'], ['crystal', 'tomb', 'rock'], ['torch', 'bone', 'vent'],
  ['mush', 'stump', 'bush'], ['rock', 'torch', 'bone'], ['crystal', 'rock', 'flower'], ['tomb', 'rock', 'bone'],
  ['flower', 'torch', 'crystal'], ['flower', 'mush', 'bush'], ['crystal', 'torch', 'rock'], ['torch', 'crystal', 'tomb'],
  ['crystal', 'tomb', 'crystal'],
];
function drawDeco(d, reg, ri) {
  if (!isRetro()) { drawDecoHD(d, reg, ri); return; }
  const kind = REGION_DECO[ri][d.k];
  const x = d.x, g = GROUND;
  const R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, g - b, w, h); };
  switch (kind) {
    case 'flower': R('#257179', 0, 4, 1, 4); R(['#ff6b8a', '#ffe14d', '#f4f4f4'][Math.floor(x) % 3], -1, 6, 3, 2); break;
    case 'rock': R('#1a1c2c', -1, 7, 12, 7); R('#8a8a96', 0, 6, 10, 6); R('#b8b8c4', 1, 5, 4, 2); break;
    case 'bush': R('#1a1c2c', -1, 9, 16, 9); R(reg.groundDark, 0, 8, 14, 8); R(reg.ground, 2, 7, 6, 3); break;
    case 'stump': R('#1a1c2c', -1, 9, 12, 9); R('#6b4422', 0, 8, 10, 8); R('#b5834e', 0, 8, 10, 2); break;
    case 'mush': R('#ffcd9e', 2, 4, 2, 4); R('#b13e53', 0, 7, 6, 3); R('#f4f4f4', 1, 6, 1, 1); break;
    case 'crystal': R('#41a6f6', 0, 10, 3, 10); R('#73eff7', 3, 7, 3, 7); R('#ffffff', 1, 9, 1, 3); break;
    case 'stalag': R('#3f4a66', 0, 12, 6, 12); R('#566c86', 1, 14, 4, 2); R('#566c86', 2, 16, 2, 2); break;
    case 'cactus': R('#1a1c2c', 2, 17, 6, 17); R('#38b764', 3, 16, 4, 16); R('#38b764', 0, 11, 3, 2); R('#38b764', 0, 13, 2, 3); R('#38b764', 7, 9, 3, 2); R('#38b764', 8, 11, 2, 3); break;
    case 'bone': R('#e8d8b8', 0, 2, 8, 2); R('#e8d8b8', -1, 3, 2, 3); R('#e8d8b8', 7, 3, 2, 3); break;
    case 'reed': for (let i = 0; i < 4; i++) { R('#6f8f3f', i * 2, 10 + (i % 2) * 3, 1, 10 + (i % 2) * 3); } R('#8b5a2b', 2, 13, 2, 3); break;
    case 'log': R('#1a1c2c', -1, 6, 20, 6); R('#5a3a1e', 0, 5, 18, 5); R('#8b5a2b', 15, 5, 3, 5); break;
    case 'ice': R('#a9e6f7', 0, 9, 3, 9); R('#e4f8ff', 3, 13, 3, 13); R('#a9e6f7', 6, 7, 3, 7); break;
    case 'snowpile': R('#e4eefa', 0, 5, 14, 5); R('#ffffff', 2, 7, 8, 2); break;
    case 'vent': R('#3a2018', 0, 5, 10, 5); R('#ff6a1a', 3, 6, 4, 2); if (Math.random() < 0.05) parts.push({ x: x + 5, y: g - 8, vx: rand(-4, 4), vy: -25, g: 0, life: 1, max: 1, color: '#7a6a6a', size: 2 }); break;
    case 'torch': R('#3a2a1a', 2, 14, 2, 14); R(Math.floor(T * 8 + x) % 2 ? '#ff9f1c' : '#ffe14d', 1, 18, 4, 4); break;
    case 'tomb': R('#1a1c2c', -1, 13, 12, 13); R('#566c86', 0, 12, 10, 12); R('#333c57', 4, 10, 2, 6); R('#333c57', 2, 8, 6, 2); break;
  }
}
function drawTerrain(reg, ri) {
  const volcano = reg.deco === 'volcano';
  for (const [a, b] of level.pits) {
    if (a > cam + W || b < cam) continue;
    if (!isRetro()) { drawPitHD(a, b, reg, ri); continue; }
    ctx.fillStyle = volcano ? '#a8321e' : '#0b0a12';
    ctx.fillRect(a, GROUND, b - a, H - GROUND);
    if (volcano) {
      ctx.fillStyle = '#ff6a1a'; ctx.fillRect(a, GROUND + 10, b - a, H - GROUND);
      ctx.fillStyle = '#ffcd75';
      for (let x = a + 2; x < b - 2; x += 6) ctx.fillRect(x, GROUND + 10 + Math.round(Math.sin(T * 3 + x) * 1.5), 3, 1);
      if (Math.random() < 0.05) parts.push({ x: rand(a, b), y: GROUND + 8, vx: 0, vy: rand(-50, -25), g: 60, life: 0.8, max: 0.8, color: '#ffcd75', size: 1 });
    } else {
      ctx.fillStyle = shade(reg.dirt); ctx.globalAlpha = 0.5; ctx.fillRect(a, GROUND + 3, 3, H - GROUND); ctx.fillRect(b - 3, GROUND + 3, 3, H - GROUND); ctx.globalAlpha = 0.25; ctx.fillRect(a + 3, GROUND + 6, 3, H - GROUND); ctx.fillRect(b - 6, GROUND + 6, 3, H - GROUND); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = reg.groundDark;
    ctx.fillRect(a - 2, GROUND, 2, H - GROUND); ctx.fillRect(b, GROUND, 2, H - GROUND);
  }
  for (const s of level.spikes) {
    if (s.x > cam + W || s.x + s.w < cam) continue;
    if (!isRetro()) { drawSpikeHD(s, ri); continue; }
    // 가까이 가면 빨갛게 깜빡이는 경고
    const near = Math.abs(heroCx() - (s.x + s.w / 2)) < s.w / 2 + 40;
    if (near && Math.floor(T * 6) % 2 === 0) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#ff3a3a'; ctx.fillRect(s.x - 2, GROUND - 16, s.w + 4, 16); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#5a1a24'; ctx.fillRect(s.x, GROUND - 3, s.w, 3);
    for (let x = s.x; x < s.x + s.w; x += 6) {
      // 뾰족한 은색 가시 + 빨간 끝
      for (let i = 0; i < 12; i++) {
        const half = Math.max(0, Math.floor((12 - i) / 4));
        ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x + 3 - half - 1, GROUND - 1 - i, half * 2 + 2, 1);
        ctx.fillStyle = i >= 8 ? '#ff4d4d' : i % 3 === 0 ? '#ffffff' : '#c0d0dc'; ctx.fillRect(x + 3 - half, GROUND - 1 - i, half * 2 || 1, 1);
      }
      if ((Math.floor(T * 2) + x) % 7 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, GROUND - 9, 1, 1); }
    }
  }
  drawWorldBack(reg, ri);
  for (const d of level.deco) if (d.x > cam - 20 && d.x < cam + W + 20) drawDeco(d, reg, ri);
  for (const p of level.plats) {
    if ((p.gone && !p.ph) || p.x > cam + W || p.x + p.w < cam) continue;
    if (p.ph) { ctx.save(); ctx.globalAlpha = p.fadeA || 1; if (isRetro()) { ctx.fillStyle = '#fff2b8'; ctx.fillRect(p.x, p.y, p.w, 4); } else drawBlinkPlat(p); ctx.restore(); continue; }
    if (p.plank) { drawPlank(p, ri); continue; }
    if (!isRetro()) { drawPlatHD(p, reg, ri); continue; }
    if (p.mv) {
      // 움직이는 발판: 금속판 + 화살표
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(p.x - 1, p.y - 1, p.w + 2, 7);
      ctx.fillStyle = '#9aa8c0'; ctx.fillRect(p.x, p.y, p.w, 5); ctx.fillStyle = '#e8e6f0'; ctx.fillRect(p.x, p.y, p.w, 1);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(p.x + 3, p.y + 2, 2, 1); ctx.fillRect(p.x + p.w - 5, p.y + 2, 2, 1);
      continue;
    }
    const sh = p.crumble && p.ct > 0.3 ? Math.round(rand(-1, 1)) : 0, px = p.x + sh;
    if (p.crumble) {
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(px - 1, p.y - 1, p.w + 2, 7);
      ctx.fillStyle = shade(reg.ground); ctx.fillRect(px, p.y, p.w, 5); ctx.fillStyle = reg.ground; ctx.fillRect(px, p.y, p.w, 2);
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(px + 6, p.y + 1, 1, 4); ctx.fillRect(px + 7, p.y + 3, 2, 1); ctx.fillRect(px + 15, p.y + 2, 1, 3); ctx.fillRect(px + 16, p.y + 1, 1, 1);
      continue;
    }
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(p.x - 1, p.y - 1, p.w + 2, 9);
    ctx.fillStyle = reg.dirt; ctx.fillRect(p.x, p.y, p.w, 7);
    ctx.fillStyle = reg.ground; ctx.fillRect(p.x, p.y, p.w, 3);
    ctx.fillStyle = reg.groundDark; ctx.fillRect(p.x, p.y + 3, p.w, 1);
    for (let x = p.x + 4; x < p.x + p.w - 4; x += 9) { ctx.fillStyle = reg.groundDark; ctx.fillRect(x, p.y + 5, 3, 1); }
  }
  for (const c of level.chests) {
    if (c.gone || c.x > cam + W || c.x < cam - 20) continue;
    if (!isRetro()) { drawChestHD(c); continue; }
    const K = CHEST_KINDS[c.kind || 'wood'];
    if (c.shk > 0) c.shk -= 1 / 60;
    // 미믹은 가끔 살짝 들썩여요
    const twitch = K.mimic && !c.opened && Math.floor(T * 1.3 + c.x) % 4 === 0 && Math.sin(T * 40) > 0 ? -1 : 0;
    const x = c.x + (c.shk > 0 ? Math.round(rand(-1, 1)) : 0), y = c.y + twitch;
    if (c.opened) {   // v0.25.7: 열린 상자는 확실하게 (뚜껑 젖혀짐 · 빈 속 · 흐리게 · 체크)
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 7, 14, 18);
      ctx.fillStyle = shade(K.lid); ctx.fillRect(x, y - 6, 12, 4);          // 뒤로 젖혀진 뚜껑
      ctx.fillStyle = shade(K.body); ctx.fillRect(x, y + 3, 12, 7);
      ctx.fillStyle = '#0a0810'; ctx.fillRect(x + 1, y + 1, 10, 3);         // 텅 빈 속
      ctx.fillStyle = K.trim; ctx.fillRect(x, y + 4, 12, 1);
      ctx.globalAlpha = 0.9; ctx.fillStyle = '#7fd34a';                      // ✓
      ctx.fillRect(x + 3, y - 12, 1, 1); ctx.fillRect(x + 4, y - 11, 1, 1); ctx.fillRect(x + 5, y - 12, 1, 1); ctx.fillRect(x + 6, y - 13, 1, 1); ctx.fillRect(x + 7, y - 14, 1, 1); ctx.fillRect(x + 8, y - 15, 1, 1);
      ctx.globalAlpha = 1;
      continue;
    }
    if (K.glow && !c.opened) { ctx.globalAlpha = 0.25 + Math.sin(T * 4) * 0.1; ctx.fillStyle = K.glow; ctx.fillRect(x - 3, y - 3, 18, 16); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, 14, 12);
    ctx.fillStyle = c.opened ? shade(K.body) : K.body; ctx.fillRect(x, y + 3, 12, 7);
    ctx.fillStyle = c.opened ? shade(K.lid) : K.lid; ctx.fillRect(x, y, 12, c.opened ? 2 : 4);
    ctx.fillStyle = K.trim; ctx.fillRect(x, y + 4, 12, 1); ctx.fillRect(x + 5, y + 3, 2, 3);
    if (c.kind === 'iron') { ctx.fillStyle = '#e8e6f0'; ctx.fillRect(x + 1, y + 6, 1, 1); ctx.fillRect(x + 10, y + 6, 1, 1); }
    if (c.kind === 'potion') { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, y + 6, 3, 1); ctx.fillRect(x + 3, y + 5, 1, 3); }
    if (c.kind === 'gem') { ctx.fillStyle = '#73eff7'; ctx.fillRect(x + 9, y + 6, 2, 2); }
    if (!c.opened && K.hits > 1) for (let i = 0; i < K.hits; i++) { ctx.fillStyle = i < c.hp ? '#5a5a66' : '#ffe14d'; ctx.fillRect(x + 6 - K.hits + i * 2, y - 4, 1, 2); }
    if (!c.opened && Math.random() < (K.glow ? 0.15 : 0.06)) parts.push({ x: x + rand(0, 12), y: y + rand(-2, 6), vx: 0, vy: -12, g: 0, life: 0.5, max: 0.5, color: K.glow || '#ffe14d', size: 1 });
  }
}

// ---------- 보스방 ----------
function drawArena(reg) {
  if (!isRetro()) { drawArenaHD(reg); return; }
  // 바닥: 돌 타일
  for (let x = 0; x < W; x += 16) {
    ctx.fillStyle = (x / 16) % 2 ? '#3a3448' : '#454056'; ctx.fillRect(x, GROUND, 16, 6);
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x, GROUND, 1, 6);
  }
  ctx.fillStyle = reg.groundDark; ctx.fillRect(0, GROUND, W, 1);
  // 양옆 기둥(벽)
  for (const x of [0, W - level.wall]) {
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x, 0, level.wall, GROUND + 6);
    ctx.fillStyle = '#4a4458'; ctx.fillRect(x + 2, 0, level.wall - 4, GROUND + 6);
    for (let y = 8; y < GROUND; y += 14) { ctx.fillStyle = '#5a5468'; ctx.fillRect(x + 2, y, level.wall - 4, 2); }
    ctx.fillStyle = Math.floor(T * 8 + x) % 2 ? '#ff9f1c' : '#ffe14d'; ctx.fillRect(x + level.wall / 2 - 2, 54, 4, 5);
  }
}

// ---------- 마법부여사 구출 ----------
function placeCage(who = 'enchant') {
  let x = Math.round(level.w * 0.55);
  while (x < level.w - 100 && !solidGroundAt(x + 13)) x += 10;
  level.cage = { x, y: GROUND - 32, w: 26, h: 32, hp: who === 'paladin' ? 10 : 6, flash: 0, broken: false, who };
}
function hitCage() {
  const c = level.cage;
  c.hp--; c.flash = 0.12;
  sfx.hit(); burst(c.x + 13, c.y + 14, 8, '#c0d0dc');
  floaters.push({ x: c.x + 13, y: c.y - 6, text: c.hp > 0 ? `철창 ${c.hp}` : '쾅!', color: '#c0d0dc', size: 9, life: 0.6, max: 0.6 });
  if (c.hp > 0) return;
  c.broken = true;
  if (c.who === 'paladin') { freePaladin(c); return; }
  if (c.who === 'smith' || c.who === 'trainer' || c.who === 'museum') { freeTownNpc(c); return; }
  S.enchanterFreed = true;
  sfx.clear(); shake = 0.3;
  for (let i = 0; i < 24; i++) parts.push({ x: c.x + 13, y: c.y + 16, vx: rand(-90, 90), vy: rand(-140, -40), g: 300, life: 0.8, max: 0.8, color: pick(['#c0d0dc', '#566c86', '#b25df0']), size: 2 });
  banner = { text: '구출 성공!', sub: '마법부여사가 마을로 갔어요 · 인챈트가 열렸어요', life: 2.6, max: 2.6, color: '#b25df0' };
  log('마법부여사를 구출했어요! 마을에서 <b>인챈트</b>를 이용할 수 있어요.', 'great');
  toast('마법부여사 구출! 이제 몬스터가 속성석을 떨어뜨려요.', '#b25df0');
  uiDirty = true;
  saveState();
}
// v0.39 온보딩: 대장장이·훈련 교관·박물관장 구출
function freeTownNpc(c) {
  const info = {
    smith:   { flag: 'smithFreed',   name: '대장장이',   unlock: '강화·합성·각성', color: '#e8b04f' },
    trainer: { flag: 'trainerFreed', name: '훈련 교관',   unlock: '클래스 변경',     color: '#ff6b9d' },
    museum:  { flag: 'museumFreed',  name: '박물관장',   unlock: '도감',           color: '#c8a878' },
  }[c.who];
  if (!info) return;
  S[info.flag] = true;
  sfx.clear(); shake = 0.3;
  for (let i = 0; i < 24; i++) parts.push({ x: c.x + 13, y: c.y + 16, vx: rand(-90, 90), vy: rand(-140, -40), g: 300, life: 0.8, max: 0.8, color: info.color, size: 2 });
  banner = { text: '구출 성공!', sub: `${info.name}가 마을로 갔어요 · ${info.unlock} 열림`, life: 2.6, max: 2.6, color: info.color };
  log(`${info.name}를 구출했어요! 마을에서 <b>${info.unlock}</b>을(를) 이용할 수 있어요.`, 'great');
  toast(`${info.name} 구출! ${info.unlock} 해금`, info.color);
  uiDirty = true;
  saveState();
}
function drawCage() {
  const c = level.cage;
  if (!c || c.broken || scene !== 'field') return;
  if (c.x > cam + W || c.x + c.w < cam) return;
  c.flash -= 1 / 60;
  const _cspot = TOWN_SPOTS.find(t => t.key === (c.who || 'enchant')) || {};
  drawSpr(npcSpriteOf(_cspot), c.x - 3, c.y, 2, heroCx() < c.x + 13);
  ctx.fillStyle = c.flash > 0 ? '#ffffff' : '#1a1c2c';
  ctx.fillRect(c.x - 1, c.y - 1, c.w + 2, 3); ctx.fillRect(c.x - 1, GROUND - 2, c.w + 2, 2);
  for (let x = c.x; x <= c.x + c.w; x += 5) { ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, c.y, 3, c.h); ctx.fillStyle = c.flash > 0 ? '#ffffff' : '#94b0c2'; ctx.fillRect(x, c.y, 1, c.h); }
  if (Math.abs(heroCx() - (c.x + 13)) < 120) text(c.who === 'paladin' ? '용사여, 이 철창을 부숴 주시오!' : '살려 주세요! (공격해서 부수기)', c.x + 13, c.y - 14, '#ffe14d', 8, 'center');
}

// ---------- 용사 그리기 ----------
// ---------- 신의 장비 외형 (날개 · 헤일로) ----------
function divineCount(eq) { return ['weapon', 'helmet', 'armor', 'gloves', 'boots'].filter(k => eq[k] && eq[k].tier >= DIVINE_TIER).length; }
function drawWings(cx, hsy, face, big, alpha = 1, inf = false) {
  const flap = Math.sin(T * (big ? 4 : 3)) * (big ? 3 : 2) * (inf ? 1.4 : 1);
  const rows = inf ? (big ? [28, 25, 22, 18, 14, 10, 6] : [21, 18, 14, 10, 6]) : big ? [22, 19, 16, 12, 8, 5] : [16, 13, 10, 7, 4];
  ctx.save(); ctx.globalAlpha = alpha * 0.95;
  for (const side of [-1, 1]) {
    const back = side === -face ? 1 : 0.75;   // 등 뒤쪽 날개가 조금 더 커요
    rows.forEach((len0, i) => {
      const len = Math.round(len0 * back);
      for (let j = 0; j < len; j++) {
        const px = Math.round(cx + side * (2 + j)), py = Math.round(hsy + 13 + i * 2.5 - j * 0.75 - flap * (j / len));
        ctx.fillStyle = inf ? (j >= len - 2 ? '#7ff7ff' : i === 0 ? '#ffffff' : (i + Math.floor(T * 6 + j / 3)) % 3 === 0 ? '#ff9ff3' : i % 2 ? '#c9bcff' : '#8a7dff')
          : j >= len - 2 ? '#e8b84a' : i === 0 ? '#ffffff' : i % 2 ? '#fff4d6' : '#ffe9a0';
        ctx.fillRect(px, py, 1, 3);
      }
    });
  }
  ctx.restore();
}
function drawHalo(cx, hsy, alpha = 1, inf = false) {
  const y = hsy + 1 + Math.sin(T * 2) * 0.8;
  if (inf) {   // v0.31: 무한 헤일로 · 빙글빙글 도는 ∞
    ctx.save(); ctx.globalAlpha = alpha * (0.3 + Math.sin(T * 4) * 0.1); ctx.fillStyle = '#8a7dff'; ctx.fillRect(Math.round(cx - 10), Math.round(y - 3), 20, 5);
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 28; i++) {
      const t = i / 28 * Math.PI * 2, d = 1 + Math.sin(t) ** 2, px = 9 * Math.cos(t) / d, py = 9 * Math.sin(t) * Math.cos(t) / d;
      ctx.fillStyle = (i + Math.floor(T * 14)) % 7 === 0 ? '#ffffff' : i % 2 ? '#c9bcff' : '#7ff7ff';
      ctx.fillRect(Math.round(cx + px), Math.round(y - 2 + py * 0.9), 1, 1);
    }
    ctx.restore(); return;
  }
  ctx.save();
  ctx.globalAlpha = alpha * (0.35 + Math.sin(T * 4) * 0.1); ctx.fillStyle = '#fff4c2';
  ctx.fillRect(Math.round(cx - 7), Math.round(y - 1), 14, 3);
  ctx.globalAlpha = alpha; ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(cx, y, 6, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
// v0.34: 무한의 무기를 끼면 영웅 주위를 도는 위성 오브 + 아우라 링 (강화 단계가 높을수록 화려)
function drawInfOrbits(cx, cy, stage) {
  const n = 3 + stage, rx = 18, ry = 7, spd = 1.6 + stage * 0.25;
  ctx.save();
  // 아우라 링
  ctx.globalAlpha = 0.16 + Math.sin(T * 3) * 0.06 + stage * 0.03;
  ctx.strokeStyle = stage >= 3 ? '#ffffff' : stage >= 2 ? '#8affff' : '#b79cff';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 3, ry + 2, 0, 0, Math.PI * 2); ctx.stroke();
  const cols = stage >= 3 ? ['#ffffff', '#fff4c2', '#73eff7', '#ff9ff3']
    : stage >= 2 ? ['#8affff', '#ffffff', '#c9bcff', '#73eff7']
    : stage >= 1 ? ['#ffd1ff', '#c9bcff', '#8a7dff', '#ffffff']
    : ['#b9a8ff', '#8a7dff', '#ff9ff3'];
  for (let i = 0; i < n; i++) {
    const a = T * spd + i / n * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * rx), py = Math.round(cy + Math.sin(a) * ry);
    const front = Math.sin(a) > 0, sz = front ? (stage >= 2 ? 3 : 2) : 1;
    ctx.globalAlpha = front ? 1 : 0.4;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(px - (sz >> 1), py - (sz >> 1), sz, sz);
    ctx.globalAlpha = (front ? 0.45 : 0.2) + Math.sin(T * 8 + i) * 0.15;
    ctx.fillRect(px - (sz >> 1) - 1, py - (sz >> 1), 1, sz);
    ctx.fillRect(px + (sz >> 1), py - (sz >> 1), 1, sz);
    if (stage >= 1 && Math.random() < 0.06 + stage * 0.03) parts.push({ x: px, y: py, vx: -Math.cos(a) * 10, vy: -Math.sin(a) * 6, g: 0, life: 0.4, max: 0.4, color: cols[i % cols.length], size: 1 });
  }
  ctx.restore();
}
function drawHero() {
  const hs = heroSprite(S.eq, hero.walkT > 0 ? Math.floor(hero.walkT * (hero.running ? 13 : 9)) % 4 : 0, S.look), hd = !isRetro();
  const hsx = Math.round(heroCx() - 16), hsy = Math.round(hero.y + hero.h - 32);
  const flip = hero.face < 0;
  for (const g of ghosts) drawSpr(colorSprite(hs, g.color || '#73eff7'), g.x + hero.w / 2 - 16, g.y + hero.h - 32, 2, g.face < 0, g.life * 2);
  shadow(heroCx(), 18, hero.onGround ? hero.y + hero.h : GROUND);
  if (hero.dead) { drawSpr(hs, hsx, hsy + 4, 2, flip, Math.floor(hero.deadT * 8) % 2 ? 0.3 : 0.7); return; }
  if (hero.roll) {
    const p = 1 - hero.roll.t / DODGE_TIME;
    ctx.save();
    ctx.translate(heroCx(), hero.y + hero.h - 12);
    ctx.rotate(p * Math.PI * 2 * hero.roll.dir);
    ctx.scale(flip ? -1 : 1, 1);
    if (hs.hd32) hdBlit(ctx, hs, -16, -20); else ctx.drawImage(hs, -16, -20, 32, 32);
    ctx.restore();
    return;
  }
  if (!ultFx && hero.inv > 0 && hero.inv < 0.7 && Math.floor(hero.inv * 16) % 2 === 0) return;
  const dvn = divineCount(S.eq);
  const infW = S.eq.weapon && S.eq.weapon.tier >= INFINITE_TIER && !TR;
  if (hd) { if (S.eq.armor) drawHeroBack(S.eq.armor.tier, heroCx(), hsy, hero.face, 1, infW); }
  else if (S.eq.armor && S.eq.armor.tier >= DIVINE_TIER) drawWings(heroCx(), hsy, hero.face, dvn >= 5, 1, infW);
  // 아우라: 장착 장비 중 가장 높은 등급 색으로 테두리 빛
  if (auraR >= 2) {
    const glow = colorSprite(hs, RARITIES[auraR].color);
    const a = (auraR >= TRANS ? 0.85 : auraR >= MYTH ? 0.7 : auraR >= 4 ? 0.55 : auraR >= 3 ? 0.42 : 0.3) + Math.sin(T * 4) * 0.12;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) drawSpr(glow, hsx + ox, hsy + oy, 2, flip, a);
  }
  if (!isRetro()) drawArmorEnch(false);
  drawSpr(hero.inv > 0.65 && !ultFx ? flashSprite(hs) : hs, hsx, hsy, 2, flip);
  drawCostume(hsx, hsy, flip);
  if (S.eq.helmet && S.eq.helmet.tier >= DIVINE_TIER) (hd ? drawHaloHD : drawHalo)(heroCx(), hsy, 1, infW);
  if (hero.shield > 0) { ctx.globalAlpha = 0.35 + Math.sin(T * 6) * 0.15; ctx.strokeStyle = '#fff4c2'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(heroCx(), hero.y + 14, 13, 18, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  drawWeapon(hsx, hsy);
  if (infW) drawInfOrbits(heroCx(), hero.y + 14, infStage(S.eq.weapon.lvl));   // v0.34: 무한 무기 위성 아우라
  // v0.20: +20 이상 무기는 반짝이는 빛 (+25 이상은 더 화려하게)
  const wl = S.eq.weapon ? S.eq.weapon.lvl : 0;
  if (wl >= 20 && !hero.dead && Math.random() < (wl >= 25 ? 0.5 : 0.25)) parts.push({ x: heroCx() + hero.face * rand(4, 16), y: hero.y + rand(0, 20), vx: rand(-8, 8), vy: rand(-26, -10), g: 0, life: 0.5, max: 0.5, color: wl >= 25 ? pick(['#ffffff', '#fff4c2', '#ff9ff3']) : '#ff9ff3', size: wl >= 25 ? 2 : 1 });
  // 방어구 인챈트: 몸 주변에 은은한 빛
  const ae = SLOTS.filter(s => s.key !== 'weapon').map(s => S.eq[s.key]).find(x => x && x.ench);
  if (ae && !isRetro()) drawArmorEnch(true);
  else if (ae && Math.random() < 0.12) parts.push({ x: heroCx() + rand(-9, 9), y: hero.y + rand(6, 28), vx: 0, vy: rand(-14, -6), g: 0, life: 0.6, max: 0.6, color: ENCHANTS[ae.ench.k].color, size: 1 });
  // 반지 (희귀 이상): 몸 주위를 도는 보석
  const ring = S.eq.ring;
  if (ring && ring.rarity >= 2) {
    const a = T * 3;
    ctx.fillStyle = RARITIES[ring.rarity].color;
    ctx.fillRect(Math.round(heroCx() + Math.cos(a) * 14), Math.round(hero.y + 14 + Math.sin(a) * 5), 2, 2);
  }
}
function drawWeapon(hsx, hsy) {
  const it = S.eq.weapon;
  if (!it) return;
  const hw = heldWeapon(it);
  const w = WEAPON_TYPES[it.wtype || 'sword'];
  const f = hero.face;
  const handX = hsx + (f > 0 ? 23 : 9), handY = hsy + 25;
  let ang = w.style === 'shoot' ? 0 : w.style === 'thrust' ? 0.25 : 0.5, ox = 0, oy = 0;
  if (hero.swing > 0) {
    const p = 1 - hero.swing / hero.swingDur;
    const e = 1 - Math.pow(1 - p, 3);
    if (w.style === 'swing') { ang = -2.1 + e * 4.0; oy = -Math.sin(p * Math.PI) * 4; }
    else if (w.style === 'thrust') { ang = Math.PI / 2; ox = Math.sin(p * Math.PI) * 16 - 4; oy = -10; }
    else { ox = -Math.sin(p * Math.PI) * 3; ang = 0; }
  } else if (w.style === 'shoot') ox = 2;
  if (hw.k === 1 && hero.swing <= 0 && w.style !== 'shoot') { ang = it.wtype === 'spear' ? 0.55 : 0.85; ox += it.wtype === 'dagger' ? 1 : 4; }
  if (hw.arm) { if (w.style === 'shoot') { ox += it.wtype === 'staff' ? 3 : 4; oy -= it.wtype === 'staff' ? 10 : 4; } else if (it.wtype === 'spear' && hero.swing <= 0) oy -= 7; }   // v0.41: 큰 검은 앞으로 내밀어 들어서 얼굴을 가리지 않게
  if (hero.spin > 0) ang = T * 25;
  if (hero.dash) { ang = w.style === 'thrust' ? Math.PI / 2 : 1.4; oy = -8; }
  ctx.save();
  ctx.translate(Math.round(handX + ox * f), Math.round(handY + oy));
  ctx.scale(f, 1);
  ctx.rotate(ang);
  const hk = hw.k || 2, dw = hw.spr.width * hk, dh = hw.spr.height * hk, x0 = -hw.px * hk, y0 = -hw.py * hk;
  if (it.rarity >= 3 || it.lvl >= 10 || it.tier >= DIVINE_TIER) {
    const gc = colorSprite(hw.spr, it.tier >= INFINITE_TIER ? '#b9a8ff' : it.tier >= DIVINE_TIER ? '#fff4c2' : it.lvl >= 10 && it.rarity < 3 ? '#ffe14d' : RARITIES[it.rarity].color);
    ctx.globalAlpha = (it.tier >= DIVINE_TIER ? 0.75 : 0.5) + Math.sin(T * 6) * 0.2;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(gc, x0 + dx, y0 + dy, dw, dh);
    ctx.globalAlpha = 1;
  }
  const swFx = hw.k === 1 && !gfx.low;
  const enFx = it.ench && !isRetro(), enL = hw.arm ? hw.len + 8 : hw.py * hk;
  if (enFx) drawWeaponEnch(ctx, it, enL, false);
  if (swFx) (hw.arm && it.wtype !== 'dagger' ? drawArmFx(ctx, it, hw.len, false) : drawSwordFx(ctx, it, hw.arm ? hw.len : hw.py - 4, 0, false));
  ctx.drawImage(hw.spr, x0, y0, dw, dh);
  if (swFx) (hw.arm && it.wtype !== 'dagger' ? drawArmFx(ctx, it, hw.len) : drawSwordFx(ctx, it, hw.arm ? hw.len : hw.py - 4));
  if (enFx) drawWeaponEnch(ctx, it, enL, true);
  ctx.restore();
  if (it.ench && isRetro() && Math.random() < 0.1 + it.ench.lv * 0.1) {
    const L = rand(4, hw.py * hk), E = ENCHANTS[it.ench.k];
    const px = handX + ox * f + f * Math.sin(ang) * L, py = handY + oy - Math.cos(ang) * L;
    const vy = it.ench.k === 'poison' ? rand(10, 30) : it.ench.k === 'ice' ? rand(-8, 8) : rand(-30, -10);
    parts.push({ x: px, y: py, vx: rand(-6, 6), vy, g: 0, life: 0.4, max: 0.4, color: it.ench.k === 'bolt' && Math.random() < 0.5 ? '#ffffff' : E.color, size: it.ench.lv >= 3 ? 2 : 1 });
  }
  if ((it.lvl >= 10 || it.rarity >= 4) && Math.random() < 0.15) parts.push({ x: handX + rand(-6, 6) * f, y: handY - rand(8, 20), vx: 0, vy: -10, g: 0, life: 0.4, max: 0.4, color: '#ffffff', size: 1 });
}

function drawEffects() {
  if (!isRetro() && !gfx.low) { drawEffectsHD(); return; }   // v0.42: 새 이펙트
  // 베기 궤적: 무기 등급이 희귀 이상이면 등급 색
  if (hero.swing > 0 && hero.swingMult > 0 && hero.swingStyle === 'swing') {
    const prog = 1 - hero.swing / hero.swingDur;
    const it = S.eq.weapon;
    const col = hero.big ? '#ff9f1c' : it && it.tier >= INFINITE_TIER ? '#b9a8ff' : it && it.tier >= DIVINE_TIER ? '#fff4c2' : it && it.ench ? ENCHANTS[it.ench.k].color : it && it.rarity >= 2 ? RARITIES[it.rarity].color : '#ffffff';
    const r = { 22: 14, 30: 20, 38: 26 }[weaponType().range] || 20;
    drawArc(heroCx() + hero.face * 4, hero.y + 12, hero.big ? r * 1.5 : r, hero.face, prog, col, hero.big ? 5 : it && it.tier >= DIVINE_TIER ? 4 : 3);
    if (it && it.tier >= DIVINE_TIER && Math.random() < 0.6) parts.push({ x: heroCx() + hero.face * rand(8, r + 6), y: hero.y + rand(0, 22), vx: hero.face * rand(10, 40), vy: rand(-20, 5), g: 0, life: 0.45, max: 0.45, color: pick(['#ffffff', '#fff4c2', '#ffd86b']), size: 2 });
  }
  if (hero.swing > 0 && hero.swingStyle === 'thrust' && hero.swingMult > 0) {
    const p = 1 - hero.swing / hero.swingDur;
    const len = Math.sin(p * Math.PI) * hero.swingRange;
    ctx.fillStyle = hero.big ? '#ff9f1c' : '#ffffff';
    ctx.globalAlpha = 0.7;
    ctx.fillRect(Math.round(hero.face > 0 ? hero.x + hero.w : hero.x - len), Math.round(hero.y + 11), Math.round(len), 2);
    ctx.globalAlpha = 1;
  }
  if (hero.spin > 0) {
    ctx.fillStyle = '#ffe14d';
    for (let i = 0; i < 18; i++) {
      if (i % 3 === 0) continue;
      const a = T * 18 + (i / 18) * Math.PI * 2;
      ctx.fillRect(Math.round(heroCx() + Math.cos(a) * 40), Math.round(hero.y + 14 + Math.sin(a) * 18), 3, 2);
    }
  }
  for (const p of world.projs) {
    if (p.kind === 'wave') {
      const bw = p.big ? 9 : 4, bend = p.big ? 14 : 8;
      for (let y = 0; y < p.h; y++) {
        const off = Math.round(Math.sin((y / p.h) * Math.PI) * bend) * p.face;
        ctx.fillStyle = p.big ? '#ffd86b' : '#73eff7'; ctx.fillRect(Math.round(p.x + 4 + off), Math.round(p.y + y), bw, 1);
        if (y > 4 && y < p.h - 4) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x + 5 + off), Math.round(p.y + y), bw - 2, 1); }
      }
    } else if (p.kind === 'tornado') {
      for (let i = 0; i < 10; i++) {
        const yy = p.y + p.h - i * (p.h / 10), ww = 6 + i * 2.2, ox = Math.sin(T * 18 + i) * 3;
        ctx.globalAlpha = 0.75; ctx.fillStyle = i % 2 ? '#bff7ff' : '#ffffff';
        ctx.fillRect(Math.round(p.x + p.w / 2 - ww / 2 + ox), Math.round(yy - 3), Math.round(ww), 2);
      }
      ctx.globalAlpha = 1;
    } else if (p.kind === 'arrow') {
      const x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = p.big ? '#ff9f1c' : '#8b5a2b'; ctx.fillRect(x, y + 1, 12, 2);
      ctx.fillStyle = '#e8e6f0'; ctx.fillRect(p.face > 0 ? x + 12 : x - 2, y, 2, 4);
      ctx.fillStyle = '#f4f4f4'; ctx.fillRect(p.face > 0 ? x - 1 : x + 11, y, 2, 4);
    } else if (p.kind === 'magic') {
      const x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y + 1, 10, 6); ctx.fillRect(x + 1, y - 1, 6, 10);
      ctx.fillStyle = p.col; ctx.fillRect(x, y + 1, 8, 6); ctx.fillRect(x + 1, y, 6, 8);
      ctx.fillStyle = p.divine ? '#fff4c2' : '#ffffff'; ctx.fillRect(x + 2, y + 2, 3, 3);
    } else if (p.kind === 'meteor') {
      const x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = 'rgba(255,159,28,0.5)'; ctx.fillRect(x + 3, y - 14, 6, 14);
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, 14, 14);
      ctx.fillStyle = '#ff7a1c'; ctx.fillRect(x, y, 12, 12); ctx.fillStyle = '#ffe14d'; ctx.fillRect(x + 3, y + 3, 6, 6);
    } else if (p.kind === 'rain') {
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 10);
      ctx.fillStyle = '#e8e6f0'; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) + 10, 3, 2);
    } else if (typeof drawClassProj === 'function' && drawClassProj(p)) {
      // v0.31 직업 스킬 투사체
    } else if (p.kind === 'shock') {
      ctx.fillStyle = '#ff9f1c';
      for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(p.x + i * 4), Math.round(GROUND - 6 - ((i * 7 + Math.floor(T * 30)) % 14)), 3, 6 + ((i * 5) % 8));
    }
  }
  if (typeof drawClassFx === 'function') drawClassFx();
  for (const p of sparks) {
    const r = Math.round(p.size * (0.5 + p.life / p.max)), x = Math.round(p.x), y = Math.round(p.y);
    ctx.fillStyle = p.color;
    ctx.fillRect(x - r, y - 1, r * 2, 2); ctx.fillRect(x - 1, y - r, 2, r * 2);
    ctx.fillRect(x - (r >> 1), y - (r >> 1), 2, 2); ctx.fillRect(x + (r >> 1) - 1, y + (r >> 1) - 1, 2, 2);
  }
  for (const p of slashes) {
    ctx.save(); ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(p.ang);
    const L = p.len * (1 - p.life / p.max * 0.3);
    ctx.globalAlpha = Math.min(1, p.life / p.max * 2);
    ctx.fillStyle = '#ffe14d'; ctx.fillRect(-L / 2, -2, L, 4);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-L / 2, -1, L, 2);
    ctx.restore();
  }
  for (const z of zaps) {
    ctx.fillStyle = Math.floor(T * 30) % 2 ? '#ffe14d' : '#ffffff';
    const n = 8;
    for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(z.x1 + (z.x2 - z.x1) * i / n + rand(-2, 2)), Math.round(z.y1 + (z.y2 - z.y1) * i / n + rand(-3, 3)), 2, 2);
  }
  for (const b of bolts) {
    ctx.globalAlpha = Math.min(1, b.life * 4);
    let x = b.x;
    for (let y = 0; y < b.y; y += 6) {
      const nx = b.x + rand(-6, 6);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(Math.round(Math.min(x, nx)), y, Math.round(Math.abs(nx - x)) + 2, 6);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(nx), y, 1, 6);
      x = nx;
    }
    ctx.globalAlpha = 1;
  }
}

function draw() {
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const sh = shake > 0 && S.shakeOn ? (shake > 0.3 ? 3 : 2) : 0;
  const sx = sh ? Math.round(rand(-sh, sh)) : 0, sy = sh ? Math.round(rand(-sh, sh)) : 0;
  ctx.translate(sx, sy);

  const ri = regionIndex(S.stage);
  const reg = REGIONS[ri];
  if (scene === 'town' || scene === 'title') { ctx.drawImage(getTownSky(W, H, GROUND), 0, 0); if (isRetro()) ctx.drawImage(getTownStreet(TOWN_W, H, GROUND), -cam, 0); else { ctx.drawImage(town32(TOWN_W, H, GROUND, scene === 'town' ? townOpen() : null).cv, -cam, 0); ctx.save(); ctx.translate(-cam, 0); drawTownLife(GROUND); ctx.restore(); } }
  else {
    drawBackground(ctx, ri, cam, W, H, GROUND, T, gfx.low); drawEnvSky(); drawInfVoid();   // v0.40: 하늘·구름·언덕·땅이 층마다 다른 속도로 (원근감)
  }
  for (const p of world.amb) { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.amb === 'leaf' ? 2 : 1, p.amb === 'snow' ? 2 : 1); }

  // ---- 월드 좌표 ----
  ctx.save();
  ctx.translate(-cam, 0);
  if (scene === 'field' && level.vault) drawVaultBack();
  if (scene === 'field') drawTerrain(reg, ri);
  if (scene === 'boss' || scene === 'arena') drawArena(reg);
  if (scene === 'town' || (inCombat() && world.cleared)) drawPortal(level.portalX, scene === 'field' && isBossStage(S.stage));
  drawCage(); drawEvents();
  if (scene === 'town' || scene === 'title') {
    for (const s of townSpots()) {
      if (s.key === 'board') { drawBoard(s); text(s.name, s.x + 16, GROUND - 47, '#ffffff', 7, 'center'); continue; }
      shadow(s.x + 16, 20, GROUND);
      const wob = Math.round(Math.sin(T * 2 + s.x) * 0.6);
      const im = s.img && typeof NPC_IMAGES !== 'undefined' && NPC_IMAGES[s.img];
      if (im && im.complete && im.naturalWidth) {
        // v0.39 이미지 상인: 고해상도 원본을 목표 크기로 부드럽게(스무딩) 그려 또렷하게
        const TH = 40, sc = TH / im.naturalHeight, Wd = im.naturalWidth * sc;
        const flip = heroCx() < s.x + 16, dy = Math.round(GROUND - TH + wob);
        ctx.save();
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        if (flip) { ctx.translate(Math.round(s.x + 16 + Wd / 2), dy); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, Wd, TH); }
        else ctx.drawImage(im, Math.round(s.x + 16 - Wd / 2), dy, Wd, TH);
        ctx.restore();
      } else {
        drawSpr(npcSpriteOf(s), s.x, GROUND - 32 + (isRetro() ? wob : 0), 2, heroCx() < s.x + 16);
      }
      text(s.name, s.x + 16, GROUND - 46, access[s.key] ? '#ffe14d' : '#ffffff', 8, 'center');
    }
    drawTalkBubble(); drawQuestMarks();
  }
  drawTutArrow();
  drawLevelExtras();
  world.drops.forEach((d, i) => drawDropItem(d, i));
  for (const c of world.coins) {
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 5, 5);
    ctx.fillStyle = Math.floor(T * 8 + c.x) % 2 ? '#ffcd75' : '#ffe9a0'; ctx.fillRect(Math.round(c.x), Math.round(c.y), 3, 3);
  }
  drawBossFalls();
  for (const m of world.mons) {
    if (m.pvp) continue;   // 결투 상대는 멀티 그림으로 그려요
    if (m.x > cam + W + 40 || m.x + m.w < cam - 40) continue;
    const size = 16 * m.scale;
    const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
    const msx = cx - size / 2, msy = cy - m.ty.cr * m.scale;
    const alpha = m.dead ? Math.max(0, 1 - m.deadT / 0.5) : 1;
    if (!m.ty.fly && m.onGround && !(m.burrow > 0)) shadow(cx, m.w * 0.9, m.y + m.h);
    const mhd = !isRetro() && !m.boss && !m.dummy && !!MOB_ART[m.dn];
    if (m.hard && !m.dead && !mhd) { ctx.fillStyle = `rgba(255, 40, 60, ${0.16 + 0.08 * Math.sin(T * 5 + m.x)})`; ctx.fillRect(Math.round(cx - m.w * 0.6), Math.round(m.y - 2), Math.round(m.w * 1.2), m.h + 4); }
    if (m.mini && !m.dead) {   // v0.36: 미니보스 오렌지 아우라 + 표식
      if (!mhd) ctx.fillStyle = `rgba(255, 150, 40, ${0.18 + 0.1 * Math.sin(T * 6 + m.x)})`; if (!mhd) ctx.fillRect(Math.round(cx - m.w * 0.6), Math.round(m.y - 3), Math.round(m.w * 1.2), m.h + 6);
      text('미니보스', Math.round(cx), Math.round(m.y - 14), '#ff9f5a', 8, 'center');
    }
    const flashing = m.flash > 0 || (m.dead && m.deadT < 0.12) || (m.tele > 0 && Math.floor(m.tele * 12) % 2 === 0);
    // 맞으면 옆으로 퍼지며 찌그러졌다가 돌아와요
    const sq = m.squash || 0, sxm = 1 + 0.25 * sq, sym = 1 - 0.2 * sq;
    const dw = size * sxm, dh = size * sym, dx0 = cx - dw / 2, dy0 = msy + size - dh + (m.dead ? m.deadT * 16 : 0);
    if (m.dummy && !isRetro()) { drawDummyHD(m, flashing, m.dead ? Math.max(0, 1 - m.deadT / 0.5) : 1); continue; }
    if (mhd && drawMobHD(m, flashing, alpha, sq)) { drawMobMarks(m); if (!m.dead && m.hp < m.maxHp && !(m.burrow > 0)) bar(Math.round(cx - 12), Math.round(m.y - 9), 24, 2, m.hp / m.maxHp, '#e43b44'); continue; }
    if (m.burrow > 0) continue;
    drawMobMarks(m);
    if (m.boss && !isRetro() && drawBossHD(m, flashing, alpha, sq)) continue;   // v0.45
    const bArt = m.boss && !TR && bossSprite(m.name, m.phase2 ? 'p2' : m.enraged ? 'rage' : 'n');
    if (bArt) { drawBossArt(m, bArt, flashing, alpha, sq); if (!m.boss && !m.dead && m.hp < m.maxHp) bar(Math.round(cx - 12), Math.round(m.y - 7), 24, 2, m.hp / m.maxHp, '#e43b44'); continue; }
    ctx.save(); ctx.globalAlpha = alpha * (m.ty.ghost ? 0.8 : 1) * (m.fade != null ? m.fade : 1);
    if (m.face < 0) { ctx.translate(Math.round(dx0 + dw), Math.round(dy0)); ctx.scale(-1, 1); ctx.drawImage(flashing ? flashSprite(m.sprite) : m.sprite, 0, 0, dw, dh); }
    else ctx.drawImage(flashing ? flashSprite(m.sprite) : m.sprite, Math.round(dx0), Math.round(dy0), dw, dh);
    ctx.restore();
    if (m.slowT > 0 && !m.dead) drawSpr(colorSprite(m.sprite, '#73eff7'), msx, msy, m.scale, m.face < 0, 0.35);
    if (m.pois && !m.dead) drawSpr(colorSprite(m.sprite, '#7fd34a'), msx, msy, m.scale, m.face < 0, 0.2);
    if (m.boss && !m.dead) {
      const topRow = { slime: 5, bat: 3, goblin: 2, skeleton: 1, mushroom: 3, ghost: 2, golem: 1 }[m.type] || 0;
      drawSpr(getSprite('crown'), cx - 10, msy + topRow * m.scale - 14, 3, false);
    }
    if (!m.boss && !m.dead && !m.dummy && m.hp < m.maxHp) bar(Math.round(cx - 12), Math.round(m.y - 7), 24, 2, m.hp / m.maxHp, '#e43b44');
  }
  if (!isRetro()) { for (const m of world.mons) if ((m.burn || m.pois || m.slowT > 0) && m.x < cam + W + 30 && m.x + m.w > cam - 30) drawMobStatus(m); drawEnchHits(); }
  drawEnemyFx();
  drawPfx();
  drawSets();
  drawDummyInfo();
  drawUlt();
  drawAlly();
  Multi.drawPeers();
  if (typeof chatBubble === 'function' && Multi.active()) chatBubble('me', Math.round(heroCx()), Math.round(hero.y - 22));
  if (scene !== 'title') { drawHero(); drawHeadTitle(); }
  drawEffects();
  for (const p of parts) {
    ctx.globalAlpha = Math.min(1, (p.life / p.max) * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const f of floaters) {
    ctx.globalAlpha = Math.min(1, (f.life / f.max) * 2);
    const age = f.max - f.life, k = f.pop && age < 0.12 ? 1.8 - (age / 0.12) * 0.8 : 1;
    const jx = f.jit && age < 0.4 ? rand(-1.5, 1.5) : 0, jy = f.jit && age < 0.4 ? rand(-1, 1) : 0;
    if (f.glow && Math.floor(T * 12) % 2) text(f.text, Math.round(f.x + jx), Math.round(f.y + jy) - 1, '#ffffff', f.size * k, 'center');
    else text(f.text, Math.round(f.x + jx), Math.round(f.y + jy), f.color, f.size * k, 'center');
  }
  ctx.globalAlpha = 1;
  if (scene === 'town') {
    const s = nearSpot();
    if (s && !access[s.key]) text(`[E] ${s.label}`, s.x + 16, GROUND - 60, '#ffe14d', 9, 'center');
    text(`스테이지 ${S.stage}`, level.portalX - 6, GROUND - 56, '#e0c0ff', 8, 'center');
  }
  if (world.trial && world.trial.done && world.cleared) text('마을로 돌아가기', level.portalX - 6, GROUND - 56, '#ffe14d', 8, 'center');
  ctx.restore();

  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  drawEnvFront(); drawRoughTint();
  drawHUD();
}

// v0.39 온보딩: "다음 목표" 길잡이 (신규 플레이어가 뭘 할지 알 수 있게 · 온보딩 끝나면 사라짐)
function nextObjective() {
  if (!S.smithFreed && !S.trainerFreed && !S.museumFreed && S.bestEnh === 0 && S.tut && !S.tut.done) return null;   // 기본 튜토리얼이 안내 중
  const caged = (who) => scene === 'field' && level && level.cage && !level.cage.broken && level.cage.who === who;
  if (!S.smithFreed) return caged('smith') ? '갇힌 대장장이를 공격해서 구출하세요!' : `대장장이를 구출하면 강화가 열려요 (${SMITH_STAGE}스테이지)`;
  if (S.bestEnh === 0) return scene === 'town' ? '대장장이에게 가서 무기를 강화해보세요 — 첫 강화는 무료!' : '마을로 돌아가 무기를 강화해보세요 (첫 강화 무료)';
  if (!S.trainerFreed) return caged('trainer') ? '갇힌 훈련 교관을 구출하세요!' : `훈련 교관을 구출하면 클래스 변경이 열려요 (${TRAINER_STAGE}스테이지)`;
  if (!S.museumFreed) return caged('museum') ? '갇힌 박물관장을 구출하세요!' : `박물관장을 구출하면 도감이 열려요 (${MUSEUM_STAGE}스테이지)`;
  return questTrack();
}
function drawObjective() {
  let o; try { o = nextObjective(); } catch (e) { o = null; }
  if (!o) return;
  const y = H - 6;
  ctx.fillStyle = 'rgba(26,28,44,0.72)'; ctx.fillRect(0, y - 7, W, 13);
  ctx.fillStyle = '#ffe14d'; ctx.fillRect(0, y - 7, W, 1);
  text('▶ ' + o, W / 2, y - 1, '#ffe14d', 8, 'center');
}
function drawHUD() {
  if (scene === 'title') return;
  if (!isRetro()) { drawHUDHD(); return; }
  drawNameLine();
  drawObjective();
  // v0.22: 막대 옆에 HP / ST / EXP 글자
  // v0.25.1: 체력 숫자는 막대 안에
  const under = hero.y < 46 && hero.x - cam < 132 && inCombat();   // v0.40: 높은 발판에 올라가 HUD에 가리면 흐리게
  if (under) ctx.globalAlpha = 0.35;
  text('HP', 6, 17, '#7fd34a', 7);
  bar(22, 16, 90, 9, hero.hp / stats.hp, '#38b764');
  text(`${fmt(hero.hp)} / ${fmt(stats.hp)}`, 67, 17, '#ffffff', 7, 'center');
  text('ST', 6, 28, '#ffe14d', 7);
  bar(22, 29, Math.round(60 * Math.min(2.2, staminaMax() / STAMINA_MAX)), 3, hero.st / staminaMax(), hero.stFlash > 0 && Math.floor(T * 16) % 2 ? '#e43b44' : '#ffe14d');
  const xpR = S.lv >= LEVEL_MAX ? 1 : S.xp / xpNeed(S.lv);
  text('EXP', 6, 35, '#73eff7', 6);
  bar(22, 36, 60, 3, xpR, '#73eff7');
  text(S.lv >= LEVEL_MAX ? 'MAX' : Math.floor(xpR * 100) + '%', 86, 35, '#a9e8f0', 6);
  ctx.globalAlpha = 1;
  // v0.40: 몬스터가 몇 마리 안 남았는데 화면에 없으면 방향을 알려줘요
  if (scene === 'field' && !world.cleared) {
    const left = world.mons.filter(m => !m.dead);
    if (left.length && left.length <= 3 && !left.some(m => m.x + m.w > cam && m.x < cam + W)) {
      const m = left.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0], rt = m.x > hero.x, nud = Math.round(Math.sin(T * 6) * 2);
      text(rt ? `${left.length}마리 남음 ▶` : `◀ ${left.length}마리 남음`, rt ? W - 6 + nud : 6 + nud, 92, '#ff9f9f', 9, rt ? 'right' : 'left');
    }
  }
  // v0.39 체력 낮으면 회복 안내 (처음 1회)
  if (inCombat() && !S.auto.on && hero.hp > 0 && hero.hp < stats.hp * 0.35 && (S.items.potion || 0) > 0) tutTip('lowHp');

  if (!TR) { let bx = 6; for (const k of ['atk', 'def', 'luck', 'spd']) { const b = S.buff[k]; if (!b || b.t <= 0) continue;
    const s = `${({ atk: '힘 +', def: '방어 -', luck: '운 +', spd: '신속 +' })[k]}${Math.round(b.v * 100)}% ${Math.floor(b.t / 60)}:${String(Math.floor(b.t % 60)).padStart(2, '0')}`;
    text(s, bx, 43, b.t < 15 && Math.floor(T * 4) % 2 ? '#ffffff' : ITEM_DEFS[b.key].color, 7); bx += 58; }
    if (S.autoSellTier >= 0 && inCombat()) text(`자동 판매: ${MATERIALS[S.autoSellTier].name} 이하`, 6, 51, '#8a82a6', 6); }
  if (scene === 'arena') duelHud();
  else if (scene === 'town') {
    text('마을', W / 2, 4, '#ffe14d', 11, 'center');
  } else if (inCombat()) {
    const reg = REGIONS[regionIndex(S.stage)];
    if (EN.on) text(`무한 ${S.stage}층`, W / 2, 4, '#d0a0ff', 11, 'center');
    else if (TR) text(`차원의 탑 ${TR.floor}층${TR.floor % 5 === 0 ? ' · 보스' : ''}`, W / 2, 4, '#3ff0e0', 11, 'center');
    else if (world.rush) drawRushHud();
    else if (world.trial) text(`각성 시련 · 남은 시간 ${Math.max(0, Math.ceil(world.trial.t))}초`, W / 2, 4, world.trial.t < 15 && Math.floor(T * 4) % 2 ? '#ff4d4d' : '#ffe14d', 11, 'center');
    else text((isHard() ? '[하드] ' : '') + (scene === 'boss' ? `${reg.name} ${S.stage} · 보스방` : `${reg.name} ${S.stage}${farmMult() > 1 ? ` · 적 ×${farmMult()}` : ''}`), W / 2, 4, isHard() ? '#ff5a6a' : scene === 'boss' ? '#ff9f9f' : farmMult() > 1 ? '#ff9ff3' : '#ffffff', 11, 'center');
    const boss = world.mons.find(m => m.boss && !m.dead && m.awake);
    if (S.auto.on) text(scene === 'boss' ? 'AUTO 일시정지 · 보스는 직접!' : manualT > 0 ? 'AUTO (직접 조작 중)' : `AUTO${S.auto.advance ? ' · 다음 스테이지로' : ' · 반복 사냥'}`, W / 2, 34, '#73eff7', 8, 'center');
    if (world.cleared) text(scene === 'field' && isBossStage(S.stage) ? '보스방 포탈로 ▶' : '포탈로 ▶', W / 2, 18, '#ffe14d', 9, 'center');
    else if (!boss && scene === 'field') {
      const k = Math.min(world.kills, world.total);
      bar(W / 2 - 40, 19, 80, 4, k / Math.max(1, world.total), '#ffe14d');
      text(`처치 ${k} / ${world.total}${world.hasBoss ? (world.bossDead ? ' · 보스 처치' : ' + 보스') : ''}`, W / 2, 25, '#f0e0a0', 8, 'center');
    }
    if (boss) {
      text(boss.name + (boss.partyN > 1 ? ` · 파티 ${boss.partyN}명` : ''), W - 6, 4, '#ff7a7a', 10, 'right');
      bar(W - 126, 17, 120, 9, boss.hp / boss.maxHp, '#e43b44');
      text(`${fmt(boss.hp)} / ${fmt(boss.maxHp)}`, W - 66, 18, '#ffffff', 7, 'center');
    }
    // DPS (필드는 미니맵 아래, 보스방은 보스 체력 아래)
    if (S.dpsOn && !TR) { const v = dpsNow(), y = scene === 'boss' ? 36 : (boss ? 46 : 16); text(`DPS ${fmtDmg(v)}`, W - 6, y, '#ffcd75', 8, 'right'); if (dpsPeak > 0) text(`최고 ${fmtDmg(dpsPeak)}`, W - 6, y + 9, '#a08a60', 7, 'right'); }
    // 미니맵 (진행도)
    if (scene === 'field') {
    const mw = 80, mx = W - mw - 6, my = boss ? 36 : 8;
    ctx.fillStyle = 'rgba(26,28,44,0.6)'; ctx.fillRect(mx - 1, my - 1, mw + 2, 5);
    for (const [a, b] of level.pits) { ctx.fillStyle = '#e43b44'; ctx.fillRect(mx + Math.round(a / level.w * mw), my, Math.max(1, Math.round((b - a) / level.w * mw)), 3); }
    for (const m of world.mons) if (!m.dead) { ctx.fillStyle = m.boss ? '#ff5a5a' : '#ff9f9f'; ctx.fillRect(mx + Math.round((m.x + m.w / 2) / level.w * mw), my + 1, 1, 1); }
    ctx.fillStyle = '#73eff7'; ctx.fillRect(mx + Math.round(heroCx() / level.w * mw) - 1, my, 2, 3);
    if (world.cleared) { ctx.fillStyle = '#b25df0'; ctx.fillRect(mx + mw - 2, my, 2, 3); }
    if (level.cage && !level.cage.broken) { ctx.fillStyle = '#ffe14d'; ctx.fillRect(mx + Math.round(level.cage.x / level.w * mw), my - 1, 2, 5); }
    }
  }

  popups.forEach((p, i) => {
    const y = 40 + i * 15;
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = 'rgba(26,28,44,0.78)';
    ctx.fillRect(4, y - 1, 124, 14);
    const pc = p.mat ? (ITEM_DEFS[p.mat].rainbow ? rainbow(0) : ITEM_DEFS[p.mat].color) : RARITIES[p.it.rarity].color;
    ctx.fillStyle = pc;
    ctx.fillRect(4, y - 1, 2, 14);
    { const ic = p.mat ? itemDefIcon(p.mat) : itemIcon(p.it); ctx.imageSmoothingEnabled = !!ic.hd; ctx.drawImage(ic, 8, y - 1, 14, 14); ctx.imageSmoothingEnabled = false; }
    text(p.text, 25, y + 1, pc, 8);
    ctx.globalAlpha = 1;
  });

  if (flashT > 0) { ctx.fillStyle = `rgba(255,255,255,${flashT * 0.6})`; ctx.fillRect(0, 0, W, H); }
  if (critFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${critFlash * 4})`; ctx.fillRect(0, 0, W, H); }
  if (hero.dead) {
    ctx.fillStyle = 'rgba(26,28,44,0.55)'; ctx.fillRect(0, 0, W, H);
    if (!banner) text('쓰러졌다...', W / 2, 70, '#ff5a5a', 16, 'center');
  }
  if (banner) {
    ctx.globalAlpha = Math.min(1, (banner.life / banner.max) * 3);
    ctx.fillStyle = 'rgba(26,28,44,0.7)';
    ctx.fillRect(0, 58, W, banner.sub ? 36 : 26);
    text(banner.text, W / 2, 62, banner.color, 14, 'center');
    if (banner.sub) text(banner.sub, W / 2, 80, '#e8e6f0', 9, 'center');
    ctx.globalAlpha = 1;
  }
}

// ===================== UI 공통 =====================
let selectedId = null;
let enhTargetId = null;
const logs = [];
function log(msg, cls = '') {
  const t = new Date();
  logs.unshift({ msg, cls, time: `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}` });
  if (logs.length > 80) logs.pop();
  uiDirty = true;
}
let toastTimer = null;
function toast(msg, color = '#ffe14d') {
  const el = $('toast');
  el.textContent = msg;
  el.style.borderColor = color;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
function findItem(id) {
  if (id == null) return null;
  for (const k in S.eq) if (S.eq[k] && S.eq[k].id === id) return { it: S.eq[k], where: 'eq', slot: k };
  const i = S.inv.findIndex(x => x.id === id);
  if (i >= 0) return { it: S.inv[i], where: 'inv', idx: i };
  return null;
}
function cellHTML(it, extra = '') {
  return `<div class="cell r${it.rarity} ${it.inf ? 'inf' : ''} ${it.lvl >= 10 ? 'glow' : ''} ${it.locked ? 'locked' : ''} ${extra}" data-id="${it.id}" title="${fullName(it)}">
    <img src="${itemIconURL(it)}" alt=""><span class="tier">${it.tier + 1}</span>
    ${it.lvl > 0 ? `<span class="enh">+${it.lvl}</span>` : ''}</div>`;
}
function statLines(it) {
  let h = `<div class="main-stat">${STATS[it.main.k].name} <b>${fmtStat(it.main.k, mainValue(it))}</b></div>`;
  for (const s of it.subs) h += `<div class="sub-stat">+ ${STATS[s.k].name} ${fmtStat(s.k, s.v)}</div>`;
  if (it.ench) { const E = ENCHANTS[it.ench.k]; h += `<div class="ench-info" style="color:${E.color}">인챈트 ${E.name} ${it.ench.lv}단계: ${E.desc(E.vals[it.ench.lv - 1])}</div>`; }
  if (it.slot === 'weapon') {
    const w = WEAPON_TYPES[it.wtype || 'sword'];
    h += `<div class="weapon-info">${w.name}: ${w.desc} (피해 ×${w.mult}, 공격 간격 ${w.cd}초)</div>`;
    const sp = SPECIALS[it.wtype || 'sword'];
    h += it.rarity >= SPECIAL_MIN_RARITY
      ? `<div class="special-info">전용 스킬 [5] ${sp.name}: ${sp.desc}${it.rarity >= MYTH ? ' · 신화 각성 (피해 2배)' : it.rarity >= 4 ? ' · 전설 강화' : ''}</div>`
      : `<div class="special-info off">영웅 이상이면 전용 스킬 「${sp.name}」</div>`;
  }
  return h;
}
const costBtn = (label, cost, attrs = '', cls = '') => `<button class="${cls}" data-cost="${cost}" ${attrs} ${S.gold < cost ? 'disabled' : ''}>${label} · ${fmt(cost)}G</button>`;
const lockedMsg = (who, what) => `<div class="locked-box"><div class="lock-icon"></div><b>${who}</b>에게 가야 ${what}을 이용할 수 있어요.<br>
  ${scene === 'town' ? `마을에서 ${who} 앞에 서서 ${isTouchUi() ? '<b>대화</b> 버튼을' : Kb('talk') + '키를'} 눌러 주세요.` : '마을로 돌아가서 말을 걸어 주세요.'}
  ${inCombat() ? '<br><button data-go="town" class="ghost small">마을로 돌아가기</button>' : ''}</div>`;

// ---------- 가방 ----------
function renderEquip() {
  const si = setInfo();
  $('equip-row').innerHTML = SLOTS.map(s => {
    const it = S.eq[s.key];
    return it ? cellHTML(it, (selectedId === it.id ? 'sel' : '') + (si.n >= 2 && it.tier === si.tier ? ' set-on' : '')) : `<div class="cell empty"><span>${s.name}</span></div>`;
  }).join('');
  { const h = setSummaryHTML(); if ($('set-sum').dataset.sig !== h) { $('set-sum').dataset.sig = h; $('set-sum').innerHTML = h; } }
}
function renderBag() {
  let html = S.inv.map(it => cellHTML(it, bulkMode ? (bulkSel.has(it.id) ? 'chk' : '') : selectedId === it.id ? 'sel' : '')).join('');
  for (let i = S.inv.length; i < S.invCap; i++) html += `<div class="cell empty"></div>`;
  setHTML($('bag-grid'), html);
  $('bag-count').textContent = `${S.inv.length} / ${S.invCap}`;
  const bb = $('bulk-bar');
  if (!bulkMode) { bb.innerHTML = ''; bb.style.display = 'none'; }
  else {
    bb.style.display = '';
    const sel = S.inv.filter(it => bulkSel.has(it.id));
    const total = sel.reduce((a, it) => a + sellPrice(it), 0);
    bb.innerHTML = `<div class="hint">판매할 장비를 누르세요. 잠근 장비는 고를 수 없어요.</div>
      <div class="btns"><button data-bulk="common" class="ghost small">일반 전부</button><button data-bulk="low" class="ghost small">고급 이하 전부</button>
      <button data-bulk="weak" class="ghost small">지금보다 약한 것 전부</button><button data-bulk="none" class="ghost small">선택 해제</button></div>
      <div class="btns"><button data-bulk="sell" class="small danger" ${sel.length ? '' : 'disabled'}>${sel.length}개 판매 · ${fmt(total)}G</button><button data-bulk="cancel" class="ghost small">취소</button></div>`;
  }
  $('btn-bulk').textContent = bulkMode ? '판매 모드 끄기' : '일괄 판매';
  { const h = autoSellHTML(); if ($('autosell').dataset.sig !== h) { $('autosell').dataset.sig = h; $('autosell').innerHTML = h; } }
}
function renderDetail() {
  const f = findItem(selectedId);
  const el = $('detail');
  if (!f) { el.innerHTML = `<div class="hint">아이템을 눌러 정보를 확인하세요. 칸 왼쪽 위 숫자는 재질 티어예요.</div>`; return; }
  const it = f.it, R = RARITIES[it.rarity];
  let compare = '';
  if (f.where === 'inv') {
    const diff = calcStats(Object.assign({}, S.eq, { [it.slot]: it })).power - stats.power;
    compare = `<div class="compare ${diff >= 0 ? 'up' : 'down'}">장착 시 전투력 ${diff >= 0 ? '+' : '-'}${fmt(Math.abs(diff))}</div>`;
  }
  const same = allItems().filter(x => synthKey(x) === synthKey(it)).length;
  const synthHint = it.rarity < maxRarity() ? `<div class="item-meta">합성 재료 ${same}/3${same >= 3 ? ' · 합성 가능!' : ''}</div>` : '';
  const enhBtn = hasAccess('smith') ? '<button data-act="enhance">강화</button>' : '<button disabled title="대장장이에게 가야 해요">강화 (대장장이)</button>';
  el.innerHTML = `
    <div class="detail-card" style="border-color:${R.color}">
      <div class="detail-top">
        <div class="cell big r${it.rarity} ${it.inf ? 'inf' : ''} ${it.lvl >= 10 ? 'glow' : ''}"><img src="${itemIconURL(it)}" alt=""></div>
        <div>
          <div class="item-name" style="color:${R.color}">${itemName(it)}${it.lvl ? ' +' + it.lvl : ''}</div>
          <div class="item-meta">${R.name} · ${slotInfo(it.slot).name} · 티어 ${it.tier + 1} (${MATERIALS[it.tier].name})</div>
          ${synthHint}
        </div>
      </div>
      ${statLines(it)}
      ${compare}
      <div class="btns">
        ${f.where === 'inv'
          ? `<button data-act="equip">장착</button>${enhBtn}<button data-act="sell" class="ghost" ${it.locked ? 'disabled' : ''}>판매 (${fmt(sellPrice(it))}G)</button>`
          : `<button data-act="unequip" class="ghost">해제</button>${enhBtn}`}
        <button data-act="lock" class="ghost small">${it.locked ? '잠금 해제' : '잠금'}</button>
      </div>
    </div>`;
}

// ---------- 합성 ----------
const allItems = () => S.inv.concat(SLOTS.map(s => S.eq[s.key]).filter(Boolean));
function synthGroups() {
  const map = new Map();
  for (const it of allItems()) {
    if (it.rarity >= maxRarity() || it.locked) continue;
    const k = synthKey(it);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(it);
  }
  return [...map.values()]
    .filter(g => g.length >= 2)
    .sort((a, b) => (b.length >= 3) - (a.length >= 3) || b[0].rarity - a[0].rarity || b[0].tier - a[0].tier);
}
const isEquipped = it => !!S.eq[it.slot] && S.eq[it.slot].id === it.id;
function pickMaterials(group) {
  return group.slice().sort((a, b) => isEquipped(a) - isEquipped(b) || a.lvl - b.lvl).slice(0, 3);
}
function synthesize(group, silent = false, force = false) {
  if (group.length < 3 || (!force && !hasAccess('smith'))) return null;
  const first = group[0];
  const mats = pickMaterials(group);
  const maxLvl = Math.max(...mats.map(m => m.lvl));
  const wasEquipped = mats.some(isEquipped);
  for (const m of mats) { if (isEquipped(m)) S.eq[m.slot] = null; }
  S.inv = S.inv.filter(x => !mats.includes(x));
  const res = genItem(first.tier, first.rarity + 1, first.slot, first.wtype);
  res.lvl = Math.floor(maxLvl / 2);
  if (wasEquipped) S.eq[res.slot] = res; else S.inv.push(res);
  S.synths++; qEv('synth');
  log(`합성 성공! <span style="color:${RARITIES[res.rarity].color}">${fullName(res)}</span>${wasEquipped ? ' (자동 장착)' : ''}`, 'great');
  if (!silent) { sfx.synth(); toast(`합성 성공! ${fullName(res)}`, RARITIES[res.rarity].color); }
  if (res.rarity === MYTH) { flashT = 0.8; sfx.myth(); toast(`신화 등급 탄생! ${fullName(res)}`, '#ff4d9d'); }
  if (res.rarity === TRANS) { flashT = 1.2; shake = 0.5; sfx.myth(); sfx.awaken(); toast(`초월 등급 탄생!! ${fullName(res)}`, '#fff4c2'); }
  if (!force) selectedId = res.id;
  recalc();
  return res;
}
// 마법 모루: 주울 때 같은 장비 3개가 모이면 자동 합성 (강화·장착한 장비는 제외)
function autoSynth(it) {
  if (!S.items.anvil || !S.autoSynth.on) return;
  let cur = it, guard = 0;
  while (cur && cur.rarity < S.autoSynth.max && guard++ < 8) {
    const group = S.inv.filter(x => synthKey(x) === synthKey(cur) && x.lvl === 0 && !x.locked);
    if (group.length < 3) break;
    const res = synthesize(group, true, true);
    if (!res) break;
    floaters.push({ x: heroCx(), y: hero.y - 24, text: `자동 합성! → ${RARITIES[res.rarity].name}`, color: RARITIES[res.rarity].color, size: 9, life: 1.3, max: 1.3 });
    popups.unshift({ it: res, text: '자동 합성 ' + fullName(res), life: 3 });
    sfx.synth();
    cur = res;
  }
}
function synthAll() {
  if (!hasAccess('smith')) return;
  let n = 0, guard = 0;
  while (guard++ < 200) {
    const g = synthGroups().find(gr => gr.length >= 3);
    if (!g) break;
    if (synthesize(g, true)) n++; else break;
  }
  if (n) { sfx.synth(); toast(`${n}번 합성했어요!`); }
  else { toast('지금 합성할 수 있는 게 없어요.', '#8a82a6'); sfx.error(); }
  saveState();
}
let synthGroupsCache = [];
function renderSynth() {
  $('btn-synth-all').style.display = hasAccess('smith') ? '' : 'none';
  if (!hasAccess('smith')) { $('synth-list').innerHTML = lockedMsg('대장장이', '합성'); return; }
  const groups = synthGroups();
  synthGroupsCache = groups;
  const rows = groups.map((g, i) => {
    const it = g[0], R = RARITIES[it.rarity];
    const ready = g.length >= 3;
    const next = { ...it, rarity: it.rarity + 1, lvl: 0 };
    const R2 = RARITIES[it.rarity + 1];
    const mats = pickMaterials(g);
    const maxLvl = Math.max(...mats.map(m => m.lvl));
    const notes = [];
    if (ready && maxLvl > 0) notes.push(`강화 +${maxLvl} 재료 포함 → 결과 +${Math.floor(maxLvl / 2)}`);
    if (ready && mats.some(isEquipped)) notes.push('장착 중인 장비 포함 (결과물 자동 장착)');
    if (!ready) notes.push('1개 더 모으면 합성할 수 있어요');
    return `<div class="synth-row ${ready ? '' : 'dim'}">
      <div class="cell r${it.rarity}"><img src="${itemIconURL(it)}" alt=""><span class="tier">${it.tier + 1}</span></div>
      <div class="synth-arrow">×${g.length}<br>▶</div>
      <div class="cell r${it.rarity + 1}"><img src="${itemIconURL(next)}" alt=""><span class="tier">${it.tier + 1}</span></div>
      <div class="synth-info">
        <div><span style="color:${R.color}">${R.name}</span> ${itemName(it)} → <span style="color:${R2.color}">${R2.name}</span></div>
        ${notes.map(n => `<div class="synth-note">${n}</div>`).join('')}
      </div>
      ${ready ? `<button class="small" data-synth="${i}">합성</button>` : ''}
    </div>`;
  }).join('');
  $('synth-list').innerHTML = rows || '<div class="hint">같은 부위·종류·재질·등급 장비를 3개 모으면 한 단계 위 등급으로 합성할 수 있어요 (무료).<br>예) 일반 나무 검 ×3 → 고급 나무 검</div>';
}

// ---------- 강화 ----------
function renderEnhance() {
  if (!hasAccess('smith')) { $('enh-pick').innerHTML = ''; $('enh-main').innerHTML = lockedMsg('대장장이', '강화'); return; }
  let f = findItem(enhTargetId);
  if (!f) {
    const first = SLOTS.map(s => S.eq[s.key]).find(Boolean);
    enhTargetId = first ? first.id : null;
    f = findItem(enhTargetId);
  }
  const list = SLOTS.map(s => S.eq[s.key]).filter(Boolean);
  if (f && f.where === 'inv') list.push(f.it);
  $('enh-pick').innerHTML = list.map(it => cellHTML(it, it.id === enhTargetId ? 'sel' : '')).join('') || '<div class="hint">장착한 장비가 없어요.</div>';
  const box = $('enh-main');
  if (!f) { box.innerHTML = '<div class="hint">강화할 장비를 골라 주세요. 가방에서 아이템을 누르고 "강화"를 눌러도 돼요.</div>'; return; }
  const it = f.it, R = RARITIES[it.rarity];
  if (it.lvl >= MAX_ENH) {
    box.innerHTML = `<div class="cell huge r${it.rarity} glow" id="enh-icon"><img src="${itemIconURL(it)}" alt=""></div>
      <div class="item-name" style="color:${R.color}">${itemName(it)} +${it.lvl}</div><div class="enh-max">최대 강화 달성!</div>`;
    return;
  }
  const rate = ENHANCE_RATE[it.lvl];
  const danger = it.lvl >= ENHANCE_DROP_FROM;
  const rq = enhReq(it), tierLock = rq.minTier != null && it.tier < rq.minTier;
  const lacks = rq.need.filter(([k, n]) => (S.items[k] || 0) < n);
  const reqHTML = rq.need.length ? `<div class="enh-req">${rq.need.map(([k, n]) => `<span class="mat-chip ${(S.items[k] || 0) < n ? 'lack' : ''}"><img src="${itemDefIconURL(k)}" alt=""> <span style="color:${RARITIES[itemGrade(k)].color}">${ITEM_DEFS[k].name}</span> <b>${S.items[k] || 0}/${n}</b></span>`).join('')}${(rq.succ || []).map(([k, n]) => `<span class="mat-chip ${(S.items[k] || 0) < n ? 'lack' : ''}"><img src="${itemDefIconURL(k)}" alt=""> <span style="color:${RARITIES[itemGrade(k)].color}">${ITEM_DEFS[k].name}</span> <b>${S.items[k] || 0}/${n}</b> <small>(성공할 때만 사라져요)</small></span>`).join('')}</div>` : '';
  if (tierLock) {
    box.innerHTML = `<div class="cell huge r${it.rarity} glow" id="enh-icon"><img src="${itemIconURL(it)}" alt=""></div>
      <div class="item-name" style="color:${R.color}">${R.name} ${itemName(it)} +${it.lvl}</div><div class="enh-warn danger">${rq.lockMsg}</div>`;
    return;
  }
  const warn = danger ? (S.items.protect > 0 ? `실패해도 보호 주문서가 하락을 막아줘요 (남은 ${S.items.protect}장)` : '실패하면 강화 단계가 1 내려가요!') : '실패해도 단계는 유지돼요.';
  box.innerHTML = `
    <div class="cell huge r${it.rarity} ${it.lvl >= 10 ? 'glow' : ''}" id="enh-icon"><img src="${itemIconURL(it)}" alt=""></div>
    <div class="item-name" style="color:${R.color}">${R.name} ${itemName(it)}</div>
    <div class="enh-arrow">+${it.lvl} <span>▶</span> +${it.lvl + 1}</div>
    <div class="enh-stat">${STATS[it.main.k].name} ${fmtStat(it.main.k, mainValue(it))} ▶ <b>${fmtStat(it.main.k, it.main.v * enhMult(it.lvl + 1))}</b></div>
    <div class="enh-rate"><div class="rate-bar"><div style="width:${rate}%"></div></div><span>성공 확률 ${rate}%</span></div>
    <div class="enh-warn ${danger && !S.items.protect ? 'danger' : ''}">${warn}</div>
    ${reqHTML}
    ${lacks.length || succLack(rq) ? `<button class="big-btn" disabled>재료가 부족해요</button>` : costBtn('강화하기', enhCost(it), 'id="btn-enh"', 'big-btn')}
    <div id="enh-result" class="enh-result"></div>`;
}
const succLack = rq => (rq.succ || []).some(([k, n]) => (S.items[k] || 0) < n);
function doEnhance() {
  const f = findItem(enhTargetId);
  const btn = $('btn-enh');
  if (!f || !btn || btn.dataset.busy || !hasAccess('smith')) return;
  const it = f.it;
  if (it.lvl >= MAX_ENH) return;
  const cost = enhCost(it), rq = enhReq(it);
  const firstEnh = S.smithFreed && S.bestEnh === 0 && it.lvl === 0;   // v0.39 온보딩: 첫 강화는 무료+성공보장
  if (!firstEnh) {
    if (rq.minTier != null && it.tier < rq.minTier) { toast(rq.lockMsg, '#ff5a5a'); sfx.error(); return; }
    if (rq.need.some(([k, n]) => (S.items[k] || 0) < n) || succLack(rq)) { toast('재료가 부족해요!', '#ff5a5a'); sfx.error(); return; }
    if (S.gold < cost) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
    S.gold -= cost;
    for (const [k, n] of rq.need) S.items[k] -= n;
  }
  btn.dataset.busy = '1'; btn.disabled = true; qEv('enh');
  $('enh-icon').classList.add('forging');
  sfx.anvil(); setTimeout(sfx.anvil, 150); setTimeout(sfx.anvil, 300);
  setTimeout(() => {
    const name = itemName(it);
    let msg, ok = false;
    if (firstEnh || Math.random() * 100 < ENHANCE_RATE[it.lvl]) {
      it.lvl++; ok = true;
      if (!firstEnh) for (const [k, n] of rq.succ || []) S.items[k] -= n;
      if (it.lvl > 15) { flashT = Math.max(flashT, it.lvl >= 25 ? 0.8 : 0.4); if (it.lvl >= 20) sfx.myth(); }
      S.bestEnh = Math.max(S.bestEnh, it.lvl);
      msg = firstEnh ? `첫 강화 성공! +${it.lvl} · 무기가 강해졌어요 💪` : `강화 성공! +${it.lvl}`;
      if (firstEnh) { toast('강화 성공! 장비를 강화할수록 강해져요. 재료를 모아 계속 강화해보세요!', '#ffe14d'); banner = { text: '첫 강화 성공!', sub: '무기가 강해졌어요 · 강화로 더 강해지세요', life: 2.4, max: 2.4, color: '#ffe14d' }; }
      log(`${name} <b>+${it.lvl}</b> 강화 성공!`, it.lvl >= 10 ? 'great' : 'good');
      if (it.lvl >= 10) toast(`${name} +${it.lvl} 강화 성공!`, it.lvl >= 25 ? '#fff4c2' : it.lvl >= 20 ? '#ff9ff3' : '#ffe14d');
      sfx.enhOk();
    } else if (it.lvl >= ENHANCE_DROP_FROM && S.items.protect > 0) {
      S.items.protect--;
      msg = '실패... 보호 주문서가 지켜줬어요';
      log(`${name} 강화 실패, 보호 주문서 사용`, 'bad');
      sfx.enhFail();
    } else if (it.lvl >= ENHANCE_DROP_FROM) {
      it.lvl--;
      msg = `실패... +${it.lvl}로 하락`;
      log(`${name} 강화 실패, +${it.lvl}로 하락`, 'bad');
      sfx.enhFail();
    } else {
      msg = '강화 실패 (단계 유지)';
      log(`${name} +${it.lvl + 1} 강화 실패`, 'bad');
      sfx.enhFail();
    }
    recalc(); renderUI(); uiDirty = false;
    const res = $('enh-result');
    if (res) { res.textContent = msg; res.className = 'enh-result show ' + (ok ? 'success' : 'fail'); }
    const ic = $('enh-icon');
    if (ic) ic.classList.add(ok ? 'flash-ok' : 'flash-bad');
    saveState();
  }, 450);
}

// ---------- 상점 ----------
function shopItems() {
  const t = baseTierForStage(S.maxStage);
  const bagIdx = Math.round((S.invCap - INV_START) / INV_STEP);
  return [
    { key: 'bag', name: '가방 확장', desc: `가방 +${INV_STEP}칸 (지금 ${S.invCap}칸)`, cost: BAG_COSTS[bagIdx] || 0, soldOut: bagIdx >= BAG_COSTS.length, icon: 'bag' },
    { key: 'potion', name: '체력 물약', desc: `체력 ${Math.round(POTION_HEAL * 100)}% 회복 · ${POTION_CD}초마다 · Q키 (보유 ${S.items.potion}/${POTION_MAX})`, cost: potionPrice(S.maxStage), soldOut: S.items.potion >= POTION_MAX, icon: 'potion' },
    { key: 'box', name: '장비 상자', desc: `${MATERIALS[t].name} 장비 1개 (고급 이상)${S.boxBuys ? ` · 오늘 ${S.boxBuys}번 구매 (+${Math.round((Math.pow(BOX_RISE, Math.min(S.boxBuys, BOX_RISE_MAX)) - 1) * 100)}%)` : ''}`, cost: boxPrice(S.maxStage, false, S.boxBuys || 0), icon: 'box' },
    { key: 'box2', name: '고급 장비 상자', desc: `${MATERIALS[t].name} 장비 1개 (희귀 이상 확정)${S.boxBuys ? ` · 가격 +${Math.round((Math.pow(BOX_RISE, Math.min(S.boxBuys, BOX_RISE_MAX)) - 1) * 100)}%` : ''}`, cost: boxPrice(S.maxStage, true, S.boxBuys || 0), icon: 'box2' },
    { key: 'protect', name: '보호 주문서', desc: `+${ENHANCE_DROP_FROM} 이상 강화 실패 시 하락 1번 막기 (보유 ${S.items.protect})`, cost: protectPrice(t), icon: 'scroll' },
    ...Object.keys(BUFFS).filter(k => S.maxStage >= BUFFS[k].stage).map(k => ({ key: k, name: ITEM_DEFS[k].name, desc: `${ITEM_DEFS[k].desc.split(' (')[0]} (보유 ${S.items[k] || 0}/${BUFF_MAX})`, cost: potionPrice(S.maxStage) * BUFFS[k].price, soldOut: (S.items[k] || 0) >= BUFF_MAX, img: k })),
    { key: 'autoDmg', name: `자동 사냥 화력 Lv.${S.autoUp.dmg}`, desc: `자동 사냥 데미지 ${Math.round(autoDmg() * 100)}%${S.autoUp.dmg < AUTO_UP_MAX ? ` → ${Math.round((autoDmg() + 0.02) * 100)}%` : ''} (직접 하면 100%)`, cost: autoUpPrice(S.autoUp.dmg), soldOut: S.autoUp.dmg >= AUTO_UP_MAX, img: 'atk2' },
    { key: 'autoSpd', name: `자동 사냥 공속 Lv.${S.autoUp.spd}`, desc: `자동 공격 간격 ×${autoAtkCd().toFixed(2)}${S.autoUp.spd < AUTO_UP_MAX ? ` → ×${(autoAtkCd() - 0.03).toFixed(2)}` : ''} (직접 하면 ×1)`, cost: autoUpPrice(S.autoUp.spd), soldOut: S.autoUp.spd >= AUTO_UP_MAX, img: 'def1' },
    { key: 'trainAtk', name: `공격 훈련 Lv.${S.trainAtk + 1}`, desc: `공격력 영구 +5% (지금 +${S.trainAtk * 5}%)`, cost: trainPrice(S.trainAtk), icon: 'atk' },
    { key: 'trainHp', name: `체력 훈련 Lv.${S.trainHp + 1}`, desc: `체력 영구 +5% (지금 +${S.trainHp * 5}%)`, cost: trainPrice(S.trainHp), icon: 'hp' },
  ];
}
// v0.22: 자동 판매 (등급 기준 + 재질 기준)
function autoSellMatch(it) {
  if (S.autoSell[it.rarity]) return true;
  if (S.autoSellTier >= 0 && it.tier <= S.autoSellTier && !(S.autoSellKeep && it.rarity >= MYTH)) return true;
  return false;
}
function autoSellHTML() {
  return `<b>자동 판매</b> ${[0, 1, 2].map(r => `<label><input type="checkbox" data-r="${r}" ${S.autoSell[r] ? 'checked' : ''}> <b class="c${r}">${RARITIES[r].name}</b></label>`).join(' ')}
    <label>재질 <select data-astier>${[-1].concat([...Array(AWAKEN_TIER + 1).keys()]).map(t => `<option value="${t}" ${S.autoSellTier === t ? 'selected' : ''}>${t < 0 ? '안 함' : MATERIALS[t].name + ' 이하 전부'}</option>`).join('')}</select></label>
    <label><input type="checkbox" data-askeep ${S.autoSellKeep ? 'checked' : ''}> 신화·초월은 남기기</label>
    <small class="as-hint">처음 얻는 장비는 판매 전에 박물관 도감에 등록돼요</small>`;
}
document.addEventListener('change', e => {
  const t = e.target;
  if (!t.closest || !t.closest('.autosell')) return;
  if (t.dataset.r != null) S.autoSell[+t.dataset.r] = t.checked;
  else if (t.dataset.astier != null) { S.autoSellTier = +t.value; toast(S.autoSellTier < 0 ? '재질 자동 판매를 껐어요' : `${MATERIALS[S.autoSellTier].name} 이하 장비는 줍는 순간 팔아요`, '#ffcd75'); }
  else if (t.dataset.askeep != null) S.autoSellKeep = t.checked;
  else return;
  saveState(); uiDirty = true;
});
function renderShop() {
  const el = $('shop-list');
  if (!hasAccess('shop')) { el.innerHTML = lockedMsg('상인', '상점'); return; }
  const asHTML = `<div class="autosell as-shop">${autoSellHTML()}</div>`;
  el.innerHTML = asHTML + shopItems().map(s => `
    <div class="shop-row">
      <div class="shop-icon ${s.img || shopIconImg(s.icon) ? 'img' : 'i-' + s.icon}">${s.img ? `<img src="${itemDefIconURL(s.img)}" alt="">` : shopIconImg(s.icon)}</div>
      <div class="shop-info"><b>${s.name}</b><div>${s.desc}</div></div>
      ${s.soldOut ? '<button disabled class="small">최대</button>' : costBtn('구매', s.cost, `data-buy="${s.key}"`, 'small')}
    </div>`).join('') + gemShopHTML();
}
function buy(key) {
  if (!hasAccess('shop')) return;
  const s = shopItems().find(x => x.key === key);
  if (!s || s.soldOut) return;
  if (S.gold < s.cost) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
  if ((key === 'box' || key === 'box2') && S.inv.length >= S.invCap) { toast('가방이 가득 찼어요!', '#ff5a5a'); sfx.error(); return; }
  S.gold -= s.cost;
  sfx.buy();
  if (key === 'bag') { S.invCap += INV_STEP; toast(`가방이 ${S.invCap}칸이 됐어요!`); }
  else if (key === 'potion') S.items.potion++;
  else if (key === 'protect') S.items.protect++;
  else if (BUFFS[key]) S.items[key] = (S.items[key] || 0) + 1;
  else if (key === 'autoDmg') S.autoUp.dmg++;
  else if (key === 'autoSpd') S.autoUp.spd++;
  else if (key === 'trainAtk') { S.trainAtk++; recalc(); }
  else if (key === 'trainHp') { S.trainHp++; recalc(); }
  else {
    const t = baseTierForStage(S.maxStage);
    const it = genItem(t, key === 'box2' ? rollRarity(0, 2) : rollRarity(0, 1));
    S.boxBuys = (S.boxBuys || 0) + 1;
    S.inv.push(it);
    popups.unshift({ it, text: fullName(it), life: 3.5 });
    sfx.pickup(it.rarity);
    toast(`상자에서 ${fullName(it)}!`, RARITIES[it.rarity].color);
    log(`상자 개봉: <span style="color:${RARITIES[it.rarity].color}">${fullName(it)}</span>`, it.rarity >= 3 ? 'great' : '');
    selectedId = it.id;
  }
  uiDirty = true;
  saveState();
}

// ---------- 정보 / 기록 ----------
function renderStats() {
  const rows = ['atk', 'hp', 'def', 'crit', 'critDmg', 'spd', 'gold'].map(k => `<div class="stat-row"><span>${STATS[k].name}</span><b>${fmtStat(k, stats[k])}</b></div>`).join('');
  const w = weaponType();
  $('stats-list').innerHTML = `
    <div class="stat-row"><span>캐릭터</span><b>${escapeHtml(S.name)} · ${CLASSES[S.cls].name} (${CLASSES[S.cls].desc})</b></div>
    <div class="stat-row"><span>이동 속도</span><b>${Math.round(moveMul() * 100)}%${S.moveSet ? ` (최대 ${Math.round(moveMax() * 100)}%)` : ''}</b></div>
    <div class="stat-row"><span>레벨</span><b>Lv.${S.lv}${S.lv >= LEVEL_MAX ? ' (최대)' : ` · 경험치 ${fmt(S.xp)} / ${fmt(xpNeed(S.lv))}`}</b></div>
    <div class="stat-row power"><span>전투력</span><b>${fmt(stats.power)}</b></div>
    ${rows}
    <div class="stat-row"><span>무기</span><b>${w.name} · 초당 ${(stats.aps / w.cd).toFixed(2)}회</b></div>
    <hr>
    <div class="stat-row"><span>최고 스테이지</span><b>${S.maxStage}</b></div>
    <div class="stat-row"><span>처치한 몬스터</span><b>${fmt(S.kills)}</b></div>
    <div class="stat-row"><span>최고 강화</span><b>+${S.bestEnh}</b></div>
    <div class="stat-row"><span>합성 횟수</span><b>${S.synths}</b></div>
    <div class="stat-row"><span>훈련</span><b>공격 +${S.trainAtk * 5}% · 체력 +${S.trainHp * 5}%</b></div>
    <div class="hint">아이템 확률과 소리 설정은 오른쪽 위 <b>설정</b>에 있어요.</div>`;
}
function renderLog() {
  $('log-list').innerHTML = logs.map(l => `<div class="log ${l.cls}"><span class="t">${l.time}</span> ${l.msg}</div>`).join('') || '<div class="hint">아직 기록이 없어요.</div>';
}

// ---------- 설정 창 ----------
function openSettings() { renderSettings(); $('settings').classList.remove('hide'); }
function closeSettings() { $('settings').classList.add('hide'); canvas.focus(); }
function renderSettings() {
  const tot = RARITIES.reduce((s, r) => s + r.weight, 0);
  const cols = [
    { name: '일반 몬스터', P: RARITIES.map(r => r.weight / tot) },
    { name: '보스 (2개)', P: rarityDist(2, 1).map((p, i) => i === MYTH ? MYTH_BOSS_CHANCE : p * (1 - MYTH_BOSS_CHANCE)) },
    { name: '보물 상자', P: rarityDist(1, 0) },
    { name: '장비 상자', P: rarityDist(1, 1) },
    { name: '고급 상자', P: rarityDist(2, 2) },
  ];
  const rarityTable = `<table><thead><tr><th>등급</th>${cols.map(c => `<th>${c.name}</th>`).join('')}</tr></thead><tbody>
    ${RARITIES.slice(0, maxRarity() + 1).map((r, i) => `<tr><td class="${r.rainbow ? 'rb' : ''}" style="color:${r.rainbow ? '' : r.color}">${r.name}</td>${cols.map(c => `<td>${c.P[i] > 0 ? pct(c.P[i]) : '-'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const tierRows = MATERIALS.filter(m => !m.divine || S.maxStage >= DIVINE_STAGE).map((m, i) => `<tr><td>${i + 1}</td><td class="${m.awaken ? 'rb' : ''}" style="${m.divine ? 'color:#fff4c2' : ''}">${m.name}</td><td>${m.divine ? '제작 전용' : m.awaken ? '각성 전용' : i * 6 + 1 + (i === MAX_DROP_TIER ? '+' : '~' + (i * 6 + 6))}</td><td>×${tierMult(i).toFixed(1)}</td></tr>`).join('');
  const enhRows = ENHANCE_RATE.map((r, i) => `<tr><td>+${i} → +${i + 1}</td><td>${r}%</td><td>${i >= ENHANCE_DROP_FROM ? '1단계 하락' : '유지'}</td><td>×${enhMult(i + 1).toFixed(2)}</td></tr>`).join('');
  const weaponRows = WEAPON_KEYS.map(k => { const w = WEAPON_TYPES[k]; return `<tr><td>${w.name}</td><td>×${w.mult}</td><td>${w.cd}초</td><td>${w.range}</td><td>${SPECIALS[k].name}</td></tr>`; }).join('');
  $('settings-body').innerHTML = `
    <section><div class="set-row"><button class="small" id="btn-look">외형 바꾸기</button><button class="small" id="btn-review">⭐ 평가하기</button><button class="ghost small" id="btn-changelog2">업데이트 내역</button><button class="ghost small" id="btn-tut-again">튜토리얼 다시 보기</button></div>
      <div class="set-row"><button class="ghost small" id="btn-story-intro">시작 스토리 다시 보기</button><button class="ghost small" id="btn-story-end" ${S.trueEnding ? '' : 'disabled title="100스테이지를 깨면 볼 수 있어요"'}>엔딩 다시 보기${S.trueEnding ? '' : ' 🔒'}</button></div></section>
    <section><h4>🎨 그래픽 팩</h4>
      <div class="set-row"><button class="small ${isRetro() ? 'ghost' : ''}" data-tex="new">뉴 (새 그래픽)</button><button class="small ${isRetro() ? '' : 'ghost'}" data-tex="retro">레트로 (옛날 그래픽)</button></div>
      <div class="set-row"><button class="small ${ostNew() ? '' : 'ghost'}" data-ost="new">새 배경음악</button><button class="small ${ostNew() ? 'ghost' : ''}" data-ost="old">옛날 배경음악</button></div>
      <p class="tip">캐릭터·장비·마을·스킬·배경 그림이 모두 바뀌어요. 능력치는 똑같고, 이 기기에만 저장돼요.</p></section>
    <section><h4>🎁 쿠폰 코드</h4>
      <div class="set-row"><input type="text" id="redeem-code" placeholder="코드 입력" maxlength="24" autocomplete="off" style="flex:1"><button class="small" id="btn-redeem">입력</button></div>
      <p class="hint">광고·공지의 코드를 입력하면 보상을 받아요 (코드당 1회).</p></section>
    ${ctrlMode !== 'touch' ? `<section><h4>조작 키</h4>${keysHTML()}</section>` : ''}
    <section><h4>자동 사냥</h4>
      <div class="set-row"><span>체력이 <b id="potat-v">${S.autoCfg.potAt}%</b> 아래면 물약</span><input type="range" id="auto-potat" min="20" max="80" step="5" value="${S.autoCfg.potAt}"></div>
      <div class="set-row"><span>파밍 모드 (보스까지 깬 지역의 적 수)</span><span>${FARM_MULTS.map(f => `<button class="small ${(S.farm || 1) === f ? 'farm-on' : 'ghost'}" data-farmset="${f}">×${f}</button>`).join(' ')}</span></div>
      <label class="toggle"><input type="checkbox" id="auto-buff" ${S.autoCfg.buff ? 'checked' : ''}><span></span>버프 물약(힘·방어) 효과가 끝나면 자동으로 다시 마시기</label>
      <p class="hint">자동 사냥 화력·공속 강화는 마을 상점에서 살 수 있어요.</p></section>
    <section><h4>소리</h4>
      <div class="set-row"><label class="toggle"><input type="checkbox" id="opt-bgm" ${S.bgm ? 'checked' : ''}><span></span>배경음</label>
        <input type="range" id="vol-bgm" min="0" max="100" value="${S.bgmVol}"></div>
      <div class="set-row"><label class="toggle"><input type="checkbox" id="opt-sfx" ${S.sfx ? 'checked' : ''}><span></span>효과음</label>
        <input type="range" id="vol-sfx" min="0" max="100" value="${S.sfxVol}"></div>
    </section>
    <section><h4>아이템 드롭</h4>
      <ul>
        <li>일반 몬스터: <b>${pct(DROP_CHANCE)}</b> 확률로 장비 1개</li>
        <li>보스: 장비 <b>2개</b> 확정 (고급 이상)</li>
        <li>보물 상자: 골드 + <b>${pct(CHEST_ITEM_CHANCE)}</b> 확률로 장비</li>
        <li>상점 장비 상자: 지금 재질 · 고급 이상 (위 등급은 사냥과 같은 확률) · 가격은 지금 스테이지 몬스터 ${BOX_MOBS}마리분</li>
        <li>상점 고급 장비 상자: 희귀 이상 확정 (위 등급은 사냥과 같은 확률) · 몬스터 ${BOX2_MOBS}마리분 · 살 때마다 둘 다 +${Math.round((BOX_RISE - 1) * 100)}% (최대 +95%), 새 최고 스테이지를 깨거나 하루가 지나면 원래대로</li>
        <li>부위: 6부위 각 <b>${pct(1 / 6)}</b> · 무기 종류: 5종 각 <b>${pct(1 / 5)}</b></li>
      </ul>
      <h5>등급 확률</h5>${rarityTable}
      <h5>재질 (티어)</h5>
      <ul><li>스테이지 기본 재질 <b>${pct(1 - TIER_UP_1 - TIER_UP_2)}</b> · 한 단계 위 <b>${pct(TIER_UP_1)}</b> · 두 단계 위 <b>${pct(TIER_UP_2)}</b></li></ul>
      <table><thead><tr><th>티어</th><th>재질</th><th>기본 스테이지</th><th>능력치</th></tr></thead><tbody>${tierRows}</tbody></table>
    </section>
    <section><h4>합성</h4>
      <ul>
        <li>같은 <b>부위·무기 종류·재질·등급</b> 3개 → 같은 재질의 <b>다음 등급</b> 1개 (<b>무료</b>)</li>
        <li>일반 → 고급 → 희귀 → 영웅 → 전설 · 재질은 바뀌지 않아요 (좋은 재질은 드롭·상자로)</li>
        <li>결과물 강화 = 재료 중 가장 높은 강화의 <b>절반</b> (내림)</li>
        <li>재료는 장착 안 한 것, 강화 낮은 것부터 사용 · 대장장이에게서 이용</li>
        <li><b>마법 모루</b> (대장장이, ${fmt(ANVIL_PRICE)}G): 주울 때 자동 합성 · 강화·장착 장비 제외</li>
      </ul>
    </section>
    <section><h4>신화 · 각성</h4>
      <ul>
        <li><b class="rb">신화</b>: 전설 3개 합성, 또는 보스 장비 1개당 <b>${pct(MYTH_BOSS_CHANCE)}</b> · 주 능력치 ×${RARITIES[MYTH].mult}, 부가 옵션 5개, 전용 스킬 피해 2배</li>
        <li><b class="rb">${MATERIALS[AWAKEN_TIER].name}</b>: 대장장이 <b>각성</b> 전용 · ${MATERIALS[MAX_DROP_TIER].name} 장비 + 성광 조각 (${RARITIES.slice(0, maxRarity() + 1).map((r, i) => r.name + ' ' + AWAKEN_SHARDS[i]).join(', ')}) + 골드</li>
        <li>성광 조각: ${SHARD_STAGE}스테이지부터 일반 몬스터 ${pct(SHARD_CHANCE)}, 보스 1~2개 · ${LATE_AWK_STAGE}스테이지부터 2배 (보스 3~5개) · 무한의 지역 3배</li>
        <li>${LATE_AWK_STAGE}스테이지부터 아주 낮은 확률로 <b class="rb">${MATERIALS[AWAKEN_TIER].name}</b> 장비가 그대로 떨어져요</li>
        ${S.maxStage >= DIVINE_STAGE ? `<li><b style="color:#fff4c2">신의 장비</b>: 대장장이 각성 탭에서 제작 · 성광석 장비 + 신성석 (무기 ${DIVINE_ORE({ slot: 'weapon' })}, 그 외 ${DIVINE_ORE({ slot: 'helmet' })}) + 성광 조각 ${DIVINE_SHARDS} + 골드 + <b>${ITEM_DEFS.secret.name}</b> 1개</li>
        <li>신성석: ${DIVINE_STAGE}스테이지부터 일반 몬스터 ${pct(DIVINE_CHANCE)}, 보스 ${pct(DIVINE_BOSS_CHANCE)}</li>` : ''}
        ${S.transUnlocked ? `<li><b style="color:#fff4c2">초월</b>: 신화 3개 합성, 또는 최종장 보스 장비 1개당 <b>${pct(TRANS_BOSS_CHANCE)}</b> · 주 능력치 ×${RARITIES[TRANS].mult}, 부가 옵션 6개</li>` : ''}
      </ul>
    </section>
    <section><h4>인챈트 (마법부여사)</h4>
      <ul>
        <li>${RESCUE_STAGE}스테이지에 갇힌 마법부여사를 구출하면 열려요 ${S.enchanterFreed ? '<b>(구출 완료)</b>' : ''}</li>
        <li>속성석: 구출 후 일반 몬스터 ${pct(STONE_CHANCE)} (마력석 30%), 보스 확정</li>
        <li>단계별 필요 속성석: ${ENCHANT_STONES.join(' / ')}개</li>
      </ul>
      <table><thead><tr><th>인챈트</th><th>부위</th><th>1 / 2 / 3단계</th></tr></thead><tbody>
      ${Object.values(ENCHANTS).map(E => `<tr><td style="color:${E.color}">${E.name}</td><td>${E.weapon ? '무기' : '방어구'}</td><td>${E.desc(E.vals[0])} → ${E.vals.map(v => E.weapon || E === ENCHANTS.regen ? (v < 0.02 ? (v * 100).toFixed(1) : Math.round(v * 100)) + '%' : Math.round(v * 100) + '%').join(' / ')}</td></tr>`).join('')}</tbody></table>
      <table><thead><tr><th>지역</th><th>약점 (×1.5)</th><th>저항 (×0.5)</th></tr></thead><tbody>
      ${REGIONS.filter(r => r.weak || r.resist).map(r => `<tr><td>${r.name}</td><td>${ELEMENT_NAMES[r.weak] || '-'}</td><td>${ELEMENT_NAMES[r.resist] || '-'}</td></tr>`).join('')}</tbody></table>
    </section>
    <section><h4>강화</h4>
      <table><thead><tr><th>단계</th><th>성공</th><th>실패 시</th><th>주 능력치</th></tr></thead><tbody>${enhRows}</tbody></table>
      <ul><li>보호 주문서가 있으면 하락 대신 주문서 1장 소모</li></ul>
    </section>
    <section><h4>무기</h4>
      <table><thead><tr><th>종류</th><th>피해</th><th>공격 간격</th><th>사거리</th><th>전용 스킬</th></tr></thead><tbody>${weaponRows}</tbody></table>
      <ul><li>전용 스킬은 <b>영웅</b> 이상 무기에서 5번 키 · <b>전설</b>은 피해 1.5배, 대기시간 20% 감소</li></ul>
    </section>
    <section><h4>조작</h4>
      <ul class="keys">
        <li><b>← →</b> / <b>A D</b> 이동</li><li><b>↑</b> / <b>W</b> / <b>Space</b> 점프</li><li><b>↓</b> / <b>S</b> 발판 아래로</li>
        <li><b>J</b> 공격 (꾹 누르면 연속)</li><li><b>1~4</b> 스킬 · <b>5</b> 무기 전용 스킬</li><li><b>Shift</b> 달리기 · <b>C</b> 회피 (구르는 동안 무적, 공격 불가)</li><li><b>Q</b> 회복 물약 · <b>E</b> NPC 대화 · <b>I</b> 가방 · <b>F</b> 전체화면 · <b>Esc</b> 설정</li>
      </ul>
    </section>
    ${IS_PC ? '' : `<section><h4>개발자 모드</h4>
      ${S.devUnlocked
        ? '<p>켜져 있어요. 오른쪽 <b>개발</b> 탭에서 장비 만들기, 골드, 스테이지 이동, 무적 등을 쓸 수 있어요.</p>'
        : '<div class="set-row"><input type="password" id="dev-pw" placeholder="암호" autocomplete="off"><button id="btn-dev-unlock" class="small">확인</button></div>'}
    </section>`}
    <section><h4>보스</h4>
      <p>5의 배수 스테이지: 몬스터를 모두 잡으면 붉은 포탈 → 벽으로 막힌 보스방</p>
      <table><thead><tr><th>스테이지</th><th>보스</th><th>패턴</th></tr></thead><tbody>
      ${REGIONS.slice(0, BASE_REGIONS).map((r, i) => `<tr><td>${(i + 1) * 5}</td><td>${r.boss.name}</td><td>${BOSS_PATTERNS[r.boss.pattern].desc}</td></tr>`).join('')}</tbody></table>
    </section>
    <section><h4>게임 정보</h4>
      <p>픽셀 RPG ${VERSION}</p>
      <div class="set-row"><input id="rename" maxlength="${NAME_MAX}" value="${escapeHtml(S.name)}" placeholder="캐릭터 이름" autocomplete="off"><button id="btn-rename" class="small">이름 바꾸기</button></div>
      <div class="btns"><button id="btn-save-now" class="small">지금 저장</button><button id="btn-to-title" class="ghost small">슬롯 선택으로</button><button id="btn-code-now" class="ghost small">세이브 코드 보기</button></div>
      <div id="code-now"></div>
      <div class="set-row"><label class="toggle"><input type="checkbox" id="opt-shake" ${S.shakeOn ? 'checked' : ''}><span></span>화면 흔들림</label></div>
      <div class="set-row"><label class="toggle"><input type="checkbox" id="opt-autopot" ${S.autoPotion !== false ? 'checked' : ''}><span></span>자동 사냥 중 물약 자동 구매 (최대 5개, 골드의 30%까지)</label></div>
      <div class="set-row" data-ko="1">🌐 Language · 언어 <select onchange="setLang(this.value)"><option value="ko" ${LANG === 'ko' ? 'selected' : ''}>한국어</option><option value="en" ${LANG === 'en' ? 'selected' : ''}>English</option></select></div>
      <div class="set-row">조작 방식 <select id="opt-ctrl"><option value="kb" ${ctrlMode === 'kb' ? 'selected' : ''}>키보드</option><option value="touch" ${ctrlMode === 'touch' ? 'selected' : ''}>터치 (모바일)</option></select></div>
      ${ctrlMode === 'touch' ? `<div class="set-row"><label class="toggle"><input type="checkbox" id="opt-lefty" ${touchUi.lefty ? 'checked' : ''}><span></span>왼손잡이 (공격 버튼을 왼쪽에)</label></div>` : ''}
      ${ctrlMode === 'touch' ? `<div class="set-row">이동 방식 <select id="opt-stick"><option value="1" ${touchUi.stick !== 0 ? 'selected' : ''}>스틱 (화면 아무 데나 밀기)</option><option value="0" ${touchUi.stick === 0 ? 'selected' : ''}>◀ ▶ 버튼</option></select></div>
      <div class="set-row"><label class="toggle"><input type="checkbox" id="opt-vib" ${touchUi.vib !== 0 ? 'checked' : ''}><span></span>버튼 누를 때 짧은 진동 (안드로이드)</label></div><div class="set-row">화면 버튼 <select id="opt-tb"><option value="s" ${touchUi.size === 's' ? 'selected' : ''}>작게</option><option value="m" ${touchUi.size === 'm' ? 'selected' : ''}>보통</option><option value="l" ${touchUi.size === 'l' ? 'selected' : ''}>크게</option><option value="xl" ${touchUi.size === 'xl' ? 'selected' : ''}>아주 크게</option></select>
        <select id="opt-ta"><option value="dark" ${touchUi.alpha === 'dark' ? 'selected' : ''}>진하게</option><option value="mid" ${touchUi.alpha === 'mid' ? 'selected' : ''}>보통</option><option value="light" ${touchUi.alpha === 'light' ? 'selected' : ''}>연하게</option></select></div>` : ''}
      <h5>이동 속도</h5>
      <div class="set-row"><span>지금 최대 <b>${Math.round(moveMax() * 100)}%</b> (신발 재질·강화, 신속 물약 · 상한 ${Math.round(MOVE_CAP * 100)}%) · 고른 속도 <b id="move-v">${S.moveSet ? S.moveSet + '%' : '최대'}</b></span>
        <input type="range" id="opt-move" min="100" max="${Math.round(MOVE_CAP * 100)}" step="5" value="${S.moveSet || Math.round(MOVE_CAP * 100)}"></div>
      <p class="hint">오른쪽 끝(${Math.round(MOVE_CAP * 100)}%)은 "최대"예요. 자동 사냥 중에는 항상 최대 속도로 움직여요.</p>
      <h5>그래픽 (성능)</h5>
      <label class="toggle"><input type="checkbox" id="gfx-low" ${gfx.low ? 'checked' : ''}><span></span>저사양 모드 (효과 입자·반짝이는 애니메이션 줄이기 · 폰이 버벅이면 켜 보세요)</label>
      <div class="set-row"><span>프레임</span><span>${[60, 30].map(f => `<button class="small ${gfx.fps === f ? 'farm-on' : 'ghost'}" data-gfxfps="${f}">${f === 60 ? '60 (부드럽게)' : '30 (배터리 절약)'}</button>`).join(' ')}</span></div>
      <h5>타격감</h5>
      <div class="set-row"><span>강도</span><span>${['끔', '약함', '보통', '강함'].map((n, i) => `<button class="small ${S.fx.lvl === i ? 'farm-on' : 'ghost'}" data-fxlvl="${i}">${n}</button>`).join(' ')}</span></div>
      <label class="toggle"><input type="checkbox" id="fx-calm" ${S.fx.calm ? 'checked' : ''}><span></span>치명타가 계속 터지면 연출은 가끔만 (추천)</label>
      <label class="toggle"><input type="checkbox" id="fx-crittext" ${S.fx.critText ? 'checked' : ''}><span></span>"CRITICAL!" 글자</label>
      <label class="toggle"><input type="checkbox" id="fx-critflash" ${S.fx.critFlash ? 'checked' : ''}><span></span>치명타 화면 번쩍임</label>
      <label class="toggle"><input type="checkbox" id="fx-critsound" ${S.fx.critSound ? 'checked' : ''}><span></span>치명타 전용 효과음</label>
      <div class="set-row"><span>피해 숫자 크기</span><span>${['작게', '보통', '크게'].map((n, i) => `<button class="small ${S.fx.size === i ? 'farm-on' : 'ghost'}" data-fxsize="${i}">${n}</button>`).join(' ')}</span></div>
      <label class="toggle"><input type="checkbox" id="opt-hidetitle" ${S.hideTitle ? 'checked' : ''}><span></span>무한 랭크 칭호 숨기기</label>
      <label class="toggle"><input type="checkbox" id="opt-dps" ${S.dpsOn ? 'checked' : ''}><span></span>DPS 표시 (최근 5초 동안 초당 피해 · 화면 오른쪽 위)</label>
      <div class="set-row">데미지 숫자 <select id="opt-dmgfmt"><option value="0" ${S.dmgFull ? '' : 'selected'}>줄여서 (1.8만)</option><option value="1" ${S.dmgFull ? 'selected' : ''}>전부 (18,000)</option></select></div>
    </section>`;
}

// ---------- 화면 아래 (스킬바, 장면 버튼) ----------
function setHTML(el, h) { if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
function setTxt(el, t) { t = '' + t; if (el && el._t !== t) { el._t = t; el.textContent = t; } }
function setH(el, v) { v = Math.round(v) + '%'; if (el && el._hv !== v) { el._hv = v; el.style.height = v; } }
function renderSkillbar() {
  applyUi32();
  const it = S.eq.weapon;
  const spOk = it && it.rarity >= SPECIAL_MIN_RARITY;
  const sp = SPECIALS[(it && it.wtype) || 'sword'];
  setHTML($('skills'), SKILLS.map((sk, i) => {
    const locked = S.maxStage < sk.unlock && !devOn('skills') && !duelSkillMode();
    const lv = skillLv(sk.key);
    return `<button class="skill-btn ${locked ? 'locked' : ''} ${lv ? 'evo' + lv : ''}" data-skill="${i}" title="${skillName(sk)}: ${skillDesc(sk)}">
      ${skIc(skKey(sk.key))}<span class="sk-key">${sk.hot}</span><span class="sk-name">${skillName(sk)}</span>
      ${locked ? `<span class="sk-lock">${sk.unlock}스테이지</span>` : ''}<span class="sk-cd" id="cd-${sk.key}"></span></button>`;
  }).join('') +
  `<button class="skill-btn special ${spOk ? 'r' + it.rarity : 'locked'}" data-special="1" title="${spOk ? sp.name + ': ' + sp.desc : '영웅 이상 무기 전용'}">
      ${skIc(((it && it.wtype) || 'sword') + '_sp')}<span class="sk-key">5</span><span class="sk-name">${spOk ? sp.name : '전용 스킬'}</span>${spOk ? '' : '<span class="sk-lock">영웅 무기</span>'}<span class="sk-cd" id="cd-special"></span></button>` +
  (ultReady() ? `<button class="skill-btn ult" data-ult="1" title="성광석 필살기 (6 / R)">${skIc('ult')}<span class="sk-key">6</span><span class="sk-name">${(S.eq.weapon.tier >= INFINITE_TIER ? INF_ULT_NAMES : S.eq.weapon.tier >= DIVINE_TIER ? DIVINE_ULT_NAMES : ULT_NAMES)[S.eq.weapon.wtype]}</span><span class="ult-fill" id="ult-fill"></span></button>` : '') +
  `<button class="skill-btn potion" data-potion="1" title="체력 물약 · ${POTION_CD}초마다">${skIc('potion')}${isRetro() ? '' : `<span class="sk-num">${S.items.potion}</span>`}<span class="sk-key">${K('potion')[0] || 'Q'}</span><span class="sk-name">회복 물약 ${S.items.potion}</span><span class="sk-cd" id="cd-potion"></span></button>`);

  const sc = $('scene-ctrl');
  if (isTouchUi() && !isRetro() && scene !== 'title') setHTML(sc, touchCtrlHTML());
  else if (scene === 'town') {
    setHTML(sc, `<div class="stage-nav"><button class="ghost small" data-stage="-1" ${S.stage <= 1 ? 'disabled' : ''}>&lt;</button>
      <button class="stage-pick" data-stagesel="1" title="스테이지 선택">스테이지 <b>${S.stage}</b> ▾</button>
      <button class="ghost small" data-stage="1" ${S.stage >= S.maxStage ? 'disabled' : ''}>&gt;</button></div>
      ${hardOpen(S.stage, S.maxStage) ? `<button class="small ${S.hard ? 'hard-on' : 'ghost'}" data-hard="1" title="노말 보스를 깬 지역은 하드로 도전할 수 있어요">${S.hard ? '하드 ON' : '하드'}</button>` : ''}
      <button data-go="field" class="small">출발</button>${autoBtns()}`);
  } else if (TR) setHTML(sc, `<span class="tower-tag">차원의 탑 ${TR.floor}층 · 코인 ${TR.coins}</span><button data-go="town" class="ghost small">탑 포기</button>`);
  else if (inCombat() && hero.waitRetry) setHTML(sc, `<span class="tower-tag dead-tag">쓰러졌어요</span><button data-go="retry" class="small retry-btn">↻ ${scene === 'boss' ? '보스 다시 도전' : '다시하기'} <small>Enter</small></button><button data-go="town" class="ghost small">마을로</button>`);
  else if (inCombat()) setHTML(sc, `${autoBtns()}${retryOk() ? `<button data-go="retry" class="ghost small" title="이 ${scene === 'boss' ? '보스' : '스테이지'}를 처음부터">↻ 다시하기</button>` : ''}<button data-go="town" class="ghost small">마을로</button>`);
  else if (scene === 'arena') setHTML(sc, `<span class="tower-tag">결투 · ${DUEL.mode === 'skill' ? '실력전' : '장비전'}</span><button data-go="town" class="ghost small">기권</button>`);
  else setHTML(sc, '');

  document.querySelectorAll('.tab-btn').forEach(b => {
    const need = { shop: 'shop', enhance: 'smith', synth: 'smith', awaken: 'smith', enchant: 'enchant' }[b.dataset.tab];
    b.classList.toggle('locked', !!need && !hasAccess(need));
  });
}
function autoBtns() {
  return `<button data-auto="1" class="small ${S.auto.on ? 'auto-on' : 'ghost'}">자동 ${S.auto.on ? 'ON' : 'OFF'} <small>T</small></button>
    <label class="toggle mini"><input type="checkbox" id="auto-adv" ${S.auto.advance ? 'checked' : ''}><span></span>다음 스테이지로</label>
    <button data-farm="1" class="small ${(S.farm || 1) > 1 ? 'farm-on' : 'ghost'}" title="보스까지 깬 지역의 적 수 (파밍)">적 ×${S.farm || 1}</button>`;
}
function updateCooldowns() {
  if (document.body.classList.contains('touch-mode')) return;   // 터치 모드는 오른쪽 스킬 버튼이 따로 보여줘요
  for (const sk of SKILLS) {
    const el = document.getElementById('cd-' + sk.key);
    if (!el) continue;
    const c = hero.cds[sk.key] || 0;
    setH(el, c / sk.cd * 100); setTxt(el, c > 0 ? Math.ceil(c) : '');
  }
  const uf = document.getElementById('ult-fill');
  if (uf) { setH(uf, hero.ult / ULT_MAX * 100); const r = hero.ult >= ULT_MAX; if (uf._r !== r) { uf._r = r; uf.parentElement.classList.toggle('ready', r); } }
  const pe = document.getElementById('cd-potion');
  if (pe) { const c = Math.max(0, hero.potCd || 0); setH(pe, c / POTION_CD * 100); setTxt(pe, c > 0 ? Math.ceil(c) : ''); }
  const el = document.getElementById('cd-special');
  if (el) { const c = hero.cds.special || 0; setH(el, c / (hero.specialMax || 1) * 100); setTxt(el, c > 0 ? Math.ceil(c) : ''); }
}

let gfx = (() => { try { return Object.assign({ low: false, fps: 60, asked: false }, JSON.parse(localStorage.getItem('prpg-gfx') || '{}')); } catch (e) { return { low: false, fps: 60, asked: false }; } })();
function saveGfx() { try { localStorage.setItem('prpg-gfx', JSON.stringify(gfx)); } catch (e) { /* 무시 */ } document.body.classList.toggle('lowfx', !!gfx.low); }
document.body.classList.toggle('lowfx', !!gfx.low);
// 느린 기기 자동 감지: 터치 모드에서 몇 초 동안 프레임이 많이 느리면 저사양 모드를 한 번 켜 줘요
const perfWatch = { n: 0, slow: 0, t: 0 };
function watchPerf(rawMs) {
  if (gfx.asked || gfx.low || scene === 'title' || storyOn) return;
  if (!document.body.classList.contains('touch-mode')) return;
  perfWatch.n++; if (rawMs > 26) perfWatch.slow++;
  if (perfWatch.n >= 300) {
    if (perfWatch.slow / perfWatch.n > 0.5) { gfx.low = true; gfx.asked = true; saveGfx(); toast('기기가 조금 느려서 저사양 모드를 켰어요 · 설정 → 그래픽에서 끌 수 있어요', '#73eff7'); }
    perfWatch.n = 0; perfWatch.slow = 0;
  }
}
let uiStale = false, uiLastT = 0;
const drawerIsOpen = () => $('drawer').classList.contains('open');
function uiFlush(now) {
  if (!drawerIsOpen()) { uiDirty = false; uiStale = true; renderSkillbar(); return; }
  if (now - uiLastT < 120) return;
  uiDirty = false; uiLastT = now; renderActiveTab();
}
// 가방이 열려 있을 때는 지금 보고 있는 탭만 다시 그려요 (다른 탭은 열 때 그려요)
const TAB_RENDER = {
  bag: () => { renderEquip(); renderBag(); renderDetail(); renderItems(); },
  synth: () => { renderSynth(); renderAnvil(); }, enhance: () => renderEnhance(), awaken: () => renderAwaken(),
  shop: () => renderShop(), ach: () => renderAch(), quest: () => renderQuests(), stats: () => renderStats(), log: () => renderLog(),
};
function renderActiveTab() {
  const b = document.querySelector('.tab-btn.active'), f = b && TAB_RENDER[b.dataset.tab];
  if (!f) { uiStale = false; renderUI(); return; }
  f(); renderSkillbar(); renderEnchant(); renderDev(); renderSmithTabs();
  uiStale = true; lastGold = -1;
}
function renderUI() {
  uiStale = false;
  renderEquip(); renderBag(); renderDetail();
  renderSynth(); renderEnhance(); renderShop();
  renderStats(); renderLog(); renderSkillbar(); renderDev();
  renderItems(); renderAnvil(); renderAwaken(); renderEnchant(); renderAch(); renderQuests(); renderSmithTabs();
  lastGold = -1;
}
// v0.39 온보딩: 대장장이 구출 전엔 강화·합성·각성 탭 숨김
function renderSmithTabs() {
  const d = S.smithFreed ? '' : 'none';
  for (const t of ['synth', 'enhance', 'awaken']) { const b = $('tab-btn-' + t); if (b) b.style.display = d; }
  if (!S.smithFreed) {
    const active = document.querySelector('.tab-btn.active');
    if (active && ['synth', 'enhance', 'awaken'].includes(active.dataset.tab)) switchTab('bag');
  }
}

let lastGold = -1, lastPower = -1, goldUiT = 0;
let lastGems = -1;
function updateHeader() {
  if (S.gold !== lastGold && (lastGold === -1 || performance.now() - goldUiT > 250)) {
    lastGold = S.gold; goldUiT = performance.now();
    $('gold').textContent = fmt(S.gold);
    if (drawerIsOpen() || document.querySelector('.modal:not(.hide)')) document.querySelectorAll('[data-cost]').forEach(b => { if (!b.dataset.busy) b.disabled = S.gold < +b.dataset.cost || !!b.dataset.nomat; });
  }
  if (stats.power !== lastPower) { lastPower = stats.power; $('power').textContent = fmt(stats.power); }
  if (S.gems !== lastGems) { lastGems = S.gems; $('gems').textContent = fmt(S.gems || 0); }
  updateCooldowns();
}

// ---------- 소지품 ----------
let bagView = 'equip';
let selItemKey = null;
function renderItems() {
  const keys = Object.keys(ITEM_DEFS).filter(k => S.items[k] > 0).sort((a, b) => itemGrade(b) - itemGrade(a));
  $('items-grid').innerHTML = keys.map(k => `
    <div class="cell item r${itemGrade(k)} ${TOP_POTIONS.includes(k) ? 'top-pot' : ''} ${selItemKey === k ? 'sel' : ''}" data-item="${k}" title="${ITEM_DEFS[k].name}">
      <img src="${itemDefIconURL(k)}" alt="">${ITEM_DEFS[k].kind === '영구' ? '' : `<span class="enh">×${S.items[k]}</span>`}</div>`).join('')
    || '<div class="hint">소지품이 비어 있어요.</div>';
  const d = selItemKey && ITEM_DEFS[selItemKey];
  $('item-detail').innerHTML = d ? `
    <div class="detail-card" style="border-color:${d.rainbow ? '#ff4d9d' : d.color}">
      <div class="detail-top">
        <div class="cell big r${itemGrade(selItemKey)} ${TOP_POTIONS.includes(selItemKey) ? 'top-pot' : ''}"><img src="${itemDefIconURL(selItemKey)}" alt=""></div>
        <div><div class="item-name" style="color:${RARITIES[itemGrade(selItemKey)].color}">${d.name}</div><div class="item-meta"><span style="color:${RARITIES[itemGrade(selItemKey)].color}">${RARITIES[itemGrade(selItemKey)].name}</span> ${d.kind} · ${d.kind === '영구' ? '보유 중' : '보유 ' + S.items[selItemKey] + '개'}</div></div>
      </div>
      <div class="sub-stat" style="color:#d8d0ee">${d.desc}</div>
      ${selItemKey === 'potion' ? '<div class="btns"><button data-use="potion" class="small">사용</button></div>' : BUFFS[selItemKey] ? `<div class="btns"><button data-use="${selItemKey}" class="small">사용</button></div>` : ''}
      ${itemSellPrice(selItemKey) > 0 && (S.items[selItemKey] || 0) > 0 && d.kind !== '영구' ? `<div class="btns" style="margin-top:4px"><button data-sellmat="${selItemKey}" class="ghost small">1개 판매 (${fmt(itemSellPrice(selItemKey))}G)</button>${(S.items[selItemKey] || 0) > 1 ? `<button data-sellmatall="${selItemKey}" class="ghost small danger">전부 판매 (${fmt(itemSellPrice(selItemKey) * (S.items[selItemKey] || 0))}G)</button>` : ''}</div>` : ''}
    </div>` : '<div class="hint">상점에서 산 물건과 주운 재료가 여기 쌓여요. 장비 가방 칸을 차지하지 않아요.</div>';
  document.querySelectorAll('.bag-sub button').forEach(b => b.classList.toggle('active', b.dataset.view === bagView));
  $('bag-equip').style.display = bagView === 'equip' ? '' : 'none';
  $('bag-items').style.display = bagView === 'items' ? '' : 'none';
}

// ---------- 마법 모루 (합성 탭 위쪽) ----------
function renderAnvil() {
  const el = $('anvil-box');
  if (!hasAccess('smith')) { el.innerHTML = ''; return; }
  if (!S.items.anvil) {
    el.innerHTML = `<div class="anvil-row"><img src="${itemDefIconURL('anvil')}" alt=""><div><b>마법 모루</b><div class="hint">같은 장비 3개를 주우면 그 자리에서 자동 합성 (한 번 사면 계속)</div></div>
      ${costBtn('구매', ANVIL_PRICE, 'data-buyanvil="1"', 'small')}</div>`;
    return;
  }
  el.innerHTML = `<div class="anvil-row"><img src="${itemDefIconURL('anvil')}" alt=""><div><b>마법 모루</b>
      <div class="anvil-set"><label class="toggle"><input type="checkbox" id="anvil-on" ${S.autoSynth.on ? 'checked' : ''}><span></span>자동 합성</label>
      <label>최대 <select id="anvil-max">${[1, 2, 3, 4, 5].map(r => `<option value="${r}" ${S.autoSynth.max === r ? 'selected' : ''}>${RARITIES[r].name}</option>`).join('')}</select>까지</label></div>
      <div class="hint">강화했거나 장착 중인 장비는 재료로 쓰지 않아요.</div></div></div>`;
}
function buyAnvil() {
  if (S.items.anvil || !hasAccess('smith')) return;
  if (S.gold < ANVIL_PRICE) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
  S.gold -= ANVIL_PRICE; S.items.anvil = 1;
  sfx.synth(); toast('마법 모루를 샀어요! 이제 장비가 자동으로 합성돼요.', '#b25df0');
  log('마법 모루 구매', 'great');
  uiDirty = true; saveState();
}

// ---------- 각성 (대장장이) ----------
let awakenId = null;
function divineOpen() { return S.maxStage >= DIVINE_STAGE || S.items.divine > 0; }
// 각성(용린 → 성광석)과 신의 장비 제작(성광석 → 신성석)에 필요한 것
// v0.28 무한의 무기 제작: 신의 무기(신화·초월, +25 이상) → 무한
function infOpen() { return S.trueEnding || ['hardCore', 'infEssence', 'dimSeal', 'godShard'].some(k => S.items[k] > 0); }
const infBaseOk = it => it.rarity >= INF_CRAFT_RARITY && it.lvl >= INF_CRAFT_LVL;
function upgradeCost(it) {
  if (it.tier === DIVINE_TIER) return { to: INFINITE_TIER, gold: infCraftGold(it), need: INF_CRAFT_NEED };
  if (it.tier === MAX_DROP_TIER) return { to: AWAKEN_TIER, gold: awakenGold(it), need: [['shard', AWAKEN_SHARDS[it.rarity]]] };
  return { to: DIVINE_TIER, gold: divineGold(it), need: [['divine', DIVINE_ORE(it)], ['shard', DIVINE_SHARDS], ['secret', 1]] };
}
function renderAwaken() {
  const el = $('awaken-main');
  if (!hasAccess('smith')) { $('awaken-pick').innerHTML = ''; el.innerHTML = lockedMsg('대장장이', '각성'); return; }
  const dv = divineOpen();
  const io = infOpen();
  const cands = allItems().filter(it => it.tier === MAX_DROP_TIER || (dv && it.tier === AWAKEN_TIER) || (io && it.slot === 'weapon' && it.tier === DIVINE_TIER && !it.inf));
  if (!cands.find(it => it.id === awakenId)) awakenId = cands.length ? cands[0].id : null;
  $('awaken-pick').innerHTML = cands.map(it => cellHTML(it, it.id === awakenId ? 'sel' : '')).join('');
  const f = findItem(awakenId);
  const matChip = k => `<span class="mat-chip"><img src="${itemDefIconURL(k)}" alt=""> ${ITEM_DEFS[k].name} <b>${S.items[k] || 0}</b></span>`;
  const head = `<div class="awaken-head">${matChip('shard')}${dv ? matChip('divine') + matChip('secret') : ''}${io ? INF_CRAFT_NEED.slice(0, 4).map(([k]) => matChip(k)).join('') : ''}</div>`;
  const infHint = io ? `<br><br><b class="inf-t">무한의 무기 제작</b>: <b>신화·초월</b> 등급 <b style="color:#fff4c2">신의 무기 +${INF_CRAFT_LVL} 이상</b>에 ${INF_CRAFT_NEED.map(([k, n]) => `${ITEM_DEFS[k].name} ${n}`).join(' · ')}를 바치면 <b class="inf-t">무한의 무기</b>가 돼요. 능력치 약 2.5배 · +40까지 강화 가능.<br><small>심연의 핵: 하드 ${HARD_CORE_STAGE}스테이지↑ · 무한의 정수: 무한의 지역 · 차원의 인장: 차원의 탑 정복 · 신의 형상 조각: ${boss100Name()}</small>` : '';
  if (!f) {
    el.innerHTML = head + `<div class="hint">${MATERIALS[MAX_DROP_TIER].name} 장비를 성광 조각과 함께 각성하면 <b class="rb">${MATERIALS[AWAKEN_TIER].name}</b> 장비가 돼요. 등급과 강화 단계는 그대로 유지돼요.<br>${MATERIALS[MAX_DROP_TIER].name} 장비는 43스테이지부터, 성광 조각은 ${SHARD_STAGE}스테이지부터 나와요.`
      + (dv ? `<br><br><b style="color:#fff4c2">신의 장비 제작</b>: ${MATERIALS[AWAKEN_TIER].name} 장비를 골라서 신성석·성광 조각·${ITEM_DEFS.secret.name}와 함께 바치면 <b style="color:#fff4c2">신의 장비</b>가 돼요.` : '') + infHint + `</div>`;
    return;
  }
  const it = f.it, c = upgradeCost(it), divine = c.to === DIVINE_TIER, infin = c.to === INFINITE_TIER;
  const next = { ...it, tier: c.to };
  const baseBad = infin && !infBaseOk(it);
  const k = it.main.k, nv = mainValue(it) * MAIN_BASE[k](c.to) / MAIN_BASE[k](it.tier);
  const ok = !baseBad && c.need.every(([key, n]) => (S.items[key] || 0) >= n);
  const toName = infin ? `<span class="inf-t">${itemName(next)}</span>` : divine ? `<span style="color:#fff4c2">${itemName(next)}</span>` : `<span class="rb">${MATERIALS[AWAKEN_TIER].name}</span>`;
  el.innerHTML = head + `
    <div class="awaken-row">
      <div class="cell huge r${it.rarity}"><img src="${itemIconURL(it)}" alt=""></div>
      <div class="synth-arrow">▶</div>
      <div class="cell huge r${it.rarity} glow ${divine || infin ? 'divine' : ''}" id="awaken-icon"><img src="${itemIconURL(next)}" alt=""></div>
    </div>
    <div class="item-name" style="text-align:center">${fullName(it)} → ${toName}</div>
    <div class="enh-stat" style="text-align:center">${STATS[k].name} ${fmtStat(k, mainValue(it))} ▶ <b>${fmtStat(k, nv)}</b></div>
    <div class="awaken-mats">${c.need.map(([key, n]) => `<span class="awaken-mat ${(S.items[key] || 0) >= n ? '' : 'danger'}">${ITEM_DEFS[key].name} <b>${S.items[key] || 0}</b>/${n}</span>`).join('')}</div>
    ${baseBad ? `<div class="enh-warn danger" style="text-align:center">신화·초월 등급 · +${INF_CRAFT_LVL} 이상 신의 무기만 바칠 수 있어요</div>` : ''}${infin ? '<div class="enh-warn" style="text-align:center">등급과 강화 단계는 그대로 유지돼요</div>' : ''}
    ${costBtn(infin ? '무한의 무기 제작' : divine ? '신의 장비 제작' : '각성하기', c.gold, `id="btn-awaken" ${ok ? '' : 'data-nomat="1"'}`, 'big-btn')}`;
  if (!ok) $('btn-awaken').disabled = true;
}
// v0.34: 제작 연출 (신의 장비 금빛 / 무한의 무기 웅장한 합성 콰아앙!)
let _cfTimers = [];
function playCraftFx(fromURL, toURL, kind, name, sub) {
  const el = $('craft-fx'); if (!el) return;
  _cfTimers.forEach(clearTimeout); _cfTimers = [];
  el.className = 'craft-fx' + (kind === 'divine' ? ' divine' : '');
  $('cf-from').src = fromURL || ''; $('cf-to').src = toURL || '';
  const title = $('cf-title'); title.textContent = name; title.style.color = kind === 'inf' ? '#c9bcff' : '#fff4c2';
  $('cf-sub').textContent = sub || '';
  $('cf-boom').textContent = kind === 'inf' ? '콰아앙!' : '';
  el.classList.remove('hide');
  const boomDelay = kind === 'inf' ? 1100 : 600, total = kind === 'inf' ? 3200 : 1900;
  _cfTimers.push(setTimeout(() => {
    el.classList.add('boom');
    if (kind === 'inf') { shake = 0.9; flashT = Math.max(flashT, 1); sfx.thunder(); } else { flashT = Math.max(flashT, 0.7); sfx.fanfare(); }
    _cfTimers.push(setTimeout(() => el.classList.add('show-to'), 120));
  }, boomDelay));
  _cfTimers.push(setTimeout(() => { el.className = 'craft-fx hide'; $('cf-from').src = ''; $('cf-to').src = ''; }, total));
}
function doAwaken() {
  const f = findItem(awakenId);
  if (!f || !hasAccess('smith')) return;
  const it = f.it;
  const infin = it.slot === 'weapon' && it.tier === DIVINE_TIER && !it.inf;
  if (it.tier !== MAX_DROP_TIER && !(it.tier === AWAKEN_TIER && divineOpen()) && !infin) return;
  if (infin && !infBaseOk(it)) { toast(`신화·초월 등급 +${INF_CRAFT_LVL} 이상만 바칠 수 있어요`, '#ff5a5a'); sfx.error(); return; }
  const c = upgradeCost(it), divine = c.to === DIVINE_TIER;
  const miss = c.need.find(([key, n]) => (S.items[key] || 0) < n);
  if (miss) { toast(`${ITEM_DEFS[miss[0]].name}이(가) 부족해요!`, '#ff5a5a'); sfx.error(); return; }
  if (S.gold < c.gold) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
  const fromURL = (divine || infin) ? itemIconURL(it) : null;   // v0.34: 제작 전 아이콘
  for (const [key, n] of c.need) S.items[key] -= n;
  S.gold -= c.gold;
  it.main.v *= MAIN_BASE[it.main.k](c.to) / MAIN_BASE[it.main.k](it.tier);
  for (const sb of it.subs) sb.v *= SUB_BASE[sb.k](c.to) / SUB_BASE[sb.k](it.tier);
  it.tier = c.to;
  flashT = divine || infin ? 1.2 : 0.8; shake = divine || infin ? 0.5 : 0.3; sfx.awaken();
  if (infin) {
    sfx.myth(); setTimeout(() => sfx.myth(), 350);
    S.stat.infCraft = (S.stat.infCraft || 0) + 1;
    playCraftFx(fromURL, itemIconURL(it), 'inf', itemName(it), '끝없는 힘이 무기에 깃들었어요');
    toast(`제작 성공! ${fullName(it)}`, '#b9a8ff');
    log(`<b class="inf-t">무한의 무기 제작!</b> ${fullName(it)}`, 'great');
  } else if (divine) {
    sfx.myth();
    playCraftFx(fromURL, itemIconURL(it), 'divine', itemName(it), '대천사의 힘이 깃들었어요');
    toast(`제작 성공! ${fullName(it)}`, '#fff4c2');
    log(`신의 장비 제작! <b style="color:#fff4c2">${fullName(it)}</b>`, 'great');
  } else {
    toast(`각성 성공! ${fullName(it)}`, '#ff4d9d');
    log(`각성 성공! <b class="rb">${fullName(it)}</b>`, 'great');
  }
  recalc(); saveState();
}

// ---------- 인챈트 (마법부여사) ----------
let enchId = null;
function renderEnchant() {
  $('tab-btn-enchant').style.display = S.enchanterFreed ? '' : 'none';
  const el = $('enchant-main');
  if (!S.enchanterFreed) { $('enchant-pick').innerHTML = ''; el.innerHTML = ''; return; }
  if (!hasAccess('enchant')) { $('enchant-pick').innerHTML = ''; el.innerHTML = lockedMsg('마법부여사', '인챈트'); return; }
  const list = SLOTS.map(s => S.eq[s.key]).filter(Boolean);
  const sel = findItem(selectedId);
  if (sel && sel.where === 'inv') list.push(sel.it);
  if (!list.find(it => it.id === enchId)) enchId = list.length ? list[0].id : null;
  $('enchant-pick').innerHTML = list.map(it => cellHTML(it, it.id === enchId ? 'sel' : '')).join('');
  const stones = ['fire', 'poison', 'bolt', 'ice', 'mana'].map(k => `<span style="color:${ITEM_DEFS[k].color}"><img src="${itemDefIconURL(k)}" alt="">${S.items[k]}</span>`).join('');
  const f = findItem(enchId);
  if (!f) { el.innerHTML = `<div class="stone-row">${stones}</div><div class="hint">인챈트할 장비를 골라 주세요.</div>`; return; }
  const it = f.it, isW = it.slot === 'weapon';
  const cur = it.ench ? ENCHANTS[it.ench.k] : null;
  const rows = Object.entries(ENCHANTS).filter(([, E]) => E.weapon === isW).map(([k, E]) => {
    const same = it.ench && it.ench.k === k;
    const lv = same ? it.ench.lv + 1 : 1;
    if (same && it.ench.lv >= 3) return `<div class="ench-row" style="--c:${E.color}"><b>${E.name}</b><div>${E.desc(E.vals[2])}</div><span class="max">최대 단계</span></div>`;
    const need = ENCHANT_STONES[lv - 1], have = S.items[E.stone], gold = enchantGold(it, lv);
    return `<div class="ench-row" style="--c:${E.color}">
      <b>${E.name} ${lv}단계</b>
      <div>${E.desc(E.vals[lv - 1])}${it.ench && !same ? ' <span class="warn">(지금 인챈트를 덮어써요)</span>' : ''}</div>
      <div class="cost"><img src="${itemDefIconURL(E.stone)}" alt=""> ${have}/${need}</div>
      ${costBtn(same ? '단계 올리기' : '부여', gold, `data-ench="${k}" ${have < need ? 'data-nomat="1"' : ''}`, 'small')}
    </div>`;
  }).join('');
  el.innerHTML = `<div class="stone-row">${stones}</div>
    <div class="item-name">${fullName(it)}</div>
    <div class="item-meta">${cur ? `지금: <span style="color:${cur.color}">${cur.name} ${it.ench.lv}단계</span>` : '인챈트 없음'} · ${isW ? '무기: 속성 피해' : '방어구: 가시·재생·수호 (여러 부위에 걸면 합산)'}</div>
    ${rows}
    <div class="hint">지역마다 약점 속성이 있어요 (약점 1.5배, 저항 0.5배). 설정 창에서 확인할 수 있어요.</div>
    ${engraveHTML(it)}`;
  el.querySelectorAll('[data-nomat]').forEach(b => { b.disabled = true; });
}
// v0.31: 심연 각인 (마법부여사)
function engraveHTML(it) {
  const n = it.eng || 0, isW = it.slot === 'weapon';
  const eff = k => (isW ? `공격력 +${Math.round(k * ENGRAVE_ATK * 100)}%` : `체력 +${Math.round(k * ENGRAVE_HP * 100)}% · 받는 피해 -${(k * ENGRAVE_DR * 100).toFixed(1)}%`);
  const head = `<h4 class="eng-title">◈ 심연 각인 <small>하드 모드 재화 · 장비마다 최대 ${ENGRAVE_MAX}번 · 인챈트와 따로 겹쳐요</small></h4>`;
  if (n >= ENGRAVE_MAX) return head + `<div class="ench-row" style="--c:#7a3fc0"><b>◈${n} 최대</b><div>${eff(n)}</div></div>`;
  const c = engraveCost(n), have = S.items.abyss || 0;
  return head + `<div class="ench-row" style="--c:#7a3fc0"><b>◈${n} → ◈${n + 1}</b><div>${n ? eff(n) + ' → ' : ''}<b>${eff(n + 1)}</b> (항상 성공)</div>
    <div class="cost"><img src="${itemDefIconURL('abyss')}" alt=""> ${have}/${c.abyss}</div>
    ${costBtn('각인', c.gold, `data-engrave="1" ${have < c.abyss ? 'data-nomat="1"' : ''}`, 'small')}</div>
    ${have ? '' : '<div class="hint">심연석은 하드 모드에서만 나와요 (보스 3~6개).</div>'}`;
}
function doEngrave() {
  const f = findItem(enchId);
  if (!f || !hasAccess('enchant')) return;
  const it = f.it, n = it.eng || 0;
  if (n >= ENGRAVE_MAX) return;
  const c = engraveCost(n);
  if ((S.items.abyss || 0) < c.abyss) { toast('심연석이 부족해요', '#ff5a5a'); sfx.error(); return; }
  if (S.gold < c.gold) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
  S.items.abyss -= c.abyss; S.gold -= c.gold;
  it.eng = n + 1;
  sfx.awaken(); flashT = 0.4;
  toast(`심연 각인 ◈${it.eng}!`, '#b98aff');
  log(`심연 각인 <b style="color:#b98aff">◈${it.eng}</b> · ${fullName(it)}`, 'good');
  recalc(); saveState(); uiDirty = true;
}
function doEnchant(k) {
  const f = findItem(enchId);
  if (!f || !hasAccess('enchant')) return;
  const it = f.it, E = ENCHANTS[k];
  const same = it.ench && it.ench.k === k;
  const lv = same ? it.ench.lv + 1 : 1;
  if (lv > 3) return;
  const need = ENCHANT_STONES[lv - 1], gold = enchantGold(it, lv);
  if (S.items[E.stone] < need) { toast(`${ITEM_DEFS[E.stone].name}이(가) 부족해요!`, '#ff5a5a'); sfx.error(); return; }
  if (S.gold < gold) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
  S.items[E.stone] -= need; S.gold -= gold;
  it.ench = { k, lv }; qEv('ench');
  sfx.awaken();
  toast(`${itemName(it)}에 ${E.name} ${lv}단계 인챈트!`, E.color);
  log(`<span style="color:${E.color}">${E.name} ${lv}단계</span> 인챈트: ${fullName(it)}`, 'good');
  recalc(); saveState();
}

// ---------- 서랍 · 전체화면 ----------
function openDrawer() {
  if (typeof DUEL !== 'undefined' && DUEL.on) { toast('결투 중에는 가방을 열 수 없어요', '#ffcd75'); sfx.error(); return; }
  if (TR) { toast('차원의 탑에서는 가방을 열 수 없어요 · 기본 장비로만 싸워요', '#3ff0e0'); sfx.error(); return; }
  $('drawer').classList.add('open'); document.body.classList.add('drawer-open');
  if (uiStale || uiDirty) { uiStale = false; uiDirty = false; uiLastT = performance.now(); renderUI(); }
}
function closeDrawer() { $('drawer').classList.remove('open'); document.body.classList.remove('drawer-open'); canvas.focus(); }
function toggleDrawer() { $('drawer').classList.contains('open') ? closeDrawer() : openDrawer(); }
function toggleFullscreen() {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => toast('이 화면에서는 전체화면을 쓸 수 없어요', '#8a82a6')); }
  } catch (e) { toast('이 화면에서는 전체화면을 쓸 수 없어요', '#8a82a6'); }
}

// ---------- 클래스 변경 (훈련 교관) ----------
let classPick = null;
function openClassModal() { classPick = null; renderClassModal(); $('class-modal').classList.remove('hide'); }
function closeClassModal() { $('class-modal').classList.add('hide'); canvas.focus(); }
function renderClassModal() {
  const cur = S.cls;
  const weapons = allItems().filter(it => it.slot === 'weapon' && !it.inf && it.tier < INFINITE_TIER);
  const total = weapons.reduce((a, it) => a + sellPrice(it), 0);
  let html = `<p class="hint">지금 클래스: <b>${CLASSES[cur].name}</b> (${WEAPON_TYPES[CLASSES[cur].weapon].name}) · 레벨, 방어구, 골드, 스테이지, 소지품은 그대로 유지돼요.</p>
    <div class="class-grid">${CLASS_KEYS.map(k => `<button class="class-btn ${k === cur ? 'cur' : ''} ${classPick === k ? 'sel' : ''}" data-pick="${k}" ${k === cur ? 'disabled' : ''}>
      <img src="${itemIconURL({ slot: 'weapon', wtype: CLASSES[k].weapon, tier: 2, rarity: 0 })}" alt=""><b>${CLASSES[k].name}${k === cur ? ' (지금)' : ''}</b><span>${WEAPON_TYPES[CLASSES[k].weapon].name} · ${CLASSES[k].desc}</span></button>`).join('')}</div>`;
  if (classPick) {
    html += `<div class="warn-box"><b>${CLASSES[classPick].name}</b>(으)로 바꾸면 아래 무기 ${weapons.length}개가 모두 팔리고 (+${fmt(total)}G), 일반 나무 ${WEAPON_TYPES[CLASSES[classPick].weapon].name}을(를) 받아요.
      <div class="sell-list">${weapons.map(it => `<span style="color:${RARITIES[it.rarity].color}">${escapeHtml(fullName(it))}${it.locked ? ' (잠금)' : ''}</span>`).join(', ') || '없음'}</div>
      ${(() => { const r = typeof skillRefund === 'function' ? skillRefund() : { a1: 0, a2: 0, a3: 0 }; return r.a1 ? `<div class="sell-list">스킬 각성이 초기화돼요 · 돌려받는 재료: <b>각성석 ${r.a1}개</b>${r.a2 ? ` · <b>고급 각성석 ${r.a2}개</b>` : ''}${r.a3 ? ` · <b>최고급 각성석 ${r.a3}개</b>` : ''} (새 직업 스킬로 다시 각성할 수 있어요)</div>` : ''; })()}
      <div class="sell-list">새 직업 스킬: ${SKILLS.map(sk => (CLASS_SKILLS[CLASSES[classPick].weapon] || {})[sk.key] ? CLASS_SKILLS[CLASSES[classPick].weapon][sk.key].name : sk.name).join(' · ')}</div>
      <div class="btns"><button id="btn-class-ok" class="small danger">확인, 클래스 변경</button><button id="btn-class-cancel" class="ghost small">취소</button></div></div>`;
  }
  html += trialHTML();
  $('class-body').innerHTML = html;
}
function changeClass(k) {
  const weapons = allItems().filter(it => it.slot === 'weapon' && !it.inf && it.tier < INFINITE_TIER);
  const total = weapons.reduce((a, it) => a + sellPrice(it), 0);
  const keepInf = allItems().filter(it => it.slot === 'weapon' && (it.inf || it.tier >= INFINITE_TIER));   // ∞ 인피니티 · 무한의 무기는 팔지 않고 가방에 남겨요
  S.inv = S.inv.filter(it => it.slot !== 'weapon').concat(keepInf);
  S.gold += total;
  const rf = typeof resetSkillsForClass === 'function' ? resetSkillsForClass() : { a1: 0, a2: 0, a3: 0 };   // v0.31: 각성 초기화 + 각성석 반환
  if (rf.a1 || rf.a2 || rf.a3) log(`스킬 각성 초기화 · 각성석 ${rf.a1}개${rf.a2 ? ` · 고급 각성석 ${rf.a2}개` : ''}${rf.a3 ? ` · 최고급 각성석 ${rf.a3}개` : ''} 돌려받음`, 'great');
  S.cls = k;
  S.eq.weapon = genItem(0, 0, 'weapon', CLASSES[k].weapon);
  recalc(); hero.hp = stats.hp;
  sfx.awaken(); flashT = 0.5;
  toast(`${CLASSES[k].name}(으)로 전직했어요! (+${fmt(total)}G)`, '#ffe14d');
  log(`클래스 변경: <b>${CLASSES[k].name}</b> · 무기 ${weapons.length}개 판매 (+${fmt(total)}G)`, 'great');
  closeClassModal();
  saveState();
}

// ---------- 레벨 ----------
function gainXp(n) {
  if (S.lv >= LEVEL_MAX) return;
  if (typeof boostOn === 'function' && boostOn() && !TR) n *= 1.2;
  S.xp += Math.round(n);
  let up = false;
  while (S.lv < LEVEL_MAX && S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; up = true; }
  if (S.lv >= LEVEL_MAX) S.xp = 0;
  if (!up) return;
  recalc(); hero.hp = stats.hp;
  sfx.levelup();
  banner = { text: 'LEVEL UP!', sub: `Lv.${S.lv} · 기본 체력 ${fmt(120 * Math.pow(LEVEL_HP, S.lv - 1))}`, life: 1.8, max: 1.8, color: '#73eff7' };
  for (let i = 0; i < 24; i++) parts.push({ x: heroCx() + rand(-12, 12), y: hero.y + rand(0, 28), vx: rand(-10, 10), vy: rand(-80, -30), g: 0, life: 1, max: 1, color: pick(['#73eff7', '#ffe14d', '#ffffff']), size: 2 });
  log(`레벨 업! <b>Lv.${S.lv}</b>`, 'great');
}

// ---------- 최고 장비 한 번에 장착 ----------
function bestEquip() {
  if (TR) return;
  const before = stats.power;
  let changed = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (const s of SLOTS) {
      const cands = S.inv.filter(it => it.slot === s.key && (s.key !== 'weapon' || it.wtype === CLASSES[S.cls].weapon));
      if (!cands.length) continue;
      let best = null, bestP = calcStats().power;
      for (const it of cands) {
        const p = calcStats(Object.assign({}, S.eq, { [s.key]: it })).power;
        if (p > bestP) { bestP = p; best = it; }
      }
      if (best) {
        const prev = S.eq[s.key];
        S.inv = S.inv.filter(x => x !== best);
        S.eq[s.key] = best;
        if (prev) S.inv.push(prev);
        changed++;
      }
    }
  }
  recalc();
  if (changed) { sfx.buy(); toast(`장비 ${changed}개 교체 · 전투력 ${fmt(before)} → ${fmt(stats.power)}`, '#5ad15a'); log(`최고 장비 장착 (${changed}개 교체)`, 'good'); }
  else toast('이미 가장 좋은 장비를 끼고 있어요.', '#8a82a6');
  saveState();
}

// ---------- 개발자 모드 ----------
function unlockDev(pw) {
  if (IS_PC) return false;
  if (pw !== DEV_PASSWORD) { toast('암호가 틀렸어요.', '#ff5a5a'); sfx.error(); return false; }
  S.devUnlocked = true;
  saveState();
  toast('개발자 모드가 켜졌어요! 오른쪽 "개발" 탭을 보세요.', '#73eff7');
  sfx.synth();
  closeSettings();
  uiDirty = true;
  switchTab('dev');
  return true;
}
// v0.34: 개발자 모드 재료 지급 목록 (새 재료 전부 포함)
const DEV_MATS = {
  basic: ['shard', 'fire', 'poison', 'bolt', 'ice', 'mana', 'crystal', 'anvil', 'protect'],
  high: ['awk1', 'awk2', 'divine', 'abyss', 'atk1', 'atk2', 'atk3', 'def1', 'def2', 'def3', 'luck1', 'luck2', 'luck3', 'spd1', 'spd2', 'spd3'],
  inf: ['hardCore', 'infEssence', 'dimSeal', 'godShard', 'secret', 'awk3'],
};
let devBuilt = false;
function renderDev() {
  $('tab-btn-dev').style.display = S.devUnlocked ? '' : 'none';
  if (!S.devUnlocked) { devBuilt = false; return; }
  const box = $('dev-panel');
  if (!devBuilt) {
    devBuilt = true;
    const opt = (arr, f) => arr.map((x, i) => `<option value="${f ? f(x, i) : i}">${typeof x === 'string' ? x : x.name}</option>`).join('');
    box.innerHTML = `
      <div class="dev-box"><h5>우편 보내기 (서버 접속자 전체)</h5>
        ${onServerMode() ? `<div class="dev-grid">
          <label>제목<input id="ml-title" maxlength="30" value="개발자의 선물"></label>
          <label>내용<input id="ml-body" maxlength="200" value="즐거운 모험 되세요!"></label>
          ${[0, 1, 2].map(i => `<label>아이템 ${i + 1}<select id="ml-it${i}"><option value="">없음</option>${['gems'].concat(Object.keys(ITEM_DEFS).filter(k => k !== 'secret')).map(k => `<option value="${k}">${k === 'gems' ? '💎 젬' : ITEM_DEFS[k].name}</option>`).join('')}</select></label><label>개수<input id="ml-n${i}" type="number" min="1" max="9999" value="1"></label>`).join('')}
          <label>골드<input id="ml-gold" type="number" min="0" value="0"></label>
          <label>받을 수 있는 기간(일)<input id="ml-days" type="number" min="1" max="60" value="7"></label>
          <label>관리자 암호<input id="ml-pw" type="password" placeholder="서버 창 / admin.txt"></label>
        </div>
        <h5>장비 첨부 (최대 5종류)</h5>
        <div class="dev-grid">
          <label>부위<select id="mg-slot">${opt(SLOTS, x => x.key)}</select></label>
          <label>무기 종류<select id="mg-wtype"><option value="">받는 사람 클래스 무기</option>${opt(WEAPON_KEYS.map(k => WEAPON_TYPES[k].name), (x, i) => WEAPON_KEYS[i])}</select></label>
          <label>재질<select id="mg-tier">${opt(MATERIALS)}</select></label>
          <label>등급<select id="mg-rar">${opt(RARITIES)}</select></label>
          <label>강화<input id="mg-lvl" type="number" min="0" max="${MAX_ENH}" value="0"></label>
          <label>개수<input id="mg-n" type="number" min="1" max="10" value="1"></label>
        </div>
        <label class="toggle"><input type="checkbox" id="mg-inf"><span></span>∞ 인피니티 무기로 보내기 (개발자 전용 · 부위·재질·등급은 무시하고 무기로 가요)</label>
        <div class="btns"><button class="small ghost" data-dev="mgadd">장비 첨부에 추가</button></div>
        <div id="mg-list" class="mg-list"></div>
        <button class="small" data-dev="mail">우편 보내기</button>
        <h5 style="margin-top:10px">보낸 우편 회수</h5>
        <p class="hint">실수로 보낸 우편을 서버에서 지워요. <b>아직 안 받은 사람은 더 이상 받을 수 없어요</b> (이미 받은 사람 건 되돌릴 수 없어요). 위 "관리자 암호"가 필요해요.</p>
        <div class="btns"><button class="small ghost" data-dev="mailist">보낸 우편 목록 새로고침</button></div>
        <div id="ml-admin"></div>
        <h5 style="margin-top:10px">∞ 개발자 무기 회수 (받은 사람 포함)</h5>
        <p class="hint">실수로 뿌린 <b>∞ 개발자 무기</b>를 이미 받은 사람 세이브에서도 제거해요. 접속자들이 다음에 접속하면(또는 1분 안에) 자동으로 빠져요. <b>제작한 "무한의 무기"는 그대로</b>예요. 위 "관리자 암호"가 필요해요.</p>
        <div class="btns"><button class="small ghost danger" data-dev="purgeinf">${_purgeConfirm ? '정말 회수? 한 번 더 누르기' : '∞ 개발자 무기 전체 회수'}</button></div>` : '<p class="hint">로컬 게임 서버(start-server)로 열었을 때만 보낼 수 있어요.</p>'}
      </div>
      <div class="dev-box"><h5>장비 만들기</h5>
        <div class="dev-grid">
          <label>부위<select id="dv-slot">${opt(SLOTS, x => x.key)}</select></label>
          <label>무기 종류<select id="dv-wtype">${opt(WEAPON_KEYS.map(k => WEAPON_TYPES[k].name), (x, i) => WEAPON_KEYS[i])}</select></label>
          <label>재질<select id="dv-tier">${opt(MATERIALS)}</select></label>
          <label>등급<select id="dv-rar">${opt(RARITIES)}</select></label>
          <label>강화<input id="dv-lvl" type="number" min="0" max="15" value="0"></label>
          <label>개수<input id="dv-cnt" type="number" min="1" max="20" value="1"></label>
        </div>
        <div class="btns"><button data-dev="make" class="small">가방에 만들기</button><button data-dev="set" class="small">이 재질·등급 풀세트 장착</button><button data-dev="clearbag" class="small ghost danger">가방 비우기</button></div>
      </div>
      <div class="dev-box"><h5>골드 · 소모품</h5>
        <div class="btns"><button data-dev="g1" class="small ghost">+1만 G</button><button data-dev="g2" class="small ghost">+100만 G</button><button data-dev="g3" class="small ghost">+1억 G</button>
        <button data-dev="pot" class="small ghost">물약 가득</button><button data-dev="prot" class="small ghost">보호 주문서 +10</button><button data-dev="anvil" class="small ghost">마법 모루</button><button data-dev="free" class="small ghost">마법부여사 구출</button><button data-dev="freetown" class="small ghost">핵심 NPC 구출</button><button data-dev="bag" class="small ghost">가방 120칸</button></div>
        <div class="btns"><button data-dev="mats" class="small ghost">기본 재료 +50</button><button data-dev="mats2" class="small ghost">상위 재료 +50</button><button data-dev="mats3" class="small ghost">무한·최종 재료 +50</button><button data-dev="matsall" class="small">전체 재료 +50</button></div>
      </div>
      <div class="dev-box"><h5>레벨 <small>지금 Lv.${S.lv}</small></h5>
        <div class="btns"><button data-dev="lv1" class="small">레벨 +1</button><button data-dev="lv10" class="small ghost">+10</button><button data-dev="lvmax" class="small ghost">최대 Lv.${LEVEL_MAX}</button>
        <input id="dv-lv" type="number" min="1" max="${LEVEL_MAX}" value="${S.lv}"><button data-dev="lvset" class="small ghost">이 레벨로 바꾸기</button></div>
      </div>
      <div class="dev-box"><h5>스테이지</h5>
        <div class="btns"><input id="dv-stage" type="number" min="1" max="99" value="${S.stage}"><button data-dev="goto" class="small">해금 후 이동</button>
        <button data-dev="boss" class="small ghost">다음 보스 스테이지</button><button data-dev="clear" class="small ghost">지금 스테이지 클리어</button></div>
      </div>
      <div class="dev-box"><h5>치트</h5>
        <div class="dev-toggles">
          ${[['god', '무적'], ['onehit', '한 방에 처치'], ['nocd', '스킬 대기시간 없음'], ['anywhere', '어디서나 상점·대장간'], ['skills', '스킬 전부 해금']]
            .map(([k, n]) => `<label class="toggle"><input type="checkbox" data-devflag="${k}"><span></span>${n}</label>`).join('')}
        </div>
      </div>
      <button data-dev="off" class="small ghost">개발자 모드 끄기</button>`;
  }
  box.querySelectorAll('[data-devflag]').forEach(el => { el.checked = !!S.dev[el.dataset.devflag]; });
  $('dv-wtype').disabled = $('dv-slot').value !== 'weapon';
  if ($('mg-wtype')) { $('mg-wtype').disabled = $('mg-slot').value !== 'weapon'; renderMailGear(); }
  if ($('ml-admin')) fetchAdminMails();   // v0.38: 보낸 우편 목록 자동 로드
}
// v0.25.14: 우편에 장비 첨부
let mailGear = [];
const gearMaxLvl = tier => (tier >= INFINITE_TIER ? MAX_ENH : tier >= DIVINE_TIER ? 30 : tier >= AWAKEN_TIER ? 25 : 20);
function mailGearName(g) {
  const slot = SLOTS.find(s => s.key === g.slot); if (!slot) return '?';
  if (g.inf) return `<span class="rb">∞ ${g.wtype && INF_NAMES[g.wtype] ? INF_NAMES[g.wtype] : '인피니티 (클래스 무기)'}${g.lvl ? ' +' + g.lvl : ''}</span>`;
  const noun = g.slot === 'weapon' ? (g.wtype && WEAPON_TYPES[g.wtype] ? WEAPON_TYPES[g.wtype].name : '클래스 무기') : slot.noun;
  const R = RARITIES[clamp(g.rar | 0, 0, RARITIES.length - 1)];
  return `<span style="color:${R.color}">${MATERIALS[clamp(g.tier | 0, 0, MATERIALS.length - 1)].name} ${noun}${g.lvl ? ' +' + g.lvl : ''}</span> (${R.name}) ×${g.n}`;
}
function renderMailGear() {
  const el = $('mg-list'); if (!el) return;
  el.innerHTML = mailGear.length ? mailGear.map((g, i) => `<div class="mg-row">${mailGearName(g)} <button class="small ghost" data-dev="mgdel${i}">빼기</button></div>`).join('') : '<p class="hint">첨부한 장비가 없어요.</p>';
}
function addMailGear() {
  if (mailGear.length >= 5) { toast('장비는 5종류까지 첨부할 수 있어요', '#ff5a5a'); return; }
  const slot = $('mg-slot').value, rar = +$('mg-rar').value;
  let tier = +$('mg-tier').value;
  if (tier >= INFINITE_TIER && slot !== 'weapon') { tier = DIVINE_TIER; toast('무한 등급은 무기만 있어요 (신성으로 바꿨어요)', '#ffcd75'); }
  const lvl = clamp(parseInt($('mg-lvl').value, 10) || 0, 0, gearMaxLvl(tier)), n = clamp(parseInt($('mg-n').value, 10) || 1, 1, 10);
  if ((parseInt($('mg-lvl').value, 10) || 0) > lvl) toast(`${MATERIALS[tier].name} 장비는 +${lvl}까지만 돼요`, '#ffcd75');
  if ($('mg-inf') && $('mg-inf').checked) { mailGear.push({ slot: 'weapon', wtype: $('mg-wtype').value, tier: DIVINE_TIER, rar: TRANS, lvl: clamp(parseInt($('mg-lvl').value, 10) || 0, 0, MAX_ENH), n: 1, inf: true }); renderMailGear(); return; }
  mailGear.push({ slot, wtype: slot === 'weapon' ? $('mg-wtype').value : '', tier, rar, lvl, n });
  renderMailGear();
}
async function sendMail() {
  const items = {};
  for (const i of [0, 1, 2]) { const k = $('ml-it' + i).value, n = Math.floor(+$('ml-n' + i).value || 0); if (k && n > 0) items[k] = (items[k] || 0) + n; }
  const body = { password: $('ml-pw').value, title: $('ml-title').value, body: $('ml-body').value, items, gear: mailGear, gold: +$('ml-gold').value || 0, days: +$('ml-days').value || 7 };
  try {
    const r = await fetch('/api/mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) { toast(j.error || '보내지 못했어요', '#ff5a5a'); sfx.error(); return; }
    toast('우편을 보냈어요! 서버 접속자 모두가 받을 수 있어요', '#73eff7'); sfx.buy(); mailGear = []; renderMailGear();
    fetchMail(); fetchAdminMails();
  } catch (e) { toast('서버에 연결할 수 없어요', '#ff5a5a'); }
}
// v0.38: 보낸 우편 회수 (개발자)
let adminMails = [];
let _purgeConfirm = false;
async function purgeAllInf() {
  const pw = $('ml-pw') ? $('ml-pw').value : '';
  if (!pw) { toast('위 "관리자 암호" 칸에 암호를 넣어 주세요', '#ff9f5a'); sfx.error(); renderDev(); return; }
  if (!_purgeConfirm) { _purgeConfirm = true; renderDev(); setTimeout(() => { _purgeConfirm = false; if ($('ml-admin')) renderDev(); }, 4000); return; }
  _purgeConfirm = false;
  try {
    const r = await fetch('/api/mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ purge: 'inf', password: pw }) });
    const j = await r.json();
    if (!r.ok) { toast(j.error || '회수하지 못했어요', '#ff5a5a'); sfx.error(); renderDev(); return; }
    if (j.purgeInf) purgeInfWeapons(j.purgeInf);   // 내 세이브에서도 즉시
    toast('∞ 개발자 무기 회수를 켰어요 · 접속자들은 다음 접속/1분 내 제거돼요', '#7fd34a'); sfx.buy();
  } catch (e) { toast('서버에 연결할 수 없어요', '#ff5a5a'); }
  renderDev();
}
async function fetchAdminMails() {
  if (!onServerMode() || !$('ml-admin')) return;
  try { const r = await fetch('/api/mail', { cache: 'no-store' }); const j = await r.json(); adminMails = j.mails || []; renderMailAdmin(); }
  catch (e) { toast('서버에 연결할 수 없어요', '#ff5a5a'); }
}
function renderMailAdmin() {
  const el = $('ml-admin'); if (!el) return;
  if (!adminMails.length) { el.innerHTML = '<p class="hint">서버에 남아있는(아직 안 만료된) 우편이 없어요.</p>'; return; }
  el.innerHTML = adminMails.map(m => {
    const its = [];
    if (m.gold) its.push(fmt(m.gold) + 'G');
    for (const [k, n] of Object.entries(m.items || {})) its.push((ITEM_DEFS[k] ? ITEM_DEFS[k].name : k) + ' ' + n);
    if (Array.isArray(m.gear)) for (const g of m.gear) its.push(mailGearName(g) + (g.inf ? ' ∞' : ''));
    return `<div class="mg-row"><span><b>${escapeHtml(m.title || '선물')}</b> · ${its.join(', ') || '내용 없음'}</span><button class="small ghost danger" data-dev="mrecall:${m.id}">회수</button></div>`;
  }).join('');
}
async function recallMail(id) {
  const pw = $('ml-pw') ? $('ml-pw').value : '';
  if (!pw) { toast('위 "관리자 암호" 칸에 암호를 넣고 눌러 주세요', '#ff9f5a'); sfx.error(); return; }
  try {
    const r = await fetch('/api/mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ del: id, password: pw }) });
    const j = await r.json();
    if (!r.ok) { toast(j.error || '회수하지 못했어요', '#ff5a5a'); sfx.error(); return; }
    toast('우편을 회수했어요 · 아직 안 받은 사람은 더 못 받아요', '#7fd34a'); sfx.buy();
    fetchAdminMails();
  } catch (e) { toast('서버에 연결할 수 없어요', '#ff5a5a'); }
}
function devAction(act) {
  if (act === 'mail') { sendMail(); return; }
  if (act === 'mgadd') { addMailGear(); return; }
  if (act.startsWith('mgdel')) { mailGear.splice(+act.slice(5), 1); renderMailGear(); return; }
  if (act === 'mailist') { fetchAdminMails(); return; }
  if (act.startsWith('mrecall:')) { recallMail(act.slice(8)); return; }
  if (act === 'purgeinf') { purgeAllInf(); return; }
  const num = (id, a, b) => clamp(parseInt($(id).value, 10) || a, a, b);
  if (act === 'make' || act === 'set') {
    const slot = $('dv-slot').value, wtype = $('dv-wtype').value, tier = +$('dv-tier').value, rar = +$('dv-rar').value, lvl = num('dv-lvl', 0, MAX_ENH);
    if (act === 'make') {
      const n = num('dv-cnt', 1, 20);
      let made = 0;
      const tt = slot === 'weapon' ? tier : Math.min(tier, DIVINE_TIER);   // 무한은 무기만
      for (let i = 0; i < n && S.inv.length < S.invCap; i++) { const it = genItem(tt, rar, slot, wtype); it.lvl = Math.min(lvl, gearMaxLvl(tt)); S.inv.push(it); made++; }
      toast(made ? `${made}개 만들었어요` : '가방이 가득 찼어요', made ? '#73eff7' : '#ff5a5a');
    } else {
      for (const s of SLOTS) { const tt = s.key === 'weapon' ? tier : Math.min(tier, DIVINE_TIER); const it = genItem(tt, rar, s.key, wtype); it.lvl = Math.min(lvl, gearMaxLvl(tt)); S.eq[s.key] = it; }
      toast(`${RARITIES[rar].name} ${MATERIALS[tier].name} 풀세트 장착!`, RARITIES[rar].color);
      recalc(); hero.hp = stats.hp;
    }
  }
  else if (act === 'lv1' || act === 'lv10' || act === 'lvmax' || act === 'lvset') {
    const to = clamp(act === 'lvset' ? num('dv-lv', 1, LEVEL_MAX) : act === 'lvmax' ? LEVEL_MAX : S.lv + (act === 'lv1' ? 1 : 10), 1, LEVEL_MAX), up = to > S.lv;
    S.lv = to; S.xp = 0; recalc(); hero.hp = stats.hp;
    if (up) { sfx.levelup(); banner = { text: 'LEVEL UP!', sub: `Lv.${S.lv}`, life: 1.8, max: 1.8, color: '#73eff7' }; } toast(`레벨을 ${S.lv}(으)로 바꿨어요`, '#73eff7');
  }
  else if (act === 'clearbag') { S.inv = []; selectedId = null; toast('가방을 비웠어요'); }
  else if (act === 'g1') S.gold += 1e4;
  else if (act === 'g2') S.gold += 1e6;
  else if (act === 'g3') S.gold += 1e8;
  else if (act === 'pot') S.items.potion = POTION_MAX;
  else if (act === 'prot') S.items.protect += 10;
  else if (act === 'mats') { for (const k of DEV_MATS.basic) S.items[k] = (S.items[k] || 0) + 50; }
  else if (act === 'mats2') { for (const k of DEV_MATS.high) S.items[k] = (S.items[k] || 0) + 50; }
  else if (act === 'mats3') { for (const k of DEV_MATS.inf) S.items[k] = (S.items[k] || 0) + 50; }
  else if (act === 'matsall') { for (const k of [...DEV_MATS.basic, ...DEV_MATS.high, ...DEV_MATS.inf]) S.items[k] = (S.items[k] || 0) + 50; toast('모든 재료 +50', '#73eff7'); }
  else if (act === 'anvil') S.items.anvil = 1;
  else if (act === 'free') { S.enchanterFreed = true; toast('마법부여사가 마을에 왔어요'); }
  else if (act === 'freetown') { S.smithFreed = S.trainerFreed = S.museumFreed = true; toast('대장장이·훈련 교관·박물관장이 마을에 왔어요', '#e8b04f'); uiDirty = true; }
  else if (act === 'bag') S.invCap = Math.max(S.invCap, 120);
  else if (act === 'goto') { const n = num('dv-stage', 1, 99); S.maxStage = Math.max(S.maxStage, n); enterField(n); }
  else if (act === 'boss') { const n = Math.ceil((S.stage + (isBossStage(S.stage) && scene === 'boss' ? 1 : 0)) / BOSS_EVERY) * BOSS_EVERY; S.maxStage = Math.max(S.maxStage, n); S.stage = n; enterBoss(); }
  else if (act === 'clear') {
    if (!inCombat()) { toast('사냥터에서만 쓸 수 있어요'); return; }
    for (const m of world.mons) if (!m.dead) { m.dead = true; m.deadT = 0; }
    world.kills = world.total; world.bossDead = true; world.eprojs = []; world.hazards = [];
    Sound.setTrack(fieldTrack());
    checkClear();
  }
  else if (act === 'off') { S.devUnlocked = false; switchTab('bag'); toast('개발자 모드를 껐어요. 설정에서 다시 켤 수 있어요.'); }
  sfx.buy();
  uiDirty = true;
  saveState();
}

// ---------- 행동 ----------
function equip(id) {
  if (TR) return;
  const f = findItem(id);
  if (!f || f.where !== 'inv') return;
  const it = f.it, prev = S.eq[it.slot];
  if (it.slot === 'weapon' && it.wtype !== CLASSES[S.cls].weapon) { toast(`${WEAPON_TYPES[it.wtype].name}은(는) ${CLASSES[it.wtype].name} 무기예요. 훈련 교관에게서 클래스를 바꿀 수 있어요.`, '#ff9f5a'); sfx.error(); return; }
  S.inv.splice(f.idx, 1);
  S.eq[it.slot] = it;
  if (prev) S.inv.push(prev);
  sfx.buy();
  log(`${fullName(it)} 장착`);
  // v0.37: 초월·무한 무기 고유 스킬 안내 (1회)
  if (it.slot === 'weapon' && (it.tier >= INFINITE_TIER || it.rarity >= TRANS) && !S.tierSkillSeen) {
    S.tierSkillSeen = true;
    const inf = it.tier >= INFINITE_TIER;
    toast(inf ? '무한 무기 고유 스킬: 공격 시 공허 낙뢰!' : '초월 등급 무기 고유 스킬: 공격 시 낙뢰!', inf ? '#b9a8ff' : '#ffe14d');
    log(`<b style="color:${inf ? '#b9a8ff' : '#ffe14d'}">등급 고유 스킬 해금!</b> ${inf ? '무한 무기는 공격할 때 공허 낙뢰' : '초월 등급 무기는 공격할 때 낙뢰'}가 적을 내리쳐요`, 'great');
  }
  recalc();
}
function unequip(id) {
  if (TR) return;
  const f = findItem(id);
  if (!f || f.where !== 'eq') return;
  if (S.inv.length >= S.invCap) { toast('가방이 가득 찼어요!', '#ff5a5a'); return; }
  S.eq[f.slot] = null;
  S.inv.push(f.it);
  recalc();
}
function sell(id) {
  const f = findItem(id);
  if (!f || f.where !== 'inv') return;
  if (f.it.locked) { toast('잠근 장비는 팔 수 없어요', '#8a82a6'); return; }
  const price = sellPrice(f.it);
  S.gold += price;
  S.inv.splice(f.idx, 1);
  sfx.coin();
  log(`${fullName(f.it)} 판매 (+${fmt(price)}G)`, 'dim');
  selectedId = null;
  uiDirty = true;
}
function sellJunk() {
  const keep = [], sold = [];
  for (const it of S.inv) (it.rarity === 0 && it.lvl === 0 ? sold : keep).push(it);
  if (!sold.length) { toast('판매할 일반 장비가 없어요.'); return; }
  const total = sold.reduce((s, it) => s + sellPrice(it), 0);
  S.inv = keep; S.gold += total;
  sfx.coin();
  log(`일반 장비 ${sold.length}개 판매 (+${fmt(total)}G)`, 'dim');
  toast(`${sold.length}개 판매 · +${fmt(total)}G`);
  if (!findItem(selectedId)) selectedId = null;
  uiDirty = true;
}
function sortBag() {
  S.inv.sort((a, b) => b.tier - a.tier || b.rarity - a.rarity || a.slot.localeCompare(b.slot) || (a.wtype || '').localeCompare(b.wtype || '') || b.lvl - a.lvl);
  uiDirty = true;
}

// ---------- 이벤트 ----------
let bulkMode = false;
const bulkSel = new Set();
function bulkQuick(kind) {
  if (kind === 'none') { bulkSel.clear(); return; }
  for (const it of S.inv) {
    if (it.locked || it.lvl > 0) continue;
    let ok = false;
    if (kind === 'common') ok = it.rarity === 0;
    else if (kind === 'low') ok = it.rarity <= 1;
    else if (kind === 'weak') ok = (it.slot === 'weapon' && it.wtype !== CLASSES[S.cls].weapon) || calcStats(Object.assign({}, S.eq, { [it.slot]: it })).power < stats.power;
    if (ok) bulkSel.add(it.id);
  }
}
function bulkSell() {
  const sel = S.inv.filter(it => bulkSel.has(it.id) && !it.locked);
  if (!sel.length) return;
  const total = sel.reduce((a, it) => a + sellPrice(it), 0);
  S.inv = S.inv.filter(it => !sel.includes(it));
  S.gold += total;
  sfx.coin(); sfx.buy();
  toast(`${sel.length}개 판매 · +${fmt(total)}G`);
  log(`일괄 판매 ${sel.length}개 (+${fmt(total)}G)`, 'dim');
  bulkSel.clear(); bulkMode = false;
  if (!findItem(selectedId)) selectedId = null;
  saveState();
}
function onCellClick(e) {
  const c = e.target.closest('.cell[data-id]');
  if (!c) return;
  if (bulkMode && c.closest('#bag-grid')) {
    const id = +c.dataset.id, it = S.inv.find(x => x.id === id);
    if (!it) return;
    if (it.locked) { toast('잠근 장비예요. 정보에서 잠금을 풀 수 있어요.', '#8a82a6'); return; }
    bulkSel.has(id) ? bulkSel.delete(id) : bulkSel.add(id);
    uiDirty = true; return;
  }
  selectedId = +c.dataset.id;
  uiDirty = true;
}
$('equip-row').addEventListener('click', onCellClick);
$('bag-grid').addEventListener('click', onCellClick);
$('detail').addEventListener('click', e => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'equip') equip(selectedId);
  else if (act === 'unequip') unequip(selectedId);
  else if (act === 'sell') sell(selectedId);
  else if (act === 'lock') { const f = findItem(selectedId); if (f) { f.it.locked = !f.it.locked; toast(f.it.locked ? '잠갔어요 (판매·합성에서 빠져요)' : '잠금을 풀었어요'); uiDirty = true; saveState(); } }
  else if (act === 'enhance') { enhTargetId = selectedId; switchTab('enhance'); uiDirty = true; }
});
$('enh-pick').addEventListener('click', e => {
  const c = e.target.closest('.cell[data-id]');
  if (c) { enhTargetId = +c.dataset.id; uiDirty = true; }
});
$('enh-main').addEventListener('click', e => { if (e.target.closest('#btn-enh')) doEnhance(); });
$('synth-list').addEventListener('click', e => {
  const b = e.target.closest('button[data-synth]');
  if (!b) return;
  const g = synthGroupsCache[+b.dataset.synth];
  if (g) { synthesize(g); saveState(); }
});
$('btn-synth-all').addEventListener('click', synthAll);
$('shop-list').addEventListener('click', e => {
  const b = e.target.closest('button[data-buy]');
  if (b) buy(b.dataset.buy);
});
$('btn-sort').addEventListener('click', sortBag);
$('btn-bulk').addEventListener('click', e => { bulkMode = !bulkMode; bulkSel.clear(); uiDirty = true; e.target.blur(); });
$('bulk-bar').addEventListener('click', e => {
  const b = e.target.closest('[data-bulk]');
  if (!b) return;
  const k = b.dataset.bulk;
  if (k === 'sell') bulkSell();
  else if (k === 'cancel') { bulkMode = false; bulkSel.clear(); }
  else bulkQuick(k);
  uiDirty = true;
});
$('skills').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.skill != null) useSkill(+b.dataset.skill);
  if (b.dataset.special) useSpecial();
  if (b.dataset.ult) useUlt();
  if (b.dataset.potion) usePotion();
  b.blur();
});
document.addEventListener('click', e => {
  if (e.target.closest('[data-auto]')) { toggleAuto(); e.target.closest('[data-auto]').blur(); return; }
  if (e.target.closest('[data-farm]')) { cycleFarm(); e.target.closest('[data-farm]').blur(); return; }
  const g = e.target.closest('[data-go]');
  if (g) { if (g.dataset.go === 'town') enterTown(); else if (g.dataset.go === 'retry') retryStage(); else enterField(S.stage); g.blur(); }
  const st = e.target.closest('[data-stage]');
  if (st) { S.stage = clamp(S.stage + +st.dataset.stage, 1, S.maxStage); uiDirty = true; }
  const hd = e.target.closest('[data-hard]');
  if (hd) { S.hard = !S.hard; toast(S.hard ? `하드 모드 ON · 몬스터가 ${HARD_SHIFT}스테이지 위만큼 강하고 보상이 좋아요` : '하드 모드 OFF', S.hard ? '#ff5a6a' : '#8a82a6'); uiDirty = true; hd.blur(); }
});
$('btn-settings').addEventListener('click', e => { openSettings(); e.target.blur(); });
document.addEventListener('change', e => { if (e.target.id === 'auto-adv') { S.auto.advance = e.target.checked; saveState(); e.target.blur(); } });
$('btn-close-settings').addEventListener('click', closeSettings);
$('settings').addEventListener('click', e => { if (e.target.id === 'settings') closeSettings(); });
let resetArmed = false;
$('settings-body').addEventListener('change', e => {
  const id = e.target.id;
  if (id === 'opt-bgm') S.bgm = e.target.checked;
  if (id === 'auto-buff') S.autoCfg.buff = e.target.checked;
  if (id === 'opt-sfx') S.sfx = e.target.checked;
  if (id === 'opt-shake') S.shakeOn = e.target.checked;
  if (id === 'opt-autopot') S.autoPotion = e.target.checked;
  if (id === 'opt-ctrl') { setCtrlMode(e.target.value, true); renderSettings(); }
  if (id === 'opt-tb') { touchUi.size = e.target.value; applyTouchUi(); }
  if (id === 'opt-stick') { touchUi.stick = +e.target.value; applyTouchUi(); }
  if (id === 'opt-vib') { touchUi.vib = e.target.checked ? 1 : 0; applyTouchUi(); }
  if (id === 'opt-lefty') { touchUi.lefty = e.target.checked; applyTouchUi(); }
  if (id === 'opt-ta') { touchUi.alpha = e.target.value; applyTouchUi(); }
  if (id === 'opt-hidetitle') S.hideTitle = e.target.checked;
  if (id === 'gfx-low') { gfx.low = e.target.checked; gfx.asked = true; saveGfx(); return; }
  if (id === 'fx-calm') S.fx.calm = e.target.checked;
  if (id === 'fx-crittext') S.fx.critText = e.target.checked;
  if (id === 'fx-critflash') S.fx.critFlash = e.target.checked;
  if (id === 'fx-critsound') S.fx.critSound = e.target.checked;
  if (id === 'opt-dps') { S.dpsOn = e.target.checked; dpsLog = []; dpsT0 = T; dpsPeak = 0; toast(S.dpsOn ? 'DPS 표시를 켰어요' : 'DPS 표시를 껐어요'); }
  if (id === 'opt-dmgfmt') { S.dmgFull = e.target.value === '1'; toast(S.dmgFull ? '데미지를 전부 보여 줘요 (18,000)' : '데미지를 줄여서 보여 줘요 (1.8만)'); }
  Sound.applyVol(); saveState();
});
$('settings-body').addEventListener('input', e => {
  if (e.target.id === 'opt-move') { const v = +e.target.value; S.moveSet = v >= MOVE_CAP * 100 ? 0 : v; $('move-v').textContent = S.moveSet ? S.moveSet + '%' : '최대'; saveState(); }
  if (e.target.id === 'auto-potat') { S.autoCfg.potAt = +e.target.value; $('potat-v').textContent = S.autoCfg.potAt + '%'; saveState(); }
  if (e.target.id === 'vol-bgm') S.bgmVol = +e.target.value;
  if (e.target.id === 'vol-sfx') { S.sfxVol = +e.target.value; }
  Sound.applyVol();
});
$('settings-body').addEventListener('click', e => {
  if (e.target.dataset.gfxfps) { gfx.fps = +e.target.dataset.gfxfps; gfx.asked = true; saveGfx(); renderSettings(); return; }
  if (e.target.dataset.fxlvl) { S.fx.lvl = +e.target.dataset.fxlvl; saveState(); renderSettings(); return; }
  if (e.target.dataset.ost) { try { localStorage.setItem('prpg-ost', e.target.dataset.ost); } catch (x) { /* 무시 */ } if (typeof OST !== 'undefined') OST.stop(); renderSettings(); toast(ostNew() ? '새 배경음악으로 바꿨어요' : '옛날 배경음악으로 바꿨어요', '#ffe14d'); return; }
  if (e.target.dataset.tex) { setTexPack(e.target.dataset.tex); applyUi32(); renderSkillbar(); renderSettings(); toast(isRetro() ? '레트로 그래픽으로 바꿨어요' : '새 그래픽으로 바꿨어요', '#ffe14d'); return; }
  if (e.target.dataset.fxsize) { S.fx.size = +e.target.dataset.fxsize; saveState(); renderSettings(); return; }
  if (e.target.dataset.farmset) { S.farm = +e.target.dataset.farmset; saveState(); renderSettings(); uiDirty = true; return; }
  if (e.target.id === 'btn-story-intro') { closeSettings(); Story.play('intro', markStorySeen); return; }
  if (e.target.id === 'btn-story-end' && S.trueEnding) { closeSettings(); Story.play('ending', () => { S.storyFlags.ending = true; saveState(); }); return; }
  if (e.target.id === 'btn-rename') { const n = ($('rename').value || '').trim().slice(0, NAME_MAX); if (n) { S.name = n; saveState(); toast(`이름을 '${n}'(으)로 바꿨어요`); uiDirty = true; } return; }
  if (e.target.id === 'btn-save-now') { saveState(); toast(`${currentSlot}번 슬롯에 저장했어요`); return; }
  if (e.target.id === 'btn-to-title') { backToTitle(); return; }
  if (e.target.id === 'btn-code-now') { $('code-now').innerHTML = `<div class="code-box"><textarea readonly id="code-cur">${encodeSave(S)}</textarea><button id="btn-copy-cur" class="small">복사</button></div>`; $('code-cur').select(); return; }
  if (e.target.id === 'btn-copy-cur') { const ta = $('code-cur'); ta.select(); try { navigator.clipboard.writeText(ta.value).then(() => toast('세이브 코드를 복사했어요'), () => toast('코드를 직접 복사해 주세요', '#8a82a6')); } catch (er) { toast('코드를 직접 복사해 주세요', '#8a82a6'); } return; }
  if (e.target.id !== 'btn-reset') return;
  if (!resetArmed) {
    resetArmed = true;
    e.target.textContent = '정말요? 한 번 더 누르면 모두 지워져요';
    setTimeout(() => { resetArmed = false; if (e.target.isConnected) e.target.textContent = '처음부터 다시하기'; }, 3000);
    return;
  }
  resetting = true;
  try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* 무시 */ }
  location.reload();
});
$('settings-body').addEventListener('click', e => { if (e.target.id === 'btn-dev-unlock') unlockDev($('dev-pw').value); });
$('settings-body').addEventListener('keydown', e => { if (e.target.id === 'dev-pw' && e.key === 'Enter') unlockDev(e.target.value); });
$('settings-body').addEventListener('click', e => { if (e.target.id === 'btn-redeem') redeemCode($('redeem-code').value); });
$('settings-body').addEventListener('keydown', e => { if (e.target.id === 'redeem-code' && e.key === 'Enter') redeemCode(e.target.value); });
$('dev-panel').addEventListener('click', e => { const b = e.target.closest('[data-dev]'); if (b) { devAction(b.dataset.dev); b.blur(); } });
$('dev-panel').addEventListener('change', e => {
  const f = e.target.dataset.devflag;
  if (f) { S.dev[f] = e.target.checked; uiDirty = true; saveState(); }
  if (e.target.id === 'dv-slot') $('dv-wtype').disabled = e.target.value !== 'weapon';
});
$('btn-best').addEventListener('click', e => { bestEquip(); e.target.blur(); });
document.querySelectorAll('.bag-sub button').forEach(b => b.addEventListener('click', () => { bagView = b.dataset.view; uiDirty = true; b.blur(); }));
$('items-grid').addEventListener('click', e => { const c = e.target.closest('[data-item]'); if (c) { selItemKey = c.dataset.item; uiDirty = true; } });
$('item-detail').addEventListener('click', e => {
  const b = e.target.closest('[data-use]'); if (b) { if (b.dataset.use === 'potion') usePotion(); else useBuff(b.dataset.use); return; }
  const sm = e.target.closest('[data-sellmat]');
  if (sm) { const k = sm.dataset.sellmat, p = itemSellPrice(k); if ((S.items[k] || 0) < 1) return; S.items[k]--; S.gold += p; toast(`${ITEM_DEFS[k].name} 판매 · +${fmt(p)}G`, '#ffcd75'); log(`${ITEM_DEFS[k].name} 판매 (+${fmt(p)}G)`, 'dim'); if (S.items[k] <= 0) selItemKey = null; uiDirty = true; saveState(); return; }
  const sa = e.target.closest('[data-sellmatall]');
  if (sa) { const k = sa.dataset.sellmatall, n = S.items[k] || 0, p = itemSellPrice(k) * n; if (n < 1) return; S.items[k] = 0; S.gold += p; toast(`${ITEM_DEFS[k].name} ${n}개 판매 · +${fmt(p)}G`, '#ffcd75'); log(`${ITEM_DEFS[k].name} ${n}개 판매 (+${fmt(p)}G)`, 'dim'); selItemKey = null; uiDirty = true; saveState(); }
});
$('anvil-box').addEventListener('click', e => { if (e.target.closest('[data-buyanvil]')) buyAnvil(); });
$('anvil-box').addEventListener('change', e => {
  if (e.target.id === 'anvil-on') S.autoSynth.on = e.target.checked;
  if (e.target.id === 'anvil-max') S.autoSynth.max = +e.target.value;
  saveState();
});
$('awaken-pick').addEventListener('click', e => { const c = e.target.closest('.cell[data-id]'); if (c) { awakenId = +c.dataset.id; uiDirty = true; } });
$('awaken-main').addEventListener('click', e => { if (e.target.closest('#btn-awaken')) doAwaken(); });
$('enchant-pick').addEventListener('click', e => { const c = e.target.closest('.cell[data-id]'); if (c) { enchId = +c.dataset.id; uiDirty = true; } });
$('enchant-main').addEventListener('click', e => { const b = e.target.closest('[data-ench]'); if (b) doEnchant(b.dataset.ench); if (e.target.closest('[data-engrave]')) doEngrave(); });
$('btn-bag').addEventListener('click', e => { toggleDrawer(); e.target.blur(); });
$('btn-close-drawer').addEventListener('click', closeDrawer);
$('btn-full').addEventListener('click', e => { toggleFullscreen(); e.target.blur(); });
$('title-body').addEventListener('click', e => {
  const b = e.target.closest('[data-t]');
  if (b) { titleAction(b.dataset.t, +b.dataset.slot || null); return; }
  const c = e.target.closest('[data-cls]');
  if (c) { titleView.cls = c.dataset.cls; document.querySelectorAll('.class-btn').forEach(x => x.classList.toggle('sel', x === c)); return; }
  if (e.target.id === 'btn-create') createChar();
});
$('class-body').addEventListener('click', e => {
  const tb = e.target.closest('[data-trial]'); if (tb && !tb.disabled) { enterTrial(tb.dataset.trial); return; }
  const p = e.target.closest('[data-pick]');
  if (p) { classPick = p.dataset.pick; renderClassModal(); return; }
  if (e.target.id === 'btn-class-ok' && classPick) changeClass(classPick);
  if (e.target.id === 'btn-class-cancel') { classPick = null; renderClassModal(); }
});
$('btn-close-class').addEventListener('click', closeClassModal);
$('title-body').addEventListener('change', e => { if (e.target.id === 'imp-slot') { titleView.importSlot = +e.target.value; titleView.confirmImp = false; } });
canvas.addEventListener('pointerdown', () => { if (scene !== 'title') canvas.focus(); });

function switchTab(name) {
  openDrawer();
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
  if (uiStale) { uiStale = false; uiDirty = false; uiLastT = performance.now(); renderUI(); }
}
document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => { switchTab(b.dataset.tab); b.blur(); }));

setInterval(() => (window.requestIdleCallback ? requestIdleCallback(saveState, { timeout: 2000 }) : saveState()), 5000);   // v0.25.8: 한가할 때 저장 (끊김 줄이기)
window.addEventListener('beforeunload', saveState);


// ===================== v0.10: 도전과제 =====================
let achT = 2;
const rewardText = r => [r.gold ? fmt(r.gold) + 'G' : '', r.gems ? '💎' + r.gems : '', ...Object.entries(r.items || {}).map(([k, n]) => `${ITEM_DEFS[k].name} ×${n}`)].filter(Boolean).join(', ');
function checkAch() {
  if (!S || scene === 'title') return;
  const got = [];
  for (const a of ACHIEVEMENTS) {
    if (S.ach[a.id]) continue;
    let v = 0; try { v = a.v(S); } catch (e) { v = 0; }
    if (v < a.goal) continue;
    S.ach[a.id] = Date.now();
    if (a.reward.gold) S.gold += a.reward.gold;
    S.gems = (S.gems || 0) + GEM_ACH;
    for (const [k, n] of Object.entries(a.reward.items || {})) addItem(k, n);
    got.push(a);
    log(`도전과제 달성! <b style="color:#ffe14d">${a.name}</b> · 보상 ${rewardText(a.reward)}`, 'great');
  }
  if (!got.length) return;
  sfx.levelup();
  if (got.length > 2) toast(`도전과제 ${got.length}개 달성! (서랍의 도전 탭)`, '#ffe14d');
  else for (const a of got) toast(`도전과제 달성! ${a.name} · ${rewardText(a.reward)} · 💎${GEM_ACH}`, '#ffe14d');
  floaters.push({ x: heroCx(), y: hero.y - 26, text: '도전과제 달성!', color: '#ffe14d', size: 10, life: 1.6, max: 1.6 });
  uiDirty = true; saveState();
}
function renderAch() {
  const el = $('ach-list');
  if (!el || !S) return;
  const done = ACHIEVEMENTS.filter(a => S.ach[a.id]).length;
  el.innerHTML = `<div class="ach-head">달성 <b>${done}</b> / ${ACHIEVEMENTS.length}</div>` + ACH_CATS.map(c => `<h4>${c}</h4>` + ACHIEVEMENTS.filter(a => a.cat === c).map(a => {
    const ok = !!S.ach[a.id];
    if (a.hidden && !ok) return `<div class="ach hidden"><b>???</b><span>숨겨진 도전과제</span></div>`;
    let v = 0; try { v = a.v(S); } catch (e) { v = 0; }
    const prog = !ok && a.goal >= 10 ? `<div class="ach-bar"><i style="width:${Math.min(100, v / a.goal * 100)}%"></i></div><small>${fmt(Math.min(v, a.goal))} / ${fmt(a.goal)}</small>` : '';
    return `<div class="ach ${ok ? 'done' : ''}"><b>${ok ? '✓ ' : ''}${a.name}</b><span>${a.desc}</span>${prog}<em>보상: ${rewardText(a.reward)} · 💎${GEM_ACH}</em></div>`;
  }).join('')).join('');
}

// ===================== v0.10: 마을 NPC 수다 =====================
let talkQ = [], talkT = 3, bubble = null;
function queueTalk(lines) { const keys = townSpots().map(t => t.key); talkQ.push(...lines.filter(([k]) => keys.includes(k))); }
function pickTalk() {
  const keys = townSpots().map(t => t.key), near = nearSpot();
  const any = list => list.filter(([k]) => keys.includes(k) && (!near || near.key !== k));
  const r = Math.random();
  const dvn = divineCount(S.eq), hasDivine = dvn > 0 || allItems().some(it => it.tier >= DIVINE_TIER);
  if (hasDivine && r < 0.45) {
    if (dvn >= 5 && Math.random() < 0.5) { const c = any(DIVINE_FULL_TALK); if (c.length) { talkQ.push(pick(c)); return; } }
    if (auraR >= TRANS && Math.random() < 0.3) { const c = any(TRANS_TALK); if (c.length) { talkQ.push(pick(c)); return; } }
    const dparts = Object.keys(DIVINE_ADMIRE).filter(k => S.eq[k] && S.eq[k].tier >= DIVINE_TIER);
    if (dparts.length) { const k = pick(dparts), [who, fn] = DIVINE_ADMIRE[k]; if (keys.includes(who) && (!near || near.key !== who)) { talkQ.push([who, fn(itemName(S.eq[k]))]); return; } }
  }
  if (S.maxStage >= DIVINE_STAGE && !S.secretSeen && !hasDivine && r < 0.4) {
    const lv = S.maxStage >= 96 ? 2 : S.maxStage >= 90 ? 1 : 0;
    const c = any(SECRET_HINTS[lv]); if (c.length) { talkQ.push(pick(c)); return; }
  }
  if (S.secretSeen && r < 0.12) { const c = any(SECRET_FOUND_TALK); if (c.length) { talkQ.push(pick(c)); return; } }
  if (r < 0.3) { const ch = pick(NPC_CHATS); if (ch.every(([k]) => keys.includes(k))) { talkQ.push(...ch); return; } }
  if (r < 0.45 && isBossStage(S.stage) && keys.includes('trainer')) { talkQ.push(['trainer', `${S.stage}스테이지는 보스다. 물약 챙겨!`]); return; }
  if (r < 0.55 && auraR >= MYTH) { talkQ.push(['smith', auraR >= TRANS ? '그건... 초월 장비?! 손이 떨리는군' : '그 장비... 신화잖아?!']); return; }
  const k = pick(keys.filter(x => !near || near.key !== x));
  if (k && NPC_TALK[k]) talkQ.push([k, pick(NPC_TALK[k])]);
}
function updateTownTalk(dt) {
  if (scene !== 'town') { bubble = null; talkQ = []; return; }
  if (bubble) { bubble.life -= dt; if (bubble.life > 0) return; bubble = null; talkT = talkQ.length ? 0.35 : rand(4, 8); }
  talkT -= dt;
  if (talkT > 0) return;
  if (!talkQ.length) pickTalk();
  const next = talkQ.shift();
  if (next) { bubble = { key: next[0], text: next[1], life: 2.2 + next[1].length * 0.09 }; sfx.talk(); }
  else talkT = 3;
}
function drawTalkBubble() {
  if (!bubble) return;
  const sp = townSpots().find(t => t.key === bubble.key);
  if (!sp) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `${Math.round(8 * SCALE)}px Galmuri11, Galmuri9, monospace`;
  const tw = ctx.measureText(bubble.text).width / SCALE; ctx.restore();
  const w = Math.ceil(tw) + 12, h = 15, cx = sp.x + 16;
  const x = Math.round(clamp(cx - w / 2, cam + 2, cam + W - w - 2)), y = GROUND - 69 + Math.round(Math.sin(T * 3) * 0.6);
  const al = Math.min(1, bubble.life * 3);
  ctx.globalAlpha = al;
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#f4f4f4'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(cx - 2, y + h + 1, 4, 1); ctx.fillRect(cx - 1, y + h + 2, 2, 1);
  ctx.fillStyle = '#f4f4f4'; ctx.fillRect(cx - 2, y + h, 4, 1); ctx.fillRect(cx - 1, y + h + 1, 2, 1);
  text(bubble.text, x + w / 2, y + 3, '#1a1c2c', 8, 'center', false);
  ctx.globalAlpha = 1;
}

// ===================== v0.10: 스테이지 선택 =====================
function renderStageSel() {
  const max = S.maxStage, reg = n => REGIONS[regionIndex(n)];
  const btn = n => `<button class="stage-btn ${n === S.stage ? 'cur' : ''} ${isBossStage(n) ? 'boss' : ''}" data-gostage="${n}" ${n > max ? 'disabled' : ''}>${n}</button>`;
  const rows = [];
  for (let r = 0; r < BASE_REGIONS; r++) {
    const a = r * 5 + 1;
    if (a > max) { rows.push(`<div class="stage-row locked"><span class="sr-name">??? </span><span class="hint">${a}스테이지에 도착하면 열려요</span></div>`); break; }
    rows.push(`<div class="stage-row"><span class="sr-name">${REGIONS[r].name}</span>${[0, 1, 2, 3, 4].map(i => btn(a + i)).join('')}</div>`);
  }
  $('stage-body').innerHTML = `
    <div class="set-row stage-quick">
      <button class="small" data-gostage="1">1스테이지</button>
      <button class="small" data-gostage="${Math.min(max, 100)}">최고 ${Math.min(max, 100)}</button>
      ${S.secretSeen ? `<button class="small secret-btn" data-gostage="${Math.min(max, randi(1, SECRET_STAGE_MAX))}">비밀의 땅 (1~${SECRET_STAGE_MAX})</button>` : ''}
    </div>
    <div class="set-row"><input id="stage-input" type="number" min="1" max="${Math.min(max, 100)}" placeholder="스테이지 번호 (1~${Math.min(max, 100)})"><button class="small" id="btn-stage-go">이동</button></div>
    ${endlessSectionHTML()}
    ${typeof rushSectionHTML === 'function' ? rushSectionHTML() : ''}
    <div class="stage-list">${rows.join('')}</div>`;
}
function openStageSel() { if (scene !== 'town') return; renderStageSel(); $('stage-modal').classList.remove('hide'); setTimeout(() => { const i = $('stage-input'); if (i) i.focus(); }, 0); }
function closeStageSel() { $('stage-modal').classList.add('hide'); canvas.focus(); }
function goStage(n) {
  n = Math.floor(+n);
  if (!n || n < 1) return;
  if (n > S.maxStage) { toast(`아직 ${n}스테이지에 가 본 적이 없어요 (최고 ${S.maxStage})`, '#ff5a5a'); sfx.error(); return; }
  S.stage = n; uiDirty = true; saveState(); closeStageSel();
  toast(`스테이지 ${n} · ${REGIONS[regionIndex(n)].name}`, '#ffe14d');
}
$('stage-body').addEventListener('click', e => { const b = e.target.closest('[data-gostage]'); if (b && !b.disabled) goStage(b.dataset.gostage); if (e.target.id === 'btn-stage-go') goStage($('stage-input').value); if (e.target.id === 'btn-endless') startEndless(); if (e.target.id === 'btn-rush' && typeof startRush === 'function') startRush(); });
$('stage-body').addEventListener('keydown', e => { if (e.target.id === 'stage-input' && e.key === 'Enter') goStage(e.target.value); });
$('btn-close-stage').addEventListener('click', closeStageSel);
document.addEventListener('click', e => { if (e.target.closest('[data-stagesel]')) openStageSel(); });

// ===================== v0.10: 업데이트 내역 =====================
function openChangelog() {
  const unspoil = t => t.replace(/창조신의 그림자/g, boss100Name()).replace(/종말의 거신/g, boss80Name());
  $('changelog-body').innerHTML = CHANGELOG.map(c => (LANG === 'en' ? { v: c.v, items: c.en } : c)).filter(c => c.items).map((c, i) => `<section class="${i === 0 ? 'cl-new' : ''}"><h4>${c.v}${i === 0 ? ' <span class="tag">최신</span>' : ''}</h4><ul>${c.items.map(t => `<li>${unspoil(t)}</li>`).join('')}</ul></section>`).join('');
  $('changelog-modal').classList.remove('hide');
}
$('btn-close-changelog').addEventListener('click', () => { $('changelog-modal').classList.add('hide'); canvas.focus(); });
$('btn-changelog').addEventListener('click', openChangelog);
try { if (localStorage.getItem('prpg-ctrl') && localStorage.getItem('prpg-seen-ver') !== VERSION) { localStorage.setItem('prpg-seen-ver', VERSION); setTimeout(openChangelog, 400); } } catch (e) { /* 무시 */ }

// ===================== v0.10: 외형 =====================
function lookEditorHTML(look, prevId) {
  const lockedHc = i => i >= 8 && !(S && S.tower && S.tower.cos && S.tower.cos[i]);
  return `<canvas class="look-prev" id="${prevId}" width="80" height="80"></canvas><div class="look-parts">${LOOK_PARTS.map(P => `<div class="look-row"><span>${P.name}</span>${P.list.map((v, i) => P.k === 'hc' && lockedHc(i) ? '' :
    P.color ? `<button class="swatch ${look[P.k] === i ? 'sel' : ''}" data-lk="${P.k}" data-lv="${i}" style="background:${v}" title="${P.name} ${i + 1}"></button>`
      : `<button class="ghost small look-opt ${look[P.k] === i ? 'sel' : ''}" data-lk="${P.k}" data-lv="${i}">${v}</button>`).join('')}</div>`).join('')}</div>`;
}
function drawLookPreview(id, look) {
  const cv = $(id); if (!cv) return;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 64, 64);
  const pv = heroSprite({}, false, look); if (pv.hd32) g.drawImage(pv, 10, 3, 40, 40, 0, 0, 80, 80); else g.drawImage(pv, 0, 0, 80, 80);
}
function openLook() {
  $('look-body').innerHTML = `<div class="look-wrap">${lookEditorHTML(S.look, 'look-prev-game')}</div><p class="hint">투구를 쓰면 머리는 일부만 보여요. 멀티에서도 친구에게 그대로 보여요.</p>`;
  drawLookPreview('look-prev-game', S.look);
  $('look-modal').classList.remove('hide');
}
function lookClick(e, look, prevId, rerender) {
  const b = e.target.closest('[data-lk]'); if (!b) return;
  look[b.dataset.lk] = +b.dataset.lv; rerender(); drawLookPreview(prevId, look);
}
$('look-body').addEventListener('click', e => lookClick(e, S.look, 'look-prev-game', () => { openLook(); saveState(); }));
$('title-body').addEventListener('click', e => { if (e.target.closest('#new-look')) lookClick(e, titleView.look, 'look-prev-new', () => { const nm = $('new-name').value; renderTitle(); $('new-name').value = nm; }); });
$('btn-close-look').addEventListener('click', () => { $('look-modal').classList.add('hide'); canvas.focus(); });
$('settings-body').addEventListener('click', e => { if (e.target.id === 'btn-tut-again') { closeSettings(); S.tut = { step: 0, done: false, tips: {} }; tutStart = true; enterTown(); } if (e.target.id === 'btn-look') { closeSettings(); openLook(); } if (e.target.id === 'btn-changelog2') { closeSettings(); openChangelog(); } });






// ===================== v0.17: 출석 보상 =====================
// 하루에 처음 접속하면 7일 출석판에서 다음 칸을 받아요 (빠져도 이어서)
function dailyRewards() {
  const g = monsterStats(Math.max(1, S.maxStage), false).gold;
  return [
    { gold: Math.round(g * 30) },
    { items: { potion: 3 } },
    { items: { protect: 1 } },
    { gold: Math.round(g * 60) },
    S.enchanterFreed ? { items: { fire: 2, ice: 2, bolt: 2 } } : { items: { potion: 5 } },
    { gold: Math.round(g * 100) },
    S.maxStage > ENH_CRYSTAL_STAGE ? { items: { awk1: 1, crystal: 5 }, gems: 20 } : { items: { awk1: 1 }, gems: 20 },
  ];
}
const todayStr = () => new Date().toDateString();
function checkDaily() {
  if (S && S.boxDay !== todayStr()) { S.boxDay = todayStr(); S.boxBuys = 0; }
  if (!S || scene === 'title' || TR) return;
  S.daily = S.daily || { last: '', day: 0, total: 0 };
  if (S.daily.last === todayStr()) return;
  openDaily();
}
function openDaily() {
  const R = dailyRewards(), d = S.daily.day % 7;
  $('daily-body').innerHTML = `<p class="hint" style="text-align:center">매일 처음 접속하면 다음 칸을 받아요. 하루 빠져도 이어서 받을 수 있어요. (누적 ${S.daily.total}일)</p>
    <div class="daily-grid">${R.map((r, i) => `<div class="daily-cell ${i < d ? 'got' : i === d ? 'today' : ''}"><em>${i + 1}일차</em><b>${rewardText(r)}</b>${i < d ? '<span>받음</span>' : i === d ? '<span>오늘</span>' : ''}</div>`).join('')}</div>
    <button class="big-btn" id="btn-daily">오늘의 보상 받기</button>`;
  $('daily-modal').classList.remove('hide');
}
$('daily-body').addEventListener('click', e => {
  if (e.target.id !== 'btn-daily') return;
  if (S.daily.last === todayStr()) { $('daily-modal').classList.add('hide'); return; }
  const r = dailyRewards()[S.daily.day % 7];
  if (r.gold) S.gold += r.gold;
  for (const [k, n] of Object.entries(r.items || {})) addItem(k, n);
  if (r.gems) addGems(r.gems);
  S.daily.last = todayStr(); S.daily.day = (S.daily.day + 1) % 7; S.daily.total++;
  sfx.levelup(); toast(`출석 보상: ${rewardText(r)}`, '#ffe14d');
  $('daily-modal').classList.add('hide'); canvas.focus();
  uiDirty = true; saveState();
});

// ===================== v0.17: 우편함 =====================
const onServerMode = () => /^https?:$/.test(location.protocol) && !(window.claude && window.claude.use);
let mailList = [], mailT = 0;
async function fetchMail() {
  if (!onServerMode()) return;
  try {
    const r = await fetch('/api/mail', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    mailList = Array.isArray(j.mails) ? j.mails : [];
    if (j.purgeInf) purgeInfWeapons(j.purgeInf);   // v0.38.2: ∞ 개발자 무기 회수
    updateMailBtn();
    if (!$('mail-modal').classList.contains('hide')) renderMail();
  } catch (e) { /* 서버가 꺼져 있으면 조용히 넘어가요 */ }
}
// v0.38.2: 관리자가 회수를 켜면, 접속자 세이브에서 개발자 ∞ 무기만 제거 (제작한 무한 무기는 그대로)
function purgeInfWeapons(stamp) {
  if (!S || (S.purgeSeen || 0) >= stamp) return;
  S.purgeSeen = stamp;
  let n = 0;
  if (S.eq) for (const k in S.eq) { const it = S.eq[k]; if (it && it.inf) { S.eq[k] = null; n++; } }
  if (Array.isArray(S.inv)) { const before = S.inv.length; S.inv = S.inv.filter(it => !(it && it.inf)); n += before - S.inv.length; }
  if (n) { recalc(); if (hero) hero.hp = Math.min(hero.hp, stats.hp); toast('개발자 ∞ 무기가 회수되었어요', '#ff9f5a'); log('관리자가 개발자 ∞ 무기를 회수했어요 (제작한 무한 무기는 그대로예요)', 'bad'); uiDirty = true; }
  saveState();
}
const unclaimed = () => (S && S.mailGot ? mailList.filter(m => !S.mailGot[m.id]) : []);
function updateMailBtn() {
  const b = $('btn-mail'); if (!b) return;
  b.style.display = onServerMode() ? '' : 'none';
  const n = unclaimed().length;
  b.innerHTML = `우편${n ? ` <span class="mail-badge">${n}</span>` : ''}`;
}
function renderMail() {
  const list = mailList.slice().reverse();
  $('mail-body').innerHTML = list.length ? list.map(m => {
    const got = S.mailGot && S.mailGot[m.id], left = Math.max(0, Math.ceil((m.expires - Date.now()) / 86400000));
    const its = Object.entries(m.items || {}).filter(([k]) => ITEM_DEFS[k]).map(([k, n]) => `${ITEM_DEFS[k].name} ×${n}`);
    if (m.gold) its.unshift(fmt(m.gold) + 'G');
    if (Array.isArray(m.gear)) for (const g of m.gear) its.push(mailGearName(g));
    return `<div class="mail-row ${got ? 'got' : ''}"><b>${escapeHtml(m.title)}</b><span>${escapeHtml(m.body || '')}</span><em>${its.join(', ')} · ${left}일 남음</em>
      <button class="small" data-mail="${escapeHtml(m.id)}" ${got ? 'disabled' : ''}>${got ? '받음' : '받기'}</button></div>`;
  }).join('') : '<p class="hint">받은 우편이 없어요.</p>';
}
$('mail-body').addEventListener('click', e => {
  const b = e.target.closest('[data-mail]'); if (!b || b.disabled) return;
  const m = mailList.find(x => x.id === b.dataset.mail); if (!m) return;
  S.mailGot = S.mailGot || {};
  if (S.mailGot[m.id]) return;
  if (TR) { toast('차원의 탑에서는 우편을 받을 수 없어요', '#ff5a5a'); return; }
  const gear = Array.isArray(m.gear) ? m.gear.slice(0, 5).filter(g => SLOTS.some(s => s.key === g.slot)) : [];
  const need = gear.reduce((a, g) => a + clamp(g.n | 0, 1, 10), 0);
  if (need && S.inv.length + need > S.invCap) { toast(`가방 자리가 ${need}칸 필요해요 (지금 ${S.invCap - S.inv.length}칸 남음)`, '#ff5a5a'); sfx.error(); return; }
  S.mailGot[m.id] = Date.now();
  for (const g of gear) {
    const tier = clamp(g.tier | 0, 0, g.slot === 'weapon' ? INFINITE_TIER : DIVINE_TIER), rar = clamp(g.rar | 0, 0, RARITIES.length - 1);
    const wtype = g.slot === 'weapon' && WEAPON_TYPES[g.wtype] ? g.wtype : null;
    if (g.inf) { const it = makeInfinity(wtype || CLASSES[S.cls].weapon, g.lvl); S.inv.push(it); log(`<b class="rb">∞ ${itemName(it)}</b>을(를) 받았어요!`, 'great'); banner = { text: '∞ INFINITY', sub: itemName(it), life: 3, max: 3, color: '#ff9ff3' }; sfx.myth && sfx.myth(); continue; }
    for (let i = 0; i < clamp(g.n | 0, 1, 10); i++) {
      const it = genItem(tier, rar, g.slot, wtype);
      it.lvl = clamp(g.lvl | 0, 0, gearMaxLvl(tier));
      if (typeof codexGear === 'function') codexGear(it);
      S.inv.push(it);
    }
    log(`우편으로 ${mailGearName(g)} 받음`, 'great');
  }
  if (need) recalc();
  if (m.gold) S.gold += Math.max(0, Math.min(+m.gold || 0, 1e12));
  for (const [k, n] of Object.entries(m.items || {})) { if (k === 'gems') addGems(Math.max(1, Math.min(+n || 1, 9999))); else if (ITEM_DEFS[k]) addItem(k, Math.max(1, Math.min(+n || 1, 9999))); }
  sfx.buy(); toast(`우편 받음: ${m.title}`, '#73eff7');
  uiDirty = true; saveState(); renderMail(); updateMailBtn();
});
$('btn-mail').addEventListener('click', () => { if (!S || scene === 'title') return; renderMail(); $('mail-modal').classList.remove('hide'); fetchMail(); });
$('btn-close-mail').addEventListener('click', () => { $('mail-modal').classList.add('hide'); canvas.focus(); });

// ===================== v0.15: 키 설정 =====================
function K(act) { return (BINDS[act] || []).filter(Boolean).map(keyLabel); }
function Kb(act) { return K(act).map(x => `<b>${x}</b>`).join('/') || '<b>(없음)</b>'; }
function renderKeysHelp() {
  const el = document.querySelector('.keys-help'); if (!el) return;
  el.innerHTML = `<span>${Kb('left')} ${Kb('right')} 이동</span><span>${Kb('run')} 달리기</span><span>${Kb('dodge')} 회피</span><span>${Kb('jump')} 점프</span>
    <span>${Kb('down')} 발판 아래로</span><span>${Kb('attack')} 공격</span><span>${['sk1', 'sk2', 'sk3', 'sk4'].map(Kb).join(' ')} 스킬 · ${Kb('special')} 전용 스킬</span>
    <span>${Kb('ult')} 필살기</span><span>${Kb('auto')} 자동 사냥</span><span>${Kb('potion')} 회복 물약</span><span>${Kb('talk')} NPC</span><span>${Kb('bag')} 가방</span><span>${Kb('full')} 전체화면</span>`;
}
function keysHTML() {
  return `<div class="keys-table">${KEY_ACTIONS.map(A => `<div class="kt-row"><span>${A.name}</span>${Array.from({ length: KEY_SLOTS }, (_, i) => {
    const c = (BINDS[A.k] || [])[i], wait = rebinding && rebinding.act === A.k && rebinding.slot === i;
    return `<button class="key-slot ${wait ? 'wait' : ''} ${c ? '' : 'empty'}" data-bind="${A.k}" data-slot="${i}">${wait ? '키를 누르세요…' : c ? keyLabel(c) : '+'}</button>`;
  }).join('')}</div>`).join('')}</div>
  <p class="hint">칸을 누르고 원하는 키를 누르세요. Esc는 취소, Backspace는 지우기. 다른 동작이 쓰던 키면 서로 바꿔요.</p>
  <button class="ghost small" id="btn-keys-reset">기본값으로 되돌리기</button>`;
}
function finishRebind(code) {
  const { act, slot } = rebinding; rebinding = null;
  if (code === 'Escape') { renderSettings(); return; }
  if (code === 'Backspace' || code === 'Delete') { BINDS[act][slot] = null; }
  else {
    const old = (BINDS[act] || [])[slot] || null;
    // 다른 동작이 쓰던 키면 서로 바꿔요
    for (const a of Object.keys(BINDS)) { const i = BINDS[a].indexOf(code); if (i >= 0 && !(a === act && i === slot)) BINDS[a][i] = old; }
    BINDS[act] = BINDS[act] || []; BINDS[act][slot] = code;
    toast(`${KEY_ACTIONS.find(x => x.k === act).name}: ${keyLabel(code)}`, '#73eff7');
  }
  for (const a of Object.keys(BINDS)) BINDS[a] = BINDS[a].slice(0, KEY_SLOTS);
  input.left = input.right = input.attack = input.down = input.run = false;
  rebuildKeys(); tutShown = ''; renderSettings();
}
$('settings-body').addEventListener('click', e => {
  const b = e.target.closest('[data-bind]');
  if (b) { rebinding = { act: b.dataset.bind, slot: +b.dataset.slot }; renderSettings(); return; }
  if (e.target.id === 'btn-keys-reset') { BINDS = JSON.parse(JSON.stringify(DEFAULT_KEYS)); rebuildKeys(); tutShown = ''; toast('키를 기본값으로 되돌렸어요'); renderSettings(); }
});

// ===================== v0.14: 성기사 동료 =====================
function freePaladin(c) {
  S.paladinFreed = true;
  sfx.clear(); shake = 0.3;
  for (let i = 0; i < 24; i++) parts.push({ x: c.x + 13, y: c.y + 16, vx: rand(-90, 90), vy: rand(-140, -40), g: 300, life: 0.8, max: 0.8, color: pick(['#c0d0dc', '#ffd86b', '#ffffff']), size: 2 });
  banner = { text: '구출 성공!', sub: '성기사가 동료가 되었어요 · 이제 같이 싸워요', life: 2.8, max: 2.8, color: '#ffd86b' };
  log('<b>성기사</b>를 구출했어요! 필드에서 함께 싸우고, 마을에서 <b>동료 강화</b>를 할 수 있어요.', 'great');
  toast('성기사가 동료가 되었어요!', '#ffd86b');
  spawnAlly(c.x + 6);
  uiDirty = true; saveState();
}
function spawnAlly(x) {
  if (!S.paladinFreed || S.ally.on === false || TR || world.trial || !inCombat()) { ally = null; return; }
  ally = { x: x != null ? x : hero.x - 18, y: hero.y, w: 14, h: 28, vy: 0, onGround: false, face: 1, atkT: 0.5, swing: 0, taunt: 0, tauntCd: 4, walk: 0 };
}
function allyTarget(m) {
  if (!ally || m.boss || ally.taunt <= 0 || Math.abs(m.x + m.w / 2 - (ally.x + 7)) > 150) return null;
  return { x: ally.x + 7, y: ally.y, face: ally.face };
}
function updateAlly(dt) {
  if (!ally) return;
  if (hero.dead) return;
  const ax = ally.x + 7;
  const tgt = world.mons.filter(m => !m.dead && !m.mirror && Math.abs(m.x + m.w / 2 - ax) < 150 && Math.abs(m.y - ally.y) < 60)
    .sort((a, b) => Math.abs(a.x - ax) - Math.abs(b.x - ax))[0];
  let goal = heroCx() - hero.face * 22, speed = 80;
  if (tgt) { goal = tgt.x + tgt.w / 2 - Math.sign(tgt.x + tgt.w / 2 - ax || 1) * (tgt.w / 2 + 8); speed = 95; }
  if (Math.abs(heroCx() - ax) > 170) { burst(ax, ally.y + 14, 8, '#ffd86b'); ally.x = hero.x - hero.face * 18; ally.y = hero.y; ally.vy = 0; }
  const d = goal - (ally.x + 7);
  if (Math.abs(d) > 4) { ally.x += Math.sign(d) * Math.min(Math.abs(d), speed * dt); ally.face = Math.sign(d); ally.walk += dt; } else ally.walk = 0;
  ally.x = clamp(ally.x, level.wall || 0, level.w - (level.wall || 0) - 14);
  // v0.19: 하늘을 날지 않게 진짜 중력과 발판 충돌로 움직여요
  ally.w = 14; ally.h = 28; ally.vy = ally.vy || 0;
  if (ally.onGround && hero.onGround && hero.y + 12 < ally.y && Math.abs(heroCx() - (ally.x + 7)) < 70) { ally.vy = -255; ally.onGround = false; ally.plat = null; }
  physStep(ally, dt);
  // 높은 곳·구덩이처럼 못 따라가는 곳이면 잠시 뒤 주인공 옆으로 순간이동
  const stuck = Math.abs(hero.y - ally.y) > 40 || ally.y > GROUND + 20;
  ally.stuckT = stuck && hero.onGround ? (ally.stuckT || 0) + dt : 0;
  if (ally.stuckT > 1.5 || ally.y > H + 20) { burst(ally.x + 7, ally.y + 14, 8, '#ffd86b'); ally.x = hero.x - hero.face * 18; ally.y = hero.y; ally.vy = 0; ally.stuckT = 0; }
  ally.atkT -= dt; ally.swing = Math.max(0, ally.swing - dt);
  if (tgt && Math.abs(tgt.x + tgt.w / 2 - (ally.x + 7)) < tgt.w / 2 + 16 && ally.atkT <= 0) {
    ally.atkT = 0.9; ally.swing = 0.22; ally.face = Math.sign(tgt.x + tgt.w / 2 - (ally.x + 7)) || ally.face;
    allyHitting = true; damageMon(tgt, allyMult(S.ally.lv), ally.face, 0.8, false); allyHitting = false;
  }
  // 도발: 주변 적이 잠깐 성기사를 노려요
  ally.tauntCd -= dt; ally.taunt = Math.max(0, ally.taunt - dt);
  if (ally.tauntCd <= 0 && tgt) {
    ally.tauntCd = ALLY_TAUNT_CD; ally.taunt = ALLY_TAUNT;
    floaters.push({ x: ally.x + 7, y: ally.y - 12, text: '도발!', color: '#ffd86b', size: 9, life: 0.8, max: 0.8 });
  }
}
const ALLY_EQ = { helmet: { tier: 2, rarity: 3 }, armor: { tier: 2, rarity: 3 }, gloves: { tier: 2, rarity: 3 }, boots: { tier: 2, rarity: 3 } };
const ALLY_LOOK = { hs: 0, hc: 2, sc: 0, ec: 0, cc: 1 };
function drawAlly() {
  if (!ally) return;
  const hs = heroSprite(ALLY_EQ, ally.walk > 0 ? Math.floor(T * 9) % 4 : 0, ALLY_LOOK);
  const x = Math.round(ally.x - 9), y = Math.round(ally.y - 4);
  shadow(ally.x + 7, 16, ally.y + 28);
  if (ally.taunt > 0) { ctx.globalAlpha = 0.3 + Math.sin(T * 10) * 0.15; ctx.fillStyle = '#ffd86b'; ctx.fillRect(ally.x - 6, ally.y - 4, 26, 34); ctx.globalAlpha = 1; }
  drawSpr(hs, x, y, 2, ally.face < 0);
  // 방패와 검
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(ally.x + 7 - ally.face * 9 - 3, ally.y + 9, 6, 9);
  ctx.fillStyle = '#ffd86b'; ctx.fillRect(ally.x + 7 - ally.face * 9 - 2, ally.y + 10, 4, 7);
  if (ally.swing > 0) drawArc(ally.x + 7 + ally.face * 4, ally.y + 12, 20, ally.face, 1 - ally.swing / 0.22, '#fff4c2', 2);
  else { ctx.fillStyle = '#e8e6f0'; ctx.fillRect(ally.x + 7 + ally.face * 7, ally.y + 4, 1, 12); }
  text(`성기사 Lv.${S.ally.lv}`, ally.x + 7, ally.y - 12, '#ffd86b', 7, 'center');
}

// ===================== v0.14: NPC 창 (성기사 · 차원술사) =====================
function openNpc(key) {
  renderNpc(key);
  $('npc-modal').classList.remove('hide');
  $('npc-modal').dataset.key = key;
}
function closeNpc() { $('npc-modal').classList.add('hide'); canvas.focus(); }
function renderNpc(key) {
  if (key === 'museum') { renderMuseum(); return; }
  if (key === 'arcane') { renderArcane(); return; }
  if (key === 'paladin') {
    const lv = S.ally.lv, max = lv >= ALLY_MAX, cost = allyCost(lv);
    $('npc-title').textContent = '성기사 · 동료 강화';
    $('npc-body').innerHTML = `<p class="hint">"구해 준 은혜는 검으로 갚겠소." 필드와 보스방에서 같이 싸우고, ${ALLY_TAUNT_CD}초마다 주변 일반 몬스터를 도발해요 (보스에게는 안 통해요).</p>
      <div class="ally-toggle"><span>같이 다니기</span><button class="small ${S.ally.on === false ? '' : 'on'}" id="btn-ally-on">${S.ally.on === false ? '꺼짐 · 마을에서 기다려요' : '켜짐 · 같이 싸워요'}</button></div>
      <div class="ally-card"><b>성기사 Lv.${lv}</b> <small>/ ${ALLY_MAX}</small>
        <span>공격력: 내 공격력의 <b>${Math.round(allyMult(lv) * 100)}%</b>${max ? '' : ` → ${Math.round(allyMult(lv + 1) * 100)}%`}</span>
        <span>도발: ${ALLY_TAUNT}초 동안 주변 일반 몬스터가 성기사를 노려요 · 성기사 공격은 치명타가 안 터져요</span></div>
      ${max ? '<p class="hint">최대 레벨이에요!</p>' : costBtn('동료 강화', cost, 'id="btn-ally-up"', 'big-btn')}`;
    return;
  }
  // 차원술사
  const T0 = S.tower;
  $('npc-title').textContent = '차원술사 · 차원의 탑';
  $('npc-body').innerHTML = `<p class="hint">"다른 차원에서는 네 장비도 레벨도 소용없지. 맨몸으로 올라가 보겠나?"</p>
    <ul class="tower-rules"><li>본편 장비·레벨·스킬은 잠시 보관되고, <b>기본 무기</b>와 스킬 1개로 시작해요</li>
      <li>${TOWER_FLOORS}층까지 · 층을 깰 때마다 <b>증강 3개 중 1개</b> · 5층마다 보스 · 보스를 깨면 <b>장비 진화</b> (철 → 미스릴 → 용린)</li>
      <li>쓰러지면 끝! 도달한 층만큼 <b>차원 조각</b>을 받아요 (10층 ${towerShards(10)}개 · ${TOWER_FLOORS}층 ${towerShards(TOWER_FLOORS)}개)</li></ul>
    <div class="tower-stat">최고 기록 <b>${T0.best}층</b> · 도전 ${T0.runs}번 · 차원 조각 <b class="shard-n">${T0.shards}</b></div>
    <button class="big-btn" id="btn-tower-go">차원의 탑 입장 (무료)</button>
    <h4>차원 조각 교환</h4>
    <div class="tower-shop">${TOWER_SHOP.map(x => {
      const owned = x.look != null && T0.cos[x.look], left = x.day ? x.day - towerDaily(x.key) : null, locked = x.need && S.maxStage < x.need;
      const note = locked ? ` <small>(최고 ${x.need - 1}스테이지 클리어 후)</small>` : left != null ? ` <small>(오늘 ${left}/${x.day})</small>` : '';
      return `<div class="ts-row"><span>${x.name}${x.n > 1 ? ' ×' + x.n : ''}${note}</span><button class="small" data-tshop="${x.key}" ${owned || locked || left === 0 || T0.shards < x.cost ? 'disabled' : ''}>${owned ? '보유 중' : x.cost + ' 조각'}</button></div>`;
    }).join('')}</div>`;
}
$('npc-body').addEventListener('click', e => {
  const key = $('npc-modal').dataset.key;
  if (e.target.closest('#btn-ally-up')) {
    const cost = allyCost(S.ally.lv);
    if (S.ally.lv >= ALLY_MAX) return;
    if (S.gold < cost) { toast('골드가 부족해요!', '#ff5a5a'); sfx.error(); return; }
    S.gold -= cost; S.ally.lv++; sfx.levelup();
    toast(`성기사 Lv.${S.ally.lv}!`, '#ffd86b'); uiDirty = true; saveState(); renderNpc(key);
  }
  if (e.target.closest('#btn-ally-on')) { S.ally.on = S.ally.on === false; sfx.click && sfx.click(); toast(S.ally.on ? '성기사가 같이 다녀요' : '성기사가 마을에서 기다려요', '#ffd86b'); saveState(); renderNpc(key); }
  if (e.target.closest('#btn-tower-go')) { closeNpc(); towerStart(); }
  const b = e.target.closest('[data-tshop]');
  if (b && !b.disabled) {
    const x = TOWER_SHOP.find(t => t.key === b.dataset.tshop);
    if (S.tower.shards < x.cost || (x.day && towerDaily(x.key) >= x.day) || (x.need && S.maxStage < x.need)) return;
    S.tower.shards -= x.cost;
    if (x.day) towerDaily(x.key, 1);
    if (x.look != null) { S.tower.cos[x.look] = 1; toast(`${x.name} 해금! 설정 → 외형 바꾸기`, '#3ff0e0'); }
    else { addItem(x.key, x.n); toast(`${x.name} ×${x.n} 교환!`, '#3ff0e0'); }
    sfx.buy(); uiDirty = true; saveState(); renderNpc(key);
  }
});
$('btn-close-npc').addEventListener('click', closeNpc);

// ===================== v0.14: 차원의 탑 =====================
// 하루 교환 횟수 (기기 날짜 기준)
function towerDaily(key, add = 0) {
  const today = new Date().toDateString();
  if (!S.tower.daily || S.tower.daily.d !== today) S.tower.daily = { d: today, c: {} };
  if (add) S.tower.daily.c[key] = (S.tower.daily.c[key] || 0) + add;
  return S.tower.daily.c[key] || 0;
}
function towerStart() {
  if (scene !== 'town') return;
  TR = {
    floor: 0, augs: {}, coins: 0, atkN: 0, grow: 0, curse: 0, phoenixUsed: false, guardT: 0, ending: false, gear: 0, gearTier: 0, enh: 0,
    backup: { inv: S.inv, eq: S.eq, lv: S.lv, xp: S.xp, skillLv: S.skillLv, maxStage: S.maxStage, stage: S.stage, trainAtk: S.trainAtk, trainHp: S.trainHp, potion: S.items.potion, autoOn: S.auto.on },
  };
  closeDrawer(); S.inv = [];
  S.eq = { weapon: towerGearItem('weapon', 0, 0) }; S.lv = TOWER_LV; S.skillLv = { smash: 0, wave: 0, spin: 0, heal: 0 }; S.maxStage = 1; S.trainAtk = 0; S.trainHp = 0; S.items.potion = 2; S.auto.on = false;
  S.tower.runs++; qEv('tower');
  recalc(); hero.hp = stats.hp;
  sfx.portal();
  towerFloor(1);
}

// 탑 장비: 겉모습은 진화한 재질, 능력치는 기본 + 진화 보너스(towerStatMods)로만
function towerGearItem(slot, tier, enh) {
  const it = genItem(tier, tier ? 1 : 0, slot, slot === 'weapon' ? CLASSES[S.cls].weapon : undefined);
  const base = genItem(0, 0, slot, slot === 'weapon' ? CLASSES[S.cls].weapon : undefined);
  it.main = base.main; it.subs = []; it.lvl = enh; it.tower = true;
  return it;
}
function towerRebuildGear() {
  const slots = TR.gear ? ['weapon', 'helmet', 'armor', 'gloves', 'boots'] : ['weapon'];
  S.eq = {};
  for (const k of slots) S.eq[k] = towerGearItem(k, TR.gearTier, TR.enh);
  recalc();
}
function towerFloor(n) {
  TR.floor = n;
  S.stage = towerRegion(n) * 5 + 1;   // 층마다 다른 지역 배경 (1~80스테이지 지역만)
  scene = 'boss'; level = BOSS_ROOM; resetWorld();
  hero.x = 30; hero.y = GROUND - hero.h; hero.dead = false; hero.face = 1; hero.shield = 0;
  world.tower = true;
  const reg = REGIONS[regionIndex(S.stage)], boss = n % 5 === 0;
  const scaleMon = (m, b) => {
    const st = monsterStats(1, b);
    m.maxHp = m.hp = st.hp * m.ty.hpM * towerHpM(n) * (b ? 1.2 : 1);
    m.atk = st.atk * towerAtkM(n) * (1 + TR.curse * 0.25); m.def = st.def * (1 + n * 0.05); m.gold = 0; m.awake = true;
  };
  if (boss) {
    const m = spawnMonster(TOWER_BOSSES[n] || TOWER_BOSSES[20], { x: 236, plat: null }, true); scaleMon(m, true); m.intro = 1.2; m.face = -1;
    world.hasBoss = true; world.total = 0;
    for (let i = 0; i < 2; i++) { const mm = spawnMonster(pick(reg.mons), { x: 150 + i * 40, plat: null }, false); scaleMon(mm, false); mm.minion = true; }
    Sound.setTrack('boss'); sfx.boss();
  } else {
    const cnt = Math.min(12, 3 + Math.floor(n / 2));
    for (let i = 0; i < cnt; i++) { const m = spawnMonster(pick(reg.mons), { x: 90 + (i * 197) % 200, plat: null }, false); scaleMon(m, false); }
    world.total = cnt;
    Sound.setTrack(fieldTrack());
  }
  banner = { text: `차원의 탑 ${n}층`, sub: boss ? `보스: ${(TOWER_BOSSES[n] || TOWER_BOSSES[20]).name}` : `${reg.name}의 그림자 · 모두 쓰러뜨리세요`, life: 1.8, max: 1.8, color: '#3ff0e0' };
  uiDirty = true;
}
function towerKill(m) {
  m.dead = true; m.deadT = 0; m.hp = 0;
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
  sfx.kill(); burst(cx, cy, 16, '#3ff0e0');
  if (m.boss) { slowT = 0.8; shake = 0.5; world.bossDead = true; world.mons.forEach(o => { if (o.minion && !o.dead) { o.dead = true; o.deadT = 0; } }); }
  else if (!m.minion) world.kills++;
  let c = (m.boss ? 30 : 3) + TR.floor;
  c = Math.round(c * (1 + 0.5 * (TR.augs.coin || 0)) * (synCount('특수') >= 3 ? 1.5 : 1));
  TR.coins += c;
  floaters.push({ x: cx, y: cy - 10, text: `+${c} 코인`, color: '#3ff0e0', size: 8, life: 0.8, max: 0.8 });
  if (TR.augs.vamp) hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.03);
  if (TR.augs.corpse) { burst(cx, cy, 14, '#ff9f1c'); for (const o of world.mons) if (!o.dead && o !== m && Math.abs(o.x + o.w / 2 - cx) < 50 && Math.abs(o.y - m.y) < 50) damageMon(o, 0.5, Math.sign(o.x - m.x) || 1, 1, false); }
  uiDirty = true;  if (!world.cleared) towerCheckClear();
}
function towerCheckClear() {
  if (world.kills < world.total) return;
  if (world.hasBoss && !world.bossDead) return;
  if (world.mons.some(m => !m.dead && !m.minion)) return;
  world.cleared = true;
  if (TR.augs.grow) TR.grow += TR.augs.grow;   // 층마다 +4% (towerStatMods)
  if (TOWER_GEAR[TR.floor] != null) {
    TR.gear++; TR.gearTier = TOWER_GEAR[TR.floor];
    const hpR = hero.hp / stats.hp; towerRebuildGear(); hero.hp = stats.hp * hpR;
    flashT = 0.6; sfx.awaken();
    banner = { text: '장비 진화!', sub: `${MATERIALS[TR.gearTier].name} 장비 · 공격력·체력·방어력 +${Math.round(TOWER_GEAR_BONUS * 100)}%`, life: 2, max: 2, color: '#3ff0e0' };
  }
  hero.hp = Math.min(stats.hp, hero.hp + stats.hp * TOWER_FLOOR_HEAL);   // 층을 깰 때마다 조금 회복
  TR.best = Math.max(TR.best || 0, TR.floor);
  if (TR.floor >= TOWER_FLOORS) { setTimeout(() => towerEnd(true), 1500); sfx.clear(); return; }
  sfx.clear();
  setTimeout(() => { if (TR && TOWER_EVENTS.includes(TR.floor)) towerEvent(); else towerAugPick(); }, 900);
}
function rollAugs(n = 3, minTier = 0) {
  const pool = AUGS.filter(a => (a.stack ? (TR.augs[a.id] || 0) < AUG_STACK_MAX : !TR.augs[a.id]) && a.tier >= minTier);
  const out = [];
  while (out.length < n && pool.length) {
    const r = Math.random(), pc = prismChance(TR.floor), tier = Math.max(minTier, r < pc ? 2 : r < pc + GOLD_AUG_CHANCE ? 1 : 0);
    let cand = pool.filter(a => a.tier === tier && !out.includes(a));
    if (!cand.length) cand = pool.filter(a => !out.includes(a));
    if (!cand.length) break;
    out.push(pick(cand));
  }
  return out;
}
function towerAugPick(minTier = 0, after) {
  const opts = rollAugs(3, minTier);
  $('tower-title').textContent = `${TR.floor}층 클리어! 증강을 하나 골라요`;
  $('tower-body').innerHTML = `<div class="aug-pick">${opts.map(a => `<button class="aug-card t${a.tier}" data-aug="${a.id}">
      ${augMedal(a.tier)}<em style="color:${AUG_TIERS[a.tier].color}">${AUG_TIERS[a.tier].name} · ${a.cat}</em><b>${a.name}</b><span>${a.desc}</span>${TR.augs[a.id] ? `<small>보유 ${TR.augs[a.id]}</small>` : ''}</button>`).join('')}</div>
    ${augListHTML()}
    <p class="hint">코인 ${TR.coins} · 다시 뽑기는 상점 이벤트에서</p>`;
  $('tower-modal').classList.remove('hide');
  $('tower-modal').onclick = e => {
    const b = e.target.closest('[data-aug]'); if (!b) return;
    const a = AUGS.find(x => x.id === b.dataset.aug);
    TR.augs[a.id] = (TR.augs[a.id] || 0) + 1;
    if (a.id === 'hp') { recalc(); hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.2); }
    if (a.id === 'heal') hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.3);
    const cat = a.cat;
    if (synCount(cat) === 3) toast(AUG_SYNERGY[cat] + ' 발동!', '#ff9ff3');
    sfx.levelup(); recalc();
    $('tower-modal').classList.add('hide'); $('tower-modal').onclick = null;
    if (after) after(); else towerFloor(TR.floor + 1);
  };
}
function synCount(cat) { return AUGS.filter(a => a.cat === cat).reduce((n, a) => n + (TR.augs[a.id] || 0), 0); }
function augListHTML() {
  const have = AUGS.filter(a => TR.augs[a.id]);
  if (!have.length) return '';
  const syn = Object.keys(AUG_SYNERGY).filter(c => synCount(c) >= 3);
  return `<div class="aug-have">${have.map(a => `<span style="border-color:${AUG_TIERS[a.tier].color}">${a.name}${TR.augs[a.id] > 1 ? ' ×' + TR.augs[a.id] : ''}</span>`).join('')}</div>
    ${syn.length ? `<div class="aug-syn">${syn.map(c => AUG_SYNERGY[c]).join(' · ')}</div>` : ''}`;
}
function towerEvent() {
  const healCost = 40 + TR.floor * 2, rerollCost = 60 + TR.floor * 3;
  $('tower-title').textContent = `${TR.floor}층 · 갈림길`;
  $('tower-body').innerHTML = `<p class="hint">하나를 골라요. 고른 뒤에는 평소처럼 증강도 하나 받아요.</p>
    <div class="aug-pick">
      <button class="aug-card" data-ev="rest"><em style="color:#7fd34a">휴식</em><b>모닥불</b><span>체력을 전부 회복해요</span></button>
      <button class="aug-card" data-ev="shop" ${TR.coins < rerollCost ? 'disabled' : ''}><em style="color:#3ff0e0">상점</em><b>차원 상인</b><span>${rerollCost} 코인: 골드 이상 증강 하나 더 (지금 코인 ${TR.coins})</span></button>
      <button class="aug-card" data-ev="enh" ${TR.enh >= TOWER_ENH_MAX || TR.coins < towerEnhCost(TR.enh, TR.floor) ? 'disabled' : ''}><em style="color:#ffd86b">대장간</em><b>장비 강화 +${TR.enh + 1}</b><span>${TR.enh >= TOWER_ENH_MAX ? '최대 강화예요' : `${towerEnhCost(TR.enh, TR.floor)} 코인: 탑 장비 전부 +1 (공격력 +8%, 체력·방어 +6%) · 최대 +${TOWER_ENH_MAX}`}</span></button>
      <button class="aug-card t2" data-ev="curse"><em style="color:#ff4d4d">저주</em><b>피의 제단</b><span>프리즘 증강을 받지만, 이후 적 공격력 +25%</span></button>
    </div>${augListHTML()}`;
  $('tower-modal').classList.remove('hide');
  $('tower-modal').onclick = e => {
    const b = e.target.closest('[data-ev]'); if (!b || b.disabled) return;
    $('tower-modal').onclick = null;
    const ev = b.dataset.ev;
    if (ev === 'rest') { hero.hp = stats.hp; sfx.heal(); towerAugPick(); }
    else if (ev === 'shop') { TR.coins -= rerollCost; towerAugPick(1, () => towerAugPick()); }
    else if (ev === 'enh') { TR.coins -= towerEnhCost(TR.enh, TR.floor); TR.enh++; towerRebuildGear(); sfx.anvil ? sfx.anvil() : sfx.buy(); toast(`탑 장비 +${TR.enh} 강화!`, '#ffd86b'); towerAugPick(); }
    else { TR.curse++; towerAugPick(2, () => towerAugPick()); }
  };
}
function towerStatMods(st) {
  const A = TR.augs, n = k => A[k] || 0;
  const gb = 1 + TOWER_GEAR_BONUS * TR.gear;
  st.atk *= gb * (1 + 0.08 * TR.enh); st.hp *= gb * (1 + 0.06 * TR.enh); st.def *= gb * (1 + 0.06 * TR.enh);
  st.atk *= (1 + 0.15 * n('atk') + 0.35 * n('atk2')) * (1 + 0.04 * TR.grow) * (synCount('공격') >= 3 ? 1.12 : 1);
  st.crit += 8 * n('crit'); st.critDmg += 25 * n('critd'); st.spd += 10 * n('aspd');
  st.hp *= (1 + 0.2 * n('hp')) * (synCount('방어') >= 3 ? 1.15 : 1);
  st.def *= 1 + 0.25 * n('def');
  st.move *= 1 + 0.1 * n('move');
}
function towerDmgMult(m) {
  let k = 1;
  if (TR.augs.berserk && hero.hp < stats.hp * 0.4) k *= 1.5;
  if (TR.augs.ambush && !m.tHit) { k *= 2; m.tHit = true; }
  if (TR.augs.third && TR.atkN % 3 === 0) k *= 1.6;
  if (!towerProc) {
    towerProc = true;
    if (TR.augs.chain && Math.random() < 0.25) {
      const o = world.mons.find(x => !x.dead && x !== m && Math.abs(x.x - m.x) < 70);
      if (o) { zaps.push({ x1: m.x + m.w / 2, y1: m.y + m.h / 2, x2: o.x + o.w / 2, y2: o.y + o.h / 2, life: 0.2 }); damageMon(o, 0.4, Math.sign(o.x - m.x) || 1, 0.3, false); }
    }
    towerProc = false;
  }
  return k;
}
let towerProc = false;
function towerOnHurt() {
  if (TR.augs.guard && TR.guardT <= 0) { TR.guardT = 7; hero.shield = Math.max(hero.shield || 0, stats.hp * 0.08); }
}
function updateTower(dt) {
  TR.guardT -= dt;
  if (TR.augs.regen && !hero.dead) hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.008 * dt);
}
function towerEnd(win) {
  if (!TR || TR.ending) return;
  TR.ending = true;
  const reached = win ? TOWER_FLOORS : Math.max(0, TR.floor - 1), shards = towerShards(reached);
  const b = TR.backup;
  S.inv = b.inv; S.eq = b.eq; S.lv = b.lv; S.xp = b.xp; S.skillLv = b.skillLv; S.maxStage = b.maxStage; S.stage = b.stage; S.trainAtk = b.trainAtk; S.trainHp = b.trainHp; S.items.potion = b.potion; S.auto.on = b.autoOn;
  let seals = 0;
  if (win) { seals = S.tower.won ? DIM_SEAL_AGAIN : DIM_SEAL_FIRST; S.tower.won = (S.tower.won || 0) + 1; addItem('dimSeal', seals); }
  if (reached > S.tower.best) addGems(2 * (reached - S.tower.best), '차원의 탑 최고 기록');
  S.tower.best = Math.max(S.tower.best, reached);
  S.tower.shards += shards;
  TR = null;
  $('tower-modal').classList.add('hide');
  recalc();
  enterTown();
  hero.hp = stats.hp;
  banner = { text: win ? '차원의 탑 정복!' : '차원의 탑 종료', sub: `${reached}층 도달 · 차원 조각 +${shards}${seals ? ` · 차원의 인장 +${seals}` : ''}`, life: 3, max: 3, color: '#3ff0e0' };
  log(`차원의 탑 ${win ? '<b>정복!</b>' : '종료'} · ${reached}층 · 차원 조각 +${shards}${seals ? ` · <b style="color:#3ff0e0">차원의 인장 +${seals}</b>` : ''} (최고 ${S.tower.best}층)`, 'great');
  saveState();
}

// ===================== v0.12: 스킬 각성 시련 =====================
function trialHTML() {
  const rows = SKILLS.map(sk => {
    const lv = skillLv(sk.key);
    if (lv >= 3) return `<div class="trial-row done"><b>${skillName(sk)}</b><span>최종 각성 완료 · ${skillDesc(sk)}</span></div>`;
    const next = lv + 1, tr = TRIAL[next], evo = skillBase(sk).evo[lv];
    const enBest = (S.endless && S.endless.best) || 0;
    const reqOk = (tr.enfloor ? enBest >= tr.enfloor : S.maxStage - 1 >= tr.stage) && S.lv >= tr.lv;
    const reqTxt = tr.enfloor ? `무한의 지역 ${tr.enfloor}층 도달 · 레벨 ${tr.lv}` : `최고 ${tr.stage}스테이지 클리어 · 레벨 ${tr.lv}`;
    const have = S.items[tr.stone] || 0, gold = TRIAL_GOLD(next);
    const extra = tr.items || {};
    const extraOk = Object.keys(extra).every(k => (S.items[k] || 0) >= extra[k]);
    const extraTxt = Object.keys(extra).map(k => `${ITEM_DEFS[k].name} ${S.items[k] || 0}/${extra[k]}`).join(' · ');
    const ok = reqOk && have >= tr.need && extraOk && S.gold >= gold;
    return `<div class="trial-row ${next === 2 ? 'lv2' : ''} ${next === 3 ? 'lv3' : ''}"><b>${skillName(sk)} → <span class="evo-name">${evo.name}</span> <small>(${next}차 각성)</small></b>
      <span>${evo.desc}</span>
      <span class="${reqOk ? '' : 'danger'}">조건: ${reqTxt}</span>
      <span class="${have >= tr.need && extraOk ? '' : 'danger'}">${ITEM_DEFS[tr.stone].name} ${have} / ${tr.need}${extraTxt ? ' · ' + extraTxt : ''} · 입장료 ${fmt(gold)}G</span>
      <button class="small" data-trial="${sk.key}" ${ok ? '' : 'disabled'}>시련 입장</button></div>`;
  }).join('');
  return `<h4 class="trial-title">스킬 각성 시련</h4><p class="hint">각성석을 내고 시련의 방에 들어가 <b>${TRIAL_TIME}초 안에</b> 수호자를 쓰러뜨리면 스킬이 진화해요. 실패해도 각성석은 모두 돌려받고 입장료만 사라져요.</p>${rows}`;
}
function enterTrial(key) {
  const sk = SKILLS.find(x => x.key === key);
  const lv = skillLv(key) + 1, tr = TRIAL[lv];
  if (!sk || !tr || !inTownOk()) return;
  const extra = tr.items || {};
  const extraOk = Object.keys(extra).every(k => (S.items[k] || 0) >= extra[k]);
  if ((S.items[tr.stone] || 0) < tr.need || !extraOk || S.gold < TRIAL_GOLD(lv)) { toast('재료가 부족해요', '#ff5a5a'); sfx.error(); return; }
  S.items[tr.stone] -= tr.need; S.gold -= TRIAL_GOLD(lv);
  for (const k in extra) S.items[k] -= extra[k];
  S.trialHold = Object.assign({ [tr.stone]: tr.need }, extra);   // v0.49.1: 도중에 창이 닫혀도 돌려받게
  closeClassModal();
  collectLeftovers();
  scene = 'boss'; level = BOSS_ROOM; resetWorld();
  hero.x = 30; hero.y = GROUND - hero.h; hero.face = 1; hero.hp = stats.hp; hero.dead = false;
  world.trial = { key, lv, t: TRIAL_TIME, done: false };
  const def = TRIAL_GUARD[key][lv - 1];
  const m = spawnMonster(def, { x: 236, plat: null }, true);
  const st = monsterStats(tr.tStage, true);
  m.maxHp = m.hp = st.hp * MON_TYPES[def.type].hpM * (lv >= 3 ? 1.8 : 1.2); m.atk = st.atk * (lv >= 3 ? 1.15 : 1); m.def = st.def; m.gold = 0;
  m.trialGuard = true; m.intro = 1.9; m.face = -1; m.final = lv >= 2;
  world.hasBoss = true; world.total = 0;
  Sound.setTrack('boss'); sfx.boss();
  banner = { text: `${lv}차 각성 시련`, sub: `${def.name} · ${TRIAL_TIME}초 안에 쓰러뜨리세요!`, life: 2.4, max: 2.4, color: '#ffe14d' };
  uiDirty = true; saveState();
}
const inTownOk = () => scene === 'town';
function trialSuccess() {
  const tr = world.trial; if (!tr || tr.done) return;
  tr.done = true; delete S.trialHold;
  S.skillLv[tr.key] = tr.lv;
  const sk = SKILLS.find(x => x.key === tr.key);
  slowT = 1; flashT = 1; shake = 0.6; sfx.awaken(); sfx.levelup();
  banner = { text: '각성 성공!', sub: `${skillBase(sk).name} → ${skillName(sk)}`, life: 3, max: 3, color: '#ffe14d' };
  log(`스킬 각성! <b style="color:#ffe14d">${skillName(sk)}</b> · ${skillDesc(sk)}`, 'great');
  world.cleared = true;
  uiDirty = true; saveState();
  setTimeout(() => { if (world.trial === tr) { world.trial = null; enterTown(); } }, 3200);
}

// ===================== v0.11: 튜토리얼 =====================
// 새 캐릭터로 처음 시작하면 단계별 안내. 해야 할 걸 하면 다음으로 넘어가요.
let tutFlags = {}, tutBase = null, tutStart = true, tutTipT = 0, tutTipMsg = '', tutShown = '';
const TUT_STEPS = [
  { msg: '<b>←→</b> 또는 <b>A / D</b>로 움직여 보세요', scene: 'town', ok: b => Math.abs(hero.x - b.x) > 30 },
  { msg: '<b>Space</b> (또는 ↑ / W)로 점프!', scene: 'town', ok: () => tutFlags.jump },
  { msg: '<b>상인</b> 앞에 서서 <b>E</b>를 눌러 말을 걸어 보세요. 물약을 살 수 있어요', scene: 'town', target: 'shop', ok: () => tutFlags.talk },
  { msg: '오른쪽 끝 <b>포탈</b>로 들어가 1스테이지로 출발!', scene: 'town', target: 'portal', ok: () => inCombat() },
  { msg: '<b>J</b>로 공격! 몬스터를 1마리 잡아 보세요', ok: b => S.kills > b.kills },
  { msg: '몬스터가 장비를 떨어뜨리면 위로 지나가서 주워요. <b>I</b>로 가방을 열어 보세요 (장비를 누르면 장착)', ok: () => $('drawer').classList.contains('open') },
  { msg: '<b>Shift</b>를 누른 채 움직이면 달리기! 스태미나(노란 막대)를 써요', ok: () => hero.running },
  { msg: '<b>C</b>로 회피! 구르는 동안은 공격을 안 맞아요', ok: b => S.stat.dodges > b.dodges },
  { msg: '<b>1</b>번 키로 스킬! 스킬은 스테이지를 진행하면 더 생겨요', ok: () => tutFlags.skill },
  { msg: '바닥의 <b style="color:#ff6b6b">빨간 가시</b>는 함정! <b>점프</b>로 넘어가요', ok: () => !level.spikes.length || heroCx() > level.spikes[0].x + level.spikes[0].w + 6 || S.stage > 1 },
  { msg: '몬스터 <b>10마리</b>를 모두 잡고 오른쪽 포탈로 가면 다음 스테이지!', ok: () => S.maxStage >= 2 },
];
const TUT_TIPS = {
  bagGear: '장비를 얻었어요! 가방(<b>I</b>)을 열고 장비를 눌러 <b>장착</b>하세요. 지금 낀 것보다 좋으면 바로 껴요 · 필요 없는 장비는 <b>일괄 판매</b>로 골드로 바꿔요',
  lowHp: '체력이 낮아요! <b>Q</b>를 눌러 <b>물약</b>을 마시면 체력이 회복돼요',
  spike: '가시 함정! 찔리면 아파요. <b>점프</b>로 피하세요',
  smith: '대장장이: <b>강화</b>로 장비를 세게, <b>같은 장비 3개</b>면 다음 등급으로 <b>합성</b>!',
  boss: '보스 스테이지! 몬스터를 다 잡으면 <b>보스방 포탈</b>이 열려요. 물약(<b>Q</b>)을 챙기세요',
  auto: '<b>T</b>를 누르면 자동 사냥! 직접 할 때보다 약하고 느려요',
  ult: '성광석 무기! 공격을 맞히면 필살기 게이지가 차고, 가득 차면 <b>6</b> (또는 R)',
};
function tutTip(key) {
  if (!S.tut || S.tut.tips[key]) return;
  S.tut.tips[key] = 1; tutTipMsg = TUT_TIPS[key]; tutTipT = 6; sfx.talk();
}
function snapTut() { tutBase = { x: hero.x, kills: S.kills, dodges: S.stat.dodges }; tutFlags = {}; }
function updateTut(dt) {
  if (!S.tut) return;
  // 처음 해 볼 때 한 번씩 뜨는 안내
  if (scene === 'field' && isBossStage(S.stage)) tutTip('boss');
  if (S.maxStage >= 3 && S.tut.done) tutTip('auto');
  if (ultReady()) tutTip('ult');
  if (tutTipT > 0) tutTipT -= dt;
  let html = '';
  if (!S.tut.done) {
    const st = TUT_STEPS[S.tut.step];
    if (!st) { S.tut.done = true; addItem('potion', 3); toast('튜토리얼 완료! 보상: 체력 물약 3개', '#ffe14d'); sfx.levelup(); saveState(); }
    else {
      if (tutStart || !tutBase) { snapTut(); tutStart = false; }
      if (st.scene && scene !== st.scene && S.tut.step < 4 && !(S.tut.step === 3 && inCombat())) { /* 마을 단계인데 밖이면 기다려요 */ }
      else if (st.ok(tutBase)) { S.tut.step++; snapTut(); sfx.coin && sfx.coin(); }
      const cur = TUT_STEPS[S.tut.step];
      if (cur) html = `<div class="tut-step">튜토리얼 ${S.tut.step + 1} / ${TUT_STEPS.length}</div><div>${ctrlText(cur.msg)}</div><button id="btn-tut-skip" class="ghost small">건너뛰기</button>`;
    }
  }
  if (!html && tutTipT > 0) html = `<div class="tut-step">도움말</div><div>${ctrlText(tutTipMsg)}</div>`;
  if (html !== tutShown) { tutShown = html; const el = $('tut-box'); el.innerHTML = html; el.classList.toggle('hide', !html); }
  $('tut-box').style.visibility = banner && banner.life > 0 ? 'hidden' : 'visible';
}
function drawTutArrow() {
  if (!S.tut || S.tut.done || scene !== 'town') return;
  const st = TUT_STEPS[S.tut.step];
  if (!st || !st.target) return;
  const x = st.target === 'portal' ? level.portalX : (townSpots().find(t => t.key === st.target) || { x: -99 }).x + 16;
  const y = GROUND - (st.target === 'portal' ? 62 : 80) + Math.round(Math.sin(T * 6) * 3);
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 5, y - 1, 10, 7); ctx.fillRect(x - 2, y + 6, 4, 4);
  ctx.fillStyle = '#ffe14d'; ctx.fillRect(x - 4, y, 8, 5); ctx.fillRect(x - 3, y + 5, 6, 1); ctx.fillRect(x - 1, y + 6, 2, 3);
}
$('tut-box').addEventListener('click', e => { if (e.target.id === 'btn-tut-skip') { S.tut.done = true; tutShown = '__'; toast('튜토리얼을 건너뛰었어요 (설정에서 다시 볼 수 있어요)', '#8a82a6'); saveState(); } });


// ===================== v0.13: 조작 방식 (키보드 / 터치) =====================
const CTRL_KEY = 'prpg-ctrl';
const isTouchDevice = () => matchMedia('(hover: none) and (pointer: coarse)').matches || 'ontouchstart' in window && navigator.maxTouchPoints > 0;
let ctrlMode = (() => { try { return localStorage.getItem(CTRL_KEY) || ''; } catch (e) { return ''; } })();
function setCtrlMode(m, announce) {
  ctrlMode = m;
  try { localStorage.setItem(CTRL_KEY, m); } catch (e) { /* 무시 */ }
  document.body.classList.toggle('touch-mode', m === 'touch');
  document.body.classList.toggle('kb-mode', m === 'kb');
  tutShown = '';
  if (announce) toast(m === 'touch' ? '터치 조작으로 바꿨어요' : '키보드 조작으로 바꿨어요');
}
// 튜토리얼·도움말 문구를 조작 방식에 맞게 바꿔요
const touchUiStick = () => !isRetro() && touchUi.stick !== 0;
const TOUCH_WORDS = () => [
  ['<b>←→</b> 또는 <b>A / D</b>로', touchUiStick() ? '화면 왼쪽을 누른 채 <b>좌우로 밀어서</b>' : '왼쪽 <b>◀ ▶</b> 버튼으로'], ['<b>Space</b> (또는 ↑ / W)로', '<b>점프</b> 버튼으로'],
  ['서서 <b>E</b>를 눌러', '서서 <b>대화</b> 버튼을 눌러 (또는 상인을 탭해서)'], ['<b>J</b>로 공격', '<b>공격</b> 버튼으로 공격'],
  ['<b>I</b>로 가방을', '위쪽 <b>가방</b> 버튼으로 가방을'], ['<b>Shift</b>를 누른 채', touchUiStick() ? '스틱을 <b>끝까지</b> 민 채' : '<b>달리기</b> 버튼을 켠 채'],
  ['<b>C</b>로 회피', '<b>회피</b> 버튼으로 회피'], ['<b>1</b>번 키로 스킬', '아래 <b>1번 스킬</b> 버튼으로 스킬'],
  ['물약(<b>Q</b>)', '<b>물약</b> 버튼'], ['<b>T</b>를 누르면', '아래 <b>자동</b> 버튼을 누르면'], ['<b>6</b> (또는 R)', '<b>필살기</b> 버튼'],
];
const kbWords = () => [
  ['<b>←→</b> 또는 <b>A / D</b>로', `${Kb('left')} ${Kb('right')}로`], ['<b>Space</b> (또는 ↑ / W)로', `${Kb('jump')}로`],
  ['서서 <b>E</b>를', `서서 ${Kb('talk')}를`], ['<b>J</b>로 공격', `${Kb('attack')}로 공격`], ['<b>I</b>로 가방을', `${Kb('bag')}로 가방을`],
  ['<b>Shift</b>를 누른 채', `${Kb('run')}를 누른 채`], ['<b>C</b>로 회피', `${Kb('dodge')}로 회피`], ['<b>1</b>번 키로 스킬', `${Kb('sk1')} 키로 스킬`],
  ['물약(<b>Q</b>)', `물약(${Kb('potion')})`], ['<b>T</b>를 누르면', `${Kb('auto')}를 누르면`], ['<b>6</b> (또는 R)', Kb('ult')],
];
const ctrlText = t => (ctrlMode === 'touch' ? TOUCH_WORDS() : kbWords()).reduce((a, [f, r]) => a.split(f).join(r), t);
function openCtrlPick() {
  const rec = isTouchDevice() ? 'touch' : 'kb';
  $('ctrl-body').innerHTML = `<p class="hint" style="text-align:center">어떻게 플레이할까요? 나중에 설정에서 바꿀 수 있어요.</p>
    <div class="ctrl-pick">
      <button class="ctrl-opt ${rec === 'kb' ? 'rec' : ''}" data-ctrl="kb"><b>⌨ 키보드</b><span>컴퓨터 · 방향키, J 공격, Space 점프</span>${rec === 'kb' ? '<em>추천</em>' : ''}</button>
      <button class="ctrl-opt ${rec === 'touch' ? 'rec' : ''}" data-ctrl="touch"><b>👆 터치 (모바일)</b><span>휴대폰 · 태블릿 · 화면 버튼으로 조작</span>${rec === 'touch' ? '<em>추천</em>' : ''}</button>
    </div>`;
  $('ctrl-modal').classList.remove('hide');
}
$('ctrl-body').addEventListener('click', e => {
  const b = e.target.closest('[data-ctrl]'); if (!b) return;
  setCtrlMode(b.dataset.ctrl); $('ctrl-modal').classList.add('hide');
  try { if (localStorage.getItem('prpg-seen-ver') !== VERSION) { localStorage.setItem('prpg-seen-ver', VERSION); openChangelog(); } } catch (e2) { /* 무시 */ }
});
let touchUi = (() => { try { return Object.assign({ size: 'm', alpha: 'mid' }, JSON.parse(localStorage.getItem('prpg-touchui') || '{}')); } catch (e) { return { size: 'm', alpha: 'mid' }; } })();
function applyTouchUi() {
  const b = document.body.classList;
  b.remove('tb-s', 'tb-l', 'tb-xl', 'ta-dark', 'ta-light', 'lefty'); b.toggle('stick', touchUi.stick !== 0); if (typeof fitView === 'function') fitView();
  if (touchUi.lefty) b.add('lefty');
  if (touchUi.size !== 'm') b.add('tb-' + touchUi.size);
  if (touchUi.alpha !== 'mid') b.add('ta-' + touchUi.alpha);
  try { localStorage.setItem('prpg-touchui', JSON.stringify(touchUi)); } catch (e) { /* 무시 */ }
}
applyTouchUi();
if (ctrlMode) setCtrlMode(ctrlMode); else openCtrlPick();

// 터치: 화면의 NPC를 탭하면 걸어가서 말을 걸어요
let tapGoal = null;
canvas.addEventListener('pointerdown', e => {
  if (scene === 'field') { const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W + cam, n = nearEv(); if (n && Math.abs(n.x - x) < 34) useEv(); return; }
  if (scene !== 'town' || e.pointerType === 'mouse' && ctrlMode !== 'touch') return;
  const r = canvas.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * W + cam, ly = (e.clientY - r.top) / r.height * H;
  const sp = townSpots().find(t => lx > t.x - 4 && lx < t.x + 36 && ly > GROUND - 60 && ly < GROUND + 4);
  if (sp) tapGoal = sp;
});
function updateTapGoal() {
  if (tapGoal && scene !== 'town') { input.left = input.right = false; }
  if (!tapGoal || scene !== 'town') { tapGoal = null; return; }
  const dx = tapGoal.x + 16 - heroCx();
  if (Math.abs(dx) < 10) { input.left = input.right = false; const g = tapGoal; tapGoal = null; if (nearSpot() && nearSpot().key === g.key) interact(); return; }
  input.left = dx < 0; input.right = dx > 0;
}
// 대화 버튼은 NPC 앞에 있을 때만 보여요
let talkBtnShown = null;
// v0.23.1: 화면 버튼은 아래 버튼 줄(스킬·자동·마을) 바로 위에 놓아서 서로 가리지 않게
function placeTouchPads() {
  const hb = document.querySelector('.hud-bar');
  if (!hb || !document.body.classList.contains('touch-mode')) return;
  const top = hb.getBoundingClientRect().top;
  if (top > 0) document.documentElement.style.setProperty('--touch-bottom', Math.max(8, Math.round(innerHeight - top + 6)) + 'px');
}
window.addEventListener('resize', () => setTimeout(placeTouchPads, 50));
document.addEventListener('fullscreenchange', () => setTimeout(placeTouchPads, 120));
let touchPlaceT = 0;
let tskBtns = null, tskT = 0, inTownCls = null;
function updateTouchSkills() {
  if (!document.body.classList.contains('touch-mode') || !S) return;
  const nw = performance.now(); if (nw - tskT < 100) return; tskT = nw;
  if (!tskBtns) tskBtns = [...document.querySelectorAll('.pad-sk .skb')].map(b => ({ b, i: b.querySelector('i'), a: b.dataset.touch }));
  const tg = (b, c, on) => { const k = '_c' + c; if (b[k] !== on) { b[k] = on; b.classList.toggle(c, on); } };
  for (const { b, i, a } of tskBtns) {
    const a = b.dataset.touch, i = b.querySelector('i');
    let cd = 0, lock = false, show = true;
    if (a[0] === 's' && a[1] === 'k') { const sk = SKILLS[+a[2]]; lock = S.maxStage < sk.unlock && !devOn('skills') && !duelSkillMode(); cd = hero.cds[sk.key] || 0; }
    else if (a === 'special') { const w = S.eq.weapon; show = !!(w && w.rarity >= SPECIAL_MIN_RARITY); cd = hero.cds.special || 0; }
    else if (a === 'potion') { cd = Math.max(0, hero.potCd || 0); setTxt(i, cd > 0 ? Math.ceil(cd) : S.items.potion); tg(b, 'lock', !S.items.potion); continue; }
    else if (a === 'ult') { show = !!(S.eq.weapon && S.eq.weapon.tier >= AWAKEN_TIER); tg(b, 'ready', hero.ult >= ULT_MAX); setTxt(i, Math.floor((hero.ult || 0) / ULT_MAX * 100) + '%'); tg(b, 'hidden-btn', !show); continue; }
    tg(b, 'hidden-btn', !show);
    tg(b, 'lock', lock);
    setTxt(i, lock ? (isRetro() ? '🔒' : '') : cd > 0 ? Math.ceil(cd) : ''); tg(b, 'cool', cd > 0);
  }
}
function updateTouchUi() {
  touchTick();
  updateTouchSkills();
  if (performance.now() - touchPlaceT > 1000) { touchPlaceT = performance.now(); placeTouchPads(); }
  const tw = scene === 'town'; if (tw !== inTownCls) { inTownCls = tw; document.body.classList.toggle('in-town', tw); }
  const show = scene === 'town' && !!nearSpot() || !!nearEv();
  if (show !== talkBtnShown) { talkBtnShown = show; document.querySelectorAll('[data-touch=talk]').forEach(b => b.classList.toggle('hidden-btn', !show)); }
}

// ===================== 메인 루프 =====================
applyUi32();
$('version').textContent = VERSION;
$('title-version').textContent = VERSION;
let last = performance.now();
let frameErrT = 0;
let onTitleCls = null;
function frame(now) {
  // v0.23: 한 프레임에서 오류가 나도 게임이 멈추지 않게 (다음 프레임은 꼭 예약)
  requestAnimationFrame(frame);
  try {
    if (gfx.fps === 30 && now - last < 30) return;    // 배터리 절약: 초당 30번만 그려요
    watchPerf(now - last);
    const raw = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (hitStop > 0) hitStop -= raw;                 // 맞는 순간 아주 잠깐 멈춤
    else if (!storyOn) update(slowT > 0 ? raw * 0.3 : raw);        // 보스 처치·필살기 슬로모션
    if (slowT > 0) slowT -= raw;
    critFlash = Math.max(0, critFlash - raw);
    Multi.tick();
    if ((scene === 'title') !== onTitleCls) { onTitleCls = scene === 'title'; document.body.classList.toggle('on-title', onTitleCls); }
    draw();
    if (uiDirty) uiFlush(now);
    updateHeader();
    if (!window.__booted) { window.__booted = true; const bm = $('boot-msg'); if (bm) bm.remove(); }   // 첫 화면이 제대로 그려졌어요
  } catch (e) { if (!window.__booted && window.__bootErrs && window.__bootErrs.length < 5) window.__bootErrs.push('frame: ' + e.message); if (now - frameErrT > 3000) { frameErrT = now; console.error('frame', e); } }
}
// v0.20.2: 모든 스크립트(박물관·스토리)가 읽힌 뒤에 타이틀을 그려요
// v0.23: 게임 루프도 모든 스크립트가 읽힌 뒤에 시작해요
function bootGame() { renderTitle(); requestAnimationFrame(frame); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootGame); else setTimeout(bootGame, 0);
