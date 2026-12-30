/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · kernel.mjs
   Desktop shell: top bar, dock, Mint menu, lock screen, app host
   ═══════════════════════════════════════════════════════════════ */

import {
  h, iconEl, toast, contextMenu, promptDialog, timeString, dateString, formatBytes,
} from './ui.mjs';
import { SettingsStore } from './settings.mjs';
import { VirtualFS } from './fs.mjs';
import { MintStorage } from './storage.mjs';
import { MintInit } from './init.mjs';
import { MintIndex } from './index.mjs';
import { MintJS } from './mintjs.mjs';
import { MintWASM } from './mintwasm.mjs';
import { MintPlusOne } from './plusone.mjs';
import { MintKernel } from './mintkernel.mjs';
import { MintVer } from './mintver.mjs';
import { MintOSIdentity } from './mintos.mjs';
import { MintLithium } from './lithium.mjs';
import { MintFont } from './mintfont.mjs';
import { MintCursor } from './mintcursor.mjs';
import { MintVM } from './mintvm.mjs';
import { MintBM } from './mintbm.mjs';
import { MintBootX64 } from './mintbootx64.mjs';
import { MintM } from './mintm.mjs';
import { MintGL } from './mintgl.mjs';
import { MintStore } from './store.mjs';
import { MintWorker } from './mintworker.mjs';
import { WindowManager } from './wm.mjs';
import { MintTree } from './minttree.mjs';
import { MintUEFI } from './mintuefi.mjs';
import { MintDesktop } from './mintdesktop.mjs';
import { MintRegistry } from './registry.mjs';
import { MintAppm } from './appm.mjs';
import { MintZip } from './mintzip.mjs';
import { MintAppmRunner } from './appmrunner.mjs';
import { MintAppz } from './appz.mjs';
import { MintFileApi } from './fileapi.mjs';
import { MintMedia, mediaKind } from './media.mjs';
import { MintArchive, isArchiveFile } from './archive.mjs';
import { MintEfi } from './efi.mjs';
import { BaseCssValidation } from './BASE_CSS_VALIDATION.mjs';
import { MintScramjet } from './scramjet.mjs';
import { MintBIOS } from './mintbios.mjs';
import { MintBootMenu } from './bootmenu.mjs';
import { MintPalette } from './palette.mjs';
import { MintCrashScreens } from './crashscreens.mjs';
import { ensureSystemOsTree } from './osfiles.mjs';
import { APPS, DOCK_APPS, getApp } from './apps.mjs';

export class MintOS {
  constructor() {
    this.version = '3.0.0';
    this.codename = 'Minty';
    this.apps = APPS;
    this.instances = new Map();
    this.locked = true;
    this.muted = false;
    this.dosMode = false;
    this.dosCwd = '/';
    this.dosHistory = [];
    this.dosHistIndex = 0;
    this.dosBooted = false;
    this.fileClipboard = null;
    this.notifications = [];
    this.notifOpen = false;
    this.currentMenu = null;
    this.currentTrigger = null;
    this.menuCleanup = null;

    this.storage = new MintStorage('mintss3.');
    this.init = new MintInit();
    this.kernelInfo = new MintKernel();
    this.ver = new MintVer({ version: '3.0.0', codename: 'Minty', channel: 'stable', build: 'web' });
    this.init.register({ id: 'mint-init', name: 'MintInit', description: 'Service supervisor and boot order', critical: true });
    this.init.register({ id: 'mint-kernel', name: 'MintKernel', description: 'Web kernel identity and capabilities', critical: true });
    this.init.register({ id: 'mint-ver', name: 'MintVer', description: 'Version and component registry' });
    this.bootManager = new MintBM();
    this.init.register({ id: 'mint-bm', name: 'MintBM', description: 'Boot manager and boot-loader' });
    this.bootX64 = new MintBootX64();
    this.init.register({ id: 'mint-bootx64', name: 'MintBootX64', description: 'x86_64 boot stage · web bridge' });
    this.mintUEFI = new MintUEFI();
    this.init.register({ id: 'mint-uefi', name: 'MintUEFI', description: 'UEFI BIOS stage · web bridge' });
    this.init.register({ id: 'mint-storage', name: 'MintStorage', description: 'Namespaced browser persistence', critical: true });
    this.settings = new SettingsStore(this.storage);
    this.registry = new MintRegistry(this.storage);
    this.init.register({ id: 'mint-register', name: 'MintRegister', description: 'Registry store · HKEY_*_MINT hives' });
    const regPassword = this.registry.getPasswordText();
    if (!this.settings.get('password') && regPassword) {
      this.settings.update('password', regPassword);
    } else if (this.settings.get('password') && !this.registry.getPasswordHex()) {
      this.registry.setPasswordText(this.settings.get('password'));
    }
    this.settings.subscribe((changed) => {
      if ('password' in changed) this.registry.setPasswordText(changed.password || '');
    });
    this.settings.syncPasswordFromSupabase().then((r) => {
      if (r && r.ok && r.found) console.log('[MintSS] Password synced from Supabase');
    }).catch((e) => console.warn('[MintSS] Password sync skipped:', e.message || e));
    this.mintfont = new MintFont(this.settings);
    this.init.register({ id: 'mint-font', name: 'MintFont', description: 'Display typography and font presets' });
    this.mintcursor = new MintCursor(this.settings);
    this.init.register({ id: 'mint-cursor', name: 'MintCursor', description: 'Cursor themes and pointer styles' });
    this.fs = new VirtualFS(this.storage);
    this.mintTree = new MintTree(this.fs);
    this.init.register({ id: 'mint-fs', name: 'MintFS', description: 'Persistent virtual file system', critical: true });
    this.init.register({ id: 'mint-tree', name: 'MintTree', description: 'File tree explorer over MintFS' });
    this.mintDesktop = new MintDesktop(this.init);
    this.init.register({ id: 'mint-desktop', name: 'MintDesktop', description: 'Desktop layer; turns on the Shell' });
    this.mintDesktop.turnOnShell();
    this.appm = new MintAppm(this.storage, this.fs);
    this.init.register({ id: 'mint-appm', name: 'MintAppm', description: '.appm application packages' });
    const appmLoaded = this.appm.loadInstalled();
    if (appmLoaded.errors.length) {
      console.warn('[MintSS] Some .appm apps could not be loaded:', appmLoaded.errors);
    }
    this.mintZip = new MintZip();
    this.appmRunner = new MintAppmRunner(this.appm, this.mintZip, this.storage);
    this.init.register({ id: 'mint-zip', name: 'MintZip', description: 'ZIP create/read for publishing apps' });
    this.init.register({ id: 'appm-runner', name: 'AppmRunner', description: 'Runs and publishes .appm applications' });
    this.appz = new MintAppz(this.fs, this.mintZip);
    this.init.register({ id: 'mint-appz', name: 'MintAppz', description: 'Portable .appz executables (run without installing)' });
    this.appz.ensureSamples().catch((e) => console.warn('[MintSS] .appz samples skipped:', e));
    this.fileApi = new MintFileApi(this.fs);
    this.init.register({ id: 'mint-fileapi', name: 'MintFileApi', description: 'Import/download files between computer and MintFS' });
    this.media = new MintMedia(this.fs, this.fileApi);
    this.init.register({ id: 'mint-media', name: 'MintMedia', description: 'Media viewer for images, GIF, video and audio' });
    this.media.ensureSamples().catch((e) => console.warn('[MintSS] Media samples skipped:', e));
    this.archive = new MintArchive(this.fs, this.mintZip, this.fileApi);
    this.init.register({ id: 'mint-archive', name: 'MintArchive', description: 'Archive viewer for ZIP, TAR, TAR.GZ, RAR and GZ' });
    this.archive.ensureSamples().catch((e) => console.warn('[MintSS] Archive samples skipped:', e));
    if (!this.fs.exists('/Trash')) this.fs.mkdir('/Trash');
    ensureSystemOsTree(this.fs);
    this.index = new MintIndex(this.fs, APPS);
    this.init.register({ id: 'mint-index', name: 'MintIndex', description: 'File and app search index' });
    this.mintjs = new MintJS();
    this.init.register({ id: 'mint-js', name: 'MintJS', description: 'Sandboxed JavaScript runtime' });
    this.efi = new MintEfi(this.fs, this.mintjs, this.storage);
    this.init.register({ id: 'mint-efi', name: 'MintEfi', description: 'Secret EFI partition · Bootmgfw.fw / Boot.fw / bootRes.fw' });
    this.efi.ensureEfiPartition();
    this.baseCssValidation = new BaseCssValidation();
    this.init.register({ id: 'base-css-validation', name: 'BASE_CSS_VALIDATION', description: 'Validates base.css tokens, rules and font rendering' });
    this.scramjet = new MintScramjet(this.storage);
    this.init.register({ id: 'mint-scramjet', name: 'MintScramjet', description: 'Scramjet web proxy frames for MintWeb (WISP transport)' });
    this.bios = new MintBIOS(this.storage);
    this.init.register({ id: 'mint-bios', name: 'MintBIOS', description: 'UEFI setup utility — press 2 at boot' });
    this.bootMenu = new MintBootMenu(this.storage);
    this.init.register({ id: 'mint-bootmenu', name: 'MintBootMenu', description: 'Boot-mode menu — press 1 at boot' });
    this.palette = new MintPalette(this.storage);
    this.palette.bind(this);
    this.init.register({ id: 'mint-palette', name: 'MintPalette', description: 'Global quick launcher (Ctrl+K)' });
    this.crashScreens = new MintCrashScreens(this.storage);
    this.crashScreens.armRandomTrigger(this);
    this.init.register({ id: 'mint-crashscreens', name: 'MintCrashScreens', description: 'BSOD / Black / PSOD / RSOD / WSOD / No bootable device screens' });
    this.mintwasm = new MintWASM();
    this.init.register({ id: 'mint-wasm', name: 'MintWASM', description: 'WebAssembly module loader' });
    this.vm = new MintVM();
    this.init.register({ id: 'mint-vm', name: 'MintVM', description: 'Stack virtual machine and assembler' });
    this.mintgl = new MintGL();
    this.init.register({ id: 'mint-gl', name: 'MintGL', description: 'WebGL renderer · WebRTC streaming · 4.5' });
    this.plusone = new MintPlusOne(this.storage);
    this.init.register({ id: 'mint-plusone', name: 'Mint+1', description: 'Extras and optional app layer' });
    this.store = new MintStore({ apps: APPS, plusone: this.plusone });
    this.init.register({ id: 'mint-store', name: 'MintStore', description: 'App catalog and storefront' });
    this.identity = new MintOSIdentity({ ver: this.ver, kernel: this.kernelInfo, init: this.init });
    this.init.register({ id: 'mint-os', name: 'MintOS', description: 'System identity and profile' });
    this.lithium = new MintLithium();
    this.init.register({ id: 'mint-lithium', name: 'MintLithium', description: 'Power, memory and frame telemetry' });

    this.bootScreen = document.getElementById('boot-screen');
    this.lockScreen = document.getElementById('lock-screen');
    this.desktop = document.getElementById('desktop');
    this.powerScreen = document.getElementById('power-screen');
    this.dosScreen = document.getElementById('dos-screen');
    this.dosOutput = document.getElementById('dos-output');
    this.dosForm = document.getElementById('dos-form');
    this.dosInput = document.getElementById('dos-input');
    this.dosPromptEl = document.getElementById('dos-prompt');
    this.toasts = document.getElementById('toasts');
    this.menus = document.getElementById('menus');
    this.startBtn = document.getElementById('start-btn');
    this.clockBtn = document.getElementById('clock-btn');
    this.userBtn = document.getElementById('user-btn');
    this.clockTime = document.getElementById('clock-time');
    this.clockDate = document.getElementById('clock-date');
    this.lockClock = document.getElementById('lock-clock');
    this.lockDate = document.getElementById('lock-date');
    this.lockName = document.getElementById('lock-name');
    this.lockAvatar = document.getElementById('lock-avatar');
    this.topbarName = document.getElementById('topbar-name');
    this.topbarAvatar = document.getElementById('topbar-avatar');
    this.activeAppEl = document.getElementById('active-app');
    this.dockEl = document.getElementById('dock');
    this.desktopIconsEl = document.getElementById('desktop-icons');
    this.dockButtons = new Map();

    this.wm = new WindowManager(document.getElementById('windows-layer'), {
      onChange: (state) => this.onWindowsChanged(state),
      onActive: () => {},
    });
    this.init.register({ id: 'mint-wm', name: 'MintWM', description: 'Window manager and compositor', critical: true });
    this.mintm = new MintM({ init: this.init, wm: this.wm, lithium: this.lithium, fs: this.fs });
    this.init.register({ id: 'mint-m', name: 'MintM', description: 'Machine and process monitor' });
    this.worker = new MintWorker({ size: 2 });
    this.init.register({ id: 'mint-worker', name: 'MintWorker', description: 'Background Web Worker pool' });
    this.init.register({ id: 'mint-init1a', name: 'MintInit1A', description: 'System service stage' });
    this.init.register({ id: 'mint-init1b', name: 'MintInit1B', description: 'Session service stage' });

    this.init1a = this.init.createUnit('1a', { name: 'MintInit1A', description: 'System services' })
      .add('mint-tree', 'mint-init', 'mint-kernel', 'mint-storage', 'mint-fs', 'mint-index', 'mint-uefi', 'mint-gl', 'mint-ver', 'mint-os', 'mint-lithium', 'mint-bm', 'mint-bootx64', 'mint-worker', 'mint-register', 'mint-appm', 'mint-zip', 'appm-runner', 'mint-appz', 'mint-fileapi', 'mint-media', 'mint-archive', 'mint-efi', 'base-css-validation', 'mint-scramjet', 'mint-bios', 'mint-bootmenu', 'mint-palette', 'mint-crashscreens');
    this.init1b = this.init.createUnit('1b', { name: 'MintInit1B', description: 'Session services' })
      .add('mint-js', 'mint-wasm', 'mint-vm', 'mint-plusone', 'mint-store', 'mint-font', 'mint-cursor', 'mint-m', 'mint-wm', 'mint-desktop');

    this.init1a.start();
    this.init1b.start();
    this.init.start('mint-init1a');
    this.init.start('mint-init1b');
    this.lithium.start();
    this.lithium.subscribe((snap) => {
      const battery = document.getElementById('tray-battery');
      if (battery) {
        const level = snap.battery ? Math.round(snap.battery.level * 100) : null;
        const label = level == null ? 'Battery level not exposed' : `Battery ${level}%${snap.battery.charging ? ' · charging' : ''}`;
        battery.title = label;
        battery.setAttribute('aria-label', label);
        const fill = battery.querySelector('.battery-level');
        if (fill && level != null) {
          fill.setAttribute('width', String(Math.max(1, 12.5 * (level / 100))));
          fill.style.fill = snap.battery.charging ? 'var(--accent)' : '';
        }
      }
      const wifi = document.getElementById('tray-wifi');
      if (wifi) wifi.title = snap.online ? 'MintNet · online' : 'Offline';
    });

    this.buildDock();
    this.buildDesktopIcons();
    this.bindTopbar();
    this.bindDesktop();
    this.bindDockTips();
    this.bindGlobalKeys();
    this.bindLock();
    this.bindDos();
    this.bindNotificationBar();
    this.bindEasterEggs();

    document.getElementById('power-again').addEventListener('click', () => location.reload());
    document.getElementById('unlock-btn').addEventListener('click', () => this.unlock());

    this.tick();
    this.clockTimer = setInterval(() => this.tick(), 1000);
    this.settings.subscribe((changed) => this.onSettingsChanged(changed));
    this.updateUser();
    this.updateRunning();
    this.init.register({ id: 'mint-shell', name: 'MintShell', description: 'Desktop, top bar and Mint menu', critical: true });
    this.init.start('mint-shell');
    this.mintDesktop.turnOnShell();

    this.ver
      .register('MintSS OS', this.version)
      .register('MintKernel', this.kernelInfo.info.version)
      .register('MintInit', '3.0.0')
      .register('MintFS', '3.0.0')
      .register('MintStorage', '3.0.0')
      .register('MintIndex', '3.0.0')
      .register('MintJS', '3.0.0')
      .register('MintWASM', '3.0.0')
      .register('Mint+1', '3.0.0')
      .register('MintFont', '3.0.0')
      .register('MintCursor', '3.0.0')
      .register('MintLithium', '3.0.0')
      .register('MintVM', '3.0.0')
      .register('MintBM', '3.0.0')
      .register('MintBootX64', '3.0.0')
      .register('MintM', '3.0.0')
      .register('MintGL', '4.5')
      .register('MintStore', '3.0.0')
      .register('MintRegister', '3.0.0')
      .register('MintAppm', '3.0.0')
      .register('MintZip', '1.0.0')
      .register('AppmRunner', '3.0.0')
      .register('MintAppz', '3.0.0')
      .register('MintFileApi', '3.0.0')
      .register('MintMedia', '3.0.0')
      .register('MintArchive', '3.0.0')
      .register('MintEfi', '3.0.0')
      .register('BASE_CSS_VALIDATION', '1.0.0')
      .register('MintScramjet', '2.1.0')
      .register('MintBIOS', '1.0.0')
      .register('MintBootMenu', '1.0.0')
      .register('MintPalette', '1.0.0')
      .register('MintCrashScreens', '1.0.0')
      .register('MintInit1A', '3.0.0')
      .register('MintInit1B', '3.0.0')
      .register('MintWorker', '3.0.0')
      .register('MintVer', '3.0.0')
      .register('MintOS', '3.0.0')
      .register('MintWM', '3.0.0')
      .register('MintShell', '3.0.0');
  }

  /* ── User & clock ─────────────────────────────────────── */
  updateUser() {
    const rawName = this.settings.get('username');
    const cleanedName = typeof rawName === 'string' ? rawName.trim() : '';
    const name = (cleanedName && cleanedName.toLowerCase() !== 'true' && cleanedName.toLowerCase() !== 'false')
      ? cleanedName
      : 'Mint User';
    const picture = this.settings.get('profilePicture');
    const applyAvatar = (el) => {
      if (!el) return;
      if (typeof picture === 'string' && picture.startsWith('data:image/')) {
        const img = document.createElement('img');
        img.className = 'avatar-img';
        img.alt = '';
        img.src = picture;
        el.replaceChildren(img);
      } else {
        el.textContent = name.slice(0, 1).toUpperCase();
      }
    };
    this.topbarName.textContent = name;
    applyAvatar(this.topbarAvatar);
    this.lockName.textContent = name;
    applyAvatar(this.lockAvatar);
  }

  tick() {
    const now = new Date();
    const showSeconds = !!this.settings.get('showSeconds');
    const fmt = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: showSeconds ? '2-digit' : undefined });
    this.clockTime.textContent = fmt(now);
    this.clockDate.textContent = dateString(now, true);
    this.lockClock.textContent = fmt(now);
    this.lockDate.textContent = dateString(now, false);
    if (this.currentMenu?.classList.contains('calendar')) {
      const calClock = this.currentMenu.querySelector('.cal-clock');
      if (calClock) calClock.textContent = fmt(now);
    }
  }

  onSettingsChanged(changed) {
    if ('username' in changed || 'profilePicture' in changed) this.updateUser();
    if ('firstRun' in changed && this.currentMenu?.classList.contains('start-menu')) {
      // no-op: the tour is read on unlock
    }
  }

  /* ── Lock / unlock ───────────────────────────────────── */
  bindLock() {
    document.addEventListener('keydown', (e) => {
      if (!this.locked || this.lockScreen.classList.contains('hidden')) return;
      if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        this.unlock();
      }
    });
    const showPw = document.getElementById('lock-show-pw');
    if (showPw) showPw.addEventListener('change', () => {
      const pw = document.getElementById('lock-password');
      if (pw) pw.type = showPw.checked ? 'text' : 'password';
    });
    const forgot = document.getElementById('lock-forgot');
    if (forgot) forgot.addEventListener('click', () => {
      if (!this.locked) return;
      const ok = confirm('Remove the sign-in password and unlock?');
      if (!ok) return;
      this.settings.update('password', '');
      const err = document.getElementById('lock-error');
      if (err) err.textContent = '';
      this.unlock();
    });
  }

  /* ── MS-DOS mode (F1 at boot / lock screen) ───────────── */
  enterDos() {
    if (this.dosMode) return;
    this.dosMode = true;
    this.hideMenu();
    if (this.bootScreen) this.bootScreen.classList.add('hidden');
    if (this.lockScreen) this.lockScreen.classList.add('hidden');
    if (this.desktop) this.desktop.classList.add('hidden');
    if (this.dosScreen) this.dosScreen.classList.remove('hidden');
    if (!this.dosBooted && this.dosOutput) {
      this.dosBooted = true;
      this.dosPrint('Microsoft(R) MS-DOS(R) Version 6.22');
      this.dosPrint('   (MintSS DOS compatibility shell)');
      this.dosPrint('');
      this.dosPrint('Type HELP for commands. EXIT or F1 returns to MintSS.');
      this.dosPrint('');
    }
    this.dosUpdatePrompt();
    setTimeout(() => this.dosInput?.focus({ preventScroll: true }), 60);
  }

  exitDos() {
    if (!this.dosMode) return;
    this.dosMode = false;
    if (this.dosScreen) this.dosScreen.classList.add('hidden');
    this.showLock();
  }

  dosPromptText() {
    const p = this.dosCwd === '/' ? '\\' : `${this.dosCwd.replace(/\//g, '\\')}\\`;
    return `C:${p}>`;
  }

  dosUpdatePrompt() {
    if (this.dosPromptEl) this.dosPromptEl.textContent = this.dosPromptText();
  }

  dosPrint(text = '') {
    if (!this.dosOutput) return;
    const div = document.createElement('div');
    div.textContent = String(text);
    this.dosOutput.append(div);
    this.dosOutput.scrollTop = this.dosOutput.scrollHeight;
  }

  bindDos() {
    if (!this.dosForm || !this.dosInput) return;
    this.dosForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const line = this.dosInput.value;
      this.dosInput.value = '';
      if (!line.trim()) { this.dosPrint(this.dosPromptText()); return; }
      this.dosPrint(`${this.dosPromptText()}${line}`);
      if (this.dosHistory[this.dosHistory.length - 1] !== line) this.dosHistory.push(line);
      this.dosHistIndex = this.dosHistory.length;
      this.runDosCommand(line)
        .catch((err) => this.dosPrint(err.message))
        .finally(() => {
          this.dosUpdatePrompt();
          this.dosInput?.focus({ preventScroll: true });
        });
    });
    this.dosInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.dosHistory.length) {
          this.dosHistIndex = Math.max(0, this.dosHistIndex - 1);
          this.dosInput.value = this.dosHistory[this.dosHistIndex] || '';
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.dosHistIndex = Math.min(this.dosHistory.length, this.dosHistIndex + 1);
        this.dosInput.value = this.dosHistory[this.dosHistIndex] || '';
      }
    });
    this.dosScreen?.addEventListener('click', () => this.dosInput?.focus({ preventScroll: true }));
  }

  async runDosCommand(line) {
    const parts = String(line).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const resolveCi = (clean) => {
      let cur = '/';
      const parts = [];
      for (const seg of clean.split('/').filter(Boolean)) {
        let match = null;
        try {
          match = this.fs.list(cur).find((c) => c.name.toLowerCase() === seg.toLowerCase());
        } catch (e) { return clean; }
        if (!match) return clean;
        parts.push(match.name);
        cur = `/${parts.join('/')}`;
      }
      return cur;
    };
    const toFsPath = (p) => {
      let s = String(p || '').replace(/\\/g, '/');
      if (/^c:/i.test(s)) s = s.slice(2) || '/';
      const clean = s.startsWith('/') ? this.fs.normalize(s) : this.fs.normalize(s, this.dosCwd);
      return resolveCi(clean);
    };
    const dosDirText = (fsPath) => `C:${fsPath === '/' ? '\\' : `${fsPath.replace(/\//g, '\\')}\\`}`;
    try {
      switch (cmd) {
        case 'help':
          this.dosPrint('MS-DOS commands: HELP CLS DIR CD MD RD DEL REN COPY TYPE');
          this.dosPrint('                 VER DATE TIME TREE MEM ECHO EXIT');
          this.dosPrint('                 EXIT returns to MintSS.');
          break;
        case 'cls':
          if (this.dosOutput) this.dosOutput.replaceChildren();
          break;
        case 'echo':
          this.dosPrint(args.join(' '));
          break;
        case 'ver':
          this.dosPrint('');
          this.dosPrint('Microsoft(R) MS-DOS(R) Version 6.22');
          this.dosPrint('   (MintSS DOS compatibility shell)');
          break;
        case 'date': {
          const d = new Date();
          const p2 = (n) => String(n).padStart(2, '0');
          this.dosPrint(`Current date: ${p2(d.getMonth() + 1)}-${p2(d.getDate())}-${d.getFullYear()}`);
          break;
        }
        case 'time': {
          const d = new Date();
          const p2 = (n) => String(n).padStart(2, '0');
          this.dosPrint(`Current time: ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.${Math.floor(d.getMilliseconds() / 10)}`);
          break;
        }
        case 'exit':
        case 'quit':
          this.exitDos();
          break;
        case 'cd': {
          if (!args[0]) { this.dosPrint(this.dosPromptText().slice(0, -1)); break; }
          if (args[0] === '\\') { this.dosCwd = '/'; break; }
          const clean = toFsPath(args[0]);
          if (!this.fs.exists(clean) || !this.fs.isDir(clean)) { this.dosPrint('Invalid directory'); break; }
          this.dosCwd = clean;
          break;
        }
        case 'dir': {
          const target = args[0] ? toFsPath(args[0]) : this.dosCwd;
          if (!this.fs.exists(target)) { this.dosPrint('File not found'); break; }
          if (this.fs.isFile(target)) {
            const node = this.fs.stat(target);
            this.dosPrint(`${node.name.toUpperCase().padEnd(12)} ${String(new TextEncoder().encode(node.content || '').length).padStart(12)}`);
            break;
          }
          const items = this.fs.list(target);
          this.dosPrint(' Volume in drive C is MINTSS');
          this.dosPrint(` Directory of ${dosDirText(target)}`);
          this.dosPrint('');
          let files = 0;
          let dirs = 0;
          let bytes = 0;
          for (const item of items) {
            if (item.type === 'dir') {
              dirs++;
              this.dosPrint(`${item.name.toUpperCase().padEnd(12)} <DIR>`);
            } else {
              files++;
              const size = new TextEncoder().encode(item.content || '').length;
              bytes += size;
              this.dosPrint(`${item.name.toUpperCase().padEnd(12)} ${String(size).padStart(12)}`);
            }
          }
          this.dosPrint('');
          this.dosPrint(` ${files} file(s) ${bytes.toLocaleString()} bytes`);
          const free = Math.max(0, 5 * 1024 * 1024 - this.fs.storageBytes());
          this.dosPrint(` ${dirs} dir(s) ${free.toLocaleString()} bytes free`);
          break;
        }
        case 'tree': {
          const target = args[0] ? toFsPath(args[0]) : this.dosCwd;
          if (!this.fs.exists(target)) { this.dosPrint('Invalid directory'); break; }
          this.dosPrint(`Directory tree of ${dosDirText(target)}`);
          let shown = 0;
          const walk = (dir, indent) => {
            for (const item of this.fs.list(dir)) {
              if (shown++ > 400) return;
              this.dosPrint(`${indent}${item.name.toUpperCase()}${item.type === 'dir' ? '\\' : ''}`);
              if (item.type === 'dir') walk(`${dir === '/' ? '' : dir}/${item.name}`, `${indent}  `);
            }
          };
          walk(target, '');
          break;
        }
        case 'type':
        case 'cat': {
          if (!args[0]) { this.dosPrint('Missing file name'); break; }
          const clean = toFsPath(args[0]);
          if (!this.fs.exists(clean)) { this.dosPrint('File not found'); break; }
          if (this.fs.isDir(clean)) { this.dosPrint('Access denied'); break; }
          const content = this.fs.read(clean);
          if (content.startsWith('mintfs-base64:') || content.startsWith('PK')) this.dosPrint('(binary file)');
          else this.dosPrint(content.replace(/\n$/, ''));
          break;
        }
        case 'md':
        case 'mkdir': {
          if (!args[0]) { this.dosPrint('Missing directory name'); break; }
          this.fs.mkdir(toFsPath(args[0]));
          break;
        }
        case 'del':
        case 'erase': {
          if (!args[0]) { this.dosPrint('Missing file name'); break; }
          const clean = toFsPath(args[0]);
          if (!this.fs.exists(clean)) { this.dosPrint('File not found'); break; }
          if (this.fs.isDir(clean)) { this.dosPrint('Access denied'); break; }
          this.moveToTrash(clean);
          break;
        }
        case 'rd':
        case 'rmdir': {
          if (!args[0]) { this.dosPrint('Missing directory name'); break; }
          const clean = toFsPath(args[0]);
          if (!this.fs.isDir(clean)) { this.dosPrint('Invalid directory'); break; }
          if (this.fs.list(clean).length) { this.dosPrint('Directory not empty'); break; }
          this.moveToTrash(clean);
          break;
        }
        case 'ren':
        case 'rename': {
          if (!args[0] || !args[1]) { this.dosPrint('Missing old or new name'); break; }
          const oldClean = toFsPath(args[0]);
          if (!this.fs.exists(oldClean)) { this.dosPrint('File not found'); break; }
          const newName = String(args[1]).replace(/\\/g, '/').split('/').pop();
          this.fs.rename(oldClean, newName);
          break;
        }
        case 'copy': {
          if (!args[0] || !args[1]) { this.dosPrint('Missing source or destination'); break; }
          const srcPath = toFsPath(args[0]);
          if (!this.fs.exists(srcPath) || this.fs.isDir(srcPath)) { this.dosPrint('File not found'); break; }
          let dst = toFsPath(args[1]);
          if (this.fs.exists(dst) && this.fs.isDir(dst)) {
            dst = this.fs.normalize(`${dst}/${srcPath.split('/').pop()}`);
          }
          this.fs.write(dst, this.fs.read(srcPath));
          this.dosPrint('        1 file(s) copied.');
          break;
        }
        case 'mem': {
          this.dosPrint('');
          this.dosPrint('Memory Type        =  Total    Used    Free');
          this.dosPrint('------------------------  -------  -------  -------');
          this.dosPrint('Conventional     =  640K    640K      0K');
          const usage = this.fs.usage();
          this.dosPrint(`MintFS files     = ${usage.files} (${formatBytes(usage.bytes)})`);
          const mem = (typeof performance !== 'undefined' && performance.memory) ? performance.memory : null;
          if (mem) this.dosPrint(`JS heap          = ${formatBytes(mem.usedJSHeapSize)} used / ${formatBytes(mem.totalJSHeapSize)} total`);
          break;
        }
        case 'mountvol': {
          const flags = args.map((a) => String(a).toLowerCase());
          const wantsEfi = flags.some((a) => a.includes('efi'));
          const hasKey = flags.some((a) => a === '-ik' || a === '-i' || a === '-k');
          const unmount = flags.some((a) => a === '-u' || a === 'unmount' || a === '-unmount');
          if (!args.length) {
            this.dosPrint('Volumes: C: = MintFS root. EFI is hidden — MOUNTVOL -EFI -Ik');
            break;
          }
          if (!wantsEfi) { this.dosPrint('Usage: MOUNTVOL -EFI -Ik'); break; }
          if (unmount) {
            this.dosPrint(this.efi.unmount() ? 'EFI unmounted.' : 'EFI is not mounted.');
            break;
          }
          if (!hasKey) {
            this.dosPrint('EFI partition found (hidden at C:\\EFI). Re-run with -Ik: MOUNTVOL -EFI -Ik');
            break;
          }
          const res = await this.efi.mount(this);
          if (res.already) { this.dosPrint('EFI already mounted at C:\\EFI'); break; }
          for (const l of res.logs || []) this.dosPrint(l);
          this.dosPrint('EFI mounted at C:\\EFI');
          break;
        }
        default:
          this.dosPrint('Bad command or file name');
      }
    } catch (e) {
      this.dosPrint(e.message || String(e));
    }
  }

  /* ── Trash Can + file clipboard ─────────────────────── */
  trashList() {
    try {
      const raw = this.storage.get('trash.items.v1');
      return Array.isArray(raw) ? raw.filter((r) => r && r.trashName) : [];
    } catch (e) { return []; }
  }

  saveTrashList(list) {
    try { this.storage.set('trash.items.v1', list); } catch (e) { /* ignore */ }
  }

  ensureTrashDir() {
    if (!this.fs.exists('/Trash')) this.fs.mkdir('/Trash');
  }

  moveToTrash(path) {
    const clean = this.fs.normalize(path);
    if (clean === '/Trash' || clean.startsWith('/Trash/')) return false;
    if (!this.fs.exists(clean)) return false;
    this.ensureTrashDir();
    const node = this.fs.stat(clean);
    const baseName = clean.split('/').pop();
    let trashName = baseName;
    let n = 1;
    while (this.fs.exists(`/Trash/${trashName}`)) {
      n++;
      trashName = `${baseName} (${n})`;
    }
    this.fs.move(clean, `/Trash/${trashName}`);
    const list = this.trashList();
    list.unshift({ trashName, name: baseName, origPath: clean, deletedAt: Date.now(), type: node.type });
    this.saveTrashList(list);
    return true;
  }

  restoreTrashItem(trashName) {
    const list = this.trashList();
    const rec = list.find((r) => r.trashName === trashName);
    if (!rec) return null;
    const src = `/Trash/${rec.trashName}`;
    if (!this.fs.exists(src)) {
      this.saveTrashList(list.filter((r) => r !== rec));
      return null;
    }
    const parent = rec.origPath.slice(0, rec.origPath.lastIndexOf('/')) || '/';
    if (!this.fs.exists(parent)) this.fs.mkdir(parent);
    let dest = rec.origPath;
    if (this.fs.exists(dest)) {
      const dot = rec.name.lastIndexOf('.');
      const stem = dot > 0 ? rec.name.slice(0, dot) : rec.name;
      const ext = dot > 0 ? rec.name.slice(dot) : '';
      let n = 1;
      dest = `${parent}/${stem} (${n})${ext}`;
      while (this.fs.exists(dest)) {
        n++;
        dest = `${parent}/${stem} (${n})${ext}`;
      }
    }
    this.fs.move(src, dest);
    this.saveTrashList(list.filter((r) => r.trashName !== trashName));
    return dest;
  }

  deleteTrashForever(trashName) {
    const src = `/Trash/${trashName}`;
    let existed = false;
    try {
      if (this.fs.exists(src)) { this.fs.remove(src); existed = true; }
    } catch (e) { /* ignore */ }
    const before = this.trashList();
    const after = before.filter((r) => r.trashName !== trashName);
    this.saveTrashList(after);
    return existed || before.length !== after.length;
  }

  emptyTrash() {
    try {
      if (this.fs.exists('/Trash')) {
        for (const item of this.fs.list('/Trash')) this.fs.remove(`/Trash/${item.name}`);
      }
    } catch (e) { /* ignore */ }
    this.saveTrashList([]);
  }

  copyToClipboard(path, mode = 'copy') {
    const clean = this.fs.normalize(path);
    if (!this.fs.exists(clean)) return false;
    this.fileClipboard = { path: clean, mode: mode === 'cut' ? 'cut' : 'copy' };
    return true;
  }

  pasteFromClipboard(destDir) {
    const clip = this.fileClipboard;
    if (!clip || !this.fs.exists(clip.path)) return null;
    const dir = this.fs.normalize(destDir || '/Home');
    if (!this.fs.exists(dir)) this.fs.mkdir(dir);
    const baseName = clip.path.split('/').pop();
    const dot = baseName.lastIndexOf('.');
    const stem = dot > 0 ? baseName.slice(0, dot) : baseName;
    const ext = dot > 0 ? baseName.slice(dot) : '';
    const prefix = dir === '/' ? '' : dir;
    let dest = `${prefix}/${baseName}`;
    let n = 1;
    while (this.fs.exists(dest)) {
      dest = `${prefix}/${stem} (${n})${ext}`;
      n++;
    }
    if (clip.mode === 'cut') {
      this.fs.move(clip.path, dest);
      this.fileClipboard = null;
    } else {
      this.fs.copy(clip.path, dest);
    }
    return dest;
  }

  /* ── Easter eggs ─────────────────────────────────────── */
  bindEasterEggs() {
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIdx = 0;
    let typed = '';
    let lastTypeAt = 0;
    document.addEventListener('keydown', (e) => {
      if (this.dosMode) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      konamiIdx = key === KONAMI[konamiIdx] ? konamiIdx + 1 : (key === KONAMI[0] ? 1 : 0);
      if (konamiIdx >= KONAMI.length) {
        konamiIdx = 0;
        this.notify({ title: 'Konami code accepted', message: '10/10 would cheat again. Opening MintSnake…', icon: 'gamepad' });
        this.playChime();
        setTimeout(() => this.openApp('snake'), 350);
        return;
      }
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;
      const now = Date.now();
      if (now - lastTypeAt > 1200) typed = '';
      lastTypeAt = now;
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-10);
        const CRASH_CODES = { bsod: 'bsod', psod: 'psod', rsod: 'rsod', wsod: 'wsod', blacksod: 'black', nodevice: 'nodevice' };
        const crashKind = Object.entries(CRASH_CODES).find(([code]) => typed.endsWith(code))?.[1];
        if (crashKind) {
          typed = '';
          this.crashScreens.show(crashKind);
          return;
        }
        if (typed === 'minty') {
          typed = '';
          this.notify({ title: 'Minty fresh!', message: 'You typed the secret word. Stay fresh.', icon: 'sparkles' });
          this.playChime();
        }
      }
    });
    let batteryClicks = 0;
    let batteryTimer = null;
    const battery = document.getElementById('tray-battery');
    battery?.addEventListener('click', () => {
      batteryClicks++;
      clearTimeout(batteryTimer);
      batteryTimer = setTimeout(() => { batteryClicks = 0; }, 1200);
      if (batteryClicks >= 3) {
        batteryClicks = 0;
        this.notify({ title: 'MintLithium overdrive', message: 'Triple-click detected. Opening Device Manager…', icon: 'battery' });
        this.openApp('mintdevicemanager');
      }
    });
  }

  showLock() {
    this.locked = true;
    this.hideMenu();
    this.desktop.classList.add('hidden');
    this.lockScreen.classList.remove('hidden');
    if (this.bootScreen) {
      this.bootScreen.classList.add('hidden');
      this.bootScreen.classList.remove('leaving');
    }
    this.updateUser();
    this.tick();
    const apply = () => {
      const hasPw = !!(this.settings.get('password'));
      const pw = document.getElementById('lock-password');
      const hint = document.getElementById('lock-hint');
      const err = document.getElementById('lock-error');
      const forgot = document.getElementById('lock-forgot');
      const show = document.getElementById('lock-show');
      if (pw) { pw.classList.toggle('hidden', !hasPw); if (!hasPw) pw.value = ''; }
      if (forgot) forgot.classList.toggle('hidden', !hasPw);
      if (show) show.classList.toggle('hidden', !hasPw);
      if (err && !err.textContent) err.textContent = '';
      if (hint) hint.textContent = hasPw ? 'Enter your password to sign in.' : 'No password needed. Welcome back.';
      return hasPw;
    };
    const hasPw = apply();
    setTimeout(() => {
      const target = (this.settings.get('password') ? document.getElementById('lock-password') : document.getElementById('unlock-btn'));
      target?.focus({ preventScroll: true });
    }, 250);
    // sync password from Supabase (if configured)
    this.settings.syncPasswordFromSupabase().then(() => { if (this.locked) apply(); }).catch(() => {});
  }

  lock() { this.showLock(); }

  unlock() {
    if (!this.locked) return;
    const expected = String(this.settings.get('password') || '').trim();
    if (expected) {
      const pw = document.getElementById('lock-password');
      const err = document.getElementById('lock-error');
      const got = pw ? String(pw.value).trim() : '';
      if (got !== expected) {
        if (err) err.textContent = 'Wrong password. Try again.';
        if (pw) { pw.value = ''; pw.focus(); }
        return;
      }
      if (err) err.textContent = '';
    }
    this.locked = false;
    this.lockScreen.classList.add('hidden');
    this.desktop.classList.remove('hidden');
    this.playChime();
    if (this.settings.get('firstRun')) {
      this.settings.update('firstRun', false);
      setTimeout(() => this.openApp('welcome'), 340);
    }
  }

  playChime() {
    if (this.muted) return;
    if (this.settings && this.settings.get('soundEnabled') === false) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const t0 = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = t0 + i * 0.085;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.65);
      });
      setTimeout(() => ctx.close(), 1600);
    } catch { /* audio is a nice-to-have */ }
  }

  /* ── Menus & popovers ───────────────────────────────── */
  showMenu(trigger, el) {
    this.hideMenu();
    this.currentMenu = el;
    this.currentTrigger = trigger;
    trigger?.setAttribute('aria-expanded', 'true');
    this.menus.append(el);

    const onDown = (e) => {
      if (el.contains(e.target) || trigger?.contains(e.target)) return;
      this.hideMenu();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.hideMenu();
        trigger?.focus({ preventScroll: true });
      }
    };
    setTimeout(() => document.addEventListener('pointerdown', onDown, true), 0);
    document.addEventListener('keydown', onKey, true);
    this.menuCleanup = () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }

  hideMenu() {
    if (!this.currentMenu) return;
    const el = this.currentMenu;
    const trigger = this.currentTrigger;
    this.currentMenu = null;
    this.currentTrigger = null;
    this.menuCleanup?.();
    this.menuCleanup = null;
    trigger?.setAttribute('aria-expanded', 'false');
    if (el.classList.contains('start-menu')) {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 190);
    } else {
      el.remove();
    }
  }

  bindTopbar() {
    this.startBtn.addEventListener('click', () => this.toggleStartMenu());
    this.startBtn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      contextMenu([
        { label: 'MintPartition', icon: 'database', action: () => this.openApp('mintpartition') },
        { label: 'MintExtarasfeature', icon: 'sparkles', action: () => this.openApp('mintextrasfeature') },
        { label: 'MintAppManager', icon: 'grid', action: () => this.openApp('mintappmanager') },
        { label: 'MintPowerShell', icon: 'terminal', action: () => this.openApp('mintpowershell') },
        { label: 'MintDevice Manager', icon: 'cpu', action: () => this.openApp('mintdevicemanager') },
        { separator: true },
        { label: 'Mint Store', icon: 'store', action: () => this.openApp('store') },
        { label: 'Lock screen', icon: 'lock', action: () => this.lock() },
      ], { x: e.clientX, y: e.clientY });
    });
    this.clockBtn.addEventListener('click', () => this.toggleCalendar());
    this.userBtn.addEventListener('click', () => this.toggleUserMenu());

    document.getElementById('tray-wifi').addEventListener('click', () => {
      this.notify({ title: 'MintNet', message: 'Connected · a very fast imaginary network.', icon: 'wifi' });
    });
    document.getElementById('tray-battery').addEventListener('click', () => {
      const snap = this.lithium.snapshot();
      this.notify({
        title: 'MintLithium',
        message: snap.battery
          ? `${Math.round(snap.battery.level * 100)}% · ${snap.battery.charging ? 'charging' : 'on battery'} · ${snap.fps} fps`
          : `Battery is not exposed by this browser · ${snap.fps} fps`,
        icon: 'battery',
      });
    });
    document.getElementById('tray-volume').addEventListener('click', () => {
      this.muted = !this.muted;
      this.notify({
        title: this.muted ? 'Muted' : 'Sound on',
        message: this.muted ? 'The startup chime will stay quiet.' : 'A little chime is waiting for you.',
        icon: 'volume',
      });
    });
  }

  toggleStartMenu() {
    if (this.currentMenu?.classList.contains('start-menu')) { this.hideMenu(); return; }
    const menu = this.buildStartMenu();
    this.showMenu(this.startBtn, menu);
    requestAnimationFrame(() => menu.querySelector('input')?.focus({ preventScroll: true }));
  }

  buildStartMenu() {
    const search = h('input', { type: 'search', placeholder: 'Search apps…', 'aria-label': 'Search apps', spellcheck: 'false' });
    const grid = h('div', { class: 'start-grid' });
    const label = h('div', { class: 'start-label' }, 'Applications');

    const renderApps = (query = '') => {
      grid.replaceChildren();
      const q = query.trim().toLowerCase();
      const matches = APPS.filter((app) => {
        if (app.optional && !this.plusone.isEnabled(app.id)) return false;
        return !q || app.name.toLowerCase().includes(q) || app.id.includes(q) || (app.description || '').toLowerCase().includes(q);
      });
      for (const app of matches) {
        grid.append(h('button', {
          class: 'start-app', type: 'button', style: `--app-color:${app.color}`,
          onclick: () => { this.hideMenu(); this.openApp(app.id); },
        },
        h('span', { class: 'sa-icon' }, iconEl(app.icon, 21)),
        h('span', { class: 'sa-name' }, app.name)
        ));
      }
      const fileMatches = q ? this.index.search(q, { kind: 'file', limit: 6 }) : [];
      if (fileMatches.length) {
        grid.append(h('div', { class: 'start-label', style: 'grid-column:1/-1;padding:9px 6px 2px' }, 'Files'));
        for (const match of fileMatches) {
          grid.append(h('button', {
            class: 'start-file', type: 'button',
            onclick: () => { this.hideMenu(); this.openFile(match.path); },
          },
          iconEl('file-text', 14),
          h('span', { class: 'sf-name' }, match.title),
          h('span', { class: 'sf-path' }, match.path.replace(/^\/Home/, '~'))
          ));
        }
      }
      if (!matches.length && !fileMatches.length) {
        grid.append(h('div', { class: 'start-empty' }, `Nothing matches “${query}”.`));
      }
    };
    renderApps();
    search.addEventListener('input', () => renderApps(search.value));
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        grid.querySelector('.start-app')?.click();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        grid.querySelector('.start-app')?.focus();
      }
    });

    const startRawName = this.settings.get('username');
    const startCleaned = typeof startRawName === 'string' ? startRawName.trim() : '';
    const startName = (startCleaned && startCleaned.toLowerCase() !== 'true' && startCleaned.toLowerCase() !== 'false')
      ? startCleaned
      : 'Mint User';
    const startPicture = this.settings.get('profilePicture');
    const startHasPicture = typeof startPicture === 'string' && startPicture.startsWith('data:image/');
    const userBtn = h('button', {
      class: 'start-user', type: 'button', title: 'Account settings',
      onclick: () => { this.hideMenu(); this.openApp('settings', { tab: 'desktop' }); },
    },
    h('span', { class: 'user-avatar' }, startHasPicture ? h('img', { class: 'avatar-img', src: startPicture, alt: '' }) : startName.slice(0, 1).toUpperCase()),
    h('span', { class: 'start-user-name' }, startName)
    );

    const lockBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Lock screen', title: 'Lock', onclick: () => { this.hideMenu(); this.lock(); } }, iconEl('lock', 15));
    const powerBtn = h('button', { class: 'icon-btn start-power', type: 'button', 'aria-label': 'Power options', title: 'Power', onclick: () => { this.hideMenu(); this.openPowerMenu(powerBtn); } }, iconEl('power', 15));

    return h('div', { class: 'start-menu', role: 'dialog', 'aria-label': 'Mint menu' },
      h('div', { class: 'start-head' },
        h('div', { class: 'start-search' }, iconEl('search', 15), search, h('kbd', {}, 'Esc'))
      ),
      label,
      grid,
      h('div', { class: 'start-foot' }, userBtn, h('span', { class: 'grow' }), lockBtn, powerBtn)
    );
  }

  openPowerMenu(anchor) {
    const r = anchor.getBoundingClientRect();
    contextMenu([
      { label: 'Lock screen', icon: 'lock', action: () => this.lock() },
      { label: 'Restart', icon: 'restart', action: () => this.restart() },
      { separator: true },
      { label: 'Shut down', icon: 'power', danger: true, action: () => this.shutdown() },
    ], { x: r.left - 120, y: r.top - 112 });
  }

  toggleCalendar() {
    if (this.currentMenu?.classList.contains('calendar') && this.currentTrigger === this.clockBtn) {
      this.hideMenu();
      return;
    }
    this.showMenu(this.clockBtn, this.buildCalendar());
  }

  buildCalendar() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const first = new Date(year, month, 1);
    const offset = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const dayNum = i - offset + 1;
      let day;
      let out = false;
      if (dayNum < 1) { day = prevDays + dayNum; out = true; }
      else if (dayNum > daysInMonth) { day = dayNum - daysInMonth; out = true; }
      else day = dayNum;
      const isToday = !out && day === now.getDate();
      cells.push(h('div', { class: `cal-day${out ? ' out' : ''}${isToday ? ' today' : ''}` }, String(day)));
    }
    return h('div', { class: 'popover calendar', role: 'dialog', 'aria-label': 'Calendar' },
      h('div', { class: 'cal-clock' }, timeString(now)),
      h('div', { class: 'cal-date' }, dateString(now, false)),
      h('div', { class: 'cal-grid' },
        ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => h('div', { class: 'cal-dow' }, d)),
        cells
      )
    );
  }

  toggleUserMenu() {
    if (this.currentMenu?.classList.contains('user-menu') && this.currentTrigger === this.userBtn) {
      this.hideMenu();
      return;
    }
    this.showMenu(this.userBtn, this.buildUserMenu());
  }

  buildUserMenu() {
    const rawName = this.settings.get('username');
    const cleanedName = typeof rawName === 'string' ? rawName.trim() : '';
    const name = (cleanedName && cleanedName.toLowerCase() !== 'true' && cleanedName.toLowerCase() !== 'false')
      ? cleanedName
      : 'Mint User';
    const userPicture = this.settings.get('profilePicture');
    const userHasPicture = typeof userPicture === 'string' && userPicture.startsWith('data:image/');
    const item = (label, icon, action, danger = false) => h('button', {
      class: `menu-item${danger ? ' danger' : ''}`, type: 'button',
      onclick: () => { this.hideMenu(); action(); },
    }, iconEl(icon, 15), h('span', {}, label));

    return h('div', { class: 'popover user-menu', role: 'dialog', 'aria-label': 'User menu' },
      h('div', { class: 'pop-head' },
        h('span', { class: 'user-avatar' }, userHasPicture ? h('img', { class: 'avatar-img', src: userPicture, alt: '' }) : name.slice(0, 1).toUpperCase()),
        h('div', {},
          h('div', { class: 'pop-head-name' }, name),
          h('div', { class: 'pop-head-sub' }, 'Local MintSS account')
        )
      ),
      item('Settings', 'settings', () => this.openApp('settings')),
      item('Appearance', 'palette', () => this.openApp('settings', { tab: 'appearance' })),
      item('Lock screen', 'lock', () => this.lock()),
      h('div', { class: 'menu-sep' }),
      item('Restart', 'restart', () => this.restart()),
      item('Shut down', 'power', () => this.shutdown(), true)
    );
  }

  /* ── Dock / desktop icons ──────────────────────────── */
  buildDock() {
    this.dockEl.replaceChildren();
    for (const id of DOCK_APPS) {
      const app = getApp(id);
      if (!app) continue;
      const btn = h('button', {
        class: 'dock-app', type: 'button', style: `--app-color:${app.color}`,
        'aria-label': app.name,
        onclick: () => this.openApp(id, { reuse: true }),
      },
      iconEl(app.icon, 23),
      h('span', { class: 'dock-tip' }, app.name),
      h('span', { class: 'dock-dot' })
      );
      this.dockButtons.set(id, btn);
      this.dockEl.append(btn);
    }
    this.dockEl.append(h('span', { class: 'dock-sep' }));
    const welcome = getApp('welcome');
    const welcomeBtn = h('button', {
      class: 'dock-app', type: 'button', style: `--app-color:${welcome.color}`,
      'aria-label': welcome.name,
      onclick: () => this.openApp('welcome', { reuse: true }),
    }, iconEl(welcome.icon, 23), h('span', { class: 'dock-tip' }, 'Welcome'), h('span', { class: 'dock-dot' }));
    this.dockButtons.set('welcome', welcomeBtn);
    this.dockEl.append(welcomeBtn);
  }

  /* Show the small name bubble above a dock app while it is
     hovered or touched (macOS style). */
  bindDockTips() {
    this.dockEl.addEventListener('pointerdown', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.dock-app') : null;
      if (!btn) return;
      this.dockEl.querySelectorAll('.dock-app.show-tip').forEach((b) => b.classList.remove('show-tip'));
      btn.classList.add('show-tip');
    });
    document.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('.dock-app')) return;
      this.dockEl.querySelectorAll('.dock-app.show-tip').forEach((b) => b.classList.remove('show-tip'));
    });
  }

  buildDesktopIcons() {
    const entries = [
      { label: 'Home', icon: 'home', app: 'files', path: '/Home', color: '#fbbf24' },
      { label: 'Terminal', icon: 'terminal', app: 'terminal', color: '#34d399' },
      { label: 'MintPad', icon: 'file-text', app: 'editor', color: '#38bdf8' },
      { label: 'Welcome', icon: 'sparkles', app: 'welcome', color: '#34d399' },
      { label: 'Trash Can', icon: 'trash', app: 'trash', color: '#fb7185' },
    ];
    this.desktopIconsEl.replaceChildren();
    for (const entry of entries) {
      const el = h('button', {
        class: 'desktop-icon', type: 'button', style: `--app-color:${entry.color}`,
        onclick: () => {
          this.desktopIconsEl.querySelectorAll('.desktop-icon').forEach((i) => i.classList.remove('selected'));
          el.classList.add('selected');
        },
        ondblclick: () => this.openApp(entry.app, { reuse: true, path: entry.path }),
        oncontextmenu: (e) => {
          e.preventDefault();
          contextMenu([
            { label: 'Open', icon: entry.icon, action: () => this.openApp(entry.app, { reuse: true, path: entry.path }) },
            { label: 'Open in new window', icon: 'external', action: () => this.openApp(entry.app, { path: entry.path }) },
          ], { x: e.clientX, y: e.clientY });
        },
      },
      h('span', { class: 'di-icon' }, iconEl(entry.icon, 24)),
      h('span', { class: 'di-label' }, entry.label)
      );
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.openApp(entry.app, { reuse: true, path: entry.path });
      });
      this.desktopIconsEl.append(el);
    }
  }

  /* ── Desktop interactions ─────────────────────────── */
  bindDesktop() {
    this.desktop.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.window, .desktop-icon, .topbar, .dock, .menus, .context-menu, .start-menu, .popover')) return;
      this.desktopIconsEl.querySelectorAll('.desktop-icon').forEach((i) => i.classList.remove('selected'));
    });

    this.desktop.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.window, .desktop-icon, .topbar, .dock, .menus, .context-menu')) return;
      e.preventDefault();
      contextMenu([
        {
          label: 'New folder', icon: 'folder',
          action: async () => {
            const name = await promptDialog({ title: 'New folder', message: 'Create a folder on your desktop (in /Home).', value: 'New Folder', confirmLabel: 'Create' });
            if (!name) return;
            try {
              this.fs.mkdir(`/Home/${name}`);
              this.notify({ title: 'Folder created', message: name, icon: 'folder' });
            } catch (err) { this.notify({ title: 'Could not create folder', message: err.message, icon: 'alert' }); }
          },
        },
        {
          label: 'New file', icon: 'plus',
          action: async () => {
            const name = await promptDialog({ title: 'New file', message: 'Create a file on your desktop (in /Home).', value: 'untitled.txt', confirmLabel: 'Create' });
            if (!name) return;
            try {
              const path = this.fs.write(`/Home/${name}`, '');
              this.openFile(path);
            } catch (err) { this.notify({ title: 'Could not create file', message: err.message, icon: 'alert' }); }
          },
        },
        this.fileClipboard ? {
          label: `Paste (${this.fileClipboard.mode})`, icon: 'copy',
          action: () => {
            try {
              const dest = this.pasteFromClipboard('/Home');
              if (dest) this.notify({ title: 'Pasted', message: dest, icon: 'copy' });
            } catch (err) { this.notify({ title: 'Could not paste', message: err.message, icon: 'alert' }); }
          },
        } : null,
        { label: 'Trash Can', icon: 'trash', action: () => this.openApp('trash') },
        { separator: true },
        { label: 'Open Terminal', icon: 'terminal', action: () => this.openApp('terminal') },
        { label: 'Change wallpaper', icon: 'palette', action: () => this.openApp('settings', { tab: 'appearance' }) },
        { label: 'Settings', icon: 'settings', action: () => this.openApp('settings') },
        { separator: true },
        { label: 'About MintSS', icon: 'leaf', action: () => this.openApp('welcome') },
      ], { x: e.clientX, y: e.clientY });
    });
  }

  bindGlobalKeys() {
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        this.toggleStartMenu();
      } else if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        this.openApp('terminal');
      } else if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        this.wm.cycle(e.shiftKey ? -1 : 1);
      }
    });
  }

  /* ── Window / app hosting ─────────────────────────── */
  onWindowsChanged({ windows, active }) {
    const openIds = new Set(windows.map((w) => w.appId));
    for (const [id, btn] of this.dockButtons) btn.classList.toggle('running', openIds.has(id));
    const app = active ? getApp(active.appId) : null;
    this.activeAppEl.textContent = app ? app.name : 'Desktop';
    document.title = app ? `${app.name} · MintSS 3.0` : 'MintSS OS 3.0';
  }

  updateRunning() {
    this.onWindowsChanged({ windows: this.wm.list(), active: null });
  }

  openApp(id, options = {}) {
    const app = getApp(id);
    if (!app) {
      this.notify({ title: 'App not found', message: `There is no app called “${id}”.`, icon: 'alert' });
      return null;
    }
    if (app.optional && !this.plusone.isEnabled(id)) {
      this.notify({ title: 'Not installed', message: `Install ${app.name} from the Mint+1 hub first.`, icon: 'plus' });
      return null;
    }
    const existing = [...(this.instances.get(id) || [])].find((handle) => handle.el.isConnected && !handle.el.classList.contains('closing'));
    if (existing && (app.singleton || (options.reuse && !options.path))) {
      existing.restore();
      return existing;
    }

    const handle = this.wm.open({
      appId: id,
      title: app.name,
      icon: app.icon,
      color: app.color,
      width: app.width,
      height: app.height,
      minWidth: app.minWidth,
      minHeight: app.minHeight,
      onClose: () => {
        const set = this.instances.get(id);
        set?.delete(handle);
        if (set && !set.size) this.instances.delete(id);
      },
    });
    if (!this.instances.has(id)) this.instances.set(id, new Set());
    this.instances.get(id).add(handle);

    try {
      app.mount(handle, this, options);
    } catch (err) {
      console.error(err);
      handle.close(true);
      this.notify({ title: `${app.name} failed to start`, message: err.message, icon: 'alert' });
      return null;
    }
    return handle;
  }

  openFile(path) {
    try {
      const recents = this.storage.get('palette.recents', []) || [];
      this.storage.set('palette.recents', [path, ...recents.filter((p) => p !== path)].slice(0, 8));
    } catch { /* recents are best-effort */ }
    if (String(path).toLowerCase().endsWith('.appz')) {
      this.appz.runFile(path, this).catch((e) => {
        this.notify({ title: 'Could not run .appz', message: e.message, icon: 'alert' });
      });
      return null;
    }
    if (String(path).toLowerCase().endsWith('.gm3')) {
      try {
        this.appmRunner.runGm3(path, this);
      } catch (e) {
        this.notify({ title: 'Could not run .gm3', message: e.message, icon: 'alert' });
      }
      return null;
    }
    if (String(path).toLowerCase().endsWith('.appm')) {
      try {
        const manifest = this.appm.installFromFile(path);
        this.notify({ title: 'App installed', message: `${manifest.name} (.appm)`, icon: manifest.icon || 'sparkles' });
        return this.openApp(manifest.id);
      } catch (e) {
        this.notify({ title: 'Could not open .appm', message: e.message, icon: 'alert' });
        return null;
      }
    }
    if (isArchiveFile(path)) return this.openApp('mintarchive', { path });
    const mediaKindOfPath = mediaKind(path);
    if (mediaKindOfPath === 'image') return this.openApp('photos', { path });
    if (mediaKindOfPath) return this.openApp('mintmedia', { path });
    return this.openApp('editor', { path });
  }

  setExtra(id, enabled) {
    const app = getApp(id);
    const name = app?.name || id;
    if (!this.plusone.setEnabled(id, enabled)) return false;
    if (!enabled) {
      for (const handle of [...(this.instances.get(id) || [])]) handle.close(true);
    }
    this.notify({
      title: enabled ? `${name} installed` : `${name} removed`,
      message: enabled ? 'It is now available in the Mint menu.' : 'Its open windows were closed.',
      icon: enabled ? 'plus' : 'trash',
      timeout: 2800,
    });
    return true;
  }

  notify({ title, message = '', icon = 'sparkles', timeout = 4200 } = {}) {
    if (this.settings && this.settings.get('notificationsEnabled') === false) return;
    this.pushNotification({ title, message, icon });
    toast(this.toasts, { title, message, icon, timeout });
  }

  /* ── Notification bar / center ───────────────────────── */
  bindNotificationBar() {
    try {
      const stored = this.storage.get('notifications');
      if (Array.isArray(stored)) this.notifications = stored;
    } catch (e) { /* fresh history */ }
    const btn = document.getElementById('notif-btn');
    const panel = document.getElementById('notification-panel');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleNotificationPanel();
      });
    }
    document.getElementById('palette-btn')?.addEventListener('click', () => this.palette.toggle(this));
    document.getElementById('notif-clear')?.addEventListener('click', () => this.clearNotifications());
    document.getElementById('notif-close')?.addEventListener('click', () => this.toggleNotificationPanel(false));
    document.addEventListener('pointerdown', (e) => {
      if (!this.notifOpen) return;
      const target = e.target;
      if (panel && target instanceof Node && panel.contains(target)) return;
      if (btn && target instanceof Node && btn.contains(target)) return;
      this.toggleNotificationPanel(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.notifOpen) this.toggleNotificationPanel(false);
    });
    this.updateNotifBadge();
    if (panel) this.renderNotifications();
  }

  persistNotifications() {
    try { this.storage.set('notifications', this.notifications); } catch (e) { /* ignore */ }
  }

  pushNotification({ title, message = '', icon = 'sparkles' } = {}) {
    const rec = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      title: String(title || 'Notification'),
      message: String(message || ''),
      icon: String(icon || 'sparkles'),
      at: Date.now(),
      read: !!this.notifOpen,
    };
    this.notifications.unshift(rec);
    if (this.notifications.length > 50) this.notifications.length = 50;
    this.persistNotifications();
    this.updateNotifBadge();
    if (this.notifOpen) this.renderNotifications();
    return rec;
  }

  updateNotifBadge() {
    const badge = document.getElementById('notif-badge');
    const btn = document.getElementById('notif-btn');
    const unread = this.notifications.filter((n) => !n.read).length;
    if (badge) {
      badge.textContent = String(unread);
      badge.classList.toggle('hidden', unread === 0);
    }
    if (btn) {
      btn.title = unread ? `${unread} unread notification${unread === 1 ? '' : 's'}` : 'Notifications';
      btn.setAttribute('aria-label', btn.title);
    }
  }

  notifTimeAgo(at) {
    const diff = Math.max(0, Date.now() - (at || 0));
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(at).toLocaleDateString();
  }

  renderNotifications() {
    const list = document.getElementById('notif-list');
    if (!list) return;
    list.replaceChildren();
    if (!this.notifications.length) {
      list.append(h('div', { class: 'notif-empty' },
        iconEl('bell', 30),
        h('strong', {}, 'No notifications'),
        h('span', {}, 'App and system alerts will appear here.')));
      return;
    }
    for (const n of this.notifications) {
      const item = h('div', { class: `notif-item${n.read ? '' : ' unread'}` },
        h('span', { class: 'notif-icon' }, iconEl(n.icon || 'sparkles', 16)),
        h('div', { class: 'notif-copy' },
          h('div', { class: 'notif-title' }, n.title),
          n.message ? h('div', { class: 'notif-message' }, n.message) : null,
          h('div', { class: 'notif-time' }, this.notifTimeAgo(n.at))),
        h('button', {
          class: 'icon-btn notif-dismiss', type: 'button',
          'aria-label': `Dismiss ${n.title}`, title: 'Dismiss',
          onclick: () => this.dismissNotification(n.id),
        }, iconEl('x', 13)));
      list.append(item);
    }
  }

  dismissNotification(id) {
    this.notifications = this.notifications.filter((n) => n.id !== id);
    this.persistNotifications();
    this.updateNotifBadge();
    this.renderNotifications();
  }

  clearNotifications() {
    this.notifications = [];
    this.persistNotifications();
    this.updateNotifBadge();
    this.renderNotifications();
  }

  toggleNotificationPanel(force) {
    const panel = document.getElementById('notification-panel');
    const btn = document.getElementById('notif-btn');
    const open = typeof force === 'boolean' ? force : !this.notifOpen;
    this.notifOpen = open;
    if (panel) {
      panel.classList.toggle('hidden', !open);
      panel.classList.toggle('open', open);
    }
    if (btn) btn.setAttribute('aria-expanded', String(open));
    if (open) {
      this.hideMenu();
      for (const n of this.notifications) n.read = true;
      this.persistNotifications();
      this.updateNotifBadge();
      this.renderNotifications();
    }
  }

  /* ── Power ───────────────────────────────────────── */
  restart() {
    this.hideMenu();
    const power = this.powerScreen;
    power.classList.remove('hidden');
    document.getElementById('power-title').textContent = 'Restarting';
    document.getElementById('power-sub').textContent = 'Back in a moment…';
    document.getElementById('power-spinner').classList.remove('hidden');
    document.getElementById('power-again').classList.add('hidden');
    setTimeout(() => location.reload(), 1100);
  }

  shutdown() {
    this.hideMenu();
    const power = this.powerScreen;
    power.classList.remove('hidden');
    document.getElementById('power-title').textContent = 'Shutting down';
    document.getElementById('power-sub').textContent = 'Thanks for spending a little time with MintSS.';
    document.getElementById('power-spinner').classList.remove('hidden');
    document.getElementById('power-again').classList.add('hidden');
    setTimeout(() => {
      document.getElementById('power-title').textContent = 'MintSS is off';
      document.getElementById('power-sub').textContent = 'It is now safe to close this tab.';
      document.getElementById('power-spinner').classList.add('hidden');
      document.getElementById('power-again').classList.remove('hidden');
    }, 950);
  }
}
