/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · lithium.mjs
   MintLithium: a tiny power & performance cell. Samples the frame
   rate, memory, battery (when the browser exposes it) and network.
   ═══════════════════════════════════════════════════════════════ */

export class MintLithium {
  constructor() {
    this.startedAt = performance.now();
    this.fps = 0;
    this.frames = 0;
    this.lastSample = performance.now();
    this.running = false;
    this.listeners = new Set();
    this.battery = null;
    this._raf = null;
    this._onOnline = () => this._emit();
    this._onOffline = () => this._emit();
  }

  start() {
    if (this.running) return;
    this.running = true;
    addEventListener('online', this._onOnline);
    addEventListener('offline', this._onOffline);
    this._loop = () => {
      if (!this.running) return;
      if (document.visibilityState === 'visible') {
        this.frames++;
        const now = performance.now();
        if (now - this.lastSample >= 1000) {
          this.fps = Math.round((this.frames * 1000) / (now - this.lastSample));
          this.frames = 0;
          this.lastSample = now;
          this._emit();
        }
      }
      this._raf = requestAnimationFrame(this._loop);
    };
    this._raf = requestAnimationFrame(this._loop);
    this._initBattery();
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
    removeEventListener('online', this._onOnline);
    removeEventListener('offline', this._onOffline);
  }

  async _initBattery() {
    if (!navigator.getBattery) return;
    try {
      this.battery = await navigator.getBattery();
      this.battery.addEventListener('levelchange', () => this._emit());
      this.battery.addEventListener('chargingchange', () => this._emit());
      this._emit();
    } catch { /* battery is optional */ }
  }

  memory() {
    const mem = performance.memory;
    return mem ? { used: mem.usedJSHeapSize, total: mem.totalJSHeapSize, limit: mem.jsHeapSizeLimit } : null;
  }

  snapshot() {
    return {
      fps: this.fps || 60,
      measuredFps: this.fps,
      frames: this.frames,
      memory: this.memory(),
      battery: this.battery ? { level: this.battery.level, charging: this.battery.charging } : null,
      online: navigator.onLine,
      cores: navigator.hardwareConcurrency || 1,
      uptime: performance.now() - this.startedAt,
      visibility: document.visibilityState,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    const snap = this.snapshot();
    for (const fn of this.listeners) {
      try { fn(snap); } catch (err) { console.error(err); }
    }
  }
}
