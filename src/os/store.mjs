/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · store.mjs
   MintStore: the catalog behind the Mint Store app. Optional apps
   are installed through Mint+1, so the Store and the extras hub
   always agree about what is on the machine.
   ═══════════════════════════════════════════════════════════════ */

const SYSTEM_APPS = new Set(['settings', 'plusone', 'store']);

export class MintStore {
  constructor({ apps = [], plusone } = {}) {
    this.apps = apps;
    this.plusone = plusone;
    this.openedAt = Date.now();
  }

  categoryFor(app) {
    if (app.optional) return 'Extras';
    if (SYSTEM_APPS.has(app.id)) return 'System';
    return 'Built-in';
  }

  list() {
    return this.apps.map((app) => ({
      id: app.id,
      name: app.name,
      icon: app.icon,
      color: app.color,
      description: app.description || '',
      optional: !!app.optional,
      installed: app.optional ? !!this.plusone?.isEnabled(app.id) : true,
      category: this.categoryFor(app),
      featured: app.id === 'mintgl',
      size: app.optional ? '~12 KB' : 'built in',
    }));
  }

  get(id) { return this.list().find((item) => item.id === id) || null; }
  featured() { return this.get('mintgl') || this.list()[0] || null; }
  installed() { return this.list().filter((item) => item.installed); }

  search(query = '') {
    const q = String(query).trim().toLowerCase();
    if (!q) return this.list();
    return this.list().filter((item) =>
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  }

  categories() {
    return ['All', 'Extras', 'Built-in', 'System', 'Installed'];
  }

  stats() {
    const list = this.list();
    return {
      total: list.length,
      installed: list.filter((item) => item.installed).length,
      extras: list.filter((item) => item.optional).length,
      extrasInstalled: list.filter((item) => item.optional && item.installed).length,
    };
  }
}
