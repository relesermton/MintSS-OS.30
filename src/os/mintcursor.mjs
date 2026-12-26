/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintcursor.mjs
   MintCursor: cursor themes, applied through CSS custom properties.
   ═══════════════════════════════════════════════════════════════ */

const svg = (body, size = 24) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>${body}</svg>`;

const dataCursor = (markup, hx, hy, fallback) =>
  `url("data:image/svg+xml,${encodeURIComponent(markup)}") ${hx} ${hy}, ${fallback}`;

const arrow = (fill, stroke) => dataCursor(
  svg(`<path d='M4 2.5 19.5 12l-7 1.2L9.8 20Z' fill='${fill}' stroke='${stroke}' stroke-width='1.5' stroke-linejoin='round'/>`),
  4, 2, 'auto'
);

const ring = (fill, stroke) => dataCursor(
  svg(`<circle cx='10' cy='10' r='5.5' fill='${fill}' stroke='${stroke}' stroke-width='1.5'/><circle cx='10' cy='10' r='1.5' fill='${stroke}'/>`, 20),
  10, 10, 'pointer'
);

export const CURSOR_THEMES = [
  {
    id: 'mint',
    name: 'Mint',
    description: 'A mint arrow and a soft pointer dot.',
    cursors: { default: arrow('#34d399', '#04291f'), pointer: ring('#6ee7b7', '#04291f') },
  },
  {
    id: 'glass',
    name: 'Glass',
    description: 'Translucent outlines with a mint edge.',
    cursors: { default: arrow('rgba(255,255,255,.55)', '#34d399'), pointer: ring('rgba(255,255,255,.3)', '#6ee7b7') },
  },
  {
    id: 'contrast',
    name: 'Contrast',
    description: 'High-contrast black and white.',
    cursors: { default: arrow('#0a0a0a', '#ffffff'), pointer: ring('#0a0a0a', '#ffffff') },
  },
  {
    id: 'system',
    name: 'System',
    description: 'Your browser’s native cursors.',
    cursors: { default: 'auto', pointer: 'pointer' },
  },
];

export class MintCursor {
  constructor(settings) {
    this.settings = settings;
    this.unsubscribe = settings.subscribe((changed) => {
      if ('cursorTheme' in changed) this.apply();
    });
    this.apply();
  }

  list() {
    const current = this.settings.get('cursorTheme') || 'mint';
    return CURSOR_THEMES.map((theme) => ({ ...theme, active: theme.id === current }));
  }

  get(id) { return CURSOR_THEMES.find((theme) => theme.id === id) || null; }

  current() {
    const id = this.settings.get('cursorTheme') || 'mint';
    return this.get(id) || this.get('system');
  }

  use(id) {
    if (!this.get(id)) return false;
    this.settings.update('cursorTheme', id);
    return true;
  }

  apply() {
    const theme = this.current();
    const root = document.documentElement;
    root.dataset.cursorTheme = theme.id;
    root.style.setProperty('--cursor-default', theme.cursors.default);
    root.style.setProperty('--cursor-pointer', theme.cursors.pointer);
  }
}
