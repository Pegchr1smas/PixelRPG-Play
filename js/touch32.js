// ===================== 화면 맞춤 · 터치 조작 (v0.46) =====================
// ---------- 화면 크기에 맞추기 ----------
let _hudCut = 0, _fitQ = 0;
const hudCut = () => _hudCut;
function fitView() {
  const b = document.body, W1 = innerWidth, H1 = innerHeight, touch = b.classList.contains('touch-mode'), st = b.style, port = touch && H1 > W1 * 1.05; if (!W1 || !H1) return;
  if (isRetro()) { for (const k of ['--tb', '--bw', '--hz', '--uz', '--cvb']) st.removeProperty(k); b.classList.remove('port', 'tight'); canvas.style.imageRendering = ''; _hudCut = 0; return; }
  b.classList.toggle('port', port);
  if (touch) {
    const m = { s: 0.85, m: 1, l: 1.16, xl: 1.32 }[touchUi.size] || 1; let tb;
    if (port) tb = Math.min(W1 / 5.7, 92, (H1 - W1 * 9 / 16 - 120) / 3.5) * Math.min(1, m);
    else tb = Math.min(clamp(Math.min(H1 * 0.172, W1 * 0.084), 44, 84) * m, Math.max(44, (H1 - 158) / 3.42), W1 / 7.6);
    st.setProperty('--tb', tb.toFixed(1) + 'px'); st.removeProperty('--bw'); st.removeProperty('--hz'); st.removeProperty('--uz'); b.classList.remove('tight');
  } else {
    b.classList.toggle('tight', W1 < 1000 || H1 < 640); const hd = document.querySelector('header'), sg = document.querySelector('.stage'), tight = b.classList.contains('tight');
    const uz0 = clamp(Math.min(W1 / 1500, H1 / 900), 1, 2.4); st.setProperty('--uz', uz0.toFixed(3));
    const free = H1 - hd.getBoundingClientRect().height - (tight ? 22 : 70 * uz0), bw = Math.max(300, Math.min(sg.clientWidth || W1, free * 16 / 9)), hz = bw < 1000 ? Math.max(0.56, bw / 1000) : Math.max(1, bw / 1300);
    st.setProperty('--bw', Math.round(bw) + 'px'); st.setProperty('--hz', hz.toFixed(3));
  }
  const r = canvas.getBoundingClientRect(); canvas.style.imageRendering = r.width && r.width * (devicePixelRatio || 1) < 950 ? 'auto' : '';   // 줄여서 보일 때 글자가 깨지지 않게
  st.setProperty('--cvb', Math.round(r.bottom) + 'px'); _hudCut = 0;
  if (touch && !port) { const h = document.querySelector('.res').getBoundingClientRect(), L = h.width && !b.classList.contains('lefty-x') ? r.right - h.left : 0; if (L > 0 && r.width) _hudCut = Math.min(80, Math.ceil(L / r.width * W) + 2); }
}
const fitSoon = () => { cancelAnimationFrame(_fitQ); _fitQ = requestAnimationFrame(() => { fitView(); setTimeout(fitView, 260); }); };
window.addEventListener('resize', fitSoon); window.addEventListener('orientationchange', () => setTimeout(fitSoon, 200)); document.addEventListener('fullscreenchange', () => setTimeout(fitSoon, 150)); if (window.visualViewport) visualViewport.addEventListener('resize', fitSoon);
let _bodyCls = ''; new MutationObserver(() => { const c = ['touch-mode', 'drawer-open', 'ui-new', 'on-title', 'in-town'].filter(k => document.body.classList.contains(k)).join(); if (c !== _bodyCls) { _bodyCls = c; fitSoon(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

// ---------- 이동 스틱: 누른 자리에 생기고, 끝까지 밀면 달려요 ----------
const STK = { id: null, x: 0, y: 0, x0: 0, y0: 0, t: 0, moved: false };
(() => {
  const z = $('stick-zone'), s = $('stick'), k = s.firstElementChild, R = () => (parseFloat(getComputedStyle(document.body).getPropertyValue('--tb')) || 60) * 0.78;
  const show = (x, y) => { const r = z.getBoundingClientRect(); s.style.left = x - r.left + 'px'; s.style.top = y - r.top + 'px'; s.classList.add('on'); };
  const apply = e => { const r = R(); let dx = e.clientX - STK.x, dy = e.clientY - STK.y; const L = Math.hypot(dx, dy); if (L > r * 1.2) { const q = 1 - r * 1.2 / L; STK.x += dx * q; if (Math.abs(dx) > Math.abs(dy)) STK.y += dy * q; dx = e.clientX - STK.x; dy = e.clientY - STK.y; show(STK.x, STK.y); }
    if (Math.hypot(e.clientX - STK.x0, e.clientY - STK.y0) > 9) { STK.moved = true; tapGoal = null; } const q = Math.min(1, r / (Math.hypot(dx, dy) || 1)); k.style.transform = `translate(${dx * q}px, ${dy * q}px)`;
    const down = dy > r * 0.6 && dy > Math.abs(dx) * 1.3; input.left = !down && dx < -r * 0.22; input.right = !down && dx > r * 0.22; input.down = down; input.run = Math.abs(dx) > r * 0.86; s.classList.toggle('run', input.run && !down); };
  const end = e => { if (STK.id !== e.pointerId) return; STK.id = null; input.left = input.right = input.down = input.run = false; s.classList.remove('on', 'run'); s.style.left = s.style.top = ''; k.style.transform = '';
    if (!STK.moved && performance.now() - STK.t < 260 && e.type === 'pointerup') { const c = canvas.getBoundingClientRect(); if (e.clientX > c.left && e.clientX < c.right && e.clientY > c.top && e.clientY < c.bottom) canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: e.clientX, clientY: e.clientY, pointerType: 'touch', bubbles: true })); } };   // 톡 치면 뒤에 있는 NPC를 고른 걸로
  z.addEventListener('pointerdown', e => { if (STK.id !== null) return; e.preventDefault(); STK.id = e.pointerId; STK.x = STK.x0 = e.clientX; STK.y = STK.y0 = e.clientY; STK.t = performance.now(); STK.moved = false; try { z.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ } show(e.clientX, e.clientY); });
  z.addEventListener('pointermove', e => { if (STK.id === e.pointerId) apply(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(n, end);
  // 버튼 방식: 누른 채 옆 버튼으로 밀면 방향이 바뀌어요
  const lb = document.querySelector('[data-touch=left]'), rb = document.querySelector('[data-touch=right]');
  for (const b of [lb, rb]) { b.addEventListener('pointermove', e => { if (!b._dn) return; const a = lb.getBoundingClientRect(), c = rb.getBoundingClientRect(), m = (a.left + a.right + c.left + c.right) / 4, L = (e.clientX < m) === (a.left < c.left); input.left = L; input.right = !L; lb.classList.toggle('on', L); rb.classList.toggle('on', !L); }); b.addEventListener('pointerdown', () => { b._dn = 1; }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b._dn = 0; input.left = input.right = false; lb.classList.remove('on'); rb.classList.remove('on'); }); }
  // 짧은 진동
  document.querySelectorAll('.touch button').forEach(b => b.addEventListener('pointerdown', () => { if (touchUi.vib !== 0 && navigator.vibrate) try { navigator.vibrate(9); } catch (x) { /* 무시 */ } }));
  // 확대·길게 누르기 메뉴가 조작을 끊지 않게
  const T1 = () => document.body.classList.contains('touch-mode'); for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => { if (T1()) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (T1() && !e.target.closest('input, textarea')) e.preventDefault(); }); document.querySelector('.touch').addEventListener('touchmove', e => e.preventDefault(), { passive: false }); let lt = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (T1() && n - lt < 320 && e.target.closest('#battle, .touch')) e.preventDefault(); lt = n; }, { passive: false });
  const drop = () => { STK.id = null; input.left = input.right = input.down = input.run = input.attack = input.jumpHeld = false; s.classList.remove('on', 'run'); s.style.left = s.style.top = ''; k.style.transform = ''; document.querySelectorAll('.touch .on').forEach(b => b.classList.remove('on')); }; document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); });
})();

// ---------- 아래 줄: 자주 쓰는 것만, 나머지는 ⋯ 안에 ----------
let moreOpen = false;
function touchCtrlHTML() {
  const auto = `<button data-auto="1" class="t-auto ${S.auto.on ? 'auto-on' : ''}">자동 ${S.auto.on ? 'ON' : 'OFF'}</button>`, more = L => `<button data-more="1" class="t-sq ${moreOpen ? 'on' : ''}" aria-label="더 보기">⋯</button>${moreOpen ? `<div class="more-pop">${L.join('')}<div class="more-money">골드 <b>${fmt(S.gold)}</b> · 젬 <b>${fmt(S.gems || 0)}</b></div></div>` : ''}`;
  const adv = `<label class="toggle"><input type="checkbox" id="auto-adv" ${S.auto.advance ? 'checked' : ''}><span></span>다음 스테이지로 자동 이동</label>`, farm = `<button data-farm="1" class="${(S.farm || 1) > 1 ? 'farm-on' : ''}">적 수 ×${S.farm || 1}</button>`, full = document.fullscreenEnabled ? `<button data-fullt="1">${document.fullscreenElement ? '전체화면 끄기' : '전체화면'}</button>` : '';
  if (scene === 'town') return `<button class="t-sq" data-stage="-1" ${S.stage <= 1 ? 'disabled' : ''} aria-label="이전 스테이지">&lt;</button><button class="stage-pick" data-stagesel="1"><b>${S.stage}</b>스테이지 ▾</button><button class="t-sq" data-stage="1" ${S.stage >= S.maxStage ? 'disabled' : ''} aria-label="다음 스테이지">&gt;</button><button data-go="field" class="t-go">출발</button>${more([hardOpen(S.stage, S.maxStage) ? `<button class="${S.hard ? 'hard-on' : ''}" data-hard="1">하드 ${S.hard ? 'ON' : 'OFF'}</button>` : '', auto, farm, adv, full])}`;
  if (TR) return `<span class="tower-tag">${TR.floor}층 · 코인 ${TR.coins}</span><button data-go="town">탑 포기</button>`;
  if (inCombat() && hero.waitRetry) return `<button data-go="retry" class="t-go">↻ ${scene === 'boss' ? '보스 다시 도전' : '다시하기'}</button><button data-go="town">마을로</button>`;
  if (inCombat()) return `${auto}<button data-go="town">마을로</button>${more([retryOk() ? `<button data-go="retry">↻ 처음부터 다시</button>` : '', farm, adv, full])}`;
  if (scene === 'arena') return `<span class="tower-tag">결투</span><button data-go="town">기권</button>`; return '';
}
document.addEventListener('click', e => { if (e.target.closest('[data-more]')) { moreOpen = !moreOpen; uiDirty = true; return; } if (e.target.closest('[data-fullt]')) { toggleFullscreen(); moreOpen = false; uiDirty = true; return; } if (moreOpen && (!e.target.closest('.more-pop') || e.target.closest('[data-go]'))) { moreOpen = false; uiDirty = true; } });
// 첫 만남 안내는 바깥을 누르면 닫혀요
document.addEventListener('pointerdown', e => { const g = $('guide-card'); if (g && !g.classList.contains('hide') && !e.target.closest('#guide-card')) g.classList.add('hide'); }, true);
let _mScene = '', _money = 0;
function touchTick() { if (!document.body.classList.contains('touch-mode') || isRetro()) return; if (scene !== _mScene) { _mScene = scene; moreOpen = false; uiDirty = true; fitSoon(); } if (document.body.classList.contains('drawer-open') && performance.now() - _money > 300) { _money = performance.now(); setHTML($('m-money'), `골드 <b>${fmt(S.gold)}</b> 젬 <b>${fmt(S.gems || 0)}</b>`); } }
fitView(); fitSoon();
