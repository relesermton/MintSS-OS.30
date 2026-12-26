/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintver.mjs
   MintVer: version parsing, comparison and a component registry.
   ═══════════════════════════════════════════════════════════════ */

export class MintVer {
  constructor({ version = '3.0.0', codename = 'Minty', channel = 'stable', build = 'web' } = {}) {
    this._version = version;
    this.codename = codename;
    this.channel = channel;
    this.build = build;
    this.components = new Map();
  }

  get version() { return this._version; }
  get major() { return this.parts()[0]; }
  get minor() { return this.parts()[1]; }
  get patch() { return this.parts()[2]; }

  parts(version = this._version) {
    return String(version).split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
  }

  compare(a, b) {
    const pa = this.parts(a);
    const pb = this.parts(b);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  isNewer(a, b) { return this.compare(a, b) > 0; }

  register(name, version = this._version) {
    this.components.set(name, version);
    return this;
  }

  component(name) { return this.components.get(name) || null; }

  list() {
    return [...this.components.entries()].map(([name, version]) => ({ name, version }));
  }

  info() {
    return {
      version: this._version,
      codename: this.codename,
      channel: this.channel,
      build: this.build,
      major: this.major,
      minor: this.minor,
      patch: this.patch,
      components: Object.fromEntries(this.components),
    };
  }

  toString() {
    return `MintSS OS ${this._version} “${this.codename}” · ${this.channel}`;
  }
}
