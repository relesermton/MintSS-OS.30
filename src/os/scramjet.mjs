/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · scramjet.mjs
   MintScramjet: Scramjet-backed frames for MintWeb. Pages load
   through the Scramjet controller (service-worker interception +
   WASM rewriting over a WISP transport) instead of a raw iframe,
   so sites that block embedding (X-Frame-Options / CSP) render.

   Assets are vendored in assets/scramjet/ (see its README).
   Routing lives in MintSS's sw.js, which imports the controller
   SW and delegates matching requests to it.

   Usage:
     const frame = await os.scramjet.loadInto(iframeEl);
     frame.go('https://example.com');
   The WISP server URL defaults to Scramjet playground's public
   endpoint and can be overridden (MintWeb start page), e.g. to a
   local server/wisp.mjs instance.
   ═══════════════════════════════════════════════════════════════ */

const DEFAULT_WISP_URL = 'wss://anura.pro/';
const WISP_STORAGE_KEY = 'scramjetWisp';

function assetUrl(file) {
  const base = typeof document !== 'undefined' ? document.baseURI : './';
  return new URL(`./assets/scramjet/${file}`, base).href;
}

function sjPrefixPath() {
  const base = typeof document !== 'undefined' ? document.baseURI : './';
  return new URL('./~/sj/', base).pathname;
}

export function normalizeWispUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) throw new TypeError('Wisp URL is required.');
  let normalized = trimmed;
  if (!normalized.startsWith('ws://') && !normalized.startsWith('wss://')) {
    normalized = `ws://${normalized}`;
  }
  const parsed = new URL(normalized);
  if (!parsed.pathname || parsed.pathname === '') parsed.pathname = '/';
  if (!parsed.pathname.endsWith('/')) parsed.pathname += '/';
  return parsed.toString();
}

export class MintScramjet {
  constructor(storage = null) {
    this.name = 'MintScramjet';
    this.storage = storage;
    this.ready = false;
    this.failed = null;
    this.controller = null;
    this.transport = null;
    this.frame = null;
    this.frameElement = null;
    this._initPromise = null;
    this._scripts = new Set();
  }

  getWispUrl() {
    try {
      const stored = this.storage?.getItem?.(WISP_STORAGE_KEY);
      if (stored) return normalizeWispUrl(stored);
    } catch { /* fall through to default */ }
    return normalizeWispUrl(DEFAULT_WISP_URL);
  }

  setWispUrl(value) {
    const url = normalizeWispUrl(value);
    try { this.storage?.setItem?.(WISP_STORAGE_KEY, url); } catch { /* storage unavailable */ }
    if (this.controller && this.transport) {
      const Cls = this._transportClass();
      if (Cls) {
        this.transport = new Cls({ wisp: url });
        this.controller.setTransport(this.transport);
      }
    }
    return url;
  }

  _transportClass() {
    const T = globalThis.LibcurlTransport;
    return T?.LibcurlClient || T?.default || (typeof T === 'function' ? T : null) || globalThis.LibcurlClient || null;
  }

  _loadScript(file) {
    const src = assetUrl(file);
    if (this._scripts.has(src)) return Promise.resolve();
    this._scripts.add(src);
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Could not load ${file}`));
      document.head.append(el);
    });
  }

  async _waitForServiceWorker(registration) {
    // If an updated worker is installing/waiting, let it finish first —
    // posting init to the about-to-be-replaced worker loses the "ready"
    // handshake forever (that worker never activates the controller).
    const pending = registration.installing || registration.waiting;
    if (pending) {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 15000);
        pending.addEventListener('statechange', () => {
          if (pending.state === 'activated' || pending.state === 'redundant') {
            clearTimeout(timer);
            resolve();
          }
        });
      });
    }
    const current = () => navigator.serviceWorker.controller || registration.active || null;
    if (current()) return current();
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
      }),
      new Promise((resolve) => setTimeout(resolve, 10000)),
    ]);
    return current();
  }

  async _waitControllerReady(controller) {
    await Promise.race([
      controller.wait(),
      new Promise((resolve, reject) => setTimeout(
        () => reject(new Error('Scramjet controller timed out (service worker handshake).')),
        12000,
      )),
    ]);
  }

  init() {
    if (this.ready) return Promise.resolve(this);
    if (this._initPromise) return this._initPromise;
    this._initPromise = (async () => {
      if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
        throw new Error('Service workers are unavailable in this browser.');
      }
      const swUrl = new URL('./sw.js', document.baseURI).href;
      const registration = await navigator.serviceWorker.register(swUrl);
      const sw = await this._waitForServiceWorker(registration);
      if (!sw) throw new Error('Service worker is not active yet — reload MintSS and try again.');

      await this._loadScript('scramjet.js');
      await this._loadScript('controller.api.js');
      await this._loadScript('libcurl-transport.js');

      const Controller = globalThis.$scramjetController?.Controller;
      if (!Controller) throw new Error('Scramjet controller failed to load.');
      const Transport = this._transportClass();
      if (!Transport) throw new Error('Scramjet transport failed to load.');

      // One retry: if the first handshake raced a service-worker update,
      // the now-active worker answers the second controller immediately.
      let lastError = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          this.transport = new Transport({ wisp: this.getWispUrl() });
          this.controller = new Controller({
            serviceworker: sw,
            transport: this.transport,
            config: {
              prefix: sjPrefixPath(),
              scramjetPath: assetUrl('scramjet.js'),
              injectPath: assetUrl('controller.inject.js'),
              wasmPath: assetUrl('scramjet.wasm'),
            },
          });
          await this._waitControllerReady(this.controller);
          lastError = null;
          break;
        } catch (err) {
          lastError = err;
          this.controller = null;
        }
      }
      if (lastError) throw lastError;
      this.ready = true;
      this.failed = null;
      return this;
    })().catch((err) => {
      this._initPromise = null;
      this.failed = err;
      throw err;
    });
    return this._initPromise;
  }

  async loadInto(iframeEl) {
    await this.init();
    if (this.frame && this.frameElement === iframeEl) return this.frame;
    this.frame = this.controller.createFrame(iframeEl);
    this.frameElement = iframeEl;
    return this.frame;
  }

  go(url) {
    if (!this.frame) return false;
    this.frame.go(url);
    return true;
  }

  reload() {
    if (!this.frame) return false;
    this.frame.reload();
    return true;
  }

  back() {
    if (!this.frame) return false;
    this.frame.back();
    return true;
  }

  forward() {
    if (!this.frame) return false;
    this.frame.forward();
    return true;
  }
}

export default MintScramjet;
