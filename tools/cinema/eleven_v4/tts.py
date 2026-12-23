#!/usr/bin/env python3
"""Render one film's narration with ElevenLabs eleven_v4 (with timestamps).
usage: tts.py <slug> <en|es>   (needs ELEVENLABS_API_KEY in env; never printed)
"""
import os, sys, json, base64, urllib.request, urllib.error
W='/workspace/ft-v4work'
PR62=W+'/pr62/assets/documentary/'
KEY=os.environ['ELEVENLABS_API_KEY']
VOICES={'en':'cCYjmrGZaI86GUJ7F2Nn','es':'tBwxAcGp7nudFaakOs8w'}  # David (EN) / Elian (ES)
MODEL='eleven_v4'
def api(path, body=None):
    req=urllib.request.Request('https://api.elevenlabs.io'+path, data=None if body is None else json.dumps(body).encode(), headers={'xi-api-key':KEY,'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=600))
def used():
    d=api('/v1/user/subscription'); return d['character_count'], d['character_limit']
def cues(slug, lang):
    out=[]; blocks=open(PR62+f'{slug}.{lang}.vtt',encoding='utf8').read().split('\n\n')
    for b in blocks:
        ls=[l for l in b.strip().split('\n') if l]
        if not ls or ls[0]=='WEBVTT': continue
        t=[l for l in ls if '-->' in l][0]; a,bb=t.split(' --> ')
        def sec(x): h,m,s=x.split(':'); return int(h)*3600+int(m)*60+float(s)
        txt=' '.join(l for l in ls if '-->' not in l)
        out.append((sec(a),sec(bb),txt))
    return out
def script(slug, lang):
    return ' '.join(c[2] for c in cues(slug,lang))
if __name__=='__main__':
    slug,lang=sys.argv[1],sys.argv[2]
    text=script(slug,lang)
    out=f'{W}/audio/{slug}.{lang}'
    os.makedirs(W+'/audio',exist_ok=True)
    before=used()
    body={'text':text,'model_id':MODEL,'language_code':lang,'output_format':'mp3_44100_192'}
    try:
        r=api(f'/v1/text-to-speech/{VOICES[lang]}/with-timestamps',body)
    except urllib.error.HTTPError as e:
        print('HTTP',e.code,e.read().decode()[:600]); sys.exit(1)
    open(out+'.mp3','wb').write(base64.b64decode(r['audio_base64']))
    al=r.get('alignment') or r.get('normalized_alignment')
    json.dump({'text':text,'alignment':r.get('alignment'),'normalized':r.get('normalized_alignment')},open(out+'.align.json','w'),ensure_ascii=False)
    after=used()
    print(json.dumps({'slug':slug,'lang':lang,'chars_sent':len(text),'credits_used':after[0]-before[0],'used':after[0],'remaining':after[1]-after[0]}))
