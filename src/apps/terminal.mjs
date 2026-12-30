/* MintSS OS 3.0 · MintShell */

import { h, basename, dirname, formatBytes } from '../os/ui.mjs';
import { WALLPAPERS, ACCENTS } from '../os/settings.mjs';

const ASCII = `       ▄▄▄▄▄
     ▄███████▄
   ▄███████████▄
  ██████▀ ▀██████
  █████     █████
  █████▄   ▄█████
   ▀███████████▀
     ▀███████▀
       ▀▀▀▀▀`;

const TIPS = [
  'Try “theme light” for a brighter MintSS.',
  'Type “neofetch” to see your system at a glance.',
  'You can “cd” into folders and “cat” any text file.',
  'Every file you make is saved in your browser.',
  '“wallpaper aurora” is a nice way to change the mood.',
  'Double-click a desktop icon for a shortcut.',
];

function byteLength(text = '') { return new TextEncoder().encode(text).length; }

function tokenize(line) {
  const parts = line.match(/"[^"]*"|'[^']*'|\S+/g) || [];
  return parts.map((t) => t.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1'));
}

function formatUptime(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h ? `${h}h ` : ''}${m}m ${s % 60}s`;
}

const TOOLS_CATALOG = [
  { id: 'appm-runner', name: 'Appm Runner', type: 'appm', desc: 'Runs and publishes .appm applications' },
  { id: 'mint-zip', name: 'MintZip (MinZip)', type: 'appm', desc: 'ZIP create/read for .appm publishing' },
  { id: 'devlopermintssstore', name: 'DevloperMintSStore', type: 'appm', desc: 'Publish apps into Mint Store' },
  { id: 'mint-fileapi', name: 'MintFileApi', type: 'fs', desc: 'Import/download files between computer and MintFS' },
  { id: 'mint-media', name: 'MintMedia', type: 'media', desc: 'View images, GIF, video and audio' },
  { id: 'mint-register', name: 'MintRegister', type: 'registry', desc: 'Registry editor for HKEY_*_MINT hives' },
];

export default {
  id: 'terminal',
  name: 'Terminal',
  icon: 'terminal',
  color: '#34d399',
  description: 'MintShell, a friendly command line',
  singleton: false,
  width: 720,
  height: 460,
  minWidth: 380,
  minHeight: 260,

  mount(win, os, options = {}) {
    const fs = os.fs;
    let cwd = options.cwd && fs.isDir(options.cwd) ? fs.normalize(options.cwd) : '/Home';
    let prevCwd = cwd;
    const history = [];
    let hIndex = 0;

    const output = h('div', { class: 'term-output', role: 'log', 'aria-live': 'polite' });
    const input = h('input', {
      class: 'term-input', type: 'text', autocomplete: 'off', spellcheck: 'false',
      'aria-label': 'Terminal command',
    });
    const promptPath = h('span', { class: 'term-path' }, '~');
    const prompt = h('span', { class: 'term-prompt-line' },
      h('span', { class: 'term-user' }, 'mint'),
      h('span', { class: 'term-host' }, '@mintss'),
      h('span', {}, ':'),
      promptPath,
      h('span', {}, '$')
    );
    const form = h('form', { class: 'term-inputline' }, prompt, input);
    const root = h('div', { class: 'app terminal-app' }, output, form);
    win.body.append(root);

    const shortPath = (p = cwd) => {
      if (p === '/Home') return '~';
      if (p.startsWith('/Home/')) return `~${p.slice(5)}`;
      return p;
    };
    const updatePrompt = () => { promptPath.textContent = shortPath(); };

    const scroll = () => { output.scrollTop = output.scrollHeight; };

    const print = (text = '', cls = '') => {
      const line = h('div', { class: `term-line ${cls}`.trim() });
      line.textContent = text;
      output.append(line);
      scroll();
      return line;
    };

    const printPromptLine = (cmd) => {
      const line = h('div', { class: 'term-line term-prompt-line' },
        h('span', { class: 'term-user' }, 'mint'),
        h('span', { class: 'term-host' }, '@mintss'),
        h('span', {}, ':'),
        h('span', { class: 'term-path' }, shortPath()),
        h('span', {}, '$ '),
        h('span', { class: 'term-cmd' }, cmd)
      );
      output.append(line);
      scroll();
    };

    const printItems = (items) => {
      const line = h('div', { class: 'term-line' });
      if (!items.length) { line.textContent = '(empty)'; line.classList.add('term-dim'); }
      items.forEach((item, i) => {
        if (i) line.append('   ');
        line.append(h('span', { class: item.type === 'dir' ? 'term-accent' : '' }, item.name + (item.type === 'dir' ? '/' : '')));
      });
      output.append(line);
      scroll();
    };

    const banner = h('div', { class: 'term-banner' },
      h('pre', {}, ASCII),
      h('div', { class: 'banner-sub' }, h('b', {}, 'MintSS 3.0'), ' “Minty” · kernel 3.0.0-mint'),
      h('div', { class: 'banner-sub' }, `Welcome back, ${os.settings.get('username')}. Type `, h('b', {}, 'help'), ' to get started.')
    );
    output.append(banner);
    scroll();

    const err = (msg) => print(msg, 'term-err');

    /* ── Tools-Expansion: variables, ; chaining, import/tools ── */
    let shellVars = {};
    try {
      const storedVars = os.storage.get('terminal.vars');
      if (storedVars && typeof storedVars === 'object') shellVars = storedVars;
    } catch (e) { /* fresh shell */ }
    let toolsExpansion = false;
    try { toolsExpansion = os.storage.get('terminal.toolsExpansion') === true; } catch (e) { /* off by default */ }
    let lastAssigned = null;

    const persistVars = () => { try { os.storage.set('terminal.vars', shellVars); } catch (e) { /* ignore */ } };
    const setExpansion = (on) => {
      toolsExpansion = !!on;
      try { os.storage.set('terminal.toolsExpansion', toolsExpansion); } catch (e) { /* ignore */ }
    };
    const loadImportedTools = () => {
      try {
        const v = os.storage.get('terminal.importedTools');
        return new Set(Array.isArray(v) ? v : []);
      } catch (e) { return new Set(); }
    };
    const saveImportedTools = (set) => {
      try { os.storage.set('terminal.importedTools', [...set]); } catch (e) { /* ignore */ }
    };
    const requireExpansion = () => {
      if (toolsExpansion) return true;
      print('  Tools-Expansion is off. Enable it: tools-expansion enable', 'term-dim');
      return false;
    };

    const expandVars = (line) => String(line)
      .replace(/\$\{([A-Za-z_][\w]*)\}/g, (m, n) => (n in shellVars ? shellVars[n] : m))
      .replace(/\$([A-Za-z_][\w]*)/g, (m, n) => (n in shellVars ? shellVars[n] : m))
      .replace(/(^|[\s=]);([A-Za-z_][\w]*)/g, (m, pre, n) => pre + (n in shellVars ? shellVars[n] : n));

    const splitCommands = (line) => {
      const parts = [];
      let cur = '';
      let quote = null;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (quote) { cur += c; if (c === quote) quote = null; continue; }
        if (c === '"' || c === "'") { quote = c; cur += c; continue; }
        if (c === ';') { parts.push(cur); cur = ''; continue; }
        cur += c;
      }
      parts.push(cur);
      return parts;
    };

    const handleAssignment = (fragment) => {
      const standalone = fragment.match(/^set-as\s+variable\s+([A-Za-z_][\w]*)$/i);
      if (standalone) {
        if (!requireExpansion()) return true;
        if (!lastAssigned) { err('set-as: no previous assignment to copy'); return true; }
        shellVars[standalone[1]] = lastAssigned.value;
        persistVars();
        print(`  ${standalone[1]} = ${lastAssigned.value}`, 'term-dim');
        lastAssigned = { name: standalone[1], value: lastAssigned.value };
        return true;
      }
      const m = fragment.match(/^(?:let\s+|set-as\s+variable\s+)?([A-Za-z_][\w]*)\s*=\s*(.+)$/);
      if (!m) return false;
      if (!requireExpansion()) return true;
      let value = m[2].trim();
      let alsoSet = null;
      const suffix = value.match(/^(.*?)\s+set-as\s+variable\s+([A-Za-z_][\w]*)$/i);
      if (suffix) { value = suffix[1].trim(); alsoSet = suffix[2]; }
      value = value.replace(/^(['"])(.*)\1$/, '$2');
      shellVars[m[1]] = value;
      persistVars();
      print(`  ${m[1]} = ${value}`, 'term-dim');
      lastAssigned = { name: m[1], value };
      if (alsoSet) {
        shellVars[alsoSet] = value;
        persistVars();
        print(`  ${alsoSet} = ${value}`, 'term-dim');
      }
      return true;
    };

    const uninstallResolved = (rawTarget) => {
      const token = String(rawTarget || '').replace(/^[$;]/, '').trim();
      if (!token) { err('uninstall: missing app name/id'); return false; }
      const slug = os.appm.idFromName(token);
      const app = os.apps.find((a) => a.name.toLowerCase() === token.toLowerCase())
        || os.apps.find((a) => a.id === token.toLowerCase())
        || os.apps.find((a) => a.id === slug);
      if (app && os.appm.isBuiltinApp(app.id)) {
        err(`cannot uninstall built-in app "${app.id}"`);
        return false;
      }
      const id = app ? app.id : slug;
      if (os.appmRunner.unpublish(id, os)) {
        print(`  uninstalled ${id}`, 'term-ok');
        return true;
      }
      const svc = os.init.get(id);
      if (svc && !svc.critical && svc.state === 'running') {
        try {
          os.init.stop(id);
          print(`  tool disabled: ${id}`, 'term-ok');
          return true;
        } catch (e) { err(e.message); return false; }
      }
      err(`no installed .appm app "${token}"`);
      return false;
    };

    const runCssCheck = () => {
      const res = os.baseCssValidation.validate();
      print(`base.css validation · ${res.checks.passed}/${res.checks.total} checks passed`, res.ok ? 'term-ok' : 'term-err');
      for (const c of res.results) {
        print(`  ${c.pass ? '✓' : '✗'} ${c.label}${c.detail ? ` — ${c.detail}` : ''}`, c.pass ? 'term-dim' : 'term-err');
      }
      return res;
    };

    const commands = {
      help() {
        print('MintShell · built-in commands', 'term-ok');
        print('  ls, cd, pwd, cat, mkdir, touch, rm, mv, cp, echo', 'term-dim');
        print('  open, edit, theme, accent, wallpaper, date, whoami', 'term-dim');
        print('  uname, neofetch, history, clear, mint, reboot, shutdown, exit', 'term-dim');
        print('  core, init, storage, index, find, js, wasm, extras', 'term-dim');
        print('  kernel, ver, about, lithium, font, vm, boot, gl, worker, appm, appz, mountvol, secret, csscheck, crash', 'term-dim');
        print('  tools-expansion enable · import tools from kernel.mint.org · tools type appm', 'term-dim');
        print('Tip: Tab completes commands and paths · ↑↓ browses history', 'term-dim');
      },
      ls(args = []) {
        const flags = args.filter((a) => a.startsWith('-')).join('');
        const target = args.find((a) => !a.startsWith('-')) || cwd;
        const items = fs.list(target, cwd);
        if (flags.includes('l')) {
          for (const item of items) {
            const size = item.type === 'dir' ? `${item.children.length} entries` : formatBytes(byteLength(item.content || ''));
            print(`${item.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'}  ${size.padStart(12)}  ${item.name}${item.type === 'dir' ? '/' : ''}`);
          }
        } else printItems(items);
      },
      cd(args = []) {
        let target = args[0] ?? '/Home';
        if (target === '-') target = prevCwd;
        const clean = fs.normalize(target, cwd);
        if (!fs.exists(clean)) throw new Error(`cd: no such directory: ${target}`);
        if (!fs.isDir(clean)) throw new Error(`cd: not a directory: ${target}`);
        prevCwd = cwd;
        cwd = clean;
        updatePrompt();
      },
      pwd() { print(cwd); },
      cat(args = []) {
        if (!args.length) throw new Error('cat: missing file operand');
        for (const arg of args) {
          const content = fs.read(arg, cwd);
          print(content.replace(/\n$/, ''));
        }
      },
      mkdir(args = []) {
        const recursive = args.includes('-p');
        const paths = args.filter((a) => !a.startsWith('-'));
        if (!paths.length) throw new Error('mkdir: missing operand');
        for (const p of paths) fs.mkdir(p, { recursive }, cwd);
      },
      touch(args = []) {
        if (!args.length) throw new Error('touch: missing file operand');
        for (const p of args) fs.touch(p, '', cwd);
      },
      rm(args = []) {
        const flags = args.filter((a) => a.startsWith('-')).join('');
        const paths = args.filter((a) => !a.startsWith('-'));
        if (!paths.length) throw new Error('rm: missing operand');
        for (const p of paths) {
          const node = fs.resolve(p, cwd);
          if (!node) { if (!flags.includes('f')) throw new Error(`rm: no such file: ${p}`); continue; }
          if (node.type === 'dir' && !flags.includes('r')) throw new Error(`rm: ${p} is a directory (use -r)`);
          fs.remove(p, cwd);
        }
      },
      mv(args = []) {
        const paths = args.filter((a) => !a.startsWith('-'));
        if (paths.length !== 2) throw new Error('mv: usage: mv source destination');
        fs.move(paths[0], paths[1], cwd);
      },
      cp(args = []) {
        const paths = args.filter((a) => !a.startsWith('-'));
        if (paths.length !== 2) throw new Error('cp: usage: cp source destination');
        fs.copy(paths[0], paths[1], cwd);
      },
      echo(args = []) {
        const redirect = args.findIndex((a) => a === '>' || a === '>>');
        if (redirect >= 0) {
          const content = args.slice(0, redirect).join(' ');
          const target = args[redirect + 1];
          if (!target) throw new Error('echo: missing redirect target');
          if (args[redirect] === '>>') fs.append(target, `${content}\n`, cwd);
          else fs.write(target, `${content}\n`, cwd);
          return;
        }
        print(args.join(' '));
      },
      clear() { output.replaceChildren(); },
      open(args = []) {
        if (!args.length) {
          print('Apps: ' + os.apps.map((a) => a.id).join(', '), 'term-dim');
          return;
        }
        const id = args[0].toLowerCase();
        if (!os.apps.some((a) => a.id === id)) throw new Error(`open: unknown app: ${id}`);
        const opened = os.openApp(id);
        if (!opened) { print(`${id} is not installed. Try “extras install ${id}”.`, 'term-warn'); return; }
        print(`Opening ${id}…`, 'term-ok');
      },
      edit(args = []) {
        if (!args.length) throw new Error('edit: usage: edit <file>');
        const target = fs.normalize(args[0], cwd);
        if (!fs.exists(target)) throw new Error(`edit: no such file: ${args[0]}`);
        os.openFile(target);
      },
      theme(args = []) {
        if (!args.length) { print(`Theme: ${os.settings.get('theme')}`, 'term-dim'); return; }
        const value = args[0].toLowerCase();
        if (!['dark', 'light'].includes(value)) throw new Error('theme: use dark or light');
        os.settings.update('theme', value);
        print(`Theme set to ${value}.`, 'term-ok');
      },
      accent(args = []) {
        if (!args.length) { print('Accents: ' + ACCENTS.map((a) => a.id).join(', '), 'term-dim'); return; }
        const value = args[0].toLowerCase();
        if (!ACCENTS.some((a) => a.id === value)) throw new Error(`accent: unknown accent ${value}`);
        os.settings.update('accent', value);
        print(`Accent set to ${value}.`, 'term-ok');
      },
      wallpaper(args = []) {
        if (!args.length) { print('Wallpapers: ' + WALLPAPERS.map((w) => w.id).join(', '), 'term-dim'); return; }
        const value = args[0].toLowerCase();
        if (!WALLPAPERS.some((w) => w.id === value)) throw new Error(`wallpaper: unknown wallpaper ${value}`);
        os.settings.update('wallpaper', value);
        print(`Wallpaper set to ${value}.`, 'term-ok');
      },
      date() { print(new Date().toString()); },
      whoami() { print(os.settings.get('username')); },
      uname(args = []) {
        const k = os.kernelInfo.info;
        if (args.includes('-a')) print(`MintSS ${os.ver.version} minty ${k.name} ${k.version} ${k.arch} MintShell`);
        else print('MintSS');
      },
      neofetch() {
        const uptime = formatUptime(os.kernelInfo.uptime());
        const memInfo = os.lithium.memory();
        const mem = memInfo ? `${(memInfo.used / 1048576).toFixed(0)} MB / ${(memInfo.limit / 1048576).toFixed(0)} MB` : 'n/a';
        const info = [
          ['user', `${os.settings.get('username')}@mintss`],
          ['OS', os.ver.toString()],
          ['Kernel', os.kernelInfo.info.version],
          ['Uptime', uptime],
          ['Shell', 'MintShell'],
          ['WM', 'MintWM'],
          ['Renderer', `MintGL ${os.mintgl.version} · WebGL${os.mintgl.webgl2 ? '2' : ''}`],
          ['Display', os.mintfont.current()?.name || 'Mint UI'],
          ['Theme', `${os.settings.get('theme')} · ${os.settings.get('accent')}`],
          ['Resolution', `${innerWidth}×${innerHeight}`],
          ['CPU', `${navigator.hardwareConcurrency || 2} cores`],
          ['Memory', mem],
        ];
        const rows = h('div', { class: 'nf-info' },
          info.map(([k, v]) => h('div', { class: 'nf-row' },
            h('span', { class: 'nf-key' }, k),
            h('span', { class: 'nf-val' }, v)
          ))
        );
        output.append(h('div', { class: 'term-nofetch' }, h('pre', {}, ASCII), rows));
        scroll();
      },
      core() {
        const usage = os.fs.usage();
        const st = os.storage.usage();
        const ix = os.index.stats();
        const lith = os.lithium.snapshot();
        const identity = os.identity.info();
        print('Mint Core · 25 components', 'term-ok');
        const unitA = os.init.getUnit('1a')?.status();
        const unitB = os.init.getUnit('1b')?.status();
        const workers = os.worker.stats();
        print(`  MintInit      ${os.init.running().length}/${os.init.list().length} services running`);
        print(`  MintInit1A    ${unitA?.running ?? 0}/${unitA?.total ?? 0} system services · ${unitA?.state ?? 'registered'}`);
        print(`  MintInit1B    ${unitB?.running ?? 0}/${unitB?.total ?? 0} session services · ${unitB?.state ?? 'registered'}`);
        print(`  MintKernel    ${os.kernelInfo.info.name} ${os.kernelInfo.info.version} · ${os.kernelInfo.info.arch}`);
        print(`  MintFS        ${usage.files} files · ${formatBytes(usage.bytes)}`);
        print(`  MintTree     ${os.mintTree.stats().total} nodes · ${os.mintTree.stats().files} files · ${os.mintTree.stats().dirs} dirs`);
        print(`  MintStorage   ${st.keys} keys · ${formatBytes(st.bytes)}${st.available ? '' : ' · memory fallback'}`);
        print(`  MintIndex     ${ix.entries} entries indexed`);
        print(`  MintJS        ${os.mintjs.runs} runs`);
        print(`  MintWASM      ${os.mintwasm.runs} instantiations`);
        print(`  MintLithium   ${lith.fps} fps · ${lith.battery ? `${Math.round(lith.battery.level * 100)}% battery` : 'battery n/a'} · ${lith.cores} cores`);
        print(`  MintVer       ${os.ver.toString()}`);
        print(`  MintOS        ${identity.name} ${identity.version} “${identity.codename}”`);
        print(`  MintDesktop  ${os.mintDesktop.status().shellOn ? 'Shell on' : 'Shell off'}`);
        print(`  MintFont      ${os.mintfont.list().length} display faces`);
        print(`  MintCursor    ${os.mintcursor.current().name} cursor theme`);
        print(`  MintVM        ${os.vm.runs} programs run`);
        print(`  MintBM        boot-loader · ${os.bootManager.version}`);
        print(`  MintBootX64   ${os.bootX64.info().arch} ${os.bootX64.info().stage} · web bridge`);
        print(`  MintUEFI     UEFI BIOS stage · web bridge`);
        print(`  MintM         ${os.mintm.processes().length} processes · ${os.mintm.services().length} services`);
        print(`  MintWorker    ${workers.workers} workers · ${workers.completed} jobs · ${workers.pending} pending`);
        print(`  MintGL        ${os.mintgl.version} · WebGL ${os.mintgl.webgl2 ? '2' : '1'} · WebRTC ${os.mintgl.webrtc ? 'ready' : 'n/a'}`);
        print(`  MintStore     ${os.store.stats().total} apps · ${os.store.stats().installed} installed`);
        print(`  Mint+1        ${os.plusone.list().filter((e) => e.enabled).length} extras installed`);
      },
      init() {
        const st = os.init.status();
        print(`MintInit · up ${formatUptime(st.uptime)} · ${st.running}/${st.total} running`, 'term-ok');
        for (const s of st.services) {
          print(`  ${s.state === 'running' ? '●' : '○'} ${s.id.padEnd(15)} ${s.state.padEnd(9)} pid ${s.pid ?? '–'}`);
        }
        for (const u of st.units) print(`  unit ${u.id} ${u.name} · ${u.state} · ${u.running}/${u.total} services`, 'term-dim');
      },
      storage() {
        const st = os.storage.usage();
        print(`MintStorage · ${st.keys} keys · ${formatBytes(st.bytes)} · ${st.available ? 'localStorage' : 'memory fallback'}`, 'term-ok');
        for (const entry of os.storage.entries()) print(`  ${entry.name.padEnd(12)} ${formatBytes(byteLength(entry.value))}`);
      },
      index(args = []) {
        if (args[0] === 'rebuild') {
          const stats = os.index.rebuild();
          print(`MintIndex rebuilt · ${stats.entries} entries`, 'term-ok');
          return;
        }
        const stats = os.index.stats();
        print(`MintIndex · ${stats.files} files · ${stats.apps} apps · ${stats.entries} entries`, 'term-ok');
        print(`  built ${new Date(stats.builtAt).toLocaleTimeString()}`, 'term-dim');
      },
      find(args = []) {
        const query = args.join(' ');
        if (!query) throw new Error('find: usage: find <query>');
        const results = os.index.search(query, { limit: 12 });
        if (!results.length) { print('No matches.', 'term-dim'); return; }
        for (const r of results) {
          print(`  ${r.kind === 'app' ? '[app] ' : '[file]'} ${r.path}${r.snippet ? `  ·  ${r.snippet}` : ''}`);
        }
      },
      async js(args = []) {
        const code = args.join(' ');
        if (!code) throw new Error('js: usage: js <code>');
        const res = await os.mintjs.run(code);
        for (const log of res.logs) print(log.text, log.level === 'error' ? 'term-err' : 'term-dim');
        print(`→ ${res.result}`, 'term-ok');
      },
      async wasm() {
        const exports = await os.mintwasm.loadDemo();
        print(`MintWASM demo · add(21, 21) = ${exports.add(21, 21)}`, 'term-ok');
      },
      extras(args = []) {
        if (!args.length) {
          for (const e of os.plusone.list()) print(`  ${e.enabled ? '[on] ' : '[off]'} ${e.id.padEnd(10)} ${e.description}`);
          return;
        }
        const [action, id] = args;
        if (!['install', 'remove'].includes(action)) throw new Error('extras: usage: extras [install|remove] <id>');
        if (!os.setExtra(id, action === 'install')) throw new Error(`extras: unknown extra ${id}`);
        print(`${id} ${action === 'install' ? 'installed' : 'removed'}.`, 'term-ok');
      },
      kernel() {
        const k = os.kernelInfo.snapshot();
        print(`MintKernel ${k.version} · ${k.arch} · ${k.scheduler}`, 'term-ok');
        print(`  uptime ${formatUptime(k.uptime)} · ${k.cores} cores · ${k.platform}`);
        print(`  caps: ${Object.entries(k.capabilities).filter(([, v]) => v).map(([name]) => name).join(', ')}`, 'term-dim');
      },
      ver() {
        print(os.ver.toString(), 'term-ok');
        for (const component of os.ver.list()) print(`  ${component.name.padEnd(14)} ${component.version}`);
      },
      about() {
        const i = os.identity.info();
        print(`${i.name} ${i.version} “${i.codename}”`, 'term-ok');
        print(`  ${i.vendor} · ${i.kernel} ${i.kernelVersion} · ${i.arch}`);
        print(`  ${i.shell} + ${i.wm} · ${i.services} services · ${i.timezone}`);
        print(`  ${i.host} host · ${i.locale}`);
      },
      lithium() {
        const s = os.lithium.snapshot();
        print(`MintLithium · ${s.fps} fps · up ${formatUptime(s.uptime)}`, 'term-ok');
        print(`  memory ${s.memory ? `${(s.memory.used / 1048576).toFixed(1)} MB / ${(s.memory.limit / 1048576).toFixed(0)} MB` : 'n/a'}`);
        print(`  battery ${s.battery ? `${Math.round(s.battery.level * 100)}% ${s.battery.charging ? 'charging' : 'on battery'}` : 'not exposed'}`);
        print(`  ${s.online ? 'online' : 'offline'} · ${s.cores} cores · ${s.visibility}`);
      },
      font(args = []) {
        if (!args.length) {
          for (const f of os.mintfont.list()) print(`  ${f.active ? '[active] ' : '[      ] '}${f.id.padEnd(18)} ${f.name} · ${f.tagline}`);
          return;
        }
        const [action, id] = args;
        if (action === 'use' && id) {
          if (!os.mintfont.use(id)) throw new Error(`font: unknown font ${id}`);
          print(`Display font set to ${id}.`, 'term-ok');
        } else if (action === 'reset') {
          os.mintfont.reset();
          print('Display font reset to Mint UI.', 'term-ok');
        } else throw new Error('font: usage: font [use <id>|reset]');
      },
      vm(args = []) {
        if (args[0] === 'run' && args[1]) {
          const source = fs.read(args[1], cwd);
          const res = os.vm.run(source);
          for (const value of res.output) print(`  ${value}`, 'term-accent');
          print(`  ${res.steps} steps · ${res.halted ? 'halted' : 'end of program'} · stack [${res.stack.join(', ')}]`, 'term-dim');
          return;
        }
        const res = os.vm.runDemo();
        print('MintVM · Fibonacci demo', 'term-ok');
        print(`  ${res.output.join('  ')}`, 'term-accent');
        print(`  ${res.steps} steps · ${res.halted ? 'halted' : 'end of program'} · ${res.instructions} instructions`, 'term-dim');
        print('  Try “vm run ~/Projects/fib.vm” after editing the file.', 'term-dim');
      },
      boot() {
        const bm = os.bootManager.status();
        const x = os.bootX64.info();
        print(`MintBM ${bm.version} · boot-loader · ${bm.booted ? 'booted' : 'ready'}`, 'term-ok');
        for (const e of bm.entries) print(`  ${e.selected ? '→' : ' '} ${e.id.padEnd(8)} ${e.name} · ${e.kernel}`);
        print(`MintBootX64 · ${x.arch} ${x.stage} · ${x.mode} · ${x.firmware}`, 'term-ok');
        print(`  ${x.note}`, 'term-dim');
      },
      bios() {
        print('Opening MintBIOS setup… (Esc exits, F10 saves & continues)', 'term-accent');
        os.bios.open(os);
      },
      bootmenu() {
        print('Opening boot menu…', 'term-accent');
        os.bootMenu.open(os);
      },
      'tools-expansion'(args = []) {
        const sub = String(args[0] || 'status').toLowerCase();
        if (sub === 'enable' || sub === 'on' || sub === 'true') {
          setExpansion(true);
          print('Tools-Expansion enabled. Now available: import tools …, tools type …, Name = value, set-as variable …, $var / ;var expansion, ; chaining.', 'term-ok');
        } else if (sub === 'disable' || sub === 'off' || sub === 'false') {
          setExpansion(false);
          print('Tools-Expansion disabled.', 'term-dim');
        } else if (sub === 'status' || sub === '') {
          print(`Tools-Expansion is ${toolsExpansion ? 'enabled' : 'disabled'}. Usage: tools-expansion enable|disable`, 'term-dim');
        } else {
          err(`tools-expansion: unknown argument "${sub}" (use enable|disable|status)`);
        }
      },
      enable(args = []) {
        if (String(args[0] || '').toLowerCase() === 'tools-expansion') {
          setExpansion(true);
          print('Tools-Expansion enabled.', 'term-ok');
        } else print('Usage: enable tools-expansion', 'term-dim');
      },
      disable(args = []) {
        if (String(args[0] || '').toLowerCase() === 'tools-expansion') {
          setExpansion(false);
          print('Tools-Expansion disabled.', 'term-dim');
        } else print('Usage: disable tools-expansion', 'term-dim');
      },
      async import(args = []) {
        if (!requireExpansion()) return;
        const lower = args.map((a) => String(a).toLowerCase());
        if (!lower.includes('tools')) {
          print('  usage: import tools from kernel.mint.org [type appm]', 'term-dim');
          return;
        }
        const fromIdx = lower.indexOf('from');
        const source = fromIdx >= 0 ? String(args[fromIdx + 1] || '') : '';
        const host = source.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase();
        if (host && host !== 'kernel.mint.org') {
          print(`  import: only kernel.mint.org is supported (got ${source})`, 'term-err');
          return;
        }
        const typeIdx = lower.indexOf('type');
        const type = typeIdx >= 0 ? String(args[typeIdx + 1] || '').replace(/^[$;]/, '').toLowerCase() : '';
        const wanted = type ? TOOLS_CATALOG.filter((t) => t.type === type) : TOOLS_CATALOG;
        if (type && !wanted.length) {
          print(`  no tools of type "${type}" at kernel.mint.org`, 'term-err');
          return;
        }
        const imported = loadImportedTools();
        for (const tool of wanted) imported.add(tool.id);
        saveImportedTools(imported);
        print(`Imported ${wanted.length} tool(s) from kernel.mint.org${type ? ` (type: ${type})` : ''} — local mirror, no network needed.`, 'term-ok');
        for (const tool of wanted) {
          print(`  ✓ ${tool.name} (${tool.id} · ${tool.type}) — ${tool.desc}`);
        }
      },
      tools(args = []) {
        if (!requireExpansion()) return;
        const sub = String(args[0] || '').toLowerCase();
        if (sub === 'type') {
          const type = String(args[1] || '').replace(/^[$;]/, '').toLowerCase();
          const list = type ? TOOLS_CATALOG.filter((t) => t.type === type) : TOOLS_CATALOG;
          const imported = loadImportedTools();
          print(`Tools${type ? ` · type: ${type}` : ''} · ${list.length} available at kernel.mint.org`, 'term-ok');
          for (const tool of list) {
            print(`  ${tool.id.padEnd(22)} ${tool.type.padEnd(10)} ${tool.name} — ${tool.desc}${imported.has(tool.id) ? ' [imported]' : ''}`);
          }
          return;
        }
        if (sub === 'uninstall') { uninstallResolved(args[1] || ''); return; }
        if (sub === 'import') { commands.import(args.slice(1)); return; }
        const imported = loadImportedTools();
        print(`Imported tools · ${imported.size} imported`, 'term-ok');
        if (!imported.size) {
          print('  none yet — import tools from kernel.mint.org', 'term-dim');
          return;
        }
        for (const tool of TOOLS_CATALOG.filter((t) => imported.has(t.id))) {
          print(`  ✓ ${tool.name} (${tool.id} · ${tool.type})`);
        }
      },
      async mountvol(args = []) {
        const flags = args.map((a) => String(a).toLowerCase());
        if (!args.length) {
          print('Volumes:', 'term-ok');
          print('  /                  MintFS root (Home, System, Trash)');
          print(`  EFI                ${os.efi.isMounted() ? 'mounted at /EFI' : 'hidden — mount with: mountVol -EFI -Ik'}`);
          return;
        }
        const wantsEfi = flags.some((a) => a.includes('efi'));
        const hasKey = flags.some((a) => a === '-ik' || a === '-i' || a === '-k');
        const unmount = flags.some((a) => a === '-u' || a === 'unmount' || a === '-unmount');
        if (!wantsEfi) { print('  usage: mountVol -EFI -Ik', 'term-dim'); return; }
        if (unmount) {
          print(os.efi.unmount() ? '  EFI unmounted.' : '  EFI is not mounted.', 'term-ok');
          return;
        }
        if (!hasKey) {
          print('  EFI partition found (hidden at /EFI). Re-run with -Ik: mountVol -EFI -Ik', 'term-warn');
          return;
        }
        try {
          const res = await os.efi.mount(os);
          if (res.already) { print('  EFI already mounted at /EFI', 'term-dim'); return; }
          for (const l of res.logs || []) print(`  ${l}`);
          print('EFI mounted at /EFI — Bootmgfw.fw / Boot.fw / bootRes.fw executed.', 'term-ok');
          print(`  Resources applied: wallpaper=${res.resources?.wallpaper || '-'} accent=${res.resources?.accent || '-'}. Now in MintPartition and Files (/EFI).`, 'term-dim');
          os.notify({ title: 'EFI mounted', message: 'Secret EFI partition mounted at /EFI', icon: 'shield' });
        } catch (e) {
          print('  ' + e.message, 'term-err');
        }
      },
      secret() {
        print('Hidden things in MintSS:', 'term-ok');
        print('  F1 ................ toggle MS-DOS mode (boot, lock, desktop)');
        print('  mountVol -EFI -Ik . mount the secret EFI partition and run its .fw files');
        print('  Konami code ....... Up Up Down Down Left Right Left Right B A opens MintSnake');
        print('  minty ............. type the word minty on the desktop');
        print('  battery x3 ........ triple-click the battery tray icon');
        print('  Kernel 3x ......... click the Kernel version 3x in Settings > About');
      },
      csscheck() { runCssCheck(); },
      crash(args = []) {
        const kind = String(args[0] || 'bsod').toLowerCase();
        try {
          if (kind === 'random' || kind === 'trigger') {
            const picked = os.crashScreens.random();
            print(`TRIGGERED ${picked.toUpperCase()}… (any key restarts MintSS)`, 'term-accent');
          } else {
            os.crashScreens.show(kind);
            print(`Simulating ${kind}… (any key restarts MintSS)`, 'term-accent');
          }
        } catch (e) {
          err(e.message);
        }
      },
      trigger() {
        const picked = os.crashScreens.random();
        print(`TRIGGERED ${picked.toUpperCase()}…`, 'term-accent');
      },
      'validate-css'() { runCssCheck(); },
      async appz(args = []) {
        const path = args[0] === 'run' ? args.slice(1).join(' ') : args.join(' ');
        if (!path) { print('  usage: appz run <path.appz>   (runs without installing)', 'term-dim'); return; }
        try {
          const { manifest } = await os.appz.runFile(path, os);
          print(`  running ${manifest.name} (.appz · no install)`, 'term-ok');
        } catch (e) {
          print('  ' + e.message, 'term-err');
        }
      },
      appm(args = []) {
        const [rawSub, ...rest] = args;
        const sub = String(rawSub || '').toLowerCase();
        if (sub === 'install' || sub === 'update') {
          const path = rest.join(' ');
          if (!path) { print('  usage: appm install <path.appm>', 'term-dim'); return; }
          try {
            const m = os.appm.installFromFile(path);
            print(`  ${sub === 'update' ? 'updated' : 'installed'} ${m.name} (${m.id}.appm · ${m.kind})`, 'term-ok');
            os.openApp(m.id);
          } catch (e) {
            print('  ' + e.message, 'term-err');
          }
          return;
        }
        if (sub === 'tools') {
          const [rawSub2, ...rest2] = rest;
          if (String(rawSub2 || '').toLowerCase() === 'uninstall') { uninstallResolved(rest2[0] || ''); return; }
          print('Appm tools: Appm Runner · MintZip (MinZip) · DevloperMintSStore', 'term-dim');
          print('  usage: appm tools uninstall <app|$variable>', 'term-dim');
          return;
        }
        if (sub === 'remove' || sub === 'uninstall') {
          uninstallResolved(rest[0] || '');
          return;
        }
        if (sub === 'open') {
          if (rest[0]) os.openApp(rest[0]);
          return;
        }
        const installed = os.appm.installedManifests();
        print(`MintAppm · .appm applications · ${installed.length} installed`, 'term-ok');
        for (const m of installed) print(`  ${m.id.padEnd(18)} ${m.kind.padEnd(8)} ${m.name}`);
        print('  appm install <path.appm> · appm open <id> · appm remove <id>', 'term-dim');
      },
      gl() {
        const s = os.mintgl.status();
        print(`MintGL ${s.version} · ${s.uses.join(' + ')}`, 'term-ok');
        print(`  context ${s.webgl2 ? 'WebGL 2' : s.webgl1 ? 'WebGL 1' : 'unavailable'} · WebRTC ${s.webrtc ? 'available' : 'unavailable'}`);
        if (s.info) {
          print(`  vendor   ${s.info.vendor}`);
          print(`  renderer ${s.info.renderer}`);
          print(`  gl       ${s.info.version}`, 'term-dim');
        }
      },
      async worker(args = []) {
        if (!args.length) {
          const s = os.worker.stats();
          print(`MintWorker · ${s.workers}/${s.size} workers · ${s.completed} done · ${s.pending} pending`, 'term-ok');
          print('  tasks: fib, primes, hash, sleep, ping · try “worker fib 35”', 'term-dim');
          return;
        }
        const [task, ...rest] = args;
        const payload = ['fib', 'primes', 'sleep'].includes(task) ? Number(rest[0]) : rest.join(' ');
        const started = performance.now();
        const result = await os.worker.run(task, payload);
        print(`  ${task}(${JSON.stringify(payload)}) → ${typeof result === 'object' ? JSON.stringify(result) : result}`, 'term-ok');
        print(`  ${Math.round(performance.now() - started)} ms in a Web Worker`, 'term-dim');
      },
      history() {
        history.forEach((cmd, i) => print(`${String(i + 1).padStart(3)}  ${cmd}`));
      },
      mint() { print(TIPS[Math.floor(Math.random() * TIPS.length)], 'term-ok'); },
      sudo() { print('Nice try. You already own this little world.', 'term-warn'); },
      reboot() { os.restart(); },
      shutdown() { os.shutdown(); },
      exit() { win.close(); },
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = input.value;
      input.value = '';
      if (!raw.trim()) { printPromptLine(''); return; }
      printPromptLine(raw);
      if (history[history.length - 1] !== raw) history.push(raw);
      hIndex = history.length;

      const expanded = expandVars(raw);
      const fragments = splitCommands(expanded).map((s) => s.trim()).filter(Boolean);
      if (!fragments.length) fragments.push(expanded.trim());
      for (const fragment of fragments) {
        try {
          if (handleAssignment(fragment)) continue;
          const [rawCmd, ...args] = tokenize(fragment);
          if (!rawCmd) continue;
          const cmd = rawCmd.toLowerCase();
          if ((cmd === 'enable' || cmd === 'disable') && String(args[0] || '').toLowerCase() === 'tools-expansion') {
            setExpansion(cmd === 'enable');
            print(`Tools-Expansion ${toolsExpansion ? 'enabled' : 'disabled'}.`, 'term-ok');
            continue;
          }
          const fn = commands[cmd];
          if (!fn) {
            err(`mintsh: command not found: ${rawCmd}`);
            print('Type “help” for a list of commands.', 'term-dim');
          } else {
            await fn(args, fragment);
          }
        } catch (ex) { err(`mintsh: ${ex.message}`); }
      }
      updatePrompt();
      scroll();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!history.length) return;
        hIndex = Math.max(0, hIndex - 1);
        input.value = history[hIndex] || '';
        input.setSelectionRange(input.value.length, input.value.length);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        hIndex = Math.min(history.length, hIndex + 1);
        input.value = history[hIndex] || '';
        input.setSelectionRange(input.value.length, input.value.length);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const value = input.value;
        const parts = value.split(' ');
        const last = parts[parts.length - 1];
        let candidates = [];
        if (parts.length === 1) {
          candidates = Object.keys(commands).filter((c) => c.startsWith(last)).sort();
        } else {
          const slash = last.lastIndexOf('/');
          const dirPart = slash >= 0 ? last.slice(0, slash + 1) : '';
          const frag = last.slice(slash + 1);
          try {
            const dirPath = fs.normalize(dirPart || '.', cwd);
            candidates = fs.list(dirPath)
              .filter((n) => n.name.startsWith(frag))
              .map((n) => `${dirPart}${n.name}${n.type === 'dir' ? '/' : ''}`);
          } catch { candidates = []; }
        }
        if (candidates.length === 1) {
          parts[parts.length - 1] = candidates[0];
          input.value = parts.join(' ');
        } else if (candidates.length > 1) {
          print(candidates.join('   '), 'term-dim');
        }
      } else if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        output.replaceChildren();
      }
    });

    output.addEventListener('click', () => input.focus());
    root.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('input')) setTimeout(() => input.focus(), 0);
    });

    updatePrompt();
    input.focus();
  },
};
