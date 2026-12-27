/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · appm.mjs
   .appm — the MintSS application package format. A .appm file is
   a small JSON manifest. Installing one (double-click in Files,
   the MintAppm app, or `appm install <path>` in MintShell)
   registers it as a real app: it appears in Mint Store and on
   the desktop like any other app.

   Manifest:
   {
     "format": "mint-appm",
     "version": 1,
     "id": "hello-appm",
     "name": "Hello .appm",
     "icon": "sparkles",
     "color": "#38bdf8",
     "description": "A tiny .appm application",
     "kind": "note",            // note | launch | link
     "text": "Hello!"           // note payload
   }
   launch needs "target": "<app id>", link needs "url": "https://…"
   ═══════════════════════════════════════════════════════════════ */

import { APPS, APP_MAP } from './apps.mjs';
import { h, iconEl } from './ui.mjs';

export const APPM_FORMAT = 'mint-appm';
export const APPM_VERSION = 1;
export const APPM_KINDS = ['note', 'launch', 'link'];
export const APPZ_FORMAT = 'mint-appz';

export function appmIdFromName(name) {
  const slug = String(name || '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'my-appm';
}

function cleanManifest(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid .appm: expected a JSON object');
  }
  if (data.format !== APPM_FORMAT && data.format !== APPZ_FORMAT) {
    throw new Error(`Not a .appm/.appz file (format must be "${APPM_FORMAT}" or "${APPZ_FORMAT}")`);
  }
  if (data.version !== APPM_VERSION) {
    throw new Error(`Unsupported .appm version: ${data.version}`);
  }
  const id = String(data.id || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    throw new Error('Invalid .appm id (use letters, numbers and -)');
  }
  const name = String(data.name || '').trim();
  if (!name) throw new Error('.appm needs a name');
  const kind = String(data.kind || 'note').trim();
  if (!APPM_KINDS.includes(kind)) {
    throw new Error(`Unknown .appm kind "${kind}" (use note, launch or link)`);
  }
  const manifest = {
    format: data.format === APPZ_FORMAT ? APPZ_FORMAT : APPM_FORMAT,
    version: APPM_VERSION,
    id,
    name,
    icon: typeof data.icon === 'string' && data.icon.trim() ? data.icon.trim() : 'sparkles',
    color: typeof data.color === 'string' && data.color.trim() ? data.color.trim() : '#38bdf8',
    description: typeof data.description === 'string' && data.description.trim()
      ? data.description.trim()
      : 'MintSS .appm application',
    kind,
  };
  if (kind === 'note') {
    manifest.text = typeof data.text === 'string' ? data.text : '';
  } else if (kind === 'launch') {
    manifest.target = String(data.target || '').trim().toLowerCase();
    if (!manifest.target) throw new Error('.appm launch needs a target app id');
    if (manifest.target === id) throw new Error('.appm launch cannot target itself');
  } else if (kind === 'link') {
    manifest.url = String(data.url || '').trim();
    if (!/^https?:\/\//i.test(manifest.url)) {
      throw new Error('.appm link needs an http(s) url');
    }
  }
  return manifest;
}

export function parseAppm(text) {
  let data;
  try {
    data = JSON.parse(String(text));
  } catch (e) {
    throw new Error('Invalid .appm JSON: ' + e.message);
  }
  return cleanManifest(data);
}

export function encodeAppm(manifest) {
  return JSON.stringify(cleanManifest(manifest), null, 2) + '\n';
}

export class MintAppm {
  constructor(storage, fs) {
    this.storage = storage;
    this.fs = fs;
  }

  encode(manifest) {
    return encodeAppm(manifest);
  }

  idFromName(name) {
    return appmIdFromName(name);
  }

  installedManifests() {
    const raw = this.storage ? this.storage.get('appms.installed') : null;
    return Array.isArray(raw) ? raw : [];
  }

  list() {
    return this.installedManifests();
  }

  makeApp(manifest) {
    const self = this;
    const m = manifest;
    return {
      id: m.id,
      name: m.name,
      icon: m.icon,
      color: m.color,
      description: m.description,
      singleton: true,
      width: 540,
      height: 420,
      minWidth: 340,
      minHeight: 260,
      _appm: true,
      mount(win, os) {
        self.renderManifest(m, win, os);
      },
    };
  }

  renderManifest(m, win, os) {
    let body;
    if (m.kind === 'launch') {
      const target = APP_MAP[m.target];
      body = h('div', { class: 'appm-body' },
        h('div', { class: 'muted' }, `Launches ${target ? target.name : m.target} (${m.target})`),
        h('button', {
          class: 'btn primary', type: 'button',
          onclick: () => os.openApp(m.target),
        }, iconEl('play', 13), 'Launch'));
    } else if (m.kind === 'link') {
      body = h('div', { class: 'appm-body' },
        h('div', { class: 'appm-url' }, m.url),
        h('button', {
          class: 'btn primary', type: 'button',
          onclick: () => window.open(m.url, '_blank', 'noopener'),
        }, iconEl('external', 13), 'Open in new tab'));
    } else {
      body = h('div', { class: 'appm-text' }, m.text || '(empty .appm note)');
    }
    const root = h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl(m.icon || 'sparkles', 13), m.name),
        h('span', { class: 'pill' }, `.appm · ${m.kind}`),
        h('span', { class: 'grow' }),
        h('span', { class: 'muted' }, `${m.id}.appm`)
      ),
      h('div', { class: 'mw-hero' },
        h('span', { style: `--app-color:${m.color}` }, iconEl(m.icon || 'sparkles', 28)),
        h('div', {}, h('h2', {}, m.name), h('p', { class: 'muted' }, m.description))),
      body,
      h('div', { class: 'appm-foot muted' }, `Running from .appm package • ${m.id}`)
    );
    win.body.append(root);
  }

  install(input) {
    const m = typeof input === 'string' ? parseAppm(input) : cleanManifest(input);
    const existing = APP_MAP[m.id];
    if (existing && !existing._appm) {
      throw new Error(`An app with id "${m.id}" already exists`);
    }
    if (m.kind === 'launch' && !APP_MAP[m.target]) {
      throw new Error(`.appm target app not found: ${m.target}`);
    }
    const manifests = this.installedManifests().filter((x) => x.id !== m.id);
    manifests.push(m);
    this.storage.set('appms.installed', manifests);
    const idx = APPS.findIndex((a) => a.id === m.id);
    if (idx >= 0) APPS.splice(idx, 1);
    const app = this.makeApp(m);
    APPS.push(app);
    APP_MAP[m.id] = app;
    return m;
  }

  installFromFile(path) {
    const text = this.fs.read(path);
    return this.install(text);
  }

  /* Built-in apps (registered in apps.mjs without _appm/optional)
     can never be uninstalled — only .appm apps can. */
  isBuiltinApp(id) {
    const app = APP_MAP[String(id || '').toLowerCase()];
    return !!app && !app._appm && !app.optional;
  }

  canUninstall(id) {
    const key = String(id || '').toLowerCase();
    return !this.isBuiltinApp(key)
      && this.installedManifests().some((m) => m.id === key);
  }

  uninstall(id) {
    const key = String(id || '').toLowerCase();
    if (this.isBuiltinApp(key)) return false;
    const manifests = this.installedManifests();
    if (!manifests.some((x) => x.id === key)) return false;
    this.storage.set('appms.installed', manifests.filter((x) => x.id !== key));
    const idx = APPS.findIndex((a) => a.id === key);
    if (idx >= 0 && APPS[idx]._appm) APPS.splice(idx, 1);
    if (APP_MAP[key] && APP_MAP[key]._appm) delete APP_MAP[key];
    return true;
  }

  loadInstalled() {
    const errors = [];
    let count = 0;
    for (const m of this.installedManifests()) {
      try {
        this.install(m);
        count++;
      } catch (e) {
        errors.push(`${m && m.id}: ${e.message}`);
      }
    }
    return { count, errors };
  }
}
