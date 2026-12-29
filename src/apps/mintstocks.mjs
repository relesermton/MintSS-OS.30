/* MintSS OS 3.0 · MintStocks — simulated market, watchlist and paper portfolio */

import { h, iconEl } from '../os/ui.mjs';

const KEY = 'mintstocks.state';
const START_CASH = 10000;

const UNIVERSE = [
  { sym: 'MINT', name: 'MintSoft Systems', base: 42.5 },
  { sym: 'NVDA', name: 'Novia Chips', base: 131.2 },
  { sym: 'AAPL', name: 'Apricot Inc.', base: 227.8 },
  { sym: 'MSFT', name: 'MicroMint Corp.', base: 428.1 },
  { sym: 'AMZN', name: 'Amazania', base: 197.4 },
  { sym: 'GOOGL', name: 'Googol Alphabet', base: 166.9 },
  { sym: 'TSLA', name: 'Tessla Motors', base: 248.6 },
  { sym: 'META', name: 'Metaverse Social', base: 585.3 },
  { sym: 'NFLX', name: 'Netflux', base: 762.0 },
  { sym: 'AMD', name: 'Advanced Micro Devices', base: 122.7 },
];

const fmtMoney = (n) => `$${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtPct = (n) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;

export default {
  id: 'mintstocks',
  name: 'MintStocks',
  icon: 'chart',
  color: '#34d399',
  description: 'Watchlist and paper-trading portfolio (simulated)',
  singleton: true,
  width: 760, height: 560, minWidth: 520, minHeight: 400,

  mount(win, os) {
    const prices = new Map(UNIVERSE.map((s) => [s.sym, { ...s, price: s.base, open: s.base, hist: [s.base] }]));
    let state = null;
    try { state = os.storage.get(KEY, null); } catch { state = null; }
    if (!state || typeof state !== 'object') {
      state = { cash: START_CASH, watchlist: ['NVDA', 'AAPL', 'MINT'], holdings: {} };
    }
    state.holdings ||= {};
    let selected = state.watchlist[0] || 'MINT';

    const persist = () => { try { os.storage.set(KEY, state); } catch { /* full/blocked */ } };
    persist();

    const listEl = h('div', { class: 'mst-list' });
    const detailEl = h('div', { class: 'mst-detail' });
    const status = h('span', { class: 'muted' }, 'Simulated data — not financial advice.');

    function tick() {
      for (const s of prices.values()) {
        const drift = (Math.random() - 0.5) * 0.012 + Math.sin(Date.now() / 90000 + s.sym.length) * 0.0012;
        s.price = Math.max(0.5, s.price * (1 + drift));
        s.hist.push(s.price);
        if (s.hist.length > 72) s.hist.shift();
      }
      renderList();
      renderDetail();
    }

    function netWorth() {
      let total = state.cash;
      for (const [sym, pos] of Object.entries(state.holdings)) {
        total += (prices.get(sym)?.price || 0) * pos.qty;
      }
      return total;
    }

    function renderList() {
      listEl.replaceChildren();
      for (const sym of state.watchlist) {
        const s = prices.get(sym);
        if (!s) continue;
        const chg = ((s.price - s.open) / s.open) * 100;
        const held = state.holdings[sym]?.qty || 0;
        listEl.append(h('button', {
          class: 'mst-row' + (sym === selected ? ' active' : ''),
          type: 'button',
          onclick: () => { selected = sym; renderList(); renderDetail(); },
        },
          h('span', { class: 'mst-sym' }, sym),
          h('span', { class: 'mst-name' }, s.name),
          held ? h('span', { class: 'mst-held' }, `${held} held`) : null,
          h('span', { class: 'mst-price' }, fmtMoney(s.price)),
          h('span', { class: `mst-chg ${chg >= 0 ? 'up' : 'down'}` }, fmtPct(chg)),
        ));
      }
      if (!state.watchlist.length) listEl.append(h('p', { class: 'muted' }, 'Watchlist is empty — add a symbol below.'));
    }

    function drawSpark(canvas, hist, up) {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 300, hgt = canvas.clientHeight || 90;
      canvas.width = w * dpr; canvas.height = hgt * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      const min = Math.min(...hist), max = Math.max(...hist);
      const range = max - min || 1;
      ctx.beginPath();
      hist.forEach((v, i) => {
        const x = (i / Math.max(1, hist.length - 1)) * (w - 8) + 4;
        const y = hgt - 6 - ((v - min) / range) * (hgt - 12);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = up ? '#34d399' : '#fb7185';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    function renderDetail() {
      const s = prices.get(selected);
      detailEl.replaceChildren();
      if (!s) { detailEl.append(h('p', { class: 'muted' }, 'Select a stock.')); return; }
      const chg = ((s.price - s.open) / s.open) * 100;
      const pos = state.holdings[selected];
      const qtyInput = h('input', { class: 'field mst-qty', type: 'number', min: '1', step: '1', value: '1' });
      const canvas = h('canvas', { class: 'mst-chart' });

      const trade = (side) => {
        const qty = Math.max(1, Math.floor(Number(qtyInput.value) || 0));
        const cost = qty * s.price;
        if (side === 'buy') {
          if (cost > state.cash) { os.notify({ title: 'Not enough cash', message: `Need ${fmtMoney(cost)}, have ${fmtMoney(state.cash)}.`, icon: 'alert' }); return; }
          const cur = state.holdings[selected] || { qty: 0, cost: 0 };
          cur.cost = (cur.cost * cur.qty + cost) / (cur.qty + qty);
          cur.qty += qty;
          state.cash -= cost;
          state.holdings[selected] = cur;
        } else {
          const cur = state.holdings[selected];
          if (!cur || cur.qty < qty) { os.notify({ title: 'Not enough shares', message: `You hold ${cur?.qty || 0} ${selected}.`, icon: 'alert' }); return; }
          cur.qty -= qty;
          state.cash += cost;
          if (cur.qty === 0) delete state.holdings[selected];
          else state.holdings[selected] = cur;
        }
        persist(); renderList(); renderDetail();
        os.notify({ title: `${side === 'buy' ? 'Bought' : 'Sold'} ${qty} ${selected}`, message: fmtMoney(cost), icon: 'chart' });
      };

      detailEl.append(
        h('div', { class: 'mst-detail-head' },
          h('div', {},
            h('h3', {}, `${s.sym} · ${s.name}`),
            h('div', { class: 'mst-bigprice' }, fmtMoney(s.price),
              h('span', { class: `mst-chg ${chg >= 0 ? 'up' : 'down'}` }, fmtPct(chg))),
          ),
          h('button', {
            class: 'btn', type: 'button',
            onclick: () => {
              const i = state.watchlist.indexOf(selected);
              if (i >= 0) state.watchlist.splice(i, 1);
              else state.watchlist.push(selected);
              selected = state.watchlist[0] || selected;
              persist(); renderList(); renderDetail();
            },
          }, state.watchlist.includes(selected) ? 'Remove from watchlist' : 'Add to watchlist'),
        ),
        canvas,
        h('div', { class: 'mst-posline' },
          pos ? `You hold ${pos.qty} shares · avg cost ${fmtMoney(pos.cost)} · value ${fmtMoney(pos.qty * s.price)}` : 'No position in this stock.'),
        h('div', { class: 'mst-trade' },
          qtyInput,
          h('button', { class: 'btn primary', type: 'button', onclick: () => trade('buy') }, 'Buy'),
          h('button', { class: 'btn', type: 'button', onclick: () => trade('sell') }, 'Sell')),
      );
      requestAnimationFrame(() => drawSpark(canvas, s.hist, chg >= 0));
    }

    const addInput = h('input', { class: 'field mst-add', placeholder: 'Symbol (e.g. TSLA)', spellcheck: 'false' });
    const addBtn = h('button', { class: 'btn', type: 'button', onclick: () => {
      const sym = addInput.value.trim().toUpperCase();
      if (!prices.has(sym)) { os.notify({ title: 'Unknown symbol', message: 'Try MINT, NVDA, AAPL, MSFT, AMZN, GOOGL, TSLA, META, NFLX or AMD.', icon: 'alert' }); return; }
      if (!state.watchlist.includes(sym)) state.watchlist.push(sym);
      selected = sym;
      addInput.value = '';
      persist(); renderList(); renderDetail();
    } }, iconEl('plus', 13), 'Add');

    const resetBtn = h('button', { class: 'btn danger', type: 'button', onclick: () => {
      state = { cash: START_CASH, watchlist: ['NVDA', 'AAPL', 'MINT'], holdings: {} };
      selected = 'NVDA';
      persist(); renderList(); renderDetail();
      os.notify({ title: 'Portfolio reset', message: `Back to ${fmtMoney(START_CASH)} cash.`, icon: 'refresh' });
    } }, iconEl('refresh', 13), 'Reset');

    const worthEl = h('span', { class: 'mst-worth' }, '');

    win.body.append(h('div', { class: 'app mst-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('chart', 13), 'MintStocks'),
        worthEl,
        h('span', { class: 'grow' }), status, resetBtn),
      h('div', { class: 'mst-body' },
        h('aside', { class: 'mst-side' },
          listEl,
          h('div', { class: 'mst-addrow' }, addInput, addBtn)),
        detailEl),
    ));

    function refreshWorth() { worthEl.textContent = `Net worth ${fmtMoney(netWorth())} · Cash ${fmtMoney(state.cash)}`; }
    const origRender = renderDetail;
    renderDetail = function () { origRender(); refreshWorth(); };

    const timer = setInterval(tick, 2500);
    win.el.addEventListener('mintss-close', () => clearInterval(timer));

    renderList();
    renderDetail();
  },
};
