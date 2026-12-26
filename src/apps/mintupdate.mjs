/* MintSS OS 3.0 · MintUpdate */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintupdate',
  name: 'MintUpdate',
  icon: 'download',
  color: '#34d399',
  description: 'Check for MintSS updates and service worker status',
  singleton: true,
  width: 560,
  height: 420,
  minWidth: 380,
  minHeight: 280,

  mount(win, os) {
    const status = h('div', { class: 'mu-status muted' }, 'Ready.');
    const rows = h('div', { class: 'mw-rows' });
    const add = (k, v) => rows.append(h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, k), h('span', { class: 'mw-v' }, String(v ?? '–'))));

    const refresh = async () => {
      rows.replaceChildren();
      add('Version', `${os.version} “${os.codename}”`);
      add('Build', os.ver?.build || 'web');
      add('Channel', os.ver?.channel || 'stable');
      status.textContent = 'Checking service worker…';
      if (!('serviceWorker' in navigator)) {
        add('Service worker', 'Not supported');
        status.textContent = 'Service worker not supported in this browser.';
        return;
      }
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        add('Service worker', reg ? 'Registered' : 'Not registered');
        add('SW scope', reg?.scope || '–');
        add('Controller', navigator.serviceWorker.controller ? 'Active' : 'None');
        status.textContent = reg ? 'MintSS is up to date (local install).' : 'No service worker registered.';
      } catch (e) {
        add('Service worker', `Error: ${e.message}`);
        status.textContent = 'Could not check service worker.';
      }
    };

    const check = async () => {
      status.textContent = 'Checking for updates…';
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) { await reg.update(); status.textContent = 'Update check complete. Reload to apply if a new version was found.'; }
        else status.textContent = 'No service worker to update.';
        await refresh();
      } catch (e) {
        status.textContent = `Update check failed: ${e.message}`;
      }
    };

    const root = h('div', { class: 'app mintupdate-app' },
      h('div', { class: 'app-toolbar' },
        h('button', { class: 'btn', type: 'button', onclick: refresh }, iconEl('refresh', 13), 'Refresh'),
        h('button', { class: 'btn', type: 'button', onclick: check }, iconEl('download', 13), 'Check for updates'),
        h('span', { class: 'grow' }),
        h('span', { class: 'pill accent' }, 'MintUpdate')
      ),
      h('div', { class: 'mw-hero' }, iconEl('download', 28), h('div', {}, h('h2', {}, 'MintUpdate'), h('p', { class: 'muted' }, 'Version and offline-cache status for MintSS.'))),
      rows,
      status
    );
    win.body.append(root);
    refresh();
  },
};
