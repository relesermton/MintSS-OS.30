#!/usr/bin/env python3
"""MintSS OS 3.0 · zero-dependency dev server.

Python's stock http.server lets browsers guess cache lifetimes, which can
serve stale ES modules while you are editing. This adds no-cache headers
without adding a single dependency.

HTTP API (dev server only, binds to 127.0.0.1):
  GET  /api/files?path=src/os        JSON listing of a project folder
  GET  /api/download?path=README.md  Download a project file
  POST /api/upload?path=notes/x.txt  Upload a raw request body to a path
All API paths are confined to the project folder. The browser-side
equivalent (works everywhere, incl. GitHub Pages) is
window.mintss.fileApi (importFiles / downloadFile).
"""

import json
import mimetypes
import os
import shutil
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
MAX_UPLOAD = 25 * 1024 * 1024


class MintHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write("[MintSS] " + (fmt % args) + "\n")

    # ── API helpers ──────────────────────────────────────────
    def _confine(self, rel):
        rel = unquote(rel or ".").strip().lstrip("/")
        root = os.path.realpath(ROOT)
        target = os.path.realpath(os.path.join(root, rel))
        if target != root and not target.startswith(root + os.sep):
            return None
        return target

    def _rel(self, target):
        return os.path.relpath(target, os.path.realpath(ROOT))

    def _send_json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/api/files", "/api/download"):
            return self._handle_api_get(parsed)
        return super().do_GET()

    def _handle_api_get(self, parsed):
        rel = parse_qs(parsed.query).get("path", ["."])[0]
        target = self._confine(rel)
        if target is None:
            return self._send_json(403, {"error": "path is outside the project folder"})
        if parsed.path == "/api/files":
            if not os.path.exists(target):
                return self._send_json(404, {"error": "not found: " + rel})
            if os.path.isfile(target):
                entry = {
                    "name": os.path.basename(target),
                    "type": "file",
                    "size": os.path.getsize(target),
                }
                return self._send_json(200, {"path": self._rel(target), "entries": [entry]})
            entries = []
            for entry in sorted(os.scandir(target), key=lambda e: (not e.is_dir(), e.name.lower())):
                entries.append({
                    "name": entry.name,
                    "type": "dir" if entry.is_dir() else "file",
                    "size": entry.stat().st_size if entry.is_file() else 0,
                })
            return self._send_json(200, {"path": self._rel(target), "entries": entries})
        # /api/download
        if not os.path.isfile(target):
            return self._send_json(404, {"error": "not a file: " + rel})
        size = os.path.getsize(target)
        ctype = mimetypes.guess_type(target)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(size))
        self.send_header(
            "Content-Disposition",
            'attachment; filename="%s"' % os.path.basename(target),
        )
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        with open(target, "rb") as fh:
            shutil.copyfileobj(fh, self.wfile)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/upload":
            return self._handle_api_upload(parsed)
        self.send_error(405, "Method not allowed")

    def _handle_api_upload(self, parsed):
        rel = parse_qs(parsed.query).get("path", [""])[0]
        if not rel or rel.strip("/") in ("", "."):
            return self._send_json(400, {"error": "missing ?path=<file>"})
        if rel.lstrip("/").replace("\\", "/").startswith(".git/"):
            return self._send_json(403, {"error": "refusing to write into .git"})
        target = self._confine(rel)
        if target is None:
            return self._send_json(403, {"error": "path is outside the project folder"})
        if os.path.isdir(target):
            return self._send_json(400, {"error": "path is a directory"})
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_UPLOAD:
            return self._send_json(413, {"error": "upload too large (max 25 MB)"})
        data = self.rfile.read(length) if length else b""
        os.makedirs(os.path.dirname(target) or ".", exist_ok=True)
        with open(target, "wb") as fh:
            fh.write(data)
        sys.stdout.write("[MintSS] [api] upload %s (%d bytes)\n" % (self._rel(target), len(data)))
        return self._send_json(200, {"ok": True, "path": self._rel(target), "size": len(data)})


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", port), MintHandler)
    print(f"MintSS is waking up at http://localhost:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nMintSS is going to sleep.")


if __name__ == "__main__":
    main()
