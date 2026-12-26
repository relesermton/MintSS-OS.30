/* MintSS OS 3.0 · placeholder.mjs
   Functional mini-apps for requested names (no longer bare placeholders). */

import { h, iconEl, formatBytes } from '../os/ui.mjs';

export const PLACEHOLDER_APPS = [
  {
    id: 'mintres',
    name: 'MintRes',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintRes…' });
      const key = 'note-' + 'mintres';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintRes'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintRes'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'minthd',
    name: 'MintHD',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintHD…' });
      const key = 'note-' + 'minthd';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintHD'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintHD'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintgaming',
    name: 'MintGaming',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintGaming…' });
      const key = 'note-' + 'mintgaming';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintGaming'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintGaming'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintbot',
    name: 'MintBot',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintBot…' });
      const key = 'note-' + 'mintbot';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintBot'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintBot'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintvmload',
    name: 'MintVmLoad',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintVmLoad…' });
      const key = 'note-' + 'mintvmload';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintVmLoad'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintVmLoad'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintac',
    name: 'MintAC',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintAC…' });
      const key = 'note-' + 'mintac';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintAC'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintAC'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintdc',
    name: 'MintDC',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintDC…' });
      const key = 'note-' + 'mintdc';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintDC'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintDC'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintcalculator',
    name: 'MintCalculator',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintCalculator…' });
      const key = 'note-' + 'mintcalculator';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintCalculator'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintCalculator'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintts',
    name: 'MintTs',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintTs…' });
      const key = 'note-' + 'mintts';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintTs'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintTs'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintthemes',
    name: 'MintThemes',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintThemes…' });
      const key = 'note-' + 'mintthemes';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintThemes'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintThemes'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintshellicon',
    name: 'MintShellIcon',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintShellIcon…' });
      const key = 'note-' + 'mintshellicon';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintShellIcon'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintShellIcon'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintypp',
    name: 'MintYPP',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintYPP…' });
      const key = 'note-' + 'mintypp';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintYPP'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintYPP'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mint3d',
    name: 'Mint3D',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for Mint3D…' });
      const key = 'note-' + 'mint3d';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'Mint3D'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'Mint3D'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintgc',
    name: 'MintGC',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintGC…' });
      const key = 'note-' + 'mintgc';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintGC'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintGC'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintwasm-v3',
    name: 'MintWASM-V3',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintWASM-V3…' });
      const key = 'note-' + 'mintwasm-v3';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintWASM-V3'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintWASM-V3'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintbrave',
    name: 'MintBrave',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintBrave…' });
      const key = 'note-' + 'mintbrave';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintBrave'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintBrave'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintuefi',
    name: 'MintUEFI',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintUEFI…' });
      const key = 'note-' + 'mintuefi';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintUEFI'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintUEFI'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintsignin',
    name: 'MintSignIn',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintSignIn…' });
      const key = 'note-' + 'mintsignin';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintSignIn'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintSignIn'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintdefine',
    name: 'MintDefine',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintDefine…' });
      const key = 'note-' + 'mintdefine';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintDefine'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintDefine'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintinit',
    name: 'MintInit',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintInit…' });
      const key = 'note-' + 'mintinit';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintInit'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintInit'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintcollect',
    name: 'MintCollect',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintCollect…' });
      const key = 'note-' + 'mintcollect';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintCollect'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintCollect'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'minefpsbooster',
    name: 'MineFpsBooster',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MineFpsBooster…' });
      const key = 'note-' + 'minefpsbooster';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MineFpsBooster'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MineFpsBooster'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintfpshandler3d',
    name: 'MintFpsHandler3D',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintFpsHandler3D…' });
      const key = 'note-' + 'mintfpshandler3d';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintFpsHandler3D'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintFpsHandler3D'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'minttsdec',
    name: 'MintTSdec',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintTSdec…' });
      const key = 'note-' + 'minttsdec';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintTSdec'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintTSdec'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintspec',
    name: 'MintSpec',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintSpec…' });
      const key = 'note-' + 'mintspec';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintSpec'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintSpec'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintver',
    name: 'MintVer',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintVer…' });
      const key = 'note-' + 'mintver';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintVer'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintVer'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'minttype',
    name: 'MintType',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintType…' });
      const key = 'note-' + 'minttype';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintType'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintType'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'minterrorreporter',
    name: 'MintErrorReporter',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintErrorReporter…' });
      const key = 'note-' + 'minterrorreporter';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintErrorReporter'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintErrorReporter'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintinforeporter',
    name: 'MintInfoReporter',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintInfoReporter…' });
      const key = 'note-' + 'mintinforeporter';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintInfoReporter'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintInfoReporter'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintwarningreportetr',
    name: 'MintWarningReportetr',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintWarningReportetr…' });
      const key = 'note-' + 'mintwarningreportetr';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintWarningReportetr'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintWarningReportetr'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintkerenelx',
    name: 'MintKerenelX',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintKerenelX…' });
      const key = 'note-' + 'mintkerenelx';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintKerenelX'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintKerenelX'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintxtaskbar',
    name: 'MintXtaskbar',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintXtaskbar…' });
      const key = 'note-' + 'mintxtaskbar';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintXtaskbar'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintXtaskbar'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintxdefine',
    name: 'MintXdefine',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintXdefine…' });
      const key = 'note-' + 'mintxdefine';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintXdefine'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintXdefine'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintxsetting',
    name: 'MintXsetting',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintXsetting…' });
      const key = 'note-' + 'mintxsetting';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintXsetting'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintXsetting'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintxthemes3',
    name: 'MintXthemes3',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintXthemes3…' });
      const key = 'note-' + 'mintxthemes3';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintXthemes3'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintXthemes3'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintlogin',
    name: 'MintLogIn',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintLogIn…' });
      const key = 'note-' + 'mintlogin';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintLogIn'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintLogIn'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintjava',
    name: 'MintJava',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintJava…' });
      const key = 'note-' + 'mintjava';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintJava'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintJava'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'minthigh3d',
    name: 'MintHigh3D',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintHigh3D…' });
      const key = 'note-' + 'minthigh3d';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintHigh3D'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintHigh3D'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintrender',
    name: 'MintRender',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintRender…' });
      const key = 'note-' + 'mintrender';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintRender'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintRender'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintrendererupdate',
    name: 'MintRendererUpdate',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintRendererUpdate…' });
      const key = 'note-' + 'mintrendererupdate';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintRendererUpdate'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintRendererUpdate'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintrenderer',
    name: 'MintRenderer',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintRenderer…' });
      const key = 'note-' + 'mintrenderer';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintRenderer'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintRenderer'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintservicestree',
    name: 'MintServicesTree',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintServicesTree…' });
      const key = 'note-' + 'mintservicestree';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintServicesTree'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintServicesTree'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintserver',
    name: 'MintServer',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintServer…' });
      const key = 'note-' + 'mintserver';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintServer'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintServer'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintservicehandler',
    name: 'MintServiceHandler',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintServiceHandler…' });
      const key = 'note-' + 'mintservicehandler';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintServiceHandler'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintServiceHandler'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintservicewire',
    name: 'MintServiceWire',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintServiceWire…' });
      const key = 'note-' + 'mintservicewire';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintServiceWire'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintServiceWire'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintfrendly',
    name: 'MintFrendly',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintFrendly…' });
      const key = 'note-' + 'mintfrendly';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintFrendly'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintFrendly'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintend',
    name: 'MintEnd',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintEnd…' });
      const key = 'note-' + 'mintend';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintEnd'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintEnd'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintstart',
    name: 'MintStart',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintStart…' });
      const key = 'note-' + 'mintstart';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintStart'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintStart'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintdevloper',
    name: 'MintDevloper',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintDevloper…' });
      const key = 'note-' + 'mintdevloper';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintDevloper'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintDevloper'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintphosporus',
    name: 'MintPhosporus',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintPhosporus…' });
      const key = 'note-' + 'mintphosporus';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintPhosporus'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintPhosporus'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
  {
    id: 'mintx12',
    name: 'MintX12',
    icon: 'sparkles',
    color: '#38bdf8',
    description: 'Mini app',
    singleton: true,
    width: 560,
    height: 420,
    minWidth: 360,
    minHeight: 260,
    mount(win, os) {
      const status = h('div', { class: 'mu-status muted' }, '');
      const notes = h('textarea', { class: 'field ph-notes', placeholder: 'Notes for MintX12…' });
      const key = 'note-' + 'mintx12';
      try { notes.value = os.storage.get(key) || ''; } catch (_e) { notes.value = ''; }
      const save = () => { try { os.storage.set(key, notes.value); status.textContent = 'Saved.'; } catch (e) { status.textContent = 'Save failed: ' + e.message; } };
      const render = () => { const s = os.init.status(); const fs = os.fs.usage(); status.textContent = 'Services ' + s.running + '/' + s.total + ' · Files ' + fs.files + ' · ' + formatBytes(fs.bytes); };
      const root = h('div', { class: 'app ph-real-app' },
        h('div', { class: 'app-toolbar' },
          h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintX12'),
          h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
          h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save note'),
          h('span', { class: 'grow' }),
          h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Terminal')
        ),
        h('div', { class: 'mw-hero' }, iconEl('sparkles', 28), h('div', {}, h('h2', {}, 'MintX12'), h('p', { class: 'muted' }, 'Live system panel + personal notes.'))),
        status,
        notes
      );
      win.body.append(root);
      render();
    },
  },
];
