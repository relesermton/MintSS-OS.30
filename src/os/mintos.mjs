/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintos.mjs
   MintOS identity: the product profile that ties the kernel,
   version registry and init system together.
   ═══════════════════════════════════════════════════════════════ */

export class MintOSIdentity {
  constructor({ ver, kernel, init, host = 'browser' } = {}) {
    this.ver = ver;
    this.kernel = kernel;
    this.init = init;
    this.host = host;
    this.startedAt = performance.now();
  }

  info() {
    const kernel = this.kernel?.snapshot?.() || {};
    const version = this.ver?.info?.() || {};
    return {
      name: 'MintSS OS',
      short: 'MintOS',
      version: version.version || '3.0.0',
      codename: version.codename || 'Minty',
      vendor: 'MintSS Systems',
      kernel: kernel.name || 'MintKernel',
      kernelVersion: kernel.version || '3.0.0-mint',
      arch: kernel.arch || 'web',
      shell: 'MintShell',
      wm: 'MintWM',
      host: this.host,
      locale: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      services: this.init?.running?.().length || 0,
      uptime: performance.now() - this.startedAt,
    };
  }

  summary() {
    const i = this.info();
    return `${i.name} ${i.version} “${i.codename}” · ${i.kernel} ${i.kernelVersion} · ${i.services} services`;
  }
}
