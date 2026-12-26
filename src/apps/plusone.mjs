/* MintSS OS 3.0 · Mint+1 hub */

import { h, iconEl, logo } from '../os/ui.mjs';

const CORE = [
  { name: 'MintTree', icon: 'folder', color: '#34d399', desc: 'File tree explorer over MintFS', service: 'mint-tree' },
  { name: 'MintJS', icon: 'code', color: '#f59e0b', desc: 'Sandboxed JavaScript runtime', service: 'mint-js' },
  { name: 'MintWASM', icon: 'cpu', color: '#8b5cf6', desc: 'WebAssembly module loader', service: 'mint-wasm' },
  { name: 'MintInit', icon: 'power', color: '#34d399', desc: 'Service supervisor and boot order', service: 'mint-init' },
  { name: 'MintFS', icon: 'database', color: '#38bdf8', desc: 'Persistent virtual file system', service: 'mint-fs' },
  { name: 'MintStorage', icon: 'save', color: '#fbbf24', desc: 'Namespaced browser storage', service: 'mint-storage' },
  { name: 'MintIndex', icon: 'search', color: '#fb7185', desc: 'Search index for files and apps', service: 'mint-index' },
  { name: 'MintLithium', icon: 'battery', color: '#22d3ee', desc: 'Power, memory and frame telemetry', service: 'mint-lithium' },
  { name: 'MintKernel', icon: 'cpu', color: '#f97316', desc: 'Web kernel identity and capabilities', service: 'mint-kernel' },
  { name: 'MintVer', icon: 'check', color: '#a3e635', desc: 'Version and component registry', service: 'mint-ver' },
  { name: 'MintOS', icon: 'monitor', color: '#34d399', desc: 'The system identity, assembled', service: 'mint-os' },
  { name: 'MintFont', icon: 'type', color: '#f472b6', desc: 'Display typography and font presets', service: 'mint-font' },
  { name: 'MintCursor', icon: 'cursor', color: '#c084fc', desc: 'Cursor themes and pointer styles', service: 'mint-cursor' },
  { name: 'MintVM', icon: 'code', color: '#22d3ee', desc: 'Stack virtual machine and assembler', service: 'mint-vm' },
  { name: 'MintBM', icon: 'rocket', color: '#fbbf24', desc: 'Boot manager and boot-loader', service: 'mint-bm' },
  { name: 'MintBootX64', icon: 'cpu', color: '#f97316', desc: 'x86_64 boot stage · web bridge', service: 'mint-bootx64' },
  { name: 'MintM', icon: 'activity', color: '#22d3ee', desc: 'Machine and process monitor', service: 'mint-m' },
  { name: 'MintGL', icon: 'cube', color: '#22d3ee', desc: 'WebGL renderer · WebRTC · 4.5', service: 'mint-gl' },
  { name: 'MintStore', icon: 'store', color: '#2dd4bf', desc: 'App catalog and storefront', service: 'mint-store' },
  { name: 'MintInit1A', icon: 'power', color: '#34d399', desc: 'System service stage', service: 'mint-init1a' },
  { name: 'MintInit1B', icon: 'grid', color: '#38bdf8', desc: 'Session service stage', service: 'mint-init1b' },
  { name: 'MintWorker', icon: 'cpu', color: '#f59e0b', desc: 'Background Web Worker pool', service: 'mint-worker' },
  { name: 'MintUEFI', icon: 'shield', color: '#38bdf8', desc: 'UEFI BIOS stage · web bridge', service: 'mint-uefi' },
  { name: 'MintDesktop', icon: 'monitor', color: '#fbbf24', desc: 'Desktop layer; turns on the Shell', service: 'mint-desktop' },
];

export default {
  id: 'plusone',
  name: 'Mint+1',
  icon: 'sparkles',
  color: '#a3e635',
  description: 'Mint Core status and installable extras',
  singleton: true,
  width: 780,
  height: 600,
  minWidth: 480,
  minHeight: 380,

  mount(win, os) {
    const extrasHost = h('div', { class: 'plus-extras' });
    const extrasCount = h('span', { class: 'pill' }, '');
    const coreHost = h('div', { class: 'plus-core-grid' });

    const stateDot = (state) => h('span', { class: `plus-dot ${state}`, title: state });

    for (const item of CORE) {
      const svc = os.init.get(item.service);
      const state = svc?.state || 'registered';
      coreHost.append(h('div', { class: 'plus-core-card', style: `--core-color:${item.color}` },
        h('div', { class: 'plus-core-icon' }, iconEl(item.icon, 17)),
        h('div', { class: 'plus-core-copy' },
          h('div', { class: 'plus-core-name' }, item.name, stateDot(state)),
          h('div', { class: 'plus-core-desc' }, item.desc)
        ),
        h('span', { class: 'plus-core-state' }, state)
      ));
    }
    coreHost.append(h('div', { class: 'plus-core-card is-self', style: '--core-color:#a3e635' },
      h('div', { class: 'plus-core-icon' }, iconEl('sparkles', 17)),
      h('div', { class: 'plus-core-copy' },
        h('div', { class: 'plus-core-name' }, 'Mint+1', stateDot('running')),
        h('div', { class: 'plus-core-desc' }, 'This hub: extras and core status')
      ),
      h('span', { class: 'plus-core-state' }, 'running')
    ));

    const renderExtras = () => {
      const extras = os.plusone.list();
      const installed = extras.filter((e) => e.enabled).length;
      extrasCount.textContent = `${installed} of ${extras.length} installed`;
      extrasHost.replaceChildren();
      for (const extra of extras) {
        const actions = h('div', { class: 'plus-extra-actions' });
        if (extra.enabled) {
          actions.append(h('button', {
            class: 'btn', type: 'button', onclick: () => os.openApp(extra.id),
          }, 'Open'));
        }
        actions.append(h('button', {
          class: `btn ${extra.enabled ? 'btn-danger' : 'btn-primary'}`, type: 'button',
          onclick: () => {
            os.setExtra(extra.id, !extra.enabled);
            renderExtras();
            renderCoreStates();
          },
        }, extra.enabled ? 'Remove' : 'Install'));
        extrasHost.append(h('div', { class: `plus-extra${extra.enabled ? ' enabled' : ''}`, style: `--extra-color:${extra.color}` },
          h('div', { class: 'plus-extra-icon' }, iconEl(extra.icon, 18)),
          h('div', { class: 'plus-extra-copy' },
            h('b', {}, extra.name),
            h('span', {}, extra.description)
          ),
          actions
        ));
      }
    };

    const renderCoreStates = () => {
      const cards = [...coreHost.querySelectorAll('.plus-core-card')];
      for (const card of cards) {
        const name = card.querySelector('.plus-core-name')?.textContent || '';
        const core = CORE.find((c) => name.startsWith(c.name));
        if (!core) continue;
        const state = os.init.get(core.service)?.state || 'registered';
        const dot = card.querySelector('.plus-dot');
        if (dot) dot.className = `plus-dot ${state}`;
        const label = card.querySelector('.plus-core-state');
        if (label) label.textContent = state;
      }
    };

    renderExtras();

    const root = h('div', { class: 'app plus-app' },
      h('div', { class: 'plus-hero' },
        h('div', { class: 'plus-hero-logo' }, logo(54)),
        h('div', {},
          h('h2', {}, 'Mint+1'),
          h('p', {}, 'The layer where MintSS grows. Check on the Mint Core, then add one more thing.'),
          h('div', { class: 'row', style: 'margin-top:9px' },
            h('span', { class: 'pill accent' }, 'Mint Core 25'),
            extrasCount,
            h('span', { class: 'pill' }, 'v3.0 + 1')
          )
        )
      ),
      h('div', { class: 'plus-section' },
        h('div', { class: 'plus-section-head' },
          h('h3', {}, 'Mint Core'),
          h('span', { class: 'muted' }, 'Live status from MintInit')
        ),
        coreHost
      ),
      h('div', { class: 'plus-section' },
        h('div', { class: 'plus-section-head' },
          h('h3', {}, 'Extras'),
          h('span', { class: 'muted' }, 'Optional apps · removing one closes its windows')
        ),
        extrasHost
      ),
      h('div', { class: 'plus-foot' },
        h('span', {}, 'MintSS 3.0 “Minty”'),
        h('span', {}, '·'),
        h('span', {}, `${os.init.running().length} services running`),
        h('span', {}, '·'),
        h('span', {}, `${os.storage.usage().keys} storage keys`)
      )
    );
    win.body.append(root);
  },
};
