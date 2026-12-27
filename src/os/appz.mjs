/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · appz.mjs
   .appz — portable executable apps for MintSS. Unlike .appm
   (install, then run from Mint Store), a .appz runs directly
   when opened — nothing is installed and nothing is added to
   Mint Store.

   A .appz is either:
   - a JSON manifest (same fields/kinds as .appm, format
     "mint-appz"), or
   - a ZIP package (via MintZip) containing app.appm /
     manifest.json plus a README.
   ═══════════════════════════════════════════════════════════════ */

import { parseAppm, encodeAppm } from './appm.mjs';

const isZipBytes = (bytes) => bytes.length > 3
  && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3 && bytes[3] === 4;

export function appzBytesToText(bytes) {
  let text = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    text += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return text;
}

export function appzTextToBytes(text) {
  return Uint8Array.from(String(text), (c) => c.charCodeAt(0) & 0xff);
}

export class MintAppz {
  constructor(fs, zip) {
    this.fs = fs;
    this.zip = zip || null;
    this.name = 'MintAppz';
    this.runs = 0;
    this.lastRunAt = null;
  }

  status() {
    return { name: this.name, runs: this.runs, lastRunAt: this.lastRunAt };
  }

  async parse(input) {
    if (input instanceof Uint8Array) {
      if (isZipBytes(input)) return this._parseZip(input);
      return parseAppm(new TextDecoder().decode(input));
    }
    const text = String(input);
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) return parseAppm(trimmed);

    const latin1 = appzTextToBytes(text);
    if (isZipBytes(latin1)) return this._parseZip(latin1);

    try {
      const binary = atob(trimmed.replace(/\s+/g, ''));
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      if (isZipBytes(bytes)) return this._parseZip(bytes);
    } catch (e) { /* fall through to the error below */ }

    throw new Error('Not a valid .appz file (expected a JSON manifest or ZIP package)');
  }

  async _parseZip(bytes) {
    if (!this.zip) throw new Error('MintZip is not available to open .appz packages');
    const entries = await this.zip.unzip(bytes);
    const entry = entries.find((e) => e.name === 'app.appm')
      || entries.find((e) => e.name === 'manifest.json')
      || entries.find((e) => e.name.endsWith('.appm'));
    if (!entry) throw new Error('.appz package has no app.appm / manifest.json');
    return parseAppm(entry.text);
  }

  async makePortableZip(manifestInput) {
    if (!this.zip) throw new Error('MintZip is not available to create .appz packages');
    const text = encodeAppm(manifestInput);
    const m = JSON.parse(text);
    return this.zip.zipTextFiles([
      { name: 'app.appm', text },
      { name: 'manifest.json', text },
      {
        name: 'README.txt',
        text: `${m.name} (.appz portable app)\nRun it directly: open this .appz in MintSS Files.\nNo installation needed.\n`,
      },
    ]);
  }

  async runFile(path, os) {
    const manifest = await this.parse(this.fs.read(path));
    this.runs++;
    this.lastRunAt = Date.now();
    const handle = os ? os.openApp('appzrunner', { manifest }) : null;
    return { manifest, handle };
  }

  async ensureSamples() {
    const samples = [
      {
        format: 'mint-appz',
        version: 1,
        id: 'hello-appz',
        name: 'Hello .appz',
        icon: 'sparkles',
        color: '#f59e0b',
        description: 'Portable .appz — runs without installing',
        kind: 'note',
        text: 'Hello from a portable .appz file!\n\nThis app ran directly — no install step, and it is NOT in Mint Store.',
      },
      {
        format: 'mint-appz',
        version: 1,
        id: 'snake-appz',
        name: 'Snake (.appz)',
        icon: 'gamepad',
        color: '#34d399',
        description: 'Portable .appz launcher for MintSnake',
        kind: 'launch',
        target: 'snake',
      },
    ];
    let written = 0;
    for (const sample of samples) {
      const path = `/Home/Projects/${sample.id}.appz`;
      if (this.fs.exists(path)) continue;
      const bytes = await this.makePortableZip(sample);
      this.fs.write(path, appzBytesToText(bytes));
      written++;
    }
    return written;
  }
}
