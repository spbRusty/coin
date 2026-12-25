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

  /* ---------- фильтр, тип и сортировка (группы и номиналы) ---------- */
  var grid = document.getElementById('coin-grid');
  var filterInput = document.getElementById('coin-filter');
  var sortSelect = document.getElementById('coin-sort');
  if (grid && filterInput) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.coin-card'));
    var countEl = document.getElementById('filter-count');
    var emptyEl = document.getElementById('empty-filter');
    var totalEl = document.getElementById('group-total');
    var typeTabs = Array.prototype.slice.call(document.querySelectorAll('.type-tab'));
    var validTypes = { all: true, regular: true, commemorative: true, investment: true, other: true };
    var params = new URLSearchParams(location.search);
    var typeFilter = validTypes[params.get('type')] ? params.get('type') : 'all';
    function normalize(s) { return (s || '').toLowerCase().replace(/ё/g, 'е').trim(); }
    function syncTypeTabs() {
      typeTabs.forEach(function (tab) {
        var active = (tab.getAttribute('data-type-filter') || 'all') === typeFilter;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    function setTypeFilter(value, updateUrl) {
      typeFilter = validTypes[value] ? value : 'all';
      syncTypeTabs();
      if (updateUrl) {
        var url = new URL(location.href);
        if (typeFilter === 'all') url.searchParams.delete('type');
        else url.searchParams.set('type', typeFilter);
        history.replaceState(null, '', url.toString());
      }
      applyFilter();
    }
    function applyFilter() {
      var query = normalize(filterInput.value);
      var tokens = query.split(/\s+/).filter(Boolean);
      var visible = 0;
      cards.forEach(function (card) {
        var hay = normalize(card.getAttribute('data-search'));
        var textOk = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
        var typeOk = typeFilter === 'all' || card.getAttribute('data-type') === typeFilter;
        var ok = textOk && typeOk;
        card.hidden = !ok;
        if (ok) visible += 1;
      });
      var filtered = visible !== cards.length;
      if (countEl) countEl.textContent = filtered ? 'Показано ' + visible + ' из ' + cards.length : '';
      if (emptyEl) emptyEl.hidden = visible !== 0;
      if (totalEl) totalEl.textContent = visible.toLocaleString('ru-RU');
    }
    typeTabs.forEach(function (tab) {
      tab.addEventListener('click', function (e) {
        e.preventDefault();
        setTypeFilter(tab.getAttribute('data-type-filter') || 'all', true);
      });
    });
    filterInput.addEventListener('input', applyFilter);
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        var mode = sortSelect.value;
        cards.sort(function (a, b) {
          var ya = parseInt(a.getAttribute('data-year') || '0', 10);
          var yb = parseInt(b.getAttribute('data-year') || '0', 10);
          var ta = a.getAttribute('data-title') || '';
          var tb = b.getAttribute('data-title') || '';
          var va = parseInt(a.getAttribute('data-variants') || '0', 10);
          var vb = parseInt(b.getAttribute('data-variants') || '0', 10);
          if (mode === 'year-desc') return yb - ya || ta.localeCompare(tb, 'ru');
          if (mode === 'variants') return vb - va || ya - yb || ta.localeCompare(tb, 'ru');
          if (mode === 'title') return ta.localeCompare(tb, 'ru') || ya - yb;
          return ya - yb || ta.localeCompare(tb, 'ru');
        });
        cards.forEach(function (card) { grid.appendChild(card); });
      });
    }
    if (params.get('q')) { filterInput.value = params.get('q'); }
    syncTypeTabs();
    applyFilter();
  }

  /* ---------- поиск ---------- */
  var searchPage = document.getElementById('search-page');
  if (searchPage) {
    var indexUrl = searchPage.getAttribute('data-index');
    var prefix = searchPage.getAttribute('data-prefix') || '../';
    var input = document.getElementById('search-input');
    var periodSel = document.getElementById('search-period');
    var typeSel = document.getElementById('search-type');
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
    function setTypeParam(value) {
      var url = new URL(location.href);
      if (value) url.searchParams.set('type', value); else url.searchParams.delete('type');
      history.replaceState(null, '', url.toString());
    }
    var typeBadgeNames = {
      commemorative: 'Памятная',
      investment: 'Инвестиционная',
      other: 'Прочая'
    };
    function render() {
      if (!data) return;
      var q = norm(input.value).trim();
      var period = periodSel.value;
      var type = typeSel ? typeSel.value : '';
      var tokens = q.split(/\s+/).filter(Boolean);
      var titleMeta = function (coin) { return norm([coin.t, coin.y].join(' ')); };
      var hasDenomination = /копе|рубл/.test(q);
      function matchesToken(coin, token) {
        var title = titleMeta(coin);
        var hay = norm([coin.t, coin.d, coin.y, coin.s, coin.h].join(' '));
        if (/^\d{4}$/.test(token)) return String(coin.y || '') === token;
        if (/^\d+$/.test(token) && hasDenomination) {
          return new RegExp('(^|[^0-9])' + token + '([^0-9]|$)').test(title);
        }
        if (/^\d+$/.test(token)) {
          return new RegExp('(^|[^0-9])' + token + '([^0-9]|$)').test(hay);
        }
        return hay.indexOf(token) !== -1;
      }
      var corrections = {
        '8786d3b26b': {v: 10, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Восемь обычных сочетаний Федорина № 6–13, редкая разновидность № 13а и специальный чекан № 8П.', h: '10 копеек 1927 года серебро 500 пробы обычные разновидности федорин 6–13 редкая 13а специальный чекан 8п'},
        'a5a6b84e8e': {v: 6, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Пять обычных сочетаний Федорина № 35–39 и специальный чекан № 39П.', h: '15 копеек 1927 года серебро 500 пробы обычные разновидности федорин 35–39 специальный чекан 39п'},
        'cd33d611d7': {v: 2, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Один обычный тип Федорина № 13; специальный улучшенный чекан № 13П.', h: '20 копеек 1927 года серебро 500 пробы федорин 13 специальный чекан 13п'},
        'e41f55b45f': {v: 2, s: 'Один полтинник СССР 1927 года: серебро 900-й пробы, 10 г, 9 г чистого серебра, диаметр 26,67 мм. Обычный чекан Федорин № 23; специальный чекан № 23П.', h: '50 копеек 1927 года один полтинник серебро 900 пробы федорин 23 специальный чекан 23п'},
        'bfe7c4ce4b': {v: 3, s: 'Один полтинник СССР 1926 года: серебро 900-й пробы, 10 г, 9 г чистого серебра. Обычные разновидности Федорина № 22а и 22б; специальный чекан № 22бП.', h: '50 копеек 1926 года один полтинник серебро 900 пробы федорин 22а 22б специальный чекан 22бп'},
        '5460727353': {v: 2, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Один обычный тип Федорина № 5 и специальный улучшенный чекан № 5П.', h: '10 копеек 1925 года серебро 500 проба федорин 5 специальный чекан 5п'},
        'ff2518d578': {v: 28, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. 27 сочетаний обычного чекана Федорина № 8–34 и специальный чекан № 34П.', h: '15 копеек 1925 года серебро 500 проба разновидности федорин 8–34 специальный чекан 34п'},
        '302a101a2a': {v: 6, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Пять обычных разновидностей, включая две перепутки с аверсом 1 копейки 1924 года; специальный чекан № 10П.', h: '20 копеек 1925 года серебро 500 проба пять разновидностей перепутки 1 копейки 1924 специальный чекан 10п'},
        'ca398912e7': {v: 4, s: 'Один полтинник 1925 года: серебро 900-й пробы, 10 г, 9 г чистого серебра. Обычные варианты Федорина № 19, 20, 21 и специальный чекан № 19П.', h: '50 копеек 1925 года полтинник серебро 900 проба федорин 19 20 21 специальный чекан 19п'},
        'de1461a53f': {v: 20, s: 'Один полтинник СССР 1924 года: серебро 900-й пробы, 10 г, 9 г чистого серебра. В каталоге 19 сочетаний обычного чекана и специальный улучшенный чекан Федорин № 10П.', h: '50 копеек 1924 года один полтинник серебро 900 проба 19 сочетаний обычного чекана специальный чекан 10п'},
        '08251c37a2': {v: 3, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Два обычных варианта аверса шт.1.1/1.2 и специальный чекан №3П.', h: '10 копеек 1923 года серебро 500 проба два варианта штемпеля специальный чекан 3п'},
        '5a19ebec52': {v: 3, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Два обычных варианта аверса: три и пять остей; специальный чекан №4П.', h: '15 копеек 1923 года серебро 500 проба три ости пять остей специальный чекан 4п'},
        '0f32615c3f': {v: 4, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Три обычных варианта аверса Федорина №5–7 и специальный чекан №7П.', h: '20 копеек 1923 года серебро 500 проба федорин 5 6 7 специальный чекан 7п'},
        'de080e892e': {v: 3, s: 'Один червонец РСФСР 1923 года: золото 900-й пробы, 8,603 г, диаметр 22,6 мм. Два варианта реверса А/Б и специальный чекан №1П; в обычное внутреннее обращение не поступил.', h: 'один червонец 1923 года золото 900 проба 8,603 г варианты реверса а б специальный чекан 1п не поступил в обращение'},
        '92c9164443': {v: 8, s: 'Серебряный рубль РСФСР 1922 года, 20 г, 33,5 мм. Четыре обычных сочетания АГ/ПЛ и аверсов 1.1/1.2; четыре специальных чекана №4П, 5П, 6П и 8П.', h: '1 рубль 1922 года серебро 900 проба гурт аг пл федорин 4 5 6 7 специальный чекан 4п 5п 6п 8п'},
        '38c3dd7ef6': {v: 2, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Обычный чекан Федорин №2 и специальный чекан №2П.', h: '10 копеек 1922 года серебро 500 проба федорин 2 специальный чекан 2п'},
        '98bba97272': {v: 2, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Обычный чекан Федорин №2 и специальный чекан №2П.', h: '15 копеек 1922 года серебро 500 проба федорин 2 специальный чекан 2п'},
        'ac4845e4d7': {v: 5, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Три обычных варианта, включая редкий шт.1.3, и два специальных чекана №4П и №4аП.', h: '20 копеек 1922 года серебро 500 проба три варианта аверса специальный чекан 4п 4ап'},
        'f6e84ba123': {v: 4, s: 'Один полтинник 1922 года: серебро 900-й пробы, 10 г. Обычные гурты АГ и ПЛ; специальные полированные чеканы АГ и ПЛ.', h: '50 копеек 1922 года полтинник серебро 900 проба гурт аг пл специальный чекан 2п 3п'},
        'a1d256f4bb': {v: 2, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Обычный чекан Федорин №1 и специальный улучшенный чекан №1П.', h: '10 копеек 1921 года серебро 500 проба федорин 1 специальный чекан 1п'},
        'b3b8f08738': {v: 2, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Обычный чекан Федорин №1 и специальный улучшенный чекан №1П.', h: '15 копеек 1921 года серебро 500 проба федорин 1 специальный чекан 1п'},
        '23441f2b38': {v: 4, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Два обычных типа Федорина №1 и №2; специальные улучшенные исполнения №2П и №1аП.', h: '20 копеек 1921 года серебро 500 проба федорин 1 2 специальный чекан 2п 1ап'},
        '74846c1e57': {v: 2, s: 'Один полтинник РСФСР 1921 года: серебро 900-й пробы, 10 г, гурт АГ. Обычный чекан Федорин №1 и специальный полированный чекан №1П.', h: '50 копеек 1921 года полтинник серебро 900 проба гурт аг федорин 1 специальный чекан 1п'},
        'cb0efc13e3': {v: 32, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. 32 сочетания обычного чекана Федорина №14–43, включая №19а и №41а; различия в аверсе и расположении узелков.', h: '10 копеек 1928 года серебро 500 проба 32 сочетания разновидностей федорин 14 43'},
        '5ff3dfb644': {v: 4, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Четыре сочетания обычного чекана Федорина №40–43.', h: '15 копеек 1928 года серебро 500 проба федорин 40 41 42 43'},
        '4f9cebfb2c': {v: 2, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Обычный тип Федорина №14 и перепутка с аверсом 3 копеек 1926 года, №15.', h: '20 копеек 1928 года серебро 500 проба федорин 14 15 перепутка 3 копейки 1926'},
        '1be2782146': {v: 6, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Шесть обычных сочетаний штемпелей: Федорин №44, 45, 46, 47, 47а и шт.2.2А без отдельного номера.', h: '10 копеек 1929 года серебро 500 проба шесть сочетаний федорин 44 45 46 47 47а'},
        'cae27f7e18': {v: 2, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Один вариант аверса и два реверса: Федорин №44 и №45.', h: '15 копеек 1929 года серебро 500 проба федорин 44 45 реверс а б'},
        'bdd94e2506': {v: 2, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Обычный чекан Федорин №16 и перепутка с аверсом 3 копеек 1926 года, №17.', h: '20 копеек 1929 года серебро 500 проба федорин 16 17 перепутка 3 копейки 1926'},
        'd3ad012910': {v: 5, s: 'Серебро 500-й пробы, 1,80 г, 17,3 мм. Четыре обычных варианта аверса и специальный улучшенный чекан №48П.', h: '10 копеек 1930 года серебро 500 проба федорин 48 49 50 штемпель 2.2 специальный чекан 48п'},
        'cc9f4f5487': {v: 1, s: 'Серебро 500-й пробы, 2,70 г, 19,56 мм. Единственный известный обычный тип Федорина №46.', h: '15 копеек 1930 года серебро 500 проба федорин 46'},
        '69b0be74bb': {v: 2, s: 'Серебро 500-й пробы, 3,60 г, 21,84 мм. Обычный чекан Федорин №18 и перепутка с аверсом 3 копеек 1926 года, №19.', h: '20 копеек 1930 года серебро 500 проба федорин 18 19 перепутка 3 копейки 1926'},
        'ce6858d527': {v: 2, s: 'Мельхиор, 1,80 г, 17,27 мм. Два обычных варианта аверса: меридиан подходит к нижнему углу молота (Федорин №52) или к рукоятке (№53).', h: '10 копеек 1931 мельхиор федорин 52 53 варианты аверса'},
        '94d61793ed': {v: 4, s: 'Мельхиор, 2,70 г, 19,56 мм. Четыре сочетания обычного чекана Федорина №48–51; обозначения реверсов А/Б у Федорина и Адрианова противоположны.', h: '15 копеек 1931 мельхиор четыре сочетания федорин 48 49 50 51'},
        '18d3fc5bf5': {v: 3, s: 'Мельхиор, 3,60 г, 21,84 мм. Обычные штемпели Федорина №21 и №22, перепутка с аверсом 3 копеек 1926–1935 годов — №23.', h: '20 копеек 1931 мельхиор федорин 21 22 23 перепутка 3 копейки'},
        'c54d0050ae': {v: 1, ty: 'other', s: 'Серебряный образец старого стандарта, 3,60 г, 21,84 мм. Не относится к регулярному мельхиоровому выпуску 1931 года.', h: '20 копеек 1931 серебро образец прежних лет старый стандарт'},
        'c791730de2': {v: 3, s: 'Мельхиор, 1,80 г, 17,27 мм. Два обычных варианта аверса Федорина №54 и №55; специальный чекан 54Н.', h: '10 копеек 1932 мельхиор федорин 54 55 специальный чекан 54н'},
        'd8497ff23c': {v: 3, s: 'Мельхиор, 2,70 г, 19,56 мм. Два обычных варианта аверса Федорина №52 и №53; специальный чекан 52Н.', h: '15 копеек 1932 мельхиор федорин 52 53 специальный чекан 52н'},
        'f83cb292c5': {v: 6, s: 'Мельхиор, 3,60 г, 21,84 мм. Пять обычных сочетаний Федорина №24, 24а, 25, 26, 27; специальный чекан 24Н.', h: '20 копеек 1932 мельхиор федорин 24 24а 25 26 27 специальный чекан 24н'},
        'fe53ae5c7f': {v: 4, s: 'Мельхиор, 1,80 г, 17,27 мм. Три обычных варианта Федорина №56–58, включая редкий №58 R, и специальный чекан №56Н.', h: '10 копеек 1933 мельхиор федорин 56 57 58 редкая 56н специальный чекан'},
        'd5d85764bc': {v: 3, s: 'Мельхиор, 2,70 г, 19,56 мм. Два обычных варианта аверса Федорина №54 и №55; специальный чекан №54Н.', h: '15 копеек 1933 мельхиор федорин 54 55 специальный чекан 54н'},
        'b89ef24db9': {v: 2, s: 'Мельхиор, 3,60 г, 21,84 мм. Обычный чекан Федорин №29 и специальный чекан 50-х годов №28Н.', h: '20 копеек 1933 мельхиор федорин 29 специальный чекан 28н'},
        'fab373c1ae': {v: 4, s: 'Мельхиор, 1,80 г, 17,3 мм. Три обычных варианта аверса Федорина №59–61 и специальный чекан №59Н.', h: '10 копеек 1934 мельхиор федорин 59 60 61 специальный чекан 59н'},
        '00d496e74d': {v: 3, s: 'Мельхиор, 2,70 г, 19,56 мм. Два обычных варианта аверса Федорина №56 и №57; специальный чекан №56Н.', h: '15 копеек 1934 мельхиор федорин 56 57 специальный чекан 56н'},
        '28c100de02': {v: 2, s: 'Мельхиор, 3,60 г, 21,84 мм. Редкий обычный выпуск Федорина №31 (R-5) и новодельный чекан №30.', h: '20 копеек 1934 мельхиор федорин 31 редкость r5 новодел 30'},
        'c0dff21291': {v: 3, s: 'Мельхиор, 1,80 г, 17,3 мм. Два обычных варианта реверса Федорина №62 и №62а (R-4), специальный чекан №62Н.', h: '10 копеек 1935 мельхиор федорин 62 62а редкая 62н специальный чекан'},
        'df660b3acb': {v: 8, s: 'Мельхиор, 2,70 г, 19,56 мм. Семь обычных сочетаний Федорина №58–63а и специальный чекан №61Н.', h: '15 копеек 1935 мельхиор семь сочетаний федорин 58 59 60 61 62 63 63а специальный чекан 61н'},
        '704d293bda': {v: 3, s: 'Мельхиор, 3,60 г, 21,84 мм. Обычный чекан Федорин №32, перепутка №33 и специальный чекан №33Н.', h: '20 копеек 1935 мельхиор федорин 32 33 перепутка специальный чекан 33н'},
'c722d77a73': {v: 1, s: '1 копейка 1969: латунь, 1 г, 15 мм. Федорин №148; Адрианов №222; аверс 1.41.', h: '1 копейка 1969 федорин 148 адрианов 222 штемпель 1.41'},
        'c9f0cd2562': {v: 2, s: '2 копейки 1969: два варианта шт.2.3 и 2.4. Федорин №115; Адрианов №217 и №218.', h: '2 копейки 1969 федорин 115 адрианов 217 218 штемпель 2.3 2.4'},
        'c3aec7faed': {v: 1, s: '3 копейки 1969: Федорин №153; Адрианов №220; вогнутые витки ленты.', h: '3 копейки 1969 федорин 153 адрианов 220 штемпель 2.2 2.14'},
        '9768d91f59': {v: 1, s: '5 копеек 1969: одна разновидность, Федорин №115; Адрианов №213.', h: '5 копеек 1969 федорин 115 адрианов 213 штемпель 2.1'},
        '5bd612c513': {v: 1, s: '10 копеек 1969: нейзильбер-10, 1,68 г, 17,27 мм. Федорин №131; Адрианов №209.', h: '10 копеек 1969 федорин 131 адрианов 209 штемпель 1.11'},
        'a26fbac9c1': {v: 1, s: '15 копеек 1969: 2,5 г, 19,56 мм, толщина 1,2 мм. Федорин №137; Адрианов №208(Р).', h: '15 копеек 1969 федорин 137 адрианов 208р штемпель 1'},
        '7d0384ebfb': {v: 1, s: '20 копеек 1969: 3,4 г, диаметр 21,8 мм. Федорин №119; Адрианов №211.', h: '20 копеек 1969 федорин 119 адрианов 211 штемпель 1.1'},
        '1608224e74': {v: 1, s: '50 копеек 1969: нейзильбер-10, 4,47 г, диаметр 24 мм. Федорин №32; Адрианов №209; гурт с датой 1969.', h: '50 копеек 1969 федорин 32 адрианов 209 штемпель 1'},
        'd1995c2e9f': {v: 1, s: '1 рубль 1969: медно-никелевый сплав, 7,5 г, 27 мм. Федорин №20; Адрианов №207; гуртовая дата 1969.', h: '1 рубль 1969 федорин 20 адрианов 207 штемпель 2'},
        'eb8f8be205': {v: 2, s: '1 копейка 1973: основной вариант Федорин №152 / Адрианов №227; отдельно известен чрезвычайно редкий шт. 1-61.3-2 (3.2), без отдельного номера Федорина.', h: '1 копейка 1973 федорин 152 адрианов 227 редкая разновидность штемпель 1.42 3.2 1-61.3-2 без уступа'},
        'f1793b1425': {v: 3, s: '2 копейки 1973: три варианта аверса. Федорин №120/121/122; Адрианов №225/226/227.', h: '2 копейки 1973 федорин 120 121 122 адрианов 225 226 227 штемпели 1.12 1.13 1.2'},
        'f7399d9241': {v: 4, s: '3 копейки 1973: четыре сочетания аверса и реверса. Федорин №159/160/161/162; Адрианов №226/228(Р)/227/229.', h: '3 копейки 1973 федорин 159 160 161 162 адрианов 226 227 228р 229 штемпели 2.2 2.3 а б'},
        '34ff526008': {v: 1, s: '5 копеек 1973: один вариант, Федорин №119; Адрианов №217.', h: '5 копеек 1973 федорин 119 адрианов 217 штемпель 2.1'},
        '7a72b3ae86': {v: 1, s: '10 копеек 1973: нейзильбер-10, 1,68 г, 17,27 мм. Федорин №135; Адрианов №213.', h: '10 копеек 1973 федорин 135 адрианов 213 штемпель 1.11'},
        '654614127e': {v: 1, s: '15 копеек 1973: нейзильбер-10, 2,5 г, 19,56 мм, толщина 1,2 мм. Федорин №141; Адрианов №213.', h: '15 копеек 1973 федорин 141 адрианов 213 штемпель 1 ф107'},
        'c53345c541': {v: 2, s: '20 копеек 1973: два варианта аверса. Федорин №123/124; Адрианов №215/216(Р).', h: '20 копеек 1973 федорин 123 124 адрианов 215 216р штемпели 1.1 1.2'},
        'a8f77e39ab': {v: 2, s: '50 копеек 1973: Федорин №36; Адрианов №214 и №215(Р), три или четыре стебля в правом срезе под связкой.', h: '50 копеек 1973 федорин 36 адрианов 214 215р три четыре стебля гурт дата 1973'},
        'e7f004f8e8': {v: 1, s: '1 рубль 1973: медно-никелевый сплав, 7,5 г, 27 мм. Федорин №24; Адрианов №211; гуртовая дата 1973.', h: '1 рубль 1973 федорин 24 адрианов 211 штемпель 2'},
        '9602fa12af': {v: 0, s: 'Годовой набор Госбанка СССР 1973 года: 9 монет улучшенного качества и круглый латунный жетон ЛМД. Тираж 10 000; мягкая пластиковая запайка; два варианта комплектации по 20 копейкам.', h: 'набор монет ссср 1973 9 монет латунный жетон лмд 10000 штемпельные варианты 20 копеек 1.1 1.2'},
        '9969bce6ff': {v: 3, s: '10 рублей 1993 года: три варианта в основной матрице выпуска. Отдельные немагнитные перепутки на заготовках 1992 года вынесены в самостоятельную карточку.', h: '10 рублей 1993 российская федерация регулярные три варианта основная матрица выпуска'},
        'e9d31efc1d': {v: 2, ty: 'other', s: 'Немагнитные 10 рублей 1993 года на заготовке 1992 года. Отдельная перепутка, не входит в основную матрицу регулярного выпуска 1993 года.', h: '10 рублей 1993 немагнитные перепутка заготовка 1992 года прочие выпуски'},
        '27f52cc442': {v: 2, s: '20 рублей 1993 года: два варианта в основной матрице выпуска. Немагнитная перепутка ММД на заготовке 1992 года вынесена в отдельную карточку.', h: '20 рублей 1993 российская федерация регулярные два варианта основная матрица выпуска'},
        '6f38139561': {v: 1, ty: 'other', s: 'Немагнитные 20 рублей 1993 года ММД на заготовке 1992 года. Отдельная перепутка, не входит в основную матрицу регулярного выпуска 1993 года.', h: '20 рублей 1993 немагнитные ммд перепутка заготовка 1992 года прочие выпуски'},
        'b91bd16ee2': {v: 3, s: '100 рублей 1993 года: две основные разновидности ЛМД/ММД в таблице SovMint; подробная матрица Escande дополнительно разделяет два реверса ЛМД А1 и А2.', h: '100 рублей 1993 российская федерация регулярные лмд ммд реверс а1 а2 escande разновидности'}
        'bfad74fc63': {v: 13, s: '5 копеек 2007 года: 13 основных разновидностей — 2 СПМД и 11 сочетаний ММД. Московские реверсы 1.2, 5.1, 5.3, 5.4; аверсы А, Б, В. Подварианты 5.11/5.12 и 5.21/5.22 не включены в основную матрицу.', h: '5 копеек 2007 13 разновидностей спмд ммд штемпели 4 5.2 1.2 5.1 5.3 5.4 редкие варианты'},
        'd5f8816c55': {v: 9, s: '50 копеек 2007 года: 9 основных разновидностей по каталогу Сташкина — 2 СПМД и 7 ММД, включая уникальный вариант 4.3Г с аверсом от 5 копеек. Отдельно известны перепутки по заготовке.', h: '50 копеек 2007 9 разновидностей спмд ммд 4.1 4.3 4.3г уникальная перепутка аверс 5 копеек'},
        '834ea644d6': {v: 11, s: '2 рубля 2007 года: 11 основных сочетаний по каталогу Сташкина — 4 СПМД и 7 ММД; для ММД учтены сочетания реверса и аверса А/Б/В/Г.', h: '2 рубля 2007 11 разновидностей спмд ммд штемпели 1.1 1.4 3 4.2 4.11 4.12 аверс а б в г'},
        'eb9a66844f': {v: 13, s: '1 копейка 2007 года: 13 детализированных позиций по каталогу Сташкина — 3 СПМД и 10 ММД; малые подварианты реверсов 4.12/4.2 и 5.11/5.12 выделены отдельно.', h: '1 копейка 2007 13 разновидностей спмд ммд штемпели 4.12 4.2 5.2 1.2 5.11 5.12 5.3 5.4'},
        '8562556080': {v: 2, s: '10 рублей 2007: чеканка на ММД и СПМД; различие определяется знаком монетного двора на аверсе.', h: '10 рублей 2007 Вологда Великий Устюг Гдов ММД СПМД два монетных двора'},
        '16e8f14e1d': {v: 2, s: '10 рублей 2007: чеканка на ММД и СПМД; различие определяется знаком монетного двора на аверсе.', h: '10 рублей 2007 Вологда Великий Устюг Гдов ММД СПМД два монетных двора'},
        'b32aba9f90': {v: 2, s: '10 рублей 2007: чеканка на ММД и СПМД; различие определяется знаком монетного двора на аверсе.', h: '10 рублей 2007 Вологда Великий Устюг Гдов ММД СПМД два монетных двора'},
        '4e96f8ac95': {v: 2, s: 'Инвестиционная монета 50 рублей 2007 «Георгий Победоносец» выпускалась на ММД и СПМД; различие по знаку монетного двора на аверсе.', h: '50 рублей 2007 георгий победоносец инвестиционная монета ммд спмд два монетных двора'},
      };
      data.coins.forEach(function (coin) {
        var fix = corrections[coin.id];
        if (fix) { coin.v = fix.v; if (fix.ty) coin.ty = fix.ty; coin.s = fix.s; coin.h = fix.h ? fix.h.toLowerCase() : (coin.t + ' СССР регулярные ' + (fix.h || '')).toLowerCase(); }
      });
      var retiredIds = { '16137e2b5a': true, '173b5a2ad7': true, '1830b13f1e': true, '1d8d2a0fed': true, '1fd96fd82f': true, '1febee01f6': true, '20f74a2e4c': true, '23cdcc0c04': true, '268d68e4e1': true, '2db9d8bab1': true, '324dc7701a': true, '343b241381': true, '42663058a4': true, '45d567d3b9': true, '4a704edccb': true, '4d5aa2f774': true, '5127d0e5da': true, '53241f8656': true, '558fd81a15': true, '69c981c96b': true, '6fa49cc6eb': true, '70a1062570': true, '7ef07c5b46': true, '8638d8990e': true, '8b071f28ac': true, '8b8a5a7ff4': true, '9609c9455c': true, '991f8e440b': true, 'a133ce6781': true, 'a3e46041fc': true, 'adfe7880fa': true, 'b22d594b12': true, 'b7a7867f58': true, 'b8f80f2587': true, 'ba7ec97a1f': true, 'befd205a76': true, 'c3f4d62d3b': true, 'cbaefca3c6': true, 'cd70137030': true, 'd90f282794': true, 'daeffa84dc': true, 'dc5b11d7eb': true, 'e483af45f8': true, 'e8802307e3': true, 'f7c2c0be29': true, 'fc359307eb': true, 'edabb0f4d9': true, '87978cfd6a': true, '8042d31ac1': true, '62373509af': true, 'c26a5ae490': true };
      var list = data.coins.filter(function (c) { return c.ty !== 'redirect' && !retiredIds[c.id]; });
      if (period) list = list.filter(function (c) { return c.p === period; });
      if (type) list = list.filter(function (c) { return c.ty === type; });
      if (tokens.length) {
        list = list.filter(function (c) {
          return tokens.every(function (t) { return matchesToken(c, t); });
        });
      }
      var matched = list.length;
      if (tokens.length) {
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
      if (!tokens.length && !period && !type) {
        statusEl.textContent = 'В поисковом индексе ' + data.total.toLocaleString('ru-RU') + ' ' + plural(data.total) + '. Введите запрос или выберите период и тип.';
      } else {
        statusEl.textContent = 'Найдено: ' + matched.toLocaleString('ru-RU') + ' ' + plural(matched) + (matched > list.length ? ' (показаны первые ' + list.length + ')' : '');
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
        var imageSrc = c.i ? (/^https?:\/\//i.test(c.i) ? c.i : prefix + c.i) : prefix + 'assets/placeholder.svg';
        var img = '<img src="' + escHtml(imageSrc) + '" alt="' + escHtml(c.t) + '" loading="lazy">';
        var badges = '';
        if (c.ty && c.ty !== 'regular' && typeBadgeNames[c.ty]) {
          badges += '<span class="badge badge-type badge-type-' + c.ty + '">' + typeBadgeNames[c.ty] + '</span>';
        }
        if (c.v) {
          badges += '<span class="badge badge-variants">' + c.v + ' ' + (c.v === 1 ? 'разновидность' : (c.v >= 2 && c.v <= 4 ? 'разновидности' : 'разновидностей')) + '</span>';
        }
        var badge = badges ? '<span class="badge-row">' + badges + '</span>' : '';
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
      Promise.all([
        fetch(indexUrl).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),
        fetch(prefix + 'data/search-extra.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
        fetch(prefix + 'data/search-image-overrides.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      ])
        .then(function (parts) {
          data = parts[0];
          var extra = parts[1];
          var imageOverrides = parts[2] && parts[2].images ? parts[2].images : {};
          if (extra) {
            if (typeof extra.total === 'number') data.total = extra.total;
            (extra.coins || []).forEach(function (coin) {
              var existing = data.coins.find(function (item) { return item.id === coin.id; });
              if (existing) Object.assign(existing, coin);
              else data.coins.push(coin);
            });
          }
          Object.keys(imageOverrides).forEach(function (id) {
            var existing = data.coins.find(function (item) { return item.id === id; });
            if (existing) existing.i = imageOverrides[id];
          });
          // Устаревшие ID без страниц: эти монеты уже объединены в актуальные карточки.
          // Не показываем в поиске ссылки, ведущие на отсутствующие coin/<id>/index.html.
          var retiredSearchIds = {
            '69c981c96b': true,
            'e483af45f8': true,
            '4a704edccb': true,
            '1fd96fd82f': true,
            'b7a7867f58': true,
            '558fd81a15': true,
            '268d68e4e1': true,
            '8b071f28ac': true,
            'd90f282794': true,
            '9609c9455c': true,
            'cd70137030': true,
            '60b0834fa1': true,
            'e5a74c18df': true,
            '6a3036e5eb': true,
            '0fe4379c3d': true, 'edabb0f4d9': true, '87978cfd6a': true, '8042d31ac1': true, '62373509af': true, 'c26a5ae490': true, 'c25824bfb4': true, '1a4a37565f': true, '7ca23cb1ba': true, 'e087334aaa': true
          };
          data.coins = data.coins.filter(function (coin) {
            return !retiredSearchIds[coin.id];
          });
          data.coins.forEach(function (coin) { if (coin.id === 'bfad74fc63') { coin.v = 13; coin.s = '5 копеек 2007: 13 основных разновидностей — 2 СПМД и 11 сочетаний ММД; реверсы 1.2, 5.1, 5.3, 5.4 и аверсы А, Б, В.'; coin.h = '5 копеек 2007 13 разновидностей спмд ммд штемпели 4 5.2 1.2 5.1 5.3 5.4'; } });
          data.coins.forEach(function (coin) { if (coin.id === 'd5f8816c55') { coin.v = 9; coin.s = '50 копеек 2007: 9 основных разновидностей — 2 СПМД и 7 ММД; уникальный вариант 4.3Г имеет аверс от 5 копеек.'; coin.h = '50 копеек 2007 9 разновидностей спмд ммд 4.1 4.3 4.3г перепутка аверс 5 копеек'; } });
          data.coins.forEach(function (coin) { if (coin.id === '834ea644d6') { coin.v = 11; coin.s = '2 рубля 2007: 11 основных сочетаний — 4 СПМД и 7 ММД по каталогу Сташкина.'; coin.h = '2 рубля 2007 11 разновидностей спмд ммд штемпели 1.1 1.4 3 4.2 4.11 4.12 аверс а б в г'; } });
          data.coins.forEach(function (coin) { if (coin.id === 'eb9a66844f') { coin.v = 13; coin.s = '1 копейка 2007: 13 детализированных позиций по каталогу Сташкина — 3 СПМД и 10 ММД.'; coin.h = '1 копейка 2007 13 разновидностей спмд ммд штемпели 4.12 4.2 5.2 1.2 5.11 5.12 5.3 5.4'; } });
          data.coins.forEach(function (coin) { if (['8562556080','16e8f14e1d','b32aba9f90'].includes(coin.id)) { coin.v = 2; coin.s = '10 рублей 2007: два монетных двора — ММД и СПМД; различие определяется знаком двора на аверсе.'; coin.h = '10 рублей 2007 Вологда Великий Устюг Гдов ММД СПМД два монетных двора'; } });
          data.coins.forEach(function (coin) { if (coin.id === '4e96f8ac95') { coin.v = 2; coin.s = 'Инвестиционная 50 рублей 2007 «Георгий Победоносец»: два монетных двора — ММД и СПМД.'; coin.h = '50 рублей 2007 георгий победоносец инвестиционная монета ммд спмд два монетных двора'; } });
          data.total = data.coins.length;
          loading = false;
          render();
        })
        .catch(function (err) {
          loading = false;
          statusEl.textContent = 'Не удалось загрузить поисковый индекс. ' + err.message;
        });
    }
    var params = new URLSearchParams(location.search);
    if (params.get('q')) input.value = params.get('q');
    if (typeSel && params.get('type')) {
      var wantedType = params.get('type');
      var hasType = Array.prototype.some.call(typeSel.options, function (opt) { return opt.value === wantedType; });
      if (hasType) typeSel.value = wantedType;
    }
    var timer = null;
    input.addEventListener('input', function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { setQueryParam(input.value.trim()); render(); }, 160);
    });
    periodSel.addEventListener('change', function () { render(); });
    if (typeSel) {
      typeSel.addEventListener('change', function () { setTypeParam(typeSel.value); render(); });
    }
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
