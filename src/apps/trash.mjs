/* MintSS OS 3.0 · Trash Can (deleted files land here first) */
import { h, iconEl, formatBytes, confirmDialog } from '../os/ui.mjs';

export default {
  id: 'trash',
  name: 'Trash Can',
  icon: 'trash',
  color: '#fb7185',
  description: 'Restore or permanently delete removed files',
  singleton: true,
  width: 760,
  height: 560,
  minWidth: 480,
  minHeight: 360,

  mount(win, os) {
    const fs = os.fs;
    const listHost = h('div', { class: 'appm-list' });
    const status = h('span', { class: 'muted' }, '');

    const sizeOf = (path, type) => {
      if (type !== 'dir') {
        try { return os.fileApi.fileBytes(path).length; } catch (e) { return 0; }
      }
      let total = 0;
      const walk = (dir) => {
        for (const item of fs.list(dir)) {
          const p = `${dir}/${item.name}`;
          if (item.type === 'dir') walk(p);
          else {
            try { total += os.fileApi.fileBytes(p).length; }
            catch (e) { total += (item.content || '').length; }
          }
        }
      };
      walk(path);
      return total;
    };

    const render = () => {
      listHost.replaceChildren();
      const items = os.trashList();
      status.textContent = `${items.length} item${items.length === 1 ? '' : 's'} in Trash`;
      if (!items.length) {
        listHost.append(h('div', { class: 'empty-state' },
          iconEl('trash', 40),
          h('strong', {}, 'Trash is empty'),
          h('span', {}, 'Deleted files and folders appear here first. Nothing is gone for good until you empty the Trash.')));
        return;
      }
      for (const rec of items) {
        const trashPath = `/Trash/${rec.trashName}`;
        const restoreBtn = h('button', {
          class: 'btn small primary', type: 'button',
          onclick: () => {
            const dest = os.restoreTrashItem(rec.trashName);
            if (dest) {
              status.textContent = `Restored to ${dest}.`;
              os.notify({ title: 'Restored', message: dest, icon: 'check' });
            } else {
              status.textContent = 'Could not restore (missing from Trash).';
              os.notify({ title: 'Restore failed', message: rec.name, icon: 'alert' });
            }
            render();
          },
        }, iconEl('refresh', 12), 'Restore');
        const openBtn = h('button', {
          class: 'btn small', type: 'button',
          onclick: () => os.openFile(trashPath),
        }, iconEl('external', 12), 'Open');
        const deleteBtn = h('button', {
          class: 'btn small danger', type: 'button',
          onclick: async () => {
            const ok = await confirmDialog({
              title: `Delete ${rec.name} forever?`,
              message: 'This cannot be undone.',
              confirmLabel: 'Delete permanently', danger: true,
            });
            if (!ok) return;
            os.deleteTrashForever(rec.trashName);
            status.textContent = `Deleted ${rec.name} permanently.`;
            render();
          },
        }, iconEl('trash', 12), 'Delete');
        listHost.append(h('div', { class: 'appm-row' },
          h('span', { class: 'appm-row-icon', style: '--app-color:#fb7185' },
            iconEl(rec.type === 'dir' ? 'folder' : 'file', 18)),
          h('div', { class: 'appm-row-copy' },
            h('div', { class: 'appm-row-name' }, rec.name),
            h('div', { class: 'muted' },
              `${rec.origPath} · deleted ${new Date(rec.deletedAt).toLocaleString()} · ${formatBytes(sizeOf(trashPath, rec.type))}`)),
          h('span', { class: 'grow' }),
          restoreBtn, openBtn, deleteBtn));
      }
    };

    const emptyTrash = async () => {
      if (!os.trashList().length) { status.textContent = 'Trash is already empty.'; return; }
      const ok = await confirmDialog({
        title: 'Empty Trash?',
        message: 'Everything in Trash will be deleted permanently. This cannot be undone.',
        confirmLabel: 'Empty Trash', danger: true,
      });
      if (!ok) return;
      os.emptyTrash();
      status.textContent = 'Trash emptied.';
      os.notify({ title: 'Trash emptied', message: 'All trashed items deleted permanently.', icon: 'trash' });
      render();
    };

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('trash', 13), 'Trash Can'),
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('button', {
          class: 'btn danger', type: 'button', onclick: emptyTrash,
        }, iconEl('trash', 13), 'Empty Trash'),
        h('span', { class: 'grow' }),
        status),
      h('div', { class: 'mw-hero' },
        iconEl('trash', 28),
        h('div', {},
          h('h2', {}, 'Trash Can'),
          h('p', { class: 'muted' }, 'Deleted files land here first. Restore them, or delete permanently when you are sure.'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Trashed items'),
        listHost));
    win.body.append(root);
    render();
  },
};
