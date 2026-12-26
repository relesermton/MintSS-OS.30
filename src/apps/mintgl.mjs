/* MintSS OS 3.0 · MintGL Lab
   WebGL shader rendering + a WebRTC loopback preview of the canvas. */

import { h, iconEl } from '../os/ui.mjs';

const VERT = `attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 u_res;
uniform float u_time;

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_res) / min(u_res.x, u_res.y);
  float t = u_time * 0.22;
  float d = length(uv);
  float a = atan(uv.y, uv.x);
  float wave = sin(uv.x * 2.4 + t * 1.7) * cos(uv.y * 2.0 - t * 1.2);
  wave += 0.6 * sin(length(uv * vec2(2.0, 3.0)) - t * 2.4);
  float glow = smoothstep(1.5, 0.05, d + wave * 0.22);
  vec3 deep = vec3(0.012, 0.055, 0.043);
  vec3 mint = vec3(0.20, 0.85, 0.62);
  vec3 teal = vec3(0.04, 0.45, 0.40);
  vec3 col = mix(deep, teal, glow);
  col += mint * pow(max(0.0, 1.0 - d * 0.85), 2.0) * 0.35;
  float ring = smoothstep(0.06, 0.0, abs(d - 0.55 - 0.06 * sin(a * 5.0 + t * 3.0)));
  col += mint * ring * 0.35;
  col += vec3(0.4, 0.95, 0.75) * pow(max(0.0, 0.5 + 0.5 * sin(a * 4.0 + t * 2.0)), 8.0) * 0.10;
  col = pow(col, vec3(0.92));
  gl_FragColor = vec4(col, 1.0);
}`;

export default {
  id: 'mintgl',
  name: 'MintGL Lab',
  icon: 'cube',
  color: '#22d3ee',
  description: 'WebGL shader playground with a WebRTC loopback',
  optional: true,
  width: 880,
  height: 610,
  minWidth: 520,
  minHeight: 380,

  mount(win, os) {
    const canvas = h('canvas', { class: 'mgl-canvas', 'aria-label': 'MintGL shader canvas' });
    const video = h('video', { class: 'mgl-video', autoplay: true, playsinline: true, muted: true, 'aria-label': 'WebRTC canvas preview' });
    const logEl = h('div', { class: 'mgl-log', role: 'log', 'aria-live': 'polite' });
    const fpsPill = h('span', { class: 'pill accent' }, '– fps');
    const resPill = h('span', { class: 'pill' }, '– × –');
    const rtcPill = h('span', { class: 'pill' }, 'WebRTC idle');
    const gpuValue = h('span', { class: 'mgl-value' }, os.mintgl.info?.renderer || 'unknown');
    const vendorValue = h('span', { class: 'mgl-value' }, os.mintgl.info?.vendor || 'unknown');
    const contextValue = h('span', { class: 'mgl-value' }, '–');
    const rtcValue = h('span', { class: 'mgl-value' }, os.mintgl.webrtc ? 'available' : 'unavailable');

    const log = (text, cls = '') => {
      const line = h('div', { class: `mgl-log-line ${cls}`.trim() });
      line.textContent = text;
      logEl.append(line);
      logEl.scrollTop = logEl.scrollHeight;
    };

    let gl = null;
    let program = null;
    let uTime = null;
    let uRes = null;
    let raf = 0;
    let running = true;
    let lastT = 0;
    let frames = 0;
    let fpsAt = 0;
    let fps = 0;
    let stream = null;
    let peers = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
      resPill.textContent = `${canvas.width} × ${canvas.height}`;
    };

    const draw = (time = 0) => {
      if (!gl || !program) return;
      gl.uniform1f(uTime, time / 1000);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const frame = (t) => {
      if (!win.el.isConnected) return;
      if (running) {
        if (!lastT) lastT = t;
        draw(t);
        frames++;
        if (t - fpsAt > 500) {
          fps = Math.round((frames * 1000) / (t - fpsAt));
          fpsPill.textContent = `${fps} fps`;
          frames = 0;
          fpsAt = t;
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const initGL = () => {
      try {
        gl = os.mintgl.createContext(canvas, {
          alpha: false, antialias: true, depth: false, stencil: false,
          preserveDrawingBuffer: true, powerPreference: 'high-performance',
        });
        program = os.mintgl.createProgram(gl, VERT, FRAG);
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const pos = gl.getAttribLocation(program, 'a_pos');
        gl.enableVertexAttribArray(pos);
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
        uTime = gl.getUniformLocation(program, 'u_time');
        uRes = gl.getUniformLocation(program, 'u_res');
        os.mintgl.enableBlend(gl);
        os.mintgl.clear(gl, 0.01, 0.04, 0.03, 1);
        contextValue.textContent = gl.getParameter(gl.VERSION);
        log(`MintGL ${os.mintgl.version} online · ${gl.getParameter(gl.VERSION)}`, 'ok');
        log(`WebRTC ${os.mintgl.webrtc ? 'available' : 'unavailable'} · canvas capture ${os.mintgl.capabilities().canvasCapture ? 'ready' : 'missing'}`, 'dim');
        resize();
        draw(0);
        raf = requestAnimationFrame(frame);
      } catch (err) {
        log(err.message, 'err');
        canvas.classList.add('mgl-failed');
      }
    };

    const stopStream = () => {
      for (const peer of peers) { try { peer.close(); } catch { /* ignore */ } }
      peers = [];
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
      video.srcObject = null;
      rtcPill.textContent = 'WebRTC idle';
      streamBtn.replaceChildren(iconEl('wifi', 13), 'Start WebRTC');
    };

    const startStream = async () => {
      if (peers.length) { stopStream(); return; }
      if (!os.mintgl.webrtc || !os.mintgl.capabilities().canvasCapture) {
        log('WebRTC or canvas capture is not available in this browser.', 'err');
        return;
      }
      try {
        rtcPill.textContent = 'WebRTC connecting…';
        stream = canvas.captureStream(30);
        const offerer = new RTCPeerConnection();
        const answerer = new RTCPeerConnection();
        peers = [offerer, answerer];
        offerer.onicecandidate = (e) => { if (e.candidate) answerer.addIceCandidate(e.candidate).catch(() => {}); };
        answerer.onicecandidate = (e) => { if (e.candidate) offerer.addIceCandidate(e.candidate).catch(() => {}); };
        answerer.ontrack = (e) => {
          video.srcObject = e.streams[0];
          video.play().catch(() => {});
          rtcPill.textContent = 'WebRTC streaming';
          log('WebRTC loopback is receiving the WebGL canvas.', 'ok');
        };
        offerer.onconnectionstatechange = () => {
          if (['connected', 'completed'].includes(offerer.connectionState)) rtcPill.textContent = 'WebRTC connected';
          else if (['failed', 'disconnected', 'closed'].includes(offerer.connectionState)) rtcPill.textContent = `WebRTC ${offerer.connectionState}`;
        };
        for (const track of stream.getTracks()) offerer.addTrack(track, stream);
        const offer = await offerer.createOffer();
        await offerer.setLocalDescription(offer);
        await answerer.setRemoteDescription(offer);
        const answer = await answerer.createAnswer();
        await answerer.setLocalDescription(answer);
        await offerer.setRemoteDescription(answer);
        streamBtn.replaceChildren(iconEl('pause', 13), 'Stop WebRTC');
        log('WebRTC offer/answer exchanged over a local loopback.', 'dim');
      } catch (err) {
        log(`WebRTC: ${err.message}`, 'err');
        stopStream();
      }
    };

    const streamBtn = h('button', { class: 'btn', type: 'button' }, iconEl('wifi', 13), 'Start WebRTC');
    streamBtn.addEventListener('click', startStream);
    const pauseBtn = h('button', { class: 'btn', type: 'button' }, iconEl('pause', 13), 'Pause');
    pauseBtn.addEventListener('click', () => {
      running = !running;
      if (running) { lastT = 0; pauseBtn.replaceChildren(iconEl('pause', 13), 'Pause'); }
      else { pauseBtn.replaceChildren(iconEl('play', 13), 'Resume'); }
    });
    const snapBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Export a PNG', 'aria-label': 'Export a PNG' }, iconEl('download', 15));
    snapBtn.addEventListener('click', () => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = h('a', { href: url, download: `mintgl-${Date.now()}.png` });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        log('Exported the current frame as a PNG.', 'dim');
      }, 'image/png');
    });

    const root = h('div', { class: 'app mintgl-app' },
      h('div', { class: 'app-toolbar' },
        pauseBtn,
        streamBtn,
        snapBtn,
        h('span', { class: 'toolbar-sep' }),
        fpsPill,
        resPill,
        h('span', { class: 'grow' }),
        rtcPill
      ),
      h('div', { class: 'mgl-body' },
        h('div', { class: 'mgl-stage' }, canvas,
          h('div', { class: 'mgl-badge' }, iconEl('cube', 12), 'MintGL 4.5 · WebGL')
        ),
        h('aside', { class: 'mgl-side' },
          h('div', { class: 'mgl-card' },
            h('div', { class: 'mgl-card-title' }, 'Renderer'),
            h('div', { class: 'mgl-row' }, h('span', {}, 'MintGL'), h('span', { class: 'mgl-value' }, '4.5')),
            h('div', { class: 'mgl-row' }, h('span', {}, 'Context'), contextValue),
            h('div', { class: 'mgl-row' }, h('span', {}, 'Vendor'), vendorValue),
            h('div', { class: 'mgl-row' }, h('span', {}, 'GPU'), gpuValue),
            h('div', { class: 'mgl-row' }, h('span', {}, 'WebRTC'), rtcValue)
          ),
          h('div', { class: 'mgl-card' },
            h('div', { class: 'mgl-card-title' }, 'WebRTC loopback'),
            h('div', { class: 'mgl-video-wrap' }, video,
              h('span', { class: 'mgl-video-empty' }, 'Start WebRTC to preview the stream')
            ),
            h('p', { class: 'mgl-note' }, 'The WebGL canvas is captured with captureStream(), negotiated peer-to-peer, and played back in the video element. No server is involved.')
          ),
          h('div', { class: 'mgl-card mgl-card-grow' },
            h('div', { class: 'mgl-card-title' }, 'Log'),
            logEl
          )
        )
      ),
      h('div', { class: 'app-statusbar' },
        h('span', {}, 'MintGL 4.5'),
        h('span', {}, 'WebGL + WebRTC'),
        h('span', { class: 'grow' }),
        h('span', {}, 'Renderer inspired by LWJGLT Render.java')
      )
    );
    win.body.append(root);

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas.parentElement);
    win.el.addEventListener('mintss-close', () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      stopStream();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    });

    requestAnimationFrame(() => { resize(); initGL(); });
  },
};
