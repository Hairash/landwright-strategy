"""Build all launcher icons from the game's current lighthouse sprite.

Keep the artwork inside the central 62% for Android adaptive and PWA maskable
safe zones. Regenerate with `python scripts/icons.py` after sprite updates.
"""
from pathlib import Path
from PIL import Image
import base64

root = Path(__file__).resolve().parents[1]
source = root / 'assets/sprites/buildings/lighthouse-neutral.png'
art = Image.open(source).convert('RGBA')
art = art.crop(art.getbbox())
background = '#123d32'

def render(size, path, opaque=True):
    canvas = Image.new('RGBA', (1024, 1024), background if opaque else (0, 0, 0, 0))
    scale = 634 / max(art.size)
    sprite = art.resize((round(art.width * scale), round(art.height * scale)), Image.Resampling.LANCZOS)
    canvas.alpha_composite(sprite, ((1024-sprite.width)//2, (1024-sprite.height)//2))
    canvas.resize((size, size), Image.Resampling.LANCZOS).save(path)

for size in (192, 512):
    render(size, root / f'assets/icon-{size}.png')
for folder, size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    path = root / f'native/res/mipmap-{folder}'
    path.mkdir(parents=True, exist_ok=True)
    render(size, path / 'ic_launcher.png')
render(432, root / 'native/res/drawable/ic_foreground.png', False)
# Embed the same generated artwork so the favicon has no external dependency.
png = base64.b64encode((root/'assets/icon-512.png').read_bytes()).decode()
(root/'assets/icon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><title>Landwright lighthouse</title><image width="512" height="512" href="data:image/png;base64,{png}"/></svg>\n')
print('Created Landwright lighthouse launcher icons')
