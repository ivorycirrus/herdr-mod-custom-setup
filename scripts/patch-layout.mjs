#!/usr/bin/env node
// Points the Files panel of a layout at cria-files-extended, with this setup's block props.
// Usage: node scripts/patch-layout.mjs <layout.json>
//
// The block is found by its mod: Herdr's own "files", or cria-files-extended from an earlier
// run, whose props are brought up to date. Herdr's shipped layouts are read-only, so run it
// on a clone (`herdr-app do layout.clone '{"name":"main","as":"main-cria"}'`).
// No dependencies. Exit 1 on bad usage, 2 when the layout has no Files block.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const MOD = "cria-files-extended";
// "tab": every file in a tab of its own; "double": a click selects, a second one opens;
// "markdown": Markdown files open in herdr-md, which draws the images of a remote file.
export const PROPS = { open: "tab", icon_colors: true, click: "double", markdown: "herdr-md" };

/** Walks `doc` and sets every Files block to MOD with PROPS. Returns { changed, already } counts. */
export function patchLayout(doc, props = PROPS) {
  const count = { changed: 0, already: 0 };
  (function walk(node) {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== "object") return;
    const content = node.content;
    if (content && typeof content === "object" && (content.mod === "files" || content.mod === MOD)) {
      const next = { ...(content.mod === MOD ? content.props : {}), ...props };
      if (content.mod === MOD && JSON.stringify(content.props) === JSON.stringify(next)) count.already++;
      else { content.mod = MOD; content.props = next; count.changed++; }
    }
    Object.values(node).forEach(walk);
  })(doc);
  return count;
}

function main(file) {
  if (!file) { console.error("usage: node scripts/patch-layout.mjs <layout.json>"); process.exit(1); }
  const doc = JSON.parse(readFileSync(file, "utf8")), { changed, already } = patchLayout(doc);
  if (!changed && !already) { console.error(`no Files block (content.mod "files") in ${file}`); process.exit(2); }
  if (changed) writeFileSync(file, JSON.stringify(doc, null, 2) + "\n");
  console.log(changed ? `changed ${changed} block(s)` : `already set (${already})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2]);
