'use strict';
// =====================================================================
//  chat.js — 멀티 채팅 (v0.27.2)
//  · 멀티 방에 들어가 있으면 Enter(모바일은 💬 버튼)로 입력창을 열어요
//  · 말한 내용은 머리 위 말풍선(4초) + 화면 왼쪽 아래 채팅 줄(8초)로 보여요
//  · 40자까지 · 1초에 한 번 · 멀티 창에 최근 대화 30줄
// =====================================================================
const CHAT_MAX = 40, CHAT_BUBBLE_T = 4, CHAT_FEED_T = 8;
const chatLog = [];             // { n, t, at, me }
const chatBubbles = new Map();  // peer → { t, at }
let chatLastSend = 0;

// 화면 위 채팅 줄 + 입력창
const chatFeed = document.createElement('div'); chatFeed.id = 'chat-feed';
const chatBox = document.createElement('div'); chatBox.id = 'chat-box'; chatBox.className = 'hide';
chatBox.innerHTML = `<input id="chat-input" maxlength="${CHAT_MAX}" placeholder="멀티 방에 말하기 (Enter 보내기 · Esc 닫기)" autocomplete="off"><button id="chat-send" class="small">보내기</button>`;
const chatBtn = document.createElement('button'); chatBtn.id = 'chat-btn'; chatBtn.className = 'hide'; chatBtn.textContent = '💬';
{ const wrap = document.querySelector('.battle-wrap'); wrap.appendChild(chatFeed); wrap.appendChild(chatBox); wrap.appendChild(chatBtn); }

const chatClean = t => String(t || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, CHAT_MAX);
function chatAdd(n, t, me, peer) {
  chatLog.push({ n: String(n || '???').slice(0, NAME_MAX), t, at: Date.now(), me });
  if (chatLog.length > 30) chatLog.shift();
  chatBubbles.set(me ? 'me' : peer, { t, at: performance.now() });
  renderChatFeed();
  if (!$('multi-modal').classList.contains('hide')) Multi.render();
}
function renderChatFeed() {
  const now = Date.now(), list = chatLog.filter(c => now - c.at < CHAT_FEED_T * 1000).slice(-4);
  chatFeed.innerHTML = list.map(c => `<div class="${c.me ? 'me' : ''}"><b>${escapeHtml(c.n)}</b> ${escapeHtml(c.t)}</div>`).join('');
}
setInterval(renderChatFeed, 1000);
function chatHistoryHTML() {
  if (!chatLog.length) return '<p class="hint">아직 대화가 없어요. 게임 화면에서 Enter를 누르면 말할 수 있어요.</p>';
  return `<div class="chat-hist">${chatLog.slice(-30).map(c => `<div class="${c.me ? 'me' : ''}"><b>${escapeHtml(c.n)}</b> ${escapeHtml(c.t)}</div>`).join('')}</div>`;
}
function openChatBox() {
  if (!Multi.active()) { toast('멀티 방에 들어가야 채팅할 수 있어요', '#8a82a6'); return; }
  chatBox.classList.remove('hide');
  const inp = $('chat-input'); inp.value = ''; setTimeout(() => inp.focus(), 0);
  for (const k of ['left', 'right', 'down', 'attack', 'run', 'jump']) input[k] = false;
}
function closeChatBox() { chatBox.classList.add('hide'); $('chat-input').blur(); canvas.focus(); }
function sendChat() {
  const t = chatClean($('chat-input').value);
  if (!t) { closeChatBox(); return; }
  const now = performance.now();
  if (now - chatLastSend < 1000) { toast('조금 천천히 말해요 (1초에 한 번)', '#8a82a6'); return; }
  chatLastSend = now;
  Multi.emitChat({ n: S.name, t });
  chatAdd(S.name, t, true);
  $('chat-input').value = '';
  closeChatBox();
}
$('chat-input').addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
  else if (e.key === 'Escape') { e.preventDefault(); closeChatBox(); }
});
$('chat-send').addEventListener('click', sendChat);
chatBtn.addEventListener('click', e => { e.preventDefault(); openChatBox(); });
Multi.onChat(msg => {
  const d = msg.data;
  if (!d || typeof d !== 'object') return;
  const t = chatClean(d.t); if (!t) return;
  chatAdd(d.n, t, false, msg.peer);
  sfx.coin();
});
// 💬 버튼은 멀티 방에 있을 때만
setInterval(() => { chatBtn.classList.toggle('hide', !Multi.active() || scene === 'title'); }, 500);

// 말풍선 (월드 좌표, 머리 위)
function chatBubble(key, cx, topY) {
  const b = chatBubbles.get(key);
  if (!b) return;
  const age = (performance.now() - b.at) / 1000;
  if (age > CHAT_BUBBLE_T) { chatBubbles.delete(key); return; }
  ctx.save();
  ctx.globalAlpha = age > CHAT_BUBBLE_T - 0.5 ? (CHAT_BUBBLE_T - age) / 0.5 : 1;
  _txtMeasure.font = '7px Galmuri11, Galmuri9, monospace';
  const w = Math.min(150, Math.ceil(_txtMeasure.measureText(b.t).width) + 8), x = Math.round(cx - w / 2), y = Math.round(topY - 12);
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - 1, y - 1, w + 2, 12);
  ctx.fillStyle = '#fbfaf5'; ctx.fillRect(x, y, w, 10); ctx.fillRect(Math.round(cx) - 1, y + 10, 3, 2);
  text(b.t, Math.round(cx), y + 1, '#1a1c2c', 7, 'center', false);
  ctx.restore();
}
