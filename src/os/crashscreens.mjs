/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · crashscreens.mjs
   MintCrashScreens: the Screens of Death — BSOD, Black SOD,
   PSOD (purple), RSOD (red), WSOD (white) and the BIOS classic
   NO BOOTABLE DEVICE. Pure theatre: any key reboots MintSS
   (the BSOD even collects "error info" to 100% first).

   Triggers: type bsod / psod / rsod / wsod / blacksod /
   nodevice on the desktop, `crash <kind>` in MintShell, or the
   test buttons in Settings → Developer.
   ═══════════════════════════════════════════════════════════════ */

import { h } from './ui.mjs';

export const CRASH_KINDS = [
  { id: 'bsod', label: 'BSOD' },
  { id: 'black', label: 'Black SOD' },
  { id: 'psod', label: 'PSOD' },
  { id: 'rsod', label: 'RSOD' },
  { id: 'wsod', label: 'WSOD' },
  { id: 'nodevice', label: 'No bootable device' },
];

const ALIASES = {
  blue: 'bsod', blacksod: 'black', blackscreen: 'black',
  purple: 'psod', red: 'rsod', white: 'wsod',
  'no-bootable-device': 'nodevice', noboot: 'nodevice', 'no-bootable': 'nodevice',
};

export function normalizeCrashKind(kind) {
  const raw = String(kind || '').trim().toLowerCase();
  const mapped = ALIASES[raw] || raw;
  if (!CRASH_KINDS.some((k) => k.id === mapped)) {
    throw new Error(`Unknown crash screen "${kind}". Try: ${CRASH_KINDS.map((k) => k.id).join(', ')}`);
  }
  return mapped;
}

/* Deterministic QR-style pattern (fixed seed so it looks stable,
   like the code printed on real BSODs). */
function qrSvg() {
  const N = 25;
  let seed = 0x5eed1234;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const finder = (x0, y0) => {
    let out = '';
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const edge = x === 0 || x === 6 || y === 0 || y === 6;
      const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
      if (edge || core) out += `<rect x="${x0 + x}" y="${y0 + y}" width="1" height="1"/>`;
    }
    return out;
  };
  let cells = '';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const inFinder = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (inFinder) continue;
      const timing = x === 6 || y === 6;
      if (timing ? (x + y) % 2 === 0 : rand() > 0.52) {
        cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${N} ${N}`);
  svg.setAttribute('class', 'cs-bsod-qr-svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7) + cells;
  return svg;
}

function bsodBody(percentEl) {
  return h('div', { class: 'cs-bsod-wrap' },
    h('div', { class: 'cs-bsod-face' }, ':('),
    h('p', { class: 'cs-bsod-msg' }, 'Your PC ran into a problem and needs to restart. We\'re just collecting some error info, and then we\'ll restart for you.'),
    h('p', { class: 'cs-bsod-pct' }, percentEl),
    h('div', { class: 'cs-bsod-foot' },
      h('div', { class: 'cs-bsod-qr' }, qrSvg()),
      h('div', { class: 'cs-bsod-foottext' },
        h('p', {}, 'For more information about this issue and possible fixes, visit http://windows.com/stopcode'),
        h('p', {}, 'If you call a support person, give them this info:'),
        h('p', { class: 'cs-bsod-code' }, 'Stop code: MINT_KERNEL_EXCEPTION'),
        h('p', { class: 'cs-bsod-code' }, 'What failed: mintos.sys'))));
}

const BUILDERS = {
  bsod: (percentEl) => bsodBody(percentEl),
  black: () => h('div', { class: 'cs-simple' },
    h('p', {}, 'MintSS has been shut down by the kernel to protect your files.'),
    h('p', {}, '*** STOP: 0x0000007B (0xF78D2528, 0xC0000034, 0x00000000, 0x00000000)'),
    h('p', { class: 'cs-hint' }, 'Press any key to restart')),
  psod: () => h('div', { class: 'cs-simple cs-psod-body' },
    h('p', { class: 'cs-psod-title' }, 'A problem has occurred on the virtual machine.'),
    h('pre', {},
      'VMkernel: CPU1: (140211)WARNING: ElfLoader: 999: Input segment is not in order\n'
      + 'VMkernel: CPU0: (141003)ScsiDeviceIO: 2974: Unliked device "mintsata0"\n'
      + 'VMkernel: CPU2: (133991)WARNING: /vmfs/volumes/mint: refresh failed\n'
      + 'ScsiDeviceIO: @#$%! Spinlock `MINTLK` is locked by CPU 1\n'
      + 'Backtrace:\n  0x4180f000[0x4180f3a0]@daa5bc\n  0x4180f000[0x4180f420]@daa5bc\n'
      + 'Panic: @PF_Allocation failed / mintos.sys'),
    h('p', { class: 'cs-hint' }, 'Press any key to restart')),
  rsod: () => h('div', { class: 'cs-simple cs-rsod-body' },
    h('p', { class: 'cs-rsod-big' }, 'An error has occurred.'),
    h('p', {}, '(80010002)'),
    h('p', {}, 'MintSS encountered a fatal exception and cannot continue.'),
    h('p', { class: 'cs-hint' }, 'Press any key to restart')),
  wsod: () => h('div', { class: 'cs-simple cs-wsod-body' },
    h('p', { class: 'cs-wsod-face' }, ':('),
    h('p', {}, 'Your MintSS needs to restart.'),
    h('p', { class: 'cs-hint' }, 'Press any key to restart')),
  nodevice: () => h('div', { class: 'cs-nodevice-body' },
    h('p', {}, 'MintBM Boot Manager'),
    h('p', {}, ''),
    h('p', {}, 'No bootable device -- insert boot disk and press any key'),
    h('span', { class: 'cs-cursor' }, '_')),
};

export class MintCrashScreens {
  constructor(storage = null) {
    this.storage = storage;
    this.name = 'MintCrashScreens';
    this._active = null; // { kind, cleanup }
  }

  isShowing() { return !!this._active; }

  show(kind) {
    const id = normalizeCrashKind(kind);
    this.dismiss();
    const startedAt = Date.now();
    const percentEl = h('span', {}, '0% complete');
    const overlay = h('div', { class: `crash-screen cs-${id}`, role: 'alert', 'aria-label': `${id} crash screen` },
      BUILDERS[id](percentEl));
    document.body.append(overlay);

    let done = false;
    let timer = null;
    const cleanup = () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer, true);
      if (timer) clearInterval(timer);
    };
    const reboot = () => {
      if (done) return;
      done = true;
      cleanup();
      this._active = null;
      location.reload();
    };
    const trigger = () => {
      if (id === 'bsod' && Date.now() - startedAt < 900) return;
      reboot();
    };
    function onKey(e) {
      if (e.target?.closest?.('.dialog')) return;
      e.preventDefault();
      trigger();
    }
    function onPointer() { trigger(); }

    if (id === 'bsod') {
      let pct = 0;
      timer = setInterval(() => {
        pct = Math.min(100, pct + (Math.random() * 3 + 1));
        percentEl.textContent = `${Math.floor(pct)}% complete`;
        if (pct >= 100) {
          clearInterval(timer);
          timer = null;
          setTimeout(reboot, 700);
        }
      }, 90);
    }

    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer, true);
    this._active = { kind: id, cleanup, overlay };
    return id;
  }

  dismiss() {
    if (!this._active) return;
    this._active.cleanup();
    this._active.overlay.remove();
    this._active = null;
  }
}

export default MintCrashScreens;
