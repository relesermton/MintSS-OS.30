/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · crashscreens.mjs
   MintCrashScreens: the Screens of Death — BSOD, Black SOD,
   PSOD (purple), RSOD (red), WSOD (white) and the BIOS classic
   NO BOOTABLE DEVICE. Pure theatre: any key reboots MintSS —
   except the classic BSOD, where any key returns to Windows
   and CTRL+ALT+DEL restarts, just like the real thing.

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

/* The classic Windows 95/98 BSOD, as in the reference photo:
   dark blue, silver "Windows" label, monospace instructions,
   and the famous "Press any key to continue _" line. */
function bsodBody() {
  return h('div', { class: 'cs-bsod-wrap' },
    h('div', { class: 'cs-bsod-labelrow' }, h('span', { class: 'cs-bsod-label' }, 'Windows')),
    h('div', { class: 'cs-bsod-text' },
      h('p', {}, 'An error has occurred. To continue:'),
      h('p', { class: 'cs-bsod-gap' }, 'Press Enter to return to Windows, or'),
      h('p', {}, 'Press CTRL+ALT+DEL to restart your computer. If you do this, you will lose any unsaved information in all open applications.'),
      h('p', { class: 'cs-bsod-gap' }, 'Error: 0E : 016F : BFF9B3D4'),
      h('p', { class: 'cs-bsod-continue' }, 'Press any key to continue ', h('span', { class: 'cs-bsod-cursor' }, '_'))));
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
    const overlay = h('div', { class: `crash-screen cs-${id}`, role: 'alert', 'aria-label': `${id} crash screen` },
      BUILDERS[id]());
    document.body.append(overlay);

    let done = false;
    const cleanup = () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer, true);
    };
    const reboot = () => {
      if (done) return;
      done = true;
      cleanup();
      this._active = null;
      location.reload();
    };
    /* Classic BSOD: any key returns to Windows; CTRL+ALT+DEL restarts.
       Every other Screen of Death reboots on any key. */
    const backToWindows = () => {
      if (done) return;
      done = true;
      cleanup();
      overlay.remove();
      this._active = null;
    };
    function onKey(e) {
      if (e.target?.closest?.('.dialog')) return;
      e.preventDefault();
      const ctrlAltDel = e.ctrlKey && e.altKey && (e.key === 'Delete' || e.key === 'Del');
      if (id === 'bsod' && !ctrlAltDel) backToWindows();
      else reboot();
    }
    function onPointer() {
      if (id === 'bsod') backToWindows();
      else reboot();
    }

    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer, true);
    this._active = { kind: id, cleanup, overlay };
    return id;
  }

  /* Weighted random kind: BSOD is the most common way to die. */
  randomKind() {
    const bag = ['bsod', 'bsod', 'bsod', 'black', 'psod', 'rsod', 'wsod', 'nodevice'];
    return bag[Math.floor(Math.random() * bag.length)];
  }

  random() {
    return this.show(this.randomKind());
  }

  /* ── Random crash trigger ──────────────────────────────── */
  getTriggerConfig() {
    try {
      const raw = this.storage?.get?.('crashTrigger', {}) || {};
      return { enabled: !!raw.enabled, minutes: Number(raw.minutes) > 0 ? Number(raw.minutes) : 5 };
    } catch {
      return { enabled: false, minutes: 5 };
    }
  }

  setTriggerConfig(patch = {}) {
    const next = { ...this.getTriggerConfig(), ...patch };
    try { this.storage?.set?.('crashTrigger', next); } catch { /* storage unavailable */ }
    if (this._os) this.armRandomTrigger(this._os);
    return next;
  }

  armRandomTrigger(os) {
    this._os = os;
    if (this._randomTimer) { clearTimeout(this._randomTimer); this._randomTimer = null; }
    const cfg = this.getTriggerConfig();
    if (!cfg.enabled || !os) return;
    const baseMs = cfg.minutes * 60000;
    const delay = baseMs * (0.5 + Math.random() * 0.5);
    this._randomTimer = setTimeout(() => {
      this._randomTimer = null;
      if (!this.isShowing() && document.visibilityState === 'visible') {
        this.random();
      }
      this.armRandomTrigger(os);
    }, delay);
  }

  dismiss() {
    if (!this._active) return;
    this._active.cleanup();
    this._active.overlay.remove();
    this._active = null;
  }
}

export default MintCrashScreens;
