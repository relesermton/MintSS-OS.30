/* MintSS OS 3.0 · Settings */

import {
  h, iconEl, logo, formatBytes, confirmDialog, promptDialog, contextMenu,
} from '../os/ui.mjs';
import { ACCENTS, WALLPAPERS } from '../os/settings.mjs';
import { REG_PASSWORD_PATH, REG_PASSWORD_VALUE } from '../os/registry.mjs';
import { mediaKind, mimeFor } from '../os/media.mjs';
import { CRASH_KINDS } from '../os/crashscreens.mjs';

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: 'palette' },
  { id: 'desktop', label: 'Desktop', icon: 'monitor' },
  { id: 'display', label: 'Display', icon: 'monitor' },
  { id: 'sound', label: 'Sound', icon: 'volume' },
  { id: 'privacy', label: 'Privacy', icon: 'shield' },
  { id: 'developer', label: 'Developer', icon: 'code' },
  { id: 'system', label: 'System', icon: 'cpu' },
  { id: 'about', label: 'About', icon: 'info' },
];

export default {
  id: 'settings',
  name: 'Settings',
  icon: 'settings',
  color: '#94a3b8',
  description: 'Make MintSS feel like yours',
  singleton: true,
  width: 760,
  height: 560,
  minWidth: 480,
  minHeight: 360,

  mount(win, os, options = {}) {
    const settings = os.settings;
    const fs = os.fs;
    let active = TABS.some((t) => t.id === options.tab) ? options.tab : 'appearance';

    const avatar = h('span', { class: 'user-avatar' }, (settings.get('username') || 'M').slice(0, 1).toUpperCase());
    const sideName = h('div', { class: 'settings-user-name' }, settings.get('username') || 'Mint User');
    const sideSub = h('div', { class: 'settings-user-sub' }, 'MintSS account');
    const tabButtons = new Map();
    const side = h('aside', { class: 'settings-side' },
      h('div', { class: 'settings-user' }, avatar, h('div', {}, sideName, sideSub)),
      TABS.map((tab) => {
        const btn = h('button', {
          class: `settings-tab${tab.id === active ? ' active' : ''}`, type: 'button',
          onclick: () => {
            active = tab.id;
            for (const [id, b] of tabButtons) b.classList.toggle('active', id === active);
            renderMain();
          },
        }, iconEl(tab.icon, 14), tab.label);
        tabButtons.set(tab.id, btn);
        return btn;
      })
    );

    const main = h('div', { class: 'settings-main' });
    const root = h('div', { class: 'app settings-app' }, side, main);
    win.body.append(root);

    const syncUser = () => {
      const rawName = settings.get('username');
      const cleanedName = typeof rawName === 'string' ? rawName.trim() : '';
      const name = (cleanedName && cleanedName.toLowerCase() !== 'true' && cleanedName.toLowerCase() !== 'false')
        ? cleanedName
        : 'Mint User';
      sideName.textContent = name;
      const picture = settings.get('profilePicture');
      if (typeof picture === 'string' && picture.startsWith('data:image/')) {
        avatar.replaceChildren(h('img', { class: 'avatar-img', src: picture, alt: '' }));
      } else {
        avatar.textContent = name.slice(0, 1).toUpperCase();
      }
    };

    const downscaleImage = async (blob) => {
      const url = URL.createObjectURL(blob);
      try {
        const img = await new Promise((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = () => reject(new Error('Could not read that image file.'));
          i.src = url;
        });
        const max = 256;
        const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0e1c17'; // transparent PNGs become theme-dark, not black boxes
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.85);
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    const setPictureFromBlob = async (blob) => {
      try {
        const dataUrl = await downscaleImage(blob);
        settings.update('profilePicture', dataUrl);
        syncUser();
        renderMain();
        os.notify({ title: 'Profile picture updated', message: 'Shown on the lock screen, top bar and menus.', icon: 'user' });
      } catch (e) {
        os.notify({ title: 'Could not set picture', message: e.message, icon: 'alert' });
      }
    };

    const row = (title, desc, control) => h('div', { class: 'setting-row' },
      h('div', { class: 'setting-copy' },
        h('div', { class: 'setting-title' }, title),
        desc ? h('div', { class: 'setting-desc' }, desc) : null
      ),
      h('div', { class: 'setting-control' }, control)
    );

    const group = (...children) => h('div', { class: 'settings-group' }, ...children);

    const panel = (title, subtitle, ...children) => h('section', { class: 'settings-panel' },
      h('h2', {}, title),
      h('p', {}, subtitle),
      ...children
    );

    const appearancePanel = () => {
      const themeCards = h('div', { class: 'theme-cards' },
        ['dark', 'light'].map((theme) => h('button', {
          class: `theme-card${settings.get('theme') === theme ? ' active' : ''}`, type: 'button',
          'aria-label': `${theme} theme`,
          onclick: () => {
            settings.update('theme', theme);
            themeCards.querySelectorAll('.theme-card').forEach((c) => c.classList.toggle('active', c.dataset.theme === theme));
          },
          dataset: { theme },
        },
        h('span', { class: `theme-preview ${theme}` }, h('span', { class: 'tp-bar' }), h('span', { class: 'tp-win' })),
        h('span', { class: 'theme-name' }, theme === 'dark' ? 'Mint Dark' : 'Mint Light')
        ))
      );

      const swatches = h('div', { class: 'accent-swatches' },
        ACCENTS.map((accent) => h('button', {
          class: `accent-swatch${settings.get('accent') === accent.id ? ' active' : ''}`,
          type: 'button',
          style: `background:${accent.color}`,
          title: accent.name,
          'aria-label': `${accent.name} accent`,
          onclick: () => {
            settings.update('accent', accent.id);
            swatches.querySelectorAll('.accent-swatch').forEach((s) => s.classList.toggle('active', s.title === accent.name));
          },
        }))
      );

      const wallpapers = h('div', { class: 'wallpaper-grid' },
        WALLPAPERS.map((wp) => h('button', {
          class: `wallpaper-item${settings.get('wallpaper') === wp.id ? ' active' : ''}`,
          type: 'button',
          onclick: () => {
            settings.update('wallpaper', wp.id);
            wallpapers.querySelectorAll('.wallpaper-item').forEach((w) => w.classList.toggle('active', w.dataset.wp === wp.id));
          },
          dataset: { wp: wp.id },
        },
        h('span', { class: 'wp-swatch', style: `background:${wp.preview}` }),
        h('span', { class: 'wp-name' }, wp.name)
        ))
      );

      const fontSelect = h('select', {
        class: 'select', style: 'width:180px', 'aria-label': 'Display font',
        onchange: (e) => settings.update('displayFont', e.target.value),
      },
      h('option', { value: 'system' }, 'Mint UI (system)'),
      os.mintfont.list().map((font) => h('option', { value: font.id }, font.name))
      );
      fontSelect.value = settings.get('displayFont') || 'system';

      const cursorSelect = h('select', {
        class: 'select', style: 'width:180px', 'aria-label': 'Cursor theme',
        onchange: (e) => settings.update('cursorTheme', e.target.value),
      },
      os.mintcursor.list().map((theme) => h('option', { value: theme.id }, theme.name))
      );
      cursorSelect.value = settings.get('cursorTheme') || 'mint';

      return panel('Appearance', 'Themes, accent colors and wallpaper. Changes apply instantly.',
        group(row('Theme', 'Light or dark, your call.', themeCards)),
        group(row('Accent color', 'Used across buttons, highlights and the dock.', swatches)),
        group(
          row('Display font', 'Headings, clock and brand. Body text stays Mint UI.',
            h('div', { class: 'row' }, fontSelect, h('button', {
              class: 'btn', type: 'button', onclick: () => os.openApp('mintfont'),
            }, iconEl('type', 13), 'Studio'))
          ),
          row('Cursor theme', 'Mint, glass, contrast or your system pointer.', cursorSelect)
        ),
        group(h('div', { style: 'padding:4px 0 0' }, wallpapers))
      );
    };

    const desktopPanel = () => {
      const nameInput = h('input', {
        class: 'field', value: settings.get('username'), maxlength: '32',
        'aria-label': 'Display name',
        onchange: (e) => {
          const value = e.target.value.trim() || 'Mint User';
          e.target.value = value;
          settings.update('username', value);
          syncUser();
        },
      });

      const wrapSwitch = h('button', {
        class: 'switch', type: 'button', role: 'switch',
        'aria-checked': String(!!settings.get('editorWrap')),
        'aria-label': 'Word wrap in MintPad',
        onclick: () => {
          const next = !settings.get('editorWrap');
          settings.update('editorWrap', next);
          wrapSwitch.setAttribute('aria-checked', String(next));
        },
      });

      const picture = settings.get('profilePicture');
      const hasPicture = typeof picture === 'string' && picture.startsWith('data:image/');
      const picPreview = h('span', { class: 'user-avatar profile-pic-preview' },
        hasPicture
          ? h('img', { class: 'avatar-img', src: picture, alt: '' })
          : (settings.get('username') || 'M').slice(0, 1).toUpperCase());
      const picInput = h('input', {
        class: 'hidden', type: 'file', accept: 'image/*',
        'aria-label': 'Profile picture file',
      });
      picInput.addEventListener('change', async () => {
        const file = picInput.files && picInput.files[0];
        picInput.value = '';
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          os.notify({ title: 'Not an image', message: 'Choose a PNG, JPG, GIF or WebP file.', icon: 'alert' });
          return;
        }
        await setPictureFromBlob(file);
      });
      const changePicBtn = h('button', {
        class: 'btn', type: 'button',
        onclick: () => picInput.click(),
      }, iconEl('image', 13), 'Change picture');
      const choosePicBtn = h('button', {
        class: 'btn', type: 'button',
        onclick: (e) => {
          const images = os.media.listMedia().filter((p) => mediaKind(p) === 'image');
          if (!images.length) {
            os.notify({ title: 'No photos yet', message: 'Import an image in Files first, or use Change picture.', icon: 'image' });
            return;
          }
          const r = e.currentTarget.getBoundingClientRect();
          contextMenu(images.slice(0, 12).map((p) => ({
            label: p.split('/').pop(),
            icon: 'image',
            action: async () => {
              try {
                const bytes = os.fileApi.fileBytes(p);
                await setPictureFromBlob(new Blob([bytes], { type: mimeFor(p) }));
              } catch (err) {
                os.notify({ title: 'Could not set picture', message: err.message, icon: 'alert' });
              }
            },
          })), { x: r.left, y: r.bottom + 4 });
        },
      }, iconEl('folder', 13), 'Choose from MintFS');
      const removePicBtn = hasPicture
        ? h('button', {
          class: 'btn danger', type: 'button',
          onclick: () => {
            settings.update('profilePicture', '');
            syncUser();
            renderMain();
            os.notify({ title: 'Profile picture removed', message: 'Back to the default initial avatar.', icon: 'user' });
          },
        }, iconEl('x', 13), 'Remove')
        : h('span', { class: 'muted' }, 'No picture set');
      const profilePicControl = h('div', { class: 'profile-pic-row' },
        picPreview,
        h('div', { class: 'profile-pic-actions' }, changePicBtn, choosePicBtn, removePicBtn),
        picInput);

      return panel('Desktop', 'Your name, your picture, your editor, your welcome tour.',
        group(
          row('Profile picture', 'Shown on the lock screen, top bar, Start and user menus.', profilePicControl)
        ),
        group(
          row('Display name', 'Shown in the top bar, lock screen and shell.', nameInput),
          row('MintPad word wrap', 'Wrap long lines instead of scrolling sideways.', wrapSwitch)
        ),
        group(
          row('Welcome tour', 'Show the welcome window the next time you sign in.', h('button', {
            class: 'btn', type: 'button',
            onclick: () => {
              settings.update('firstRun', true);
              os.notify({ title: 'Welcome queued', message: 'It will open the next time you sign in.', icon: 'sparkles' });
            },
          }, iconEl('sparkles', 13), 'Show next time')),
          row('Open it now', 'Take another look at the welcome window.', h('button', {
            class: 'btn', type: 'button', onclick: () => os.openApp('welcome'),
          }, iconEl('external', 13), 'Open Welcome'))
        )
      );
    };

    const systemPanel = () => {
      const usage = fs.usage();
      const stored = fs.storageBytes();
      const pct = Math.max(1, Math.min(100, (stored / (5 * 1024 * 1024)) * 100));
      const storageUsage = os.storage.usage();
      const indexStats = os.index.stats();
      const lithium = os.lithium.snapshot();
      const workerStats = os.worker.stats();

      const resetBtn = h('button', {
        class: 'btn', type: 'button',
        onclick: async () => {
          const ok = await confirmDialog({
            title: 'Reset all settings?',
            message: 'Theme, wallpaper, accent and your display name go back to their defaults. Your files stay safe.',
            confirmLabel: 'Reset settings',
          });
          if (!ok) return;
          settings.reset();
          syncUser();
          renderMain();
          os.notify({ title: 'Settings reset', message: 'Back to the minty defaults.', icon: 'settings' });
        },
      }, iconEl('restart', 13), 'Reset settings');

      const factoryBtn = h('button', {
        class: 'btn btn-danger', type: 'button',
        onclick: async () => {
          const ok = await confirmDialog({
            title: 'Factory reset MintSS?',
            message: 'This erases every file in MintFS and resets all settings. There is no undo. Consider downloading a backup first.',
            confirmLabel: 'Erase everything',
            danger: true,
          });
          if (!ok) return;
          fs.reset();
          settings.reset();
          syncUser();
          renderMain();
          os.notify({ title: 'MintSS reset', message: 'A clean, fresh install.', icon: 'leaf' });
        },
      }, iconEl('trash', 13), 'Factory reset');

      const backupBtn = h('button', {
        class: 'btn', type: 'button',
        onclick: () => {
          const blob = new Blob([fs.exportJSON()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = h('a', { href: url, download: `mintss-backup-${new Date().toISOString().slice(0, 10)}.json` });
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          os.notify({ title: 'Backup downloaded', message: 'Your MintFS files are in the JSON backup.', icon: 'download' });
        },
      }, iconEl('download', 13), 'Download backup');

      const restoreInput = h('input', {
        type: 'file', accept: '.json,application/json', style: 'display:none',
        onchange: async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            fs.importJSON(await file.text());
            os.notify({ title: 'Backup restored', message: 'Your files are back.', icon: 'check' });
            renderMain();
          } catch (err) {
            os.notify({ title: 'Could not restore', message: err.message, icon: 'alert' });
          }
        },
      });
      const restoreBtn = h('button', {
        class: 'btn', type: 'button', onclick: () => restoreInput.click(),
      }, iconEl('undo', 13), 'Restore backup');

      return panel('System', 'Storage, power and the keys to the little kingdom.',
        group(
          h('div', { class: 'setting-row' },
            h('div', { class: 'setting-copy' },
              h('div', { class: 'setting-title' }, 'Storage'),
              h('div', { class: 'setting-desc' }, `${usage.files} files · ${usage.dirs} folders · ${formatBytes(usage.bytes)} of content`)
            ),
            h('div', { class: 'setting-control' }, h('span', { class: 'pill accent' }, formatBytes(stored)))
          ),
          h('div', { style: 'padding:0 14px 14px' },
            h('div', { class: 'storage-bar', style: 'height:6px' }, h('span', { style: `width:${pct}%` })),
            h('div', { class: 'storage-sub', style: 'margin-top:6px' }, 'MintFS lives in this browser’s localStorage · roughly 5 MB available')
          )
        ),
        group(
          row('Session', 'Lock, restart or shut down MintSS.', h('div', { class: 'row' },
            h('button', { class: 'btn', type: 'button', onclick: () => os.lock() }, iconEl('lock', 13), 'Lock'),
            h('button', { class: 'btn', type: 'button', onclick: () => os.restart() }, iconEl('restart', 13), 'Restart'),
            h('button', { class: 'btn', type: 'button', onclick: () => os.shutdown() }, iconEl('power', 13), 'Shut down')
          )),
          row('Backups', 'Export or restore the whole file system as JSON.', h('div', { class: 'row' }, backupBtn, restoreBtn, restoreInput))
        ),
        h('div', { class: 'settings-group' },
          h('div', { class: 'setting-row' },
            h('div', { class: 'setting-copy' },
              h('div', { class: 'setting-title' }, 'Mint Core'),
              h('div', { class: 'setting-desc' }, 'MintInit services powering this desktop.')
            ),
            h('div', { class: 'setting-control' }, h('span', { class: 'pill accent' }, `${os.init.running().length} running`))
          ),
          h('div', { class: 'mint-core-list' },
            os.init.list().map((svc) => h('div', { class: 'mint-core-row' },
              h('span', { class: `plus-dot ${svc.state}` }),
              h('span', { class: 'mc-name' }, svc.name),
              h('span', { class: 'mc-state' }, svc.state)
            ))
          ),
          row('MintIndex', `${indexStats.files} files · ${indexStats.apps} apps indexed`, h('button', {
            class: 'btn', type: 'button',
            onclick: () => {
              os.index.rebuild();
              renderMain();
              os.notify({ title: 'MintIndex rebuilt', message: 'Search has caught up with your files.', icon: 'search' });
            },
          }, iconEl('refresh', 13), 'Rebuild')),
          row('MintStorage', `${storageUsage.keys} keys · ${formatBytes(storageUsage.bytes)}`, h('span', { class: 'pill' }, storageUsage.available ? 'localStorage' : 'memory')),
          row('MintWorker', `${workerStats.workers}/${workerStats.size} workers · ${workerStats.completed} jobs · ${workerStats.pending} pending`,
            h('button', {
              class: 'btn', type: 'button',
              onclick: async () => {
                try {
                  const res = await os.worker.benchmark();
                  os.notify({ title: 'MintWorker benchmark', message: `fib(35)=${res.fib} · ${res.primes.count} primes · hash ${res.hash} · ${res.ms.toFixed(0)} ms`, icon: 'cpu' });
                  renderMain();
                } catch (err) {
                  os.notify({ title: 'MintWorker failed', message: err.message, icon: 'alert' });
                }
              },
            }, iconEl('play', 13), 'Run benchmark')),
          row('MintLithium', `${lithium.fps} fps · ${lithium.battery ? `${Math.round(lithium.battery.level * 100)}% battery` : 'battery n/a'} · ${lithium.memory ? `${(lithium.memory.used / 1048576).toFixed(0)} MB memory` : 'memory n/a'}`,
            h('span', { class: 'pill' }, 'telemetry')),
          row('MintFont', `Display: ${os.mintfont.current()?.name || 'Mint UI'}`,
            h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('mintfont') }, iconEl('type', 13), 'Open MintFont')),
          row('MintGL renderer', `${os.mintgl.version} · ${os.mintgl.webgl2 ? 'WebGL 2' : os.mintgl.webgl1 ? 'WebGL 1' : 'WebGL n/a'} · WebRTC ${os.mintgl.webrtc ? 'ready' : 'n/a'} · ${os.mintgl.info?.renderer || 'GPU unknown'}`,
            h('button', {
              class: 'btn', type: 'button',
              onclick: () => (os.plusone.isEnabled('mintgl') ? os.openApp('mintgl') : os.openApp('store')),
            }, iconEl('cube', 13), os.plusone.isEnabled('mintgl') ? 'Open Lab' : 'Get in Store'))
        ),
        group(
          row('Reset settings', 'Keep your files, start fresh on appearance.', resetBtn),
          row('Factory reset', 'Erase all files and settings. This cannot be undone.', factoryBtn)
        )
      );
    };


    const displayPanel = () => panel('Display', 'Control motion, transparency and density.',
      group(
        row('Reduce motion', 'Minimize animations and transitions.', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('reduceMotion') ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(!!settings.get('reduceMotion')) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('reduceMotion', !settings.get('reduceMotion')); b.classList.toggle('on', !!settings.get('reduceMotion')); b.setAttribute('aria-checked', String(!!settings.get('reduceMotion'))); });
          return b;
        })()),
        row('Transparency', 'Enable glass/translucent surfaces.', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('transparency') !== false ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(settings.get('transparency') !== false) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('transparency', !(settings.get('transparency') !== false)); const on = settings.get('transparency') !== false; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
          return b;
        })()),
        row('Compact mode', 'Tighter top bar and window chrome.', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('compactMode') ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(!!settings.get('compactMode')) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('compactMode', !settings.get('compactMode')); b.classList.toggle('on', !!settings.get('compactMode')); b.setAttribute('aria-checked', String(!!settings.get('compactMode'))); });
          return b;
        })()),
        row('Dock size', 'Size of dock icons.', (() => {
          const sel = h('select', { class: 'field' },
            h('option', { value: 'small' }, 'Small'),
            h('option', { value: 'normal' }, 'Normal'),
            h('option', { value: 'large' }, 'Large')
          );
          sel.value = settings.get('dockSize') || 'normal';
          sel.addEventListener('change', () => settings.update('dockSize', sel.value));
          return sel;
        })()),
        row('Show seconds', 'Show seconds in the top bar clock.', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('showSeconds') ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(!!settings.get('showSeconds')) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('showSeconds', !settings.get('showSeconds')); b.classList.toggle('on', !!settings.get('showSeconds')); b.setAttribute('aria-checked', String(!!settings.get('showSeconds'))); os.tick && os.tick(); });
          return b;
        })())
      )
    );

    const soundPanel = () => panel('Sound', 'Simple system sound preferences.',
      group(
        row('System sounds', 'Enable MintSS UI sounds (like the startup chime).', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('soundEnabled') !== false ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(settings.get('soundEnabled') !== false) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('soundEnabled', !(settings.get('soundEnabled') !== false)); const on = settings.get('soundEnabled') !== false; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
          return b;
        })()),
        row('Notifications', 'Show in-system toast notifications.', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('notificationsEnabled') !== false ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(settings.get('notificationsEnabled') !== false) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('notificationsEnabled', !(settings.get('notificationsEnabled') !== false)); const on = settings.get('notificationsEnabled') !== false; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
          return b;
        })()),
        row('Test notification', 'Send a sample notification.', h('button', { class: 'btn', type: 'button', onclick: () => os.notify({ title: 'MintSS', message: 'Notifications are working.', icon: 'check' }) }, iconEl('volume', 13), 'Test'))
      )
    );

    const privacyPanel = () => panel('Privacy & storage', 'Your data stays in this browser.',
      group(
        row('Local data', 'MintSS stores files/settings in browser localStorage. No accounts, no tracking.', h('span', { class: 'pill' }, 'Local only')),
        row('Password', settings.get('password')
          ? `Stored in Register: ${REG_PASSWORD_PATH}\\${REG_PASSWORD_VALUE} = ${os.registry?.getPasswordHex() || '(syncing…)'}`
          : 'No password set. Setting one writes Register Passord.Hexdecimal.', h('button', { class: 'btn', type: 'button', onclick: async () => {
          const pw = await promptDialog({ title: 'Set password in Register', message: `Enter a new sign-in password (leave empty to remove). Stored hex-encoded at ${REG_PASSWORD_PATH}\\${REG_PASSWORD_VALUE}.`, placeholder: 'Password', confirmLabel: 'Save to Register', type: 'password' });
          if (pw === null) return;
          const trimmed = String(pw).trim();
          settings.update('password', trimmed);
          if (os.registry) os.registry.setPasswordText(trimmed);
          os.notify({ title: 'Password updated', message: trimmed ? `Saved to Register ${REG_PASSWORD_VALUE} (${os.registry?.getPasswordHex() || ''})` : 'Password removed from Register.', icon: 'lock' });
          renderMain();
        } }, iconEl('lock', 13), settings.get('password') ? 'Change in Register' : 'Set in Register')),
        row('Export backup', 'Download a JSON backup of your MintFS.', h('button', { class: 'btn', type: 'button', onclick: () => {
          const blob = new Blob([os.fs.exportJSON()], { type: 'application/json' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mintss-backup.json'; a.click(); URL.revokeObjectURL(a.href);
        } }, iconEl('download', 13), 'Export')),
        row('Clear app notes', 'Remove saved mini-app notes from MintStorage.', h('button', { class: 'btn danger', type: 'button', onclick: async () => {
          const ok = await confirmDialog({ title: 'Clear app notes', message: 'Remove saved mini-app notes? Files in MintFS are not affected.', confirmLabel: 'Clear', danger: true });
          if (!ok) return;
          for (const k of os.storage.keys()) { if (k.startsWith('note-') || k === 'minttodo.items') os.storage.removeItem(k); }
          os.notify({ title: 'Notes cleared', message: 'Mini-app notes were removed.', icon: 'check' });
        } }, iconEl('trash', 13), 'Clear notes'))
      )
    );

    const developerPanel = () => panel('Developer', 'Diagnostics and power-user tools.',
      group(
        row('Developer mode', 'Show extra diagnostic info in the UI.', (() => {
          const b = h('button', { class: 'toggle' + (settings.get('devMode') ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(!!settings.get('devMode')) });
          b.append(h('span', { class: 'toggle-knob' }));
          b.addEventListener('click', () => { settings.update('devMode', !settings.get('devMode')); b.classList.toggle('on', !!settings.get('devMode')); b.setAttribute('aria-checked', String(!!settings.get('devMode'))); });
          return b;
        })()),
        row('Service status', os.init.running().length + '/' + os.init.list().length + ' services running.', h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('minttaskmanager') }, iconEl('activity', 13), 'Task Manager')),
        row('System log', 'View MintInit events.', h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('mintlog') }, iconEl('file-text', 13), 'Open log')),
        row('Cache handler', 'Inspect caches/storage.', h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('mintcachehandler') }, iconEl('database', 13), 'Open')),
        row('Window manager', 'Open windows: ' + os.wm.list().length, h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('mintinfo') }, iconEl('info', 13), 'System info')),
        row('base.css validation', (() => { const r = os.baseCssValidation.validate(); return `${r.checks.passed}/${r.checks.total} checks passed — tokens, rules and fonts.`; })(), h('button', {
          class: 'btn', type: 'button',
          onclick: () => {
            const r = os.baseCssValidation.validate();
            os.notify({ title: r.ok ? 'base.css valid' : 'base.css issues found', message: `${r.checks.passed}/${r.checks.total} checks passed`, icon: r.ok ? 'check' : 'alert' });
            renderMain();
          },
        }, iconEl('check', 13), 'Run validation')),
        row('Crash screens (test)', 'Simulate a Screen of Death. Any key afterwards restarts MintSS.', h('div', { class: 'setting-control' },
          h('button', {
            class: 'btn small danger', type: 'button', style: 'font-weight:700',
            onclick: () => os.crashScreens.random(),
          }, 'TRIGGER'),
          CRASH_KINDS.map((k) => h('button', {
            class: 'btn small', type: 'button',
            onclick: () => os.crashScreens.show(k.id),
          }, k.label)))),
        row('Random crash trigger', 'MintSS will spontaneously crash about every 5 minutes. Pure chaos — you have been warned.', h('button', {
          class: 'btn small', type: 'button',
          onclick: () => {
            const cfg = os.crashScreens.getTriggerConfig();
            os.crashScreens.setTriggerConfig({ enabled: !cfg.enabled });
            os.notify({ title: 'Random crash trigger', message: !cfg.enabled ? 'Armed — a crash is coming. Any key will restart MintSS.' : 'Disarmed. Sleep easy.', icon: 'alert' });
            renderMain();
          },
        }, os.crashScreens.getTriggerConfig().enabled ? 'Disable' : 'Enable'))
      )
    );
    const aboutPanel = () => panel('About', 'A small operating system with a big heart.',
      h('div', { class: 'about-hero' },
        h('div', { class: 'about-logo' }, logo(54)),
        h('div', {},
          h('div', { class: 'about-name' }, `MintSS OS ${os.ver.version}`),
          h('div', { class: 'about-ver' }, `${os.ver.channel} channel · “${os.ver.codename}” · MintSS Systems`)
        )
      ),
      h('div', { class: 'about-facts' },
        h('div', { class: 'about-fact', style: 'cursor: default; user-select: none;' }, h('b', {}, 'Kernel'), (() => {
          let clicks = 0;
          let timer = null;
          const el = h('span', {}, os.kernelInfo.info.version);
          el.addEventListener('click', async () => {
            clicks++;
            clearTimeout(timer);
            timer = setTimeout(() => { clicks = 0; }, 900);
            if (clicks >= 3) {
              clicks = 0;
              settings.update('devMode', true);
              os.notify({ title: 'Developer mode enabled', message: 'Developer settings unlocked. You can set a password in Privacy.', icon: 'code' });
              active = 'privacy';
              for (const [id, b] of tabButtons) b.classList.toggle('active', id === active);
              renderMain();
            }
          });
          return el;
        })()),
        h('div', { class: 'about-fact' }, h('b', {}, 'Shell'), h('span', {}, 'MintShell')),
        h('div', { class: 'about-fact' }, h('b', {}, 'Window manager'), h('span', {}, 'MintWM')),
        h('div', { class: 'about-fact' }, h('b', {}, 'UI'), h('span', {}, 'HTML5 · CSS · ESM')),
        h('div', { class: 'about-fact' }, h('b', {}, 'Mint Core'), h('span', {}, '25 components · MintTree, MintInit, MintFS, MintStorage, MintIndex, MintJS, MintWASM, Mint+1, MintLithium, MintKernel, MintVer, MintOS, MintFont, MintCursor, MintVM, MintBM, MintBootX64, MintUEFI, MintM, MintGL, MintStore, MintInit1A, MintInit1B, MintDesktop, MintWorker')),
        h('div', { class: 'about-fact' }, h('b', {}, 'Storage'), h('span', {}, 'MintStorage · browser localStorage')),
        h('div', { class: 'about-fact' }, h('b', {}, 'Display font'), h('span', {}, os.mintfont.current()?.name || 'Mint UI')),
        h('div', { class: 'about-fact' }, h('b', {}, 'Built-in apps'), h('span', {}, String(os.apps.length)))
      ),
      h('p', { style: 'margin-top:16px' }, 'MintSS is a browser-native desktop environment: a window manager, a virtual file system, a shell and a handful of small apps, all in plain web technology. No servers, no accounts, no tracking. Just a quiet little computer that fits in a tab.'),
      h('div', { class: 'row', style: 'margin-top:14px' },
        h('button', { class: 'btn', type: 'button', onclick: () => os.openApp('welcome') }, iconEl('sparkles', 13), 'Open Welcome'),
        h('button', { class: 'btn', type: 'button', onclick: () => os.openFile('/System/license.txt') }, iconEl('file-text', 13), 'View license'),
        h('button', { class: 'btn', type: 'button', onclick: () => os.openFile('/System/about.txt') }, iconEl('info', 13), 'System notes')
      )
    );

    const renderMain = () => {
      main.replaceChildren();
      if (active === 'appearance') main.append(appearancePanel());
      else if (active === 'desktop') main.append(desktopPanel());
      else if (active === 'display') main.append(displayPanel());
      else if (active === 'sound') main.append(soundPanel());
      else if (active === 'privacy') main.append(privacyPanel());
      else if (active === 'developer') main.append(developerPanel());
      else if (active === 'system') main.append(systemPanel());
      else main.append(aboutPanel());
    };

    syncUser();
    renderMain();
  },
};
