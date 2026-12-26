/* MintSS OS 3.0 · MintWASM Lab */

import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintwasm',
  name: 'MintWASM',
  icon: 'cpu',
  color: '#8b5cf6',
  description: 'Run WebAssembly modules in your browser',
  optional: true,
  width: 760,
  height: 570,
  minWidth: 460,
  minHeight: 360,

  mount(win, os) {
    const status = h('span', { class: 'mj-status' }, os.mintwasm.supported ? 'WebAssembly ready' : 'WebAssembly unavailable');
    const exportsHost = h('div', { class: 'wasm-exports' });
    const fileName = h('span', { class: 'wasm-file-name' }, 'No module loaded');
    const demoResult = h('span', { class: 'wasm-result' }, '–');
    const logEl = h('div', { class: 'wasm-log', role: 'log', 'aria-live': 'polite' });
    const fileInput = h('input', { type: 'file', accept: '.wasm,application/wasm', style: 'display:none' });

    const log = (text, cls = '') => {
      const line = h('div', { class: `wasm-log-line ${cls}`.trim() });
      line.textContent = text;
      logEl.append(line);
      logEl.scrollTop = logEl.scrollHeight;
    };

    const callExport = (name, fn, input, resultEl) => {
      try {
        const args = fn.length
          ? input.value.split(',').map((s) => Number(s.trim() || '0'))
          : [];
        if (args.some((n) => Number.isNaN(n))) throw new Error('Arguments must be numbers');
        const result = fn(...args);
        resultEl.textContent = String(result);
        log(`${name}(${args.join(', ')}) → ${result}`, 'ok');
      } catch (err) {
        resultEl.textContent = 'error';
        log(`${name}: ${err.message}`, 'err');
      }
    };

    const renderExports = (exports) => {
      exportsHost.replaceChildren();
      const entries = Object.entries(exports || {});
      if (!entries.length) {
        exportsHost.append(h('div', { class: 'empty-state' }, iconEl('cpu', 34), h('strong', {}, 'No exports'), h('span', {}, 'This module does not export anything.')));
        return;
      }
      for (const [name, value] of entries) {
        if (typeof value === 'function') {
          const input = h('input', {
            class: 'field wasm-args',
            value: Array.from({ length: value.length }, () => '0').join(', '),
            placeholder: value.length ? `${value.length} argument${value.length === 1 ? '' : 's'}` : 'no arguments',
            'aria-label': `Arguments for ${name}`,
          });
          const resultEl = h('span', { class: 'wasm-result' }, '–');
          const callBtn = h('button', { class: 'btn', type: 'button', onclick: () => callExport(name, value, input, resultEl) }, 'Call');
          exportsHost.append(h('div', { class: 'wasm-export-row' },
            h('span', { class: 'wasm-fn' }, iconEl('code', 12), name, h('em', {}, `(${value.length})`)),
            input, callBtn, resultEl
          ));
        } else if (value instanceof WebAssembly.Memory) {
          exportsHost.append(h('div', { class: 'wasm-export-row' },
            h('span', { class: 'wasm-fn' }, iconEl('database', 12), name, h('em', {}, 'memory')),
            h('span', { class: 'wasm-meta' }, `${value.buffer.byteLength.toLocaleString()} bytes · ${value.buffer.byteLength / 65536} pages`)
          ));
        } else if (typeof WebAssembly.Global !== 'undefined' && value instanceof WebAssembly.Global) {
          exportsHost.append(h('div', { class: 'wasm-export-row' },
            h('span', { class: 'wasm-fn' }, iconEl('cpu', 12), name, h('em', {}, 'global')),
            h('span', { class: 'wasm-meta' }, String(value.value))
          ));
        } else if (typeof WebAssembly.Table !== 'undefined' && value instanceof WebAssembly.Table) {
          exportsHost.append(h('div', { class: 'wasm-export-row' },
            h('span', { class: 'wasm-fn' }, iconEl('grid', 12), name, h('em', {}, 'table')),
            h('span', { class: 'wasm-meta' }, `${value.length} entries`)
          ));
        }
      }
    };

    const loadBytes = async (bytes, label) => {
      fileName.textContent = label;
      status.textContent = 'instantiating…';
      try {
        const { exports } = await os.mintwasm.instantiate(bytes, { env: { log: (...args) => log(`[wasm] ${args.join(' ')}`, 'dim') } });
        renderExports(exports);
        status.textContent = 'module ready';
        log(`Loaded ${label} (${bytes.byteLength.toLocaleString()} bytes)`, 'ok');
      } catch (err) {
        status.textContent = 'load failed';
        log(`Could not instantiate: ${err.message}`, 'err');
      }
    };

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const bytes = new Uint8Array(await file.arrayBuffer());
      loadBytes(bytes, file.name);
      fileInput.value = '';
    });

    const runDemo = async () => {
      try {
        const exports = await os.mintwasm.loadDemo();
        demoResult.textContent = String(exports.add(21, 21));
        renderExports(exports);
        fileName.textContent = 'mint-demo.wasm';
        status.textContent = 'demo loaded';
        log('mint-demo.wasm: add(21, 21) = 42', 'ok');
      } catch (err) {
        demoResult.textContent = 'error';
        log(err.message, 'err');
      }
    };

    const root = h('div', { class: 'app wasm-app' },
      h('div', { class: 'app-toolbar' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: runDemo }, iconEl('play', 13), 'Run demo'),
        h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, iconEl('folder-open', 13), 'Load .wasm'),
        fileInput,
        h('span', { class: 'grow' }),
        status
      ),
      h('div', { class: 'wasm-body' },
        h('div', { class: 'wasm-hero' },
          h('div', { class: 'wasm-hero-icon' }, iconEl('cpu', 26)),
          h('div', {},
            h('h2', {}, 'MintWASM Lab'),
            h('p', {}, 'WebAssembly runs at near-native speed, right here in your browser. Load a .wasm module or try the built-in demo.'),
            h('div', { class: 'row', style: 'margin-top:8px' },
              h('span', { class: 'pill accent' }, os.mintwasm.supported ? 'WebAssembly supported' : 'WebAssembly unavailable'),
              h('span', { class: 'pill' }, 'isolated module'),
              h('span', { class: 'pill' }, 'numeric exports')
            )
          )
        ),
        h('div', { class: 'wasm-card' },
          h('div', { class: 'wasm-card-head' },
            h('span', {}, iconEl('sparkles', 13), ' Built-in demo'),
            h('span', { class: 'muted' }, 'add(i32, i32) → i32')
          ),
          h('div', { class: 'wasm-demo-row' },
            h('code', {}, 'add(21, 21)'),
            h('span', { class: 'wasm-eq' }, '='),
            demoResult,
            h('button', { class: 'btn', type: 'button', onclick: runDemo }, 'Run')
          )
        ),
        h('div', { class: 'wasm-card wasm-module-card' },
          h('div', { class: 'wasm-card-head' },
            h('span', {}, iconEl('cpu', 13), ' Module exports'),
            fileName
          ),
          exportsHost
        ),
        h('div', { class: 'wasm-card' },
          h('div', { class: 'wasm-card-head' }, h('span', {}, iconEl('terminal', 13), ' Output')),
          logEl
        )
      ),
      h('div', { class: 'app-statusbar' },
        h('span', {}, 'MintWASM runtime'),
        h('span', {}, `${os.mintwasm.runs} instantiations`),
        h('span', { class: 'grow' }),
        h('span', {}, 'WebAssembly · sandboxed by the browser')
      )
    );
    win.body.append(root);

    renderExports({});
    log('MintWASM ready. Try the demo or load a .wasm file.', 'dim');
  },
};
