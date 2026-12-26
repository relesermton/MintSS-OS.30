/* MintSS OS 3.0 · Register (registry editor for HKEY_LOCAL_MINT) */
import { h, iconEl, promptDialog, confirmDialog } from '../os/ui.mjs';
import {
  REG_PASSWORD_PATH, REG_PASSWORD_VALUE, REG_PASSWORD_VALUE_ALIAS, decodeHex,
} from '../os/registry.mjs';

const isPasswordHexValue = (path, name) => {
  const samePath = String(path).toLowerCase() === REG_PASSWORD_PATH.toLowerCase();
  const lower = String(name).toLowerCase();
  return samePath && (lower === REG_PASSWORD_VALUE.toLowerCase() || lower === REG_PASSWORD_VALUE_ALIAS.toLowerCase());
};

export default {
  id: 'mintregister',
  name: 'Register',
  icon: 'database',
  color: '#f59e0b',
  description: 'Registry editor for HKEY_LOCAL_MINT',
  singleton: true,
  width: 860,
  height: 600,
  minWidth: 520,
  minHeight: 360,

  mount(win, os) {
    const registry = os.registry;
    const treeHost = h('div', { class: 'reg-tree' });
    const valuesHost = h('div', { class: 'reg-values' });
    const pathLabel = h('div', { class: 'reg-path' }, REG_PASSWORD_PATH);
    const pathInput = h('input', { class: 'field reg-path-input', type: 'text', placeholder: 'HKEY_LOCAL_MINT\\software\\Database3\\Password', spellcheck: 'false' });
    const pwHelperStatus = h('span', { class: 'muted' }, '');
    const pwInput = h('input', { class: 'field', type: 'password', placeholder: 'Password text…', autocomplete: 'off' });

    let selected = REG_PASSWORD_PATH;

    const notify = (title, message, icon = 'alert') => os.notify({ title, message, icon });

    const renderTree = () => {
      treeHost.replaceChildren();
      const walk = (treeNode, pathStr, depth) => {
        const btn = h('button', {
          class: 'reg-node' + (pathStr.toLowerCase() === selected.toLowerCase() ? ' active' : ''),
          type: 'button',
          style: `padding-left:${8 + depth * 16}px`,
          onclick: () => { selected = pathStr; render(); },
        }, iconEl(depth === 0 ? 'database' : 'folder', 13), h('span', {}, treeNode.name));
        treeHost.append(btn);
        for (const child of Object.values(treeNode.children || {})) {
          walk(child, `${pathStr}\\${child.name}`, depth + 1);
        }
      };
      const roots = typeof registry.hivesTree === 'function' ? registry.hivesTree() : [registry.tree()];
      for (const rootNode of roots) walk(rootNode, rootNode.name, 0);
    };

    const editValue = async (value) => {
      const data = await promptDialog({
        title: `Edit ${value.name}`,
        message: `${selected}\n${value.name} (${value.type})`,
        value: value.data,
        placeholder: 'Value data',
        confirmLabel: 'Save',
      });
      if (data === null) return;
      registry.setValue(selected, value.name, data);
      if (isPasswordHexValue(selected, value.name)) {
        try {
          os.settings.update('password', decodeHex(data));
        } catch (e) {
          notify('Hexadecimal saved', 'Saved, but it is not valid hex — sign-in password unchanged.', 'alert');
        }
      }
      render();
    };

    const renderValues = () => {
      pathLabel.textContent = selected;
      valuesHost.replaceChildren();
      const values = registry.listValues(selected);
      valuesHost.append(h('div', { class: 'reg-row reg-row-head' },
        h('span', {}, 'Name'), h('span', {}, 'Type'), h('span', {}, 'Data'), h('span', {}, '')
      ));
      if (!values.length) {
        valuesHost.append(h('div', { class: 'empty-state small' },
          h('strong', {}, 'No values'), h('span', {}, 'Use “New value” to add one.')));
        return;
      }
      for (const value of values) {
        const delBtn = h('button', {
          class: 'icon-btn', type: 'button', title: 'Delete value', 'aria-label': `Delete ${value.name}`,
          onclick: async () => {
            const ok = await confirmDialog({ title: 'Delete value', message: `Delete “${value.name}” from ${selected}?`, confirmLabel: 'Delete', danger: true });
            if (!ok) return;
            registry.deleteValue(selected, value.name);
            render();
          },
        }, iconEl('trash', 13));
        valuesHost.append(h('div', { class: 'reg-row' },
          h('button', { class: 'reg-value-name', type: 'button', title: 'Edit value', onclick: () => editValue(value) }, value.name),
          h('span', { class: 'reg-type' }, value.type),
          h('button', { class: 'reg-value-data', type: 'button', title: 'Edit value', onclick: () => editValue(value) }, value.data || '(empty)'),
          delBtn
        ));
      }
    };

    const render = () => { renderTree(); renderValues(); };

    const goToPath = () => {
      const target = pathInput.value.trim();
      if (!target) return;
      if (!registry.exists(target)) {
        notify('Key not found', `There is no key “${target}”.`, 'alert');
        return;
      }
      selected = registry.fullPath(target);
      render();
    };

    const newKey = async () => {
      const name = await promptDialog({
        title: 'New key',
        message: `Key name under ${selected} (or a full HKEY_LOCAL_MINT path).`,
        placeholder: 'NewKey',
        confirmLabel: 'Create',
      });
      if (name === null || !String(name).trim()) return;
      const trimmed = String(name).trim().replace(/^[\\/]+/, '');
      const target = /^HKEY_LOCAL_MINT[\\/]/i.test(trimmed) ? trimmed : `${selected}\\${trimmed}`;
      selected = registry.createKey(target);
      render();
    };

    const newValue = async () => {
      const name = await promptDialog({ title: 'New value', message: `Value name in ${selected}.`, placeholder: 'ValueName', confirmLabel: 'Next' });
      if (name === null || !String(name).trim()) return;
      const data = await promptDialog({ title: 'Value data', message: `${selected}\\${String(name).trim()} (REG_SZ)`, value: '', placeholder: 'Data', confirmLabel: 'Create' });
      if (data === null) return;
      registry.setValue(selected, String(name).trim(), data);
      render();
    };

    const deleteKey = async () => {
      if (!selected.includes('\\')) {
        notify('Cannot delete hive', 'A hive root cannot be deleted.', 'alert');
        return;
      }
      const ok = await confirmDialog({ title: 'Delete key', message: `Delete ${selected} and everything under it?`, confirmLabel: 'Delete', danger: true });
      if (!ok) return;
      const parent = selected.split('\\').slice(0, -1).join('\\') || 'HKEY_LOCAL_MINT';
      registry.deleteKey(selected);
      selected = parent;
      render();
    };

    const exportRegistry = () => {
      const blob = new Blob([registry.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mint-registry.json';
      a.click();
      URL.revokeObjectURL(a.href);
    };

    const storePasswordHex = () => {
      const text = pwInput.value;
      registry.setPasswordText(text);
      os.settings.update('password', text);
      pwHelperStatus.textContent = text ? `Stored hex in ${REG_PASSWORD_VALUE}.` : 'Password cleared.';
      render();
    };

    const clearPasswordHex = () => {
      pwInput.value = '';
      registry.setPasswordText('');
      os.settings.update('password', '');
      pwHelperStatus.textContent = 'Password cleared.';
      render();
    };

    pathInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); goToPath(); } });

    const root = h('div', { class: 'app register-app' },
      h('div', { class: 'app-toolbar reg-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('database', 13), 'Register'),
        h('button', { class: 'btn', type: 'button', onclick: render }, iconEl('refresh', 13), 'Refresh'),
        h('button', { class: 'btn', type: 'button', onclick: newKey }, iconEl('folder', 13), 'New key'),
        h('button', { class: 'btn', type: 'button', onclick: newValue }, iconEl('plus', 13), 'New value'),
        h('button', { class: 'btn danger', type: 'button', onclick: deleteKey }, iconEl('trash', 13), 'Delete key'),
        h('span', { class: 'grow' }),
        h('button', { class: 'btn', type: 'button', onclick: exportRegistry }, iconEl('download', 13), 'Export')
      ),
      h('div', { class: 'reg-pathbar' },
        h('span', { class: 'muted' }, 'Key:'),
        pathInput,
        h('button', { class: 'btn', type: 'button', onclick: goToPath }, 'Go'),
        pathLabel
      ),
      h('div', { class: 'reg-layout' },
        treeHost,
        valuesHost
      ),
      h('div', { class: 'reg-password-box' },
        h('div', { class: 'reg-password-head' },
          h('strong', {}, 'Password — hexadecimal'),
          h('span', { class: 'muted' }, `${REG_PASSWORD_PATH}\\${REG_PASSWORD_VALUE}`)
        ),
        h('div', { class: 'reg-password-row' },
          pwInput,
          h('button', { class: 'btn primary', type: 'button', onclick: storePasswordHex }, iconEl('save', 13), 'Store as hex'),
          h('button', { class: 'btn', type: 'button', onclick: clearPasswordHex }, iconEl('trash', 13), 'Clear'),
          pwHelperStatus
        )
      )
    );
    win.body.append(root);
    render();
  },
};
