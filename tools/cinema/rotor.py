import cairocffi as C,math,subprocess as sp
from math import sin,cos,pi
from cuts import enc
r=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgra','-video_size','1920x1080','-framerate','30','-i','-']+enc(30,17)+['rotor.mp4'],stdin=sp.PIPE)
s=C.ImageSurface(C.FORMAT_ARGB32,1920,1080); c=C.Context(s)
def line(x,y,u,v):
 c.move_to(x,y);c.line_to(u,v);c.stroke()
def arc(x,y,rad,f=1):
 c.new_sub_path();c.arc(x,y,rad,-pi/2,2*pi*f-pi/2);c.stroke()
def smooth(x):
 t=max(0,min(1,x));return t*t*(3-2*t)
for frame in range(270):
 t=frame/30
 c.identity_matrix();c.set_source_rgb(.025,.068,.114);c.paint()
 c.translate(960,540);z=.91+.14*smooth(t/9);c.scale(z,z)
 c.set_source_rgba(.36,.66,.83,.16);c.set_line_width(1)
 for i in range(-24,25):
  line(i*48,-600,i*48,600);line(-1150,i*48,1150,i*48)
 for width,alpha in [(16,.04),(7,.12),(2.3,1)]:
  c.set_source_rgba(1,.63,.31,alpha);c.set_line_width(width)
  line(-1120,0,-1120+2240*smooth(t/.92),0)
  if t<.55:continue
  for i,rad in enumerate([442,425,394,155,137,96,50]):
   arc(0,0,rad,smooth((t-.55-.12*i)/1.28))
  c.save();c.rotate(.15*t+.105*max(0,t-3)**2)
  for i in range(30):
   c.rotate(pi/15)
   a=smooth((t-1.7-i*.052)/.73)
   if a:
    c.move_to(155,0);c.curve_to(155+65*a,0,155+125*a,150*a,155+196*a,179*a);c.rel_line_to(-6*a,12*a);c.curve_to(155+98*a,142*a,155+40*a,27*a,155,12*a);c.stroke()
   if i%2==0 and t>1.4:arc(116,0,8,smooth(t-1.4))
  c.restore()
  if t>3:
   a=smooth(t-3);line(301,-300,301+210*a,-300-110*a);line(511,-410,511+333*smooth(t-4),-410)
   line(-301,300,-301-210*a,300+110*a);line(-511,410,-511-333*smooth(t-4),410)
 c.set_source_rgba(.88,.95,1,smooth(t-4));c.select_font_face('DejaVu Sans Mono');c.set_font_size(24)
 for x,y,s1 in [(530,-430,'SECTION   A — A'),(-839,390,'DETAIL   /   01')]:
  c.move_to(x,y);c.show_text(s1)
 c.set_font_size(19);c.move_to(-872,-436);c.show_text('ILLUSTRATIVE DRAWING')
 s.flush();r.stdin.write(s.get_data())
r.stdin.close();assert r.wait()==0
