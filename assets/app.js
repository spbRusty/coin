/* Каталог российских монет — интерактив без зависимостей */
(function () {
  'use strict';

  /* ---------- галерея на странице монеты ---------- */
  var mainImg = document.getElementById('gallery-main-img');
  if (mainImg) {
    document.querySelectorAll('.gallery-thumb').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var src = btn.getAttribute('data-src');
        if (!src) return;
        mainImg.src = src;
        var alt = btn.querySelector('img');
        if (alt) mainImg.alt = alt.alt || mainImg.alt;
        document.querySelectorAll('.gallery-thumb').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
      });
    });
  }

  /* ---------- лайтбокс ---------- */
  var lightbox = null;
  function closeLightbox() {
    if (lightbox) { lightbox.remove(); lightbox = null; document.body.style.overflow = ''; }
  }
  function openLightbox(src) {
    closeLightbox();
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    var img = document.createElement('img');
    img.src = src;
    img.alt = '';
    var close = document.createElement('button');
    close.className = 'lightbox-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Закрыть');
    close.textContent = '×';
    close.addEventListener('click', function (e) { e.stopPropagation(); closeLightbox(); });
    lightbox.appendChild(img);
    lightbox.appendChild(close);
    lightbox.addEventListener('click', closeLightbox);
    document.body.appendChild(lightbox);
    document.body.style.overflow = 'hidden';
  }
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (target && target.tagName === 'IMG') {
      var inGallery = target.closest('.gallery-main');
      var inProse = target.closest('.prose');
      if (inGallery || inProse) {
        e.preventDefault();
        openLightbox(target.currentSrc || target.src);
      }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- фильтр и сортировка в группе ---------- */
  var grid = document.getElementById('coin-grid');
  var filterInput = document.getElementById('coin-filter');
  var sortSelect = document.getElementById('coin-sort');
  if (grid && filterInput) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.coin-card'));
    var countEl = document.getElementById('filter-count');
    var emptyEl = document.getElementById('empty-filter');
    var totalEl = document.getElementById('group-total');
    function normalize(s) { return (s || '').toLowerCase().replace(/ё/g, 'е').trim(); }
    function applyFilter() {
      var query = normalize(filterInput.value);
      var tokens = query.split(/\s+/).filter(Boolean);
      var visible = 0;
      cards.forEach(function (card) {
        var hay = normalize(card.getAttribute('data-search'));
        var ok = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
        card.hidden = !ok;
        if (ok) visible += 1;
      });
      if (countEl) countEl.textContent = visible === cards.length ? '' : 'Показано ' + visible + ' из ' + cards.length;
      if (emptyEl) emptyEl.hidden = visible !== 0;
      if (totalEl) totalEl.textContent = visible.toLocaleString('ru-RU');
    }
    filterInput.addEventListener('input', applyFilter);
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        var mode = sortSelect.value;
        cards.sort(function (a, b) {
          var ya = parseInt(a.getAttribute('data-year') || '0', 10);
          var yb = parseInt(b.getAttribute('data-year') || '0', 10);
          var ta = a.getAttribute('data-title') || '';
          var tb = b.getAttribute('data-title') || '';
          if (mode === 'year-desc') return yb - ya || ta.localeCompare(tb, 'ru');
          if (mode === 'title') return ta.localeCompare(tb, 'ru') || ya - yb;
          return ya - yb || ta.localeCompare(tb, 'ru');
        });
        cards.forEach(function (card) { grid.appendChild(card); });
      });
    }
    var params = new URLSearchParams(location.search);
    if (params.get('q')) { filterInput.value = params.get('q'); }
    applyFilter();
  }

  /* ---------- поиск ---------- */
  var searchPage = document.getElementById('search-page');
  if (searchPage) {
    var indexUrl = searchPage.getAttribute('data-index');
    var prefix = searchPage.getAttribute('data-prefix') || '../';
    var input = document.getElementById('search-input');
    var periodSel = document.getElementById('search-period');
    var resultsEl = document.getElementById('search-results');
    var statusEl = document.getElementById('search-status');
    var form = document.getElementById('search-form');
    var data = null;
    var loading = true;

    function norm(s) { return (s || '').toLowerCase().replace(/ё/g, 'е'); }
    function escHtml(s) {
      return (s || '').replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      });
    }
    function plural(n) {
      var m = Math.abs(n) % 100, m1 = m % 10;
      if (m > 10 && m < 20) return 'монет';
      if (m1 === 1) return 'монета';
      if (m1 > 1 && m1 < 5) return 'монеты';
      return 'монет';
    }
    function setQueryParam(q) {
      var url = new URL(location.href);
      if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
      history.replaceState(null, '', url.toString());
    }
    function render() {
      if (!data) return;
      var q = norm(input.value).trim();
      var period = periodSel.value;
      var tokens = q.split(/\s+/).filter(Boolean);
      var list = data.coins;
      if (period) list = list.filter(function (c) { return c.p === period; });
      if (tokens.length) {
        list = list.filter(function (c) {
          var hay = c.h;
          return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
        });
        list = list.slice(0, 600);
        list.sort(function (a, b) {
          var at = norm(a.t), bt = norm(b.t);
          var aExact = at.indexOf(q) !== -1 ? 0 : 1;
          var bExact = bt.indexOf(q) !== -1 ? 0 : 1;
          if (aExact !== bExact) return aExact - bExact;
          if (aExact === 0) return at.indexOf(q) - bt.indexOf(q);
          var ah = 0, bh = 0;
          tokens.forEach(function (t) { if (at.indexOf(t) !== -1) ah += 1; if (bt.indexOf(t) !== -1) bh += 1; });
          return bh - ah || at.localeCompare(bt, 'ru');
        });
      } else {
        list = list.slice(0, 24);
      }
      if (!tokens.length && !period) {
        statusEl.textContent = 'В каталоге ' + data.total.toLocaleString('ru-RU') + ' ' + plural(data.total) + '. Введите запрос или выберите период.';
      } else {
        statusEl.textContent = 'Найдено: ' + list.length.toLocaleString('ru-RU') + ' ' + plural(list.length) + (list.length === 600 ? ' (показаны первые 600)' : '');
      }
      resultsEl.innerHTML = '';
      if (!list.length) {
        resultsEl.innerHTML = '<p class="empty-filter">Ничего не найдено. Попробуйте другой запрос или <a href="' + prefix + 'index.html">перейти к разделам каталога</a>.</p>';
        return;
      }
      var frag = document.createDocumentFragment();
      list.forEach(function (c) {
        var card = document.createElement('article');
        card.className = 'coin-card';
        var img = c.i ? '<img src="' + prefix + c.i + '" alt="' + escHtml(c.t) + '" loading="lazy">' : '<img src="' + prefix + 'assets/placeholder.svg" alt="Нет фотографии" loading="lazy">';
        var badge = c.v ? '<span class="badge-row"><span class="badge badge-variants">' + c.v + ' ' + (c.v === 1 ? 'разновидность' : (c.v >= 2 && c.v <= 4 ? 'разновидности' : 'разновидностей')) + '</span></span>' : '';
        card.innerHTML =
          '<a class="coin-card-link" href="' + prefix + 'coin/' + c.id + '/index.html">' +
            '<div class="coin-card-media">' + img + badge + '</div>' +
            '<div class="coin-card-body">' +
              '<h3>' + escHtml(c.t) + '</h3>' +
              '<div class="coin-card-meta">' + escHtml(c.pt) + (c.y ? ' · ' + c.y : '') + (c.d ? ' · ' + escHtml(c.d) : '') + '</div>' +
              (c.s ? '<div class="search-snippet">' + escHtml(c.s) + '</div>' : '') +
            '</div>' +
          '</a>';
        frag.appendChild(card);
      });
      resultsEl.appendChild(frag);
    }
    function load() {
      loading = true;
      statusEl.textContent = 'Загрузка каталога…';
      fetch(indexUrl)
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (json) { data = json; loading = false; render(); })
        .catch(function (err) {
          loading = false;
          statusEl.textContent = 'Не удалось загрузить поисковый индекс. ' + err.message;
        });
    }
    var params = new URLSearchParams(location.search);
    if (params.get('q')) input.value = params.get('q');
    var timer = null;
    input.addEventListener('input', function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { setQueryParam(input.value.trim()); render(); }, 160);
    });
    periodSel.addEventListener('change', function () { render(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setQueryParam(input.value.trim());
      if (!data) load(); else render();
    });
    document.querySelectorAll('#search-suggestions button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        input.value = btn.getAttribute('data-q') || '';
        setQueryParam(input.value);
        render();
        input.focus();
      });
    });
    load();
  }
})();
