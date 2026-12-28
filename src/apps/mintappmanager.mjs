/* MintSS OS 3.0 · MintAppManager (manage all installed apps) */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintappmanager',
  name: 'MintAppManager',
  icon: 'grid',
  color: '#38bdf8',
  description: 'Manage built-in, extra and .appm apps',
  singleton: true,
  width: 760,
  height: 600,
  minWidth: 480,
  minHeight: 400,

  mount(win, os) {
    let query = '';
    const searchInput = h('input', {
      class: 'field', type: 'search', placeholder: 'Search apps…',
      'aria-label': 'Search apps', spellcheck: 'false',
      oninput: (e) => { query = e.target.value.toLowerCase(); render(); },
    });
    const status = h('span', { class: 'muted' }, '');
    const body = h('div', { class: 'appm-list', style: 'padding:0 18px 18px;' });

    const matches = (app) => !query
      || app.name.toLowerCase().includes(query)
      || app.id.toLowerCase().includes(query);

    const closeWindowsOf = (id) => {
      const handles = os.instances ? os.instances.get(id) : null;
      if (handles) [...handles].forEach((handle) => handle.close(true));
    };

    const rowFor = (app, actions) => h('div', { class: 'appm-row' },
      h('span', { class: 'appm-row-icon', style: `--app-color:${app.color || 'var(--accent)'}` }, iconEl(app.icon || 'file', 18)),
      h('div', { class: 'appm-row-copy' },
        h('div', { class: 'appm-row-name' }, app.name),
        h('div', { class: 'muted' }, `${app.id} · ${app.description || ''}`)),
      h('span', { class: 'grow' }),
      ...actions);

    const render = () => {
      body.replaceChildren();
      const builtins = os.apps.filter((a) => !a._appm && !a.optional && matches(a));
      const optionals = os.apps.filter((a) => a.optional && matches(a));
      const appms = os.apps.filter((a) => a._appm && matches(a));
      const installedOptionals = optionals.filter((a) => os.plusone.isEnabled(a.id)).length;

      const section = (title, rows, emptyText) => {
        const sec = h('section', { class: 'appm-section' }, h('h3', {}, title));
        if (!rows.length) sec.append(h('div', { class: 'muted' }, emptyText));
        for (const row of rows) sec.append(row);
        return sec;
      };

      body.append(
        section(`Built-in apps (${builtins.length}) — cannot be uninstalled`,
          builtins.map((app) => rowFor(app, [
            h('span', { class: 'pill' }, iconEl('lock', 11), 'Built-in'),
            h('button', { class: 'btn small', type: 'button', onclick: () => os.openApp(app.id) }, iconEl('external', 12), 'Open'),
          ])),
          'No built-in apps match.'),
        section(`Optional extras (${installedOptionals}/${optionals.length} installed)`,
          optionals.map((app) => {
            const installed = os.plusone.isEnabled(app.id);
            return rowFor(app, installed
              ? [
                  h('button', { class: 'btn small', type: 'button', onclick: () => os.openApp(app.id) }, iconEl('external', 12), 'Open'),
                  h('button', {
                    class: 'btn small danger', type: 'button',
                    onclick: () => { os.setExtra(app.id, false); status.textContent = `Uninstalled ${app.name}.`; render(); },
                  }, iconEl('trash', 12), 'Uninstall'),
                ]
              : [
                  h('button', {
                    class: 'btn small primary', type: 'button',
                    onclick: () => { os.setExtra(app.id, true); status.textContent = `Installed ${app.name}.`; render(); },
                  }, iconEl('download', 12), 'Install'),
                ]);
          }),
          'No optional extras match.'),
        section(`.appm apps (${appms.length} installed)`,
          appms.map((app) => rowFor(app, [
            h('button', { class: 'btn small', type: 'button', onclick: () => os.openApp(app.id) }, iconEl('external', 12), 'Open'),
            h('button', {
              class: 'btn small danger', type: 'button',
              onclick: () => {
                if (os.appmRunner) os.appmRunner.unpublish(app.id, os);
                else os.appm.uninstall(app.id);
                closeWindowsOf(app.id);
                status.textContent = `Uninstalled ${app.name}.`;
                render();
              },
            }, iconEl('trash', 12), 'Uninstall'),
          ])),
          'No .appm apps installed. Publish one in DevloperMintSStore or install a .appm file.'));

      status.textContent = `${os.apps.length} apps registered`;
    };

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('grid', 13), 'MintAppManager'),
        h('div', { class: 'files-search' }, iconEl('search', 13), searchInput),
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('span', { class: 'grow' }),
        status),
      h('div', { class: 'mw-hero' },
        iconEl('grid', 28),
        h('div', {},
          h('h2', {}, 'MintAppManager'),
          h('p', { class: 'muted' }, 'Every app in MintSS. Built-ins are protected; extras and .appm apps can be installed and uninstalled here.'))),
      body);
    win.body.append(root);
    render();
  },
};
