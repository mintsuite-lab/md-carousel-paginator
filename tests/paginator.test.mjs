import assert from "node:assert/strict";
import { paginateMarkdown, parseInlineTokens, extractPlainTextFromSlides } from "../src/paginator.js";

// 1. Code-fence-safe `---` splitting + custom blocks (stats / compare / quote / code)
{
  const md = `# Cover Title ==Highlighted==

Subtitle text

---

## Stats & Compare

:::stats
3x | Output Scale
0 ms | Cloud Latency
:::

:::compare
Manual dragging => Structured Markdown
Monthly fee => Local-first offline
:::

\`\`\`yaml
---
title: must-not-split-inside-fence
---
\`\`\`

---

## Wrap Up

欢迎收藏转发这份清单！`;

  const slides = paginateMarkdown(md, { autoSplit: false });
  assert.equal(slides.length, 3, "Code fence --- must NOT create an extra slide");
  assert.equal(slides[0].role, "cover");
  assert.equal(slides[2].role, "cta");
  const types = slides[1].blocks.map((b) => b.type);
  assert.deepEqual(types, ["h2", "stats", "compare", "code"]);
  assert.ok(extractPlainTextFromSlides(slides).includes("must-not-split-inside-fence"));
  console.log("  [PASS] Explicit --- pagination (code-fence-safe) + :::stats / :::compare / CTA detection");
}

// 2. Auto-split long article without any `---` dividers
{
  const longMd = `# Main Headline

Short intro paragraph.

## Section One
- Point one with enough content to occupy visual weight on a mobile card
- Point two explaining workflow details clearly
- Point three summarizing actionable steps

## Section Two
> Meaningful quote that should stand out cleanly on its own mobile card.

- Extra actionable checklist item one
- Extra actionable checklist item two`;

  const slides = paginateMarkdown(longMd, { autoSplit: true, maxWeight: 260 });
  assert.ok(slides.length >= 3, `Expected >= 3 auto-split slides, got ${slides.length}`);
  assert.equal(slides[0].role, "cover");
  console.log(`  [PASS] Smart semantic auto-splitting without --- (${slides.length} mobile-sized slides)`);
}

// 3. Inline token parsing (**bold**, ==highlight==, `code`)
{
  const tokens = parseInlineTokens("Use `Ed25519` for **offline** ==verification==.");
  assert.deepEqual(
    tokens.map((t) => t.type),
    ["text", "code", "text", "bold", "text", "highlight", "text"]
  );
  console.log("  [PASS] Inline token parser (bold / highlight / inline code)");
}

// 4. Custom :::compare headers (`:::compare Left Header => Right Header`)
{
  const md = `## Custom Compare
:::compare Crowded Draft => Clean Layout
Dense wall of text => 3 scannable bullets
Tiny margins => Generous breathing room
:::`;
  const slides = paginateMarkdown(md, { autoSplit: false });
  const cmp = slides[0].blocks.find((b) => b.type === "compare");
  assert.ok(cmp, "Expected compare block");
  assert.equal(cmp.leftHeader, "Crowded Draft");
  assert.equal(cmp.rightHeader, "Clean Layout");
  assert.equal(cmp.rows.length, 2);
  console.log("  [PASS] Custom :::compare leftHeader / rightHeader syntax");
}

console.log("\nALL MD-CAROUSEL-PAGINATOR TESTS PASSED!");
