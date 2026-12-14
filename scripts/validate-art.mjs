// Deterministic source validation; only Node and the project's existing Happy DOM dev dependency.
import fs from 'node:fs/promises';import {Window} from 'happy-dom';
import {B,U,RES} from '../dist/config/balance.js';
import {resolvePalette,factions} from '../dist/assets/art/palette.js';
export async function validateArt(){
 const win=new Window(),manifest=JSON.parse(await fs.readFile('assets/art/manifest.json','utf8')),keys=new Set(),counts={},warnings=[],clipped=[];let shapes=0;
 function assert(condition,message){if(!condition)throw Error(message)}
 const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 for(const a of manifest.items){
  assert(!keys.has(a.key),'Duplicate '+a.key);keys.add(a.key);counts[a.category]=(counts[a.category]||0)+1;
  const raw=await fs.readFile(a.path,'utf8');const fillTones=new Set([...raw.matchAll(/fill="(#[A-Fa-f0-9]{6}|__FACTION_BASE__)"/g)].map(m=>m[1]));assert(fillTones.size<=3,'More than three fill tones '+a.key);const doc=new win.DOMParser().parseFromString(raw,'image/svg+xml');assert(!doc.querySelector('parsererror'),'Malformed SVG '+a.key);assert(doc.documentElement.tagName==='svg','SVG root '+a.key);assert(doc.documentElement.getAttribute('viewBox')===`0 0 ${a.size} ${a.size}`,'viewBox '+a.key);assert(!/<(?:text|image|script|foreignObject|filter|use)\b|(?:href|url\(|@import|<style)/i.test(raw),'Nonlocal or non-vector content '+a.key);if(a.category!=='terrain')assert(![...raw.matchAll(/stroke="(#[A-Fa-f0-9]{6})"/g)].some(m=>m[1]!=='#293329'),'Inconsistent outline ink '+a.key);assert(!/NaN|undefined|Infinity/.test(raw),'Invalid geometry '+a.key);assert(a.faction===raw.includes('__FACTION'),'Faction metadata '+a.key);
  for(const owner of [undefined,0,1,2,3]){const svg=resolvePalette(raw,owner);assert(!/__FACTION/.test(svg),'Unresolved palette '+a.key);assert(svg.replace(/#[A-Fa-f0-9]{6}/g,'COLOR')===resolvePalette(raw,0).replace(/#[A-Fa-f0-9]{6}/g,'COLOR'),'Faction changes geometry '+a.key)}
  if(['units','buildings'].includes(a.category))assert(a.faction,'Missing owner accent '+a.key);
  const terrain=a.category==='terrain';assert(doc.documentElement.getAttribute('data-surface')===(terrain?'opaque':'transparent'),'Surface '+a.key);
  if(terrain){const r=doc.querySelector('rect');assert(r?.getAttribute('width')==='64'&&r.getAttribute('height')==='64'&&r.getAttribute('x')==='0'&&r.getAttribute('y')==='0'&&r.getAttribute('stroke')==='none'&&(!r.getAttribute('rx')||r.getAttribute('rx')==='0'),'Terrain must be a borderless square '+a.key)}
  // Walk sampled vector geometry after transforms; include round stroke extents.
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  function walk(e,m=[1,0,0,1,0,0],style={}){
   style={...style,...Object.fromEntries([...e.attributes].map(v=>[v.name,v.value]))};
   for(const [,type,args]of e.getAttribute('transform')?.matchAll(/(translate|scale|rotate)\(([^)]*)\)/g)||[]){const v=args.trim().split(/[ ,]+/).map(Number);let t;if(type==='translate')t=[1,0,0,1,v[0],v[1]||0];if(type==='scale')t=[v[0],0,0,v[1]??v[0],0,0];if(type==='rotate'){const angle=v[0]*Math.PI/180;t=[Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),0,0];assert(v.length===1,'Unsupported pivot in '+a.key)}m=multiply(m,t)}
   const pts=[],tag=e.tagName,n=k=>Number(e.getAttribute(k)||0);let stroke=style.stroke==='none'?0:Number(style['stroke-width']??1)/2;
   if(tag==='rect')pts.push([n('x'),n('y')],[n('x')+n('width'),n('y')],[n('x'),n('y')+n('height')],[n('x')+n('width'),n('y')+n('height')]);
   if(tag==='circle'||tag==='ellipse'){const rx=tag==='circle'?n('r'):n('rx'),ry=tag==='circle'?n('r'):n('ry');for(let j=0;j<64;j++)pts.push([n('cx')+Math.cos(j*Math.PI/32)*rx,n('cy')+Math.sin(j*Math.PI/32)*ry])}
   if(tag==='path'){
    const tokens=e.getAttribute('d').match(/[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)||[];let i=0,x=0,y=0,sx=0,sy=0,cmd='',lastq=null;
    while(i<tokens.length){if(/^[A-Za-z]$/.test(tokens[i]))cmd=tokens[i++];const low=cmd.toLowerCase(),rel=cmd!==cmd.toUpperCase();if(low==='z'){x=sx;y=sy;pts.push([x,y]);cmd='';lastq=null;continue}const count={m:2,l:2,h:1,v:1,q:4,t:2,c:6}[low];assert(count,'Unsupported SVG path command '+cmd+' in '+a.key);let v=tokens.slice(i,i+count).map(Number);assert(v.length===count&&v.every(Number.isFinite),'Path operands '+a.key);i+=count;const ox=x,oy=y;
     if(low==='h'){x=v[0]+(rel?x:0);pts.push([x,y]);lastq=null;continue}if(low==='v'){y=v[0]+(rel?y:0);pts.push([x,y]);lastq=null;continue}v=v.map((z,j)=>z+(rel?(j%2?y:x):0));if(low==='m'||low==='l'){[x,y]=v;pts.push(v);if(low==='m'){sx=x;sy=y;cmd=rel?'l':'L'}lastq=null;continue}
     if(low==='t')v=lastq?[2*x-lastq[0],2*y-lastq[1],...v]:[x,y,...v];
     for(let j=0;j<=32;j++){const t=j/32,u=1-t;if(low==='q'||low==='t')pts.push([u*u*ox+2*u*t*v[0]+t*t*v[2],u*u*oy+2*u*t*v[1]+t*t*v[3]]);else pts.push([u*u*u*ox+3*u*u*t*v[0]+3*u*t*t*v[2]+t*t*t*v[4],u*u*u*oy+3*u*u*t*v[1]+3*u*t*t*v[3]+t*t*t*v[5]])}lastq=low==='q'||low==='t'?v.slice(0,2):null;[x,y]=v.slice(-2);
    }
   }
   if(pts.length){shapes++;const padding=stroke*Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]));for(const [x,y]of pts){const xx=m[0]*x+m[2]*y+m[4],yy=m[1]*x+m[3]*y+m[5];minX=Math.min(minX,xx-padding);minY=Math.min(minY,yy-padding);maxX=Math.max(maxX,xx+padding);maxY=Math.max(maxY,yy+padding)}}
   for(const child of e.children)walk(child,m,style);
  }
  walk(doc.documentElement);assert(Number.isFinite(minX)&&maxX>minX&&maxY>minY,'Blank sprite '+a.key);
  if(['units','buildings'].includes(a.category)&&!/-\d+$/.test(a.id))assert(maxY>=52&&maxY<=60.1,'Baseline / HP footer space '+a.key);
  const edgeVariant=a.category==='terrain'||/^(?:wall|stonewall|reinforcedWall|bridge)-\d+$/.test(a.id);
  if(!edgeVariant){if(!(minX>=-.02&&minY>=-.02&&maxX<=a.size+.02&&maxY<=a.size+.02))clipped.push(`${a.key}: [${[minX,minY,maxX,maxY].map(v=>v.toFixed(2))}]`);if(a.size===64&&(minX<2||minY<2||maxX>62||maxY>62))warnings.push(a.key+' has intentionally tight padding')}
 }
 for(const [category,ids]of [['units',Object.keys(U)],['buildings',Object.keys(B)],['resources',RES],['terrain',['grass','forest','farmland','mountain','water','desert','swamp']],['landmarks',['granary','quarry','trading','grove','tower','generic']]])for(const id of ids)assert(keys.has(category+'/'+id)||category==='buildings'&&id==='builders'&&keys.has('buildings/luxury')||category==='resources'&&id==='explosives'&&keys.has('resources/munitions'),'Missing '+category+'/'+id);
 assert(RES.length===13&&counts.resources===22,'13 live resources; 22 preserved legacy art sources');for(const kind of ['wall','stonewall','reinforcedWall'])for(let m=0;m<16;m++)assert(keys.has('buildings/'+kind+(m?'-'+m:'')),'Wall mask '+kind+'/'+m);for(let m=0;m<16;m++)assert(keys.has('improvements/bridge'+(m?'-'+m:'')),'Bridge mask '+m);for(const d of ['north','east','south','west'])assert(keys.has('units/sentinel-'+d),'Sentinel '+d);
 const legacy=JSON.parse(await fs.readFile('art/legacy-v1/manifest.json','utf8'));for(const a of legacy.items)assert(keys.has(a.key),'Lost existing asset '+a.key);assert(counts.deposits===8,'Deposit coverage');
 assert(!clipped.length,'Clipped SVG geometry: ' + clipped.join('; ' ));await win.happyDOM.abort();return {assets:keys.size,shapes,counts,tightPadding:warnings};
}
if(process.argv[1]?.endsWith('validate-art.mjs'))console.log(JSON.stringify(await validateArt(),null,2));
