"""Optional local proof renderer; canonical gallery/build need no native graphics tools."""
import importlib.util,json,math
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('preview',root/'scripts/preview-art.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
items=json.loads((root/'assets/art/manifest.json').read_text())['items']
icons=[a for a in items if a['category'] in ['resources','actions','status']]
sheet=Image.new('RGB',(1080,math.ceil(len(icons)/10)*102),'#18382F');d=ImageDraw.Draw(sheet)
for i,a in enumerate(icons):
 x=i%10*108;y=i//10*102
 for size,dx,dy in [(48,3,0),(24,57,24),(16,85,32)]:
  im=m.render(root/a['path'],size);sheet.paste(im,(x+dx,y+dy),im)
 d.text((x+1,y+55),a['id'][:16],fill='#EBD3A0');d.text((x+1,y+71),'48 / 24 / 16 px',fill='#A6B76A')
sheet.save(root/'artifacts/clean-v2-symbol-proof.png')
proof=Image.new('RGB',(1024,368),'#EBD3A0');d=ImageDraw.Draw(proof)
for row,kind in enumerate(['wall','stonewall','reinforcedWall','bridge']):
 for mask in range(16):
  category='improvements' if kind=='bridge' else 'buildings';path=root/'assets/art'/category/(kind+('-'+str(mask) if mask else '')+'.svg');im=m.render(path,64);x=mask*64;y=row*92;proof.paste(im,(x,y),im);d.text((x+4,y+65),str(mask),fill='#293329')
proof.save(root/'artifacts/clean-v2-connections-proof.png');print('Wrote symbol and wall/bridge proof sheets')
