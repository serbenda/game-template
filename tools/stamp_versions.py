#!/usr/bin/env python3
"""Stamps every file the game loads with a short fingerprint of its contents, so a browser that
kept an old copy fetches the new one as soon as it changes.

- assets/versions.json: one fingerprint per image or sound listed in assets/manifest.json,
  plus any file under assets/audio/ (the game asks for each with ?v=<fingerprint>)
- index.html: style.css?v=…, the home-screen icon, and an import map that gives every
  JavaScript module under js/ its own ?v=…, with that import map's hash in the security policy
- build.json and <meta name="build">: one fingerprint for the whole game; the page reloads itself
  when the server has a newer one (see js/engine/update.js)

Run it after changing any image, script or style:  python3 tools/stamp_versions.py
Check without writing (CI and npm test):           python3 tools/stamp_versions.py --check
"""
import base64
import hashlib
import json
import os
import re
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def fingerprint(path):
    with open(os.path.join(ROOT, path), 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()[:10]


def asset_versions():
    with open(os.path.join(ROOT, 'assets', 'manifest.json')) as f:
        manifest = json.load(f)
    files = {v for v in manifest.values() if isinstance(v, str)}
    audio = os.path.join(ROOT, 'assets', 'audio')
    for d, _, names in os.walk(audio):
        for n in names:
            files.add(os.path.relpath(os.path.join(d, n), os.path.join(ROOT, 'assets')).replace(os.sep, '/'))
    return {f: fingerprint(os.path.join('assets', f)) for f in sorted(files)
            if os.path.exists(os.path.join(ROOT, 'assets', f))}


def build():
    versions = asset_versions()
    modules = sorted(
        os.path.relpath(os.path.join(d, m), ROOT).replace(os.sep, '/')
        for d, _, names in os.walk(os.path.join(ROOT, 'js')) for m in names if m.endswith('.js'))
    imports = {f'./{m}': f'./{m}?v={fingerprint(m)}' for m in modules}
    importmap = json.dumps({'imports': imports}, indent=2)
    digest = base64.b64encode(hashlib.sha256(importmap.encode()).digest()).decode()

    with open(os.path.join(ROOT, 'index.html')) as f:
        html = f.read()
    html = re.sub(r'href="style\.css(\?v=[0-9a-f]+)?"', f'href="style.css?v={fingerprint("style.css")}"', html)
    html = re.sub(r'href="icons/icon-180\.png(\?v=[0-9a-f]+)?"',
                  f'href="icons/icon-180.png?v={fingerprint("icons/icon-180.png")}"', html)
    html = re.sub(r'\n  <script type="importmap">.*?</script>', '', html, flags=re.S)
    html = re.sub(r'  <script type="module" src="(\./)?js/main\.js(\?v=[0-9a-f]+)?"></script>',
                  f'  <script type="importmap">{importmap}</script>\n'
                  f'  <script type="module" src="{imports["./js/main.js"]}"></script>', html)
    html = re.sub(r"script-src 'self'( 'sha256-[^']+')?", f"script-src 'self' 'sha256-{digest}'", html)
    vtext = json.dumps(versions, separators=(',', ':'), sort_keys=True)
    whole = hashlib.sha256((importmap + fingerprint('style.css') + vtext).encode()).hexdigest()[:10]
    html = re.sub(r'\n  <meta name="build" content="[0-9a-f]*">', '', html)
    html = html.replace('  <meta name="referrer"', f'  <meta name="build" content="{whole}">\n  <meta name="referrer"', 1)
    return vtext, html, json.dumps({'build': whole}) + '\n'


def main():
    vtext, html, btext = build()
    paths = {
        os.path.join(ROOT, 'assets', 'versions.json'): vtext,
        os.path.join(ROOT, 'index.html'): html,
        os.path.join(ROOT, 'build.json'): btext,
    }
    if '--check' in sys.argv:
        stale = [os.path.relpath(p, ROOT) for p, text in paths.items()
                 if not os.path.exists(p) or open(p).read() != text]
        if stale:
            print('Out of date (' + ', '.join(stale) + '): run python3 tools/stamp_versions.py')
            sys.exit(1)
        print('Versions up to date')
        return
    for p, text in paths.items():
        with open(p, 'w') as f:
            f.write(text)
    print(f'{len(json.loads(vtext))} assets and the scripts stamped')


if __name__ == '__main__':
    main()
