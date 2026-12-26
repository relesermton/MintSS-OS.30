#!/usr/bin/env python3
"""MintSS OS 3.0 · zero-dependency dev server.

Python's stock http.server lets browsers guess cache lifetimes, which can
serve stale ES modules while you are editing. This adds no-cache headers
without adding a single dependency.
"""

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class MintHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write("[MintSS] " + (fmt % args) + "\n")


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    server = ThreadingHTTPServer(("127.0.0.1", port), MintHandler)
    print(f"MintSS is waking up at http://localhost:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nMintSS is going to sleep.")


if __name__ == "__main__":
    main()
