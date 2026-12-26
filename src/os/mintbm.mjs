/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintbm.mjs
   MintBM: the boot manager / boot-loader. It owns the boot entries
   and hands control to MintBootX64, MintKernel, MintInit, MintShell.
   ═══════════════════════════════════════════════════════════════ */

export class MintBM {
  constructor() {
    this.name = 'MintBM';
    this.version = '3.0.0';
    this.entries = [
      {
        id: 'mintss',
        name: 'MintSS OS 3.0 “Minty”',
        kernel: 'MintKernel 3.0.0-mint',
        init: 'MintInit',
        arch: 'x64',
        stages: ['MintBootX64', 'MintKernel', 'MintInit', 'MintShell'],
        default: true,
      },
    ];
    this.selected = this.entries[0].id;
    this.startedAt = performance.now();
    this.booted = false;
  }

  list() {
    return this.entries.map((entry) => ({ ...entry, selected: entry.id === this.selected }));
  }

  get(id) { return this.entries.find((entry) => entry.id === id) || null; }
  getDefault() { return this.entries.find((entry) => entry.default) || this.entries[0]; }

  select(id) {
    if (!this.get(id)) return false;
    this.selected = id;
    return true;
  }

  plan(id = this.selected) {
    const entry = this.get(id) || this.getDefault();
    return {
      loader: `${this.name} ${this.version}`,
      entry,
      arch: entry.arch,
      mode: 'web',
      stages: [...entry.stages],
      at: Date.now(),
    };
  }

  markBooted() {
    this.booted = true;
    this.bootedAt = performance.now();
    return this.status();
  }

  status() {
    return {
      name: this.name,
      version: this.version,
      selected: this.selected,
      entry: this.get(this.selected),
      entries: this.list(),
      booted: this.booted,
      uptime: performance.now() - this.startedAt,
    };
  }
}
