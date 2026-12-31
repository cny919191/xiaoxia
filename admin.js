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
    pollId: 0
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

  async function publish() {
    if (state.saving || state.loading || !state.content) {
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
    var jsonText = JSON.stringify(state.content, null, 2) + '\n';
    if (new TextEncoder().encode(jsonText).length > 200000) {
      scrollToSection('sec-publish');
      setResult('error', [textNode('要发布的内容太长（超过 200 KB），请适当精简后再试。')]);
      return;
    }

    var snapshot = deepClone(state.content);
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
    setResult('pending', [textNode('正在读取仓库中的 content.json…')]);
    scrollToSection('sec-publish');

    try {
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
        message: '更新网站文案与顶部字幕（后台 · ' + formatNow() + '）',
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
