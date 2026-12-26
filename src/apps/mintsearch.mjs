/* MintSS OS 3.0 · MintSearch */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintsearch',
  name: 'MintSearch',
  icon: 'search',
  color: '#38bdf8',
  description: 'Search files and apps across MintSS',
  singleton: true,
  width: 620,
  height: 520,
  minWidth: 420,
  minHeight: 320,

  mount(win, os) {
    const input = h('input', { class: 'field', type: 'search', placeholder: 'Search apps, files, paths…', 'aria-label': 'Search' });
    const results = h('div', { class: 'ms-results' });
    const status = h('div', { class: 'ms-status muted' }, 'Type to search.');

    const render = () => {
      const q = input.value.trim();
      results.replaceChildren();
      if (!q) { status.textContent = 'Type to search.'; return; }
      const hits = os.index.search(q).slice(0, 60);
      status.textContent = `${hits.length} result${hits.length === 1 ? '' : 's'} for “${q}”`;
      if (!hits.length) {
        results.append(h('div', { class: 'empty-state' }, iconEl('search', 28), h('strong', {}, 'Nothing found'), h('span', {}, 'Try a different name or path.')));
        return;
      }
      for (const hit of hits) {
        const isApp = hit.kind === 'app';
        const row = h('button', { class: 'ms-row', type: 'button', onclick: () => {
          if (isApp) os.openApp(hit.appId);
          else os.openFile(hit.path);
        } },
          h('span', { class: 'ms-icon', style: `--app-color:${isApp ? (hit.color || 'var(--accent)') : 'var(--text-muted)'}` }, iconEl(isApp ? (hit.icon || 'grid') : 'file', 16)),
          h('span', { class: 'ms-copy' },
            h('span', { class: 'ms-name' }, hit.name || hit.path),
            h('span', { class: 'ms-meta' }, isApp ? 'App' : hit.path)
          ),
          h('span', { class: 'ms-kind pill' }, isApp ? 'Open' : 'File')
        );
        results.append(row);
      }
    };

    input.addEventListener('input', render);
    const root = h('div', { class: 'app mintsearch-app' },
      h('div', { class: 'ms-top' },
        h('div', { class: 'ms-brand' }, iconEl('search', 18), h('span', {}, 'MintSearch')),
        input
      ),
      status,
      results
    );
    win.body.append(root);
    input.focus();
  },
};
