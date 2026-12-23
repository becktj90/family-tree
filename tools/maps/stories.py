#!/usr/bin/env python3
"""Story definitions (places, views) and the pin / label / route overlay shared by the site and the films.

Every place name below is taken from the film pages in index.html and assets/field-f46978/films.js.
Coordinates are the real places (Natural Earth county label points for counties; town centres otherwise).
The old locator maps drew the same places; each pin here lands within a few kilometres of the old one.
"""
import math, json
import numpy as np
import cairocffi as cairo
import atlas
from atlas import PAL, font, halo_text, D2R

FOOT = 'Locator map \u00b7 Approximate places \u00b7 Modern boundaries'
# view centres, scale (px per degree of latitude on a 1280 px wide canvas), pins. county=(state, name) uses the Natural Earth label point.
STORIES = {
  'ball':      dict(title='Mississippi \u00b7 The county board', center=(-88.5, 31.2), ppd=260,
                    pins=[dict(id='greene', name='Greene County', county=('MS', 'Greene')), dict(id='leakesville', name='Leakesville', lon=-88.5497, lat=31.1535)]),
  'before':    dict(title='Prussian place names \u00b7 Present-day Poland', center=(16.0, 53.25), ppd=150,
                    pins=[dict(id='bernickow', name='Bernickow', lon=14.44, lat=52.96), dict(id='driesen', name='Driesen', lon=15.833, lat=52.841), dict(id='konitz', name='Konitz', lon=17.557, lat=53.696)]),
  'brewer':    dict(title='Alabama and Mississippi', center=(-88.2, 31.2), ppd=210,
                    pins=[dict(id='greene', name='Greene County', county=('MS', 'Greene')), dict(id='fortmims', name='Fort Mims', lon=-87.84, lat=31.17)]),
  'daughdrill':dict(title='A family history and a deed to check', center=(-82.5, 33.4), ppd=62,
                    pins=[dict(id='bertie', name='Bertie County', county=('NC', 'Bertie')), dict(id='mobile', name='Mobile', lon=-88.043, lat=30.694)]),
  'draft':     dict(title='Birthplaces and registration desks', center=(-103.4, 35.4), ppd=34,
                    pins=[dict(id='bellflower', name='Bellflower', lon=-118.117, lat=33.882), dict(id='lea', name='Lea County', county=('NM', 'Lea')),
                          dict(id='emporia', name='Emporia', lon=-96.182, lat=38.404), dict(id='lucedale', name='Lucedale', lon=-88.590, lat=30.925)]),
  'givens':    dict(title='From the battle to the testimony', center=(-77.8, 41.0), ppd=95,
                    pins=[dict(id='trumbull', name='Trumbull County', county=('OH', 'Trumbull')), dict(id='trenton', name='Trenton', lon=-74.760, lat=40.221)]),
  'ohio':      dict(title='New York and Ohio', center=(-78.5, 42.0), ppd=80,
                    pins=[dict(id='montgomery', name='Montgomery County', county=('NY', 'Montgomery')), dict(id='greenwich', name='Greenwich', lon=-82.514, lat=41.030)]),
  'parish':    dict(title='Guanajuato and San Luis Potos\u00ed', center=(-100.2, 21.75), ppd=200,
                    pins=[dict(id='sandiego', name='San Diego de la Uni\u00f3n', lon=-100.867, lat=21.467), dict(id='sanluis', name='San Luis de la Paz', lon=-100.519, lat=21.299), dict(id='rascon', name='Rasc\u00f3n', lon=-99.25, lat=21.98)]),
  'ruby':      dict(title='The places on Ruby\u2019s papers', center=(-106.5, 36.7), ppd=34,
                    pins=[dict(id='atchison', name='Atchison County', county=('KS', 'Atchison')), dict(id='benton', name='Benton County', county=('AR', 'Benton')), dict(id='downey', name='Downey Township', lon=-118.133, lat=33.940)]),
}
# counties outlined on the map (state, name)
for k, cs in dict(ball=[('MS', 'Greene')], brewer=[('MS', 'Greene')], daughdrill=[('NC', 'Bertie')], draft=[('NM', 'Lea')], givens=[('OH', 'Trumbull')],
                  ohio=[('NY', 'Montgomery')], ruby=[('KS', 'Atchison'), ('AR', 'Benton')]).items():
    STORIES[k]['highlight'] = cs

def is_us(story): return story['center'][0] < -60 and story['center'][1] > 24
MARGIN = 20  # px of paper margin on a 1280 wide canvas

def counties_for(bb, wanted):
    out = {}
    for pr, p in atlas.polys('ne_10m_admin_2_counties', bb):
        key = (pr['REGION'], pr['NAME'])
        if key in wanted: out.setdefault(key, []).append((pr, p))
    return out

def resolve(story):
    """fill in lon/lat for county pins from Natural Earth; return highlight polygons"""
    v = atlas.View(*story['center'], story['ppd'], 1280, 720)
    bb = v.bbox(0.3)
    want = set(story.get('highlight', [])) | {p['county'] for p in story['pins'] if 'county' in p}
    cmap = counties_for(bb, want)
    for p in story['pins']:
        if 'county' in p:
            pr, _ = cmap[p['county']][0]; p['lon'], p['lat'] = round(pr['longitude'], 4), round(pr['latitude'], 4)
    return [poly for k in story.get('highlight', []) for _, poly in cmap[k]]

def story_view(story, W, H):
    s = W / 1280.0
    return atlas.View(story['center'][0], story['center'][1], story['ppd'] * s, W, H, margin=MARGIN * s)

_scratch = cairo.Context(cairo.ImageSurface(cairo.FORMAT_ARGB32, 10, 10))
def text_w(text, size, bold=True, italic=False):
    font(_scratch, size, bold=bold, italic=italic); return _scratch.text_extents(text)[4]

def keepouts(story, W=1280, H=720, plaque=True):
    m = MARGIN
    k = [(W - m - 150, H - m - 150, W - m, H - m), (m, H - m - 52, m + 235, H - m)]
    if plaque:
        w = max(text_w(story['title'], 25, True), text_w(FOOT, 12.5, False)) + 40
        k.append((m, m, m + w + 6, m + 76))
    return k

def place_labels(story, size=22, plaque=True, extra=()):
    """greedy non-overlapping label placement. returns {pin id: dict(x, y, anchor)} in 1280x720 pixels"""
    v = story_view(story, 1280, 720)
    pts = [(p, *v.fwd(p['lon'], p['lat'])) for p in story['pins']]
    boxes = [tuple(b) for b in keepouts(story, plaque=plaque)] + list(extra)
    for p, x, y in pts: boxes.append((x - 16, y - 16, x + 16, y + 16))
    m = MARGIN + 8
    res = {}
    def overlap(a, b): return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
    order = sorted(pts, key=lambda t: -sum(1 for q in pts if q is not t and abs(q[1] - t[1]) + abs(q[2] - t[2]) < 120))
    for p, x, y in order:
        w = text_w(p['name'], size); h = size
        cands = []
        for name, dx, dy, anc in (('e', 15, .35 * h, 'start'), ('w', -15, .35 * h, 'end'), ('ne', 11, -9, 'start'), ('nw', -11, -9, 'end'), ('se', 11, h + 4, 'start'), ('sw', -11, h + 4, 'end'),
                                  ('n', 0, -15, 'middle'), ('s', 0, h + 12, 'middle')):
            lx = x + dx; ly = y + dy
            x0 = lx if anc == 'start' else lx - w if anc == 'end' else lx - w / 2
            box = (x0 - 4, ly - h * .85, x0 + w + 4, ly + h * .28)
            pen = sum(overlap(box, b) for b in boxes)
            if box[0] < m or box[2] > 1280 - m or box[1] < m or box[3] > 720 - m: pen += 1e5
            pen += {'e': 0, 'w': 30, 'ne': 10, 'nw': 40, 's': 60, 'n': 50, 'se': 25, 'sw': 55}[name]
            cands.append((pen, name, lx, ly, anc, box))
        pen, name, lx, ly, anc, box = min(cands)
        boxes.append(box); res[p['id']] = dict(x=round(lx, 1), y=round(ly, 1), anchor=anc, w=round(w, 1))
    return res

def draw_pin(c, x, y, P, u=1.0, a=1.0, scale=1.0, ring=True):
    r = 5.6 * u * scale
    c.save()
    if ring:
        c.new_path(); c.arc(x, y, 13 * u * scale, 0, 2 * math.pi); c.set_source_rgba(*P['accent'], .75 * a); c.set_line_width(1.1 * u)
        c.set_dash([2.6 * u, 2.6 * u]); c.stroke(); c.set_dash([])
    c.new_path(); c.arc(x + .9 * u, y + 1.2 * u, r + 1.6 * u, 0, 2 * math.pi); c.set_source_rgba(0, 0, 0, .22 * a); c.fill()
    c.new_path(); c.arc(x, y, r + 2.1 * u, 0, 2 * math.pi); c.set_source_rgba(*P['halo'], .98 * a); c.fill()
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(*P['accent'], a); c.fill()
    c.new_path(); c.arc(x, y, r * .38, 0, 2 * math.pi); c.set_source_rgba(*P['halo'], a); c.fill()
    c.restore()

def draw_label(c, lab, name, P, u=1.0, a=1.0, size=22, dy=0):
    font(c, size * u, bold=True)
    halo_text(c, lab['x'] * u, (lab['y'] + dy) * u, name, P['ink'], P['halo'], 5.0 * u, lab['anchor'], a)

def draw_plaque(c, story, P, u=1.0, a=1.0, sub=None):
    m = MARGIN; sub = sub or FOOT
    w = max(text_w(story['title'], 25, True), text_w(sub, 12.5, False)) + 40
    x, y, h = (m + 10) * u, (m + 10) * u, 60 * u
    c.save(); c.new_path(); c.rectangle(x, y, w * u, h); c.set_source_rgba(*P['plate'], .93 * a); c.fill()
    c.rectangle(x + 4 * u, y + 4 * u, w * u - 8 * u, h - 8 * u); c.set_source_rgba(*P['plate_sub'], .7 * a); c.set_line_width(.8 * u); c.stroke()
    font(c, 25 * u, bold=True); c.set_source_rgba(*P['plate_ink'], a); c.move_to(x + 20 * u, y + 29 * u); c.show_text(story['title'])
    font(c, 12.5 * u, italic=True); c.set_source_rgba(*P['plate_sub'], a); c.move_to(x + 20 * u, y + 47 * u); c.show_text(sub)
    c.restore()

def finish_base(img, view, tone, rose=True, scale=True, miles=False):
    """engraved furniture: compass rose and scale bar"""
    W, H = view.W, view.H; u = W / 1280.0; P = PAL[tone]
    buf, surf, c = atlas.to_ctx(img)
    if rose: atlas.compass_rose(c, W - (MARGIN + 74) * u, H - (MARGIN + 76) * u, 46 * u, P, u, .92)
    if scale: atlas.scale_bar(c, (MARGIN + 26) * u, H - (MARGIN + 30) * u, view, P, u, target_px=170 * u, miles=miles)
    surf.flush()
    return atlas.from_buf(buf, W, H)
