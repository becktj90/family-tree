from pathlib import Path
import subprocess as sp
from cuts import run,txt
A='../site/assets/photos/'
shots={
 'franc-line':[(191,202,'brown-edgar-laura-1930','Edgar and Laura Brown','61st anniversary, 1930  /  FamilySearch • W LCates')],
 'tovar-line':[(116,128,'tovar-crescencio-1','Crescencio Tovar','Family photograph  /  FamilySearch'),(128,139,'castillo-felicitas','Felicitas Castillo','Family photograph  /  FamilySearch'),(149,160,'tovar-guadalupe-hat','Guadalupe Tovar','Family photograph  /  FamilySearch'),(165,176,'tovar-wedding','Guadalupe and Nicolasa','Wedding portrait  /  FamilySearch'),(207,217,'tovar-guadalupe','Guadalupe Tovar','Family photograph  /  FamilySearch')],
 'ruby':[(35,45,'mcclain-ruby','Ruby Iva McClain Brown','FamilySearch • Jerry 15792  /  Later-life photograph')]
}
def remaster(k):
 cmd=['-i','out/'+k+'.mp4'];filters=['[0:v]null[v0]']
 for i,(a,b,f,name,credit) in enumerate(shots[k]):
  cmd+=['-i',A+f+'.webp']
  pic="scale=1080:525:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:32:0x0b1b2b,setsar=1"+txt('FAMILY PHOTOGRAPH',32,25,19,False,'e9b486')+txt(name,50,568,48,True)+txt(credit,50,635,23)
  filters+=[f'[{i+1}:v]{pic}[p{i}]',f"[v{i}][p{i}]overlay=enable='between(t,{a},{b})'[v{i+1}]"]
 run(cmd+['-filter_complex',';'.join(filters),'-map',f'[v{len(shots[k])}]','-map','0:a','-c:v','libx264','-threads','3','-preset','veryfast','-b:v','560k' if 'line' in k else '900k','-maxrate','1.6M','-bufsize','3M','-c:a','aac','-b:a','112k','-movflags','+faststart','web/'+k+'.photo.mp4'])
 Path('web/'+k+'.photo.mp4').replace('web/'+k+'.mp4')
 print(k,flush=True)
if __name__=='__main__':
 import sys
 remaster(sys.argv[1])
