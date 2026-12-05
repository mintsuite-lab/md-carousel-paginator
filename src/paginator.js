/**
 * SlideMint Pro (印卡工坊) — 智能 Markdown 长文拆页引擎 (Smart Auto-Paginator)
 *
 * 支持语法：
 * - `---` 显式分页
 * - `# 标题` 自动识别为封面卡（首张）或章节大标题卡
 * - `## 副标题` 小节标题
 * - `> 金句引用` 高亮引用卡块
 * - `- 列表项` / `1. 编号项`
 * - `==荧光高亮==` / `**加粗重点**`
 * - `:::stats` 数据指标卡块，每行 `指标值 | 指标说明`
 * - `:::compare` 左右对比卡块，每行 `旧做法 => 新做法`
 * - ```` ```code ```` 代码块
 * - 当未手写 `---` 时，开启 `autoSplit: true` 可按语义与视觉字数密度自动拆分为适合手机竖屏滑动的黄金卡组！
 */

function parseCustomBlocks(rawSlideText) {
  const lines = rawSlideText.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 代码块 ```
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "text";
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({ type: "code", lang, content: codeLines.join("\n") });
      continue;
    }

    // 数据指标卡 :::stats ... :::
    if (trimmed.startsWith(":::stats")) {
      const items = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(":::")) {
        const row = lines[i].trim();
        if (row.includes("|")) {
          const [value, label, note = ""] = row.split("|").map((s) => s.trim());
          if (value || label) items.push({ value, label, note });
        }
        i++;
      }
      i++;
      if (items.length) blocks.push({ type: "stats", items });
      continue;
    }

    // 对比卡 :::compare [左标题 => 右标题] ... :::
    if (trimmed.startsWith(":::compare")) {
      const headerSpec = trimmed.slice(":::compare".length).trim();
      let leftHeader = "";
      let rightHeader = "";
      if (headerSpec.includes("=>")) {
        [leftHeader, rightHeader] = headerSpec.split("=>").map((s) => s.trim());
      } else if (headerSpec.includes("|")) {
        [leftHeader, rightHeader] = headerSpec.split("|").map((s) => s.trim());
      }
      const rows = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(":::")) {
        const row = lines[i].trim();
        if (row.includes("=>")) {
          const [left, right] = row.split("=>").map((s) => s.trim());
          rows.push({ left, right });
        } else if (row.includes("|")) {
          const [left, right] = row.split("|").map((s) => s.trim());
          rows.push({ left, right });
        }
        i++;
      }
      i++;
      if (rows.length) blocks.push({ type: "compare", rows, leftHeader, rightHeader });
      continue;
    }

    // 标签/徽章行 @tag: 干货 / 2026
    if (trimmed.startsWith("@tag:")) {
      blocks.push({ type: "kicker", text: trimmed.slice(5).trim() });
      i++;
      continue;
    }

    // 标题 # / ## / ###
    if (trimmed.startsWith("# ")) {
      blocks.push({ type: "h1", text: trimmed.slice(2).trim() });
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push({ type: "h2", text: trimmed.slice(3).trim() });
      i++;
      continue;
    }
    if (trimmed.startsWith("### ")) {
      blocks.push({ type: "h3", text: trimmed.slice(4).trim() });
      i++;
      continue;
    }

    // 引用 >
    if (trimmed.startsWith("> ")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join("\n") });
      continue;
    }

    // 无序列表 - / * / •
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    // 有序列表 1. / 2.
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    // 普通段落（合并连续普通行）
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s|>\s|[-*•]\s|\d+[.)]\s|```|:::|@tag:)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length) {
      blocks.push({ type: "paragraph", text: paraLines.join("\n") });
    }
  }

  return blocks;
}

function estimateBlockWeight(block) {
  switch (block.type) {
    case "kicker":
      return 25;
    case "h1":
      return 70 + block.text.length * 1.4;
    case "h2":
      return 55 + block.text.length * 1.1;
    case "h3":
      return 40 + block.text.length;
    case "paragraph":
      return 35 + block.text.length * 1.05;
    case "quote":
      return 65 + block.text.length * 1.15;
    case "list":
      return 30 + block.items.reduce((sum, it) => sum + 28 + it.length * 1.05, 0);
    case "stats":
      return 120 + block.items.length * 36;
    case "compare":
      return 110 + block.rows.length * 55;
    case "code":
      return 90 + block.content.split("\n").length * 26;
    default:
      return 40;
  }
}

function autoSplitBlocksToSlides(allBlocks, maxWeight = 330) {
  if (!allBlocks.length) return [];
  const slides = [];
  let current = [];
  let weight = 0;

  for (let idx = 0; idx < allBlocks.length; idx++) {
    const blk = allBlocks[idx];
    const w = estimateBlockWeight(blk);

    // 遇到新的一级或二级标题且当前页已有足够内容时，自动开启新卡片
    const isSectionBreak = (blk.type === "h1" || blk.type === "h2") && current.length >= 2 && weight >= 110;
    const isOverflow = current.length > 0 && weight + w > maxWeight;

    // 如果当前页是封面（首张且包含 h1 + 简短副标题/tag），遇到 h2 直接翻页
    const isCoverDone = slides.length === 0 && current.some((b) => b.type === "h1") && blk.type === "h2";

    if (isSectionBreak || isOverflow || isCoverDone) {
      slides.push(current);
      current = [blk];
      weight = w;
    } else {
      current.push(blk);
      weight += w;
    }
  }
  if (current.length) slides.push(current);
  return slides;
}

export function parseInlineTokens(text) {
  // 将文本解析为普通文本 / **加粗** / ==高亮== / `行内代码` 片段
  const tokens = [];
  const regex = /(==[^=]+==|\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith("==")) {
      tokens.push({ type: "highlight", value: raw.slice(2, -2) });
    } else if (raw.startsWith("**")) {
      tokens.push({ type: "bold", value: raw.slice(2, -2) });
    } else if (raw.startsWith("`")) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: "text", value: text.slice(lastIndex) });
  }
  return tokens.length ? tokens : [{ type: "text", value: text }];
}

function splitExplicitPages(clean) {
  const lines = clean.split("\n");
  const pages = [];
  let current = [];
  let inCodeFence = false;
  let foundDivider = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      current.push(line);
      continue;
    }
    if (!inCodeFence && /^\s*---\s*$/.test(line)) {
      foundDivider = true;
      const chunk = current.join("\n").trim();
      if (chunk) pages.push(chunk);
      current = [];
      continue;
    }
    current.push(line);
  }
  const tail = current.join("\n").trim();
  if (tail) pages.push(tail);
  return { foundDivider, pages };
}

export function paginateMarkdown(markdown, options = {}) {
  const { autoSplit = true, maxWeight = 340 } = options;
  const clean = (markdown || "").replace(/\r\n/g, "\n").trim();
  if (!clean) {
    return [
      {
        index: 0,
        role: "cover",
        blocks: [{ type: "h1", text: "输入你的灵感或长文" }, { type: "paragraph", text: "支持 Markdown、数据卡、对比卡与一键自动分页。" }],
      },
    ];
  }

  // 检测是否存在显式分页符 `---`（自动忽略代码块 ``` 内部的 ---）
  const { foundDivider: hasExplicitDivider, pages: rawPages } = splitExplicitPages(clean);
  let slideBlockGroups = [];

  if (hasExplicitDivider) {
    for (const pageText of rawPages) {
      const blocks = parseCustomBlocks(pageText);
      if (autoSplit) {
        const subSlides = autoSplitBlocksToSlides(blocks, maxWeight * 1.25);
        slideBlockGroups.push(...subSlides);
      } else if (blocks.length) {
        slideBlockGroups.push(blocks);
      }
    }
  } else {
    const allBlocks = parseCustomBlocks(clean);
    slideBlockGroups = autoSplit ? autoSplitBlocksToSlides(allBlocks, maxWeight) : [allBlocks];
  }

  return slideBlockGroups.map((blocks, idx, arr) => {
    let role = "body";
    if (idx === 0 && blocks.some((b) => b.type === "h1")) {
      role = "cover";
    } else if (idx === arr.length - 1 && arr.length > 2) {
      const joined = blocks.map((b) => b.text || "").join(" ");
      if (/关注|收藏|点赞|评论|转发|Follow|Save|Share|Subscribe|CTA|联系|私信|领取/i.test(joined)) {
        role = "cta";
      }
    }
    return {
      index: idx,
      total: arr.length,
      role,
      blocks,
    };
  });
}

export function extractPlainTextFromSlides(slides) {
  return slides
    .map((s) =>
      s.blocks
        .map((b) => {
          if (b.text) return b.text;
          if (b.items) return b.items.map((it) => (typeof it === "string" ? it : `${it.value} ${it.label}`)).join("\n");
          if (b.rows) return b.rows.map((r) => `${r.left} ${r.right}`).join("\n");
          if (b.content) return b.content;
          return "";
        })
        .join("\n")
    )
    .join("\n\n");
}
