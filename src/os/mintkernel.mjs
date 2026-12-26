/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintkernel.mjs
   MintKernel: the web kernel's identity, uptime and capabilities.
   ═══════════════════════════════════════════════════════════════ */

export const KERNEL_INFO = Object.freeze({
  name: 'MintKernel',
  version: '3.0.0-mint',
  arch: 'web',
  scheduler: 'event-loop',
  shell: 'MintShell',
  wm: 'MintWM',
});

function detectCapabilities() {
  const storage = (() => {
    try {
      localStorage.setItem('mintss3.__probe__', '1');
      localStorage.removeItem('mintss3.__probe__');
      return true;
    } catch { return false; }
  })();
  let webgl = false;
  try { webgl = !!document.createElement('canvas').getContext('webgl2'); } catch { /* no webgl */ }
  return {
    wasm: typeof WebAssembly === 'object',
    serviceWorker: 'serviceWorker' in navigator,
    storage,
    audio: !!(window.AudioContext || window.webkitAudioContext),
    workers: typeof Worker !== 'undefined',
    webgl,
    clipboard: !!navigator.clipboard,
    share: !!navigator.share,
    pointerFine: matchMedia('(pointer:fine)').matches,
    touch: 'ontouchstart' in window,
    module: true,
  };
}

export class MintKernel {
  constructor() {
    this.startedAt = performance.now();
    this.info = KERNEL_INFO;
    this.capabilities = detectCapabilities();
  }

  uptime() { return performance.now() - this.startedAt; }

  capability(name) { return !!this.capabilities[name]; }

  snapshot() {
    return {
      ...KERNEL_INFO,
      uptime: this.uptime(),
      capabilities: { ...this.capabilities },
      language: navigator.language,
      cores: navigator.hardwareConcurrency || 1,
      online: navigator.onLine,
      platform: navigator.userAgentData?.platform || navigator.platform || 'web',
    };
  }
}
