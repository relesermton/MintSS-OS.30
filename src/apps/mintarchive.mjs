/* MintSS OS 3.0 · Archive Viewer (zip / tar / tar.gz / rar / gz) */
import { h, iconEl, formatBytes } from '../os/ui.mjs';
import { isArchiveFile } from '../os/archive.mjs';

export default {
  id: 'mintarchive',
  name: 'Archive Viewer',
  icon: 'cube',
  color: '#f59e0b',
  description: 'See inside ZIP, TAR, TAR.GZ, RAR and GZ archives',
  singleton: false,
  width: 780,
  height: 560,
  minWidth: 480,
  minHeight: 360,

  mount(win, os, options = {}) {
    let current = options.path && isArchiveFile(options.path) ? os.fs.normalize(options.path) : null;
    const titleEl = h('span', { class: 'media-title' }, '');
    const pathEl = h('span', { class: 'muted media-path' }, '');
    const statusEl = h('span', { class: 'muted' }, '');
    const body = h('div', { class: 'archive-body' });

    const setStatus = (text) => { statusEl.textContent = text; };

    const extractAndOpen = async (entryName) => {
      try {
        setStatus(`Extracting ${entryName}…`);
        const destDir = os.archive.defaultDestDir(current);
        const dest = await os.archive.extractEntry(current, entryName, destDir);
        setStatus(`Extracted to ${dest}`);
        os.openFile(dest);
      } catch (e) {
        setStatus(e.message);
        os.notify({ title: 'Could not extract', message: e.message, icon: 'alert' });
      }
    };

    const extractAll = async () => {
      try {
        setStatus('Extracting all…');
        const destDir = os.archive.defaultDestDir(current);
        const written = await os.archive.extractAll(current, destDir);
        setStatus(`Extracted ${written.length} file(s) to ${destDir}`);
        os.notify({ title: 'Extraction complete', message: `${written.length} file(s) → ${destDir}`, icon: 'cube' });
      } catch (e) {
        setStatus(e.message);
        os.notify({ title: 'Could not extract', message: e.message, icon: 'alert' });
      }
    };

    const renderArchive = async () => {
      titleEl.textContent = current.split('/').pop();
      pathEl.textContent = current;
      body.replaceChildren(h('div', { class: 'empty-state small' },
        iconEl('refresh', 26), h('strong', {}, 'Reading archive…')));
      let entries;
      try {
        entries = await os.archive.list(current);
      } catch (e) {
        body.replaceChildren(h('div', { class: 'empty-state' },
          iconEl('alert', 36),
          h('strong', {}, 'Could not read this archive'),
          h('span', {}, e.message)));
        setStatus('');
        return;
      }
      body.replaceChildren();
      const isRar = /\.rar$/i.test(current);
      body.append(h('div', { class: 'archive-table' },
        h('div', { class: 'archive-row archive-row-head' },
          h('span', {}, 'Name'), h('span', {}, 'Size'), h('span', {}, 'Action'))));
      const table = body.querySelector('.archive-table');
      for (const entry of entries) {
        const isDir = entry.type === 'dir';
        const action = isDir
          ? h('span', { class: 'muted' }, 'Folder')
          : entry.unextractable
            ? h('span', { class: 'pill', title: 'RAR extraction is not supported in the browser' }, 'listing only')
            : h('button', {
              class: 'btn small', type: 'button',
              onclick: () => extractAndOpen(entry.name),
            }, iconEl('external', 12), 'Extract & open');
        table.append(h('div', { class: 'archive-row' },
          h('span', { class: 'archive-name' },
            iconEl(isDir ? 'folder' : 'file', 14),
            h('span', { title: entry.name }, entry.name)),
          h('span', { class: 'muted' }, isDir ? '—' : formatBytes(entry.size)),
          action));
      }
      if (!entries.length) {
        table.append(h('div', { class: 'empty-state small' },
          h('strong', {}, 'Empty archive'), h('span', {}, 'There is nothing inside.')));
      }
      setStatus(`${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}${isRar ? ' · RAR listing only (extract by converting to ZIP/TAR.GZ)' : ''}`);
    };

    const renderGallery = () => {
      current = null;
      titleEl.textContent = 'Archive list';
      pathEl.textContent = '';
      setStatus('');
      const archives = os.archive.listArchives();
      body.replaceChildren();
      if (!archives.length) {
        body.append(h('div', { class: 'empty-state' },
          iconEl('cube', 40),
          h('strong', {}, 'No archives yet'),
          h('span', {}, 'Import a .zip, .rar or .tar.gz from your computer in Files, then open it here.')));
        return;
      }
      const grid = h('div', { class: 'media-gallery' });
      for (const path of archives) {
        const name = path.split('/').pop();
        grid.append(h('button', {
          class: 'media-gallery-item', type: 'button', title: path,
          onclick: () => { current = path; renderArchive(); },
        },
          h('span', { class: 'media-gallery-icon' }, iconEl('cube', 30)),
          h('span', { class: 'media-gallery-name' }, name),
          h('span', { class: 'muted media-gallery-path' }, path)));
      }
      body.append(grid);
    };

    const listBtn = h('button', {
      class: 'btn', type: 'button', onclick: renderGallery,
    }, iconEl('grid', 13), 'Archives');
    const extractAllBtn = h('button', {
      class: 'btn primary', type: 'button', onclick: extractAll,
    }, iconEl('download', 13), 'Extract all');
    const downloadBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Download archive', title: 'Download archive to your computer',
      onclick: () => {
        if (!current) return;
        try { os.fileApi.downloadFile(current); } catch (e) {
          os.notify({ title: 'Could not download', message: e.message, icon: 'alert' });
        }
      },
    }, iconEl('download', 14));

    const root = h('div', { class: 'app mintarchive-app' },
      h('div', { class: 'app-toolbar' },
        listBtn, extractAllBtn,
        h('span', { class: 'toolbar-sep' }),
        titleEl,
        h('span', { class: 'grow' }),
        pathEl,
        downloadBtn
      ),
      body,
      h('div', { class: 'app-statusbar' }, statusEl, h('span', { class: 'grow' }), h('span', {}, 'MintArchive'))
    );
    win.body.append(root);

    if (current) renderArchive();
    else renderGallery();
  },
};
