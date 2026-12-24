// =====================================================================
//  multi.js — 실시간 협동 사냥
//  - 로컬 게임 서버(node server.js)로 열면 서버로 연결해요
//  - claude.ai 게임 페이지에서는 claude.ai 방 기능을 써요
//  - 같은 방 코드로 들어온 사람끼리 서로 보여요 (마을, 같은 스테이지)
//  - 같은 스테이지에서는 "방장" 한 명이 몬스터를 움직이고, 나머지는 타격만 보내요
//  - 처치 보상(골드·경험치·드롭)은 각자 따로 받아요
// =====================================================================
'use strict';

Multi = (() => {
  let base = null;       // claude.use('room')
  let R = null;          // 들어간 방
  let roomCode = 'pixel';
  let status = 'off';    // off | connecting | on | unavailable
  let me = null;         // 내 peer 라벨
  let amHost = true;
  let uid = 0;
  let lastMons = 0, lastHits = 0, lastPres = 0;
  let hitQueue = [];
  const smooth = new Map();   // peer → 부드럽게 보간한 위치
  let hostSeen = 0;           // 방장 패킷을 마지막으로 받은 시각
  let unsub = [];
  const extSubs = [];   // v0.26: pvp.js가 듣는 결투 신호
  const chatSubs = [];  // v0.27.2: chat.js가 듣는 채팅

  const ROOM_RE = /^[a-z0-9][a-z0-9_.-]{0,40}$/;
  const place = () => (typeof DUEL !== 'undefined' && DUEL && DUEL.on ? 'duel:' + DUEL.id : world.trial || TR || world.rush || (level && (level.vault || level.rough)) ? 'solo:' + (me || 'x') : scene === 'town' ? 'town' : inCombat() ? scene + ':' + S.stage + (isHard() ? 'h' : '') : 'none');
  const active = () => !!R && status === 'on';

  function others() {
    if (!R) return [];
    const now = Date.now();
    return R.peers().filter(p => !(p.isMe && p.sameTab) && p.presence && p.presence.pl && now - p.updatedAt < 8000);
  }
  const samePlace = () => others().filter(p => p.presence.pl === place());

  // ---------- 로컬 게임 서버 연결 (WebSocket) ----------
  // claude.ai 방 기능과 똑같은 모양(join/emit/on/presence/peers/onPeers/leave)으로 만들어요
  let serverAddrs = [];
  function wsRoomBase() {
    return {
      join(name) {
        return new Promise((resolve, reject) => {
          let ws;
          try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); } catch (e) { reject(e); return; }
          const peers = new Map();       // id → {peer, isMe, sameTab, presence, updatedAt}
          const subs = {};               // topic → [cb]
          const peerSubs = [];
          let myId = null, opened = false;
          const send = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
          const list = () => [...peers.values()];
          const firePeers = (joined, left) => { const ch = { joined, left, peers: list() }; peerSubs.forEach(f => { try { f(ch); } catch (e) { console.error(e); } }); };
          const room = {
            peers: list,
            presence(d) { send({ t: 'pres', d }); const me = peers.get(myId); if (me) { me.presence = d; me.updatedAt = Date.now(); } return Promise.resolve(); },
            emit(topic, d) { send({ t: 'ev', topic, d }); return Promise.resolve(); },
            on(topic, cb) { (subs[topic] = subs[topic] || []).push(cb); return () => { subs[topic] = subs[topic].filter(f => f !== cb); }; },
            onPeers(cb) { peerSubs.push(cb); return () => { const i = peerSubs.indexOf(cb); if (i >= 0) peerSubs.splice(i, 1); }; },
            leave() { try { send({ t: 'leave' }); ws.close(); } catch (e) { /* 무시 */ } return Promise.resolve(); },
          };
          ws.onopen = () => send({ t: 'join', room: name });
          ws.onerror = () => { if (!opened) reject({ code: 'no_server' }); };
          ws.onclose = () => { if (opened && R === room) { status = 'lost'; R = null; for (const m of world.mons) if (m.mirror) { m.mirror = false; if (m.boss) m.awake = true; } toast('서버 연결이 끊겼어요', '#ff5a5a'); render(); } else if (!opened) reject({ code: 'no_server' }); };
          ws.onmessage = ev => {
            let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
            if (m.t === 'welcome') {
              myId = m.id; opened = true; serverAddrs = Array.isArray(m.addrs) ? m.addrs.slice(0, 4).map(String) : [];
              peers.set(myId, { peer: myId, isMe: true, sameTab: true, presence: null, updatedAt: Date.now() });
              for (const p of m.peers || []) peers.set(p.id, { peer: p.id, isMe: false, sameTab: false, presence: p.p, updatedAt: p.at || Date.now() });
              resolve(room);
              setTimeout(() => firePeers([peers.get(myId)], []), 0);
            } else if (m.t === 'error') {
              if (!opened) reject({ code: m.code });
            } else if (m.t === 'joined') {
              const p = { peer: m.id, isMe: false, sameTab: false, presence: null, updatedAt: Date.now() };
              peers.set(m.id, p); firePeers([p], []);
            } else if (m.t === 'left') {
              const p = peers.get(m.id) || { peer: m.id, presence: m.p };
              peers.delete(m.id); firePeers([], [p]);
            } else if (m.t === 'pres') {
              let p = peers.get(m.id);
              const first = !p || !p.presence;
              if (!p) { p = { peer: m.id, isMe: false, sameTab: false }; peers.set(m.id, p); }
              p.presence = m.d; p.updatedAt = Date.now();
              if (first && m.d && m.d.n) { toast(`${String(m.d.n).slice(0, NAME_MAX)} 님이 들어왔어요`, '#73eff7'); if (!$('multi-modal').classList.contains('hide')) render(); }
            } else if (m.t === 'ev') {
              const msg = { peer: m.id, isMe: false, sameTab: false, data: m.d };
              (subs[m.topic] || []).forEach(f => { try { f(msg); } catch (e) { console.error(e); } });
            }
          };
        });
      },
    };
  }
  const onServer = () => /^https?:$/.test(location.protocol) && !(window.claude && window.claude.use);

  // ---------- 접속 ----------
  async function connect(code) {
    code = (code || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 40) || 'pixel';
    if (!ROOM_RE.test(code)) { toast('방 코드는 영어 소문자·숫자로 써 주세요', '#ff5a5a'); return; }
    roomCode = code;
    const server = onServer();
    if (!server && (!window.claude || !window.claude.use)) { status = 'unavailable'; render(); return; }
    status = 'connecting'; render();
    try {
      if (!base) base = server ? wsRoomBase() : await window.claude.use('room');
      if (!base) { status = 'unavailable'; render(); return; }
      if (R) await leave(true);
      R = await base.join('prpg-' + code);
      status = 'on';
      unsub.push(R.on('mons', onMons, onErr));
      unsub.push(R.on('hit', onHit, onErr));
      unsub.push(R.on('kill', onKillMsg, onErr));
      unsub.push(R.on('fx', onFx, onErr));   // v0.34: 상대 스킬 이펙트
      unsub.push(R.on('chat', m => { if (!(m.isMe && m.sameTab)) chatSubs.forEach(f => { try { f(m); } catch (e) { console.error(e); } }); }, onErr));
      unsub.push(R.on('duel', m => { if (!(m.isMe && m.sameTab)) extSubs.forEach(f => { try { f(m); } catch (e) { console.error(e); } }); }, onErr));   // v0.26: PvP 결투
      unsub.push(R.onPeers(onPeers, onErr));
      sendPresence(true);
      toast(`방 '${code}'에 들어왔어요`, '#73eff7');
      log(`멀티 방 <b>${escapeHtml(code)}</b> 입장`, 'good');
    } catch (e) {
      status = e && e.code === 'not_permitted' ? 'denied' : e && e.code === 'room_full' ? 'full' : e && e.code === 'no_server' ? 'noserver' : 'unavailable';
      R = null;
    }
    render(); uiDirty = true;
  }
  function onErr(e) { if (['revoked', 'not_granted', 'not_permitted', 'capability_disabled', 'capability_removed'].includes(e.code)) { status = 'unavailable'; R = null; render(); } }
  async function leave(silent) {
    unsub.forEach(u => { try { u(); } catch (e) { /* 무시 */ } }); unsub = [];
    if (R) { try { await R.leave(); } catch (e) { /* 무시 */ } }
    R = null; status = 'off'; smooth.clear();
    // 남의 몬스터를 보고 있었다면 내 것으로 바꿔요
    for (const m of world.mons) if (m.mirror) { m.mirror = false; if (m.boss) m.awake = true; }
    if (!silent) { toast('멀티 방에서 나왔어요'); render(); }
  }
  function onPeers(ch) {
    for (const p of ch.joined) if (!(p.isMe && p.sameTab)) { const n = p.presence && p.presence.n; if (n) toast(`${String(n).slice(0, NAME_MAX)} 님이 들어왔어요`, '#73eff7'); }
    for (const p of ch.left) { smooth.delete(p.peer); const n = p.presence && p.presence.n; if (n) toast(`${String(n).slice(0, NAME_MAX)} 님이 나갔어요`, '#8a82a6'); }
    const mine = ch.peers.find(p => p.isMe && p.sameTab);
    if (mine) me = mine.peer;
    if (!$('multi-modal').classList.contains('hide')) render();
  }

  // ---------- 내 상태 보내기 (초당 10번) ----------
  function look(it) { return it ? [it.tier, it.rarity] : null; }
  function sendPresence(force) {
    if (!active()) return;
    const now = performance.now();
    if (!force && now - lastPres < 100) return;
    lastPres = now;
    const w = S.eq.weapon;
    R.presence({
      n: S.name, c: S.cls, lv: S.lv, pl: place(), tt: (titleRank(S) || {}).name || '',
      x: Math.round(hero.x * 10) / 10, y: Math.round(hero.y * 10) / 10, f: hero.face,
      wk: hero.walkT > 0 ? 1 : 0, sw: hero.swing > 0 ? Math.round((1 - hero.swing / hero.swingDur) * 100) / 100 : 0,
      rl: hero.roll ? 1 : 0, dd: hero.dead ? 1 : 0, hp: Math.round(hero.hp / stats.hp * 1000) / 1000, pw: Math.round(stats.power || 0), w: hero.w, h: hero.h,
      lk: { helmet: look(S.eq.helmet), armor: look(S.eq.armor), gloves: look(S.eq.gloves), boots: look(S.eq.boots), weapon: w ? [w.tier, w.rarity, w.wtype, w.inf ? 1 : 0, w.lvl || 0, w.ench ? w.ench.k : ''] : null },
      lo: [S.look.hs, S.look.hc, S.look.sc, S.look.ec, S.look.cc, S.look.sex || 0],
    }).catch(() => {});
  }

  // ---------- 방장: 몬스터 상태 보내기 ----------
  function packMons() {
    const reg = REGIONS[regionIndex(S.stage)];
    const ms = [];
    for (const m of world.mons) {
      if (m.dead) continue;
      if (!m.uid) m.uid = ++uid + '-' + (me || 'x').slice(0, 4);
      ms.push([m.uid, m.boss ? -1 : m.defIdx == null ? 0 : m.defIdx, Math.round(m.x), Math.round(m.y), m.face, Math.round(m.hp / m.maxHp * 1000) / 1000, m.tele > 0 ? 1 : 0]);
      if (ms.length >= 24) break;
    }
    const hz = world.hazards.slice(0, 12).map(z => [z.kind, Math.round(z.x), Math.round(z.y), z.w, z.h, Math.round(z.t * 100) / 100, z.warn, z.active, Math.round(z.pow || 0)]);
    const ep = world.eprojs.slice(0, 16).map(p => [p.kind, Math.round(p.x), Math.round(p.y), Math.round(p.vx), Math.round(p.vy), p.g, p.w, p.h, Math.round(p.pow || 0), p.homing ? 1 : 0]);
    const bm = world.mons.find(m => m.boss && !m.dead);
    return { pl: place(), r: reg.name, tot: world.total, k: world.kills, bd: world.bossDead ? 1 : 0, ms, hz, ep, pn: bm && bm.partyN ? bm.partyN : 1 };
  }
  function onMons(msg) {
    if (msg.isMe && msg.sameTab) return;
    const d = msg.data;
    if (!d || d.pl !== place() || !inCombat() || !Array.isArray(d.ms)) return;
    // 방장이 둘이면 라벨이 작은 쪽이 방장
    if (me && msg.peer > me && amHost) return;
    hostSeen = performance.now();
    amHost = false;
    const reg = REGIONS[regionIndex(S.stage)];
    // 처음 받으면 내 몬스터는 치우고 방장 몬스터로
    world.mons = world.mons.filter(m => m.mirror || m.dead);
    const seen = new Set();
    for (const e of d.ms) {
      if (!Array.isArray(e) || e.length < 7) continue;
      const [id, idx, x, y, face, hpr, tele] = e;
      seen.add(String(id));
      let m = world.mons.find(o => o.mirror && o.uid === String(id));
      if (!m) {
        const def = idx === -1 ? reg.boss : reg.mons[clamp(+idx || 0, 0, reg.mons.length - 1)];
        m = spawnMonster(def, { x: +x || 0, plat: null }, idx === -1);
        m.mirror = true; m.uid = String(id); m.x = +x || 0; m.y = +y || 0; m.awake = true;
        m.gx = m.x; m.gy = m.y;
      }
      if (idx === -1) { if (!m.baseMaxHp) m.baseMaxHp = m.maxHp; m.partyN = clamp(+d.pn || 1, 1, 8); m.maxHp = m.baseMaxHp * partyBossHp(m.partyN); }
      m.gx = +x || 0; m.gy = +y || 0; m.face = face < 0 ? -1 : 1;
      m.hp = clamp(+hpr || 0, 0, 1) * m.maxHp; m.tele = tele ? 0.2 : 0; m.stale = 0;
    }
    for (const m of world.mons) if (m.mirror && !m.dead && !seen.has(m.uid)) { m.stale = (m.stale || 0) + 1; if (m.stale > 3) { m.dead = true; m.deadT = 0.3; } }
    if (typeof d.tot === 'number') world.total = d.tot;
    if (typeof d.k === 'number' && d.k > world.kills) { world.kills = Math.min(d.k, world.total); checkClear(); }
    // 보스 기술 (바닥 경고·투사체)도 같이 보여요
    if (scene === 'boss') {
      world.hazards = (d.hz || []).filter(Array.isArray).map(z => ({ kind: String(z[0]), x: +z[1], y: +z[2], w: +z[3], h: +z[4], t: +z[5], warn: +z[6], active: +z[7], dmg: dmgCalc(+z[8] || 1, stats.def), fired: +z[5] >= +z[6] }));
      world.eprojs = (d.ep || []).filter(Array.isArray).map(p => ({ kind: String(p[0]), x: +p[1], y: +p[2], vx: +p[3], vy: +p[4], g: +p[5] || 0, w: +p[6] || 6, h: +p[7] || 6, dmg: dmgCalc(+p[8] || 1, stats.def), homing: !!p[9], life: 3 }));
    }
  }

  // ---------- 남의 몬스터를 때리면: 방장에게 보내기 ----------
  function hit(m, dmg, dir) {
    hitQueue.push([m.uid, Math.round(dmg), dir > 0 ? 1 : -1]);
    m.hp = Math.max(1, m.hp - dmg);   // 바로 줄어든 것처럼 보이게 (방장 값으로 곧 맞춰져요)
  }
  function onHit(msg) {
    if (msg.isMe && msg.sameTab) return;
    const d = msg.data;
    if (!amHost || !d || d.pl !== place() || !Array.isArray(d.h)) return;
    for (const h of d.h.slice(0, 40)) {
      if (!Array.isArray(h)) continue;
      const m = world.mons.find(o => !o.dead && o.uid === String(h[0]));
      if (!m) continue;
      const dmg = Math.max(0, Math.min(+h[1] || 0, m.maxHp));
      m.hp -= dmg; m.flash = 0.1; m.squash = 1;
      if (!m.boss) m.kx = (h[2] > 0 ? 1 : -1) * 90;
      floaters.push({ x: m.x + m.w / 2 + rand(-6, 6), y: m.y - 4, text: fmt(dmg), color: '#73eff7', size: 9, life: 0.6, max: 0.6 });
      if (m.hp <= 0) killMonster(m);
    }
  }

  // ---------- 처치: 방장이 알리면 각자 보상 ----------
  function onKill(m) {
    if (!active() || !amHost || m.mirror || !m.uid) return;
    R.emit('kill', { pl: place(), u: m.uid }).catch(() => {});
  }
  function onKillMsg(msg) {
    if (msg.isMe && msg.sameTab) return;
    const d = msg.data;
    if (!d || d.pl !== place()) return;
    const m = world.mons.find(o => o.mirror && !o.dead && o.uid === String(d.u));
    if (m) { m.mirror = false; killMonster(m); }
  }

  // ---------- v0.34: 상대 스킬 이펙트 ----------
  const peerFx = [];   // 확장되는 링 연출
  function emitSkill(key, lv, name, col) {
    if (!active()) return;
    R.emit('fx', { pl: place(), k: key, x: Math.round(heroCx()), y: Math.round(hero.y), f: hero.face, lv: lv | 0, nm: name, c: col || '#73eff7' }).catch(() => {});
  }
  function onFx(msg) {
    if (msg.isMe && msg.sameTab) return;
    const d = msg.data;
    if (!d || d.pl !== place()) return;
    const x = +d.x || 0, y = +d.y || 0, f = d.f < 0 ? -1 : 1, col = typeof d.c === 'string' ? d.c : '#73eff7';
    const cx = x, cy = y + 12;
    if (d.nm) floaters.push({ x: cx, y: y - 22, text: String(d.nm).slice(0, 12) + '!', color: (d.lv | 0) >= 2 ? '#fff4c2' : '#ffd86b', size: 10, life: 0.8, max: 0.8 });
    peerFx.push({ x: cx, y: cy, t: 0, max: 0.5, col, r0: 8, r1: 44 + (d.lv | 0) * 10 });
    // 색 입자 분출
    for (let i = 0; i < 14 + (d.lv | 0) * 6; i++) { const a = Math.random() * Math.PI * 2; parts.push({ x: cx, y: cy, vx: Math.cos(a) * rand(30, 90), vy: Math.sin(a) * rand(20, 60) - 20, g: 40, life: 0.5, max: 0.5, color: Math.random() < 0.3 ? '#ffffff' : col, size: 2 }); }
    sfx.skill && sfx.skill();
  }
  function drawPeerFx(dt) {
    for (let i = peerFx.length - 1; i >= 0; i--) {
      const e = peerFx[i]; e.t += dt;
      if (e.t >= e.max) { peerFx.splice(i, 1); continue; }
      const p = e.t / e.max, r = e.r0 + (e.r1 - e.r0) * p;
      ctx.save(); ctx.globalAlpha = (1 - p) * 0.8; ctx.strokeStyle = e.col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // ---------- 매 프레임 ----------
  function tick() {
    if (!active()) return;
    sendPresence(false);
    const now = performance.now();
    const here = samePlace();
    // 방장 정하기: 같은 곳에 있는 사람 중 라벨이 가장 작은 사람
    const wasHost = amHost;
    if (!inCombat() || !here.length) amHost = true;
    else if (me) amHost = !here.some(p => p.peer < me) || now - hostSeen > 2500;
    if (amHost && !wasHost) {
      for (const m of world.mons) if (m.mirror) { m.mirror = false; if (m.boss) m.awake = true; }
    }
    // v0.27.1: 보스방 인원 버프 (방장이 보스 체력·공격을 인원에 맞춰요. 체력 비율은 그대로)
    if (amHost && scene === 'boss' && !world.trial && !TR) {
      const n = here.length + 1;
      for (const m of world.mons) {
        if (!m.boss || m.dead || m.mirror || m.partyN === n) continue;
        if (!m.baseMaxHp) { m.baseMaxHp = m.maxHp; m.baseAtk = m.atk; }
        const r = m.hp / m.maxHp, was = m.partyN || 1;
        m.partyN = n; m.maxHp = m.baseMaxHp * partyBossHp(n); m.hp = r * m.maxHp; m.atk = m.baseAtk * partyBossAtk(n);
        if (n > was) { toast(`보스가 ${n}명을 느끼고 강해졌어요 · 체력 ×${partyBossHp(n)}`, '#ff9f5a'); sfx.boss(); }
      }
    }
    if (amHost && inCombat() && here.length && now - lastMons > 160) {
      lastMons = now;
      R.emit('mons', packMons()).catch(() => {});
    }
    if (hitQueue.length && now - lastHits > 150) {
      lastHits = now;
      R.emit('hit', { pl: place(), h: hitQueue.splice(0, 40) }).catch(() => {});
    }
  }
  // 남의 몬스터: 위치만 부드럽게 따라가고, 닿으면 나만 다쳐요
  function updateMirror(m, dt) {
    if (m.pvp) { if (typeof duelFollow === 'function') duelFollow(m, dt); return; }
    const k = Math.min(1, dt * 12);
    m.x += (m.gx - m.x) * k; m.y += (m.gy - m.y) * k;
    m.flash -= dt; m.squash = Math.max(0, (m.squash || 0) - dt * 7); m.contactCd -= dt;
    if (!hero.dead && hero.inv <= 0 && m.contactCd <= 0 && overlap(heroBox(), m)) { m.contactCd = 0.8; hurtHero(m); }
  }
  // 몬스터가 노릴 대상: 가장 가까운 사람 (나 또는 같은 곳의 다른 사람)
  function targetFor(m) {
    if (!active()) return null;
    const cx = m.x + m.w / 2;
    let best = null, bd = hero.dead ? 1e9 : Math.abs(heroCx() - cx);
    for (const p of samePlace()) {
      const pr = p.presence;
      if (pr.dd) continue;
      const d = Math.abs(+pr.x + 7 - cx);
      if (d < bd) { bd = d; best = { x: +pr.x + 7, y: +pr.y, face: pr.f < 0 ? -1 : 1 }; }
    }
    return best;
  }

  // ---------- 다른 사람 그리기 ----------
  let lastFxT = 0;
  function drawPeers() {
    if (!active()) { peerFx.length = 0; return; }
    if (peerFx.length) { const d = Math.max(0, Math.min(0.1, T - lastFxT)); drawPeerFx(d); }
    lastFxT = T;
    for (const p of samePlace()) {
      const pr = p.presence;
      let s = smooth.get(p.peer);
      if (!s) { s = { x: +pr.x || 0, y: +pr.y || 0 }; smooth.set(p.peer, s); }
      s.x += ((+pr.x || 0) - s.x) * 0.3; s.y += ((+pr.y || 0) - s.y) * 0.3;
      const lk = pr.lk || {};
      const eq = {};
      for (const k of ['helmet', 'armor', 'gloves', 'boots']) if (Array.isArray(lk[k])) eq[k] = { tier: clamp(+lk[k][0] || 0, 0, MAX_TIER), rarity: clamp(+lk[k][1] || 0, 0, RARITIES.length - 1) };
      const lo = Array.isArray(pr.lo) ? { hs: +pr.lo[0] || 0, hc: +pr.lo[1] || 0, sc: +pr.lo[2] || 0, ec: +pr.lo[3] || 0, cc: +pr.lo[4] || 0, sex: +pr.lo[5] || 0 } : null;
      const hs = heroSprite(eq, pr.wk ? Math.floor(T * 9) % 4 : 0, lo), hd = !isRetro();
      const face = pr.f < 0 ? -1 : 1;
      const hsx = Math.round(s.x + 7 - 16), hsy = Math.round(s.y + 28 - 32);
      shadow(s.x + 7, 18, s.y + 28);
      const peq = Object.assign({}, eq, Array.isArray(lk.weapon) ? { weapon: { tier: +lk.weapon[0] || 0 } } : {});
      if (hd) { if (eq.armor) drawHeroBack(eq.armor.tier, s.x + 7, hsy, face, pr.dd ? 0.35 : 0.9, peq.weapon && peq.weapon.tier >= INFINITE_TIER, 1.7); }
      else if (eq.armor && eq.armor.tier >= DIVINE_TIER) drawWings(s.x + 7, hsy, face, divineCount(peq) >= 5, pr.dd ? 0.35 : 0.9, (peq.weapon && peq.weapon.tier >= INFINITE_TIER));
      drawSpr(hs, hsx, hsy, 2, face < 0, pr.dd ? 0.35 : 0.92);
      if (eq.helmet && eq.helmet.tier >= DIVINE_TIER) (hd ? drawHaloHD : drawHalo)(s.x + 7, hsy, pr.dd ? 0.35 : 1, (peq.weapon && peq.weapon.tier >= INFINITE_TIER));
      // v0.34: 무한 무기 위성 아우라
      if (peq.weapon && peq.weapon.tier >= INFINITE_TIER && !pr.dd && typeof drawInfOrbits === 'function') drawInfOrbits(s.x + 7, s.y + 14, infStage(+lk.weapon[4] || 0));
      // 무기 (글로우·인챈트·강화 이펙트까지 내 캐릭터와 똑같이)
      if (Array.isArray(lk.weapon) && WEAPON_TYPES[lk.weapon[2]]) {
        const it = { tier: clamp(+lk.weapon[0] || 0, 0, MAX_TIER), rarity: clamp(+lk.weapon[1] || 0, 0, RARITIES.length - 1), wtype: lk.weapon[2], inf: !!lk.weapon[3], lvl: clamp(+lk.weapon[4] || 0, 0, MAX_ENH) };
        const enchK = lk.weapon[5] && ENCHANTS[lk.weapon[5]] ? lk.weapon[5] : null;
        const hw = heldWeapon(it), w = WEAPON_TYPES[it.wtype];
        let ang = w.style === 'shoot' ? 0 : w.style === 'thrust' ? 0.25 : 0.5, ox = 0;
        const sw = +pr.sw || 0;
        if (sw > 0) { if (w.style === 'swing') ang = -2.1 + (1 - Math.pow(1 - sw, 3)) * 4; else if (w.style === 'thrust') { ang = Math.PI / 2; ox = Math.sin(sw * Math.PI) * 16 - 4; } }
        else if (hw.k === 1 && w.style !== 'shoot') { ang = it.wtype === 'spear' ? 0.55 : 0.85; ox = 4; }
        const oyA = hw.arm ? (it.wtype === 'staff' ? -10 : it.wtype === 'bow' ? -4 : it.wtype === 'spear' && !sw ? -7 : 0) : 0;
        ctx.save();
        ctx.translate(hsx + (face > 0 ? 23 : 9) + ox * face, hsy + 25 + oyA);
        ctx.scale(face, 1); ctx.rotate(ang);
        const hk = hw.k || 2, dw = hw.spr.width * hk, dh = hw.spr.height * hk, x0 = -hw.px * hk, y0 = -hw.py * hk;
        if (it.rarity >= 3 || it.lvl >= 10 || it.tier >= DIVINE_TIER) {
          const gc = colorSprite(hw.spr, it.tier >= INFINITE_TIER ? '#b9a8ff' : it.tier >= DIVINE_TIER ? '#fff4c2' : it.lvl >= 10 && it.rarity < 3 ? '#ffe14d' : RARITIES[it.rarity].color);
          ctx.globalAlpha = (it.tier >= DIVINE_TIER ? 0.75 : 0.5) + Math.sin(T * 6) * 0.2;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(gc, x0 + dx, y0 + dy, dw, dh);
          ctx.globalAlpha = 1;
        }
        if (hw.k === 1 && !gfx.low) (hw.arm && it.wtype !== 'dagger' ? drawArmFx(ctx, it, hw.len, false) : drawSwordFx(ctx, it, hw.arm ? hw.len : hw.py - 4, 2.3, false));
        ctx.drawImage(hw.spr, x0, y0, dw, dh);
        if (hw.k === 1 && !gfx.low) (hw.arm && it.wtype !== 'dagger' ? drawArmFx(ctx, it, hw.len, true) : drawSwordFx(ctx, it, hw.arm ? hw.len : hw.py - 4, 2.3));
        ctx.restore();
        // 인챈트 입자 + 고강화 반짝임
        const handX = s.x + 7 + (face > 0 ? 9 : -9), handY = s.y + 25;
        if (enchK && Math.random() < 0.12) { const E = ENCHANTS[enchK]; parts.push({ x: handX + rand(-5, 5), y: handY - rand(2, 16), vx: rand(-6, 6), vy: enchK === 'poison' ? rand(10, 26) : rand(-24, -8), g: 0, life: 0.4, max: 0.4, color: E.color, size: 2 }); }
        if ((it.lvl >= 20 || it.tier >= DIVINE_TIER) && !pr.dd && Math.random() < 0.3) parts.push({ x: handX + rand(-6, 6), y: handY - rand(6, 18), vx: 0, vy: -12, g: 0, life: 0.4, max: 0.4, color: it.tier >= INFINITE_TIER ? pick(['#ffffff', '#b9a8ff', '#ff9ff3']) : it.tier >= DIVINE_TIER ? '#fff4c2' : '#ffffff', size: it.lvl >= 25 ? 2 : 1 });
        // 공격 궤적 (모든 무기 스타일)
        if (sw > 0) {
          const col = it.tier >= INFINITE_TIER ? '#b9a8ff' : it.tier >= DIVINE_TIER ? '#fff4c2' : enchK ? ENCHANTS[enchK].color : it.rarity >= 2 ? RARITIES[it.rarity].color : '#73eff7';
          if (w.style === 'swing') drawArc(s.x + 7 + face * 4, s.y + 12, 20, face, sw, col, it.tier >= DIVINE_TIER ? 3 : 2);
          else if (w.style === 'thrust') { const L = Math.sin(sw * Math.PI) * 18; if (Math.random() < 0.6) parts.push({ x: s.x + 7 + face * (10 + L), y: s.y + 12 + rand(-3, 3), vx: face * rand(20, 50), vy: rand(-6, 6), g: 0, life: 0.3, max: 0.3, color: col, size: 2 }); }
          else if (Math.random() < 0.5) parts.push({ x: s.x + 7 + face * 12, y: s.y + 14, vx: face * rand(10, 30), vy: rand(-8, 8), g: 0, life: 0.3, max: 0.3, color: col, size: 1 });
        }
      }
      // 이름표 · 체력
      const name = String(pr.n || '???').slice(0, NAME_MAX);
      const cls = CLASSES[pr.c] ? CLASSES[pr.c].name : '';
      if (typeof chatBubble === 'function') chatBubble(p.peer, Math.round(s.x + 7), Math.round(s.y - 24));
      text(`${pr.tt && ENDLESS_RANKS.some(k => k.name === pr.tt) ? '[' + pr.tt + '] ' : ''}${name} Lv.${clamp(+pr.lv || 1, 1, LEVEL_MAX)} ${cls}`, Math.round(s.x + 7), Math.round(s.y - 22), '#73eff7', 8, 'center');
      bar(Math.round(s.x - 5), Math.round(s.y - 9), 24, 2, clamp(+pr.hp || 0, 0, 1), '#38b764');
    }
  }

  // ---------- 멀티 창 ----------
  function render() {
    const el = $('multi-body');
    if (!el) return;
    const list = R ? R.peers().filter(p => p.presence && p.presence.n) : [];
    const where = pl => (pl === 'town' ? '마을' : typeof pl === 'string' && pl.includes(':') ? (pl.startsWith('boss') ? '보스방 ' : '스테이지 ') + pl.split(':')[1] : '-');
    const msg = {
      off: '방 코드를 정해서 친구와 같은 코드로 들어오면 함께 사냥할 수 있어요.',
      connecting: '연결하는 중...',
      on: `방 <b>${escapeHtml(roomCode)}</b>에 들어와 있어요. 같은 스테이지에 있으면 몬스터를 함께 잡아요.`,
      unavailable: IS_PC ? 'PC 버전의 멀티는 아직 준비 중이에요. 지금은 혼자 플레이할 수 있어요.' : '여기서는 멀티를 쓸 수 없어요. 게임 서버를 켜고(서버 시작) 브라우저에서 <b>http://localhost:3000</b> 으로 열어 주세요. (index.html 파일을 직접 열면 혼자 하기만 돼요)',
      noserver: '게임 서버에 연결할 수 없어요. 서버 창이 켜져 있는지 확인해 주세요.',
      lost: '서버 연결이 끊겼어요. 서버가 켜져 있는지 확인하고 다시 입장해 주세요.',
      full: '방이 꽉 찼어요 (최대 8명). 다른 방 코드를 써 주세요.',
      denied: '이 페이지에서 멀티 신호를 보낼 권한이 없어요. 게임 페이지 주인에게 "참여 가능" 이상 권한을 받아야 해요.',
    }[status];
    el.innerHTML = `
      <p class="hint">${msg}</p>
      <div class="set-row"><input id="room-code" maxlength="40" value="${escapeHtml(roomCode)}" placeholder="방 코드" autocomplete="off">
        ${R ? '<button id="btn-room-leave" class="ghost small">나가기</button>' : '<button id="btn-room-join" class="small">입장</button>'}</div>
      ${R && serverAddrs.length ? `<p class="hint">같은 와이파이 친구 접속 주소: ${serverAddrs.map(a => `<b>http://${escapeHtml(a)}:${escapeHtml(location.port || '80')}</b>`).join(', ')}</p>` : ''}
      ${R ? `<h4>지금 방에 있는 사람 (${list.length})</h4>
        <div class="peer-list">${list.map(p => {
          const pr = p.presence;
          return `<div class="peer-row ${p.isMe && p.sameTab ? 'me' : ''}"><b>${escapeHtml(String(pr.n).slice(0, NAME_MAX))}</b>${!(p.isMe && p.sameTab) && typeof duelButtons === 'function' ? duelButtons(p) : ''}
            <span>${CLASSES[pr.c] ? CLASSES[pr.c].name : ''} Lv.${clamp(+pr.lv || 1, 1, LEVEL_MAX)}</span>
            <span>${where(pr.pl)}</span>${p.isMe && p.sameTab ? '<span class="tag">나</span>' : ''}${p.guest ? '<span class="tag">게스트</span>' : ''}</div>`;
        }).join('') || '<div class="hint">아직 아무도 없어요.</div>'}</div>` : ''}
      ${R && typeof duelRecordHTML === 'function' ? duelRecordHTML() : ''}
      ${R && typeof chatHistoryHTML === 'function' ? `<h4>대화</h4>${chatHistoryHTML()}<div class="set-row"><button class="small" id="btn-chat-open">말하기 (Enter)</button></div>` : ''}
      <ul class="multi-help">
        <li>친구와 <b>같은 방 코드</b>로 들어오고, 같은 스테이지에 있으면 서로 보이고 몬스터를 함께 잡아요.</li>
        <li>몬스터는 한 사람(방장)이 움직이고, 처치 보상(골드·경험치·드롭)은 <b>각자</b> 받아요.</li>
        ${onServer() ? '<li>게임 서버를 켠 컴퓨터가 켜져 있어야 친구가 들어올 수 있어요.</li>' : '<li>claude.ai에서는 친구가 게임 페이지에 초대되어 있고 <b>참여 가능</b> 이상 권한이 있어야 해요.</li>'}
        <li>신호가 가끔 늦거나 빠질 수 있어요. 자동 사냥도 함께 쓸 수 있어요.</li>
        <li><b>결투장</b>: 둘 다 마을에 있을 때 이름 옆 <b>실력전</b>(같은 능력치) 또는 <b>장비전</b>(내 장비 그대로)을 눌러 신청해요.</li>
      </ul>`;
  }
  function open() { render(); $('multi-modal').classList.remove('hide'); }
  function close() { $('multi-modal').classList.add('hide'); canvas.focus(); }

  // 버튼 연결
  $('btn-multi').addEventListener('click', e => { open(); e.target.blur(); });
  $('btn-close-multi').addEventListener('click', close);
  $('multi-body').addEventListener('click', e => {
    if (e.target.id === 'btn-room-join') connect($('room-code').value);
    if (e.target.id === 'btn-room-leave') leave();
    if (e.target.id === 'btn-chat-open') { close(); openChatBox(); }
  });
  $('multi-body').addEventListener('keydown', e => { if (e.target.id === 'room-code' && e.key === 'Enter') { R ? null : connect(e.target.value); } });

  // v0.26: 결투용 도구
  const emitDuel = d => { if (active()) R.emit('duel', d).catch(() => {}); };
  const onDuel = f => extSubs.push(f);
  const emitChat = d => { if (active()) R.emit('chat', d).catch(() => {}); };
  const onChat = f => chatSubs.push(f);
  const peerById = id => others().find(p => p.peer === id) || null;
  const myId = () => me;
  return { tick, hit, onKill, updateMirror, targetFor, drawPeers, leave, active, isHost: () => amHost, count: () => others().length, emitDuel, onDuel, emitChat, onChat, emitSkill, peerById, myId, render, smoothOf: id => smooth.get(id) };
})();
