#!/usr/bin/env python3
"""Archival atlas map scenes for the three long films (beck-line, franc-line, tovar-line).

These replace the flat beige map shots that sit inside those films' cross-dissolves. A scene is a
function of the shot's own clock: Scene(key).frame(seconds) -> 1280x720 RGB uint8. Captions, dissolves
and the rest of the film are added by the film builder, which keeps the original timing.

    python3 tools/maps/long_maps.py <out-dir>      # writes three stills of every scene for review
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import cv2
from scipy.interpolate import make_interp_spline
import atlas, stories as S, route_films as R
from atlas import PAL, font, halo_text

W, H, TONE = 1280, 720, 'paper'
ease = R.ease

def pin(name, lon, lat, t, side='e'):
    return dict(name=name, lon=lon, lat=lat, t=t, side=side)

def leg(a, b, t0, t1, bulge=0.0, kind='road', via=None):
    return dict(a=a, b=b, t0=t0, t1=t1, bulge=bulge, kind=kind, via=via)

EUROPE = dict(states=False, borders=False)   # before 1900: today's frontiers would mislead

SCENES = {
    'beck-map1': dict(EUROPE, dur=19.09, cam=[(0, 16.9, 53.45, 150), (19.09, 17.3, 53.6, 160)],
        pins=[pin('Berlin', 13.40, 52.52, -9), pin('Konitz', 17.56, 53.70, .6, 's'), pin('K\u00f6nigsberg', 20.51, 54.71, 10.0, 'n')],
        legs=[leg('Konitz', 'K\u00f6nigsberg', 8.0, 11.0, .12)],
        geo=[('BALTIC SEA', 17.6, 55.25, 20), ('POMERANIA', 15.6, 54.0, 17), ('WEST PRUSSIA', 19.0, 53.2, 17),
             ('EAST PRUSSIA', 21.4, 53.95, 17), ('POSEN', 16.9, 52.4, 17), ('BRANDENBURG', 13.7, 53.05, 17)]),
    'beck-map2': dict(borders=False, states=False, dur=13.54, proj=(-35, 50, 24, 40, 62),
        cam=[(0, 3.0, 55.2, 112), (6.28, 3.0, 55.2, 112), (9.38, -33.5, 49.5, 19.0), (13.54, -33.5, 49.5, 19.0)],
        pins=[pin('Hamburg', 9.99, 53.55, 1.6, 's'), pin('Leith', -3.17, 55.98, 5.98, 'ne'),
              pin('Glasgow', -4.25, 55.86, 7.78, 'nw'), pin('New York', -74.0, 40.71, 11.34, 'se')],
        legs=[leg('Hamburg', 'Leith', 2.2, 6.28, kind='sea', via=[(8.6, 54.05), (7, 54.6), (2, 55.6), (-1.5, 56.15)]),
              leg('Leith', 'Glasgow', 6.48, 7.08, kind='land'),
              leg('Glasgow', 'New York', 8.18, 11.84, kind='sea',
                  via=[(-5.2, 55.3), (-7.5, 55.6), (-20, 54.5), (-42, 48), (-58, 42.8), (-70, 40.6)])],
        geo=[('NORTH SEA', 2.6, 57.3, 18), ('ATLANTIC OCEAN', -38, 44, 24), ('GERMANY', 10.8, 49.6, 16),
             ('SCOTLAND', -4.3, 57.2, 14), ('NORTH AMERICA', -82, 50, 22), ('EUROPE', 14, 47.5, 20)]),
    'franc-map1': dict(EUROPE, dur=15.42, cam=[(0, 9.6, 50.1, 200), (15.42, 9.5, 50.05, 240)],
        pins=[pin('Schwarzburg', 11.19, 50.64, 2.0, 'n'), pin('Dreisen', 8.01, 49.60, 12.82, 'w')],
        legs=[leg('Schwarzburg', 'Dreisen', 10.22, 13.22, -.14)],
        geo=[('THURINGIA', 10.7, 51.05, 19), ('THE PALATINATE', 8.0, 49.15, 19), ('FRANCONIA', 10.6, 49.65, 19), ('HESSE', 9.1, 50.7, 19), ('RHINE', 8.0, 50.2, 15)]),
    'franc-map2': dict(dur=7.65, cam=[(0, -80.2, 39.4, 135), (7.65, -80.5, 39.3, 145)],
        pins=[pin('Lancaster County', -76.31, 40.04, .3, 'n'), pin('Bracken County', -84.07, 38.68, 3.3, 's')],
        legs=[leg('Lancaster County', 'Bracken County', .9, 3.9, -.12)],
        geo=[('PENNSYLVANIA', -77.8, 41.15, 20), ('OHIO', -82.9, 40.35, 20), ('KENTUCKY', -84.9, 37.45, 20), ('VIRGINIA', -79.2, 37.5, 20)]),
    'tovar-map1': dict(dur=17.97, cam=[(0, -100.0, 23.4, 130), (17.97, -99.7, 22.9, 230)],
        pins=[pin('Valle del Ma\u00edz', -99.60, 22.40, 5.07, 'e')], legs=[],
        geo=[('SAN LUIS POTOS\u00cd', -100.7, 22.55, 17), ('TAMAULIPAS', -98.85, 23.6, 17), ('NUEVO LE\u00d3N', -99.95, 24.75, 17),
             ('GULF OF MEXICO', -97.45, 23.35, 17)]),
    'tovar-tula1867': dict(dur=12.0, cam=[(0, -99.9, 22.9, 420), (12.0, -99.9, 22.93, 465)],
        pins=[pin('Guadalc\u00e1zar', -100.40, 22.62, -9, 'w'), pin('Tula', -99.72, 23.00, 2.6, 'ne')],
        legs=[leg('Guadalc\u00e1zar', 'Tula', .6, 3.0, .14)],
        geo=[('TAMAULIPAS', -99.05, 23.45, 20), ('SAN LUIS POTOS\u00cd', -100.55, 22.25, 20)]),
    'tovar-north': dict(dur=20.71, cam=[(0, -99.0, 24.35, 125), (20.71, -99.0, 24.4, 134)],
        pins=[pin('Tula', -99.72, 23.00, -9, 'w'), pin('Willacy County', -97.60, 26.48, 4.4, 'e')],
        legs=[leg('Tula', 'Willacy County', .8, 4.8, -.16)],
        geo=[('MEXICO', -101.6, 25.2, 24), ('TEXAS', -100.0, 26.75, 24), ('TAMAULIPAS', -98.6, 24.1, 16), ('GULF OF MEXICO', -96.0, 24.4, 19)]),
}

class Scene:
    def __init__(s, key):
        s.sc = sc = SCENES[key]
        s.opts = dict(states=sc.get('states', True), borders=sc.get('borders', True), frame=False, vignette=.6)
        ppds = [k[3] for k in sc['cam']]
        s.flying = max(ppds) / min(ppds) > 2      # too big a zoom to scale one plate: draw each camera position
        s.cache = {}
        if s.flying:
            lon0, lat0, ppd0, l1, l2 = sc['proj']
            s.view = atlas.View(lon0, lat0, ppd0, W, H, lat1=l1, lat2=l2)
        else:
            s.ppd = max(ppds)
            c = sc['cam'][0]
            v = atlas.View(c[1], c[2], s.ppd, W, H)
            need_w, need_h = 0, 0
            for _, lon, lat, ppd in sc['cam']:
                x, y = v.fwd(lon, lat)
                need_w = max(need_w, 2 * abs(float(x) - W / 2) + W * s.ppd / ppd)
                need_h = max(need_h, 2 * abs(float(y) - H / 2) + H * s.ppd / ppd)
            s.view = atlas.View(c[1], c[2], s.ppd, int(math.ceil(need_w)) + 16, int(math.ceil(need_h)) + 16)
            s.plate = atlas.render_base(s.view, TONE, opts=s.opts)
        s.paths = [s._path(l) for l in sc['legs']]

    def _path(s, l):
        pins = {p['name']: p for p in s.sc['pins']}
        a, b = pins[l['a']], pins[l['b']]
        if l['via']:
            pts = np.array([(a['lon'], a['lat'])] + l['via'] + [(b['lon'], b['lat'])], float)
            d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
            return make_interp_spline(d, pts, k=3)(np.linspace(0, d[-1], 400))
        u = np.linspace(0, 1, 240)
        dl, dt = b['lon'] - a['lon'], b['lat'] - a['lat']
        bend = l['bulge'] * np.sin(math.pi * u)      # positive bends to the left of the direction of travel
        return np.c_[a['lon'] + dl * u - dt * bend, a['lat'] + dt * u + dl * bend]

    def camera(s, t):
        cam = s.sc['cam']
        for (t0, *a), (t1, *b) in zip(cam, cam[1:]):
            if t0 <= t <= t1:
                e = ease((t - t0) / (t1 - t0))
                ppd = a[2] * (b[2] / a[2]) ** e
                if abs(b[2] - a[2]) > 1: e = (1 / ppd - 1 / a[2]) / (1 / b[2] - 1 / a[2])   # zoom about one point: nothing leaves and returns
                return a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, ppd
        return tuple(cam[0 if t < cam[0][0] else -1][1:])

    def plate_at(s, t):
        """background for time t and the function that puts lon/lat on the screen"""
        lon, lat, ppd = s.camera(t)
        if s.flying:
            v = s.view.at(lon, lat, ppd=ppd)
            key = (round(lon, 3), round(lat, 3), round(ppd, 2))
            img = s.cache.get(key)
            if img is None:
                img = atlas.render_base(v, TONE, opts=dict(s.opts, states=s.opts['states'] and ppd > 28))
                s.cache = {key: img}
            return img, v.fwd
        k = ppd / s.ppd
        cx, cy = (float(a) for a in s.view.fwd(lon, lat))
        M = np.float32([[k, 0, W / 2 - cx * k], [0, k, H / 2 - cy * k]])
        img = cv2.warpAffine(s.plate, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        def fwd(lon_, lat_):
            x, y = s.view.fwd(lon_, lat_)
            return W / 2 + (x - cx) * k, H / 2 + (y - cy) * k
        return img, fwd

    def frame(s, t):
        P = PAL[TONE]; m = S.MARGIN
        img, fwd = s.plate_at(t)
        buf, surf, c = atlas.to_ctx(img)
        for name, lon, lat, size in s.sc['geo']:
            x, y = (float(a) for a in fwd(lon, lat))
            if not (0 < x < W and 0 < y < H): continue
            font(c, size * 1.3, bold=True, italic=True)
            wd = sum(c.text_extents(ch)[4] + 6 for ch in name) - 6
            c.set_source_rgba(*P['ink'], .6); x -= wd / 2
            for ch in name:
                c.move_to(x, y); c.show_text(ch); x += c.text_extents(ch)[4] + 6
        boats = []
        for l, pts in zip(s.sc['legs'], s.paths):
            q = R.ease_lin((t - l['t0']) / (l['t1'] - l['t0']))
            if q <= 0: continue
            k = max(2, int((len(pts) - 1) * q) + 1)
            xs, ys = (np.asarray(a) for a in fwd(pts[:k, 0], pts[:k, 1]))
            c.new_path(); c.move_to(xs[0], ys[0])
            for x, y in zip(xs[1:], ys[1:]): c.line_to(x, y)
            c.set_source_rgba(*P['halo'], .85); c.set_line_width(8.6); c.stroke_preserve()
            c.set_source_rgba(*P['accent'], .98); c.set_line_width(4.6)
            c.set_dash({'sea': [13, 8], 'land': [3, 6], 'road': [8, 7]}[l['kind']]); c.stroke(); c.set_dash([])
            if l['kind'] == 'sea' and q < .999: boats.append((xs[-1], ys[-1]))
        for x, y in boats: R.ship(c, x, y - 4, 0, P, 1.2)
        for p in s.sc['pins']:
            age = t - p['t']
            if age < 0: continue
            x, y = (float(a) for a in fwd(p['lon'], p['lat']))
            S.draw_pin(c, x, y, P, 1.0, ease(age / .25), 1.7 + 1.1 * (1 - ease(age / .45)), ring=False)
            if age < .9:
                g = age / .9; c.new_path(); c.arc(x, y, 9 + 34 * g, 0, 2 * math.pi)
                c.set_source_rgba(*P['accent'], .55 * (1 - g)); c.set_line_width(1.8); c.stroke()
            a = ease((age - .15) / .4)
            if a <= 0: continue
            size = 42
            font(c, size, bold=True)
            lx, ly, anchor = R.lab_xy(p['side'], x, y, c.text_extents(p['name'])[4], size)
            lx += {'e': 4, 'ne': 3, 'se': 3, 'w': -4, 'nw': -3, 'sw': -3}.get(p['side'], 0)
            ly += {'n': -4, 's': 4}.get(p['side'], 0)
            halo_text(c, lx, ly, p['name'], P['ink'], P['halo'], 7.5, anchor, a)
        # paper margin, double neatline and compass rose, fixed to the screen
        c.set_source_rgb(*P['paper']); c.rectangle(0, 0, W, H); c.rectangle(m, m, W - 2 * m, H - 2 * m)
        c.set_fill_rule(1); c.fill(); c.set_fill_rule(0)
        c.set_source_rgba(*P['ink'], .95)
        c.set_line_width(1.8); c.rectangle(m, m, W - 2 * m, H - 2 * m); c.stroke()
        c.set_line_width(.8); c.rectangle(m - 5, m - 5, W - 2 * m + 10, H - 2 * m + 10); c.stroke()
        atlas.compass_rose(c, W - m - 74, H - m - 76, 46, P, 1.0, .92)
        surf.flush()
        return atlas.from_buf(buf, W, H)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for key, sc in SCENES.items():
        scene = Scene(key)
        row = [cv2.resize(scene.frame(sc['dur'] * u), (640, 360), interpolation=cv2.INTER_AREA) for u in (.2, .55, .98)]
        cv2.imwrite(f'{out}/{key}.jpg', cv2.cvtColor(np.hstack(row), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 88])
        print(key, flush=True)
