/* MintSS OS 3.0 · MintWifi */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintwifi',
  name: 'MintWifi',
  icon: 'wifi',
  color: '#22d3ee',
  description: 'Network status and connection details',
  singleton: true,
  width: 520,
  height: 420,
  minWidth: 360,
  minHeight: 280,

  mount(win) {
    const statusPill = h('span', { class: 'pill' }, '…');
    const rows = h('div', { class: 'mw-rows' });
    const log = h('div', { class: 'mw-log muted' }, '');

    const render = () => {
      const online = navigator.onLine;
      const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      statusPill.textContent = online ? 'Online' : 'Offline';
      statusPill.className = `pill ${online ? 'accent' : ''}`;
      rows.replaceChildren();
      const add = (k, v) => rows.append(h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, k), h('span', { class: 'mw-v' }, String(v ?? '–'))));
      add('Status', online ? 'Connected' : 'Disconnected');
      add('Type', c?.effectiveType || c?.type || 'Unknown');
      add('Downlink', c?.downlink ? `${c.downlink} Mbps` : 'Unknown');
      add('RTT', c?.rtt != null ? `${c.rtt} ms` : 'Unknown');
      add('Save data', c?.saveData ? 'On' : 'Off');
      add('User agent', navigator.userAgent.slice(0, 60) + '…');
    };

    const ping = async () => {
      log.textContent = 'Pinging local server…';
      const t0 = performance.now();
      try {
        await fetch('./index.html', { cache: 'no-store' });
        log.textContent = `Ping: ${(performance.now() - t0).toFixed(1)} ms (local server reachable)`;
      } catch (e) {
        log.textContent = `Ping failed: ${e.message}`;
      }
    };

    const root = h('div', { class: 'app mintwifi-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('wifi', 13), 'MintWifi'),
        statusPill,
        h('span', { class: 'grow' }),
        h('button', { class: 'btn', type: 'button', onclick: () => { render(); ping(); } }, iconEl('refresh', 13), 'Refresh')
      ),
      h('div', { class: 'mw-hero' }, iconEl('wifi', 28), h('div', {}, h('h2', {}, 'Network'), h('p', { class: 'muted' }, 'Live connection status from your browser.'))),
      rows,
      log
    );
    win.body.append(root);
    render();
    ping();
    window.addEventListener('online', render);
    window.addEventListener('offline', render);
    win.onClose(() => { window.removeEventListener('online', render); window.removeEventListener('offline', render); });
  },
};
