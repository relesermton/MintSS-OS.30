/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · init.mjs
   MintInit: a tiny service supervisor for the Mint Core.
   ═══════════════════════════════════════════════════════════════ */

export class MintInitUnit {
  constructor(init, { id, name, description = '' }) {
    this.init = init;
    this.id = id;
    this.name = name || id;
    this.description = description;
    this.services = new Set();
    this.state = 'registered';
    this.startedAt = null;
  }

  add(...ids) {
    for (const id of ids.flat()) this.services.add(id);
    return this;
  }

  start() {
    for (const id of this.services) {
      try {
        if (!this.init.get(id)) continue;
        this.init.start(id);
      } catch (err) {
        console.warn(`[MintInit] unit ${this.id}: ${err.message}`);
      }
    }
    this.state = 'running';
    this.startedAt = Date.now();
    return this;
  }

  stop() {
    for (const id of this.services) {
      const svc = this.init.get(id);
      if (svc?.state === 'running' && !svc.critical) {
        try { this.init.stop(id); } catch { /* ignore */ }
      }
    }
    this.state = 'stopped';
    return this;
  }

  status() {
    const services = [...this.services]
      .map((id) => this.init.get(id))
      .filter(Boolean)
      .map((svc) => ({ id: svc.id, name: svc.name, state: svc.state, pid: svc.pid }));
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      state: this.state,
      startedAt: this.startedAt,
      total: services.length,
      running: services.filter((svc) => svc.state === 'running').length,
      services,
    };
  }
}

export class MintInit {
  constructor() {
    this.services = new Map();
    this.units = new Map();
    this.listeners = new Set();
    this.events = [];
    this.startedAt = performance.now();
    this.nextPid = 1;
  }

  _event(message, service = null) {
    this.events.push({ at: Date.now(), message, service: service?.id || null });
    if (this.events.length > 200) this.events.shift();
    for (const fn of this.listeners) {
      try { fn(this.status()); } catch (err) { console.error(err); }
    }
  }

  register({ id, name, version = '3.0.0', description = '', critical = false }) {
    if (!id) throw new Error('MintInit: a service needs an id');
    if (this.services.has(id)) return this.services.get(id);
    const service = {
      id, name: name || id, version, description, critical,
      state: 'registered', pid: null, startedAt: null, stoppedAt: null,
    };
    this.services.set(id, service);
    this._event(`registered ${id}`, service);
    return service;
  }

  start(id, details = {}) {
    const service = this.services.get(id);
    if (!service) throw new Error(`MintInit: unknown service ${id}`);
    if (service.state === 'running') return service;
    service.state = 'running';
    service.pid = this.nextPid++;
    service.startedAt = Date.now();
    service.stoppedAt = null;
    Object.assign(service, details);
    this._event(`started ${id}`, service);
    return service;
  }

  stop(id) {
    const service = this.services.get(id);
    if (!service) throw new Error(`MintInit: unknown service ${id}`);
    if (service.critical) throw new Error(`MintInit: ${id} is critical and cannot be stopped from here`);
    service.state = 'stopped';
    service.stoppedAt = Date.now();
    service.pid = null;
    this._event(`stopped ${id}`, service);
    return service;
  }

  restart(id) {
    const service = this.services.get(id);
    if (!service) throw new Error(`MintInit: unknown service ${id}`);
    if (service.state === 'running') this.stop(id);
    return this.start(id);
  }

  get(id) { return this.services.get(id) || null; }
  list() { return [...this.services.values()]; }
  running() { return this.list().filter((s) => s.state === 'running'); }

  createUnit(id, options = {}) {
    const unit = new MintInitUnit(this, { id, ...options });
    this.units.set(id, unit);
    return unit;
  }

  getUnit(id) { return this.units.get(id) || null; }

  unitStatus() {
    return [...this.units.values()].map((unit) => unit.status());
  }

  status() {
    return {
      uptime: performance.now() - this.startedAt,
      total: this.services.size,
      running: this.running().length,
      services: this.list(),
      units: this.unitStatus(),
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  recentEvents(limit = 20) {
    return this.events.slice(-limit);
  }
}
