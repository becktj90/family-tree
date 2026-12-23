#!/usr/bin/env python3
"""Build the #maps page assets: <outdir>/<story>-<tone>.webp (relief, borders, graticule, rose, scale; no pins or labels)
and <outdir>/meta-<story>.json (pins, label positions, view). The page draws pins and labels as live SVG on top.
usage: build_site.py <outdir> [story ...]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atlas, stories as S
from PIL import Image
out = sys.argv[1]; keys = sys.argv[2:] or list(S.STORIES)
os.makedirs(out, exist_ok=True)
W, H = 2400, 1350
for key in keys:
    st = S.STORIES[key]; hl = S.resolve(st)
    v1 = S.story_view(st, 1280, 720)
    labs = S.place_labels(st, plaque=False)
    meta = dict(key=key, title=st['title'], center=st['center'], miles=S.is_us(st), size=[1280, 720],
        pins=[dict(id=p['id'], name=p['name'], lon=p['lon'], lat=p['lat'], county=('county' in p),
                   x=round(float(v1.fwd(p['lon'], p['lat'])[0]), 1), y=round(float(v1.fwd(p['lon'], p['lat'])[1]), 1), label=labs[p['id']]) for p in st['pins']])
    json.dump(meta, open(f'{out}/meta-{key}.json', 'w'), ensure_ascii=False)
    v = S.story_view(st, W, H)
    for tone in ('paper', 'light', 'navy'):
        img = atlas.render_base(v, tone, opts=dict(highlight=hl))
        img = S.finish_base(img, v, tone, miles=S.is_us(st))
        Image.fromarray(img).save(f'{out}/{key}-{tone}.webp', quality=80, method=6)
    print(key, flush=True)
