// =====================================================================
//  v0.19: 스토리 (시작 · 40/80스테이지 · 엔딩 + 크레딧 + 모험 기록)
// =====================================================================
// storyOn 은 game.js 에 있어요 (첫 프레임이 먼저 돌 수 있어서)

const Story = (() => {
  const SW = 320, SH = 180, SG = 150;
  const cv = document.createElement('canvas');
  cv.width = SW * 3; cv.height = SH * 3; cv.id = 'story-canvas';
  const g = cv.getContext('2d');
  let panels = [], idx = 0, page = 0, shown = 0, t = 0, pt = 0, onDone = null, typing = false, autoT = 0, lastNow = 0, raf = 0, track = null;

  // 받침 따라 은/는, 이/가
  const josa = (w, a, b) => { if (LANG === 'en') return w; const c = (w || '').charCodeAt((w || '').length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const nm = () => S.name || '용사';
  const fill = s => T_(s).replace(/\{이름은\}/g, josa(nm(), '은', '는')).replace(/\{이름이\}/g, josa(nm(), '이', '가')).replace(/\{이름\}/g, nm());

  // ---------- 그리기 도우미 ----------
  function spr(img, x, y, s = 2, flip = false, a = 1) {
    if (!img) return;
    if (img.hd32) { x -= 7 * s; y -= 4.5 * s; s /= 2; }
    g.save(); g.globalAlpha *= a;
    if (flip) { g.translate(Math.round(x + img.width * s), Math.round(y)); g.scale(-1, 1); g.drawImage(img, 0, 0, img.width * s, img.height * s); }
    else g.drawImage(img, Math.round(x), Math.round(y), img.width * s, img.height * s);
    g.restore();
  }
  // 보스: 예전 32칸 자리(x, y, 배율)에 새 그림의 발이 오도록 맞춰요
  function sprB(name, v, x, y, s = 2, flip = false, a = 1, col) {
    const n = !isRetro() && boss32(name, 0, v || 'n'), im = n || bossSprite(name, v || 'n'), pic = im && col ? colorSprite(im, col) : im; if (!n) { spr(pic, x, y, s, flip, a); return; }
    const k = s / 2; g.save(); g.globalAlpha *= a; g.translate(Math.round(x + 16 * s), Math.round(y + 32 * s)); if (flip) g.scale(-1, 1); if (k < 1) g.imageSmoothingEnabled = true; g.drawImage(pic, -BCX * k, -BCY * k, BW * k, BH * k); g.restore();
  }
  const hero = () => heroSprite(S.eq, false, S.look);
  const npc = key => { const s = TOWN_SPOTS.find(s => s.key === key) || {}; return npcSpriteOf(s); };
  const paladin = () => heroSprite(ALLY_EQ, false, ALLY_LOOK);
  function bgRegion(ri) { g.drawImage(getBackground(ri, SW, SH, SG), 0, 0); }
  function bgTown() { if (!isRetro()) { g.drawImage(getTownSky(SW, SH, SG), 0, 0); g.drawImage(town32(TOWN_W, SH, SG).cv, -40, 0); return; } g.drawImage(getTownBackground(SW, SH, SG), 0, 0); }
  function bgGrad(top, bot) { const gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, SW, SH); }
  function stars(n, col, seed = 7) {
    let r = seed;
    for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const x = r % SW; r = (r * 9301 + 49297) % 233280; const y = r % SH;
      g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    g.globalAlpha = 1;
  }
  function orb(x, y, r, col, a = 1) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));   // 같은 색으로 투명해져야 회색 테두리가 안 생겨요
    g.save(); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
  }
  function rays(x, y, n, len, col, a) {
    g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 2;
    for (let i = 0; i < n; i++) { const an = t * 0.3 + i * Math.PI * 2 / n; g.beginPath(); g.moveTo(x + Math.cos(an) * 14, y + Math.sin(an) * 14); g.lineTo(x + Math.cos(an) * len, y + Math.sin(an) * len); g.stroke(); }
    g.restore();
  }
  function motes(col, n = 30, up = true) {
    for (let i = 0; i < n; i++) {
      const x = (i * 53 + Math.sin(t + i) * 8) % SW, y = up ? SH - ((t * 14 + i * 37) % (SH + 10)) : (t * 10 + i * 41) % SH;
      g.globalAlpha = 0.6; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + (i % 2));
    }
    g.globalAlpha = 1;
  }
  const bob = (k = 1) => Math.round(Math.sin(t * 2) * k);
  function txt(s, x, y, col, size, align = 'center', bold = true) {
    g.font = `${bold ? 'bold ' : ''}${size * 3}px "Galmuri11", "Noto Sans KR", sans-serif`;
    g.textAlign = align; g.textBaseline = 'middle';
    g.save(); g.scale(1 / 3, 1 / 3);
    g.fillStyle = '#000'; g.fillText(s, x * 3 + 3, y * 3 + 3);
    g.fillStyle = col; g.fillText(s, x * 3, y * 3);
    g.restore();
  }

  // ---------- 장면 ----------
  const fieldHero = (x = 120) => spr(hero(), x, SG - 28 + bob(0), 2);
  const SCENES = {
    intro: [
      { draw() { bgGrad('#fffbea', '#ffd86b'); motes('#ffffff', 40); rays(160, 70, 12, 70 + Math.sin(t) * 6, '#ffffff', 0.5); orb(160, 70, 34, 'rgba(255,255,255,1)'); orb(160, 70, 16, 'rgba(255,240,180,1)'); },
        text: ['아주 먼 옛날, 창조신은 빛으로 세상을 빚었어요.', '그리고 남은 빛을 세상 곳곳의 돌과 장비에 나누어 담았지요.'] },
      { draw() { bgGrad('#1a0a24', '#3b1d3f'); stars(60, '#b25df0'); orb(160, 92, 70, 'rgba(120,40,160,0.9)', 0.6 + Math.sin(t * 3) * 0.1); sprB('창조신의 그림자', 'n', 128, 58 + bob(2), 2); },
        text: ['하지만 빛이 강할수록 그림자도 짙어지는 법.', '어느 날, 창조신의 그림자가 떨어져 나와 세상의 끝 너머로 숨어 버렸어요.'] },
      { draw() { bgRegion(7); g.fillStyle = 'rgba(40,0,40,0.35)'; g.fillRect(0, 0, SW, SH); sprB('마왕', 'n', 190, SG - 64 + 1, 2, true); sprB('고블린 대장', 'n', 90, SG - 32, 1); sprB('해골 기사', 'n', 128, SG - 32, 1); sprB('킹 슬라임', 'n', 56, SG - 32, 1); motes('#e43b44', 20, true); },
        text: ['그림자의 기운이 퍼지자 마왕과 괴물들이 깨어났어요.', '숲과 사막과 얼음 땅이 하나씩 어둠에 물들어 갔어요.'] },
      { draw() { bgTown(); spr(npc('shop'), 200, SG - 32, 2, true); spr(npc('smith'), 244, SG - 32, 2, true); fieldHero(110 + Math.min(40, t * 8)); },
        text: ['초원 마을의 젊은 모험가, {이름}.', '"빛을 모으면 그림자를 막을 수 있다." 오래된 전설을 믿고, {이름은} 첫 걸음을 내디뎌요.'] },
    ],
    mid40: [
      { draw() { bgRegion(7); const a = Math.max(0.25, 1 - t * 0.15); sprB('마왕', 'n', 180, SG - 64, 2, true, a, '#566c86'); orb(212, SG - 40 - t * 12, 14, 'rgba(40,0,60,1)', Math.max(0, 1 - t * 0.12)); fieldHero(110); },
        text: ['마왕: "크윽… 나는… 조종당하고 있었을 뿐이다…"', '쓰러진 마왕의 몸에서 검은 그림자가 빠져나와 세상의 끝 쪽으로 날아갔어요.', '마왕도 꼭두각시였어요. 진짜 적은 세상의 끝 너머에 있어요.'] },
    ],
    mid80: [
      { draw() { bgRegion(15); const w = Math.min(60, t * 12); orb(220, 90, 30 + w, 'rgba(255,250,220,1)', 0.9); g.fillStyle = '#fffbea'; g.fillRect(220 - w / 4, 40, w / 2, SG - 40); motes('#fff4c2', 30, true); fieldHero(110); },
        text: ['종말의 거신이 무너지자 세상의 끝이 갈라지며 빛의 길이 열렸어요.', '그 너머는 신의 땅. 그림자는 그곳 신의 옥좌에 앉아 기다리고 있어요.'] },
    ],
    ending: [
      { draw() { bgRegion(19); const a = Math.max(0, 1 - t * 0.12); sprB('창조신의 그림자', 'p2', 176, SG - 64, 2, true, a); orb(208, SG - 32, 20 + t * 8, 'rgba(255,255,255,1)', Math.min(1, t * 0.15)); motes('#ffffff', 40, true); fieldHero(100); },
        text: ['창조신의 그림자가 무너지며, 빛과 어둠이 하나로 섞이기 시작했어요.'] },
      { draw() { bgGrad('#fffbea', '#ffd86b'); motes('#ffffff', 40); rays(200, 64, 14, 72, '#ffffff', 0.5); orb(200, 64, 38, 'rgba(255,255,255,1)'); orb(200, 64, 16, 'rgba(255,240,180,1)'); spr(hero(), 90, SG - 28 + bob(1), 2); },
        text: ['창조신: "{이름}, 네가 모은 빛이 나를 다시 하나로 만들었구나."', '창조신: "고맙다, 작은 용사여. 이제 세상은 다시 빛과 그림자가 함께 숨 쉴 거란다."'] },
      { draw() { bgTown(); spr(npc('shop'), 40, SG - 32, 2); spr(npc('smith'), 70, SG - 32, 2); if (S.enchanterFreed) spr(npc('enchant'), 230, SG - 32, 2, true); spr(npc('trainer'), 262, SG - 32, 2, true); if (S.paladinFreed) spr(paladin(), 196, SG - 28, 2, true); fieldHero(140); motes('#ffcd75', 20, false); },
        text: ['{이름은} 초원 마을로 돌아왔어요.', '마을 사람들이 환하게 웃으며 맞아 주었어요. 긴 모험이 끝났어요.'] },
      { type: 'credits', dur: 60 },
      { type: 'stats' },
      { draw() { bgGrad('#0a0a18', '#1a1c2c'); stars(80, '#73eff7'); orb(240, 70, 26, 'rgba(63,240,224,1)', 0.5 + Math.sin(t * 4) * 0.2); txt('THE END', 160, 70, '#fff4c2', 18); txt('이제부터는 무한 모드예요', 160, 92, '#d8d0ee', 8, 'center', false); },
        text: ['…그런데 차원의 탑 쪽에서 이상한 기운이 느껴져요.', '모험은 아직 끝나지 않았는지도 몰라요.'] },
    ],
  };

  // ---------- 크레딧 ----------
  function drawCredits(p) {
    const n = BASE_REGIONS, each = p.dur / n, ri = Math.min(n - 1, Math.floor(pt / each)), lt = pt - ri * each;
    bgRegion(ri);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, SW, SH);
    const a = Math.min(1, lt * 2, (each - lt) * 2);
    const boss = REGIONS[ri].boss;
    sprB(boss.name, boss.final ? 'p2' : 'n', 32, SG - 64 + bob(1), 2, false, a);
    txt(REGIONS[ri].name, 64, 22, '#ffe14d', 8, 'center', false);
    txt(boss.name, 64, SG + 12, '#ffffff', 8);
    // 오른쪽에 올라가는 크레딧
    const lines = [];
    for (const [k, v] of CREDITS) { lines.push([k, '#ffcd75', 7]); for (const x of [].concat(v)) lines.push([fill(x), '#ffffff', 9]); lines.push(['', '', 6]); }
    let y = SH + 10 - pt * (SH + lines.length * 13) / p.dur * 1.05;
    for (const [s, c, sz] of lines) { if (s && y > -10 && y < SH + 10) txt(s, 220, y, c, sz, 'center', sz > 7); y += sz === 6 ? 8 : 13; }
  }

  // ---------- 모험 기록 ----------
  function drawStats() {
    bgGrad('#1a1c2c', '#29366f'); stars(50, '#ffffff');
    spr(hero(), 34, 64 + bob(1), 3);
    txt('모험 기록', 190, 20, '#ffe14d', 11);
    const st = S.stat, w = S.eq.weapon;
    const mins = Math.floor((st.playT || 0) / 60);
    const rows = [
      ['이름', `${nm()} · ${CLASSES[S.cls].name} Lv.${S.lv}`],
      ['플레이 시간', st.playT ? `${Math.floor(mins / 60)}시간 ${mins % 60}분` : '기록 없음'],
      ['처치한 몬스터', fmt(S.kills)],
      ['쓰러뜨린 보스', fmt(st.boss || 0)],
      ['최고 데미지', st.bestHit ? fmtDmg(st.bestHit) : '기록 없음'],
      ['쓰러진 횟수', st.deaths != null ? fmt(st.deaths) + '번' : '기록 없음'],
      ['최고 강화', '+' + S.bestEnh],
      ['주 무기', w ? `${RARITIES[w.rarity].name} ${itemName(w)} +${w.enh || 0}` : '없음'],
    ];
    rows.forEach(([k, v], i) => { txt(k, 120, 42 + i * 15, '#a9c4f2', 7, 'left', false); txt(v, 300, 42 + i * 15, '#ffffff', 8, 'right'); });
    txt('(플레이 시간 · 쓰러진 횟수 · 최고 데미지는 v0.19부터 기록돼요)', 160, 172, '#8a82a6', 5.5, 'center', false);
  }

  // ---------- 진행 ----------
  const box = () => document.getElementById('story-text');
  function curText() { const p = panels[idx]; return p && p.text ? fill(p.text[page]) : ''; }
  function setPage() {
    shown = 0; typing = !!curText(); autoT = 0;
    const b = box(); b.classList.toggle('hide', !panels[idx].text);
    b.querySelector('.st-line').textContent = '';
    b.querySelector('.st-next').classList.add('hide');
  }
  function next() {
    const p = panels[idx];
    if (typing) { shown = curText().length; typing = false; return; }
    if (p.text && page < p.text.length - 1) { page++; setPage(); return; }
    idx++; page = 0; pt = 0;
    if (idx >= panels.length) return close();
    setPage();
  }
  function frame(now) {
    if (!storyOn) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000 || 0); lastNow = now; t += dt; pt += dt;
    const p = panels[idx];
    g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, SW, SH);
    if (p.type === 'credits') { drawCredits(p); if (pt >= p.dur) next(); }
    else if (p.type === 'stats') drawStats();
    else p.draw();
    // 장면 바뀔 때 살짝 어둡게 시작
    if (pt < 0.4) { g.fillStyle = `rgba(0,0,0,${1 - pt / 0.4})`; g.fillRect(0, 0, SW, SH); }
    if (p.text) {
      const s = curText();
      if (typing) { shown = Math.min(s.length, shown + dt * 32); if (shown >= s.length) typing = false; }
      box().querySelector('.st-line').textContent = s.slice(0, Math.floor(shown));
      box().querySelector('.st-next').classList.toggle('hide', typing);
      // 자동 사냥 중(대사만 있는 중간 장면)에는 저절로 넘어가요
      if (!typing && opts.auto) { autoT += dt; if (autoT > 3.5) next(); }
    } else if (p.type === 'stats' && opts.auto) { autoT += dt; if (autoT > 6) next(); }
    raf = requestAnimationFrame(frame);
  }
  let opts = {};
  function play(id, done, o = {}) {
    if (storyOn) return;
    panels = SCENES[id]; idx = 0; page = 0; t = 0; pt = 0; onDone = done; opts = o;
    storyOn = true;
    const ov = document.getElementById('story');
    const wrap = ov.querySelector('.story-stage');
    if (!wrap.contains(cv)) wrap.prepend(cv);
    ov.classList.remove('hide');
    document.getElementById('story-skip').textContent = id === 'ending' ? '건너뛰기 ⏭' : '건너뛰기 ⏭';
    track = null;
    try { Sound.init(); Sound.setTrack(id === 'ending' ? 'ending' : 'story'); } catch (e) { /* 소리 없이 */ }
    for (const k in input) if (typeof input[k] === 'boolean') input[k] = false;
    setPage();
    lastNow = performance.now(); raf = requestAnimationFrame(frame);
  }
  function close() {
    if (!storyOn) return;
    storyOn = false; cancelAnimationFrame(raf);
    document.getElementById('story').classList.add('hide');
    try { Sound.setTrack(scene === 'town' || scene === 'title' ? 'town' : scene === 'boss' ? 'b' + regionIndex(S.stage) : fieldTrack()); } catch (e) { /* 무시 */ }
    const d = onDone; onDone = null; if (d) d();
    canvas.focus();
  }
  function key(e) {
    e.preventDefault(); e.stopPropagation();
    if (e.repeat) return;
    if (e.code === 'Escape') return close();
    if (['Enter', 'Space', 'KeyE', 'KeyZ', 'KeyJ', 'ArrowRight'].includes(e.code)) next();
  }
  document.getElementById('story-skip').addEventListener('click', e => { e.stopPropagation(); close(); });
  document.getElementById('story').addEventListener('click', e => { if (e.target.closest('.story-choice')) return; next(); });
  return { play, close, key, next, cur: () => panels[idx] && panels[idx].type };
})();

// ---------- 시작 / 중간 / 엔딩 연결 ----------
function storySeenOnDevice() { try { return localStorage.getItem('prpg-story-seen') === '1'; } catch (e) { return false; } }
function markStorySeen() { try { localStorage.setItem('prpg-story-seen', '1'); } catch (e) { /* 무시 */ } }
// 새 캐릭터: 처음이면 바로 보여 주고, 이미 본 기기라면 물어봐요
function introForNewChar() {
  if (!storySeenOnDevice()) { Story.play('intro', markStorySeen); return; }
  const c = document.getElementById('story-choice'); c.classList.remove('hide');
}
document.getElementById('story-choice').addEventListener('click', e => {
  const b = e.target.closest('[data-sc]'); if (!b) return;
  document.getElementById('story-choice').classList.add('hide');
  if (b.dataset.sc === 'watch') Story.play('intro', markStorySeen);
  canvas.focus();
});
// 보스를 처음 쓰러뜨렸을 때 (40 마왕, 80 세계의 끝, 100 엔딩)
function storyOnBossClear(stage, reg) {
  const first = S.maxStage <= stage;
  if (stage === 40 && first && !S.storyFlags.mid40) { S.storyFlags.mid40 = true; setTimeout(() => Story.play('mid40', null, { auto: autoActive() }), 2400); return true; }
  if (reg.boss.gate && first && !S.storyFlags.mid80) { S.storyFlags.mid80 = true; setTimeout(() => Story.play('mid80', null, { auto: autoActive() }), 2400); return true; }
  if (reg.boss.final && !S.storyFlags.ending && stage <= 100) {
    S.storyFlags.ending = true;
    setTimeout(() => Story.play('ending', () => { toast('엔딩은 설정 → 스토리 다시 보기에서 언제든 다시 볼 수 있어요', '#ffe14d'); saveState(); }), 3200);
    return true;
  }
  return false;
}
// 업데이트 전에 이미 100스테이지를 깬 캐릭터: 강제로 안 보여 주고 알림만
function storyNoticeOnLoad() {
  if (S.trueEnding && !S.storyFlags.ending && !S.storyFlags.notified) {
    S.storyFlags.notified = true;
    setTimeout(() => toast('새 엔딩이 생겼어요! 설정 → 스토리 다시 보기에서 볼 수 있어요', '#fff4c2'), 2500);
    log('<b>v0.19</b> 엔딩 장면이 추가됐어요. 설정 → <b>엔딩 다시 보기</b>에서 볼 수 있어요.', 'great');
  }
}
