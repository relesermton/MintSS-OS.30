/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintbootx64.mjs
   MintBootX64: the x86_64 boot stage of the Mint boot chain. In a
   browser this is a themed boot stage, not native x64 execution.
   ═══════════════════════════════════════════════════════════════ */

export class MintBootX64 {
  constructor() {
    this.name = 'MintBootX64';
    this.arch = 'x86_64';
    this.stage = 'stage2';
    this.mode = 'long mode';
    this.emulated = true;
    this.handoff = false;
    this.kernel = null;
    this.startedAt = performance.now();
  }

  firmware() {
    const platform = navigator.userAgentData?.platform || navigator.platform || 'Web';
    if (/mac/i.test(platform)) return 'Apple EFI · web bridge';
    if (/win/i.test(platform)) return 'UEFI-compatible · web bridge';
    return 'UEFI-compatible · web bridge';
  }

  info() {
    return {
      name: this.name,
      arch: this.arch,
      stage: this.stage,
      mode: this.mode,
      emulated: this.emulated,
      firmware: this.firmware(),
      handoff: this.handoff,
      kernel: this.kernel,
      note: 'Browser boot stage. No native x64 code is executed.',
      uptime: performance.now() - this.startedAt,
    };
  }

  handoffTo(kernel = 'MintKernel') {
    this.handoff = true;
    this.kernel = kernel;
    this.handoffAt = performance.now();
    return this.info();
  }

  status() {
    return { ...this.info(), handedOff: this.handoff };
  }
}
