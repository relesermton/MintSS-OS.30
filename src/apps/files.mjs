/* MintSS OS 3.0 · Mint Files */

import {
  h, iconEl, basename, dirname, extname, formatBytes,
  promptDialog, confirmDialog, contextMenu,
} from '../os/ui.mjs';
import { isArchiveFile } from '../os/archive.mjs';

const PLACES = [
  { label: 'Home', path: '/Home', icon: 'home' },
  { label: 'Documents', path: '/Home/Documents', icon: 'folder' },
  { label: 'Pictures', path: '/Home/Pictures', icon: 'image' },
  { label: 'Music', path: '/Home/Music', icon: 'music' },
  { label: 'Downloads', path: '/Home/Downloads', icon: 'download' },
  { label: 'Projects', path: '/Home/Projects', icon: 'code' },
  { label: 'System', path: '/System', icon: 'shield' },
];

const MEDIA_EXTS = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'avif', 'bmp', 'ico', 'mp4', 'webm', 'mov', 'm4v', 'mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'opus'];

function visualFor(item) {
  if (item.type === 'dir') return { icon: 'folder', color: '#fbbf24' };
  const ext = extname(item.name);
  if (['md', 'txt', 'log'].includes(ext)) return { icon: 'file-text', color: '#38bdf8' };
  if (['js', 'mjs', 'ts', 'json', 'html', 'css', 'py', 'sh'].includes(ext)) return { icon: 'code', color: '#34d399' };
  if (['zip', 'rar', 'tar', 'tgz', 'gz', '7z'].includes(ext)) return { icon: 'cube', color: '#f59e0b' };
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'avif', 'bmp', 'ico'].includes(ext)) return { icon: 'image', color: '#fb7185' };
  if (['mp4', 'webm', 'mov', 'm4v'].includes(ext)) return { icon: 'play', color: '#a78bfa' };
  if (['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'opus'].includes(ext)) return { icon: 'music', color: '#c084fc' };
  return { icon: 'file', color: '#94a3b8' };
}

function byteLength(text = '') { return new TextEncoder().encode(text).length; }

export default {
  id: 'files',
  name: 'Files',
  icon: 'folder',
  color: '#fbbf24',
  description: 'Browse the MintSS virtual disk',
  singleton: false,
  width: 880,
  height: 570,
  minWidth: 520,
  minHeight: 340,

  mount(win, os, options = {}) {
    const fs = os.fs;
    let cwd = options.path && fs.isDir(options.path) ? fs.normalize(options.path) : '/Home';
    let history = [cwd];
    let hIndex = 0;
    let selected = null;
    const thumbCache = new Map();
    let view = 'grid';
    let query = '';

    const backBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back', title: 'Back' }, iconEl('arrow-left', 15));
    const fwdBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Forward', title: 'Forward' }, iconEl('arrow-right', 15));
    const upBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Up one folder', title: 'Up' }, iconEl('arrow-up', 15));
    const searchInput = h('input', { type: 'search', placeholder: 'Search files', 'aria-label': 'Search files', spellcheck: 'false' });
    const gridBtn = h('button', { class: 'active', type: 'button', 'aria-label': 'Grid view', title: 'Grid view' }, iconEl('grid', 14));
    const listBtn = h('button', { type: 'button', 'aria-label': 'List view', title: 'List view' }, iconEl('list', 14));
    const pathbar = h('div', { class: 'files-pathbar' });
    const side = h('aside', { class: 'files-side' });
    const grid = h('div', { class: 'files-grid' });
    const empty = h('div', { class: 'files-empty hidden' });
    const main = h('div', { class: 'files-main' }, pathbar, grid, empty);
    const statusLeft = h('span', {});
    const statusRight = h('span', {});

    const toolbar = h('div', { class: 'app-toolbar' },
      backBtn, fwdBtn, upBtn,
      h('span', { class: 'toolbar-sep' }),
      h('div', { class: 'files-search' }, iconEl('search', 13), searchInput),
      h('div', { class: 'segmented view-toggle' }, gridBtn, listBtn),
      h('span', { class: 'grow' }),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Import from computer', title: 'Import from your computer' }, iconEl('external', 15)),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Download to computer', title: 'Download to your computer' }, iconEl('download', 15)),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'New folder', title: 'New folder' }, iconEl('folder', 15)),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'New file', title: 'New file' }, iconEl('plus', 15))
    );

    const fileInput = h('input', { class: 'hidden', type: 'file', multiple: true, 'aria-label': 'Import files from your computer' });
    const root = h('div', { class: 'app files-app' },
      toolbar,
      fileInput,
      h('div', { class: 'files-body' }, side, main),
      h('div', { class: 'app-statusbar' }, statusLeft, statusRight, h('span', { class: 'grow' }), h('span', {}, 'MintFS'))
    );
    win.body.append(root);

    const join = (base, name) => fs.normalize(`${base === '/' ? '' : base}/${name}`);

    const navigate = (path, { push = true } = {}) => {
      const clean = fs.normalize(path);
      if (!fs.isDir(clean)) return;
      cwd = clean;
      selected = null;
      query = '';
      searchInput.value = '';
      if (push) {
        history = history.slice(0, hIndex + 1);
        history.push(cwd);
        hIndex = history.length - 1;
      }
      render();
    };

    const openItem = (item) => {
      const path = join(cwd, item.name);
      if (item.type === 'dir') navigate(path);
      else os.openFile(path);
    };

    const renderSide = () => {
      side.replaceChildren();
      side.append(h('div', { class: 'side-label' }, 'Places'));
      for (const place of PLACES) {
        side.append(h('button', {
          class: `side-item${cwd === place.path ? ' active' : ''}`, type: 'button',
          onclick: () => navigate(place.path),
        }, iconEl(place.icon, 14), place.label));
      }
      const usage = fs.usage();
      const stored = fs.storageBytes();
      const pct = Math.max(1, Math.min(100, (stored / (5 * 1024 * 1024)) * 100));
      side.append(
        h('div', { class: 'side-label' }, 'Storage'),
        h('div', { class: 'storage-card' },
          h('div', { class: 'storage-head' }, h('span', {}, 'Local disk'), h('b', {}, formatBytes(stored))),
          h('div', { class: 'storage-bar' }, h('span', { style: `width:${pct}%` })),
          h('div', { class: 'storage-sub' }, `${usage.files} files · ${usage.dirs} folders`),
          h('div', { class: 'storage-sub' }, 'Saved in your browser')
        )
      );
    };

    const renderPath = () => {
      pathbar.replaceChildren();
      const crumbs = [{ name: 'MintSS', path: '/' }];
      let acc = '';
      for (const part of cwd === '/' ? [] : cwd.slice(1).split('/')) {
        acc += `/${part}`;
        crumbs.push({ name: part, path: acc });
      }
      crumbs.forEach((crumb, i) => {
        if (i) pathbar.append(h('span', { class: 'crumb-sep' }, '›'));
        pathbar.append(h('button', {
          class: `crumb${crumb.path === cwd ? ' current' : ''}`, type: 'button',
          onclick: () => navigate(crumb.path, { push: crumb.path !== cwd }),
        }, crumb.name));
      });
    };

    const uniqueCopyName = (item) => {
      const ext = item.type === 'file' ? extname(item.name) : '';
      const base = ext ? item.name.slice(0, -(ext.length + 1)) : item.name;
      let n = 1;
      let name = `${base} copy${ext ? `.${ext}` : ''}`;
      while (fs.exists(join(cwd, name))) { n++; name = `${base} copy ${n}${ext ? `.${ext}` : ''}`; }
      return name;
    };

    const renameItem = async (item) => {
      const name = await promptDialog({
        title: 'Rename',
        message: item.name,
        value: item.name,
        confirmLabel: 'Rename',
      });
      if (!name || name === item.name) return;
      try {
        fs.rename(join(cwd, item.name), name);
        selected = null;
        render();
        os.notify({ title: 'Renamed', message: name, icon: 'file-text', timeout: 2400 });
      } catch (err) {
        os.notify({ title: 'Could not rename', message: err.message, icon: 'alert' });
      }
    };

    const deleteItem = async (item) => {
      const ok = await confirmDialog({
        title: `Delete “${item.name}”?`,
        message: item.type === 'dir' ? 'The folder will move to Trash Can. You can restore it from there.' : 'This file will move to Trash Can. You can restore it from there.',
        confirmLabel: 'Delete',
        danger: true,
      });
      if (!ok) return;
      try {
        if (!os.moveToTrash(join(cwd, item.name))) throw new Error('Could not move to Trash');
        selected = null;
        render();
        os.notify({ title: 'Moved to Trash', message: item.name, icon: 'trash', timeout: 2400 });
      } catch (err) {
        os.notify({ title: 'Could not delete', message: err.message, icon: 'alert' });
      }
    };

    const duplicateItem = (item) => {
      try {
        const target = join(cwd, uniqueCopyName(item));
        fs.copy(join(cwd, item.name), target);
        render();
        os.notify({ title: 'Duplicated', message: basename(target), icon: 'copy', timeout: 2400 });
      } catch (err) {
        os.notify({ title: 'Could not duplicate', message: err.message, icon: 'alert' });
      }
    };

    const downloadItem = (item) => {
      if (item.type !== 'file') return;
      try {
        os.fileApi.downloadFile(join(cwd, item.name));
      } catch (err) {
        os.notify({ title: 'Could not download', message: err.message, icon: 'alert' });
      }
    };

    const itemMenu = (item, e) => {
      const path = join(cwd, item.name);
      contextMenu([
        { label: 'Open', icon: item.type === 'dir' ? 'folder-open' : 'file-text', action: () => openItem(item) },
        item.type === 'file' ? { label: item.name.toLowerCase().endsWith('.appz') ? 'Run .appz (no install)' : item.name.toLowerCase().endsWith('.appm') ? 'Install & open .appm' : isArchiveFile(item.name) ? 'Open in Archive Viewer' : ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'avif', 'bmp', 'ico'].includes(extname(item.name).toLowerCase()) ? 'Open in Photos' : MEDIA_EXTS.includes(extname(item.name).toLowerCase()) ? 'Open in MintMedia' : 'Open in MintPad', icon: item.name.toLowerCase().endsWith('.appz') ? 'play' : item.name.toLowerCase().endsWith('.appm') ? 'sparkles' : isArchiveFile(item.name) ? 'cube' : MEDIA_EXTS.includes(extname(item.name).toLowerCase()) ? 'image' : 'file-text', action: () => os.openFile(path) } : null,
        item.type === 'file' ? { label: 'Download', icon: 'download', action: () => downloadItem(item) } : null,
        { label: 'Copy', icon: 'copy', action: () => { os.copyToClipboard(path, 'copy'); os.notify({ title: 'Copied', message: path, icon: 'copy', timeout: 2000 }); } },
        { label: 'Cut', icon: 'file', action: () => { os.copyToClipboard(path, 'cut'); os.notify({ title: 'Cut', message: path, icon: 'file', timeout: 2000 }); } },
        os.fileClipboard ? {
          label: `Paste (${os.fileClipboard.mode})`, icon: 'copy',
          action: () => {
            try {
              const dest = os.pasteFromClipboard(item.type === 'dir' ? path : cwd);
              if (dest) { render(); os.notify({ title: 'Pasted', message: dest, icon: 'copy', timeout: 2400 }); }
            } catch (err) { os.notify({ title: 'Could not paste', message: err.message, icon: 'alert' }); }
          },
        } : null,
        { separator: true },
        { label: 'Rename', icon: 'file-text', action: () => renameItem(item) },
        { label: 'Duplicate', icon: 'copy', action: () => duplicateItem(item) },
        { separator: true },
        { label: 'Delete', icon: 'trash', danger: true, action: () => deleteItem(item) },
      ], { x: e.clientX, y: e.clientY });
    };

    const newFolder = async () => {
      const name = await promptDialog({ title: 'New folder', message: `Create a folder in ${cwd}`, value: 'New Folder', confirmLabel: 'Create' });
      if (!name) return;
      try {
        fs.mkdir(join(cwd, name));
        render();
        os.notify({ title: 'Folder created', message: name, icon: 'folder', timeout: 2400 });
      } catch (err) {
        os.notify({ title: 'Could not create folder', message: err.message, icon: 'alert' });
      }
    };

    const newFile = async () => {
      const name = await promptDialog({ title: 'New file', message: `Create a file in ${cwd}`, value: 'untitled.txt', confirmLabel: 'Create' });
      if (!name) return;
      try {
        const path = fs.write(join(cwd, name), '');
        render();
        os.openFile(path);
      } catch (err) {
        os.notify({ title: 'Could not create file', message: err.message, icon: 'alert' });
      }
    };

    const render = () => {
      if (!fs.isDir(cwd)) cwd = '/Home';
      const items = fs.list(cwd).filter((item) => !query || item.name.toLowerCase().includes(query.toLowerCase()));
      renderPath();
      renderSide();
      grid.className = `files-grid${view === 'list' ? ' list' : ''}`;
      grid.replaceChildren();
      let total = 0;
      for (const item of items) {
        if (item.type === 'file') total += byteLength(item.content || '');
        const { icon, color } = visualFor(item);
        const meta = item.type === 'dir' ? 'Folder' : formatBytes(byteLength(item.content || ''));
        let iconContent = iconEl(icon, 25);
        if (item.type === 'file' && ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'svg'].includes(extname(item.name).toLowerCase())) {
          try {
            const thumbPath = join(cwd, item.name);
            let thumbUrl = thumbCache.get(thumbPath);
            if (!thumbUrl) {
              thumbUrl = os.media.urlFor(thumbPath);
              thumbCache.set(thumbPath, thumbUrl);
            }
            iconContent = h('img', { class: 'ft-thumb', src: thumbUrl, alt: '' });
          } catch (e) { /* keep the generic icon */ }
        }
        const tile = h('button', {
          class: `file-tile${selected === item.name ? ' selected' : ''}`,
          type: 'button',
          title: item.name,
          style: `--file-color:${color}`,
          onclick: () => {
            selected = item.name;
            grid.querySelectorAll('.file-tile').forEach((t) => t.classList.toggle('selected', t.dataset.name === selected));
          },
          ondblclick: () => openItem(item),
          oncontextmenu: (e) => {
            e.preventDefault();
            selected = item.name;
            grid.querySelectorAll('.file-tile').forEach((t) => t.classList.toggle('selected', t.dataset.name === selected));
            itemMenu(item, e);
          },
        },
        h('span', { class: 'ft-icon' }, iconContent),
        h('span', { class: 'file-name' }, item.name),
        h('span', { class: 'file-meta' }, meta)
        );
        tile.dataset.name = item.name;
        grid.append(tile);
      }

      const isEmpty = items.length === 0;
      empty.classList.toggle('hidden', !isEmpty);
      grid.classList.toggle('hidden', isEmpty);
      empty.replaceChildren(
        iconEl(query ? 'search' : 'folder-open', 40),
        h('strong', {}, query ? 'No matches' : 'This folder is empty'),
        h('span', {}, query ? `Nothing here matches “${query}”.` : 'Create a file or folder to get started.')
      );

      statusLeft.textContent = `${items.length} item${items.length === 1 ? '' : 's'} · ${formatBytes(total)}`;
      statusRight.textContent = cwd;
      backBtn.style.opacity = hIndex <= 0 ? '.35' : '';
      fwdBtn.style.opacity = hIndex >= history.length - 1 ? '.35' : '';
      upBtn.style.opacity = cwd === '/' ? '.35' : '';
      backBtn.disabled = hIndex <= 0;
      fwdBtn.disabled = hIndex >= history.length - 1;
      upBtn.disabled = cwd === '/';
      gridBtn.classList.toggle('active', view === 'grid');
      listBtn.classList.toggle('active', view === 'list');
    };

    backBtn.addEventListener('click', () => {
      if (hIndex <= 0) return;
      hIndex--;
      cwd = history[hIndex];
      selected = null;
      render();
    });
    fwdBtn.addEventListener('click', () => {
      if (hIndex >= history.length - 1) return;
      hIndex++;
      cwd = history[hIndex];
      selected = null;
      render();
    });
    upBtn.addEventListener('click', () => navigate(dirname(cwd)));
    gridBtn.addEventListener('click', () => { view = 'grid'; render(); });
    listBtn.addEventListener('click', () => { view = 'list'; render(); });
    searchInput.addEventListener('input', () => { query = searchInput.value; render(); });
    toolbar.querySelector('[aria-label="New folder"]').addEventListener('click', newFolder);
    toolbar.querySelector('[aria-label="New file"]').addEventListener('click', newFile);

    const importFromComputer = async (fileList) => {
      const files = [...(fileList || [])];
      if (!files.length) return;
      try {
        const results = await os.fileApi.importFiles(files, cwd);
        os.notify({
          title: 'Imported',
          message: `${results.length} file${results.length === 1 ? '' : 's'} → ${cwd}`,
          icon: 'download', timeout: 2800,
        });
        render();
      } catch (err) {
        os.notify({ title: 'Import failed', message: err.message, icon: 'alert' });
      }
    };
    toolbar.querySelector('[aria-label="Import from computer"]').addEventListener('click', () => fileInput.click());
    toolbar.querySelector('[aria-label="Download to computer"]').addEventListener('click', () => {
      if (!selected) {
        os.notify({ title: 'Select a file first', message: 'Click a file, then Download.', icon: 'download', timeout: 2400 });
        return;
      }
      try {
        os.fileApi.downloadFile(join(cwd, selected));
      } catch (err) {
        os.notify({ title: 'Could not download', message: err.message, icon: 'alert' });
      }
    });
    fileInput.addEventListener('change', () => {
      importFromComputer(fileInput.files);
      fileInput.value = '';
    });
    root.addEventListener('dragover', (e) => { e.preventDefault(); root.classList.add('drag-over'); });
    root.addEventListener('dragleave', () => root.classList.remove('drag-over'));
    root.addEventListener('drop', (e) => {
      e.preventDefault();
      root.classList.remove('drag-over');
      if (e.dataTransfer) importFromComputer(e.dataTransfer.files);
    });

    grid.addEventListener('keydown', (e) => {
      let item = null;
      try {
        if (selected) item = { ...fs.stat(join(cwd, selected)), name: selected };
      } catch {
        selected = null;
        render();
        return;
      }
      if (!item) return;
      if (e.key === 'Delete') { e.preventDefault(); deleteItem(item); }
      else if (e.key === 'F2') { e.preventDefault(); renameItem(item); }
      else if (e.key === 'Enter') { e.preventDefault(); openItem(item); }
      else if (e.key === 'Backspace') { e.preventDefault(); navigate(dirname(cwd)); }
    });

    grid.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.file-tile')) return;
      e.preventDefault();
      contextMenu([
        { label: 'New folder', icon: 'folder', action: newFolder },
        { label: 'New file', icon: 'plus', action: newFile },
        os.fileClipboard ? {
          label: `Paste (${os.fileClipboard.mode})`, icon: 'copy',
          action: () => {
            try {
              const dest = os.pasteFromClipboard(cwd);
              if (dest) { render(); os.notify({ title: 'Pasted', message: dest, icon: 'copy', timeout: 2400 }); }
            } catch (err) { os.notify({ title: 'Could not paste', message: err.message, icon: 'alert' }); }
          },
        } : null,
        { label: 'Import from computer', icon: 'external', action: () => fileInput.click() },
        { label: 'Trash Can', icon: 'trash', action: () => os.openApp('trash') },
        { separator: true },
        { label: 'Open terminal here', icon: 'terminal', action: () => os.openApp('terminal', { cwd }) },
        { label: 'Refresh', icon: 'refresh', action: render },
      ], { x: e.clientX, y: e.clientY });
    });

    const unsub = fs.onChange(() => { if (win.el.isConnected) render(); });
    win.el.addEventListener('mintss-close', unsub);

    render();
  },
};
