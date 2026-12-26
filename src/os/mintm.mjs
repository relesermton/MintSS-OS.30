/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintm.mjs
   MintM: the machine monitor. Turns open MintWM windows into a
   process table and exposes services + telemetry in one snapshot.
   ═══════════════════════════════════════════════════════════════ */

export class MintM {
  constructor({ init, wm, lithium, fs } = {}) {
    this.init = init;
    this.wm = wm;
    this.lithium = lithium;
    this.fs = fs;
    this.startedAt = performance.now();
    this.pids = new Map();
    this.nextPid = 101;
  }

  pidFor(id) {
    if (!this.pids.has(id)) this.pids.set(id, this.nextPid++);
    return this.pids.get(id);
  }

  processes() {
    return (this.wm?.list?.() || [])
      .map((win) => ({
        pid: this.pidFor(win.id),
        id: win.id,
        appId: win.appId,
        title: win.title,
        state: win.minimized ? 'sleeping' : win.focused ? 'running' : 'idle',
        focused: win.focused,
        minimized: win.minimized,
        maximized: win.maximized,
      }))
      .sort((a, b) => a.pid - b.pid);
  }

  services() {
    return (this.init?.list?.() || []).map((svc) => ({
      id: svc.id, name: svc.name, state: svc.state, pid: svc.pid, critical: svc.critical,
    }));
  }

  snapshot() {
    const lithium = this.lithium?.snapshot?.() || {};
    return {
      processes: this.processes(),
      services: this.services(),
      fps: lithium.fps ?? null,
      memory: lithium.memory ?? null,
      battery: lithium.battery ?? null,
      online: lithium.online ?? navigator.onLine,
      uptime: performance.now() - this.startedAt,
      windows: this.wm?.list?.().length || 0,
      serviceCount: this.init?.running?.().length || 0,
      files: this.fs?.usage?.().files ?? 0,
    };
  }

  focus(id) { this.wm?.focus?.(id); }
  close(id) { return this.wm?.close?.(id); }
}
