/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintzip.mjs
   MintZip (MinZip): ZIP archive create/read in the browser.
   Writing uses the store method (no compression); reading
   supports store + deflate (via DecompressionStream).
   ═══════════════════════════════════════════════════════════════ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const b of bytes) crc = CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date = new Date()) {
  const year = Math.min(2107, Math.max(1980, date.getFullYear()));
  const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  return { dosDate, dosTime };
}

class Writer {
  constructor() {
    this.chunks = [];
    this.length = 0;
  }

  bytes(data) {
    this.chunks.push(data);
    this.length += data.length;
    return this;
  }

  u16(v) {
    const b = new Uint8Array(2);
    new DataView(b.buffer).setUint16(0, v & 0xffff, true);
    return this.bytes(b);
  }

  u32(v) {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v >>> 0, true);
    return this.bytes(b);
  }

  result() {
    const out = new Uint8Array(this.length);
    let offset = 0;
    for (const chunk of this.chunks) {
      out.set(chunk, offset);
      offset += chunk.length;
    }
    return out;
  }
}

function concatBytes(parts) {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export class MintZip {
  constructor() {
    this.name = 'MintZip';
    this.version = '1.0.0';
  }

  crc32(bytes) {
    return crc32(bytes);
  }

  status() {
    return {
      name: this.name,
      version: this.version,
      ready: true,
      formats: ['zip (store)', 'deflate (read)'],
    };
  }

  async zip(files = []) {
    const encoder = new TextEncoder();
    const { dosDate, dosTime } = dosDateTime();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const name = String(file.name || 'file').replace(/\\/g, '/');
      const data = file.data instanceof Uint8Array
        ? file.data
        : encoder.encode(String(file.data ?? file.text ?? ''));
      const nameBytes = encoder.encode(name);
      const crc = crc32(data);

      const local = new Writer()
        .u32(0x04034b50).u16(20).u16(0x0800).u16(0)
        .u16(dosTime).u16(dosDate).u32(crc)
        .u32(data.length).u32(data.length)
        .u16(nameBytes.length).u16(0)
        .bytes(nameBytes).bytes(data);
      const localBytes = local.result();
      localParts.push(localBytes);

      const central = new Writer()
        .u32(0x02014b50).u16(20).u16(20).u16(0x0800).u16(0)
        .u16(dosTime).u16(dosDate).u32(crc)
        .u32(data.length).u32(data.length)
        .u16(nameBytes.length).u16(0).u16(0).u16(0).u16(0)
        .u32((0o100644 << 16) >>> 0).u32(offset)
        .bytes(nameBytes);
      centralParts.push(central.result());

      offset += localBytes.length;
    }

    const centralBytes = concatBytes(centralParts);
    const end = new Writer()
      .u32(0x06054b50).u16(0).u16(0)
      .u16(files.length).u16(files.length)
      .u32(centralBytes.length).u32(offset).u16(0)
      .result();

    return concatBytes([...localParts, centralBytes, end]);
  }

  async zipTextFiles(files = []) {
    return this.zip(files);
  }

  async unzip(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const decoder = new TextDecoder();

    let eocd = -1;
    for (let i = bytes.length - 22; i >= 0; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Not a ZIP file (no end-of-central-directory)');
    const count = view.getUint16(eocd + 10, true);
    let p = view.getUint32(eocd + 16, true);

    const entries = [];
    for (let n = 0; n < count; n++) {
      if (view.getUint32(p, true) !== 0x02014b50) {
        throw new Error('Corrupt ZIP (bad central directory)');
      }
      const method = view.getUint16(p + 10, true);
      const crc = view.getUint32(p + 16, true);
      const compSize = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const localOffset = view.getUint32(p + 42, true);
      const name = decoder.decode(bytes.slice(p + 46, p + 46 + nameLen));

      const localNameLen = view.getUint16(localOffset + 26, true);
      const localExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const raw = bytes.slice(dataStart, dataStart + compSize);

      let data;
      if (method === 0) {
        data = raw;
      } else if (method === 8) {
        data = await this._inflate(raw);
      } else {
        throw new Error(`Unsupported ZIP compression method ${method} (${name})`);
      }
      if (crc32(data) !== crc) throw new Error(`CRC mismatch in ZIP entry ${name}`);
      entries.push({ name, data, text: decoder.decode(data) });
      p += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
  }

  async _inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('DecompressionStream is not available in this browser');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  download(filename, bytes) {
    const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const blob = new Blob([data], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return data.length;
  }
}
