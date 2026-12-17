#!/usr/bin/env python3
"""Tell IndexNow (Bing, Yandex, Seznam, Naver...) which public pages changed between two commits.

    python3 scripts/indexnow.py <before-sha> <after-sha>          ping the changed pages
    python3 scripts/indexnow.py <before-sha> <after-sha> --dry-run list them only

Called by .github/workflows/indexnow.yml after GitHub Pages has published the push. The key file
<key>.txt at the site root proves to IndexNow that the site owns the key. Pages with noindex and
the key file itself are never sent.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOST = "paulcrp.com"
BASE = f"https://{HOST}"
ENDPOINT = "https://api.indexnow.org/indexnow"
PUBLIC_TEXT = {"llms.txt", "llms-full.txt", "robots.txt", "sitemap.xml", "ai/site-profile.md"}


def key() -> str:
    keys = [p for p in ROOT.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}\.txt", p.name)]
    if len(keys) != 1:
        raise SystemExit(f"expected exactly one IndexNow key file at the site root, found {len(keys)}")
    return keys[0].stem


def changed_files(before: str, after: str) -> list[str]:
    if not before or set(before) == {"0"}:
        before = f"{after}~1"
    result = subprocess.run(
        ["git", "diff", "--name-only", "--diff-filter=AMR", before, after],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return [line for line in result.stdout.splitlines() if line]


def url_for(rel: str) -> str | None:
    path = ROOT / rel
    if not path.exists():
        return None
    if rel in PUBLIC_TEXT:
        return f"{BASE}/{rel}"
    if not rel.endswith(".html") or rel == "404.html":
        return None
    text = path.read_text(encoding="utf-8")
    if re.search(r'<meta\s+name="robots"[^>]*content="[^"]*noindex', text, re.I):
        return None
    match = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', text, re.I)
    if match and match.group(1).startswith(BASE):
        return match.group(1)
    return None


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 2:
        raise SystemExit(__doc__)
    urls = sorted({u for u in (url_for(rel) for rel in changed_files(*args)) if u})
    if not urls:
        print("no public pages changed")
        return
    print("\n".join(urls))
    if "--dry-run" in sys.argv:
        return
    k = key()
    for start in range(0, len(urls), 10000):
        body = json.dumps(
            {"host": HOST, "key": k, "keyLocation": f"{BASE}/{k}.txt", "urlList": urls[start : start + 10000]}
        ).encode()
        request = urllib.request.Request(
            ENDPOINT, data=body, headers={"Content-Type": "application/json; charset=utf-8"}, method="POST"
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                print(f"IndexNow answered {response.status} for {len(urls[start:start + 10000])} URL(s)")
        except urllib.error.HTTPError as error:
            raise SystemExit(f"IndexNow answered {error.code}: {error.read().decode(errors='replace')[:300]}")


if __name__ == "__main__":
    main()
