import numpy as np, subprocess as sp,glob,os,wave
from scipy.io.wavfile import write
R=24000
def score(k,d,i):
 rng=np.random.default_rng(43+i); N=int(R*d); a=np.zeros((N,2),np.float32); hero=k=='phillip';beat=60/(88 if hero else 56+3*(i%7));base=[38,36,41,43,40,38,39][i%7]
 def put(t,y,pan=0):
  n=int(t*R);l=min(len(y),N-n)
  if l>0:a[n:n+l]+=y[:l,None]*np.array([1-pan,1+pan])
 def tone(note,length,style):
  x=np.arange(int(R*length))/R;f=440*2**((note-69)/12); w=x*6.2831853*f
  if style=='bow':return (np.sin(w)+.4*np.sin(1.003*w)+.21*np.sin(2*w)+.08*np.sin(3*w))*np.sin(np.pi*x/length)**1.3
  return (np.sin(w)+.39*np.sin(2.001*w)+.16*np.sin(3.01*w)+.064*np.sin(5.04*w))*np.exp(-x*1.45)*(1-np.exp(-x*120))*np.minimum(1,(length-x)*8)
 blocks=[[0,7,15,26,31],[-4,3,12,19,27],[3,10,14,22,31],[-2,5,14,21,29]]
 for j,t in enumerate(np.arange(0,d,4*beat)):
  chord=blocks[(j+i)%4];power=(.55+.45*np.sin(np.pi*t/d)) if not hero else np.interp(t,[0,20,40,58,67,d],[.35,.72,.62,1.25,.95,.28])
  for idx,n in enumerate(chord[:4]):put(t,.102*power*tone(base+n,beat*5.7,'bow'),[-.05,-.45,.38,.18][idx])
  for u in ([0,1.5,2,2.75,3.5] if hero and 25<t<66 else [0,1.5,3]):
   note=base+chord[rng.choice([2,3,4])];put(t+beat*u,power*.136*tone(note,3.6,'bell'),rng.uniform(-.54,.54))
  if hero or 'map' in k or 'road' in k or 'copper' in k:
   for z in ([0,1.5,2,3.5] if hero and 23<t<67 else [0]):
    x=np.arange(R*2)/R;put(t+z*beat,.36*power*np.sin(2*np.pi*(48*x+4*(1-np.exp(-25*x))))*np.exp(-4*x))
 for s,v in [(.24,.23),(.48,.12),(.66,.09)]:
  m=int(R*s);a[m:]+=v*a[:-m,::-1]
 a[:R]*=np.linspace(0,1,R)[:,None];a[-R*3:]*=np.linspace(1,0,R*3)[:,None]
 write(k+'.score.wav',R,(a/np.max(abs(a))*27000).astype('int16'))
if __name__=='__main__':
 for i,p in enumerate(sorted(glob.glob('source/*.mp4'))):
  k=os.path.basename(p)[:-4];d=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]));score(k,d,i)
