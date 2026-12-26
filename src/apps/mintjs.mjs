/* MintSS OS 3.0 · MintJS playground */

import { h, iconEl, promptDialog } from '../os/ui.mjs';

const SAMPLES = [
  {
    name: 'Playground',
    code: `// MintJS playground · return a value to show it
const berries = [3, 7, 12, 21];
const doubled = berries.map(n => n * 2);
console.log('doubled:', doubled);
return doubled.reduce((a, b) => a + b, 0);`,
  },
  {
    name: 'Fibonacci',
    code: `// The first 12 Fibonacci numbers
const fib = [0, 1];
while (fib.length < 12) fib.push(fib.at(-1) + fib.at(-2));
console.log(fib.join(', '));
return fib.at(-1);`,
  },
  {
    name: 'Object play',
    code: `const os = { name: 'MintSS', version: '3.0', fresh: true };
const apps = ['Files', 'Terminal', 'MintJS'];
console.log(os);
console.log('apps:', apps);
return { ...os, apps };`,
  },
];

export default {
  id: 'mintjs',
  name: 'MintJS',
  icon: 'code',
  color: '#f59e0b',
  description: 'A sandboxed JavaScript playground',
  optional: true,
  width: 820,
  height: 560,
  minWidth: 480,
  minHeight: 340,

  mount(win, os) {
    const code = h('textarea', {
      class: 'mj-code', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off',
      'aria-label': 'MintJS code',
    });
    code.value = SAMPLES[0].code;

    const output = h('div', { class: 'mj-output', role: 'log', 'aria-live': 'polite' });
    const status = h('span', { class: 'mj-status' }, 'ready');
    const runs = h('span', {}, '0 runs');
    const runBtn = h('button', { class: 'btn btn-primary', type: 'button' }, iconEl('play', 13), 'Run');
    const sampleSelect = h('select', { class: 'select mj-sample', 'aria-label': 'Load a sample' },
      SAMPLES.map((s, i) => h('option', { value: String(i) }, s.name))
    );
    let lastPath = '/Home/Projects/playground.mjs';
    let busy = false;

    const line = (text = '', cls = '') => {
      const el = h('div', { class: `mj-line ${cls}`.trim() });
      el.textContent = text;
      output.append(el);
      output.scrollTop = output.scrollHeight;
      return el;
    };

    const clear = () => { output.replaceChildren(); };

    const run = async () => {
      if (busy) return;
      busy = true;
      runBtn.disabled = true;
      status.textContent = 'running…';
      clear();
      line('$ mintjs run', 'mj-dim');
      try {
        const res = await os.mintjs.run(code.value);
        for (const log of res.logs) line(log.text, log.level === 'error' ? 'mj-err' : log.level === 'warn' ? 'mj-warn' : '');
        if (res.result !== undefined) line(`→ ${res.result}`, 'mj-result');
        status.textContent = `done · ${res.duration.toFixed(0)} ms`;
      } catch (err) {
        for (const log of err.logs || []) line(log.text, log.level === 'error' ? 'mj-err' : '');
        line(err.message, 'mj-err');
        status.textContent = 'error';
      } finally {
        busy = false;
        runBtn.disabled = false;
        runs.textContent = `${os.mintjs.runs} run${os.mintjs.runs === 1 ? '' : 's'}`;
      }
    };

    const openFile = async () => {
      const path = await promptDialog({ title: 'Open a script', message: 'Path in MintFS', value: lastPath, confirmLabel: 'Open' });
      if (!path) return;
      try {
        const content = os.fs.read(path);
        code.value = content;
        lastPath = os.fs.normalize(path);
        status.textContent = `opened ${lastPath.replace(/^\/Home/, '~')}`;
      } catch (err) {
        os.notify({ title: 'Could not open', message: err.message, icon: 'alert' });
      }
    };

    const saveFile = async () => {
      const path = await promptDialog({ title: 'Save script', message: 'Path in MintFS', value: lastPath, confirmLabel: 'Save' });
      if (!path) return;
      try {
        lastPath = os.fs.write(path, code.value);
        status.textContent = `saved ${lastPath.replace(/^\/Home/, '~')}`;
        os.notify({ title: 'Script saved', message: lastPath.replace(/^\/Home/, '~'), icon: 'save', timeout: 2600 });
      } catch (err) {
        os.notify({ title: 'Could not save', message: err.message, icon: 'alert' });
      }
    };

    runBtn.addEventListener('click', run);
    sampleSelect.addEventListener('change', () => {
      code.value = SAMPLES[Number(sampleSelect.value)].code;
      status.textContent = 'sample loaded';
    });
    code.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = code.selectionStart;
        code.setRangeText('  ', start, code.selectionEnd, 'end');
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        run();
      }
    });

    const toolbar = h('div', { class: 'app-toolbar' },
      runBtn,
      sampleSelect,
      h('span', { class: 'toolbar-sep' }),
      h('button', { class: 'icon-btn', type: 'button', title: 'Open script', 'aria-label': 'Open script', onclick: openFile }, iconEl('folder-open', 15)),
      h('button', { class: 'icon-btn', type: 'button', title: 'Save script', 'aria-label': 'Save script', onclick: saveFile }, iconEl('save', 15)),
      h('span', { class: 'grow' }),
      status
    );

    const root = h('div', { class: 'app mintjs-app' },
      toolbar,
      h('div', { class: 'mj-body' },
        h('div', { class: 'mj-pane mj-editor' },
          h('div', { class: 'mj-pane-head' }, iconEl('code', 12), 'script.mjs', h('span', { class: 'mj-pane-tag' }, 'sandboxed')),
          code
        ),
        h('div', { class: 'mj-pane mj-console' },
          h('div', { class: 'mj-pane-head' }, iconEl('terminal', 12), 'Console',
            h('button', { class: 'icon-btn', type: 'button', title: 'Clear console', 'aria-label': 'Clear console', onclick: clear }, iconEl('trash', 13))
          ),
          output
        )
      ),
      h('div', { class: 'app-statusbar' },
        h('span', {}, 'MintJS runtime'),
        h('span', {}, 'Ctrl+Enter to run'),
        h('span', { class: 'grow' }),
        runs,
        h('span', {}, 'isolated iframe')
      )
    );
    win.body.append(root);
    code.focus();
  },
};
