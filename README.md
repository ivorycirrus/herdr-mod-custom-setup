# herdr-mod-custom-setup

Personal Herdr app setup: the file-viewer mods, from my forks as submodules, plus the layout, key and install scripts.

## Quick Setup

With the Herdr app open (needs `git` and `node`):

```sh
curl -fsSL https://raw.githubusercontent.com/ivorycirrus/herdr-mod-custom-setup/main/install.sh | sh
```

While this repo is private, `curl` can't read it; use an authenticated `gh` instead:

```sh
gh api repos/ivorycirrus/herdr-mod-custom-setup/contents/install.sh -H 'Accept: application/vnd.github.raw' | sh
```

It clones the repo to `~/herdr-mod-custom-setup`, backs up what it changes to `~/herdr-app-mod-backup-<time>`, installs the mods, makes a `main-cria` layout, binds `cmd-shift-o` and links `mdh`. It does not switch the layout or restart the app, and running it again is safe. To see what it would install first, add `-s -- --dry-run` after `sh`.

After it, switch to the layout (`herdr-app do layout.switch '{"name":"main-cria"}'`) and go through "Check by hand" in [docs/HerdrModConfig.md](docs/HerdrModConfig.md).

## What is in it

- `install.sh` — the whole setup, in one script.
- `herdr-cria/` — fork of [gsydler/herdr-cria](https://github.com/gsydler/herdr-cria) (`cria-file-preview`, `cria-files-extended`), branch `custom`.
- `herdr-md/` — fork of [ryanthedev/herdr-md](https://github.com/ryanthedev/herdr-md) (`herdr-md`, `mdh`), branch `custom`.
- `scripts/` — `install-mods.mjs` copies the mods into `~/.config/herdr-app/mods`; `patch-layout.mjs` and `merge-keys.mjs` set the Files panel and `cmd-shift-o`.
- `tests/` — `node --test 'tests/*.test.mjs'`.
- `docs/HerdrModConfig.md` — what each step does, the steps by hand, what to check on screen, how to take in upstream changes.

Not for upstream: nothing here is a pull request.
