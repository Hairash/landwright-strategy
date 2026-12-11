"""Optional Cairo/Pillow visual proofs. Build/gallery do not depend on these packages."""
import importlib.util,json,sys,re
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('preview',root/'scripts/preview-art.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
pilot='--pilot' in sys.argv
manifest=json.loads((root/('art/pilot-v2/assets/manifest.json' if pilot else 'assets/art/manifest.json')).read_text())
new={a['key']:root/a['path'] for a in manifest['items']}
old={a['key']:root/'art/legacy-v2'/a['category']/(a['id']+'.svg') for a in json.loads((root/'art/legacy-v2/manifest.json').read_text())['items']}
resources=json.loads(re.search(r'export const RES:Resource\[\]=(\[[^;]+\])', (root/'src/config/balance.ts').read_text()).group(1).replace("'",'"'))
board=json.loads((root/'art/preview-board.json').read_text());cache={}
def get(k,size,owner,pack):
 path=pack.get(k)
 if path is None:return Image.new('RGBA',(size,size))
 key=(str(path),size,owner)
 if key not in cache:cache[key]=m.render(path,size,owner if owner is not None else 1)
 return cache[key]
def drawboard(pack,size):
 out=Image.new('RGBA',(size*8,size*8),'#10231F');d=ImageDraw.Draw(out)
 for y in range(8):
  for x in range(8):
   if [x,y] in board['unknown']:continue
   im=get('terrain/'+board['terrain'][y*8+x],size,None,pack);out.alpha_composite(im,(x*size,y*size))
   for k,ox,oy,*owner in board['objects']:
    if (ox,oy)!=(x,y):continue
    o=owner[0] if owner else None;im=get(k,size,o,pack);out.alpha_composite(im,(x*size,y*size))
    if o is not None:d.rectangle((x*size+size*.36,y*size+size*.93,x*size+size*.90,y*size+size*.975),fill=m.colors[o][0],outline='#293329')
   d.line((x*size,y*size+size-1,x*size+size-1,y*size+size-1),fill='#899756',width=1)
   d.line((x*size+size-1,y*size,x*size+size-1,y*size+size-1),fill='#899756',width=1)
   if [x,y] in board['remembered']:
    fog=Image.new('RGBA',(size,size),(137,149,140,153));out.alpha_composite(fog,(x*size,y*size))
   if [x,y]==board['selected']:d.rectangle((x*size+2,y*size+2,(x+1)*size-3,(y+1)*size-3),outline='#FFE49B',width=2)
 return out
proof=Image.new('RGB',(1060,1020),'#EBD3A0');d=ImageDraw.Draw(proof);d.text((12,8),'Previous pack / same layout',fill='#293329');d.text((540,8),'Silhouette patch / composition proof, not app screenshot',fill='#293329')
for x,pack in [(12,old),(540,new)]:
 im=drawboard(pack,64);proof.paste(im,(x,30),im);small=drawboard(pack,32);proof.paste(small,(x,560),small)
 # Actual size resource strip.
 d.rounded_rectangle((x-3,820,x+340,936),radius=8,fill='#18382F')
 for i,k in enumerate(['resources/'+r for r in resources if 'resources/'+r in new]):
  rx=x+(i%6)*55;ry=825+(i//6)*26
  if ry+24>=1020:break
  im=get(k,24,None,pack);proof.paste(im,(rx,ry),im);d.text((rx+25,ry+5),str((i*3+2)%17),fill='#EBD3A0')
p=root/'artifacts'/('silhouette-pilot.png' if pilot else 'silhouette-board-proof.png');p.parent.mkdir(exist_ok=True);proof.save(p);print(p)
