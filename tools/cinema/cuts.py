import subprocess as sp, os, sys, math, time, glob, json, textwrap,wave
from pathlib import Path
from voice import lines
from music import score
A='../site/assets/'
B=A+'field-f46978/'
fonts='/usr/share/fonts/truetype/'
def run(c):
 sp.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y','-threads','2','-filter_threads','2','-filter_complex_threads','2']+c,check=True)
def probe(f):return float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
def enc(rate=24,crf=21):
 return ['-r',str(rate),'-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-crf',str(crf),'-preset','veryfast','-g',str(rate*3),'-video_track_timescale','90000']
def txt(s,x,y,z,serif=False,col='fff1db'):
 font='liberation/LiberationSerif-Regular' if serif else 'dejavu/DejaVuSans'
 return f",drawtext=fontfile={fonts}{font}.ttf:text='{s}':fontsize={z}:x={x}:y={y}:fontcolor=0x{col}"
def tc(t):
 i=round(t*1000);return f'{i//3600000:02}:{i//60000%60:02}:{i//1000%60:02}.{i%1000:03}'
def voice(k,off=0):
 hero=k=='phillip';T=0;b=bytearray();cap='WEBVTT\n\n' if hero else '\n\n';times=[]
 for i,s in enumerate(lines[k]):
  gap=([2.0,1.1,1.4,1.1,.85,1.2,1.75,1.05,.9,1.1,1.2,.95,1.65,1.05,1.5][i] if hero else 1.6 if i==0 else .65)
  b+=bytes(round(gap*22050)*2);t=len(b)/44100;times.append(t)
  with wave.open(f'{k}{i}.wav') as w:b+=w.readframes(w.getnframes())
  end=len(b)/44100;parts=textwrap.wrap(s,39);n=math.ceil(len(parts)/2)
  for j in range(n):
   cap+=tc(off+t+(end-t)*j/n)+' --> '+tc(off+t+(end-t)*(j+1)/n)+'\n'+'\n'.join(parts[j*2:j*2+2])+'\n\n'
 T=82 if hero else math.ceil(end+2.1)
 print(k,times,end,T,flush=True)
 b+=bytes(round(T*44100-len(b)))
 with wave.open(k+'.wav','wb') as w:w.setparams((1,2,22050,0,'NONE',''));w.writeframes(b)
 Path('out/'+k+'.en.vtt').write_text(('' if hero else Path(A+'films/'+k+'.en.vtt').read_text().rstrip())+cap)
 return T,times
def mix(k,a,music,target,sec,vol=-17,hero=False):
 pre=['-i',music] if not a else ['-i',a,'-i',music]
 filt=('[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=65,volume=-2dB[v];[1:a]' if a else '[0:a]')+f'aresample=48000,volume={vol}dB[m];'+('[v][m]amix=inputs=2:normalize=0:duration=longest,' if a else '[m]')+'alimiter=limit=0.88:level=0:latency=1,apad[out]'
 run(pre+['-filter_complex',filt,'-map','[out]','-t',str(sec),'-ar','48000','-c:a','pcm_s16le',target])
def join(fs,f):
 Path(f+'.txt').write_text(''.join("file '"+x+"'\n" for x in fs))
 run(['-f','concat','-safe','0','-i',f+'.txt','-c','copy',f])
def mux(v,a,f):
 run(['-i',v,'-i',a,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','144k','-movflags','+faststart',f])
def cut(k):
 src='source/'+k+'.mp4';d=probe(src);music=k+'.score.wav';long=k in lines
 print('Rendering',k,flush=True)
 while not os.path.exists(music):time.sleep(2)
 time.sleep(.2)
 mute=k in ['crossing-map-1881','tovar-road']
 vf='eq=contrast=1.028:brightness=0.004:saturation=1.055,unsharp=5:5:0.32:3:3:0,setsar=1'
 opt=['-i',src]
 if k=='beck-line':
  opt+=['-i',A+'phillip-air-force.jpg','-i',A+'phillip-river.jpg']
  vf='[0:v]'+vf+'[x];[1:v]scale=-2:704,pad=1280:720:(ow-iw)/2:8:0x0b1b2b,setsar=1'+txt('PHILLIP   /   FAR RIGHT',38,318,22)+txt('FAMILY PHOTO',38,354,19,False,'e8ac74')+"[g];[2:v]scale=-2:720,pad=1280:720:(ow-iw)/2:0:0x0b1b2b,setsar=1"+txt('PHILLIP BECK',80,312,30)+txt('FAMILY PHOTOGRAPH',80,360,20,False,'e8ac74')+"[p];[x][g]overlay=enable='between(t,283.8,289.33)'[m];[m][p]overlay=enable='between(t,289.34,295.55)'"
  opt+=['-filter_complex',vf]
 else:opt+=['-vf',vf]
 run(opt+['-an']+enc(24,21 if long else 19)+[k+'.v.mp4'])
 mix(k,None if mute else src,music,k+'.au.wav',d,-8 if mute else -15 if not long else -19)
 if long:
  t=probe(k+'.v.mp4');T,times=voice(k,t);tail(k,T,times)
  join([k+'.v.mp4',k+'.tail.mp4'],k+'.full.mp4');join([k+'.au.wav',k+'.tail.wav'],k+'.full.wav')
  mux(k+'.full.mp4',k+'.full.wav','out/'+k+'.mp4')
 else:mux(k+'.v.mp4',k+'.au.wav','out/'+k+'.mp4')
 print('Done',k,flush=True)
chapters={
'beck-line':[
('scene-kolmar','KOLMAR    /    1838','Two names in an index','Protestant marriage register  ·  Entry 49'),
('scene-schneidemuhl','POSSIBLE GRANDFATHERS','Johann and Martin','Mittelstaedt  ·  Weidener'),
('records/1879-boeck-marriage','THE BRIDE’S GIVEN NAMES','Dorothea Elisabeth?','The 1879 record gives Hanna Dorothea.'),
('scene-north-sea','OPEN QUESTION','One woman or two?','The original 1838 entry needs a closer look.')],
'franc-line':[
('records/1726-wagner-baptism','EBERTSHEIM    /    1726','A cross in the margin','Anna Magdalena Wagner  ·  Baptism'),
('scene-gollheim','THE CHURCH BOOK','What did the mark mean?','Two other children with this mark died young.'),
('records/1750-franck-wagner','DREISEN    /    1750','The wedding entry','No earlier burial has come to light.'),
('scene-carpenter','PROBABLE MATCH','Was this the same Anna?','A confirmation around 1740 could help.')],
'tovar-line':[
('scene-harlingen','HARLINGEN    /    19 FEB 1954','Severiana’s family','A newspaper notice names three children.'),
('scene-tula','THE CHILDREN','Hilario, Luisa and Guadalupe','Vasquez  ·  Tovar'),
('scene-farm','TEXAS    /    CERTIFICATE 5781','Macario and Luisa','Severiana’s parents  ·  Rodríguez and Hernández'),
('scene-lamesa','THE TOVAR FAMILY','Three generations','February 1954')],
'duarte-line':[
('scene-sanjose','SAN JOSÉ DEL CABO','Check the dates','A shared name can lead to the wrong family.'),
('scene-doors','BAPTISMS    /    1823 – 1877','A different José Ramón','Collection 60982  ·  Entry 56907'),
('scene-rowboat','A SEPARATE SEARCH','Civil birth registers','Baja California Sur  ·  Collection 1916086'),
('scene-sanjose','FAMILY MEMORY','Sofia Duarte','San José del Cabo')]}
def tail(k,T,times):
 times=[0]+times[1:]+[T];clips=[]
 for j,(im,cap,title,sub) in enumerate(chapters[k]):
  n=round(times[j+1]*24)-round(times[j]*24);name=k+str(j)+'.mp4';clips.append(name);doc=im.startswith('records')
  vf=('scale=1160:450:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:42:0x0b1b2b' if doc else f"scale=2400:1350:force_original_aspect_ratio=increase,crop=2400:1350,zoompan=z='1+on*.045/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d={n}:s=1280x720:fps=24")
  vf+=',setsar=1,drawbox=y=487:w=iw:h=233:c=0x071625@0.94:t=fill,drawbox=x=0:y=487:w=iw:h=3:c=0xd99b61:t=fill'
  vf+=txt(cap,56,518,23,False,'efbc8c')+txt(title,54,554,56,True)+txt(sub,56,628,28)
  if not doc:vf+=txt('ILLUSTRATION',49,37,20)
  vf+=f',fade=in:d=0.4,fade=out:st={n/24-.4}:d=0.38'
  run((['-loop','1','-framerate','24'] if doc else [])+['-i',A+im+'.webp','-vf',vf,'-frames:v',str(n)]+enc()+[name])
 join(clips,k+'.tail.mp4')
 score(k+'tail',T,5+list(chapters).index(k))
 mix(k,k+'.wav',k+'tail.score.wav',k+'.tail.wav',T,-15)
