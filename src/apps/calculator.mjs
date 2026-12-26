/* MintSS OS 3.0 · Calculator */

import { h } from '../os/ui.mjs';

function evaluate(input) {
  const s = String(input)
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
    .replace(/,/g, '').replace(/\s+/g, '');
  let i = 0;

  const skip = () => { while (s[i] === ' ') i++; };

  function parseExpr() {
    let value = parseTerm();
    skip();
    while (s[i] === '+' || s[i] === '-') {
      const op = s[i++];
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
      skip();
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    skip();
    while (s[i] === '*' || s[i] === '/' || s[i] === '%') {
      const op = s[i++];
      const rhs = parseFactor();
      if (op === '*') value *= rhs;
      else if (op === '/') {
        if (rhs === 0) throw new Error('Division by zero');
        value /= rhs;
      } else {
        if (rhs === 0) throw new Error('Division by zero');
        value %= rhs;
      }
      skip();
    }
    return value;
  }

  function parseFactor() {
    skip();
    if (s[i] === '+') { i++; return parseFactor(); }
    if (s[i] === '-') { i++; return -parseFactor(); }
    if (s[i] === '(') {
      i++;
      const value = parseExpr();
      skip();
      if (s[i] !== ')') throw new Error('Missing )');
      i++;
      return value;
    }
    const start = i;
    while (i < s.length && /[\d.]/.test(s[i])) i++;
    if (start === i) throw new Error('Expected a number');
    const value = Number(s.slice(start, i));
    if (!Number.isFinite(value)) throw new Error('Invalid number');
    return value;
  }

  const value = parseExpr();
  skip();
  if (i < s.length) throw new Error('Unexpected input');
  return value;
}

function format(n) {
  if (!Number.isFinite(n)) return 'Error';
  if (Object.is(n, -0)) n = 0;
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return String(n);
  return String(parseFloat(n.toPrecision(12)));
}

export default {
  id: 'calculator',
  name: 'Calculator',
  icon: 'calculator',
  color: '#a78bfa',
  description: 'Quick math, no paper needed',
  singleton: true,
  width: 330,
  height: 480,
  minWidth: 280,
  minHeight: 380,

  mount(win) {
    let expr = '';
    let justEvaluated = false;

    const exprEl = h('div', { class: 'calc-expr' }, '0');
    const resultEl = h('div', { class: 'calc-result' }, '0');

    const keys = [
      ['AC', 'fn'], ['±', 'fn'], ['%', 'fn'], ['÷', 'op'],
      ['7', ''], ['8', ''], ['9', ''], ['×', 'op'],
      ['4', ''], ['5', ''], ['6', ''], ['−', 'op'],
      ['1', ''], ['2', ''], ['3', ''], ['+', 'op'],
      ['0', ''], ['.', ''], ['⌫', 'fn'], ['=', 'eq'],
    ];

    const preview = () => {
      if (!expr.trim()) return '0';
      try { return format(evaluate(expr)); } catch { return ''; }
    };

    const refresh = () => {
      exprEl.textContent = expr || '0';
      resultEl.textContent = preview() || '0';
    };

    const press = (key) => {
      if (/^[0-9.]$/.test(key)) {
        if (justEvaluated) { expr = ''; justEvaluated = false; }
        if (key === '.' ) {
          const lastNumber = expr.split(/[+\-×÷%()]/).pop();
          if (lastNumber.includes('.')) return;
          if (!lastNumber) expr += '0';
        }
        expr += key;
      } else if (['+', '−', '×', '÷', '%'].includes(key)) {
        justEvaluated = false;
        if (!expr) { if (key === '−') expr = '−'; return; }
        const last = expr.slice(-1);
        if ('+−×÷%'.includes(last)) expr = expr.slice(0, -1) + key;
        else expr += key;
      } else if (key === '(' || key === ')') {
        if (justEvaluated) { expr = ''; justEvaluated = false; }
        expr += key;
      } else if (key === 'AC') {
        expr = '';
        justEvaluated = false;
        exprEl.textContent = '0';
        resultEl.textContent = '0';
        return;
      } else if (key === '±') {
        if (/^-?[\d.]+$/.test(expr)) {
          expr = expr.startsWith('-') || expr.startsWith('−') ? expr.slice(1) : `−${expr}`;
        }
      } else if (key === '⌫') {
        expr = expr.slice(0, -1);
        justEvaluated = false;
      } else if (key === '=') {
        if (!expr) return;
        try {
          const value = format(evaluate(expr));
          exprEl.textContent = `${expr} =`;
          resultEl.textContent = value;
          expr = value;
          justEvaluated = true;
          return;
        } catch {
          resultEl.textContent = 'Error';
          return;
        }
      }
      refresh();
    };

    const keypad = h('div', { class: 'calc-keys' },
      keys.map(([label, kind]) => h('button', {
        class: `calc-key ${kind}`.trim(), type: 'button', 'data-key': label,
        'aria-label': label === '⌫' ? 'Backspace' : label,
        onclick: () => press(label),
      }, label))
    );

    const root = h('div', { class: 'app calc-app' },
      h('div', { class: 'calc-display' }, exprEl, resultEl),
      keypad
    );
    win.body.append(root);

    win.el.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea')) return;
      let key = e.key;
      if (key === 'Enter' || key === '=') key = '=';
      else if (key === 'Backspace') key = '⌫';
      else if (key === 'Escape') key = 'AC';
      else if (key === '*') key = '×';
      else if (key === '/') key = '÷';
      else if (key === '-') key = '−';
      else if (!/^[0-9.+%()]$/.test(key)) return;
      e.preventDefault();
      press(key);
    });

    win.el.focus({ preventScroll: true });
  },
};
