# 小夏的小宇宙 · 项目 README

> 江小夏（XiaoXia）的个人介绍页：StrawPage 风格手账 / 复古个人主页，梦幻暮色配色 + 原创手绘贴纸。
>
> - 仓库：<https://github.com/cny919191/xiaoxia>
> - GitHub Pages 地址：<https://cny919191.github.io/xiaoxia/>
> - 编辑后台：<https://cny919191.github.io/xiaoxia/admin.html>（改全站文案与顶部滑动字幕；在浏览器里填入只授权本仓库的 GitHub Token 即可保存）
> - 目标浏览器：Firefox 162.0.2（整站交互验收完成；使用标准 Web API，Chromium / Edge 未单独做整站回归）

---

## 1. 项目简介

「小夏的小宇宙」是一个**单页纯静态个人主页**，用原生 HTML + CSS + JavaScript 手写而成：无框架、无构建步骤、无依赖、无外部请求。页面结构在 `index.html` / `style.css` / `app.js`，可编辑的站内文案与顶部字幕集中放在 `content.json`（前台加载后覆盖 HTML 里的默认兜底文案；后台 `admin.html` 可修改并提交它）。整个站点只有这些静态文件和 `assets/` 下的图片素材，克隆或拷贝目录即可运行，也可以直接托管到 GitHub Pages。

页面从上到下依次是：

1. 顶部跑马灯装饰条
2. 吸顶导航（关于我 / 喜欢的东西 / 照片墙 / 留言便签 / 找到我）
3. Hero 人物卡：人物画像 + 名字 + 简介 + 标签 + 两个按钮
4. 手账拼贴主视觉（`assets/scrapbook.svg`，手写原创 SVG）
5. `01 · about me` 关于我（自述卡 + currently 卡片 + 成分表标签）
6. `02 · my favorite things` 喜欢的东西（4 张喜好卡 + 4 枚 blinkie 徽章墙）
7. `03 · photo wall` 照片墙（3 个拍立得槽位，目前为占位）
8. `04 · guestbook` 留言便签墙（localStorage 本地存储）
9. `05 · say hello` 找到我（只放 GitHub 链接与站内锚点）
10. 页脚（邮票贴纸、版权、更新时间）+ 右下角回顶按钮

站点没有统计、没有广告、没有追踪脚本；页面中只出现 GitHub 账号 `cny919191` 与昵称「江小夏」，没有邮箱、地址或其他社交账号。

---

## 2. 最终功能与无声音说明

### 2.1 纯静态、无构建、无外部请求

- 打开页面只加载同目录下的 `style.css`、`app.js` 和 `assets/` 里的本地文件；不加载任何外部字体、图片、脚本、CSS 或统计服务。
- `index.html` 里的 `https://` 字样只有两类：**外链按钮**（GitHub 主页 / 仓库，需点击才跳转）和 `<head>` 里的 `og:url` / `og:image` 元数据（仅给社交平台抓取用），页面加载时不会请求它们；另外内联 favicon 里有一个 `http://www.w3.org/2000/svg` 的 XML 命名空间，同样不产生任何请求。
- favicon 是内联 `data:image/svg+xml`，同样不产生请求。
- 无 `localStorage` 之外的存储；无 Cookie；无 Service Worker；无后端接口。

### 2.2 无声音、无音频（用户明确要求的硬限制）

**最终站点没有任何声音功能，这是用户明确要求的最终状态：**

- 页面中没有 `<audio>`、`<video>`、播放器、点歌台、背景音乐、音效、`AudioContext` / `new Audio()` 等任何音频相关代码；
- `index.html`、`style.css`、`app.js` 中已不包含任何声音交互的标记、样式或脚本（原有声音/点歌台代码已整体移除），`assets/` 中也没有音频文件；
- 浏览、点击、滚动本站任何部分都不会发出声音。

> 维护提醒：请勿在后续改动中擅自恢复播放器、背景音乐或音效。**如果以后确实要新增任何声音功能，请先重新征得用户同意。**

### 2.3 页面功能一览

| 功能 | 实现方式 | 说明 |
|---|---|---|
| 顶部跑马灯 | CSS 动画，`aria-hidden` 装饰 | 纯视觉，不承载信息 |
| 顶部滑动字幕（可编辑） | `content.json` 的 `ticker` 数组在加载后被拼成一行（行尾用不间断空格留出间隔，避免两份首尾粘连），按屏幕宽度自动重复铺满 `.ticker-track` 的两个等宽 `span` 实现无缝循环；短字幕也不会露白或跳变 | 在 `admin.html` 的「顶部滑动字幕」里每行填一条；改完保存即可 |
| 编辑后台 | `admin.html` + `admin.css` + `admin.js`，调用 GitHub Contents API 提交 `content.json` | 公开静态页面、不含密钥；Token 仅存于操作者浏览器；保存后自动触发 Pages 部署；见 4.1 |
| 吸顶导航高亮 | `app.js` 监听滚动，按区块位置给当前链接加 `is-active` 与 `aria-current="location"` | 覆盖 `about` / `favorites` / `photos` / `guestbook` / `findme`；页面最顶部时不强行高亮；滚到页面底部时高亮「找到我」 |
| 回顶按钮 `#toTop` | `app.js` 切换 `.is-visible` | 页面滚动超过 520px 后出现，点击平滑回到顶部（`prefers-reduced-motion` 下改为瞬间跳转） |
| 人物画像 | `<picture>`：优先 `assets/portrait.webp`，回退 `assets/portrait.jpg` | 两张均为 1200×1200；首屏图带 `fetchpriority="high"` |
| 主视觉 | `<img src="assets/scrapbook.svg" width="1536" height="1024" loading="lazy">` | 手写原创 SVG，无水印 |
| 照片墙 | 3 张拍立得卡 + `.photo-slot[data-photo-slot="1/2/3"]` 占位 | 目前是「照片 0N 正在冲印中…」占位，替换方法见第 4 节 |
| 留言便签墙 | `app.js` + `localStorage` | 规则见 2.4 |
| 找到我 | GitHub 主页外链 + 「留张便签」「回到顶端」站内锚点 | 无其他联系方式 |

### 2.4 留言便签规则

| 项目 | 规则 |
|---|---|
| 存储位置 | **仅访客自己的浏览器** `localStorage`，键名 `xiaoxia.guestbook.v1`，值为 JSON 数组；不上传服务器、不跨设备同步 |
| 单条长度 | **最多 80 字**（HTML `maxlength="80"`，`app.js` 的 `GB_LENGTH = 80` 会再次压缩连续空白并截断） |
| 数量上限 | **访客便签最多 24 张**（`GB_MAX = 24`；贴满后提示先删旧便签；读取时也只保留最近 24 条） |
| 固定便签 | 留言墙顶部有**两张写死在 HTML 里的欢迎便签**（`.gb-welcome`，署名为「小夏」「小夏的碎碎念」），不占 24 张额度，也没有删除按钮，清缓存也不会消失 |
| 访客便签 | 新便签追加在末尾，带「访客 · MM.DD HH:mm」时间戳；每张右下角的 `×` 按钮可删除（**游客便签可删**） |
| 便签颜色 | 三选一：淡紫 `lav`、奶油黄 `butter`、蜜桃粉 `peach`（单选框 `name="noteColor"`） |
| 空内容 | 不允许贴空便签，会抖动提示「先写点什么，再贴上去吧～」 |
| 无痕/禁用存储 | 贴便签的当次仍会显示，但提示「当前浏览器禁用了本地存储：便签可以贴，但刷新后不会保留。」 |

### 2.5 字体回退策略

全部使用**系统字体栈**，不加载任何外部字体（CSS 中没有 `@font-face`、`@import` 或字体 CDN），定义在 `style.css` 顶部的 `:root` 变量里：

| 变量 | 字体栈 | 用途 |
|---|---|---|
| `--font-sans` | `"Noto Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif` | 正文、按钮、导航 |
| `--font-serif` | `"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif` | 标题、手账感文字、figcaption |
| `--font-mono` | `"Courier New", "Cascadia Mono", "Consolas", "SFMono-Regular", monospace` | 标签、编号、小字注释、等宽装饰 |

系统装了前者就优先用，没有就逐级回退到系统默认字体：不同操作系统（Windows 雅黑 / macOS 苹方 / Linux Noto）字形会略有差异，但版式不依赖网络，属预期行为。

### 2.6 无暗黑模式

站点只有这一套**浅色暮光 / 奶油纸手账主题**：没有 `prefers-color-scheme` 适配、没有主题切换按钮，也不随系统外观变化。这是最终设计，不是遗漏。

### 2.7 动效与 `prefers-reduced-motion`

页面有跑马灯滚动、贴纸轻摆、卡片悬浮等 CSS 动效。`style.css` 末尾有一段 `@media (prefers-reduced-motion: reduce)` 规则：系统开启「减少动态效果」时，所有元素的动画与过渡时长被压到 `0.001ms`、动画只播放 1 次，`scroll-behavior` 改为 `auto`，即自动关闭动效。

### 2.8 响应式与可访问性

- 移动端优先思路 + 多组媒体查询（`min-width: 1320px`、`max-width: 980 / 860 / 720 / 600 / 370px` 等），桌面/平板/手机都能正常排版，最窄支持到 320px。
- 语义化结构：`nav` / `main` / `section[aria-labelledby]` / `footer`，顶部有「跳到正文」skip-link；装饰性贴纸一律 `alt="" aria-hidden="true"`；表单有 `label`、`fieldset`/`legend`（`.sr-only`）。

---

## 3. 最终文件结构

```text
小夏介绍站/
├── .github/
│   └── workflows/pages.yml  # GitHub Actions：push 到 main 时自动部署 GitHub Pages
├── .nojekyll               # 告诉 GitHub Pages 原样发布静态文件，不跑 Jekyll
├── index.html              # 单页结构与默认兜底文案（约 350 行）
├── style.css               # 全部样式：配色变量、布局、组件、响应式、reduced-motion（约 2200 行）
├── app.js                  # 交互：读取 content.json 填充文案、留言便签、吸顶导航高亮、回顶按钮
├── content.json            # 可编辑文案：meta / 顶部字幕 / hero / about / favorites / photos / guestbook / findme / footer
├── admin.html              # 编辑后台页面（表单 + 预览 + 保存发布）
├── admin.css               # 后台样式（与前台同一套配色和字体栈）
├── admin.js                # 后台逻辑：字段渲染、实时字幕预览、Token、GitHub 提交、上线轮询、导入导出
├── README.md               # 本文件
└── assets/
    ├── portrait.webp       # 人物画像 · WebP 主用（1200×1200，约 80 KB）
    ├── portrait.jpg        # 人物画像 · JPG 回退 / og:image（1200×1200，约 152 KB）
    ├── scrapbook.svg       # 主视觉：手账拼贴插画（1536×1024，纯矢量手写原创 SVG，无水印）
    ├── photos/             # 照片墙目录（含 README.md 放置说明；真实照片待补）
    │   └── README.md       # 照片命名、尺寸建议与 6 步替换图解
    ├── stickers/           # 10 个原创手绘贴纸 SVG + 说明 + 预览图
    │   ├── star.svg  sparkle.svg  bow.svg  moon.svg  flower.svg
    │   ├── heart.svg cloud.svg    cat.svg  camera.svg stamp.svg
    │   ├── README.md       # 贴纸清单、推荐用途、调色板、技术约定
    │   └── preview.png     # 贴纸 + blinkies 总览预览（仅维护者查看，页面不引用）
    └── blinkies/           # 4 枚 88×31 复古像素徽章（viewBox 0 0 176 62）
        ├── blinkie-xiaoxia.svg     # XIAOXIA'S PAGE
        ├── blinkie-stardust.svg    # STARDUST & CODE
        ├── blinkie-firefox.svg     # BEST VIEWED IN FIREFOX
        └── blinkie-slow-days.svg   # SLOW DAYS, SOFT HEART
```

说明：

- 主视觉**只使用 `assets/scrapbook.svg`**。仓库中不应出现 `assets/generated/`、`assets/scrapbook.webp`、`assets/scrapbook.jpg` 等旧产物（曾生成的带水印栅格图已归档到测试目录，不部署，见 6.4）。
- `assets/stickers/` 里每个贴纸 viewBox 为 `0 0 128 128`（`stamp.svg` 为 `0 0 120 140`），透明背景；`assets/blinkies/` 每个 `viewBox="0 0 176 62"`，页面按 `width="88" height="31"` 显示。更多细节见 `assets/stickers/README.md`。
- 贴纸/徽章被 `index.html` 多处引用（Hero 装饰、about、favorites、照片墙占位、留言墙图钉、找到我、页脚、回顶按钮）；改文件名时需同步改 `index.html` 里的引用。

---

## 4. 更新与维护

### 4.1 用后台修改全站文案与顶部滑动字幕（推荐）

后台地址：<https://cny919191.github.io/xiaoxia/admin.html>（也可以本地用 `http://127.0.0.1:8766/admin.html` 打开；未放在前台导航里，知道地址即可）。

**第一次使用前准备 Token：**

1. 登录 GitHub，打开 **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**。
2. **Repository access** 选 `Only select repositories`，只勾 `cny919191/xiaoxia`。
3. **Repository permissions**：`Contents` → **Read and write**；`Metadata` → **Read-only**（会自动选中）；其它保持 `No access`。
4. 点 **Generate token** 并复制（`github_pat_…`）。如果想省事，经典 PAT 勾选 `repo` 也能用，但它权限更宽，用完更应尽快吊销。
5. 打开后台 →「01 · 发布设置」→ 贴入 Token。**公共电脑不要勾「记住 Token」**；不勾时只保存在当前标签页的 `sessionStorage`，关掉浏览器就没了。点「清除已保存的 Token」可随时清除。

**怎么改、怎么发布：**

- 在后台右侧直接改文字；顶部滑动字幕在「02 · 顶部滑动字幕」里，**每行一条**，下方有实时预览。
- 改完点右上角 **保存并发布**（或按 `Ctrl + S`）。后台会把新的 `content.json` 通过 GitHub Contents API 提交到仓库 `main`，并自动触发 `.github/workflows/pages.yml` 重新部署。
- 提交后页面顶部先显示「已提交 · 等待部署」，后台随后每 5 秒检查线上 `content.json`，通常 1–2 分钟会变成「已发布并上线 ✓」。若超过两分钟仍显示排队，可点提示里的 Actions 链接查看部署进度。
- 左侧提供「导出 JSON 备份 / 导入 JSON / 撤销未保存修改」，方便离线保存或恢复。修改后尚未保存就离开页面时，浏览器会弹出确认。

**后台可编辑范围（全部写入 `content.json`）：**

| 后台分区 | 字段内容 |
|---|---|
| 02 · 顶部滑动字幕 | `ticker`：一条一行；前台自动拼成一行，用不间断空格分隔后自动重复铺满整条并循环滚动 |
| 03 · 标题与描述 | `meta.title`、`meta.description`（同时更新 `document.title` 与 description/og 描述） |
| 04 · 首屏 Hero | 眉题、标题前半句、名字、账号、身份短句、自我介绍、标签（标签可增减行） |
| 05 · 关于我 | 区块标题/副标题、名片标题、正文段落、4 条资料卡、currently 标题与 4 条近况、成分表标题/标签/底部小字、署名 |
| 06 · 喜欢的东西 | 4 张喜好卡的标题、说明、底部小标签（图标与配色按 1–4 顺序固定） |
| 07 · 照片墙 | 区块标题/副标题、3 条拍立得图注、收尾说明（**真实照片文件仍按 4.2 手动替换**） |
| 08 · 留言便签 | 标题/副标题、输入框占位与提示、两张固定便签的文字与署名 |
| 09 · 找到我 / 页脚 | 「找到我」标题/正文/脚注；页脚版权行、标语、更新日期 |

不在后台范围：GitHub 外链地址、导航/按钮等固定结构与图标、照片与贴纸文件替换、配色与 CSS 布局（这些按下表直接改代码或素材）。

> **重要**：前台的可编辑文案以 `content.json` 为准。只改 `index.html` 里对应的默认文字不会覆盖 `content.json` 里的旧值——请用后台改，或直接改 `content.json` 并提交。
>
> **安全**：`admin.html` 本身是公开静态页面、不含任何密钥；Token 只保存在你的浏览器里，保存时直接请求 `api.github.com`，不经过第三方服务器。不要在公共电脑勾选「记住」；不用时建议到 GitHub 设置里吊销 Token，或换成仅授权此仓库的细粒度 Token。

### 4.2 照片墙替换步骤

照片墙位于 `index.html` 的 `<!-- Photos -->` 注释下方：`<div class="photo-wall" id="photoWall">` 里现在有 3 个 `<figure class="polaroid polaroid-1/2/3">`，每个里面有一个占位槽：

```html
<div class="photo-slot slot-lav" data-photo-slot="1" role="img" aria-label="照片位 1：正在冲印中">
  <img src="assets/stickers/camera.svg" alt="" aria-hidden="true" width="78" height="78">
  <span>照片 01<small>正在冲印中…</small></span>
</div>
```

按下面 6 步换成真实照片（以 1 号槽为例）：

1. **放照片**：把照片放进 `assets/photos/`，例如 `assets/photos/photo-01.jpg`。建议 JPG（或 WebP），横图 4:3 左右最合适——槽位比例是 `aspect-ratio: 4 / 3.35`，照片会被 `object-fit: cover` 等比裁切填满。宽度 1200–1600px、单张 300–500 KB 以内足够；文件名用小写英文/数字，避免空格和中文。
2. **加 `has-photo` 类**：找到对应槽位（`data-photo-slot="1"` 的是 `slot-lav`，`2` 是 `slot-butter`，`3` 是 `slot-peach`），把 `class` 改成 `photo-slot slot-lav has-photo`。`style.css` 已有 `.photo-slot.has-photo` 规则：去掉虚线边框与内边距、改为深靛实线边框、让照片铺满。
3. **用真实图片替换占位内容**：删掉槽位里的占位贴纸 `<img>` 和 `<span>照片 0N…</span>`，换成下面这段（**`photo-real` 类必须保留**，否则会被 `.photo-slot img { width:72px; height:72px }` 规则压成小图标；同时去掉原来的 `role="img"` 与 `aria-label`，因为现在里面是真实的 `<img>`）：

   ```html
   <div class="photo-slot slot-lav has-photo" data-photo-slot="1">
     <img class="photo-real" src="assets/photos/photo-01.jpg"
          alt="照片内容的中文描述（换成这张照片实际拍到的内容）"
          width="1200" height="900" loading="lazy" decoding="async">
   </div>
   ```

   `width` / `height` 填图片真实像素尺寸（用于预留比例、防止布局跳动）；`alt` 写有意义的描述。
4. **更新图注**：把该 `<figure>` 里的 `<figcaption>` 占位句（如「— 留一格给好看的光 —」）改成这张照片的说明文字。
5. **改收尾文案**：3 张都替换完后，把 `<p class="photo-note">…照片还没到齐，等它们到了，这里就会亮起来。</p>` 改成合适的话或直接删除；照片墙标题 `#photosTitle`「照片还在冲印中…」和副标题 `.section-sub` 也可按需改成「我的照片」之类。
6. **本地验证**：刷新本地预览，确认照片铺满槽位、不变形不溢出、无横向滚动条；手机宽度也看一眼。

> **注意**：照片墙标题、副标题、三个拍立得图注和收尾说明都由 `content.json` 的 `photos` 字段在加载后覆盖（`index.html` 里的文字只是兜底）。替换照片时，图注/标题请同时在后台「07 · 照片墙」里改，或直接改 `content.json`，否则线上仍显示旧文案。

增删照片位：复制/删除整个 `<figure class="polaroid polaroid-N">` 块即可，保持 `polaroid-N` 与 `data-photo-slot="N"` 序号不重复，网格会自动排布（桌面端 3 列）。`style.css` 里为 `.polaroid-1/2/3` 写了轻微旋转角度，若新增 4 号可在 CSS 里补一条相应规则（不补也能正常显示）。

### 4.3 文案与链接入口

顶部滑动字幕与主要区块文案已由 `content.json` 驱动，优先用后台（4.1）修改。品牌名、导航、按钮、区块小标题、图标等固定元素仍在 `index.html` 里；直接改 HTML 时按下面位置定位（其中带 `data-text` 的默认文字只是首屏/读取失败时的兜底，线上以 `content.json` 为准）：

| 要改什么 | 位置 |
|---|---|
| 页面标题 / 描述 / 社交卡片元数据 | 标题与描述用后台「页面标题与描述」（写入 `content.json` 的 `meta`）；`og:url`、`og:image` 仍是 `<head>` 里的固定元数据，换仓库名或域名时手改 |
| 顶部滑动字幕 | 后台「02 · 顶部滑动字幕」（`content.json` 的 `ticker`）；`index.html` 里 `.ticker-track` 两份 `<span>` 只是默认兜底文案 |
| 品牌名 / 导航 / 按钮 / 区块小标题 | `index.html` 的 `.nav-brand`、`.nav-links`、`.hero-actions`、`.section-kicker` 等固定结构；改导航时 `href="#区块id"` 与 `data-nav="区块id"` 要对应 |
| Hero / 关于我 / 喜欢的东西 / 照片墙 / 留言 / 找到我 / 页脚的主要文案 | 后台对应分区（写入 `content.json`）；`index.html` 中带 `data-text` / `data-photo-caption` 的元素只是无 JS 或读取失败时的默认兜底 |
| 手账主视觉图注 | `.scrapbook-figure figcaption`（固定文案，不在后台） |
| 照片墙真实照片与相框结构 | 见 4.2，仍要改 `index.html` + 上传 `assets/photos/` |
| 留言字数 / 张数上限 | 改 `index.html` 的 `maxlength="80"` 与 `app.js` 的 `GB_MAX`（默认 24）、`GB_LENGTH`（默认 80）；常规占位/提示/固定便签文字在后台「留言便签」里改 |
| 外链 | 只有 GitHub 主页 `https://github.com/cny919191`（Hero 按钮、找到我按钮）和仓库 `https://github.com/cny919191/xiaoxia`（页脚 source 链接）；若仓库改名，同时改 `og:url` 与 `og:image` |
| 新增导航区块 | 在 `.nav-links` 加 `<a href="#新id" data-nav="新id">`，给新 `<section>` 设同 `id`，并把该 `id` 加进 `app.js` 里 `sections = [...]` 数组 |
| 滚动高亮阈值 / 回顶按钮出现时机 | `app.js` 的 `updateScrollUI()`：探测偏移 `150`、滚到距底 `4px` 内视为最后一节、回顶出现阈值 `520` |

### 4.4 配色与样式修改入口

- **全站主色**：`style.css` 顶部 `:root` 的 CSS 变量集中管理——`--ink`（深靛描边/主文字 `#2a2442`）、`--indigo`、`--paper`、`--cream`、`--lav`、`--lav-light`、`--butter`、`--peach`、`--rose`、`--rose-deep`、`--mint`、`--sky` 等。改变量即可换掉大部分配色，不必动 HTML。
- **字体栈**：同上 `:root` 的 `--font-sans` / `--font-serif` / `--font-mono`。
- **贴纸与徽章的颜色写在 SVG 里**：它们是独立素材，需编辑 `assets/stickers/*.svg`、`assets/blinkies/*.svg` 中对应的十六进制色值（或用编辑器批量替换），调色板见 `assets/stickers/README.md`。
- **主视觉** `assets/scrapbook.svg` 的配色同样内嵌在 SVG 中，单独编辑。

---

## 5. 本地预览与 GitHub Pages 部署

### 5.1 本地预览

在项目目录 `D:\python\项目文件\小夏介绍站\` 下运行：

```powershell
python -m http.server 8766 --bind 127.0.0.1
```

然后用浏览器打开 <http://127.0.0.1:8766/> 。（若系统里 `python` 不是可用命令，换成 `py -3 -m http.server 8766 --bind 127.0.0.1` 或本机 Python 解释器的完整路径；停止服务按 `Ctrl+C`。换端口时注意 localStorage 数据按 origin 隔离，便签会「看不到」旧的，见 7.2。）

也可以直接双击 `index.html` 用 `file://` 打开浏览，但这种方式浏览器会禁止读取 `content.json`，页面只显示 HTML 里的默认兜底文案、后台也不可用；要检查可编辑文案或后台，请使用上面的本地 HTTP 服务或线上地址。

### 5.2 部署到 GitHub Pages

仓库：<https://github.com/cny919191/xiaoxia>，页面地址：<https://cny919191.github.io/xiaoxia/>

仓库已配置为 **GitHub Actions 部署模式**（Settings → Pages 的 Source 为 **GitHub Actions**，对应仓库根目录的 `.github/workflows/pages.yml`）：

1. 确认仓库 `main` 分支根目录直接就是本项目内容（`index.html`、`style.css`、`app.js`、`README.md`、`assets/`、`.github/` 都在根目录，**不要多套一层 `小夏介绍站/` 子目录**）。
2. 每次向 `main` 推送后，`.github/workflows/pages.yml` 会自动执行：checkout → configure-pages → upload-pages-artifact（上传整个仓库根目录）→ deploy-pages。不需要手动改 Pages 的 Branch 选项。
3. 也可以到仓库 **Actions** 页手动运行 **Deploy site to Pages**（`workflow_dispatch`），或查看最近一次运行日志。GitHub-hosted runner 偶尔会排队，遇到 `Queued` 时耐心等待或重新运行即可。
4. 部署完成后访问 <https://cny919191.github.io/xiaoxia/> 。首次访问如显示 404，稍等片刻刷新，或到 Actions / Settings → Pages 查看状态。
5. 页面内 `og:url`、`og:image` 已按该地址写死（`https://cny919191.github.io/xiaoxia/` 与 `.../assets/portrait.jpg`）；若将来换仓库名或自定义域名，需同步修改 `index.html` `<head>` 里这两处。

### 5.3 以后如何更新

- **改完本地文件 → 推送到 `main` 分支**，会触发 `.github/workflows/pages.yml` 自动重新部署，等一两分钟刷新线上页面即可（样式/脚本有缓存时按 `Ctrl+F5` 强制刷新）。

  ```powershell
  git add -A
  git commit -m "更新说明（例如：替换照片墙 1 号照片）"
  git push origin main
  ```

  不熟悉 git 时，也可在 GitHub 仓库网页上直接上传并替换对应文件。
- 推送前先在本地预览自测：照片是否显示、便签能否贴/删、导航高亮和回顶是否正常、控制台有无报错。
- 只提交站点文件：不要把测试目录、临时脚本、带水印的旧栅格素材推上去；`.github/workflows/pages.yml` 与 `assets/photos/README.md` 需要保留。

---

## 6. 素材与致谢

### 6.1 人物画像（用户提供）

- `assets/portrait.webp`（主用，约 80 KB）与 `assets/portrait.jpg`（回退 / `og:image`，约 152 KB），均为 **1200×1200**。
- 来源：**用户提供的作品**，在页面上通过 `<picture>` 以 WebP 优先、JPG 回退展示，并设置了 `width="1200" height="1200"` 预留比例。若要更换画像，保持这两个文件名（或同步修改 `index.html` 中的引用）并尽量维持正方形、1200×1200 左右。

### 6.2 SVG 贴纸与 Blinkies（子 agent `xiaoxia-artist` 原创）

- `assets/stickers/` 下 10 个贴纸（star、sparkle、bow、moon、flower、heart、cloud、cat、camera、stamp）、`preview.png` 以及 `assets/blinkies/` 下 4 枚像素徽章，全部由子 agent **`xiaoxia-artist`** 用 SVG 代码原创手写绘制：纯矢量、无外部引用、无脚本、无版权角色，不含任何 AI 生图水印。
- 风格：StrawPage / 复古个人主页手账贴纸 + 梦幻暮色；配色与每个贴纸的推荐用途见 `assets/stickers/README.md`。

### 6.3 主视觉 `assets/scrapbook.svg`（step-5 手写原创 SVG）

- `assets/scrapbook.svg`（1536×1024，约 16 KB）是手账拼贴插画（薰衣草紫格纹上贴着月亮、星星、爱心、拍立得相框、雏菊、小相机、磁带与云朵），由子 agent **step-5** 手写**纯原创 SVG** 完成，**不含任何 AI 生图水印**；页面中的 `<use href="#…">` 均为文件内部引用，不产生外部请求。
- 展示位置：`index.html` 中 `<!-- Scrapbook spread · step-5 手写 SVG 主视觉 -->` 下的 `<section class="scrapbook">`。

### 6.4 曾生成的带水印栅格图：不用于网站、不部署

- 构建过程中曾用生图工具生成过带 AI 水印的拼贴栅格图（以及派生的 png / webp / jpg 版本）。**这些带水印的栅格图不用于网站、不进仓库、不部署**，已归入测试目录 `测试文件\小夏介绍站构建\`（如 `unused-raster/`、`generated-source/` 等）留档。
- 最终站点的主视觉只有无水印的 `assets/scrapbook.svg`；请勿把任何 `assets/generated/`、`assets/scrapbook.webp`、`assets/scrapbook.jpg` 一类旧产物加回站点。

### 6.5 代码与第三方

- `index.html`、`style.css`、`app.js` 及本 README 为项目手写原创；无第三方库、无框架、无图标包、无外部字体文件、无外部图片请求。
- 感谢江小夏提供的画像素材与清晰的需求约束（含「不要声音」这一条），感谢 step-5 与 xiaoxia-artist 的素材产出。

---

## 7. 验收与已知事项

### 7.1 验收

- 目标浏览器：**Firefox 162.0.2**（页脚也写着 “Best viewed with Firefox”）；整站交互验收在 Firefox 上完成，Chromium / Edge 未单独做整站回归；不支持 IE。
- **最终断言数量与通过情况以 `测试文件\小夏介绍站构建\result.json` 为准**（工作区路径：`D:\python\测试文件\小夏介绍站构建\result.json`）。本 README 不抄录、不估算断言数字——数字会随验收脚本调整而变化，请直接查看该文件。
- 后台相关验收结果也放在同一目录：`content_override_result.json`（改 `content.json` 后前台各区块覆盖）、`admin_local_result.json`（后台表单/预览/校验/移动端）、`admin_save_result.json`（后台真实提交到临时分支 `admin-test` 后即删除，不动 `main`）。
- 测试目录 `测试文件\小夏介绍站构建\` 里还留有验收脚本、截图与生成记录（如 `verify_xiaoxia.mjs`、`verify_admin_local.mjs`、`verify_admin_save.mjs`、`verify_content_override.mjs`、`shoot_xiaoxia.mjs` 等），复验或追溯素材来源时看那里；这些文件不属于站点，不部署。

### 7.2 已知事项与限制

1. **便签只保存在本机浏览器**：留言数据存在访客本机的 `localStorage`（键 `xiaoxia.guestbook.v1`），不会同步到其他设备，也不会被站主看到——其他人访问页面时看到的只有他们自己的便签。换浏览器、换设备、清除站点数据/缓存，或使用无痕模式后关闭，便签都会丢失。页面里两张固定欢迎便签写死在 HTML 中，不受影响。请提醒访客不要在便签里写重要秘密。
2. **localStorage 按 origin 隔离**：直接双击 `file://` 打开、`http://127.0.0.1:8766/`、`http://127.0.0.1:其他端口/`、`https://cny919191.github.io/xiaoxia/` 各自是不同 origin，彼此的便签互不可见；换端口/换地址后「原来的便签不见了」属于浏览器机制，不是 bug。
3. **照片墙仍是占位**：3 个槽位目前显示「照片 0N 正在冲印中…」，`assets/photos/` 里目前只有放置说明 `README.md`，等待用户提供真实照片后按 4.2 替换；照片墙标题/图注的文案由 `content.json` 的 `photos` 字段覆盖，替换照片时请在后台或 `content.json` 同步改文案。
4. **无声音/无音频是用户明确要求**：页面没有任何播放器、点歌台、背景音乐、音效、`<audio>` 或 Web Audio 代码；后续维护请保持这一点。**如以后想新增任何声音功能，请先重新征得用户同意。**
5. **没有暗黑模式**：仅浅色手账主题，无主题切换，不随系统外观变化。
6. **字体来自系统回退**：不加载外部字体，不同系统/未安装 Noto、雅黑、苹方等字体时字形会有细微差异，属预期现象。
7. **贴纸/徽章/主视觉是 SVG**：请保持 SVG 原样使用，不要替换成带白底的栅格图（会破坏透明叠加效果）；4 枚 blinkies 设计显示尺寸为 88×31，若要放大展示请加 `image-rendering: pixelated`，不要直接大幅放大发虚/糊掉。
8. **页脚更新日期是手写的**：「last updated 2026.12.31」可在后台「找到我 / 页脚」里改，属于固定文本，不会自动变化；更新内容后记得顺手改。
9. **`og:url` / `og:image` 是绝对地址**：换仓库名或自定义域名时需同步修改，否则社交卡片预览会指向旧地址。
10. **个人信息边界**：页面只公开 GitHub 账号 `cny919191` 与昵称「江小夏」，没有邮箱、住址、其他社交账号；请勿自行向页面补充未经用户确认的个人信息。
11. **无后端、无审核**：便签没有服务器存储、没有内容审核与防刷机制，仅适合朋友间轻松留言；不要把该便签墙当作正式留言系统或数据收集工具。
12. **页面文案由 `content.json` 驱动**：`file://` 直接双击打开时浏览器禁止 `fetch`，只会显示 HTML 里的默认兜底文案，修改 `content.json` 不生效，后台也不能用；线上 `https://cny919191.github.io/xiaoxia/` 与本地 HTTP 服务正常。若直接改 HTML 而不改 `content.json`，线上旧值仍会覆盖对应文案——请用后台（4.1）或同步修改。
13. **后台是公开静态页**：任何人知道 `/admin.html` 地址都能打开页面，但没有 Token 无法提交；Token 只存在操作者浏览器，保存时直接发请求到 `api.github.com`。不要在公共电脑勾选「记住 Token」，用后建议吊销。后台只改 `content.json`，不能上传照片或改样式；照片按 4.2 手动替换。
14. **后台保存后的上线延迟**：提交成功后要等 GitHub Actions 的 Pages workflow 完成才上线；后台会轮询线上 `content.json` 约 2 分钟，超时会提示查看 Actions。若 GitHub Actions 正在排队，请耐心等待或手动重跑 workflow。
15. **后台本地存储**：「记住 Token」才写入 `localStorage`（键 `xiaoxia.admin.token`），不勾时写入 `sessionStorage`、关闭标签页即失效；「导出 JSON」只导出当前编辑内容，不包含 Token；导入 JSON 后需要再点「保存并发布」才会写回 GitHub。
