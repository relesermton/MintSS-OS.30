/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · settings.mjs
   Persisted user preferences + appearance application
   ═══════════════════════════════════════════════════════════════ */

import { MintStorage } from './storage.mjs';

const COOKIE_PREFIX = 'mintss_';
function getCookie(name) {
  const key = COOKIE_PREFIX + name + '=';
  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const part of parts) {
    if (part.startsWith(key)) return decodeURIComponent(part.slice(key.length));
  }
  return null;
}
function setCookie(name, value, days = 3650) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = COOKIE_PREFIX + name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/; SameSite=Lax';
}
function deleteCookie(name) {
  document.cookie = COOKIE_PREFIX + name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
}

function supabaseConfig(storage) {
  const url = String(storage.get('supabase.url') || '').trim().replace(/\/$/, '');
  const key = String(storage.get('supabase.key') || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

export const ACCENTS = [
  { id: 'mint', name: 'Mint', color: '#34d399', strong: '#10b981' },
  { id: 'ocean', name: 'Ocean', color: '#38bdf8', strong: '#0ea5e9' },
  { id: 'grape', name: 'Grape', color: '#a78bfa', strong: '#8b5cf6' },
  { id: 'coral', name: 'Coral', color: '#fb7185', strong: '#f43f5e' },
  { id: 'amber', name: 'Amber', color: '#fbbf24', strong: '#f59e0b' },
  { id: 'lime', name: 'Lime', color: '#a3e635', strong: '#84cc16' },
];

export const WALLPAPERS = [
  {
    id: 'mint-dusk', name: 'Mint Dusk',
    preview: 'radial-gradient(80% 70% at 78% 12%, rgba(52,211,153,.5), transparent 58%), linear-gradient(150deg,#0a2019,#06140f 45%,#030b08)',
  },
  {
    id: 'aurora', name: 'Aurora',
    preview: 'radial-gradient(70% 60% at 20% 10%, rgba(167,139,250,.55), transparent 60%), radial-gradient(75% 65% at 85% 25%, rgba(52,211,153,.45), transparent 62%), linear-gradient(160deg,#0c1224,#08131a 50%,#050b10)',
  },
  {
    id: 'paper', name: 'Paper',
    preview: 'radial-gradient(60% 55% at 82% 10%, rgba(52,211,153,.4), transparent 64%), linear-gradient(150deg,#f4faf5,#e7f2ea 55%,#dcebe2)',
  },
  {
    id: 'grid', name: 'Grid',
    preview: 'linear-gradient(rgba(52,211,153,.12) 1px, transparent 1px) 0 0/18px 18px, linear-gradient(90deg, rgba(52,211,153,.12) 1px, transparent 1px) 0 0/18px 18px, radial-gradient(80% 70% at 50% 0%, rgba(52,211,153,.3), transparent 60%), linear-gradient(160deg,#06120e,#030a07 70%)',
  },
  {
    id: 'sunset', name: 'Sunset',
    preview: 'radial-gradient(75% 65% at 20% 12%, rgba(251,113,133,.5), transparent 62%), radial-gradient(65% 60% at 85% 20%, rgba(251,191,36,.4), transparent 60%), linear-gradient(155deg,#1f1020,#140d18 50%,#0a070d)',
  },
  {
    id: 'ocean', name: 'Ocean',
    preview: 'radial-gradient(80% 70% at 20% 0%, rgba(56,189,248,.45), transparent 60%), radial-gradient(70% 60% at 90% 80%, rgba(45,212,191,.4), transparent 62%), linear-gradient(160deg,#071823,#05121a 55%,#030a10)',
  },
  {
    id: 'rose', name: 'Rose',
    preview: 'radial-gradient(70% 60% at 15% 10%, rgba(244,114,182,.5), transparent 60%), radial-gradient(70% 60% at 90% 30%, rgba(167,139,250,.4), transparent 60%), linear-gradient(155deg,#21101c,#160b14 50%,#0b060a)',
  },
];

export const DEFAULTS = Object.freeze({
  username: 'Mint User',
  profilePicture: '',
  theme: 'dark',
  accent: 'mint',
  wallpaper: 'mint-dusk',
  displayFont: 'system',
  cursorTheme: 'mint',
  firstRun: true,
  editorWrap: false,
  paintColor: '#34d399',
  paintSize: 6,
  snakeBest: 0,
  reduceMotion: false,
  transparency: true,
  showSeconds: false,
  dockSize: 'normal',
  soundEnabled: true,
  notificationsEnabled: true,
  devMode: false,
  autoLock: false,
  compactMode: false,
  password: '',
});

export class SettingsStore {
  constructor(storage = new MintStorage('mintss3.'), key = 'settings') {
    this.storage = storage;
    this.storageName = key;
    this.listeners = new Set();
    this.data = this._load();
    this.apply();
  }

  _load() {
    let data = { ...DEFAULTS };
    try {
      const raw = this.storage.getItem(this.storageName);
      if (raw) data = { ...data, ...JSON.parse(raw) };
    } catch (err) {
      console.warn('[MintSS] Could not read settings:', err);
    }
    const cookiePw = getCookie('password');
    if (cookiePw !== null) {
      data.password = cookiePw;
    } else if (data.password) {
      // migrate old localStorage password to cookie
      setCookie('password', String(data.password));
    }
    return this._sanitize(data);
  }

  /* A new user with no password set gets the default username and
     open (password-less) sign-in. Blank / non-string / boolean-artifact
     usernames (e.g. "true" from the old prompt bug) fall back to the
     default instead of showing on the lock screen. */
  _cleanUsername(value) {
    const name = typeof value === 'string' ? value.trim() : '';
    if (!name || name.toLowerCase() === 'true' || name.toLowerCase() === 'false') {
      return DEFAULTS.username;
    }
    return name;
  }

  _sanitize(data) {
    data.username = this._cleanUsername(data.username);
    if (typeof data.profilePicture !== 'string' || !data.profilePicture.startsWith('data:image/')) {
      data.profilePicture = '';
    }
    if (typeof data.password === 'boolean') {
      data.password = data.password ? 'true' : '';
    } else if (typeof data.password === 'string') {
      data.password = data.password.trim();
    } else if (data.password != null) {
      data.password = String(data.password).trim();
    } else {
      data.password = '';
    }
    return data;
  }

  _save() {
    try {
      const { password, ...rest } = this.data;
      this.storage.setItem(this.storageName, JSON.stringify(rest));
    }
    catch (err) { console.warn('[MintSS] Could not save settings:', err); }
  }

  get(key) { return this.data[key]; }
  all() { return { ...this.data }; }

  set(patch) {
    const cleanPatch = { ...patch };
    if ('username' in cleanPatch) cleanPatch.username = this._cleanUsername(cleanPatch.username);
    if ('profilePicture' in cleanPatch && (typeof cleanPatch.profilePicture !== 'string' || !cleanPatch.profilePicture.startsWith('data:image/'))) {
      cleanPatch.profilePicture = '';
    }
    if (typeof cleanPatch.password === 'boolean') {
      cleanPatch.password = cleanPatch.password ? 'true' : '';
    } else if (typeof cleanPatch.password === 'string') {
      cleanPatch.password = cleanPatch.password.trim();
    }
    const changed = {};
    for (const [k, v] of Object.entries(cleanPatch)) {
      if (this.data[k] !== v) { this.data[k] = v; changed[k] = v; }
    }
    if (!Object.keys(changed).length) return;
    if ('password' in changed) {
      const pw = changed.password ? String(changed.password) : '';
      // keep cookie as local fallback/cache
      if (pw) setCookie('password', pw); else deleteCookie('password');
      // store in Supabase when configured
      this.savePasswordToSupabase(pw).catch((e) => console.warn('[MintSS] Supabase password save failed:', e));
    }
    this._save();
    this.apply();
    for (const fn of this.listeners) { try { fn(changed, this.data); } catch (e) { console.error(e); } }
  }

  async savePasswordToSupabase(password) {
    const cfg = supabaseConfig(this.storage);
    if (!cfg) return { ok: false, reason: 'not-configured' };
    const row = { key: 'password', value: String(password || '') };
    const res = await fetch(cfg.url + '/rest/v1/mintss_settings?on_conflict=key', {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: 'Bearer ' + cfg.key,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify(row)
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error('HTTP ' + res.status + ' ' + text.slice(0, 200));
    }
    return { ok: true };
  }

  async syncPasswordFromSupabase() {
    const cfg = supabaseConfig(this.storage);
    if (!cfg) return { ok: false, reason: 'not-configured' };
    const res = await fetch(cfg.url + '/rest/v1/mintss_settings?key=eq.password&select=key,value&limit=1', {
      headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key }
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error('HTTP ' + res.status + ' ' + text.slice(0, 200));
    }
    const rows = await res.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    if (row && typeof row.value === 'string') {
      const pw = row.value;
      if (this.data.password !== pw) {
        this.data.password = pw;
        if (pw) setCookie('password', pw); else deleteCookie('password');
        this._save();
      }
      return { ok: true, found: true };
    }
    return { ok: true, found: false };
  }

  update(key, value) { this.set({ [key]: value }); }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  reset() {
    this.data = { ...DEFAULTS };
    deleteCookie('password');
    this._save();
    this.apply();
    for (const fn of this.listeners) { try { fn({ ...DEFAULTS }, this.data); } catch (e) { console.error(e); } }
  }

  apply() {
    const root = document.documentElement;
    root.dataset.theme = this.data.theme === 'light' ? 'light' : 'dark';
    const accent = ACCENTS.find((a) => a.id === this.data.accent) || ACCENTS[0];
    root.style.setProperty('--accent', accent.color);
    root.style.setProperty('--accent-strong', accent.strong);
    root.style.setProperty('--accent-ink', this.data.theme === 'light' ? '#03271c' : '#04291f');
    root.dataset.reduceMotion = this.data.reduceMotion ? 'true' : 'false';
    root.dataset.transparency = this.data.transparency === false ? 'false' : 'true';
    root.dataset.compact = this.data.compactMode ? 'true' : 'false';
    root.dataset.dockSize = this.data.dockSize || 'normal';
    root.dataset.devMode = this.data.devMode ? 'true' : 'false';
    const desktop = document.getElementById('desktop');
    if (desktop) desktop.dataset.wallpaper = this.data.wallpaper;
  }

  accentMeta() { return ACCENTS.find((a) => a.id === this.data.accent) || ACCENTS[0]; }
  wallpaperMeta() { return WALLPAPERS.find((w) => w.id === this.data.wallpaper) || WALLPAPERS[0]; }
}
