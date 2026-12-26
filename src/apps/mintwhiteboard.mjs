/* MintSS OS 3.0 · MintWhiteboard */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintwhiteboard',
  name: 'MintWhiteboard',
  icon: 'brush',
  color: '#f472b6',
  description: 'A simple whiteboard for quick sketches',
  singleton: false,
  width: 860,
  height: 620,
  minWidth: 520,
  minHeight: 360,

  mount(win) {
    const canvas = h('canvas', { class: 'wb-canvas', width: 1600, height: 1000 });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let drawing = false;
    let last = null;
    let color = '#1f2937';
    let size = 4;

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    };
    const draw = (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    };

    canvas.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', draw);
    canvas.addEventListener('pointerup', () => { drawing = false; last = null; });
    canvas.addEventListener('pointerleave', () => { drawing = false; last = null; });

    const colorInput = h('input', { type: 'color', value: color, class: 'wb-color', 'aria-label': 'Color', onchange: (e) => { color = e.target.value; } });
    const sizeInput = h('input', { type: 'range', min: '1', max: '40', value: String(size), class: 'wb-size', 'aria-label': 'Brush size', oninput: (e) => { size = Number(e.target.value); } });
    const clear = () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); };
    const save = () => {
      const a = document.createElement('a');
      a.download = 'mint-whiteboard.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    };

    const root = h('div', { class: 'app whiteboard-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('brush', 13), 'Whiteboard'),
        h('label', { class: 'wb-label' }, 'Color ', colorInput),
        h('label', { class: 'wb-label' }, 'Size ', sizeInput),
        h('span', { class: 'grow' }),
        h('button', { class: 'btn', type: 'button', onclick: clear }, iconEl('trash', 13), 'Clear'),
        h('button', { class: 'btn primary', type: 'button', onclick: save }, iconEl('download', 13), 'Save PNG')
      ),
      h('div', { class: 'wb-wrap' }, canvas)
    );
    win.body.append(root);
  },
};
