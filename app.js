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
})();
