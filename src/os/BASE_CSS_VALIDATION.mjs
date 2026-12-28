/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · BASE_CSS_VALIDATION.mjs
   BaseCssValidation: runtime validation of base.css (and the
   other stylesheets). Checks that tokens are defined, key rules
   exist, stylesheets actually loaded, and font rendering
   (weights, tracking, smoothing) is sane — the things that made
   text look "trippy" when they drifted.

   Usage:
     const res = window.mintss.baseCssValidation.validate();
     // res.ok, res.checks {total, passed, failed}, res.results[]
   Also available in MintShell as `csscheck`.
   ═══════════════════════════════════════════════════════════════ */

const REQUIRED_TOKENS = [
  '--font-ui',
  '--font-mono',
  '--accent',
  '--accent-strong',
  '--accent-ink',
  '--topbar-h',
  '--radius',
  '--radius-lg',
  '--bg',
  '--bg-deep',
  '--surface-solid',
  '--text',
  '--text-dim',
  '--line',
];

export class BaseCssValidation {
  constructor(doc = (typeof document !== 'undefined' ? document : null)) {
    this.document = doc;
    this.name = 'BASE_CSS_VALIDATION';
  }

  _sheet(name) {
    if (!this.document) return null;
    try {
      return [...this.document.styleSheets]
        .find((s) => (s.href || '').includes(name)) || null;
    } catch (e) {
      return null;
    }
  }

  _rules(sheet) {
    if (!sheet) return null;
    try {
      return [...sheet.cssRules];
    } catch (e) {
      return null;
    }
  }

  _findRule(rules, selector) {
    if (!rules) return null;
    return rules.find((r) => r.selectorText
      && r.selectorText.split(',').map((s) => s.trim()).includes(selector)) || null;
  }

  validate() {
    const started = performance.now();
    const results = [];
    const check = (id, label, pass, detail = '') => {
      results.push({ id, label, pass: !!pass, detail: String(detail) });
    };
    const doc = this.document;

    check('document', 'DOM document available', !!doc);
    if (!doc) return this._finish(results, started);

    // Stylesheets loaded
    const sheetNames = ['base.css', 'base_css2.css', 'desktop.css', 'windows.css', 'apps.css'];
    const missingSheets = sheetNames.filter((n) => !this._sheet(n));
    check(
      'sheets-loaded',
      'All MintSS stylesheets loaded',
      missingSheets.length === 0,
      missingSheets.length ? `missing: ${missingSheets.join(', ')}` : sheetNames.join(', '),
    );

    const baseSheet = this._sheet('base.css');
    const rules = this._rules(baseSheet);
    check('base-readable', 'base.css rules readable (same-origin)', !!rules,
      rules ? `${rules.length} rules` : 'cssRules inaccessible');

    const base2Rules = this._rules(this._sheet('base_css2.css'));
    check('base-css2-readable', 'base_css2.css rules readable (same-origin)',
      !!base2Rules && base2Rules.length > 0,
      base2Rules ? `${base2Rules.length} rules` : 'cssRules inaccessible');

    if (rules) {
      const rootRules = rules.filter((r) => r.selectorText && r.selectorText.includes(':root'));
      check('root-rule', ':root token rules present', rootRules.length > 0,
        `${rootRules.length} :root rule(s)`);

      const rootStyle = getComputedStyle(doc.documentElement);
      const missingTokens = REQUIRED_TOKENS.filter(
        (name) => !rootStyle.getPropertyValue(name).trim(),
      );
      check('tokens', 'Required :root tokens defined', missingTokens.length === 0,
        missingTokens.length ? `missing: ${missingTokens.join(', ')}` : `${REQUIRED_TOKENS.length} tokens OK`);

      const bodyFontRule = rules.find((r) => r.selectorText
        && r.selectorText.split(',').map((s) => s.trim()).includes('body')
        && (r.style?.getPropertyValue('font-family') || '').includes('--font-ui'));
      const bodyFont = bodyFontRule?.style?.getPropertyValue('font-family') || '';
      check('body-font-var', 'body uses var(--font-ui)', !!bodyFontRule, bodyFont.trim());

      const hiddenRule = this._findRule(rules, '.hidden');
      check('.hidden utility', '.hidden rule sets display:none',
        hiddenRule?.style?.getPropertyValue('display') === 'none',
        hiddenRule?.style?.getPropertyValue('display') || 'not found');

      for (const selector of ['.boot-screen', '.lock-clock', '.boot-title', '.btn', '.pill']) {
        check(`rule${selector}`, `Rule ${selector} exists`, !!this._findRule(rules, selector));
      }
    }

    // Computed-style checks
    const bodyStyle = doc.body ? getComputedStyle(doc.body) : null;
    const bodyFont = (bodyStyle?.fontFamily || '').toLowerCase();
    check('computed-body-font', 'Body font resolves to a sans stack',
      !!bodyFont && (bodyFont.includes('sans') || bodyFont.includes('apple') || bodyFont.includes('system')),
      bodyFont.slice(0, 60));

    const synthesis = bodyStyle?.fontSynthesis || '';
    check('font-synthesis', 'font-synthesis disabled (no faux-bold smear)',
      !synthesis || synthesis.includes('none'),
      synthesis || 'unsupported here');

    const smoothing = bodyStyle?.webkitFontSmoothing || '';
    check('font-smoothing', 'Font smoothing is antialiased',
      !smoothing || smoothing === 'antialiased',
      smoothing || 'unsupported here');

    const lockClock = doc.getElementById('lock-clock');
    if (lockClock) {
      const cs = getComputedStyle(lockClock);
      const weightNum = cs.fontWeight === 'bold' ? 700 : cs.fontWeight === 'normal' ? 400 : parseInt(cs.fontWeight, 10);
      check('lock-clock-weight', 'Lock clock weight is readable (>= 300)',
        Number.isFinite(weightNum) && weightNum >= 300, `weight ${cs.fontWeight}`);
      const fontSize = parseFloat(cs.fontSize) || 0;
      const spacingPx = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0;
      const ratio = fontSize > 0 ? Math.abs(spacingPx / fontSize) : 0;
      check('lock-clock-tracking', 'Lock clock tracking is sane (|tracking| <= 0.03em)',
        ratio <= 0.03, `${cs.letterSpacing} at ${cs.fontSize}`);
    } else {
      check('lock-clock-weight', 'Lock clock element present', false, '#lock-clock not found');
      check('lock-clock-tracking', 'Lock clock tracking is sane', false, '#lock-clock not found');
    }

    // Avatars: pictures must clip to the circle and never shrink in flex rows
    const lockAvatar = doc.getElementById('lock-avatar');
    const lockAvatarOverflow = lockAvatar ? getComputedStyle(lockAvatar).overflow : '';
    check('lock-avatar-clips', 'Lock avatar clips its picture (overflow hidden)',
      lockAvatarOverflow === 'hidden', lockAvatar ? `overflow: ${lockAvatarOverflow}` : '#lock-avatar not found');

    const topbarAvatar = doc.getElementById('topbar-avatar');
    const topbarShrink = topbarAvatar ? getComputedStyle(topbarAvatar).flexShrink : '';
    check('avatar-no-shrink', 'Avatars do not shrink in flex rows (flex: none)',
      topbarShrink === '0', topbarAvatar ? `flex-shrink: ${topbarShrink}` : '#topbar-avatar not found');

    // Dialog text must wrap long unbreakable tokens (e.g. Registry paths)
    try {
      const probe = doc.createElement('div');
      probe.className = 'dialog';
      const p = doc.createElement('p');
      p.textContent = 'Stored at HKEY_LOCAL_MINT\\software\\Database3\\Password\\Passord.Hexdecimal.';
      probe.append(p);
      doc.body.append(probe);
      const sw = p.scrollWidth;
      const cw = p.clientWidth;
      const wraps = cw > 0 && sw <= cw + 1;
      probe.remove();
      check('dialog-text-wraps', 'Dialog text wraps long paths without overflowing', wraps,
        `scrollWidth ${sw}px / clientWidth ${cw}px`);
    } catch (e) {
      check('dialog-text-wraps', 'Dialog text wraps long paths without overflowing', false, e.message);
    }

    // .hidden utility actually hides (probe element, removed afterwards)
    try {
      const probe = doc.createElement('div');
      probe.className = 'hidden';
      doc.body.append(probe);
      const display = getComputedStyle(probe).display;
      probe.remove();
      check('hidden-works', '.hidden actually hides elements', display === 'none', `display: ${display}`);
    } catch (e) {
      check('hidden-works', '.hidden actually hides elements', false, e.message);
    }

    return this._finish(results, started);
  }

  _finish(results, started) {
    const passed = results.filter((r) => r.pass).length;
    return {
      ok: passed === results.length,
      name: this.name,
      checkedAt: Date.now(),
      durationMs: Math.round(performance.now() - started),
      checks: { total: results.length, passed, failed: results.length - passed },
      results,
    };
  }
}

export function validateBaseCss(doc) {
  return new BaseCssValidation(doc).validate();
}

export default BaseCssValidation;
