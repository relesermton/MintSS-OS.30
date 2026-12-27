/* MintSS OS 3.0 · DevloperMintSStore
   Publish apps into Mint Store. Dependencies: Appm Runner + MintZip. */
import { h, iconEl } from '../os/ui.mjs';

const KIND_DETAIL = {
  note: { label: 'Text to show', placeholder: 'Text to show in the app…' },
  launch: { label: 'Target app id', placeholder: 'e.g. snake' },
  link: { label: 'Web address', placeholder: 'https://example.com' },
};

export default {
  id: 'devlopermintssstore',
  name: 'DevloperMintSStore',
  icon: 'store',
  color: '#34d399',
  description: 'Publish .appm apps to Mint Store (Appm Runner + MinZip)',
  singleton: true,
  width: 740,
  height: 640,
  minWidth: 480,
  minHeight: 400,

  mount(win, os) {
    const status = h('span', { class: 'muted' }, '');
    const depsHost = h('div', {});
    const publishedHost = h('div', { class: 'appm-list' });

    const nameInput = h('input', { class: 'field', type: 'text', placeholder: 'My App', 'aria-label': 'App name' });
    const idInput = h('input', { class: 'field', type: 'text', placeholder: 'my-app', spellcheck: 'false', 'aria-label': 'App id' });
    const versionInput = h('input', { class: 'field', type: 'text', value: '1.0.0', placeholder: '1.0.0', 'aria-label': 'Version' });
    const authorInput = h('input', { class: 'field', type: 'text', value: os.settings.get('username') || 'Mint User', 'aria-label': 'Author' });
    const descInput = h('input', { class: 'field', type: 'text', placeholder: 'What it does', 'aria-label': 'Description' });
    const kindSelect = h('select', { class: 'field', 'aria-label': 'Kind' },
      h('option', { value: 'note' }, 'Note'),
      h('option', { value: 'launch' }, 'Launch app'),
      h('option', { value: 'link' }, 'Web link'));
    const detailLabel = h('label', { class: 'setting-label' }, KIND_DETAIL.note.label);
    const detailInput = h('input', { class: 'field', type: 'text', placeholder: KIND_DETAIL.note.placeholder, 'aria-label': 'Detail' });
    const pathInput = h('input', {
      class: 'field', type: 'text', value: '/Home/Projects/hello.appm',
      spellcheck: 'false', 'aria-label': 'Path to existing .appm file',
    });

    let idEdited = false;
    idInput.addEventListener('input', () => { idEdited = true; });
    nameInput.addEventListener('input', () => {
      if (!idEdited) idInput.value = os.appm.idFromName(nameInput.value);
    });
    kindSelect.addEventListener('change', () => {
      const d = KIND_DETAIL[kindSelect.value] || KIND_DETAIL.note;
      detailLabel.textContent = d.label;
      detailInput.placeholder = d.placeholder;
    });

    const buildManifest = () => {
      const name = nameInput.value.trim();
      if (!name) throw new Error('Give your app a name first.');
      const id = idInput.value.trim() ? os.appm.idFromName(idInput.value) : os.appm.idFromName(name);
      const kind = kindSelect.value;
      const detail = detailInput.value.trim();
      const manifest = {
        format: 'mint-appm',
        version: 1,
        id,
        name,
        icon: 'sparkles',
        color: '#34d399',
        description: descInput.value.trim() || 'Published from DevloperMintSStore',
        kind,
      };
      if (kind === 'note') manifest.text = detail;
      else if (kind === 'launch') manifest.target = detail || 'snake';
      else manifest.url = detail;
      return manifest;
    };

    const renderDeps = () => {
      depsHost.replaceChildren();
      for (const dep of os.appmRunner.dependencies()) {
        depsHost.append(h('div', { class: 'mw-row' },
          h('span', { class: 'mw-k' }, dep.ok ? '✓ ' : '✗ ', dep.name),
          h('span', { class: 'mw-v' }, dep.detail)));
      }
      const st = os.appmRunner.status();
      depsHost.append(h('div', { class: 'mw-row' },
        h('span', { class: 'mw-k' }, 'Appm Runner runs'),
        h('span', { class: 'mw-v' }, `${st.runs} · ${st.installed} installed`)));
    };

    const renderPublished = () => {
      publishedHost.replaceChildren();
      const pubs = os.appmRunner.published();
      if (!pubs.length) {
        publishedHost.append(h('div', { class: 'empty-state small' },
          h('strong', {}, 'Nothing published yet'),
          h('span', {}, 'Publish an app above and it will appear in Mint Store.')));
        return;
      }
      for (const rec of pubs) {
        const m = rec.manifest;
        const openBtn = h('button', {
          class: 'btn small', type: 'button',
          onclick: () => os.openApp(m.id),
        }, iconEl('play', 12), 'Open');
        const appzBtn = h('button', {
          class: 'btn small', type: 'button',
          onclick: async () => {
            const bytes = await os.appz.makePortableZip(m);
            os.mintZip.download(`${m.id}.appz`, bytes);
            status.textContent = `Exported ${m.id}.appz (portable — runs without installing).`;
          },
        }, iconEl('play', 12), 'Export .appz');
        const zipBtn = h('button', {
          class: 'btn small', type: 'button',
          onclick: async () => {
            const bytes = await os.appmRunner.zipForPublished(rec);
            os.mintZip.download(`${m.id}.zip`, bytes);
            status.textContent = `Downloaded ${m.id}.zip`;
          },
        }, iconEl('download', 12), 'Download .zip');
        const updateBtn = h('button', {
          class: 'btn small', type: 'button',
          onclick: () => {
            nameInput.value = m.name;
            idEdited = true;
            idInput.value = m.id;
            versionInput.value = os.appmRunner.bumpVersion(rec.appVersion);
            authorInput.value = rec.author || '';
            descInput.value = m.description || '';
            kindSelect.value = m.kind;
            kindSelect.dispatchEvent(new Event('change', { bubbles: true }));
            detailInput.value = m.kind === 'launch' ? (m.target || '') : m.kind === 'link' ? (m.url || '') : (m.text || '');
            status.textContent = `Updating ${m.name} — edit, then Publish to update (v${versionInput.value}).`;
            nameInput.focus();
          },
        }, iconEl('refresh', 12), 'Update');
        const removeBtn = h('button', {
          class: 'btn small danger', type: 'button',
          onclick: () => {
            os.appmRunner.unpublish(m.id, os);
            const handles = os.instances ? os.instances.get(m.id) : null;
            if (handles) [...handles].forEach((handle) => handle.close(true));
            status.textContent = `Uninstalled ${m.name}.`;
            renderAll();
          },
        }, iconEl('trash', 12), 'Uninstall');
        publishedHost.append(h('div', { class: 'appm-row' },
          h('span', { class: 'appm-row-icon', style: `--app-color:${m.color}` }, iconEl(m.icon || 'sparkles', 18)),
          h('div', { class: 'appm-row-copy' },
            h('div', { class: 'appm-row-name' }, m.name),
            h('div', { class: 'muted' }, `${m.id}.appm · v${rec.appVersion || '1.0.0'} · by ${rec.author || 'unknown'} · ${m.kind}`)),
          h('span', { class: 'grow' }),
          openBtn, updateBtn, zipBtn, appzBtn, removeBtn
        ));
      }
    };

    const renderAll = () => { renderDeps(); renderPublished(); };

    const publish = async () => {
      try {
        const manifest = buildManifest();
        const res = await os.appmRunner.publish(manifest, os, {
          appVersion: versionInput.value.trim() || '1.0.0',
          author: authorInput.value.trim(),
        });
        os.mintZip.download(`${res.manifest.id}.zip`, res.zipBytes);
        status.textContent = `Published ${res.manifest.name} to Mint Store (zip downloaded).`;
        os.notify({ title: 'App published', message: `${res.manifest.name} is now in Mint Store.`, icon: 'store' });
        renderAll();
        os.openApp(res.manifest.id);
      } catch (e) {
        status.textContent = `Publish failed: ${e.message}`;
        os.notify({ title: 'Publish failed', message: e.message, icon: 'alert' });
      }
    };

    const zipOnly = async () => {
      try {
        const manifest = buildManifest();
        const bytes = await os.appmRunner.makeZip(manifest, {
          appVersion: versionInput.value.trim() || '1.0.0',
          author: authorInput.value.trim(),
        });
        os.mintZip.download(`${os.appm.idFromName(nameInput.value)}.zip`, bytes);
        status.textContent = 'Zip downloaded (not published).';
      } catch (e) {
        status.textContent = `Zip failed: ${e.message}`;
        os.notify({ title: 'Zip failed', message: e.message, icon: 'alert' });
      }
    };

    const publishExisting = async () => {
      const path = pathInput.value.trim();
      if (!path) { status.textContent = 'Enter a path to a .appm file.'; return; }
      try {
        const res = await os.appmRunner.publishFile(path, os, {
          appVersion: versionInput.value.trim() || '1.0.0',
          author: authorInput.value.trim(),
        });
        os.mintZip.download(`${res.manifest.id}.zip`, res.zipBytes);
        status.textContent = `Published ${res.manifest.name} from ${path}.`;
        os.notify({ title: 'App published', message: `${res.manifest.name} is now in Mint Store.`, icon: 'store' });
        renderAll();
        os.openApp(res.manifest.id);
      } catch (e) {
        status.textContent = `Publish failed: ${e.message}`;
        os.notify({ title: 'Publish failed', message: e.message, icon: 'alert' });
      }
    };

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('store', 13), 'DevloperMintSStore'),
        h('span', { class: 'pill' }, 'publish apps'),
        h('span', { class: 'grow' }),
        status
      ),
      h('div', { class: 'mw-hero' },
        iconEl('store', 28),
        h('div', {},
          h('h2', {}, 'DevloperMintSStore'),
          h('p', { class: 'muted' }, 'Publish a .appm app into Mint Store. Dependencies: Appm Runner + MinZip.'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Dependencies'),
        depsHost),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Publish a new app'),
        h('div', { class: 'appm-form-grid' },
          h('label', { class: 'setting-label' }, 'Name'), nameInput,
          h('label', { class: 'setting-label' }, 'App id'), idInput,
          h('label', { class: 'setting-label' }, 'Version'), versionInput,
          h('label', { class: 'setting-label' }, 'Author'), authorInput,
          h('label', { class: 'setting-label' }, 'Description'), descInput,
          h('label', { class: 'setting-label' }, 'Kind'), kindSelect,
          detailLabel, detailInput),
        h('div', { class: 'appm-form-row' },
          h('button', { class: 'btn primary', type: 'button', onclick: publish }, iconEl('store', 13), 'Publish to Mint Store'),
          h('button', { class: 'btn', type: 'button', onclick: zipOnly }, iconEl('download', 13), 'Download .zip only'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Publish an existing .appm file'),
        h('div', { class: 'appm-form-row' },
          pathInput,
          h('button', { class: 'btn primary', type: 'button', onclick: publishExisting }, iconEl('plus', 13), 'Publish file'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Published in Mint Store'),
        publishedHost)
    );
    win.body.append(root);
    renderAll();
  },
};
