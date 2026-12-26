/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintworker.mjs
   MintWorker: a small pool of real Web Workers for background
   tasks, with job tracking, timeouts and a benchmark helper.
   ═══════════════════════════════════════════════════════════════ */

export const WORKER_TASKS = ['fib', 'primes', 'hash', 'sleep', 'ping'];

const WORKER_SOURCE = `
const TASKS = {
  fib(n) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    let a = 0, b = 1;
    for (let i = 0; i < n; i++) { const t = a + b; a = b; b = t; }
    return a;
  },
  primes(limit) {
    limit = Math.max(2, Math.floor(Number(limit) || 2));
    let count = 0, last = 0;
    for (let i = 2; i <= limit; i++) {
      let prime = true;
      for (let j = 2; j * j <= i; j++) { if (i % j === 0) { prime = false; break; } }
      if (prime) { count++; last = i; }
    }
    return { count, last };
  },
  hash(text) {
    let h = 2166136261;
    const s = String(text);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, '0');
  },
  async sleep(ms) {
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(ms) || 0)));
    return Number(ms) || 0;
  },
  ping() { return 'pong'; }
};
self.onmessage = async (event) => {
  const { id, task, payload } = event.data || {};
  try {
    const fn = TASKS[task];
    if (!fn) throw new Error('unknown task: ' + task);
    const result = await fn(payload);
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
`;

export class MintWorker {
  constructor({ size = 2 } = {}) {
    this.size = size;
    this.workers = [];
    this.jobs = new Map();
    this.nextId = 1;
    this.completed = 0;
    this.failed = 0;
    this.startedAt = performance.now();
    this._url = null;
    this._rr = 0;
  }

  _ensure() {
    if (this.workers.length) return;
    if (typeof Worker === 'undefined') throw new Error('Web Workers are not available in this browser');
    this._url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
    for (let i = 0; i < this.size; i++) {
      const worker = new Worker(this._url);
      worker.onmessage = (event) => this._onMessage(event);
      worker.onerror = (event) => this._onError(event, worker);
      this.workers.push(worker);
    }
  }

  run(task, payload = null, { timeout = 15000 } = {}) {
    this._ensure();
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const worker = this.workers[this._rr++ % this.workers.length];
      const timer = setTimeout(() => {
        if (!this.jobs.has(id)) return;
        this.jobs.delete(id);
        this.failed++;
        reject(new Error(`MintWorker: “${task}” timed out`));
      }, timeout);
      this.jobs.set(id, { resolve, reject, timer, task, worker, startedAt: performance.now() });
      worker.postMessage({ id, task, payload });
    });
  }

  _onMessage(event) {
    const { id, ok, result, error } = event.data || {};
    const job = this.jobs.get(id);
    if (!job) return;
    clearTimeout(job.timer);
    this.jobs.delete(id);
    if (ok) { this.completed++; job.resolve(result); }
    else { this.failed++; job.reject(new Error(error || 'MintWorker task failed')); }
  }

  _onError(event, worker) {
    for (const [id, job] of [...this.jobs.entries()]) {
      if (job.worker !== worker) continue;
      clearTimeout(job.timer);
      this.jobs.delete(id);
      this.failed++;
      job.reject(new Error(event.message || 'MintWorker error'));
    }
  }

  stats() {
    return {
      workers: this.workers.length,
      size: this.size,
      pending: this.jobs.size,
      completed: this.completed,
      failed: this.failed,
      uptime: performance.now() - this.startedAt,
    };
  }

  async benchmark() {
    const started = performance.now();
    const fib = await this.run('fib', 35);
    const primes = await this.run('primes', 50000);
    const hash = await this.run('hash', 'MintSS 3.0');
    return { fib, primes, hash, ms: performance.now() - started };
  }

  terminate() {
    for (const job of this.jobs.values()) {
      clearTimeout(job.timer);
      job.reject(new Error('MintWorker terminated'));
    }
    this.jobs.clear();
    for (const worker of this.workers) worker.terminate();
    this.workers = [];
    if (this._url) { URL.revokeObjectURL(this._url); this._url = null; }
  }
}
