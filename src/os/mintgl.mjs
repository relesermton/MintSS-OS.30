/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintgl.mjs
   MintGL 4.5: the WebGL renderer, with WebRTC as its streaming
   companion. Small helpers inspired by the LWJGLT Render.java
   surface: clear, blend and texture binding.
   ═══════════════════════════════════════════════════════════════ */

export const MINTGL_VERSION = '4.5';

export class MintGL {
  constructor() {
    this.name = 'MintGL';
    this.version = MINTGL_VERSION;
    this.uses = ['WebGL', 'WebRTC'];
    this.supported = typeof WebGLRenderingContext !== 'undefined';
    this.webgl1 = false;
    this.webgl2 = false;
    this.webrtc = typeof RTCPeerConnection === 'function';
    this.info = null;
    this._probe();
  }

  _probe() {
    try {
      const canvas = document.createElement('canvas');
      const gl2 = canvas.getContext('webgl2');
      const gl = gl2 || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      this.webgl2 = !!gl2;
      this.webgl1 = !!gl;
      if (!gl) return;
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      this.info = {
        vendor: debug ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
        renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
        version: gl.getParameter(gl.VERSION),
        shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
        maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE),
        maxRenderbuffer: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
        antialias: !!gl.getContextAttributes()?.antialias,
      };
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch (err) {
      console.warn('[MintGL] Could not probe WebGL:', err);
    }
  }

  createContext(canvas, options = { alpha: true, antialias: true, premultipliedAlpha: true }) {
    if (!this.supported) throw new Error('WebGL is not available in this browser');
    const gl = canvas.getContext('webgl2', options) || canvas.getContext('webgl', options);
    if (!gl) throw new Error('MintGL could not create a WebGL context');
    return gl;
  }

  /* ── Render.java-style helpers ─────────────────────────── */
  clear(gl, r = 0.02, g = 0.09, b = 0.07, a = 1) {
    if (Array.isArray(r)) [r, g, b, a] = r;
    gl.clearColor(r, g, b, a);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  enableBlend(gl) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  disableBlend(gl) { gl.disable(gl.BLEND); }

  bindTexture(gl, texture, unit = 0) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  /* ── Shader helpers ───────────────────────────────────── */
  compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('MintGL: could not create shader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`MintGL shader error: ${log}`);
    }
    return shader;
  }

  createProgram(gl, vertexSource, fragmentSource) {
    const vs = this.compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!program) throw new Error('MintGL: could not create program');
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(`MintGL link error: ${log}`);
    }
    return program;
  }

  capabilities() {
    return {
      webgl: this.webgl1,
      webgl2: this.webgl2,
      webrtc: this.webrtc,
      dataChannel: typeof RTCDataChannel !== 'undefined',
      canvasCapture: typeof HTMLCanvasElement !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function',
      audioContext: !!(window.AudioContext || window.webkitAudioContext),
    };
  }

  status() {
    return {
      name: this.name,
      version: this.version,
      uses: [...this.uses],
      supported: this.supported && this.webgl1,
      webgl1: this.webgl1,
      webgl2: this.webgl2,
      webrtc: this.webrtc,
      info: this.info ? { ...this.info } : null,
      capabilities: this.capabilities(),
    };
  }
}
