/* MintSS OS 3.0 · service worker
   Network-first, cache fallback. Keeps MintSS usable offline
   after the first visit without ever serving stale files online. */

const CACHE = 'mintss-os-3.0.60';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './src/styles/base.css',
  './src/styles/base_css2.css',
  './src/styles/desktop.css',
  './src/styles/windows.css',
  './src/styles/apps.css',
  './src/os/boot.mjs',
  './src/os/BASE_CSS_VALIDATION.mjs',
  './src/os/efi.mjs',
  './src/os/kernel.mjs',
  './src/os/ui.mjs',
  './src/os/settings.mjs',
  './src/os/fs.mjs',
  './src/os/fileapi.mjs',
  './src/os/archive.mjs',
  './src/os/media.mjs',
  './src/os/storage.mjs',
  './src/os/init.mjs',
  './src/os/index.mjs',
  './src/os/mintjs.mjs',
  './src/os/mintwasm.mjs',
  './src/os/plusone.mjs',
  './src/os/mintkernel.mjs',
  './src/os/mintver.mjs',
  './src/os/mintos.mjs',
  './src/os/lithium.mjs',
  './src/os/mintfont.mjs',
  './src/os/mintcursor.mjs',
  './src/os/mintvm.mjs',
  './src/os/mintbm.mjs',
  './src/os/mintbootx64.mjs',
  './src/os/mintm.mjs',
  './src/os/mintgl.mjs',
  './src/os/store.mjs',
  './src/os/mintworker.mjs',
  './src/os/minttree.mjs',
  './src/os/mintuefi.mjs',
  './src/os/mintdesktop.mjs',
  './src/os/registry.mjs',
  './src/os/appm.mjs',
  './src/os/mintzip.mjs',
  './src/os/appmrunner.mjs',
  './src/os/appz.mjs',
  './src/os/osfiles.mjs',
  './src/os/wm.mjs',
  './src/os/apps.mjs',
  './src/apps/welcome.mjs',
  './src/apps/files.mjs',
  './src/apps/terminal.mjs',
  './src/apps/editor.mjs',
  './src/apps/browser.mjs',
  './src/apps/paint.mjs',
  './src/apps/snake.mjs',
  './src/apps/calculator.mjs',
  './src/apps/mintjs.mjs',
  './src/apps/mintwasm.mjs',
  './src/apps/plusone.mjs',
  './src/apps/clock.mjs',
  './src/apps/mintfont.mjs',
  './src/apps/mintm.mjs',
  './src/apps/mintgl.mjs',
  './src/apps/store.mjs',
  './src/apps/settings.mjs',
  './src/apps/mintsearch.mjs',
  './src/apps/minttaskmanager.mjs',
  './src/apps/mintwhiteboard.mjs',
  './src/apps/mintwifi.mjs',
  './src/apps/mintinfo.mjs',
  './src/apps/mintupdate.mjs',
  './src/apps/mintcachehandler.mjs',
  './src/apps/mintfpshandler.mjs',
  './src/apps/mintfpsbooster.mjs',
  './src/apps/bundle-apps.mjs',
  './src/apps/mintsupabase.mjs',
  './src/apps/minte2b.mjs',
  './src/apps/mintregister.mjs',
  './src/apps/mintappm.mjs',
  './src/apps/devlopermintssstore.mjs',
  './src/apps/appzrunner.mjs',
  './src/apps/mintmedia.mjs',
  './src/apps/mintarchive.mjs',
  './src/apps/mintpartition.mjs',
  './src/apps/mintextrasfeature.mjs',
  './src/apps/mintappmanager.mjs',
  './src/apps/mintpowershell.mjs',
  './src/apps/mintdevicemanager.mjs',
  './src/apps/calendar.mjs',
  './src/apps/photos.mjs',
  './src/apps/trash.mjs',
  './src/apps/assistant.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(request, { cache: 'no-cache' });
      if (fresh && fresh.ok) cache.put(request, fresh.clone());
      return fresh;
    } catch (err) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
