/* =========================================================
   小夏的小宇宙 · 交互逻辑
   原生 JavaScript，无依赖；无声音、无音频功能
   ========================================================= */
(function () {
  'use strict';

  function $(id) {
    return document.getElementById(id);
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  /* ---------------------------------------------------------
     1. 留言便签墙（公开：GitHub Issues 持久化，所有人可看）
        - 读取：优先 GitHub Issues 公开 API（未登录可读，可即时看到新留言）；
          同时读取同源 guestbook.json（GitHub Actions 在 Issue 变化时自动生成），
          API 限流或失败时自动回退到它，保证访客不受 GitHub API 限流影响
        - 只取标题以「[留言] 」开头的 open issue
        - 发布：打开 GitHub 新建 Issue 页面（预填标题/正文/颜色标记），提交后稍等即可公开显示
        - 发帖需要登录 GitHub；查看留言不需要登录
     --------------------------------------------------------- */
  var GB_LENGTH = 80;
  var GB_MAX = 100;
  var COLORS = ['lav', 'butter', 'peach'];
  var GB_REPO = 'cny919191/xiaoxia';
  var GB_PREFIX = '[留言] ';
  var GB_DATA_URL = 'guestbook.json';
  var GB_ISSUES_API = 'https://api.github.com/repos/' + GB_REPO + '/issues?state=open&per_page=100&sort=created&direction=desc';
  var GB_NEW_ISSUE = 'https://github.com/' + GB_REPO + '/issues/new';
  var DEFAULT_HINT = '最多 80 字 · 公开留言保存在 GitHub Issues · 所有人可见';

  var gbForm = $('guestForm');
  var gbInput = $('guestInput');
  var gbNotesEl = $('gbNotes');
  var gbEmpty = $('gbEmpty');
  var gbHint = $('gbHint');
  var gbRefresh = $('gbRefresh');
  var gbNotes = [];
  var gbLoading = false;
  var gbLoadError = '';
  var gbRequestSeq = 0;
  var hintTimer = 0;

  function setHint(message, warn, hold) {
    if (!gbHint) {
      return;
    }
    window.clearTimeout(hintTimer);
    gbHint.textContent = message;
    gbHint.classList.toggle('is-warn', Boolean(warn));
    if (!hold) {
      hintTimer = window.setTimeout(function () {
        gbHint.textContent = DEFAULT_HINT;
        gbHint.classList.remove('is-warn');
      }, 4200);
    }
  }

  function formatStamp(value) {
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) {
      return '刚刚';
    }
    var now = new Date();
    if (d.getFullYear() !== now.getFullYear()) {
      return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
    }
    return pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function parseIssueBody(body) {
    var raw = String(body || '');
    var colorMatch = raw.match(/xiaoxia-guestbook:\s*color=([a-z]+)/i);
    var color = colorMatch && COLORS.indexOf(colorMatch[1].toLowerCase()) >= 0 ? colorMatch[1].toLowerCase() : 'lav';
    var text = raw.replace(/<!--[\s\S]*?-->/g, '').replace(/\r/g, '').trim();
    if (text.length > GB_LENGTH * 4) {
      text = text.slice(0, GB_LENGTH * 4) + '…';
    }
    return { color: color, text: text };
  }

  function buildPublicNote(issue) {
    var parsed = parseIssueBody(issue.body);
    var fallback = String(issue.title || '').replace(GB_PREFIX, '');
    var card = document.createElement('article');
    card.className = 'gb-note note-' + parsed.color + ' gb-public-note';
    card.dataset.issueNumber = String(issue.number);

    var text = document.createElement('p');
    text.textContent = parsed.text || fallback;
    card.appendChild(text);

    var footer = document.createElement('footer');
    var meta = document.createElement('span');
    var login = issue.user && issue.user.login ? '@' + issue.user.login : '访客';
    meta.textContent = login + ' · ' + formatStamp(issue.created_at);
    footer.appendChild(meta);

    var link = document.createElement('a');
    link.className = 'gb-issue-link';
    link.href = issue.html_url || ('https://github.com/' + GB_REPO + '/issues/' + issue.number);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'GitHub ↗';
    link.title = '在 GitHub 查看这条公开留言';
    footer.appendChild(link);

    card.appendChild(footer);
    return card;
  }

  function renderNotes() {
    if (!gbNotesEl) {
      return;
    }
    gbNotesEl.textContent = '';
    gbNotes.forEach(function (issue) {
      gbNotesEl.appendChild(buildPublicNote(issue));
    });
    if (gbEmpty) {
      gbEmpty.hidden = gbNotes.length > 0;
    }
  }

  function requestPublicNotes(url, options, timeoutMs) {
    var opts = options || {};
    var timer = 0;
    if (typeof window.AbortController === 'function') {
      var controller = new window.AbortController();
      opts.signal = controller.signal;
      timer = window.setTimeout(function () {
        controller.abort();
      }, timeoutMs || 8000);
    }
    return window.fetch(url, opts).then(function (response) {
      window.clearTimeout(timer);
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      return response.json();
    }).then(function (data) {
      var list = Array.isArray(data) ? data : [];
      return list.filter(function (issue) {
        return issue && typeof issue.title === 'string' && issue.title.indexOf(GB_PREFIX) === 0 && !issue.pull_request;
      }).slice(0, GB_MAX);
    }, function (err) {
      window.clearTimeout(timer);
      throw err;
    });
  }

  function loadPublicNotes(showLoading) {
    if (gbLoading || typeof window.fetch !== 'function') {
      return;
    }
    if (window.location && window.location.protocol === 'file:') {
      gbLoadError = 'file-protocol';
      setHint('公开留言请通过 http(s) 页面查看（本地预览请用 http://127.0.0.1:8766）。', true, true);
      return;
    }
    gbLoading = true;
    gbLoadError = '';
    var seq = ++gbRequestSeq;
    if (gbRefresh) {
      gbRefresh.disabled = true;
      gbRefresh.textContent = '刷新中…';
    }
    if (showLoading) {
      setHint('正在加载公开留言…', false, true);
    }

    var staticApplied = false;
    var apiApplied = false;
    var staticFailed = false;
    var apiFailed = false;
    var errors = [];

    function applyList(list) {
      gbNotes = list;
      renderNotes();
    }

    function settleHint() {
      if (seq !== gbRequestSeq) {
        return;
      }
      if (staticApplied || apiApplied) {
        gbLoadError = '';
        if (showLoading) {
          setHint('公开留言已刷新（当前 ' + gbNotes.length + ' 条）', false);
        } else if (!gbNotes.length) {
          setHint(DEFAULT_HINT, false, true);
        }
        return;
      }
      if (staticFailed && apiFailed) {
        gbLoadError = errors.join(' / ') || '网络错误';
        setHint('公开留言加载失败（' + gbLoadError + '），点「刷新公开留言」重试。', true, true);
      }
    }

    var staticPromise = requestPublicNotes(GB_DATA_URL + '?t=' + Date.now(), { cache: 'no-store' }, 8000).then(function (list) {
      if (seq !== gbRequestSeq || apiApplied) {
        return;
      }
      staticApplied = true;
      applyList(list);
      settleHint();
    }, function (err) {
      staticFailed = true;
      errors.push('guestbook.json ' + (err && err.message ? err.message : '网络错误'));
    });

    var apiPromise = requestPublicNotes(GB_ISSUES_API + '&_=' + Date.now(), {
      cache: 'no-store',
      headers: { 'Accept': 'application/vnd.github+json' }
    }, 8000).then(function (list) {
      if (seq !== gbRequestSeq) {
        return;
      }
      apiApplied = true;
      applyList(list);
      settleHint();
    }, function (err) {
      apiFailed = true;
      errors.push('GitHub API ' + (err && err.message ? err.message : '网络错误'));
    });

    Promise.all([staticPromise, apiPromise]).then(function () {
      if (seq !== gbRequestSeq) {
        return;
      }
      settleHint();
      gbLoading = false;
      if (gbRefresh) {
        gbRefresh.disabled = false;
        gbRefresh.textContent = '↻ 刷新公开留言';
      }
    });
  }

  function handleGuestSubmit(event) {
    event.preventDefault();
    var raw = gbInput.value.replace(/\s+/g, ' ').trim();
    var chars = Array.from(raw);
    if (!chars.length) {
      gbForm.classList.remove('is-shaking');
      void gbForm.offsetWidth;
      gbForm.classList.add('is-shaking');
      window.setTimeout(function () {
        gbForm.classList.remove('is-shaking');
      }, 360);
      setHint('先写点什么，再贴上去吧～', true, true);
      gbInput.focus();
      return;
    }
    if (chars.length > GB_LENGTH) {
      setHint('最多 ' + GB_LENGTH + ' 个字，请精简一下再发布～', true, true);
      gbInput.focus();
      return;
    }
    var text = chars.join('');
    var checked = document.querySelector('input[name="noteColor"]:checked');
    var color = checked && COLORS.indexOf(checked.value) >= 0 ? checked.value : 'lav';
    var title = GB_PREFIX + chars.slice(0, 30).join('') + (chars.length > 30 ? '…' : '');
    var body = text + '\n\n<!-- xiaoxia-guestbook: color=' + color + ' -->';
    var url = GB_NEW_ISSUE + '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
    var opened = null;
    try {
      opened = window.open(url, '_blank');
    } catch (err) {
      opened = null;
    }
    if (opened) {
      try {
        opened.opener = null;
      } catch (err) {
        /* 忽略 */
      }
    }
    if (!opened) {
      setHint('发布页没有打开（可能被浏览器拦截）。请允许本站弹窗，或在新标签页打开 GitHub 发布留言。', true, true);
      gbInput.focus();
      return;
    }
    gbInput.value = '';
    setHint('已打开 GitHub 发布页：登录并提交 Issue 后，等约 1 分钟同步，回到这里点「刷新公开留言」即可看到。', false, true);
    gbInput.focus();
  }

  if (gbForm) {
    gbForm.addEventListener('submit', handleGuestSubmit);
  }
  if (gbRefresh) {
    gbRefresh.addEventListener('click', function () {
      loadPublicNotes(true);
    });
  }
  setHint(DEFAULT_HINT, false, true);
  renderNotes();
  loadPublicNotes(false);

  /* ---------------------------------------------------------
     2. 吸顶导航高亮 + 回到顶部按钮
     --------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[data-nav]'));
  var sections = ['about', 'favorites', 'photos', 'guestbook', 'findme'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);
  var toTop = $('toTop');
  var scrollTicking = false;

  function updateScrollUI() {
    if (toTop) {
      toTop.classList.toggle('is-visible', window.scrollY > 520);
    }

    var current = '';
    var probe = window.scrollY + 150;
    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (probe >= top) {
        current = section.id;
      }
    });
    if (window.scrollY > 100 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = 'findme';
    }

    navLinks.forEach(function (link) {
      var on = link.dataset.nav === current;
      link.classList.toggle('is-active', on);
      if (on) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (scrollTicking) {
      return;
    }
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  window.addEventListener('load', requestScrollUpdate);
  updateScrollUI();

  /* ---------------------------------------------------------
     3. 可编辑文案：从 content.json 读取并覆盖到页面
        （读取失败或 file:// 打开时保留 HTML 里的默认文案）
     --------------------------------------------------------- */
  function asText(value, fallback) {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
  }

  function asList(value) {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.map(function (item) {
      return typeof item === 'string' ? item.trim() : '';
    }).filter(Boolean);
  }

  function setAllText(key, value) {
    if (typeof value !== 'string' || !value.trim()) {
      return;
    }
    var nodes = document.querySelectorAll('[data-text="' + key + '"]');
    Array.prototype.forEach.call(nodes, function (node) {
      node.textContent = value.trim();
    });
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (text !== undefined) {
      el.textContent = text;
    }
    return el;
  }

  /* 顶部滑动字幕：用不间断空格收尾（普通空格在行尾会被浏览器吞掉，
     导致两份字幕首尾粘在一起），并按容器宽度自动重复铺满，短字幕也不会露白或跳变。 */
  var TICKER_GAP = '\u00A0\u00A0';
  var TICKER_SPEED = 22;
  var tickerLineText = '';
  var tickerRaf = 0;

  function layoutTicker() {
    var track = document.querySelector('.ticker-track');
    if (!track || !tickerLineText) {
      return;
    }
    var spans = track.querySelectorAll('span');
    if (spans.length < 2) {
      return;
    }
    var box = track.parentElement;
    spans[0].textContent = tickerLineText;
    spans[1].textContent = '';
    var unit = spans[0].getBoundingClientRect().width;
    if (!unit || unit <= 0) {
      spans[0].textContent = tickerLineText;
      spans[1].textContent = tickerLineText;
      return;
    }
    var space = box ? box.clientWidth : 0;
    var repeat = Math.max(1, Math.ceil(space / unit) + 1);
    var filled = '';
    for (var i = 0; i < repeat; i += 1) {
      filled += tickerLineText;
    }
    spans[0].textContent = filled;
    spans[1].textContent = filled;
    var seconds = (unit * repeat) / TICKER_SPEED;
    track.style.animationDuration = Math.max(12, seconds).toFixed(2) + 's';
  }

  function requestTickerLayout() {
    if (tickerRaf) {
      return;
    }
    tickerRaf = window.requestAnimationFrame(function () {
      tickerRaf = 0;
      layoutTicker();
    });
  }

  function applyContent(data) {
    if (!data || typeof data !== 'object') {
      return;
    }

    if (data.meta && typeof data.meta === 'object') {
      var pageTitle = asText(data.meta.title, '');
      if (pageTitle) {
        document.title = pageTitle;
        var ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
          ogTitle.setAttribute('content', pageTitle);
        }
      }
      var pageDesc = asText(data.meta.description, '');
      if (pageDesc) {
        var metaDesc = document.querySelector('meta[name="description"]');
        var ogDesc = document.querySelector('meta[property="og:description"]');
        if (metaDesc) {
          metaDesc.setAttribute('content', pageDesc);
        }
        if (ogDesc) {
          ogDesc.setAttribute('content', pageDesc);
        }
      }
    }

    if (Array.isArray(data.ticker)) {
      var tickerItems = asList(data.ticker);
      if (tickerItems.length) {
        tickerLineText = tickerItems.join(' ') + TICKER_GAP;
        layoutTicker();
      }
    }

    if (data.hero && typeof data.hero === 'object') {
      setAllText('hero.eyebrow', data.hero.eyebrow);
      setAllText('hero.handle', data.hero.handle);
      setAllText('hero.handleNote', data.hero.handleNote);
      setAllText('hero.intro', data.hero.intro);

      var heroName = asText(data.hero.name, '');
      var heroTitle = $('heroTitle');
      if (heroName && heroTitle) {
        var before = asText(data.hero.titleBefore, '嗨，我是');
        heroTitle.textContent = '';
        heroTitle.appendChild(document.createTextNode(before));
        heroTitle.appendChild(document.createElement('br'));
        heroTitle.appendChild(makeEl('span', 'hero-name', heroName));
        var pop = makeEl('span', 'name-pop', '！');
        pop.setAttribute('aria-hidden', 'true');
        heroTitle.appendChild(pop);
      }

      var heroTags = asList(data.hero.tags);
      var heroTagsEl = $('heroTags');
      if (heroTags.length && heroTagsEl) {
        var heroTagClasses = ['tag-lav', 'tag-butter', 'tag-peach', 'tag-mint', 'tag-cream'];
        heroTagsEl.textContent = '';
        heroTags.forEach(function (text, index) {
          heroTagsEl.appendChild(makeEl('span', 'tag ' + heroTagClasses[index % heroTagClasses.length], text));
        });
      }
    }

    if (data.scrapbook && typeof data.scrapbook === 'object') {
      var scrapbookArt = document.querySelector('.scrapbook-art');
      var scrapbookSrc = asText(data.scrapbook.src, '');
      if (scrapbookArt && /^assets\/scrapbook-custom\.(?:webp|jpg)(?:\?v=[A-Za-z0-9._-]+)?$/.test(scrapbookSrc)) {
        scrapbookArt.src = scrapbookSrc;
      }
      var scrapbookAlt = asText(data.scrapbook.alt, '');
      if (scrapbookArt && scrapbookAlt) {
        scrapbookArt.alt = scrapbookAlt;
      }
      setAllText('scrapbook.kicker', data.scrapbook.kicker);
      setAllText('scrapbook.caption', data.scrapbook.caption);
    }

    if (data.about && typeof data.about === 'object') {
      setAllText('about.title', data.about.title);
      setAllText('about.sub', data.about.sub);
      setAllText('about.heading', data.about.heading);
      setAllText('about.signature', data.about.signature);
      setAllText('about.currentlyTitle', data.about.currentlyTitle);
      setAllText('about.chipsTitle', data.about.chipsTitle);
      setAllText('about.chipsFoot', data.about.chipsFoot);

      var paragraphs = asList(data.about.paragraphs);
      var paragraphsEl = $('aboutParagraphs');
      if (paragraphs.length && paragraphsEl) {
        paragraphsEl.textContent = '';
        paragraphs.forEach(function (text) {
          paragraphsEl.appendChild(makeEl('p', '', text));
        });
      }

      if (Array.isArray(data.about.facts)) {
        var facts = data.about.facts.filter(function (item) {
          return item && typeof item === 'object' && (typeof item.label === 'string' || typeof item.value === 'string');
        });
        var factsEl = $('aboutFacts');
        if (facts.length && factsEl) {
          factsEl.textContent = '';
          facts.forEach(function (item) {
            var row = document.createElement('div');
            row.appendChild(makeEl('dt', '', asText(item.label, '')));
            row.appendChild(makeEl('dd', '', asText(item.value, '')));
            factsEl.appendChild(row);
          });
        }
      }

      if (Array.isArray(data.about.currently)) {
        var currents = data.about.currently.filter(function (item) {
          return item && typeof item === 'object' && (typeof item.title === 'string' || typeof item.text === 'string');
        });
        var currentsEl = $('currentlyList');
        if (currents.length && currentsEl) {
          currentsEl.textContent = '';
          currents.forEach(function (item) {
            var li = document.createElement('li');
            var dot = makeEl('span', 'cur-dot', undefined);
            dot.setAttribute('aria-hidden', 'true');
            li.appendChild(dot);
            var wrap = document.createElement('div');
            wrap.appendChild(makeEl('strong', '', asText(item.title, '')));
            wrap.appendChild(makeEl('p', '', asText(item.text, '')));
            li.appendChild(wrap);
            currentsEl.appendChild(li);
          });
        }
      }

      var chips = asList(data.about.chips);
      var chipsEl = $('aboutChips');
      if (chips.length && chipsEl) {
        var chipClasses = ['chip-lav', 'chip-butter', 'chip-peach', 'chip-mint', 'chip-cream', 'chip-lav', 'chip-peach', 'chip-butter'];
        chipsEl.textContent = '';
        chips.forEach(function (text, index) {
          chipsEl.appendChild(makeEl('span', 'chip ' + chipClasses[index % chipClasses.length], text));
        });
      }
    }

    if (data.favorites && typeof data.favorites === 'object') {
      setAllText('favorites.title', data.favorites.title);
      setAllText('favorites.sub', data.favorites.sub);
      if (Array.isArray(data.favorites.cards)) {
        var cards = data.favorites.cards.filter(function (item) {
          return item && typeof item === 'object';
        });
        var favGrid = $('favGrid');
        if (cards.length && favGrid) {
          var favIcons = ['assets/stickers/heart.svg', 'assets/stickers/camera.svg', 'assets/stickers/cat.svg', 'assets/stickers/sparkle.svg'];
          var favClasses = ['fav-lav', 'fav-butter', 'fav-peach', 'fav-mint'];
          favGrid.textContent = '';
          cards.forEach(function (card, index) {
            var article = makeEl('article', 'fav-card ' + favClasses[index % favClasses.length]);
            var num = makeEl('span', 'fav-num', pad2(index + 1));
            num.setAttribute('aria-hidden', 'true');
            article.appendChild(num);
            var icon = document.createElement('img');
            icon.className = 'fav-icon';
            icon.src = favIcons[index % favIcons.length];
            icon.alt = '';
            icon.setAttribute('aria-hidden', 'true');
            icon.width = 66;
            icon.height = 66;
            article.appendChild(icon);
            article.appendChild(makeEl('h3', '', asText(card.title, '')));
            article.appendChild(makeEl('p', '', asText(card.desc, '')));
            article.appendChild(makeEl('span', 'fav-tag', asText(card.tag, '')));
            favGrid.appendChild(article);
          });
        }
      }
    }

    if (data.photos && typeof data.photos === 'object') {
      setAllText('photos.title', data.photos.title);
      setAllText('photos.sub', data.photos.sub);
      setAllText('photos.note', data.photos.note);
      var photoCaptions = asList(data.photos.captions);
      var captionNodes = document.querySelectorAll('[data-photo-caption]');
      Array.prototype.forEach.call(captionNodes, function (node, index) {
        if (photoCaptions[index]) {
          node.textContent = photoCaptions[index];
        }
      });

      var photoItems = Array.isArray(data.photos.items) ? data.photos.items : [];
      var photoSlots = document.querySelectorAll('[data-photo-slot]');
      Array.prototype.forEach.call(photoSlots, function (slot, index) {
        var item = photoItems[index] && typeof photoItems[index] === 'object' ? photoItems[index] : {};
        var photoSrc = asText(item.src, '');
        /* 只接受本站 assets/photos/ 下的相对路径，拒绝外链/脚本等其它形式 */
        if (!/^assets\/photos\/[A-Za-z0-9._-]+(?:\?v=[A-Za-z0-9._-]+)?$/.test(photoSrc)) {
          return;
        }
        slot.classList.add('has-photo');
        slot.removeAttribute('role');
        slot.removeAttribute('aria-label');
        slot.textContent = '';
        var photoImg = document.createElement('img');
        photoImg.className = 'photo-real';
        photoImg.src = photoSrc;
        photoImg.alt = asText(item.alt, '照片 ' + pad2(index + 1));
        photoImg.loading = 'lazy';
        photoImg.decoding = 'async';
        slot.appendChild(photoImg);
      });
    }

    if (data.guestbook && typeof data.guestbook === 'object') {
      setAllText('guestbook.title', data.guestbook.title);
      setAllText('guestbook.sub', data.guestbook.sub);
      setAllText('guestbook.welcomeText', data.guestbook.welcomeText);
      setAllText('guestbook.welcomeSign', data.guestbook.welcomeSign);
      setAllText('guestbook.tipText', data.guestbook.tipText);
      setAllText('guestbook.tipSign', data.guestbook.tipSign);
      var gbPlaceholder = asText(data.guestbook.placeholder, '');
      if (gbPlaceholder && gbInput) {
        gbInput.placeholder = gbPlaceholder;
      }
      var gbCustomHint = asText(data.guestbook.hint, '');
      if (gbCustomHint) {
        DEFAULT_HINT = gbCustomHint;
        window.clearTimeout(hintTimer);
        if (gbHint && !gbLoadError) {
          gbHint.textContent = DEFAULT_HINT;
          gbHint.classList.remove('is-warn');
        }
      }
    }

    if (data.findme && typeof data.findme === 'object') {
      setAllText('findme.title', data.findme.title);
      setAllText('findme.copy', data.findme.copy);
      setAllText('findme.foot', data.findme.foot);
    }

    if (data.footer && typeof data.footer === 'object') {
      setAllText('footer.line', data.footer.line);
      setAllText('footer.meta1', data.footer.meta1);
      setAllText('footer.meta2', data.footer.meta2);
    }

    requestScrollUpdate();
  }

  function loadSiteContent() {
    if (typeof window.fetch !== 'function') {
      return;
    }
    window.fetch('content.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('content.json ' + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        applyContent(data);
      })
      .catch(function () {
        /* 读取失败、离线或 file:// 打开时，保留 HTML 中的默认文案 */
      });
  }

  (function initTicker() {
    var track = document.querySelector('.ticker-track');
    var first = track ? track.querySelector('span') : null;
    if (!first) {
      return;
    }
    tickerLineText = first.textContent;
    layoutTicker();
    window.addEventListener('resize', requestTickerLayout, { passive: true });
  })();

  loadSiteContent();
})();
