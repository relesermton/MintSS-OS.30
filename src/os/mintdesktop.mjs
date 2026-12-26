/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintdesktop.mjs
   MintDesktop: the desktop layer. Turning it on brings the
   Shell (MintShell service) up.
   ═══════════════════════════════════════════════════════════════ */

export class MintDesktop {
  constructor(init) {
    this.name = 'MintDesktop';
    this.init = init || null;
    this.shellOn = false;
  }

  turnOnShell() {
    const svc = this.init ? this.init.get('mint-shell') : null;
    if (svc && svc.state !== 'running') {
      this.init.start('mint-shell');
    }
    this.shellOn = true;
    return this.info();
  }

  info() {
    return {
      name: this.name,
      shellOn: this.shellOn,
      note: 'Desktop layer; turns on the Shell',
    };
  }

  status() {
    return this.info();
  }
}
