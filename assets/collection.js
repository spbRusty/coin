/* Личная коллекция монет */
(function () {
  'use strict';

  var STORAGE_KEY = 'coinCatalogCollection.v1';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[ch];
    });
  }
  function norm(value) { return String(value || '').toLowerCase().replace(/ё/g, 'е').trim(); }
  function fmt(n) { return Number(n || 0).toLocaleString('ru-RU'); }
  function plural(n, one, few, many) {
    var m = Math.abs(Number(n) || 0) % 100;
    var m1 = m % 10;
    if (m > 10 && m < 20) return many;
    if (m1 === 1) return one;
    if (m1 > 1 && m1 < 5) return few;
    return many;
  }
  function coinWord(n) { return plural(n, 'монета', 'монеты', 'монет'); }
  function varWord(n) { return plural(n, 'разновидность', 'разновидности', 'разновидностей'); }
  function pctLabel(owned, total) {
    if (!total || !owned) return '0%';
    var p = owned / total * 100;
    if (p < 1) return '<1%';
    return Math.round(p) + '%';
  }
  function pctWidth(owned, total) {
    if (!total || !owned) return 0;
    return Math.round(Math.max(owned / total * 100, 1.2) * 100) / 100;
  }

  function emptyState() { return {version: 1, items: {}}; }

  function normalizeState(raw) {
    var state = emptyState();
    if (!raw || typeof raw !== 'object') return state;
    var source = null;
    if (raw.items && typeof raw.items === 'object') source = raw.items;
    else if (raw.coins && typeof raw.coins === 'object') source = raw.coins;
    if (!source) return state;
    Object.keys(source).forEach(function (id) {
      var entry = source[id];
      if (!entry || typeof entry !== 'object') return;
      var comment = typeof entry.comment === 'string' ? entry.comment : (typeof entry.note === 'string' ? entry.note : '');
      var variants = {};
      var vs = entry.variants;
      if (Array.isArray(vs)) {
        vs.forEach(function (idx) { variants[String(idx)] = {note: ''}; });
      } else if (vs && typeof vs === 'object') {
        Object.keys(vs).forEach(function (idx) {
          var val = vs[idx];
          if (val === true) variants[String(idx)] = {note: ''};
          else if (typeof val === 'string') variants[String(idx)] = {note: val};
          else if (val && typeof val === 'object') {
            variants[String(idx)] = {
              note: typeof val.note === 'string' ? val.note : (typeof val.comment === 'string' ? val.comment : '')
            };
          }
        });
      }
      state.items[String(id)] = {comment: comment, variants: variants};
    });
    return state;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      var state = normalizeState(JSON.parse(raw));
      // Миграция старого дубля полтинника 1927 года в основную карточку.
      var oldId = '7ef07c5b46';
      var newId = 'e41f55b45f';
      if (state.items && state.items[oldId]) {
        var oldEntry = state.items[oldId];
        var currentEntry = state.items[newId];
        if (!currentEntry) state.items[newId] = oldEntry;
        else {
          currentEntry.comment = currentEntry.comment || oldEntry.comment || '';
          currentEntry.variants = currentEntry.variants || {};
          Object.keys(oldEntry.variants || {}).forEach(function (key) {
            if (!currentEntry.variants[key]) currentEntry.variants[key] = oldEntry.variants[key];
          });
        }
        delete state.items[oldId];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Миграция старого дубля полтинника 1926 года в основную карточку.
      var oldId1926 = 'adfe7880fa';
      var newId1926 = 'bfe7c4ce4b';
      if (state.items && state.items[oldId1926]) {
        var oldEntry1926 = state.items[oldId1926];
        var currentEntry1926 = state.items[newId1926];
        if (!currentEntry1926) state.items[newId1926] = oldEntry1926;
        else {
          currentEntry1926.comment = currentEntry1926.comment || oldEntry1926.comment || '';
          currentEntry1926.variants = currentEntry1926.variants || {};
          Object.keys(oldEntry1926.variants || {}).forEach(function (key) {
            if (!currentEntry1926.variants[key]) currentEntry1926.variants[key] = oldEntry1926.variants[key];
          });
        }
        delete state.items[oldId1926];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Миграция старого дубля полтинника 1925 года в основную карточку.
      var oldId1925 = '53241f8656';
      var newId1925 = 'ca398912e7';
      if (state.items && state.items[oldId1925]) {
        var oldEntry1925 = state.items[oldId1925];
        var currentEntry1925 = state.items[newId1925];
        if (!currentEntry1925) state.items[newId1925] = oldEntry1925;
        else {
          currentEntry1925.comment = currentEntry1925.comment || oldEntry1925.comment || '';
          currentEntry1925.variants = currentEntry1925.variants || {};
          Object.keys(oldEntry1925.variants || {}).forEach(function (key) {
            if (!currentEntry1925.variants[key]) currentEntry1925.variants[key] = oldEntry1925.variants[key];
          });
        }
        delete state.items[oldId1925];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Миграция старого дубля полтинника 1924 года в основную карточку.
      var oldId1924 = 'befd205a76';
      var newId1924 = 'de1461a53f';
      if (state.items && state.items[oldId1924]) {
        var oldEntry1924 = state.items[oldId1924];
        var currentEntry1924 = state.items[newId1924];
        if (!currentEntry1924) state.items[newId1924] = oldEntry1924;
        else {
          currentEntry1924.comment = currentEntry1924.comment || oldEntry1924.comment || '';
          currentEntry1924.variants = currentEntry1924.variants || {};
          Object.keys(oldEntry1924.variants || {}).forEach(function (key) {
            if (!currentEntry1924.variants[key]) currentEntry1924.variants[key] = oldEntry1924.variants[key];
          });
        }
        delete state.items[oldId1924];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Объединение старой карточки «ГКЧП» с основной карточкой 10 копеек 1991 года.
      var oldId1991Ten = '5127d0e5da';
      var newId1991Ten = 'b662102271';
      if (state.items && state.items[oldId1991Ten]) {
        var oldEntry1991Ten = state.items[oldId1991Ten];
        var currentEntry1991Ten = state.items[newId1991Ten];
        if (!currentEntry1991Ten) state.items[newId1991Ten] = oldEntry1991Ten;
        else {
          currentEntry1991Ten.comment = currentEntry1991Ten.comment || oldEntry1991Ten.comment || '';
          currentEntry1991Ten.variants = currentEntry1991Ten.variants || {};
          Object.keys(oldEntry1991Ten.variants || {}).forEach(function (key) {
            if (!currentEntry1991Ten.variants[key]) currentEntry1991Ten.variants[key] = oldEntry1991Ten.variants[key];
          });
        }
        delete state.items[oldId1991Ten];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Объединение старой карточки 50 копеек 1991 «ГКЧП» с записью Госбанка СССР.
      var oldId1991Fifty = '70a1062570';
      var newId1991Fifty = 'eca33c465a';
      if (state.items && state.items[oldId1991Fifty]) {
        var oldEntry1991Fifty = state.items[oldId1991Fifty];
        var currentEntry1991Fifty = state.items[newId1991Fifty];
        if (!currentEntry1991Fifty) state.items[newId1991Fifty] = oldEntry1991Fifty;
        else {
          currentEntry1991Fifty.comment = currentEntry1991Fifty.comment || oldEntry1991Fifty.comment || '';
          currentEntry1991Fifty.variants = currentEntry1991Fifty.variants || {};
          Object.keys(oldEntry1991Fifty.variants || {}).forEach(function (key) {
            if (!currentEntry1991Fifty.variants[key]) currentEntry1991Fifty.variants[key] = oldEntry1991Fifty.variants[key];
          });
        }
        delete state.items[oldId1991Fifty];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Объединение старой карточки 1 рубля 1991 «ГКЧП» с записью Госбанка СССР.
      var oldId1991Ruble = 'e8802307e3';
      var newId1991Ruble = '83b98479b2';
      if (state.items && state.items[oldId1991Ruble]) {
        var oldEntry1991Ruble = state.items[oldId1991Ruble];
        var currentEntry1991Ruble = state.items[newId1991Ruble];
        if (!currentEntry1991Ruble) state.items[newId1991Ruble] = oldEntry1991Ruble;
        else {
          currentEntry1991Ruble.comment = currentEntry1991Ruble.comment || oldEntry1991Ruble.comment || '';
          currentEntry1991Ruble.variants = currentEntry1991Ruble.variants || {};
          Object.keys(oldEntry1991Ruble.variants || {}).forEach(function (key) {
            if (!currentEntry1991Ruble.variants[key]) currentEntry1991Ruble.variants[key] = oldEntry1991Ruble.variants[key];
          });
        }
        delete state.items[oldId1991Ruble];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Объединение старой карточки 5 рублей 1991 «ГКЧП» с основной записью ЛМД/ММД.
      var oldId1991Five = '1830b13f1e';
      var newId1991Five = '8a2d9742f3';
      if (state.items && state.items[oldId1991Five]) {
        var oldEntry1991Five = state.items[oldId1991Five];
        var currentEntry1991Five = state.items[newId1991Five];
        if (!currentEntry1991Five) state.items[newId1991Five] = oldEntry1991Five;
        else {
          currentEntry1991Five.comment = currentEntry1991Five.comment || oldEntry1991Five.comment || '';
          currentEntry1991Five.variants = currentEntry1991Five.variants || {};
          Object.keys(oldEntry1991Five.variants || {}).forEach(function (key) {
            if (!currentEntry1991Five.variants[key]) currentEntry1991Five.variants[key] = oldEntry1991Five.variants[key];
          });
        }
        delete state.items[oldId1991Five];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
      // Объединение старой карточки 10 рублей 1991 «ГКЧП» с основной записью вариантов ЛМД/ММД.
      var oldId1991TenRuble = '1febee01f6';
      var newId1991TenRuble = 'c3dd4c9983';
      if (state.items && state.items[oldId1991TenRuble]) {
        var oldEntry1991TenRuble = state.items[oldId1991TenRuble];
        var currentEntry1991TenRuble = state.items[newId1991TenRuble];
        if (!currentEntry1991TenRuble) state.items[newId1991TenRuble] = oldEntry1991TenRuble;
        else {
          currentEntry1991TenRuble.comment = currentEntry1991TenRuble.comment || oldEntry1991TenRuble.comment || '';
          currentEntry1991TenRuble.variants = currentEntry1991TenRuble.variants || {};
          Object.keys(oldEntry1991TenRuble.variants || {}).forEach(function (key) {
            if (!currentEntry1991TenRuble.variants[key]) currentEntry1991TenRuble.variants[key] = oldEntry1991TenRuble.variants[key];
          });
        }
        delete state.items[oldId1991TenRuble];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }

      // Объединение семи старых карточек 10 рублей 2005 года с подробными карточками.
      // Сохраняем комментарии и отметки разновидностей перед удалением старого ID.
      [
        ['f39a2964a6', '8a7cc69552'],
        ['4bbdac3671', '2cce0074bd'],
        ['dda92378a2', '4b08c466f8'],
        ['d9fa894575', '8fbafcafa6'],
        ['05b475878d', 'f14af6e7ea'],
        ['bba4517028', '19e5f5b482'],
        ['ef5ca9fd68', '457e21def4']
      ].forEach(function (pair) {
        var oldId2005 = pair[0];
        var newId2005 = pair[1];
        if (!state.items || !state.items[oldId2005]) return;
        var oldEntry2005 = state.items[oldId2005];
        var currentEntry2005 = state.items[newId2005];
        if (!currentEntry2005) {
          state.items[newId2005] = oldEntry2005;
        } else {
          if (oldEntry2005.comment) {
            if (!currentEntry2005.comment) currentEntry2005.comment = oldEntry2005.comment;
            else if (currentEntry2005.comment !== oldEntry2005.comment) {
              currentEntry2005.comment += '\\n\\n' + oldEntry2005.comment;
            }
          }
          currentEntry2005.variants = currentEntry2005.variants || {};
          Object.keys(oldEntry2005.variants || {}).forEach(function (key) {
            if (!currentEntry2005.variants[key]) currentEntry2005.variants[key] = oldEntry2005.variants[key];
            else if (oldEntry2005.variants[key] && oldEntry2005.variants[key].note &&
              !currentEntry2005.variants[key].note) {
              currentEntry2005.variants[key].note = oldEntry2005.variants[key].note;
            }
          });
        }
        delete state.items[oldId2005];
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      });
      return state;
    } catch (e) {
      return emptyState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- виджет на странице монеты ---------- */
  function initCoinWidget() {
    var root = document.getElementById('coin-collection');
    if (!root) return;
    var coinId = root.getAttribute('data-coin-id');
    var collectionHref = root.getAttribute('data-collection-href') || '../../collection/index.html';
    var variants = [];
    try { variants = JSON.parse(root.getAttribute('data-variants') || '[]'); } catch (e) { variants = []; }
    var state = loadState();

    function setStatus(text) {
      var el = root.querySelector('.cw-status');
      if (el) el.textContent = text || '';
    }

    function render(flash) {
      var entry = state.items[coinId];
      var owned = !!entry;
      var html = '<div class="cw-head">' +
        '<div><span class="eyebrow">Личная коллекция</span><h2>' +
        (owned ? 'Эта монета в моей коллекции' : 'У меня есть эта монета') + '</h2></div>' +
        '<button type="button" class="own-toggle' + (owned ? ' is-owned' : '') + '" data-cw-toggle>' +
        (owned ? '✓ В коллекции' : 'Добавить в коллекцию') + '</button>' +
        '</div>';
      if (!owned) {
        html += '<p class="cw-hint">Отметьте монету, чтобы выбрать свои разновидности и оставить комментарий. Коллекция хранится в этом браузере.</p>' +
          '<span class="cw-status"></span>';
      } else {
        if (variants.length) {
          html += '<div class="cw-variants"><div class="cw-subhead">Мои разновидности</div>';
          variants.forEach(function (name, idx) {
            var key = String(idx);
            var variant = entry.variants && entry.variants[key];
            var checked = !!variant;
            html += '<div class="cw-variant-row">' +
              '<label class="cw-variant-check"><input type="checkbox" data-cw-variant="' + idx + '"' +
              (checked ? ' checked' : '') + '> <span>' + esc(name || ('Разновидность ' + (idx + 1))) + '</span></label>' +
              '<input type="text" class="cw-variant-note" data-cw-variant-note="' + idx + '" value="' +
              esc(variant ? variant.note : '') + '" placeholder="Комментарий: с расколом штемпеля…"' +
              (checked ? '' : ' disabled') + '>' +
              '</div>';
          });
          html += '</div>';
        }
        html += '<label class="cw-comment-label" for="cw-comment">Комментарий к монете</label>' +
          '<textarea id="cw-comment" class="cw-comment" data-cw-comment rows="2" placeholder="Например: с расколом штемпеля, состояние XF…">' +
          esc(entry.comment || '') + '</textarea>' +
          '<div class="cw-foot"><span class="cw-status" aria-live="polite"></span>' +
          '<a class="cw-link" href="' + esc(collectionHref) + '">Открыть мою коллекцию →</a></div>';
      }
      root.innerHTML = html;
      if (flash) setStatus(flash);
    }

    root.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-cw-toggle]') : null;
      if (!btn) return;
      if (state.items[coinId]) {
        delete state.items[coinId];
        saveState(state);
        render('Убрано из коллекции');
      } else {
        state.items[coinId] = {comment: '', variants: {}};
        saveState(state);
        render('Добавлено в коллекцию');
      }
    });

    root.addEventListener('change', function (e) {
      var cb = e.target.closest ? e.target.closest('[data-cw-variant]') : null;
      if (!cb) return;
      var entry = state.items[coinId];
      if (!entry) return;
      if (!entry.variants) entry.variants = {};
      var idx = cb.getAttribute('data-cw-variant');
      if (cb.checked) entry.variants[idx] = entry.variants[idx] || {note: ''};
      else delete entry.variants[idx];
      saveState(state);
      render('Сохранено');
    });

    root.addEventListener('input', function (e) {
      var entry = state.items[coinId];
      if (!entry) return;
      if (e.target.matches && e.target.matches('[data-cw-comment]')) {
        entry.comment = e.target.value;
        saveState(state);
        setStatus('Сохранено');
      } else if (e.target.matches && e.target.matches('[data-cw-variant-note]')) {
        var idx = e.target.getAttribute('data-cw-variant-note');
        if (entry.variants && entry.variants[idx]) {
          entry.variants[idx].note = e.target.value;
          saveState(state);
          setStatus('Сохранено');
        }
      }
    });

    window.addEventListener('storage', function (e) {
      if (e.key !== STORAGE_KEY) return;
      state = loadState();
      render();
    });

    render();
  }

  var pageRoot = document.getElementById('collection-page');
  if (!pageRoot) { initCoinWidget(); return; }

  /* ---------- страница коллекции ---------- */
  var prefix = pageRoot.getAttribute('data-prefix') || '../';
  var indexUrl = pageRoot.getAttribute('data-index') || (prefix + 'data/catalog.json');
  var state = loadState();
  var data = null;
  var coinById = {};
  var typeTitle = {};
  var periodTitle = {};
  var catOrder = {};
  var catById = {};
  var coinsByCat = {};
  var expandedCats = {};
  var addLimit = 60;

  function catId(c) { return c.p + '|' + c.ty + '|' + c.d; }
  function coinTypeLabel(c) { return typeTitle[c.ty] || c.ty; }
  function coinPeriodLabel(c) { return periodTitle[c.p] || c.p; }
  function coinHref(c) { return prefix + 'coin/' + c.id + '/index.html'; }

  var statusEl = document.getElementById('collection-status');
  var statusTimer = null;
  function setPageStatus(message, isError) {
    if (!statusEl) return;
    statusEl.textContent = message || '';
    statusEl.classList.toggle('is-error', !!isError);
    if (statusTimer) { clearTimeout(statusTimer); statusTimer = null; }
    if (message && !isError) {
      statusTimer = setTimeout(function () {
        if (statusEl.textContent === message) statusEl.textContent = '';
      }, 3500);
    }
  }

  function fillSelect(select, items, allLabel) {
    if (!select) return;
    select.innerHTML = '<option value="">' + esc(allLabel) + '</option>' + items.map(function (item) {
      return '<option value="' + esc(item.value) + '">' + esc(item.label) + '</option>';
    }).join('');
  }

  function computeStats() {
    var stats = { total: data.total, owned: 0, variantsOwned: 0, periods: {}, types: {}, byPeriodType: {} };
    data.periods.forEach(function (p) { stats.periods[p.key] = {total: 0, owned: 0}; });
    data.types.forEach(function (t) { stats.types[t.key] = {total: 0, owned: 0}; });
    data.coins.forEach(function (c) {
      var entry = state.items[c.id];
      if (!stats.periods[c.p]) stats.periods[c.p] = {total: 0, owned: 0};
      if (!stats.types[c.ty]) stats.types[c.ty] = {total: 0, owned: 0};
      stats.periods[c.p].total += 1;
      stats.types[c.ty].total += 1;
      var ptKey = c.p + '|' + c.ty;
      if (!stats.byPeriodType[ptKey]) stats.byPeriodType[ptKey] = {total: 0, owned: 0};
      stats.byPeriodType[ptKey].total += 1;
      if (entry) {
        stats.owned += 1;
        stats.periods[c.p].owned += 1;
        stats.types[c.ty].owned += 1;
        stats.byPeriodType[ptKey].owned += 1;
        stats.variantsOwned += Object.keys(entry.variants || {}).length;
      }
    });
    return stats;
  }

  function renderOverview() {
    var el = document.getElementById('collection-overview');
    if (!el) return;
    var stats = computeStats();
    var html = '<div class="overview-stats">' +
      '<div class="ov-card"><strong>' + fmt(stats.owned) + '</strong><span>из ' + fmt(stats.total) + ' монет в коллекции</span></div>' +
      '<div class="ov-card"><strong>' + fmt(stats.variantsOwned) + '</strong><span>из ' + fmt(data.variantsTotal) + ' разновидностей отмечено</span></div>' +
      '<div class="ov-card"><strong>' + pctLabel(stats.owned, stats.total) + '</strong><span>каталога собрано</span></div>' +
      '</div>' +
      '<div class="progress-overall" aria-hidden="true"><div style="width:' + pctWidth(stats.owned, stats.total) + '%"></div></div>' +
      '<div class="period-progress-grid">';
    data.periods.forEach(function (p) {
      var ps = stats.periods[p.key] || {total: 0, owned: 0};
      if (!ps.total) return;
      html += '<div class="period-progress-card">' +
        '<div class="pp-head"><strong>' + esc(p.title) + '</strong><span>' + fmt(ps.owned) + ' / ' + fmt(ps.total) + ' · ' + pctLabel(ps.owned, ps.total) + '</span></div>' +
        '<div class="progress" aria-hidden="true"><div style="width:' + pctWidth(ps.owned, ps.total) + '%"></div></div>' +
        '<div class="pp-types">';
      data.types.forEach(function (t) {
        var ts = stats.byPeriodType[p.key + '|' + t.key];
        if (!ts || !ts.total) return;
        html += '<span class="pp-type"><span>' + esc(t.title) + '</span><b>' + fmt(ts.owned) + ' / ' + fmt(ts.total) + '</b></span>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    el.innerHTML = html;
  }

  function categoryBodyHtml(cat) {
    var list = coinsByCat[cat.id] || [];
    var missing = list.filter(function (c) { return !state.items[c.id]; });
    if (!missing.length) {
      return '<p class="cat-complete">Все монеты этой категории отмечены в коллекции ✓</p>';
    }
    var html = '<div class="cat-body-head">Не хватает в категории: <strong>' + fmt(missing.length) + ' ' +
      coinWord(missing.length) + '</strong></div><div class="missing-list">';
    missing.forEach(function (c) {
      var variantCount = (c.v || []).length;
      html += '<div class="missing-item">' +
        '<span class="mi-year">' + (c.y || '—') + '</span>' +
        '<a href="' + esc(coinHref(c)) + '" title="' + esc(c.t) + '">' + esc(c.t) + '</a>' +
        (variantCount ? '<span class="mi-v">' + variantCount + ' разн.</span>' : '') +
        '<button type="button" class="btn-mini" data-add-coin="' + esc(c.id) + '">Есть</button>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  function renderCategories() {
    var el = document.getElementById('collection-categories');
    if (!el) return;
    var period = document.getElementById('cat-period').value;
    var type = document.getElementById('cat-type').value;
    var status = document.getElementById('cat-status').value;
    var query = norm(document.getElementById('cat-search').value);
    var tokens = query.split(/\s+/).filter(Boolean);
    var html = '';
    var shown = 0;
    data.categories.forEach(function (cat) {
      if (period && cat.p !== period) return;
      if (type && cat.ty !== type) return;
      var hay = norm(cat.d + ' ' + (typeTitle[cat.ty] || '') + ' ' + (periodTitle[cat.p] || ''));
      if (tokens.length && !tokens.every(function (t) { return hay.indexOf(t) !== -1; })) return;
      var list = coinsByCat[cat.id] || [];
      var owned = 0;
      list.forEach(function (c) { if (state.items[c.id]) owned += 1; });
      var total = list.length;
      var missing = total - owned;
      if (status === 'with-owned' && owned === 0) return;
      if (status === 'incomplete' && missing === 0) return;
      if (status === 'empty' && owned !== 0) return;
      shown += 1;
      var width = pctWidth(owned, total);
      var open = !!expandedCats[cat.id];
      html += '<details class="category-item" data-cat="' + esc(cat.id) + '"' + (open ? ' open' : '') + '>' +
        '<summary>' +
          '<span class="cat-main">' +
            '<span class="cat-period">' + esc(periodTitle[cat.p] || cat.p) + '</span>' +
            '<strong class="cat-denom">' + esc(cat.d) + '</strong>' +
            '<span class="cat-type cat-type-' + esc(cat.ty) + '">' + esc(typeTitle[cat.ty] || cat.ty) + '</span>' +
          '</span>' +
          '<span class="cat-progress">' +
            '<span class="cat-bar" aria-hidden="true"><span style="display:block;height:100%;width:' + width +
            '%;background:var(--accent);border-radius:inherit"></span></span>' +
            '<span class="cat-nums">' + fmt(owned) + ' / ' + fmt(total) + '</span>' +
            '<span class="cat-missing' + (missing === 0 ? ' is-complete' : '') + '">' +
            (missing === 0 ? 'всё есть ✓' : 'не хватает ' + fmt(missing)) + '</span>' +
          '</span>' +
        '</summary>' +
        '<div class="cat-body">' + (open ? categoryBodyHtml(cat) : '') + '</div>' +
      '</details>';
    });
    if (!html) {
      html = '<p class="empty-collection">Категории не найдены. Попробуйте изменить фильтры.</p>';
    }
    el.innerHTML = html;
    var countEl = document.getElementById('cat-count');
    if (countEl) countEl.textContent = 'Категорий: ' + fmt(shown) + ' из ' + fmt(data.categories.length);
  }

  function rebuildAddDenoms() {
    var sel = document.getElementById('add-denom');
    if (!sel) return;
    var period = document.getElementById('add-period').value;
    var type = document.getElementById('add-type').value;
    var current = sel.value;
    var seen = {};
    var denoms = [];
    data.categories.forEach(function (cat) {
      if (period && cat.p !== period) return;
      if (type && cat.ty !== type) return;
      if (seen[cat.d]) return;
      seen[cat.d] = true;
      denoms.push(cat.d);
    });
    fillSelect(sel, denoms.map(function (d) { return {value: d, label: d}; }), 'Все номиналы');
    if (current && denoms.indexOf(current) !== -1) sel.value = current;
  }

  function renderAddResults() {
    var el = document.getElementById('collection-add-results');
    if (!el) return;
    var period = document.getElementById('add-period').value;
    var type = document.getElementById('add-type').value;
    var denom = document.getElementById('add-denom').value;
    var onlyMissing = document.getElementById('add-only-missing').checked;
    var query = norm(document.getElementById('add-search').value);
    var tokens = query.split(/\s+/).filter(Boolean);
    var list = data.coins.filter(function (c) {
      if (period && c.p !== period) return false;
      if (type && c.ty !== type) return false;
      if (denom && c.d !== denom) return false;
      if (onlyMissing && state.items[c.id]) return false;
      if (tokens.length) {
        var hay = norm(c.t + ' ' + c.d + ' ' + c.y);
        if (!tokens.every(function (t) { return hay.indexOf(t) !== -1; })) return false;
      }
      return true;
    });
    var matched = list.length;
    var slice = list.slice(0, addLimit);
    var html = '';
    slice.forEach(function (c) {
      var owned = !!state.items[c.id];
      var img = c.i ? prefix + c.i : prefix + 'assets/placeholder.svg';
      html += '<article class="add-coin-card">' +
        '<a class="add-coin-link" href="' + esc(coinHref(c)) + '">' +
          '<div class="add-coin-media"><img src="' + esc(img) + '" alt="' + esc(c.t) + '" loading="lazy"></div>' +
          '<div class="add-coin-body"><h3>' + esc(c.t) + '</h3>' +
            '<div class="coin-card-meta">' +
            esc([String(c.y || ''), c.d, c.ty !== 'regular' ? coinTypeLabel(c) : ''].filter(Boolean).join(' · ')) +
            '</div>' +
          '</div>' +
        '</a>' +
        '<div class="add-coin-foot"><button type="button" class="btn-mini' + (owned ? ' is-owned' : '') +
        '" data-toggle-coin="' + esc(c.id) + '">' + (owned ? '✓ В коллекции' : '+ В коллекцию') + '</button></div>' +
      '</article>';
    });
    if (!html) {
      html = '<p class="empty-collection">Монеты не найдены. Измените фильтры или снимите галочку «Только не в коллекции».</p>';
    }
    el.innerHTML = html;
    var countEl = document.getElementById('add-count');
    if (countEl) countEl.textContent = 'Показано ' + fmt(slice.length) + ' из ' + fmt(matched);
    var more = document.getElementById('collection-more');
    if (more) more.hidden = matched <= addLimit;
  }

  function renderMine() {
    var el = document.getElementById('collection-mine');
    if (!el) return;
    var owned = data.coins.filter(function (c) { return !!state.items[c.id]; });
    owned.sort(function (a, b) {
      var ca = catOrder[catId(a)], cb = catOrder[catId(b)];
      if (ca !== cb) return (ca == null ? 9999 : ca) - (cb == null ? 9999 : cb);
      if ((a.y || 0) !== (b.y || 0)) return (a.y || 0) - (b.y || 0);
      return a.t.localeCompare(b.t, 'ru');
    });
    var variantsTotal = 0;
    owned.forEach(function (c) { variantsTotal += Object.keys(state.items[c.id].variants || {}).length; });
    var countEl = document.getElementById('mine-count');
    if (countEl) {
      countEl.textContent = fmt(owned.length) + ' ' + coinWord(owned.length) + ' · ' +
        fmt(variantsTotal) + ' ' + varWord(variantsTotal);
    }
    if (!owned.length) {
      el.innerHTML = '<p class="empty-collection">Пока ничего не отмечено. Найдите монеты в разделе «Добавить монеты из каталога» или отметьте их на <a href="' +
        esc(prefix) + 'index.html">страницах монет</a>.</p>';
      return;
    }
    var html = '';
    owned.forEach(function (c) {
      var entry = state.items[c.id];
      var variants = c.v || [];
      html += '<article class="mine-card" data-mine-coin="' + esc(c.id) + '">' +
        '<div class="mine-head">' +
          '<div>' +
            '<div class="cat-main"><span class="cat-period">' + esc(coinPeriodLabel(c)) + '</span>' +
            '<span class="cat-type cat-type-' + esc(c.ty) + '">' + esc(coinTypeLabel(c)) + '</span></div>' +
            '<h3><a href="' + esc(coinHref(c)) + '">' + esc(c.t) + '</a></h3>' +
            '<div class="coin-card-meta">' + esc([String(c.y || ''), c.d].filter(Boolean).join(' · ')) + '</div>' +
          '</div>' +
          '<button type="button" class="btn-ghost btn-mini" data-remove-coin="' + esc(c.id) + '">Убрать</button>' +
        '</div>';
      if (variants.length) {
        html += '<div class="mine-variants"><div class="mine-sub">Мои разновидности</div>';
        variants.forEach(function (name, idx) {
          var key = String(idx);
          var variant = entry.variants && entry.variants[key];
          var checked = !!variant;
          html += '<div class="mine-variant-row">' +
            '<label class="mine-variant-label"><input type="checkbox" data-mine-variant="' + idx +
            '" data-coin="' + esc(c.id) + '"' + (checked ? ' checked' : '') + '> <span>' +
            esc(name || ('Разновидность ' + (idx + 1))) + '</span></label>' +
            '<input type="text" class="mine-variant-note" data-mine-variant-note="' + idx +
            '" data-coin="' + esc(c.id) + '" value="' + esc(variant ? variant.note : '') +
            '" placeholder="Комментарий к разновидности…"' + (checked ? '' : ' disabled') + '>' +
            '</div>';
        });
        html += '</div>';
      }
      html += '<label class="mine-comment-label">Комментарий к монете' +
        '<textarea class="mine-comment-input" data-mine-comment="' + esc(c.id) +
        '" rows="2" placeholder="Например: с расколом штемпеля, состояние XF…">' +
        esc(entry.comment || '') + '</textarea></label></article>';
    });
    el.innerHTML = html;
  }

  function renderMineCountOnly() {
    var owned = data.coins.filter(function (c) { return !!state.items[c.id]; });
    var variantsTotal = 0;
    owned.forEach(function (c) { variantsTotal += Object.keys(state.items[c.id].variants || {}).length; });
    var countEl = document.getElementById('mine-count');
    if (countEl) {
      countEl.textContent = fmt(owned.length) + ' ' + coinWord(owned.length) + ' · ' +
        fmt(variantsTotal) + ' ' + varWord(variantsTotal);
    }
  }

  function renderAll() {
    renderOverview();
    renderCategories();
    renderAddResults();
    renderMine();
  }

  function addCoin(id, message) {
    if (!state.items[id]) {
      state.items[id] = {comment: '', variants: {}};
      saveState(state);
      var c = coinById[id];
      setPageStatus((message || 'Добавлено') + (c ? ': ' + c.t : ''));
      renderAll();
      return true;
    }
    return false;
  }

  function removeCoin(id) {
    if (state.items[id]) {
      delete state.items[id];
      saveState(state);
      var c = coinById[id];
      setPageStatus('Убрано из коллекции' + (c ? ': ' + c.t : ''));
      renderAll();
    }
  }

  function initCollectionPage() {
    fillSelect(document.getElementById('cat-period'), data.periods.map(function (p) {
      return {value: p.key, label: p.title};
    }), 'Все периоды');
    fillSelect(document.getElementById('cat-type'), data.types.map(function (t) {
      return {value: t.key, label: t.title};
    }), 'Все типы');
    fillSelect(document.getElementById('add-period'), data.periods.map(function (p) {
      return {value: p.key, label: p.title};
    }), 'Все периоды');
    fillSelect(document.getElementById('add-type'), data.types.map(function (t) {
      return {value: t.key, label: t.title};
    }), 'Все типы');
    rebuildAddDenoms();

    document.getElementById('cat-period').addEventListener('change', renderCategories);
    document.getElementById('cat-type').addEventListener('change', renderCategories);
    document.getElementById('cat-status').addEventListener('change', renderCategories);
    document.getElementById('cat-search').addEventListener('input', renderCategories);

    document.getElementById('add-period').addEventListener('change', function () {
      rebuildAddDenoms(); addLimit = 60; renderAddResults();
    });
    document.getElementById('add-type').addEventListener('change', function () {
      rebuildAddDenoms(); addLimit = 60; renderAddResults();
    });
    document.getElementById('add-denom').addEventListener('change', function () {
      addLimit = 60; renderAddResults();
    });
    document.getElementById('add-only-missing').addEventListener('change', function () {
      addLimit = 60; renderAddResults();
    });
    document.getElementById('add-search').addEventListener('input', function () {
      addLimit = 60; renderAddResults();
    });
    document.getElementById('collection-more').addEventListener('click', function () {
      addLimit += 60; renderAddResults();
    });

    var categoriesEl = document.getElementById('collection-categories');
    categoriesEl.addEventListener('toggle', function (e) {
      var details = e.target.closest ? e.target.closest('details[data-cat]') : null;
      if (!details) return;
      var id = details.getAttribute('data-cat');
      var body = details.querySelector('.cat-body');
      if (details.open) {
        expandedCats[id] = true;
        if (body && !body.innerHTML.trim()) {
          var cat = catById[id];
          if (cat) body.innerHTML = categoryBodyHtml(cat);
        }
      } else {
        delete expandedCats[id];
        if (body) body.innerHTML = '';
      }
    }, true);

    var appEl = document.getElementById('collection-app');
    appEl.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (!btn) return;
      var addId = btn.getAttribute('data-add-coin');
      var toggleId = btn.getAttribute('data-toggle-coin');
      var removeId = btn.getAttribute('data-remove-coin');
      if (addId) addCoin(addId, 'Добавлено');
      else if (toggleId) {
        if (state.items[toggleId]) removeCoin(toggleId); else addCoin(toggleId, 'Добавлено');
      } else if (removeId) removeCoin(removeId);
    });

    appEl.addEventListener('change', function (e) {
      var cb = e.target;
      if (!cb.matches || !cb.matches('[data-mine-variant]')) return;
      var coinId = cb.getAttribute('data-coin');
      var entry = state.items[coinId];
      if (!entry) return;
      var idx = cb.getAttribute('data-mine-variant');
      if (!entry.variants) entry.variants = {};
      var row = cb.closest('.mine-variant-row');
      var noteInput = row ? row.querySelector('[data-mine-variant-note]') : null;
      if (cb.checked) {
        entry.variants[idx] = entry.variants[idx] || {note: noteInput ? noteInput.value : ''};
        if (noteInput) noteInput.disabled = false;
      } else {
        delete entry.variants[idx];
        if (noteInput) { noteInput.disabled = true; noteInput.value = ''; }
      }
      saveState(state);
      setPageStatus('Сохранено');
      renderOverview();
      renderMineCountOnly();
    });

    appEl.addEventListener('input', function (e) {
      var target = e.target;
      if (!target.matches) return;
      if (target.matches('[data-mine-comment]')) {
        var id = target.getAttribute('data-mine-comment');
        if (state.items[id]) {
          state.items[id].comment = target.value;
          saveState(state);
          setPageStatus('Сохранено');
        }
      } else if (target.matches('[data-mine-variant-note]')) {
        var coinId = target.getAttribute('data-coin');
        var idx = target.getAttribute('data-mine-variant-note');
        var entry = state.items[coinId];
        if (entry && entry.variants && entry.variants[idx]) {
          entry.variants[idx].note = target.value;
          saveState(state);
          setPageStatus('Сохранено');
        }
      }
    });

    document.getElementById('collection-export').addEventListener('click', function () {
      var payload = {
        app: 'coin-catalog',
        version: 1,
        exportedAt: new Date().toISOString(),
        items: state.items
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'moja-kollekciya-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      var count = Object.keys(state.items).length;
      setPageStatus('Файл коллекции сохранён (' + count + ' ' + coinWord(count) + ').');
    });

    var importInput = document.getElementById('collection-import');
    importInput.addEventListener('change', function () {
      var file = importInput.files && importInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed !== 'object' || (!parsed.items && !parsed.coins)) {
            throw new Error('в файле нет данных коллекции');
          }
          var normalized = normalizeState(parsed);
          var kept = {};
          Object.keys(normalized.items).forEach(function (id) {
            if (coinById[id]) kept[id] = normalized.items[id];
          });
          normalized.items = kept;
          var count = Object.keys(normalized.items).length;
          if (!window.confirm('Импорт заменит текущую коллекцию (' + count + ' ' + coinWord(count) + ' в файле). Продолжить?')) {
            setPageStatus('Импорт отменён.');
            importInput.value = '';
            return;
          }
          state = normalized;
          saveState(state);
          renderAll();
          setPageStatus('Импортировано: ' + count + ' ' + coinWord(count) + '.');
        } catch (err) {
          setPageStatus('Не удалось импортировать: ' + err.message, true);
        }
        importInput.value = '';
      };
      reader.onerror = function () {
        setPageStatus('Не удалось прочитать файл.', true);
        importInput.value = '';
      };
      reader.readAsText(file);
    });

    document.getElementById('collection-clear').addEventListener('click', function () {
      var count = Object.keys(state.items).length;
      if (!count) {
        setPageStatus('Коллекция уже пуста.');
        return;
      }
      if (!window.confirm('Удалить все отмеченные монеты (' + count + ' ' + coinWord(count) + ')?')) return;
      state = emptyState();
      saveState(state);
      renderAll();
      setPageStatus('Коллекция очищена.');
    });

    window.addEventListener('storage', function (e) {
      if (e.key !== STORAGE_KEY) return;
      state = loadState();
      renderAll();
    });

    renderAll();
  }

  fetch(indexUrl)
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (json) {
      data = json;
      data.periods.forEach(function (p) { periodTitle[p.key] = p.title; });
      data.types.forEach(function (t) { typeTitle[t.key] = t.title; });
      data.categories.forEach(function (cat, i) {
        catOrder[cat.id] = i;
        catById[cat.id] = cat;
        coinsByCat[cat.id] = [];
      });
      data.coins.forEach(function (c) {
        coinById[c.id] = c;
        var key = catId(c);
        if (!coinsByCat[key]) coinsByCat[key] = [];
        coinsByCat[key].push(c);
      });
      var loading = document.getElementById('collection-loading');
      var app = document.getElementById('collection-app');
      if (loading) loading.hidden = true;
      if (app) app.hidden = false;
      initCollectionPage();
    })
    .catch(function (err) {
      var loading = document.getElementById('collection-loading');
      if (loading) {
        loading.textContent = 'Не удалось загрузить каталог: ' + err.message;
        loading.classList.add('is-error');
      }
    });
})();
