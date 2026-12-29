/* MintSS OS 3.0 · MintWeb */

import { h, iconEl, logo } from '../os/ui.mjs';

const BOOKMARKS = [
  { name: 'Start page', url: 'mint://start', icon: 'home' },
  { name: 'Wikipedia', url: 'https://en.wikipedia.org', icon: 'globe' },
  { name: 'MDN', url: 'https://developer.mozilla.org', icon: 'code' },
  { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org', icon: 'globe' },
  { name: 'Example', url: 'https://example.com', icon: 'external' },
];

function normalize(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s === 'mint://start') return s;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^localhost(:\d+)?(\/.*)?$/i.test(s)) return `http://${s}`;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/i.test(s)) return `https://${s}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(s)}`;
}

function hostOf(url) {
  try { return new URL(url).host; } catch { return url; }
}

export default {
  id: 'browser',
  name: 'MintWeb',
  icon: 'globe',
  color: '#38bdf8',
  description: 'A small window to the wider web',
  singleton: true,
  width: 900,
  height: 600,
  minWidth: 520,
  minHeight: 360,

  mount(win, os) {
    const iframe = h('iframe', {
      title: 'Web page',
      referrerpolicy: 'no-referrer',
      allow: 'fullscreen',
    });

    const startEl = h('div', { class: 'browser-start' });
    const stage = h('div', { class: 'browser-stage' }, iframe, startEl);

    const address = h('input', {
      type: 'text', placeholder: 'Search or enter an address',
      spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Address bar',
    });
    const form = h('form', { class: 'browser-address' },
      iconEl('globe', 12),
      address,
      h('button', { class: 'icon-btn', type: 'submit', 'aria-label': 'Go', style: 'width:20px;height:20px' }, iconEl('arrow-right', 12))
    );

    const backBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back', title: 'Back' }, iconEl('arrow-left', 15));
    const fwdBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Forward', title: 'Forward' }, iconEl('arrow-right', 15));
    const reloadBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Reload', title: 'Reload' }, iconEl('refresh', 15));
    const homeBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Home', title: 'Home' }, iconEl('home', 15));
    const externalBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Open in a real tab', title: 'Open in a real tab' }, iconEl('external', 15));

    const status = h('span', {}, 'Start page');
    const statusRight = h('span', { class: 'grow' });

    const root = h('div', { class: 'app browser-app' },
      h('div', { class: 'app-toolbar' }, backBtn, fwdBtn, reloadBtn, homeBtn, form, externalBtn),
      h('div', { class: 'browser-bookmarks' },
        BOOKMARKS.map((b) => h('button', {
          class: 'bookmark', type: 'button',
          onclick: () => navigate(b.url),
        }, iconEl(b.icon, 10), b.name))
      ),
      stage,
      h('div', { class: 'app-statusbar' }, status, statusRight, h('span', {}, 'MintWeb 3.0'))
    );
    win.body.append(root);

    let history = [];
    let index = -1;
    let frame = null; // active Scramjet frame (null = direct iframe fallback)

    const updateNav = () => {
      backBtn.disabled = index <= 0;
      fwdBtn.disabled = index >= history.length - 1;
      backBtn.style.opacity = backBtn.disabled ? '.35' : '';
      fwdBtn.style.opacity = fwdBtn.disabled ? '.35' : '';
    };

    const showStart = () => {
      startEl.classList.remove('hidden');
      address.value = '';
      status.textContent = 'Start page';
      updateNav();
    };

    const renderStart = () => {
      startEl.replaceChildren(
        h('div', { class: 'bs-logo' }, logo(54)),
        h('h2', {}, 'Welcome to MintWeb'),
        h('p', {}, 'A tiny browser inside a tiny operating system. Pages load through Scramjet (a service-worker web proxy), so even sites that refuse embedding still work here.'),
        h('div', { class: 'browser-cards' },
          BOOKMARKS.filter((b) => b.url !== 'mint://start').map((b) => h('button', {
            class: 'browser-card', type: 'button',
            onclick: () => navigate(b.url),
          }, iconEl(b.icon, 16), h('span', {}, h('b', {}, b.name), h('span', {}, hostOf(b.url)))))
        ),
        h('div', { class: 'browser-wisp' },
          h('span', {}, 'WISP server'),
          h('input', {
            class: 'field', type: 'text', spellcheck: 'false', autocomplete: 'off',
            'aria-label': 'WISP server URL',
            value: os?.scramjet ? os.scramjet.getWispUrl() : '',
            onchange: (e) => {
              try {
                const url = os.scramjet.setWispUrl(e.target.value);
                e.target.value = url;
                os.notify?.({ title: 'Scramjet', message: `WISP server set to ${hostOf(url)}`, icon: 'globe' });
              } catch (err) {
                os.notify?.({ title: 'Invalid WISP server', message: err.message, icon: 'alert' });
              }
            },
          }),
          h('span', { class: 'browser-wisp-hint' }, 'Scramjet proxy endpoint — change to run your own (server/wisp.mjs)')
        )
      );
    };
    renderStart();

    function navigate(raw, { push = true } = {}) {
      const url = normalize(raw);
      if (!url) return;
      if (url === 'mint://start') {
        if (push) {
          history = history.slice(0, index + 1);
          history.push(url);
          index = history.length - 1;
        }
        showStart();
        return;
      }
      startEl.classList.add('hidden');
      address.value = url;
      status.textContent = `Loading ${hostOf(url)} via Scramjet…`;
      iframe.onload = () => {
        status.textContent = `${hostOf(url)} · loaded${frame ? ' via Scramjet' : ''}`;
      };
      loadViaScramjet(url);
      if (push) {
        history = history.slice(0, index + 1);
        history.push(url);
        index = history.length - 1;
      }
      updateNav();
    }

    async function loadViaScramjet(url) {
      if (!os?.scramjet) {
        iframe.src = url;
        return;
      }
      try {
        frame = await os.scramjet.loadInto(iframe);
        frame.go(url);
      } catch (err) {
        console.warn('[MintWeb] Scramjet unavailable, loading directly:', err);
        frame = null;
        iframe.src = url;
        status.textContent = `${hostOf(url)} · direct load (Scramjet unavailable)`;
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      navigate(address.value);
      address.blur();
    });
    backBtn.addEventListener('click', () => {
      if (index <= 0) return;
      index--;
      const url = history[index];
      if (url === 'mint://start') showStart();
      else navigate(url, { push: false });
      updateNav();
    });
    fwdBtn.addEventListener('click', () => {
      if (index >= history.length - 1) return;
      index++;
      const url = history[index];
      if (url === 'mint://start') showStart();
      else navigate(url, { push: false });
      updateNav();
    });
    reloadBtn.addEventListener('click', () => {
      const url = history[index];
      if (url && url !== 'mint://start') {
        if (frame) { os.scramjet.reload(); }
        else { iframe.src = url; }
        status.textContent = `Reloading ${hostOf(url)}…`;
      }
    });
    homeBtn.addEventListener('click', () => navigate('mint://start'));
    externalBtn.addEventListener('click', () => {
      const url = history[index];
      if (url && url !== 'mint://start') window.open(url, '_blank', 'noopener,noreferrer');
      else window.open('https://example.com', '_blank', 'noopener,noreferrer');
    });

    showStart();
  },
};
