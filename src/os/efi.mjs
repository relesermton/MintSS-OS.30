/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · efi.mjs
   MintEfi: the secret EFI partition at /EFI. It contains three
   real executable .fw files (JavaScript, run in the MintJS
   sandbox by `mountVol -EFI -Ik`):
     Bootmgfw.fw — UEFI boot manager, enumerates boot entries
     Boot.fw     — MintSS boot chain handoff
     bootRes.fw  — boot resources (wallpaper/accent applied on mount)
   ═══════════════════════════════════════════════════════════════ */

export const EFI_PATH = '/EFI';
export const EFI_FILES = ['Bootmgfw.fw', 'Boot.fw', 'bootRes.fw'];

const BOOTMGFW_CODE = `// Bootmgfw.fw — MintUEFI boot manager
// Executed by: mountVol -EFI -Ik (MintShell / DOS / MintPowerShell)
const entries = [
  { id: 'mintss', label: 'MintSS OS 3.0 "Minty"', loader: 'MintBM' },
  { id: 'dos', label: 'MS-DOS 6.22 (MintSS shell)', loader: 'F1 key' },
];
console.log('Bootmgfw.fw: enumerating boot entries...');
for (const e of entries) console.log('  [ ] ' + e.label);
console.log('Bootmgfw.fw: default entry -> ' + entries[0].label);
return entries[0];
`;

const BOOT_CODE = `// Boot.fw — MintSS boot chain entry
// Executed by: mountVol -EFI -Ik (MintShell / DOS / MintPowerShell)
console.log('Boot.fw: loading kernel 3.0.0-mint ...');
console.log('Boot.fw: MintUEFI -> MintBM -> MintBootX64 -> MintKernel');
console.log('Boot.fw: handoff complete. Welcome to MintSS.');
return { entry: 'mintss', kernel: '3.0.0-mint', mode: 'web bridge', ok: true };
`;

const BOOTRES_CODE = `// bootRes.fw — boot resources
// Executed by: mountVol -EFI -Ik (MintShell / DOS / MintPowerShell)
const resources = { wallpaper: 'aurora', accent: 'ocean' };
console.log('bootRes.fw: wallpaper=' + resources.wallpaper + ' accent=' + resources.accent);
return resources;
`;

const EFI_CONTENTS = {
  'Bootmgfw.fw': BOOTMGFW_CODE,
  'Boot.fw': BOOT_CODE,
  'bootRes.fw': BOOTRES_CODE,
};

const parseResult = (result) => {
  if (typeof result !== 'string') return result;
  const trimmed = result.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try { return JSON.parse(trimmed); } catch (e) { return result; }
  }
  return result;
};

export class MintEfi {
  constructor(fs, mintjs, storage) {
    this.fs = fs;
    this.mintjs = mintjs;
    this.storage = storage;
    this.name = 'MintEfi';
  }

  ensureEfiPartition() {
    let written = 0;
    if (!this.fs.exists(EFI_PATH)) this.fs.mkdir(EFI_PATH);
    for (const name of EFI_FILES) {
      const path = `${EFI_PATH}/${name}`;
      if (!this.fs.exists(path)) {
        this.fs.write(path, EFI_CONTENTS[name]);
        written++;
      }
    }
    return written;
  }

  isMounted() {
    try { return this.storage.get('efi.mounted') === true; } catch (e) { return false; }
  }

  _setMounted(on) {
    try { this.storage.set('efi.mounted', on); } catch (e) { /* ignore */ }
    try {
      const marker = `${EFI_PATH}/.mounted`;
      if (on) {
        if (!this.fs.exists(marker)) this.fs.write(marker, 'Mounted by mountVol -EFI -Ik\n');
      } else if (this.fs.exists(marker)) {
        this.fs.remove(marker);
      }
    } catch (e) { /* ignore */ }
    try {
      const raw = this.storage.get('partitions.custom');
      const list = Array.isArray(raw) ? raw : [];
      const has = list.some((p) => p.path === EFI_PATH);
      if (on && !has) {
        list.push({ name: 'EFI', path: EFI_PATH });
        this.storage.set('partitions.custom', list);
      } else if (!on && has) {
        this.storage.set('partitions.custom', list.filter((p) => p.path !== EFI_PATH));
      }
    } catch (e) { /* ignore */ }
  }

  status() {
    return {
      name: this.name,
      path: EFI_PATH,
      mounted: this.isMounted(),
      files: [...EFI_FILES],
    };
  }

  async mount(os) {
    this.ensureEfiPartition();
    if (this.isMounted()) {
      return { already: true, logs: [`EFI already mounted at ${EFI_PATH}`] };
    }
    const logs = [];
    const results = {};
    const mintjs = this.mintjs || (os && os.mintjs);
    if (!mintjs) throw new Error('MintJS sandbox is not available');
    for (const name of EFI_FILES) {
      const code = this.fs.read(`${EFI_PATH}/${name}`);
      let res;
      try {
        res = await mintjs.run(code);
      } catch (e) {
        for (const line of (e.logs || [])) logs.push(line.text);
        const err = new Error(`${name}: ${e.message}`);
        err.logs = logs;
        throw err;
      }
      for (const line of res.logs || []) logs.push(line.text);
      results[name] = parseResult(res.result);
    }
    this._setMounted(true);
    const resources = results['bootRes.fw'] || null;
    if (resources && os && os.settings) {
      if (resources.wallpaper) os.settings.update('wallpaper', resources.wallpaper);
      if (resources.accent) os.settings.update('accent', resources.accent);
    }
    return {
      already: false,
      mounted: true,
      entry: results['Bootmgfw.fw'] || null,
      boot: results['Boot.fw'] || null,
      resources,
      logs,
    };
  }

  unmount() {
    if (!this.isMounted()) return false;
    this._setMounted(false);
    return true;
  }
}
