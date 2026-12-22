/* مكتبة الروايات */
(function () {
  'use strict';
  var N = window.NOVELS || [];
  var AR = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var byId = function (id) { for (var i = 0; i < N.length; i++) if (N[i].n === id) return N[i]; return null; };
  var coverUrl = function (novel, size) {
    if (!novel.c) return '';
    if (/^https?:/.test(novel.c)) return novel.c;
    return novel.c ? ('https://covers.openlibrary.org/b/id/' + novel.c + '-' + (size || 'L') + '.jpg') : '';
  };
  var badgeOf = function (novel) {
    if (novel.full === 'full') return { txt: 'نص كامل', cls: 'b-full' };
    if (novel.full === 'part') return { txt: 'مختارات', cls: 'b-part' };
    return { txt: 'معاينة', cls: 'b-prev' };
  };

  function coverMarkup(novel, size, cls) {
    if (!novel.c) {
      return '<div class="classic-cover ' + (cls || '') + '">' +
        '<span class="cc-frame"></span>' +
        '<span class="cc-orn">&#10086;</span>' +
        '<span class="cc-title">' + esc(novel.t) + '</span>' +
        '<span class="cc-line"></span>' +
        '<span class="cc-author">' + esc(novel.a) + '</span></div>';
    }
    return '<img src="' + coverUrl(novel, size) + '" alt="غلاف ' + esc(novel.t) + '" loading="lazy" ' +
      'onerror="this.style.display=\'none\';this.parentNode.classList.add(\'noimg\');" ' + (cls ? 'class="' + cls + '"' : '') + '>';
  }

  /* ================= المكتبة ================= */
  function initLibrary() {
    var grid = document.getElementById('grid');
    var filters = document.getElementById('filters');
    var search = document.getElementById('search');
    var empty = document.getElementById('empty');
    var countLine = document.getElementById('count-line');
    var genre = 'الكل';
    var q = '';

    var genres = ['الكل'];
    N.forEach(function (x) { if (genres.indexOf(x.g) < 0) genres.push(x.g); });

    filters.innerHTML = genres.map(function (g, i) {
      return '<button class="chip' + (i === 0 ? ' on' : '') + '" data-g="' + esc(g) + '" role="tab">' + esc(g) + '</button>';
    }).join('');

    function matches(x) {
      if (genre !== 'الكل' && x.g !== genre) return false;
      if (!q) return true;
      var hay = (x.t + ' ' + x.a + ' ' + x.g + ' ' + x.d).toLowerCase();
      return hay.indexOf(q) >= 0;
    }

    function render() {
      var list = N.filter(matches);
      grid.innerHTML = list.map(function (x) {
        var b = badgeOf(x);
        return '<article class="card" data-id="' + x.n + '">' +
          '<a class="card-in" href="novel.html?n=' + x.n + '" aria-label="' + esc(x.t) + '">' +
            '<div class="cover-wrap">' +
              '<span class="badge ' + b.cls + '">' + b.txt + '</span>' +
              coverMarkup(x, 'L') +
            '</div>' +
            '<div class="card-meta"><h3 class="card-title">' + esc(x.t) + '</h3><p class="card-author">' + esc(x.a) + '</p></div>' +
          '</a></article>';
      }).join('');
      empty.hidden = list.length > 0;
      countLine.textContent = AR(list.length) + ' كتاب' + (genre !== 'الكل' ? ' · ' + genre : '');
      var sn = document.getElementById('stat-n'); if (sn) sn.textContent = AR(N.length);
      var sg = document.getElementById('stat-g'); if (sg) sg.textContent = AR(genres.length - 1);
      var sf = document.getElementById('stat-full'); if (sf) sf.textContent = AR(N.filter(function (x) { return x.full; }).length);
      tiltAll();
    }

    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      genre = b.getAttribute('data-g');
      [].forEach.call(filters.children, function (c) { c.classList.toggle('on', c === b); });
      render();
    });

    var t;
    search.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () { q = search.value.trim().toLowerCase(); render(); }, 120);
    });

    function tiltAll() {
      [].forEach.call(document.querySelectorAll('.card'), function (card) {
        card.addEventListener('mousemove', function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'rotateY(' + (px * 12).toFixed(2) + 'deg) rotateX(' + (-py * 12).toFixed(2) + 'deg) translateZ(14px)';
        });
        card.addEventListener('mouseleave', function () { card.style.transform = ''; });
      });
    }

    var car = document.getElementById('carousel');
    if (car) {
      var picks = ['kalila', 'layla', 'star', 'tawq', 'bukhala', 'ghufran', 'hayy'];
      var items = picks.map(byId).filter(Boolean);
      var n = items.length;
      car.innerHTML = items.map(function (x, i) {
        var ang = (360 / n) * i;
        return '<a class="car-item" href="novel.html?n=' + x.n + '" style="transform:rotateY(' + ang + 'deg) translateZ(330px)">' +
          coverMarkup(x, 'M') + '</a>';
      }).join('');
      car.classList.add('spinning');
    }

    render();
  }

  /* ================= صفحة الكتاب والقارئ ================= */
  function initNovel() {
    var id = new URLSearchParams(location.search).get('n');
    var novel = byId(id) || N[0];
    document.title = novel.t + ' · ' + novel.a + ' · مكتبة الروايات';
    var b0 = badgeOf(novel);
    var hasText = !!(novel.full && window.TEXTS && window.TEXTS[novel.n]);

    var host = document.getElementById('novel');
    host.innerHTML =
      '<a class="back-link" href="index.html">→ رجوع للمكتبة</a>' +
      '<div class="novel-grid">' +
        '<div class="book-stage">' +
          '<div class="book-3d open-hint" id="book3d" title="افتح الكتاب">' +
            '<div class="back-face"></div><div class="spine"></div><div class="pages-edge"></div>' +
            '<div class="face-cover">' + coverMarkup(novel, 'L') + '</div>' +
            '<div class="book-shadow"></div>' +
          '</div>' +
        '</div>' +
        '<div class="novel-info">' +
          '<div class="novel-badges"><span class="badge-lg ' + b0.cls + '">' + b0.txt + '</span>' +
            (hasText ? '<span class="badge-note">النص الكامل من ويكي مصدر</span>' : '<span class="badge-note">نبذة ومعاينة فقط</span>') + '</div>' +
          '<h1>' + esc(novel.t) + '</h1>' +
          '<p class="novel-author">' + esc(novel.a) + '</p>' +
          '<div class="novel-tags"><span class="tag solid">' + esc(novel.g) + '</span>' +
            (novel.y ? '<span class="tag">' + AR(novel.y) + '</span>' : '') + '<span class="tag">عربي</span></div>' +
          '<p class="novel-desc">' + esc(novel.d) + '</p>' +
          '<div class="novel-about"><b>عن الكاتب</b>' + esc(novel.au) + '</div>' +
          '<div class="novel-actions">' +
            '<button class="btn btn-primary" id="open-reader">' + (hasText ? 'افتح الكتاب واقرأ' : 'افتح المعاينة') + '</button>' +
            '<a class="btn btn-ghost" href="index.html">المكتبة</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    /* ---------- صفحات المعاينة ---------- */
    var pages = [];
    pages.push('<div class="page-inner page-cover">' + coverMarkup(novel, 'L') +
      '<div class="t">' + esc(novel.t) + '</div><div class="a">' + esc(novel.a) + '</div>' +
      '<div class="kicker" style="margin-top:6px">' + (hasText ? 'النص الكامل' : 'معاينة الكتاب') + '</div></div>');
    pages.push('<div class="page-inner"><div class="kicker">بطاقة الكتاب</div><h3>' + esc(novel.t) + '</h3>' +
      '<ul class="card-facts">' +
        '<li><span>المؤلف</span><b>' + esc(novel.a) + '</b></li>' +
        '<li><span>التصنيف</span><b>' + esc(novel.g) + '</b></li>' +
        (novel.y ? '<li><span>سنة النشر</span><b>' + AR(novel.y) + '</b></li>' : '') +
        '<li><span>الحالة</span><b>' + b0.txt + '</b></li>' +
        (novel.lic ? '<li><span>الترخيص</span><b>' + esc(novel.lic) + '</b></li>' : '') +
      '</ul>' +
      (novel.full ? '<p class="src-line">المصدر: <a href="' + esc(novel.srcUrl || '#') + '" target="_blank" rel="noopener">' + esc(novel.src || 'ويكي مصدر') + '</a></p>' : '') +
      '</div>');

    var isFull = hasText;
    var built = 2, exhausted = false;
    var blocks = [], cursor = { b: 0, w: 0 }, charsDone = 0, charsTotal = 0;
    var measurer = null, pageH = 0, pageW = 0;

    if (isFull) {
      var T = window.TEXTS[novel.n];
      T.chapters.forEach(function (ch) {
        blocks.push({ t: 'h', w: ch.h.split(/\s+/) });
        ch.p.forEach(function (par) { blocks.push({ t: 'p', w: par.split(/\s+/) }); });
      });
      charsTotal = blocks.reduce(function (s, b) { return s + b.w.join(' ').length; }, 0);
    } else {
      pages.push('<div class="page-inner"><div class="kicker">عن الكتاب</div><h3>الفكرة</h3><p>' + esc(novel.p[0]) + '</p></div>');
      pages.push('<div class="page-inner"><div class="kicker">عن الكتاب</div><h3>أكثر</h3><p>' + esc(novel.p[1] || novel.p[0]) + '</p></div>');
      pages.push('<div class="page-inner"><div class="kicker">عن الكاتب</div><h3>' + esc(novel.a) + '</h3><p>' + esc(novel.au) + '</p></div>');
      pages.push('<div class="page-inner page-cover"><div class="kicker">آخر الصفحات</div>' +
        '<h3 style="font-family:var(--ui);color:#2c2115">' + esc(novel.t) + '</h3>' +
        '<p style="font-family:var(--ui);font-size:14px;color:#5c4a31;max-width:34ch;text-align:center;line-height:1.9">' +
        'دي معاينة تعريفية بالكتاب وصاحبه، مش النص الكامل. الكتب اللي عليها شارة «نص كامل» هي اللي تتقرأ من أولها لآخرها.</p>' +
        '<a class="btn btn-ghost" style="color:#3a2c1c;border-color:rgba(90,70,40,.35);background:rgba(255,255,255,.4)" href="index.html">تصفح كتاب تاني</a></div>');
    }

    var book = document.getElementById('book');
    var rightPage = book.querySelector('.page.right');
    var leftPage = book.querySelector('.page.left');
    var rightEl = rightPage.querySelector('.page-inner');
    var leftEl = leftPage.querySelector('.page-inner');
    var leaf = document.getElementById('leaf');
    var leafF = leaf.querySelector('.lf .page-inner');
    var leafB = leaf.querySelector('.lb .page-inner');
    var counter = document.getElementById('page-count');
    var btnPrev = document.getElementById('r-prev');
    var btnNext = document.getElementById('r-next');
    var mq = window.matchMedia('(max-width:900px)');
    var single = mq.matches;
    var k = 0, busy = false;

    /* ---------- ترقيم النص الكامل ---------- */
    function ensureMeasurer() {
      var w = rightPage.clientWidth, h = rightPage.clientHeight;
      if (!w || !h) { w = 360; h = 480; }
      if (!measurer) {
        measurer = document.createElement('div');
        measurer.className = 'page measure';
        book.appendChild(measurer);
      }
      if (measurer.__w !== w || measurer.__h !== h) {
        measurer.__w = w; measurer.__h = h;
        measurer.style.width = w + 'px';
        measurer.style.height = h + 'px';
        measurer.innerHTML = '<div class="page-inner" style="display:block;height:auto"></div>';
      }
      return measurer;
    }

    function buildNextPage() {
      if (cursor.b >= blocks.length) return null;
      var m = ensureMeasurer();
      var inner = m.querySelector('.page-inner');
      inner.style.display = 'block';
      inner.style.height = 'auto';
      inner.innerHTML = '';
      var cs = window.getComputedStyle(m);
      var maxH = m.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - 74;
      var html = [];
      while (cursor.b < blocks.length) {
        var blk = blocks[cursor.b];
        var rest = blk.w.slice(cursor.w);
        if (!rest.length) { cursor.b++; cursor.w = 0; continue; }
        var tag = blk.t === 'h' ? 'h3' : 'p';
        var el = document.createElement(tag);
        el.style.margin = '0 0 14px';
        el.textContent = rest.join(' ');
        inner.appendChild(el);
        if (inner.scrollHeight <= maxH) {
          html.push('<' + tag + '>' + esc(rest.join(' ')) + '</' + tag + '>');
          charsDone += rest.join(' ').length;
          cursor.b++; cursor.w = 0;
          continue;
        }
        inner.removeChild(el);
        var lo = 0, hi = rest.length, best = 0;
        while (lo <= hi) {
          var mid = (lo + hi) >> 1;
          el.textContent = rest.slice(0, mid).join(' ');
          inner.appendChild(el);
          var fits = mid > 0 && inner.scrollHeight <= maxH;
          inner.removeChild(el);
          if (fits) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
        }
        if (best === 0) {
          if (html.length) break;
          best = Math.min(rest.length, 8);
        }
        var chunk = rest.slice(0, best).join(' ');
        html.push('<' + tag + '>' + esc(chunk) + '</' + tag + '>');
        charsDone += chunk.length;
        cursor.w += best;
        if (cursor.w >= blk.w.length) { cursor.b++; cursor.w = 0; }
        break;
      }
      if (!html.length) return null;
      return html.join('');
    }

    function ensureBuilt(i) {
      if (!isFull) return i < pages.length;
      while (built <= i && !exhausted) {
        var p = buildNextPage();
        if (p === null) { exhausted = true; break; }
        pages[built++] = p;
      }
      return i < built;
    }

    function pageHTML(i) {
      if (i < 0) return '';
      if (isFull) { ensureBuilt(i); return pages[i] || ''; }
      return pages[i] || '';
    }

    var inside = '<div class="page-inner endpaper"><div class="orn2"></div><div class="tt">' +
      esc(novel.t) + '</div><div class="orn"></div><div class="aa">' + esc(novel.a) + '</div></div>';

    function estTotal() {
      if (!isFull || !charsTotal || !charsDone || built <= 2) return 0;
      var avg = charsDone / Math.max(1, built - 2);
      return Math.max(built, Math.ceil(charsTotal / Math.max(1, avg)) + 2);
    }

    function pct() {
      if (!isFull || !charsTotal) return '';
      var tot = estTotal();
      var done = single ? k + 1 : 2 * k + 1;
      var p = tot ? Math.round((done / tot) * 100) : Math.round((charsDone / charsTotal) * 100);
      if (p === 0 && done > 1) p = 1;
      return AR(Math.min(99, p)) + '٪';
    }

    function paint() {
      var num = function (i) { return '<div class="page-num">' + AR(i + 1) + '</div>'; };
      if (single) {
        var hp = pageHTML(k);
        rightEl.innerHTML = hp + num(k);
        leftEl.innerHTML = '';
        counter.textContent = 'صفحة ' + AR(k + 1) + (isFull && pct() ? ' · ' + pct() : '');
      } else {
        var hr = pageHTML(2 * k);
        var hl = (2 * k - 1 >= 0) ? pageHTML(2 * k - 1) : inside;
        rightEl.innerHTML = hr + num(2 * k);
        leftEl.innerHTML = hl + (2 * k - 1 >= 0 ? num(2 * k - 1) : '');
        counter.textContent = 'صفحة ' + AR(Math.min(2 * k + 1, built)) + (isFull && pct() ? ' · ' + pct() : '');
      }
      var atEnd = single ? !ensureBuilt(k + 1) : !ensureBuilt(2 * k + 2);
      btnNext.disabled = atEnd;
      btnPrev.disabled = k === 0;
      var bar = document.getElementById('progress');
      if (bar) {
        if (isFull && charsTotal) {
          bar.hidden = false;
          bar.firstElementChild.style.width = Math.min(100, Math.round((charsDone / charsTotal) * 100)) + '%';
        } else bar.hidden = true;
      }
    }

    function next() {
      if (busy) return;
      if (!ensureBuilt(single ? k + 1 : 2 * k + 2)) return;
      busy = true;
      leafF.innerHTML = pageHTML(single ? k : 2 * k);
      leafB.innerHTML = pageHTML(single ? k + 1 : 2 * k + 1);
      leaf.classList.add('turning');
      setTimeout(function () {
        k++;
        leaf.classList.remove('turning');
        paint();
        busy = false;
      }, 870);
    }

    function prev() {
      if (busy || k === 0) return;
      busy = true;
      leaf.style.transition = 'none';
      leafF.innerHTML = pageHTML(single ? k : 2 * k - 1);
      leafB.innerHTML = pageHTML(single ? k - 1 : 2 * k - 2);
      leaf.classList.add('turning');
      void leaf.offsetWidth;
      leaf.style.transition = '';
      leaf.classList.remove('turning');
      setTimeout(function () {
        k--;
        paint();
        busy = false;
      }, 870);
    }

    btnNext.addEventListener('click', next);
    btnPrev.addEventListener('click', prev);
    rightPage.addEventListener('click', function () { if (!book.classList.contains('closed')) next(); });
    leftPage.addEventListener('click', function () { if (!book.classList.contains('closed')) prev(); });

    function openBook() {
      if (!book.classList.contains('closed')) return;
      book.classList.remove('closed');
      book.classList.add('open');
    }
    book.querySelector('.cover-big').addEventListener('click', openBook);

    function resetPagination() {
      if (!isFull) return;
      pages.length = 2; built = 2; exhausted = false;
      cursor = { b: 0, w: 0 }; charsDone = 0; k = 0;
      if (measurer) { measurer.__w = null; measurer.__h = null; }
    }

    function showReader() {
      document.getElementById('reader').classList.add('on');
      document.body.style.overflow = 'hidden';
      if (isFull && measurer && (measurer.__w !== rightPage.clientWidth || measurer.__h !== rightPage.clientHeight)) {
        resetPagination();
      }
      paint();
    }
    function hideReader() {
      document.getElementById('reader').classList.remove('on');
      document.body.style.overflow = '';
    }
    document.getElementById('open-reader').addEventListener('click', function () { showReader(); setTimeout(openBook, 420); });
    document.getElementById('book3d').addEventListener('click', function () { showReader(); setTimeout(openBook, 420); });
    document.getElementById('r-close').addEventListener('click', hideReader);

    document.addEventListener('keydown', function (e) {
      var on = document.getElementById('reader').classList.contains('on');
      if (!on) return;
      if (e.key === 'Escape') hideReader();
      if (e.key === 'ArrowLeft') { e.preventDefault(); next(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); prev(); }
    });

    var tx = 0, ty = 0;
    book.addEventListener('touchstart', function (e) {
      if (book.classList.contains('closed')) return;
      tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY;
    }, { passive: true });
    book.addEventListener('touchend', function (e) {
      if (book.classList.contains('closed')) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) < 45 || Math.abs(dy) > Math.abs(dx)) return;
      if (dx < 0) next(); else prev();
    }, { passive: true });

    mq.addEventListener('change', function (e) {
      single = e.matches;
      if (measurer) { measurer.__w = null; measurer.__h = null; }
      resetPagination();
      paint();
    });

    if (!isFull) paint();
    if (new URLSearchParams(location.search).get('read') === '1') {
      showReader(); setTimeout(openBook, 120);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.dataset.page === 'library') initLibrary();
    else initNovel();
  });
})();
