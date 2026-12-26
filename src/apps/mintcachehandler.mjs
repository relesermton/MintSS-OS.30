/* MintSS OS 3.0 · MintCacheHandler */
import { h, iconEl, formatBytes, confirmDialog } from '../os/ui.mjs';

export default {
  id: 'mintcachehandler',
  name: 'MintCacheHandler',
  icon: 'database',
  color: '#f59e0b',
  description: 'Inspect and clear MintSS cache and storage',
  singleton: true,
  width: 620,
  height: 480,
  minWidth: 420,
  minHeight: 320,

  mount(win, os) {
    const rows = h('div', { class: 'mw-rows' });
    const status = h('div', { class: 'mu-status muted' }, '');

    const render = async () => {
      rows.replaceChildren();
      const add = (k, v) => rows.append(h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, k), h('span', { class: 'mw-v' }, String(v ?? '–'))));
      const st = os.storage.usage();
      add('MintStorage keys', String(st.keys));
      add('MintStorage size', formatBytes(st.bytes));
      add('Backend', st.available ? 'localStorage' : 'memory fallback');
      if ('caches' in window) {
        try {
          const names = await caches.keys();
          add('Cache buckets', names.length ? names.join(', ') : '(none)');
        } catch { add('Cache buckets', 'Unavailable'); }
      } else {
        add('Cache buckets', 'Cache API not supported');
      }
      if (navigator.storage?.estimate) {
        try {
          const est = await navigator.storage.estimate();
          add('Browser storage used', formatBytes(est.usage || 0));
          add('Browser storage quota', formatBytes(est.quota || 0));
        } catch { /* ignore */ }
      }
      status.textContent = 'Storage snapshot updated.';
    };

    const clearCaches = async () => {
      const ok = await confirmDialog({ title: 'Clear caches', message: 'Delete MintSS service worker caches? Your files and settings stay in localStorage.', confirmLabel: 'Clear caches', danger: true });
      if (!ok) return;
      if ('caches' in window) {
        const names = await caches.keys();
        await Promise.all(names.map(n => caches.delete(n)));
      }
      status.textContent = 'Caches cleared. Reload to re-cache.';
      await render();
    };

    const root = h('div', { class: 'app mintcache-app' },
      h('div', { class: 'app-toolbar' },
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('button', { class: 'btn danger', type: 'button', onclick: clearCaches }, iconEl('trash', 13), 'Clear caches'),
        h('span', { class: 'grow' }),
        h('span', { class: 'pill accent' }, 'MintCacheHandler')
      ),
      h('div', { class: 'mw-hero' }, iconEl('database', 28), h('div', {}, h('h2', {}, 'Cache handler'), h('p', { class: 'muted' }, 'Inspect MintSS storage and browser caches.'))),
      rows,
      status
    );
    win.body.append(root);
    render();
  },
};
