/* 잉크원 — 드라이버·원격지원 페이지 동작 */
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

  /* ---------- 제조사 탭 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.vendor-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.vendor-panel'));
  var activeTab = 'samsung';

  function showPanel(name) {
    activeTab = name;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    panels.forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== name;
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      clearSearch();
      showPanel(tab.getAttribute('data-tab'));
    });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) {
        e.preventDefault();
        next.focus();
        clearSearch();
        showPanel(next.getAttribute('data-tab'));
      }
    });
  });

  /* ---------- 주소로 탭 바로 열기 (?tab=epson / #epson-scan2) ---------- */
  (function () {
    var m = location.search.match(/[?&]tab=([a-z0-9_-]+)/i);
    var want = m ? m[1].toLowerCase() : (location.hash === '#epson-scan2' ? 'epson' : '');
    if (!want) return;
    var ok = tabs.some(function (t) { return t.getAttribute('data-tab') === want; });
    if (ok) showPanel(want);
  })();

  /* ---------- 엡손 Epson Scan 2 모델 선택 ---------- */
  var es2Select = document.getElementById('es2Model');
  var es2Btn = document.getElementById('es2Btn');
  var es2Meta = document.getElementById('es2Meta');
  if (es2Select && es2Btn) {
    es2Select.addEventListener('change', function () {
      var opt = es2Select.options[es2Select.selectedIndex];
      if (!opt) return;
      var url = opt.getAttribute('data-url');
      if (url) es2Btn.setAttribute('href', url);
      if (es2Meta) {
        es2Meta.textContent = '.exe · ' + (opt.getAttribute('data-size') || '') + ' · ' + (opt.getAttribute('data-ver') || '');
      }
    });
  }

  /* ---------- 다른 탭으로 바로 이동 (Epson Scan 2 링크) ---------- */
  document.querySelectorAll('[data-open-tab]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var name = el.getAttribute('data-open-tab');
      if (!name) return;
      e.preventDefault();
      clearSearch();
      showPanel(name);
      var target = document.getElementById('epson-scan2') || document.getElementById('vendorTabs');
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  /* ---------- 기종 검색 ---------- */
  var input = document.getElementById('drvSearch');
  var countEl = document.getElementById('drvCount');
  var items = Array.prototype.slice.call(document.querySelectorAll('.model-item'));
  var emptyEl = null;

  function norm(s) {
    return (s || '').toLowerCase().replace(/\s+/g, '');
  }

  function ensureEmptyEl() {
    if (emptyEl) return emptyEl;
    var host = document.querySelector('#drivers .wrap');
    emptyEl = document.createElement('p');
    emptyEl.className = 'drv-empty';
    emptyEl.hidden = true;
    if (host) host.appendChild(emptyEl);
    return emptyEl;
  }

  function clearSearch() {
    if (input && input.value !== '') input.value = '';
    if (countEl) countEl.textContent = '';
    items.forEach(function (it) { it.hidden = false; });
    if (emptyEl) emptyEl.hidden = true;
  }

  function runFilter() {
    var q = input.value.trim();
    var key = norm(q);

    if (!key) {
      clearSearch();
      showPanel(activeTab);
      return;
    }

    var hits = 0;
    items.forEach(function (it) {
      var hay = norm(it.getAttribute('data-name') + ' ' + it.textContent);
      var on = hay.indexOf(key) > -1;
      it.hidden = !on;
      if (on) hits++;
    });

    panels.forEach(function (p) {
      var hasVisible = Array.prototype.some.call(
        p.querySelectorAll('.model-item'),
        function (it) { return !it.hidden; }
      );
      p.hidden = !hasVisible;
    });

    tabs.forEach(function (t) {
      t.classList.remove('is-active');
      t.setAttribute('aria-selected', 'false');
    });

    if (countEl) {
      countEl.textContent = hits
        ? '‘' + q + '’ 검색 결과 ' + hits + '개 (전체 제조사)'
        : '';
    }
    var empty = ensureEmptyEl();
    empty.hidden = hits > 0;
    empty.textContent = '‘' + q + '’ 에 맞는 기종이 목록에 없습니다. 1544-4065로 알려 주시면 찾아 드립니다.';
  }

  if (input) {
    input.addEventListener('input', runFilter);
    input.addEventListener('search', runFilter);
  }

  /* ---------- 모델명 복사 ---------- */
  var toast = document.getElementById('drvToast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'readonly');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var model = btn.getAttribute('data-model') || '';
      if (!model) return;
      copyText(model).then(function (ok) {
        if (ok) {
          showToast('‘' + model + '’ 복사 완료 — 제조사 다운로드센터 검색창에 붙여넣으세요');
          var original = btn.textContent;
          btn.textContent = '복사됨 ✓';
          btn.classList.add('copied');
          window.setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove('copied');
          }, 1800);
        } else {
          showToast('복사가 안 되면 모델명 ‘' + model + '’을(를) 직접 입력해 주세요');
        }
      });
    });
  });
})();
