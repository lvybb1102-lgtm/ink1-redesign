/* 잉크원 — 화면 동작 (2026 redesign) */
(function () {
  'use strict';

  /* ---------- 모바일 메뉴 ---------- */
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', '메뉴 열기');
      }
    });
  }

  /* ---------- 우측 빠른 상담 레일 ---------- */
  var rail = document.getElementById('quickRail');
  var railTop = document.getElementById('railTop');

  function onScroll() {
    if (!rail) return;
    if (window.scrollY > 520) rail.classList.add('show');
    else rail.classList.remove('show');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (railTop) {
    railTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 견적 문의 폼 ---------- */
  var form = document.getElementById('quoteForm');
  var nameEl = document.getElementById('qName');
  var phoneEl = document.getElementById('qPhone');
  var areaEl = document.getElementById('qArea');
  var modelEl = document.getElementById('qModel');
  var memoEl = document.getElementById('qMemo');
  var result = document.getElementById('quoteResult');
  var quoteText = document.getElementById('quoteText');
  var smsBtn = document.getElementById('qrSms');
  var kakaoBtn = document.getElementById('qrKakao');
  var copyBtn = document.getElementById('qrCopy');

  var KAKAO = 'https://open.kakao.com/o/sEfRgrpi';
  var PHONE_DIGITS = '15444065';

  /* 품목 이름 → 드롭다운 항목 매칭 */
  function matchOption(label) {
    if (!modelEl) return '';
    var opts = Array.prototype.map.call(modelEl.options, function (o) { return o.text; });
    for (var i = 0; i < opts.length; i++) {
      if (opts[i] === label) return label;
    }
    if (/수리|AS|에이에스/i.test(label)) return '복합기 수리 · AS';
    if (/플로터/.test(label)) return '플로터';
    if (/의료/.test(label)) return '의료기기';
    if (/문서세단/.test(label)) return '문서세단기';
    if (/컴퓨터|노트북/.test(label)) return '컴퓨터 · 노트북';
    if (/모니터|TV|티비/i.test(label)) return '모니터 · 대형TV';
    if (/흑백/.test(label)) return '흑백복합기 · 프린터';
    if (/A3/.test(label) && /잉크젯/.test(label)) return 'A3 칼라 잉크젯복합기 · 프린터';
    if (/A4/.test(label) && /잉크젯/.test(label)) return 'A4 칼라 잉크젯복합기 · 프린터';
    if (/A3/.test(label) && /레이저/.test(label)) return 'A3 칼라 레이저복합기';
    if (/A4/.test(label) && /레이저/.test(label)) return 'A4 칼라 레이저복합기';
    if (/잉크젯/.test(label)) return 'A4 칼라 잉크젯복합기 · 프린터';
    if (/레이저/.test(label)) return 'A3 칼라 레이저복합기';
    return '';
  }

  function modelNameOnly(label) {
    var m = label.match(/^([^(]+)/);
    return m ? m[1].trim() : label;
  }

  /* "이 기종으로 견적" 버튼들 */
  document.querySelectorAll('.js-quote').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var label = btn.getAttribute('data-model') || '';
      if (modelEl) {
        var opt = matchOption(label);
        if (opt) modelEl.value = opt;
      }
      if (memoEl) {
        var line = '관심 기종: ' + modelNameOnly(label);
        if (memoEl.value.indexOf('관심 기종') === -1) {
          memoEl.value = line + (memoEl.value ? '\n' + memoEl.value : '\n');
        } else {
          memoEl.value = memoEl.value.replace(/관심 기종:[^\n]*/, line);
        }
      }
      var target = document.getElementById('quote');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(function () {
          if (nameEl) nameEl.focus({ preventScroll: true });
        }, 520);
      }
    });
  });

  function buildMessage() {
    var lines = [];
    lines.push('[잉크원 견적 문의]');
    lines.push('· 업체/성함 : ' + nameEl.value.trim());
    lines.push('· 연락처 : ' + phoneEl.value.trim());
    lines.push('· 설치 지역 : ' + areaEl.value);
    lines.push('· 관심 품목 : ' + modelEl.value);
    if (memoEl.value.trim()) lines.push('· 문의 내용 : ' + memoEl.value.trim());
    return lines.join('\n');
  }

  function validate() {
    var ok = true;
    [nameEl, phoneEl].forEach(function (el) {
      if (!el) return;
      el.classList.remove('invalid');
      if (!el.value.trim()) {
        el.classList.add('invalid');
        ok = false;
      }
    });
    if (phoneEl && phoneEl.value.trim() && !/^[0-9+\-\s()]{8,20}$/.test(phoneEl.value.trim())) {
      phoneEl.classList.add('invalid');
      ok = false;
    }
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    try {
      quoteText.removeAttribute('readonly');
      quoteText.select();
      quoteText.setSelectionRange(0, 99999);
      document.execCommand('copy');
      quoteText.setAttribute('readonly', 'readonly');
    } catch (err) { /* 복사가 안 되면 직접 선택해서 복사하면 됩니다 */ }
    return Promise.resolve();
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var bad = form.querySelector('.invalid');
        if (bad) bad.focus();
        return;
      }
      var text = buildMessage();
      quoteText.value = text;
      result.hidden = false;

      if (smsBtn) smsBtn.setAttribute('href', 'sms:' + PHONE_DIGITS + '?body=' + encodeURIComponent(text));
      if (kakaoBtn) kakaoBtn.setAttribute('data-text', text);

      copyText(text);
      result.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  if (kakaoBtn) {
    kakaoBtn.addEventListener('click', function () {
      if (quoteText && quoteText.value) copyText(quoteText.value);
      window.open(KAKAO, '_blank', 'noopener');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var original = copyBtn.textContent;
      copyText(quoteText.value);
      copyBtn.textContent = '복사됨 ✓';
      window.setTimeout(function () { copyBtn.textContent = original; }, 1600);
    });
  }

  /* ---------- 주소 복사 ---------- */
  var copyAddr = document.getElementById('copyAddr');
  if (copyAddr) {
    copyAddr.addEventListener('click', function () {
      var addr = copyAddr.getAttribute('data-addr') || '';
      var original = copyAddr.textContent;
      var done = function () {
        copyAddr.textContent = '복사됨 ✓';
        window.setTimeout(function () { copyAddr.textContent = original; }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(addr).then(done).catch(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = addr;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (err) { /* noop */ }
        document.body.removeChild(ta);
        done();
      }
    });
  }
})();
