"""Merge the supplied partial bitmap pack; never import its obsolete game roster.

Usage: python scripts/integrate-building-v5.py /path/to/extracted/landwright-building-tileset-v5
Run scripts/builders-art.mjs afterwards for the new native vector guild sprite.
"""
from pathlib import Path
from PIL import Image
import json,sys,shutil,hashlib
root=Path(__file__).resolve().parents[1]
pack=Path(sys.argv[1]).resolve()
out=root/'art/building-tileset-v5';out.mkdir(parents=True,exist_ok=True)
retired={'crystalMine','tungstenMine','spiceGarden','pearlCollector','jeweler','luxury','alloyForge'}
buildings=json.loads((pack/'BUILDING-MANIFEST.json').read_text())
units=json.loads((pack/'UNIT-MANIFEST.json').read_text())
assert len(buildings['items'])==90 and len(units['items'])==6
runtime=lambda a:[a['neutral'],*a['owners'],*([a['paint']['base'],a['paint']['mask']] if a.get('paint') else [])]
# Validate the complete supplied pack, including provenance-only retired entries.
source_hashes={}
for a in buildings['items']+units['items']:
 for name in runtime(a):
  p=pack/name
  assert p.is_relative_to(pack) and p.is_file(),name
  with Image.open(p) as im:assert im.size==(256,256) and im.mode=='RGBA',name
  source_hashes[name]=hashlib.sha256(p.read_bytes()).hexdigest()
assert len(source_hashes)==660
selected=[a for a in buildings['items'] if a['key'].split('/')[1] not in retired]
assert len(selected)==83
assert {a['key'] for a in units['items']}=={'units/transport','units/sentinel',*('units/sentinel-'+d for d in ['north','east','south','west'])}
registry_path=root/'assets/sprites/manifest.json'
registry=json.loads(registry_path.read_text())
old={a['key']:a for a in registry['items']}
new={a['key']:a for a in selected+units['items']}
assert len(new)==89 and set(new)<=set(old)
# Preserve every untouched runtime file's original bytes for regression verification.
unchanged={}
for a in registry['items']:
 if a['key'] not in new:
  for name in runtime(a):unchanged[name]=hashlib.sha256((root/name).read_bytes()).hexdigest()
for a in new.values():
 for name in runtime(a):
  target=root/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(pack/name,target)
registry['items']=[new.get(a['key'],a) for a in registry['items']]
registry['tierByKey']={k:v for k,v in buildings['tierByKey'].items() if k in new}
registry_path.write_text(json.dumps(registry,indent=2)+'\n')
for name in ['BUILDING-MANIFEST.json','UNIT-MANIFEST.json','landwright-v5-art-integration-for-v4.md']:
 shutil.copyfile(pack/name,out/name)
for p in (pack/'art/building-sizing').glob('*'):
 if p.is_file():shutil.copyfile(p,out/p.name)
(out/'source-sha256.json').write_text(json.dumps(source_hashes,indent=2)+'\n')
(out/'unchanged-sha256.json').write_text(json.dumps(unchanged,indent=2)+'\n')
(out/'installed-index.json').write_text(json.dumps(new,indent=2)+'\n')
# Historical collection hashes are frozen; record the explicit superseding files.
installed={name:source_hashes[name] for a in new.values() for name in runtime(a)}
installed['assets/sprites/manifest.json']=hashlib.sha256(registry_path.read_bytes()).hexdigest()
(out/'installed-sha256.json').write_text(json.dumps(installed,indent=2)+'\n')
print('Validated 660 supplied PNGs; installed 83 building records + 6 unit records (611 PNGs)')
