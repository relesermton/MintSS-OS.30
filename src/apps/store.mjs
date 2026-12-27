/* MintSS OS 3.0 · Mint Store */

import { h, iconEl, formatBytes } from '../os/ui.mjs';

export default {
  id: 'store',
  name: 'Mint Store',
  icon: 'store',
  color: '#2dd4bf',
  description: 'Discover, install and open Mint apps',
  singleton: true,
  width: 900,
  height: 620,
  minWidth: 560,
  minHeight: 400,

  mount(win, os) {
    let category = 'All';
    let query = '';

    const searchInput = h('input', {
      type: 'search', placeholder: 'Search the Mint Store…', 'aria-label': 'Search the Mint Store',
      spellcheck: 'false',
      oninput: (e) => { query = e.target.value; render(); },
    });
    const featuredHost = h('div', { class: 'store-featured' });
    const grid = h('div', { class: 'store-grid' });
    const categoryHost = h('div', { class: 'store-cats' });
    const installedCount = h('span', { class: 'pill accent' }, '');
    const extrasCount = h('span', { class: 'pill' }, '');
    const storageLine = h('div', { class: 'store-storage-line' }, '');
    const statusLeft = h('span', {});
    const statusRight = h('span', {});

    const visible = () => {
      let items = os.store.search(query);
      if (category === 'Installed') items = items.filter((item) => item.installed);
      else if (category !== 'All') items = items.filter((item) => item.category === category);
      return items;
    };

    const install = (id) => { os.setExtra(id, true); render(); };
    const remove = (id) => { os.setExtra(id, false); render(); };
    const uninstallAppm = (id) => {
      if (os.appmRunner) os.appmRunner.unpublish(id, os);
      else if (os.appm) os.appm.uninstall(id);
      const handles = os.instances ? os.instances.get(id) : null;
      if (handles) [...handles].forEach((handle) => handle.close(true));
      os.notify({ title: 'App uninstalled', message: id, icon: 'trash' });
      render();
    };

    const actionButton = (item, compact = false) => {
      if (!item.installed) {
        return h('button', {
          class: `btn btn-primary${compact ? '' : ' store-action'}`, type: 'button',
          onclick: () => install(item.id),
        }, iconEl('download', 12), 'Install');
      }
      return h('button', {
        class: `btn${compact ? '' : ' store-action'}`, type: 'button',
        onclick: () => os.openApp(item.id),
      }, iconEl('external', 12), 'Open');
    };

    const renderFeatured = () => {
      const item = os.store.featured();
      if (!item) { featuredHost.replaceChildren(); return; }
      featuredHost.replaceChildren(h('div', { class: 'store-hero', style: `--hero-color:${item.color}` },
        h('div', { class: 'store-hero-icon' }, iconEl(item.icon, 32)),
        h('div', { class: 'store-hero-copy' },
          h('div', { class: 'store-hero-kicker' }, 'Featured · renderer 4.5'),
          h('h2', {}, item.name),
          h('p', {}, 'A live WebGL shader canvas, a WebRTC loopback preview, GPU introspection and a renderer log. Built on MintGL 4.5 with WebGL + WebRTC.'),
          h('div', { class: 'row', style: 'margin-top:9px' },
            h('span', { class: 'pill accent' }, 'WebGL'),
            h('span', { class: 'pill' }, 'WebRTC'),
            h('span', { class: 'pill' }, item.installed ? 'Installed' : 'Free')
          )
        ),
        h('div', { class: 'store-hero-actions' },
          actionButton(item, true),
          h('button', {
            class: 'btn', type: 'button', onclick: () => os.openApp('plusone'),
          }, iconEl('sparkles', 12), 'Extras hub')
        )
      ));
    };

    const card = (item) => h('article', { class: `store-card${item.installed ? ' installed' : ''}`, style: `--card-color:${item.color}` },
      h('div', { class: 'store-card-top' },
        h('div', { class: 'store-card-icon' }, iconEl(item.icon, 22)),
        h('div', { class: 'store-card-head' },
          h('div', { class: 'store-card-name' }, item.name),
          h('div', { class: 'store-card-cat' }, item.category)
        ),
        item.installed ? h('span', { class: 'store-installed' }, iconEl('check', 10), 'Installed') : null
      ),
      h('p', { class: 'store-card-desc' }, item.description),
      h('div', { class: 'store-card-foot' },
        h('span', { class: 'store-size' }, item.size),
        h('span', { class: 'grow' }),
        item.optional && item.installed
          ? h('button', { class: 'icon-btn', type: 'button', title: `Uninstall ${item.name}`, 'aria-label': `Uninstall ${item.name}`, onclick: () => remove(item.id) }, iconEl('trash', 13))
          : item.installed && os.apps.find((a) => a.id === item.id && a._appm)
            ? h('button', { class: 'icon-btn', type: 'button', title: `Uninstall ${item.name}`, 'aria-label': `Uninstall ${item.name}`, onclick: () => uninstallAppm(item.id) }, iconEl('trash', 13))
            : null,
        actionButton(item)
      )
    );

    const render = () => {
      renderFeatured();
      const items = visible();
      grid.replaceChildren(...(items.length ? items.map(card) : [
        h('div', { class: 'store-empty' }, iconEl('search', 30), h('strong', {}, 'Nothing here yet'), h('span', {}, 'Try another search or category.')),
      ]));
      categoryHost.replaceChildren(...os.store.categories().map((cat) => h('button', {
        class: `store-cat${category === cat ? ' active' : ''}`, type: 'button',
        onclick: () => { category = cat; render(); },
      }, cat === 'All' ? iconEl('grid', 13) : cat === 'Installed' ? iconEl('check', 13) : cat === 'Extras' ? iconEl('plus', 13) : cat === 'System' ? iconEl('settings', 13) : iconEl('store', 13), cat)));
      const stats = os.store.stats();
      installedCount.textContent = `${stats.installed} of ${stats.total} installed`;
      extrasCount.textContent = `${stats.extrasInstalled} of ${stats.extras} extras`;
      const storage = os.storage.usage();
      storageLine.textContent = `${storage.keys} storage keys · ${formatBytes(storage.bytes)}`;
      statusLeft.textContent = `${items.length} app${items.length === 1 ? '' : 's'} shown`;
      statusRight.textContent = category === 'All' ? 'All apps' : category;
    };

    const root = h('div', { class: 'app store-app' },
      h('div', { class: 'store-top' },
        h('div', { class: 'store-brand' },
          h('span', { class: 'store-brand-icon' }, iconEl('store', 18)),
          h('span', {}, 'Mint Store'),
          h('span', { class: 'pill' }, '3.0')
        ),
        h('div', { class: 'store-search' }, iconEl('search', 14), searchInput),
        installedCount
      ),
      h('div', { class: 'store-body' },
        h('aside', { class: 'store-side' },
          h('div', { class: 'store-side-label' }, 'Browse'),
          categoryHost,
          h('div', { class: 'store-side-label' }, 'On this machine'),
          h('div', { class: 'store-side-card' },
            extrasCount,
            storageLine,
            h('button', {
              class: 'btn', type: 'button', style: 'width:100%;margin-top:8px',
              onclick: () => os.openApp('plusone'),
            }, iconEl('sparkles', 12), 'Open Mint+1')
          )
        ),
        h('div', { class: 'store-main' },
          featuredHost,
          h('div', { class: 'store-section-head' },
            h('h3', {}, category === 'All' ? 'All apps' : category),
            h('span', { class: 'muted' }, 'Free · local · yours')
          ),
          grid
        )
      ),
      h('div', { class: 'app-statusbar' }, statusLeft, h('span', { class: 'grow' }), statusRight, h('span', {}, 'MintStore'))
    );
    win.body.append(root);
    render();
    requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
  },
};
