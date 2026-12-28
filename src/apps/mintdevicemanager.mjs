/* MintSS OS 3.0 · MintDevice Manager (devices + services) */
import { h, iconEl, formatBytes } from '../os/ui.mjs';

export default {
  id: 'mintdevicemanager',
  name: 'MintDevice Manager',
  icon: 'cpu',
  color: '#f59e0b',
  description: 'Devices, hardware info and service drivers',
  singleton: true,
  width: 780,
  height: 600,
  minWidth: 480,
  minHeight: 380,

  mount(win, os) {
    const body = h('div', { class: 'dm-body' });
    const statusEl = h('span', { class: 'muted' }, '');
    const pillFps = h('span', { class: 'pill accent' }, '– fps');

    const devicePanel = (icon, title, statusText, rows) => h('section', { class: 'appm-section' },
      h('div', { class: 'tm-head' },
        h('h3', {}, h('span', { class: 'appm-row-icon' }, iconEl(icon, 16)), ' ', title),
        h('span', { class: `pill${statusText === 'OK' ? ' accent' : ''}` }, statusText)),
      h('div', { class: 'mw-rows', style: 'padding:0' },
        rows.map(([k, v]) => h('div', { class: 'mw-row' },
          h('span', { class: 'mw-k' }, k), h('span', { class: 'mw-v' }, String(v ?? '–'))))));

    const render = () => {
      const snap = os.mintm.snapshot();
      const gl = os.mintgl.status();
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const mem = (typeof performance !== 'undefined' && performance.memory) ? performance.memory : null;
      pillFps.textContent = `${snap.fps ?? '–'} fps`;
      statusEl.textContent = `refreshed ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
      body.replaceChildren();

      body.append(devicePanel('monitor', 'Display', 'OK', [
        ['Resolution', `${window.screen.width}×${window.screen.height}`],
        ['Device pixel ratio', `${window.devicePixelRatio}x`],
        ['Color depth', `${window.screen.colorDepth}-bit`],
        ['Pointer', window.matchMedia?.('(pointer: coarse)').matches ? 'Coarse (touch)' : 'Fine (mouse)'],
      ]));
      body.append(devicePanel('cube', 'GPU / Renderer', gl.supported ? 'OK' : 'Unknown', gl.info ? [
        ['Vendor', gl.info.vendor],
        ['Renderer', gl.info.renderer],
        ['WebGL', gl.info.version],
        ['MintGL', `${gl.version} · WebRTC ${gl.webrtc ? 'available' : 'unavailable'}`],
      ] : [['WebGL', 'Not available in this browser']]));
      body.append(devicePanel('battery', 'Battery', snap.battery ? 'OK' : 'Unknown', snap.battery ? [
        ['Level', `${Math.round(snap.battery.level * 100)}%`],
        ['State', snap.battery.charging ? 'Charging' : 'Discharging'],
      ] : [['Level', 'Not exposed by this browser']]));
      body.append(devicePanel('activity', 'Processor && Memory', 'OK', [
        ['Logical cores', navigator.hardwareConcurrency || 'Unknown'],
        ['JS heap used', mem ? formatBytes(mem.usedJSHeapSize) : 'Not available'],
        ['JS heap total', mem ? formatBytes(mem.totalJSHeapSize) : 'Not available'],
        ['JS heap limit', mem ? formatBytes(mem.jsHeapSizeLimit) : 'Not available'],
      ]));
      body.append(devicePanel('wifi', 'Network', navigator.onLine ? 'OK' : 'Offline', [
        ['Online', navigator.onLine ? 'Yes' : 'No'],
        ['Effective type', conn?.effectiveType || conn?.type || 'Unknown'],
        ['Downlink', conn?.downlink ? `${conn.downlink} Mbps` : 'Unknown'],
        ['Round-trip', conn?.rtt != null ? `${conn.rtt} ms` : 'Unknown'],
      ]));
      const usage = os.storage.usage();
      body.append(devicePanel('database', 'Storage', 'OK', [
        ['MintStorage keys', String(usage.keys)],
        ['MintStorage size', formatBytes(usage.bytes)],
        ['Backend', usage.available ? 'localStorage' : 'memory fallback'],
        ['MintFS files', String(os.fs.usage().files)],
      ]));
      body.append(devicePanel('volume', 'Audio', typeof AudioContext !== 'undefined' || typeof window.webkitAudioContext !== 'undefined' ? 'OK' : 'Unknown', [
        ['Web Audio', (typeof AudioContext !== 'undefined' || typeof window.webkitAudioContext !== 'undefined') ? 'Available' : 'Not available'],
        ['System sound', os.settings.get('soundEnabled') !== false ? 'On' : 'Off'],
      ]));
      body.append(devicePanel('keyboard', 'Input', 'OK', [
        ['Keyboard API', 'keyboard' in navigator ? 'Available' : 'Basic'],
        ['Touch points', String(navigator.maxTouchPoints || 0)],
        ['Language', navigator.language || 'Unknown'],
      ]));

      const svcSection = h('section', { class: 'appm-section' },
        h('div', { class: 'tm-head' },
          h('h3', {}, 'Service drivers'),
          h('span', { class: 'muted' }, `${snap.serviceCount} services`)));
      const table = h('div', { class: 'tm-table' },
        h('div', { class: 'tm-row tm-row-head' },
          h('span', {}, 'Driver'), h('span', {}, 'State'), h('span', {}, 'PID'), h('span', {}, '')));
      for (const svc of snap.services) {
        const action = svc.critical
          ? h('span', { class: 'pill' }, 'Critical')
          : h('button', {
            class: 'btn small', type: 'button',
            onclick: () => {
              try {
                os.init.restart(svc.id);
                statusEl.textContent = `Restarted ${svc.name}.`;
              } catch (e) {
                statusEl.textContent = `Restart failed: ${e.message}`;
              }
              setTimeout(render, 150);
            },
          }, iconEl('restart', 12), 'Restart');
        table.append(h('div', { class: 'tm-row' },
          h('span', { class: 'tm-name' }, h('span', { class: `plus-dot ${svc.state}` }), svc.name),
          h('span', { class: `mm-state ${svc.state}` }, svc.state),
          h('span', { class: 'tm-pid' }, svc.pid != null ? String(svc.pid) : '–'),
          h('span', { class: 'tm-actions' }, action)));
      }
      svcSection.append(table);
      body.append(svcSection);
    };

    const refreshBtn = h('button', {
      class: 'btn', type: 'button', onclick: render,
    }, iconEl('refresh', 13), 'Refresh');

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        refreshBtn,
        pillFps,
        h('span', { class: 'toolbar-sep' }),
        h('span', { class: 'grow' }),
        statusEl),
      h('div', { class: 'mw-hero' },
        iconEl('cpu', 28),
        h('div', {},
          h('h2', {}, 'MintDevice Manager'),
          h('p', { class: 'muted' }, 'Devices and drivers detected in this browser. Non-critical service drivers can be restarted.'))),
      body);
    win.body.append(root);
    render();
    const timer = setInterval(render, 2000);
    win.onClose(() => clearInterval(timer));
  },
};
