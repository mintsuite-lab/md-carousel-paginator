# md-carousel-paginator（零依赖 Markdown 转小红书 / LinkedIn 卡片语义分页器）

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue.svg)](#快速使用)
[![在线可视化工作台](https://img.shields.io/badge/在线工作台-SlideMint%20Pro-6366f1.svg)](https://slidemint-pro.pages.dev/studio)
[![Discussions](https://img.shields.io/badge/GitHub-Discussions-0ea5e9.svg)](https://github.com/mintsuite-lab/md-carousel-paginator/discussions)

**零依赖、纯原生 JavaScript 的 Markdown 语义分页引擎，面向小红书（3:4）、LinkedIn（4:5）、Instagram 与 X 轮播图文卡片。**

将纯文本 Markdown（支持 `:::stats` 数据卡、`:::compare 左标题 => 右标题` 自定义表头对比卡、`==荧光高亮==` 与代码块防误切 `---`）直接解析为结构化 Slide AST（`cover` / `body` / `cta`），浏览器与 Node.js (>= 18) 完全一致。

[English README](./README.md) · [在线可视化出图工作台](https://slidemint-pro.pages.dev/studio)

![Markdown 转 Slide AST 与 3:4 卡片实测对比](./docs/preview.png)

---

## 核心特性

- **围栏代码块安全 `---` 分页**：精准识别显式 `---` 分页符，绝不会把 YAML frontmatter 示例或 ` ``` ` 代码块内部的 `---` 误切为多余页面。
- **手机首屏视觉权重自动拆页**：不手写 `---` 时，开启 `autoSplit: true` 按标题层级与视觉字数权重自动拆成适合竖屏滑动的卡组。
- **结构化卡片扩展块语法**：
  - `:::stats` — 核心指标卡（每行 `数值 | 标签 | 可选说明`）
  - `:::compare [左标题 => 右标题]` — 左右对比卡（v1.1 支持自定义双列表头与 `旧做法 => 新做法`）
  - `==荧光高亮==`、`**加粗**`、`` `行内代码` `` — 行内 Token 解析器（`parseInlineTokens`）
  - `@tag:` — 顶部主题徽章行
  - `>` — 高亮金句引用卡块
- **真正零依赖**：核心 ~340 行纯净 ES Module，无需任何构建工具或 npm 依赖。

---

## 快速使用

### 1. JavaScript / ES Module 调用

```js
import { paginateMarkdown, parseInlineTokens } from "./src/paginator.js";

const slides = paginateMarkdown(`
@tag: 排版对比实测
# 笔记总没质感？==5 组排版对比==

---

## 01 · 拥挤 vs 留白
:::compare 常见拥挤排法 => 呼吸感卡片版
整屏堆满段落无留白 => 每页只讲 1 个重点
:::
`, { autoSplit: true, maxWeight: 340 });

console.log(slides);
```

### 2. Node.js 命令行

```bash
git clone https://github.com/mintsuite-lab/md-carousel-paginator.git
cd md-carousel-paginator
node bin/paginate.mjs ./article.md --pretty
```

---

## 运行测试

```bash
npm test
```

---

## MintSuite Lab 零依赖开源工具矩阵（MIT 协议）

本 MIT 开源包提取自 **[MintSuite Pro — SlideMint 印卡工坊](https://slidemint-pro.pages.dev/studio)** 的底层分页引擎（在线可视化工作台提供 10 套主题、违禁词自检与 3x ZIP 批量导出）。

| 开源仓库 | 核心能力 | 免费在线免登录页 | 需求与交流 |
| :--- | :--- | :--- | :--- |
| **[md-carousel-paginator](https://github.com/mintsuite-lab/md-carousel-paginator)**（本仓） | Markdown 转小红书/LinkedIn 卡片语义分页引擎 | [在线卡片工作台](https://slidemint-pro.pages.dev/studio) | [Discussions](https://github.com/mintsuite-lab/md-carousel-paginator/discussions) |
| **[local-exif-cleaner](https://github.com/mintsuite-lab/local-exif-cleaner)** | JPEG / PNG / WebP 无损二进制去 EXIF / GPS / XMP | [在线无损去 EXIF](https://slidemint-pro.pages.dev/remove-exif) | [Discussions](https://github.com/mintsuite-lab/local-exif-cleaner/discussions) |
| **[cn-ad-compliance-checker](https://github.com/mintsuite-lab/cn-ad-compliance-checker)** | 双语广告法极限词 + 小红书图面跨平台词（`xhs_ocr`）CI 检查器 | [在线违禁词自检](https://slidemint-pro.pages.dev/compliance-checker) | [Discussions](https://github.com/mintsuite-lab/cn-ad-compliance-checker/discussions) |

另附本地批量压缩与 WebP 转换免费页：[slidemint-pro.pages.dev/image-compress](https://slidemint-pro.pages.dev/image-compress)。

## 开源协议

[MIT License](./LICENSE) © 2026 MintSuite Lab
