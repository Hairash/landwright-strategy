"""Normalize the supplied Farm/ Farmland PNGs and register a roof-only owner mask."""
from pathlib import Path
from PIL import Image
import json,hashlib,subprocess
root=Path(__file__).resolve().parents[1];archive=root/'art/farm-update'
source=Image.open(archive/'farm.png').convert('RGBA')
# Ignore the near-transparent export debris; keep the shed and the whole plow.
box=(235,565,1072,1102)
body=source.crop(box);coverage=Image.new('RGBA',source.size)
for y in range(585,805):
 for x in range(250,895):
  r,g,b,a=source.getpixel((x,y))
  if a>32 and min(r,g,b)>75 and max(r,g,b)-min(r,g,b)<24:
   shade=min(255,round((r+g+b)/3*1.32));coverage.putpixel((x,y),(shade,shade,shade,255))
scale=min(240/body.width,225/body.height);w=round(body.width*scale);h=round(body.height*scale);position=(round((256-w)/2),247-h)
base=Image.new('RGBA',(256,256));mask=Image.new('RGBA',(256,256));base.paste(body.resize((w,h),Image.Resampling.LANCZOS),position);mask.paste(coverage.crop(box).resize((w,h),Image.Resampling.LANCZOS),position)
# Mask filtering must never cover neutral outlines or transparent export pixels.
for y in range(256):
 for x in range(256):
  r,g,b,a=base.getpixel((x,y))
  if a==0 or max(r,g,b)<65:mask.putpixel((x,y),(0,0,0,0))
registry=json.loads((root/'assets/sprites/manifest.json').read_text());farm=next(a for a in registry['items'] if a['key']=='buildings/farm');base.save(root/farm['paint']['base']);mask.save(root/farm['paint']['mask'])
farm.update(recipe='registered-visual-fix-mask',sourcePNG='art/farm-update/farm.png',note='Supplied shed and plow; gray roof is the owner region')
farm['paint'].update(mode='source-atop',region='gray shed roof only; plow metal stays neutral',coverageSource='explicit roof region in scripts/integrate-farm-images.py',registration='source crop [235,565,1072,1102], proportional fit, shared base/mask registration')
farm['render']={'scale':.82,'baseline':.88,'sourceBaseline':247/256}
field=next(a for a in registry['items'] if a['key']=='terrain/farmland');Image.open(archive/'farmland.png').convert('RGBA').resize((256,256),Image.Resampling.LANCZOS).save(root/field['neutral']);field.update(recipe='supplied-farmland-resize',sourcePNG='art/farm-update/farmland.png',note='Whole supplied wheat terrain; no crop or color grading')
(root/'assets/sprites/manifest.json').write_text(json.dumps(registry,indent=2)+'\n')
(archive/'sources.json').write_text(json.dumps([{'path':name,'sha256':hashlib.sha256((archive/name).read_bytes()).hexdigest()} for name in ['farm.png','farmland.png']],indent=2)+'\n')
subprocess.run(['node','scripts/bake-visual-tints.mjs'],cwd=root,check=True)
