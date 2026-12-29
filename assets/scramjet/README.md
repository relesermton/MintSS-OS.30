# Vendored Scramjet assets

MintWeb (the browser app) loads pages through [Scramjet](https://github.com/MercuryWorkshop/scramjet)
instead of a plain iframe, so sites that send `X-Frame-Options` / CSP `frame-ancestors` still render.

| File | Source (pinned) |
| --- | --- |
| `scramjet.js` | `@mercuryworkshop/scramjet@2.1.0` → `dist/scramjet_bundled.js` |
| `scramjet.wasm` | `@mercuryworkshop/scramjet@2.1.0` → `dist/scramjet.wasm` |
| `controller.api.js` | `@mercuryworkshop/scramjet-controller@0.1.0` → `dist/controller.api.js` |
| `controller.inject.js` | `@mercuryworkshop/scramjet-controller@0.1.0` → `dist/controller.inject.js` |
| `controller.sw.js` | `@mercuryworkshop/scramjet-controller@0.1.0` → `dist/controller.sw.js` |
| `libcurl-transport.js` | `@mercuryworkshop/libcurl-transport@2.0.6` → `dist/index.js` (UMD) |

Controller routing is merged into MintSS's own `sw.js` (it `importScripts` the
controller SW and delegates matching requests first).

Pages are fetched over the WISP protocol by the transport, through a WISP
server. The default public endpoint is the same one Scramjet's own playground
uses (`wss://anura.pro/`); it can be changed in MintWeb (start page → Wisp
server), or run your own with `server/wisp.mjs`.

All files © Mercury Workshop, MIT licensed (see upstream repos).
