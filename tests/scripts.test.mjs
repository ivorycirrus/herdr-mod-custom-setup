// The setup scripts' logic. These modules are pure, so this runs on every system.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { patchLayout, PROPS, MOD } from "../scripts/patch-layout.mjs";
import { mergeKeys, KEY, BINDING } from "../scripts/merge-keys.mjs";
import { plan, filesUnder, MODS, KEEP } from "../scripts/install-mods.mjs";

const layout = () => ({ layouts: [{ id: "main", children: [{ id: "files", type: "block", content: { mod: "files" } }, { id: "changes", type: "block", content: { mod: "changes", props: { bare: true } } }] }] });
const filesBlock = (doc) => doc.layouts[0].children[0].content;

test("patchLayout: Herdr's Files block becomes cria-files-extended with the setup's props, other blocks stay", () => {
  const doc = layout(), count = patchLayout(doc);
  assert.deepEqual(count, { changed: 1, already: 0 });
  assert.deepEqual(filesBlock(doc), { mod: MOD, props: PROPS });
  assert.deepEqual(doc.layouts[0].children[1].content, { mod: "changes", props: { bare: true } });
});

test("patchLayout: a second run changes nothing", () => {
  const doc = layout();
  patchLayout(doc);
  assert.deepEqual(patchLayout(doc), { changed: 0, already: 1 });
});

test("patchLayout: props the person added stay, ours are brought up to date", () => {
  const doc = layout();
  doc.layouts[0].children[0].content = { mod: MOD, props: { open: "split-right", bare: true } };
  assert.deepEqual(patchLayout(doc), { changed: 1, already: 0 });
  assert.deepEqual(filesBlock(doc).props, { ...PROPS, bare: true });
});

test("patchLayout: a layout with no Files block counts nothing", () => {
  assert.deepEqual(patchLayout({ layouts: [{ children: [{ content: { mod: "changes" } }] }] }), { changed: 0, already: 0 });
  assert.deepEqual(patchLayout(null), { changed: 0, already: 0 });
});

test("mergeKeys: binds cmd-shift-o once, and never over another binding", () => {
  const doc = { global: { "cmd-t": "tab.new" } };
  assert.deepEqual(mergeKeys(doc), { status: "added", have: null });
  assert.deepEqual(doc.global[KEY], BINDING);
  assert.equal(doc.global["cmd-t"], "tab.new");
  assert.equal(mergeKeys(doc).status, "already");
  const taken = { global: { [KEY]: "pane.split:right" } };
  assert.deepEqual(mergeKeys(taken), { status: "taken", have: "pane.split:right" });
  assert.equal(taken.global[KEY], "pane.split:right");
  assert.equal(mergeKeys({}).status, "added", "a keys.json with no global section");
  const earlier = { global: { [KEY]: { command: "pane.split", args: { direction: "right", mod: "herdr-md", props: { pick: true } } } } };
  assert.equal(mergeKeys(earlier).status, "updated", "the split this setup bound before");
  assert.deepEqual(earlier.global[KEY], BINDING);
});

test("plan: copies the source, removes what it no longer has, keeps what the app wrote", () => {
  const source = ["main.js", "viewers/a.js", "node_modules/x/index.js", "jsconfig.json"];
  const dest = ["main.js", "old.js", "viewers/gone.js", "node_modules/y/index.js", "jsconfig.json", "gpui-kit.d.ts", "viewers/gpui-kit.d.ts", ".cache/r/1.svg"];
  assert.deepEqual(plan(source, dest), { copy: ["main.js", "viewers/a.js"], remove: ["old.js", "viewers/gone.js"] });
  assert.deepEqual(plan(["a"], []), { copy: ["a"], remove: [] });
});

test("KEEP: names the files the app and a run write, nothing of a mod", () => {
  for (const f of ["node_modules/a.js", "render/node_modules/a/b.js", ".cache/r/1.svg", "jsconfig.json", "gpui-kit.d.ts", "viewers/gpui-kit.d.ts", "__pycache__/x.pyc"]) assert.ok(KEEP.test(f), f);
  for (const f of ["main.js", "mdh", "render/render.mjs", "icons/node.svg", "my.d.ts.js", "jsconfig.json.md"]) assert.ok(!KEEP.test(f), f);
});

test("filesUnder: relative paths with /, none for a missing folder", () => {
  const dir = mkdtempSync(join(tmpdir(), "herdr-setup-"));
  try {
    mkdirSync(join(dir, "a", "b"), { recursive: true });
    writeFileSync(join(dir, "x.js"), ""); writeFileSync(join(dir, "a", "b", "y.js"), "");
    assert.deepEqual(filesUnder(dir).sort(), ["a/b/y.js", "x.js"]);
    assert.deepEqual(filesUnder(join(dir, "none")), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("MODS: the three mods, each from a folder named for its own mod", () => {
  assert.deepEqual(MODS.map((m) => m.name), ["cria-file-preview", "cria-files-extended", "herdr-md"]);
  for (const { name, from } of MODS) assert.ok(from.endsWith(`/mods/${name}`), from);
});
