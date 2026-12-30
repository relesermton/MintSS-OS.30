/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · palette.mjs
   MintPalette: the global quick launcher. Ctrl/⌘+K (or the
   top-bar search button) opens it on the desktop; search finds
   apps, MintFS files and system actions in one list. With no
   query it shows recent files, pinned dock apps and actions.
   Recently opened files are tracked by the kernel (palette.recents).
   ═══════════════════════════════════════════════════════════════ */

import { h, iconEl } from './ui.mjs';
import { DOCK_APPS } from './apps.mjs';

const RECENTS_KEY = 'palette.recents';

export class MintPalette {
  constructor(storage = null) {
    this.storage = storage;
    this.name = 'MintPalette';
    this._open = false;
    this._overlay = null;
    this._os = null;
  }

  isOpen() { return this._open; }

  bind(os) {
    this._os = os;
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
      if (this._open) {
        e.preventDefault();
        this.close();
        return;
      }
      if (os.bios?.isOpen?.() || os.bootMenu?.isOpen?.()) return;
      const desktop = os.desktop;
      const lock = os.lockScreen;
      const desktopVisible = desktop && !desktop.classList.contains('hidden');
      const lockVisible = lock && !lock.classList.contains('hidden');
      if (!desktopVisible || lockVisible) return;
      e.preventDefault();
      this.open(os);
    }, true);
  }

  toggle(os = this._os) {
    if (this._open) this.close();
    else this.open(os);
  }

  _actions(os) {
    const s = os.settings;
    return [
      { label: 'Lock screen', icon: 'lock', run: () => os.lock() },
      { label: 'Restart MintSS', icon: 'restart', run: () => os.restart() },
      { label: 'MS-DOS mode (F1)', icon: 'terminal', run: () => os.enterDos() },
      { label: 'MintBIOS Setup', icon: 'shield', run: () => os.bios.open(os) },
      { label: 'Boot Menu', icon: 'grid', run: () => os.bootMenu.open(os) },
      { label: () => `Transparency: ${s.get('transparency') !== false ? 'On' : 'Off'}`, icon: 'palette', run: () => s.update('transparency', s.get('transparency') === false) },
      { label: () => `Reduce motion: ${s.get('reduceMotion') ? 'On' : 'Off'}`, icon: 'sparkles', run: () => s.update('reduceMotion', !s.get('reduceMotion')) },
      { label: () => `System sounds: ${s.get('soundEnabled') !== false ? 'On' : 'Off'}`, icon: 'volume', run: () => s.update('soundEnabled', s.get('soundEnabled') === false) },
      { label: 'Settings — Appearance', icon: 'palette', run: () => os.openApp('settings', { tab: 'appearance' }) },
      { label: 'Settings — Privacy & password', icon: 'shield', run: () => os.openApp('settings', { tab: 'privacy' }) },
      { label: 'Trash Can', icon: 'trash', run: () => os.openApp('trash') },
    ];
  }

  _appItems(os) {
    return os.apps
      .filter((app) => !(app.optional && os.plusone && !os.plusone.isEnabled(app.id)))
      .map((app) => ({
        kind: 'app',
        icon: app.icon || 'grid',
        color: app.color || 'var(--accent)',
        title: app.name,
        meta: app.description || 'App',
        run: () => os.openApp(app.id),
      }));
  }

  _items(os, query) {
    const q = query.trim().toLowerCase();
    const actions = this._actions(os).map((a) => ({
      kind: 'action',
      icon: a.icon,
      title: typeof a.label === 'function' ? a.label() : a.label,
      meta: 'Action',
      run: a.run,
    }));

    if (!q) {
      const items = [];
      let recents = [];
      try { recents = this.storage?.get?.(RECENTS_KEY, []) || []; } catch { recents = []; }
      for (const path of recents) {
        if (os.fs?.exists?.(path)) {
          items.push({
            kind: 'file', icon: 'file', title: path.split('/').pop(), meta: `Recent · ${path}`,
            run: () => os.openFile(path),
          });
        }
      }
      const appsByTitle = new Map(this._appItems(os).map((a) => [a.title, a]));
      for (const id of DOCK_APPS) {
        const app = os.apps.find((a) => a.id === id);
        if (app && appsByTitle.has(app.name)) {
          items.push({ ...appsByTitle.get(app.name), meta: 'Pinned' });
        }
      }
      return [...items, ...actions].slice(0, 16);
    }

    const score = (text) => {
      const t = text.toLowerCase();
      if (t === q) return 0;
      if (t.startsWith(q)) return 1;
      if (t.includes(q)) return 2;
      return 3;
    };
    const appHits = this._appItems(os)
      .filter((a) => score(a.title) < 3 || score(a.meta) < 3)
      .sort((a, b) => score(a.title) - score(b.title))
      .slice(0, 8);
    const actionHits = actions.filter((a) => score(a.title) < 3).slice(0, 6);
    let fileHits = [];
    if (q.length >= 2 && os.index?.search) {
      try {
        fileHits = os.index.search(query.trim(), { limit: 8 })
          .filter((hit) => hit.kind !== 'app')
          .map((hit) => ({
            kind: 'file',
            icon: 'file',
            title: hit.name || hit.path.split('/').pop(),
            meta: hit.path,
            run: () => os.openFile(hit.path),
          }));
      } catch { fileHits = []; }
    }
    return [...appHits, ...fileHits, ...actionHits].slice(0, 18);
  }

  open(os = this._os) {
    if (this._open || !os) return;
    this._open = true;
    this._os = os;
    let sel = 0;
    let items = [];

    const input = h('input', {
      class: 'palette-input', type: 'text', placeholder: 'Search apps, files, actions…',
      spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Quick launcher search',
    });
    const listEl = h('div', { class: 'palette-list' });
    const footEl = h('div', { class: 'palette-foot muted' }, '');

    const close = () => {
      if (!this._open) return;
      this._open = false;
      document.removeEventListener('pointerdown', onPointer, true);
      overlay.remove();
      this._overlay = null;
    };
    this.close = close;

    const runItem = (item) => {
      if (!item) return;
      close();
      try { item.run(); } catch (e) { console.error('[MintPalette]', e); }
    };

    const render = () => {
      items = this._items(os, input.value);
      sel = Math.max(0, Math.min(sel, Math.max(0, items.length - 1)));
      listEl.replaceChildren(...items.map((item, i) => h('button', {
        class: 'palette-row' + (i === sel ? ' sel' : ''),
        type: 'button',
        onmouseenter: () => { sel = i; render(); },
        onclick: () => runItem(item),
      },
        h('span', { class: 'palette-icon', style: item.color ? `--app-color:${item.color}` : '' }, iconEl(item.icon || 'grid', 16)),
        h('span', { class: 'palette-copy' },
          h('span', { class: 'palette-title' }, item.title),
          h('span', { class: 'palette-meta' }, item.meta)),
        h('span', { class: 'pill' }, item.kind === 'app' ? 'App' : item.kind === 'file' ? 'File' : 'Action'),
      )));
      footEl.textContent = items.length
        ? `${items.length} result${items.length === 1 ? '' : 's'} · ↑↓ navigate · Enter open · Esc close`
        : 'No results — try a different search.';
      if (!items.length) {
        listEl.append(h('div', { class: 'palette-empty muted' }, 'Nothing matches that search.'));
      }
    };

    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); runItem(items[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });

    const onPointer = (e) => {
      if (e.target === overlay) close();
    };

    const overlay = h('div', { class: 'palette-screen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Quick launcher' },
      h('div', { class: 'palette-box' },
        h('div', { class: 'palette-top' },
          iconEl('search', 16),
          input,
          h('kbd', {}, 'esc')),
        listEl,
        footEl));
    this._overlay = overlay;
    document.body.append(overlay);
    document.addEventListener('pointerdown', onPointer, true);
    render();
    requestAnimationFrame(() => input.focus());
  }

  close() {
    this._overlay?.remove();
    this._overlay = null;
    this._open = false;
  }
}

export default MintPalette;
