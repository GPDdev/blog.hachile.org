# Hachile Blog

`https://blog.hachile.org` 的 Astro 博客，基于 [Firefly](https://github.com/CuteLeaf/Firefly)。

## 本地开发

需要 Node.js 22.23+ 与 pnpm 11.22。

```bash
pnpm install
pnpm dev
```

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
