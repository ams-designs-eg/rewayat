/* مكتبة الروايات */
(function () {
  'use strict';
  var N = window.NOVELS || [];
  var AR = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  var cover = function (id, s) { return 'https://covers.openlibrary.org/b/id/' + id + '-' + (s || 'L') + '.jpg'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var byId = function (id) { for (var i = 0; i < N.length; i++) if (N[i].n === id) return N[i]; return null; };

  function imgTag(novel, size, cls) {
    return '<img src="' + cover(novel.c, size) + '" alt="غلاف ' + esc(novel.t) + '" loading="lazy" ' +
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
        return '<article class="card" data-id="' + x.n + '">' +
          '<a class="card-in" href="novel.html?n=' + x.n + '" aria-label="' + esc(x.t) + '">' +
            '<div class="cover-wrap"><span class="badge">' + esc(x.g) + '</span>' + imgTag(x, 'L') + '</div>' +
            '<div class="card-meta"><h3 class="card-title">' + esc(x.t) + '</h3><p class="card-author">' + esc(x.a) + '</p></div>' +
          '</a></article>';
      }).join('');
      empty.hidden = list.length > 0;
      countLine.textContent = AR(list.length) + ' رواية' + (genre !== 'الكل' ? ' · ' + genre : '');
      var sn = document.getElementById('stat-n'); if (sn) sn.textContent = AR(N.length);
      var sg = document.getElementById('stat-g'); if (sg) sg.textContent = AR(genres.length - 1);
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
      var picks = ['azazeel', 'dune', 'children-gebelawi', '1984', 'les-miserables', 'frankenstein-baghdad', 'gatsby', 'celestial-bodies', 'orient-express', 'harry-potter'];
      var items = picks.map(byId).filter(Boolean);
      var n = items.length;
      car.innerHTML = items.map(function (x, i) {
        var ang = (360 / n) * i;
        return '<a class="car-item" href="novel.html?n=' + x.n + '" style="transform:rotateY(' + ang + 'deg) translateZ(330px)">' +
          '<img src="' + cover(x.c, 'M') + '" alt="' + esc(x.t) + '" loading="lazy"></a>';
      }).join('');
      car.classList.add('spinning');
    }

    render();
  }

  /* ================= صفحة الرواية والقارئ ================= */
  function initNovel() {
    var id = new URLSearchParams(location.search).get('n');
    var novel = byId(id) || N[0];
    document.title = novel.t + ' · ' + novel.a + ' · مكتبة الروايات';

    var host = document.getElementById('novel');
    host.innerHTML =
      '<a class="back-link" href="index.html">→ رجوع للمكتبة</a>' +
      '<div class="novel-grid">' +
        '<div class="book-stage">' +
          '<div class="book-3d open-hint" id="book3d" title="افتح الكتاب">' +
            '<div class="back-face"></div><div class="spine"></div><div class="pages-edge"></div>' +
            '<div class="face-cover">' + imgTag(novel, 'L') + '</div>' +
            '<div class="book-shadow"></div>' +
          '</div>' +
        '</div>' +
        '<div class="novel-info">' +
          '<h1>' + esc(novel.t) + '</h1>' +
          '<p class="novel-author">' + esc(novel.a) + '</p>' +
          '<div class="novel-tags"><span class="tag solid">' + esc(novel.g) + '</span><span class="tag">' + AR(novel.y) + '</span><span class="tag">عربي</span></div>' +
          '<p class="novel-desc">' + esc(novel.d) + '</p>' +
          '<div class="novel-about"><b>عن الكاتب</b>' + esc(novel.au) + '</div>' +
          '<div class="novel-actions">' +
            '<button class="btn btn-primary" id="open-reader">افتح الكتاب واقرأ</button>' +
            '<a class="btn btn-ghost" href="index.html">المكتبة</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    var pages = [];
    pages.push('<div class="page-inner page-cover">' + imgTag(novel, 'L') +
      '<div class="t">' + esc(novel.t) + '</div><div class="a">' + esc(novel.a) + '</div>' +
      '<div class="kicker" style="margin-top:6px">معاينة الكتاب</div></div>');
    pages.push('<div class="page-inner"><div class="kicker">بطاقة الكتاب</div><h3>' + esc(novel.t) + '</h3>' +
      '<ul class="card-facts">' +
        '<li><span>المؤلف</span><b>' + esc(novel.a) + '</b></li>' +
        '<li><span>التصنيف</span><b>' + esc(novel.g) + '</b></li>' +
        '<li><span>سنة النشر</span><b>' + AR(novel.y) + '</b></li>' +
        '<li><span>اللغة</span><b>العربية</b></li>' +
      '</ul><p style="font-family:var(--ui);font-size:13px;color:#7c6746;margin-top:auto">اقلب الصفحة لتقرأ عن الرواية</p></div>');
    pages.push('<div class="page-inner"><div class="kicker">عن الرواية</div><h3>الفكرة</h3><p>' + esc(novel.p[0]) + '</p></div>');
    pages.push('<div class="page-inner"><div class="kicker">عن الرواية</div><h3>أكثر</h3><p>' + esc(novel.p[1] || novel.p[0]) + '</p></div>');
    pages.push('<div class="page-inner"><div class="kicker">عن الكاتب</div><h3>' + esc(novel.a) + '</h3><p>' + esc(novel.au) + '</p></div>');
    pages.push('<div class="page-inner page-cover"><div class="kicker">آخر الصفحات</div>' +
      '<h3 style="font-family:var(--ui);color:#2c2115">' + esc(novel.t) + '</h3>' +
      '<p style="font-family:var(--ui);font-size:14px;color:#5c4a31;max-width:34ch;text-align:center;line-height:1.9">' +
      'دي معاينة تعريفية بالرواية وصاحبها، مش النص الكامل. لو عجبتك، الكتاب الكامل بيتباع في المكتبات ودور النشر.</p>' +
      '<a class="btn btn-ghost" style="color:#3a2c1c;border-color:rgba(90,70,40,.35);background:rgba(255,255,255,.4)" href="index.html">تصفح رواية تانية</a></div>');

    var book = document.getElementById('book');
    var rightEl = book.querySelector('.page.right .page-inner');
    var leftEl = book.querySelector('.page.left .page-inner');
    var leaf = document.getElementById('leaf');
    var leafF = leaf.querySelector('.lf .page-inner');
    var leafB = leaf.querySelector('.lb .page-inner');
    var counter = document.getElementById('page-count');
    var btnPrev = document.getElementById('r-prev');
    var btnNext = document.getElementById('r-next');
    var mq = window.matchMedia('(max-width:900px)');
    var single = mq.matches;
    var k = 0, busy = false;

    var inside = '<div class="page-inner endpaper"><div class="orn2"></div><div class="tt">' +
      esc(novel.t) + '</div><div class="orn"></div><div class="aa">' + esc(novel.a) + '</div></div>';

    function paint() {
      var num = function (i) { return '<div class="page-num">' + AR(i + 1) + '</div>'; };
      if (single) {
        rightEl.innerHTML = (pages[k] || '') + num(k);
        leftEl.innerHTML = '';
        counter.textContent = AR(k + 1) + ' / ' + AR(pages.length);
      } else {
        rightEl.innerHTML = (pages[2 * k] || '') + num(2 * k);
        leftEl.innerHTML = (2 * k - 1 >= 0) ? (pages[2 * k - 1] || '') + num(2 * k - 1) : inside;
        counter.textContent = AR(Math.min(2 * k + 1, pages.length)) + ' / ' + AR(pages.length);
      }
      var atEnd = single ? k >= pages.length - 1 : 2 * k + 2 >= pages.length;
      btnNext.disabled = atEnd;
      btnPrev.disabled = k === 0;
    }

    function next() {
      if (busy) return;
      if (single ? k >= pages.length - 1 : 2 * k + 2 >= pages.length) return;
      busy = true;
      leafF.innerHTML = single ? (pages[k] || '') : (pages[2 * k] || '');
      leafB.innerHTML = single ? (pages[k + 1] || '') : (pages[2 * k + 1] || '');
      leafF.style.padding = '';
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
      leafF.innerHTML = single ? (pages[k] || '') : (pages[2 * k - 1] || '');
      leafB.innerHTML = single ? (pages[k - 1] || '') : (pages[2 * k - 2] || '');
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
    book.querySelector('.page.right').addEventListener('click', function () { if (!book.classList.contains('closed')) next(); });
    book.querySelector('.page.left').addEventListener('click', function () { if (!book.classList.contains('closed')) prev(); });

    function openBook() {
      if (!book.classList.contains('closed')) return;
      book.classList.remove('closed');
      book.classList.add('open');
    }
    book.querySelector('.cover-big').addEventListener('click', openBook);

    function showReader() {
      document.getElementById('reader').classList.add('on');
      document.body.style.overflow = 'hidden';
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

    mq.addEventListener('change', function (e) { single = e.matches; paint(); });
    paint();
    if (new URLSearchParams(location.search).get('read') === '1') {
      showReader(); setTimeout(openBook, 120);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.dataset.page === 'library') initLibrary();
    else initNovel();
  });
})();
