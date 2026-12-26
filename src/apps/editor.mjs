/* MintSS OS 3.0 · MintPad */

import { h, iconEl, basename, dirname, formatBytes, confirmDialog } from '../os/ui.mjs';

export default {
  id: 'editor',
  name: 'MintPad',
  icon: 'file-text',
  color: '#38bdf8',
  description: 'A calm little text editor',
  singleton: false,
  width: 720,
  height: 540,
  minWidth: 400,
  minHeight: 300,

  mount(win, os, options = {}) {
    const fs = os.fs;
    let path = null;
    let dirty = false;
    let wrap = !!os.settings.get('editorWrap');

    const gutter = h('div', { class: 'ed-gutter', 'aria-hidden': 'true' }, '1');
    const ta = h('textarea', {
      class: 'ed-text', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off',
      'aria-label': 'Text editor', wrap: wrap ? 'soft' : 'off',
    });
    const pathLabel = h('span', { class: 'file-path' }, 'Untitled');
    const dirtyDot = h('span', { class: 'dirty-dot', 'aria-label': 'Unsaved changes' }, '●');
    const toolbar = h('div', { class: 'app-toolbar ed-toolbar' });
    const posEl = h('span', {}, 'Ln 1, Col 1');
    const wordsEl = h('span', {}, '0 words');
    const charsEl = h('span', {}, '0 chars');
    const wrapEl = h('span', {}, wrap ? 'Wrap on' : 'Wrap off');

    const wrapBtn = h('button', {
      class: `icon-btn${wrap ? ' tool-active' : ''}`, type: 'button', title: 'Toggle word wrap', 'aria-label': 'Toggle word wrap',
      onclick: () => {
        wrap = !wrap;
        ta.wrap = wrap ? 'soft' : 'off';
        gutter.style.display = wrap ? 'none' : '';
        wrapBtn.classList.toggle('tool-active', wrap);
        wrapEl.textContent = wrap ? 'Wrap on' : 'Wrap off';
        os.settings.update('editorWrap', wrap);
      },
    }, iconEl('list', 15));

    const refreshGutter = () => {
      const count = ta.value.split('\n').length;
      let out = '';
      for (let i = 1; i <= count; i++) out += `${i}\n`;
      gutter.textContent = out;
      gutter.scrollTop = ta.scrollTop;
    };

    const refreshStatus = () => {
      const pos = ta.selectionStart;
      const before = ta.value.slice(0, pos);
      const lines = before.split('\n');
      posEl.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
      const words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
      wordsEl.textContent = `${words} word${words === 1 ? '' : 's'}`;
      charsEl.textContent = `${ta.value.length} chars`;
    };

    const setTitle = () => {
      const name = path ? basename(path) : 'Untitled';
      win.setTitle(`${name}${dirty ? ' •' : ''} — MintPad`);
      pathLabel.textContent = path ? path.replace(/^\/Home/, '~') : 'Untitled';
      toolbar.classList.toggle('dirty', dirty);
    };

    const setContent = (text) => {
      ta.value = text;
      ta.scrollTop = 0;
      gutter.scrollTop = 0;
      refreshGutter();
      refreshStatus();
    };

    const load = (p) => {
      const content = fs.read(p);
      path = fs.normalize(p);
      setContent(content);
      dirty = false;
      setTitle();
    };

    const canDiscard = async () => {
      if (!dirty) return true;
      return confirmDialog({
        title: 'Discard changes?',
        message: 'This note has unsaved changes. They will be lost if you continue.',
        confirmLabel: 'Discard',
        danger: true,
      });
    };

    const newDoc = async () => {
      if (!(await canDiscard())) return;
      path = null;
      dirty = false;
      setContent('');
      setTitle();
      ta.focus();
    };

    const openPicker = async () => {
      if (!(await canDiscard())) return;
      const picked = await pickPath({
        fs,
        mode: 'open',
        start: path ? dirname(path) : '/Home/Documents',
        name: path ? basename(path) : '',
      });
      if (!picked) return;
      try { load(picked); }
      catch (err) { os.notify({ title: 'Could not open file', message: err.message, icon: 'alert' }); }
    };

    const save = async (as = false) => {
      let target = path;
      if (!target || as) {
        target = await pickPath({
          fs,
          mode: 'save',
          start: path ? dirname(path) : '/Home/Documents',
          name: path ? basename(path) : 'untitled.txt',
        });
      }
      if (!target) return;
      try {
        fs.write(target, ta.value);
        path = fs.normalize(target);
        dirty = false;
        setTitle();
        os.notify({ title: 'Saved', message: path.replace(/^\/Home/, '~'), icon: 'save', timeout: 2600 });
      } catch (err) {
        os.notify({ title: 'Could not save', message: err.message, icon: 'alert' });
      }
    };

    toolbar.append(
      h('button', { class: 'btn', type: 'button', onclick: newDoc }, iconEl('plus', 13), 'New'),
      h('button', { class: 'btn', type: 'button', onclick: openPicker }, iconEl('folder-open', 13), 'Open'),
      h('button', { class: 'btn', type: 'button', onclick: () => save(false) }, iconEl('save', 13), 'Save'),
      h('button', { class: 'icon-btn', type: 'button', title: 'Save as…', 'aria-label': 'Save as', onclick: () => save(true) }, iconEl('copy', 14)),
      h('span', { class: 'toolbar-sep' }),
      pathLabel,
      dirtyDot,
      h('span', { class: 'grow' }),
      wrapBtn
    );

    const root = h('div', { class: 'app editor-app' },
      toolbar,
      h('div', { class: 'ed-body' }, gutter, ta),
      h('div', { class: 'app-statusbar' },
        posEl, wordsEl, charsEl,
        h('span', { class: 'grow' }),
        wrapEl,
        h('span', {}, 'UTF-8'),
        h('span', {}, 'Plain text')
      )
    );
    win.body.append(root);

    ta.addEventListener('input', () => {
      dirty = true;
      setTitle();
      refreshGutter();
      refreshStatus();
    });
    ta.addEventListener('scroll', () => { gutter.scrollTop = ta.scrollTop; });
    ta.addEventListener('keyup', refreshStatus);
    ta.addEventListener('click', refreshStatus);
    ta.addEventListener('select', refreshStatus);
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = ta.selectionStart;
        ta.setRangeText('  ', start, ta.selectionEnd, 'end');
        dirty = true;
        setTitle();
        refreshGutter();
        refreshStatus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save(e.shiftKey);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        openPicker();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        newDoc();
      }
    });

    win.onBeforeClose(async () => {
      if (!dirty) return true;
      return confirmDialog({
        title: 'Close without saving?',
        message: 'This note has unsaved changes. Close it anyway?',
        confirmLabel: 'Close',
        danger: true,
      });
    });

    if (options.path) {
      try { load(options.path); }
      catch (err) {
        os.notify({ title: 'Could not open file', message: err.message, icon: 'alert' });
        setTitle();
      }
    } else {
      setTitle();
    }
    ta.focus();
  },
};

/* ── A small file picker dialog ─────────────────────────── */
function pickPath({ fs, mode = 'open', start = '/Home', name = '' }) {
  return new Promise((resolve) => {
    let cwd = fs.isDir(start) ? fs.normalize(start) : '/Home';
    let selected = null;

    const pathEl = h('div', { class: 'fp-path' });
    const listEl = h('div', { class: 'fp-list' });
    const nameInput = h('input', { class: 'field', value: name, placeholder: 'file name', spellcheck: 'false' });
    const confirmBtn = h('button', { class: 'btn btn-primary', type: 'button' }, mode === 'open' ? 'Open' : 'Save');
    const cancelBtn = h('button', { class: 'btn', type: 'button' }, 'Cancel');

    const overlay = h('div', { class: 'dialog-backdrop' },
      h('div', { class: 'dialog file-picker', role: 'dialog', 'aria-modal': 'true', 'aria-label': mode === 'open' ? 'Open a file' : 'Save as' },
        h('h3', {}, mode === 'open' ? 'Open a file' : 'Save as'),
        h('div', { class: 'fp-head' },
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Up', onclick: () => go(dirname(cwd)) }, iconEl('arrow-up', 14)),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Home', onclick: () => go('/Home') }, iconEl('home', 14)),
          pathEl
        ),
        listEl,
        h('div', { class: 'fp-foot' }, h('span', { class: 'muted', style: 'font-size:10px' }, 'Name'), nameInput),
        h('div', { class: 'fp-actions' }, cancelBtn, confirmBtn)
      )
    );

    const finish = (value) => {
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      resolve(value);
    };

    const go = (p) => {
      try {
        const clean = fs.normalize(p);
        if (!fs.isDir(clean)) return;
        cwd = clean;
        selected = null;
        render();
      } catch { /* ignore */ }
    };

    const confirm = () => {
      let value = nameInput.value.trim();
      if (mode === 'open' && selected) value = selected;
      if (!value) return;
      const target = fs.normalize(value, cwd);
      if (fs.isDir(target)) { go(target); return; }
      finish(target);
    };

    const render = () => {
      pathEl.textContent = cwd === '/Home' ? '~' : cwd.replace(/^\/Home/, '~');
      let items = [];
      try { items = fs.list(cwd); } catch { items = []; }
      listEl.replaceChildren();
      if (cwd !== '/') {
        listEl.append(h('button', {
          class: 'fp-item', type: 'button', ondblclick: () => go(dirname(cwd)), onclick: () => { selected = null; },
        }, iconEl('folder-open', 14), h('span', {}, '..'), h('span', { class: 'fp-meta' }, 'Up')));
      }
      if (!items.length && cwd === '/') {
        listEl.append(h('div', { class: 'fp-empty' }, 'This folder is empty.'));
      }
      for (const item of items) {
        const row = h('button', {
          class: `fp-item${selected === item.name ? ' selected' : ''}`, type: 'button',
          onclick: () => {
            if (item.type === 'dir') { selected = null; go(`${cwd === '/' ? '' : cwd}/${item.name}`); }
            else { selected = item.name; nameInput.value = item.name; render(); }
          },
          ondblclick: () => {
            if (item.type === 'dir') go(`${cwd === '/' ? '' : cwd}/${item.name}`);
            else { selected = item.name; nameInput.value = item.name; confirm(); }
          },
        },
        iconEl(item.type === 'dir' ? 'folder' : fileIcon(item.name), 14),
        h('span', {}, item.name),
        h('span', { class: 'fp-meta' }, item.type === 'dir' ? 'Folder' : formatBytes(new TextEncoder().encode(item.content || '').length))
        );
        listEl.append(row);
      }
      if (mode === 'open') {
        nameInput.value = selected || '';
        confirmBtn.disabled = !nameInput.value.trim();
      }
      requestAnimationFrame(() => listEl.querySelector('.fp-item.selected')?.scrollIntoView({ block: 'nearest' }));
    };

    nameInput.addEventListener('input', () => { if (mode === 'open') selected = null; confirmBtn.disabled = !nameInput.value.trim(); });
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); confirm(); } });
    confirmBtn.addEventListener('click', confirm);
    cancelBtn.addEventListener('click', () => finish(null));
    overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) finish(null); });

    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(null); }
    };
    document.addEventListener('keydown', onKey, true);
    document.body.append(overlay);
    render();
    requestAnimationFrame(() => (mode === 'save' ? nameInput.focus() : listEl.querySelector('.fp-item')?.focus()));
  });
}

function fileIcon(name) {
  const ext = name.split('.').pop().toLowerCase();
  if (['md', 'txt', 'log'].includes(ext)) return 'file-text';
  if (['js', 'mjs', 'ts', 'json', 'html', 'css', 'py'].includes(ext)) return 'code';
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(ext)) return 'image';
  if (['mp3', 'wav', 'ogg'].includes(ext)) return 'music';
  return 'file';
}
