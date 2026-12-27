/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · archive.mjs
   MintArchive: see inside archives in MintFS.
     .zip          list + extract (via MintZip, store/deflate)
     .tar          list + extract (ustar parsing)
     .tar.gz/.tgz  list + extract (gzip via DecompressionStream)
     .gz           single-file gunzip (list + extract)
     .rar          RAR5 listing (extraction is not supported in
                   browsers — the compression format is proprietary)
     .7z           recognised, but listing/extraction unsupported
   ═══════════════════════════════════════════════════════════════ */

import { BASE64_MARKER, bytesToBase64 } from './fileapi.mjs';

export const ARCHIVE_EXTS = ['zip', 'rar', 'tar', 'tgz', 'gz', '7z'];

export function isArchiveFile(path) {
  const lower = String(path || '').toLowerCase();
  if (lower.endsWith('.tar.gz')) return true;
  const ext = lower.split('.').pop();
  return ARCHIVE_EXTS.includes(ext);
}

function archiveKind(path) {
  const lower = String(path || '').toLowerCase();
  if (lower.endsWith('.tar.gz') || lower.endsWith('.tgz')) return 'tar.gz';
  if (lower.endsWith('.tar')) return 'tar';
  if (lower.endsWith('.zip')) return 'zip';
  if (lower.endsWith('.rar')) return 'rar';
  if (lower.endsWith('.7z')) return '7z';
  if (lower.endsWith('.gz')) return 'gz';
  return null;
}

const isZipBytes = (bytes) => bytes.length > 3
  && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3 && bytes[3] === 4;

async function streamDecompress(bytes, format) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(`DecompressionStream ("${format}") is not available in this browser`);
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function streamCompress(bytes, format) {
  if (typeof CompressionStream === 'undefined') {
    throw new Error(`CompressionStream ("${format}") is not available in this browser`);
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function readStr(bytes, start, length) {
  const slice = bytes.subarray(start, start + length);
  const end = slice.indexOf(0);
  return new TextDecoder().decode(end >= 0 ? slice.subarray(0, end) : slice);
}

function parseOctal(bytes, start, length) {
  const slice = bytes.subarray(start, start + length);
  if (slice[0] & 0x80) {
    let value = slice[0] & 0x7f;
    for (let i = 1; i < slice.length; i++) value = value * 256 + slice[i];
    return value;
  }
  const text = new TextDecoder().decode(slice).replace(/\0/g, ' ').trim();
  return text ? parseInt(text, 8) || 0 : 0;
}

function parsePaxPath(data) {
  const text = new TextDecoder().decode(data);
  let rest = text;
  while (rest.length > 0) {
    const space = rest.indexOf(' ');
    if (space < 0) break;
    const len = parseInt(rest.slice(0, space), 10);
    if (!len || len < 2) break;
    const record = rest.slice(space + 1, len - 1);
    const eq = record.indexOf('=');
    if (eq > 0 && record.slice(0, eq) === 'path') return record.slice(eq + 1);
    rest = rest.slice(len);
  }
  return null;
}

function parseTar(bytes) {
  const entries = [];
  let offset = 0;
  let paxPath = null;
  let gnuName = null;
  while (offset + 512 <= bytes.length) {
    const block = bytes.subarray(offset, offset + 512);
    if (block.every((b) => b === 0)) break;
    const name = readStr(block, 0, 100);
    const prefix = readStr(block, 345, 155);
    const fullName = prefix ? `${prefix}/${name}` : name;
    const size = parseOctal(block, 124, 12);
    const type = String.fromCharCode(block[156] || 48);
    const dataStart = offset + 512;
    const data = bytes.slice(dataStart, dataStart + size);

    if (type === 'x' || type === 'g') {
      if (type === 'x') paxPath = parsePaxPath(data) || paxPath;
    } else if (type === 'L') {
      gnuName = new TextDecoder().decode(data).replace(/\0.*$/s, '');
    } else if (type === '5' || name.endsWith('/')) {
      entries.push({ name: entryName(fullName, paxPath, gnuName), size: 0, type: 'dir', data: new Uint8Array(0) });
      paxPath = null;
      gnuName = null;
    } else {
      entries.push({ name: entryName(fullName, paxPath, gnuName), size, type: 'file', data });
      paxPath = null;
      gnuName = null;
    }
    offset = dataStart + Math.ceil(size / 512) * 512;
  }
  return entries;

  function entryName(fallback, pax, gnu) {
    return (pax || gnu || fallback || '').replace(/\/+$/, '');
  }
}

function buildTar(files) {
  const encoder = new TextEncoder();
  const parts = [];
  const pushBlock = (block) => parts.push(block);
  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const data = encoder.encode(String(file.text ?? ''));
    const header = new Uint8Array(512);
    header.set(nameBytes.subarray(0, 100), 0);
    const octal = (value, length, offset) => {
      const s = value.toString(8).padStart(length - 1, '0');
      for (let i = 0; i < s.length; i++) header[offset + i] = s.charCodeAt(i);
    };
    octal(0o644, 8, 100);
    octal(0, 8, 108);
    octal(0, 8, 116);
    octal(data.length, 12, 124);
    octal(0, 12, 136);
    for (let i = 148; i < 156; i++) header[i] = 32;
    header[156] = 48; // type '0'
    for (const [i, c] of [...'ustar\0'].entries()) header[257 + i] = c.charCodeAt(0);
    for (const [i, c] of [...'00'].entries()) header[263 + i] = c.charCodeAt(0);
    let sum = 0;
    for (const b of header) sum += b;
    const check = sum.toString(8).padStart(6, '0');
    for (let i = 0; i < 6; i++) header[148 + i] = check.charCodeAt(i);
    header[154] = 0;
    header[155] = 32;
    pushBlock(header);
    pushBlock(data);
    const pad = (512 - (data.length % 512)) % 512;
    if (pad) pushBlock(new Uint8Array(pad));
  }
  pushBlock(new Uint8Array(1024));
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
}

/* Best-effort RAR5 filename listing (no extraction). */
function listRar5(bytes) {
  let pos = 7; // skip the 7-byte RAR5 signature
  const entries = [];
  const readVint = () => {
    let value = 0;
    let shift = 0;
    let start = pos;
    while (pos < bytes.length && pos - start < 10) {
      const b = bytes[pos++];
      value |= (b & 0x7f) << shift;
      if ((b & 0x80) === 0) return value;
      shift += 7;
    }
    throw new Error('Bad RAR5 varint');
  };
  while (pos < bytes.length) {
    const headerStart = pos;
    const headerSize = readVint();
    const headerType = readVint();
    const headerFlags = readVint();
    let dataSize = 0;
    if (headerFlags & 0x0001) readVint(); // extra area size
    if (headerFlags & 0x0002) dataSize = readVint();
    const bodyStart = pos;
    if (headerType === 2) {
      const fileFlags = readVint();
      const unpackedSize = readVint();
      readVint(); // attributes
      if (fileFlags & 0x0002) pos += 4; // mtime
      if (fileFlags & 0x0004) pos += 4; // crc32
      readVint(); // compression info
      readVint(); // host OS
      const nameLen = readVint();
      const name = new TextDecoder().decode(bytes.slice(pos, pos + nameLen).subarray(0, nameLen));
      pos += nameLen;
      entries.push({
        name,
        size: unpackedSize,
        type: fileFlags & 0x0001 ? 'dir' : 'file',
        unextractable: true,
      });
    }
    const headerEnd = bodyStart + Math.max(0, headerSize - (bodyStart - headerStart));
    pos = headerEnd + dataSize;
    if (pos <= headerStart) break;
  }
  return entries;
}

export class MintArchive {
  constructor(fs, zip, fileApi) {
    this.fs = fs;
    this.zip = zip || null;
    this.fileApi = fileApi || null;
    this.name = 'MintArchive';
  }

  status() {
    return { name: this.name, archives: this.listArchives().length };
  }

  listArchives() {
    const out = [];
    const walk = (dir) => {
      for (const item of this.fs.list(dir)) {
        const path = dir === '/' ? `/${item.name}` : `${dir}/${item.name}`;
        if (item.type === 'dir') walk(path);
        else if (isArchiveFile(item.name)) out.push(path);
      }
    };
    walk('/');
    return out.sort();
  }

  async readEntries(path) {
    const bytes = this.fileApi.fileBytes(path);
    const kind = archiveKind(path);

    if (kind === 'zip' || isZipBytes(bytes)) {
      if (!this.zip) throw new Error('MintZip is not available');
      const entries = await this.zip.unzip(bytes);
      return entries.map((e) => ({
        name: e.name,
        size: e.data.length,
        type: e.name.endsWith('/') ? 'dir' : 'file',
        data: e.data,
      }));
    }
    if (kind === 'tar.gz') {
      return parseTar(await streamDecompress(bytes, 'gzip'));
    }
    if (kind === 'tar') {
      return parseTar(bytes);
    }
    if (kind === 'gz') {
      const data = await streamDecompress(bytes, 'gzip');
      return [{ name: String(path).replace(/\.gz$/i, '').split('/').pop() || 'file', size: data.length, type: 'file', data }];
    }
    if (kind === 'rar') {
      if (bytes[1] === 0x61 && bytes[2] === 0x72) {
        return listRar5(bytes);
      }
      throw new Error('RAR4 archives are not supported here — convert to ZIP or TAR.GZ to browse/extract.');
    }
    if (kind === '7z') {
      throw new Error('7z archives are not supported in the browser yet — convert to ZIP or TAR.GZ.');
    }
    throw new Error(`Unsupported archive type: ${path}`);
  }

  async list(path) {
    const entries = await this.readEntries(path);
    return entries.map((e) => ({ name: e.name, size: e.size, type: e.type, unextractable: !!e.unextractable }));
  }

  _safeDest(destDir, entryName) {
    const clean = String(entryName || '').replace(/\\/g, '/')
      .split('/').filter((seg) => seg && seg !== '.' && seg !== '..').join('/');
    if (!clean) throw new Error(`Unsafe entry name: ${entryName}`);
    const base = this.fs.normalize(destDir || '/Home/Downloads');
    return this.fs.normalize(`${base}/${clean}`);
  }

  _storeEntry(destPath, data) {
    const parent = destPath.slice(0, destPath.lastIndexOf('/')) || '/';
    if (!this.fs.exists(parent)) this.fs.mkdir(parent);
    let content;
    try {
      content = new TextDecoder('utf-8', { fatal: true }).decode(data);
    } catch (e) {
      content = BASE64_MARKER + bytesToBase64(data);
    }
    return this.fs.write(destPath, content);
  }

  async extractEntry(archivePath, entryName, destDir) {
    const entries = await this.readEntries(archivePath);
    const entry = entries.find((e) => e.name === entryName);
    if (!entry) throw new Error(`Entry not found in archive: ${entryName}`);
    if (entry.unextractable) {
      throw new Error('RAR extraction is not supported in the browser (listing only). Convert to ZIP or TAR.GZ to extract.');
    }
    const dest = this._safeDest(destDir, entry.name);
    if (entry.type === 'dir') {
      this.fs.mkdir(dest);
      return dest;
    }
    return this._storeEntry(dest, entry.data);
  }

  async extractAll(archivePath, destDir) {
    const entries = await this.readEntries(archivePath);
    const written = [];
    for (const entry of entries) {
      if (entry.unextractable) continue;
      if (entry.type === 'dir') {
        const dest = this._safeDest(destDir, entry.name);
        this.fs.mkdir(dest);
        continue;
      }
      written.push(await this.extractEntry(archivePath, entry.name, destDir));
    }
    return written;
  }

  defaultDestDir(archivePath) {
    const base = String(archivePath || 'archive').split('/').pop()
      .replace(/\.tar\.gz$/i, '').replace(/\.tgz$/i, '')
      .replace(/\.[^.]+$/, '');
    return `/Home/Downloads/${base || 'archive'}`;
  }

  async ensureSamples() {
    let written = 0;
    const put = (path, content) => {
      if (this.fs.exists(path)) return;
      const parent = path.slice(0, path.lastIndexOf('/'));
      if (parent && !this.fs.exists(parent)) this.fs.mkdir(parent);
      this.fs.write(path, content);
      written++;
    };
    if (this.zip) {
      const zipBytes = await this.zip.zipTextFiles([
        { name: 'hello.txt', text: 'Hello from ZIP!\nThis sample archive was created by MintZip.\nExtract it here, then open hello.txt.\n' },
        { name: 'docs/readme.txt', text: '# Sample ZIP\n\n- hello.txt and docs/readme.txt are inside.\n- notes.md has more.\n' },
        { name: 'notes.md', text: '# Notes\n\n- ZIP works\n- TAR.GZ works\n- RAR shows a listing in Archive Viewer\n' },
      ]);
      put('/Home/Downloads/sample.zip', BASE64_MARKER + bytesToBase64(zipBytes));
    }
    try {
      const tarBytes = buildTar([
        { name: 'hello.txt', text: 'Hello from TAR.GZ!\nThis sample was created by MintArchive.\n' },
        { name: 'notes/todo.txt', text: 'todo:\n- extract this tar.gz\n- open notes/todo.txt\n' },
      ]);
      const gz = await streamCompress(tarBytes, 'gzip');
      put('/Home/Downloads/sample.tar.gz', BASE64_MARKER + bytesToBase64(gz));
    } catch (e) {
      console.warn('[MintSS] TAR.GZ sample skipped:', e);
    }
    return written;
  }
}
