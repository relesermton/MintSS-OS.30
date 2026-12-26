#!/bin/sh
# MintSS OS 3.0 · zero-dependency local server
cd "$(dirname "$0")" || exit 1
PORT="${1:-8080}"
exec python3 serve.py "$PORT"
