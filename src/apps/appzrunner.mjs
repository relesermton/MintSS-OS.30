/* MintSS OS 3.0 · .appz Runner (host for portable .appz apps) */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'appzrunner',
  name: '.appz Runner',
  icon: 'play',
  color: '#f59e0b',
  description: 'Runs portable .appz apps without installing',
  singleton: false,
  width: 540,
  height: 420,
  minWidth: 340,
  minHeight: 260,

  mount(win, os, options = {}) {
    const m = options.manifest || null;
    if (m) {
      if (typeof win.setTitle === 'function' && m.name) win.setTitle(m.name);
      if (typeof win.setIcon === 'function' && m.icon) win.setIcon(m.icon);
    }
    if (!m) {
      win.body.append(h('div', { class: 'appm-text' },
        'No .appz manifest loaded.\n\nOpen a .appz file from Files (double-click) and it runs here directly — no installation needed.'));
      return;
    }
    os.appm.renderManifest(m, win, os);
  },
};
