/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · wm.mjs
   A small window manager: drag, resize, focus, minimize, maximize
   ═══════════════════════════════════════════════════════════════ */

import { h, iconEl, uid, clamp } from './ui.mjs';

const MIN_W = 280;
const MIN_H = 180;

export class WindowManager {
  constructor(layer, { onChange, onActive } = {}) {
    this.layer = layer;
    this.windows = new Map();
    this.z = 20;
    this.cascade = 0;
    this.activeId = null;
    this.onChange = onChange;
    this.onActive = onActive;

    this._onResize = () => this._handleViewportResize();
    addEventListener('resize', this._onResize);
  }

  destroy() {
    removeEventListener('resize', this._onResize);
    for (const rec of this.windows.values()) rec.el.remove();
    this.windows.clear();
  }

  _area() {
    return { w: this.layer.clientWidth || innerWidth, h: this.layer.clientHeight || innerHeight };
  }

  _changed() {
    this.onChange?.({
      windows: this.list(),
      active: this.activeId ? this.get(this.activeId) : null,
    });
  }

  get(id) {
    const rec = this.windows.get(id);
    if (!rec) return null;
    return {
      id: rec.id, appId: rec.appId, title: rec.title,
      minimized: rec.minimized, maximized: rec.maximized,
      focused: rec.id === this.activeId,
      el: rec.el, body: rec.body, options: rec.options,
    };
  }

  list() {
    return [...this.windows.values()]
      .sort((a, b) => a.z - b.z)
      .map((r) => ({
        id: r.id, appId: r.appId, title: r.title,
        minimized: r.minimized, maximized: r.maximized,
        focused: r.id === this.activeId,
      }));
  }

  open(options = {}) {
    const area = this._area();
    const compact = area.w < 700;
    const id = options.id || uid('win');
    const width = clamp(options.width || 760, MIN_W, Math.max(MIN_W, area.w - 16));
    const height = clamp(options.height || 520, MIN_H, Math.max(MIN_H, area.h - 16));
    const offset = (this.cascade % 6) * 24;
    this.cascade++;
    let x = options.x ?? Math.round((area.w - width) / 2) + offset - 50;
    let y = options.y ?? 28 + offset;
    x = clamp(x, -width + 150, Math.max(-width + 150, area.w - 150));
    y = clamp(y, 2, Math.max(2, area.h - 46));

    const titlebar = h('header', { class: 'titlebar' },
      h('div', { class: 'traffic' },
        h('button', { class: 't-close', type: 'button', 'aria-label': 'Close window', title: 'Close' }),
        h('button', { class: 't-min', type: 'button', 'aria-label': 'Minimize window', title: 'Minimize' }),
        h('button', { class: 't-max', type: 'button', 'aria-label': 'Maximize window', title: 'Maximize' })
      ),
      h('div', { class: 'win-icon' }, iconEl(options.icon || 'file', 17)),
      h('div', { class: 'win-title' }, options.title || 'Window')
    );

    const body = h('div', { class: 'window-body' });
    if (options.content) body.append(options.content);

    const el = h('section', {
      class: 'window',
      role: 'dialog',
      'aria-label': options.title || 'Window',
      tabindex: '-1',
      dataset: { winId: id, appId: options.appId || 'app' },
    }, titlebar, body);

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
    if (options.color) el.style.setProperty('--app-color', options.color);

    const rec = {
      id, appId: options.appId || 'app',
      el, body, titlebar,
      title: options.title || 'Window',
      options,
      minimized: false, maximized: compact, closing: false,
      z: ++this.z,
      beforeClose: null,
      restoreRect: { x, y, width, height },
      unsubs: [],
    };
    this.windows.set(id, rec);
    this.layer.append(el);

    titlebar.querySelector('.t-close').addEventListener('click', (e) => { e.stopPropagation(); this.close(id); });
    titlebar.querySelector('.t-min').addEventListener('click', (e) => { e.stopPropagation(); this.minimize(id); });
    titlebar.querySelector('.t-max').addEventListener('click', (e) => { e.stopPropagation(); this.toggleMaximize(id); });

    titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      this.toggleMaximize(id);
    });

    el.addEventListener('pointerdown', () => this.focus(id), true);
    this._makeDraggable(rec);
    if (options.resizable !== false) this._makeResizable(rec);

    if (compact) this.maximize(id, { silent: true });
    this.focus(id);
    requestAnimationFrame(() => el.classList.add('ready'));
    this._changed();
    return this._handle(rec);
  }

  _handle(rec) {
    const wm = this;
    return {
      id: rec.id,
      el: rec.el,
      body: rec.body,
      titlebar: rec.titlebar,
      appId: rec.appId,
      options: rec.options,
      setTitle(title) {
        rec.title = title;
        rec.el.querySelector('.win-title').textContent = title;
        rec.el.setAttribute('aria-label', title);
        wm._changed();
      },
      setIcon(name) {
        const holder = rec.el.querySelector('.win-icon');
        holder.replaceChildren(iconEl(name, 17));
      },
      close(force = false) { return wm.close(rec.id, force); },
      minimize() { wm.minimize(rec.id); },
      maximize() { wm.maximize(rec.id); },
      unmaximize() { wm.unmaximize(rec.id); },
      toggleMaximize() { wm.toggleMaximize(rec.id); },
      restore() { wm.restore(rec.id); },
      focus() { wm.focus(rec.id); },
      isMaximized() { return rec.maximized; },
      isMinimized() { return rec.minimized; },
      isFocused() { return wm.activeId === rec.id; },
      onBeforeClose(fn) { rec.beforeClose = fn; },
      onClose(fn) { rec.onClose = fn; },
    };
  }

  focus(id) {
    const rec = this.windows.get(id);
    if (!rec || rec.closing) return;
    if (rec.minimized) this.restore(id);
    if (this.activeId === id && rec.el.style.zIndex === String(this.z)) return;
    this.z++;
    rec.z = this.z;
    rec.el.style.zIndex = String(this.z);
    for (const other of this.windows.values()) other.el.classList.toggle('focused', other.id === id);
    this.activeId = id;
    this.onActive?.(this.get(id));
    this._changed();
  }

  minimize(id) {
    const rec = this.windows.get(id);
    if (!rec || rec.minimized) return;
    rec.minimized = true;
    rec.el.classList.add('minimizing');
    setTimeout(() => {
      if (!rec.minimized) return;
      rec.el.classList.remove('minimizing');
      rec.el.style.display = 'none';
    }, 230);
    if (this.activeId === id) {
      const next = [...this.windows.values()]
        .filter((r) => !r.minimized && r.id !== id)
        .sort((a, b) => b.z - a.z)[0];
      this.activeId = null;
      if (next) this.focus(next.id);
      else { this.onActive?.(null); this._changed(); }
    } else this._changed();
  }

  restore(id) {
    const rec = this.windows.get(id);
    if (!rec) return;
    if (rec.minimized) {
      rec.minimized = false;
      rec.el.style.display = '';
      rec.el.classList.add('restoring');
      setTimeout(() => rec.el.classList.remove('restoring'), 300);
    }
    this.focus(id);
  }

  maximize(id, { silent = false } = {}) {
    const rec = this.windows.get(id);
    if (!rec || rec.maximized) return;
    const area = this._area();
    rec.restoreRect = {
      x: parseFloat(rec.el.style.left) || 0,
      y: parseFloat(rec.el.style.top) || 0,
      width: parseFloat(rec.el.style.width) || area.w,
      height: parseFloat(rec.el.style.height) || area.h,
    };
    rec.maximized = true;
    rec.el.classList.add('maximized');
    rec.el.style.left = '0px';
    rec.el.style.top = '0px';
    rec.el.style.width = `${area.w}px`;
    rec.el.style.height = `${area.h}px`;
    rec.el.querySelector('.t-max').setAttribute('aria-label', 'Restore window');
    rec.el.querySelector('.t-max').title = 'Restore';
    if (!silent) this.focus(id);
    this._changed();
  }

  unmaximize(id) {
    const rec = this.windows.get(id);
    if (!rec || !rec.maximized) return;
    rec.maximized = false;
    rec.el.classList.remove('maximized');
    const r = rec.restoreRect;
    rec.el.style.left = `${r.x}px`;
    rec.el.style.top = `${r.y}px`;
    rec.el.style.width = `${r.width}px`;
    rec.el.style.height = `${r.height}px`;
    rec.el.querySelector('.t-max').setAttribute('aria-label', 'Maximize window');
    rec.el.querySelector('.t-max').title = 'Maximize';
    this.focus(id);
    this._changed();
  }

  toggleMaximize(id) {
    const rec = this.windows.get(id);
    if (!rec) return;
    if (rec.maximized) this.unmaximize(id);
    else this.maximize(id);
  }

  async close(id, force = false) {
    const rec = this.windows.get(id);
    if (!rec || rec.closing) return;
    if (!force && rec.beforeClose) {
      try {
        const result = await rec.beforeClose();
        if (result === false || rec.closing) return;
      } catch (err) {
        console.error('[MintSS] close guard failed:', err);
      }
    }
    rec.closing = true;
    rec.el.classList.add('closing');
    setTimeout(() => {
      rec.el.dispatchEvent(new CustomEvent('mintss-close'));
      rec.el.remove();
      this.windows.delete(id);
      try { rec.onClose?.(); } catch (e) { console.error('[MintSS] onClose failed:', e); }
      rec.options.onClose?.();
      if (this.activeId === id) {
        this.activeId = null;
        const next = [...this.windows.values()].filter((r) => !r.minimized).sort((a, b) => b.z - a.z)[0];
        if (next) this.focus(next.id);
        else this.onActive?.(null);
      }
      this._changed();
    }, 200);
  }

  cycle(dir = 1) {
    const visible = [...this.windows.values()]
      .filter((r) => !r.minimized)
      .sort((a, b) => b.z - a.z);
    if (!visible.length) return;
    const idx = visible.findIndex((r) => r.id === this.activeId);
    const next = visible[(idx + dir + visible.length) % visible.length];
    this.focus(next.id);
  }

  _makeDraggable(rec) {
    const { el, titlebar } = rec;
    titlebar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button') || rec.maximized) return;
      e.preventDefault();
      this.focus(rec.id);
      const startX = e.clientX;
      const startY = e.clientY;
      const startLeft = parseFloat(el.style.left) || 0;
      const startTop = parseFloat(el.style.top) || 0;
      const area = this._area();
      const width = parseFloat(el.style.width) || 400;
      el.classList.add('dragging');
      document.body.style.userSelect = 'none';
      titlebar.setPointerCapture?.(e.pointerId);

      const onMove = (ev) => {
        const nx = clamp(startLeft + ev.clientX - startX, -width + 150, Math.max(-width + 150, area.w - 150));
        const ny = clamp(startTop + ev.clientY - startY, 0, Math.max(0, area.h - 42));
        el.style.left = `${nx}px`;
        el.style.top = `${ny}px`;
      };
      const onUp = () => {
        el.classList.remove('dragging');
        document.body.style.userSelect = '';
        titlebar.removeEventListener('pointermove', onMove);
        titlebar.removeEventListener('pointerup', onUp);
        titlebar.removeEventListener('pointercancel', onUp);
      };
      titlebar.addEventListener('pointermove', onMove);
      titlebar.addEventListener('pointerup', onUp);
      titlebar.addEventListener('pointercancel', onUp);
    });
  }

  _makeResizable(rec) {
    const { el } = rec;
    for (const dir of ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']) {
      const handle = h('div', { class: 'resize-handle', dataset: { dir } });
      el.append(handle);
      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || rec.maximized) return;
        e.preventDefault();
        e.stopPropagation();
        this.focus(rec.id);
        const startX = e.clientX;
        const startY = e.clientY;
        const start = {
          left: parseFloat(el.style.left) || 0,
          top: parseFloat(el.style.top) || 0,
          width: parseFloat(el.style.width) || 400,
          height: parseFloat(el.style.height) || 300,
        };
        const minW = Math.max(MIN_W, rec.options.minWidth || MIN_W);
        const minH = Math.max(MIN_H, rec.options.minHeight || MIN_H);
        handle.setPointerCapture?.(e.pointerId);
        document.body.style.userSelect = 'none';

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          let { left, top, width, height } = start;
          if (dir.includes('e')) width = Math.max(minW, start.width + dx);
          if (dir.includes('s')) height = Math.max(minH, start.height + dy);
          if (dir.includes('w')) {
            width = Math.max(minW, start.width - dx);
            left = start.left + (start.width - width);
          }
          if (dir.includes('n')) {
            height = Math.max(minH, start.height - dy);
            top = start.top + (start.height - height);
          }
          el.style.left = `${left}px`;
          el.style.top = `${top}px`;
          el.style.width = `${width}px`;
          el.style.height = `${height}px`;
        };
        const onUp = () => {
          document.body.style.userSelect = '';
          handle.removeEventListener('pointermove', onMove);
          handle.removeEventListener('pointerup', onUp);
          handle.removeEventListener('pointercancel', onUp);
        };
        handle.addEventListener('pointermove', onMove);
        handle.addEventListener('pointerup', onUp);
        handle.addEventListener('pointercancel', onUp);
      });
    }
  }

  _handleViewportResize() {
    const area = this._area();
    for (const rec of this.windows.values()) {
      if (rec.maximized) {
        rec.el.style.width = `${area.w}px`;
        rec.el.style.height = `${area.h}px`;
        continue;
      }
      const width = Math.min(parseFloat(rec.el.style.width) || area.w, Math.max(MIN_W, area.w - 8));
      const height = Math.min(parseFloat(rec.el.style.height) || area.h, Math.max(MIN_H, area.h - 8));
      const left = clamp(parseFloat(rec.el.style.left) || 0, -width + 150, Math.max(-width + 150, area.w - 150));
      const top = clamp(parseFloat(rec.el.style.top) || 0, 0, Math.max(0, area.h - 42));
      rec.el.style.width = `${width}px`;
      rec.el.style.height = `${height}px`;
      rec.el.style.left = `${left}px`;
      rec.el.style.top = `${top}px`;
    }
  }
}
