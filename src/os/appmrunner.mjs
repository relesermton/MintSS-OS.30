/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · appmrunner.mjs
   Appm Runner: runs .appm applications and publishes them to
   Mint Store. Depends on MintAppm (install/render) and MintZip
   (package the .appm + manifest into a downloadable .zip).
   ═══════════════════════════════════════════════════════════════ */

export class MintAppmRunner {
  constructor(appm, zip, storage) {
    this.appm = appm || null;
    this.zip = zip || null;
    this.storage = storage || null;
    this.name = 'Appm Runner';
    this.runs = 0;
    this.lastRunAt = null;
    this.startedAt = performance.now();
  }

  dependencies() {
    return [
      {
        name: 'MintAppm',
        ok: !!this.appm,
        detail: this.appm ? `${this.appm.installedManifests().length} installed` : 'missing',
      },
      {
        name: 'MintZip',
        ok: !!this.zip,
        detail: this.zip ? 'zip create/read ready' : 'missing',
      },
    ];
  }

  status() {
    return {
      name: this.name,
      ready: !!(this.appm && this.zip),
      runs: this.runs,
      lastRunAt: this.lastRunAt,
      installed: this.appm ? this.appm.installedManifests().length : 0,
      uptime: performance.now() - this.startedAt,
    };
  }

  _requireDeps() {
    if (!this.appm || !this.zip) {
      throw new Error('Appm Runner is missing a dependency (MintAppm / MintZip)');
    }
  }

  runInstalled(id, os) {
    this.runs++;
    this.lastRunAt = Date.now();
    return os ? os.openApp(id) : null;
  }

  runManifest(manifest, os) {
    this._requireDeps();
    const m = this.appm.install(manifest);
    this.runs++;
    this.lastRunAt = Date.now();
    if (os) os.openApp(m.id);
    return m;
  }

  runFile(path, os) {
    this._requireDeps();
    const m = this.appm.installFromFile(path);
    this.runs++;
    this.lastRunAt = Date.now();
    if (os) os.openApp(m.id);
    return m;
  }

  /* Run a standalone main.gm3 code file as a code-kind .appm app. */
  runGm3(path, os) {
    this._requireDeps();
    if (!os || !os.fs) throw new Error('Appm Runner needs the kernel filesystem to run .gm3 files');
    const code = os.fs.read(path);
    const base = String(path).split('/').pop().replace(/\.gm3$/i, '') || 'app';
    const slug = base.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'app';
    let hash = 0;
    for (const ch of String(path)) hash = ((hash * 31) + ch.charCodeAt(0)) >>> 0;
    const manifest = {
      format: 'mint-appm',
      version: 1,
      id: `${slug}-gm3-${hash.toString(36)}`,
      name: base,
      icon: 'code',
      color: '#fb923c',
      description: `Running ${path} (main.gm3)`,
      kind: 'code',
      main: 'main.gm3',
      code,
    };
    return this.runManifest(manifest, os);
  }

  async makeZip(manifestInput, meta = {}) {
    this._requireDeps();
    const text = this.appm.encode(manifestInput);
    const manifest = JSON.parse(text);
    const appVersion = meta.appVersion || '1.0.0';
    const author = meta.author || '';
    const publishedAt = meta.publishedAt || new Date().toISOString();
    const files = [
      { name: `${manifest.id}.appm`, text },
      {
        name: 'manifest.json',
        text: JSON.stringify({ appVersion, author, publishedAt, manifest }, null, 2) + '\n',
      },
      {
        name: 'README.txt',
        text: `${manifest.name} (${manifest.id}.appm)\nPublished with DevloperMintSStore.\nInstall: open the .appm in MintSS Files or the MintAppm app.\n`,
      },
    ];
    if (manifest.kind === 'code') {
      files.push({ name: 'main.gm3', text: manifest.code || '' });
    }
    return this.zip.zipTextFiles(files);
  }

  async _finishPublish(manifest, os, meta, filePath) {
    const appVersion = meta.appVersion || '1.0.0';
    const author = meta.author || '';
    const publishedAt = new Date().toISOString();
    const zipBytes = await this.makeZip(manifest, { appVersion, author, publishedAt });
    let record = null;
    if (this.storage) {
      const pubs = this.storage.get('devstore.published') || [];
      const filtered = pubs.filter((p) => !(p.manifest && p.manifest.id === manifest.id));
      record = { appVersion, author, publishedAt, filePath, manifest };
      filtered.push(record);
      this.storage.set('devstore.published', filtered);
    }
    this.runs++;
    this.lastRunAt = Date.now();
    return { manifest, zipBytes, filePath, record };
  }

  async publish(manifestInput, os, meta = {}) {
    this._requireDeps();
    const manifest = this.appm.install(manifestInput);
    const dir = '/Home/Apps';
    const filePath = meta.filePath || `${dir}/${manifest.id}.appm`;
    if (os && os.fs) {
      try {
        if (!os.fs.exists(dir)) os.fs.mkdir(dir);
      } catch (e) { /* already exists */ }
      os.fs.write(filePath, this.appm.encode(manifest));
    }
    return this._finishPublish(manifest, os, meta, filePath);
  }

  async publishFile(path, os, meta = {}) {
    this._requireDeps();
    const manifest = this.appm.installFromFile(path);
    return this._finishPublish(manifest, os, meta, path);
  }

  published() {
    if (!this.storage) return [];
    const raw = this.storage.get('devstore.published');
    return Array.isArray(raw) ? raw : [];
  }

  async zipForPublished(record) {
    this._requireDeps();
    const manifest = record && record.manifest ? record.manifest : record;
    return this.makeZip(manifest, {
      appVersion: record.appVersion,
      author: record.author,
      publishedAt: record.publishedAt,
    });
  }

  unpublish(id, os) {
    const key = String(id || '').toLowerCase();
    if (this.appm && this.appm.isBuiltinApp && this.appm.isBuiltinApp(key)) return false;
    let removed = false;
    let record = null;
    if (this.storage) {
      const pubs = this.published();
      record = pubs.find((p) => p.manifest && p.manifest.id === key) || null;
      const filtered = pubs.filter((p) => !(p.manifest && p.manifest.id === key));
      removed = filtered.length !== pubs.length;
      this.storage.set('devstore.published', filtered);
    }
    if (this.appm) removed = this.appm.uninstall(key) || removed;
    if (record && os && os.fs && record.filePath) {
      try {
        if (os.fs.exists(record.filePath)) os.fs.remove(record.filePath);
      } catch (e) { /* file already gone */ }
    }
    return removed;
  }

  bumpVersion(version) {
    const parts = String(version || '1.0.0').split('.').map((p) => parseInt(p, 10));
    while (parts.length < 3) parts.push(0);
    if (parts.slice(0, 3).some((n) => Number.isNaN(n))) return '1.0.1';
    parts[2]++;
    return parts.slice(0, 3).join('.');
  }
}
