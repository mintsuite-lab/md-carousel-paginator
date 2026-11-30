#!/usr/bin/env node
/**
 * Zero-dependency CLI that splits a Markdown article into structured carousel slide AST JSON.
 *
 * Usage:
 *   node bin/paginate.mjs <file.md> [--no-auto-split] [--max-weight 340] [--pretty]
 */

import fs from "node:fs";
import { paginateMarkdown } from "../src/paginator.js";

const args = process.argv.slice(2);
if (!args.length || args.includes("-h") || args.includes("--help")) {
  console.log(`md-carousel-paginator (zero-dependency Markdown -> Carousel Slide AST)

Usage:
  md-carousel-paginate <file.md> [--no-auto-split] [--max-weight 340] [--pretty]
`);
  process.exit(0);
}

const file = args[0];
if (!fs.existsSync(file)) {
  console.error(`[ERROR] File not found: ${file}`);
  process.exit(1);
}

const autoSplit = !args.includes("--no-auto-split");
const wIdx = args.indexOf("--max-weight");
const maxWeight = wIdx !== -1 && args[wIdx + 1] ? Number(args[wIdx + 1]) : 340;
const pretty = args.includes("--pretty");

const md = fs.readFileSync(file, "utf-8");
const slides = paginateMarkdown(md, { autoSplit, maxWeight });
console.log(JSON.stringify(slides, null, pretty ? 2 : 0));
