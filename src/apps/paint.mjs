/* MintSS OS 3.0 · MintBrush */

import { h, iconEl } from '../os/ui.mjs';

const W = 1200;
const H = 800;

export default {
  id: 'paint',
  name: 'MintBrush',
  icon: 'brush',
  color: '#fb7185',
  description: 'Paint, erase, undo, export a PNG',
  singleton: true,
  width: 760,
  height: 560,
  minWidth: 420,
  minHeight: 320,

  mount(win, os) {
    const canvas = h('canvas', { width: W, height: H, 'aria-label': 'Drawing canvas' });
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    let color = os.settings.get('paintColor') || '#34d399';
    let size = Number(os.settings.get('paintSize')) || 6;
    let tool = 'brush';
    let drawing = false;
    let last = null;
    const undoStack = [];

    const colorInput = h('input', {
      type: 'color', value: color, title: 'Brush color', 'aria-label': 'Brush color',
      oninput: (e) => { color = e.target.value; os.settings.update('paintColor', color); setTool('brush'); updateStatus(); },
    });
    const sizeInput = h('input', {
      type: 'range', min: '1', max: '44', value: String(size), 'aria-label': 'Brush size',
      oninput: (e) => { size = Number(e.target.value); sizeVal.textContent = `${size} px`; os.settings.update('paintSize', size); updateStatus(); },
    });
    const sizeVal = h('span', { class: 'range-val' }, `${size} px`);

    const brushBtn = h('button', { class: 'icon-btn tool-active', type: 'button', title: 'Brush', 'aria-label': 'Brush' }, iconEl('brush', 15));
    const eraserBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Eraser', 'aria-label': 'Eraser' }, iconEl('eraser', 15));

    const statusLeft = h('span', {});
    const statusRight = h('span', { class: 'grow' });

    const setTool = (next) => {
      tool = next;
      brushBtn.classList.toggle('tool-active', next === 'brush');
      eraserBtn.classList.toggle('tool-active', next === 'eraser');
      canvas.style.cursor = next === 'eraser' ? 'cell' : 'crosshair';
      updateStatus();
    };

    const updateStatus = () => {
      statusLeft.textContent = `${tool === 'eraser' ? 'Eraser' : 'Brush'} · ${size} px · ${tool === 'eraser' ? 'white' : color}`;
      statusRight.textContent = `${W} × ${H}`;
    };

    const pushUndo = () => {
      try {
        undoStack.push(ctx.getImageData(0, 0, W, H));
        if (undoStack.length > 6) undoStack.shift();
      } catch (err) { console.warn(err); }
    };

    const undo = () => {
      const img = undoStack.pop();
      if (img) ctx.putImageData(img, 0, 0);
    };

    const clear = async () => {
      pushUndo();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      os.notify({ title: 'Canvas cleared', message: 'Undo is there if you change your mind.', icon: 'brush' });
    };

    const download = () => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = h('a', { href: url, download: `mintss-painting-${Date.now()}.png` });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        os.notify({ title: 'Painting exported', message: 'Your PNG is in the browser downloads.', icon: 'download' });
      }, 'image/png');
    };

    const toCanvas = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (W / r.width),
        y: (e.clientY - r.top) * (H / r.height),
        scale: W / r.width,
      };
    };

    const stroke = (from, to) => {
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = Math.max(1, size * to.scale);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      drawing = true;
      pushUndo();
      last = toCanvas(e);
      ctx.fillStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.beginPath();
      ctx.arc(last.x, last.y, Math.max(1, size * last.scale) / 2, 0, Math.PI * 2);
      ctx.fill();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = toCanvas(e);
      stroke(last, p);
      last = p;
    });
    const end = () => { drawing = false; last = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', () => { if (drawing) return; });

    brushBtn.addEventListener('click', () => setTool('brush'));
    eraserBtn.addEventListener('click', () => setTool('eraser'));

    const undoBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Undo (Ctrl+Z)', 'aria-label': 'Undo', onclick: undo }, iconEl('undo', 15));
    const clearBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Clear canvas', 'aria-label': 'Clear canvas', onclick: clear }, iconEl('trash', 15));
    const downloadBtn = h('button', { class: 'btn', type: 'button', onclick: download }, iconEl('download', 13), 'Export PNG');

    const root = h('div', { class: 'app paint-app' },
      h('div', { class: 'app-toolbar paint-toolbar' },
        colorInput,
        brushBtn,
        eraserBtn,
        h('span', { class: 'toolbar-sep' }),
        h('div', { class: 'range-wrap' }, sizeInput, sizeVal),
        h('span', { class: 'toolbar-sep' }),
        undoBtn,
        clearBtn,
        h('span', { class: 'grow' }),
        downloadBtn
      ),
      h('div', { class: 'paint-stage' }, canvas),
      h('div', { class: 'app-statusbar' }, statusLeft, statusRight, h('span', {}, 'MintBrush'))
    );
    win.body.append(root);

    win.el.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      }
    });

    setTool('brush');
    updateStatus();
  },
};
