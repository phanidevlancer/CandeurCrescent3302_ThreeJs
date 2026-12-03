#!/usr/bin/env python3
"""Sketchfab helper for the walkthrough (owner request 2026-11-12).

  search   python3 -I tools/sketchfab_fetch.py search "mid century coffee table" [--count 12] [--licenses by,cc0] [--max-faces 150000]
  info     python3 -I tools/sketchfab_fetch.py info <uid>
  download python3 -I tools/sketchfab_fetch.py download <uid> <empty-dir>          (needs the owner's API token)

Search and info use the PUBLIC API (no token). Download needs the owners' token, read from the env var SKETCHFAB_TOKEN or
~/.config/sketchfab/token (chmod 600, created by the owner in their own terminal). The token is never printed or logged and
is passed to curl on stdin (`curl -K -`), so it never shows in the process list. curl is used because python's urllib has no
CA certificates on this Mac (never disable verification).

Licences: search defaults to CC BY + CC0. ND ("no derivatives") models are refused on download because every model is
processed (squared, scaled, repacked). NC models are allowed for this private viewer — note it in the originals README.
Downloads land in a NEW empty directory (untrusted data) together with a meta.json (author, licence, source URL) for the
originals README; then follow .claude/skills/owner-3d-model/SKILL.md.
"""
import json, os, subprocess, sys, urllib.parse, pathlib

API = 'https://api.sketchfab.com/v3'
LIC = {'by': 'by', 'by-sa': 'by-sa', 'by-nc': 'by-nc', 'by-nc-sa': 'by-nc-sa', 'cc0': 'cc0'}


def token():
    t = os.environ.get('SKETCHFAB_TOKEN', '').strip()
    p = pathlib.Path.home() / '.config' / 'sketchfab' / 'token'
    if not t and p.exists():
        t = p.read_text().strip()
    if not t:
        sys.exit('No Sketchfab token: ask the owner to save it in ~/.config/sketchfab/token (chmod 600) or SKETCHFAB_TOKEN.')
    return t


def curl_json(url, auth=False):
    cfg = f'url = "{url}"\nsilent\nshow-error\nfail\n'
    if auth:
        cfg += f'header = "Authorization: Token {token()}"\n'
    r = subprocess.run(['curl', '-K', '-'], input=cfg, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f'request failed ({r.returncode}): {r.stderr.strip()[:200]}')
    return json.loads(r.stdout)


def lic_of(m):
    l = m.get('license') or {}
    return (l.get('slug') or l.get('label') or '?') if isinstance(l, dict) else str(l)


def search(q, count=12, licenses='by,cc0', max_faces=None):
    # the API takes ONE licence filter per request and its results carry no licence field → one request per licence,
    # each result tagged with the licence it was found under, merged and sorted by likes
    seen, rows = set(), []
    for l in [x.strip() for x in licenses.split(',') if x.strip()]:
        params = {'type': 'models', 'q': q, 'downloadable': 'true', 'count': count, 'sort_by': '-likeCount', 'license': LIC.get(l, l)}
        if max_faces:
            params['max_face_count'] = max_faces
        for m in curl_json(API + '/search?' + urllib.parse.urlencode(params)).get('results', []):
            if m['uid'] in seen:
                continue
            seen.add(m['uid']); rows.append((m, LIC.get(l, l)))
    rows.sort(key=lambda r: -(r[0].get('likeCount') or 0))
    for m, lic in rows[:count]:
        user = (m.get('user') or {}).get('displayName') or (m.get('user') or {}).get('username')
        print(f"{m['uid']}  {m.get('faceCount', '?'):>8} faces  {lic:8} \u2665{m.get('likeCount', 0):<5} {m['name'][:60]}  \u2014 {user}  {m.get('viewerUrl', '')}")


def info(uid):
    m = curl_json(f'{API}/models/{uid}')
    user = m.get('user') or {}
    out = {'uid': uid, 'name': m.get('name'), 'author': user.get('displayName') or user.get('username'),
           'author_url': user.get('profileUrl'), 'license': lic_of(m), 'license_label': (m.get('license') or {}).get('label') if isinstance(m.get('license'), dict) else None,
           'source': m.get('viewerUrl'), 'faces': m.get('faceCount'), 'vertices': m.get('vertexCount'), 'downloadable': m.get('isDownloadable')}
    print(json.dumps(out, indent=1, ensure_ascii=False))
    return out


def download(uid, dest):
    d = pathlib.Path(dest)
    if d.exists() and any(d.iterdir()):
        sys.exit(f'{d} is not empty — use a new empty directory for downloads (untrusted data).')
    d.mkdir(parents=True, exist_ok=True)
    meta = info(uid)
    if 'nd' in (meta['license'] or '').lower():
        sys.exit('Licence is NoDerivatives — models are always processed, so it cannot be used.')
    links = curl_json(f'{API}/models/{uid}/download', auth=True)
    pick = links.get('glb') or links.get('gltf')
    if not pick:
        sys.exit('no glb/gltf download offered: ' + ', '.join(links))
    name = 'model.glb' if 'glb' in links else 'model_gltf.zip'
    # the signed download URL itself needs no token
    r = subprocess.run(['curl', '-sS', '--fail', '-L', '-o', str(d / name), pick['url']])
    if r.returncode:
        sys.exit('download failed')
    (d / 'meta.json').write_text(json.dumps(meta, indent=1, ensure_ascii=False))
    print(f'saved {d / name} ({(d / name).stat().st_size / 1e6:.1f} MB) + meta.json')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == 'search':
        opts = {k.lstrip('-').replace('-', '_'): v for k, v in zip(a[2::2], a[3::2])}
        search(a[1], int(opts.get('count', 12)), opts.get('licenses', 'by,cc0'), opts.get('max_faces'))
    elif a[0] == 'info':
        info(a[1])
    elif a[0] == 'download':
        download(a[1], a[2])
    else:
        sys.exit(__doc__)
