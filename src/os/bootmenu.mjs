/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · bootmenu.mjs
   MintBootMenu: the MintBM boot-device / boot-mode menu. Press 1
   during the boot splash (or run `bootmenu` in MintShell) to
   choose how MintSS starts:
     · Normal Boot   — resume the regular splash → lock screen
     · MS-DOS Mode   — straight into the DOS shell (like F1)
     · Safe Mode     — reduced motion, solid windows, sounds off
     · MintBIOS      — jump into the setup utility (press 2)
   Esc always means Normal Boot.
   ═══════════════════════════════════════════════════════════════ */

import { h } from './ui.mjs';

const ENTRIES = [
  { id: 'normal', label: 'MintSS OS 3.0 — Normal Boot', hint: 'Regular startup' },
  { id: 'dos', label: 'MS-DOS Mode', hint: 'F1' },
  { id: 'safe', label: 'Safe Mode', hint: 'Reduced motion · solid windows · silent' },
  { id: 'bios', label: 'MintBIOS Setup', hint: 'Press 2' },
];

export class MintBootMenu {
  constructor(storage = null) {
    this.storage = storage;
    this.name = 'MintBootMenu';
    this._open = false;
    this._overlay = null;
  }

  isOpen() { return this._open; }

  open(os, { onResumeBoot } = {}) {
    if (this._open || !os) return;
    this._open = true;

    let sel = 0;
    let exited = false;
    const listEl = h('div', { class: 'bootmenu-list' });

    const close = () => {
      if (exited) return;
      exited = true;
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      this._overlay = null;
      this._open = false;
    };

    const choose = () => {
      const id = ENTRIES[sel].id;
      if (id === 'dos') {
        close();
        os.enterDos();
      } else if (id === 'safe') {
        os.settings.update('reduceMotion', true);
        os.settings.update('transparency', false);
        os.settings.update('soundEnabled', false);
        close();
        os.notify({ title: 'Safe Mode', message: 'Reduced motion, solid windows, sounds off. Restore anytime in Settings.', icon: 'shield' });
        onResumeBoot?.();
      } else if (id === 'bios') {
        close();
        os.bios.open(os, { onExit: () => this.open(os, { onResumeBoot }) });
      } else {
        close();
        onResumeBoot?.();
      }
    };

    const resumeNormal = () => {
      close();
      onResumeBoot?.();
    };

    function onKey(e) {
      if (e.target?.closest?.('.dialog')) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        sel = (sel + 1) % ENTRIES.length;
        render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel - 1 + ENTRIES.length) % ENTRIES.length;
        render();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        choose();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        resumeNormal();
      }
    }

    function render() {
      listEl.replaceChildren(...ENTRIES.map((entry, i) => h('div', {
        class: 'bootmenu-row' + (i === sel ? ' sel' : ''),
        onclick: () => { sel = i; choose(); },
      },
        h('span', { class: 'bootmenu-row-label' }, entry.label),
        h('span', { class: 'bootmenu-row-hint' }, entry.hint),
      )));
    }

    const overlay = h('div', { class: 'bootmenu-screen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Boot menu' },
      h('div', { class: 'bootmenu-box' },
        h('div', { class: 'bootmenu-head' },
          h('span', { class: 'bootmenu-title' }, 'MintBootX64 Boot Menu'),
          h('span', { class: 'bootmenu-head-right' }, 'MintBM · web bridge')),
        h('p', { class: 'bootmenu-sub' }, 'Choose an operating system to start, or press ESC for Normal Boot.'),
        listEl,
        h('div', { class: 'bootmenu-foot' },
          h('span', {}, '↑↓ Select'),
          h('span', {}, 'Enter Boot'),
          h('span', {}, 'ESC Normal Boot'))));

    this._overlay = overlay;
    document.body.append(overlay);
    document.addEventListener('keydown', onKey, true);
    render();
  }
}

export default MintBootMenu;
