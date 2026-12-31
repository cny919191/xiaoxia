/* =========================================================
   小夏的小宇宙 · 后台编辑逻辑
   - 表单读写 content.json
   - 通过 GitHub Contents API 提交 content.json，触发 Pages 自动部署
   - Token 只存在当前浏览器，不写入仓库/日志
   ========================================================= */
(function () {
  'use strict';

  var TOKEN_KEY = 'xiaoxia.admin.token';
  var SETTINGS_KEY = 'xiaoxia.admin.settings';

  var SCHEMA = {
    meta: [
      { path: 'meta.title', label: '浏览器标题', type: 'text', max: 90, hint: '标签页标题，也是分享卡片的标题' },
      { path: 'meta.description', label: '站点描述', type: 'textarea', rows: 3, max: 320, wide: true, hint: '搜索结果和分享卡片里的简介' }
    ],
    hero: [
      { path: 'hero.eyebrow', label: '英文小眉题', type: 'text', max: 90 },
      { path: 'hero.titleBefore', label: '标题前半句', type: 'text', max: 24 },
      { path: 'hero.name', label: '名字（大字）', type: 'text', max: 24 },
      { path: 'hero.handle', label: '账号 / Handle', type: 'text', max: 40 },
      { path: 'hero.handleNote', label: '身份短句', type: 'text', max: 40 },
      { path: 'hero.intro', label: '首屏自我介绍', type: 'textarea', rows: 3, max: 300, wide: true },
      { path: 'hero.tags', label: '首屏标签', type: 'list', rows: 5, wide: true, hint: '每行一个标签，如 #夜猫子；可以增减行数' }
    ],
    about: [
      { path: 'about.title', label: '区块标题', type: 'text', max: 40 },
      { path: 'about.sub', label: '标题右侧小字', type: 'text', max: 80 },
      { path: 'about.heading', label: '名片标题', type: 'text', max: 40 },
      { path: 'about.signature', label: '名片署名', type: 'text', max: 30 },
      { path: 'about.paragraphs', label: '名片正文', type: 'list', rows: 4, wide: true, hint: '每行一段；可以增减行数' },
      {
        path: 'about.facts', label: '资料卡条目', type: 'items', count: 4, itemLabel: '资料卡',
        fields: [
          { key: 'label', label: '项目名', type: 'text', max: 12 },
          { key: 'value', label: '内容', type: 'text', max: 60 }
        ]
      },
      { path: 'about.currentlyTitle', label: 'currently 标题', type: 'text', max: 40 },
      {
        path: 'about.currently', label: 'currently 列表', type: 'items', count: 4, itemLabel: '近况',
        fields: [
          { key: 'title', label: '小标题', type: 'text', max: 20 },
          { key: 'text', label: '内容', type: 'textarea', rows: 2, max: 160, wide: true }
        ]
      },
      { path: 'about.chipsTitle', label: '成分表标题', type: 'text', max: 40 },
      { path: 'about.chips', label: '成分表标签', type: 'list', rows: 8, wide: true, hint: '每行一个标签；可以增减行数' },
      { path: 'about.chipsFoot', label: '成分表底部小字', type: 'text', max: 80, wide: true }
    ],
    favorites: [
      { path: 'favorites.title', label: '区块标题', type: 'text', max: 40 },
      { path: 'favorites.sub', label: '标题右侧小字', type: 'text', max: 80 },
      {
        path: 'favorites.cards', label: '四张喜好卡', type: 'items', count: 4, itemLabel: '喜好卡',
        hint: '图标与配色按 1–4 顺序固定：爱心 / 相机 / 猫咪 / 星星',
        fields: [
          { key: 'title', label: '标题', type: 'text', max: 20 },
          { key: 'tag', label: '底部小标签', type: 'text', max: 24 },
          { key: 'desc', label: '说明', type: 'textarea', rows: 2, max: 120, wide: true }
        ]
      }
    ],
    photos: [
      { path: 'photos.title', label: '区块标题', type: 'text', max: 40 },
      { path: 'photos.sub', label: '标题右侧小字', type: 'text', max: 80 },
      { path: 'photos.captions', label: '拍立得图注', type: 'list', rows: 3, wide: true, hint: '每行对应一个相框：第 1 / 2 / 3 张的图注' },
      { path: 'photos.note', label: '照片墙收尾说明', type: 'text', max: 80, wide: true }
    ],
    guestbook: [
      { path: 'guestbook.title', label: '区块标题', type: 'text', max: 40 },
      { path: 'guestbook.sub', label: '标题右侧小字', type: 'text', max: 100 },
      { path: 'guestbook.placeholder', label: '输入框占位提示', type: 'text', max: 60 },
      { path: 'guestbook.hint', label: '输入框下方提示', type: 'text', max: 80 },
      { path: 'guestbook.welcomeText', label: '固定便签 1 · 欢迎语', type: 'textarea', rows: 3, wide: true, max: 160, hint: '换行会保留，最多两到三行比较好看' },
      { path: 'guestbook.welcomeSign', label: '固定便签 1 · 署名', type: 'text', max: 24 },
      { path: 'guestbook.tipText', label: '固定便签 2 · 提示语', type: 'textarea', rows: 2, wide: true, max: 160 },
      { path: 'guestbook.tipSign', label: '固定便签 2 · 署名', type: 'text', max: 24 }
    ],
    findme: [
      { path: 'findme.title', label: '区块标题', type: 'text', max: 40 },
      { path: 'findme.copy', label: '正文', type: 'textarea', rows: 2, wide: true, max: 240 },
      { path: 'findme.foot', label: '底部小字', type: 'text', max: 80, wide: true }
    ],
    footer: [
      { path: 'footer.line', label: '版权行', type: 'text', wide: true, max: 90 },
      { path: 'footer.meta1', label: '页脚标语', type: 'text', max: 80 },
      { path: 'footer.meta2', label: '更新日期小字（含前面的 ·）', type: 'text', max: 40 }
    ]
  };

  var state = {
    content: null,
    savedSnapshot: null,
    dirty: false,
    saving: false,
    loading: true,
    pollId: 0,
    pendingPhotos: {},
    photoBusy: {},
    photoSavedPreviews: {},
    pendingScrapbook: null,
    scrapbookBusy: false,
    savedScrapbookPreview: null,
    cropSession: null,
    cropUi: null
  };

  var els = {
    saveState: document.getElementById('saveState'),
    saveBtn: document.getElementById('saveBtn'),
    saveBtnText: document.getElementById('saveBtnText'),
    bottomSaveBtn: document.getElementById('bottomSaveBtn'),
    editorRoot: document.getElementById('editorRoot'),
    adminLoading: document.getElementById('adminLoading'),
    loadError: document.getElementById('loadError'),
    retryLoadBtn: document.getElementById('retryLoadBtn'),
    ghOwner: document.getElementById('ghOwner'),
    ghRepo: document.getElementById('ghRepo'),
    ghBranch: document.getElementById('ghBranch'),
    ghToken: document.getElementById('ghToken'),
    rememberToken: document.getElementById('rememberToken'),
    clearTokenBtn: document.getElementById('clearTokenBtn'),
    tokenStatus: document.getElementById('tokenStatus'),
    publishResult: document.getElementById('publishResult'),
    tickerInput: document.getElementById('tickerInput'),
    tickerPreview: document.getElementById('tickerPreview'),
    photoSlotsEditor: document.getElementById('photoSlotsEditor'),
    scrapbookEditor: document.getElementById('scrapbookEditor'),
    exportBtn: document.getElementById('exportBtn'),
    resetBtn: document.getElementById('resetBtn'),
    importFile: document.getElementById('importFile'),
    adminToast: document.getElementById('adminToast')
  };

  function $(id) {
    return document.getElementById(id);
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function getPath(obj, path) {
    return path.split('.').reduce(function (acc, key) {
      if (acc === null || typeof acc !== 'object') {
        return undefined;
      }
      return acc[key];
    }, obj);
  }

  function setPath(obj, path, value) {
    var parts = path.split('.');
    var current = obj;
    for (var i = 0; i < parts.length - 1; i += 1) {
      var part = parts[i];
      if (current[part] === null || typeof current[part] !== 'object') {
        current[part] = {};
      }
      current = current[part];
    }
    current[parts[parts.length - 1]] = value;
  }

  function parseLines(value) {
    return String(value || '').split(/\r?\n/).map(function (item) {
      return item.trim();
    }).filter(Boolean);
  }

  function formatNow() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function formatTimestamp() {
    var d = new Date();
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }

  function encodeBase64Utf8(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  var toastTimer = 0;
  function showToast(message) {
    els.adminToast.textContent = message;
    els.adminToast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.adminToast.classList.remove('is-visible');
    }, 2800);
  }

  function updateSaveState(label, kind) {
    els.saveState.textContent = label;
    els.saveState.className = 'save-state' + (kind ? ' is-' + kind : '');
  }

  function markDirty() {
    state.dirty = true;
    updateSaveState('有未保存修改', 'dirty');
  }

  function setResult(kind, nodes) {
    els.publishResult.textContent = '';
    els.publishResult.className = 'publish-result' + (kind ? ' is-' + kind : '');
    nodes.forEach(function (node) {
      els.publishResult.appendChild(node);
    });
  }

  function textNode(text) {
    return document.createTextNode(text);
  }

  function linkNode(href, label) {
    var a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label;
    return a;
  }

  function scrollToSection(id) {
    var el = $(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------------------------------------------------------
     读取与渲染
     --------------------------------------------------------- */
  /* 顶部字幕预览：与前台同样用不间断空格收尾（普通空格在行尾会被吞掉，
     两份字幕会粘成"！！"），并按预览框宽度自动重复铺满，短字幕不再露白/跳变。 */
  var PREVIEW_GAP = '\u00A0\u00A0';
  var PREVIEW_SPEED = 26;
  var previewTickerLine = '';

  function layoutTickerPreview() {
    var track = els.tickerPreview;
    if (!track) {
      return;
    }
    var box = track.parentElement;
    var spans = track.querySelectorAll('span');
    if (!box || spans.length < 2) {
      return;
    }
    if (box.classList.contains('is-empty')) {
      spans[0].textContent = previewTickerLine;
      spans[1].textContent = '';
      track.style.animationDuration = '';
      return;
    }
    spans[0].textContent = previewTickerLine;
    spans[1].textContent = '';
    var unit = spans[0].getBoundingClientRect().width;
    if (!unit || unit <= 0) {
      spans[0].textContent = previewTickerLine;
      spans[1].textContent = previewTickerLine;
      return;
    }
    var space = box.clientWidth;
    var repeat = Math.max(1, Math.ceil(space / unit) + 1);
    var filled = '';
    for (var i = 0; i < repeat; i += 1) {
      filled += previewTickerLine;
    }
    spans[0].textContent = filled;
    spans[1].textContent = filled;
    var seconds = (unit * repeat) / PREVIEW_SPEED;
    track.style.animationDuration = Math.max(10, seconds).toFixed(2) + 's';
  }

  var previewRaf = 0;
  function requestPreviewLayout() {
    if (previewRaf) {
      return;
    }
    previewRaf = window.requestAnimationFrame(function () {
      previewRaf = 0;
      layoutTickerPreview();
    });
  }

  function renderTickerPreview() {
    var raw = Array.isArray(state.content && state.content.ticker) ? state.content.ticker : [];
    var items = raw.map(function (item) { return String(item).trim(); }).filter(Boolean);
    var empty = !items.length;
    previewTickerLine = empty ? '还没有字幕，至少写一行再保存～' : items.join(' ') + PREVIEW_GAP;
    els.tickerPreview.textContent = '';
    var span1 = document.createElement('span');
    var span2 = document.createElement('span');
    span1.textContent = previewTickerLine;
    span2.textContent = previewTickerLine;
    els.tickerPreview.appendChild(span1);
    els.tickerPreview.appendChild(span2);
    els.tickerPreview.parentElement.classList.toggle('is-empty', empty);
    layoutTickerPreview();
  }

  function renderTicker() {
    var ticker = state.content && Array.isArray(state.content.ticker) ? state.content.ticker : [];
    els.tickerInput.value = ticker.join('\n');
    renderTickerPreview();
  }

  function ensureItemsArray(path, count) {
    var arr = getPath(state.content, path);
    if (!Array.isArray(arr)) {
      arr = [];
      setPath(state.content, path, arr);
    }
    while (arr.length < count) {
      arr.push({});
    }
    for (var i = 0; i < count; i += 1) {
      if (arr[i] === null || typeof arr[i] !== 'object') {
        arr[i] = {};
      }
    }
    if (arr.length > count) {
      arr.length = count;
    }
    return arr;
  }

  function createField(def) {
    if (def.type === 'items') {
      return createItemsField(def);
    }

    var isWide = def.wide || def.type === 'textarea' || def.type === 'list';
    var wrap = document.createElement('label');
    wrap.className = 'field' + (isWide ? ' field-wide' : '');

    var label = document.createElement('span');
    label.className = 'field-label';
    label.textContent = def.label;
    wrap.appendChild(label);

    var value = getPath(state.content, def.path);
    var control;
    if (def.type === 'textarea' || def.type === 'list') {
      control = document.createElement('textarea');
      control.rows = def.rows || 3;
      if (def.type === 'list') {
        control.value = Array.isArray(value) ? value.join('\n') : '';
      } else {
        control.value = typeof value === 'string' ? value : '';
      }
    } else {
      control = document.createElement('input');
      control.type = 'text';
      control.value = typeof value === 'string' ? value : '';
    }
    control.dataset.bind = def.path;
    control.dataset.kind = def.type;
    control.spellcheck = false;
    control.setAttribute('autocomplete', 'off');
    if (def.max) {
      control.maxLength = def.max;
    }
    wrap.appendChild(control);

    if (def.hint) {
      var hint = document.createElement('span');
      hint.className = 'field-hint';
      hint.textContent = def.hint;
      wrap.appendChild(hint);
    }
    return wrap;
  }

  function createItemsField(def) {
    var block = document.createElement('div');
    block.className = 'items-block';

    var label = document.createElement('span');
    label.className = 'field-label';
    label.textContent = def.label;
    block.appendChild(label);

    if (def.hint) {
      var hint = document.createElement('span');
      hint.className = 'field-hint';
      hint.textContent = def.hint;
      block.appendChild(hint);
    }

    var arr = ensureItemsArray(def.path, def.count);
    var list = document.createElement('div');
    list.className = 'items-list';

    for (var i = 0; i < def.count; i += 1) {
      var item = arr[i];
      var card = document.createElement('div');
      card.className = 'item-card';

      var head = document.createElement('div');
      head.className = 'item-head';
      head.textContent = def.itemLabel + ' ' + pad2(i + 1);
      card.appendChild(head);

      var fieldsWrap = document.createElement('div');
      fieldsWrap.className = 'item-fields';
      def.fields.forEach(function (sub) {
        var field = document.createElement('label');
        field.className = 'field' + ((sub.wide || sub.type === 'textarea') ? ' field-wide' : '');

        var subLabel = document.createElement('span');
        subLabel.className = 'field-label';
        subLabel.textContent = sub.label;
        field.appendChild(subLabel);

        var control;
        if (sub.type === 'textarea') {
          control = document.createElement('textarea');
          control.rows = sub.rows || 2;
          control.value = typeof item[sub.key] === 'string' ? item[sub.key] : '';
        } else {
          control = document.createElement('input');
          control.type = 'text';
          control.value = typeof item[sub.key] === 'string' ? item[sub.key] : '';
        }
        control.dataset.bind = def.path;
        control.dataset.kind = 'item';
        control.dataset.itemKey = sub.key;
        control.dataset.itemIndex = String(i);
        control.spellcheck = false;
        control.setAttribute('autocomplete', 'off');
        if (sub.max) {
          control.maxLength = sub.max;
        }
        field.appendChild(control);
        fieldsWrap.appendChild(field);
      });

      card.appendChild(fieldsWrap);
      list.appendChild(card);
    }

    block.appendChild(list);
    return block;
  }

  /* ---------------------------------------------------------
     照片墙：本地选择 → 浏览器内压缩 → 保存时上传 assets/photos/photo-N.*
     --------------------------------------------------------- */
  var PHOTO_SLOTS = 3;
  var PHOTO_MAX_INPUT_BYTES = 25 * 1024 * 1024;
  var PHOTO_TARGET_BYTES = 800 * 1024;

  function ensurePhotoItems(data) {
    var target = data || state.content;
    if (!target) {
      return [];
    }
    if (!target.photos || typeof target.photos !== 'object' || Array.isArray(target.photos)) {
      target.photos = {};
    }
    var items = Array.isArray(target.photos.items) ? target.photos.items : [];
    for (var i = 0; i < PHOTO_SLOTS; i += 1) {
      if (!items[i] || typeof items[i] !== 'object' || Array.isArray(items[i])) {
        items[i] = {};
      }
      if (typeof items[i].src !== 'string') {
        items[i].src = '';
      }
    }
    items.length = PHOTO_SLOTS;
    target.photos.items = items;
    return items;
  }

  function formatBytes(bytes) {
    var n = Number(bytes) || 0;
    if (n >= 1024 * 1024) {
      return (n / 1024 / 1024).toFixed(2) + ' MB';
    }
    return Math.max(1, Math.round(n / 1024)) + ' KB';
  }

  function revokeObjectUrl(url) {
    if (!url) {
      return;
    }
    try {
      URL.revokeObjectURL(url);
    } catch (err) {
      /* 忽略 */
    }
  }

  function clearPendingPhotos() {
    Object.keys(state.pendingPhotos).forEach(function (key) {
      revokeObjectUrl(state.pendingPhotos[key] && state.pendingPhotos[key].previewUrl);
    });
    state.pendingPhotos = {};
    state.photoBusy = {};
  }

  function clearPhotoSavedPreviews() {
    Object.keys(state.photoSavedPreviews).forEach(function (key) {
      revokeObjectUrl(state.photoSavedPreviews[key] && state.photoSavedPreviews[key].url);
    });
    state.photoSavedPreviews = {};
  }

  function loadPhotoImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        URL.revokeObjectURL(url);
        resolve(im);
      };
      im.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('无法解码这张图片'));
      };
      im.src = url;
    });
  }

  function loadPhotoSource(file) {
    if (typeof window.createImageBitmap === 'function') {
      return window.createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () {
        return loadPhotoImage(file);
      });
    }
    return loadPhotoImage(file);
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        resolve(blob);
      }, type, quality);
    });
  }

  function canEncodeWebp() {
    try {
      var c = document.createElement('canvas');
      c.width = 1;
      c.height = 1;
      return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (err) {
      return false;
    }
  }

  /* ---------------------------------------------------------
     裁剪 / 缩放弹窗：照片墙用 4 : 3.35，手账主视觉用 3 : 2
     --------------------------------------------------------- */
  async function encodeCroppedCanvas(baseCanvas, targetBytes) {
    var webp = canEncodeWebp();
    var mime = webp ? 'image/webp' : 'image/jpeg';
    var ext = webp ? 'webp' : 'jpg';
    var qualities = [0.86, 0.72, 0.58, 0.5];
    var current = baseCanvas;
    var last = null;
    for (var pass = 0; pass < 3; pass += 1) {
      for (var qi = 0; qi < qualities.length; qi += 1) {
        var blob = await canvasToBlob(current, mime, qualities[qi]);
        if (!blob) {
          throw new Error('图片压缩失败');
        }
        last = { blob: blob, mime: mime, ext: ext, width: current.width, height: current.height, bytes: blob.size };
        if (blob.size <= targetBytes) {
          return last;
        }
      }
      if (pass < 2) {
        var next = document.createElement('canvas');
        next.width = Math.max(1, Math.round(current.width * 0.8));
        next.height = Math.max(1, Math.round(current.height * 0.8));
        var nctx = next.getContext('2d');
        if (!nctx) {
          break;
        }
        nctx.fillStyle = '#ffffff';
        nctx.fillRect(0, 0, next.width, next.height);
        nctx.drawImage(current, 0, 0, next.width, next.height);
        current = next;
      }
    }
    return last;
  }

  function clampCropOffsets(s) {
    var drawScale = s.baseScale * s.zoom;
    var drawW = s.width * drawScale;
    var drawH = s.height * drawScale;
    var maxX = Math.max(0, (drawW - s.stageW) / 2);
    var maxY = Math.max(0, (drawH - s.stageH) / 2);
    s.offsetX = Math.min(maxX, Math.max(-maxX, s.offsetX));
    s.offsetY = Math.min(maxY, Math.max(-maxY, s.offsetY));
  }

  function sizeCropStage() {
    var ui = state.cropUi;
    var s = state.cropSession;
    if (!ui || !s) {
      return;
    }
    ui.stage.style.aspectRatio = String(s.ratio);
    var rect = ui.stage.getBoundingClientRect();
    var w = Math.max(120, Math.round(rect.width));
    var h = Math.max(80, Math.round(rect.height));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    s.stageW = w;
    s.stageH = h;
    s.baseScale = Math.max(w / s.width, h / s.height);
    var canvas = ui.canvas;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    s.ctx = ctx;
    clampCropOffsets(s);
  }

  function drawCropPreview() {
    var ui = state.cropUi;
    var s = state.cropSession;
    if (!ui || !s || !s.ctx) {
      return;
    }
    clampCropOffsets(s);
    var ctx = s.ctx;
    var w = s.stageW;
    var h = s.stageH;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1c1c1e';
    ctx.fillRect(0, 0, w, h);
    var drawScale = s.baseScale * s.zoom;
    var drawW = s.width * drawScale;
    var drawH = s.height * drawScale;
    var dx = (w - drawW) / 2 + s.offsetX;
    var dy = (h - drawH) / 2 + s.offsetY;
    ctx.drawImage(s.source, dx, dy, drawW, drawH);
    ui.zoom.value = String(s.zoom);
    ui.zoomValue.textContent = Math.round(s.zoom * 100) + '%';
    ui.info.textContent = '原图 ' + s.width + '×' + s.height + ' · 画面比例 ' + s.ratioLabel + ' · 缩放 ' + Math.round(s.zoom * 100) + '%';
  }

  function setCropZoom(value) {
    var s = state.cropSession;
    if (!s) {
      return;
    }
    s.zoom = Math.min(3, Math.max(1, Number(value) || 1));
    drawCropPreview();
  }

  function closeCropModal() {
    var ui = state.cropUi;
    if (state.cropSession && state.cropSession.source) {
      try {
        state.cropSession.source.src = '';
      } catch (err) {
        /* 忽略 */
      }
    }
    state.cropSession = null;
    document.body.classList.remove('crop-open');
    if (ui) {
      ui.modal.hidden = true;
      ui.apply.disabled = false;
      ui.apply.textContent = '完成裁剪';
      ui.apply.blur();
    }
  }

  function ensureCropUi() {
    if (state.cropUi) {
      return state.cropUi;
    }
    var modal = document.createElement('div');
    modal.className = 'crop-modal';
    modal.id = 'cropModal';
    modal.hidden = true;
    modal.innerHTML = [
      '<div class="crop-backdrop" data-crop-cancel></div>',
      '<div class="crop-dialog" role="dialog" aria-modal="true" aria-labelledby="cropTitle">',
      '<header class="crop-head">',
      '<div><p class="admin-kicker">crop &amp; zoom</p><h3 id="cropTitle">裁剪图片</h3></div>',
      '<button class="crop-close" type="button" data-crop-cancel aria-label="关闭裁剪">✕</button>',
      '</header>',
      '<p class="crop-desc" id="cropDesc"></p>',
      '<div class="crop-stage-wrap"><div class="crop-stage" id="cropStage"><canvas id="cropCanvas"></canvas></div></div>',
      '<div class="crop-controls">',
      '<span class="crop-zoom-label">缩放 <strong id="cropZoomValue">100%</strong></span>',
      '<input type="range" id="cropZoom" min="1" max="3" step="0.01" value="1" aria-label="缩放图片">',
      '<button class="btn-photo btn-photo-ghost" type="button" id="cropReset">重置构图</button>',
      '</div>',
      '<p class="crop-output-info" id="cropOutputInfo"></p>',
      '<footer class="crop-actions">',
      '<button class="btn-photo btn-photo-ghost" type="button" data-crop-cancel>取消</button>',
      '<button class="btn-photo btn-photo-primary" type="button" id="cropApply">完成裁剪</button>',
      '</footer>',
      '</div>'
    ].join('');
    document.body.appendChild(modal);

    var ui = {
      modal: modal,
      dialog: modal.querySelector('.crop-dialog'),
      title: document.getElementById('cropTitle'),
      desc: document.getElementById('cropDesc'),
      stage: document.getElementById('cropStage'),
      canvas: document.getElementById('cropCanvas'),
      zoom: document.getElementById('cropZoom'),
      zoomValue: document.getElementById('cropZoomValue'),
      reset: document.getElementById('cropReset'),
      info: document.getElementById('cropOutputInfo'),
      apply: document.getElementById('cropApply')
    };
    state.cropUi = ui;

    ui.zoom.addEventListener('input', function () {
      setCropZoom(ui.zoom.value);
    });
    ui.reset.addEventListener('click', function () {
      var s = state.cropSession;
      if (!s) {
        return;
      }
      s.zoom = 1;
      s.offsetX = 0;
      s.offsetY = 0;
      drawCropPreview();
    });
    ui.apply.addEventListener('click', function () {
      applyCropDialog();
    });
    Array.prototype.forEach.call(modal.querySelectorAll('[data-crop-cancel]'), function (btn) {
      btn.addEventListener('click', closeCropModal);
    });
    modal.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCropModal();
      }
    });

    ui.canvas.addEventListener('pointerdown', function (event) {
      var s = state.cropSession;
      if (!s) {
        return;
      }
      event.preventDefault();
      try {
        ui.canvas.setPointerCapture(event.pointerId);
      } catch (err) {
        /* 忽略 */
      }
      s.drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    ui.canvas.addEventListener('pointermove', function (event) {
      var s = state.cropSession;
      if (!s || !s.drag || s.drag.id !== event.pointerId) {
        return;
      }
      var rect = ui.canvas.getBoundingClientRect();
      var factorX = s.stageW / Math.max(1, rect.width);
      var factorY = s.stageH / Math.max(1, rect.height);
      s.offsetX += (event.clientX - s.drag.x) * factorX;
      s.offsetY += (event.clientY - s.drag.y) * factorY;
      s.drag.x = event.clientX;
      s.drag.y = event.clientY;
      drawCropPreview();
    });
    function endDrag(event) {
      var s = state.cropSession;
      if (!s || !s.drag) {
        return;
      }
      if (event && event.pointerId !== undefined && s.drag.id !== event.pointerId) {
        return;
      }
      s.drag = null;
    }
    ui.canvas.addEventListener('pointerup', endDrag);
    ui.canvas.addEventListener('pointercancel', endDrag);
    ui.canvas.addEventListener('lostpointercapture', endDrag);
    ui.canvas.addEventListener('wheel', function (event) {
      var s = state.cropSession;
      if (!s) {
        return;
      }
      event.preventDefault();
      setCropZoom(s.zoom * (event.deltaY < 0 ? 1.08 : 0.92));
    }, { passive: false });

    var resizeRaf = 0;
    window.addEventListener('resize', function () {
      if (!state.cropSession || resizeRaf) {
        return;
      }
      resizeRaf = window.requestAnimationFrame(function () {
        resizeRaf = 0;
        if (!state.cropSession) {
          return;
        }
        sizeCropStage();
        drawCropPreview();
      });
    }, { passive: true });

    return ui;
  }

  async function openCropDialog(options) {
    var file = options.file;
    if (!file) {
      return;
    }
    if (file.type && !/^image\//i.test(file.type)) {
      showToast('请选择图片文件（JPG / PNG / WebP 等）');
      return;
    }
    if (file.size > PHOTO_MAX_INPUT_BYTES) {
      showToast('图片超过 25 MB，请先压缩后再上传');
      return;
    }
    var ui = ensureCropUi();
    var isScrapbook = options.kind === 'scrapbook';
    var profile = isScrapbook
      ? { ratio: 3 / 2, ratioLabel: '3 : 2', maxSide: 1800, target: SCRAPBOOK_TARGET_BYTES, title: '裁剪手账主视觉' }
      : { ratio: 4 / 3.35, ratioLabel: '4 : 3.35', maxSide: 1600, target: PHOTO_TARGET_BYTES, title: '裁剪照片 ' + pad2(options.index + 1) };
    try {
      var source = await loadPhotoImage(file);
      var w = source.naturalWidth || source.width || 0;
      var h = source.naturalHeight || source.height || 0;
      if (!w || !h) {
        throw new Error('无法读取图片尺寸');
      }
      if (state.cropSession && state.cropSession.source) {
        try {
          state.cropSession.source.src = '';
        } catch (err) {
          /* 忽略 */
        }
      }
      state.cropSession = {
        kind: options.kind,
        index: options.index,
        file: file,
        source: source,
        width: w,
        height: h,
        ratio: profile.ratio,
        ratioLabel: profile.ratioLabel,
        maxSide: profile.maxSide,
        target: profile.target,
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        stageW: 0,
        stageH: 0,
        baseScale: 1,
        ctx: null,
        drag: null
      };
      ui.title.textContent = profile.title;
      ui.desc.textContent = '在预览框中拖动图片调整位置，滚轮或下方滑块缩放；完成后按 ' + profile.ratioLabel + ' 比例裁剪并压缩。';
      ui.zoom.value = '1';
      ui.zoomValue.textContent = '100%';
      ui.info.textContent = '';
      ui.apply.disabled = false;
      ui.apply.textContent = '完成裁剪';
      ui.modal.hidden = false;
      document.body.classList.add('crop-open');
      window.requestAnimationFrame(function () {
        if (!state.cropSession) {
          return;
        }
        sizeCropStage();
        drawCropPreview();
        window.requestAnimationFrame(function () {
          if (!state.cropSession) {
            return;
          }
          sizeCropStage();
          drawCropPreview();
          ui.apply.focus();
        });
      });
    } catch (err) {
      showToast('照片处理失败：' + (err && err.message ? err.message : '不支持的图片'));
    }
  }

  async function applyCropDialog() {
    var ui = state.cropUi;
    var s = state.cropSession;
    if (!ui || !s) {
      return;
    }
    ui.apply.disabled = true;
    ui.apply.textContent = '正在裁剪…';
    try {
      var drawScale = s.baseScale * s.zoom;
      var drawW = s.width * drawScale;
      var drawH = s.height * drawScale;
      var dx = (s.stageW - drawW) / 2 + s.offsetX;
      var dy = (s.stageH - drawH) / 2 + s.offsetY;
      var srcX = Math.max(0, (-dx) / drawScale);
      var srcY = Math.max(0, (-dy) / drawScale);
      var srcW = Math.min(s.width - srcX, s.stageW / drawScale);
      var srcH = srcW / s.ratio;
      if (srcY + srcH > s.height) {
        srcY = Math.max(0, s.height - srcH);
      }
      if (srcY < 0) {
        srcY = 0;
      }
      var outW = Math.max(1, Math.min(s.maxSide, Math.round(srcW)));
      var outH = Math.max(1, Math.round(outW / s.ratio));
      var outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      var ctx = outCanvas.getContext('2d');
      if (!ctx) {
        throw new Error('浏览器无法处理图片');
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(s.source, srcX, srcY, srcW, srcH, 0, 0, outW, outH);
      var info = await encodeCroppedCanvas(outCanvas, s.target);
      var pending = {
        blob: info.blob,
        mime: info.mime,
        ext: info.ext,
        width: info.width,
        height: info.height,
        bytes: info.bytes,
        sourceName: s.file.name || (s.kind === 'scrapbook' ? 'scrapbook' : ('photo-' + (s.index + 1))),
        previewUrl: URL.createObjectURL(info.blob)
      };
      var kind = s.kind;
      var idx = s.index;
      closeCropModal();
      if (kind === 'scrapbook') {
        if (state.pendingScrapbook) {
          revokeObjectUrl(state.pendingScrapbook.previewUrl);
        }
        state.pendingScrapbook = pending;
        state.scrapbookBusy = false;
        markDirty();
        renderScrapbookEditor();
        showToast('手账主视觉已裁剪并选好（压缩后 ' + formatBytes(info.bytes) + '），保存并发布时上传');
      } else {
        var old = state.pendingPhotos[idx];
        if (old) {
          revokeObjectUrl(old.previewUrl);
        }
        state.pendingPhotos[idx] = pending;
        delete state.photoBusy[idx];
        markDirty();
        renderPhotoSlots();
        showToast('照片 ' + pad2(idx + 1) + ' 已裁剪并选好（压缩后 ' + formatBytes(info.bytes) + '），保存并发布时上传');
      }
    } catch (err) {
      ui.apply.disabled = false;
      ui.apply.textContent = '完成裁剪';
      showToast('裁剪失败：' + (err && err.message ? err.message : '请重试'));
    }
  }

  async function compressPhotoFile(file, customAttempts, customTargetBytes) {
    if (!file) {
      throw new Error('没有选择文件');
    }
    if (file.type && !/^image\//i.test(file.type)) {
      throw new Error('请选择图片文件（JPG / PNG / WebP 等）');
    }
    if (file.size > PHOTO_MAX_INPUT_BYTES) {
      throw new Error('图片超过 25 MB，请先压缩后再上传');
    }
    var source = await loadPhotoSource(file);
    var sourceW = source.width || source.naturalWidth || 0;
    var sourceH = source.height || source.naturalHeight || 0;
    if (!sourceW || !sourceH) {
      throw new Error('无法读取图片尺寸');
    }
    var webp = canEncodeWebp();
    var mime = webp ? 'image/webp' : 'image/jpeg';
    var ext = webp ? 'webp' : 'jpg';
    var attempts = customAttempts || [
      { maxSide: 1600, quality: 0.86 },
      { maxSide: 1600, quality: 0.72 },
      { maxSide: 1280, quality: 0.8 },
      { maxSide: 1024, quality: 0.8 }
    ];
    var targetBytes = customTargetBytes || PHOTO_TARGET_BYTES;
    var result = null;
    try {
      for (var i = 0; i < attempts.length; i += 1) {
        var attempt = attempts[i];
        var scale = Math.min(1, attempt.maxSide / Math.max(sourceW, sourceH));
        var w = Math.max(1, Math.round(sourceW * scale));
        var h = Math.max(1, Math.round(sourceH * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('浏览器无法处理图片');
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(source, 0, 0, w, h);
        var blob = await canvasToBlob(canvas, mime, attempt.quality);
        if (!blob) {
          throw new Error('图片压缩失败');
        }
        result = { blob: blob, mime: mime, ext: ext, width: w, height: h, bytes: blob.size };
        if (blob.size <= targetBytes) {
          break;
        }
      }
    } finally {
      if (source && typeof source.close === 'function') {
        try {
          source.close();
        } catch (err) {
          /* 忽略 */
        }
      }
    }
    if (!result) {
      throw new Error('图片压缩失败');
    }
    return result;
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var data = String(reader.result || '');
        var comma = data.indexOf(',');
        resolve(comma >= 0 ? data.slice(comma + 1) : '');
      };
      reader.onerror = function () {
        reject(new Error('读取图片数据失败'));
      };
      reader.readAsDataURL(blob);
    });
  }

  function renderPhotoSlots() {
    var holder = els.photoSlotsEditor;
    if (!holder || !state.content) {
      return;
    }
    var items = ensurePhotoItems(state.content);
    holder.textContent = '';
    for (var i = 0; i < PHOTO_SLOTS; i += 1) {
      (function (index, item) {
        var busy = Boolean(state.photoBusy[index]);
        var pending = state.pendingPhotos[index] || null;
        var savedPreview = state.photoSavedPreviews[index] || null;
        var currentSrc = typeof item.src === 'string' ? item.src : '';
        var previewUrl = '';
        if (pending) {
          previewUrl = pending.previewUrl;
        } else if (savedPreview && savedPreview.src === currentSrc) {
          previewUrl = savedPreview.url;
        } else if (currentSrc) {
          previewUrl = currentSrc;
        }

        var card = document.createElement('div');
        card.className = 'photo-card' + (busy ? ' is-busy' : '') + (pending ? ' is-pending' : '');
        card.dataset.photoIndex = String(index);

        var head = document.createElement('div');
        head.className = 'photo-card-head';
        var title = document.createElement('strong');
        title.textContent = '照片 ' + pad2(index + 1);
        var pill = document.createElement('span');
        pill.className = 'photo-pill ' + (busy ? 'is-busy' : pending ? 'is-pending' : previewUrl ? 'is-set' : 'is-empty');
        pill.textContent = busy ? '处理中…' : pending ? '待保存 · ' + formatBytes(pending.bytes) : previewUrl ? '已有照片' : '占位中';
        head.appendChild(title);
        head.appendChild(pill);
        card.appendChild(head);

        var thumb = document.createElement('div');
        thumb.className = 'photo-thumb' + (previewUrl ? ' has-preview' : '');
        if (previewUrl) {
          var img = document.createElement('img');
          img.src = previewUrl;
          img.alt = '照片 ' + pad2(index + 1) + ' 预览';
          thumb.appendChild(img);
        } else {
          var empty = document.createElement('span');
          empty.textContent = busy ? '正在处理图片…' : '还没有照片 · 选择本地图片即可替换';
          thumb.appendChild(empty);
        }
        card.appendChild(thumb);

        var actions = document.createElement('div');
        actions.className = 'photo-card-actions';
        var pickLabel = document.createElement('label');
        pickLabel.className = 'btn-photo btn-photo-primary';
        pickLabel.textContent = previewUrl ? '更换照片' : '选择照片';
        var fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.className = 'photo-file-input';
        fileInput.dataset.photoPick = String(index);
        fileInput.setAttribute('aria-label', '选择照片 ' + pad2(index + 1));
        pickLabel.appendChild(fileInput);
        actions.appendChild(pickLabel);

        var removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn-photo btn-photo-ghost';
        removeBtn.dataset.photoRemove = String(index);
        removeBtn.textContent = '移除照片';
        removeBtn.disabled = busy || (!pending && !currentSrc);
        actions.appendChild(removeBtn);
        card.appendChild(actions);

        var detail = document.createElement('p');
        detail.className = 'photo-card-detail';
        if (busy) {
          detail.textContent = '正在读取并压缩图片…';
        } else if (pending) {
          detail.textContent = pending.width + '×' + pending.height + ' · 压缩后 ' + formatBytes(pending.bytes) + ' · 保存并发布时上传';
        } else if (currentSrc) {
          detail.textContent = '线上文件：' + currentSrc;
        } else {
          detail.textContent = '支持 JPG / PNG / WebP，自动压缩为最长边 1600px';
        }
        card.appendChild(detail);

        holder.appendChild(card);
      })(i, items[i]);
    }
  }

  async function handlePhotoFile(index, file) {
    if (!file) {
      return;
    }
    await openCropDialog({ kind: 'photo', index: index, file: file });
  }

  function removePhoto(index) {
    var pending = state.pendingPhotos[index];
    if (pending) {
      revokeObjectUrl(pending.previewUrl);
      delete state.pendingPhotos[index];
    }
    var savedPreview = state.photoSavedPreviews[index];
    if (savedPreview) {
      revokeObjectUrl(savedPreview.url);
      delete state.photoSavedPreviews[index];
    }
    var items = ensurePhotoItems(state.content);
    var hadSrc = Boolean(items[index].src);
    items[index].src = '';
    if (pending || hadSrc || savedPreview) {
      markDirty();
      renderPhotoSlots();
      showToast('已移除照片 ' + pad2(index + 1) + '，保存并发布后生效');
    }
  }

  /* ---------------------------------------------------------
     手账主视觉：首屏下方的大图，可替换为自定义图片或恢复默认 SVG
     --------------------------------------------------------- */
  var SCRAPBOOK_DEFAULT_SRC = 'assets/scrapbook.svg';
  var SCRAPBOOK_ALT_DEFAULT = '小夏的手账拼贴插画：薰衣草紫格纹上贴着月亮、星星、爱心、拍立得相框、雏菊、小相机、磁带与云朵';
  var SCRAPBOOK_KICKER_DEFAULT = '✧ my scrapbook spread';
  var SCRAPBOOK_CAPTION_DEFAULT = '把小日子贴成喜欢的样子';
  var SCRAPBOOK_ATTEMPTS = [
    { maxSide: 1800, quality: 0.88 },
    { maxSide: 1800, quality: 0.74 },
    { maxSide: 1440, quality: 0.82 },
    { maxSide: 1200, quality: 0.82 },
    { maxSide: 960, quality: 0.84 }
  ];
  var SCRAPBOOK_TARGET_BYTES = 900 * 1024;

  function ensureScrapbook(data) {
    var target = data || state.content;
    if (!target) {
      return null;
    }
    if (!target.scrapbook || typeof target.scrapbook !== 'object' || Array.isArray(target.scrapbook)) {
      target.scrapbook = {};
    }
    var sb = target.scrapbook;
    if (typeof sb.src !== 'string') sb.src = '';
    if (typeof sb.alt !== 'string') sb.alt = SCRAPBOOK_ALT_DEFAULT;
    if (typeof sb.kicker !== 'string') sb.kicker = SCRAPBOOK_KICKER_DEFAULT;
    if (typeof sb.caption !== 'string') sb.caption = SCRAPBOOK_CAPTION_DEFAULT;
    return sb;
  }

  function isCustomScrapbookSrc(src) {
    return /^assets\/scrapbook-custom\.(?:webp|jpg)(?:\?v=[A-Za-z0-9._-]+)?$/.test(String(src || ''));
  }

  function clearPendingScrapbook() {
    if (state.pendingScrapbook) {
      revokeObjectUrl(state.pendingScrapbook.previewUrl);
    }
    state.pendingScrapbook = null;
    state.scrapbookBusy = false;
  }

  function clearSavedScrapbookPreview() {
    if (state.savedScrapbookPreview) {
      revokeObjectUrl(state.savedScrapbookPreview.url);
    }
    state.savedScrapbookPreview = null;
  }

  async function handleScrapbookFile(file) {
    if (!file) {
      return;
    }
    await openCropDialog({ kind: 'scrapbook', file: file });
  }

  function restoreScrapbookDefault() {
    var sb = ensureScrapbook(state.content);
    var changed = false;
    if (state.pendingScrapbook) {
      revokeObjectUrl(state.pendingScrapbook.previewUrl);
      state.pendingScrapbook = null;
      changed = true;
    }
    if (state.savedScrapbookPreview) {
      revokeObjectUrl(state.savedScrapbookPreview.url);
      state.savedScrapbookPreview = null;
      changed = true;
    }
    if (sb.src) {
      sb.src = '';
      changed = true;
    }
    if (changed) {
      markDirty();
      renderScrapbookEditor();
      showToast('已恢复默认手账主视觉，保存并发布后生效');
    } else {
      showToast('当前已经是默认手账主视觉');
    }
  }

  function renderScrapbookEditor() {
    var holder = els.scrapbookEditor;
    if (!holder || !state.content) {
      return;
    }
    var sb = ensureScrapbook(state.content);
    var busy = Boolean(state.scrapbookBusy);
    var pending = state.pendingScrapbook;
    var savedPreview = state.savedScrapbookPreview;
    var customSrc = isCustomScrapbookSrc(sb.src) ? sb.src : '';
    var previewUrl = pending
      ? pending.previewUrl
      : (savedPreview && savedPreview.src === customSrc ? savedPreview.url : (customSrc || SCRAPBOOK_DEFAULT_SRC));

    holder.textContent = '';
    var card = document.createElement('div');
    card.className = 'scrapbook-card' + (busy ? ' is-busy' : '') + (pending ? ' is-pending' : '');

    var head = document.createElement('div');
    head.className = 'scrapbook-card-head';
    var title = document.createElement('strong');
    title.textContent = '手账主视觉（首屏下方大图）';
    var pill = document.createElement('span');
    pill.className = 'scrapbook-pill ' + (busy ? 'is-busy' : pending ? 'is-pending' : customSrc ? 'is-set' : 'is-empty');
    pill.textContent = busy ? '处理中…' : pending ? '待保存 · ' + formatBytes(pending.bytes) : customSrc ? '自定义插画' : '默认插画';
    head.appendChild(title);
    head.appendChild(pill);
    card.appendChild(head);

    var thumb = document.createElement('div');
    thumb.className = 'scrapbook-thumb has-preview';
    var img = document.createElement('img');
    img.src = previewUrl;
    img.alt = '手账主视觉预览';
    thumb.appendChild(img);
    card.appendChild(thumb);

    var actions = document.createElement('div');
    actions.className = 'photo-card-actions';
    var pickLabel = document.createElement('label');
    pickLabel.className = 'btn-photo btn-photo-primary';
    pickLabel.textContent = (pending || customSrc) ? '更换主视觉' : '选择图片';
    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.className = 'scrapbook-file-input';
    fileInput.setAttribute('aria-label', '选择手账主视觉图片');
    pickLabel.appendChild(fileInput);
    actions.appendChild(pickLabel);

    var restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'btn-photo btn-photo-ghost';
    restoreBtn.dataset.scrapbookRestore = '1';
    restoreBtn.textContent = '恢复默认插画';
    restoreBtn.disabled = busy || (!pending && !customSrc);
    actions.appendChild(restoreBtn);
    card.appendChild(actions);

    var detail = document.createElement('p');
    detail.className = 'photo-card-detail scrapbook-detail';
    if (busy) {
      detail.textContent = '正在读取并压缩图片…';
    } else if (pending) {
      detail.textContent = pending.width + '×' + pending.height + ' · 压缩后 ' + formatBytes(pending.bytes) + ' · 保存并发布时上传（建议 3:2 横图，其它比例会居中裁切）';
    } else if (customSrc) {
      detail.textContent = '当前使用自定义主视觉：' + customSrc + '（建议 3:2 横图，其它比例会居中裁切）';
    } else {
      detail.textContent = '当前使用默认插画：' + SCRAPBOOK_DEFAULT_SRC + '（建议 3:2 横图，其它比例会居中裁切）';
    }
    card.appendChild(detail);

    var fieldsWrap = document.createElement('div');
    fieldsWrap.className = 'scrapbook-fields';

    function appendField(key, labelText, maxLen, multiline, rows) {
      var field = document.createElement('label');
      field.className = 'field' + (multiline ? ' field-wide' : '');
      var fieldLabel = document.createElement('span');
      fieldLabel.className = 'field-label';
      fieldLabel.textContent = labelText;
      field.appendChild(fieldLabel);
      var control;
      if (multiline) {
        control = document.createElement('textarea');
        control.rows = rows || 2;
      } else {
        control = document.createElement('input');
        control.type = 'text';
      }
      control.value = typeof sb[key] === 'string' ? sb[key] : '';
      control.dataset.bind = 'scrapbook.' + key;
      control.dataset.kind = 'text';
      control.spellcheck = false;
      control.setAttribute('autocomplete', 'off');
      if (maxLen) {
        control.maxLength = maxLen;
      }
      field.appendChild(control);
      fieldsWrap.appendChild(field);
    }

    appendField('alt', '图片描述（alt，用于读屏与图片加载失败时显示）', 200, true, 2);
    appendField('kicker', '手账小标题', 40, false, 0);
    appendField('caption', '手账图注', 60, false, 0);

    card.appendChild(fieldsWrap);
    holder.appendChild(card);
  }

  function renderFields() {
    Object.keys(SCHEMA).forEach(function (group) {
      var container = document.querySelector('[data-fields="' + group + '"]');
      if (!container) {
        return;
      }
      container.textContent = '';
      SCHEMA[group].forEach(function (def) {
        container.appendChild(createField(def));
      });
    });
  }

  function renderAll() {
    renderTicker();
    renderFields();
    renderPhotoSlots();
    renderScrapbookEditor();
  }

  function handleEditorInput(event) {
    var target = event.target;

    if (target === els.tickerInput) {
      state.content.ticker = parseLines(target.value);
      renderTickerPreview();
      markDirty();
      return;
    }

    if (!target.dataset || !target.dataset.bind) {
      return;
    }

    var path = target.dataset.bind;
    if (target.dataset.itemKey) {
      var arr = getPath(state.content, path);
      if (!Array.isArray(arr)) {
        arr = [];
        setPath(state.content, path, arr);
      }
      var index = Number(target.dataset.itemIndex);
      if (!arr[index] || typeof arr[index] !== 'object') {
        arr[index] = {};
      }
      arr[index][target.dataset.itemKey] = target.value;
    } else if (target.dataset.kind === 'list') {
      setPath(state.content, path, parseLines(target.value));
    } else {
      setPath(state.content, path, target.value);
    }
    markDirty();
  }

  function setButtonsDisabled(disabled) {
    els.saveBtn.disabled = disabled;
    els.bottomSaveBtn.disabled = disabled;
  }

  async function loadContent() {
    state.loading = true;
    state.pollId += 1;
    setButtonsDisabled(true);
    updateSaveState('读取中…', '');
    els.adminLoading.hidden = false;
    els.loadError.hidden = true;
    setResult('', []);

    try {
      var response = await fetch('content.json?t=' + Date.now(), { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      var data = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('content.json 格式不正确');
      }
      if (!Array.isArray(data.ticker)) {
        data.ticker = [];
      }
      ensurePhotoItems(data);
      ensureScrapbook(data);
      clearPendingPhotos();
      clearPhotoSavedPreviews();
      clearPendingScrapbook();
      clearSavedScrapbookPreview();
      state.content = deepClone(data);
      state.savedSnapshot = deepClone(data);
      state.dirty = false;
      state.loading = false;
      renderAll();
      els.adminLoading.hidden = true;
      setButtonsDisabled(false);
      updateSaveState('已载入 · 未修改', '');
    } catch (err) {
      state.loading = false;
      els.adminLoading.hidden = true;
      els.loadError.hidden = false;
      setButtonsDisabled(true);
      updateSaveState('读取失败', 'error');
      setResult('error', [textNode('无法读取 content.json：' + (err.message || '未知错误') + '。请确认通过 HTTP(S) 打开，或点击上方「重新读取」。')]);
    }
  }

  /* ---------------------------------------------------------
     Token / 设置存储
     --------------------------------------------------------- */
  function readStoredToken() {
    var local = '';
    var session = '';
    try {
      local = window.localStorage.getItem(TOKEN_KEY) || '';
    } catch (err) {
      local = '';
    }
    try {
      session = window.sessionStorage.getItem(TOKEN_KEY) || '';
    } catch (err) {
      session = '';
    }
    return { token: local || session, remembered: Boolean(local) };
  }

  function setTokenStatus(message) {
    els.tokenStatus.textContent = message;
  }

  function initToken() {
    var stored = readStoredToken();
    if (stored.token) {
      els.ghToken.value = stored.token;
      els.rememberToken.checked = stored.remembered;
      setTokenStatus('已从本机读取保存的 Token（不会显示）');
    } else {
      setTokenStatus('尚未保存 Token');
    }
  }

  function persistToken(token) {
    var remember = els.rememberToken.checked;
    try {
      if (remember) {
        window.localStorage.setItem(TOKEN_KEY, token);
        window.sessionStorage.removeItem(TOKEN_KEY);
      } else {
        window.sessionStorage.setItem(TOKEN_KEY, token);
        window.localStorage.removeItem(TOKEN_KEY);
      }
      setTokenStatus(remember ? 'Token 已保存到本机 localStorage' : 'Token 仅保存在本次浏览器会话');
    } catch (err) {
      setTokenStatus('浏览器禁用了本地存储，Token 只在本次页面有效');
    }
  }

  function clearStoredToken() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.sessionStorage.removeItem(TOKEN_KEY);
    } catch (err) {
      /* 忽略 */
    }
    els.ghToken.value = '';
    els.rememberToken.checked = false;
    setTokenStatus('Token 已清除');
    showToast('已清除保存的 Token');
  }

  function loadSettings() {
    try {
      var raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) {
        return;
      }
      var settings = JSON.parse(raw);
      if (settings && typeof settings === 'object') {
        if (typeof settings.owner === 'string' && settings.owner) els.ghOwner.value = settings.owner;
        if (typeof settings.repo === 'string' && settings.repo) els.ghRepo.value = settings.repo;
        if (typeof settings.branch === 'string' && settings.branch) els.ghBranch.value = settings.branch;
      }
    } catch (err) {
      /* 忽略损坏的设置 */
    }
  }

  function saveSettings() {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        owner: els.ghOwner.value.trim(),
        repo: els.ghRepo.value.trim(),
        branch: els.ghBranch.value.trim()
      }));
    } catch (err) {
      /* 忽略 */
    }
  }

  /* ---------------------------------------------------------
     发布
     --------------------------------------------------------- */
  async function buildApiError(response, prefix) {
    var detail = '';
    try {
      var data = await response.json();
      if (data && data.message) {
        detail = data.message;
      }
      if (data && Array.isArray(data.errors) && data.errors.length) {
        detail += (detail ? '；' : '') + data.errors.map(function (e) {
          return e.message || e.code || '';
        }).filter(Boolean).join('；');
      }
    } catch (err) {
      /* 无 JSON 详情 */
    }
    var hint;
    if (response.status === 401) {
      hint = 'Token 无效或已过期（401）';
    } else if (response.status === 403) {
      hint = 'Token 没有写入权限，或请求被限制（403）';
    } else if (response.status === 404) {
      hint = '找不到仓库 / 分支 / 文件，或 Token 无权访问（404）';
    } else if (response.status === 409) {
      hint = '仓库内容发生冲突，请重新载入后再试（409）';
    } else if (response.status === 422) {
      hint = 'GitHub 拒绝了提交（422），请检查分支是否存在';
    } else {
      hint = 'GitHub API 返回 ' + response.status;
    }
    var error = new Error(prefix + '：' + hint + (detail ? '（' + detail + '）' : ''));
    error.short = hint;
    return error;
  }

  function setSavingUI(saving) {
    state.saving = saving;
    els.saveBtn.disabled = saving || state.loading;
    els.bottomSaveBtn.disabled = saving || state.loading;
    els.saveBtnText.textContent = saving ? '发布中…' : '保存并发布';
    els.bottomSaveBtn.textContent = saving ? '发布中…' : '保存并发布';
  }

  function sameContent(a, b) {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch (err) {
      return false;
    }
  }

  function startLivePolling(owner, repo, branch, snapshot, startedAt) {
    state.pollId += 1;
    var pollId = state.pollId;
    var attempts = 0;
    var maxAttempts = 24;
    var ownerLower = owner.toLowerCase();
    var liveBase = repo.toLowerCase() === (ownerLower + '.github.io')
      ? 'https://' + ownerLower + '.github.io/'
      : 'https://' + ownerLower + '.github.io/' + encodeURIComponent(repo) + '/';
    var actionsUrl = 'https://github.com/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/actions';

    async function checkOnce() {
      if (pollId !== state.pollId) {
        return;
      }
      attempts += 1;
      try {
        var response = await fetch(liveBase + 'content.json?t=' + Date.now(), { cache: 'no-store' });
        if (response.ok) {
          var live = await response.json();
          if (sameContent(live, snapshot)) {
            var seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
            updateSaveState(state.dirty ? '已上线 · 有新修改未保存' : '已发布并上线 ✓', state.dirty ? 'dirty' : '');
            setResult('ok', [
              textNode('线上已更新（用时约 ' + seconds + ' 秒）。'),
              linkNode(liveBase, '打开网站看看')
            ]);
            showToast('发布成功，线上已生效 ✓');
            return;
          }
        }
      } catch (err) {
        /* 继续轮询 */
      }
      if (attempts >= maxAttempts) {
        if (!state.dirty) {
          updateSaveState('已提交 · 等待 Pages 部署', 'pending');
        }
        setResult('pending', [
          textNode('已提交，但两分钟内还没检测到线上更新。GitHub Pages 可能仍在部署，稍后刷新网站即可；也可以查看 '),
          linkNode(actionsUrl, 'Actions 部署记录'),
          textNode('。')
        ]);
        return;
      }
      window.setTimeout(checkOnce, 5000);
    }

    window.setTimeout(checkOnce, 5000);
  }

  async function uploadPhotoToGitHub(owner, repo, branch, headers, path, blob, message) {
    var url = 'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
    var getResponse = await fetch(url + '?ref=' + encodeURIComponent(branch) + '&t=' + Date.now(), {
      method: 'GET',
      headers: headers,
      cache: 'no-store'
    });
    var sha = null;
    if (getResponse.status === 200) {
      var existing = await getResponse.json();
      sha = existing && existing.sha ? existing.sha : null;
    } else if (getResponse.status !== 404) {
      throw await buildApiError(getResponse, '读取照片文件失败');
    }
    var base64 = await blobToBase64(blob);
    var putBody = {
      message: message,
      content: base64,
      branch: branch
    };
    if (sha) {
      putBody.sha = sha;
    }
    var putResponse = await fetch(url, {
      method: 'PUT',
      headers: Object.assign({}, headers, { 'Content-Type': 'application/json; charset=utf-8' }),
      body: JSON.stringify(putBody)
    });
    if (!putResponse.ok) {
      throw await buildApiError(putResponse, '照片上传失败');
    }
    return await putResponse.json();
  }

  async function publish() {
    if (state.saving || state.loading || !state.content) {
      return;
    }
    if (state.cropSession) {
      showToast('请先完成或取消图片裁剪');
      return;
    }

    var owner = els.ghOwner.value.trim();
    var repo = els.ghRepo.value.trim();
    var branch = els.ghBranch.value.trim();
    var token = els.ghToken.value.trim();

    if (!owner || !repo || !branch) {
      scrollToSection('sec-publish');
      setResult('error', [textNode('请先填写 Owner、Repo 和 Branch。')]);
      showToast('发布设置不完整');
      return;
    }
    if (!token) {
      scrollToSection('sec-publish');
      setResult('error', [textNode('还没有填写 GitHub Token。请在「发布设置」里填入后再保存。')]);
      els.ghToken.focus();
      showToast('请先填写 GitHub Token');
      return;
    }

    var tickerItems = Array.isArray(state.content.ticker) ? state.content.ticker.map(function (item) {
      return String(item).trim();
    }).filter(Boolean) : [];
    if (!tickerItems.length) {
      scrollToSection('sec-ticker');
      setResult('error', [textNode('顶部滑动字幕至少需要一条内容，请先在「顶部滑动字幕」里写一行。')]);
      els.tickerInput.focus();
      showToast('顶部滑动字幕不能为空');
      return;
    }

    state.content.ticker = tickerItems;
    ensurePhotoItems(state.content);
    ensureScrapbook(state.content);
    if (Object.keys(state.photoBusy).length) {
      showToast('照片还在处理中，请稍候再保存');
      return;
    }
    if (state.scrapbookBusy) {
      showToast('手账主视觉还在处理中，请稍候再保存');
      return;
    }
    var snapshot = deepClone(state.content);
    ensurePhotoItems(snapshot);
    ensureScrapbook(snapshot);
    var pendingIndexes = Object.keys(state.pendingPhotos).filter(function (key) {
      return state.pendingPhotos[key] && state.pendingPhotos[key].blob;
    }).map(Number).sort(function (a, b) {
      return a - b;
    });
    var hasPendingScrapbook = Boolean(state.pendingScrapbook && state.pendingScrapbook.blob);
    if (new TextEncoder().encode(JSON.stringify(snapshot, null, 2) + '\n').length > 200000) {
      scrollToSection('sec-publish');
      setResult('error', [textNode('要发布的内容太长（超过 200 KB），请适当精简后再试。')]);
      return;
    }

    var headers = {
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
    var contentsUrl = 'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents/content.json';
    var startedAt = Date.now();
    var ownerDisplay = owner;
    var repoDisplay = repo;

    setSavingUI(true);
    state.pollId += 1;
    updateSaveState('正在发布…', 'saving');
    setResult('pending', [textNode(pendingIndexes.length || hasPendingScrapbook ? '正在准备上传图片…' : '正在读取仓库中的 content.json…')]);
    scrollToSection('sec-publish');

    try {
      var uploadStamp = Date.now();
      for (var pi = 0; pi < pendingIndexes.length; pi += 1) {
        var idx = pendingIndexes[pi];
        var pendingPhoto = state.pendingPhotos[idx];
        var photoPath = 'assets/photos/photo-' + (idx + 1) + '.' + pendingPhoto.ext;
        setResult('pending', [textNode('正在上传照片 ' + pad2(idx + 1) + '（压缩后 ' + formatBytes(pendingPhoto.bytes) + '）…')]);
        await uploadPhotoToGitHub(owner, repo, branch, headers, photoPath, pendingPhoto.blob, '更新网站照片 ' + pad2(idx + 1) + '（后台 · ' + formatNow() + '）');
        snapshot.photos.items[idx].src = photoPath + '?v=' + uploadStamp;
      }
      if (hasPendingScrapbook) {
        var scrapbookPending = state.pendingScrapbook;
        var scrapbookPath = 'assets/scrapbook-custom.' + scrapbookPending.ext;
        setResult('pending', [textNode('正在上传手账主视觉（压缩后 ' + formatBytes(scrapbookPending.bytes) + '）…')]);
        await uploadPhotoToGitHub(owner, repo, branch, headers, scrapbookPath, scrapbookPending.blob, '更新手账主视觉（后台 · ' + formatNow() + '）');
        snapshot.scrapbook.src = scrapbookPath + '?v=' + uploadStamp;
      }
      var jsonText = JSON.stringify(snapshot, null, 2) + '\n';
      var getResponse = await fetch(contentsUrl + '?ref=' + encodeURIComponent(branch) + '&t=' + Date.now(), {
        method: 'GET',
        headers: headers,
        cache: 'no-store'
      });
      var sha = null;
      if (getResponse.status === 200) {
        var existing = await getResponse.json();
        sha = existing && existing.sha ? existing.sha : null;
      } else if (getResponse.status !== 404) {
        throw await buildApiError(getResponse, '读取仓库文件失败');
      }

      setResult('pending', [textNode('正在提交 content.json 到 GitHub…')]);
      var putBody = {
        message: (pendingIndexes.length || hasPendingScrapbook ? '更新网站文案与图片' : '更新网站文案与顶部字幕') + '（后台 · ' + formatNow() + '）',
        content: encodeBase64Utf8(jsonText),
        branch: branch
      };
      if (sha) {
        putBody.sha = sha;
      }

      var putResponse = await fetch(contentsUrl, {
        method: 'PUT',
        headers: Object.assign({}, headers, { 'Content-Type': 'application/json; charset=utf-8' }),
        body: JSON.stringify(putBody)
      });
      if (!putResponse.ok) {
        throw await buildApiError(putResponse, '提交失败');
      }
      var putData = await putResponse.json();
      var commitSha = putData && putData.commit && putData.commit.sha ? putData.commit.sha : '';
      var commitUrl = putData && putData.commit && putData.commit.html_url
        ? putData.commit.html_url
        : 'https://github.com/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/commit/' + encodeURIComponent(commitSha);

      persistToken(token);
      saveSettings();
      state.savedSnapshot = snapshot;
      state.content = deepClone(snapshot);
      state.dirty = false;
      pendingIndexes.forEach(function (idx) {
        var finishedPhoto = state.pendingPhotos[idx];
        var savedItems = snapshot.photos && snapshot.photos.items ? snapshot.photos.items : [];
        var savedSrc = savedItems[idx] && savedItems[idx].src ? savedItems[idx].src : '';
        if (finishedPhoto && savedSrc) {
          var oldPreview = state.photoSavedPreviews[idx];
          if (oldPreview && oldPreview.url && oldPreview.url !== finishedPhoto.previewUrl) {
            revokeObjectUrl(oldPreview.url);
          }
          state.photoSavedPreviews[idx] = { src: savedSrc, url: finishedPhoto.previewUrl };
        } else if (finishedPhoto) {
          revokeObjectUrl(finishedPhoto.previewUrl);
        }
      });
      state.pendingPhotos = {};
      state.photoBusy = {};
      renderPhotoSlots();
      if (hasPendingScrapbook && state.pendingScrapbook) {
        var finishedScrapbook = state.pendingScrapbook;
        var savedScrapbookSrc = snapshot.scrapbook && snapshot.scrapbook.src ? snapshot.scrapbook.src : '';
        if (savedScrapbookSrc) {
          if (state.savedScrapbookPreview) {
            revokeObjectUrl(state.savedScrapbookPreview.url);
          }
          state.savedScrapbookPreview = { src: savedScrapbookSrc, url: finishedScrapbook.previewUrl };
        } else {
          revokeObjectUrl(finishedScrapbook.previewUrl);
        }
        state.pendingScrapbook = null;
        state.scrapbookBusy = false;
      }
      renderScrapbookEditor();
      setSavingUI(false);
      updateSaveState('已提交 · 等待部署', 'saving');
      setResult('pending', [
        textNode('已提交到 '),
        linkNode(commitUrl, '提交 ' + commitSha.slice(0, 7)),
        textNode('，GitHub Pages 正在重新部署…')
      ]);
      showToast('已提交，GitHub Pages 正在重新部署');
      startLivePolling(ownerDisplay, repoDisplay, branch, snapshot, startedAt);
    } catch (err) {
      setSavingUI(false);
      updateSaveState('发布失败', 'error');
      setResult('error', [textNode(err && err.message ? err.message : '发布失败，请稍后再试。')]);
      showToast('发布失败：' + (err && err.short ? err.short : '请查看页面提示'));
    }
  }

  /* ---------------------------------------------------------
     导出 / 导入 / 撤销
     --------------------------------------------------------- */
  function exportJson() {
    if (!state.content) {
      return;
    }
    var blob = new Blob([JSON.stringify(state.content, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'xiaoxia-content-' + formatTimestamp() + '.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast('已导出 JSON 备份');
  }

  function importJson(file) {
    if (!file) {
      return;
    }
    file.text().then(function (text) {
      var data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        showToast('导入失败：不是有效的 JSON 文件');
        return;
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        showToast('导入失败：JSON 顶层需要是一个对象');
        return;
      }
      if (!Array.isArray(data.ticker)) {
        data.ticker = [];
      }
      ensurePhotoItems(data);
      ensureScrapbook(data);
      clearPendingPhotos();
      clearPhotoSavedPreviews();
      clearPendingScrapbook();
      clearSavedScrapbookPreview();
      state.content = deepClone(data);
      state.dirty = true;
      renderAll();
      updateSaveState('已导入 JSON · 有未保存修改', 'dirty');
      setResult('', []);
      showToast('已导入 JSON，检查后记得点击「保存并发布」');
    }).catch(function () {
      showToast('导入失败：无法读取文件');
    });
  }

  function resetChanges() {
    if (!state.savedSnapshot) {
      return;
    }
    if (!state.dirty) {
      showToast('当前没有未保存的修改');
      return;
    }
    state.content = deepClone(state.savedSnapshot);
    state.dirty = false;
    state.pollId += 1;
    clearPendingPhotos();
    clearPendingScrapbook();
    renderAll();
    updateSaveState('已载入 · 未修改', '');
    setResult('', []);
    showToast('已撤销未保存的修改');
  }

  /* ---------------------------------------------------------
     侧栏高亮
     --------------------------------------------------------- */
  var sideLinks = Array.prototype.slice.call(document.querySelectorAll('.side-nav [data-side]'));
  var sideTicking = false;

  function updateSideNav() {
    var current = '';
    var probe = window.scrollY + 150;
    sideLinks.forEach(function (link) {
      var section = $(link.dataset.side);
      if (!section) {
        return;
      }
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (probe >= top) {
        current = link.dataset.side;
      }
    });
    if (!current && sideLinks.length) {
      current = sideLinks[0].dataset.side;
    }
    sideLinks.forEach(function (link) {
      var active = link.dataset.side === current;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    sideTicking = false;
  }

  function requestSideUpdate() {
    if (sideTicking) {
      return;
    }
    sideTicking = true;
    window.requestAnimationFrame(updateSideNav);
  }

  /* ---------------------------------------------------------
     事件绑定与初始化
     --------------------------------------------------------- */
  function bindEvents() {
    els.editorRoot.addEventListener('input', handleEditorInput);
    els.saveBtn.addEventListener('click', publish);
    els.bottomSaveBtn.addEventListener('click', publish);
    els.clearTokenBtn.addEventListener('click', clearStoredToken);
    els.exportBtn.addEventListener('click', exportJson);
    els.resetBtn.addEventListener('click', resetChanges);
    els.retryLoadBtn.addEventListener('click', loadContent);

    els.importFile.addEventListener('change', function () {
      var file = els.importFile.files && els.importFile.files[0];
      importJson(file);
      els.importFile.value = '';
    });

    els.ghToken.addEventListener('input', function () {
      if (els.ghToken.value.trim()) {
        setTokenStatus('将使用当前填写的 Token（保存时验证）');
      } else {
        setTokenStatus('尚未保存 Token');
      }
    });

    if (els.photoSlotsEditor) {
      els.photoSlotsEditor.addEventListener('change', function (event) {
        var target = event.target;
        if (!target || !target.classList || !target.classList.contains('photo-file-input')) {
          return;
        }
        var index = Number(target.dataset.photoPick);
        var file = target.files && target.files[0];
        handlePhotoFile(index, file);
      });
      els.photoSlotsEditor.addEventListener('click', function (event) {
        var btn = event.target && event.target.closest ? event.target.closest('[data-photo-remove]') : null;
        if (!btn || btn.disabled) {
          return;
        }
        removePhoto(Number(btn.dataset.photoRemove));
      });
    }

    if (els.scrapbookEditor) {
      els.scrapbookEditor.addEventListener('change', function (event) {
        var target = event.target;
        if (!target || !target.classList || !target.classList.contains('scrapbook-file-input')) {
          return;
        }
        var file = target.files && target.files[0];
        handleScrapbookFile(file);
      });
      els.scrapbookEditor.addEventListener('click', function (event) {
        var btn = event.target && event.target.closest ? event.target.closest('[data-scrapbook-restore]') : null;
        if (!btn || btn.disabled) {
          return;
        }
        restoreScrapbookDefault();
      });
    }

    window.addEventListener('scroll', requestSideUpdate, { passive: true });
    window.addEventListener('resize', requestSideUpdate);
    window.addEventListener('resize', requestPreviewLayout, { passive: true });

    window.addEventListener('beforeunload', function (event) {
      if (state.dirty && !state.saving) {
        event.preventDefault();
        event.returnValue = '';
      }
    });

    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key && event.key.toLowerCase() === 's') {
        event.preventDefault();
        publish();
      }
    });
  }

  function init() {
    loadSettings();
    initToken();
    bindEvents();
    updateSideNav();
    loadContent();
  }

  init();
})();
