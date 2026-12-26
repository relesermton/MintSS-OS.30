/* MintSS OS 3.0 · MintAppm (.appm application manager) */
import { h, iconEl } from '../os/ui.mjs';

const KIND_DETAIL = {
  note: { label: 'Text to show', placeholder: 'Text to show in the app…' },
  launch: { label: 'Target app id', placeholder: 'e.g. snake' },
  link: { label: 'Web address', placeholder: 'https://example.com' },
};

export default {
  id: 'mintappm',
  name: 'MintAppm',
  icon: 'sparkles',
  color: '#38bdf8',
  description: 'Install and create .appm applications',
  singleton: true,
  width: 680,
  height: 560,
  minWidth: 440,
  minHeight: 360,

  mount(win, os) {
    const status = h('span', { class: 'muted' }, '');
    const listHost = h('div', { class: 'appm-list' });
    const pathInput = h('input', {
      class: 'field', type: 'text', value: '/Home/Projects/hello.appm',
      spellcheck: 'false', 'aria-label': 'Path to .appm file',
    });
    const nameInput = h('input', { class: 'field', type: 'text', placeholder: 'My App', 'aria-label': 'App name' });
    const kindSelect = h('select', { class: 'field', 'aria-label': 'Kind' },
      h('option', { value: 'note' }, 'Note'),
      h('option', { value: 'launch' }, 'Launch app'),
      h('option', { value: 'link' }, 'Web link'));
    const detailLabel = h('label', { class: 'setting-label' }, KIND_DETAIL.note.label);
    const detailInput = h('input', { class: 'field', type: 'text', placeholder: KIND_DETAIL.note.placeholder, 'aria-label': 'Detail' });

    kindSelect.addEventListener('change', () => {
      const d = KIND_DETAIL[kindSelect.value] || KIND_DETAIL.note;
      detailLabel.textContent = d.label;
      detailInput.placeholder = d.placeholder;
    });

    const render = () => {
      listHost.replaceChildren();
      const manifests = os.appm.installedManifests();
      status.textContent = `${manifests.length} .appm app${manifests.length === 1 ? '' : 's'} installed`;
      if (!manifests.length) {
        listHost.append(h('div', { class: 'empty-state small' },
          h('strong', {}, 'No .appm apps installed'),
          h('span', {}, 'Install the sample from /Home/Projects/hello.appm, or create your own below.')));
        return;
      }
      for (const m of manifests) {
        const openBtn = h('button', {
          class: 'btn small', type: 'button',
          onclick: () => os.openApp(m.id),
        }, iconEl('play', 12), 'Open');
        const removeBtn = h('button', {
          class: 'btn small danger', type: 'button',
          onclick: () => {
            if (os.appmRunner) os.appmRunner.unpublish(m.id, os);
            else os.appm.uninstall(m.id);
            const handles = os.instances ? os.instances.get(m.id) : null;
            if (handles) [...handles].forEach((handle) => handle.close(true));
            status.textContent = `Uninstalled ${m.name}.`;
            render();
          },
        }, iconEl('trash', 12), 'Uninstall');
        listHost.append(h('div', { class: 'appm-row' },
          h('span', { class: 'appm-row-icon', style: `--app-color:${m.color}` }, iconEl(m.icon || 'sparkles', 18)),
          h('div', { class: 'appm-row-copy' },
            h('div', { class: 'appm-row-name' }, m.name),
            h('div', { class: 'muted' }, `${m.id}.appm · ${m.kind}`)),
          h('span', { class: 'grow' }),
          openBtn,
          removeBtn
        ));
      }
    };

    const installFromPath = () => {
      const path = pathInput.value.trim();
      if (!path) { status.textContent = 'Enter a path to a .appm file.'; return; }
      try {
        const manifest = os.appm.installFromFile(path);
        status.textContent = `Installed ${manifest.name} from ${path}.`;
        render();
        os.openApp(manifest.id);
      } catch (e) {
        status.textContent = `Install failed: ${e.message}`;
        os.notify({ title: 'Could not install .appm', message: e.message, icon: 'alert' });
      }
    };

    const createAppm = () => {
      const name = nameInput.value.trim();
      if (!name) { status.textContent = 'Give your app a name first.'; return; }
      const id = os.appm.idFromName(name);
      const kind = kindSelect.value;
      const detail = detailInput.value.trim();
      const manifest = {
        format: 'mint-appm',
        version: 1,
        id,
        name,
        icon: 'sparkles',
        color: '#38bdf8',
        description: 'Created in MintAppm',
        kind,
      };
      if (kind === 'note') manifest.text = detail;
      else if (kind === 'launch') manifest.target = detail || 'snake';
      else manifest.url = detail;
      const path = `/Home/Projects/${id}.appm`;
      try {
        os.fs.write(path, os.appm.encode(manifest));
        const installed = os.appm.install(manifest);
        status.textContent = `Created ${path} and installed ${installed.name}.`;
        render();
        os.openApp(installed.id);
      } catch (e) {
        status.textContent = `Create failed: ${e.message}`;
        os.notify({ title: 'Could not create .appm', message: e.message, icon: 'alert' });
      }
    };

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintAppm'),
        h('span', { class: 'pill' }, '.appm'),
        h('span', { class: 'grow' }),
        status
      ),
      h('div', { class: 'mw-hero' },
        iconEl('sparkles', 28),
        h('div', {},
          h('h2', {}, '.appm applications'),
          h('p', { class: 'muted' }, 'A .appm file is a MintSS application package. Install one and it becomes a real app — in Mint Store, too.'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Install from file'),
        h('div', { class: 'appm-form-row' },
          pathInput,
          h('button', { class: 'btn primary', type: 'button', onclick: installFromPath }, iconEl('download', 13), 'Install .appm'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Create a new .appm'),
        h('div', { class: 'appm-form-grid' },
          h('label', { class: 'setting-label' }, 'Name'), nameInput,
          h('label', { class: 'setting-label' }, 'Kind'), kindSelect,
          detailLabel, detailInput),
        h('div', { class: 'appm-form-row' },
          h('button', { class: 'btn primary', type: 'button', onclick: createAppm }, iconEl('plus', 13), 'Create & install'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Installed .appm apps'),
        listHost)
    );
    win.body.append(root);
    render();
  },
};
