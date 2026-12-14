import {specializeMap} from './geography.js';
import {State,Config,Pos,random,addBuilding,addUnit,adjacent,key,distance} from './state.js';
import {emptyStock,MAP_TYPES,LANDMARKS,LandmarkType,MapType,Terrain} from '../config/balance.js';
export function generateMap(config:Config):State {
 if(![12,16,24,32].includes(config.size)||config.controllers.length<2||config.controllers.length>4||!Object.values(config.victory).some(Boolean))throw Error('Choose a supported map size, 2–4 players and a victory condition');
 const n=config.size,rng=random(config.seed),selected=config.mapType||'random';if(!MAP_TYPES.includes(selected))throw Error('Unknown map pattern');
 const type:MapType=selected==='random'?MAP_TYPES[1+Math.floor(rng()*6)]:selected;
 const s:State={version:2,config:{...structuredClone(config),fog:config.fog!==false,mapType:type},terrain:Array(n*n).fill('grass'),players:config.controllers.map((bot,id)=>({id,name:`${bot?'Bot':'Player'} ${id+1}`,bot,alive:true,stock:{...emptyStock(),wood:15,food:10},economic:0,territorial:0,capabilities:[],licenses:[]})),units:[],buildings:[],landmarks:[],current:0,round:1,roundDone:[],roundQualified:{economic:[],territorial:[]},nextId:1,winner:null,reason:'',log:['A new frontier awaits.'],revision:0,bridges:[],knowledge:[],territorialThreshold:LANDMARKS[n].threshold};
 const homes=[{x:2,y:2},{x:n-3,y:n-3},{x:n-3,y:2},{x:2,y:n-3}];
 const water=(x:number,y:number)=>{if(x>=0&&y>=0&&x<n&&y<n)s.terrain[y*n+x]='water'};
 // Structured continuous channels/lakes, with bounded deterministic terrain noise.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const nx=(x+.5)/n,ny=(y+.5)/n;let wet=false;
  if(type==='river')wet=Math.abs(x-(n/2+Math.sin(y/n*5)*n*.08))<n*.075;
  else if(type==='sea')wet=((nx-.5)**2/(.34**2)+(ny-.5)**2/(.31**2))<1;
  else if(type==='archipelago')wet=(Math.abs(nx-.5)<.11||Math.abs(ny-.5)<.11||x===0||y===0||x===n-1||y===n-1);
  else if(type==='lakes')wet=[{x:.32,y:.37},{x:.72,y:.62},{x:.3,y:.78}].some(p=>((nx-p.x)**2+(ny-p.y)**2)<.024);
  else wet=(nx>.65&&ny<.21)||(nx<.2&&ny>.65);
  if(wet)water(x,y);
 }
 // Coherent forest/mountain bands leave deliberate passable gaps.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(s.terrain[i]==='water')continue;const band=Math.sin(x*.67+Math.sin(y*.37)*2)+Math.cos(y*.55);if(band>.8)s.terrain[i]='forest';if(band<-1.35&&(type==='highlands'||rng()<.55))s.terrain[i]='mountain';if(s.terrain[i]==='grass'&&rng()<.009)s.terrain[i]='farmland'}
 const set=(p:Pos,t:Terrain)=>{if(p.x>=0&&p.y>=0&&p.x<n&&p.y<n)s.terrain[p.y*n+p.x]=t};
 for(let owner=0;owner<config.controllers.length;owner++){
  const h=homes[owner];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set({x:h.x+dx,y:h.y+dy},'grass');
  set({x:h.x-2,y:h.y},'forest');set({x:h.x-2,y:h.y-1},'forest');set({x:h.x,y:h.y-2},'mountain');
  addBuilding(s,owner,'hq',h,true);addUnit(s,owner,'worker',{x:h.x,y:h.y+1});
 }
 // Connect each coastal inlet to existing coherent water, without a high-coverage perimeter ring.
 for(let owner=0;owner<config.controllers.length;owner++){const h=homes[owner],start={x:h.x+2,y:h.y};let closest:Pos|undefined,best=Infinity;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(s.terrain[y*n+x]==='water'){const pos={x,y},d=distance(start,pos);if(d<best){best=d;closest=pos}}if(!closest){closest={x:Math.floor(n/2),y:Math.floor(n/2)-1};water(closest.x,closest.y);water(closest.x+1,closest.y);water(closest.x,closest.y+1)}let p={...start};water(p.x,p.y);while(key(p)!==key(closest)){if(p.y!==closest.y)p.y+=Math.sign(closest.y-p.y);else p.x+=Math.sign(closest.x-p.x);if(!s.buildings.some(b=>key(b.pos)===key(p))&&!s.units.some(u=>u.pos&&key(u.pos)===key(p)))water(p.x,p.y)}}
 // Land-based patterns get an interior traversable spine without flattening lakes.
 if(type!=='archipelago'&&type!=='sea'&&type!=='river')for(let owner=0;owner<config.controllers.length;owner++){let p={...homes[owner]};while(p.x!==Math.floor(n/2)){p.x+=Math.sign(Math.floor(n/2)-p.x);set(p,'grass')}while(p.y!==Math.floor(n/2)){p.y+=Math.sign(Math.floor(n/2)-p.y);set(p,'grass')}}
 // Coastal channels must not erase the guaranteed basic-resource start.
 for(const h of homes.slice(0,config.controllers.length)){set({x:h.x-2,y:h.y},'forest');set({x:h.x-2,y:h.y-1},'forest');set({x:h.x,y:h.y-2},'mountain')}
 // Farthest-point distributed placement, deterministic spacing relaxation, never stacking.
 const candidates:Pos[]=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const p={x,y};if(!homes.slice(0,config.controllers.length).some(h=>x===h.x-2&&(y===h.y||y===h.y-1)||x===h.x&&y===h.y-2)&&s.terrain[y*n+x]!=='water'&&s.terrain[y*n+x]!=='mountain'&&!s.buildings.some(b=>distance(b.pos,p)<3)&&!s.units.some(u=>u.pos&&distance(u.pos,p)===0))candidates.push(p)}
 const types:LandmarkType[]=['granary','quarry','trading','grove','tower'];let spacing=Math.max(3,Math.floor(n/4));
 while(s.landmarks.length<LANDMARKS[n].count){let best:Pos|undefined,bestScore=-Infinity;for(const p of candidates){if(s.landmarks.some(l=>key(l.pos)===key(p)||distance(l.pos,p)<spacing))continue;const near=s.landmarks.length?Math.min(...s.landmarks.map(l=>distance(l.pos,p))):0;const ds=homes.slice(0,config.controllers.length).map(h=>distance(h,p));const score=near*5+Math.min(...ds)- (Math.max(...ds)-Math.min(...ds))*.25;if(score>bestScore){best=p;bestScore=score}}if(!best){if(spacing>1){spacing--;continue}throw Error('Landmark placement failed')}set(best,'grass');s.landmarks.push({pos:best,owner:null,type:types[s.landmarks.length%types.length]})}
 const waterCount=s.terrain.filter(t=>t==='water').length,land=n*n-waterCount;
 s.metrics={waterPercent:100*waterCount/(n*n),farmlandPercent:100*s.terrain.filter(t=>t==='farmland').length/land,landmarkSpacing:Math.min(...s.landmarks.flatMap((a,i)=>s.landmarks.slice(i+1).map(b=>distance(a.pos,b.pos))))};
 if(!config.legacy)specializeMap(s);return s;
}
