# Herdr 앱 mod 설정: 무엇을 어떻게 설치하는가

설치는 저장소 루트의 `install.sh` 하나로 끝난다. 이 문서는 그 스크립트가 무엇을 하는지, 직접 하나씩 하려면 어떻게 하는지, 화면에서 확인할 것, 업스트림 변경을 가져오는 방법을 적는다.

```sh
# 한 줄 설치: 저장소를 ~/herdr-mod-custom-setup 에 받고(HERDR_SETUP_DIR 로 바꾼다) 설치한다
curl -fsSL https://raw.githubusercontent.com/ivorycirrus/herdr-mod-custom-setup/main/install.sh | sh

# 먼저 무엇을 복사할지만 보려면
curl -fsSL https://raw.githubusercontent.com/ivorycirrus/herdr-mod-custom-setup/main/install.sh | sh -s -- --dry-run

# 이미 받았으면 저장소 루트에서
sh install.sh --dry-run     # 무엇을 복사할지만 본다
sh install.sh               # 설치
```

준비물은 Herdr 앱(실행 중), `git`, `node` 다. `python3` 는 `mdh` 에 필요하다. 바꾸기 전에 `keys.json`, `layouts/main-cria.json`, 기존 mod 폴더를 `~/herdr-app-mod-backup-<날짜시각>/` 에 복사한다. 설치 뒤에는 레이아웃을 전환하는 명령(`herdr-app do layout.switch '{"name":"main-cria"}'`)과 아래 "직접 확인할 것" 을 안내한다. 환경변수 `HERDR_APP_HOME` 은 다른 앱 홈을, `HERDR_SETUP_DIR` 는 저장소를 받을 위치를 정한다.

`install.sh` 는 아래 4(받기)부터 7(mdh)까지를 순서대로 하고, 3(준비물)을 먼저 확인한다. 5(레이아웃)는 레이아웃을 만들 뿐 전환하지 않는다. 앱 종료, `settings.json` 수정, 다른 키 바꾸기는 하지 않는다. 다시 실행해도 같은 결과다. 아래 절차는 스크립트를 쓰지 않고 같은 일을 직접 하거나, kiro-cli 에게 시킬 때의 순서다. 이 문서가 있는 폴더의 상위(이 저장소의 루트)를 `GUIDE_DIR` 이라 부른다.

## 1. 목표

Herdr 데스크톱 앱(`herdr-app`)에 아래 상태를 만든다. mod 코드는 이 저장소의 git submodule 두 개(개인 fork 의 `custom` 브랜치)에 들어 있고, 패치는 없다.

| submodule | fork | 업스트림 | mod |
|---|---|---|---|
| `herdr-cria/` | `ivorycirrus/herdr-cria` | `gsydler/herdr-cria` | `cria-file-preview`, `cria-files-extended` |
| `herdr-md/` | `ivorycirrus/herdr-md` | `ryanthedev/herdr-md` | `herdr-md` |

- `cria-file-preview`: 파일 미리보기(Markdown, PDF, 이미지, CSV, JSON, 코드). `q` 키로 pane 을 닫는다.
- `cria-files-extended`: 우클릭 메뉴가 있는 Files 패널. 블록 prop 으로 동작을 정한다.
  - `open: "tab"`: 파일은 항상 새 탭에서 열린다. 이미 열린 파일은 그 탭으로 이동한다.
  - `click: "double"`: 한 번 클릭하면 선택만 되고 더블클릭하면 열린다.
  - `markdown: "herdr-md"`: `.md`, `.markdown`, `.mdx` 는 로컬이든 리모트 머신이든 `herdr-md` 로 연다. 나머지는 `cria-file-preview` 가 연다.
- `herdr-md`: Markdown 뷰어(수식, Mermaid, 각주, 알림 블록, 하이라이트와 메모, 리모트 파일의 이미지). Herdr 앱 안에서도 Node 와 npm 을 찾는다. `mdh open` 과 `mdh pick` 은 새 탭에서 연다(`--right`, `--down` 은 split).
- 레이아웃 `main-cria`(기본 `main` 의 복제, Files 패널을 `cria-files-extended` 로 교체)와 키 `cmd-shift-o`(herdr-md 파일 선택기를 새 탭에서 연다).
- `mdh` 명령을 PATH 에 연결한다.

fork 가 어떻게 달라졌는지는 각 submodule 에서 `git log upstream/main..custom` 으로 본다.

## 2. 허용 범위와 금지

허용:
- `~/.config/herdr-app/mods/` 의 mod 폴더 3개 만들기와 갱신(`scripts/install-mods.mjs` 가 한다)
- `~/.config/herdr-app/layouts/main-cria.json` 만들기와 갱신
- `~/.config/herdr-app/keys.json` 의 `cmd-shift-o` 한 항목
- `~/.local/bin/mdh` 심볼릭 링크 만들기
- `herdr-md/mods/herdr-md/render/` 안에서 `npm install`(첫 수식과 Mermaid 렌더링 때 앱이 직접 한다)
- 백업 폴더 `~/herdr-app-mod-backup-<날짜시각>/` 만들기

금지:
- `hc server stop`, `hc server restart`, `hc update`, `herdr-app do app.*` 와 앱 종료. 모든 터미널에 영향을 준다.
- `settings.json`, Herdr 기본 mod 와 기본 레이아웃(`main`, `terminals`, `win98`) 수정. 기본 것은 앱이 시작할 때마다 덮어쓴다.
- 이미 `keys.json` 에 있는 다른 항목 바꾸기.
- submodule 의 `upstream` remote 로 push 하기. 이 저장소는 개인용이라 업스트림에 PR 을 올리지 않는다.
- 현재 레이아웃 전환(`layout.switch`)은 마지막 단계에서 사용자가 원할 때만.

## 3. 준비물 확인

아래를 실행해 결과를 기록한다. 하나라도 실패하면 멈추고 보고한다.

```sh
herdr-app --version
herdr-app status          # errors 가 [] 인지 확인
command -v git node       # node 는 mod 설치가 아니라 스크립트 실행과 수식 렌더링에 쓴다
uname -s
```

`~/.config/herdr-app/AGENTS.md` 를 읽는다. 특히 "Layouts and mods other people made" 절의 절차를 따른다. macOS 가 아니면 `herdr-md` 의 이미지 크기 계산(`sips`)과 복사(`pbcopy`)가 동작하지 않는다. 그 사실을 최종 보고에 적는다.

이미 같은 이름의 mod 가 설치돼 있으면(`ls ~/.config/herdr-app/mods | grep -E '^(cria-file-preview|cria-files-extended|herdr-md)$'`) 그것이 이전 방식(패치)으로 설치한 것인지, 사용자가 따로 고친 것인지 모른다. 4 단계의 백업을 반드시 하고, 설치가 그 폴더의 파일을 덮어쓰고 지운다고 사용자에게 알린다.

## 4. 설치 절차

### 4.1 받기

```sh
git clone --recurse-submodules https://github.com/ivorycirrus/herdr-mod-custom-setup
cd herdr-mod-custom-setup
GUIDE_DIR=$PWD       # 저장소 루트
```

이미 받았으면 `git submodule update --init` 만 한다. `herdr-cria/` 와 `herdr-md/` 가 비어 있지 않아야 한다.

### 4.2 백업

```sh
BK=~/herdr-app-mod-backup-$(date +%Y%m%d-%H%M%S); mkdir -p "$BK"
cp ~/.config/herdr-app/keys.json "$BK/"
cp -R ~/.config/herdr-app/mods/{cria-file-preview,cria-files-extended} "$BK/" 2>/dev/null
cp ~/.config/herdr-app/layouts/main-cria.json "$BK/" 2>/dev/null
```

`herdr-md` 는 `render/node_modules` 가 커서 복사하지 않는다. 기존 `herdr-md` 가 있으면 `main.js` 와 `mdh` 만 `"$BK/"` 에 복사한다.

### 4.3 mod 설치

```sh
node "$GUIDE_DIR/scripts/install-mods.mjs" --dry-run     # 무엇을 복사하고 지울지 본다
node "$GUIDE_DIR/scripts/install-mods.mjs"
```

기대 출력은 mod 3개 각각 `install <이름>: N files, M removed` 이다. 스크립트는 복사본을 만든다(심볼릭 링크는 Herdr 가 hot-reload 하지 않는다). `node_modules`, `.cache`, `jsconfig.json`, `*.d.ts` 는 건드리지 않는다. 다시 실행해도 같은 결과다. submodule 이 비어 있으면 `git submodule update --init` 을 하라는 메시지와 함께 종료 코드 1 이다.

### 4.4 mod 검사

```sh
for m in cria-file-preview cria-files-extended herdr-md; do herdr-app check ~/.config/herdr-app/mods/$m; done
```

각각 `check passed` 가 나와야 한다. `WARN ... exec'd sh` 와 `stranded script tasks` 경고는 mod 가 `init()` 에서 프로그램과 타이머를 시작해서 나는 것이라 정상이다.

### 4.5 수식 렌더러 의존성 미리 설치 (선택)

`herdr-md` 는 수식과 Mermaid 를 처음 만나면 `npm install`(약 400MB)을 한다. 앱이 직접 하므로 미리 받지 않아도 된다. 미리 받으려면(Node 필요):

```sh
cd ~/.config/herdr-app/mods/herdr-md/render && PUPPETEER_SKIP_DOWNLOAD=1 npm install --no-audit --no-fund --silent
ls node_modules/mathjax-full > /dev/null && echo ok
```

Mermaid 는 설치된 Chrome, Chromium, Brave, Edge 중 하나가 있어야 그려진다. 브라우저를 내려받지 않는다. 영상은 `ffmpeg` 가 필요하다. Node 는 앱이 `fnm` 기본 별칭, Volta, Homebrew, `/usr/local/bin` 에서 찾는다. 다른 위치에 있으면 `herdr-md/mods/herdr-md/main.js` 의 `NODE_PATH` 에 추가한다.

## 5. 레이아웃

Herdr 기본 `main` 은 읽기 전용이라 복제본을 고친다.

```sh
herdr-app do layout.clone '{"name":"main","as":"main-cria"}'     # 이미 main-cria 가 있으면 건너뛴다
node "$GUIDE_DIR/scripts/patch-layout.mjs" ~/.config/herdr-app/layouts/main-cria.json
```

기대 출력은 `changed 1 block(s)`(다시 실행하면 `already set (1)`)이다. 종료 코드 2(`no Files block`)이면 기본 레이아웃 구조가 달라진 것이므로 멈추고 `layouts/main-cria.json` 에서 `"mod": "files"` 를 찾아 보고한다. 이 단계에서는 레이아웃을 전환하지 않는다.

## 6. 키 바인딩

```sh
node "$GUIDE_DIR/scripts/merge-keys.mjs" ~/.config/herdr-app/keys.json
```

- `added cmd-shift-o`, `updated cmd-shift-o`(이전 방식의 split 바인딩을 새 탭 바인딩으로 바꿈), `already set`: 정상.
- 종료 코드 3(다른 동작이 `cmd-shift-o` 를 쓴다): 덮어쓰지 않는다. 현재 값을 보고하고 이 단계는 건너뛴다.

`keys.json` 은 저장하면 바로 반영된다. 저장 뒤 `~/.config/herdr-app/keys.error` 가 생겼는지 확인한다. 생겼으면 4.2 의 백업으로 되돌리고 보고한다.

## 7. mdh 명령 연결

```sh
mkdir -p ~/.local/bin
[ -e ~/.local/bin/mdh ] && echo "이미 있음: $(ls -l ~/.local/bin/mdh)" || ln -s ~/.config/herdr-app/mods/herdr-md/mdh ~/.local/bin/mdh
~/.local/bin/mdh --help | head -2
```

`~/.local/bin` 이 PATH 에 없으면 사용자에게 알린다. 셸 설정 파일은 고치지 않는다. `mdh` 는 python3 가 필요하다.

## 8. 마무리와 확인

```sh
herdr-app status                              # errors 가 [] 인지 확인
ls ~/.config/herdr-app/*.error 2>/dev/null    # 새 오류 파일이 없어야 한다
node --test "$GUIDE_DIR/tests/*.test.mjs"     # 이 저장소의 스크립트 테스트
```

레이아웃 전환은 사용자에게 맡긴다. 전환하면 Files 패널이 바뀐다.

```sh
herdr-app do layout.switch '{"name":"main-cria"}'     # 전환
herdr-app do layout.switch '{"name":"main"}'          # 원래대로
herdr-app do layout.show '{"id":"panel"}'             # 오른쪽 Files 패널이 숨겨져 있으면 연다
```

에이전트가 직접 볼 수 있는 확인:

```sh
mdh open /절대경로/아무파일.md          # 새 탭에 열린다
herdr-app do tab.new --name preview --mod cria-file-preview --props '{"file":"/절대경로/아무파일.svg"}'
herdr-app shot 확인.png                 # 현재 창 화면
```

## 직접 확인할 것 (Check by hand)

스크립트와 에이전트는 Files 패널을 클릭할 수 없으므로 "사용자 확인 필요" 로 보고한다. 직접 확인한 것으로 쓰지 않는다.

1. Files 패널에서 파일 한 번 클릭 → 선택 강조만 되고 열리지 않는다.
2. 같은 파일 더블클릭 → `.md` 는 `herdr-md` 로, 그 밖은 `cria-file-preview` 로 새 탭에 열린다. 열린 파일을 다시 더블클릭하면 새 탭이 생기지 않고 그 탭으로 이동한다.
3. 리모트 space 의 Files 패널에서 SVG 이미지가 들어 있는 `.md` 를 더블클릭 → 이미지가 보인다.
4. `cria-file-preview` 탭에서 `q` → 닫힌다.
5. `cmd-shift-o` → herdr-md 파일 선택기가 새 탭에서 열린다.
6. 수식 `$$ x^2 $$` 이 들어 있는 `.md` 를 열면 그려진다. Mermaid 는 Chrome 계열 브라우저가 필요하다.

## 9. 업스트림 변경 가져오기

각 submodule 은 `origin`(개인 fork)과 `upstream`(원본) 을 갖는다. `upstream` 이 없으면 만든다.

```sh
cd herdr-cria        # herdr-md 도 같은 방식
git remote add upstream https://github.com/gsydler/herdr-cria      # herdr-md: https://github.com/ryanthedev/herdr-md
git fetch upstream
git checkout custom && git merge upstream/main      # 충돌은 custom 의 변경을 살려 푼다
node --test 'files-extended/tests/*.test.mjs' 'file-preview/tests/*.test.mjs' && node scripts/check-herdr.mjs      # herdr-cria
python3 test/mdh.test.py && node --test 'test/*.test.mjs'                                                          # herdr-md
git push origin custom
cd .. && git add herdr-cria herdr-md && git commit -m "Update the forks to upstream"
```

그 뒤 4.3 부터 다시 한다. 업스트림 규칙(`herdr-cria/CLAUDE.md`)을 따른다. 두 mod 의 `open-file.js` 는 같아야 하고, 커밋 제목은 명령형 72자 이하에 `Changelog:` 트레일러를 붙인다.

## 10. 되돌리기

- mod 제거: `rm -rf ~/.config/herdr-app/mods/{cria-file-preview,cria-files-extended,herdr-md}`
- 레이아웃 제거: 먼저 `layout.switch` 로 `main` 으로 돌린 뒤 `rm ~/.config/herdr-app/layouts/main-cria.json`
- 키 복구: `cp "$BK/keys.json" ~/.config/herdr-app/keys.json`
- mdh 링크 제거: `rm ~/.local/bin/mdh` (심볼릭 링크일 때만)

위 삭제 명령은 사용자가 요청했을 때만 실행한다.

## 11. 보고 형식

작업이 끝나면 아래를 짧게 보고한다. 에이전트가 직접 확인한 것과 사용자가 화면에서 확인해야 하는 것을 구분해서 쓴다.

- 단계별 결과: 4.1 받기, 4.3 설치(mod 별 파일 수), 4.4 `check` 결과, 4.5 npm 설치, 5 레이아웃, 6 키, 7 mdh, 8 테스트
- 건너뛴 단계와 이유(키 충돌, Chrome 없음, macOS 아님 등)
- 사용자가 화면에서 확인할 항목(8 단계의 6개)과 레이아웃 전환 명령
- 되돌리는 방법을 한 줄로
