/* MintSS OS 3.0 · MintFpsBooster */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintfpsbooster',
  name: 'MintFpsBooster',
  icon: 'rocket',
  color: '#f97316',
  description: 'Performance mode: reduce motion and transparency for smoother FPS',
  singleton: true,
  width: 520,
  height: 380,
  minWidth: 360,
  minHeight: 260,

  mount(win, os) {
    const status = h('div', { class: 'mu-status muted' }, '');
    const state = () => ({ reduceMotion: !!os.settings.get('reduceMotion'), transparency: os.settings.get('transparency') !== false });
    const render = () => {
      const s = state();
      const boosted = s.reduceMotion && !s.transparency;
      status.textContent = boosted ? 'Performance mode is ON (reduced motion, transparency off).' : 'Performance mode is OFF.';
    };
    const boost = () => { os.settings.update('reduceMotion', true); os.settings.update('transparency', false); os.notify({ title: 'MintFpsBooster', message: 'Performance mode enabled.', icon: 'rocket' }); render(); };
    const restore = () => { os.settings.update('reduceMotion', false); os.settings.update('transparency', true); os.notify({ title: 'MintFpsBooster', message: 'Default visuals restored.', icon: 'sparkles' }); render(); };

    const root = h('div', { class: 'app mintfps-app' },
      h('div', { class: 'app-toolbar' },
        h('button', { class: 'btn primary', type: 'button', onclick: boost }, iconEl('rocket', 13), 'Enable boost'),
        h('button', { class: 'btn', type: 'button', onclick: restore }, iconEl('refresh', 13), 'Restore defaults'),
        h('span', { class: 'grow' }),
        h('span', { class: 'pill accent' }, 'MintFpsBooster')
      ),
      h('div', { class: 'mw-hero' }, iconEl('rocket', 28), h('div', {}, h('h2', {}, 'FPS Booster'), h('p', { class: 'muted' }, 'Applies a simple performance profile (reduced motion, less transparency).'))),
      status
    );
    win.body.append(root);
    render();
  },
};
