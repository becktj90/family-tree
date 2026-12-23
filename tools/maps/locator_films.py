#!/usr/bin/env python3
"""Locator map scenes for the nine field films: render original-timeline frames, then compose both language cuts.
 locator_films.py <slug> [en|es|both] [--noreplace]"""
import os, sys, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import cairocffi as cairo
from PIL import Image
import atlas, stories as S, film_maps as F
TIMING = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'locator-timing.json')))

def ease(t): t = min(1.0, max(0.0, t)); return t * t * (3 - 2 * t)

def render(slug):
    st = S.STORIES[slug]; tm = TIMING[slug]; P = atlas.PAL['paper']
    hl_polys = S.resolve(st)
    W, H = 1280, 720
    v = S.story_view(st, W, H)
    base = atlas.render_base(v, 'paper')            # no county outline: it is drawn per frame, when its pin lands
    base = S.finish_base(base, v, 'paper', miles=S.is_us(st))
    labs = S.place_labels(st)
    pins = {p['name']: p for p in st['pins']}
    pos = {p['name']: tuple(float(a) for a in v.fwd(p['lon'], p['lat'])) for p in st['pins']}
    hl_for = {}   # county name -> polygons
    bb = v.bbox(0.3)
    cmap = S.counties_for(bb, set(st.get('highlight', [])))
    for k, lst in cmap.items(): hl_for[k] = [p for _, p in lst]
    name_by_county = {p['county']: p['name'] for p in st['pins'] if 'county' in p}
    appear = dict(zip(tm['order'], tm['appear']))
    out = {}
    for f in range(tm['start'], tm['end'] + 1):
        buf, surf, c = atlas.to_ctx(base)
        # county outlines first (under pins)
        for key, polys in hl_for.items():
            nm = name_by_county.get(key)
            t0 = appear.get(nm) if nm else min(appear.values())
            if t0 is None: continue
            a = ease((f - t0) / 18.0)
            if a <= 0: continue
            for poly in polys:
                c.new_path(); S.atlas.path_poly(c, v, poly); c.set_source_rgba(*P['accent'], 0.16 * a); c.fill_preserve()
                c.set_source_rgba(*P['accent'], 0.85 * a); c.set_line_width(1.5); c.set_dash([5, 3]); c.stroke(); c.set_dash([])
        for name in tm['order']:
            t = f - appear[name]
            if t < 0: continue
            x, y = pos[name]
            a = ease(t / 6.0); sc = 1.0 + 0.9 * (1 - ease(t / 10.0))
            S.draw_pin(c, x, y, P, 1.0, a, sc)
            if t < 22:   # a single soft pulse as the pin lands
                k = t / 22.0
                c.new_path(); c.arc(x, y, 8 + 34 * k, 0, 2 * math.pi); c.set_source_rgba(*P['accent'], 0.55 * (1 - k)); c.set_line_width(1.6); c.stroke()
        for name in tm['order']:
            t = f - appear[name] - 5
            if t < 0: continue
            S.draw_label(c, labs[pins[name]['id']], name, P, 1.0, ease(t / 10.0), dy=(1 - ease(t / 10.0)) * 3)
        S.draw_plaque(c, st, P, 1.0, ease((f - tm['start']) / 10.0))
        surf.flush()
        im = atlas.from_buf(buf, W, H)
        k = min(1.0, (f - tm['start'] + 1) / 7.0, (tm['end'] - f + 1) / 5.0)   # short fade from and to the black frames around the scene
        out[f] = im if k >= 1 else (im.astype(np.float32) * k).astype(np.uint8)
    return out

if __name__ == '__main__':
    slug = sys.argv[1]; langs = ['en', 'es'] if len(sys.argv) < 3 or sys.argv[2] == 'both' else [sys.argv[2]]
    noreplace = '--noreplace' in sys.argv
    t = time.time(); repl = {} if noreplace else render(slug)
    print(slug, 'rendered', len(repl), 'frames', round(time.time() - t, 1), flush=True)
    outdir = os.environ.get('FT_OUT', '/workspace/maps-work/out-v4'); os.makedirs(outdir, exist_ok=True)
    for lang in langs:
        print(json.dumps(F.compose(slug, lang, repl, f'{outdir}/{slug}-{lang}.mp4')), flush=True)
