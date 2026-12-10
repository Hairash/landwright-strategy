from pathlib import Path
from zipfile import ZipFile
from hashlib import sha256
root=Path(__file__).resolve().parents[1]
apk=root/'artifacts/verdant-frontiers.apk'
with ZipFile(apk) as z:
 assert 'classes.dex' in z.namelist()
 for p in (root/'dist').rglob('*'):
  if p.is_file():assert z.read('assets/public/'+str(p.relative_to(root/'dist')))==p.read_bytes(),f'Stale APK asset {p}'
 for name in ['res/mipmap-mdpi-v4/ic_launcher.png','res/mipmap-anydpi-v26/ic_launcher.xml']:
  assert name in z.namelist(),name
print('APK assets match production distribution; DEX and launcher resources present')
print('SHA256',sha256(apk.read_bytes()).hexdigest())
