"""Optional local visual proof using system Cairo via ctypes; no build dependency.
This supports only the deliberately small SVG vocabulary in our authored pack.
The canonical SVGs/browser gallery remain authoritative.
"""
import ctypes as C, ctypes.util, math,re,json
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
lib=C.CDLL(ctypes.util.find_library('cairo') or 'libcairo.so')
def bind(name,args,result=None):
 f=getattr(lib,'cairo_'+name);f.argtypes=args;f.restype=result;return f
ptr=C.c_void_p;d=C.c_double;i=C.c_int
surface=bind('image_surface_create',[i,i,i],ptr);create=bind('create',[ptr],ptr)
funcs={}
for name,count in [('save',0),('restore',0),('new_path',0),('close_path',0),('fill_preserve',0),('stroke',0),('move_to',2),('line_to',2),('curve_to',6),('rectangle',4),('arc',5),('scale',2),('translate',2),('rotate',1),('set_source_rgba',4),('set_line_width',1)]:funcs[name]=bind(name,[ptr]+[d]*count)
write=bind('surface_write_to_png',[ptr,C.c_char_p],i);destroy=bind('destroy',[ptr]);destroy_surface=bind('surface_destroy',[ptr]);cap=bind('set_line_cap',[ptr,i]);join=bind('set_line_join',[ptr,i])
colors=[('#f0bd58','#A46E32','#FFE2A0'),('#62b9e8','#34789D','#B8E5F8'),('#e97b88','#A64C61','#FFC4C6'),('#b395ed','#735DA2','#DED0FF')]
def render(path,size=128,owner=1):
 svg=path.read_text()
 for token,color in zip(['BASE','SHADOW','LIGHT'],colors[owner]):svg=svg.replace('__FACTION_'+token+'__',color)
 tree=ET.fromstring(svg);surf=surface(0,size,size);ctx=create(surf);cap(ctx,1);join(ctx,1)
 def f(name,*args):funcs[name](ctx,*args)
 view=float(tree.get('viewBox').split()[-1]);f('scale',size/view,size/view)
 def color(value):
  if value=='none':return False
  v=value.lstrip('#');v=''.join(c*2 for c in v) if len(v)==3 else v
  f('set_source_rgba',*[int(v[k:k+2],16)/255 for k in (0,2,4)],int(v[6:8],16)/255 if len(v)==8 else 1);return True
 def pathdata(data):
  tokens=re.findall(r'[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?',data);idx=0;x=y=sx=sy=0;cmd='';lastq=None
  while idx<len(tokens):
   if tokens[idx].isalpha():cmd=tokens[idx];idx+=1
   low=cmd.lower();rel=cmd.islower()
   if low=='z':f('close_path');x,y=sx,sy;cmd='';continue
   count={'m':2,'l':2,'h':1,'v':1,'q':4,'t':2,'c':6}[low];a=list(map(float,tokens[idx:idx+count]));idx+=count
   if low in ['m','l']:
    nx,ny=a[0]+(x if rel else 0),a[1]+(y if rel else 0);f('move_to' if low=='m' else 'line_to',nx,ny);x,y=nx,ny
    if low=='m':sx,sy=x,y;cmd='l' if rel else 'L'
   elif low=='h':x=a[0]+(x if rel else 0);f('line_to',x,y)
   elif low=='v':y=a[0]+(y if rel else 0);f('line_to',x,y)
   elif low in ['q','t','c']:
    a=[v+((x if k%2==0 else y) if rel else 0) for k,v in enumerate(a)]
    if low=='t':a=[2*x-lastq[0],2*y-lastq[1],*a] if lastq else [x,y,*a]
    if low in ['q','t']:qx,qy,nx,ny=a;lastq=(qx,qy);f('curve_to',x+(qx-x)*2/3,y+(qy-y)*2/3,nx+(qx-nx)*2/3,ny+(qy-ny)*2/3,nx,ny)
    else:f('curve_to',*a)
    x,y=a[-2:]
 def walk(e,style):
  f('save');style={**style,**e.attrib}
  for name,values in re.findall(r'(translate|scale|rotate)\(([^)]*)\)',e.get('transform','')):
   a=[float(v) for v in re.split('[ ,]+',values.strip())]
   if name=='translate':f('translate',a[0],a[1] if len(a)>1 else 0)
   if name=='scale':f('scale',a[0],a[1] if len(a)>1 else a[0])
   if name=='rotate':
    if len(a)>1:f('translate',a[1],a[2])
    f('rotate',a[0]*math.pi/180)
    if len(a)>1:f('translate',-a[1],-a[2])
  tag=e.tag.split('}')[-1];f('new_path');num=lambda n,default=0:float(e.get(n,default))
  if tag=='path':pathdata(e.get('d'))
  elif tag=='rect':f('rectangle',num('x'),num('y'),num('width'),num('height'))
  elif tag in ['circle','ellipse']:
   f('save');f('translate',num('cx'),num('cy'));f('scale',num('r') if tag=='circle' else num('rx'),num('r') if tag=='circle' else num('ry'));f('arc',0,0,1,0,math.pi*2);f('restore')
  if tag in ['path','rect','circle','ellipse']:
   if color(style.get('fill','#000000')):f('fill_preserve')
   if float(style.get('stroke-width',1)) and color(style.get('stroke','none')):f('set_line_width',float(style.get('stroke-width',1)));f('stroke')
   f('new_path')
  for child in e:walk(child,style)
  f('restore')
 walk(tree,{});tmp=root/'artifacts/art-preview-item.png';tmp.parent.mkdir(exist_ok=True);write(surf,str(tmp).encode());destroy(ctx);destroy_surface(surf);return Image.open(tmp).convert('RGBA')
if __name__=='__main__':
 manifest=json.loads((root/'assets/art/manifest.json').read_text());items=[a for a in manifest['items'] if a['category'] in ['units','buildings','resources','terrain','deposits','landmarks'] and not (a['category']=='buildings' and a.get('variantOf'))]
 w=1024;cellw=128;cellh=150;sheet=Image.new('RGB',(w,math.ceil(len(items)/8)*cellh),'#F0E0B7');draw=ImageDraw.Draw(sheet)
 for idx,item in enumerate(items):
  x=(idx%8)*cellw;y=(idx//8)*cellh;im=render(root/item['path'],112);sheet.paste(im,(x+8,y+2),im);draw.text((x+3,y+118),item['id'],fill='#28352B')
 sheet.save(root/'artifacts/art-contact-sheet.png');print('Rendered',len(items),'SVGs to artifacts/art-contact-sheet.png')
