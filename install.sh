#!/bin/sh
# Sets up the Herdr app with the file-viewer mods from this repo's two submodule forks:
# clones the repo (unless it runs from a clone), backs up what it will change, installs the
# mods, points a copy of the main layout at cria-files-extended, binds cmd-shift-o and links
# mdh. Safe to run again. Steps and what to check by hand: docs/HerdrModConfig.md.
#
#   sh install.sh [--dry-run]
#   curl -fsSL https://raw.githubusercontent.com/ivorycirrus/herdr-mod-custom-setup/main/install.sh | sh
#   curl -fsSL .../install.sh | sh -s -- --dry-run
#
# HERDR_SETUP_DIR: where the repo is cloned (default ~/herdr-mod-custom-setup).
# HERDR_APP_HOME: another Herdr app home (default ~/.config/herdr-app).
# It never stops or restarts the app, changes settings.json or the shipped layouts, switches
# the layout, or replaces a key that is bound to something else.
set -eu

REPO_URL="https://github.com/ivorycirrus/herdr-mod-custom-setup"
REPO_SLUG="ivorycirrus/herdr-mod-custom-setup"
APP_HOME="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
SETUP_DIR="${HERDR_SETUP_DIR:-$HOME/herdr-mod-custom-setup}"
LAYOUT="main-cria"
DRY=0
case "${1:-}" in
  "") ;;
  --dry-run) DRY=1 ;;
  *) echo "usage: sh install.sh [--dry-run]" >&2; exit 1 ;;
esac

step() { printf '\n==> %s\n' "$1"; }
say() { printf '    %s\n' "$1"; }
warn() { printf '    WARN: %s\n' "$1" >&2; }
die() { printf 'ERROR: %s\n' "$1" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

step "Checking what is needed"
have git || die "git is not installed"
have node || die "node is not installed: the setup scripts are Node scripts (install it, then run this again)"
have herdr-app || die "herdr-app is not on PATH: install the Herdr desktop app first"
herdr-app status >/dev/null 2>&1 || die "the Herdr app is not answering: open the app, then run this again"
say "$(herdr-app --version 2>/dev/null | head -1), node $(node -v), $(uname -s)"
[ "$(uname -s)" = Darwin ] || warn "not macOS: herdr-md's image sizes (sips) and copy (pbcopy) won't work"
have python3 || warn "python3 is missing: the mdh command needs it"

# From a clone (sh install.sh) it uses that clone; piped from curl it clones to SETUP_DIR.
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" 2>/dev/null && pwd || true)
if [ -n "$HERE" ] && [ -f "$HERE/scripts/install-mods.mjs" ]; then
  ROOT=$HERE
else
  ROOT=$SETUP_DIR
  step "Getting the repo into $ROOT"
  if [ -d "$ROOT/.git" ]; then
    git -C "$ROOT" pull --ff-only || die "$ROOT could not fast-forward: resolve it by hand"
  elif [ -e "$ROOT" ]; then
    die "$ROOT exists and is not a clone of this repo"
  else
    git clone --recurse-submodules "$REPO_URL" "$ROOT" 2>/dev/null \
      || { have gh && gh repo clone "$REPO_SLUG" "$ROOT" -- --recurse-submodules; } \
      || die "could not clone $REPO_URL (a private repo needs git credentials or an authenticated gh)"
  fi
fi
step "Making sure the submodules are there"
git -C "$ROOT" submodule update --init --recursive || die "git submodule update failed"
for sub in herdr-cria herdr-md; do
  say "$sub $(git -C "$ROOT/$sub" rev-parse --short HEAD)"
done

if [ "$DRY" = 1 ]; then
  step "Dry run: what would be installed"
  node "$ROOT/scripts/install-mods.mjs" --dry-run
  say "nothing was changed"
  exit 0
fi

step "Backing up what this changes"
BK="$HOME/herdr-app-mod-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BK"
for item in keys.json layouts/$LAYOUT.json mods/cria-file-preview mods/cria-files-extended mods/herdr-md/main.js mods/herdr-md/mdh; do
  [ -e "$APP_HOME/$item" ] && { mkdir -p "$BK/$(dirname "$item")"; cp -R "$APP_HOME/$item" "$BK/$item"; }
done
say "$BK"

step "Installing the mods"
node "$ROOT/scripts/install-mods.mjs"

step "Checking the mods load"
for m in cria-file-preview cria-files-extended herdr-md; do
  herdr-app check "$APP_HOME/mods/$m" 2>&1 | grep -q "check passed" || die "herdr-app check failed for $m: run \`herdr-app check $APP_HOME/mods/$m\`"
  say "check passed: $m"
done

step "Layout $LAYOUT"
if [ ! -f "$APP_HOME/layouts/$LAYOUT.json" ]; then
  herdr-app do layout.clone "{\"name\":\"main\",\"as\":\"$LAYOUT\"}" >/dev/null || die "could not clone the main layout"
fi
node "$ROOT/scripts/patch-layout.mjs" "$APP_HOME/layouts/$LAYOUT.json" || die "the layout has no Files block: see docs/HerdrModConfig.md"

step "Key cmd-shift-o"
KEYS_STATUS=0
node "$ROOT/scripts/merge-keys.mjs" "$APP_HOME/keys.json" || KEYS_STATUS=$?
[ "$KEYS_STATUS" = 0 ] || [ "$KEYS_STATUS" = 3 ] || die "could not bind cmd-shift-o"
[ "$KEYS_STATUS" = 0 ] || warn "cmd-shift-o was left as it was"
ls "$APP_HOME"/*.error >/dev/null 2>&1 && warn "the app wrote an .error file: restore keys.json from $BK"

step "mdh command"
LINK="$HOME/.local/bin/mdh"
TARGET="$APP_HOME/mods/herdr-md/mdh"
chmod +x "$TARGET"
if [ -L "$LINK" ] && [ "$(readlink "$LINK")" = "$TARGET" ]; then
  say "$LINK already points to the mod"
elif [ -e "$LINK" ] || [ -L "$LINK" ]; then
  warn "$LINK exists and is something else: left alone"
else
  mkdir -p "$HOME/.local/bin" && ln -s "$TARGET" "$LINK" && say "linked $LINK"
fi
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) warn "$HOME/.local/bin is not on PATH: add it to use mdh" ;; esac

step "The app"
herdr-app status 2>&1 | grep -Eq '"errors": *\[\]' && say "no errors" || warn "herdr-app status reports errors: run \`herdr-app status\`"

cat <<EOF

Done. Backup: $BK

Switch to the layout when you want it:
  herdr-app do layout.switch '{"name":"$LAYOUT"}'     (back: '{"name":"main"}')
  herdr-app do layout.show '{"id":"panel"}'            (opens the Files panel if it is hidden)

Check by hand (a script can't click in the app): docs/HerdrModConfig.md, "Check by hand".
EOF
