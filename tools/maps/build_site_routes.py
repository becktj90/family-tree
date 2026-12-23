#!/usr/bin/env python3
"""Plates and data for the two route maps on #maps (crossing-map-1881, tovar-road).
usage: build_site_routes.py <outdir>"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import atlas, stories as S, route_films as R
from PIL import Image
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
W, H = 2400, 1350
for key, sc in R.SCENES.items():
    lon0, lat0, ppd0, l1, l2 = sc['proj']
    cx, cy, ppd = R.cam_at(sc['cam'], sc['frames'] - 1)
    b1 = atlas.View(lon0, lat0, ppd0, 1280, 720, lat1=l1, lat2=l2, margin=S.MARGIN).at(cx, cy, ppd=ppd)
    bW = atlas.View(lon0, lat0, ppd0 * W / 1280, W, H, lat1=l1, lat2=l2, margin=S.MARGIN * W / 1280).at(cx, cy, ppd=ppd * W / 1280)
    pins = []
    for p in sc['pins']:
        x, y = (float(a) for a in b1.fwd(p['lon'], p['lat']))
        size = 22; w = S.text_w(p['name'], size)
        lx, ly, anc = R.lab_xy(p['lab'][1], x, y, w, size)
        pins.append(dict(id=p['id'], name=p['name'], sub=p.get('sub'), lon=p['lon'], lat=p['lat'], county=False, x=round(x, 1), y=round(y, 1),
                         label=dict(x=round(lx, 1), y=round(ly, 1), anchor=anc, w=round(w, 1))))
    legs = []
    for i, leg in enumerate(sc['legs']):
        lon, lat = R.leg_points(sc, leg); xs, ys = b1.fwd(lon, lat); xs = np.asarray(xs); ys = np.asarray(ys)
        d = 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in zip(xs[::6], ys[::6])) + f' L{xs[-1]:.1f} {ys[-1]:.1f}'
        ang = math.degrees(math.atan2(ys[-1] - ys[-4], xs[-1] - xs[-4]))
        ex, ey = xs[-1] - math.cos(math.radians(ang)) * 9, ys[-1] - math.sin(math.radians(ang)) * 9
        legs.append(dict(id=f'leg{i}', a=leg['a'], b=leg['b'], kind=leg['kind'], d=d, arrow=[round(ex, 1), round(ey, 1), round(ang, 1)]))
    geo = []
    for (txt, lon, lat, size, track) in sc['geo']:
        x, y = (float(a) for a in b1.fwd(lon, lat))
        if 30 < x < 1250 and 30 < y < 690: geo.append(dict(t=txt, x=round(x, 1), y=round(y, 1), size=round(size * (0.9 + 0.1 * min(1, ppd / 60)), 1), track=track))
    meta = dict(key=key, title=sc['title'], sub=sc['sub'], miles=sc['miles'], size=[1280, 720], route=True, pins=pins, legs=legs, geo=geo)
    json.dump(meta, open(f'{out}/meta-{key}.json', 'w'), ensure_ascii=False)
    R.prepare  # (mosaics are built per frame in the films; here the automatic one is enough)
    for tone in ('paper', 'light', 'navy'):
        img = atlas.render_base(bW, tone, opts=dict(states=ppd > 28))
        img = S.finish_base(img, bW, tone, miles=sc['miles'])
        Image.fromarray(img).save(f'{out}/{key}-{tone}.webp', quality=80, method=6)
    print(key, flush=True)
