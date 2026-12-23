#!/usr/bin/env python3
"""Re-render the map scenes of the eleven_v4 film cuts with the archival atlas look, without touching audio.

 film_maps.py <slug> <lang> [--limit N]

The picture timeline is the same one tools/cinema/eleven_v4/build.py uses (original frames re-timed to the narration),
so every untouched frame is identical to the cut already on main. Replaced frames come from the original-timeline map
frames rendered here. The audio stream is copied byte for byte from the existing cut: no TTS call, no re-encode.
Paths follow the production archive: W (cues + alignment), REPO (checkout), OLD (the cut currently on main)."""
import os, sys, json, re, subprocess as sp
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
W = os.environ.get('FT_V4WORK', '/workspace/ft-v4work')
REPO = os.environ.get('FT_REPO', '/workspace/family-tree-maps')
OLD = os.environ.get('FT_OLD', '/workspace/maps-work/old-v4')
FIELD = ['ball', 'before', 'brewer', 'daughdrill', 'draft', 'givens', 'ohio', 'parish', 'ruby']
ROUTE = ['crossing-map-1881', 'tovar-road']

def run(cmd, **k): return sp.run(cmd, check=True, **k)
def probe(f, entry, sel=None):
    c = ['ffprobe', '-v', 'error'] + (['-select_streams', sel] if sel else []) + ['-show_entries', entry, '-of', 'csv=p=0', f]
    return sp.check_output(c, text=True).strip()
def orig_path(slug):
    for d in ('assets/field-f46978', 'assets/films'):
        if os.path.exists(f'{REPO}/{d}/{slug}.mp4'): return f'{REPO}/{d}/{slug}.mp4'
def cues(slug, lang):
    out = []
    for b in open(f'{W}/pr62/assets/documentary/{slug}.{lang}.vtt', encoding='utf8').read().split('\n\n'):
        ls = [l for l in b.strip().split('\n') if l]
        if not ls or ls[0] == 'WEBVTT': continue
        t = [l for l in ls if '-->' in l][0]; a, bb = t.split(' --> ')
        def sec(x): h, m, s = x.split(':'); return int(h) * 3600 + int(m) * 60 + float(s)
        out.append((sec(a), sec(bb), ' '.join(l for l in ls if '-->' not in l)))
    return out

def timemap(slug, lang):
    """same maths as build.py: returns (source frame index for every output frame, fps, original frame count)"""
    src = orig_path(slug)
    fps = eval(probe(src, 'stream=r_frame_rate', 'v:0')); odur = float(probe(src, 'format=duration'))
    cs = cues(slug, lang)
    al = json.load(open(f'{W}/audio/{slug}.{lang}.align.json'))['alignment']
    st, en = al['character_start_times_seconds'], al['character_end_times_seconds']
    pos = 0; new = []
    for (a, b, t) in cs:
        i0 = pos; i1 = pos + len(t); pos = i1 + 1
        new.append((st[i0], en[i1 - 1]))
    narr_dur = float(probe(f'{W}/audio/{slug}.{lang}.mp3', 'format=duration'))
    D = cs[0][0]
    last_end_new = D + new[-1][1]
    tail = max(2.2, odur - cs[-1][1])
    T = max(last_end_new + tail, D + narr_dur + 0.6)
    shifts = [0.0] * len(cs); extra = max(0.0, odur / 1.2 - T)
    ends = [i for i in range(1, len(cs)) if re.search(r'[.!?:\u2026]["\u201d\u00bb)]*$', cs[i - 1][2])]
    if extra > 0 and ends:
        per = extra / len(ends); acc = 0.0
        for i in range(len(cs)):
            if i in ends: acc += per
            shifts[i] = acc
        T += extra
    else: extra = 0.0
    ao = [0.0] + [c[0] for c in cs] + [odur]; an = [0.0] + [D + n[0] + shifts[i] for i, n in enumerate(new)] + [T]
    for i in range(1, len(ao)):
        if ao[i] <= ao[i - 1] + 0.05: ao[i] = ao[i - 1] + 0.05
        if an[i] <= an[i - 1] + 0.05: an[i] = an[i - 1] + 0.05
    h = 1 / fps; N = int(round(T * fps))
    t = np.arange(N) * h
    o = np.interp(t, an, ao)
    sp_ = np.gradient(o, h)
    sig = 1.4 / h; k = np.arange(-int(4 * sig), int(4 * sig) + 1); g = np.exp(-.5 * (k / sig) ** 2); g /= g.sum()
    pad = np.pad(sp_, (len(k) // 2, len(k) // 2), mode='edge'); sm = np.convolve(pad, g, mode='valid')[:N]
    sm = np.clip(sm, 0.55, 1.6)
    o2 = np.concatenate([[0], np.cumsum(sm[:-1]) * h])
    o2 = o2 * ((odur - 0.0) / (o2[-1] + sm[-1] * h)) if o2[-1] > odur else o2
    o2 = np.minimum(o2, odur - 1 / fps)
    sidx = np.clip(np.round(o2 * fps).astype(int), 0, int(round(odur * fps)) - 1)
    return sidx, fps, int(round(odur * fps))

def to_yuv(rgb_frames):
    """list of HxWx3 uint8 -> list of raw yuv420p frames (same swscale conversion the original pipeline used)"""
    if not rgb_frames: return []
    h, w = rgb_frames[0].shape[:2]
    raw = b''.join(f.tobytes() for f in rgb_frames)
    out = sp.run(['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], input=raw, capture_output=True, check=True).stdout
    fs = w * h * 3 // 2
    return [out[i * fs:(i + 1) * fs] for i in range(len(rgb_frames))]

def compose(slug, lang, repl, out, limit=None):
    """repl: {original frame index: HxWx3 RGB uint8}. Writes out (video from the re-timed picture, audio copied from OLD)."""
    sidx, fps, nfr = timemap(slug, lang)
    src = orig_path(slug); w = int(probe(src, 'stream=width', 'v:0')); hgt = int(probe(src, 'stream=height', 'v:0')); fs = w * hgt * 3 // 2
    keys = sorted(repl); yuv = dict(zip(keys, to_yuv([repl[k] for k in keys])))
    old = f'{OLD}/{slug}-{lang}.mp4'
    dec = sp.Popen(['ffmpeg', '-v', 'error', '-i', src, '-an', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=sp.PIPE, bufsize=fs * 4)
    fpsS = f'{fps:g}'
    enc = sp.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{w}x{hgt}', '-r', fpsS, '-i', '-', '-i', old,
                    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', str(int(fps * 3)), '-r', fpsS,
                    '-c:a', 'copy', '-shortest', '-movflags', '+faststart', '-metadata', f'title={slug} ({lang}, ElevenLabs eleven_v4)', out], stdin=sp.PIPE)
    cur = -1; frame = None; n = 0
    for s in sidx:
        while cur < s:
            b = dec.stdout.read(fs)
            if len(b) < fs: break
            frame = b; cur += 1
        enc.stdin.write(yuv.get(int(s), frame)); n += 1
        if limit and n >= limit: break
    enc.stdin.close(); enc.wait(); dec.stdout.close(); dec.terminate()
    assert enc.returncode == 0
    return dict(slug=slug, lang=lang, frames=n, replaced_used=int(sum(1 for s in sidx if int(s) in yuv)), size=os.path.getsize(out))
