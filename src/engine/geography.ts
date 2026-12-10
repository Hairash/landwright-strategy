import {State,Pos,random,adjacent,distance,key,occupied,tile} from './state.js';
import {RAW,DEPOSIT_TERRAIN,Resource,Terrain} from '../config/balance.js';
// Weighted travel counts plausible sea access without pretending ships are free.
export function travelDistances(s:State,home:Pos){const costs=new Map<string,number>([[key(home),0]]),queue=[home];while(queue.length){queue.sort((a,b)=>costs.get(key(a))!-costs.get(key(b))!);const p=queue.shift()!;for(const q of adjacent(s,p)){const t=tile(s,q),step=t==='water'?6:t==='swamp'?3:t==='forest'?2:1,score=costs.get(key(p))!+step;if(score<(costs.get(key(q))??Infinity)){costs.set(key(q),score);queue.push(q)}}}return costs}
export function specializeMap(s:State){const rng=random(s.config.seed+':specialization'),n=s.config.size,homes=s.buildings.filter(b=>b.type==='hq').map(b=>b.pos);s.deposits=[];
 const phase=rng()*7;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p={x,y},i=y*n+x;if(homes.some(h=>distance(h,p)<=4)||s.landmarks.some(l=>key(l.pos)===key(p))||occupied(s,p))continue;const t=s.terrain[i],biome=Math.sin(x*.31+phase)+Math.cos(y*.29-phase);if(t==='grass'&&biome>1)s.terrain[i]='desert';if((t==='grass'||t==='forest')&&biome<-.9)s.terrain[i]='swamp'}
 const targets:Record<number,[number,number]>={12:[6,10],16:[10,16],24:[18,28],32:[30,45]},[lo,hi]=targets[n],total=lo+Math.floor(rng()*(hi-lo+1));
 const sites=(p:Pos)=>adjacent(s,p).filter(q=>['grass','desert'].includes(tile(s,q))&&!occupied(s,q)&&!s.landmarks.some(l=>key(l.pos)===key(q))&&!s.deposits!.some(d=>key(d.pos)===key(q)));
 const valid=(p:Pos,r:Resource)=>DEPOSIT_TERRAIN[r]?.includes(tile(s,p))&&!occupied(s,p)&&!s.landmarks.some(l=>key(l.pos)===key(p))&&!s.deposits!.some(d=>key(d.pos)===key(p))&&sites(p).length>0&&s.deposits!.every(d=>sites(d.pos).some(q=>key(q)!==key(p)));
 const options:{pos:Pos;resource:Resource}[]=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const resource of RAW){const pos={x,y};if(valid(pos,resource))options.push({pos,resource})}
 // One reachable, local opportunity per start, then irregular regional/contested placement.
 for(const h of homes){const costs=travelDistances(s,h);const nearby=options.filter(d=>valid(d.pos,d.resource)&&distance(h,d.pos)>=3&&distance(h,d.pos)<=6&&sites(d.pos).some(p=>(costs.get(key(p))??Infinity)<=9)&&homes.every(other=>other===h||distance(other,d.pos)>=distance(h,d.pos)));if(nearby.length)s.deposits.push(nearby[Math.floor(rng()*nearby.length)]);else{const p={x:h.x-1,y:h.y+2};s.terrain[p.y*n+p.x]='grass';s.deposits.push({pos:p,resource:'spices'})}}
 let attempts=0;while(s.deposits.length<total&&attempts++<options.length*4){const d=options[Math.floor(rng()*options.length)];if(!d||!valid(d.pos,d.resource))continue;if(s.deposits.some(a=>distance(a.pos,d.pos)===1)&&rng()<.65)continue;s.deposits.push(d)}
 // Bounded exhaustive fallback avoids unlucky random retries missing the requested count.
 for(const d of options)if(s.deposits.length<total&&valid(d.pos,d.resource))s.deposits.push(d);
 s.metrics={...s.metrics,rareDeposits:s.deposits.length,desert:s.terrain.filter(t=>t==='desert').length,swamp:s.terrain.filter(t=>t==='swamp').length};
}
