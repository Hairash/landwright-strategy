"""Optional silhouette gate at actual tile sizes, not an app screenshot."""
import importlib.util,json,sys
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('preview',root/'scripts/preview-art.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
pilot='--pilot' in sys.argv
items=json.loads((root/('art/pilot-v2/assets/manifest.json' if pilot else 'assets/art/manifest.json')).read_text())['items'];items=[a for a in items if a['category'] in ['units','buildings'] and not a.get('variantOf')]
w=1120;row=168;sheet=Image.new('RGB',(w,len(items)*row),'#A6B76A');d=ImageDraw.Draw(sheet)
for i,a in enumerate(items):
 y=i*row;d.text((8,y+5),a['key'],fill='#293329');x=180
 for size in [128,64,48,32]:
  im=m.render(root/a['path'],size);sheet.paste(im,(x,y+22),im);x+=size+12
  black=Image.new('RGBA',(size,size),'#293329');black.putalpha(im.getchannel('A'));sheet.paste(black,(x,y+22),black);x+=size+22
sheet.save(root/'artifacts'/('silhouette-pilot-gate.png' if pilot else 'silhouette-full-gate.png'));print('Rendered color / solid silhouette pairs at 128/64/48/32px')
