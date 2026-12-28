/* MintSS OS 3.0 · MintPowerShell (PowerShell-style shell over MintFS) */
import { h, iconEl } from '../os/ui.mjs';

const CMDLETS = [
  'Get-Help', 'Get-ChildItem', 'Get-Content', 'Set-Location', 'Get-Location',
  'New-Item', 'Remove-Item', 'Copy-Item', 'Move-Item', 'Rename-Item', 'Test-Path',
  'Get-Process', 'Stop-Process', 'Get-Service', 'Restart-Service', 'Get-Date',
  'Write-Output', 'Clear-Host', 'Get-Command', 'Mount-Volume',
];

export default {
  id: 'mintpowershell',
  name: 'MintPowerShell',
  icon: 'terminal',
  color: '#5391fe',
  description: 'PowerShell-style shell over MintFS',
  singleton: false,
  width: 860,
  height: 560,
  minWidth: 520,
  minHeight: 340,

  mount(win, os) {
    const fs = os.fs;
    let cwd = '/Home';
    const history = [];
    let histIndex = 0;

    const output = h('div', { class: 'ps-output' });
    const promptEl = h('span', { class: 'ps-prompt' }, '');
    const input = h('input', {
      class: 'ps-input', type: 'text', spellcheck: 'false', autocomplete: 'off',
      'aria-label': 'PowerShell command',
    });
    const form = h('form', { class: 'ps-promptline' }, promptEl, input);

    const dosPath = (fsPath) => `C:${fsPath === '/' ? '\\' : `${fsPath.replace(/\//g, '\\')}\\`}`;
    const updatePrompt = () => { promptEl.textContent = `PS ${dosPath(cwd)}>`; };
    const print = (text = '', cls = '') => {
      const div = h('div', { class: cls }, String(text));
      output.append(div);
      output.scrollTop = output.scrollHeight;
    };
    const errLine = (text) => print(text, 'ps-error');

    const toFsPath = (p) => {
      let s = String(p || '').replace(/\\/g, '/');
      if (/^c:/i.test(s)) s = s.slice(2) || '/';
      const clean = s.startsWith('/') ? fs.normalize(s) : fs.normalize(s, cwd);
      let cur = '/';
      const parts = [];
      for (const seg of clean.split('/').filter(Boolean)) {
        let match = null;
        try { match = fs.list(cur).find((c) => c.name.toLowerCase() === seg.toLowerCase()); } catch (e) { return clean; }
        if (!match) return clean;
        parts.push(match.name);
        cur = `/${parts.join('/')}`;
      }
      return cur;
    };

    const tokenize = (line) => String(line).match(/"([^"]*)"|'([^']*)'|\S+/g)
      ?.map((t) => t.replace(/^['"]|['"]$/g, '')) || [];

    const helpText = () => {
      print('MintPowerShell cmdlets (aliases in brackets):', 'ps-dim');
      print('  Get-ChildItem [dir, ls]        List a folder (use -Recurse for all)');
      print('  Get-Content [cat, type]        Read a file');
      print('  Set-Location [cd, sl]          Change folder');
      print('  Get-Location [pwd, gl]         Print current folder');
      print('  New-Item [-ItemType Directory] Create file or folder');
      print('  Remove-Item [del, rm]          Delete a file or folder');
      print('  Copy-Item [cp]                 Copy a file');
      print('  Move-Item [mv]                 Move a file');
      print('  Rename-Item                    Rename a file or folder');
      print('  Test-Path                      True/False for a path');
      print('  Get-Process                    List running app windows');
      print('  Stop-Process                   Close an app by id/name/pid');
      print('  Get-Service                    List MintInit services');
      print('  Restart-Service                Restart a non-critical service');
      print('  Get-Date                       Current date and time');
      print('  Write-Output [echo]            Print text');
      print('  Clear-Host [cls]               Clear the console');
      print('  Get-Command                    List cmdlets');
      print('  Mount-Volume -EFI -Ik          Mount the secret EFI partition');
      print('  Exit                           Close MintPowerShell');
    };

    const run = async (line) => {
      const tokens = tokenize(line);
      if (!tokens.length) return;
      const cmd = tokens[0].toLowerCase();
      const args = tokens.slice(1);
      const lastArg = () => args[args.length - 1] || '';
      try {
        switch (cmd) {
          case 'get-help':
          case 'help':
            helpText();
            break;
          case 'get-command':
            print(CMDLETS.join('  '));
            break;
          case 'get-childitem':
          case 'dir':
          case 'ls': {
            const recurse = args.some((a) => a.toLowerCase() === '-recurse');
            const targetArg = args.find((a) => !a.startsWith('-'));
            const target = targetArg ? toFsPath(targetArg) : cwd;
            if (!fs.exists(target)) throw new Error(`Cannot find path '${targetArg}' because it does not exist.`);
            if (fs.isFile(target)) { print(fs.stat(target).name); break; }
            const showDir = (dir, prefix) => {
              for (const item of fs.list(dir)) {
                const mode = item.type === 'dir' ? 'd-----' : '-a----';
                const size = item.type === 'dir' ? '' : String(new TextEncoder().encode(item.content || '').length);
                print(`${mode}  ${size.padStart(10)}  ${prefix}${item.name}${item.type === 'dir' ? '/' : ''}`);
                if (recurse && item.type === 'dir') {
                  showDir(`${dir === '/' ? '' : dir}/${item.name}`, `${prefix}${item.name}/`);
                }
              }
            };
            print(`    Directory: ${dosPath(target)}`);
            print('');
            showDir(target, '');
            break;
          }
          case 'get-content':
          case 'cat':
          case 'type': {
            if (!args[0]) throw new Error('Get-Content: Missing an argument for parameter Path.');
            const clean = toFsPath(args[0]);
            if (!fs.exists(clean)) throw new Error(`Cannot find path '${args[0]}' because it does not exist.`);
            if (fs.isDir(clean)) throw new Error(`Get-Content: ${args[0]} is a directory.`);
            const content = fs.read(clean);
            print(content.startsWith('mintfs-base64:') || content.startsWith('PK') ? '(binary file)' : content.replace(/\n$/, ''));
            break;
          }
          case 'set-location':
          case 'cd':
          case 'sl': {
            if (!args[0]) { cwd = '/Home'; break; }
            const clean = toFsPath(args[0]);
            if (!fs.exists(clean) || !fs.isDir(clean)) {
              throw new Error(`Cannot find path '${args[0]}' because it does not exist.`);
            }
            cwd = clean;
            break;
          }
          case 'get-location':
          case 'pwd':
          case 'gl':
            print(dosPath(cwd));
            break;
          case 'new-item': {
            const typeArg = args.join(' ').match(/-itemtype\s+(directory|file)/i)?.[1]?.toLowerCase();
            const pathArg = lastArg();
            if (!pathArg || pathArg.startsWith('-')) throw new Error('New-Item: Missing path.');
            const clean = toFsPath(pathArg);
            if (typeArg === 'directory' || args.some((a) => a.toLowerCase() === '-itemtype' && false)) {
              fs.mkdir(clean);
            } else if (typeArg === 'file') {
              fs.write(clean, '');
            } else if (pathArg.endsWith('/') || pathArg.endsWith('\\')) {
              fs.mkdir(clean);
            } else {
              fs.write(clean, '');
            }
            print(`    Directory: ${dosPath(clean.slice(0, clean.lastIndexOf('/')) || '/')}`);
            print('');
            print(`Mode                 LastWriteTime         Length Name`);
            print(`----                 -------------         ------ ----`);
            print(`-a----                                        ${clean.split('/').pop()}`);
            break;
          }
          case 'remove-item':
          case 'del':
          case 'rm': {
            if (!args[0]) throw new Error('Remove-Item: Missing path.');
            const clean = toFsPath(args[0]);
            if (!fs.exists(clean)) throw new Error(`Cannot find path '${args[0]}' because it does not exist.`);
            fs.remove(clean);
            break;
          }
          case 'copy-item':
          case 'cp': {
            if (!args[0] || !args[1]) throw new Error('Copy-Item: Missing source or destination.');
            const src = toFsPath(args[0]);
            if (!fs.exists(src) || fs.isDir(src)) throw new Error(`Cannot find path '${args[0]}'.`);
            let dst = toFsPath(args[1]);
            if (fs.exists(dst) && fs.isDir(dst)) dst = fs.normalize(`${dst}/${src.split('/').pop()}`);
            fs.write(dst, fs.read(src));
            break;
          }
          case 'move-item':
          case 'mv': {
            if (!args[0] || !args[1]) throw new Error('Move-Item: Missing source or destination.');
            fs.move(toFsPath(args[0]), toFsPath(args[1]), cwd);
            break;
          }
          case 'rename-item': {
            if (!args[0] || !args[1]) throw new Error('Rename-Item: Missing OldName/NewName.');
            const newName = String(args[1]).replace(/\\/g, '/').split('/').pop();
            fs.rename(toFsPath(args[0]), newName);
            break;
          }
          case 'test-path': {
            if (!args[0]) { print('False'); break; }
            print(fs.exists(toFsPath(args[0])) ? 'True' : 'False');
            break;
          }
          case 'get-process':
          case 'ps': {
            const snap = os.mintm.snapshot();
            print('Handles  NPM(K)    PM(K)      WS(K)     CPU(s)     Id ProcessName');
            print('-------  ------    -----      -----     ------     -- -----------');
            for (const proc of snap.processes) {
              print(`${String(proc.pid).padStart(7)}  ${proc.appId.padEnd(18)} ${proc.title}`);
            }
            if (!snap.processes.length) print('(no running app windows)');
            break;
          }
          case 'stop-process': {
            const target = String(args[0] || '').trim();
            if (!target) throw new Error('Stop-Process: Missing Id/Name.');
            const snap = os.mintm.snapshot();
            const proc = snap.processes.find((p) => String(p.pid) === target
              || p.appId.toLowerCase() === target.toLowerCase()
              || p.title.toLowerCase() === target.toLowerCase());
            if (!proc) throw new Error(`Stop-Process: no process '${target}'`);
            os.mintm.close(proc.id);
            print(`Stopped ${proc.appId} (pid ${proc.pid}).`);
            break;
          }
          case 'get-service':
          case 'gss': {
            print('Status   Name                       DisplayName');
            print('------   ----                       -----------');
            for (const svc of os.init.list()) {
              print(`${svc.state.padEnd(8)} ${svc.id.padEnd(26)} ${svc.name}`);
            }
            break;
          }
          case 'restart-service': {
            const id = String(args[0] || '').trim();
            if (!id) throw new Error('Restart-Service: Missing service name.');
            os.init.restart(id);
            print(`Restarted ${id}.`);
            break;
          }
          case 'get-date': {
            const d = new Date();
            print(d.toString());
            break;
          }
          case 'write-output':
          case 'write-host':
          case 'echo': {
            const text = args.join(' ');
            print(text);
            break;
          }
          case 'clear-host':
          case 'cls':
            output.replaceChildren();
            break;
          case 'exit':
          case 'quit':
            win.close();
            break;
          case 'mount-volume': {
            const flags = args.map((a) => String(a).toLowerCase());
            const unmount = flags.some((a) => a === '-u' || a === 'unmount' || a === '-unmount');
            const hasKey = flags.some((a) => a === '-ik' || a === '-i' || a === '-k');
            if (unmount) { print(os.efi.unmount() ? 'EFI unmounted.' : 'EFI is not mounted.'); break; }
            if (!flags.some((a) => a.includes('efi'))) { print('Usage: Mount-Volume -EFI -Ik'); break; }
            if (!hasKey) { print('EFI partition found (hidden at /EFI). Re-run with -Ik: Mount-Volume -EFI -Ik'); break; }
            const res = await os.efi.mount(os);
            if (res.already) { print('EFI already mounted at /EFI'); break; }
            for (const l of res.logs || []) print(l);
            print('EFI mounted at /EFI');
            break;
          }
          default:
            errLine(`${tokens[0]} : The term '${tokens[0]}' is not recognized as a name of a cmdlet, function, script file, or executable program.`);
            errLine('Check the spelling of the name, or if a path was included, verify that the path is correct and try again.');
            errLine('Type Get-Help for a list of commands.');
        }
      } catch (e) {
        errLine(e.message || String(e));
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const line = input.value;
      input.value = '';
      print(`${promptEl.textContent}${line}`);
      if (line.trim()) {
        if (history[history.length - 1] !== line) history.push(line);
        histIndex = history.length;
        await run(line);
      }
      updatePrompt();
      input.focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (history.length) {
          histIndex = Math.max(0, histIndex - 1);
          input.value = history[histIndex] || '';
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        histIndex = Math.min(history.length, histIndex + 1);
        input.value = history[histIndex] || '';
      }
    });

    const root = h('div', { class: 'app mintpowershell-app' },
      h('div', { class: 'app-toolbar ps-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('terminal', 13), 'MintPowerShell'),
        h('span', { class: 'muted' }, 'Type Get-Help for cmdlets'),
        h('span', { class: 'grow' }),
        h('button', {
          class: 'btn', type: 'button',
          onclick: () => { output.replaceChildren(); input.focus(); },
        }, iconEl('trash', 13), 'Clear-Host')),
      output,
      form);
    win.body.append(root);
    root.addEventListener('click', () => input.focus());

    print('MintPowerShell 7 (MintSS edition)');
    print('Type Get-Help to get started.');
    print('');
    updatePrompt();
    input.focus();
  },
};
