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

  function uid() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (err) {
      /* 回退到手写 id */
    }
    return 'note-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  /* ---------------------------------------------------------
     1. 留言便签墙（仅存本机 localStorage）
     --------------------------------------------------------- */
  var GB_KEY = 'xiaoxia.guestbook.v1';
  var GB_MAX = 24;
  var GB_LENGTH = 80;
  var COLORS = ['lav', 'butter', 'peach'];
  var DEFAULT_HINT = '最多 80 字 · 仅保存在你的浏览器 · 最多 24 张';
  var STORAGE_HINT = '当前浏览器禁用了本地存储：便签可以贴，但刷新后不会保留。';

  var gbForm = $('guestForm');
  var gbInput = $('guestInput');
  var gbNotesEl = $('gbNotes');
  var gbEmpty = $('gbEmpty');
  var gbHint = $('gbHint');
  var gbNotes = [];
  var storageOk = true;
  var hintTimer = 0;

  function testStorage() {
    try {
      var probe = '__xiaoxia_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (err) {
      return false;
    }
  }

  function setHint(message, warn, hold) {
    window.clearTimeout(hintTimer);
    gbHint.textContent = message;
    gbHint.classList.toggle('is-warn', Boolean(warn));
    if (!hold) {
      hintTimer = window.setTimeout(function () {
        if (storageOk) {
          gbHint.textContent = DEFAULT_HINT;
          gbHint.classList.remove('is-warn');
        } else {
          gbHint.textContent = STORAGE_HINT;
          gbHint.classList.add('is-warn');
        }
      }, 3400);
    }
  }

  function readNotes() {
    var raw;
    try {
      raw = window.localStorage.getItem(GB_KEY);
    } catch (err) {
      storageOk = false;
      return [];
    }
    if (!raw) {
      return [];
    }
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      return [];
    }
    if (!Array.isArray(parsed)) {
      return [];
    }
    var out = [];
    parsed.slice(-GB_MAX).forEach(function (item) {
      if (!item || typeof item.text !== 'string') {
        return;
      }
      var text = item.text.replace(/\s+/g, ' ').trim().slice(0, GB_LENGTH);
      if (!text) {
        return;
      }
      out.push({
        id: typeof item.id === 'string' && item.id ? item.id : uid(),
        text: text,
        color: COLORS.indexOf(item.color) >= 0 ? item.color : 'lav',
        time: Number.isFinite(item.time) ? item.time : Date.now()
      });
    });
    return out;
  }

  function writeNotes() {
    try {
      window.localStorage.setItem(GB_KEY, JSON.stringify(gbNotes));
      return true;
    } catch (err) {
      return false;
    }
  }

  function formatStamp(value) {
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) {
      return '刚刚';
    }
    return pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function buildNote(note) {
    var card = document.createElement('article');
    card.className = 'gb-note note-' + note.color;

    var text = document.createElement('p');
    text.textContent = note.text;
    card.appendChild(text);

    var footer = document.createElement('footer');
    var meta = document.createElement('span');
    meta.textContent = '访客 · ' + formatStamp(note.time);
    footer.appendChild(meta);

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'gb-del';
    del.setAttribute('aria-label', '删除这张便签');
    del.title = '删除便签';
    del.textContent = '×';
    del.addEventListener('click', function () {
      deleteNote(note.id);
    });
    footer.appendChild(del);

    card.appendChild(footer);
    return card;
  }

  function renderNotes() {
    gbNotesEl.textContent = '';
    gbNotes.forEach(function (note) {
      gbNotesEl.appendChild(buildNote(note));
    });
    gbEmpty.hidden = gbNotes.length > 0;
  }

  function deleteNote(id) {
    gbNotes = gbNotes.filter(function (note) {
      return note.id !== id;
    });
    var saved = writeNotes();
    storageOk = saved && storageOk;
    renderNotes();
    if (saved) {
      setHint(DEFAULT_HINT, false, true);
    } else {
      setHint(STORAGE_HINT, true, true);
    }
  }

  function addNote(text, color) {
    gbNotes.push({
      id: uid(),
      text: text,
      color: color,
      time: Date.now()
    });
    if (gbNotes.length > GB_MAX) {
      gbNotes = gbNotes.slice(-GB_MAX);
    }
    var saved = writeNotes();
    if (!saved) {
      storageOk = false;
    }
    renderNotes();
    if (saved) {
      setHint('便签贴好啦，谢谢你留下的一句话 ♡', false);
    } else {
      setHint(STORAGE_HINT, true, true);
    }
  }

  function handleGuestSubmit(event) {
    event.preventDefault();
    var text = gbInput.value.replace(/\s+/g, ' ').trim().slice(0, GB_LENGTH);
    if (!text) {
      gbForm.classList.remove('is-shaking');
      void gbForm.offsetWidth;
      gbForm.classList.add('is-shaking');
      window.setTimeout(function () {
        gbForm.classList.remove('is-shaking');
      }, 360);
      setHint('先写点什么，再贴上去吧～', true);
      gbInput.focus();
      return;
    }
    if (gbNotes.length >= GB_MAX) {
      setHint('便签墙已经贴满啦，先删掉几张再贴吧。', true);
      return;
    }
    var checked = document.querySelector('input[name="noteColor"]:checked');
    var color = checked && COLORS.indexOf(checked.value) >= 0 ? checked.value : 'lav';
    addNote(text, color);
    gbInput.value = '';
    gbInput.focus();
  }

  if (gbForm) {
    gbForm.addEventListener('submit', handleGuestSubmit);
  }
  storageOk = testStorage();
  gbNotes = readNotes();
  if (!storageOk) {
    setHint(STORAGE_HINT, true, true);
  } else {
    setHint(DEFAULT_HINT, false, true);
  }
  renderNotes();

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
        if (gbHint) {
          gbHint.textContent = storageOk ? DEFAULT_HINT : STORAGE_HINT;
          gbHint.classList.toggle('is-warn', !storageOk);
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
