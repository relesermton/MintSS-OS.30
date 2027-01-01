#!/usr/bin/env python3
"""relesermton[bot] controller for the MintSS-OS.30 repo.

Acts as the `relesermton` GitHub App bot (bot user: relesermton[bot])
by minting a short-lived installation token from the app's private
key. The key and config live OUTSIDE this repo (never commit them):

  ~/.config/mintss-bot/config.json          {app_id, installation_id, repo}
  ~/.config/mintss-bot/relesermton.private.pem

Usage:
  python3 bot/relesermton_bot.py check
  python3 bot/relesermton_bot.py comment <issue#> <text...>
  python3 bot/relesermton_bot.py close <issue#> [closing comment...]
  python3 bot/relesermton_bot.py label <issue#> <label> [label...]
  python3 bot/relesermton_bot.py assign <issue#> [github-login]
  python3 bot/relesermton_bot.py delete-comment <comment_id>
"""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.request
import urllib.error

CONFIG_PATH = os.path.expanduser("~/.config/mintss-bot/config.json")
API = "https://api.github.com"


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def load_config():
    with open(CONFIG_PATH) as f:
        return json.load(f)


def mint_jwt(app_id: str, key_path: str) -> str:
    now = int(time.time())
    header = b64url(json.dumps({"alg": "RS256", "typ": "JWT"}).encode())
    payload = b64url(json.dumps({"iat": now - 60, "exp": now + 540, "iss": str(app_id)}).encode())
    signing_input = f"{header}.{payload}".encode()
    proc = subprocess.run(
        ["openssl", "dgst", "-sha256", "-sign", key_path],
        input=signing_input, capture_output=True, check=True,
    )
    return signing_input.decode() + "." + b64url(proc.stdout)


def api(method, path, token, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        API + path, data=data, method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read().decode()
            return resp.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode()}


def installation_token(cfg):
    jwt_token = mint_jwt(cfg["app_id"], os.path.expanduser(cfg["key_path"]))
    status, body = api("POST", f"/app/installations/{cfg['installation_id']}/access_tokens", jwt_token, {})
    if status not in (200, 201):
        raise SystemExit(f"token exchange failed ({status}): {body}")
    return body["token"]


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    cfg = load_config()
    repo = cfg.get("repo", "relesermton/MintSS-OS.30")
    token = installation_token(cfg)
    cmd = argv[1]

    if cmd == "check":
        status, inst = api("GET", "/installation", token)
        app = (inst.get("app") or {}) if isinstance(inst, dict) else {}
        account = (inst.get("account") or {}) if isinstance(inst, dict) else {}
        # The bot user login for an app named `relesermton` is `relesermton[bot]`.
        print(status, f"{app.get('slug')}[bot]", "on account", account.get("login"))
        status, repos = api("GET", f"/installation/repositories?per_page=100", token)
        names = [r["full_name"] for r in repos.get("repositories", [])] if isinstance(repos, dict) else []
        print("repositories:", ", ".join(names) if names else f"(status {status})")
        return 0

    if cmd == "comment" and len(argv) >= 4:
        status, body = api("POST", f"/repos/{repo}/issues/{argv[2]}/comments", token, {"body": " ".join(argv[3:])})
        print(status, body.get("html_url") or body)
        return 0 if status < 300 else 1

    if cmd == "close" and len(argv) >= 3:
        if len(argv) >= 4:
            api("POST", f"/repos/{repo}/issues/{argv[2]}/comments", token, {"body": " ".join(argv[3:])})
        status, body = api("PATCH", f"/repos/{repo}/issues/{argv[2]}", token, {"state": "closed"})
        print(status, body.get("title") if isinstance(body, dict) else body)
        return 0 if status < 300 else 1

    if cmd == "label" and len(argv) >= 4:
        status, body = api("POST", f"/repos/{repo}/issues/{argv[2]}/labels", token, {"labels": argv[3:]})
        print(status, [label.get("name") for label in body] if isinstance(body, list) else body)
        return 0 if status < 300 else 1

    if cmd == "assign" and len(argv) >= 3:
        assignees = argv[3:] or [repo.split("/")[0]]
        status, body = api("POST", f"/repos/{repo}/issues/{argv[2]}/assignees", token, {"assignees": assignees})
        print(status, [a.get("login") for a in body.get("assignees", [])] if isinstance(body, dict) else body)
        return 0 if status < 300 else 1

    if cmd == "delete-comment" and len(argv) >= 3:
        status, body = api("DELETE", f"/repos/{repo}/issues/comments/{argv[2]}", token)
        print(status, body)
        return 0 if status < 300 else 1

    print(__doc__)
    return 2


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
