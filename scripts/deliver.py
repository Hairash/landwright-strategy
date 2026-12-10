"""Copy only this project's deliverables; omit caches, temporary native output and keys."""
from pathlib import Path
import shutil
source=Path(__file__).resolve().parents[1]
target=Path('/storage/emulated/0/Development/Verdant-Frontiers')
if target.exists() and not (target/'package.json').exists():
 raise SystemExit('Refusing to overwrite an unrelated destination')
target.mkdir(parents=True,exist_ok=True)
def ignore(folder,names):
 return [name for name in names if name in {'node_modules','.git','__pycache__'} or (Path(folder)==source/'native' and name=='build') or name.endswith(('.keystore','.jks'))]
shutil.copytree(source,target,dirs_exist_ok=True,ignore=ignore)
assert (target/'artifacts/verdant-frontiers.apk').is_file()
assert (target/'src/engine/rules.ts').is_file()
assert not (target/'node_modules').exists()
print(target)
print('APK bytes:',(target/'artifacts/verdant-frontiers.apk').stat().st_size)
