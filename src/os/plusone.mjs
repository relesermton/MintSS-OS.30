/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · plusone.mjs
   Mint+1: the extras layer. Optional Mint apps are installed or
   removed here, and the choice is remembered by MintStorage.
   ═══════════════════════════════════════════════════════════════ */

import { MintStorage } from './storage.mjs';

export const EXTRA_CATALOG = [
  {
    id: 'mintjs', name: 'MintJS', icon: 'code', color: '#f59e0b',
    description: 'A sandboxed JavaScript playground with a console.',
    default: true,
  },
  {
    id: 'mintwasm', name: 'MintWASM', icon: 'cpu', color: '#8b5cf6',
    description: 'Load and run WebAssembly modules, with a built-in demo.',
    default: true,
  },
  {
    id: 'clock', name: 'Clock', icon: 'clock', color: '#38bdf8',
    description: 'An analog clock, a digital clock and five time zones.',
    default: false,
  },
  {
    id: 'mintgl', name: 'MintGL Lab', icon: 'cube', color: '#22d3ee',
    description: 'WebGL shader playground with a WebRTC loopback.',
    default: false,
  },
];

export class MintPlusOne {
  constructor(storage = new MintStorage('mintss3.'), key = 'plusone') {
    this.storage = storage;
    this.key = key;
    this.state = { ...Object.fromEntries(EXTRA_CATALOG.map((e) => [e.id, e.default])), ...(storage.get(key, {}) || {}) };
    this.listeners = new Set();
  }

  list() {
    return EXTRA_CATALOG.map((extra) => ({ ...extra, enabled: this.isEnabled(extra.id) }));
  }

  isEnabled(id) {
    const extra = EXTRA_CATALOG.find((e) => e.id === id);
    if (!extra) return true;
    const value = this.state[id];
    return value === undefined ? !!extra.default : !!value;
  }

  setEnabled(id, enabled) {
    if (!EXTRA_CATALOG.some((e) => e.id === id)) return false;
    this.state[id] = !!enabled;
    this.storage.set(this.key, this.state);
    for (const fn of this.listeners) { try { fn(this.list()); } catch (err) { console.error(err); } }
    return true;
  }

  toggle(id) { return this.setEnabled(id, !this.isEnabled(id)); }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}
