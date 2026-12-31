# 照片墙 / photos

照片墙目前是三个「正在冲印中」的占位格，之后把小夏的照片放到这个目录里即可。

建议：

- 格式：JPG / WebP（透明图可用 PNG）
- 尺寸：长边 1600–2000px 左右，单张尽量控制在 500 KB 以内
- 文件名：使用英文或拼音，避免空格，例如 `photo-01.jpg`

替换方法（打开 `index.html`，搜索 `data-photo-slot="1"`）：

1. 把照片文件放到 `assets/photos/`；
2. 在对应的 `.photo-slot` 上加上 `has-photo` 类；
3. 把格子里原来的 `<img src="assets/stickers/...">` 和文字删掉，换成：

   ```html
   <img class="photo-real" src="assets/photos/photo-01.jpg" alt="照片说明" width="1200" height="900" loading="lazy" decoding="async">
   ```

4. 把下方 `figcaption` 里的占位句子换成照片说明。

样式里已有 `.photo-slot.has-photo` 与 `.photo-slot.has-photo .photo-real` 规则，会自动让照片铺满相框并去掉虚线与背景。

> 注意：照片墙标题、副标题、三个 `figcaption` 图注和收尾说明会被 `content.json` 的 `photos` 字段覆盖。替换照片时，请在后台 `admin.html` 的「07 · 照片墙」里同步修改图注/标题，或直接改 `content.json`；只改 `index.html` 的默认文字线上会被旧值覆盖。
