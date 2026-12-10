from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
svg='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="105" fill="#123d32"/><path d="M64 352 256 246 448 352 256 458Z" fill="#94ab63"/><path d="m64 352 192-106v212Z" fill="#6b8f58"/><path d="m285 331 99-55 38 75-99 54Z" fill="#dfc77b"/><path d="m94 297 47-105 47 105Z" fill="#b3c781"/><path d="M132 273h18v72h-18Z" fill="#80995b"/><path d="M202 177h108v178H202Z" fill="#f1d78d"/><path d="M185 176 256 115 327 176Z" fill="#edb653"/><path d="M240 278h32v77h-32Z" fill="#274d39"/><path d="M240 206h32v38h-32Z" fill="#7d9354"/><path d="M256 115V66h8v49Z" fill="#e9d8a4"/><path d="M264 66h79l-21 25 21 24h-79Z" fill="#f1bd59"/></svg>'''
(root/'assets/icon.svg').write_text(svg)
def render(size,path,background=True):
 im=Image.new('RGBA',(512,512),(18,61,50,255) if background else (0,0,0,0));d=ImageDraw.Draw(im)
 d.polygon([(64,352),(256,246),(448,352),(256,458)],fill='#94ab63');d.polygon([(64,352),(256,246),(256,458)],fill='#6b8f58');d.polygon([(285,331),(384,276),(422,351),(323,405)],fill='#dfc77b');d.rectangle((132,273,150,345),fill='#80995b');d.polygon([(94,297),(141,192),(188,297)],fill='#b3c781');d.rectangle((202,177,310,355),fill='#f1d78d');d.polygon([(185,176),(256,115),(327,176)],fill='#edb653');d.rectangle((240,278,272,355),fill='#274d39');d.rectangle((240,206,272,244),fill='#7d9354');d.rectangle((256,66,264,115),fill='#e9d8a4');d.polygon([(264,66),(343,66),(322,91),(343,115),(264,115)],fill='#f1bd59');im.resize((size,size),Image.Resampling.LANCZOS).save(path)
for size in [192,512]:render(size,root/f'assets/icon-{size}.png')
for folder,size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
 p=root/f'native/res/mipmap-{folder}';p.mkdir(parents=True,exist_ok=True);render(size,p/'ic_launcher.png')
p=root/'native/res/drawable';p.mkdir(parents=True,exist_ok=True);render(432,p/'ic_foreground.png',False)
print('Created original SVG and PNG launcher artwork')
