/* MintSS OS 3.0 · MintInfo */
import { h, iconEl, formatBytes } from '../os/ui.mjs';

export default {
  id: 'mintinfo',
  name: 'MintInfo',
  icon: 'info',
  color: '#a78bfa',
  description: 'System information and live details',
  singleton: true,
  width: 620,
  height: 520,
  minWidth: 420,
  minHeight: 320,

  mount(win, os) {
    const box = h('div', { class: 'mi-rows' });
    const render = () => {
      const id = os.identity.info();
      const k = os.kernelInfo.info;
      const s = os.init.status();
      const fs = os.fs.usage();
      const mem = os.lithium?.memory || (performance.memory ? { used: performance.memory.usedJSHeapSize, total: performance.memory.totalJSHeapSize, limit: performance.memory.jsHeapSizeLimit } : null);
      box.replaceChildren();
      const add = (k, v) => box.append(h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, k), h('span', { class: 'mw-v' }, String(v ?? '–'))));
      add('System', `${id.name} ${id.version} “${id.codename}”`);
      add('Kernel', `${k.name} ${k.version} (${k.arch})`);
      add('Platform', navigator.userAgentData?.platform || navigator.platform || 'Web');
      add('User agent', navigator.userAgent);
      add('Services', `${s.running}/${s.total} running`);
      add('Apps', `${os.apps.length} registered`);
      add('Files', `${fs.files} files · ${formatBytes(fs.bytes)}`);
      add('Memory', mem ? `${formatBytes(mem.used)} / ${formatBytes(mem.total || mem.limit)}` : 'Not available');
      add('Screen', `${window.screen.width}×${window.screen.height} @ ${window.devicePixelRatio}x`);
      add('Language', navigator.language || '–');
      add('Online', navigator.onLine ? 'Yes' : 'No');
    };

    const root = h('div', { class: 'app mintinfo-app' },
      h('div', { class: 'app-toolbar' }, h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'), h('span', { class: 'grow' }), h('span', { class: 'pill accent' }, 'MintInfo')),
      h('div', { class: 'mw-hero' }, iconEl('info', 28), h('div', {}, h('h2', {}, 'System information'), h('p', { class: 'muted' }, 'Live details about this MintSS session.'))),
      box
    );
    win.body.append(root);
    render();
  },
};
