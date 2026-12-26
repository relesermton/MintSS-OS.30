/* MintSS OS 3.0 · MintE2B */
import { h, iconEl } from '../os/ui.mjs';
import { REG_PASSWORD_PATH, REG_PASSWORD_VALUE } from '../os/registry.mjs';

export default {
  id: 'minte2b',
  name: 'MintE2B',
  icon: 'cpu',
  color: '#ff8800',
  description: 'Store and manage E2B API key',
  singleton: true,
  width: 620, height: 380, minWidth: 420, minHeight: 280,
  mount(win, os) {
    const keyInput = h('input', { class: 'field', type: 'password', placeholder: 'e2b_...', value: os.storage.get('e2b.key') || '' });
    const regStatus = () => {
      const hex = os.registry ? os.registry.getPasswordHex() : '';
      return hex ? 'Password stored in Register (hex).' : 'Password not set in Register.';
    };
    const status = h('div', { class: 'mu-status muted' },
      (os.storage.get('e2b.key') ? 'E2B key stored locally. ' : 'No E2B key stored. ') + regStatus());
    const save = () => {
      try {
        const key = keyInput.value.trim();
        if (key) os.storage.set('e2b.key', key); else os.storage.removeItem('e2b.key');
        const savedKey = os.storage.get('e2b.key') || '';
        status.textContent = (savedKey === key
          ? (key ? 'E2B key saved locally. ' : 'E2B key cleared. ')
          : 'Save failed: key did not stick. ') + regStatus();
      } catch (e) {
        status.textContent = 'Save failed: ' + (e && e.message ? e.message : e);
      }
    };
    const clear = () => {
      keyInput.value = '';
      os.storage.removeItem('e2b.key');
      status.textContent = 'E2B key cleared. ' + regStatus();
    };
    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('cpu', 13), 'MintE2B'),
        h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('save', 13), 'Save'),
        h('button', { class: 'btn', type: 'button', onclick: clear }, iconEl('trash', 13), 'Clear key'),
        h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('mintregister') }, iconEl('database', 13), 'Open Register'),
        h('span', { class: 'grow' }), status
      ),
      h('div', { class: 'mw-hero' }, iconEl('cpu', 28), h('div', {}, h('h2', {}, 'E2B'), h('p', { class: 'muted' }, 'Store your E2B API key locally in MintStorage. The password is not stored here — it lives in Register.'))),
      h('div', { style: 'padding:0 18px; display:flex; flex-direction:column; gap:10px;' },
        h('label', { class: 'setting-label' }, 'E2B API key'),
        keyInput,
        h('div', { class: 'muted', style: 'font-size:11px; word-break:break-all;' },
          `Password: ${REG_PASSWORD_PATH}\\${REG_PASSWORD_VALUE} (in the Register app)`)
      )
    ));
  }
};
