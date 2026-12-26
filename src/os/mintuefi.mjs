/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintuefi.mjs
   MintUEFI: the UEFI BIOS stage of the Mint boot chain. In a
   browser this is a themed stage, not native UEFI execution.
   ═══════════════════════════════════════════════════════════════ */

export class MintUEFI {
  constructor() {
    this.name = 'MintUEFI';
    this.stage = 'uefi-bios';
    this.mode = 'web bridge';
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
      stage: this.stage,
      mode: this.mode,
      firmware: this.firmware(),
      note: 'Browser UEFI BIOS stage. No native UEFI code is executed.',
      uptime: performance.now() - this.startedAt,
    };
  }

  status() {
    return this.info();
  }
}
