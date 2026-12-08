document.addEventListener('DOMContentLoaded', function(){
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.mobile-nav-wrap');
  if(btn && nav){
    btn.addEventListener('click', function(){
      nav.classList.toggle('open');
    });
  }
});

/* 간편 상담 팝업: 처음 방문 시 한 번 자동으로 열림, 과목 → 학년·연락처 → formsubmit 전송 */
document.addEventListener('DOMContentLoaded', function(){
  var modal = document.getElementById('qModal');
  if(!modal) return;
  var box = modal.querySelector('.quick');
  var s1 = box.querySelector('.q-s1'), s2 = box.querySelector('.q-s2');
  function show(x){ s1.classList.remove('on'); s2.classList.remove('on'); x.classList.add('on'); }
  function open(){ modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); }
  function close(){ modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); }
  var fab = document.getElementById('qFab');
  if(fab) fab.addEventListener('click', open);
  box.querySelector('.q-close').addEventListener('click', close);
  modal.addEventListener('click', function(e){ if(e.target === modal) close(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
  try {
    if(!sessionStorage.getItem('tf_quick')){ sessionStorage.setItem('tf_quick','1'); setTimeout(open, 1400); }
  } catch(_){ }
  box.querySelectorAll('.q-tiles button').forEach(function(b){
    b.addEventListener('click', function(){
      box.querySelector('.q-in-sub').value = b.getAttribute('data-s');
      box.querySelector('.q-chosen').textContent = b.getAttribute('data-s');
      box.querySelector('.q-hint').textContent = b.getAttribute('data-h');
      show(s2);
    });
  });
  box.querySelector('.q-back').addEventListener('click', function(){ show(s1); });
  var chips = box.querySelectorAll('.q-chips button');
  chips.forEach(function(b){
    b.addEventListener('click', function(){
      chips.forEach(function(x){ x.classList.remove('sel'); });
      b.classList.add('sel');
      box.querySelector('.q-in-grade').value = b.textContent;
    });
  });
  box.addEventListener('submit', function(){
    var btn = box.querySelector('.q-submit'); btn.disabled = true; btn.textContent = '접수 중…';
  });
});

/* 방문 보고(텔레그램): 페이지 주소·유입 경로·무작위 방문자 번호만 보냅니다. 이름·연락처 같은 입력 내용은 보내지 않습니다. */
(function () {
  var EP = 'https://visit-report.ookkoo12.workers.dev/e';
  if (window.__vr || navigator.webdriver || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])|\.github\.io$/.test(location.hostname)) return;
  window.__vr = 1;
  function send(t) {
    try {
      var v = localStorage.getItem('vr_id');
      if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('vr_id', v); }
      if (!sessionStorage.getItem('vr_l')) { sessionStorage.setItem('vr_l', location.href); sessionStorage.setItem('vr_r', document.referrer || ''); }
      var b = JSON.stringify({ t: t, p: location.pathname, l: sessionStorage.getItem('vr_l'), r: sessionStorage.getItem('vr_r'), v: v });
      if (!(navigator.sendBeacon && navigator.sendBeacon(EP, b))) fetch(EP, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(function () {});
    } catch (e) {}
  }
  var first = false;
  try { first = !sessionStorage.getItem('vr_l'); } catch (e) {}
  send('pageview');
  if (!first && /\/thanks(\.html)?\/?$/.test(location.pathname)) send('form_submit_success');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) send('tel_click');
    else if (/^sms:/i.test(h)) send('sms_click');
    else if (/kakao\.com/i.test(h)) send('kakao_click');
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.getAttribute) return;
    var act = (f.getAttribute('action') || '') + (f.getAttribute('data-endpoint') || '');
    if (!/formsubmit|script\.google/i.test(act) && f.id !== 'leadForm') return;
    var nx = f.querySelector('input[name="_next"]');
    if (nx && /thanks/.test(nx.value)) return;
    if (!f.checkValidity || f.checkValidity()) send('form_submit');
  }, true);
  window.addEventListener('load', function () {
    try { if (typeof window.ChannelIO === 'function') window.ChannelIO('onShowMessenger', function () { send('chat_click'); }); } catch (e) {}
  });
})();

/* 방문 통계(site-stats): 통계 화면용 스크립트를 불러옵니다. 입력 내용·이름·연락처는 보내지 않습니다. */
(function () { try { if (window.__va) return; window.__va = 1; var s = document.createElement('script'); s.async = true;
  s.src = 'https://site-stats.ookkoo12.workers.dev/v.js';
  document.head.appendChild(s); } catch (e) {} })();
