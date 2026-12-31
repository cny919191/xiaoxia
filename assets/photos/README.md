# 照片墙 / photos

照片墙默认是三个「正在冲印中」的占位格。现在由 `content.json` 的 `photos.items` 驱动，**在后台直接更换照片即可**：

1. 打开后台 <https://cny919191.github.io/xiaoxia/admin.html> → 「07 · 照片墙」。
2. 在对应相框卡片点「选择照片 / 更换照片」，选本地图片；浏览器会自动压缩为最长边 1600px 的 WebP（必要时继续降分辨率，目标 ≤ 800 KB）。
3. 点「保存并发布」：后台会把照片上传到本目录的 `photo-1.webp` / `photo-2.webp` / `photo-3.webp`（固定文件名，按相框编号），并把 `content.json` 里对应 `photos.items[N].src` 写成 `assets/photos/photo-N.webp?v=时间戳`。
4. 点「移除照片」并保存会把该槽位恢复成占位；仓库里的旧照片文件不会自动删除，可手动清理。

建议：

- 构图：相框比例 `4 / 3.35`，照片以 `object-fit: cover` 居中裁切，横图 4:3 左右最合适。
- 尺寸：原图长边 1200–1600px 即可；后台会自动压缩，不需要自己处理。
- 格式：支持 JPG / PNG / WebP 等常见格式（原始文件 ≤ 25 MB）。
- 命名：后台只使用 `photo-1` ~ `photo-3` 固定文件名；手动放置其他文件不会被后台识别，需要在 `content.json.photos.items[N].src` 里引用。

前台行为：`index.html` 里每个相框默认是占位结构；`app.js` 读取 `content.json` 后按 `photos.items[N].src` 动态插入 `img.photo-real` 并给 `.photo-slot` 加 `has-photo` 类。`src` 只接受 `assets/photos/` 下的相对路径（不允许外链、`javascript:`、`..`）。

> 注意：照片墙标题、副标题、三条图注和收尾说明仍由 `content.json` 的 `photos` 字段控制，在后台「07 · 照片墙」里一并修改即可。
