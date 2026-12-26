/* MintSS OS 3.0 · MintFpsHandler */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintfpshandler',
  name: 'MintFpsHandler',
  icon: 'activity',
  color: '#a3e635',
  description: 'Live FPS monitor and animation controls',
  singleton: true,
  width: 520,
  height: 400,
  minWidth: 360,
  minHeight: 260,

  mount(win, os) {
    const fpsEl = h('div', { class: 'mf-fps' }, '–');
    const info = h('div', { class: 'mw-rows' });
    const render = () => {
      const snap = os.lithium?.snapshot ? os.lithium.snapshot() : { fps: null };
      fpsEl.textContent = `${snap.fps ?? '–'} fps`;
      info.replaceChildren();
      const add = (k, v) => info.append(h('div', { class: 'mw-row' }, h('span', { class: 'mw-k' }, k), h('span', { class: 'mw-v' }, String(v ?? '–'))));
      add('FPS (MintLithium)', snap.fps ?? '–');
      add('Reduce motion', os.settings.get('reduceMotion') ? 'On' : 'Off');
      add('Transparency', os.settings.get('transparency') ? 'On' : 'Off');
      add('Animation quality', os.settings.get('reduceMotion') ? 'Reduced' : 'Full');
    };

    const toggleMotion = () => {
      os.settings.update('reduceMotion', !os.settings.get('reduceMotion'));
      render();
    };

    const root = h('div', { class: 'app mintfps-app' },
      h('div', { class: 'app-toolbar' },
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('button', { class: 'btn', type: 'button', onclick: toggleMotion }, iconEl('pause', 13), 'Toggle reduce motion'),
        h('span', { class: 'grow' }),
        h('span', { class: 'pill accent' }, 'MintFpsHandler')
      ),
      h('div', { class: 'mw-hero' }, iconEl('activity', 28), h('div', {}, h('h2', {}, 'FPS & motion'), fpsEl)),
      info
    );
    win.body.append(root);
    render();
    const timer = setInterval(render, 1000);
    win.onClose(() => clearInterval(timer));
  },
};
