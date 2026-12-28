# herdr-mod-custom-setup

Personal Herdr app setup: the file-viewer mods, from my forks as submodules, plus the layout, key and install scripts.

- `herdr-cria/` — fork of [gsydler/herdr-cria](https://github.com/gsydler/herdr-cria) (`cria-file-preview`, `cria-files-extended`), branch `custom`.
- `herdr-md/` — fork of [ryanthedev/herdr-md](https://github.com/ryanthedev/herdr-md) (`herdr-md`, `mdh`), branch `custom`.
- `scripts/` — `install-mods.mjs` copies the mods into `~/.config/herdr-app/mods`; `patch-layout.mjs` and `merge-keys.mjs` set the Files panel and `cmd-shift-o`.
- `tests/` — `node --test 'tests/*.test.mjs'`.
- `GUIDE.md` — the steps, written for kiro-cli to run.

Not for upstream: nothing here is a pull request.
