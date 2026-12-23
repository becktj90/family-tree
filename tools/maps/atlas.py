#!/usr/bin/env python3
"""Archival shaded-relief atlas renderer for the family tree maps and films.

Everything is drawn from public-domain data, with no API keys:
  * relief: AWS / Mapzen "Terrarium" elevation tiles (SRTM, GMTED, ETOPO1), hill-shaded here
  * vectors: Natural Earth 10m (land, lakes, rivers, countries, states, US counties)
Run tools/maps/fetch_data.sh first. Outputs are plain images, so the site needs no tiles, JS libraries or keys.
"""
import os, json, math, urllib.request, concurrent.futures as cf, time
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import cairocffi as cairo

CACHE = os.environ.get('ATLAS_CACHE', '/workspace/maps-work/cache')
DATA = os.environ.get('ATLAS_DATA', '/workspace/maps-work/data')
os.makedirs(CACHE + '/tiles', exist_ok=True)
D2R = math.pi / 180

# ---------------------------------------------------------------- palettes
def rgb(h): return tuple(int(h[i:i+2], 16) / 255 for i in (1, 3, 5))
PAL = {
  'paper': dict(land_lo=rgb('#eee2c4'), land_hi=rgb('#cdb287'), sea_hi=rgb('#c3d0c6'), sea_lo=rgb('#9db5b3'),
                paper=rgb('#f2e9d4'), ink=rgb('#3a2a1c'), line=rgb('#4d6f78'), border=rgb('#8f3b1b'), border1=rgb('#7a6247'),
                river=rgb('#5f8a97'), accent=rgb('#8f3b1b'), halo=rgb('#f6efdc'), shade=0.55, plate=rgb('#2c2218'), plate_ink=rgb('#f6efdc'), plate_sub=rgb('#e3b66a')),
  'light': dict(land_lo=rgb('#f4f1ea'), land_hi=rgb('#d9d0bd'), sea_hi=rgb('#d5e1e6'), sea_lo=rgb('#b4c8d2'),
                paper=rgb('#fbfaf6'), ink=rgb('#1f1b16'), line=rgb('#4f7a8c'), border=rgb('#7d2f14'), border1=rgb('#6b6458'),
                river=rgb('#4f7a8c'), accent=rgb('#7d2f14'), halo=rgb('#ffffff'), shade=0.5, plate=rgb('#1f1b16'), plate_ink=rgb('#fffdf9'), plate_sub=rgb('#e8c98a')),
  'navy': dict(land_lo=rgb('#3a4b5b'), land_hi=rgb('#6c7a80'), sea_hi=rgb('#17293b'), sea_lo=rgb('#0c1826'),
               paper=rgb('#0e1b2a'), ink=rgb('#e6d6b2'), line=rgb('#3f6a86'), border=rgb('#e0a35d'), border1=rgb('#9aa8ad'),
               river=rgb('#6c9bb2'), accent=rgb('#f0b565'), halo=rgb('#0e1b2a'), shade=0.65, plate=rgb('#0a121c'), plate_ink=rgb('#f4e6c4'), plate_sub=rgb('#f0b565')),
}

# ---------------------------------------------------------------- projection
class View:
    """Albers conic view: centre (clon, clat) at the middle of a W x H canvas, ppd pixels per degree of latitude."""
    def __init__(s, clon, clat, ppd, W, H, lat1=None, lat2=None, margin=0):
        s.clon, s.clat, s.ppd, s.W, s.H, s.margin = clon, clat, ppd, W, H, margin
        span = H / ppd
        s.lat1 = clat - span / 6 if lat1 is None else lat1
        s.lat2 = clat + span / 6 if lat2 is None else lat2
        if abs(s.lat2 - s.lat1) < 0.5: s.lat1, s.lat2 = clat - .25, clat + .25
        p1, p2, p0 = s.lat1 * D2R, s.lat2 * D2R, clat * D2R
        s.n = (math.sin(p1) + math.sin(p2)) / 2
        s.C = math.cos(p1) ** 2 + 2 * s.n * math.sin(p1)
        s.rho0 = math.sqrt(s.C - 2 * s.n * math.sin(p0)) / s.n
        s.k = ppd / D2R  # pixels per unit-sphere radian
        s.zoom = 1.0; s.cx = W / 2; s.cy = H / 2
        s.x0, s.y0 = s._raw(clon, clat)
    def _raw(s, lon, lat):
        lon = np.asarray(lon, float); lat = np.asarray(lat, float)
        rho = np.sqrt(np.maximum(s.C - 2 * s.n * np.sin(lat * D2R), 0)) / s.n
        th = s.n * (lon - s.clon) * D2R
        return rho * np.sin(th), s.rho0 - rho * np.cos(th)
    def fwd(s, lon, lat):
        x, y = s._raw(lon, lat)
        return s.cx + (x - s.x0) * s.k * s.zoom, s.cy - (y - s.y0) * s.k * s.zoom
    def inv(s, px, py):
        x = (np.asarray(px, float) - s.cx) / (s.k * s.zoom) + s.x0
        y = -(np.asarray(py, float) - s.cy) / (s.k * s.zoom) + s.y0
        dy = s.rho0 - y
        rho = np.sqrt(x * x + dy * dy)
        th = np.arctan2(x, dy)
        sinphi = np.clip((s.C - (rho * s.n) ** 2) / (2 * s.n), -1, 1)
        return s.clon + th / s.n / D2R, np.arcsin(sinphi) / D2R
    def bbox(s, pad=0.05):
        xs = np.linspace(0, s.W, 40); ys = np.linspace(0, s.H, 24)
        gx, gy = np.meshgrid(xs, ys)
        lon, lat = s.inv(gx, gy)
        dl, dt = (lon.max() - lon.min()) * pad, (lat.max() - lat.min()) * pad
        return lon.min() - dl, lat.min() - dt, lon.max() + dl, lat.max() + dt
    def at(s, cx_deg, cy_deg, zoom=None, ppd=None):
        """new view sharing this projection but with another centre / zoom"""
        v = View.__new__(View); v.__dict__.update(s.__dict__)
        if ppd is not None: v.k = ppd / D2R; v.zoom = 1.0
        elif zoom is not None: v.zoom = zoom
        v.x0, v.y0 = s._raw(cx_deg, cy_deg)
        return v
    def m_per_px(s):
        return 6371000.0 / (s.k * s.zoom)

# ---------------------------------------------------------------- elevation
def merc(lon, lat, z):
    n = 256 * 2 ** z
    lat = np.clip(lat, -85.05, 85.05)
    x = (np.asarray(lon, float) + 180) / 360 * n
    y = (1 - np.arcsinh(np.tan(np.asarray(lat, float) * D2R)) / math.pi) / 2 * n
    return x, y
def get_tile(z, x, y):
    f = f'{CACHE}/tiles/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
        for a in range(4):
            try:
                data = urllib.request.urlopen(url, timeout=60).read(); open(f, 'wb').write(data); break
            except Exception as e:
                if a == 3: raise
                time.sleep(1 + a)
    im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    return im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
class Mosaic:
    def __init__(s, bbox, z):
        lon0, lat0, lon1, lat1 = bbox
        s.z = z
        xa, ya = merc(lon0, lat1, z); xb, yb = merc(lon1, lat0, z)
        s.tx0, s.ty0 = int(xa // 256), int(ya // 256); tx1, ty1 = int(xb // 256), int(yb // 256)
        n = 2 ** z
        s.tx0 = max(0, s.tx0 - 1); s.ty0 = max(0, s.ty0 - 1); tx1 = min(n - 1, tx1 + 1); ty1 = min(n - 1, ty1 + 1)
        coords = [(tx, ty) for ty in range(s.ty0, ty1 + 1) for tx in range(s.tx0, tx1 + 1)]
        with cf.ThreadPoolExecutor(8) as ex: tiles = list(ex.map(lambda c: get_tile(z, c[0], c[1]), coords))
        W = tx1 - s.tx0 + 1; H = ty1 - s.ty0 + 1
        s.arr = np.zeros((H * 256, W * 256), np.float32)
        for (tx, ty), t in zip(coords, tiles):
            s.arr[(ty - s.ty0) * 256:(ty - s.ty0 + 1) * 256, (tx - s.tx0) * 256:(tx - s.tx0 + 1) * 256] = t
    def sample(s, lon, lat, order=3):
        x, y = merc(lon, lat, s.z)
        return ndi.map_coordinates(s.arr, [y - s.ty0 * 256 - .5, x - s.tx0 * 256 - .5], order=order, mode='nearest', prefilter=False if order <= 1 else True)
def auto_z(ppd, cap=10):
    return int(min(cap, max(3, math.ceil(math.log2(max(ppd, 1) * 0.85 / 0.711)))))

# ---------------------------------------------------------------- vectors
_cache = {}
def load(name):
    if name not in _cache:
        _cache[name] = json.load(open(f'{DATA}/{name}.geojson'))['features']
    return _cache[name]
def rings_of(geom):
    if not geom: return []
    t, c = geom['type'], geom['coordinates']
    if t == 'Polygon': return [[np.array(r) for r in c]]
    if t == 'MultiPolygon': return [[np.array(r) for r in p] for p in c]
    return []
def lines_of(geom):
    if not geom: return []
    t, c = geom['type'], geom['coordinates']
    if t == 'LineString': return [np.array(c)]
    if t == 'MultiLineString': return [np.array(l) for l in c]
    return []
def hit(a, bb):
    return not (a[:, 0].max() < bb[0] or a[:, 0].min() > bb[2] or a[:, 1].max() < bb[1] or a[:, 1].min() > bb[3])
def polys(name, bb, filt=None):
    out = []
    for f in load(name):
        if filt and not filt(f['properties']): continue
        for p in rings_of(f['geometry']):
            if hit(p[0], bb): out.append((f['properties'], p))
    return out
def lines(name, bb, filt=None):
    out = []
    for f in load(name):
        if filt and not filt(f['properties']): continue
        for l in lines_of(f['geometry']):
            if len(l) > 1 and hit(l, bb): out.append((f['properties'], l))
    return out

def path_poly(ctx, view, poly):
    for ring in poly:
        x, y = view.fwd(ring[:, 0], ring[:, 1])
        ctx.move_to(x[0], y[0])
        for a, b in zip(x[1:], y[1:]): ctx.line_to(a, b)
        ctx.close_path()
def path_line(ctx, view, l):
    x, y = view.fwd(l[:, 0], l[:, 1])
    ctx.move_to(x[0], y[0])
    for a, b in zip(x[1:], y[1:]): ctx.line_to(a, b)

# ---------------------------------------------------------------- cairo helpers
def new_surface(W, H):
    buf = bytearray(W * H * 4)
    return buf, cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, W, H)
def surface_to_np(buf, W, H):
    a = np.frombuffer(buf, np.uint8).reshape(H, W, 4)
    return a[..., [2, 1, 0, 3]].copy()
def mask_from(W, H, draw):
    buf = bytearray(W * H * 4)
    s = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(s); draw(c); s.flush()
    return np.frombuffer(buf, np.uint8).reshape(H, W, 4)[..., 3].astype(np.float32) / 255
def font(ctx, size, bold=False, italic=False, sc=False):
    ctx.select_font_face('Alegreya SC' if sc else 'Alegreya', cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
def sans(ctx, size, bold=False):
    ctx.select_font_face('Atkinson Hyperlegible Next', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
def halo_text(ctx, x, y, text, fill, halo, hw, anchor='start', alpha=1.0):
    ext = ctx.text_extents(text)
    if anchor == 'middle': x -= ext[4] / 2
    elif anchor == 'end': x -= ext[4]
    ctx.save(); ctx.new_path(); ctx.move_to(x, y); ctx.text_path(text)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_width(hw)
    ctx.set_source_rgba(*halo, 0.92 * alpha); ctx.stroke_preserve()
    ctx.set_source_rgba(*fill, alpha); ctx.fill(); ctx.restore()
    return x, ext[4]

def lerp(a, b, t):
    t = t[..., None]; return np.array(a) * (1 - t) + np.array(b) * t

# ---------------------------------------------------------------- relief + base map
def nice_step(span):
    for st in (0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 15, 20, 30):
        if span / st <= 10: return st
    return 30

def render_base(view, tone='paper', mosaic=None, opts=None):
    """Return an RGB uint8 array: shaded relief, water lines, rivers, borders, graticule, neatline. No pins or labels."""
    o = dict(counties=None, ve=3.0, frame=True, rose=True, scalebar=True, graticule=True, states=True, rivers=True,
             highlight=None, grain=1.0, vignette=1.0, sea_lines=True, borders=True)
    o.update(opts or {})
    P = PAL[tone]; W, H = view.W, view.H; u = W / 1280.0
    m = int(round(view.margin)) if view.margin else 0
    bb = view.bbox(0.08)
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32) + .5, np.arange(H, dtype=np.float32) + .5)
    lon, lat = view.inv(gx, gy)
    if mosaic is None: mosaic = Mosaic(bb, auto_z(view.ppd * view.zoom))
    elev = mosaic.sample(lon, lat, order=3 if view.ppd * view.zoom > 60 else 1)
    # land / water masks (antialiased)
    land_polys = polys('ne_10m_land', bb)
    lake_polys = polys('ne_10m_lakes', bb)
    def d_land(c):
        c.set_source_rgba(0, 0, 0, 1)
        for _, p in land_polys: path_poly(c, view, p)
        c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.fill()
    def d_lake(c):
        c.set_source_rgba(0, 0, 0, 1)
        for _, p in lake_polys: path_poly(c, view, p)
        c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.fill()
    land = mask_from(W, H, d_land); lake = mask_from(W, H, d_lake)
    land_m = np.clip(land - lake, 0, 1)
    # hillshade on land (ocean and lakes are flat)
    e = np.where(land > .5, np.maximum(elev, 0), 0).astype(np.float32)
    mpp = view.m_per_px()
    sig = max(0.6, 0.7 * (mpp / 1000.0) ** -0.0)  # light smoothing keeps coarse tiles from stair-stepping
    es = ndi.gaussian_filter(e, max(1.1 * u, 500.0 / mpp))
    gy_, gx_ = np.gradient(es)
    g90 = float(np.percentile(np.hypot(gx_, gy_) / mpp, 90)) + 1e-4
    ve = float(np.clip(0.5 / g90, 1.2, o['ve'] * 2))
    dzdx = gx_ / mpp * ve; dzdy = gy_ / mpp * ve
    slope = np.arctan(np.hypot(dzdx, dzdy)); aspect = np.arctan2(dzdy, -dzdx)
    def hs(az, alt):
        az = (360 - az + 90) * D2R; alt *= D2R
        return np.clip(np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect), 0, 1)
    shade = 0.62 * hs(315, 42) + 0.23 * hs(270, 36) + 0.15 * hs(0, 50)
    flat = 0.62 * math.sin(42 * D2R) + 0.23 * math.sin(36 * D2R) + 0.15 * math.sin(50 * D2R)
    rel = shade - flat   # 0 on flat ground
    # land tint by height
    t = np.clip(np.sqrt(np.maximum(e, 0) / 2200.0), 0, 1)
    land_rgb = lerp(P['land_lo'], P['land_hi'], t)
    land_rgb = land_rgb * (1 + P['shade'] * 2.2 * rel[..., None])
    # sea tint by depth
    depth = ndi.gaussian_filter(np.clip(-elev, 0, 4500) / 4500.0, 3 * u)
    sea_rgb = lerp(P['sea_hi'], P['sea_lo'], np.sqrt(depth) * 0.9)
    sea_rgb = np.where((lake > .5)[..., None], np.array(P['sea_hi']) * 0.97, sea_rgb)
    base = land_rgb * land_m[..., None] + sea_rgb * (1 - land_m[..., None])
    # engraved coastal water lines
    if o['sea_lines']:
        dist = ndi.distance_transform_edt(land_m < 0.5).astype(np.float32)
        sp = 6.5 * u
        ph = dist / sp
        n = np.floor(ph + .5); fr = (ph - n) * sp
        w = 0.62 * u
        inten = np.exp(-(fr / w) ** 2) * (n >= 1) * (n <= 6) * np.clip(1.0 - n / 7.5, 0, 1) * 0.55
        inten = inten * (1 - land_m)
        base = base * (1 - inten[..., None]) + np.array(P['line']) * inten[..., None]
    # paper grain, mottling, vignette
    rng = np.random.default_rng(7)
    g1 = ndi.gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 0.8 * u)
    g2 = ndi.gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 38 * u)
    g1 /= g1.std() + 1e-6; g2 /= g2.std() + 1e-6
    gr = o['grain']
    base = base * (1 + gr * (0.018 * g1 + 0.022 * g2))[..., None]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r2 = ((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2
    vig = 1 - o['vignette'] * (0.16 * np.clip(r2 - 0.25, 0, 1.3))
    if tone == 'navy': base = base * vig[..., None]
    else: base = base * (vig[..., None] * np.array([1.0, 0.985, 0.95]) ** (o['vignette'] * np.clip(r2 - .3, 0, 1.3))[..., None])
    base = np.clip(base, 0, 1)
    # --- vector layers with cairo
    arr = np.dstack([base[..., 2], base[..., 1], base[..., 0], np.ones_like(base[..., 0])])
    buf = bytearray((arr * 255).astype(np.uint8).tobytes())
    surf = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(surf); c.set_antialias(cairo.ANTIALIAS_BEST)
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    if o['highlight']:
        for p in o['highlight']:
            c.new_path(); path_poly(c, view, p); c.set_source_rgba(*P['accent'], 0.16); c.fill_preserve()
            c.set_source_rgba(*P['accent'], 0.85); c.set_line_width(1.5 * u); c.set_dash([5 * u, 3 * u]); c.stroke(); c.set_dash([])
    if o['rivers']:
        rl = lines('ne_10m_rivers_lake_centerlines', bb) + (lines('ne_10m_rivers_north_america', bb) if bb[0] < -50 else []) + (lines('ne_10m_rivers_europe', bb) if bb[2] > -15 and bb[0] < 60 else [])
        seen = set()
        for pr, l in rl:
            key = (pr.get('name') or pr.get('NAME') or '', len(l))
            sr = pr.get('scalerank', 6) or 6
            wd = max(0.35, (7 - min(sr, 8)) * 0.22) * u
            if view.ppd * view.zoom < 30 and sr > 5: continue
            if view.ppd * view.zoom < 90 and sr > 7: continue
            c.new_path(); path_line(c, view, l); c.set_source_rgba(*P['river'], 0.78); c.set_line_width(wd); c.stroke()
    for _, p in lake_polys:
        c.new_path(); path_poly(c, view, p); c.set_source_rgba(*P['line'], 0.65); c.set_line_width(0.7 * u); c.stroke()
    if o['states']:
        for pr, l in lines('ne_10m_admin_1_states_provinces_lines', bb):
            if pr.get('adm0_name') and pr.get('adm0_name') not in ('United States of America', 'Canada', 'Mexico', 'Germany', 'Poland', 'United Kingdom', 'France'): continue
            c.new_path(); path_line(c, view, l); c.set_source_rgba(*P['halo'], 0.5); c.set_line_width(3.2 * u); c.stroke_preserve()
            c.set_source_rgba(*P['border1'], 0.9); c.set_line_width(0.95 * u)
            c.set_dash([5 * u, 2.5 * u, 1 * u, 2.5 * u]); c.stroke(); c.set_dash([])
    if o['counties']:
        for _, p in o['counties']:
            c.new_path(); path_poly(c, view, p); c.set_source_rgba(*P['border1'], 0.30); c.set_line_width(0.55 * u); c.stroke()
    for pr, l in (lines('ne_10m_admin_0_boundary_lines_land', bb) if o['borders'] else []):
        c.new_path(); path_line(c, view, l)
        c.set_source_rgba(*P['halo'], 0.55); c.set_line_width(4.0 * u); c.stroke_preserve()
        c.set_source_rgba(*P['border'], 0.85); c.set_line_width(1.25 * u); c.set_dash([7 * u, 2.5 * u, 1.2 * u, 2.5 * u]); c.stroke(); c.set_dash([])
    # coastline ink
    for _, p in land_polys:
        c.new_path(); path_poly(c, view, p); c.set_source_rgba(*P['ink'], 0.80); c.set_line_width(1.05 * u); c.stroke()
    # graticule
    x0, y0, x1, y1 = (m, m, W - m, H - m) if m else (0, 0, W, H)
    lon_a, lat_a = view.inv(np.array([x0, x1, x0, x1, (x0 + x1) / 2]), np.array([y0, y0, y1, y1, (y0 + y1) / 2]))
    dl0, dl1 = lon_a.min(), lon_a.max(); dt0, dt1 = lat_a.min(), lat_a.max()
    step = nice_step(max(dl1 - dl0, (dt1 - dt0) * 1.5))
    c.save(); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.clip()
    glon = [math.floor(dl0 / step) * step + i * step for i in range(int((dl1 - dl0) / step) + 3)]
    glat = [math.floor(dt0 / step) * step + i * step for i in range(int((dt1 - dt0) / step) + 3)]
    if o['graticule']:
        c.set_source_rgba(*P['ink'], 0.30 if tone != 'navy' else 0.26); c.set_line_width(0.6 * u)
        for lo in glon:
            la = np.linspace(dt0 - 2, dt1 + 2, 120); px, py = view.fwd(np.full_like(la, lo), la)
            c.new_path(); c.move_to(px[0], py[0]); [c.line_to(a, b) for a, b in zip(px[1:], py[1:])]; c.stroke()
        for la in glat:
            lo = np.linspace(dl0 - 2, dl1 + 2, 160); px, py = view.fwd(lo, np.full_like(lo, la))
            c.new_path(); c.move_to(px[0], py[0]); [c.line_to(a, b) for a, b in zip(px[1:], py[1:])]; c.stroke()
    c.restore()
    if o['frame'] and m:
        # paper margin with a double neatline and degree ticks
        c.set_source_rgb(*P['paper']); c.rectangle(0, 0, W, H); c.rectangle(x0, y0, x1 - x0, y1 - y0)
        c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.fill()
        c.set_fill_rule(cairo.FILL_RULE_WINDING)
        c.set_source_rgba(*P['ink'], 0.95); c.set_line_width(1.8 * u); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.stroke()
        c.set_line_width(0.8 * u); c.rectangle(x0 - 5 * u, y0 - 5 * u, x1 - x0 + 10 * u, y1 - y0 + 10 * u); c.stroke()
        font(c, 11.5 * u, italic=True)
        def lab(v, hemi):
            return f"{abs(v):g}\u00b0{hemi}"
        for lo in glon:
            la = np.linspace(dt0 - 2, dt1 + 2, 400); px, py = view.fwd(np.full_like(la, lo), la)
            # intersections with top and bottom edges
            for edge_y, sgn in ((y0, -1), (y1, 1)):
                i = np.where(np.diff(np.sign(py - edge_y)) != 0)[0]
                if len(i):
                    k = i[0]; f = (edge_y - py[k]) / (py[k + 1] - py[k]); xx_ = px[k] + f * (px[k + 1] - px[k])
                    if x0 + 24 * u < xx_ < x1 - 24 * u:
                        c.set_source_rgba(*P['ink'], 0.95); c.set_line_width(1.1 * u); c.move_to(xx_, edge_y); c.line_to(xx_, edge_y + sgn * 6 * u * (-1)); c.stroke()
                        t = lab(lo, 'E' if lo >= 0 else 'W'); ex = c.text_extents(t)
                        c.move_to(xx_ - ex[4] / 2, edge_y - 9 * u if sgn < 0 else edge_y + 16 * u); c.show_text(t)
        for la in glat:
            lo = np.linspace(dl0 - 2, dl1 + 2, 400); px, py = view.fwd(lo, np.full_like(lo, la))
            for edge_x, sgn in ((x0, -1), (x1, 1)):
                i = np.where(np.diff(np.sign(px - edge_x)) != 0)[0]
                if len(i):
                    k = i[0]; f = (edge_x - px[k]) / (px[k + 1] - px[k]); yy_ = py[k] + f * (py[k + 1] - py[k])
                    if y0 + 24 * u < yy_ < y1 - 24 * u:
                        c.set_source_rgba(*P['ink'], 0.95); c.set_line_width(1.1 * u); c.move_to(edge_x, yy_); c.line_to(edge_x - sgn * 6 * u, yy_); c.stroke()
                        t = lab(la, 'N' if la >= 0 else 'S'); ex = c.text_extents(t)
                        c.save(); c.translate(edge_x + (-10 * u if sgn < 0 else 18 * u), yy_ + ex[4] / 2); c.rotate(-math.pi / 2 if sgn < 0 else -math.pi / 2); c.move_to(0, 0); c.show_text(t); c.restore()
    surf.flush()
    out = np.frombuffer(buf, np.uint8).reshape(H, W, 4)[..., [2, 1, 0]].copy()
    return out

# ---------------------------------------------------------------- engraved furniture (drawn on top of an RGB array)
def to_ctx(img):
    H, W = img.shape[:2]
    a = np.dstack([img[..., 2], img[..., 1], img[..., 0], np.full((H, W), 255, np.uint8)])
    buf = bytearray(a.tobytes())
    surf = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(surf); c.set_antialias(cairo.ANTIALIAS_BEST)
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    return buf, surf, c
def from_buf(buf, W, H):
    return np.frombuffer(buf, np.uint8).reshape(H, W, 4)[..., [2, 1, 0]].copy()

def compass_rose(c, cx, cy, r, P, u=1.0, alpha=1.0):
    ink, pale = P['ink'], P['halo']
    c.save(); c.translate(cx, cy)
    for rad, w, a in ((r * 1.0, 1.2, .9), (r * .78, .7, .7), (r * .52, .6, .6)):
        c.new_path(); c.arc(0, 0, rad, 0, 2 * math.pi); c.set_source_rgba(*ink, a * alpha); c.set_line_width(w * u); c.stroke()
    for i in range(72):  # tick ring
        a = i * math.pi / 36; l = r * (0.07 if i % 6 == 0 else 0.035)
        c.move_to(math.sin(a) * r, -math.cos(a) * r); c.line_to(math.sin(a) * (r - l), -math.cos(a) * (r - l))
        c.set_line_width(0.6 * u); c.set_source_rgba(*ink, .8 * alpha); c.stroke()
    def spike(a, ln, wd, fill_dark):
        ca, sa = math.cos(a), math.sin(a)
        tip = (sa * ln, -ca * ln); left = (math.sin(a - math.pi / 2) * wd, -math.cos(a - math.pi / 2) * wd)
        right = (math.sin(a + math.pi / 2) * wd, -math.cos(a + math.pi / 2) * wd)
        c.new_path(); c.move_to(*tip); c.line_to(*left); c.line_to(0, 0); c.close_path(); c.set_source_rgba(*(ink if fill_dark else pale), alpha); c.fill_preserve()
        c.set_source_rgba(*ink, alpha); c.set_line_width(0.7 * u); c.stroke()
        c.new_path(); c.move_to(*tip); c.line_to(*right); c.line_to(0, 0); c.close_path(); c.set_source_rgba(*(pale if fill_dark else ink), alpha); c.fill_preserve()
        c.set_source_rgba(*ink, alpha); c.set_line_width(0.7 * u); c.stroke()
    for k in range(4): spike(k * math.pi / 2 + math.pi / 4, r * .62, r * .09, k % 2 == 0)
    for k in range(4): spike(k * math.pi / 2, r * .98, r * .13, True)
    c.new_path(); c.arc(0, 0, r * .045, 0, 2 * math.pi); c.set_source_rgba(*pale, alpha); c.fill_preserve(); c.set_source_rgba(*ink, alpha); c.set_line_width(.7 * u); c.stroke()
    font(c, r * .34, bold=True); c.set_source_rgba(*ink, alpha)
    ex = c.text_extents('N'); c.move_to(-ex[4] / 2, -r * 1.06); c.show_text('N')
    c.restore()

def nice_len(km):
    for v in (1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000):
        if v >= km: return v
    return 5000
def scale_bar(c, x, y, view, P, u=1.0, target_px=170, miles=False):
    """alternating bar in miles and kilometres at the view centre latitude"""
    lat = view.clat
    px_per_km = view.k * view.zoom * (1 / 6371.0) * (1.0)  # unit-sphere radian = 6371 km, Albers is near-true on the standard parallels
    px_per_km *= 1.0
    if miles: px_per_km *= 1.609344
    km = nice_len(target_px / px_per_km * 0.9)
    segs = 4 if km in (1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000) else 5
    if km % 4: segs = 5 if km % 5 == 0 else 2
    w = km * px_per_km; seg = w / segs; h = 4.5 * u
    for i in range(segs):
        c.rectangle(x + i * seg, y, seg, h); c.set_source_rgba(*(P['ink'] if i % 2 == 0 else P['halo']), 0.95); c.fill_preserve()
        c.set_source_rgba(*P['ink'], 1); c.set_line_width(.8 * u); c.stroke()
    font(c, 11 * u, italic=True); c.set_source_rgba(*P['ink'], 1)
    for i in range(segs + 1):
        t = f"{km * i / segs:g}"; ex = c.text_extents(t); c.move_to(x + i * seg - ex[4] / 2, y - 3 * u); c.show_text(t)
    t = 'miles' if miles else 'kilometres'; c.move_to(x, y + h + 12 * u); c.show_text(t)
    return w
