import {State,Pos,random,adjacent,distance,key,occupied,tile} from './state.js';
import {Terrain} from '../config/balance.js';
// Weighted travel counts plausible sea access without pretending ships are free.
export function travelDistances(s:State,home:Pos){const costs=new Map<string,number>([[key(home),0]]),queue=[home];while(queue.length){queue.sort((a,b)=>costs.get(key(a))!-costs.get(key(b))!);const p=queue.shift()!;for(const q of adjacent(s,p)){const t=tile(s,q),step=t==='water'?6:t==='swamp'?3:t==='forest'?2:1,score=costs.get(key(p))!+step;if(score<(costs.get(key(q))??Infinity)){costs.set(key(q),score);queue.push(q)}}}return costs}
export function specializeMap(s:State){const rng=random(s.config.seed+':specialization'),n=s.config.size,homes=s.buildings.filter(b=>b.type==='hq').map(b=>b.pos);s.deposits=[];
 const phase=rng()*7;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p={x,y},i=y*n+x;if(homes.some(h=>distance(h,p)<=4)||s.landmarks.some(l=>key(l.pos)===key(p))||occupied(s,p))continue;const t=s.terrain[i],biome=Math.sin(x*.31+phase)+Math.cos(y*.29-phase);if(t==='grass'&&biome>1)s.terrain[i]='desert';if((t==='grass'||t==='forest')&&biome<-.9)s.terrain[i]='swamp'}
 delete s.deposits;
 s.metrics={...s.metrics,desert:s.terrain.filter(t=>t==='desert').length,swamp:s.terrain.filter(t=>t==='swamp').length};
}
