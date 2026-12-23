#!/usr/bin/env python3
"""The two silent route films (crossing-map-1881, tovar-road), rebuilt as animated archival atlas scenes.
Places, years and the order of the stops follow the original films; the camera flies between them.
 route_films.py <slug> [frames-per-worker] [en|es|both] [--check N]"""
import os, sys, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import cairocffi as cairo
from PIL import Image
import multiprocessing as mp
import atlas, stories as S, film_maps as F
from atlas import PAL, font, halo_text

def ease(t): t = min(1.0, max(0.0, t)); return t * t * (3 - 2 * t)

SCENES = {
 'crossing-map-1881': dict(
   title='Gustav\u2019s way to America', sub='Probable route, August 1881', frames=504, proj=(-35, 50, 24, 40, 62),
   pins=[dict(id='hamburg', name='Hamburg', lon=9.9937, lat=53.5511, t=26, lab=('se', 'se')),
         dict(id='leith', name='Leith', lon=-3.1704, lat=55.9759, t=150, lab=('ne', 'ne')),
         dict(id='glasgow', name='Glasgow', lon=-4.2518, lat=55.8642, t=172, lab=('w', 'nw')),
         dict(id='newyork', name='New York', lon=-74.006, lat=40.7128, t=402, lab=('se', 'se'))],
   legs=[dict(a='hamburg', b='leith', t0=56, t1=150, bulge=0.05, kind='sea', ship=True),
         dict(a='leith', b='glasgow', t0=150, t1=172, bulge=0.0, kind='land'),
         dict(a='glasgow', b='newyork', t0=178, t1=402, bulge=0.085, kind='sea', ship=True)],
   cam=[(0, 3.2, 54.9, 112), (44, 3.2, 54.9, 112), (150, -3.6, 55.7, 124), (176, -3.9, 55.5, 128), (292, -33.5, 49.5, 19.0), (504, -33.5, 49.5, 19.0)],
   geo=[('NORTH SEA', 2.6, 57.7, 17, 7), ('ATLANTIC OCEAN', -38, 44, 24, 12), ('BALTIC SEA', 18.6, 56.2, 14, 6), ('GERMANY', 10.6, 50.6, 15, 6), ('SCOTLAND', -4.3, 57.1, 13, 5),
        ('IRELAND', -8.0, 53.2, 13, 5), ('NORTH AMERICA', -88, 56, 24, 10), ('EUROPE', 14, 47.5, 20, 9), ('NEWFOUNDLAND', -55.5, 48.6, 11, 4)],
   miles=False, scale_at=None),
 'tovar-road': dict(
   title='The Tovar family\u2019s road', sub='From San Luis Potos\u00ed to Texas and Arizona', frames=528, proj=(-103, 27, 40, 20, 34),
   pins=[dict(id='guadalcazar', name='Guadalc\u00e1zar', sub='1844', lon=-100.4017, lat=22.6168, t=30, lab=('w', 'w')),
         dict(id='tula', name='Tula', sub='1867 and 1904', lon=-99.7167, lat=23.0, t=98, lab=('ne', 'se')),
         dict(id='matamoros', name='Matamoros', sub='1908', lon=-97.5039, lat=25.8797, t=190, lab=('se', 'sw')),
         dict(id='southtexas', name='South Texas', sub='By 1930', lon=-97.69, lat=26.19, t=208, lab=('ne', 'ne')),
         dict(id='lamesa', name='Lamesa', sub='1967', lon=-101.9507, lat=32.7376, t=322, lab=('e', 'e')),
         dict(id='peoria', name='Peoria', sub='1971', lon=-112.2374, lat=33.5806, t=386, lab=('e', 'e'))],
   legs=[dict(a='guadalcazar', b='tula', t0=58, t1=98, bulge=-0.10, kind='road'),
         dict(a='tula', b='matamoros', t0=104, t1=190, bulge=0.07, kind='road'),
         dict(a='matamoros', b='southtexas', t0=190, t1=208, bulge=0.0, kind='road'),
         dict(a='southtexas', b='lamesa', t0=262, t1=322, bulge=-0.08, kind='road2'),
         dict(a='southtexas', b='peoria', t0=330, t1=386, bulge=0.07, kind='road2')],
   cam=[(0, -99.7, 23.3, 165), (40, -99.7, 23.3, 165), (96, -99.4, 23.7, 160), (190, -98.7, 24.7, 125), (232, -98.5, 25.2, 118), (300, -105.0, 29.6, 40.5), (528, -105.0, 29.6, 40.5)],
   geo=[('MEXICO', -102.3, 24.6, 20, 10), ('TEXAS', -99.8, 31.2, 20, 9), ('ARIZONA', -111.8, 34.6, 14, 6), ('GULF OF MEXICO', -94.5, 24.6, 17, 6),
        ('TAMAULIPAS', -98.9, 24.3, 11, 4), ('SAN LUIS POTOS\u00cd', -100.6, 22.0, 11, 4), ('PACIFIC OCEAN', -113.5, 24.0, 15, 6), ('NEW MEXICO', -106.1, 34.3, 12, 5), ('RIO GRANDE', -100.3, 28.2, 10, 3)],
   miles=False),
}

def leg_points(sc, leg, n=240):
    pa = next(p for p in sc['pins'] if p['id'] == leg['a']); pb = next(p for p in sc['pins'] if p['id'] == leg['b'])
    t = np.linspace(0, 1, n)
    lon = pa['lon'] + (pb['lon'] - pa['lon']) * t; lat = pa['lat'] + (pb['lat'] - pa['lat']) * t
    dl, dt = pb['lon'] - pa['lon'], pb['lat'] - pa['lat']; L = math.hypot(dl, dt) or 1
    nx, ny = -dt / L, dl / L          # left-hand normal in lon/lat
    if ny < 0: nx, ny = -nx, -ny      # bulge towards north unless the sign flips it
    b = leg['bulge'] * L * np.sin(math.pi * t)
    return lon + nx * b, lat + ny * b

def cam_at(cam, f):
    for (f0, *a), (f1, *b) in zip(cam, cam[1:]):
        if f0 <= f <= f1:
            e = ease((f - f0) / max(1, f1 - f0))
            return (a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * e))
    return tuple(cam[-1][1:])

MOS = {}
def mosaic_for(view, z, bb):
    return MOS[z]

def prepare(sc):
    """pre-build one elevation mosaic per zoom level that the camera path uses"""
    lon0, lat0, ppd0, l1, l2 = sc['proj']
    base = atlas.View(lon0, lat0, ppd0, 1280, 720, lat1=l1, lat2=l2, margin=S.MARGIN)
    need = {}
    for f in range(0, sc['frames'], 4):
        cx, cy, ppd = cam_at(sc['cam'], f)
        v = base.at(cx, cy, ppd=ppd); z = min(8, atlas.auto_z(ppd))
        bb = v.bbox(0.1)
        o = need.get(z)
        need[z] = bb if o is None else (min(o[0], bb[0]), min(o[1], bb[1]), max(o[2], bb[2]), max(o[3], bb[3]))
    for z, bb in need.items(): MOS[z] = atlas.Mosaic(bb, z)
    return base

def ship(c, x, y, ang, P, u=1.0):
    c.save(); c.translate(x, y); c.rotate(ang * 0.15)
    s = 1.0 * u
    c.new_path(); c.move_to(-15 * s, 0); c.line_to(15 * s, 0); c.line_to(11 * s, 6 * s); c.line_to(-12 * s, 6 * s); c.close_path(); c.set_source_rgba(*P['ink'], 1); c.fill()
    c.rectangle(-8 * s, -5 * s, 14 * s, 5 * s); c.set_source_rgba(*P['halo'], 1); c.fill_preserve(); c.set_source_rgba(*P['ink'], 1); c.set_line_width(.9 * s); c.stroke()
    c.rectangle(-3 * s, -12 * s, 5 * s, 7 * s); c.set_source_rgba(*P['accent'], 1); c.fill_preserve(); c.set_source_rgba(*P['ink'], 1); c.stroke()
    for i, (dx, r) in enumerate(((-7, 3), (-12, 4.5), (-18, 6))):
        c.new_path(); c.arc((dx - 2) * s, (-14 - i * 3.5) * s, r * s, 0, 2 * math.pi); c.set_source_rgba(*P['ink'], .28 - i * .07); c.fill()
    c.restore()

def arrow(c, x, y, ang, P, u=1.0, a=1.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.new_path(); c.move_to(8 * u, 0); c.line_to(-6 * u, -5.5 * u); c.line_to(-3 * u, 0); c.line_to(-6 * u, 5.5 * u); c.close_path()
    c.set_source_rgba(*P['halo'], .9 * a); c.set_line_width(3 * u); c.stroke_preserve(); c.set_source_rgba(*P['accent'], a); c.fill(); c.restore()

def lab_xy(side, x, y, w, h):
    return {'e': (x + 15, y + .3 * h, 'start'), 'w': (x - 15, y + .3 * h, 'end'), 'ne': (x + 11, y - 10, 'start'), 'nw': (x - 11, y - 10, 'end'),
            'se': (x + 11, y + h + 2, 'start'), 'sw': (x - 11, y + h + 2, 'end'), 'n': (x, y - 16, 'middle'), 's': (x, y + h + 10, 'middle')}[side]

def draw_frame(sc, base, tone, f):
    P = PAL[tone]; W, H = 1280, 720
    cx, cy, ppd = cam_at(sc['cam'], f)
    v = base.at(cx, cy, ppd=ppd)
    z = min(8, atlas.auto_z(ppd))
    img = atlas.render_base(v, tone, mosaic=MOS[z], opts=dict(states=ppd > 28, rose=True))
    img = S.finish_base(img, v, tone, miles=sc['miles'])
    buf, surf, c = atlas.to_ctx(img)
    c.save(); c.rectangle(S.MARGIN, S.MARGIN, W - 2 * S.MARGIN, H - 2 * S.MARGIN); c.clip()
    # region and sea names, engraved italic capitals
    for (txt, lon, lat, size, track) in sc['geo']:
        x, y = (float(a) for a in v.fwd(lon, lat))
        if not (0 < x < W and 0 < y < H): continue
        font(c, size * (0.9 + 0.1 * min(1, ppd / 60)), italic=True)
        letters = list(txt); wd = sum(c.text_extents(ch)[4] + track * .55 for ch in letters)
        c.set_source_rgba(*P['ink'], .5); xx = x - wd / 2
        for ch in letters:
            c.move_to(xx, y); c.show_text(ch); xx += c.text_extents(ch)[4] + track * .55
    pins = {p['id']: p for p in sc['pins']}
    wide = ppd < sc.get('wide_ppd', 70)
    # legs
    heads = []
    for leg in sc['legs']:
        p = ease_lin((f - leg['t0']) / max(1, leg['t1'] - leg['t0']))
        if p <= 0: continue
        lon, lat = leg_points(sc, leg); n = len(lon); k = max(2, int(n * p) + 1)
        xs, ys = v.fwd(lon[:k], lat[:k]); xs = np.asarray(xs); ys = np.asarray(ys)
        c.new_path(); c.move_to(xs[0], ys[0]); [c.line_to(a, b) for a, b in zip(xs[1:], ys[1:])]
        c.set_source_rgba(*P['halo'], .85); c.set_line_width(6.2); c.set_dash([]); c.stroke_preserve()
        c.set_source_rgba(*P['accent'], .98)
        if leg['kind'] == 'sea': c.set_line_width(2.8); c.set_dash([10, 6])
        elif leg['kind'] == 'land': c.set_line_width(2.8); c.set_dash([2, 5])
        elif leg['kind'] == 'road': c.set_line_width(3.0); c.set_dash([3.5, 4.5])
        else: c.set_line_width(2.8); c.set_dash([11, 6])
        c.stroke(); c.set_dash([])
        if k >= 3:
            ang = math.atan2(ys[-1] - ys[-3], xs[-1] - xs[-3])
            if p >= 0.999 or leg.get('ship') is None: arrow(c, xs[-1] - math.cos(ang) * 9, ys[-1] - math.sin(ang) * 9, ang, P)
            if leg.get('ship') and p < 0.999: heads.append((xs[-1], ys[-1], ang))
    for (x, y, ang) in heads: ship(c, x, y - 4, 0, P)
    # pins and labels
    for p in sc['pins']:
        t = f - p['t']
        if t < 0: continue
        x, y = (float(a) for a in v.fwd(p['lon'], p['lat']))
        a = ease(t / 6.0); S.draw_pin(c, x, y, P, 1.0, a, 1.0 + 0.9 * (1 - ease(t / 10.0)), ring=False)
        if t < 22:
            k = t / 22.0; c.new_path(); c.arc(x, y, 8 + 32 * k, 0, 2 * math.pi); c.set_source_rgba(*P['accent'], .55 * (1 - k)); c.set_line_width(1.6); c.stroke()
        la = ease((t - 4) / 10.0)
        if la <= 0: continue
        side = p['lab'][1 if wide else 0]
        size = 26 if not wide else 22
        font(c, size, bold=True); nm_w = c.text_extents(p['name'])[4]
        lx, ly, anc = lab_xy(side, x, y, nm_w, size)
        halo_text(c, lx, ly, p['name'], P['ink'], P['halo'], 5.2, anc, la)
        if p.get('sub'):
            font(c, size * .62, italic=True, bold=True)
            sw = c.text_extents(p['sub'])[4]
            sx = lx if anc == 'start' else lx - sw if anc == 'end' else lx - sw / 2
            halo_text(c, sx, ly + size * .72, p['sub'], P['accent'], P['halo'], 4.0, 'start', la)
    c.restore()
    S.draw_plaque(c, dict(title=sc['title']), P, 1.0, ease(f / 12.0), sub=sc['sub'])
    surf.flush()
    return atlas.from_buf(buf, W, H)

def ease_lin(t):
    t = min(1.0, max(0.0, t)); return 0.55 * t + 0.45 * ease(t)

_state = {}
def worker(args):
    slug, lo, hi = args
    sc = SCENES[slug]; base = _state['base']
    return [(f, draw_frame(sc, base, 'paper', f)) for f in range(lo, hi)]

def render(slug, only=None, procs=8):
    sc = SCENES[slug]; _state['base'] = prepare(sc)
    frames = list(range(sc['frames'])) if only is None else only
    chunks = [(slug, f, f + 4) for f in range(0, sc['frames'], 4)] if only is None else [(slug, f, f + 1) for f in only]
    out = {}
    with mp.get_context('fork').Pool(procs) as pool:
        for res in pool.imap_unordered(worker, chunks):
            for f, im in res: out[f] = im
    return out

if __name__ == '__main__':
    slug = sys.argv[1]; langs = ['en', 'es'] if len(sys.argv) < 3 or sys.argv[2] == 'both' else [sys.argv[2]]
    if '--check' in sys.argv:
        frames = [int(x) for x in sys.argv[sys.argv.index('--check') + 1].split(',')]
        out = render(slug, only=frames)
        os.makedirs('/workspace/maps-work/check', exist_ok=True)
        for f, im in out.items(): Image.fromarray(im).save(f'/workspace/maps-work/check/{slug}-{f:04d}.png')
        sys.exit(0)
    t = time.time(); repl = render(slug); print(slug, 'rendered', len(repl), round(time.time() - t), 's', flush=True)
    outdir = os.environ.get('FT_OUT', '/workspace/maps-work/out-v4'); os.makedirs(outdir, exist_ok=True)
    for lang in langs: print(json.dumps(F.compose(slug, lang, repl, f'{outdir}/{slug}-{lang}.mp4')), flush=True)
