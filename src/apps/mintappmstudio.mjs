/* MintSS OS 3.0 · MintAppmStudio — author, validate, install and publish .appm packages */

import { h, iconEl, confirmDialog } from '../os/ui.mjs';
import { encodeAppm, parseAppm, appmIdFromName, APPM_KINDS } from '../os/appm.mjs';
import { APPS } from '../os/apps.mjs';

const DRAFT_KEY = 'mintappmstudio.draft';
const PROJECTS_DIR = '/Home/Projects';
const ICON_CHOICES = ['sparkles', 'leaf', 'gamepad', 'music', 'image', 'code', 'globe', 'rocket', 'star', 'heart', 'palette', 'terminal', 'camera', 'cloud', 'chart', 'file-text', 'calculator', 'calendar', 'clock'];

const GM3_TEMPLATE = `// main.gm3 — your app code, written in MintAppmStudio.
// Runs sandboxed when the app opens. Helpers:
//   Mint.el(tag, className, text, parent)  — create + append an element
//   Mint.log(message)                      — append a line to the log
//   document.getElementById('app')         — the app root element

const app = document.getElementById('app');
app.innerHTML = '<h1>Hello from main.gm3</h1>';
Mint.el('p', '', 'Edit this code in MintAppmStudio, then Save + Install to run your app.');

const button = Mint.el('button', '', 'Click me');
button.onclick = () => Mint.log('It works! main.gm3 is alive.');
`;

export default {
  id: 'mintappmstudio',
  name: 'MintAppmStudio',
  icon: 'cube',
  color: '#fb923c',
  description: 'Create and publish .appm applications',
  singleton: true,
  width: 840, height: 600, minWidth: 560, minHeight: 420,

  mount(win, os) {
    let draft = { name: 'My App', id: 'my-app', icon: 'sparkles', color: '#38bdf8', description: 'A tiny .appm application', kind: 'note', text: 'Hello from MintAppmStudio!', target: 'files', url: 'https://example.com', code: '', appVersion: '1.0.0', author: '' };
    try { Object.assign(draft, os.storage.get(DRAFT_KEY, {}) || {}); } catch { /* fresh draft */ }

    const status = h('span', { class: 'muted' }, '');
    const preview = h('pre', { class: 'mstudio-preview' });
    const errorEl = h('p', { class: 'mstudio-error' }, '');

    const inputs = {};
    const field = (label, key, attrs = {}) => {
      const input = h('input', { class: 'field', ...attrs });
      input.value = draft[key] ?? '';
      inputs[key] = input;
      input.addEventListener('input', () => { syncFromForm(); });
      return h('label', { class: 'mcon-field' }, h('span', {}, label), input);
    };

    const kindSel = h('select', { class: 'field' }, APPM_KINDS.map((k) => h('option', { value: k }, k)));
    kindSel.value = draft.kind || 'note';
    const iconSel = h('select', { class: 'field' }, ICON_CHOICES.map((n) => h('option', { value: n }, n)));
    iconSel.value = draft.icon || 'sparkles';
    const targetSel = h('select', { class: 'field' }, APPS.filter((a) => a.id).map((a) => h('option', { value: a.id }, `${a.name} (${a.id})`)));
    targetSel.value = draft.target || 'files';
    const colorInput = h('input', { class: 'field mstudio-color', type: 'color' });
    colorInput.value = /^#[0-9a-f]{6}$/i.test(draft.color || '') ? draft.color : '#38bdf8';
    const textArea = h('textarea', { class: 'field mcon-terms', placeholder: 'note text…' });
    textArea.value = draft.text || '';
    const urlInput = h('input', { class: 'field', placeholder: 'https://example.com' });
    urlInput.value = draft.url || '';

    const payloadNote = h('label', { class: 'mcon-field' }, h('span', {}, 'Note text'), textArea);
    const payloadLaunch = h('label', { class: 'mcon-field' }, h('span', {}, 'Launch app'), targetSel);
    const payloadLink = h('label', { class: 'mcon-field' }, h('span', {}, 'Link URL'), urlInput);

    const codeArea = h('textarea', { class: 'field mcon-terms mstudio-code', spellcheck: 'false', placeholder: '// main.gm3 — write your app code here…' });
    codeArea.value = draft.code || '';
    const templateBtn = h('button', {
      class: 'btn', type: 'button', onclick: async () => {
        if (codeArea.value.trim()) {
          const ok = await confirmDialog({ title: 'Replace code?', message: 'Replace the current main.gm3 code with the starter template?', confirmLabel: 'Replace', danger: true });
          if (!ok) return;
        }
        codeArea.value = GM3_TEMPLATE;
        syncFromForm();
      },
    }, iconEl('code', 12), 'Insert main.gm3 template');
    const payloadCode = h('div', { class: 'mstudio-codewrap' },
      h('label', { class: 'mcon-field' }, h('span', {}, 'Code — main.gm3'), codeArea),
      h('div', { class: 'mstudio-codebar' },
        templateBtn,
        h('span', { class: 'muted' }, 'Saved as /Home/Projects/<id>/main.gm3 — double-click it in Files to run.')));

    function manifestFromForm() {
      return {
        format: 'mint-appm',
        version: 1,
        name: inputs.name?.value.trim() || '',
        id: (inputs.id?.value.trim() || '').toLowerCase(),
        icon: iconSel.value,
        color: colorInput.value,
        description: inputs.description?.value.trim() || '',
        kind: kindSel.value,
        text: textArea.value,
        target: targetSel.value,
        url: urlInput.value.trim(),
        code: codeArea.value,
        main: 'main.gm3',
      };
    }

    function syncFromForm() {
      draft = {
        name: inputs.name?.value || '', id: inputs.id?.value || '', icon: iconSel.value,
        color: colorInput.value, description: inputs.description?.value || '',
        kind: kindSel.value, text: textArea.value, target: targetSel.value,
        url: urlInput.value, code: codeArea.value,
        appVersion: inputs.appVersion?.value || '1.0.0', author: inputs.author?.value || '',
      };
      try { os.storage.set(DRAFT_KEY, draft); } catch { /* ignore */ }
      payloadNote.style.display = draft.kind === 'note' ? '' : 'none';
      payloadLaunch.style.display = draft.kind === 'launch' ? '' : 'none';
      payloadLink.style.display = draft.kind === 'link' ? '' : 'none';
      payloadCode.style.display = draft.kind === 'code' ? '' : 'none';
      try {
        preview.textContent = encodeAppm(manifestFromForm());
        errorEl.textContent = '';
      } catch (e) {
        preview.textContent = '';
        errorEl.textContent = `Invalid manifest: ${e.message}`;
      }
    }

    [kindSel, iconSel, targetSel, colorInput, textArea, urlInput, codeArea].forEach((el) => {
      el.addEventListener('input', syncFromForm);
      el.addEventListener('change', syncFromForm);
    });

    const slugBtn = h('button', { class: 'btn', type: 'button', title: 'Generate id from name', onclick: () => {
      inputs.id.value = appmIdFromName(inputs.name.value);
      syncFromForm();
    } }, iconEl('refresh', 12), 'Slug');

    function fillFromManifest(m) {
      inputs.name.value = m.name || '';
      inputs.id.value = m.id || '';
      iconSel.value = m.icon || 'sparkles';
      if (/^#[0-9a-f]{6}$/i.test(m.color || '')) colorInput.value = m.color;
      inputs.description.value = m.description || '';
      kindSel.value = m.kind || 'note';
      textArea.value = m.text || '';
      targetSel.value = m.target || 'files';
      urlInput.value = m.url || '';
      codeArea.value = m.code || '';
      syncFromForm();
      status.textContent = `Loaded ${m.id}.appm`;
    }

    function pickFile(accept, onText) {
      const input = h('input', { class: 'hidden', type: 'file', accept, 'aria-label': 'Open file' });
      input.addEventListener('change', async () => {
        const file = input.files?.[0];
        if (!file) return;
        try { await onText(await file.text()); }
        catch (e) { os.notify({ title: 'Could not open file', message: e.message, icon: 'alert' }); }
      });
      input.click();
    }

    function saveAppm() {
      let manifest;
      try { manifest = parseAppm(encodeAppm(manifestFromForm())); }
      catch (e) { os.notify({ title: 'Invalid manifest', message: e.message, icon: 'alert' }); return null; }
      const path = `${PROJECTS_DIR}/${manifest.id}.appm`;
      os.fs.write(path, encodeAppm(manifest));
      if (manifest.kind === 'code') {
        const gm3Path = `${PROJECTS_DIR}/${manifest.id}/main.gm3`;
        try { os.fs.mkdir(`${PROJECTS_DIR}/${manifest.id}`); } catch { /* exists */ }
        os.fs.write(gm3Path, manifest.code || '');
      }
      return { manifest, path };
    }

    const saveBtn = h('button', { class: 'btn', type: 'button', onclick: () => {
      const saved = saveAppm();
      if (!saved) return;
      status.textContent = `Saved ${saved.path}`;
      os.notify({ title: '.appm saved', message: saved.path, icon: 'save' });
    } }, iconEl('save', 13), 'Save .appm');

    const installBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const saved = saveAppm();
      if (!saved) return;
      try {
        os.appm.installFromFile(saved.path);
        status.textContent = `Installed ${saved.manifest.name} — find it in Mint Store`;
        os.notify({ title: 'Installed', message: `${saved.manifest.name} is now in Mint Store`, icon: 'check' });
      } catch (e) {
        os.notify({ title: 'Install failed', message: e.message, icon: 'alert' });
      }
    } }, iconEl('check', 13), 'Save + Install');

    const openBtn = h('button', { class: 'btn', type: 'button', onclick: () => {
      const saved = saveAppm();
      if (!saved) return;
      try { os.appm.installFromFile(saved.path); } catch { /* may already be installed */ }
      os.openApp('store');
    } }, iconEl('store', 13), 'Open in Store');

    const publishBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      const saved = saveAppm();
      if (!saved) return;
      try {
        const record = await os.appmRunner.publish(saved.manifest, os, {
          appVersion: inputs.appVersion.value.trim() || '1.0.0',
          author: inputs.author.value.trim(),
        });
        status.textContent = `Published ${saved.manifest.id} v${inputs.appVersion.value || '1.0.0'}`;
        os.notify({ title: 'Published to Mint Store', message: record?.filePath || saved.path, icon: 'rocket' });
      } catch (e) {
        os.notify({ title: 'Publish failed', message: e.message, icon: 'alert' });
      }
    } }, iconEl('rocket', 13), 'Publish');

    const deleteBtn = h('button', { class: 'btn danger', type: 'button', onclick: async () => {
      const id = (inputs.id.value || '').trim().toLowerCase();
      if (!id) return;
      const ok = await confirmDialog({ title: 'Uninstall .appm', message: `Uninstall "${id}"? Built-in apps cannot be uninstalled.`, confirmLabel: 'Uninstall', danger: true });
      if (!ok) return;
      try {
        os.appm.uninstall(id);
        status.textContent = `Uninstalled ${id}`;
      } catch (e) {
        os.notify({ title: 'Could not uninstall', message: e.message, icon: 'alert' });
      }
    } }, iconEl('trash', 13), 'Uninstall');

    const form = h('div', { class: 'mcon-form' },
      field('App name', 'name'),
      h('div', { class: 'mstudio-idrow' },
        field('App ID', 'id'),
        slugBtn),
      h('div', { class: 'mcon-row2' },
        h('label', { class: 'mcon-field' }, h('span', {}, 'Kind'), kindSel),
        h('label', { class: 'mcon-field' }, h('span', {}, 'Icon'), iconSel)),
      h('div', { class: 'mcon-row2' },
        h('label', { class: 'mcon-field' }, h('span', {}, 'Accent color'), colorInput),
        field('Version (publish)', 'appVersion')),
      field('Description', 'description'),
      field('Author (publish)', 'author', { placeholder: 'Optional' }),
      payloadNote, payloadLaunch, payloadLink, payloadCode,
      h('div', { class: 'mcon-actions' },
        h('button', { class: 'btn', type: 'button', onclick: () => pickFile('.appm,.json', async (text) => {
          try { fillFromManifest(parseAppm(text)); } catch (e) { os.notify({ title: 'Could not open .appm', message: e.message, icon: 'alert' }); }
        }) }, iconEl('folder-open', 12), 'Open .appm…'),
        h('button', { class: 'btn', type: 'button', onclick: () => pickFile('.gm3,.js,.txt', async (text) => {
          kindSel.value = 'code';
          codeArea.value = text;
          syncFromForm();
          os.notify({ title: 'main.gm3 loaded', message: 'Code loaded into the editor.', icon: 'code' });
        }) }, iconEl('code', 12), 'Open main.gm3…')),
      errorEl,
      h('div', { class: 'mcon-actions' }, saveBtn, installBtn, openBtn, publishBtn, deleteBtn),
    );

    win.body.append(h('div', { class: 'app mstudio-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('cube', 13), 'MintAppmStudio'),
        h('span', { class: 'grow' }), status),
      h('div', { class: 'mcon-body' },
        form,
        h('section', { class: 'mcon-side2' },
          h('h3', {}, 'Manifest preview (.appm JSON)'), preview)),
    ));
    syncFromForm();
  },
};
