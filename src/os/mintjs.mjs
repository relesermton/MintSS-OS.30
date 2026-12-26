/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintjs.mjs
   MintJS: run a snippet inside a locked-down sandbox iframe.
   The sandbox has no same-origin access, no DOM access to MintSS,
   no network (CSP), and a parent-enforced timeout.
   ═══════════════════════════════════════════════════════════════ */

export class MintJS {
  constructor() {
    this.runs = 0;
    this.active = 0;
    this.lastDuration = 0;
  }

  run(code, { timeout = 3000 } = {}) {
    this.runs++;
    this.active++;
    const started = performance.now();
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.setAttribute('title', 'MintJS sandbox');
    iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden;';
    iframe.srcdoc = `<!doctype html>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'">
<script>
  'use strict';
  const fmt = (value) => {
    if (typeof value === 'string') return value;
    if (typeof value === 'function') return '[Function ' + (value.name || 'anonymous') + ']';
    if (typeof value === 'bigint') return String(value) + 'n';
    if (value instanceof Error) return value.stack || value.message;
    try {
      const json = JSON.stringify(value, (key, val) => typeof val === 'function' ? '[Function ' + (val.name || 'anonymous') + ']' : val, 2);
      return json === undefined ? String(value) : json;
    } catch (err) {
      return String(value);
    }
  };
  const send = (message) => parent.postMessage(Object.assign({ mintjs: true }, message), '*');
  addEventListener('message', async (event) => {
    const data = event.data;
    if (!data || data.type !== 'run' || typeof data.code !== 'string') return;
    const logs = [];
    const push = (level) => (...args) => {
      logs.push({ level, text: args.map(fmt).join(' ') });
      if (logs.length > 250) logs.shift();
    };
    const console = { log: push('log'), info: push('info'), warn: push('warn'), error: push('error'), debug: push('log') };
    try {
      const fn = new Function('console', '"use strict"; return (async () => {\\n' + data.code + '\\n})();');
      const value = await fn(console);
      send({ type: 'done', logs, result: fmt(value) });
    } catch (error) {
      send({ type: 'error', logs, error: (error && (error.stack || error.message)) || String(error) });
    }
  });
</script>`;
    document.body.append(iframe);

    return new Promise((resolve, reject) => {
      let finished = false;
      const timer = setTimeout(() => {
        finish();
        reject(new Error('MintJS: execution timed out'));
      }, timeout);

      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        removeEventListener('message', onMessage);
        iframe.remove();
        this.active = Math.max(0, this.active - 1);
        this.lastDuration = performance.now() - started;
      };

      const onMessage = (event) => {
        if (event.source !== iframe.contentWindow || !event.data?.mintjs) return;
        const data = event.data;
        finish();
        if (data.type === 'error') {
          const error = new Error(data.error || 'MintJS error');
          error.logs = data.logs || [];
          reject(error);
        } else {
          resolve({ logs: data.logs || [], result: data.result, duration: performance.now() - started });
        }
      };

      addEventListener('message', onMessage);
      iframe.addEventListener('load', () => {
        iframe.contentWindow?.postMessage({ type: 'run', code: String(code) }, '*');
      }, { once: true });
    });
  }
}
