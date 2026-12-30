/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · osfiles.mjs
   The OS core file list (src/os/*). Used to populate the
   /System/os directory in MintFS so every OS file can be
   browsed in Files, searched, and opened like any other file.
   ═══════════════════════════════════════════════════════════════ */

export const SYSTEM_OS_PATH = '/System/os';

export const OS_FILES = [
  'appm.mjs',
  'archive.mjs',
  'appmrunner.mjs',
  'appz.mjs',
  'apps.mjs',
  'boot.mjs',
  'BASE_CSS_VALIDATION.mjs',
  'crashscreens.mjs',
  'efi.mjs',
  'fs.mjs',
  'fileapi.mjs',
  'index.mjs',
  'init.mjs',
  'kernel.mjs',
  'lithium.mjs',
  'media.mjs',
  'mintbios.mjs',
  'mintbm.mjs',
  'mintbootmenu.mjs',
  'mintbootx64.mjs',
  'mintcursor.mjs',
  'mintdesktop.mjs',
  'mintfont.mjs',
  'mintgl.mjs',
  'mintjs.mjs',
  'mintkernel.mjs',
  'mintm.mjs',
  'mintos.mjs',
  'minttree.mjs',
  'mintuefi.mjs',
  'mintver.mjs',
  'mintvm.mjs',
  'mintwasm.mjs',
  'mintworker.mjs',
  'mintzip.mjs',
  'osfiles.mjs',
  'palette.mjs',
  'plusone.mjs',
  'registry.mjs',
  'scramjet.mjs',
  'settings.mjs',
  'storage.mjs',
  'store.mjs',
  'ui.mjs',
  'wm.mjs',
];

const DESCRIPTIONS = {
  'appm.mjs': 'MintAppm: .appm application packages (install, launch, link)',
  'archive.mjs': 'MintArchive: ZIP/TAR/TAR.GZ/RAR/GZ listing and extraction',
  'appmrunner.mjs': 'Appm Runner: runs and publishes .appm apps (MintAppm + MintZip)',
  'appz.mjs': 'MintAppz: portable .appz executables (run without installing)',
  'apps.mjs': 'App registry: every app manifest in MintSS',
  'boot.mjs': 'Boot sequence and splash log',
  'BASE_CSS_VALIDATION.mjs': 'BASE_CSS_VALIDATION: validates base.css tokens, rules and fonts',
  'crashscreens.mjs': 'MintCrashScreens: BSOD / Black / PSOD / RSOD / WSOD / No bootable device',
  'efi.mjs': 'MintEfi: secret EFI partition (Bootmgfw.fw / Boot.fw / bootRes.fw)',
  'fs.mjs': 'MintFS: persistent virtual file system',
  'fileapi.mjs': 'MintFileApi: import/download files between computer and MintFS',
  'index.mjs': 'MintIndex: search index over files and apps',
  'init.mjs': 'MintInit: service supervisor and init stages 1A/1B',
  'kernel.mjs': 'MintOS kernel: desktop shell, top bar, dock, lock screen',
  'lithium.mjs': 'MintLithium: battery, memory and FPS telemetry',
  'media.mjs': 'MintMedia: viewer core for images, GIF, video and audio',
  'mintbios.mjs': 'MintBIOS: UEFI setup utility (press 2 at boot)',
  'mintbm.mjs': 'MintBM: boot manager and boot-loader',
  'mintbootmenu.mjs': 'MintBootMenu: boot-mode menu (press 1 at boot)',
  'mintbootx64.mjs': 'MintBootX64: x86_64 boot stage (web bridge)',
  'mintcursor.mjs': 'MintCursor: cursor themes',
  'mintdesktop.mjs': 'MintDesktop: desktop layer that turns on the Shell',
  'mintfont.mjs': 'MintFont: display typography presets',
  'mintgl.mjs': 'MintGL 4.5: WebGL renderer helpers + WebRTC',
  'mintjs.mjs': 'MintJS: sandboxed JavaScript runtime',
  'mintkernel.mjs': 'MintKernel: web kernel identity and capabilities',
  'mintm.mjs': 'MintM: machine and process monitor',
  'mintos.mjs': 'MintOS identity: ties kernel, version and init together',
  'minttree.mjs': 'MintTree: file tree explorer over MintFS',
  'mintuefi.mjs': 'MintUEFI: UEFI BIOS stage (web bridge)',
  'mintver.mjs': 'MintVer: version parsing and component registry',
  'mintvm.mjs': 'MintVM: stack virtual machine and assembler',
  'mintwasm.mjs': 'MintWASM: WebAssembly module loader',
  'mintworker.mjs': 'MintWorker: background Web Worker pool',
  'mintzip.mjs': 'MintZip (MinZip): ZIP create/read for app publishing',
  'osfiles.mjs': 'This file list: populates /System/os in MintFS',
  'palette.mjs': 'MintPalette: global quick launcher (Ctrl+K)',
  'plusone.mjs': 'Mint+1: extras and optional-app layer',
  'registry.mjs': 'MintRegistry: HKEY_*_MINT hives (password hex in LOCAL)',
  'scramjet.mjs': 'MintScramjet: Scramjet proxy frames for MintWeb (WISP transport)',
  'settings.mjs': 'Settings store: persisted preferences and appearance',
  'storage.mjs': 'MintStorage: namespaced localStorage persistence layer',
  'store.mjs': 'MintStore: app catalog and storefront',
  'ui.mjs': 'UI helpers: DOM builder, icons, dialogs, toasts, menus',
  'wm.mjs': 'MintWM: window manager and compositor',
};

export function osFileStub(name) {
  const description = DESCRIPTIONS[name] || 'MintSS OS core file';
  return `MintSS OS 3.0 · src/os/${name}
${description}

This is the /System/os/${name} entry in MintFS.
The real source lives at src/os/${name} in the project
(and in the GitHub repo). Open it in MintPad to read this stub,
or browse the repo for the full code.
`;
}

/* Create /System/os (if missing) and add any missing OS file
   entries. Existing files are never overwritten. Returns the
   number of files written. */
export function ensureSystemOsTree(fs) {
  try {
    if (!fs || !fs.exists('/System')) return 0;
    if (!fs.exists(SYSTEM_OS_PATH)) fs.mkdir(SYSTEM_OS_PATH);
    let written = 0;
    for (const name of OS_FILES) {
      const path = `${SYSTEM_OS_PATH}/${name}`;
      if (!fs.exists(path)) {
        fs.write(path, osFileStub(name));
        written++;
      }
    }
    return written;
  } catch (e) {
    console.warn('[MintSS] Could not populate /System/os:', e);
    return 0;
  }
}
