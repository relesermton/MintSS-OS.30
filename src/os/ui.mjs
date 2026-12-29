/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · ui.mjs
   Small DOM helpers, icon set, dialogs, context menus, toasts
   ═══════════════════════════════════════════════════════════════ */

/* ── DOM ─────────────────────────────────────────────────── */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key === 'style') {
      if (typeof value === 'string') el.style.cssText = value;
      else Object.assign(el.style, value);
    } else if (key === 'html') el.innerHTML = value;
    else if (key === 'text') el.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, value);
  }
  append(el, children);
  return el;
}

export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function qs(sel, root = document) { return root.querySelector(sel); }
export function qsa(sel, root = document) { return [...root.querySelectorAll(sel)]; }

/* ── Icons ──────────────────────────────────────────────── */
const ICONS = {
  leaf: '<path d="M20 4C11 4.5 5 9.5 5 16c0 1.7 1.1 3 3 3 7 0 12-6 12-15Z"/><path d="M6 21c1.6-5 5-8.7 9.5-11"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h4l2 2.5h7A2.5 2.5 0 0 1 21 10v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17Z"/>',
  'folder-open': '<path d="M3 8V7a2 2 0 0 1 2-2h4l2 2.5h7A2 2 0 0 1 20 10v1"/><path d="M3.5 10h17.2a1 1 0 0 1 .97 1.26l-1.9 6.5A2 2 0 0 1 17.85 19H5a2 2 0 0 1-2-2v-5.5A1.5 1.5 0 0 1 4.5 10Z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/>',
  'file-text': '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3.5"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m7 15 4-5 3 3 5-7"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"/>',
  brush: '<path d="M18.4 2.6a2 2 0 0 1 2.8 2.8L10 16.6l-4 1 1-4Z"/><path d="M9 17c-1 2-2 3-5 3 1-2 1-3 2-4"/>',
  gamepad: '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4M15.5 11h.01M18 13h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 21v-7h6v7"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/>',
  trash: '<path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M10 11v7M14 11v7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  wifi: '<path d="M3 9.5a15 15 0 0 1 18 0M6 13a10.5 10.5 0 0 1 12 0M9.2 16.4a5.8 5.8 0 0 1 5.6 0"/><circle cx="12" cy="19.3" r="1.4" fill="currentColor" stroke="none"/>',
  volume: '<path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4Z" fill="currentColor" stroke="none"/><path d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.5a7.7 7.7 0 0 1 0 11"/>',
  battery: '<rect x="2.5" y="7.5" width="17" height="9" rx="2.2"/><rect x="4.6" y="9.6" width="12.5" height="4.8" rx="1" fill="currentColor" stroke="none"/><path d="M21.5 10.5v3"/>',
  power: '<path d="M12 3v9"/><path d="M6.6 6.6a8 8 0 1 0 10.8 0"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  square: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  maximize: '<path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'arrow-left': '<path d="M19 12H5m7-7-7 7 7 7"/>',
  'arrow-right': '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  'arrow-up': '<path d="M12 19V5m-7 7 7-7 7 7"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
  external: '<path d="M15 3h6v6M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="m7 4 13 8-13 8Z"/>',
  eraser: '<path d="m7 21-4-4 10-10 7 7-7 7Z"/><path d="m12 8 7 7M8 17h9"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h5.5A3.5 3.5 0 0 0 21 9.5C21 6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1" fill="currentColor"/><circle cx="10" cy="7.5" r="1" fill="currentColor"/><circle cx="14.5" cy="7" r="1" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15.5 20 18l2.5 1-2.5 1-1 2.5-1-2.5L15.5 19l2.5-1Z"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  alert: '<path d="M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9.5 14h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  shield: '<path d="M12 3 4 6v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6Z"/><path d="m9 12 2 2 4-4"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5V12c0 1.7 3.6 3 8 3s8-1.3 8-3V5.5M4 12v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V12"/>',
  command: '<path d="M9 6a3 3 0 1 0-3 3h3Zm0 0v12m0 0a3 3 0 1 1-3-3h3Zm6-12a3 3 0 1 1 3 3h-3Zm0 0v12m0 0a3 3 0 1 0 3-3h-3Z"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.1 2.1 0 0 0-2.9-.1Z"/><path d="m12 15-3-3c1.4-4.6 4.6-8.1 9.2-9.6.4-.1.8.3.7.7C17.4 7.7 14 10.9 12 15Z"/><path d="M9 12H4.5L7 8.5h4M12 15v4.5l3.5-2.5v-4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  type: '<path d="M4 6V4h16v2M12 4v16M8 20h8"/>',
  cursor: '<path d="m4 3 7.5 18 2.6-7.4L21.5 11Z"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  store: '<path d="M4 8h16l-1 12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M9 13h6"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="m3 7 9 5 9-5M12 22V12"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  'panel-left': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
};

export function icon(name, size = 18, cls = '') {
  const body = ICONS[name] || ICONS.file;
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function iconEl(name, size = 18, cls = '') {
  const t = document.createElement('template');
  t.innerHTML = icon(name, size, cls).trim();
  return t.content.firstChild;
}

export function iconNames() { return Object.keys(ICONS); }

const LOGO = `<svg viewBox="0 0 64 64" role="img" aria-label="MintSS logo">
  <defs><linearGradient id="mintGradUI" x1="8" y1="6" x2="56" y2="60" gradientUnits="userSpaceOnUse">
    <stop stop-color="#7bf1c4"/><stop offset=".55" stop-color="#34d399"/><stop offset="1" stop-color="#059669"/>
  </linearGradient></defs>
  <rect x="2" y="2" width="60" height="60" rx="17" fill="url(#mintGradUI)"/>
  <path d="M46 16C29.5 17 17.5 27.5 17.5 42.5c0 3.6 2.4 6 6.2 6C39.5 48.5 47 37.5 46 16Z" fill="#04291f"/>
  <path d="M19 47c5.2-10.6 13-17.4 22.4-21.4" stroke="#8ff5cd" stroke-width="2.4" stroke-linecap="round" fill="none"/>
</svg>`;

export function logo(size = 64, cls = '') {
  const span = h('span', { class: cls, style: { width: `${size}px`, height: `${size}px`, display: 'inline-grid', placeItems: 'center' } });
  span.innerHTML = LOGO;
  span.querySelector('svg').style.cssText = 'width:100%;height:100%';
  return span;
}

/* ── Dialogs ────────────────────────────────────────────── */
function dialogShell({ title, message, body, confirmLabel = 'OK', cancelLabel = 'Cancel', danger = false }) {
  const overlay = h('div', { class: 'dialog-backdrop', role: 'presentation' });
  const input = (body && (body.tagName === 'INPUT' || body.tagName === 'TEXTAREA'))
    ? body
    : body?.querySelector?.('input, textarea');
  const confirmBtn = h('button', { class: `btn ${danger ? 'btn-danger' : 'btn-primary'}`, type: 'button' }, confirmLabel);
  const cancelBtn = h('button', { class: 'btn', type: 'button' }, cancelLabel);
  const dialog = h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('h3', {}, title),
    message ? h('p', {}, message) : null,
    body || null,
    h('div', { class: 'dialog-actions' }, cancelBtn, confirmBtn)
  );
  overlay.append(dialog);

  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey, true);
      overlay.style.animation = 'fade-in .14s ease reverse forwards';
      setTimeout(() => overlay.remove(), 130);
      resolve(value);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(null); }
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finish(input ? input.value.trim() : true); }
    };
    confirmBtn.addEventListener('click', () => finish(input ? input.value.trim() : true));
    cancelBtn.addEventListener('click', () => finish(null));
    overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) finish(null); });
    document.addEventListener('keydown', onKey, true);
    document.body.append(overlay);
    requestAnimationFrame(() => { input?.focus(); input?.select?.(); });
  });
}

export function promptDialog({ title, message = '', value = '', placeholder = '', confirmLabel = 'OK', danger = false, type = 'text' }) {
  const input = h('input', { class: 'field', type, value, placeholder, spellcheck: 'false', autocomplete: type === 'password' ? 'new-password' : 'off' });
  return dialogShell({ title, message, body: input, confirmLabel, danger }).then((v) => (v === null ? null : v));
}

export function confirmDialog({ title, message = '', confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return dialogShell({ title, message, confirmLabel, cancelLabel, danger }).then((v) => v === true);
}

/* ── Context menu ──────────────────────────────────────── */
export function contextMenu(items, { x, y } = {}) {
  document.querySelectorAll('.context-menu').forEach((m) => m.remove());
  const menu = h('div', { class: 'context-menu', role: 'menu' });
  for (const item of items) {
    if (!item || item.separator) {
      menu.append(h('div', { class: 'menu-sep' }));
      continue;
    }
    const btn = h('button', {
      class: `menu-item${item.danger ? ' danger' : ''}`, role: 'menuitem', type: 'button',
      onclick: () => { close(); item.action?.(); },
    }, item.icon ? iconEl(item.icon, 14) : null, h('span', {}, item.label), item.key ? h('span', { class: 'mi-key' }, item.key) : null);
    if (item.disabled) btn.disabled = true;
    menu.append(btn);
  }
  document.body.append(menu);

  const vw = innerWidth, vh = innerHeight;
  const rect = menu.getBoundingClientRect();
  menu.style.left = `${clamp(x ?? 20, 6, vw - rect.width - 6)}px`;
  menu.style.top = `${clamp(y ?? 20, 6, vh - rect.height - 6)}px`;

  const close = () => {
    menu.remove();
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('blur', close);
  };
  const onDown = (e) => { if (!menu.contains(e.target)) close(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  setTimeout(() => {
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    addEventListener('blur', close, { once: true });
  });
  return close;
}

/* ── Toasts ────────────────────────────────────────────── */
export function toast(container, { title, message = '', icon = 'sparkles', timeout = 4200 } = {}) {
  if (!container) return;
  while (container.children.length >= 4) container.firstElementChild.remove();
  const el = h('div', { class: 'toast', role: 'status' },
    h('div', { class: 'toast-icon' }, iconEl(icon, 15)),
    h('div', { class: 'toast-body' },
      h('div', { class: 'toast-title' }, title),
      message ? h('div', { class: 'toast-msg' }, message) : null
    ),
    h('button', { class: 'toast-close', 'aria-label': 'Dismiss', type: 'button', onclick: () => remove() }, '×')
  );
  const remove = () => {
    if (!el.isConnected) return;
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 220);
  };
  container.append(el);
  if (timeout) setTimeout(remove, timeout);
  return el;
}

/* ── Formatting ───────────────────────────────────────── */
export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

export function formatBytes(bytes = 0) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const n = bytes / 1024 ** i;
  return `${n >= 10 || i === 0 ? Math.round(n) : n.toFixed(1)} ${units[i]}`;
}

export function timeString(date = new Date()) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function dateString(date = new Date(), short = false) {
  return date.toLocaleDateString([], short
    ? { weekday: 'short', month: 'short', day: 'numeric' }
    : { weekday: 'long', month: 'long', day: 'numeric' });
}

export function relativeTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} hr ago`;
  return new Date(ts).toLocaleDateString();
}

export function basename(path = '') {
  const clean = path.replace(/\/+$/, '');
  return clean.split('/').pop() || '/';
}

export function dirname(path = '') {
  const clean = path.replace(/\/+$/, '');
  const i = clean.lastIndexOf('/');
  return i <= 0 ? '/' : clean.slice(0, i);
}

export function extname(name = '') {
  const base = basename(name);
  const i = base.lastIndexOf('.');
  return i > 0 ? base.slice(i + 1).toLowerCase() : '';
}

export function debounce(fn, ms = 120) {
  let t;
  const wrapped = (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  wrapped.cancel = () => clearTimeout(t);
  return wrapped;
}

export function escapeHTML(str = '') {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
