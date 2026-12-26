/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · storage.mjs
   MintStorage: a small namespaced persistence layer with a
   memory fallback, change events, usage stats and snapshots.
   ═══════════════════════════════════════════════════════════════ */

export class MintStorage {
  constructor(prefix = 'mintss3.') {
    this.prefix = prefix;
    this.memory = new Map();
    this.listeners = new Map();
    this.available = (() => {
      try {
        const probe = `${prefix}__probe__`;
        localStorage.setItem(probe, '1');
        localStorage.removeItem(probe);
        return true;
      } catch {
        return false;
      }
    })();
  }

  key(name = '') {
    const n = String(name);
    return n.startsWith(this.prefix) ? n : `${this.prefix}${n}`;
  }

  keyName(fullKey = '') {
    return fullKey.startsWith(this.prefix) ? fullKey.slice(this.prefix.length) : fullKey;
  }

  _readRaw(fullKey) {
    if (this.available) {
      try { return localStorage.getItem(fullKey); }
      catch { /* fall through to memory */ }
    }
    return this.memory.has(fullKey) ? this.memory.get(fullKey) : null;
  }

  _writeRaw(fullKey, value) {
    if (this.available) {
      localStorage.setItem(fullKey, value);
      return;
    }
    this.memory.set(fullKey, value);
  }

  _removeRaw(fullKey) {
    if (this.available) {
      try { localStorage.removeItem(fullKey); }
      catch { /* ignore */ }
    }
    this.memory.delete(fullKey);
  }

  _emit(fullKey) {
    const name = this.keyName(fullKey);
    for (const fn of this.listeners.get(name) || []) { try { fn(name); } catch (e) { console.error(e); } }
    for (const fn of this.listeners.get('*') || []) { try { fn(name); } catch (e) { console.error(e); } }
  }

  getItem(name) {
    return this._readRaw(this.key(name));
  }

  setItem(name, value) {
    const fullKey = this.key(name);
    this._writeRaw(fullKey, String(value));
    this._emit(fullKey);
  }

  removeItem(name) {
    const fullKey = this.key(name);
    this._removeRaw(fullKey);
    this._emit(fullKey);
  }

  /* Alias for removeItem(), kept so callers using remove() don't break. */
  remove(name) {
    return this.removeItem(name);
  }

  get(name, fallback = null) {
    const raw = this.getItem(name);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); }
    catch { return fallback; }
  }

  set(name, value) {
    this.setItem(name, JSON.stringify(value));
  }

  keys() {
    if (!this.available) return [...this.memory.keys()].map((k) => this.keyName(k));
    try {
      return Object.keys(localStorage)
        .filter((k) => k.startsWith(this.prefix))
        .map((k) => this.keyName(k));
    } catch {
      return [...this.memory.keys()].map((k) => this.keyName(k));
    }
  }

  entries() {
    return this.keys().map((name) => ({ name, key: this.key(name), value: this.getItem(name) ?? '' }));
  }

  usage() {
    let bytes = 0;
    for (const entry of this.entries()) bytes += new TextEncoder().encode(entry.key + entry.value).length;
    return { keys: this.entries().length, bytes, available: this.available };
  }

  subscribe(name, fn) {
    const key = name || '*';
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key).add(fn);
    return () => this.listeners.get(key)?.delete(fn);
  }

  clear() {
    for (const name of this.keys()) this.removeItem(name);
  }

  snapshot() {
    const entries = {};
    for (const e of this.entries()) entries[e.name] = e.value;
    return { prefix: this.prefix, version: 1, savedAt: Date.now(), entries };
  }

  restore(snapshot) {
    if (!snapshot || typeof snapshot.entries !== 'object') throw new Error('Not a MintStorage snapshot');
    for (const [name, value] of Object.entries(snapshot.entries)) this.setItem(name, value);
  }
}
