(function () {
  'use strict';

  var hero = document.getElementById('home');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
  var caption = document.getElementById('slideCaption');
  var kicker = document.getElementById('slideKicker');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var menuBtn = document.getElementById('menuBtn');
  var mainNav = document.getElementById('mainNav');
  var header = document.getElementById('siteHeader');

  // 与 css 中 max-width: 820px 的移动端优化保持同一断点：窄屏下减少装饰元素与重型合成，保证滑动流畅
  var mqCompact = window.matchMedia ? window.matchMedia('(max-width: 820px)') : null;
  function isCompact() { return mqCompact ? mqCompact.matches : window.innerWidth <= 820; }

  // 每帧的文字配置：plain=true 表示图片自带大字，隐藏叠加文案；promo=true 为校园宣传片截取的高清画面帧（显示“校园宣传片”标签）
  var config = [
    { kicker: 'Changsha Institute of Technology', caption: '山水为伴，匠心育人', plain: false },
    { kicker: 'Library · 知识的殿堂', caption: '在书页之间，遇见无限可能', plain: false },
    { kicker: 'Sports · 青春操场', caption: '挥洒汗水，强健体魄', plain: false },
    { kicker: 'Campus Film', caption: '图书馆 · 流线屋脊与红砖立面', plain: false, promo: true },
    { kicker: 'Campus Film', caption: '宿舍楼 · 蓝天下的白色楼群', plain: false, promo: true },
    { kicker: 'Campus Film', caption: '宿舍区 · 草坪与楼群相映', plain: false, promo: true },
    { kicker: 'Campus Film', caption: '运动场 · 红色跑道与绿茵球场', plain: false, promo: true },
    { kicker: 'Campus Film', caption: '云湖 · 湖畔图书馆与远山倒影', plain: false, promo: true },
    { kicker: 'Sports · 运动场馆', caption: '强健体魄，舒展青春', plain: false },
    { kicker: 'Library · 书香中庭', caption: '在知识的殿堂，静享阅读', plain: false }
  ];

  var current = 0;
  var timer = null;
  var INTERVAL = 6800;

  // 字幕打字机输入效果：文字逐字打出，末尾带闪烁光标
  function typeLabel(el, text, speed, delay) {
    if (!el) return;
    if (el.__typeTimer) { clearTimeout(el.__typeTimer); el.__typeTimer = null; }
    if (el.__typeDelay) { clearTimeout(el.__typeDelay); el.__typeDelay = null; }
    el.classList.remove('typing');
    el.textContent = '';
    el.style.minHeight = '';
    if (!text) return;

    // 先按完整文字量一次高度并锁定，避免打字过程中下方内容跳动
    el.textContent = text;
    var h = el.offsetHeight;
    el.style.minHeight = h + 'px';
    el.textContent = '';

    var chars = Array.prototype.slice.call(text);
    var i = 0;
    function tick() {
      if (i >= chars.length) {
        el.classList.remove('typing');
        el.__typeTimer = null;
        return;
      }
      el.textContent += chars[i++];
      el.__typeTimer = setTimeout(tick, speed);
    }
    el.classList.add('typing');
    el.__typeDelay = setTimeout(tick, delay || 0);
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    var cfg = config[current] || {};

    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === current); });
    dots.forEach(function (d, i) {
      d.classList.toggle('is-active', i === current);
      d.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });

    hero.classList.toggle('is-plain', !!cfg.plain);
    hero.classList.toggle('is-video', !!cfg.promo);

    typeLabel(kicker, cfg.kicker || '', 30, 0);
    typeLabel(caption, cfg.caption || '', 68, 160);
  }

  function next() { show(current + 1); schedule(); }
  function prev() { show(current - 1); schedule(); }

  function clearTimer() { if (timer) { clearTimeout(timer); timer = null; } }

  // 调度下一帧
  function schedule() {
    clearTimer();
    if (heroPaused) return;           // 首屏已被盖住：不排下一帧，等回到首屏再恢复
    var cfg = config[current] || {};
    timer = setTimeout(next, cfg.plain ? 5200 : INTERVAL);
  }

  if (nextBtn) nextBtn.addEventListener('click', next);
  if (prevBtn) prevBtn.addEventListener('click', prev);
  dots.forEach(function (d) {
    d.addEventListener('click', function () {
      show(parseInt(d.getAttribute('data-index'), 10));
      schedule();
    });
  });

  if (hero) {
    hero.addEventListener('mouseenter', clearTimer);
    hero.addEventListener('mouseleave', schedule);
  }

  var touchStartX = 0;
  if (hero) {
    hero.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }
    }, { passive: true });
  }

  // 下滑交给浏览器原生滚动，触发首屏「整屏层叠上移」动画；
  // 轮播切图由箭头 / 圆点 / 自动播放 / 左右滑动负责。

  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mainNav.classList.remove('open');
        menuBtn.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var aboutEl = document.querySelector('.about');
  var lifeZone = document.querySelector('.life-zone');
  var featureZone = document.getElementById('featureZone');
  var purpleZone = document.querySelector('.purple-zone');
  var lifeTint = document.getElementById('aboutTint');
  var featureTint = document.getElementById('aboutTintPink');
  var purpleTint = document.getElementById('aboutTintPurple');
  var beigeTint = document.getElementById('aboutTintBeige');
  var aboutZone = document.getElementById('aboutZone');

  // 计算某区域在视口中的“进入程度”：顶边进入视口起渐显，底边临近视口顶部渐隐；
  // 若该区域之后几乎没有内容（位于页面末尾），则保持不渐隐
  function zoneProgress(zone) {
    var r = zone.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight || 1;
    var ramp = vh * 0.8;
    var y = window.scrollY || window.pageYOffset || 0;
    var docBottom = (document.documentElement.scrollHeight || 0) - (r.bottom + y);
    var pIn = (vh - r.top) / ramp;
    var pOut = docBottom < vh * 0.5 ? 1 : (r.bottom - vh * 0.2) / ramp;
    var p = Math.max(0, Math.min(1, Math.min(pIn, pOut)));
    return p * p * (3 - 2 * p);              // smoothstep，过渡更柔和
  }

  // 深紫区域专用进度：等这一块滑到视口中部才开始变色（上一板块已基本离开视口），
  // 离开时等企业合作标题滑到视口中部附近才褪回淡蓝，保证招生动态末尾内容仍在深紫底上清晰可见
  function purpleProgress(zone) {
    var r = zone.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight || 1;
    var pIn = (vh * 0.46 - r.top) / (vh * 0.34);     // 顶边 46% → 12% 视口高：0 → 1
    var pOut = (r.bottom - vh * 0.20) / (vh * 0.46); // 底边 66% → 20% 视口高：1 → 0
    var p = Math.max(0, Math.min(1, Math.min(pIn, pOut)));
    return p * p * (3 - 2 * p);
  }

  var heroH = 0;
  var heroPaused = false;

  function measure() {
    heroH = hero ? (hero.offsetHeight || window.innerHeight) : 0;
  }
  measure();

  // 首屏被下一板块盖住后，暂停首屏的轮播计时与装饰动画，避免看不见的动画继续占用性能
  function setHeroPaused(paused) {
    if (!hero || paused === heroPaused) return;
    heroPaused = paused;
    hero.classList.toggle('is-anim-paused', paused);
    if (paused) {
      clearTimer();
    } else {
      schedule();
    }
  }

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);
    var y = Math.max(0, window.scrollY || window.pageYOffset || 0);
    // 整屏层叠上移：首屏高度内，按滚动进度让首屏缩小、上移、变暗、加圆角
    if (hero) {
      var h = heroH || (heroH = hero.offsetHeight || window.innerHeight);
      if (isCompact()) {
        // 窄屏跳过整屏缩放：缩放全屏图层会触发逐帧重新栅格化，是手机滑动卡顿的主要来源之一
        if (hero.style.transform) {
          hero.style.transform = '';
          hero.style.removeProperty('--stack-dim');
        }
      } else {
        var p = Math.min(y / h, 1);            // 0 = 首屏顶部，1 = 完全进入下一板块
        var scale = 1 - 0.10 * p;              // 缩到 90%
        var translateY = -8 * p;               // 轻微上移
        hero.style.transform = 'translateY(' + translateY.toFixed(2) + '%) scale(' + scale.toFixed(4) + ')';
        hero.style.setProperty('--stack-dim', (0.55 * p).toFixed(3));
      }
      setHeroPaused(y > h * 0.92);
    }
    // 背景随滚动自动切换：学校概况 → 米黄；学校生活 → 淡绿；学校特色 → 浅粉；竞赛证书/招生动态 → 深紫；离开后回到淡蓝
    if (lifeTint || featureTint || purpleTint || beigeTint) {
      var gp = lifeZone ? zoneProgress(lifeZone) : 0;
      var pp = featureZone ? zoneProgress(featureZone) : 0;
      var up = purpleZone ? purpleProgress(purpleZone) : 0;
      var bp = aboutZone ? zoneProgress(aboutZone) : 0;
      if (beigeTint) beigeTint.style.opacity = (bp * (1 - pp) * (1 - up)).toFixed(3);
      if (lifeTint) lifeTint.style.opacity = (gp * (1 - pp) * (1 - up) * (1 - bp)).toFixed(3);
      if (featureTint) featureTint.style.opacity = (pp * (1 - up)).toFixed(3);
      if (purpleTint) purpleTint.style.opacity = up.toFixed(3);
      if (purpleZone && aboutEl) {
        // 深紫足够浓时标题切浅色、离开时切回深色；回差避免在临界点来回闪烁
        var deep = aboutEl.classList.contains('is-purple-deep') ? up > 0.34 : up > 0.52;
        aboutEl.classList.toggle('is-purple-deep', deep);
      }
    }
  }
  // 滚动事件用 requestAnimationFrame 合并，每帧最多计算一次，避免高频滚动时阻塞主线程
  var scrollRaf = 0;
  function queueScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      onScroll();
    });
  }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); queueScroll(); });
  onScroll();

  document.addEventListener('keydown', function (e) {
    if (isViewerOpen() || isArticleOpen() || document.querySelector('.gallery-modal.open')) return;
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // ============ 图片放大查看 ============
  var aboutPhotos = Array.prototype.slice.call(document.querySelectorAll('.about-photo, .feature-collage-media'));
  var imgLightbox = document.getElementById('imgLightbox');
  var ilbClose = document.getElementById('ilbClose');
  var ilbImg = document.getElementById('ilbImg');

  // ============ 学院介绍详情 ============
  var collegeSoftware = document.getElementById('collegeSoftware');
  var articleModal = document.getElementById('articleModal');
  var articleClose = document.getElementById('articleClose');
  var collegeMech = document.getElementById('collegeMech');
  var mechModal = document.getElementById('mechModal');
  var mechClose = document.getElementById('mechClose');
  var collegeElec = document.getElementById('collegeElec');
  var elecModal = document.getElementById('elecModal');
  var elecClose = document.getElementById('elecClose');
  var collegeEm = document.getElementById('collegeEm');
  var emModal = document.getElementById('emModal');
  var emClose = document.getElementById('emClose');
  var collegeCs = document.getElementById('collegeCs');
  var csModal = document.getElementById('csModal');
  var csClose = document.getElementById('csClose');
  var collegeArt = document.getElementById('collegeArt');
  var artModal = document.getElementById('artModal');
  var artClose = document.getElementById('artClose');

  function isArticleOpen() {
    return !!(articleModal && articleModal.classList.contains('open')) ||
           !!(mechModal && mechModal.classList.contains('open')) ||
           !!(elecModal && elecModal.classList.contains('open')) ||
           !!(emModal && emModal.classList.contains('open')) ||
           !!(csModal && csModal.classList.contains('open')) ||
           !!(artModal && artModal.classList.contains('open'));
  }
  function bindArticle(trigger, modal, closeBtn, closeId, scrollId, keyHandler) {
    if (!modal) return;
    function open() {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      var sc = document.getElementById(scrollId);
      if (sc) sc.scrollTop = 0;
    }
    function close() {
      if (!modal.classList.contains('open')) return;
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
    if (trigger) {
      trigger.addEventListener('click', open);
      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && modal.classList.contains('open')) close();
    });
    keyHandler(open, close);
  }
  bindArticle(collegeSoftware, articleModal, articleClose, 'articleClose', 'articleScroll', function () {});
  bindArticle(collegeMech, mechModal, mechClose, 'mechClose', 'mechScroll', function () {});
  bindArticle(collegeElec, elecModal, elecClose, 'elecClose', 'elecScroll', function () {});
  bindArticle(collegeEm, emModal, emClose, 'emClose', 'emScroll', function () {});
  bindArticle(collegeCs, csModal, csClose, 'csClose', 'csScroll', function () {});
  bindArticle(collegeArt, artModal, artClose, 'artClose', 'artScroll', function () {});

  function isViewerOpen() { return imgLightbox && imgLightbox.classList.contains('open'); }
  function openViewer(source) {
    if (!imgLightbox) return;
    if (source && ilbImg) {
      var full = source.getAttribute('data-full');
      var img = source.querySelector('img');
      if (full) ilbImg.src = full;
      else if (img && img.src) ilbImg.src = img.src;
      ilbImg.alt = (source.getAttribute('aria-label') || '图片放大') + '（放大）';
    }
    imgLightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeViewer() {
    if (!isViewerOpen()) return;
    imgLightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  aboutPhotos.forEach(function (photo) {
    photo.addEventListener('click', function () { openViewer(photo); });
    photo.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(photo); }
    });
  });
  if (ilbClose) ilbClose.addEventListener('click', closeViewer);
  if (imgLightbox) {
    imgLightbox.addEventListener('click', function (e) {
      if (e.target === imgLightbox) closeViewer();
    });
  }

  // ============ 跃动的青春 · 全屏图集 ============
  (function () {
    var openBtn = document.getElementById('youthOpen');
    var modal = document.getElementById('youthGallery');
    if (!openBtn || !modal) return;
    var slides = Array.prototype.slice.call(modal.querySelectorAll('.gallery-slide'));
    var thumbs = Array.prototype.slice.call(modal.querySelectorAll('.gallery-thumb'));
    var prevBtn = document.getElementById('galleryPrev');
    var nextBtn = document.getElementById('galleryNext');
    var closeBtn = document.getElementById('galleryClose');
    var playBtn = document.getElementById('galleryPlay');
    var countEl = document.getElementById('galleryCount');
    var stage = document.getElementById('galleryStage');
    if (!slides.length) return;
    var idx = 0;
    var timer = null;
    var playing = true;
    var DELAY = 4000;

    function show(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); });
      thumbs.forEach(function (t, k) { t.classList.toggle('is-active', k === idx); });
      if (countEl) countEl.textContent = ('0' + (idx + 1)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
      var activeThumb = thumbs[idx];
      try {
        if (activeThumb && activeThumb.scrollIntoView) activeThumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      } catch (e) {}
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { if (!playing) return; stop(); timer = setInterval(function () { show(idx + 1); }, DELAY); }
    function isOpen() { return modal.classList.contains('open'); }
    function open() {
      // 先显示弹层，避免后续任何调用抛错导致打不开
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      playing = true;
      if (playBtn) playBtn.classList.remove('paused');
      try { show(0); } catch (e) {}
      start();
    }
    function close() {
      stop();
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }

    openBtn.addEventListener('click', open);
    // 兜底：事件委托到 document，防止元素级监听在预览环境失效
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('#youthOpen')) open();
    });
    openBtn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { show(idx - 1); start(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(idx + 1); start(); });
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { show(parseInt(t.getAttribute('data-index'), 10)); start(); });
    });
    if (playBtn) playBtn.addEventListener('click', function () {
      playing = !playing;
      playBtn.classList.toggle('paused', !playing);
      playBtn.setAttribute('aria-label', playing ? '暂停自动播放' : '继续自动播放');
      if (playing) start(); else stop();
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });

    var tx = 0;
    if (stage) {
      stage.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].screenX; }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].screenX - tx;
        if (Math.abs(dx) > 45) { show(idx + (dx < 0 ? 1 : -1)); start(); }
      }, { passive: true });
    }

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') { show(idx - 1); start(); }
      if (e.key === 'ArrowRight') { show(idx + 1); start(); }
    });
  })();

  // ============ 数据卡数字滚动（每次滚动到该区域都重新播放） ============
  (function () {
    var nums = Array.prototype.slice.call(document.querySelectorAll('.stat-num'));
    var stats = document.querySelector('.stats');
    if (!nums.length || !stats) return;

    var items = [];
    nums.forEach(function (el) {
      var node = null;
      for (var i = 0; i < el.childNodes.length; i++) {
        var n = el.childNodes[i];
        if (n.nodeType === 3 && /\d/.test(n.nodeValue)) { node = n; break; }
      }
      if (!node) return;
      var target = parseInt(node.nodeValue.replace(/[^\d]/g, ''), 10);
      if (!target || !isFinite(target)) return;
      node.nodeValue = '0';
      items.push({ node: node, target: target });
    });
    if (!items.length) return;

    var running = false;

    function run() {
      if (running) return;
      running = true;
      var duration = 1600;
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        items.forEach(function (it) {
          it.node.nodeValue = String(Math.round(it.target * eased));
        });
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          items.forEach(function (it) { it.node.nodeValue = String(it.target); });
          running = false;
        }
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) { run(); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // 每次划入视口都从 0 重新滚动到目标值
          run();
        }
      });
    }, { threshold: 0.25 });

    io.observe(stats);
  })();

  // ============ 首屏桂花雨动画（自上而下飘落） ============
  (function () {
    var rain = document.getElementById('osmanthusRain');
    if (!rain) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var compact = isCompact();
    var count = compact ? 8 : 34;              // 窄屏只保留少量花瓣，避免上百个滤镜图层拖慢滑动
    var frag = document.createDocumentFragment();
    function rnd(min, max) { return min + Math.random() * (max - min); }

    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'osmanthus-petal';
      p.style.setProperty('--x', rnd(0, 97).toFixed(2) + '%');
      p.style.setProperty('--size', rnd(10, 22).toFixed(1) + 'px');
      p.style.setProperty('--sway', rnd(18, 52).toFixed(0) + 'px');
      p.style.setProperty('--dur', rnd(9, 18).toFixed(2) + 's');
      p.style.setProperty('--delay', (-rnd(0, 16)).toFixed(2) + 's'); // 负延迟：初始即均匀分布在下落途中
      p.style.setProperty('--o', rnd(0.45, 0.9).toFixed(2));
      frag.appendChild(p);
    }
    rain.appendChild(frag);
  })();

  // ============ 学校生活 · 绿叶雨（仅在该区域内飘落：密集背景层 + 少量前景层） ============
  (function () {
    var back = document.getElementById('leafRain');
    var front = document.getElementById('leafRainFront');
    if (!back && !front) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var compact = isCompact();
    function rnd(min, max) { return min + Math.random() * (max - min); }

    function build(box, count, opt) {
      if (!box) return;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < count; i++) {
        var l = document.createElement('span');
        var cls = 'leaf';
        var roll = Math.random();
        if (roll < 0.3) cls += ' is-deep';
        else if (roll < 0.52) cls += ' is-light';
        else if (roll < 0.72) cls += ' is-oval';
        // 远/中/近三层：远层小而虚、近层大而清晰
        var tier = Math.random();
        var size, alpha;
        if (tier < 0.2) { cls += ' is-far'; size = rnd(opt.far[0], opt.far[1]); alpha = rnd(opt.a[0], opt.a[1]) - 0.12; }
        else if (tier > 0.78) { cls += ' is-near'; size = rnd(opt.near[0], opt.near[1]); alpha = rnd(opt.a[0], opt.a[1]); }
        else { size = rnd(opt.mid[0], opt.mid[1]); alpha = rnd(opt.a[0], opt.a[1]); }
        l.className = cls;
        l.style.setProperty('--x', rnd(0, 96).toFixed(2) + '%');
        l.style.setProperty('--top', rnd(-4, 96).toFixed(2) + '%'); // 沿整个学校生活区域分布
        l.style.setProperty('--size', size.toFixed(1) + 'px');
        l.style.setProperty('--sway', rnd(28, 88).toFixed(0) + 'px');
        l.style.setProperty('--dur', rnd(opt.dur[0], opt.dur[1]).toFixed(2) + 's');
        l.style.setProperty('--delay', (-rnd(0, opt.dur[1])).toFixed(2) + 's');
        l.style.setProperty('--o', Math.max(0.35, alpha).toFixed(2));
        frag.appendChild(l);
      }
      box.appendChild(frag);
    }

    // 背景层：铺满整个区域的大片绿叶（在标题、卡片之后，从磨砂底与卡片缝隙间透出）
    build(back, compact ? 22 : 170, { far: [13, 20], mid: [20, 32], near: [32, 48], a: [0.9, 1], dur: [6.5, 12.5] });
    // 前景层：半透明叶片飘在卡片上方，让看卡片时也明显有叶雨
    build(front, compact ? 6 : 92, { far: [13, 18], mid: [17, 27], near: [27, 38], a: [0.62, 0.88], dur: [7.5, 13.5] });
  })();

  // ============ 学校特色 · 樱花雨（仅在该区域内飘落） ============
  (function () {
    var rain = document.getElementById('sakuraRain');
    if (!rain) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var count = isCompact() ? 22 : 200;
    var frag = document.createDocumentFragment();
    function rnd(min, max) { return min + Math.random() * (max - min); }

    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var cls = 'sakura-petal';
      var roll = Math.random();
      if (roll < 0.26) cls += ' is-deep';
      else if (roll < 0.5) cls += ' is-pale';
      // 远/中/近三层：远层小而虚、近层大而清晰，增加层次感
      var tier = Math.random();
      var size, alpha;
      if (tier < 0.2) { cls += ' is-far'; size = rnd(11, 17); alpha = rnd(0.6, 0.85); }
      else if (tier > 0.78) { cls += ' is-near'; size = rnd(27, 40); alpha = rnd(0.88, 1); }
      else { size = rnd(16, 28); alpha = rnd(0.8, 1); }
      p.className = cls;
      p.style.setProperty('--x', rnd(0, 98).toFixed(2) + '%');
      p.style.setProperty('--top', rnd(-4, 96).toFixed(2) + '%'); // 沿整个学校特色区域分布
      p.style.setProperty('--size', size.toFixed(1) + 'px');
      p.style.setProperty('--sway', rnd(30, 92).toFixed(0) + 'px');
      p.style.setProperty('--dur', rnd(7.5, 14.5).toFixed(2) + 's');
      p.style.setProperty('--delay', (-rnd(0, 14)).toFixed(2) + 's');
      p.style.setProperty('--o', alpha.toFixed(2));
      frag.appendChild(p);
    }
    rain.appendChild(frag);
  })();

  // ============ 专业培育 · 星空与流星雨（仅该区域显示） ============
  (function () {
    var box = document.getElementById('meteorShower');
    var sky = document.getElementById('starfield');
    if (!box && !sky) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var compact = isCompact();
    function rnd(min, max) { return min + Math.random() * (max - min); }

    // 星星：大小、闪烁节奏、冷暖色随机；少量亮星带光晕，少数四芒星
    if (sky) {
      var starCount = compact ? 30 : 160;
      var sf = document.createDocumentFragment();
      for (var i = 0; i < starCount; i++) {
        var s = document.createElement('span');
        var big = Math.random() < 0.15;
        var sparkle = big && Math.random() < 0.42;
        var size = sparkle ? rnd(9, 15) : (big ? rnd(2.4, 3.6) : rnd(1, 2.2));
        s.className = 'star' + (sparkle ? ' is-sparkle' : (big ? ' is-bright' : ''));
        if (Math.random() < 0.25) s.classList.add('is-warm');
        s.style.setProperty('--x', rnd(0, 100).toFixed(2) + '%');
        s.style.setProperty('--y', rnd(0, 100).toFixed(2) + '%');
        s.style.setProperty('--s', size.toFixed(1) + 'px');
        s.style.setProperty('--tw', rnd(2.2, 5.6).toFixed(2) + 's');
        s.style.setProperty('--delay', (-rnd(0, 6)).toFixed(2) + 's');
        s.style.setProperty('--o', rnd(0.5, 1).toFixed(2));
        sf.appendChild(s);
      }
      sky.appendChild(sf);
    }

    // 流星：从左上角划向右下角（蓝白为主，少量暖金），首尾隐藏、中段明亮
    if (box && !reduce) {
      var count = compact ? 5 : 30;
      var frag = document.createDocumentFragment();
      for (var k = 0; k < count; k++) {
        var m = document.createElement('span');
        m.className = 'meteor';
        if (Math.random() < 0.32) m.classList.add('is-warm');
        var angle = rnd(30, 40);                 // 向右下方倾斜的角度
        var rad = angle * Math.PI / 180;
        var maxD = compact ? 430 : 700;
        var dist = rnd(maxD * 0.55, maxD);
        var dur = rnd(3.4, 6.4);                 // 一个周期；飞行占前 25%（约 0.85~1.6 秒划过）
        var delay = (k / count) * dur + rnd(0, 0.9);
        m.style.setProperty('--x', rnd(-14, 50).toFixed(1) + '%');
        m.style.setProperty('--y', rnd(-10, 40).toFixed(1) + '%');
        m.style.setProperty('--len', rnd(110, 220).toFixed(0) + 'px');
        m.style.setProperty('--w', (Math.random() < 0.3 ? rnd(2.4, 3) : rnd(1.5, 2.2)).toFixed(1) + 'px');
        m.style.setProperty('--angle', angle.toFixed(1) + 'deg');
        m.style.setProperty('--dx', (Math.cos(rad) * dist).toFixed(1) + 'px');
        m.style.setProperty('--dy', (Math.sin(rad) * dist).toFixed(1) + 'px');
        m.style.setProperty('--dur', dur.toFixed(2) + 's');
        m.style.setProperty('--delay', delay.toFixed(2) + 's');
        m.style.setProperty('--o', rnd(0.78, 1).toFixed(2));
        frag.appendChild(m);
      }
      box.appendChild(frag);
    }
  })();

  // ============ 卡片轮播（自动播放 + 左右箭头 + 点击放大） ============
  function initCardCarousel(ids, delay) {
    var box = document.getElementById(ids.carousel);
    if (!box) return;
    var slides = Array.prototype.slice.call(box.querySelectorAll('.book-slide'));
    if (!slides.length) return;
    var prevBtn = document.getElementById(ids.prev);
    var nextBtn = document.getElementById(ids.next);
    var dotsWrap = document.getElementById(ids.dots);
    var idx = 0;
    var timer = null;
    var visible = true;
    var hasIo = 'IntersectionObserver' in window;
    var DELAY = delay || 4000;

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var d = document.createElement('span');
        d.className = 'book-dot' + (i === 0 ? ' is-active' : '');
        dotsWrap.appendChild(d);
      });
    }
    var dots = dotsWrap ? Array.prototype.slice.call(dotsWrap.children) : [];

    if (slides.length < 2) box.classList.add('is-single');

    function show(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === idx); });
    }
    function clearTimer() { if (timer) { clearTimeout(timer); timer = null; } }
    function schedule() {
      clearTimer();
      if (slides.length < 2 || !visible || document.hidden) return;
      timer = setTimeout(function () {
        timer = null;
        // 二次确认：切换前若轮播已离开视口（观察器回调可能迟到），本轮不切换，等回到视口再续播
        if (hasIo) {
          var r = box.getBoundingClientRect();
          var vh = window.innerHeight || document.documentElement.clientHeight || 0;
          if (r.bottom < -120 || r.top > vh + 120) return;
        }
        show(idx + 1);
        schedule();
      }, DELAY);
    }
    function next() { show(idx + 1); schedule(); }
    function prev() { show(idx - 1); schedule(); }

    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.stopPropagation(); next(); });

    slides.forEach(function (s) {
      s.addEventListener('click', function () {
        if (!s.classList.contains('is-active')) return;
        openViewer(s);
      });
      s.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (s.classList.contains('is-active')) openViewer(s);
        }
      });
    });

    // 轮播滚出视口时停止自动切换，回到视口再继续（避免看不见的切图与重绘）
    if ('IntersectionObserver' in window) {
      var boxIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          visible = en.isIntersecting;
          if (visible) schedule(); else clearTimer();
        });
      }, { rootMargin: '120px 0px' });
      boxIo.observe(box);
    }

    schedule();
  }

  // 书香的日常
  initCardCarousel({ carousel: 'bookCarousel', prev: 'bookPrev', next: 'bookNext', dots: 'bookDots' }, 4000);
  // 山水里的校园
  initCardCarousel({ carousel: 'sceneryCarousel', prev: 'sceneryPrev', next: 'sceneryNext', dots: 'sceneryDots' }, 4000);

  // ============ 离屏暂停：区块滚出视口时暂停其中装饰动画（花瓣 / 星点 / 欢迎动画 / 学院光效），回到视口自动继续 ============
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var targets = [
      document.querySelector('.majors'),      // 星空 + 流星 + 学院流动光效
      lifeZone,                               // 绿叶雨
      featureZone,                            // 樱花雨
      document.getElementById('admitAnim'),   // 校徽校名展开动画
      document.getElementById('siteFooter')   // 页脚访问统计脉冲等
    ];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('is-anim-paused', !en.isIntersecting);
      });
    }, { rootMargin: '12% 0px 12% 0px' });
    targets.forEach(function (t) {
      if (!t) return;
      t.classList.add('is-anim-paused');   // 先暂停，IO 首次回调会把视口内的恢复
      io.observe(t);
    });
  })();

  show(0);
  schedule();
})();

/* ============ 页脚：真实时间 · 此刻校园（对应「长工人的一天」时间表） ============ */
(function () {
  var clockEl = document.getElementById('footerClock');
  var textEl = document.getElementById('footerNowText');
  if (!clockEl || !textEl) return;

  // 时间窗按「长工人的一天」各节点取相邻中点划分，超出 22:30 即进入夜间状态
  var NIGHT = '校园正在安睡，云湖映着零星灯火，明天又是崭新的一天';
  var SLOTS = [
    { from: 0, to: 360, text: NIGHT },                                              // 00:00 - 06:00
    { from: 360, to: 540, text: '校道上已满是赶早八的身影，新的一天从第一堂课开始' }, // 06:00 - 09:00 赶往教室
    { from: 540, to: 660, text: '阳光落进阅览室的窗，翻页声与笔尖的沙沙声正好' },     // 09:00 - 11:00 图书馆
    { from: 660, to: 780, text: '下课铃快响了，一份热饭和几声说笑正等着你' },         // 11:00 - 13:00 赶往食堂
    { from: 780, to: 960, text: '实验实训中心里，仪器启动、代码跑通，知识正在落地' }, // 13:00 - 16:00 实验实训
    { from: 960, to: 1125, text: '夕阳把球场染成暖色，少年们在汗水中尽情舒展' },      // 16:00 - 18:45 体育运动
    { from: 1125, to: 1185, text: '晚霞散尽，图书馆的灯次第亮起，正好读一本喜欢的书' }, // 18:45 - 19:45 图书馆阅读
    { from: 1185, to: 1230, text: '夜色渐深，跑道上的脚步一圈圈向前' },              // 19:45 - 20:30 校园跑
    { from: 1230, to: 1350, text: '云湖水面映着点点灯火，晚风正好，沿湖慢慢走一圈' }, // 20:30 - 22:30 云湖伴走
    { from: 1350, to: 1440, text: NIGHT }                                           // 22:30 - 24:00
  ];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function updateFooterNow() {
    var now = new Date();
    var minutes = now.getHours() * 60 + now.getMinutes();
    var hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var text = NIGHT;
    for (var i = 0; i < SLOTS.length; i++) {
      if (minutes >= SLOTS[i].from && minutes < SLOTS[i].to) { text = SLOTS[i].text; break; }
    }
    if (clockEl.textContent !== hhmm) clockEl.textContent = hhmm;
    if (clockEl.getAttribute('datetime') !== hhmm) clockEl.setAttribute('datetime', hhmm);
    if (textEl.textContent !== text) textEl.textContent = text;
  }

  updateFooterNow();
  setInterval(updateFooterNow, 15000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) updateFooterNow();
  });
})();

/* ============ 页脚：素材使用与合规声明展开/收起 ============ */
(function () {
  var btn = document.getElementById('footerDeclareBtn');
  var panel = document.getElementById('footerDeclarePanel');
  if (!btn || !panel) return;
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    btn.classList.toggle('is-open', !open);
    panel.hidden = open;
  });
})();

/* ============ 背景音乐开关：点击播放 / 关闭 成龙《谢谢一辈子》 ============ */
(function () {
  var btn = document.getElementById('musicBtn');
  var audio = document.getElementById('bgmAudio');
  if (!btn || !audio) return;
  var LABEL_PLAY = '播放背景音乐：成龙《谢谢一辈子》';
  var LABEL_STOP = '关闭背景音乐：成龙《谢谢一辈子》';
  var TITLE_PLAY = '点击播放背景音乐：成龙《谢谢一辈子》';
  var TITLE_STOP = '点击关闭背景音乐：成龙《谢谢一辈子》';

  function sync(on) {
    btn.classList.toggle('is-playing', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? LABEL_STOP : LABEL_PLAY);
    btn.setAttribute('title', on ? TITLE_STOP : TITLE_PLAY);
  }

  function start() {
    var p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () { sync(false); });
    }
  }

  sync(false);
  btn.addEventListener('click', function () {
    if (audio.paused) start();
    else audio.pause();
  });
  audio.addEventListener('play', function () { sync(true); });
  audio.addEventListener('pause', function () { sync(false); });
  audio.addEventListener('ended', function () { sync(false); });
  audio.addEventListener('error', function () {
    sync(false);
    btn.setAttribute('title', '背景音乐加载失败，请检查 assets/audio/xiexie-yibeizi.mp3');
  });
})();

/* ============ 页脚入场动效 + 回到顶部 ============ */
(function () {
  var topBtn = document.getElementById('toTop');
  var footer = document.getElementById('siteFooter');

  function syncTopBtn() {
    if (!topBtn) return;
    topBtn.classList.toggle('show', (window.scrollY || window.pageYOffset || 0) > 520);
  }
  if (topBtn) {
    var topClickTimer = null;
    topBtn.addEventListener('click', function () {
      // 点击反馈：短暂切换为深青色，随后恢复默认色
      topBtn.classList.add('is-clicked');
      if (topClickTimer) clearTimeout(topClickTimer);
      topClickTimer = setTimeout(function () { topBtn.classList.remove('is-clicked'); }, 1200);
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
        window.scrollTo(0, 0);
      }
    });
    window.addEventListener('scroll', syncTopBtn, { passive: true });
    syncTopBtn();
  }

  if (footer && 'IntersectionObserver' in window) {
    footer.classList.add('will-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          footer.classList.add('is-in');
          io.disconnect();
        }
      });
    }, { threshold: 0.1 });
    io.observe(footer);
  }
})();

/* ============ 顶部搜索：关键词直达对应内容 ============ */
(function () {
  var overlay = document.getElementById('searchOverlay');
  var searchBtn = document.getElementById('searchBtn');
  if (!overlay || !searchBtn) return;

  var input = document.getElementById('searchInput');
  var clearBtn = document.getElementById('searchClear');
  var closeBtn = document.getElementById('searchClose');
  var hotBlock = document.getElementById('searchHotBlock');
  var hot = document.getElementById('searchHot');
  var resultHead = document.getElementById('searchResultHead');
  var resultBox = document.getElementById('searchResults');
  var emptyBox = document.getElementById('searchEmpty');

  var ICON_SECTION = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.3-6.5-10.2A6.5 6.5 0 0 1 12 4.3a6.5 6.5 0 0 1 6.5 6.5C18.5 15.7 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.3"/></svg>';
  var ICON_ARTICLE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6"/></svg>';

  // 站内内容索引：target 为跳转锚点；clickTarget 表示滚到该板块后再打开对应学院详情弹层
  var INDEX = [
    { title: '首页 · 校园风光', tag: '首页', target: '#home', sub: '长沙工业学院 · 校训：笃志 · 诚朴 · 精工 · 致远', keys: '首页 校园风光 轮播 校园全景 学校 长沙工业学院 校训 校徽 笃志 诚朴 精工 致远 封面 宣传片 视频' },
    { title: '学校概况', tag: '板块', target: '#about', sub: '长沙市属应用型公办本科院校，以新工科为主导，多学科交叉融合发展', keys: '学校概况 概况 简介 学校简介 关于 关于我们 公办 本科 应用型 市属 转设 2024 历史 沿革 新工科 学科 数据 师资 占地 在校生 校训' },
    { title: '专业培育', tag: '板块', target: '#majors', sub: '面向长沙优势产业链，构建多学科交叉融合的应用型专业体系', keys: '专业培育 专业 本科专业 学院 学院成立 六大学院 二级学院 人才培养 产业链 专业体系 新工科' },
    { title: '软件工程学院', tag: '学院详情', target: '#majors', clickTarget: '#collegeSoftware', sub: '一图读懂软件工程学院 · 点击查看全文', keys: '软件工程学院 软件 软件工程 计算机科学与技术 人工智能 智能科学与技术 数学与应用数学 软件学院' },
    { title: '机电工程学院', tag: '学院详情', target: '#majors', clickTarget: '#collegeMech', sub: '一图读懂机电工程学院 · 点击查看全文', keys: '机电工程学院 机电 机械 机械设计制造及其自动化 机器人工程 新能源汽车工程 智能制造工程 智能制造 制造' },
    { title: '电子信息工程学院', tag: '学院详情', target: '#majors', clickTarget: '#collegeElec', sub: '一图读懂电子信息工程学院 · 点击查看全文', keys: '电子信息工程学院 电子信息 电子信息工程 电子信息科学与技术 通信工程 电信 电子' },
    { title: '经济与管理学院', tag: '学院详情', target: '#majors', clickTarget: '#collegeEm', sub: '一图读懂经济与管理学院 · 点击查看全文', keys: '经济与管理学院 经管 经济 管理 会计学 大数据管理与应用 电子商务 金融学 商科' },
    { title: '网络空间安全学院', tag: '学院详情', target: '#majors', clickTarget: '#collegeCs', sub: '一图读懂网络空间安全学院 · 点击查看全文', keys: '网络空间安全学院 网安 网络空间安全 网络工程 数据科学与大数据技术 网络安全 信息安全' },
    { title: '艺术与设计学院', tag: '学院详情', target: '#majors', clickTarget: '#collegeArt', sub: '一图读懂艺术与设计学院 · 点击查看全文', keys: '艺术与设计学院 艺术 设计 视觉传达设计 艺术设计学 数字媒体技术 虚拟现实技术 美术 数媒' },
    { title: '实验资源', tag: '板块', target: '#lab', sub: '虚拟仿真、机器视觉控制、人工智能等实验室实训室 62 个，校外实习基地 35 个', keys: '实验资源 实验 实验室 实训室 实训 实习基地 虚拟仿真 机器视觉 人工智能 机械仿真 62 35 设备' },
    { title: '学校生活', tag: '板块', target: '#life', sub: '跃动的青春、书香的日常、山水里的校园', keys: '学校生活 生活 校园生活 课外 跃动的青春 书香的日常 山水里的校园 军训 运动会 社团 图书馆 文体 轮播图' },
    { title: '学校特色', tag: '板块', target: '#features', sub: '宣传片、食宿、文体、花木与期末周 —— 一方教室，一餐烟火', keys: '学校特色 特色 宣传片 视频 校园宣传片 食宿 食堂 宿舍 住宿 餐饮 文体 场馆 讲堂 花木 花开 樱花 四季 期末周 灯火 期末' },
    { title: '竞赛证书', tag: '板块', target: '#competition', sub: '16 项学科、技能与创新创业赛事，点击赛事名称可直达官网或通知', keys: '竞赛证书 竞赛 证书 获奖 赛事 比赛 学科竞赛 技能竞赛 创新创业 挑战杯 蓝桥杯 计算机设计大赛 4c 大创 大创项目 软考 机器人及人工智能大赛 市场调查与分析大赛 三创赛 电子商务 商业精英挑战赛 职业规划 金种子 1024 程序员 英语四六级 四六级 四级 六级 计算机二级 词达人 英语词汇大赛 全国大学生英语词汇大赛' },
    { title: '招生动态', tag: '板块', target: '#admissions', sub: '2024—2025 年招生录取情况与 2026 年录取控制分数线、投档情况', keys: '招生动态 招生 招生录取 录取 分数线 控制线 投档 投档线 2024 2025 2026 报考 志愿 考生 新生 欢迎报考 招生计划' },
    { title: '企业合作', tag: '板块', target: '#cooperation', sub: '与 5 家国家级园区、35 家企业签订校企合作协议', keys: '企业合作 校企合作 校企 合作 企业 园区 湘江新区 长沙高新区 华为 产教融合 深度融合 就业' },
    { title: '长工人的一天', tag: '板块', target: '#day', sub: '从清晨 8:00 到夜晚 21:00 的校园作息时间轴', keys: '长工人的一天 一天 时间表 时间轴 作息 清晨 赶往教室 教室 图书馆 中午 食堂 午后 实验实训 黄昏 体育运动 傍晚 图书馆阅读 校园跑 夜晚 云湖 伴走' },
    { title: '青春励志语录', tag: '板块', target: '#mottoBand', sub: '写给正在努力的你 · 逐字动态展示的青春寄语', keys: '青春励志语录 励志 语录 励志语录 青春 寄语 名言 格言 写给正在努力的你 坚持 梦想 奋斗 追风赶月 星光不问赶路人 少年 读书 荀子 李大钊 杜荀鹤 王贞白' },
    { title: '校训与声明', tag: '页脚', target: '#siteFooter', sub: '校训、寄语、数据截止日期与素材使用声明 · 页面底部', keys: '校训 笃志 诚朴 精工 致远 声明 合规声明 素材 版权 数据截至 2026 寄语 语录 地址 官网 来源 回到顶部 页脚 footer 长工大学伴 校园APP 课表 课程提醒 自习室 校园墙 个人工具 番茄钟 打卡 理财 口语练习 待办 倒计时 励志语录 访问统计 访问人数' }
  ];

  var current = [];
  var active = -1;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function escReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    try {
      return safe.replace(new RegExp(escReg(esc(q)), 'gi'), function (m) { return '<em>' + m + '</em>'; });
    } catch (e) { return safe; }
  }

  function search(q) {
    var query = String(q || '').trim().toLowerCase();
    if (!query) return [];
    var terms = query.split(/\s+/).filter(Boolean);
    var hits = [];
    INDEX.forEach(function (item, order) {
      var title = item.title.toLowerCase();
      var sub = item.sub.toLowerCase();
      var keys = item.keys.toLowerCase();
      var all = title + ' ' + sub + ' ' + keys;
      for (var i = 0; i < terms.length; i++) {
        if (all.indexOf(terms[i]) === -1) return;
      }
      var score = 0;
      terms.forEach(function (t) {
        if (title === t) score += 120;
        else if (title.indexOf(t) === 0) score += 90;
        else if (title.indexOf(t) !== -1) score += 70;
        else if (sub.indexOf(t) !== -1) score += 40;
        else if (keys.indexOf(t) !== -1) score += 30;
        if (keys.indexOf(t) !== -1) score += 6;
      });
      hits.push({ item: item, score: score, order: order });
    });
    hits.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return hits.map(function (h) { return h.item; });
  }

  function render(q) {
    var query = String(q || '').trim();
    clearBtn.hidden = !query;
    active = -1;
    if (!query) {
      current = [];
      hotBlock.hidden = false;
      resultHead.hidden = true;
      emptyBox.hidden = true;
      resultBox.innerHTML = '';
      return;
    }
    hotBlock.hidden = true;
    current = search(query).slice(0, 8);
    if (!current.length) {
      resultHead.hidden = true;
      emptyBox.hidden = false;
      resultBox.innerHTML = '';
      return;
    }
    emptyBox.hidden = true;
    resultHead.hidden = false;
    resultHead.textContent = '找到 ' + current.length + ' 条与「' + query + '」相关的内容';
    resultBox.innerHTML = current.map(function (item, i) {
      var isModal = !!item.clickTarget;
      return '<button type="button" class="search-result" role="option" data-i="' + i + '">' +
        '<span class="search-result-icon' + (isModal ? ' is-modal' : '') + '">' + (isModal ? ICON_ARTICLE : ICON_SECTION) + '</span>' +
        '<span class="search-result-main">' +
          '<span class="search-result-title">' + highlight(item.title, query) +
            (item.tag ? '<span class="search-result-tag">' + esc(item.tag) + '</span>' : '') +
          '</span>' +
          '<span class="search-result-sub">' + highlight(item.sub, query) + '</span>' +
        '</span>' +
        '<span class="search-result-arrow">' + ICON_ARROW + '</span>' +
      '</button>';
    }).join('');
  }

  function setActive(i) {
    var items = resultBox.querySelectorAll('.search-result');
    active = i;
    for (var k = 0; k < items.length; k++) {
      items[k].classList.toggle('is-active', k === i);
    }
    if (items[i] && items[i].scrollIntoView) {
      try { items[i].scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }

  function openSearch() {
    var nav = document.getElementById('mainNav');
    if (nav && nav.classList.contains('open')) {
      var mb = document.getElementById('menuBtn');
      if (mb) mb.click();
    }
    overlay.classList.add('open');
    searchBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    input.value = '';
    render('');
    window.setTimeout(function () {
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    }, 140);
  }

  function closeSearch() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    searchBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    try { searchBtn.focus({ preventScroll: true }); } catch (e) {}
  }

  function goTo(item) {
    if (!item) return;
    closeSearch();
    var targetEl = document.querySelector(item.target);
    if (targetEl) {
      var header = document.getElementById('siteHeader');
      var off = (header ? header.getBoundingClientRect().height : 64) + 10;
      var y = item.target === '#home'
        ? 0
        : targetEl.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - off;
      y = Math.max(0, y);
      try { window.scrollTo({ top: y, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, y); }
    }
    if (item.clickTarget) {
      window.setTimeout(function () {
        var trig = document.querySelector(item.clickTarget);
        if (trig) trig.click();
      }, 520);
    }
  }

  searchBtn.addEventListener('click', function () {
    if (overlay.classList.contains('open')) closeSearch();
    else openSearch();
  });
  closeBtn.addEventListener('click', closeSearch);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeSearch();
  });
  clearBtn.addEventListener('click', function () {
    input.value = '';
    render('');
    try { input.focus({ preventScroll: true }); } catch (e) {}
  });
  input.addEventListener('input', function () { render(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') { closeSearch(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      if (!current.length) return;
      var next;
      if (e.key === 'ArrowDown') next = active < current.length - 1 ? active + 1 : 0;
      else next = active > 0 ? active - 1 : current.length - 1;
      setActive(next);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (!current.length) return;
      goTo(current[active >= 0 ? active : 0]);
    }
  });
  resultBox.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.search-result') : null;
    if (!btn) return;
    var i = parseInt(btn.getAttribute('data-i'), 10);
    if (current[i]) goTo(current[i]);
  });
  hot.addEventListener('click', function (e) {
    var chip = e.target.closest ? e.target.closest('.search-chip') : null;
    if (!chip) return;
    var q = chip.getAttribute('data-q') || chip.textContent;
    input.value = q;
    render(q);
    try { input.focus({ preventScroll: true }); } catch (err) {}
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && overlay.classList.contains('open')) closeSearch();
  });
})();

/* ============ 导航锚点：统一平滑跳转（修正 sticky 首屏导致「首页」无法回到顶部） ============ */
(function () {
  function headerOffset() {
    var header = document.getElementById('siteHeader');
    return (header ? header.getBoundingClientRect().height : 64) + 12;
  }
  function scrollToHash(hash, instant) {
    var id = String(hash || '').replace(/^#/, '');
    var el = id && id !== 'home' ? document.getElementById(id) : null;
    var y = 0;
    if (el) {
      y = el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerOffset();
    }
    y = Math.max(0, Math.round(y));
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant || reduce) { window.scrollTo(0, y); return; }
    try { window.scrollTo({ top: y, behavior: 'smooth' }); }
    catch (e) { window.scrollTo(0, y); }
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href === '#') return;
    e.preventDefault();
    scrollToHash(href, false);
    try {
      if (window.history && history.pushState) window.history.pushState(null, '', href);
      else window.location.hash = href;
    } catch (err) { /* 忽略地址栏更新失败，不影响滚动 */ }
  });
  // 直接带 # 打开页面时，同样按“避开固定顶栏”的规则定位
  if (window.location.hash) {
    window.setTimeout(function () { scrollToHash(window.location.hash, true); }, 80);
  }
})();

/* ============ 校园 3D 地图弹层（内嵌 assets/map/3d-campus.html） ============ */
(function () {
  var btn = document.getElementById('mapBtn');
  var overlay = document.getElementById('mapOverlay');
  var closeBtn = document.getElementById('mapClose');
  var frame = document.getElementById('mapFrame');
  if (!btn || !overlay || !closeBtn) return;

  function openMap() {
    var search = document.getElementById('searchOverlay');
    if (search && search.classList.contains('open')) {
      var sc = document.getElementById('searchClose');
      if (sc) sc.click();
    }
    // 3D 地图体积较大，首次点击时才加载；之后保留在弹层内，关闭再开无需重新下载
    if (frame && !frame.getAttribute('src')) {
      frame.setAttribute('src', frame.getAttribute('data-src') || 'assets/map/3d-campus.html');
    }
    overlay.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMap() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    try { btn.focus({ preventScroll: true }); } catch (e) {}
  }

  btn.addEventListener('click', function (e) { e.preventDefault(); openMap(); });
  closeBtn.addEventListener('click', closeMap);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeMap(); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && overlay.classList.contains('open')) closeMap();
  });
  // 焦点在地图 iframe 内时，Esc 由地图页通过 postMessage 通知主站关闭弹层
  window.addEventListener('message', function (e) {
    if (!frame || e.source !== frame.contentWindow) return;
    if (e.data && e.data.type === 'cszy-map-close') closeMap();
  });
})();

/* ============ 画廊竖图模糊底图按需加载 ============ */
/* 竖向图片两侧的模糊底图不参与首屏加载：等轮播块接近视口时再设置；
   手机端直接复用已下载的轻量图，避免为底图重复下载原图 */
(function () {
  var blurs = Array.prototype.slice.call(document.querySelectorAll('.book-blur[data-bg]'));
  if (!blurs.length) return;
  var mq = window.matchMedia ? window.matchMedia('(max-width: 820px)') : null;
  function load(el) {
    if (el.getAttribute('data-bg-loaded')) return;
    var url = (mq && mq.matches && el.getAttribute('data-bg-m')) || el.getAttribute('data-bg');
    if (!url) return;
    el.style.backgroundImage = 'url("' + url + '")';
    el.setAttribute('data-bg-loaded', '1');
  }
  if (!('IntersectionObserver' in window)) {
    blurs.forEach(load);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        load(en.target);
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '500px 0px' });
  blurs.forEach(function (el) { io.observe(el); });
})();

/* ============ 青春励志语录 · 逐字动态展示 ============ */
/* 位于「长工人的一天」与页脚校训之间：
   - 自动逐字打出当前语录，停顿后淡出切换下一条；可点圆点或左右箭头手动切换；
   - 只在区块接近/位于视口且页面未隐藏时运行，离屏/切后台立即停表，避免拖慢手机滚动；
   - 系统开启“减弱动态效果”时不自动轮播、不闪光标，直接显示整句，仍可手动切换。 */
(function () {
  var band = document.getElementById('mottoBand');
  if (!band) return;
  var stage = document.getElementById('mottoStage');
  var typed = document.getElementById('mottoTyped');
  var fromEl = document.getElementById('mottoFrom');
  var sr = document.getElementById('mottoSr');
  var countEl = document.getElementById('mottoCount');
  var dotsEl = document.getElementById('mottoDots');
  var btnPrev = document.getElementById('mottoPrev');
  var btnNext = document.getElementById('mottoNext');
  if (!stage || !typed || !fromEl || !sr || !dotsEl) return;

  var QUOTES = [
    { t: '道虽迩，不行不至；事虽小，不为不成。', f: '《荀子·修身》' },
    { t: '少年辛苦终身事，莫向光阴惰寸功。', f: '杜荀鹤《题弟侄书堂》' },
    { t: '不驰于空想，不骛于虚声。', f: '李大钊' },
    { t: '追风赶月莫停留，平芜尽处是春山。', f: '致正在赶路的你' },
    { t: '星光不问赶路人，时光不负有心人。', f: '致每一个认真生活的你' },
    { t: '知不足而奋进，望远山而前行。', f: '致正在成长的你' },
    { t: '少年应有鸿鹄志，当骑骏马踏平川。', f: '致意气风发的你' },
    { t: '那些看似不起波澜的日复一日，终会在某一天让你看到坚持的意义。', f: '致正在坚持的你' },
    { t: '愿你合上笔盖的那一刻，有战士收刀入鞘的骄傲。', f: '致每一次全力以赴的你' },
    { t: '读书不觉已春深，一寸光阴一寸金。', f: '王贞白《白鹿洞二首》' }
  ];
  var TYPE_MS = 58;
  var HOLD_MS = 3400;
  var FADE_MS = 380;
  var PUNCT_MS = 130;
  var PUNCT = '，。；、！？';
  var idx = 0;
  var pos = 0;
  var state = 'idle';
  var timer = null;
  var inView = false;
  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function current() { return QUOTES[idx]; }
  function clearTimer() { if (timer) { clearTimeout(timer); timer = null; } }
  function toChars(text) { return Array.from ? Array.from(text) : text.split(''); }
  function canRun() { return inView && !document.hidden; }

  var dots = [];
  QUOTES.forEach(function (q, i) {
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'motto-dot';
    d.setAttribute('aria-label', '第 ' + (i + 1) + ' 条励志语录：' + q.t);
    d.addEventListener('click', function () { startQuote(i, true); });
    dotsEl.appendChild(d);
    dots.push(d);
  });

  function paintMeta() {
    if (countEl) countEl.textContent = pad2(idx + 1) + ' / ' + pad2(QUOTES.length);
    dots.forEach(function (d, i) {
      var on = i === idx;
      d.classList.toggle('is-active', on);
      if (on) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    var q = current();
    sr.textContent = '第 ' + (idx + 1) + ' 条励志语录：' + q.t + ' —— ' + q.f;
  }

  function scheduleHold() {
    clearTimer();
    if (reduce) return;
    timer = setTimeout(function () {
      if (!canRun()) return;
      leave();
    }, HOLD_MS);
  }

  function complete() {
    state = 'hold';
    var q = current();
    typed.textContent = q.t;
    fromEl.textContent = '—— ' + q.f;
    fromEl.classList.add('is-on');
    scheduleHold();
  }

  function typeNext() {
    if (state !== 'typing' || !canRun()) return;
    var cs = toChars(current().t);
    if (pos >= cs.length) { complete(); return; }
    var ch = cs[pos];
    typed.textContent += ch;
    pos++;
    var delay = TYPE_MS + (pos % 4 === 0 ? 30 : 0) + (PUNCT.indexOf(ch) !== -1 ? PUNCT_MS : 0);
    clearTimer();
    timer = setTimeout(typeNext, delay);
  }

  function leave() {
    clearTimer();
    state = 'leave';
    stage.classList.add('is-leaving');
    timer = setTimeout(function () {
      stage.classList.remove('is-leaving');
      startQuote(idx + 1, false);
    }, FADE_MS);
  }

  // instant = true 时直接显示整句（手动切换、减弱动态效果、恢复可见时使用）
  function startQuote(i, instant) {
    clearTimer();
    idx = ((i % QUOTES.length) + QUOTES.length) % QUOTES.length;
    pos = 0;
    stage.classList.remove('is-leaving');
    paintMeta();
    var q = current();
    if (reduce || instant) {
      typed.textContent = q.t;
      fromEl.textContent = '—— ' + q.f;
      fromEl.classList.add('is-on');
      state = 'hold';
      scheduleHold();
      return;
    }
    typed.textContent = '';
    fromEl.textContent = '';
    fromEl.classList.remove('is-on');
    state = 'typing';
    typeNext();
  }

  function resume() {
    if (!canRun()) return;
    if (state === 'idle') { startQuote(0, false); return; }
    if (reduce) return;
    if (state === 'typing') typeNext();
    else if (state === 'hold') scheduleHold();
    else if (state === 'leave') startQuote(idx + 1, true);
  }

  if (btnPrev) btnPrev.addEventListener('click', function () { startQuote(idx - 1, true); });
  if (btnNext) btnNext.addEventListener('click', function () { startQuote(idx + 1, true); });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearTimer();
    else if (inView) resume();
  });

  try {
    var rmq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (rmq) {
      var onRmq = function () {
        reduce = !!rmq.matches;
        if (reduce) { clearTimer(); startQuote(idx, true); }
        else { resume(); }
      };
      if (rmq.addEventListener) rmq.addEventListener('change', onRmq);
      else if (rmq.addListener) rmq.addListener(onRmq);
    }
  } catch (e) {}

  if ('IntersectionObserver' in window) {
    band.classList.add('will-reveal', 'is-offscreen');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var vis = en.isIntersecting;
        if (vis) band.classList.add('is-in');
        if (vis === inView) return;
        inView = vis;
        band.classList.toggle('is-offscreen', !vis);
        if (vis) resume(); else clearTimer();
      });
    }, { threshold: 0.12, rootMargin: '40px 0px' });
    io.observe(band);
    // 初始保持 HTML 里的第一句完整文本；首次进入视口时再从头逐字打出
  } else {
    inView = true;
    startQuote(0, false);
  }
})();

/* ============ 校园评语：弹层、提交与 25 条精选评语 ============ */
/* 入口在右下角音乐键上方：
   - 弹层展示「最新评语」（访客通过 /api/comments 提交，Netlify Blobs / 本地 serve.py 模拟保存）
     与 25 条「精选评语」（内置寄语，离线直接打开本地 HTML 也能看到）；
   - 提交走 POST /api/comments，前端只负责校验与展示，服务端另有长度/频率/链接校验；
   - 所有评语都用 textContent 渲染，不解析 HTML，避免注入。 */
(function () {
  var btn = document.getElementById('commentBtn');
  var overlay = document.getElementById('commentOverlay');
  var closeBtn = document.getElementById('commentClose');
  var form = document.getElementById('commentForm');
  var nameInput = document.getElementById('commentName');
  var textInput = document.getElementById('commentText');
  var countEl = document.getElementById('commentCount');
  var statusEl = document.getElementById('commentStatus');
  var submitBtn = document.getElementById('commentSubmit');
  var listNew = document.getElementById('commentListNew');
  var listPick = document.getElementById('commentListPick');
  var newCount = document.getElementById('commentNewCount');
  var offlineEl = document.getElementById('commentOffline');
  if (!btn || !overlay || !closeBtn || !form || !nameInput || !textInput || !listNew || !listPick) return;

  var API = (window.CAMPUS_COMMENT_ENDPOINT || '/api/comments') + '';
  var STORE = 'cszy_comments_v1';
  var MAX_TEXT = 200;

  var FEATURED = [
    { name: '软工·小林', text: '从校门走到云湖，一路都是青春的样子；图书馆的灯亮到很晚，学习氛围真的很好。' },
    { name: '2025级新生', text: '来长工的第一年，最喜欢傍晚的田径场，跑步的人很多，晚风也很温柔。' },
    { name: '家长王女士', text: '学校环境干净整洁，老师认真负责，孩子在这里读书我们很放心。' },
    { name: '机电小周', text: '实训车间的设备很齐全，动手操作的机会特别多，课本上的知识真的能用起来。' },
    { name: '计科阿泽', text: '在实验室里敲代码、调设备，和同学一起钻研的每个夜晚都变成了成长。' },
    { name: '数媒小鹿', text: '艺术与设计学院的课很有意思，校园里到处都能找到创作的灵感。' },
    { name: '经管小陈', text: '老师会带着我们分析真实案例，课堂不只是听讲，更多是讨论和动手实践。' },
    { name: '网安小吴', text: '网安学院的学习节奏很充实，大家一起打比赛、做项目，氛围特别有冲劲。' },
    { name: '电商小唐', text: '食堂饭菜选择多、价格实在，下课后和室友一起干饭是最开心的时刻。' },
    { name: '图书馆常客', text: '图书馆安静又明亮，靠窗的位置能看到云湖，一坐就是一下午。' },
    { name: '跑步爱好者', text: '运动场和体育馆条件都很好，晚上跑步、打球的人很多，校园特别有活力。' },
    { name: '学长阿凯', text: '从清晨的早八到夜晚的校园跑，长工人的一天很充实，也很有力量。' },
    { name: '新生家长李先生', text: '学校立足长沙、面向产业，应用型专业很实在，孩子将来就业更有底气。' },
    { name: '机器人社团', text: '机器人实训室的设备很新，社团活动也丰富，大家因为热爱聚在一起。' },
    { name: '寝室长小何', text: '宿舍采光很好，室友相处融洽，住在这里很有家的感觉。' },
    { name: '2024级同学', text: '老师讲课认真，课后答疑也很有耐心，遇到问题总有人愿意帮你。' },
    { name: '校园摄影师', text: '春天的花、夏天的云湖、秋天的晚霞、冬天的灯火，长工的四季怎么拍都好看。' },
    { name: '退伍复学老陈', text: '学校学风朴实，大家都踏踏实实做事，这种氛围会推着你一起往前走。' },
    { name: '工科生阿杰', text: '学校和企业、园区联系紧密，实习实践的机会不少，能早点接触真实的产业一线。' },
    { name: '学姐阿雅', text: '竞赛、社团、志愿服务的机会很多，只要愿意尝试，总能找到属于自己的舞台。' },
    { name: '走读生小许', text: '学校在望城，交通方便，周边生活配套也齐全，在这里读书很安心。' },
    { name: '外地考生小杨', text: '长沙是一座很有活力的城市，学校的新工科特色和这座城市的气质很搭。' },
    { name: '电气小赵', text: '62 个实验室实训室、35 个校外实习基地，实践机会真的很多，动手能力提升很快。' },
    { name: '准毕业生小周', text: '四年下来，最大的收获是做事踏实，遇到问题愿意先动手去解决。' },
    { name: '匿名同学', text: '愿长工越来越好，愿每一位长工人都能在自己的跑道上闪闪发光。' }
  ];

  var userItems = [];
  var busy = false;
  var loadSeq = 0;

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function avatarChar(name) {
    try { return Array.from(String(name || '匿').replace(/\s+/g, ''))[0] || '匿'; } catch (e) { return '匿'; }
  }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var diff = (Date.now() - d.getTime()) / 1000;
    if (diff >= 0 && diff < 60) return '刚刚';
    if (diff >= 0 && diff < 3600) return Math.max(1, Math.floor(diff / 60)) + ' 分钟前';
    return pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function buildItem(item, isNew) {
    var li = document.createElement('li');
    li.className = 'comment-item' + (isNew ? ' is-new' : '');
    var av = document.createElement('span');
    av.className = 'comment-avatar';
    av.setAttribute('aria-hidden', 'true');
    av.textContent = avatarChar(item.name);
    var main = document.createElement('div');
    main.className = 'comment-main';
    var meta = document.createElement('div');
    meta.className = 'comment-meta';
    var nm = document.createElement('span');
    nm.className = 'comment-name';
    nm.textContent = item.name || '匿名同学';
    meta.appendChild(nm);
    if (item.at) {
      var tm = document.createElement('time');
      tm.className = 'comment-time';
      tm.dateTime = item.at;
      tm.textContent = fmtTime(item.at);
      meta.appendChild(tm);
    }
    var p = document.createElement('p');
    p.className = 'comment-text';
    p.textContent = item.text || '';
    main.appendChild(meta);
    main.appendChild(p);
    li.appendChild(av);
    li.appendChild(main);
    return li;
  }
  function renderFeatured() {
    var frag = document.createDocumentFragment();
    FEATURED.forEach(function (q) { frag.appendChild(buildItem(q, false)); });
    listPick.textContent = '';
    listPick.appendChild(frag);
  }
  function renderNew() {
    while (listNew.firstChild) listNew.removeChild(listNew.firstChild);
    if (!userItems.length) {
      var empty = document.createElement('li');
      empty.className = 'comment-empty';
      empty.textContent = '还没有新留言，来写第一条吧。';
      listNew.appendChild(empty);
    } else {
      var frag = document.createDocumentFragment();
      userItems.slice(0, 30).forEach(function (it) {
        frag.appendChild(buildItem(it, !!it.__new));
        try { delete it.__new; } catch (e) { it.__new = false; }
      });
      listNew.appendChild(frag);
    }
    if (newCount) newCount.textContent = userItems.length ? '共 ' + userItems.length + ' 条' : '';
  }
  function readCache() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (o && Array.isArray(o.items)) {
        return o.items.filter(function (it) { return it && typeof it.text === 'string'; }).slice(0, 30);
      }
    } catch (e) {}
    return [];
  }
  function writeCache(items) {
    try { localStorage.setItem(STORE, JSON.stringify({ items: items.slice(0, 30) })); } catch (e) {}
  }
  function setStatus(text, kind) {
    statusEl.textContent = text || '';
    statusEl.classList.remove('is-ok', 'is-err');
    if (kind === 'ok') statusEl.classList.add('is-ok');
    if (kind === 'err') statusEl.classList.add('is-err');
  }
  function updateCount() {
    var len = Array.from(textInput.value || '').length;
    countEl.textContent = len + ' / ' + MAX_TEXT;
  }

  function request(method, body, cb) {
    var done = false;
    function finish(err, data) {
      if (done) return;
      done = true;
      cb(err, data);
    }
    var ctrl = null;
    var to = null;
    try { if (window.AbortController) ctrl = new AbortController(); } catch (e) {}
    try {
      if (ctrl) to = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 12000);
    } catch (e) {}
    var opts = {
      method: method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Accept': 'application/json' }
    };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    if (ctrl) opts.signal = ctrl.signal;
    try {
      fetch(API, opts).then(function (res) {
        return res.text().then(function (txt) {
          var data = null;
          try { data = txt ? JSON.parse(txt) : null; } catch (e) {}
          return { res: res, data: data };
        });
      }).then(function (r) {
        if (to) clearTimeout(to);
        var d = r.data || {};
        if (!r.res.ok || !d.ok) {
          var msg = d.message || (r.res.status === 429 ? '发送太快了，请稍后再试' : '操作失败，请稍后重试');
          var err = new Error(msg);
          err.status = r.res.status;
          err.code = d.error;
          finish(err, d);
          return;
        }
        finish(null, d);
      }).catch(function (err) {
        if (to) clearTimeout(to);
        finish(err || new Error('网络连接失败'));
      });
    } catch (e) {
      if (to) clearTimeout(to);
      finish(e);
    }
  }

  function loadComments() {
    var seq = ++loadSeq;
    request('GET', null, function (err, data) {
      if (seq !== loadSeq) return;
      if (err || !data || !Array.isArray(data.items)) {
        if (offlineEl && !userItems.length) offlineEl.hidden = false;
        return;
      }
      if (offlineEl) offlineEl.hidden = true;
      userItems = data.items.filter(function (it) { return it && typeof it.text === 'string'; });
      renderNew();
      writeCache(userItems);
    });
  }

  function openComments() {
    var search = document.getElementById('searchOverlay');
    if (search && search.classList.contains('open')) {
      var sc = document.getElementById('searchClose');
      if (sc) sc.click();
    }
    var map = document.getElementById('mapOverlay');
    if (map && map.classList.contains('open')) {
      var mc = document.getElementById('mapClose');
      if (mc) mc.click();
    }
    overlay.classList.add('open');
    btn.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    userItems = readCache();
    renderNew();
    loadComments();
    var desktop = true;
    try { desktop = !window.matchMedia || window.matchMedia('(min-width: 641px)').matches; } catch (e) {}
    if (desktop) {
      setTimeout(function () {
        try { textInput.focus({ preventScroll: true }); } catch (e) {}
      }, 260);
    }
  }
  function closeComments() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    btn.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    try { btn.focus({ preventScroll: true }); } catch (e) {}
  }

  renderFeatured();
  updateCount();

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    if (overlay.classList.contains('open')) closeComments();
    else openComments();
  });
  closeBtn.addEventListener('click', closeComments);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeComments(); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && overlay.classList.contains('open')) closeComments();
  });
  textInput.addEventListener('input', updateCount);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var text = (textInput.value || '').replace(/\s+/g, ' ').trim();
    var name = (nameInput.value || '').replace(/\s+/g, ' ').trim();
    if (!text) {
      setStatus('请先写下你的评语', 'err');
      try { textInput.focus(); } catch (err) {}
      return;
    }
    if (Array.from(text).length > MAX_TEXT) {
      setStatus('评语请控制在 200 字以内', 'err');
      return;
    }
    if (/https?:\/\/|www\./i.test(text)) {
      setStatus('评语中请不要包含网址链接', 'err');
      return;
    }
    busy = true;
    submitBtn.disabled = true;
    setStatus('正在发送…', '');
    request('POST', { name: name.slice(0, 12), text: text }, function (err, data) {
      busy = false;
      submitBtn.disabled = false;
      if (err) {
        setStatus(err.message || '发送失败，请检查网络后重试', 'err');
        if (err.code === 'empty' || err.code === 'too_long' || err.code === 'no_links') {
          try { textInput.focus(); } catch (e2) {}
        }
        return;
      }
      if (offlineEl) offlineEl.hidden = true;
      var items = Array.isArray(data.items) ? data.items : (data.item ? [data.item].concat(userItems) : userItems);
      userItems = items.filter(function (it) { return it && typeof it.text === 'string'; });
      if (userItems.length) userItems[0].__new = true;
      renderNew();
      writeCache(userItems);
      textInput.value = '';
      updateCount();
      setStatus('已发表，谢谢你的评语！', 'ok');
      try { listNew.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e3) {}
    });
  });
})();
