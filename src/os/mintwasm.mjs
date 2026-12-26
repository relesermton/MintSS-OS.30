/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintwasm.mjs
   MintWASM: a small WebAssembly loader with a built-in demo.
   ═══════════════════════════════════════════════════════════════ */

/** A tiny valid module exporting add(i32, i32) -> i32. */
export const DEMO_WASM_B64 = 'AGFzbQEAAAABBwFgAn9/AX8DAgEABwcBA2FkZAAACgkBBwAgACABags=';

export function base64ToBytes(b64) {
  const bin = atob(String(b64).trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export class MintWASM {
  constructor() {
    this.supported = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
    this.runs = 0;
    this.lastModule = null;
  }

  async instantiate(source, imports = {}) {
    if (!this.supported) throw new Error('WebAssembly is not available in this browser');
    let bytes;
    if (source instanceof Uint8Array) bytes = source;
    else if (source instanceof ArrayBuffer) bytes = new Uint8Array(source);
    else if (ArrayBuffer.isView(source)) bytes = new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
    else if (typeof source === 'string') bytes = base64ToBytes(source);
    else throw new Error('MintWASM: expected bytes, base64, ArrayBuffer or Uint8Array');

    const importsWithLog = {
      ...imports,
      env: {
        ...(imports.env || {}),
        log: imports.env?.log || ((...args) => console.log('[wasm]', ...args)),
      },
    };
    const { instance, module } = await WebAssembly.instantiate(bytes, importsWithLog);
    this.runs++;
    this.lastModule = module;
    return { instance, module, exports: instance.exports };
  }

  async loadDemo() {
    const { instance } = await this.instantiate(base64ToBytes(DEMO_WASM_B64));
    return instance.exports;
  }
}
