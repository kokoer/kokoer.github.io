/* 狐吟月的小站 · 交互脚本（没有依赖） */
(function () {
  'use strict';

  var D = window.SITE_DATA || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 小工具 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtNum(n) {
    n = Number(n) || 0;
    if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return String(n);
  }

  /* ---------- 顶栏滚动态 ---------- */
  var topbar = document.getElementById('topbar');
  function onScroll() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 星星 ---------- */
  function makeStars(box, count, maxTop) {
    if (!box) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var size = (Math.random() * 1.9 + 0.6).toFixed(1) + 'px';
      s.style.width = size;
      s.style.height = size;
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * maxTop).toFixed(2) + '%';
      s.style.setProperty('--d', (2 + Math.random() * 4.5).toFixed(2) + 's');
      s.style.setProperty('--dl', (-Math.random() * 6).toFixed(2) + 's');
      frag.appendChild(s);
    }
    box.appendChild(frag);
  }
  makeStars(document.getElementById('stars'), 78, 76);
  makeStars(document.getElementById('stars-far'), 46, 96);

  /* ---------- 花瓣 ---------- */
  (function () {
    var box = document.getElementById('petals');
    if (!box) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 16; i++) {
      var p = document.createElement('span');
      p.style.setProperty('--x', (Math.random() * 100).toFixed(2) + '%');
      p.style.setProperty('--s', (6 + Math.random() * 8).toFixed(1) + 'px');
      p.style.setProperty('--d', (12 + Math.random() * 14).toFixed(1) + 's');
      p.style.setProperty('--dl', (-Math.random() * 22).toFixed(1) + 's');
      p.style.setProperty('--dx', Math.round(Math.random() * 170 - 85) + 'px');
      frag.appendChild(p);
    }
    box.appendChild(frag);
  })();

  /* ---------- 视频卡片 ---------- */
  function videoCard(v, index, opts) {
    opts = opts || {};
    var a = document.createElement('a');
    a.className = 'v-card' + (opts.small ? ' v-card--sm' : '');
    a.href = 'https://www.bilibili.com/video/' + encodeURIComponent(v.id);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.setProperty('--i', index);
    a.setAttribute('aria-label', v.title + ' · 去 B 站看');
    a.innerHTML =
      '<div class="v-thumb">' +
        '<img src="' + esc(v.cover) + '" alt="" loading="lazy" width="480" height="300">' +
        (opts.isNew ? '<span class="v-new">最新</span>' : '') +
        '<span class="v-play">' + esc(fmtNum(v.play)) + '</span>' +
        '<span class="v-dur">' + esc(v.length) + '</span>' +
      '</div>' +
      '<div class="v-body">' +
        '<h3 class="v-title">' + esc(v.title) + '</h3>' +
        '<p class="v-meta"><span>' + esc(v.date) + '</span></p>' +
      '</div>';
    return a;
  }

  /* ---------- 我的视频 ---------- */
  var myBox = document.getElementById('my-videos');
  var sortMode = 'new';
  var mine = (D.self && D.self.videos) || [];

  function renderMine() {
    if (!myBox) return;
    var list = mine.slice().sort(function (a, b) {
      if (sortMode === 'hot') return (b.play - a.play) || (b.ts - a.ts);
      return b.ts - a.ts;
    });
    myBox.innerHTML = '';
    var frag = document.createDocumentFragment();
    list.forEach(function (v, i) {
      frag.appendChild(videoCard(v, i, { isNew: sortMode === 'new' && i === 0 }));
    });
    myBox.appendChild(frag);
  }
  renderMine();

  var sortBtns = document.querySelectorAll('.sort-btn');
  Array.prototype.forEach.call(sortBtns, function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-sort');
      if (!mode || mode === sortMode) return;
      sortMode = mode;
      Array.prototype.forEach.call(sortBtns, function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderMine();
    });
  });

  /* ---------- 我的哥们 ---------- */
  var broBox = document.getElementById('bro-list');
  function renderBros() {
    if (!broBox) return;
    var frag = document.createDocumentFragment();
    (D.bros || []).forEach(function (b) {
      var space = 'https://space.bilibili.com/' + b.mid;
      var card = document.createElement('article');
      card.className = 'bro-card reveal';
      card.innerHTML =
        '<div class="bro-head">' +
          '<img class="bro-avatar" src="' + esc(b.face) + '" alt="' + esc(b.name) + ' 的头像" width="74" height="74" loading="lazy">' +
          '<div class="bro-info">' +
            '<h3 class="bro-name">' + esc(b.name) + '</h3>' +
            '<p class="bro-sign">' + esc(b.sign) + '</p>' +
            '<p class="bro-stats">粉丝 ' + esc(fmtNum(b.fans)) + ' · 获赞 ' + esc(fmtNum(b.like)) + ' · 投稿 ' + esc(b.archiveCount != null ? b.archiveCount : b.videos.length) + '</p>' +
          '</div>' +
          '<a class="btn btn-ghost btn-sm" href="' + esc(space) + '" target="_blank" rel="noopener noreferrer">去他空间 <span aria-hidden="true">↗</span></a>' +
        '</div>';
      var grid = document.createElement('div');
      grid.className = 'video-grid video-grid--sm';
      b.videos.forEach(function (v, i) {
        grid.appendChild(videoCard(v, i, { small: true }));
      });
      card.appendChild(grid);

      var foot = document.createElement('p');
      foot.className = 'bro-foot';
      var label = b.note === '全部投稿'
        ? '最新的全部 ' + b.videos.length + ' 个投稿'
        : '按播放量挑的 ' + b.videos.length + ' 个热门';
      foot.innerHTML =
        '<span>' + esc(label) + '</span>' +
        '<a href="' + esc(space) + '" target="_blank" rel="noopener noreferrer">去 B 站看全部 <span aria-hidden="true">→</span></a>';
      card.appendChild(foot);
      frag.appendChild(card);
    });
    broBox.appendChild(frag);
  }
  renderBros();

  /* ---------- 滚动出现 ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    Array.prototype.forEach.call(revealEls, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(revealEls, function (el) { el.classList.add('in'); });
  }

  /* ---------- 数字滚动 ---------- */
  function animateNum(el) {
    var target = Number(el.getAttribute('data-count')) || 0;
    var start = null;
    var dur = 900;
    function step(t) {
      if (start == null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    requestAnimationFrame(step);
  }
  var nums = document.querySelectorAll('.stat-num[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          animateNum(en.target);
          nio.unobserve(en.target);
        }
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(nums, function (el) { nio.observe(el); });
  }
})();
