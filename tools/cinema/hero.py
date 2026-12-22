import os,glob,wave,math,subprocess as sp,time
from pathlib import Path
A='../site/assets/'
def run(c):sp.run(['ffmpeg','-loglevel','error','-nostdin','-y','-threads','2','-filter_threads','2','-filter_complex_threads','2']+c,check=True)
def enc():return ['-c:v','libx264','-threads','3','-preset','veryfast','-crf','21','-maxrate','5M','-bufsize','8M','-pix_fmt','yuv420p','-r','30','-video_track_timescale','90000']
def text(s,x,y,z,serif=False,col='fff0d9'):
 font='liberation/LiberationSerif-Regular' if serif else 'dejavu/DejaVuSans'
 s=s.replace(':',r'\:').replace("'",'’')
 return f",drawtext=fontfile=/usr/share/fonts/truetype/{font}.ttf:text='{s}':fontsize={z}:x={x}:y={y}:fontcolor=0x{col}"
def panel(path,n,dest):run(['-i',path,'-vf',f'crop=trunc(iw/2):trunc(ih/2):{n%2}*trunc(iw/2):{n//2}*trunc(ih/2)','-frames:v','1',dest])
for j,p in enumerate([glob.glob('../generated_images/exec-3d56*.png')[0],glob.glob('../generated_images/exec-a0de*.png')[0]]):
 for n in range(4):panel(p,n,f'art{j*4+n}.png')
# Use real family images with full composition and clear labeling. 
shots=[
(0,5,'photo',A+'phillip-air-force.jpg','FAMILY PHOTOGRAPH','The man on the far right',''),
(5,9,'photo',A+'phillip-uniform.webp','FAMILY PHOTOGRAPH','Phillip Beck','1931 – 2024'),
(9,14.75,'art','art4.png','ILLUSTRATION','Elyria, Ohio','1931'),
(14.75,20.6,'art','art5.png','ILLUSTRATION','Long Beach, California','1950'),
(20.6,25.95,'photo',A+'records/1940-beck.webp','HISTORICAL RECORD','From Ohio to California','1940 census  ·  In 1950, grocery checker'),
(25.95,32.25,'art','art0.png','ILLUSTRATION','Air Force','Family recollection'),
(32.25,36,'art','art6.png','ILLUSTRATION','Phillip and Helen','1957'),
(36,45.6,'art','art1.png','ILLUSTRATION','Mechanical designer','Southern California'),
(45.6,49.7,'art','art2.png','ILLUSTRATION','',''),
(49.7,58.7,'rotor','rotor.mp4','','',''),
(58.7,63.75,'art','art3.png','ILLUSTRATION','',''),
(63.75,68,'art','art7.png','ILLUSTRATION','',''),
(68,74.5,'photo',A+'phillip-river.jpg','FAMILY PHOTOGRAPH','Phillip Mitchell Beck','1931 – 2024'),
(74.5,82,'end',A+'phillip-uniform.webp','','The Man Who Drew the Machines','IN MEMORY OF PHILLIP BECK')]
clips=[]
for i,(a,b,kind,im,label,title,sub) in enumerate(shots):
 n=round(b*30)-round(a*30);d=n/30;path=f'hero{i}.mp4';clips.append(path)
 if kind=='rotor':
  run(['-i',im,'-frames:v',str(n),'-an']+enc()+[path]);continue
 if kind in ('photo','end'):
  # photographs retain the complete original frame
  vf='scale=1720:850:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:55:0x07121c,setsar=1'
  if kind=='end':vf='scale=-2:740,pad=1920:1080:1260:120:0x07121c,setsar=1'
  opt=['-loop','1','-framerate','30']
 else:
  vf=f"scale=3000:1688:force_original_aspect_ratio=increase,crop=3000:1688,zoompan=z='1.02+0.065*on/{n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s=1920x1080:fps=30,setsar=1"
  opt=[]
 if label:vf+=',drawbox=x=50:y=32:w=375:h=51:color=0x07121c@0.84:t=fill'+text(label,65,46,25,False,'e9b486')
 if title:
  if kind=='end':vf+=text('THE MAN WHO DREW',92,378,74,True)+text('THE MACHINES',92,467,74,True)+text(sub,94,595,30,False,'e5ad78')+text('Family photographs  ·  Illustrated reconstructions',94,690,26)+text('Narration synthesized  ·  Original score',94,735,26)
  else:vf+=',drawbox=x=0:y=884:w=iw:h=196:color=0x07121c@0.89:t=fill,drawbox=x=68:y=909:w=96:h=4:color=0xbe8150:t=fill'+text(title,68,930,57,True)+(text(sub,70,1004,29,False,'e9b486') if sub else '')
 vf+=f',fade=in:d=0.22,fade=out:st={d-.32}:d=0.30'
 run(opt+['-i',im,'-vf',vf,'-frames:v',str(n),'-an']+enc()+[path])
 print(i,path,flush=True)
Path('hero.txt').write_text(''.join("file '"+x+"'\n" for x in clips))
run(['-f','concat','-safe','0','-i','hero.txt','-i','phillip.wav','-i','phillip.score.wav','-filter_complex','[1:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=65,volume=-1dB[v];[2:a]aresample=48000,volume=0.29[m];[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.88:level=0:latency=1[a]','-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','-t','82','out/phillip.mp4'])
