# 小夏的小宇宙 · 项目 README

> 江小夏（XiaoXia）的个人介绍页：采用 StyleKit「macOS 毛玻璃 / macOS Vibrancy」视觉主题——三层深灰 + 系统级背景模糊 + Georgia 衬线标题，保留原创手绘与可编辑内容系统。
>
> - 仓库：<https://github.com/cny919191/xiaoxia>
> - GitHub Pages 地址：<https://cny919191.github.io/xiaoxia/>
> - 编辑后台：<https://cny919191.github.io/xiaoxia/admin.html>（改全站文案与顶部滑动字幕；在浏览器里填入只授权本仓库的 GitHub Token 即可保存）
> - 目标浏览器：Firefox 162.0.2（整站交互验收完成；使用标准 Web API，Chromium / Edge 未单独做整站回归）

---

## 1. 项目简介

「小夏的小宇宙」是一个**单页纯静态个人主页**，用原生 HTML + CSS + JavaScript 手写而成：无框架、无构建步骤、无第三方脚本；留言板数据由仓库自带的 GitHub Actions 生成同源 `guestbook.json`，页面本身不依赖外部接口即可显示公开留言。页面结构与布局在 `index.html` / `style.css` / `app.js`，可编辑的站内文案与顶部字幕集中放在 `content.json`（前台加载后覆盖 HTML 里的默认兜底文案；后台 `admin.html` 可修改并提交它）。视觉主题由后加载的 `macos-vibrancy.css`（前台）与 `admin-macos-vibrancy.css`（后台）覆盖为 StyleKit「macOS 毛玻璃 / macOS Vibrancy」。整个站点只有这些静态文件和 `assets/` 下的图片素材，克隆或拷贝目录即可运行，也可以直接托管到 GitHub Pages。

页面从上到下依次是：

1. 顶部跑马灯装饰条
2. 吸顶导航（关于我 / 喜欢的东西 / 照片墙 / 留言便签 / 找到我）
3. Hero 人物卡：人物画像 + 名字 + 简介 + 标签 + 两个按钮
4. 手账拼贴主视觉（`assets/scrapbook.svg`，手写原创 SVG）
5. `01 · about me` 关于我（自述卡 + currently 卡片 + 成分表标签）
6. `02 · my favorite things` 喜欢的东西（4 张喜好卡 + 4 枚 blinkie 徽章墙）
7. `03 · photo wall` 照片墙（3 个拍立得槽位，目前为占位）
8. `04 · guestbook` 留言便签墙（公开 GitHub Issues 存储，所有人可看）
9. `05 · say hello` 找到我（只放 GitHub 链接与站内锚点）
10. 页脚（邮票贴纸、版权、更新时间）+ 右下角回顶按钮

站点没有统计、没有广告、没有追踪脚本；页面中只出现 GitHub 账号 `cny919191` 与昵称「江小夏」，没有邮箱、地址或其他社交账号。

---

## 2. 最终功能与无声音说明

### 2.1 纯静态、无构建、最小外部请求

- 页面本身只加载同目录下的 `style.css`、`macos-vibrancy.css`、`app.js`、`guestbook.json` 和 `assets/` 里的本地文件；不加载任何外部字体、图片、脚本、CSS 或统计服务。留言板会同时尝试 GitHub Issues 公开 API（`https://api.github.com/repos/cny919191/xiaoxia/issues`）以尽快拿到新留言，并在 API 限流/失败时自动回退到同源 `guestbook.json`；不加载第三方评论脚本，不使用 Cookie 或统计。
- `index.html` 里的 `https://` 字样只有两类：**外链按钮**（GitHub 主页 / 仓库，需点击才跳转）和 `<head>` 里的 `og:url` / `og:image` 元数据（仅给社交平台抓取用），页面加载时不会请求它们；另外内联 favicon 里有一个 `http://www.w3.org/2000/svg` 的 XML 命名空间，同样不产生任何请求。
- favicon 是内联 `data:image/svg+xml`，同样不产生请求。
- 留言板公开读取时使用同源 `guestbook.json`（由 `.github/workflows/pages.yml` 在 Issue 变化时用 GitHub Actions 生成），并尝试 GitHub REST API 做即时更新；没有自建后端，页面本身无 Cookie、无 Service Worker、无第三方统计。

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
| 编辑后台 | `admin.html` + `admin.css` + `admin.js`，调用 GitHub Contents API 提交 `content.json`，并上传照片到 `assets/photos/`、手账主视觉到 `assets/scrapbook-custom.webp` | 公开静态页面、不含密钥；Token 仅存于操作者浏览器；保存后自动触发 Pages 部署；见 4.1 |
| 吸顶导航高亮 | `app.js` 监听滚动，按区块位置给当前链接加 `is-active` 与 `aria-current="location"` | 覆盖 `about` / `favorites` / `photos` / `guestbook` / `findme`；页面最顶部时不强行高亮；滚到页面底部时高亮「找到我」 |
| 回顶按钮 `#toTop` | `app.js` 切换 `.is-visible` | 页面滚动超过 520px 后出现，点击平滑回到顶部（`prefers-reduced-motion` 下改为瞬间跳转） |
| 人物画像 | `<picture>`：优先 `assets/portrait.webp`，回退 `assets/portrait.jpg` | 两张均为 1200×1200；首屏图带 `fetchpriority="high"` |
| 主视觉 | `<img class="scrapbook-art" src="assets/scrapbook.svg" width="1536" height="1024" loading="lazy">` | 默认是手写原创 SVG（无水印）；`content.json.scrapbook.src` 有合法自定义路径时替换为 `assets/scrapbook-custom.webp`（或 `.jpg`），可在后台「04 · 首屏 Hero」里更换或恢复默认 |
| 照片墙 | 3 张拍立得卡 + `.photo-slot[data-photo-slot="1/2/3"]` 占位 | 默认是「照片 0N 正在冲印中…」占位；`content.json.photos.items[N].src` 有值时显示真实照片，可在后台上传，见第 4 节 |
| 留言便签墙 | `app.js` + GitHub Issues 公开存储 | 读取同源 `guestbook.json`（Actions 生成）并尝试 `api.github.com` 中本仓库标题以 `[留言] ` 开头的 open issue；发帖跳转 GitHub 新建 Issue；规则见 2.4 |
| 找到我 | GitHub 主页外链 + 「留张便签」「回到顶端」站内锚点 | 无其他联系方式 |

### 2.4 留言便签规则

| 项目 | 规则 |
|---|---|
| 存储位置 | **GitHub 仓库 `cny919191/xiaoxia` 的公开 Issues**（需在仓库启用 Issues；已启用）。GitHub Actions 在 Issue 变化（opened/edited/closed/deleted 等）时把 `state=open`、标题以 `[留言] ` 开头且不是 Pull Request 的条目按创建时间倒序写入 `guestbook.json`（最多 100 条）并随 Pages 一起部署；前台优先读这个同源文件，同时尝试 GitHub REST API 以立即拿到新留言 |
| 公开范围 | 所有人（无需登录）都能看到留言；**发布留言需要登录 GitHub**（GitHub 不提供匿名写入 Issue 的接口，静态站点也没有自建后端） |
| 单条长度 | **最多 80 字**（HTML `maxlength="80"`，`app.js` 的 `GB_LENGTH = 80` 会再次压缩连续空白并校验） |
| 发布方式 | 填写留言与颜色后点「贴上去」（或在输入框按回车）：前端校验通过后在新标签页打开 `https://github.com/cny919191/xiaoxia/issues/new?title=…&body=…`（标题为 `[留言] 内容前 30 字`，正文为留言 + 隐藏的颜色标记 `<!-- xiaoxia-guestbook: color=xxx -->`）；访客在 GitHub 登录并提交 Issue 后，回到网站点「刷新公开留言」（Actions 同步通常约 1 分钟，期间若 API 可用会立即显示）即可看到自己的留言 |
| 固定便签 | 留言墙顶部有**两张写死在 HTML 里的欢迎便签**（`.gb-welcome`，署名为「小夏」「小夏的碎碎念」），不占公开留言数量，也没有删除按钮 |
| 公开留言 | 由 Issues 渲染，带 `@GitHub用户名 · 时间` 署名与时间戳，右下角有「GitHub ↗」链接可跳到原 Issue 查看/回复；前台不提供删除别人留言的按钮 |
| 便签颜色 | 三选一：淡紫 `lav`、奶油黄 `butter`、蜜桃粉 `peach`（单选框 `name="noteColor"`）；颜色写入 Issue 正文隐藏标记，前台读取时解析 |
| 管理与删除 | 站主在 GitHub 上关闭（Close）某条 Issue 即可让它从前台列表消失；删除 Issue 则彻底移除；访客可编辑自己创建的 Issue 内容。恶意/不当留言由站主在 GitHub 处理 |
| 空内容/超长 | 不允许空内容，会抖动提示「先写点什么，再贴上去吧～」；超过 80 字会提示精简 |
| 网络与限流 | 读取同源 `guestbook.json` 不受 GitHub API 限额影响；即使未登录 GitHub API 的 60 次/小时/IP 配额用尽，留言板仍会显示 `guestbook.json` 中的数据。只有 GitHub Actions 同步延迟（通常约 1 分钟内）或真正网络异常时才可能看到旧数据/错误提示，可点「↻ 刷新公开留言」重试 |

### 2.5 字体回退策略

按 StyleKit macOS 毛玻璃规范使用三套字体栈，不加载任何外部字体（CSS 中没有 `@font-face`、`@import` 或字体 CDN）；字体栈定义在 `macos-vibrancy.css` 顶部的 `:root` 里：

| 变量 | 字体栈 | 用途 |
|---|---|---|
| `--font-serif` | `"Georgia", "New York", "Times New Roman", serif` | 窗口标题与大标题（display 40px/700、heading 32px/400） |
| `--font-sans` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif` | 正文、控件、菜单、标签（15 / 13 / 11px，400 / 500 / 600） |
| `--font-mono` | `"SF Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` | 代码、路径、数值、顶部字幕与元信息（12 / 13px） |

系统装了 Georgia / SF Pro 就优先用，没有就逐级回退到系统默认字体（Windows 上为 Georgia / Segoe UI / Consolas）：不同操作系统字形会略有差异，但版式不依赖网络，属预期行为。Georgia 标题使用 400 / 700；无衬线正文与控件使用 400 / 500 / 600。

### 2.6 无暗黑模式

站点只有这一套**深色 macOS 毛玻璃主题**（三层深灰 `#1c1c1e` / `#2c2c2e` / `#3a3a3c` + 系统级 `backdrop-filter: blur(40px)`）：规范 Theme 为 dark，不做主题切换、没有 `prefers-color-scheme` 适配，也不随系统外观变化。这是最终设计，不是遗漏。

### 2.7 动效与 `prefers-reduced-motion`

页面保留顶部跑马灯滚动；其余交互遵循规范「只改颜色，200ms ease-out」：按钮悬停提高亮度、按下变暗，导航/侧栏选中切换背景色，输入框聚焦切换描边与光晕；没有位移或缩放过渡。`style.css` 与 `macos-vibrancy.css`、`admin.css` 与 `admin-macos-vibrancy.css` 末尾都有 `@media (prefers-reduced-motion: reduce)` 规则：系统开启「减少动态效果」时，动画与过渡时长被压到 `0.001ms`、跑马灯停止、`scroll-behavior` 改为 `auto`。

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
├── style.css               # 基础结构与布局样式（含响应式、reduced-motion）
├── macos-vibrancy.css      # StyleKit「macOS 毛玻璃」主题层：设计令牌、毛玻璃材质、圆角、字体、组件覆盖
├── app.js                  # 交互：读取 content.json 填充文案、留言便签、吸顶导航高亮、回顶按钮
├── content.json            # 可编辑文案：meta / 顶部字幕 / hero / about / favorites / photos / guestbook / findme / footer
├── admin.html              # 编辑后台页面（表单 + 预览 + 保存发布）
├── admin.css               # 后台基础结构与布局样式
├── admin-macos-vibrancy.css # 后台的 StyleKit「macOS 毛玻璃」主题层：Vibrancy 侧边栏与工具栏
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

- 主视觉默认使用 `assets/scrapbook.svg`；后台替换自定义主视觉时会另存为 `assets/scrapbook-custom.webp`（或 `.jpg`），由 `content.json.scrapbook.src` 引用。仓库中不应出现 `assets/generated/`、`assets/scrapbook.webp`、`assets/scrapbook.jpg` 等旧的带水印栅格产物（已归档到测试目录，不部署，见 6.4）。
- `assets/stickers/` 里每个贴纸 viewBox 为 `0 0 128 128`（`stamp.svg` 为 `0 0 120 140`），透明背景；`assets/blinkies/` 每个 `viewBox="0 0 176 62"`，页面按 `width="88" height="31"` 显示。更多细节见 `assets/stickers/README.md`。
- 贴纸/徽章被 `index.html` 多处引用（Hero 装饰、about、favorites、照片墙占位、留言墙图钉、找到我、页脚、回顶按钮）；改文件名时需同步改 `index.html` 里的引用。

---

## 4. 更新与维护

### 4.1 用后台修改全站文案、顶部滑动字幕与照片（推荐）

后台地址：<https://cny919191.github.io/xiaoxia/admin.html>（也可以本地用 `http://127.0.0.1:8766/admin.html` 打开；未放在前台导航里，知道地址即可）。

**第一次使用前准备 Token：**

1. 登录 GitHub，打开 **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**。
2. **Repository access** 选 `Only select repositories`，只勾 `cny919191/xiaoxia`。
3. **Repository permissions**：`Contents` → **Read and write**；`Metadata` → **Read-only**（会自动选中）；其它保持 `No access`。
4. 点 **Generate token** 并复制（`github_pat_…`）。如果想省事，经典 PAT 勾选 `repo` 也能用，但它权限更宽，用完更应尽快吊销。
5. 打开后台 →「01 · 发布设置」→ 贴入 Token。**公共电脑不要勾「记住 Token」**；不勾时只保存在当前标签页的 `sessionStorage`，关掉浏览器就没了。点「清除已保存的 Token」可随时清除。

**怎么改、怎么发布：**

- 在后台右侧直接改文字；顶部滑动字幕在「02 · 顶部滑动字幕」里，**每行一条**，下方有实时预览。
- 照片在「07 · 照片墙」：每个相框卡片点「选择照片 / 更换照片」，选本地图片后（JPG / PNG / WebP 等，≤ 25 MB）会弹出**裁剪 / 缩放窗口**：在预览框中拖动图片调整位置，用滑块或鼠标滚轮缩放（100%–300%），点「重置构图」恢复居中，按相框 **4 : 3.35** 比例显示裁切预览；点「完成裁剪」后浏览器会按实际裁剪区域输出最长边 ≤ 1600px 的 WebP（必要时继续降质量/降分辨率，目标 ≤ 800 KB），卡片里立即显示裁好的预览。点「移除照片」可把该相框恢复成「正在冲印中…」占位。选好的照片会显示「待保存」，**不会立刻上传**，点「保存并发布」时才上传。
- 改完点右上角 **保存并发布**（或按 `Ctrl + S`）。后台会先把有变动的照片以 `assets/photos/photo-1.webp`（或 `.jpg`）传到仓库，再把新的 `content.json` 通过 GitHub Contents API 提交到仓库 `main`（照片地址写在 `photos.items[N].src`，带 `?v=时间戳` 避开浏览器缓存），并自动触发 `.github/workflows/pages.yml` 重新部署。
- 提交后页面顶部先显示「已提交 · 等待部署」，后台随后每 5 秒检查线上 `content.json`，通常 1–2 分钟会变成「已发布并上线 ✓」。若超过两分钟仍显示排队，可点提示里的 Actions 链接查看部署进度。
- 「04 · 首屏 Hero」底部还有「手账主视觉（首屏下方大图）」编辑器：点「选择图片 / 更换主视觉」选本地图片后会打开裁剪窗口，按 **3 : 2** 比例拖动 / 缩放构图，点「完成裁剪」后输出最长边 ≤ 1800px 的 WebP（目标 ≤ 900 KB）；可编辑图片描述（alt）、手账小标题和图注；点「恢复默认插画」可清空自定义图并回到内置 `assets/scrapbook.svg`。保存时上传到 `assets/scrapbook-custom.webp`（或 `.jpg`），并把地址写入 `content.json.scrapbook.src`。
- 左侧提供「导出 JSON 备份 / 导入 JSON / 撤销未保存修改」，方便离线保存或恢复（导出/导入的 JSON 只包含 `photos.items[N].src` 与 `scrapbook.src` 路径，**不包含图片本身**；导入后图片仍需能通过原路径访问，或重新选择照片 / 主视觉）。修改后尚未保存就离开页面时，浏览器会弹出确认。

**后台可编辑范围（全部写入 `content.json`）：**

| 后台分区 | 字段内容 |
|---|---|
| 02 · 顶部滑动字幕 | `ticker`：一条一行；前台自动拼成一行，用不间断空格分隔后自动重复铺满整条并循环滚动 |
| 03 · 标题与描述 | `meta.title`、`meta.description`（同时更新 `document.title` 与 description/og 描述） |
| 04 · 首屏 Hero | 眉题、标题前半句、名字、账号、身份短句、自我介绍、标签（标签可增减行）；底部「手账主视觉」可更换 / 恢复默认图片，并修改 `scrapbook.alt`、`scrapbook.kicker`、`scrapbook.caption` |
| 05 · 关于我 | 区块标题/副标题、名片标题、正文段落、4 条资料卡、currently 标题与 4 条近况、成分表标题/标签/底部小字、署名 |
| 06 · 喜欢的东西 | 4 张喜好卡的标题、说明、底部小标签（图标与配色按 1–4 顺序固定） |
| 07 · 照片墙 | 3 个相框的选择 / 更换 / 移除照片（上传到 `assets/photos/photo-1..3.webp`，写入 `photos.items`）、区块标题/副标题、3 条拍立得图注、收尾说明 |
| 08 · 留言便签 | 标题/副标题、输入框占位与提示、两张固定便签的文字与署名 |
| 09 · 找到我 / 页脚 | 「找到我」标题/正文/脚注；页脚版权行、标语、更新日期 |

不在后台范围：GitHub 外链地址、导航/按钮等固定结构与图标、贴纸与徽章等固定素材、配色与 CSS 布局（这些按下表直接改代码或素材）。

> **手账主视觉说明**：默认大图 `assets/scrapbook.svg` 本身不会被后台修改或覆盖；选择自定义图片后会另存为 `assets/scrapbook-custom.webp`（或 `.jpg`）并由 `content.json.scrapbook.src` 引用（带 `?v=` 版本参数）。前台只接受 `assets/scrapbook-custom.webp` / `assets/scrapbook-custom.jpg`（可带 `?v=`）这一种路径，其他外链或非法路径会被忽略并继续显示默认插画。点「恢复默认插画」保存后 `scrapbook.src` 变回空字符串，页面回到默认 SVG；仓库里已上传的自定义文件不会自动删除。要**编辑默认 SVG 的内容本身**，仍需直接修改 `assets/scrapbook.svg`。

> **重要**：前台的可编辑文案以 `content.json` 为准。只改 `index.html` 里对应的默认文字不会覆盖 `content.json` 里的旧值——请用后台改，或直接改 `content.json` 并提交。
>
> **安全**：`admin.html` 本身是公开静态页面、不含任何密钥；Token 只保存在你的浏览器里，保存时直接请求 `api.github.com`，不经过第三方服务器。不要在公共电脑勾选「记住」；不用时建议到 GitHub 设置里吊销 Token，或换成仅授权此仓库的细粒度 Token。

### 4.2 照片墙：在后台更换照片（推荐）

照片墙由 `content.json` 的 `photos.items` 驱动：

```json
"items": [
  { "src": "assets/photos/photo-1.webp?v=1767190000000" },
  { "src": "" },
  { "src": "" }
]
```

`src` 为空字符串时显示「正在冲印中…」占位；有值时前台会按槽位顺序（`data-photo-slot="1/2/3"`）把对应图片渲染成 `img.photo-real` 铺满相框。`src` 只接受 `assets/photos/` 下的图片相对路径，外链、`javascript:`、含 `..` 的路径都会被忽略并保持占位。

**后台操作步骤：**

1. 打开 <https://cny919191.github.io/xiaoxia/admin.html>，点左侧「07 · 照片墙」。
2. 在对应照片卡片（照片 01 / 02 / 03）点「选择照片」或「更换照片」，选一张本地图片。支持 JPG / PNG / WebP 等常见图片，单张原始文件 ≤ 25 MB。
3. 选图后会打开裁剪窗口：在 4 : 3.35 的预览框中拖动图片调整位置，用滑块或鼠标滚轮缩放（100%–300%），「重置构图」恢复 100% 居中；确认后点「完成裁剪」。后台按裁剪区域输出最长边 ≤ 1600px 的 WebP（浏览器不支持 WebP 时退回 JPEG），画布先填白底，透明 PNG 不会变黑；质量从 0.86 起，若仍超过 800 KB 会继续降质量/分辨率。
4. 想换一张就再点「更换照片」；想变回占位就点「移除照片」并把修改保存。
5. 改好图注（「拍立得图注」三行分别对应三张）和标题后，点右上角「保存并发布」。后台会先上传照片到 `assets/photos/photo-1.webp`（按槽位固定文件名，重新上传会覆盖同一个路径），再提交 `content.json`，其中 `photos.items[N].src` 写成 `assets/photos/photo-1.webp?v=时间戳`（`?v=` 用于避开浏览器缓存）。
6. 等状态变成「已发布并上线 ✓」后刷新前台即可看到。前台相框比例是 `aspect-ratio: 4 / 3.35`，上传的照片已经按这个比例裁好，不会再被二次裁切；裁剪窗口里看到的就是最终画面。

> **说明**
> - 上传的 `?v=` 时间戳每次发布都会更新；不要手动删掉查询参数，否则可能短时间看到旧图。
> - 「移除照片」只会清空 `photos.items[N].src` 并在页面上恢复占位，不会删除仓库里已上传的 `assets/photos/photo-N.*` 文件（留着不碍事，也方便以后恢复）；如确实要清理，可在 GitHub 仓库里手动删除。
> - 后台需要 Token 具备 `Contents: Read and write` 权限（和提交 `content.json` 是同一个权限），不需要额外授权。
> - 照片文件上传失败或 `content.json` 提交失败时，页面会报错并保留你选好的本地预览，可以直接重试「保存并发布」。

**手动替换（不使用后台时的备用方案）：**

照片墙的 3 个相框结构仍在 `index.html` 的 `<!-- Photos -->` → `<div class="photo-wall" id="photoWall">` 里，每个 `<figure class="polaroid polaroid-N">` 内是占位槽 `div.photo-slot[data-photo-slot="N"]`。前台加载 `content.json` 后会按 `photos.items[N].src` 动态插入 `img.photo-real` 并加上 `has-photo` 类；所以你只需把图片放进 `assets/photos/` 并在 `content.json` 里填 `items[N].src`（同时用 `captions` 改图注）即可，不需要改 HTML 的占位结构。

如果是要**新增第 4 个相框**，才需要复制一份 `<figure class="polaroid">` 结构（保持 `data-photo-slot` 与 `polaroid-N` 序号不重复）、在 `content.json.photos.items` 和 `photos.captions` 各补一项，并在 `style.css` 的 `.polaroid-1/2/3` 旁补一条 `.polaroid-4` 旋转角度；后台目前固定管理 3 个相框。

### 4.3 文案与链接入口

顶部滑动字幕与主要区块文案已由 `content.json` 驱动，优先用后台（4.1）修改。品牌名、导航、按钮、区块小标题、图标等固定元素仍在 `index.html` 里；直接改 HTML 时按下面位置定位（其中带 `data-text` 的默认文字只是首屏/读取失败时的兜底，线上以 `content.json` 为准）：

| 要改什么 | 位置 |
|---|---|
| 页面标题 / 描述 / 社交卡片元数据 | 标题与描述用后台「页面标题与描述」（写入 `content.json` 的 `meta`）；`og:url`、`og:image` 仍是 `<head>` 里的固定元数据，换仓库名或域名时手改 |
| 顶部滑动字幕 | 后台「02 · 顶部滑动字幕」（`content.json` 的 `ticker`）；`index.html` 里 `.ticker-track` 两份 `<span>` 只是默认兜底文案 |
| 品牌名 / 导航 / 按钮 / 区块小标题 | `index.html` 的 `.nav-brand`、`.nav-links`、`.hero-actions`、`.section-kicker` 等固定结构；改导航时 `href="#区块id"` 与 `data-nav="区块id"` 要对应 |
| Hero / 关于我 / 喜欢的东西 / 照片墙 / 留言 / 找到我 / 页脚的主要文案 | 后台对应分区（写入 `content.json`）；`index.html` 中带 `data-text` / `data-photo-caption` 的元素只是无 JS 或读取失败时的默认兜底 |
| 手账主视觉（图片 / 描述 / 小标题 / 图注） | 后台「04 · 首屏 Hero」底部的「手账主视觉」编辑器（`content.json.scrapbook`）；`index.html` 里 `.scrapbook-figure img` 与 `<figcaption>` 只是默认兜底，改默认 SVG 文件本身才需要动 `assets/scrapbook.svg` |
| 照片墙真实照片与相框结构 | 照片用后台「07 · 照片墙」上传/移除（写入 `content.json.photos.items` 与 `assets/photos/`）；相框 HTML 结构只在新增/删除相框时改，见 4.2 |
| 留言字数 / 数量上限 | 改 `index.html` 的 `maxlength="80"` 与 `app.js` 的 `GB_LENGTH`（默认 80）、`GB_MAX`（默认读取最近 100 条）；常规占位/提示/固定便签文字在后台「留言便签」里改 |
| 外链 | 只有 GitHub 主页 `https://github.com/cny919191`（Hero 按钮、找到我按钮）和仓库 `https://github.com/cny919191/xiaoxia`（页脚 source 链接）；若仓库改名，同时改 `og:url` 与 `og:image` |
| 新增导航区块 | 在 `.nav-links` 加 `<a href="#新id" data-nav="新id">`，给新 `<section>` 设同 `id`，并把该 `id` 加进 `app.js` 里 `sections = [...]` 数组 |
| 滚动高亮阈值 / 回顶按钮出现时机 | `app.js` 的 `updateScrollUI()`：探测偏移 `150`、滚到距底 `4px` 内视为最后一节、回顶出现阈值 `520` |

### 4.4 配色、字体与样式修改入口（StyleKit macOS 毛玻璃）

视觉规范来源：<https://www.stylekit.top/api/design/macos-vibrancy/design.md?locale=zh>。本项目采用「后加载主题层」实现：`style.css` / `admin.css` 只负责结构与布局，`macos-vibrancy.css` / `admin-macos-vibrancy.css` 覆盖视觉材质，因此改版不会影响功能脚本。

- **设计令牌（`macos-vibrancy.css` / `admin-macos-vibrancy.css` 顶部 `:root`）**：
  - 三层深灰：`--color-deepest: #1c1c1e`（页面底/侧边栏）、`--color-mid: #2c2c2e`（内容区/卡片）、`--color-light-grey: #3a3a3c`（工具栏/浮层/编辑卡片）
  - 系统色：`--color-system-blue: #0a84ff`（选中/链接/主按钮）、`--color-system-green: #30d158`（成功/在线）、`--color-system-orange: #ff9f0a`（警告/待保存）、`--color-system-red: #ff453a`（删除/错误）
  - 毛玻璃表面：`rgba(28,28,30,0.8)` + `backdrop-filter: blur(40px)`；工具栏 `rgba(58,58,60,0.82)` + blur 40px
  - 描边：`--border-subtle: rgba(255,255,255,0.08)`、`--border-medium: rgba(255,255,255,0.10)`、`--border-strong: rgba(255,255,255,0.12)`；全局不使用超过 1px 的描边
  - 圆角：卡片 / 编辑卡片 `10px`，按钮 / 输入框 `6px`，面板 / 窗口 `14px`，胶囊 `999px`（除胶囊外不超过 14px）
  - 字体：`Georgia`（窗口标题/大标题）、`-apple-system / SF Pro Text` 替代栈（正文/控件）、`SF Mono`（代码/路径/元信息）；字号：display 40、heading 32、subheading 17、body 15、body-sm 13、label 11、code 12/13
  - 间距：4px 基准；页面最大宽 1280px；区块间距 48px；卡片内边距 16px；元素间距 8px
- **改主题**：只改 `macos-vibrancy.css` / `admin-macos-vibrancy.css` 顶部的令牌即可整体换色；`style.css` 里旧的 `--ink/--cream/--lav/--butter/...` 已被主题层映射到新令牌，不要直接改回旧色板。
- **组件规则**：Hero、留言便签、找到我、手账主视觉使用 Vibrancy 毛玻璃窗口（80% 深灰 + blur 40px + 14px 圆角）；普通内容卡片用 `#2c2c2e` + 10px 圆角 + 1px 白 8% 描边；顶部导航为带红黄绿 12px 圆点的毛玻璃工具栏；后台侧边栏为 240px 宽 Vibrancy 侧栏（80% 深灰 + blur 40px + 仅右侧 1px 白 10% 描边）；主按钮为系统蓝填充白字，次按钮为白色 8% 填充；所有交互过渡只改颜色（200ms ease-out），没有位移/缩放。
- **装饰与内容**：漂浮贴纸、胶带、图钉、卡通小图标、像素徽章等装饰在新主题中隐藏（DOM 与图片文件保留，不影响内容与资源加载）；头像、手账主视觉与照片墙照片等内容图片保留，并置于深色窗口/卡片中（主视觉略微降低亮度与饱和度以融入深色材质）。
- **主视觉**：默认 `assets/scrapbook.svg` 的配色内嵌在 SVG 中，单独编辑；若在后台替换了自定义主视觉，颜色与画面由上传的图片本身决定，改回默认即可恢复。

---

## 5. 本地预览与 GitHub Pages 部署

### 5.1 本地预览

在项目目录 `D:\python\项目文件\小夏介绍站\` 下运行：

```powershell
python -m http.server 8766 --bind 127.0.0.1
```

然后用浏览器打开 <http://127.0.0.1:8766/> 。（若系统里 `python` 不是可用命令，换成 `py -3 -m http.server 8766 --bind 127.0.0.1` 或本机 Python 解释器的完整路径；停止服务按 `Ctrl+C`。公开留言本地优先读同目录 `guestbook.json`，同时尝试 GitHub API；线上数据来自 GitHub Issues，重新发布时 `publish_update.py` 会同步生成 `guestbook.json`。）

也可以直接双击 `index.html` 用 `file://` 打开浏览，但这种方式浏览器会禁止读取 `content.json`，页面只显示 HTML 里的默认兜底文案、后台也不可用；要检查可编辑文案或后台，请使用上面的本地 HTTP 服务或线上地址。

### 5.2 部署到 GitHub Pages

仓库：<https://github.com/cny919191/xiaoxia>，页面地址：<https://cny919191.github.io/xiaoxia/>

仓库已配置为 **GitHub Actions 部署模式**（Settings → Pages 的 Source 为 **GitHub Actions**，对应仓库根目录的 `.github/workflows/pages.yml`）：

1. 确认仓库 `main` 分支根目录直接就是本项目内容（`index.html`、`style.css`、`macos-vibrancy.css`、`app.js`、`README.md`、`assets/`、`.github/` 都在根目录，**不要多套一层 `小夏介绍站/` 子目录**；后台还需要 `admin.html`、`admin.css`、`admin-macos-vibrancy.css`、`admin.js`）。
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
- 风格：当前页面以 StyleKit「macOS 毛玻璃 / macOS Vibrancy」三层深灰 + 系统级毛玻璃呈现；这些原创贴纸/徽章作为素材保留在仓库中（装饰性贴纸/卡通图标在页面上隐藏，头像、手账主视觉与照片内容保留），每个贴纸的原始用途见 `assets/stickers/README.md`。

### 6.3 主视觉 `assets/scrapbook.svg`（step-5 手写原创 SVG）

- `assets/scrapbook.svg`（1536×1024，约 16 KB）是手账拼贴插画（薰衣草紫格纹上贴着月亮、星星、爱心、拍立得相框、雏菊、小相机、磁带与云朵），由子 agent **step-5** 手写**纯原创 SVG** 完成，**不含任何 AI 生图水印**；页面中的 `<use href="#…">` 均为文件内部引用，不产生外部请求。
- 展示位置：`index.html` 中 `<!-- Scrapbook spread · step-5 手写 SVG 主视觉 -->` 下的 `<section class="scrapbook">`。
- 该 SVG 是默认主视觉，后台不会修改或覆盖它；在「04 · 首屏 Hero」底部选择自定义图片后另存为 `assets/scrapbook-custom.webp`（或 `.jpg`），点「恢复默认插画」并保存即回到这个 SVG。

### 6.4 曾生成的带水印栅格图：不用于网站、不部署

- 构建过程中曾用生图工具生成过带 AI 水印的拼贴栅格图（以及派生的 png / webp / jpg 版本）。**这些带水印的栅格图不用于网站、不进仓库、不部署**，已归入测试目录 `测试文件\小夏介绍站构建\`（如 `unused-raster/`、`generated-source/` 等）留档。
- 默认主视觉是无水印的 `assets/scrapbook.svg`；后台允许使用你自己的自定义图片 `assets/scrapbook-custom.*`。请勿把任何带 AI 水印的旧产物（`assets/generated/`、`assets/scrapbook.webp`、`assets/scrapbook.jpg` 等）加回站点。

### 6.5 代码与第三方

- `index.html`、`style.css`、`app.js` 及本 README 为项目手写原创；无第三方库、无框架、无图标包、无外部字体文件、无外部图片请求。
- 感谢江小夏提供的画像素材与清晰的需求约束（含「不要声音」这一条），感谢 step-5 与 xiaoxia-artist 的素材产出。

---

## 7. 验收与已知事项

### 7.1 验收

- 目标浏览器：**Firefox 162.0.2**（页脚也写着 “Best viewed with Firefox”）；整站交互验收在 Firefox 上完成，Chromium / Edge 未单独做整站回归；不支持 IE。
- **最终断言数量与通过情况以 `测试文件\小夏介绍站构建\result.json` 为准**（工作区路径：`D:\python\测试文件\小夏介绍站构建\result.json`）。本 README 不抄录、不估算断言数字——数字会随验收脚本调整而变化，请直接查看该文件。
- 后台相关验收结果也放在同一目录：`content_override_result.json`（改 `content.json` 后前台各区块覆盖，含照片墙按 `photos.items` 渲染与拒绝外链）、`admin_local_result.json`（后台表单/预览/照片选择与裁剪缩放/压缩/撤销/校验/移动端）、`admin_save_result.json`（后台真实提交到临时分支 `admin-test` 后即删除，不动 `main`；含真实照片上传与校验收到的文件）。
- 测试目录 `测试文件\小夏介绍站构建\` 里还留有验收脚本、截图与生成记录（如 `verify_xiaoxia.mjs`、`verify_admin_local.mjs`、`verify_admin_save.mjs`、`verify_content_override.mjs`、`shoot_xiaoxia.mjs` 等），复验或追溯素材来源时看那里；这些文件不属于站点，不部署。

### 7.2 已知事项与限制

1. **公开留言需要 GitHub 账号发布**：留言保存在本仓库的 GitHub Issues（标题前缀 `[留言] `），所有访客无需登录即可公开查看；由于 GitHub 不提供匿名创建 Issue 的接口，发布者需要登录 GitHub 后提交预填的 Issue，再回到网站点「刷新公开留言」。前台不保存访客个人数据，也不提供删除他人留言的按钮；站主在 GitHub 关闭/删除 Issue 即可管理留言。
2. **同步延迟、API 限流与旧本地便签**：留言发布后由 GitHub Actions 在 Issue 事件触发时重新生成并部署 `guestbook.json`，通常约 1 分钟内出现在线上；未登录 GitHub API 约 60 次/小时/IP 的限制只会影响即时刷新，不影响 `guestbook.json` 的回退显示。旧版写在浏览器 `localStorage`（`xiaoxia.guestbook.v1`）里的本机便签不会自动迁移到公开留言，仍留在原浏览器中但前台不再展示。
3. **照片墙可由后台上传/更换/移除**：默认 3 个槽位仍是「正在冲印中…」占位（`content.json.photos.items` 里 `src` 为空）。在后台「07 · 照片墙」选图并保存后，照片上传为 `assets/photos/photo-1.webp`（或 `.jpg`）并在 `content.json.photos.items[N].src` 写入带 `?v=` 的地址；照片墙标题/图注/收尾说明仍由 `content.json` 的 `photos` 字段控制。移除照片只清空引用、恢复占位，不删除仓库里已有的照片文件。
4. **无声音/无音频是用户明确要求**：页面没有任何播放器、点歌台、背景音乐、音效、`<audio>` 或 Web Audio 代码；后续维护请保持这一点。**如以后想新增任何声音功能，请先重新征得用户同意。**
5. **没有暗黑模式**：仅浅色手账主题，无主题切换，不随系统外观变化。
6. **字体来自系统回退**：不加载外部字体，不同系统/未安装 Noto、雅黑、苹方等字体时字形会有细微差异，属预期现象。
7. **贴纸与徽章是 SVG**：请保持 SVG 原样使用，不要替换成带白底的栅格图（会破坏透明叠加效果）；4 枚 blinkies 设计显示尺寸为 88×31，若要放大展示请加 `image-rendering: pixelated`，不要直接大幅放大发虚/糊掉。默认手账主视觉 `assets/scrapbook.svg` 也是纯矢量原创 SVG；后台替换的自定义主视觉则是压缩过的 WebP/JPEG 栅格图，这是预期行为。
8. **页脚更新日期是手写的**：「last updated 2026.12.31」可在后台「找到我 / 页脚」里改，属于固定文本，不会自动变化；更新内容后记得顺手改。
9. **`og:url` / `og:image` 是绝对地址**：换仓库名或自定义域名时需同步修改，否则社交卡片预览会指向旧地址。
10. **个人信息边界**：页面只公开 GitHub 账号 `cny919191` 与昵称「江小夏」，没有邮箱、住址、其他社交账号；请勿自行向页面补充未经用户确认的个人信息。
11. **公开留言依赖 GitHub Issues 与 Actions**：留言没有自建后端，存储在公开仓库的 Issues 中；每次 Issue 变化会触发 `.github/workflows/pages.yml` 重新生成 `guestbook.json` 并部署 Pages（通常约 1 分钟）。前台优先读同源 `guestbook.json`，同时尝试 GitHub API 即时更新；未登录 API 每小时 60 次/IP 的限额用尽也不影响回退显示。发布需要登录 GitHub，因此有一定防匿名刷屏作用，但站主仍需在 GitHub 上关闭/删除不当 Issue；不要把留言板当作需要严格审核的正式系统或数据收集工具。
12. **页面文案由 `content.json` 驱动**：`file://` 直接双击打开时浏览器禁止 `fetch`，只会显示 HTML 里的默认兜底文案，修改 `content.json` 不生效，后台也不能用；线上 `https://cny919191.github.io/xiaoxia/` 与本地 HTTP 服务正常。若直接改 HTML 而不改 `content.json`，线上旧值仍会覆盖对应文案——请用后台（4.1）或同步修改。
13. **后台是公开静态页**：任何人知道 `/admin.html` 地址都能打开页面，但没有 Token 无法提交；Token 只存在操作者浏览器，保存时直接发请求到 `api.github.com`。不要在公共电脑勾选「记住 Token」，用后建议吊销。后台可改名 `content.json` 里的文案、上传 / 更换 / 移除照片墙照片（`assets/photos/photo-N.*`）和手账主视觉（`assets/scrapbook-custom.*`），但不能修改 CSS 布局、贴纸、人物画像或默认 SVG 文件本身。
14. **后台保存后的上线延迟**：提交成功后要等 GitHub Actions 的 Pages workflow 完成才上线；后台会轮询线上 `content.json` 约 2 分钟，超时会提示查看 Actions。若 GitHub Actions 正在排队，请耐心等待或手动重跑 workflow。
15. **后台本地存储**：「记住 Token」才写入 `localStorage`（键 `xiaoxia.admin.token`），不勾时写入 `sessionStorage`、关闭标签页即失效；「导出 JSON」只导出当前编辑内容，不包含 Token；导入 JSON 后需要再点「保存并发布」才会写回 GitHub。
