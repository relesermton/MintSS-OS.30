/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintfont.mjs
   MintFont: the typography shelf. Three Mint display faces,
   expressed as carefully chosen font stacks + type treatments.
   ═══════════════════════════════════════════════════════════════ */

export const MINT_FONTS = [
  {
    id: 'aestetic-2001',
    name: 'Aestetic 2001',
    tagline: 'Clean geometry with a Y2K finish.',
    stack: '"Avenir Next", Avenir, Futura, "Century Gothic", "Trebuchet MS", sans-serif',
    weight: '650',
    tracking: '0.005em',
    shadow: 'none',
  },
  {
    id: 'aestetic-circle',
    name: 'Aestetic Circle',
    tagline: 'Soft, round and friendly.',
    stack: '"Arial Rounded MT Bold", "Hiragino Maru Gothic ProN", "Varela Round", Nunito, Quicksand, "Comic Sans MS", sans-serif',
    weight: '650',
    tracking: '0',
    shadow: 'none',
  },
  {
    id: 'aestetic-bubble',
    name: 'AESTETIC bubble 3.D',
    tagline: 'Big, bubbly, pop-out letters.',
    stack: '"Cooper Black", "Chalkboard SE", "Comic Sans MS", "Marker Felt", fantasy',
    weight: '800',
    tracking: '0.01em',
    shadow: '0 1px 0 #d9fbe9, 0 3px 0 #6ee7b7, 0 5px 0 #059669, 0 9px 18px rgba(0, 0, 0, .38)',
  },
];

export class MintFont {
  constructor(settings) {
    this.settings = settings;
    this.fonts = MINT_FONTS;
    this.unsubscribe = settings.subscribe((changed) => {
      if ('displayFont' in changed) this.applyCurrent();
    });
    this.applyCurrent();
  }

  list() {
    const current = this.settings.get('displayFont') || 'system';
    return this.fonts.map((font) => ({ ...font, active: current === font.id }));
  }

  get(id) { return this.fonts.find((font) => font.id === id) || null; }

  current() { return this.get(this.settings.get('displayFont')) || null; }

  use(id) {
    if (id !== 'system' && !this.get(id)) return false;
    this.settings.update('displayFont', id);
    return true;
  }

  reset() { this.use('system'); }

  applyCurrent() {
    const font = this.current();
    const root = document.documentElement;
    root.dataset.displayFont = font?.id || 'system';
    root.style.setProperty('--font-display', font?.stack || 'var(--font-ui)');
  }
}
