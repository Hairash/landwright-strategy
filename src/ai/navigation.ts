import {State,Unit,Pos,key,adjacent,tile,distance,same} from '../engine/state.js';
import {travelCost,reachable} from '../engine/rules.js';
import {U} from '../config/balance.js';
import {disabled,cover} from '../engine/tactics.js';

// All geometry and occupancy come from the observer projection, including path candidates.
export function navigation(s:State,expired=()=>false){
 const blocked=new Set(s.buildings.map(b=>key(b.pos)));
 const buildings=blocked;
 const cache=new Map<string,Map<string,number>>();
 function field(u:Unit,targets:Pos[],range=0){
  const id=u.type+':'+targets.map(key).join(';')+':'+range;
  if(cache.has(id))return cache.get(id)!;
  const costs=new Map<string,number>(),buckets:Pos[][]=Array.from({length:s.config.size*s.config.size*3+1},()=>[]);
  for(const t of targets)for(let y=Math.max(0,t.y-range);y<=Math.min(s.config.size-1,t.y+range);y++)for(let x=Math.max(0,t.x-range);x<=Math.min(s.config.size-1,t.x+range);x++){
   const p={x,y};if(distance(t,p)>range||!Number.isFinite(travelCost(s,u,p))||(buildings.has(key(p))))continue;
   costs.set(key(p),0);buckets[0].push(p);
  }
  for(let i=0;i<buckets.length&&!expired();i++)for(const p of buckets[i]){
   if(costs.get(key(p))!==i)continue;
   for(const q of adjacent(s,p)){
    // Mobile friends cause congestion, not permanent strategic disconnection.
    if(buildings.has(key(q))||!Number.isFinite(travelCost(s,u,q)))continue;
    const cost=i+travelCost(s,u,p)+(blocked.has(key(q))?1:0)+(s.deployables?.some(a=>a.armed&&['trap','barricade'].includes(a.kind)&&same(a.pos,p))?20:0);
    if(cost<buckets.length&&cost<(costs.get(key(q))??Infinity)){costs.set(key(q),cost);buckets[cost].push(q)}
   }
  }
  cache.set(id,costs);return costs;
 }
 return {field,reachable:(u:Unit)=>reachable(s,u)};
}
export function danger(s:State,u:Unit,p:Pos){
 let value=0;
 for(const e of s.units){if(e.owner===u.owner||!e.pos||disabled(s,e))continue;const d=distance(e.pos,p);
  if(e.type==='fighter'&&d<=U[e.type].move+1)value+=Math.max(1,2-cover(s,{...u,pos:p}))*(d===1?1:.75);
  if(e.type==='warship'&&d<=6)value+=d<=3?2:1;
  if(e.type==='sentinel'&&e.facing&&((e.facing==='east'&&p.x>e.pos.x||e.facing==='west'&&p.x<e.pos.x)&&p.y===e.pos.y||(e.facing==='north'&&p.y<e.pos.y||e.facing==='south'&&p.y>e.pos.y)&&p.x===e.pos.x))value+=3;
  if(e.type==='bombardier'&&d<=3)value+=1;
 }
 for(const b of s.buildings)if(b.owner!==u.owner&&b.type==='ballista'&&b.ready&&distance(b.pos,p)<=2)value+=b.remembered?1:2;
 for(const a of s.deployables||[])if(a.kind==='bomb'&&distance(a.pos,p)<=1)value+=a.remembered?2:8;else if((a.kind==='trap'||a.kind==='barricade')&&same(a.pos,p))value+=a.remembered?1:4;
 // A stale sighting is uncertainty, never a current target or exact occupied cell.
 for(const [id,v]of Object.entries(s.knowledge[u.owner]?.seenUnits||{})){
  if(v==='missing'||s.units.some(e=>e.id===Number(id)))continue;
  const old=JSON.parse(v);if(old.pos&&['fighter','sentinel','warship'].includes(old.type)&&distance(old.pos,p)<=3)value+=.25;
 }
 if(!s.knowledge[u.owner]?.visible[p.y*s.config.size+p.x])value+=.2;
 return value;
}
export function frontier(s:State,u:Unit):Pos[]{
 const radius=u.type==='scout'?4:U[u.type].naval?3:2,result:Pos[]=[];
 for(let y=0;y<s.config.size;y++)for(let x=0;x<s.config.size;x++){
  const p={x,y};if(!Number.isFinite(travelCost(s,u,p))||s.buildings.some(b=>same(b.pos,p)))continue;
  if(adjacent(s,p).some(q=>tile(s,q)==='unknown')||[ {x:x+radius,y},{x:x-radius,y},{x,y:y+radius},{x,y:y-radius}].some(q=>q.x>=0&&q.y>=0&&q.x<s.config.size&&q.y<s.config.size&&tile(s,q)==='unknown'))result.push(p);
 }
 return result;
}
export function discovery(s:State,u:Unit,p:Pos){let n=0;const r=u.type==='scout'?4:U[u.type].naval?3:2;
 for(let y=Math.max(0,p.y-r);y<=Math.min(s.config.size-1,p.y+r);y++)for(let x=Math.max(0,p.x-r);x<=Math.min(s.config.size-1,p.x+r);x++)if(distance(p,{x,y})<=r&&!s.knowledge[u.owner].cells[y*s.config.size+x])n++;
 return n;
}
