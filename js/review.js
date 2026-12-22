// ===================== 평가하기 (v0.39.1) =====================
// 별점·한마디를 게임에서 고르면, 구글 폼이 채워진 채로 열려요. [제출]은 플레이어가 직접 눌러요.
// 폼을 바꾸면 아래 주소와 entry 번호만 고치면 돼요.
const REVIEW_FORM = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSd8FdmIuwXid1Db_e98yprStu6gA8zyWD-B7Ui8qFh8SlwSeg/viewform',
  star: 'entry.905708922', text: 'entry.547768259', nick: 'entry.830421535', info: 'entry.997127885',
};
const REVIEW_STAGE = 5;   // 이 스테이지 보스를 잡으면 한 번 물어봐요

(function () {
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } };
  let star = 0, calm = 0, asked = !!get('prpg-review');

  const box = document.createElement('div');
  box.id = 'review-modal'; box.className = 'modal hide';
  box.innerHTML = `<div class="modal-box review-box">
    <div class="modal-head"><b>게임 어땠어요?</b><button id="rv-close" class="ghost small">나중에</button></div>
    <div class="rv-body">
      <div class="rv-stars" role="group" aria-label="별점">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n}점">★</button>`).join('')}</div>
      <div id="rv-label" class="rv-label">별을 눌러 점수를 골라 주세요</div>
      <textarea id="rv-text" maxlength="200" rows="3" placeholder="재밌었던 점, 어려웠던 점, 버그… 뭐든 좋아요! (안 써도 돼요)"></textarea>
      <a id="rv-send" class="rv-send off" target="_blank" rel="noopener">평가 보내기</a>
      <div class="rv-note">누르면 구글 폼이 채워진 채로 열려요. 거기서 <b>제출</b>까지 눌러야 전달돼요!<br>캐릭터 이름, 레벨, 클래스, 스테이지, 버전이 같이 적혀요. 폼에서 지울 수 있어요.</div>
    </div></div>`;
  document.body.appendChild(box);

  const info = () => S ? `${VERSION} · Lv.${S.lv} ${CLASSES[S.cls] ? CLASSES[S.cls].name : ''} · 최고 ${S.maxStage}스테이지 · ${document.body.classList.contains('touch-mode') ? '터치' : '키보드'}` : VERSION;
  function refresh() {
    box.querySelectorAll('[data-star]').forEach(b => b.classList.toggle('on', +b.dataset.star <= star));
    $('rv-label').textContent = star ? ['', '별로예요', '아쉬워요', '괜찮아요', '재밌어요', '최고예요!'][star] : '별을 눌러 점수를 골라 주세요';
    const a = $('rv-send');
    a.classList.toggle('off', !star);
    if (!star) { a.removeAttribute('href'); return; }
    const q = [['usp', 'pp_url'], [REVIEW_FORM.star, star], [REVIEW_FORM.text, $('rv-text').value.trim()], [REVIEW_FORM.nick, S ? S.name : ''], [REVIEW_FORM.info, info()]];
    a.href = REVIEW_FORM.url + '?' + q.map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  }
  window.openReview = function () {
    asked = true; if (!get('prpg-review')) put('prpg-review', 'asked');
    input.left = input.right = input.attack = input.down = input.run = input.jumpHeld = false;
    refresh(); box.classList.remove('hide');
  };
  const close = () => { box.classList.add('hide'); canvas.focus(); };

  box.addEventListener('click', e => {
    if (e.target.id === 'review-modal' || e.target.id === 'rv-close') { close(); return; }
    if (e.target.dataset.star) { star = +e.target.dataset.star; refresh(); return; }
    if (e.target.id === 'rv-send') {
      if (!star) { e.preventDefault(); toast('별점을 먼저 골라 주세요', '#ffe14d'); return; }
      put('prpg-review', 'done');
      setTimeout(() => { close(); toast('열린 폼에서 [제출]을 눌러 주세요. 고마워요!', '#ffe14d'); }, 300);
    }
  });
  $('rv-text').addEventListener('input', refresh);
  // 창이 열려 있을 땐 글자가 게임 조작키로 들어가지 않게
  window.addEventListener('keydown', e => {
    if (box.classList.contains('hide')) return;
    e.stopPropagation();
    if (e.code === 'Escape') close();
  }, true);

  $('settings-body').addEventListener('click', e => { if (e.target.id === 'btn-review') { closeSettings(); openReview(); } });

  // 5스테이지 보스를 깬 뒤, 마을에서 다른 창이 없을 때 이 기기에서 딱 한 번
  setInterval(() => {
    if (asked) return;
    const busy = scene !== 'town' || !S || S.maxStage <= REVIEW_STAGE || storyOn || Multi.active()
      || !$('settings').classList.contains('hide') || $('drawer').classList.contains('open') || document.querySelector('.modal:not(.hide)');
    calm = busy ? 0 : calm + 1;
    if (calm >= 3) openReview();
  }, 1000);

  // 인스타·카톡 등 앱 안 브라우저 안내 (세이브가 따로 저장돼요)
  if (/Instagram|FBAN|FBAV|KAKAOTALK|Line\//i.test(navigator.userAgent) && !get('prpg-inapp')) {
    const bar = document.createElement('div');
    bar.className = 'inapp-tip';
    bar.innerHTML = `<div>📱 <b>앱 안에서 열렸어요.</b> 메뉴(⋯)에서 <b>외부 브라우저로 열기</b>를 누르거나 링크를 복사해 크롬·사파리에서 열어 주세요. 여기서 만든 세이브는 그쪽으로 안 넘어가요!</div>
      <div class="inapp-btns"><button class="small" data-ia="copy">링크 복사</button><button class="ghost small" data-ia="close">그냥 할게요</button></div>`;
    document.body.insertBefore(bar, document.body.firstChild);
    bar.addEventListener('click', e => {
      const a = e.target.dataset.ia;
      if (a === 'close') { put('prpg-inapp', '1'); bar.remove(); }
      if (a === 'copy') {
        const url = location.href.split(/[?#]/)[0], ask = () => window.prompt('이 주소를 복사해 주세요', url);
        try { navigator.clipboard.writeText(url).then(() => { e.target.textContent = '복사했어요!'; }, ask); } catch (er) { ask(); }
      }
    });
  }
})();
