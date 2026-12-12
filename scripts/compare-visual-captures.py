"""Small local comparison previews and text pixel measurements; requires Pillow."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,html
p=Path('artifacts/visual-review');meta=json.loads((p/'after-capture.json').read_text());before=json.loads((p/'before-capture.json').read_text());assert meta['stateSHA256']==before['stateSHA256'];assert meta['cameras']==before['cameras']
rows=[];cards=[]
for name in ['fit','close','terrain','coast','badges','fog','fractional','unused-art']:
 a=Image.open(p/('before-'+name+'.png')).convert('RGB');b=Image.open(p/('after-'+name+'.png')).convert('RGB');assert a.size==b.size
 changed=sum(x!=y for x,y in zip(a.get_flattened_data(),b.get_flattened_data()));row={'view':name,'changedPixels':changed,'totalPixels':a.width*a.height}
 if name in ['fit','close','terrain','fractional']:
  camera=meta['cameras'][name];scale=camera['scale'];ox=432/2-camera['x']*scale;oy=650/2-camera['y']*scale;diffs=[]
  for x in [2,3]:
   xx=round((ox+x*scale)*2);yy=round((oy+1.5*scale)*2);left=b.getpixel((xx-1,yy));right=b.getpixel((xx,yy));diffs.append(max(abs(left[i]-right[i]) for i in range(3)))
  row['adjacentMountainSeamRGBDifferences']=diffs
  assert diffs==[0,0],(name,diffs)
 rows.append(row)
 a.thumbnail((324,490));b.thumbnail((324,490));out=Image.new('RGB',(648,510),'#e0e0d0');d=ImageDraw.Draw(out);d.text((8,5),'BEFORE 3.7.0',fill='black');d.text((332,5),'AFTER 3.8.0',fill='black');out.paste(a,(0,20));out.paste(b,(324,20));out.save(p/('compare-'+name+'.jpg'),quality=85)
 cards.append(f'<section><h2>{name}</h2><img loading="lazy" src="compare-{name}.jpg" width="648" height="510" alt="Before and after {name}"><p><a href="before-{name}.png">Full before</a> · <a href="after-{name}.png">Full after</a></p></section>')
(p/'index.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Landwright visual comparison</title><style>body{font:16px system-ui;margin:16px;background:#20372f;color:#eee}a{color:#bce9ee}img{max-width:100%;height:auto}section{margin-bottom:24px}</style><h1>Landwright 3.7.0 → 3.8.0</h1><p>Actual MapView on offscreen Skia Canvas. These are not Android/WebView screenshots. Same validated review save, viewport, camera and zoom for each pair. The close view shows blue and rose buildings. Hills and gold have no valid gameplay terrain/deposit IDs and appear only in the separate unused-art gallery.</p><p><a href="review-state.json">Importable review save</a> · <a href="after-capture.json">Camera/viewport metadata</a></p>'+''.join(cards))
Path('docs/visual-capture-comparison.json').write_text(json.dumps({'backend':meta['backend'],'stateSHA256':meta['stateSHA256'],'matchingCameras':True,'views':rows},indent=2)+'\n')
print('Wrote eight compact local previews and comparison index; sampled mountain seam differences are zero.')
