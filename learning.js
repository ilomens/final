/* learning.js — блокнот с отрывными листочками «Мой путь обучения» */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  var STAGES = [
    {
      title: 'Изучение основ HTML',
      lead: 'Структура HTML-документа: теги, атрибуты, вложенность и базовая разметка страницы',
      learned: [
        'Структура HTML-документа и мета-теги',
          'Заголовки h1–h6, абзацы, переносы и горизонтальные линии',
      'Списки ul/ol, ссылки a и изображения img',
      'Формы, поля ввода и базовая доступность'
      ],
      result: 'https://ilomens.github.io/4.20/'
    },
    {
      title: 'Создание таблиц',
      lead: 'Таблицы для структурированных данных, аккуратная разметка и читаемая структура',
      learned: [
        'table, thead, tbody, tfoot и caption',
      'th, td, tr и объединение ячеек colspan/rowspan',
      'Границы, отступы и выравнивание содержимого',
      'Когда таблица уместна, а когда лучше grid/flex'
      ],
      result: 'https://mkakshinskaya-pixel.github.io/2/'
    },
    {
      title: 'Изучение селекторов',
      lead: 'CSS-селекторы: от классов и id до комбинированных и псевдоклассов',
      learned: [
        'Классы, id, теги и атрибутные селекторы',
      'Комбинированные селекторы: потомок, >, +, ~',
        'Псевдоэлементы ::before и ::after',
        'Псевдоклассы :hover, :first-child, :nth-child',
      ],
      result: 'https://ilomens.github.io/4.10/'
    },
    {
      title: 'Верстка Flexbox',
      lead: 'Гибкие ряды и колонки, выравнивание и слои',
      learned: [
        'Оси, выравнивание и распределение пространства',
        'justify-content и align-items',
        'position: relative, absolute, sticky',
        'Карточки, навигация и адаптивные ряды на flex'
      ],
      result: 'https://ilomens.github.io/osnova/'
    },
    {
      title: 'Верстка Grid',
      lead: 'Двумерные сетки: колонки, строки, области',
      learned: [
        'grid-template-columns и grid-template-rows',
        'Области сетки и выравнивание элементов',
        'grid-template-areas и размещение элементов',
        'Сочетание grid и flex в одном макете'
      ],
      result: 'https://ilomens.github.io/grid/'
    },
    {
      title: 'Изучение скриптов',
      lead: 'JavaScript с нуля: переменные, функции, массивы и объекты.',
      learned: [
        'let, const, типы данных и условия',
        'Функции, стрелочные функции и замыкания',
        'Массивы, объекты и методы работы с ними',
        'Объекты: ключи, значения и методы'
      ],
      result: 'https://ilomens.github.io/osnova6/'
    },
    {
      title: 'Работа с DOM',
      lead: 'Страница оживает: поиск элементов, события и динамическое обновление интерфейса',
      learned: [
        'getElementById, querySelector, querySelectorAll',
        'Слушатели событий и делегирование',
        'Классы, атрибуты и стили из скрипта',
        'Небольшие интерактивные блоки без фреймворков'
      ],
      result: 'https://ilomens.github.io/domik-osnova/'
    },
    {
      title: 'Изучение асинхронности',
      lead: 'Запросы к серверу, промисы и async/await — для общения сайта с внешним миром',
      learned: [
        'Promise: resolve, reject, then, catch, finally',
        'async/await и обработка ошибок',
        'fetch и работа с JSON',
        'Параллельные запросы через Promise.all'
      ],
      result: 'https://ilomens.github.io/asynhron/'
    }
  ];

  var N = STAGES.length;
  var torn = 0;
  var busy = false;

  var stack = document.getElementById('stack');
  var rings = document.getElementById('rings');
  var edge = document.querySelector('.nb__edge');
  var badge = document.getElementById('stBadge');
  var pctEl = document.getElementById('stPct');
  var bar = document.getElementById('stBar');
  var prog = document.getElementById('stProg');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var btnRestart = document.getElementById('btnRestart');
  var restartWrap = document.getElementById('restartWrap');
  var live = document.getElementById('lpLive');
  var stList = document.getElementById('stList');
  var toastEl = document.getElementById('toastSoon');
  var toast = toastEl && window.bootstrap ? new bootstrap.Toast(toastEl) : null;

  if (!stack) return;

  function buildRings() {
    if (!rings) return;
    rings.innerHTML = '';
    for (var i = 0; i < 6; i++) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 42 72');
      s.setAttribute('overflow', 'visible');
      /* петля сверху + ножки вниз в дырочки листа */
      s.innerHTML =
        '<path d="M11 22 C11 8 31 8 31 22 L31 58 C31 66 11 66 11 58 Z"/>' +
        '<path d="M13 22 C13 12 29 12 29 22" stroke-width="2.2" opacity=".5"/>';
      rings.appendChild(s);
    }
  }
  buildRings();

  var themeBtn = document.getElementById('theme');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
  }
  try {
    var saved = localStorage.getItem('lp-theme');
    if (saved === 'dark' || saved === 'light') setTheme(saved);
    else setTheme(root.getAttribute('data-theme') || 'light');
  } catch (e) { setTheme('light'); }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      setTheme(next);
      try { localStorage.setItem('lp-theme', next); } catch (e) {}
    });
  }

  (function () {
    var cv = document.getElementById('aurL');
    if (!cv) return;
    var c = cv.getContext('2d'), W = 2, H = 2, BANDS = 4, Y = 0.32;
    function rs() {
      var r = cv.getBoundingClientRect();
      W = cv.width = Math.max(2, Math.ceil(r.width / 6));
      H = cv.height = Math.max(2, Math.ceil(r.height / 6));
    }
    function draw(t) {
      var dark = root.getAttribute('data-theme') !== 'light';
      var hue = parseFloat(getComputedStyle(root).getPropertyValue('--h')) || 345;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (var b = 0; b < BANDS; b++) {
        var hb = hue + (b % 3 - 1) * 12;
        var base = H * (Y + b * 0.09);
        var amp = H * 0.1;
        for (var x = 0; x < W; x++) {
          var u = x / W;
          var y = base + Math.sin(u * 5 + t * 0.0004 * (1 + b * 0.3) + b * 2) * amp +
                  Math.sin(u * 11 - t * 0.0006 + b) * amp * 0.4;
          var hg = H * (0.28 + 0.1 * Math.sin(u * 7 + t * 0.0005 + b * 1.7));
          var a = (dark ? 0.5 : 0.4) * (0.55 + 0.45 * Math.sin(u * 9 + t * 0.0007 + b));
          var g = c.createLinearGradient(0, y - hg, 0, y + hg * 0.25);
          g.addColorStop(0, 'hsla(' + hb + ',100%,72%,0)');
          g.addColorStop(0.75, 'hsla(' + hb + ',100%,' + (dark ? 74 : 78) + '%,' + a + ')');
          g.addColorStop(1, 'hsla(' + hb + ',100%,88%,0)');
          c.fillStyle = g;
          c.fillRect(x, y - hg, 1, hg * 1.25);
        }
      }
    }
    rs();
    addEventListener('resize', function () { rs(); if (reduce) draw(0); });
    if (reduce) { draw(0); return; }
    (function loop(t) { draw(t); requestAnimationFrame(loop); })(0);
  })();

  function progress() {
    var done = Math.min(torn, N);
    var p = Math.round((done / N) * 100);
    if (badge) badge.textContent = done >= N ? 'Все этапы пройдены' : ('Этап ' + (done + 1) + ' из ' + N);
    if (pctEl) pctEl.textContent = p + '%';
    if (prog) prog.setAttribute('aria-valuenow', String(p));
    /* jQuery: плавная ширина прогресс-бара (если библиотека есть) */
    if (window.jQuery && bar) {
      window.jQuery(bar).stop(true).animate({ width: p + '%' }, 450, 'swing');
    } else if (bar) {
      bar.style.width = p + '%';
    }
    if (edge) edge.style.setProperty('--pile', String(Math.max(0, N - torn)));
    if (btnPrev) btnPrev.disabled = torn === 0 || busy;
    if (btnNext) btnNext.disabled = torn >= N || busy;
    if (restartWrap) restartWrap.hidden = torn < N;
    if (stList) {
      stList.querySelectorAll('[data-i]').forEach(function (el) {
        var i = +el.getAttribute('data-i');
        el.classList.toggle('is-done', i < torn);
        el.classList.toggle('is-now', i === torn && torn < N);
      });
    }
  }

  function announce(t) {
    if (live) live.textContent = t;
  }

  /* сразу открыть этап без анимации отрывов */
  function goTo(target) {
    if (busy) return;
    target = Math.max(0, Math.min(N, target));
    torn = target;
    renderStack();
    if (torn < N) announce('Этап ' + (torn + 1) + ': ' + STAGES[torn].title);
    else announce('Все этапы пройдены');
    var oc = document.getElementById('stages');
    if (oc && window.bootstrap) {
      var inst = bootstrap.Offcanvas.getInstance(oc);
      if (inst) inst.hide();
    }
  }

  function buildList() {
    if (!stList) return;
    stList.innerHTML = '';
    STAGES.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'list-group-item list-group-item-action';
      b.setAttribute('data-i', String(i));
      b.innerHTML = '<span class="n">' + (i + 1) + '</span><span>' + s.title + '</span><span class="tick" aria-hidden="true">✓</span>';
      b.addEventListener('click', function () { goTo(i); });
      stList.appendChild(b);
    });
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'list-group-item list-group-item-action is-reset';
    reset.textContent = 'Вернуть все листочки';
    reset.addEventListener('click', function () { goTo(0); });
    stList.appendChild(reset);
  }

  function sheetHTML(i) {
    var s = STAGES[i];
    var isEnd = i === N - 1;
    var lis = s.learned.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    var resBtn = s.result
      ? '<a class="lbtn lbtn--sm" href="' + s.result + '" target="_blank" rel="noopener">Посмотреть результат</a>'
      : '<button type="button" class="lbtn lbtn--ghost lbtn--sm lp-result" data-soon="1">Посмотреть результат</button>';
    return (
      '<div class="sheet__paper">' +
        '<div class="sheet__holes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<span class="sheet__num" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="sheet__body">' +
          '<h2>' + s.title + '</h2>' +
          '<p class="sheet__p">' + s.lead + '</p>' +
          '<p class="sheet__lbl">Чему научилась</p>' +
          '<ul class="sheet__ul">' + lis + '</ul>' +
          '<div class="sheet__act">' + resBtn + '</div>' +
        '</div>' +
(isEnd ? '' : (window.matchMedia('(max-width: 760px)').matches ? '' : '<div class="sheet__grip" aria-hidden="true"><span class="sheet__hint"><b></b>потяни вниз</span></div>')) +      '</div>' +
      '<div class="sheet__fold" aria-hidden="true"></div>'
    );
  }

  function makeSheet(i) {
    var el = document.createElement('article');
    el.className = 'sheet' + (i === N - 1 ? ' sheet--end' : '');
    el.style.setProperty('--i', String(i));
    el.setAttribute('data-stage', String(i));
    el.innerHTML = sheetHTML(i);
    return el;
  }

  function renderStack() {
    stack.innerHTML = '';
    for (var i = N - 1; i >= torn; i--) {
      var sh = makeSheet(i);
      if (i === torn) sh.classList.add('is-top');
      stack.appendChild(sh);
    }
    bindTop();
    progress();
  }

  function topSheet() {
    return stack.querySelector('.sheet.is-top');
  }

  function jigRings() {
    if (!rings || reduce) return;
    rings.classList.remove('jig');
    void rings.offsetWidth;
    rings.classList.add('jig');
  }

  function scraps(fromEl) {
    if (reduce || !fromEl) return;
    var r = fromEl.getBoundingClientRect();
    var host = document.getElementById('nb') || document.body;
    var hr = host.getBoundingClientRect();
    for (var i = 0; i < 8; i++) {
      (function (i) {
        var d = document.createElement('i');
        d.className = 'scrap';
        d.style.left = (r.left - hr.left + r.width * (0.55 + Math.random() * 0.4)) + 'px';
        d.style.top = (r.top - hr.top + r.height * (0.7 + Math.random() * 0.25)) + 'px';
        host.appendChild(d);
        var dx = (Math.random() - 0.3) * 120;
        var dy = 80 + Math.random() * 160;
        var rot = (Math.random() - 0.5) * 80;
        d.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)', opacity: 0 }
        ], { duration: 700 + Math.random() * 400, delay: i * 30, easing: 'ease-in' }).onfinish = function () { d.remove(); };
      })(i);
    }
  }

  function butterflies(fromEl) {
    if (reduce || !fromEl) return;
    var r = fromEl.getBoundingClientRect();
    var BF = '<svg viewBox="0 0 32 32"><g style="fill:hsl(var(--h) 100% COL%)"><path d="M16 15C12 4 3 3 2 9c-1 6 6 8 14 6z"/><path d="M16 17C11 19 5 22 8 27c3 4 8-2 8-10z"/><path d="M16 15c4-11 13-12 14-6 1 6-6 8-14 6z"/><path d="M16 17c5 2 11 5 8 10-3 4-8-2-8-10z"/></g><rect x="15" y="11" width="2" height="12" rx="1" fill="#2a1020"/></svg>';
    for (var i = 0; i < 5; i++) {
      (function (i) {
        var d = document.createElement('div');
        d.className = 'bf';
        d.innerHTML = BF.replace('COL', String(70 + Math.round(Math.random() * 18)));
        var s = 0.45 + Math.random() * 0.55;
        var dx = (Math.random() - 0.5) * 280;
        var dy = 100 + Math.random() * 180;
        var rot = (Math.random() - 0.5) * 40;
        var x = r.left + r.width * 0.6 - 16;
        var y = r.top + r.height * 0.5 - 16;
        document.body.appendChild(d);
        d.animate([
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotate(0deg)', opacity: 0 },
          { transform: 'translate(' + (x + dx * 0.35) + 'px,' + (y - dy * 0.35) + 'px) scale(' + s + ') rotate(' + rot + 'deg)', opacity: 1, offset: 0.25 },
          { transform: 'translate(' + (x + dx) + 'px,' + (y - dy) + 'px) scale(' + (s * 0.8) + ') rotate(' + (-rot) + 'deg)', opacity: 0 }
        ], { duration: 1400 + Math.random() * 800, delay: i * 70, easing: 'ease-out' }).onfinish = function () { d.remove(); };
      })(i);
    }
  }

  function tear(fast) {
    return new Promise(function (resolve) {
      if (busy || torn >= N) { resolve(); return; }
      var sh = topSheet();
      if (!sh) { resolve(); return; }
      busy = true;
      progress();
      jigRings();
      scraps(sh);
      butterflies(sh);
      sh.classList.remove('is-top');
      sh.classList.add('is-torn');
      if (fast) sh.classList.add('is-fast');
      var dx = (Math.random() - 0.2) * 40;
      var rot = 8 + Math.random() * 14;
      sh.style.transform = 'translate(' + dx + 'px, 110%) rotate(' + rot + 'deg)';
      var wait = reduce ? 80 : (fast ? 480 : 980);
      setTimeout(function () {
        sh.remove();
        torn++;
        stack.querySelectorAll('.sheet').forEach(function (s) {
          s.classList.toggle('is-top', +s.getAttribute('data-stage') === torn);
        });
        var top = topSheet();
        if (top) {
          top.classList.add('is-rise');
          setTimeout(function () { top.classList.remove('is-rise'); }, 650);
        }
        bindTop();
        busy = false;
        progress();
        if (torn < N) announce('Этап ' + (torn + 1) + ': ' + STAGES[torn].title);
        else announce('Все этапы пройдены');
        resolve();
      }, wait);
    });
  }

  function restore() {
    return new Promise(function (resolve) {
      if (busy || torn <= 0) { resolve(); return; }
      busy = true;
      progress();
      torn--;
      var sh = makeSheet(torn);
      sh.classList.add('is-top');
      sh.style.transform = 'translate(0, -30%) scale(0.98)';
      sh.style.opacity = '0';
      stack.appendChild(sh);
      stack.querySelectorAll('.sheet').forEach(function (s) {
        if (s !== sh) s.classList.remove('is-top');
      });
      jigRings();
      requestAnimationFrame(function () {
        sh.style.transition = reduce ? 'none' : 'transform .55s cubic-bezier(.2,1.2,.4,1), opacity .4s';
        sh.style.transform = '';
        sh.style.opacity = '1';
        setTimeout(function () {
          sh.style.transition = '';
          bindTop();
          busy = false;
          progress();
          announce('Этап ' + (torn + 1) + ': ' + STAGES[torn].title);
          resolve();
        }, reduce ? 40 : 560);
      });
    });
  }

  /* тянуть можно за любую часть листочка */
  var drag = null;

  function bindTop() {
    var sh = topSheet();
    if (!sh) return;
    sh.addEventListener('pointerdown', onDown);
  }

  function onDown(e) {
    if (busy || torn >= N) return;
    if (e.button != null && e.button !== 0) return;
    var sh = topSheet();
    if (!sh || !sh.contains(e.target)) return;
    if (e.target.closest && e.target.closest('a,button,input,select,textarea,label')) return;
    e.preventDefault();
    sh.classList.add('is-drag');
    try { sh.setPointerCapture(e.pointerId); } catch (err) {}
    drag = { sh: sh, y0: e.clientY, dy: 0 };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function onMove(e) {
    if (!drag) return;
    var dy = Math.max(0, e.clientY - drag.y0);
    drag.dy = dy;
    var p = Math.min(1, dy / 220);
    drag.sh.style.transform = 'translate(0,' + dy + 'px) rotate(' + (p * 12) + 'deg)';
    drag.sh.style.setProperty('--curl', (84 + p * 40) + 'px');
  }

  function onUp() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    var sh = drag.sh;
    var dy = drag.dy;
    drag = null;
    sh.classList.remove('is-drag');
    if (dy > 120) tear(false);
    else {
      sh.classList.add('is-spring');
      sh.style.transform = '';
      sh.style.removeProperty('--curl');
      setTimeout(function () { sh.classList.remove('is-spring'); }, 650);
    }
  }

  if (btnNext) btnNext.addEventListener('click', function () { tear(false); });
  if (btnPrev) btnPrev.addEventListener('click', function () { restore(); });
  if (btnRestart) btnRestart.addEventListener('click', function () { goTo(0); });

  stack.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); tear(false); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); restore(); }
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-soon]');
    if (!b) return;
    e.preventDefault();
    if (toast) toast.show();
  });

  buildList();
  renderStack();
  announce('Этап 1: ' + STAGES[0].title);

  /* jQuery: плавный скролл по якорям на этой странице */
  if (window.jQuery) {
    window.jQuery(function ($ ) {
      $('a[href^="#"]').on('click', function (e) {
        var id = $(this).attr('href');
        if (!id || id === '#') return;
        var $t = $(id);
        if (!$t.length) return;
        e.preventDefault();
        $('html, body').animate({ scrollTop: $t.offset().top }, 500, 'swing');
      });
    });
  }
})();
