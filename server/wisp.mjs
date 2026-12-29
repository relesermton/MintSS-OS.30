/* MintSS OS 3.0 · optional local WISP server for Scramjet (MintWeb)
 *
 * MintWeb fetches pages through Scramjet over the WISP protocol.
 * By default it uses the public endpoint wss://anura.pro/ (the same
 * one Scramjet's own playground uses). To run your own instead:
 *
 *   npm i @mercuryworkshop/wisp-js
 *   node server/wisp.mjs          # listens on ws://localhost:4142/
 *
 * then set MintWeb's "WISP server" (start page) to the URL above.
 */
import http from 'node:http';
import { server as wisp } from '@mercuryworkshop/wisp-js/server';

const PORT = Number(process.env.WISP_PORT || 4142);

wisp.options.allow_private_ips = true;
wisp.options.allow_loopback_ips = true;

const host = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('MintSS WISP server — connect a Scramjet transport here.');
});

host.on('upgrade', (req, socket, head) => {
  wisp.routeRequest(req, socket, head);
});

host.listen(PORT, () => {
  console.log(`[MintSS] WISP server listening on ws://localhost:${PORT}/`);
});
