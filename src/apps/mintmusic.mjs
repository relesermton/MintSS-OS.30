/* MintSS OS 3.0 · MintMusic — synthesized chiptunes + your MintFS audio files */

import { h, iconEl } from '../os/ui.mjs';
import { mediaKind } from '../os/media.mjs';

const KEY = 'mintmusic.state';

// Built-in tracks: [noteName, beats] melodies over a bass line.
// noteName like 'C4', 'F#3', 'R' = rest. Tempo in BPM.
function parseNote(n) {
  if (n === 'R') return 0;
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  if (!m) return 0;
  const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
  const midi = semis + (Number(m[3]) + 1) * 12;
  return 440 * 2 ** ((midi - 69) / 12);
}

const TRACKS = [
  {
    title: 'Minty Morning', artist: 'MintSS Synth Ensemble', bpm: 112,
    melody: [['C5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['A5', 2], ['G5', 1], ['E5', 1], ['D5', 1], ['E5', 2], ['R', 1], ['C5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 2], ['E5', 2]],
    bass: [['C3', 2], ['A2', 2], ['F2', 2], ['G2', 2], ['C3', 2], ['A2', 2], ['F2', 2], ['G2', 2]],
  },
  {
    title: 'Terminal Rain', artist: 'Kernel Panic Duo', bpm: 92,
    melody: [['A4', 1], ['C5', 1], ['E5', 1], ['C5', 1], ['B4', 2], ['D5', 1], ['C5', 1], ['A4', 1], ['G4', 2], ['R', 1], ['A4', 1], ['C5', 1], ['E5', 2], ['D5', 1], ['B4', 1], ['A4', 2]],
    bass: [['A2', 4], ['F2', 4], ['C3', 4], ['G2', 4]],
  },
  {
    title: 'Pixel Picnic', artist: 'The Window Managers', bpm: 128,
    melody: [['G4', .5], ['C5', .5], ['E5', .5], ['G5', .5], ['E5', 1], ['D5', .5], ['C5', .5], ['D5', 1], ['E5', 1], ['F5', .5], ['E5', .5], ['D5', .5], ['C5', .5], ['D5', 1], ['C5', 2]],
    bass: [['C3', 1], ['G2', 1], ['A2', 1], ['G2', 1], ['F2', 1], ['G2', 1], ['C3', 2]],
  },
];

const fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

export default {
  id: 'mintmusic',
  name: 'MintMusic',
  icon: 'music',
  color: '#a78bfa',
  description: 'Chiptune player and your audio files',
  singleton: true,
  width: 600, height: 540, minWidth: 420, minHeight: 380,

  mount(win, os) {
    let state = { volume: 0.7, favorites: [], lastTrack: null };
    try { Object.assign(state, os.storage.get(KEY, {}) || {}); } catch { /* defaults */ }
    const persist = () => { try { os.storage.set(KEY, state); } catch { /* ignore */ } };

    let files = [];
    try { files = os.media.listMedia().filter((p) => mediaKind(p) === 'audio'); } catch { files = []; }
    const playlist = [
      ...TRACKS.map((t, i) => ({ kind: 'synth', index: i, title: t.title, artist: t.artist, id: `synth-${i}` })),
      ...files.map((p) => ({ kind: 'file', path: p, title: p.split('/').pop(), artist: p, id: `file-${p}` })),
    ];

    const listEl = h('div', { class: 'mmus-list' });
    const nowTitle = h('div', { class: 'mmus-nowtitle' }, 'Nothing playing');
    const nowArtist = h('div', { class: 'mmus-nowartist muted' }, 'Pick a track');
    const progress = h('input', { class: 'mmus-progress', type: 'range', min: '0', max: '100', value: '0' });
    const timeEl = h('span', { class: 'muted mmus-time' }, '0:00 / 0:00');
    const playBtn = h('button', { class: 'btn primary mmus-playbtn', type: 'button', 'aria-label': 'Play or pause' }, iconEl('play', 16));
    const volume = h('input', { class: 'mmus-volume', type: 'range', min: '0', max: '100', value: String(Math.round((state.volume ?? 0.7) * 100)) });
    const canvas = h('canvas', { class: 'mmus-viz' });
    const audioEl = h('audio', { class: 'hidden', preload: 'metadata' });

    let ctx = null, analyser = null, gainNode = null, mediaSrc = null;
    let current = null, playing = false, synthNodes = [], synthStartedAt = 0, synthDuration = 0, rafId = null, tickTimer = null, fileUrl = null;

    function ensureCtx() {
      if (ctx) return;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      gainNode = ctx.createGain();
      gainNode.gain.value = state.volume ?? 0.7;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      gainNode.connect(analyser);
      analyser.connect(ctx.destination);
    }

    function stopSynth() {
      for (const n of synthNodes) { try { n.stop(); } catch { /* already stopped */ } }
      synthNodes = [];
    }

    function drawViz() {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 300, hgt = canvas.clientHeight || 64;
      if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = hgt * dpr; }
      const g = canvas.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, hgt);
      if (!analyser) return;
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      const bars = 36;
      for (let i = 0; i < bars; i++) {
        const v = data[Math.floor((i / bars) * data.length * 0.7)] / 255;
        const bh = Math.max(2, v * hgt);
        g.fillStyle = '#a78bfa';
        g.fillRect(i * (w / bars) + 1, hgt - bh, (w / bars) - 2, bh);
      }
    }

    function loopTick() {
      drawViz();
      if (current?.kind === 'synth' && ctx) {
        const elapsed = ctx.currentTime - synthStartedAt;
        progress.value = synthDuration ? String(Math.min(100, (elapsed / synthDuration) * 100)) : '0';
        timeEl.textContent = `${fmtTime(elapsed)} / ${fmtTime(synthDuration)}`;
        if (elapsed >= synthDuration) { next(); return; }
      }
      rafId = requestAnimationFrame(loopTick);
    }

    function playSynth(trackIdx) {
      ensureCtx();
      ctx.resume();
      stopSynth();
      const t = TRACKS[trackIdx];
      const beat = 60 / t.bpm;
      let when = ctx.currentTime + 0.06;
      synthStartedAt = when;
      const schedule = (seq, type, vol, baseWhen) => {
        let at = baseWhen;
        for (const [note, beats] of seq) {
          const freq = parseNote(note);
          const dur = beats * beat;
          if (freq > 0) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            g.gain.setValueAtTime(0, at);
            g.gain.linearRampToValueAtTime(vol, at + 0.015);
            g.gain.exponentialRampToValueAtTime(0.001, at + Math.max(0.05, dur - 0.02));
            osc.connect(g); g.connect(gainNode);
            osc.start(at); osc.stop(at + dur);
            synthNodes.push(osc);
          }
          at += dur;
        }
        return at;
      };
      const melEnd = schedule(t.melody, 'square', 0.16, when);
      schedule(t.bass, 'triangle', 0.28, when);
      synthDuration = melEnd - when;
    }

    function playFile(path) {
      ensureCtx();
      ctx.resume();
      stopSynth();
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      const bytes = os.fileApi.fileBytes(path);
      fileUrl = URL.createObjectURL(new Blob([bytes]));
      if (!mediaSrc) {
        try {
          mediaSrc = ctx.createMediaElementSource(audioEl);
          mediaSrc.connect(gainNode);
        } catch { /* already connected */ }
      }
      audioEl.src = fileUrl;
      audioEl.play().catch((e) => os.notify({ title: 'Could not play', message: e.message, icon: 'alert' }));
    }

    function renderList() {
      listEl.replaceChildren();
      if (!playlist.length) { listEl.append(h('p', { class: 'muted' }, 'No tracks yet.')); return; }
      playlist.forEach((tr, i) => {
        const isFav = state.favorites.includes(tr.id);
        const row = h('div', { class: 'mmus-row' + (current === tr ? ' active' : '') },
          h('button', {
            class: 'mmus-rowmain', type: 'button',
            onclick: () => playTrack(i),
          },
            iconEl(current === tr && playing ? 'pause' : 'music', 13),
            h('span', { class: 'mmus-rowtitle' }, tr.title),
            h('span', { class: 'muted mmus-rowartist' }, tr.artist)),
          h('button', {
            class: 'icon-btn', type: 'button', title: isFav ? 'Unfavorite' : 'Favorite', 'aria-label': 'Toggle favorite',
            onclick: () => {
              state.favorites = isFav ? state.favorites.filter((x) => x !== tr.id) : [...state.favorites, tr.id];
              persist(); renderList();
            },
          }, iconEl('check', isFav ? 14 : 0)),
        );
        if (isFav) row.querySelector('.icon-btn').classList.add('mmus-fav');
        listEl.append(row);
      });
    }

    function playTrack(i) {
      const tr = playlist[i];
      if (!tr) return;
      if (current === tr && (tr.kind === 'synth' ? ctx?.state === 'running' : !audioEl.paused)) {
        pause();
        return;
      }
      current = tr;
      state.lastTrack = tr.id;
      persist();
      nowTitle.textContent = tr.title;
      nowArtist.textContent = tr.artist;
      if (tr.kind === 'synth') {
        audioEl.pause();
        playSynth(tr.index);
        playing = true;
      } else {
        stopSynth();
        playFile(tr.path);
        playing = true;
      }
      playBtn.replaceChildren(iconEl('pause', 16));
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loopTick);
      renderList();
    }

    function pause() {
      if (current?.kind === 'synth') { ctx?.suspend(); }
      else audioEl.pause();
      playing = false;
      playBtn.replaceChildren(iconEl('play', 16));
      renderList();
    }

    function resume() {
      if (!current) { playTrack(0); return; }
      if (current.kind === 'synth') {
        if (ctx && ctx.state === 'suspended' && synthNodes.length) { ctx.resume(); playing = true; }
        else playSynth(current.index);
      } else {
        audioEl.play().catch(() => {});
        playing = true;
      }
      playBtn.replaceChildren(iconEl('pause', 16));
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loopTick);
      renderList();
    }

    function step(dir) {
      if (!playlist.length) return;
      const i = playlist.indexOf(current);
      const nextIdx = i < 0 ? 0 : (i + dir + playlist.length) % playlist.length;
      playTrack(nextIdx);
    }
    function next() { step(1); }

    playBtn.addEventListener('click', () => { playing ? pause() : resume(); });
    volume.addEventListener('input', () => {
      state.volume = Number(volume.value) / 100;
      persist();
      if (gainNode) gainNode.gain.value = state.volume;
    });
    progress.addEventListener('input', () => {
      if (current?.kind === 'file') audioEl.currentTime = (Number(progress.value) / 100) * (audioEl.duration || 0);
    });
    audioEl.addEventListener('timeupdate', () => {
      if (audioEl.duration) progress.value = String((audioEl.currentTime / audioEl.duration) * 100);
      timeEl.textContent = `${fmtTime(audioEl.currentTime)} / ${fmtTime(audioEl.duration)}`;
    });
    audioEl.addEventListener('ended', () => next());

    win.el.addEventListener('mintss-close', () => {
      cancelAnimationFrame(rafId);
      stopSynth();
      audioEl.pause();
      ctx?.close?.().catch(() => {});
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    });

    win.body.append(h('div', { class: 'app mmus-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('music', 13), 'MintMusic'),
        h('span', { class: 'grow' }),
        h('span', { class: 'muted' }, `${playlist.length} tracks`)),
      h('div', { class: 'mmus-now' },
        h('div', {}, nowTitle, nowArtist),
        canvas),
      h('div', { class: 'mmus-controls' },
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Previous', onclick: () => step(-1) }, iconEl('undo', 15)),
        playBtn,
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Next', onclick: () => step(1) }, iconEl('play', 15)),
        progress,
        timeEl,
        h('span', { class: 'mmus-vol' }, iconEl('volume', 14), volume)),
      listEl,
      audioEl,
    ));
    renderList();
    tickTimer = setInterval(() => { if (!rafId) drawViz(); }, 500);
    win.el.addEventListener('mintss-close', () => clearInterval(tickTimer));
    if (state.lastTrack) {
      const i = playlist.findIndex((t) => t.id === state.lastTrack);
      if (i >= 0) { current = playlist[i]; nowTitle.textContent = current.title; nowArtist.textContent = current.artist; renderList(); }
    }
  },
};
