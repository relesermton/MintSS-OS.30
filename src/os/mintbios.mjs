/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintbios.mjs
   MintBIOS: the UEFI setup utility. Press 2 during the boot
   splash (or run `bios` in MintShell) to open it. Changes are
   staged until you save (F10); Esc discards them. Options that
   really do something:
     · Fast boot        — skips/shortens the boot splash
     · MS-DOS default   — boot lands in DOS mode instead of lock
     · System sounds    — mirrors the soundEnabled setting
     · Password         — set/remove the Register sign-in password
   ═══════════════════════════════════════════════════════════════ */

import { h, promptDialog, confirmDialog } from './ui.mjs';
import { REG_PASSWORD_PATH, REG_PASSWORD_VALUE } from './registry.mjs';

const SETTINGS_KEY = 'mintbios.settings';
const TAB_NAMES = ['Main', 'Boot', 'Security', 'Exit'];
const DEFAULTS = { splashSkip: false, dosDefault: false };

export class MintBIOS {
  constructor(storage = null) {
    this.storage = storage;
    this.name = 'MintBIOS';
    this._open = false;
  }

  isOpen() { return this._open; }

  getSettings() {
    try {
      const raw = this.storage?.get?.(SETTINGS_KEY, {}) || {};
      return { ...DEFAULTS, splashSkip: !!raw.splashSkip, dosDefault: !!raw.dosDefault };
    } catch {
      return { ...DEFAULTS };
    }
  }

  saveSettings(settings) {
    try { this.storage?.set?.(SETTINGS_KEY, { splashSkip: !!settings.splashSkip, dosDefault: !!settings.dosDefault }); }
    catch { /* storage unavailable */ }
  }

  open(os, { onExit } = {}) {
    if (this._open || !os) return;
    this._open = true;

    const snapshot = {
      bios: this.getSettings(),
      sound: os.settings.get('soundEnabled') !== false,
      password: os.settings.get('password') || '',
    };
    const draft = { ...snapshot.bios, sound: snapshot.sound };

    let tab = 0;
    let sel = 0;
    let exited = false;

    const tabsEl = h('div', { class: 'bios-tabs' });
    const bodyEl = h('div', { class: 'bios-body' });

    const exit = (mode) => {
      if (exited) return;
      exited = true;
      if (mode.startsWith('save')) {
        this.saveSettings(draft);
        os.settings.update('soundEnabled', draft.sound);
      } else {
        os.settings.update('soundEnabled', snapshot.sound);
        const pwNow = os.settings.get('password') || '';
        if (pwNow !== snapshot.password) {
          os.settings.update('password', snapshot.password);
          os.registry?.setPasswordText?.(snapshot.password);
        }
      }
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      this._open = false;
      if (mode.endsWith('reset')) {
        location.reload();
      } else {
        onExit?.(mode);
      }
    };

    const toggleRow = (label, key) => ({
      kind: 'toggle',
      label,
      value: () => (draft[key] ? '[Enabled]' : '[Disabled]'),
      activate: () => { draft[key] = !draft[key]; },
    });
    const infoRow = (label, value) => ({ kind: 'info', label, value: typeof value === 'function' ? value : () => value });
    const actionRow = (label, fn) => ({ kind: 'action', label, value: () => '↵', activate: fn });

    function rowsFor(tabName) {
      if (tabName === 'Main') {
        return [
          infoRow('System', `MintSS OS ${os.version || '3.0.0'} “${os.codename || 'Minty'}”`),
          infoRow('Firmware', () => os.mintUEFI?.firmware?.() || 'MintUEFI · web bridge'),
          infoRow('Setup utility', 'MintBIOS 1.0.0'),
          infoRow('Services', () => `${os.init.running().length}/${os.init.list().length} running`),
          infoRow('Storage keys', () => String(os.storage?.keys?.().length ?? '—')),
          infoRow('Platform', () => navigator.platform || 'Web'),
        ];
      }
      if (tabName === 'Boot') {
        return [
          toggleRow('Fast boot (skip splash animation)', 'splashSkip'),
          toggleRow('Boot into MS-DOS by default (F1)', 'dosDefault'),
          toggleRow('System sounds', 'sound'),
          infoRow('Boot order', '1. MintSS — MintBM boot-loader'),
        ];
      }
      if (tabName === 'Security') {
        return [
          infoRow('Sign-in password', () => (os.settings.get('password')
            ? `Set — Register ${REG_PASSWORD_PATH}\\${REG_PASSWORD_VALUE}`
            : 'Not set (open sign-in)')),
          actionRow('Set / Change password…', async () => {
            const pw = await promptDialog({
              title: 'Set password in Register',
              message: `Enter a new sign-in password (leave empty to remove). Stored hex-encoded at ${REG_PASSWORD_PATH}\\${REG_PASSWORD_VALUE}.`,
              placeholder: 'Password', confirmLabel: 'Save to Register', type: 'password',
            });
            if (pw === null) return;
            const trimmed = String(pw).trim();
            os.settings.update('password', trimmed);
            os.registry?.setPasswordText?.(trimmed);
            renderBody();
          }),
          actionRow('Remove password', async () => {
            if (!os.settings.get('password')) return;
            const ok = await confirmDialog({ title: 'Remove password', message: 'Remove the sign-in password from Register? Sign-in becomes open.', confirmLabel: 'Remove', danger: true });
            if (!ok) return;
            os.settings.update('password', '');
            os.registry?.setPasswordText?.('');
            renderBody();
          }),
        ];
      }
      return [
        actionRow('Save & Continue Boot  (F10)', () => exit('save-continue')),
        actionRow('Save & Reset', () => exit('save-reset')),
        actionRow('Discard & Reset', () => exit('discard-reset')),
        actionRow('Continue Boot without saving  (Esc)', () => exit('discard-continue')),
      ];
    }

    function renderTabs() {
      tabsEl.replaceChildren(...TAB_NAMES.map((name, i) => h('button', {
        class: 'bios-tab' + (i === tab ? ' active' : ''),
        type: 'button',
        onclick: () => { tab = i; sel = 0; renderTabs(); renderBody(); },
      }, name)));
    }

    function renderBody() {
      const rows = rowsFor(TAB_NAMES[tab]);
      sel = Math.max(0, Math.min(sel, Math.max(0, rows.length - 1)));
      bodyEl.replaceChildren(...rows.map((row, i) => h('div', {
        class: 'bios-row' + (i === sel ? ' sel' : '') + (row.kind === 'info' ? ' info' : ''),
        onclick: () => { sel = i; renderBody(); if (row.kind !== 'info') activate(rows); },
      },
        h('span', { class: 'bios-row-label' }, row.label),
        h('span', { class: 'bios-row-value' }, row.value()),
      )));
    }

    function activate(rows = rowsFor(TAB_NAMES[tab])) {
      const row = rows[sel];
      if (!row || row.kind === 'info') return;
      const result = row.activate?.();
      if (result && typeof result.then === 'function') {
        result.catch((e) => console.error('[MintBIOS]', e));
      }
      if (!exited && row.kind === 'toggle') renderBody();
    }

    function move(delta) {
      const rows = rowsFor(TAB_NAMES[tab]);
      sel = (sel + delta + rows.length) % rows.length;
      renderBody();
    }

    function onKey(e) {
      if (e.target?.closest?.('.dialog')) return; // dialogs (password prompt) own the keyboard
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        move(e.key === 'ArrowDown' ? 1 : -1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Tab') {
        e.preventDefault();
        tab = (tab + (e.key === 'ArrowLeft' && !e.shiftKey ? -1 : 1) + TAB_NAMES.length) % TAB_NAMES.length;
        sel = 0;
        renderTabs();
        renderBody();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        exit('discard-continue');
      } else if (e.key === 'F10') {
        e.preventDefault();
        exit('save-continue');
      }
    }

    const overlay = h('div', { class: 'bios-screen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'MintBIOS setup utility' },
      h('div', { class: 'bios-box' },
        h('div', { class: 'bios-head' },
          h('span', { class: 'bios-title' }, 'MintBIOS Setup Utility'),
          h('span', { class: 'bios-head-right' }, 'MintUEFI · web bridge')),
        tabsEl,
        bodyEl,
        h('div', { class: 'bios-foot' },
          h('span', {}, '←→ Tabs'),
          h('span', {}, '↑↓ Select'),
          h('span', {}, 'Enter Change'),
          h('span', {}, 'F10 Save & Continue'),
          h('span', {}, 'Esc Exit (discard)'))));

    document.body.append(overlay);
    document.addEventListener('keydown', onKey, true);
    renderTabs();
    renderBody();
  }
}

export default MintBIOS;
