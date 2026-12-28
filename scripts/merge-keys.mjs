#!/usr/bin/env node
// Adds cmd-shift-o (herdr-md's file picker, in a tab of its own) to keys.json's "global" keys.
// Usage: node scripts/merge-keys.mjs <keys.json>
//
// The binding an earlier version of this setup made (a split instead of a tab) is replaced;
// a key bound to anything else is left alone: exit 3 and the binding it has.
// No dependencies. Exit 1 on bad usage.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const KEY = "cmd-shift-o";
export const BINDING = { command: "tab.new", args: { name: "md", mod: "herdr-md", props: { pick: true } } };
const EARLIER = { command: "pane.split", args: { direction: "right", mod: "herdr-md", props: { pick: true } } };

/** Binds KEY in `doc.global`. Returns { status: "added" | "updated" | "already" | "taken", have }. */
export function mergeKeys(doc) {
  doc.global ??= {};
  const have = doc.global[KEY];
  if (have === undefined) { doc.global[KEY] = BINDING; return { status: "added", have: null }; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (same(have, BINDING)) return { status: "already", have };
  if (same(have, EARLIER)) { doc.global[KEY] = BINDING; return { status: "updated", have }; }
  return { status: "taken", have };
}

function main(file) {
  if (!file) { console.error("usage: node scripts/merge-keys.mjs <keys.json>"); process.exit(1); }
  const doc = JSON.parse(readFileSync(file, "utf8")), { status, have } = mergeKeys(doc);
  if (status === "taken") { console.error(`${KEY} is already bound to ${JSON.stringify(have)}`); process.exit(3); }
  if (status === "added" || status === "updated") writeFileSync(file, JSON.stringify(doc, null, 2) + "\n");
  console.log(status === "already" ? "already set" : `${status} ${KEY}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2]);
