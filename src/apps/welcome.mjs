/* MintSS OS 3.0 · Welcome */

import { h, logo, iconEl } from '../os/ui.mjs';

function card({ icon, title, text, onclick }) {
  return h('button', { class: 'welcome-card', type: 'button', onclick },
    h('span', { class: 'wc-icon' }, iconEl(icon, 16)),
    h('span', {},
      h('b', {}, title),
      h('span', {}, text)
    )
  );
}

export default {
  id: 'welcome',
  name: 'Welcome',
  icon: 'sparkles',
  color: '#34d399',
  description: 'Say hello to MintSS 3.0',
  singleton: true,
  width: 620,
  height: 590,
  minWidth: 420,
  minHeight: 380,
  mount(win, os) {
    const root = h('div', { class: 'app welcome-app' });

    const actions = h('div', { class: 'welcome-actions' },
      h('button', {
        class: 'btn btn-primary', type: 'button',
        onclick: () => os.openApp('files'),
      }, iconEl('folder', 13), 'Open Files'),
      h('button', {
        class: 'btn', type: 'button',
        onclick: () => os.openApp('terminal'),
      }, iconEl('terminal', 13), 'Launch Terminal'),
      h('button', {
        class: 'btn', type: 'button',
        onclick: () => os.openApp('settings', { tab: 'appearance' }),
      }, iconEl('palette', 13), 'Personalize'),
      h('button', {
        class: 'btn btn-primary', type: 'button',
        onclick: () => os.openApp('assistant'),
      }, iconEl('sparkles', 13), 'Assistant')
    );

    root.append(
      h('div', { class: 'welcome-hero' },
        h('div', { class: 'welcome-logo' }, logo(68)),
        h('h1', {}, 'Welcome to MintSS ', h('span', {}, '3.0')),
        h('p', {}, 'A fresh little desktop that runs entirely in your browser. Explore your files, write some code, paint, play, and make it yours.'),
        h('div', { class: 'welcome-actions' },
          h('span', { class: 'pill accent' }, '● Version 3.0.0 “Minty”'),
          h('span', { class: 'pill' }, 'Web-native'),
          h('span', { class: 'pill' }, 'Yours to keep')
        ),
        actions
      ),
      h('div', { class: 'welcome-grid' },
        card({
          icon: 'folder', title: 'Your files, in the browser',
          text: 'A persistent virtual disk with folders, notes and code.',
          onclick: () => os.openApp('files'),
        }),
        card({
          icon: 'terminal', title: 'A real little shell',
          text: 'Try neofetch, ls, cd or theme light in MintShell.',
          onclick: () => os.openApp('terminal'),
        }),
        card({
          icon: 'keyboard', title: 'Keyboard shortcuts',
          text: 'Alt+Space for the Mint menu, Ctrl+Alt+T for a terminal.',
          onclick: () => os.notify({ title: 'Shortcuts', message: 'Alt+Space · Mint menu  |  Ctrl+Alt+T · Terminal  |  Ctrl+S · Save in MintPad', icon: 'keyboard' }),
        }),
        card({
          icon: 'palette', title: 'Make it feel like home',
          text: 'Seven wallpapers, six accents, light and dark themes.',
          onclick: () => os.openApp('settings', { tab: 'appearance' }),
        })
      ),
      h('div', { class: 'welcome-foot' },
        h('span', {}, 'HTML5'),
        h('span', {}, '·'),
        h('span', {}, 'CSS'),
        h('span', {}, '·'),
        h('span', {}, 'TypeScript types'),
        h('span', {}, '·'),
        h('span', {}, 'ES modules'),
        h('span', {}, '·'),
        h('span', {}, 'MintSS Systems')
      )
    );
    win.body.append(root);
  },
};
