/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · fileapi.mjs
   MintFileApi: import files from the real computer into MintFS
   and download MintFS files back to the computer. This is the
   programmatic API (`window.mintss.fileApi`) used by Files
   (Import button, drag & drop, Download) and available to
   every app and to MintShell scripts.

   Binary files that are not valid UTF-8 text are stored as
   `mintfs-base64:<base64>` so their bytes survive intact;
   downloads decode them back to the original bytes.
   ═══════════════════════════════════════════════════════════════ */

import { appzTextToBytes } from './appz.mjs';

export const BASE64_MARKER = 'mintfs-base64:';

export function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function base64ToBytes(base64) {
  const binary = atob(String(base64).replace(/\s+/g, ''));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

export class MintFileApi {
  constructor(fs) {
    this.fs = fs;
    this.name = 'MintFileApi';
  }

  status() {
    const usage = this.fs.usage();
    return { name: this.name, files: usage.files, bytes: usage.bytes };
  }

  /* ── Passthroughs (same paths as MintFS) ─────────────────── */
  list(dir = '/') { return this.fs.list(dir); }
  read(path) { return this.fs.read(path); }
  write(path, content) { return this.fs.write(path, content); }
  exists(path) { return this.fs.exists(path); }

  _join(dir, name) {
    const cleanDir = this.fs.normalize(dir || '/');
    return this.fs.normalize(`${cleanDir === '/' ? '' : cleanDir}/${name}`);
  }

  _uniqueName(dir, rawName) {
    const name = String(rawName || 'file').trim() || 'file';
    if (!this.fs.exists(this._join(dir, name))) return name;
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    let n = 1;
    let candidate = `${base} (${n})${ext}`;
    while (this.fs.exists(this._join(dir, candidate))) {
      n++;
      candidate = `${base} (${n})${ext}`;
    }
    return candidate;
  }

  /* Import File objects (from <input type=file>, drag & drop,
     or constructed `new File(...)`) into a MintFS directory. */
  async importFiles(files, dir = '/Home/Downloads') {
    const list = [...(files || [])];
    const targetDir = this.fs.normalize(dir || '/');
    if (!this.fs.exists(targetDir)) this.fs.mkdir(targetDir);
    if (!this.fs.isDir(targetDir)) throw new Error(`Not a directory: ${targetDir}`);

    const decoder = new TextDecoder('utf-8', { fatal: true });
    const results = [];
    for (const file of list) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let content;
      let encoding;
      try {
        content = decoder.decode(bytes);
        encoding = 'text';
      } catch (e) {
        content = BASE64_MARKER + bytesToBase64(bytes);
        encoding = 'base64';
      }
      const rawName = String(file.name || 'file').replace(/\\/g, '/').split('/').pop() || 'file';
      const name = this._uniqueName(targetDir, rawName);
      const path = this.fs.write(this._join(targetDir, name), content);
      results.push({ name, path, size: bytes.length, encoding });
    }
    return results;
  }

  /* Bytes of a MintFS file, for download/export. */
  fileBytes(path) {
    const clean = this.fs.normalize(path);
    const node = this.fs.stat(clean);
    if (node.type !== 'file') throw new Error(`Not a file: ${path}`);
    const content = node.content || '';
    if (content.startsWith(BASE64_MARKER)) {
      return base64ToBytes(content.slice(BASE64_MARKER.length));
    }
    if (clean.toLowerCase().endsWith('.appz')) {
      return appzTextToBytes(content);
    }
    return new TextEncoder().encode(content);
  }

  /* Download a MintFS file to the real computer. Returns byte length. */
  downloadFile(path) {
    const clean = this.fs.normalize(path);
    const bytes = this.fileBytes(clean);
    const name = clean.slice(clean.lastIndexOf('/') + 1) || 'download';
    const blob = new Blob([bytes], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return bytes.length;
  }
}
