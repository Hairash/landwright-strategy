import {State,Pos,CellMemory,Knowledge,distance,key,same} from './state.js';
import {emptyStock,U,B} from '../config/balance.js';
export const visible=(s:State,owner:number,p:Pos)=>!s.config.fog||!!s.knowledge[owner]?.visible[p.y*s.config.size+p.x];
export function detection(s:State,owner:number,p:Pos){return s.units.some(u=>u.owner===owner&&u.type==='scout'&&u.pos&&distance(u.pos,p)<=4)||s.buildings.some(b=>b.owner===owner&&b.type==='watchtower'&&b.ready&&distance(b.pos,p)<=4)}
export function refreshVision(s:State){if(s.projection)return;const n=s.config.size;
 for(const player of s.players){const k:Knowledge=s.knowledge[player.id]||{visible:[],cells:Array(n*n).fill(null),seenUnits:{},epoch:0};k.detected??=[];k.visible=Array(n*n).fill(!s.config.fog);
 const source=(p:Pos,r:number,waterOnly=false)=>{for(let y=Math.max(0,p.y-r);y<=Math.min(n-1,p.y+r);y++)for(let x=Math.max(0,p.x-r);x<=Math.min(n-1,p.x+r);x++)if(distance(p,{x,y})<=r&&(!waterOnly||s.terrain[y*n+x]==='water'))k.visible[y*n+x]=true};
 for(const b of s.buildings)if(b.owner===player.id&&b.ready){if(b.type==='lighthouse'){source(b.pos,7,true);source(b.pos,2)}else source(b.pos,b.type==='hq'?3:b.type==='watchtower'?4:2)}
 for(const u of s.units)if(u.owner===player.id&&u.pos)source(u.pos,u.type==='scout'?4:U[u.type].naval?3:2);
 for(const l of s.landmarks)if(l.owner===player.id&&l.type==='tower')source(l.pos,5);
 for(let i=0;i<n*n;i++)if(k.visible[i]){const p={x:i%n,y:Math.floor(i/n)},b=s.buildings.find(b=>same(b.pos,p)),l=s.landmarks.find(l=>same(l.pos,p)),a=s.deployables?.find(a=>same(a.pos,p));const cell:CellMemory={terrain:s.terrain[i],bridge:s.bridges.includes(key(p))};
 if(a&&(a.owner===player.id||a.kind==='barricade'||k.detected.includes(a.id)||detection(s,player.id,p))){cell.deployable=structuredClone(a);if(!k.detected.includes(a.id)){k.detected.push(a.id);if(a.owner!==player.id&&a.kind!=='barricade')k.secretEpoch=(k.secretEpoch||0)+1}}
 if(b)cell.building=structuredClone(b);if(l)cell.landmark={pos:{...p},owner:l.owner,...(l.type?{type:l.type}:{})};
 const fingerprint=(m:CellMemory|null)=>m?JSON.stringify({...m,building:m.building?.owner===player.id?undefined:m.building,deployable:m.deployable?.owner===player.id?undefined:m.deployable}):'';
 if(fingerprint(k.cells[i])!==fingerprint(cell))k.epoch++;k.cells[i]=cell;
 }
 for(const u of s.units)if(u.owner!==player.id&&u.pos&&k.visible[u.pos.y*n+u.pos.x]){const value=JSON.stringify({pos:u.pos,type:u.type,hp:u.hp});if(k.seenUnits[u.id]!==value)k.epoch++;k.seenUnits[u.id]=value}
 for(const [id,value]of Object.entries(k.seenUnits)){if(value==='missing')continue;const previous=JSON.parse(value) as {pos:Pos};if(k.visible[previous.pos.y*n+previous.pos.x]&&!s.units.some(u=>u.id===Number(id)&&u.pos&&k.visible[u.pos.y*n+u.pos.x])){k.seenUnits[Number(id)]='missing';k.epoch++}}s.knowledge[player.id]=k;
 }}
export function project(s:State,owner:number):State {if(s.projection)return s;const k=s.knowledge[owner];const out:State={...s,undo:undefined,lastAction:s.lastAction?structuredClone(s.lastAction):undefined};out.projection=true;out.observer=owner;out.terrain=k.cells.map((c,i)=>k.visible[i]?s.terrain[i]:c?.terrain||'unknown');out.bridges=k.cells.flatMap((c,i)=>c?.bridge?[key({x:i%s.config.size,y:Math.floor(i/s.config.size)})]:[]);
 delete out.deposits;
 out.research=s.research?.filter(r=>r.owner===owner).map(r=>({...r}));
 out.deployables=k.cells.flatMap((c,i)=>c?.deployable?[{...structuredClone(c.deployable),remembered:!k.visible[i]}]:[]).filter(a=>a.owner!==owner);
 out.deployables.push(...structuredClone(s.deployables?.filter(a=>a.owner===owner)||[]));
 out.buildings=s.buildings.filter(b=>b.owner===owner||visible(s,owner,b.pos)).map(b=>structuredClone(b));for(const [i,c]of k.cells.entries())if(!k.visible[i]&&c?.building&&c.building.owner!==owner)out.buildings.push({...structuredClone(c.building),remembered:true});
 out.units=s.units.filter(u=>u.owner===owner||(u.pos&&visible(s,owner,u.pos))).map(u=>({...structuredClone(u),passengers:u.owner===owner?[...u.passengers]:[]}));
 out.landmarks=[];for(const [i,c]of k.cells.entries()){if(k.visible[i]){const actual=s.landmarks.find(l=>l.pos.y*s.config.size+l.pos.x===i);if(actual)out.landmarks.push(structuredClone(actual))}else if(c?.landmark)out.landmarks.push(structuredClone(c.landmark))}for(const l of s.landmarks.filter(l=>l.owner===owner))if(!out.landmarks.some(v=>same(v.pos,l.pos)))out.landmarks.push(structuredClone(l));
 out.players=out.players.map(p=>p.id===owner||!s.config.fog?p:{...p,stock:emptyStock(),capabilities:k.knownCaps?.[p.id]||[],licenses:[]});out.knowledge=out.knowledge.map((v,i)=>i===owner?v:{visible:[],cells:[],seenUnits:{},epoch:0});out.log=s.log.filter(msg=>/Monument|eliminated|frontier|Field school/.test(msg));if(out.lastAction){out.lastAction.tiles=out.lastAction.tiles.filter(p=>visible(s,owner,p));if(out.lastAction.path)out.lastAction.path=out.lastAction.path.filter(p=>visible(s,owner,p));}
 if(out.lastAction&&['PlaceTimedBomb','PlaceMechanicalTrap'].includes(out.lastAction.type)&&out.lastAction.owner!==owner&&!out.deployables.some(a=>!a.remembered&&a.owner===out.lastAction!.owner&&out.lastAction!.tiles.some(p=>same(p,a.pos))))out.lastAction={...out.lastAction,tiles:[],path:[]};
 out.effects=(s.effects||[]).filter(e=>e.seen[owner]?.length).map(e=>({...e,tiles:e.seen[owner],units:e.units.filter(u=>u.owner===owner||u.pos&&e.seen[owner].some(p=>same(p,u.pos!))).map(u=>({...u,passengers:u.owner===owner?u.passengers:[]})),buildings:e.buildings.filter(b=>b.owner===owner||e.seen[owner].some(p=>same(p,b.pos))),seen:{[owner]:e.seen[owner]},recipient:e.units.some(u=>u.id===e.recipient&&(u.owner===owner||u.pos&&e.seen[owner].some(p=>same(p,u.pos!))))?e.recipient:undefined}));return out;
}
