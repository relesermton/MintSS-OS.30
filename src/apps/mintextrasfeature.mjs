/* MintSS OS 3.0 · MintExtarasfeature (feature flags hub) */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintextrasfeature',
  name: 'MintExtarasfeature',
  icon: 'sparkles',
  color: '#c084fc',
  description: 'Toggle MintSS extra features',
  singleton: true,
  width: 680,
  height: 560,
  minWidth: 440,
  minHeight: 360,

  mount(win, os) {
    const listHost = h('div', {});
    const status = h('span', { class: 'muted' }, '');

    const FEATURES = [
      {
        title: 'Tools-Expansion',
        desc: 'MintShell variables, `import tools`, `;` chaining (Terminal).',
        get: () => os.storage.get('terminal.toolsExpansion') === true,
        set: (on) => os.storage.set('terminal.toolsExpansion', on),
      },
      {
        title: 'Developer Mode',
        desc: 'Developer diagnostics in Settings.',
        get: () => !!os.settings.get('devMode'),
        set: (on) => os.settings.update('devMode', on),
      },
      {
        title: 'Compact Mode',
        desc: 'Tighter top bar and window chrome.',
        get: () => !!os.settings.get('compactMode'),
        set: (on) => os.settings.update('compactMode', on),
      },
      {
        title: 'Reduce Motion',
        desc: 'Minimize animations and transitions.',
        get: () => !!os.settings.get('reduceMotion'),
        set: (on) => os.settings.update('reduceMotion', on),
      },
      {
        title: 'Transparency',
        desc: 'Glass / translucent window surfaces.',
        get: () => os.settings.get('transparency') !== false,
        set: (on) => os.settings.update('transparency', on),
      },
      {
        title: 'Show Seconds',
        desc: 'Seconds in the top-bar clock.',
        get: () => !!os.settings.get('showSeconds'),
        set: (on) => { os.settings.update('showSeconds', on); if (os.tick) os.tick(); },
      },
      {
        title: 'System Sounds',
        desc: 'Startup chime and UI sounds.',
        get: () => os.settings.get('soundEnabled') !== false,
        set: (on) => os.settings.update('soundEnabled', on),
      },
      {
        title: 'Notifications',
        desc: 'In-system toast notifications.',
        get: () => os.settings.get('notificationsEnabled') !== false,
        set: (on) => os.settings.update('notificationsEnabled', on),
      },
    ];

    const render = () => {
      listHost.replaceChildren();
      let onCount = 0;
      for (const feature of FEATURES) {
        const isOn = !!feature.get();
        if (isOn) onCount++;
        const toggle = h('button', {
          class: `toggle${isOn ? ' on' : ''}`, type: 'button',
          role: 'switch', 'aria-checked': String(isOn),
          'aria-label': feature.title,
          onclick: () => {
            feature.set(!feature.get());
            status.textContent = `${feature.title} ${feature.get() ? 'enabled' : 'disabled'}.`;
            render();
          },
        }, h('span', { class: 'toggle-knob' }));
        listHost.append(h('div', { class: 'setting-row' },
          h('div', { class: 'setting-copy' },
            h('div', { class: 'setting-title' }, feature.title),
            h('div', { class: 'setting-desc' }, feature.desc)),
          h('div', { class: 'setting-control' }, toggle)));
      }
      status.textContent = `${onCount} of ${FEATURES.length} features on`;
    };

    const root = h('div', { class: 'app mintappm-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'MintExtarasfeature'),
        h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('plusone') }, iconEl('plus', 13), 'Mint+1 extras'),
        h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('terminal') }, iconEl('terminal', 13), 'Open Terminal'),
        h('span', { class: 'grow' }),
        status),
      h('div', { class: 'mw-hero' },
        iconEl('sparkles', 28),
        h('div', {},
          h('h2', {}, 'MintExtarasfeature'),
          h('p', { class: 'muted' }, 'Extra feature flags for MintSS. Changes apply immediately (Tools-Expansion applies to new Terminal windows too).'))),
      h('section', { class: 'appm-section' },
        h('h3', {}, 'Features'),
        listHost));
    win.body.append(root);
    render();
  },
};
