/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · fs.mjs
   A tiny persistent virtual file system backed by localStorage
   ═══════════════════════════════════════════════════════════════ */

import { MintStorage } from './storage.mjs';
import { OS_FILES, osFileStub } from './osfiles.mjs';

export class FSError extends Error {
  constructor(code, message, path = '') {
    super(message || code);
    this.name = 'FSError';
    this.code = code;
    this.path = path;
  }
}

const now = () => Date.now();

function dir(name, children = []) {
  const ts = now();
  return { type: 'dir', name, children, created: ts, modified: ts };
}
function file(name, content = '') {
  const ts = now();
  return { type: 'file', name, content, created: ts, modified: ts };
}

function seedTree() {
  return dir('', [
    dir('Home', [
      dir('Documents', [
        file('Welcome.md', `# Welcome to MintSS 3.0 🌿

A fresh little desktop that lives entirely in your browser.

## Things to try
- Open **Files** and explore this virtual disk.
- Launch **Terminal** and type \`neofetch\` or \`help\`.
- Write something in **MintPad**, then save it here.
- Paint a picture in **MintBrush** and export it as a PNG.
- Play a round of **MintSnake**.
- Make it yours in **Settings**: themes, accent colors, wallpapers.

## Good to know
Everything you create is stored in your browser's localStorage.
Nothing leaves this machine. Factory reset lives in Settings → System.

Have fun,
The MintSS team
`),
        file('todo.txt', `[x] Boot MintSS 3.0
[x] Explore the desktop
[ ] Write a note in MintPad
[ ] Customize the wallpaper
[ ] Beat the high score in MintSnake
[ ] Take a break and enjoy the view
`),
        dir('Notes', [
          file('ideas.md', `# Ideas

- A tiny window manager for the web.
- A terminal that feels friendly.
- Mint, but make it a whole operating system.
`),
        ]),
      ]),
      dir('Pictures', [
        file('about-images.txt', `MintBrush exports PNG files through your browser's download button.\nThis folder is a nice place to keep notes about them.\n`),
      ]),
      dir('Music', [
        file('listen.txt', `Silence is a valid genre.\n`),
      ]),
      dir('Downloads', []),
      file('mint.fw', `MintSS firmware stage
UEFI BIOS · web bridge
No native code is executed.`),
      dir('Projects', [
        file('hello.mjs', `// A tiny MintSS script
export function greet(name = 'world') {
  return \`Hello, \${name}! Welcome to MintSS 3.0.\`;
}

console.log(greet('Minty'));
`),
        file('fib.vm', `; MintVM · Fibonacci
PUSH 0
STORE 0
PUSH 1
STORE 1
PUSH 8
STORE 2
loop:
LOAD 2
JZ done
LOAD 0
PRINT
LOAD 0
LOAD 1
ADD
STORE 3
LOAD 1
STORE 0
LOAD 3
STORE 1
LOAD 2
PUSH 1
SUB
STORE 2
JMP loop
done:
HALT
`),
        file('hello.appm', `{
  "format": "mint-appm",
  "version": 1,
  "id": "hello-appm",
  "name": "Hello .appm",
  "icon": "sparkles",
  "color": "#38bdf8",
  "description": "A tiny .appm application",
  "kind": "note",
  "text": "Hello from a .appm file!\\n\\nDouble-click any .appm file in Files to install and run it.\\nCreate your own in the MintAppm app."
}
`),
        file('snake.appm', `{
  "format": "mint-appm",
  "version": 1,
  "id": "snake-appm",
  "name": "Snake (.appm)",
  "icon": "gamepad",
  "color": "#34d399",
  "description": "Launches MintSnake",
  "kind": "launch",
  "target": "snake"
}
`),
      ]),
    ]),
    dir('System', [
      file('about.txt', `MintSS OS 3.0 "Minty"
Kernel: 3.0.0-mint
Shell: MintShell
Window manager: MintWM
UI: HTML5 · CSS · TypeScript types · ES modules

© MintSS Systems. Made for the love of tiny desktops.
`),
      file('license.txt', `MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files, to deal in the Software
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
`),
      dir('os', OS_FILES.map((name) => file(name, osFileStub(name)))),
    ]),
    dir('Trash', []),
  ]);
}

export class VirtualFS {
  constructor(storage = new MintStorage('mintss3.'), key = 'fs') {
    this.storage = storage;
    this.storageName = key;
    this.storageKey = storage.key(key);
    this.listeners = new Set();
    this.root = this._load();
  }

  _load() {
    try {
      const raw = this.storage.getItem(this.storageName);
      if (raw) {
        const data = JSON.parse(raw);
        const root = data?.root ?? data;
        if (root && root.type === 'dir' && Array.isArray(root.children)) return root;
      }
    } catch (err) {
      console.warn('[MintSS] Could not load file system:', err);
    }
    const seeded = seedTree();
    this.root = seeded;
    this._save();
    return seeded;
  }

  _save() {
    try {
      this.storage.setItem(this.storageName, JSON.stringify({ version: 3, root: this.root }));
    } catch (err) {
      console.warn('[MintSS] Could not save file system:', err);
      throw new FSError('ENOSPC', 'Storage is full. Try deleting some files.');
    }
  }

  _emit(type, path) {
    const detail = { type, path };
    for (const fn of this.listeners) {
      try { fn(detail); } catch (err) { console.error(err); }
    }
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /* ── Paths ─────────────────────────────────────────────── */
  normalize(path = '/', cwd = '/Home') {
    let p = String(path ?? '').trim();
    if (p === '~') p = '/Home';
    else if (p.startsWith('~/')) p = `/Home/${p.slice(2)}`;
    if (!p.startsWith('/')) p = `${cwd.replace(/\/+$/, '')}/${p}`;
    const parts = [];
    for (const seg of p.split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { parts.pop(); continue; }
      parts.push(seg);
    }
    return `/${parts.join('/')}`;
  }

  resolve(path = '/', cwd = '/Home') {
    const clean = this.normalize(path, cwd);
    if (clean === '/') return this.root;
    let node = this.root;
    for (const part of clean.slice(1).split('/')) {
      if (!node || node.type !== 'dir') return null;
      node = node.children.find((c) => c.name === part);
    }
    return node || null;
  }

  parentOf(path, cwd = '/Home') {
    const clean = this.normalize(path, cwd);
    if (clean === '/') return null;
    return this.resolve(clean.slice(0, clean.lastIndexOf('/')) || '/');
  }

  exists(path, cwd = '/Home') { return !!this.resolve(path, cwd); }
  isDir(path, cwd = '/Home') { return this.resolve(path, cwd)?.type === 'dir'; }
  isFile(path, cwd = '/Home') { return this.resolve(path, cwd)?.type === 'file'; }

  stat(path, cwd = '/Home') {
    const node = this.resolve(path, cwd);
    if (!node) throw new FSError('ENOENT', `No such file or directory: ${path}`, path);
    return node;
  }

  /* ── Reads ─────────────────────────────────────────────── */
  list(path = '/', cwd = '/Home') {
    const node = this.stat(path, cwd);
    if (node.type !== 'dir') throw new FSError('ENOTDIR', `Not a directory: ${path}`, path);
    return [...node.children].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
    });
  }

  read(path, cwd = '/Home') {
    const node = this.stat(path, cwd);
    if (node.type === 'dir') throw new FSError('EISDIR', `Is a directory: ${path}`, path);
    return node.content ?? '';
  }

  readJSON(path, cwd = '/Home', fallback = null) {
    try { return JSON.parse(this.read(path, cwd)); } catch { return fallback; }
  }

  /* ── Writes ────────────────────────────────────────────── */
  write(path, content = '', cwd = '/Home') {
    const clean = this.normalize(path, cwd);
    if (clean === '/') throw new FSError('EISDIR', 'Cannot write to the root directory', path);
    const parent = this.parentOf(clean);
    if (!parent) throw new FSError('ENOENT', `No such directory: ${clean.slice(0, clean.lastIndexOf('/')) || '/'}`, path);
    if (parent.type !== 'dir') throw new FSError('ENOTDIR', 'Parent is not a directory', path);
    const name = clean.slice(clean.lastIndexOf('/') + 1);
    let node = parent.children.find((c) => c.name === name);
    if (node?.type === 'dir') throw new FSError('EISDIR', `Is a directory: ${clean}`, path);
    if (node) {
      node.content = String(content);
      node.modified = now();
    } else {
      node = file(name, String(content));
      parent.children.push(node);
    }
    parent.modified = now();
    this._save();
    this._emit('write', clean);
    return clean;
  }

  append(path, content = '', cwd = '/Home') {
    const existing = this.exists(path, cwd) ? this.read(path, cwd) : '';
    return this.write(path, existing + content, cwd);
  }

  touch(path, content = '', cwd = '/Home') {
    if (this.exists(path, cwd)) {
      const node = this.stat(path, cwd);
      if (node.type === 'file') { node.modified = now(); this._save(); this._emit('touch', path); }
      return this.normalize(path, cwd);
    }
    return this.write(path, content, cwd);
  }

  mkdir(path, { recursive = true } = {}, cwd = '/Home') {
    const clean = this.normalize(path, cwd);
    if (clean === '/') return '/';
    const existing = this.resolve(clean);
    if (existing) {
      if (existing.type === 'dir') return clean;
      throw new FSError('EEXIST', `File exists: ${clean}`, path);
    }
    if (!recursive) {
      const parent = this.parentOf(clean);
      if (!parent) throw new FSError('ENOENT', 'Parent directory does not exist', path);
      parent.children.push(dir(clean.slice(clean.lastIndexOf('/') + 1)));
    } else {
      let node = this.root;
      for (const part of clean.slice(1).split('/')) {
        let next = node.children.find((c) => c.name === part);
        if (!next) { next = dir(part); node.children.push(next); }
        if (next.type !== 'dir') throw new FSError('ENOTDIR', `Not a directory: ${part}`, path);
        node = next;
      }
    }
    this._save();
    this._emit('mkdir', clean);
    return clean;
  }

  remove(path, cwd = '/Home') {
    const clean = this.normalize(path, cwd);
    if (clean === '/' || clean === '/Home' || clean === '/System') {
      throw new FSError('EPERM', `Cannot remove ${clean}`, path);
    }
    const parent = this.parentOf(clean);
    if (!parent) throw new FSError('ENOENT', `No such file or directory: ${clean}`, path);
    const name = clean.slice(clean.lastIndexOf('/') + 1);
    const idx = parent.children.findIndex((c) => c.name === name);
    if (idx === -1) throw new FSError('ENOENT', `No such file or directory: ${clean}`, path);
    parent.children.splice(idx, 1);
    parent.modified = now();
    this._save();
    this._emit('remove', clean);
    return true;
  }

  move(oldPath, newPath, cwd = '/Home') {
    const from = this.normalize(oldPath, cwd);
    if (from === '/' || from === '/Home') throw new FSError('EPERM', `Cannot move ${from}`, oldPath);
    const src = this.resolve(from);
    if (!src) throw new FSError('ENOENT', `No such file or directory: ${from}`, oldPath);
    let to = this.normalize(newPath, cwd);
    const destNode = this.resolve(to);
    if (destNode?.type === 'dir') to = `${to === '/' ? '' : to}/${src.name}`;
    if (to === from) return from;
    if (src.type === 'dir' && (to === from || to.startsWith(`${from}/`))) {
      throw new FSError('EINVAL', 'Cannot move a folder inside itself', newPath);
    }
    if (this.exists(to)) throw new FSError('EEXIST', `Already exists: ${to}`, newPath);
    const parent = this.parentOf(to);
    if (!parent || parent.type !== 'dir') throw new FSError('ENOENT', 'Destination folder does not exist', newPath);
    const srcParent = this.parentOf(from);
    const idx = srcParent.children.indexOf(src);
    if (idx >= 0) srcParent.children.splice(idx, 1);
    src.name = to.slice(to.lastIndexOf('/') + 1);
    src.modified = now();
    parent.children.push(src);
    srcParent.modified = now();
    parent.modified = now();
    this._save();
    this._emit('move', to);
    return to;
  }

  rename(path, newName, cwd = '/Home') {
    const name = String(newName || '').trim();
    if (!name || name.includes('/')) throw new FSError('EINVAL', 'Invalid file name', newName);
    const clean = this.normalize(path, cwd);
    const parent = clean.slice(0, clean.lastIndexOf('/')) || '/';
    return this.move(clean, `${parent === '/' ? '' : parent}/${name}`);
  }

  copy(oldPath, newPath, cwd = '/Home') {
    const from = this.normalize(oldPath, cwd);
    const src = this.resolve(from);
    if (!src) throw new FSError('ENOENT', `No such file or directory: ${from}`, oldPath);
    let to = this.normalize(newPath, cwd);
    if (this.resolve(to)?.type === 'dir') to = `${to === '/' ? '' : to}/${src.name}`;
    if (this.exists(to)) throw new FSError('EEXIST', `Already exists: ${to}`, newPath);
    const parent = this.parentOf(to);
    if (!parent || parent.type !== 'dir') throw new FSError('ENOENT', 'Destination folder does not exist', newPath);
    const clone = (node, name) => {
      const copyNode = node.type === 'dir'
        ? dir(name, node.children.map((c) => clone(c, c.name)))
        : file(name, node.content);
      return copyNode;
    };
    parent.children.push(clone(src, to.slice(to.lastIndexOf('/') + 1)));
    this._save();
    this._emit('copy', to);
    return to;
  }

  /* ── Stats & maintenance ──────────────────────────────── */
  usage() {
    let files = 0, dirs = 0, bytes = 0;
    const walk = (node) => {
      if (node.type === 'dir') {
        dirs++;
        for (const child of node.children) walk(child);
      } else {
        files++;
        bytes += new TextEncoder().encode(node.content || '').length;
      }
    };
    walk(this.root);
    return { files, dirs, bytes };
  }

  storageBytes() {
    try {
      const raw = this.storage.getItem(this.storageName) || '';
      return new TextEncoder().encode(raw).length;
    } catch { return 0; }
  }

  exportJSON() { return JSON.stringify({ version: 3, root: this.root }, null, 2); }

  importJSON(text) {
    const data = JSON.parse(text);
    const root = data?.root ?? data;
    if (!root || root.type !== 'dir' || !Array.isArray(root.children)) {
      throw new FSError('EINVAL', 'That does not look like a MintSS file system');
    }
    this.root = root;
    this._save();
    this._emit('reset', '/');
  }

  reset() {
    this.root = seedTree();
    this._save();
    this._emit('reset', '/');
  }
}

/* Brand alias: MintFS is the file system at the heart of MintSS. */
export const MintFS = VirtualFS;
