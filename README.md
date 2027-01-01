<p align="center">
  <img src="https://github.com/relesermton/MintSS-OS.30/blob/main/assets/icon.svg" width="150" alt="MintSS logo" />
</p>

# MintSS OS 3.0 🌿

**A fresh little desktop that runs entirely in your browser.**

MintSS OS 3.0 “Minty” is a web-native operating system: a window manager, a
persistent virtual file system, a shell, and a suite of small apps, all built
with plain web technology. Its **Mint Core** brings together MintInit,
MintFS, MintStorage, MintIndex, MintJS, MintWASM, Mint+1, MintLithium,
MintKernel, MintVer, MintOS, MintFont, MintCursor, MintVM, MintBM,
MintBootX64, MintUEFI, MintM, MintGL, MintStore, MintInit1A,
MintInit1B, MintDesktop, MintTree and MintWorker. No backend, no accounts, no tracking. Everything lives in
your browser.

![MintSS](https://img.shields.io/badge/MintSS-3.0.0-34d399?style=flat-square) ![Runtime](https://img.shields.io/badge/runtime-browser-38bdf8?style=flat-square) ![No build step](https://img.shields.io/badge/build-none%20needed-a78bfa?style=flat-square)

## Screenshots

<table>
  <tr>
    <td><img src="assets/screenshots/desktop.png" width="100%" alt="MintSS desktop" /></td>
    <td><img src="assets/screenshots/calendar.png" width="100%" alt="Calendar app" /></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/photos.png" width="100%" alt="Photos app" /></td>
    <td><img src="assets/screenshots/dos.png" width="100%" alt="MS-DOS mode (F1)" /></td>
  </tr>
</table>

---

## Run it

ES modules need an HTTP server (opening `index.html` with `file://` will not work).

```bash
cd MintSS-OS-3.0
./serve.sh
```

Then open **http://localhost:8080** in a modern browser. `serve.sh` uses
`serve.py`, a tiny standard-library server with no-cache headers so edited
modules never go stale. You can also run `python3 serve.py 8080` directly.

No installation, bundler, or framework required.

---

## What's inside

| App | What it does |
| --- | --- |
| **Welcome** | A friendly tour of MintSS |
| **Files** | Browse, search, create, rename, duplicate, download and delete files |
| **Terminal** | MintShell: `ls`, `cd`, `cat`, `mkdir`, `rm`, `mv`, `cp`, `echo`, `open`, `theme`, `neofetch`, and more |
| **MintPad** | A text editor with a file picker, save/save-as, word wrap and a live cursor readout |
| **MintWeb** | A small browser with an address bar, history, bookmarks and an embed-friendly start page |
| **MintBrush** | Canvas painting with color, brush size, eraser, undo and PNG export |
| **MintSnake** | The classic snake game, with a persistent high score |
| **Calculator** | Keyboard-friendly calculator with a real expression parser |
| **MintJS** | Sandboxed JavaScript playground with console output |
| **MintWASM** | WebAssembly lab: load modules, inspect exports, call functions |
| **Mint+1** | Mint Core status and installable extras hub |
| **Clock** | Analog + digital clock and world time (installable extra) |
| **MintFont** | Typography studio for the three Mint display faces |
| **MintM** | Machine monitor: windows as processes, services and live telemetry |
| **Mint Store** | Browse, search, install, open and remove Mint apps |
| **MintGL Lab** | WebGL shader canvas with WebRTC loopback, GPU info and PNG export (extra) |
| **Settings** | Themes, accent colors, wallpapers, display name, backups, reset and power |

### Mint Core

MintSS is assembled from twenty-five named parts. The **Mint+1** app shows their live status, and `core` in the terminal prints a summary.

| Component | Role |
| --- | --- |
| **MintInit** | Service supervisor: registers and tracks the running Mint Core services |
| **MintTree** | File tree explorer over MintFS: recursive walk, file/dir stats and paths |
| **MintFS** | The persistent virtual file system mounted at `/` |
| **MintStorage** | Namespaced `localStorage` layer with a memory fallback, usage stats and snapshots |
| **MintIndex** | In-memory index over files and apps, powering Mint menu file search and `find` |
| **MintJS** | Sandboxed JavaScript runtime (isolated iframe, no DOM or network access, enforced timeout) |
| **MintWASM** | WebAssembly loader with a built-in demo module and export inspector |
| **Mint+1** | The extras layer: install or remove optional Mint apps at runtime |
| **MintLithium** | Power, memory, battery and frame-rate telemetry |
| **MintKernel** | Web kernel identity, uptime and capability detection |
| **MintVer** | Version parsing, comparison and the component registry |
| **MintOS** | The system identity that ties kernel, version and init together |
| **MintFont** | Display typography manager with three Mint font presets |
| **MintCursor** | Cursor themes applied through CSS custom properties |
| **MintVM** | Stack virtual machine with a two-pass assembler |
| **MintBM** | Boot manager / boot-loader: owns entries and hands off to the boot chain |
| **MintBootX64** | The x86_64 boot stage of the chain; in the browser it's a themed web bridge, not native x64 execution |
| **MintUEFI** | The UEFI BIOS stage of the chain; in the browser it's a themed web bridge, not native UEFI execution |
| **MintM** | Machine monitor: maps windows to processes and surfaces MintInit + MintLithium |
| **MintGL** | Renderer 4.5: WebGL shader/runtime helpers + WebRTC canvas streaming |
| **MintStore** | Catalog and storefront for Mint apps; installs optional apps through Mint+1 |
| **MintInit1A** | System init stage: kernel, storage, MintFS, index, renderer and boot services |
| **MintInit1B** | Session init stage: runtime, store, fonts, cursor, monitor and window manager |
| **MintDesktop** | Desktop layer; turning it on brings the Shell (MintShell service) up |
| **MintWorker** | A pool of real Web Workers for background jobs, with tracking and benchmarks |

### MintFont

MintFont ships three display faces: **Aestetic 2001**, **Aestetic Circle** and
**AESTETIC bubble 3.D**. They are typographic presets made from carefully
layered font stacks and effects, so they adapt to the fonts installed on your
device. Open **MintFont** from the Mint menu (or Settings → Appearance) to type
a sample, preview each face, and apply one to the brand, lock clock, headings
and Clock display. Body text stays on the Mint UI system font.

### Boot chain

**MintBM** is the boot manager / boot-loader. It selects the MintSS entry and
hands off to **MintBootX64** for the x86_64 boot stage. In a browser that stage
is a themed web bridge rather than native x64 execution. **MintKernel** takes
over next, **MintInit** starts the services, and **MintShell** brings up the
desktop.

### MintGL 4.5

**MintGL** is the renderer: WebGL context creation, shader compilation,
capability probing, and `clear` / `enableBlend` / `disableBlend` /
`bindTexture` helpers modelled on the LWJGLT `Render.java` surface. It is
paired with **WebRTC** for canvas streaming. Install **MintGL Lab** from the
Mint Store to see a live WebGL shader, GPU details and a WebRTC loopback
preview of the canvas.

### Mint Store

**Mint Store** is the storefront for Mint apps. Optional apps are installed
through Mint+1, so the Store and the extras hub always agree. Browse by
category, search, install, open or remove apps. The featured entry is MintGL
Lab; Clock is another installable extra.

### Desktop features

- Draggable, resizable, minimizable and maximizable windows
- A dock with running-app indicators
- Mint menu with app search
- Calendar popover, user menu and power options
- Right-click context menus on the desktop and in Files
- Lock screen, sign-in, restart and shut-down screens
- Seven wallpapers, six accent colors, light and dark themes
- Mint menu search across apps **and file contents** via MintIndex
- MintJS sandbox and MintWASM lab for running code
- MintGL 4.5 renderer with WebGL shaders and WebRTC canvas streaming
- Mint Store for discovering and installing apps
- `.appm` applications: installable app packages — double-click in Files, use MintAppm, or `appm install` in the terminal
- DevloperMintSStore: publish apps into Mint Store (dependencies: Appm Runner + MinZip)
- MintMedia: view PNG/JPG/GIF/SVG/WebP images, MP4/WebM video and MP3/WAV/OGG audio (double-click in Files)
- Calendar app with per-day events, and Photos app (gallery + slideshow for all images; images open in Photos)
- Archive Viewer: see inside ZIP/TAR/TAR.GZ/GZ archives and extract files (RAR5 listing; RAR extraction unsupported in browsers)
- Press **F1** on the boot/lock screen for an **MS-DOS** mode (`dir`, `cd`, `type`, `tree`, `exit`…), **2** at boot for the **MintBIOS** setup utility (fast boot, DOS-by-default, sounds, password; also `bios` in MintShell), or **1** for the **boot menu** (normal / MS-DOS / safe mode / BIOS; also `bootmenu`)
- Notification bar: bell in the top bar with unread badge and a persisted notification center
- `BASE_CSS_VALIDATION` service — runtime checks of base.css tokens, rules and font rendering (`csscheck` in MintShell, Settings → Developer)
- More apps: **MintConracr** (contracts), **MintCamera** (webcam captures to Pictures), **MintStocks** (simulated paper trading), **MintWeather** (live Open-Meteo forecasts), **MintMusic** (chiptunes + your audio files), **MintAppmStudio** (author/install/publish .appm packages — including **code apps**: write your app in `main.gm3`, save/install it as a `.appm`, publish bundles `main.gm3` in the ZIP, and double-click any `.gm3` file in Files to run it)
- MintWeb loads pages through **Scramjet** (vendored in `assets/scramjet/`, WISP transport) instead of a raw iframe, so sites that block embedding still render; the WISP server is configurable on MintWeb's start page (optional local server: `server/wisp.mjs`)
- **Quick launcher**: `Ctrl/⌘+K` (or the top-bar search button) searches apps, files and system actions in one palette — with recent files and pinned dock apps when the box is empty
- Profile pictures: set one in Settings → Desktop (from your computer or MintFS photos), shown on the lock screen and menus
- Easter eggs: F1 toggles MS-DOS, Konami code, type `minty`, `bsod` / `psod` / `rsod` / `wsod` / `blacksod` / `nodevice` for crash screens (also `crash <kind>` / `trigger` in MintShell, the TRIGGER button in Settings → Developer, and an armable random-crash trigger there), triple-click battery — plus a secret **EFI** partition (`mountVol -EFI -Ik` in MintShell/DOS runs Bootmgfw.fw, Boot.fw, bootRes.fw)
- Trash Can (restore/permanent delete) and Welcome **Assistant** button — ask how to use MintSS; right-click menus have New Folder, Delete, Copy, Cut and Paste
- Right-click the Start button: MintPartition, MintExtarasfeature, MintAppManager, MintPowerShell, MintDevice Manager
- MintShell Tools-Expansion: `tools-expansion enable`, `import tools from kernel.mint.org`, variables (`Name = ExampleApp`, `$app`), `;` command chaining
- `.appz` portable apps: executable packages that run directly without installing (JSON or ZIP)
- MintVM stack machine with an assembler (`vm` in the terminal)
- MintBM boot manager and MintBootX64 web boot stage
- MintUEFI: the UEFI BIOS stage (web bridge)
- MintTree: a recursive file tree explorer over MintFS
- Two-stage MintInit: **1A** system services and **1B** session services
- MintWorker: a real Web Worker pool (`worker fib 35` in the terminal)
- MintM machine monitor for processes, services and telemetry
- Mint cursor themes: Mint, Glass, Contrast or System
- Mint+1 extras hub for installing optional apps
- A tiny startup chime (Web Audio), no assets required
- Offline support after the first visit (service worker, network-first)
- Everything persisted through MintStorage in `localStorage`

---

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt + Space` | Open / close the Mint menu |
| `Ctrl + Alt + T` | New terminal |
| `Alt + Tab` | Cycle windows |
| `Enter` | Sign in from the lock screen |
| `Ctrl + S` | Save in MintPad |
| `Ctrl + Shift + S` | Save as in MintPad |
| `Ctrl + O` / `Ctrl + N` | Open / new file in MintPad |
| `Ctrl + Z` | Undo in MintBrush |
| `Ctrl + Enter` | Run code in MintJS |
| `↑` / `↓` | Shell history |
| `Tab` | Complete a shell command or path |

---

## Project layout

```
MintSS-OS-3.0/
├─ index.html               # the desktop's HTML shell
├─ sw.js                    # service worker: network-first offline cache
├─ manifest.webmanifest     # installable web app metadata
├─ serve.sh                 # zero-dependency local server
├─ serve.py                 # the server itself (no-cache headers)
├─ package.json
├─ tsconfig.json
├─ assets/
│  ├─ icon.svg
│  └─ scramjet/             # vendored Scramjet bundles for MintWeb
└─ src/
   ├─ os/
   │  ├─ boot.mjs           # splash screen → lock screen
   │  ├─ efi.mjs            # MintEfi: secret EFI partition (mountVol -EFI -Ik)
   │  ├─ BASE_CSS_VALIDATION.mjs # validates base.css (csscheck in MintShell)
   │  ├─ kernel.mjs         # desktop shell, menus, app hosting, power
   │  ├─ wm.mjs             # window manager
   │  ├─ fs.mjs             # MintFS: persistent virtual file system
   │  ├─ storage.mjs        # MintStorage: namespaced persistence layer
   │  ├─ init.mjs           # MintInit: service supervisor
   │  ├─ index.mjs          # MintIndex: file and app search index
   │  ├─ mintjs.mjs         # MintJS: sandboxed JavaScript runtime
   │  ├─ mintwasm.mjs       # MintWASM: WebAssembly loader
   │  ├─ plusone.mjs        # Mint+1: extras registry
   │  ├─ mintkernel.mjs     # MintKernel: identity and capabilities
   │  ├─ mintver.mjs        # MintVer: version registry
   │  ├─ mintos.mjs         # MintOS: system identity
   │  ├─ lithium.mjs        # MintLithium: performance telemetry
   │  ├─ media.mjs          # MintMedia: media viewer core + samples
   │  ├─ archive.mjs        # MintArchive: ZIP/TAR/TAR.GZ/RAR listing + extraction
   │  ├─ mintfont.mjs       # MintFont: typography presets
   │  ├─ mintcursor.mjs     # MintCursor: cursor themes
   │  ├─ mintvm.mjs         # MintVM: stack VM + assembler
   │  ├─ mintbm.mjs         # MintBM: boot manager / boot-loader
   │  ├─ mintbootx64.mjs    # MintBootX64: x86_64 boot stage
   │  ├─ mintuefi.mjs       # MintUEFI: UEFI BIOS stage
   │  ├─ mintm.mjs          # MintM: machine monitor
   │  ├─ mintgl.mjs         # MintGL: WebGL renderer + WebRTC
   │  ├─ store.mjs          # MintStore: app catalog
   │  ├─ mintworker.mjs     # MintWorker: Web Worker pool
   │  ├─ minttree.mjs       # MintTree: file tree explorer
   │  ├─ mintdesktop.mjs    # MintDesktop: desktop layer, turns on the Shell
   │  ├─ registry.mjs       # MintRegistry: HKEY_*_MINT hives (password hex in LOCAL)
   │  ├─ appm.mjs           # MintAppm: .appm application packages
   │  ├─ mintzip.mjs        # MintZip (MinZip): ZIP create/read
   │  ├─ appmrunner.mjs     # Appm Runner: runs/publishes .appm apps
   │  ├─ appz.mjs           # MintAppz: portable .appz executables
   │  ├─ osfiles.mjs        # OS core file list (/System/os in MintFS)
   │  ├─ settings.mjs       # preferences, accents, wallpapers
   │  ├─ apps.mjs           # app registry
   │  └─ ui.mjs             # DOM helpers, icon set, dialogs, toasts
   ├─ apps/
   │  ├─ welcome.mjs
   │  ├─ files.mjs
   │  ├─ terminal.mjs
   │  ├─ editor.mjs
   │  ├─ browser.mjs
   │  ├─ paint.mjs
   │  ├─ snake.mjs
   │  ├─ calculator.mjs
   │  ├─ mintjs.mjs
   │  ├─ mintwasm.mjs
   │  ├─ plusone.mjs
   │  ├─ clock.mjs
   │  ├─ mintfont.mjs
   │  ├─ mintm.mjs
   │  ├─ mintgl.mjs
   │  ├─ store.mjs
   │  ├─ mintappm.mjs
   │  ├─ devlopermintssstore.mjs
   │  ├─ appzrunner.mjs
   │  ├─ mintmedia.mjs
   │  ├─ mintarchive.mjs
   │  ├─ calendar.mjs
   │  ├─ photos.mjs
   │  ├─ trash.mjs
   │  ├─ assistant.mjs
   │  ├─ mintpartition.mjs
   │  ├─ mintextrasfeature.mjs
   │  ├─ mintappmanager.mjs
   │  ├─ mintpowershell.mjs
   │  ├─ mintdevicemanager.mjs
   │  └─ settings.mjs
   ├─ styles/
   │  ├─ base.css           # tokens, boot, lock, shared controls
   │  ├─ base_css2.css      # second base layer: touch/document defaults
   │  ├─ desktop.css        # wallpaper, top bar, dock, menus, toasts
   │  ├─ windows.css        # window chrome and interactions
   │  └─ apps.css           # app-specific UI
   └─ types/
      └─ os.ts              # TypeScript declarations for the OS API
```

### About `.ts`

The runtime is native ES modules (`.mjs`) so it works in the browser with no
build step. `src/types/os.ts` is the typed public API for the OS, useful in
editors and for anyone extending MintSS with TypeScript. `tsconfig.json` is set
up for type checking; `npm run typecheck` requires TypeScript installed.

---

## Your data

MintFS and your settings live in this browser's `localStorage`:

- `mintss3.fs` — the file system
- `mintss3.settings` — preferences
- `mintss3.plusone` — installed Mint+1 extras

Use **Settings → System** to download a JSON backup, restore one, reset
settings, or factory reset. Clearing site data in your browser also removes
MintSS's disk.

---

## File API

Move files between your computer and MintFS:

- **Files app:** Import button (or drag & drop onto a Files window) brings files from your computer into the current folder. Right-click a file → **Download**, or select a file and use the toolbar download button, to save it back to your computer.
- **JS API** (available in every app, the devtools console, and scripts):

  ```js
  const results = await window.mintss.fileApi.importFiles(files, '/Home/Downloads');
  window.mintss.fileApi.downloadFile('/Home/Projects/hello.appm');
  window.mintss.fileApi.list('/Home'); // plus read / write / exists passthroughs
  ```

  Binary files that are not valid UTF-8 are stored base64-marked inside MintFS and restored byte-for-byte on download (`.appz` files round-trip too).
- **HTTP API** (dev server only — `./serve.sh`; paths are confined to the project folder):

  | Method | Path | Description |
  | --- | --- | --- |
  | `GET` | `/api/files?path=src/os` | JSON listing of a project folder |
  | `GET` | `/api/download?path=README.md` | Download a project file |
  | `POST` | `/api/upload?path=notes/hello.txt` | Upload a raw body to a project path (max 25 MB) |

  The HTTP API does not run on GitHub Pages (static hosting) — the JS API works everywhere.

## Adding an app

Create `src/apps/my-app.mjs`:

```js
import { h } from '../os/ui.mjs';

export default {
  id: 'my-app',
  name: 'My App',
  icon: 'sparkles',
  color: '#34d399',
  description: 'Something new',
  width: 600,
  height: 420,
  mount(win, os) {
    win.body.append(h('div', { class: 'app' }, 'Hello from my app!'));
  },
};
```

Register it in `src/os/apps.mjs` and optionally add its id to `DOCK_APPS`.
Available icons live in the `ICONS` map in `src/os/ui.mjs`.

To ship it as an installable extra, set `optional: true` in the manifest and
add a matching entry to `EXTRA_CATALOG` in `src/os/plusone.mjs`. It will then
appear in the **Mint+1** hub and can be installed or removed at runtime.

---

## Notes & limits

- MintWeb loads external sites through Scramjet (service-worker interception
  over a WISP proxy server), which bypasses `X-Frame-Options` / CSP embedding
  blocks. Page traffic goes through the configured WISP server (public
  `wss://anura.pro/` by default — change it on MintWeb's start page, or run
  `server/wisp.mjs` locally); if Scramjet can't start, MintWeb falls back to a
  direct iframe.
- This repo has a helper bot, **`relesermton[bot]`** (a GitHub App installed only on this repo;
  issues/PRs read-write, code read-only). It is driven locally by `bot/relesermton_bot.py`
  (comment/close/label/assign) using a private key kept outside the repo in
  `~/.config/mintss-bot/` — never commit `*.pem` files.
- Storage is limited by the browser's `localStorage` quota (usually around 5 MB).
- MintJS runs in an isolated iframe with no same-origin access, no MintSS DOM
  access, no network access, and a three-second timeout.
- MintWASM modules that import more than `env.log` need a custom import object;
  the built-in demo and simple numeric modules run out of the box.
- MintBootX64 is a themed browser boot stage. It does not execute native x64
  code; MintVM is a stack machine, not a hardware virtual machine.
- MintCursor uses SVG data-URI cursors with native fallbacks; the System theme
  uses your browser's own pointers.
- MintGL needs WebGL; its WebRTC loopback also needs WebRTC and canvas capture.
  The stream never leaves your machine. MintGL Lab is installable from Mint Store.
- Mint Store and Mint+1 share the same install state (`mintss3.plusone`).
- MintIndex rebuilds whenever MintFS changes, so Mint menu file search stays current.
- MintBrush exports PNGs through the browser download; it does not write binary
  images into MintFS.
- Built and tested in Chromium-based browsers; modern Firefox and Safari
  should also work.

---

Made with a lot of mint, a little CSS, and no servers. Enjoy your new desktop. 🌿
