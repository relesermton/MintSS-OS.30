/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · registry.mjs
   MintRegistry: a Windows-registry-style store, persisted in
   MintStorage. Hive: HKEY_LOCAL_MINT (a MintSS-local hive).
   The sign-in password is kept hex-encoded at:
     HKEY_LOCAL_MINT\software\Database3\Password\Passord.Hexdecimal
   ═══════════════════════════════════════════════════════════════ */

export const REG_HIVE = 'HKEY_LOCAL_MINT';
export const REG_PASSWORD_PATH = 'HKEY_LOCAL_MINT\\software\\Database3\\Password';
export const REG_PASSWORD_VALUE = 'Passord.Hexdecimal';
export const REG_PASSWORD_VALUE_ALIAS = 'Password.Hexadecimal';
export const REG_HIVES = [
  'HKEY_LOCAL_MINT',
  'HKEY_EXTERNAL_MINT',
  'HKEY_INTERNAL_MINT',
  'HKEY_ROOT_MINT',
  'HKEY_J1_MINT',
];

export function encodeHex(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  let hex = '';
  for (const b of bytes) hex += b.toString(16).padStart(2, '0');
  return hex;
}

export function decodeHex(hex) {
  const clean = String(hex ?? '').replace(/\s+/g, '');
  if (!clean) return '';
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error('Invalid hexadecimal value');
  }
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const node = (name) => ({ name, values: {}, children: {} });

const REGISTRY_SEED_VERSION = 3;

const appSpec = (id) => ({ values: { Enabled: ['REG_DWORD', '1'], Id: id } });
const serviceSpec = (description) => ({ values: { Description: description, State: 'registered' } });

/* Preset registry tree. Values are either a REG_SZ string or
   [type, data]. Merged once into existing registries (see the
   constructor) without overwriting values that already exist. */
const DEFAULT_SPEC = {
  values: {
    FormatVersion: ['REG_DWORD', String(REGISTRY_SEED_VERSION)],
    CreatedBy: 'MintRegistry',
    Hive: REG_HIVE,
  },
  children: {
    software: {
      children: {
        Database3: {
          values: {
            Version: '3.0.0',
            Provider: 'MintStorage',
            Engine: 'localStorage',
            Mount: '/',
          },
          children: {
            Password: {
              values: {
                [REG_PASSWORD_VALUE]: '',
                [REG_PASSWORD_VALUE_ALIAS]: '',
              },
            },
            Backup: {
              values: {
                Format: 'JSON',
                AutoBackup: ['REG_DWORD', '0'],
                LastBackup: '',
              },
            },
            Connection: {
              values: {
                Mode: 'local',
                Sync: 'off',
                TimeoutMs: ['REG_DWORD', '5000'],
              },
            },
          },
        },
        MintSS: {
          values: {
            Name: 'MintSS OS',
            Version: '3.0.0',
            Codename: 'Minty',
            Channel: 'stable',
            Build: 'web',
          },
          children: {
            Appearance: {
              values: {
                Theme: 'dark',
                Accent: 'mint',
                Wallpaper: 'mint-dusk',
                DisplayFont: 'system',
                CursorTheme: 'mint',
              },
            },
            Desktop: {
              values: {
                DockSize: 'normal',
                CompactMode: ['REG_DWORD', '0'],
                ReduceMotion: ['REG_DWORD', '0'],
                Transparency: ['REG_DWORD', '1'],
                ShowSeconds: ['REG_DWORD', '0'],
              },
            },
            Sound: {
              values: {
                Enabled: ['REG_DWORD', '1'],
                StartupChime: ['REG_DWORD', '1'],
                Notifications: ['REG_DWORD', '1'],
              },
            },
            Privacy: {
              values: {
                PasswordSet: ['REG_DWORD', '0'],
                Storage: 'localStorage',
                Tracking: 'off',
              },
            },
            Developer: {
              values: {
                DevMode: ['REG_DWORD', '0'],
                LogLevel: 'info',
              },
            },
            Network: {
              values: {
                Provider: 'MintNet',
                Wifi: 'on',
              },
            },
            Updates: {
              values: {
                AutoCheck: ['REG_DWORD', '1'],
                LastCheck: '',
                Channel: 'stable',
              },
            },
            E2B: {
              values: {
                Provider: 'E2B',
                Docs: 'https://e2b.dev',
              },
            },
            Supabase: {
              values: {
                Provider: 'Supabase',
                ProjectUrl: '',
                KeyStored: ['REG_DWORD', '0'],
              },
            },
            Apps: {
              children: {
                Files: appSpec('files'),
                Terminal: appSpec('terminal'),
                MintPad: appSpec('editor'),
                MintWeb: appSpec('browser'),
                MintBrush: appSpec('paint'),
                Calculator: appSpec('calculator'),
                Settings: appSpec('settings'),
                Store: appSpec('store'),
                MintE2B: appSpec('minte2b'),
                MintSupabase: appSpec('mintsupabase'),
                Register: appSpec('mintregister'),
              },
            },
            Services: {
              children: {
                MintInit: serviceSpec('Service supervisor and boot order'),
                MintKernel: serviceSpec('Web kernel identity and capabilities'),
                MintStorage: serviceSpec('Namespaced browser persistence'),
                MintFS: serviceSpec('Persistent virtual file system'),
                MintIndex: serviceSpec('File and app search index'),
                MintJS: serviceSpec('Sandboxed JavaScript runtime'),
                MintWASM: serviceSpec('WebAssembly module loader'),
                MintVM: serviceSpec('Stack virtual machine and assembler'),
                MintGL: serviceSpec('WebGL renderer · WebRTC streaming · 4.5'),
                MintStore: serviceSpec('App catalog and storefront'),
                MintRegister: serviceSpec('Registry store · HKEY_LOCAL_MINT'),
              },
            },
          },
        },
      },
    },
    System: {
      children: {
        Boot: {
          values: {
            Manager: 'MintBM',
            Stage0: 'MintUEFI',
            Stage1: 'MintBootX64',
            Kernel: 'MintKernel',
            Mode: 'web bridge',
          },
        },
        Kernel: {
          values: {
            Name: 'MintKernel',
            Version: '3.0.0-mint',
            Arch: 'web',
          },
        },
        Info: {
          values: {
            Shell: 'MintShell',
            WindowManager: 'MintWM',
            Platform: 'Web',
            UI: 'HTML5 · CSS · ES modules',
          },
        },
        Power: {
          values: {
            BatteryAware: ['REG_DWORD', '1'],
            LockScreen: ['REG_DWORD', '1'],
            AutoLock: ['REG_DWORD', '0'],
          },
        },
      },
    },
    Environment: {
      values: {
        Home: '/Home',
        MintPath: '/Home:/Home/Documents:/Home/Projects',
        Temp: '/Home/Downloads',
        Shell: 'MintShell',
        Editor: 'MintPad',
      },
    },
    Users: {
      children: {
        Default: {
          values: {
            UserName: 'Mint User',
            Theme: 'dark',
            Accent: 'mint',
          },
        },
        Current: {
          values: {
            UserName: 'Mint User',
            LastSignedIn: '',
          },
        },
      },
    },
    Policies: {
      children: {
        System: {
          values: {
            AllowDevMode: ['REG_DWORD', '1'],
            AllowPassword: ['REG_DWORD', '1'],
            RequirePassword: ['REG_DWORD', '0'],
          },
        },
      },
    },
  },
};

function buildFromSpec(name, spec = {}) {
  const target = node(name);
  for (const [valueName, value] of Object.entries(spec.values || {})) {
    target.values[valueName] = Array.isArray(value)
      ? { type: value[0], data: String(value[1] ?? '') }
      : { type: 'REG_SZ', data: String(value ?? '') };
  }
  for (const [childName, childSpec] of Object.entries(spec.children || {})) {
    target.children[childName] = buildFromSpec(childName, childSpec);
  }
  return target;
}

const hiveRootSpec = (hive, children) => ({
  values: {
    FormatVersion: ['REG_DWORD', String(REGISTRY_SEED_VERSION)],
    Hive: hive,
    CreatedBy: 'MintRegistry',
  },
  children,
});

const HIVE_SPECS = {
  HKEY_EXTERNAL_MINT: hiveRootSpec('HKEY_EXTERNAL_MINT', {
    Supabase: {
      values: {
        Provider: 'Supabase',
        ProjectUrl: '',
        KeyStored: ['REG_DWORD', '0'],
        Docs: 'https://supabase.com',
      },
    },
    E2B: {
      values: {
        Provider: 'E2B',
        Docs: 'https://e2b.dev',
        ApiKeyStored: ['REG_DWORD', '0'],
      },
    },
    Network: {
      values: {
        Provider: 'MintNet',
        Mode: 'web bridge',
        DNS: 'web bridge',
        Proxy: '',
      },
    },
    CloudStorage: {
      values: {
        Provider: 'none',
        Sync: 'off',
        RemotePath: '',
      },
    },
    Web: {
      values: {
        HomePage: 'mintss://home',
        SearchEngine: 'MintSearch',
      },
    },
  }),
  HKEY_INTERNAL_MINT: hiveRootSpec('HKEY_INTERNAL_MINT', {
    Kernel: {
      values: {
        Name: 'MintKernel',
        Version: '3.0.0-mint',
        Arch: 'web',
        Description: 'Web kernel identity and capabilities',
      },
    },
    Boot: {
      values: {
        Manager: 'MintBM',
        Stages: 'MintUEFI,MintBootX64,MintKernel,MintInit,MintShell',
        Mode: 'web bridge',
      },
    },
    Services: {
      values: {
        Supervisor: 'MintInit',
        Stage1A: 'system services',
        Stage1B: 'session services',
      },
    },
    Cache: {
      values: {
        Handler: 'MintCacheHandler',
        Policy: 'network-first',
        CacheName: 'mintss-os',
      },
    },
    Debug: {
      values: {
        LogLevel: 'info',
        DevMode: ['REG_DWORD', '0'],
        Console: 'browser',
      },
    },
  }),
  HKEY_ROOT_MINT: hiveRootSpec('HKEY_ROOT_MINT', {
    Root: {
      values: {
        Company: 'MintSS Systems',
        Product: 'MintSS OS',
        Version: '3.0.0',
      },
    },
    System: {
      values: {
        HiveList: REG_HIVES.join(','),
        DefaultHive: 'HKEY_LOCAL_MINT',
      },
    },
    software: {
      children: {
        MintSS: {
          values: {
            Name: 'MintSS OS',
            Version: '3.0.0',
            Codename: 'Minty',
          },
        },
      },
    },
    Users: {
      children: {
        Administrator: {
          values: {
            UserName: 'Administrator',
            Role: 'administrator',
          },
        },
      },
    },
  }),
  HKEY_J1_MINT: hiveRootSpec('HKEY_J1_MINT', {
    Lab: {
      values: {
        Channel: 'experimental',
        DevMode: ['REG_DWORD', '0'],
        Notes: 'J1 sandbox hive',
      },
    },
    Experiments: {
      values: {
        Flag1: 'off',
        Flag2: 'off',
      },
    },
    Projects: {
      values: {
        DefaultPath: '/Home/Projects',
      },
    },
    Test: {
      values: {
        Probe: '',
        ProbeValue: 'mint',
      },
    },
    Developer: {
      values: {
        LogLevel: 'debug',
        Enabled: ['REG_DWORD', '0'],
      },
    },
  }),
};

function seedTree(hive = REG_HIVE) {
  if (hive === REG_HIVE) return buildFromSpec(REG_HIVE, DEFAULT_SPEC);
  return buildFromSpec(hive, HIVE_SPECS[hive] || hiveRootSpec(hive, {}));
}

export class MintRegistry {
  constructor(storage, key = 'registry') {
    this.storage = storage;
    this.key = key;
    const loaded = storage ? storage.get(key) : null;
    let storedHives = {};
    if (loaded && typeof loaded === 'object' && loaded.hives && typeof loaded.hives === 'object') {
      storedHives = loaded.hives;
    } else if (loaded && typeof loaded === 'object' && loaded.name && loaded.children) {
      storedHives = { [String(loaded.name).toUpperCase()]: loaded };
    }
    this._hives = {};
    for (const hive of REG_HIVES) {
      const existing = storedHives[hive]
        || Object.values(storedHives).find((n) => n && typeof n === 'object' && String(n.name || '').toUpperCase() === hive);
      this._hives[hive] = (existing && existing.name && existing.children) ? existing : seedTree(hive);
      this._hives[hive].name = hive;
    }
    this._root = this._hives[REG_HIVE];
    /* Merge the preset trees once per seed version. Existing values
       (e.g. your password hex) are never overwritten, and keys you
       delete afterwards stay deleted. */
    const seedVersion = storage ? storage.get(`${key}.version`) : null;
    if (seedVersion !== REGISTRY_SEED_VERSION) {
      for (const hive of REG_HIVES) {
        this._mergeDefaults(this._hives[hive], seedTree(hive));
        this._hives[hive].values.FormatVersion = { type: 'REG_DWORD', data: String(REGISTRY_SEED_VERSION) };
      }
      if (storage) storage.set(`${key}.version`, REGISTRY_SEED_VERSION);
    }
    this._migrateLegacyE2BPassword();
    this._save();
  }

  _mergeDefaults(current, template) {
    if (!current.values || typeof current.values !== 'object') current.values = {};
    if (!current.children || typeof current.children !== 'object') current.children = {};
    for (const [valueName, value] of Object.entries(template.values || {})) {
      if (this._valueKey(current, valueName) === null) {
        current.values[valueName] = { type: value.type || 'REG_SZ', data: value.data ?? '' };
      }
    }
    for (const child of Object.values(template.children || {})) {
      let existing = this._findChild(current, child.name);
      if (!existing) {
        existing = node(child.name);
        current.children[child.name] = existing;
      }
      this._mergeDefaults(existing, child);
    }
  }

  /* Old MintE2B password storage (e2b.password) moves into the
     registry once, hex-encoded, then is removed. */
  _migrateLegacyE2BPassword() {
    try {
      const old = this.storage ? this.storage.get('e2b.password') : null;
      if (typeof old === 'string' && old && !this.getPasswordHex()) {
        this.setPasswordHex(encodeHex(old));
      }
      if (old != null) this.storage.removeItem('e2b.password');
    } catch (e) {
      console.warn('[MintSS] Registry migration skipped:', e);
    }
  }

  _save() {
    try { this.storage.set(this.key, { hives: this._hives }); }
    catch (e) { console.warn('[MintSS] Could not save registry:', e); }
  }

  segments(path = '') {
    const parts = String(path).split(/[\\/]+/).filter(Boolean);
    if (!parts.length) return [REG_HIVE];
    const hive = REG_HIVES.find((h) => h.toUpperCase() === parts[0].toUpperCase());
    if (hive) parts[0] = hive;
    else parts.unshift(REG_HIVE);
    return parts;
  }

  fullPath(path = '') {
    return this.segments(path).join('\\');
  }

  _findChild(parent, name) {
    const lower = String(name).toLowerCase();
    for (const key of Object.keys(parent.children)) {
      if (key.toLowerCase() === lower) return parent.children[key];
    }
    return null;
  }

  _findNode(path, create = false) {
    const segs = this.segments(path);
    let current = this._hives[segs[0]] || this._root;
    for (const seg of segs.slice(1)) {
      let next = this._findChild(current, seg);
      if (!next) {
        if (!create) return null;
        next = node(seg);
        current.children[seg] = next;
      }
      current = next;
    }
    return current;
  }

  /* Find a value entry keyed case-insensitively. */
  _valueKey(targetNode, name) {
    const lower = String(name).toLowerCase();
    for (const key of Object.keys(targetNode.values)) {
      if (key.toLowerCase() === lower) return key;
    }
    return null;
  }

  tree() {
    return JSON.parse(JSON.stringify(this._root));
  }

  hivesTree() {
    return REG_HIVES.map((hive) => JSON.parse(JSON.stringify(this._hives[hive])));
  }

  exists(path) {
    return !!this._findNode(path);
  }

  createKey(path) {
    this._findNode(path, true);
    this._save();
    return this.fullPath(path);
  }

  deleteKey(path) {
    const segs = this.segments(path);
    if (segs.length <= 1) throw new Error('Cannot delete the hive root');
    let parent = this._hives[segs[0]] || this._root;
    for (const seg of segs.slice(1, -1)) {
      parent = this._findChild(parent, seg);
      if (!parent) return false;
    }
    const last = segs[segs.length - 1];
    const actual = Object.keys(parent.children).find((k) => k.toLowerCase() === last.toLowerCase());
    if (!actual) return false;
    delete parent.children[actual];
    this._save();
    return true;
  }

  listValues(path) {
    const target = this._findNode(path);
    if (!target) return [];
    return Object.entries(target.values)
      .map(([name, v]) => ({ name, type: v.type || 'REG_SZ', data: v.data ?? '' }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  setValue(path, name, data, type = 'REG_SZ') {
    const target = this._findNode(path, true);
    const existingKey = this._valueKey(target, name);
    const key = existingKey || String(name);
    target.values[key] = { type, data: String(data ?? '') };
    this._save();
    return { name: key, type, data: String(data ?? '') };
  }

  getValue(path, name, fallback = null) {
    const target = this._findNode(path);
    if (!target) return fallback;
    const key = this._valueKey(target, name);
    if (!key) return fallback;
    return target.values[key].data ?? fallback;
  }

  deleteValue(path, name) {
    const target = this._findNode(path);
    if (!target) return false;
    const key = this._valueKey(target, name);
    if (!key) return false;
    delete target.values[key];
    this._save();
    return true;
  }

  /* Password helpers ------------------------------------------------ */
  getPasswordHex() {
    const primary = this.getValue(REG_PASSWORD_PATH, REG_PASSWORD_VALUE, '');
    return primary || this.getValue(REG_PASSWORD_PATH, REG_PASSWORD_VALUE_ALIAS, '') || '';
  }

  setPasswordHex(hex) {
    const clean = String(hex ?? '').replace(/\s+/g, '').toLowerCase();
    this.setValue(REG_PASSWORD_PATH, REG_PASSWORD_VALUE, clean);
    this.setValue(REG_PASSWORD_PATH, REG_PASSWORD_VALUE_ALIAS, clean);
    return clean;
  }

  setPasswordText(text) {
    return this.setPasswordHex(encodeHex(text ?? ''));
  }

  getPasswordText() {
    const hex = this.getPasswordHex();
    if (!hex) return '';
    try { return decodeHex(hex); } catch (e) { return ''; }
  }

  exportJSON() {
    return JSON.stringify({ version: REGISTRY_SEED_VERSION, hives: this._hives }, null, 2);
  }

  importJSON(text) {
    const parsed = JSON.parse(String(text));
    let storedHives = null;
    if (parsed && typeof parsed === 'object' && parsed.hives && typeof parsed.hives === 'object') {
      storedHives = parsed.hives;
    } else if (parsed && typeof parsed === 'object' && parsed.root && typeof parsed.root === 'object') {
      storedHives = { [REG_HIVE]: parsed.root };
    } else if (parsed && typeof parsed === 'object' && typeof parsed.name === 'string' && parsed.children) {
      storedHives = { [String(parsed.name).toUpperCase()]: parsed };
    }
    if (!storedHives) {
      throw new Error('Not a MintRegistry export');
    }
    this._hives = {};
    for (const hive of REG_HIVES) {
      const existing = storedHives[hive]
        || Object.values(storedHives).find((n) => n && typeof n === 'object' && String(n.name || '').toUpperCase() === hive);
      this._hives[hive] = (existing && existing.name && existing.children) ? existing : seedTree(hive);
      this._hives[hive].name = hive;
    }
    this._root = this._hives[REG_HIVE];
    this._save();
    return true;
  }
}
