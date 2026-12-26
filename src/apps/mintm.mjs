/* MintSS OS 3.0 · MintM machine monitor */

import { h, iconEl, formatBytes } from '../os/ui.mjs';

export default {
  id: 'mintm',
  name: 'MintM',
  icon: 'activity',
  color: '#22d3ee',
  description: 'Machine monitor: windows, services and telemetry',
  singleton: true,
  width: 680,
  height: 560,
  minWidth: 440,
  minHeight: 340,

  mount(win, os) {
    const processHost = h('div', { class: 'mm-processes' });
    const serviceHost = h('div', { class: 'mm-service-chips' });
    const updated = h('span', { class: 'mm-updated' }, 'just now');
    const pillFps = h('span', { class: 'pill accent' }, '– fps');
    const pillMem = h('span', { class: 'pill' }, 'memory –');
    const pillBat = h('span', { class: 'pill' }, 'battery –');
    const pillWin = h('span', { class: 'pill' }, '0 windows');
    const pillSvc = h('span', { class: 'pill' }, '0 services');

    const render = () => {
      const snap = os.mintm.snapshot();
      pillFps.textContent = `${snap.fps ?? '–'} fps`;
      pillMem.textContent = snap.memory ? `${(snap.memory.used / 1048576).toFixed(1)} MB memory` : 'memory n/a';
      pillBat.textContent = snap.battery ? `${Math.round(snap.battery.level * 100)}% battery` : 'battery n/a';
      pillWin.textContent = `${snap.windows} window${snap.windows === 1 ? '' : 's'}`;
      pillSvc.textContent = `${snap.serviceCount} services`;
      updated.textContent = `updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;

      processHost.replaceChildren();
      if (!snap.processes.length) {
        processHost.append(h('div', { class: 'empty-state' }, iconEl('activity', 32), h('strong', {}, 'No processes'), h('span', {}, 'Open an app and it will show up here.')));
      } else {
        processHost.append(h('div', { class: 'mm-row mm-row-head' },
          h('span', {}, 'PID'), h('span', {}, 'App'), h('span', {}, 'Window'), h('span', {}, 'State'), h('span', {}, '')
        ));
        for (const proc of snap.processes) {
          const app = os.apps.find((a) => a.id === proc.appId);
          processHost.append(h('div', { class: `mm-row${proc.focused ? ' focused' : ''}` },
            h('span', { class: 'mm-pid' }, String(proc.pid)),
            h('span', { class: 'mm-app' }, iconEl(app?.icon || 'file', 13), app?.name || proc.appId),
            h('span', { class: 'mm-title', title: proc.title }, proc.title),
            h('span', { class: `mm-state ${proc.state}` }, proc.state),
            h('span', { class: 'mm-actions' },
              h('button', { class: 'icon-btn', type: 'button', title: 'Focus window', 'aria-label': `Focus ${proc.title}`, onclick: () => os.mintm.focus(proc.id) }, iconEl('maximize', 13)),
              h('button', { class: 'icon-btn', type: 'button', title: 'Close window', 'aria-label': `Close ${proc.title}`, onclick: () => os.mintm.close(proc.id) }, iconEl('x', 13))
            )
          ));
        }
      }

      serviceHost.replaceChildren();
      for (const svc of snap.services) {
        serviceHost.append(h('span', { class: 'mm-service', title: svc.critical ? 'Critical service' : 'Service' },
          h('span', { class: `plus-dot ${svc.state}` }),
          svc.name,
          h('em', {}, svc.pid != null ? `#${svc.pid}` : svc.state)
        ));
      }
    };

    const refreshBtn = h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh');
    const root = h('div', { class: 'app mintm-app' },
      h('div', { class: 'app-toolbar' },
        refreshBtn,
        h('span', { class: 'toolbar-sep' }),
        pillFps, pillMem, pillBat,
        h('span', { class: 'grow' }),
        updated
      ),
      h('div', { class: 'mm-body' },
        h('div', { class: 'mm-hero' },
          h('div', { class: 'mm-hero-icon' }, iconEl('activity', 24)),
          h('div', {},
            h('h2', {}, 'MintM'),
            h('p', {}, 'The machine, at a glance. Live windows become processes, MintInit services stay in view, and MintLithium keeps the numbers honest.')
          ),
          h('div', { class: 'mm-pills' }, pillWin, pillSvc)
        ),
        h('section', { class: 'mm-section' },
          h('div', { class: 'mm-section-head' }, h('h3', {}, 'Processes'), h('span', { class: 'muted' }, 'Open MintWM windows')),
          processHost
        ),
        h('section', { class: 'mm-section' },
          h('div', { class: 'mm-section-head' }, h('h3', {}, 'Services'), h('span', { class: 'muted' }, 'MintInit')),
          serviceHost
        ),
        h('div', { class: 'mm-foot' },
          h('span', {}, `MintFS · ${snapFiles(os)} files`),
          h('span', {}, '·'),
          h('span', {}, `MintStorage · ${formatBytes(os.storage.usage().bytes)}`),
          h('span', {}, '·'),
          h('span', {}, `MintIndex · ${os.index.stats().entries} entries`)
        )
      ),
      h('div', { class: 'app-statusbar' },
        h('span', {}, 'MintM process monitor'),
        h('span', {}, 'Auto-refreshes every 2 seconds'),
        h('span', { class: 'grow' }),
        h('span', {}, `uptime ${Math.floor(os.mintm.snapshot().uptime / 1000)}s`)
      )
    );
    win.body.append(root);
    render();
    const timer = setInterval(() => {
      if (!win.el.isConnected) { clearInterval(timer); return; }
      render();
    }, 2000);
    win.el.addEventListener('mintss-close', () => clearInterval(timer));
  },
};

function snapFiles(os) {
  try { return os.fs.usage().files; } catch { return 0; }
}
