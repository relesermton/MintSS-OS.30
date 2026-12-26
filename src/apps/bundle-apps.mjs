/* MintSS OS 3.0 · extra real apps bundle */
import { h, iconEl, formatBytes, escapeHTML } from '../os/ui.mjs';

const notesApp = {
  id: 'mintnotes',
  name: 'MintNotes',
  icon: 'file-text',
  color: '#fbbf24',
  description: 'Quick notes saved to MintFS',
  singleton: true,
  width: 640, height: 480, minWidth: 380, minHeight: 280,
  mount(win, os) {
    const path = '/Home/Documents/Notes/quick-notes.txt';
    const area = h('textarea', { class: 'field ph-notes', placeholder: 'Write notes...' });
    const status = h('span', { class: 'muted' }, '');
    const load = () => { try { area.value = os.fs.exists(path) ? os.fs.read(path) : ''; status.textContent = 'Loaded.'; } catch (e) { status.textContent = e.message; } };
    const save = () => { try { os.fs.write(path, area.value); status.textContent = 'Saved to ' + path; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('file-text', 13), 'MintNotes'),
        h('button', { class: 'btn', type: 'button', onclick: load }, iconEl('refresh', 13), 'Reload'),
        h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save'),
        h('span', { class: 'grow' }), status
      ),
      area
    ));
    load();
  }
};

const todoApp = {
  id: 'minttodo',
  name: 'MintTodo',
  icon: 'check',
  color: '#34d399',
  description: 'Simple checklist saved locally',
  singleton: true,
  width: 520, height: 520, minWidth: 340, minHeight: 300,
  mount(win, os) {
    const key = 'minttodo.items';
    let items = [];
    try { items = JSON.parse(os.storage.get(key) || '[]'); } catch (_e) { items = []; }
    const list = h('div', { class: 'todo-list' });
    const input = h('input', { class: 'field', type: 'text', placeholder: 'Add a task…' });
    const status = h('span', { class: 'muted' }, '');
    const persist = () => { os.storage.set(key, JSON.stringify(items)); };
    const render = () => {
      list.replaceChildren();
      items.forEach((it, idx) => {
        const cb = h('input', { type: 'checkbox' });
        cb.checked = !!it.done;
        cb.addEventListener('change', () => { it.done = cb.checked; persist(); render(); });
        const del = h('button', { class: 'icon-btn', type: 'button', title: 'Remove' }, iconEl('x', 13));
        del.addEventListener('click', () => { items.splice(idx, 1); persist(); render(); });
        list.append(h('div', { class: 'todo-row' + (it.done ? ' done' : '') }, cb, h('span', { class: 'todo-text' }, it.text), del));
      });
      status.textContent = items.filter(i=>!i.done).length + ' open / ' + items.length + ' total';
    };
    const add = () => {
      const v = input.value.trim();
      if (!v) return;
      items.push({ text: v, done: false });
      input.value = '';
      persist(); render();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('check', 13), 'MintTodo'),
        input,
        h('button', { class: 'btn primary', type: 'button', onclick: add }, iconEl('plus', 13), 'Add'),
        h('span', { class: 'grow' }), status
      ),
      list
    ));
    render();
  }
};

const stopwatchApp = {
  id: 'mintstopwatch',
  name: 'MintStopwatch',
  icon: 'clock',
  color: '#38bdf8',
  description: 'Stopwatch with laps',
  singleton: true,
  width: 420, height: 460, minWidth: 320, minHeight: 300,
  mount(win) {
    let start = 0, elapsed = 0, running = false, timer = null;
    const face = h('div', { class: 'sw-face' }, '00:00.0');
    const laps = h('div', { class: 'todo-list' });
    const fmt = (ms) => {
      const t = Math.floor(ms / 100);
      const m = Math.floor(t / 600); const s = Math.floor((t % 600) / 10); const d = t % 10;
      return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0') + '.' + d;
    };
    const tick = () => { const ms = elapsed + (running ? Date.now() - start : 0); face.textContent = fmt(ms); };
    const startStop = () => {
      if (running) { elapsed += Date.now() - start; running = false; clearInterval(timer); timer = null; }
      else { start = Date.now(); running = true; timer = setInterval(tick, 100); }
      tick();
    };
    const reset = () => { running = false; clearInterval(timer); timer = null; elapsed = 0; laps.replaceChildren(); tick(); };
    const lap = () => { const ms = elapsed + (running ? Date.now() - start : 0); laps.prepend(h('div', { class: 'todo-row' }, h('span', { class: 'todo-text' }, 'Lap ' + (laps.children.length + 1)), h('span', { class: 'muted' }, fmt(ms)))); };
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('clock', 13), 'MintStopwatch'),
        h('button', { class: 'btn primary', type: 'button', onclick: startStop }, 'Start/Stop'),
        h('button', { class: 'btn', type: 'button', onclick: lap }, 'Lap'),
        h('button', { class: 'btn', type: 'button', onclick: reset }, 'Reset')
      ),
      face, laps
    ));
    win.onClose(() => { if (timer) clearInterval(timer); });
  }
};

const jsonApp = {
  id: 'mintjson',
  name: 'MintJSON',
  icon: 'code',
  color: '#a78bfa',
  description: 'Format and validate JSON',
  singleton: false,
  width: 720, height: 520, minWidth: 420, minHeight: 320,
  mount(win) {
    const input = h('textarea', { class: 'field ph-notes', placeholder: '{"hello":"mint"}' });
    const out = h('textarea', { class: 'field ph-notes', placeholder: 'Formatted output…', readonly: true });
    const status = h('span', { class: 'muted' }, '');
    const format = () => { try { out.value = JSON.stringify(JSON.parse(input.value), null, 2); status.textContent = 'Valid JSON.'; } catch (e) { out.value = ''; status.textContent = 'Invalid JSON: ' + e.message; } };
    const minify = () => { try { out.value = JSON.stringify(JSON.parse(input.value)); status.textContent = 'Minified.'; } catch (e) { out.value = ''; status.textContent = 'Invalid JSON: ' + e.message; } };
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('code', 13), 'MintJSON'),
        h('button', { class: 'btn primary', type: 'button', onclick: format }, 'Format'),
        h('button', { class: 'btn', type: 'button', onclick: minify }, 'Minify'),
        h('span', { class: 'grow' }), status
      ),
      h('div', { class: 'json-split' }, input, out)
    ));
  }
};

const syslogApp = {
  id: 'mintlog',
  name: 'MintLog',
  icon: 'file-text',
  color: '#94a3b8',
  description: 'View MintInit service log events',
  singleton: true,
  width: 760, height: 520, minWidth: 460, minHeight: 320,
  mount(win, os) {
    const box = h('div', { class: 'log-box' });
    const render = () => {
      const events = os.init.recentEvents(200);
      box.replaceChildren();
      events.slice().reverse().forEach(ev => {
        box.append(h('div', { class: 'log-row' },
          h('span', { class: 'log-time' }, new Date(ev.at).toLocaleTimeString()),
          h('span', { class: 'log-svc' }, ev.service || 'system'),
          h('span', { class: 'log-msg' }, ev.message)
        ));
      });
      if (!events.length) box.append(h('div', { class: 'muted' }, 'No events yet.'));
    };
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('file-text', 13), 'MintLog'),
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('span', { class: 'grow' }), h('span', { class: 'muted' }, 'MintInit events')
      ),
      box
    ));
    render();
  }
};

const aboutApp = {
  id: 'mintabout',
  name: 'MintAbout',
  icon: 'info',
  color: '#34d399',
  description: 'About this MintSS system',
  singleton: true,
  width: 520, height: 420, minWidth: 360, minHeight: 280,
  mount(win, os) {
    const id = os.identity.info();
    const k = os.kernelInfo.info;
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'about-hero' },
        h('div', { class: 'about-logo' }, iconEl('leaf', 28)),
        h('h2', {}, id.name + ' ' + id.version),
        h('p', { class: 'muted' }, '"' + id.codename + '" · ' + k.name + ' ' + k.version),
        h('p', { class: 'muted' }, 'A browser-based desktop OS. Everything lives in your browser.')
      ),
      h('div', { class: 'mw-rows' },
        h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, 'Apps'), h('span', { class: 'mw-v' }, String(os.apps.length))),
        h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, 'Services'), h('span', { class: 'mw-v' }, os.init.status().running + '/' + os.init.status().total + ' running')),
        h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, 'Platform'), h('span', { class: 'mw-v' }, navigator.platform || 'Web'))
      )
    ));
  }
};

export const BUNDLE_APPS = [notesApp, todoApp, stopwatchApp, jsonApp, syslogApp, aboutApp];
