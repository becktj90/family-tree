#!/usr/bin/env python3
"""Build one eleven_v4 film cut: build.py <slug> <lang>
Video = the untouched original MP4's picture, re-timed (gentle, smoothed speed changes) so each
caption/scene lines up with the new narration; audio = eleven_v4 narration (-16 LUFS) over a
quiet score from tools/cinema/music.py; WebVTT re-timed from the TTS character alignment."""
import os, sys, json, subprocess as sp, math, re
import numpy as np
import tts
W='/workspace/ft-v4work'; REPO='/workspace/family-tree-eleven-v4'
sys.path.insert(0, REPO+'/tools/cinema')
SLUGS=['ball','beck-line','before','brewer','coppersmith-animated','crossing-map-1881','daughdrill','duarte-line','franc-line','givens','ohio','parish','phillip','ruby','tovar-line','tovar-road','draft']
ORIG={}
for s in SLUGS:
    for d in ('assets/field-f46978','assets/films'):
        if os.path.exists(f'{REPO}/{d}/{s}.mp4'): ORIG[s]=f'{REPO}/{d}/{s}.mp4'
assert len(ORIG)==17
def run(cmd, **k): return sp.run(cmd, check=True, **k)
def probe(f, entry, sel=None):
    c=['ffprobe','-v','error']+(['-select_streams',sel] if sel else [])+['-show_entries',entry,'-of','csv=p=0',f]
    return sp.check_output(c,text=True).strip()
def tc(t):
    i=round(t*1000); return f'{i//3600000:02}:{i//60000%60:02}:{i//1000%60:02}.{i%1000:03}'

def build(slug, lang):
    out_dir=f'{REPO}/assets/documentary/v4'; os.makedirs(out_dir,exist_ok=True)
    tmp=f'{W}/tmp/{slug}.{lang}'; os.makedirs(W+'/tmp',exist_ok=True)
    src=ORIG[slug]
    fps=eval(probe(src,'stream=r_frame_rate','v:0')); odur=float(probe(src,'format=duration'))
    cues=tts.cues(slug,lang)
    al=json.load(open(f'{W}/audio/{slug}.{lang}.align.json'))['alignment']
    st,en=al['character_start_times_seconds'],al['character_end_times_seconds']
    # new cue times (seconds into the narration file)
    pos=0; new=[]
    for (a,b,t) in cues:
        i0=pos; i1=pos+len(t); pos=i1+1
        new.append((st[i0],en[i1-1]))
    narr_dur=float(probe(f'{W}/audio/{slug}.{lang}.mp3','format=duration'))
    D=max(0.8, cues[0][0]-new[0][0])           # narration lead-in = original first-cue time
    D=cues[0][0]
    last_end_new=D+new[-1][1]
    tail=max(2.2, odur-cues[-1][1])
    T=max(last_end_new+tail, D+narr_dur+0.6)
    # If the narration is much shorter than the picture (video would need > 1.2x), add pauses at sentence ends
    shifts=[0.0]*len(cues); extra=max(0.0, odur/1.2 - T)
    ends=[i for i in range(1,len(cues)) if re.search(r'[.!?:…]["”»)]*$',cues[i-1][2])]
    if extra>0 and ends:
        per=extra/len(ends); acc=0.0
        for i in range(len(cues)):
            if i in ends: acc+=per
            shifts[i]=acc
        T+=extra
    else: extra=0.0
    # anchors: original time -> new time
    ao=[0.0]+[c[0] for c in cues]+[odur]; an=[0.0]+[D+n[0]+shifts[i] for i,n in enumerate(new)]+[T]
    # enforce strictly increasing
    for i in range(1,len(ao)):
        if ao[i]<=ao[i-1]+0.05: ao[i]=ao[i-1]+0.05
        if an[i]<=an[i-1]+0.05: an[i]=an[i-1]+0.05
    # piecewise-linear new->orig on a fine grid, smooth the speed
    h=1/fps; N=int(round(T*fps))
    t=np.arange(N)*h
    o=np.interp(t,an,ao)
    sp_=np.gradient(o,h)
    sig=1.4/h; k=np.arange(-int(4*sig),int(4*sig)+1); g=np.exp(-.5*(k/sig)**2); g/=g.sum()
    pad=np.pad(sp_,(len(k)//2,len(k)//2),mode='edge'); sm=np.convolve(pad,g,mode='valid')[:N]
    sm=np.clip(sm,0.55,1.6)
    o2=np.concatenate([[0],np.cumsum(sm[:-1])*h])
    o2=o2*((odur-0.0)/ (o2[-1]+sm[-1]*h)) if o2[-1]>odur else o2   # never run past the end
    o2=np.minimum(o2,odur-1/fps)
    sidx=np.clip(np.round(o2*fps).astype(int),0,int(round(odur*fps))-1)
    speeds=(np.gradient(o2,h))
    # ---- audio ----
    nar=f'{tmp}.nar.wav'; mus=f'{tmp}.score.wav'; mix=f'{tmp}.mix.wav'
    def loud(args_in, filt):
        r=sp.run(['ffmpeg','-hide_banner','-nostats']+args_in+['-af',filt+':print_format=json','-f','null','-'],capture_output=True,text=True)
        m=re.search(r'\{[^{}]*"input_i"[^{}]*\}',r.stderr,re.S); return json.loads(m.group(0))
    SR=48000
    raw=sp.run(['ffmpeg','-v','error','-i',f'{W}/audio/{slug}.{lang}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,dtype=np.float32)
    N_out=int(T*SR)+SR; y=np.zeros(N_out,np.float32)
    cs=[]
    for i,(ns,ne) in enumerate(new):
        if i==0: cs.append(0.0)
        else: cs.append((new[i-1][1]+ns)/2)
    ce=cs[1:]+[len(x)/SR]
    for i in range(len(cues)):
        a=int(cs[i]*SR); b=int(ce[i]*SR); seg=x[a:b].copy()
        f=min(len(seg)//4,int(0.02*SR))
        if f>1 and i>0: seg[:f]*=np.linspace(0,1,f)
        if f>1 and i<len(cues)-1: seg[-f:]*=np.linspace(1,0,f)
        p=int((D+cs[i]+shifts[i])*SR); l=min(len(seg),N_out-p); y[p:p+l]+=seg[:l]
    asm=f'{tmp}.asm.wav'
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le',asm],input=y[:int(T*SR)].tobytes(),check=True)
    pre='aresample=48000,aformat=channel_layouts=stereo,highpass=f=70'
    m=loud(['-i',asm],pre+',loudnorm=I=-17:TP=-2:LRA=9')
    nf=pre+f",loudnorm=I=-17:TP=-2:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,afade=t=in:d=0.06,afade=t=out:st={D+narr_dur+shifts[-1]-0.5:.3f}:d=0.5,apad=whole_dur={T:.3f}"
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',asm,'-af',nf,'-ar','48000','-c:a','pcm_s16le',nar])
    # score (tools/cinema/music.py synth, same engine as the remastered scores)
    from music import score
    cwd=os.getcwd(); os.makedirs(W+'/music',exist_ok=True); os.chdir(W+'/music')
    score(f'{slug}.{lang}', T, SLUGS_SORTED.index(slug)); os.chdir(cwd)
    os.replace(f'{W}/music/{slug}.{lang}.score.wav', mus)
    fc=("[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=-9dB[m];"
        "[0:a]asplit=2[nv][ns];[m][ns]sidechaincompress=threshold=0.015:ratio=6:attack=30:release=500:makeup=1[md];"
        f"[nv][md]amix=inputs=2:normalize=0:duration=first,afade=t=out:st={T-1.6:.3f}:d=1.6[o]")
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',nar,'-i',mus,'-filter_complex',fc,'-map','[o]','-t',f'{T:.3f}','-ar','48000','-c:a','pcm_s16le',mix])
    m2=loud(['-i',mix],'loudnorm=I=-16:TP=-1.5:LRA=11')
    fin=f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m2['input_i']}:measured_TP={m2['input_tp']}:measured_LRA={m2['input_lra']}:measured_thresh={m2['input_thresh']}:offset={m2['target_offset']}:linear=true,alimiter=limit=0.89:level=0"
    final_a=f'{tmp}.final.wav'
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',mix,'-af',fin,'-ar','48000','-c:a','pcm_s16le',final_a])
    # ---- video ----
    w=int(probe(src,'stream=width','v:0')); hgt=int(probe(src,'stream=height','v:0')); fs=w*hgt*3//2
    dec=sp.Popen(['ffmpeg','-v','error','-i',src,'-an','-f','rawvideo','-pix_fmt','yuv420p','-'],stdout=sp.PIPE,bufsize=fs*4)
    outv=f'{out_dir}/{slug}-{lang}.mp4'
    fpsS=f'{fps:g}'
    enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{w}x{hgt}','-r',fpsS,'-i','-','-i',final_a,
                  '-c:v','libx264','-preset','slow','-crf','27','-profile:v','high','-pix_fmt','yuv420p','-g',str(int(fps*3)),'-r',fpsS,
                  '-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-shortest','-movflags','+faststart',
                  '-metadata',f'title={slug} ({lang}, ElevenLabs eleven_v4)', outv],stdin=sp.PIPE)
    cur=-1; frame=None
    for s in sidx:
        while cur<s:
            b=dec.stdout.read(fs)
            if len(b)<fs: break
            frame=b; cur+=1
        enc.stdin.write(frame)
    enc.stdin.close(); enc.wait(); dec.stdout.close(); dec.terminate()
    assert enc.returncode==0
    # ---- captions ----
    v=['WEBVTT','']
    for j,((a,b,txt),(ns,ne)) in enumerate(zip(cues,new)):
        s0=max(0,D+ns+shifts[j]-0.05); e0=D+ne+shifts[j]+0.25
        if j+1<len(new): e0=min(e0,D+new[j+1][0]+shifts[j+1]-0.05-0.02)
        v+= [f'{tc(s0)} --> {tc(max(e0,s0+0.4))}', txt, '']
    open(f'{out_dir}/{slug}-{lang}.vtt','w',encoding='utf8').write('\n'.join(v))
    info=dict(slug=slug,lang=lang,orig_dur=round(odur,2),new_dur=round(T,2),extra=round(extra,2),speed_min=round(float(speeds.min()),2),speed_max=round(float(speeds.max()),2),loud_in=m2['input_i'],size=os.path.getsize(outv))
    print(json.dumps(info),flush=True)
    for f in (nar,mus,mix,final_a,asm): os.remove(f)
SLUGS_SORTED=sorted(SLUGS)
if __name__=='__main__':
    build(sys.argv[1],sys.argv[2])
