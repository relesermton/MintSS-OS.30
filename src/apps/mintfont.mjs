/* MintSS OS 3.0 · MintFont studio */

import { h, iconEl, logo } from '../os/ui.mjs';

export default {
  id: 'mintfont',
  name: 'MintFont',
  icon: 'type',
  color: '#f472b6',
  description: 'Preview and apply Mint display typography',
  singleton: true,
  width: 820,
  height: 600,
  minWidth: 480,
  minHeight: 380,

  mount(win, os) {
    let sample = 'The quick mint fox jumps over the lazy browser.';

    const sampleInput = h('input', {
      class: 'field mf-sample-input',
      value: sample,
      'aria-label': 'Sample text',
      oninput: (e) => {
        sample = e.target.value || 'MintSS';
        document.querySelectorAll('.mint-font-card .mf-sample').forEach((el) => { el.textContent = sample; });
      },
    });

    const currentPill = h('span', { class: 'pill accent' }, '');
    const resetBtn = h('button', {
      class: 'btn', type: 'button',
      onclick: () => { os.mintfont.reset(); render(); },
    }, iconEl('restart', 13), 'Reset to Mint UI');

    const cardsHost = h('div', { class: 'mf-grid' });

    const render = () => {
      const current = os.mintfont.current();
      currentPill.textContent = current ? `Display: ${current.name}` : 'Display: Mint UI';
      cardsHost.replaceChildren();
      for (const font of os.mintfont.list()) {
        const preview = h('div', {
          class: 'mf-preview',
          style: {
            fontFamily: font.stack,
            fontWeight: font.weight,
            letterSpacing: font.tracking,
            textShadow: font.shadow,
          },
        },
        h('div', { class: 'mf-aa' }, 'Aa'),
        h('div', { class: 'mf-sample' }, sample),
        h('div', { class: 'mf-alphabet' }, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'),
        h('div', { class: 'mf-alphabet' }, 'abcdefghijklmnopqrstuvwxyz 0123456789')
        );

        cardsHost.append(h('article', { class: `mint-font-card${font.active ? ' active' : ''}` },
          h('header', { class: 'mf-head' },
            h('div', {},
              h('div', { class: 'mf-name' }, font.name),
              h('div', { class: 'mf-tagline' }, font.tagline)
            ),
            font.active ? h('span', { class: 'pill accent' }, 'Active') : null
          ),
          preview,
          h('footer', { class: 'mf-foot' },
            h('button', {
              class: `btn ${font.active ? '' : 'btn-primary'}`, type: 'button',
              onclick: () => { os.mintfont.use(font.id); render(); },
            }, iconEl(font.active ? 'check' : 'type', 13), font.active ? 'In use' : 'Use for display'),
            h('button', {
              class: 'btn', type: 'button',
              onclick: async () => {
                try {
                  await navigator.clipboard.writeText(`font-family: ${font.stack}; font-weight: ${font.weight}; letter-spacing: ${font.tracking};`);
                  os.notify({ title: 'CSS copied', message: `${font.name} font stack is on your clipboard.`, icon: 'copy', timeout: 2400 });
                } catch {
                  os.notify({ title: 'Clipboard unavailable', message: 'Your browser would not let MintFont copy the CSS.', icon: 'alert' });
                }
              },
            }, iconEl('copy', 13), 'Copy CSS')
          )
        ));
      }
    };

    const root = h('div', { class: 'app mintfont-app' },
      h('div', { class: 'mf-hero' },
        h('div', { class: 'mf-hero-logo' }, logo(50)),
        h('div', { class: 'grow' },
          h('h2', {}, 'MintFont'),
          h('p', {}, 'Three Mint display faces for headings, clocks and the things that deserve to be loud. Font stacks adapt to the faces installed on your device.')
        ),
        currentPill
      ),
      h('div', { class: 'mf-tester' },
        iconEl('type', 15),
        sampleInput,
        resetBtn
      ),
      cardsHost,
      h('div', { class: 'mf-foot-note' },
        h('span', {}, 'Applied to the brand, boot screen, lock clock, Welcome headings, About, Mint+1 and the Clock display.'),
        h('span', {}, 'Body text stays on the Mint UI system font.')
      )
    );
    win.body.append(root);
    render();
  },
};
