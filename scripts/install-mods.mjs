#!/usr/bin/env node
// Copies the three mods from the submodules into the Herdr app's mods folder.
// Usage: node scripts/install-mods.mjs [--dry-run]
//
// A copy, never a symlink: Herdr doesn't hot-reload a symlinked mod. Files the app or a run
// writes into a mod (node_modules, .cache, jsconfig.json, *.d.ts) are neither copied nor
// removed; a file the source no longer has is removed from the copy.
// HERDR_APP_HOME picks another app home. No dependencies. Exit 1 when a submodule is empty.

import { readdirSync, existsSync, mkdirSync, copyFileSync, rmSync, lstatSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

export const MODS = [
  { name: "cria-file-preview", from: "herdr-cria/file-preview/mods/cria-file-preview" },
  { name: "cria-files-extended", from: "herdr-cria/files-extended/mods/cria-files-extended" },
  { name: "herdr-md", from: "herdr-md/mods/herdr-md" },
];
// What the app or a run writes into a mod folder, not part of the mod.
export const KEEP = /(^|\/)(node_modules|\.cache|__pycache__)(\/|$)|(^|\/)(jsconfig\.json|[^/]+\.d\.ts)$/;

/** What to do to bring a mod's copy to its source: files (relative, "/"-separated) to copy and to remove. */
export function plan(sourceFiles, destFiles) {
  const copy = sourceFiles.filter((f) => !KEEP.test(f)), wanted = new Set(copy);
  return { copy, remove: destFiles.filter((f) => !KEEP.test(f) && !wanted.has(f)) };
}

/** Every file under `dir`, as relative paths with "/" (none when it doesn't exist). */
export function filesUnder(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path, base) : [relative(base, path).split("\\").join("/")];
  });
}

function main(args) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), dry = args.includes("--dry-run");
  const mods = join(process.env.HERDR_APP_HOME ?? join(homedir(), ".config", "herdr-app"), "mods");
  for (const { name, from } of MODS) {
    const source = join(root, from), dest = join(mods, name), files = filesUnder(source);
    if (!files.length) { console.error(`${from} is empty: run \`git submodule update --init\``); process.exit(1); }
    if (existsSync(dest) && lstatSync(dest).isSymbolicLink()) { console.error(`${dest} is a symlink: remove it first`); process.exit(1); }
    const { copy, remove } = plan(files, filesUnder(dest));
    console.log(`${dry ? "would install" : "install"} ${name}: ${copy.length} files, ${remove.length} removed`);
    if (dry) continue;
    for (const file of copy) { mkdirSync(dirname(join(dest, file)), { recursive: true }); copyFileSync(join(source, file), join(dest, file)); }
    for (const file of remove) rmSync(join(dest, file));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
