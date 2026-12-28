# herdr-mod-custom-setup

Personal Herdr app setup: the file-viewer mods, from my forks as submodules, plus the layout, key and install scripts.

## Quick Setup

```sh
curl -fsSL https://raw.githubusercontent.com/ivorycirrus/herdr-mod-custom-setup/main/install.sh | sh
```

Details, the steps by hand and what to check on screen: [docs/HerdrModConfig.md](docs/HerdrModConfig.md).

## What is in it

- `install.sh` — the whole setup, in one script.
- `herdr-cria/` — fork of [gsydler/herdr-cria](https://github.com/gsydler/herdr-cria) (`cria-file-preview`, `cria-files-extended`), branch `custom`.
- `herdr-md/` — fork of [ryanthedev/herdr-md](https://github.com/ryanthedev/herdr-md) (`herdr-md`, `mdh`), branch `custom`.
- `scripts/` — the Node scripts `install.sh` runs.
- `tests/` — `node --test 'tests/*.test.mjs'`.
- `docs/HerdrModConfig.md` — the guide.
