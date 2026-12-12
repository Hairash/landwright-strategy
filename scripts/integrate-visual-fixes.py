"""Reproducible, lossless input archive + explicit registered masks. Requires Pillow.
Run after `node scripts/bake-sprites.mjs --production-bodies` to replace large
baked production badges without regenerating unrelated/corrected artwork.
"""
from pathlib import Path
from PIL import Image
import hashlib,json,shutil,sys,subprocess
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]) if len(sys.argv)>1 else root/'art/visual-fixes'
archive=root/'art/visual-fixes'
for p in sorted(source.rglob('*')):
 if p.is_file() and p.suffix in ('.png','.md'):
  dst=archive/p.relative_to(source);dst.parent.mkdir(parents=True,exist_ok=True)
  if p.resolve()!=dst.resolve():shutil.copyfile(p,dst)
registry=json.loads((root/'assets/sprites/manifest.json').read_text())
entries={a['key']:a for a in registry['items']}
colors=['#899C68','#f0bd58','#62b9e8','#e97b88','#b395ed']
for id,name,region in [('hq','headquarters','supplied flag coverage only'),('fishery','harbor','supplied roof coverage only'),('harbor','harbor','supplied roof coverage only'),('sawmill','sawmill','gray roof only'),('lumber','sawmill','gray roof only'),('shipyard','shipyard','gray boat only; crane and supports preserved')]:
 a=entries['buildings/'+id];base=Image.open(archive/'sprites/buildings'/f'{name}.png').convert('RGBA');mask=Image.new('RGBA',base.size)
 coverage=Image.open(archive/'masks'/f'{name}.png').convert('L') if name in ['headquarters','harbor'] else None
 for y in range(256):
  for x in range(256):
   r,g,b,alpha=base.getpixel((x,y));gray=max(r,g,b)-min(r,g,b)<22
   # Explicit spatial coverage plus neutral material test: no timber, outlines,
   # crates or hoist hook. Supplied HQ/harbor coverage never uses gray detection.
   value=coverage.getpixel((x,y)) if coverage else 255 if gray and min(r,g,b)>75 and ((name=='sawmill' and 48<y<140) or (name=='shipyard' and 135<y<221 and 80<x<244)) else 0
   if value and alpha:mask.putpixel((x,y),(min(255,round((r+g+b)/3*1.32)),)*3+(value,))
 # Preserve full source registration and aspect ratio. Renderer metadata controls
 # cell scale/baseline; neither image nor coverage is trimmed or independently fit.
 base.save(root/a['paint']['base']);mask.save(root/a['paint']['mask'])
 a.update(recipe='registered-visual-fix-mask',sourcePNG=f'art/visual-fixes/sprites/buildings/{name}.png',note=region)
 a['paint']['region']=region
 a['paint']['mode']='source-atop'
 a['paint']['coverageSource']=f'art/visual-fixes/masks/{name}.png' if coverage else 'spatial neutral-material region in integrate-visual-fixes.py'
 a['paint']['registration']='full 256 x 256 source, no trimming'
 # Runtime geometry is tied to the supplied PNG rather than a packer's crop.
 a['render']={'scale':.94 if id=='hq' else .68 if id in ['sawmill','lumber'] else .90,'baseline':.88,'sourceBaseline':248/256 if id=='hq' else 247/256}
(root/'assets/sprites/manifest.json').write_text(json.dumps(registry,indent=2)+'\n')
tiles=[]
names={'terrain/mountain':'mountains_overlay','terrain/hills':'hills_overlay','deposit-tiles/crystals':'crystal_deposit_overlay','deposit-tiles/oil':'oil_seep_overlay','deposit-tiles/spices':'saffron_field_overlay','deposit-tiles/gold':'gold_deposit_overlay','deposit-tiles/herbs':'dye_herb_patch_overlay','deposit-tiles/pearls':'pearl_bed_overlay',**{f'terrain/grassland-{i}':f'grassland_{i}' for i in range(4)}}
for key,name in names.items():
 src=archive/'terrain'/f'{name}.png';dst=root/('assets/sprites/terrain/mountain.png' if key=='terrain/mountain' else f'assets/sprites/map-tiles/{name}.png');shutil.copyfile(src,dst)
 tiles.append({'key':key,'path':str(dst.relative_to(root)),'size':64,'source':str(src.relative_to(root)),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'composition':'opaque-grassland' if 'grassland' in name else 'transparent-overlay'})
(root/'assets/sprites/map-tiles.json').write_text(json.dumps({'version':2,'items':tiles},indent=2)+'\n')
# Keep the legacy inventory alias pointing to the same borderless mountain too.
shutil.copyfile(archive/'terrain/mountains_overlay.png',root/'assets/sprites/terrain/mountain.png')
entries['terrain/mountain'].update(surface='transparent-tile',sourcePNG='art/visual-fixes/terrain/mountains_overlay.png',recipe='full-cell-borderless-overlay')
(root/'assets/sprites/manifest.json').write_text(json.dumps(registry,indent=2)+'\n')
(archive/'sources.json').write_text(json.dumps([{'path':str(p.relative_to(archive)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(archive.rglob('*')) if p.is_file() and p.name!='sources.json'],indent=2)+'\n')
subprocess.run(['node','scripts/bake-visual-tints.mjs'],cwd=root,check=True)
print('Integrated supplied building pixels, registered coverage masks and 12 borderless terrain assets.')
