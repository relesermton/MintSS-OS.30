/* MintSS OS 3.0 · MintTaskManager */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'minttaskmanager',
  name: 'MintTaskManager',
  icon: 'activity',
  color: '#f97316',
  description: 'View and manage running apps and services',
  singleton: true,
  width: 720,
  height: 560,
  minWidth: 460,
  minHeight: 360,

  mount(win, os) {
    const body = h('div', { class: 'tm-body' });
    const status = h('span', { class: 'muted' }, '');

    const render = () => {
      const snap = os.mintm.snapshot();
      status.textContent = `${snap.processes.length} apps · ${snap.serviceCount} services · ${snap.fps ?? '–'} fps`;
      body.replaceChildren();

      const procSection = h('section', { class: 'tm-section' },
        h('div', { class: 'tm-head' }, h('h3', {}, 'Running apps'), h('span', { class: 'muted' }, 'Windows / processes'))
      );
      if (!snap.processes.length) {
        procSection.append(h('div', { class: 'empty-state small' }, h('strong', {}, 'No apps running'), h('span', {}, 'Open an app to see it here.')));
      } else {
        const table = h('div', { class: 'tm-table' },
          h('div', { class: 'tm-row tm-row-head' }, h('span', {}, 'PID'), h('span', {}, 'Name'), h('span', {}, 'Title'), h('span', {}, 'State'), h('span', {}, 'Action'))
        );
        for (const p of snap.processes) {
          const app = os.apps.find(a => a.id === p.appId);
          table.append(h('div', { class: `tm-row${p.focused ? ' focused' : ''}` },
            h('span', { class: 'tm-pid' }, String(p.pid)),
            h('span', { class: 'tm-name' }, iconEl(app?.icon || 'file', 13), app?.name || p.appId),
            h('span', { class: 'tm-title', title: p.title }, p.title),
            h('span', { class: `mm-state ${p.state}` }, p.state),
            h('span', { class: 'tm-actions' },
              h('button', { class: 'btn small', type: 'button', onclick: () => { os.mintm.focus(p.id); render(); } }, 'Focus'),
              h('button', { class: 'btn small danger', type: 'button', onclick: () => { os.mintm.close(p.id); setTimeout(render, 60); } }, 'End task')
            )
          ));
        }
        procSection.append(table);
      }

      const svcSection = h('section', { class: 'tm-section' },
        h('div', { class: 'tm-head' }, h('h3', {}, 'Services'), h('span', { class: 'muted' }, `${snap.services.length} registered`))
      );
      const svcTable = h('div', { class: 'tm-table tm-services' },
        h('div', { class: 'tm-row tm-row-head' }, h('span', {}, 'Service'), h('span', {}, 'State'), h('span', {}, 'PID'), h('span', {}, 'Type'))
      );
      for (const s of snap.services) {
        svcTable.append(h('div', { class: 'tm-row' },
          h('span', { class: 'tm-name' }, h('span', { class: `plus-dot ${s.state}` }), s.name),
          h('span', { class: `mm-state ${s.state}` }, s.state),
          h('span', { class: 'tm-pid' }, s.pid != null ? String(s.pid) : '–'),
          h('span', { class: 'muted' }, s.critical ? 'critical' : 'service')
        ));
      }
      svcSection.append(svcTable);

      body.replaceChildren(procSection, svcSection);
    };

    const refresh = h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh');
    const root = h('div', { class: 'app taskmgr-app' },
      h('div', { class: 'app-toolbar' }, refresh, h('span', { class: 'grow' }), status),
      body
    );
    win.body.append(root);
    render();
    const timer = setInterval(render, 2000);
    win.onClose(() => clearInterval(timer));
  },
};
