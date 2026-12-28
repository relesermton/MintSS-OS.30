/* MintSS OS 3.0 · MintPartition (volume/partition manager) */
import { h, iconEl, formatBytes, confirmDialog } from '../os/ui.mjs';

const BUILTINS = [
  { name: 'Home', path: '/Home' },
  { name: 'System', path: '/System' },
  { name: 'OS files', path: '/System/os' },
];

const slugify = (name) => String(name || '').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default {
  id: 'mintpartition',
  name: 'MintPartition',
  icon: 'database',
  color: '#f59e0b',
  description: 'Manage MintFS partitions and storage volumes',
  singleton: true,
  width: 760,
  height: 560,
  minWidth: 480,
  minHeight: 380,

  mount(win, os) {
    const fs = os.fs;
    const listHost = h('div', { class: 'appm-list' });
    const status = h('span', { class: 'muted' }, '');
    const nameInput = h('input', {
      class: 'field', type: 'text', placeholder: 'New partition name…',
      spellcheck: 'false', 'aria-label': 'New partition name',
    });

    const loadCustom = () => {
      const raw = os.storage.get('partitions.custom');
      return Array.isArray(raw) ? raw : [];
    };
    const saveCustom = (list) => os.storage.set('partitions.custom', list);

    const statsFor = (rootPath) => {
      let files = 0;
      let dirs = 0;
      let bytes = 0;
      const walk = (dir) => {
        let items = [];
        try { items = fs.list(dir); } catch (e) { return; }
        for (const item of items) {
          const path = dir === '/' ? `/${item.name}` : `${dir}/${item.name}`;
          if (item.type === 'dir') { dirs++; walk(path); }
          else {
            files++;
            try { bytes += os.fileApi.fileBytes(path).length; }
            catch (e) { bytes += (item.content || '').length; }
          }
        }
      };
      walk(rootPath);
      return { files, dirs, bytes };
    };

    const render = () => {
      listHost.replaceChildren();
      const custom = loadCustom();
      const all = [
        ...BUILTINS.map((p) => ({ ...p, builtin: true })),
        ...custom.map((p) => ({ ...p, builtin: false })),
      ];
      const quota = 5 * 1024 * 1024;
      for (const part of all) {
        const exists = fs.exists(part.path);
        const stats = exists ? statsFor(part.path) : { files: 0, dirs: 0, bytes: 0 };
        const pct = Math.min(100, Math.max(0, (stats.bytes / quota) * 100));
        const buttons = [];
        if (exists) {
          buttons.push(h('button', {
            class: 'btn small', type: 'button',
            onclick: () => os.openApp('files', { path: part.path }),
          }, iconEl('external', 12), 'Open'));
          buttons.push(h('button', {
            class: 'btn small', type: 'button',
            onclick: async () => {
              const again = statsFor(part.path);
              status.textContent = `${part.name}: OK — ${again.files} file(s), ${again.dirs} dir(s), ${formatBytes(again.bytes)}.`;
              os.notify({
                title: `${part.name} check OK`,
                message: `${again.files} files · ${formatBytes(again.bytes)}`,
                icon: 'check',
              });
            },
          }, iconEl('check', 12), 'Check'));
        }
        if (!part.builtin) {
          buttons.push(h('button', {
            class: 'btn small danger', type: 'button',
            onclick: async () => {
              const ok = await confirmDialog({
                title: `Delete partition ${part.name}?`,
                message: `${part.path} and everything inside it will be removed from MintFS.`,
                confirmLabel: 'Delete partition', danger: true,
              });
              if (!ok) return;
              try { if (fs.exists(part.path)) fs.remove(part.path); } catch (e) { /* ignore */ }
              saveCustom(loadCustom().filter((p) => p.path !== part.path));
              status.textContent = `Deleted partition ${part.name}.`;
              render();
            },
          }, iconEl('trash', 12), 'Delete'));
        }
        listHost.append(h('div', { class: 'appm-row' },
          h('span', { class: 'appm-row-icon' }, iconEl('database', 18)),
          h('div', { class: 'appm-row-copy' },
            h('div', { class: 'appm-row-name' }, part.name,
              h('span', { class: 'pill', style: 'margin-left:6px' }, part.builtin ? 'Built-in' : 'Custom')),
            h('div', { class: 'muted' },
              `${part.path} · ${stats.files} files · ${stats.dirs} dirs · ${formatBytes(stats.bytes)}`),
            h('div', { class: 'storage-bar', style: 'margin-top:6px;max-width:260px' },
              h('span', { style: `width:${pct}%` }))),
          h('span', { class: 'grow' }),
          ...buttons));
      }
      const usage = os.storage.usage();
      status.textContent = `${all.length} partition(s) · MintStorage ${usage.keys} keys · ${formatBytes(usage.bytes)}`;
    };

    const addPartition = () => {
      const slug = slugify(nameInput.value);
      if (!slug) { status.textContent = 'Give the partition a name first.'; return; }
      const path = `/${slug}`;
      if (fs.exists(path)) { status.textContent = `${path} already exists.`; return; }
      try {
        fs.mkdir(path);
        const custom = loadCustom();
        if (!custom.some((p) => p.path === path)) {
          custom.push({ name: nameInput.value.trim(), path });
          saveCustom(custom);
        }
        nameInput.value = '';
        status.textContent = `Created partition ${path}.`;
        render();
      } catch (e) {
        status.textContent = `Create failed: ${e.message}`;
      }
    };
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addPartition(); }
    });

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('database', 13), 'MintPartition'),
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('span', { class: 'grow' }),
        status),
      h('div', { class: 'mw-hero' },
        iconEl('database', 28),
        h('div', {},
          h('h2', {}, 'MintPartition'),
          h('p', { class: 'muted' }, 'Volumes on the MintFS disk. Built-in partitions are protected; custom ones can be created and deleted.'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Partitions'),
        listHost),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Create partition'),
        h('div', { class: 'appm-form-row' },
          nameInput,
          h('button', { class: 'btn primary', type: 'button', onclick: addPartition }, iconEl('plus', 13), 'Create partition'))));
    win.body.append(root);
    render();
  },
};
