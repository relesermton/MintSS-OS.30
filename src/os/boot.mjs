/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · boot.mjs
   The splash sequence, then hand off to the kernel
   ═══════════════════════════════════════════════════════════════ */

import { MintOS } from './kernel.mjs';

const boot = document.getElementById('boot-screen');
const bar = document.getElementById('boot-bar');
const status = document.getElementById('boot-status');
const progress = document.getElementById('boot-progress');
const log = document.getElementById('boot-log');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const STEPS = [
  { pct: 8, status: 'Waking up the kernel…', log: 'MintSS kernel 3.0.0-mint' },
  { pct: 18, status: 'MintBM: loading boot entry…', log: 'MintBM boot-loader · entry mintss' },
  { pct: 30, status: 'MintBootX64: entering long mode…', log: 'MintBootX64 · x86_64 stage2 · web bridge' },
  { pct: 42, status: 'Mounting MintFS on /…', log: 'Mounted virtual disk at /' },
  { pct: 54, status: 'Starting MintWM…', log: 'Window manager ready' },
  { pct: 65, status: 'Loading MintShell…', log: 'Built-in apps loaded' },
  { pct: 76, status: 'Reading your settings…', log: 'Restored user preferences' },
  { pct: 87, status: 'Painting the desktop…', log: 'Wallpaper compositor online' },
  { pct: 92, status: 'Waking the renderer…', log: 'MintGL 4.5 · WebGL + WebRTC' },
  { pct: 96, status: 'Almost minty…', log: 'Starting desktop services' },
];

let os = null;
try {
  os = new MintOS();
  window.mintss = os;
} catch (err) {
  console.error(err);
  status.textContent = `Could not start MintSS: ${err.message}`;
  status.style.color = '#fda4af';
}

let step = 0;
let finished = false;
let timer = null;

function addLog(text) {
  const line = document.createElement('div');
  const tag = document.createElement('b');
  tag.textContent = '[  OK  ]';
  line.append(tag, ` ${text}`);
  log.append(line);
}

function finish(skipped = false) {
  if (finished || !os) return;
  finished = true;
  clearInterval(timer);
  bar.style.width = '100%';
  progress.setAttribute('aria-valuenow', '100');
  status.textContent = 'Welcome.';
  if (os?.bootManager) {
    const plan = os.bootManager.plan();
    const stage = os.bootX64.handoffTo('MintKernel');
    os.bootManager.markBooted();
    addLog(`${plan.loader} → ${plan.entry.name}`);
    addLog(`${stage.name} → ${stage.kernel} · ${stage.mode}`);
  }
  if (os?.init) addLog(`${os.init.running().length} MintInit services online`);
  setTimeout(() => {
    boot.classList.add('leaving');
    let dosDefault = false;
    try { dosDefault = !!os.storage?.get('mintbios.settings', {})?.dosDefault; } catch { /* no BIOS settings */ }
    if (dosDefault) {
      boot.classList.add('hidden');
      boot.classList.remove('leaving');
      os.enterDos();
      return;
    }
    os.showLock();
    setTimeout(() => {
      boot.classList.add('hidden');
      boot.classList.remove('leaving');
    }, 650);
  }, skipped ? 0 : 300);
}

/* F1 toggles MS-DOS mode (at boot, on the lock screen, or on the desktop). */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'F1' || !os) return;
  if (os.dosMode) {
    e.preventDefault();
    os.exitDos();
    return;
  }
  const bootVisible = boot && !boot.classList.contains('hidden');
  const lockVisible = os.lockScreen && !os.lockScreen.classList.contains('hidden');
  const desktopVisible = os.desktop && !os.desktop.classList.contains('hidden');
  if (!bootVisible && !lockVisible && !desktopVisible) return;
  e.preventDefault();
  if (timer) clearInterval(timer);
  finished = true;
  boot.classList.add('hidden');
  boot.classList.remove('leaving');
  os.enterDos();
});

/* Press 1 during the splash for the boot menu, 2 for the MintBIOS
   setup utility. The boot sequence pauses; leaving either resumes it. */
function pauseBoot() {
  if (timer) { clearInterval(timer); timer = null; }
  boot.classList.add('hidden');
  boot.classList.remove('leaving');
}

function resumeBoot() {
  boot.classList.remove('hidden');
  startTimer();
}

document.addEventListener('keydown', (e) => {
  if (!os || finished || !boot || boot.classList.contains('hidden')) return;
  if (os.bios?.isOpen?.() || os.bootMenu?.isOpen?.()) return;
  if (e.key === '2') {
    e.preventDefault();
    pauseBoot();
    os.bios.open(os, { onExit: resumeBoot });
  } else if (e.key === '1') {
    e.preventDefault();
    pauseBoot();
    os.bootMenu.open(os, { onResumeBoot: resumeBoot });
  }
});

function bootTick() {
  if (step >= STEPS.length) { finish(); return; }
  const s = STEPS[step++];
  bar.style.width = `${s.pct}%`;
  progress.setAttribute('aria-valuenow', String(s.pct));
  status.textContent = s.status;
  addLog(s.log);
}

function startTimer() {
  if (timer || finished || !os) return;
  let intervalMs = reduced ? 80 : 235;
  try {
    if (os.storage?.get('mintbios.settings', {})?.splashSkip) intervalMs = 24;
  } catch { /* keep default pace */ }
  timer = setInterval(bootTick, intervalMs);
}

if (os) {
  boot.addEventListener('click', () => finish(true), { once: true });
  startTimer();
}

/* Offline support after the first visit (network-first, so no stale files). */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('[MintSS] Service worker could not start:', err);
    });
  }, { once: true });
}
