# Hachile Blog

`https://blog.hachile.org` 的 Astro 博客，基于 [Firefly](https://github.com/CuteLeaf/Firefly)。

## 本地开发

需要 Node.js 22.23+ 与 pnpm 11.22。

```bash
pnpm install
pnpm dev
```

## 首页背景

首页亮色模式使用 [Matinée](public/assets/images/matinee.webp)，暗色模式使用 [Soirée](public/assets/images/soiree.webp)。两张图片在 [壁纸配置](src/config/backgroundWallpaper.ts) 的 `common.homeBackground` 中指定。首页加载时先显示与图片配色相近的占位背景，内页沿用 `src` 中的默认壁纸。

## 背景音乐与特效

点导航栏右上角的音符，再点播放即可听《暮色流萤》。音频按需加载，默认音量为 35%，循环播放。通过站内链接切换文章时，音乐继续播放。刷新页面后需重新点播放。

面板里可以分别开关横幅光影、鼠标拖尾和点击星芒。触屏设备轻点时也有星芒。浏览器会记住音量和特效开关。系统开启“减少动态效果”或进入沉浸阅读时，页面会隐藏这些特效。

配乐由 Sound 生成，网站使用 [MP3 文件](public/assets/music/dusk-fireflies.mp3)。换曲时修改 [音乐配置](src/config/musicConfig.ts) 中的本地曲目和封面路径。横幅动效在 [FireflySky.astro](src/components/features/FireflySky.astro)，鼠标和触屏交互在 [light-effects.ts](src/utils/light-effects.ts)。

## 写文章

```bash
pnpm new-post my-post
```

文章位于 `src/content/posts/`。提交并推送到 `main` 后，GitHub Actions 会自动检查、构建并部署站点。

## 文章归档

迁移旧文时检查个人资料和截图。若略去部分信息，在文首注明。调整标题时保留原文件名和文章链接。

读者可在[文章归档](https://blog.hachile.org/archive/)按时间浏览随笔、课程笔记、实验报告与创作。旧稿转为 Markdown 时，使用主稿的创建日期填写 `published`，避免批量发布改变文章的时间顺序。

若多份迁移文件的本机创建日期相同，核对 Office 文档属性中的原始创建时间，按北京时间取日期。遇到模板遗留时间，可对照同题讲稿。没有可靠创建时间时保留原归档日期。

同一篇讲稿的长短版、重复导出的 PDF 和 Word 稿合并为一篇。系列文章按正文查重，保留研究方法或叙述视角不同的独立稿件。小组项目注明团队归属，并区分设计方案、仿真和实测结果。

图表保存在 `public/assets/images/posts/<slug>/`。发布前检查图片、脚注、表格和附件链接，并移除封面个人信息、私人对话与本机绝对路径。原文和第三方材料的授权范围与主题代码分开。

## 首次发布

1. 在 GitHub 创建公开仓库 `GPDdev/blog.hachile.org`。
2. 将该仓库添加为 `origin`，并推送 `main`。
3. 在仓库 **Settings → Pages** 中将 **Source** 设为 **GitHub Actions**。
4. 在 DNS 服务商添加 CNAME：名称 `blog`，目标 `gpddev.github.io`。
5. 在仓库 **Settings → Pages → Custom domain** 中填写 `blog.hachile.org`。
6. DNS 检查和证书签发完成后开启 **Enforce HTTPS**。

主题代码遵循 Firefly 的 MIT 许可；原作者版权声明见 [LICENSE](LICENSE)。
