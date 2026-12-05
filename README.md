# md-carousel-paginator

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue.svg)](#quick-start)
[![Visual Renderer](https://img.shields.io/badge/Live%20Studio-SlideMint%20Pro-6366f1.svg)](https://slidemint-pro.pages.dev/studio)
[![Discussions](https://img.shields.io/badge/GitHub-Discussions-0ea5e9.svg)](https://github.com/mintsuite-lab/md-carousel-paginator/discussions)

**Zero-dependency, pure-JavaScript Markdown-to-Carousel semantic paginator for RedNote (Xiaohongshu 3:4), LinkedIn (4:5), Instagram, and X slide decks.**

[简体中文文档](./README_CN.md) · [Try Hosted Visual Studio](https://slidemint-pro.pages.dev/studio)

![Markdown to Slide AST & 3:4 Card comparison](./docs/preview.png)

Turns plain Markdown (with optional `:::stats`, `:::compare`, `==highlight==`, and fenced-code-safe `---` dividers) into a clean, render-ready slide AST (`cover` / `body` / `cta`) in both browsers and Node.js.

---

## Features

- **Code-Fence-Safe `---` Dividers**: Respects explicit `---` page breaks while ignoring `---` inside YAML frontmatter examples or fenced code blocks.
- **Visual-Density Auto-Splitting**: When no `---` dividers are provided, automatically splits long articles by heading hierarchy and estimated mobile-screen visual weight.
- **Rich Carousel Block Syntax**:
  - `:::stats` — KPI metric cards (`Value | Label | Optional Note`)
  - `:::compare [Left Header => Right Header]` — Two-column Before vs After comparison blocks with optional custom column headers (v1.1) and `Old Way => New Way` rows
  - `==highlight==`, `**bold**`, `` `inline code` `` — Structured inline token parser (`parseInlineTokens`)
  - `@tag:` — Kicker/category badges
  - `>` — Pull-quote callout blocks
- **Zero Dependencies**: ~330 lines of clean ES Modules, works identically in Browser & Node.js (>= 18).

---

## Quick Start

### JavaScript / ES Module API

```js
import { paginateMarkdown, parseInlineTokens } from "./src/paginator.js";

const slides = paginateMarkdown(`
# Turn Markdown Into ==Clean Slides==

Write plain text once, paginate automatically.

---

## Key Numbers

:::stats
3x | Crisp Export
0 ms | Cloud Latency
:::
`, { autoSplit: true, maxWeight: 340 });

console.log(slides);
```

### Node.js CLI

```bash
git clone https://github.com/mintsuite-lab/md-carousel-paginator.git
cd md-carousel-paginator
node bin/paginate.mjs ./article.md --pretty
```

---

## Running Tests

```bash
npm test
```

---

## MintSuite Lab Open-Source Matrix (MIT · 0 Dependencies)

This MIT package open-sources the semantic pagination AST engine used inside **[MintSuite Pro — SlideMint Studio](https://slidemint-pro.pages.dev/studio)** (browser-based 3:4 / 4:5 Canvas renderer with 10 themes, compliance scanning, and batch ZIP export).

| Repository | Purpose | Free Web Tool | Discussions |
| :--- | :--- | :--- | :--- |
| **[md-carousel-paginator](https://github.com/mintsuite-lab/md-carousel-paginator)** *(this repo)* | Markdown-to-Carousel slide AST paginator (`:::stats`, custom `:::compare`, code-fence-safe `---`) | [SlideMint Studio](https://slidemint-pro.pages.dev/studio) | [Join](https://github.com/mintsuite-lab/md-carousel-paginator/discussions) |
| **[local-exif-cleaner](https://github.com/mintsuite-lab/local-exif-cleaner)** | Lossless binary EXIF / GPS / XMP / PNG / WebP stripper | [Remove EXIF](https://slidemint-pro.pages.dev/remove-exif) | [Join](https://github.com/mintsuite-lab/local-exif-cleaner/discussions) |
| **[cn-ad-compliance-checker](https://github.com/mintsuite-lab/cn-ad-compliance-checker)** | Bilingual Chinese Ad-Law, RedNote OCR (`xhs_ocr`) & social copy CI linter | [Compliance Checker](https://slidemint-pro.pages.dev/compliance-checker) | [Join](https://github.com/mintsuite-lab/cn-ad-compliance-checker/discussions) |

Also check our free local batch compressor ([slidemint-pro.pages.dev/image-compress](https://slidemint-pro.pages.dev/image-compress)).

## License

[MIT](./LICENSE) © 2026 MintSuite Lab
