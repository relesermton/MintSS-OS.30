/* MintSS OS 3.0 · MintSnake */

import { h, iconEl } from '../os/ui.mjs';

const COLS = 24;
const ROWS = 18;

export default {
  id: 'snake',
  name: 'MintSnake',
  icon: 'gamepad',
  color: '#a3e635',
  description: 'A classic, with minty fresh graphics',
  singleton: true,
  width: 600,
  height: 520,
  minWidth: 380,
  minHeight: 340,

  mount(win, os) {
    const canvas = h('canvas', { tabindex: '0', 'aria-label': 'MintSnake game board' });
    const ctx = canvas.getContext('2d');
    const scoreEl = h('b', {}, '0');
    const bestEl = h('b', {}, String(os.settings.get('snakeBest') || 0));

    const overlayTitle = h('h3', {}, 'MintSnake');
    const overlayText = h('p', {}, 'Arrow keys or WASD to move. Eat the mint berries, avoid the walls and yourself.');
    const overlayBtn = h('button', { class: 'btn btn-primary', type: 'button' }, 'Start game');
    const overlay = h('div', { class: 'snake-overlay' }, overlayTitle, overlayText, overlayBtn);
    const pauseBtn = h('button', { class: 'btn', type: 'button' }, iconEl('pause', 12), 'Pause');

    const stage = h('div', { class: 'snake-stage' }, canvas, overlay);
    const root = h('div', { class: 'app snake-app' },
      h('div', { class: 'snake-hud' },
        h('span', {}, 'Score', scoreEl),
        h('span', {}, 'Best', bestEl),
        h('span', { class: 'grow' }),
        pauseBtn
      ),
      stage,
      h('div', { class: 'snake-help' }, 'Arrow keys / WASD · Space to pause · R to restart')
    );
    win.body.append(root);

    let best = Number(os.settings.get('snakeBest')) || 0;
    let snake, dir, nextDir, food, score, state, tickMs, acc, last, raf, pausedFrom;
    let cell = 0, ox = 0, oy = 0, cssW = 0, cssH = 0;

    const showOverlay = (title, text, btn) => {
      overlay.classList.remove('hidden');
      overlayTitle.textContent = title;
      overlayText.textContent = text;
      overlayBtn.textContent = btn;
    };

    const hideOverlay = () => overlay.classList.add('hidden');

    const spawnFood = () => {
      const free = [];
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
        }
      }
      food = free[Math.floor(Math.random() * free.length)] || { x: 0, y: 0 };
    };

    const reset = () => {
      snake = [
        { x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }, { x: 5, y: 9 },
      ];
      dir = { x: 1, y: 0 };
      nextDir = { ...dir };
      score = 0;
      tickMs = 118;
      acc = 0;
      last = 0;
      state = 'ready';
      pausedFrom = null;
      scoreEl.textContent = '0';
      bestEl.textContent = String(best);
      spawnFood();
      showOverlay('MintSnake', 'Arrow keys or WASD to move. Eat the mint berries, avoid the walls and yourself.', 'Start game');
      pauseBtn.innerHTML = '';
      pauseBtn.append(iconEl('pause', 12), 'Pause');
      draw();
    };

    const start = () => {
      if (state === 'running') return;
      if (state === 'over' || state === 'ready') reset();
      state = 'running';
      last = performance.now();
      acc = 0;
      hideOverlay();
      pauseBtn.innerHTML = '';
      pauseBtn.append(iconEl('pause', 12), 'Pause');
      canvas.focus({ preventScroll: true });
    };

    const pause = () => {
      if (state !== 'running') return;
      state = 'paused';
      showOverlay('Paused', 'Take a breath. The mint will wait.', 'Resume');
      pauseBtn.innerHTML = '';
      pauseBtn.append(iconEl('play', 12), 'Resume');
    };

    const resume = () => {
      if (state !== 'paused') return;
      state = 'running';
      last = performance.now();
      hideOverlay();
      pauseBtn.innerHTML = '';
      pauseBtn.append(iconEl('pause', 12), 'Pause');
      canvas.focus({ preventScroll: true });
    };

    const gameOver = () => {
      state = 'over';
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        os.settings.update('snakeBest', best);
        os.notify({ title: 'New high score!', message: `${best} points in MintSnake.`, icon: 'gamepad' });
      }
      showOverlay('Game over', `Score ${score} · Best ${best}. The berries were delicious.`, 'Play again');
      pauseBtn.innerHTML = '';
      pauseBtn.append(iconEl('pause', 12), 'Pause');
    };

    const step = () => {
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) { gameOver(); return; }
      const eating = food.x === head.x && food.y === head.y;
      const hit = snake.some((s, i) => s.x === head.x && s.y === head.y && (eating || i < snake.length - 1));
      if (hit) { gameOver(); return; }
      snake.unshift(head);
      if (eating) {
        score += 10;
        scoreEl.textContent = String(score);
        tickMs = Math.max(64, 118 - score * 0.55);
        spawnFood();
      } else {
        snake.pop();
      }
    };

    const roundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else {
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      }
    };

    function draw() {
      if (!cell || !cssW) return;
      ctx.clearRect(0, 0, cssW, cssH);

      // subtle grid
      ctx.fillStyle = 'rgba(255,255,255,.055)';
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          ctx.beginPath();
          ctx.arc(ox + x * cell + cell / 2, oy + y * cell + cell / 2, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // food
      const fx = ox + food.x * cell + cell / 2;
      const fy = oy + food.y * cell + cell / 2;
      const fr = cell * 0.3;
      const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr * 2.4);
      glow.addColorStop(0, 'rgba(251,113,133,.35)');
      glow.addColorStop(1, 'rgba(251,113,133,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, fy, fr * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath();
      ctx.ellipse(fx + fr * 0.55, fy - fr * 0.75, fr * 0.55, fr * 0.26, -0.7, 0, Math.PI * 2);
      ctx.fill();

      // snake
      for (let i = snake.length - 1; i >= 0; i--) {
        const s = snake[i];
        const pad = cell * 0.1;
        const x = ox + s.x * cell + pad;
        const y = oy + s.y * cell + pad;
        const size = cell - pad * 2;
        const t = i / Math.max(1, snake.length - 1);
        ctx.fillStyle = i === 0
          ? '#a7f3d0'
          : `rgba(52, 211, 153, ${0.92 - t * 0.38})`;
        roundRect(x, y, size, size, Math.min(7, cell * 0.28));
        ctx.fill();
        if (i === 0) {
          ctx.fillStyle = '#04291f';
          const eye = Math.max(1.3, cell * 0.075);
          const cx = x + size / 2;
          const cy = y + size / 2;
          const ex = dir.x * cell * 0.16;
          const ey = dir.y * cell * 0.16;
          const px = dir.x === 0 ? cell * 0.17 : 0;
          const py = dir.y === 0 ? cell * 0.17 : 0;
          ctx.beginPath(); ctx.arc(cx + ex + px, cy + ey + py, eye, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + ex - px, cy + ey - py, eye, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    const loop = (t) => {
      if (!win.el.isConnected) return;
      if (state === 'running') {
        if (!last) last = t;
        acc += t - last;
        last = t;
        while (acc >= tickMs && state === 'running') {
          acc -= tickMs;
          step();
        }
        draw();
      }
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cssW = Math.max(1, Math.floor(rect.width));
      cssH = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.floor(Math.min(cssW / COLS, cssH / ROWS));
      ox = Math.floor((cssW - cell * COLS) / 2);
      oy = Math.floor((cssH - cell * ROWS) / 2);
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const onKey = (e) => {
      if (!win.el.classList.contains('focused')) return;
      if (document.activeElement?.matches('input, textarea')) return;
      const k = e.key;
      const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (arrows.includes(k) || k === ' ') e.preventDefault();

      if (k === ' ') {
        if (state === 'running') pause();
        else if (state === 'paused') resume();
        else start();
        return;
      }
      if (k === 'r' || k === 'R') { reset(); start(); return; }
      const map = {
        ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 },
      };
      const d = map[k];
      if (!d) return;
      if (state === 'ready' || state === 'over') start();
      if (d.x === -dir.x && d.y === -dir.y) return;
      nextDir = d;
    };

    overlayBtn.addEventListener('click', () => {
      if (state === 'paused') resume();
      else start();
    });
    pauseBtn.addEventListener('click', () => {
      if (state === 'running') pause();
      else if (state === 'paused') resume();
      else start();
    });
    canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
    document.addEventListener('keydown', onKey);

    win.el.addEventListener('mintss-close', () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('keydown', onKey);
    });

    reset();
    resize();
    raf = requestAnimationFrame(loop);
  },
};
