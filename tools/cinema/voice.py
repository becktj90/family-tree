from piper import PiperVoice,SynthesisConfig
import wave,os,json
lines={
'phillip':[
'Look at the man on the far right.',
'That’s my grandfather. Phillip Mitchell Beck.',
'He was born in Elyria, Ohio, in nineteen thirty-one.',
'By nineteen, he and his brother Freeman were living in Long Beach, California.',
'The census gives him forty-eight hours a week, checking groceries.',
'Then there’s this photograph. Six men. One jet. And that little smile.',
'In nineteen fifty-seven, he married Helen.',
'In our family, we remember him at the drafting board.',
'In Southern California, he drew the parts that went into aerospace machinery.',
'Think about what that took.',
'Somewhere, a machinist had to read that line, set a tool, and cut metal.',
'Two people who might never meet, working to the same dimension.',
'The machines get their names in the history books.',
'I want you to know the name of the man who drew them.',
'Phillip Beck. My grandpa.'],
'beck-line':['A name on a marriage index takes us back another generation.','In eighteen thirty-eight, a young couple married in Kolmar. The fathers are listed as Johann Mittelstaedt and Martin Weidener.','They may be Rosa’s grandfathers. But the bride is Dorothea Elisabeth. Rosa’s own records say Hanna Dorothea.','Until we see the original page, we keep both names in view.'],
'franc-line':['There’s a small cross beside the name Anna Magdalena Wagner, in an Ebertsheim baptism book.','In that same book, two other children marked with a cross died young.','We looked for a burial for Anna before the wedding of seventeen fifty. We haven’t found one.','Was she the girl who grew up to be Valentin’s mother? A confirmation record might help us tell.'],
'tovar-line':['In February of nineteen fifty-four, a newspaper in Harlingen carried a notice for Severiana.','In a few lines, it brings another son into view. Alongside Guadalupe and Luisa, the notice names Hilario Vasquez.','The same week, her death certificate recorded the names of her parents, Macario Rodríguez and Luisa Hernández.','Two small pieces of paper. Three generations of a family.'],
'duarte-line':['Here’s how to check the name for yourself. Start with the years covered by the book.','The entry we ruled out comes from a volume covering eighteen twenty-three to eighteen seventy-seven.','The civil registers are a separate collection. A birth entry there could be compared with the parish entry, if both survive.','Until then, we can name the mother who raised him. Sofia.']}
if __name__=='__main__':
 v=PiperVoice.load('lj.onnx')
 for k,ll in lines.items():
  for i,s in enumerate(ll):
   for a,b in [('Elyria','Ee leer ee uh'),('Mittelstaedt','Mittel shtet'),('Weidener','Vy deh ner'),('Dorothea','Dor oh tay ah'),('Ebertsheim','Ay berts hime'),('Valentin','Valenteen'),('Severiana','Seh veh ree ah nah'),('Hilario','Ee lah ree oh'),('Guadalupe','Gwah dah loo peh'),('Luisa','Loo ee sah')]:s=s.replace(a,b)
   with wave.open(f'{k}{i}.wav','wb') as w:v.synthesize_wav(s,w,SynthesisConfig(length_scale=1.03))
  print(k,[round(wave.open(f'{k}{i}.wav').getnframes()/22050,2) for i in range(len(ll))],flush=True)
