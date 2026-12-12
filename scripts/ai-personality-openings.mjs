// Controlled opening scenarios: each profile gets identical maps and both seats.
import fs from 'node:fs/promises';
import {newGame} from '../dist/engine/state.js';
import {botTurn} from '../dist/ai/bot.js';
import {botTurn as oldTurn} from './bench-baseline/bot.mjs';
import {PERSONALITIES} from '../dist/ai/personality.js';
import {assertState} from '../dist/engine/rules.js';
const results=[];
for(const mapType of ['continental','river'])for(const name of PERSONALITIES)for(const seat of [0,1]){
 let s=newGame({size:16,seed:'profile-elm',mapType,controllers:[true,true],personalities:[name,name],victory:{military:true,economic:true,territorial:true}});
 const built={},recruited={},unlocks={},actions={};let turnMs=0;
 while(s.round<=18&&s.winner===null){const owner=s.current,at=performance.now();s=(owner===seat?botTurn:oldTurn)(s,30,n=>{
  if(n.lastAction?.owner===seat){const type=n.lastAction.type;actions[type]=(actions[type]||0)+1}
  for(const b of n.buildings.filter(b=>b.owner===seat))built[b.type]??=n.round;
  for(const u of n.units.filter(u=>u.owner===seat))recruited[u.type]??=n.round;
  for(const cap of n.players[seat].capabilities)unlocks[cap]??=n.round;
 }).state;if(owner===seat)turnMs+=performance.now()-at;assertState(s)}
 results.push({name,mapType,seed:'profile-elm',seat,round:s.round,winner:s.winner,explored:s.knowledge[seat].cells.filter(Boolean).length,landmarks:s.landmarks.filter(l=>l.owner===seat).length,built,recruited,unlocks,actions,turnMs:Math.round(turnMs)});
 console.log(JSON.stringify(results.at(-1)));
}
await fs.writeFile('docs/ai-personality-openings.json',JSON.stringify(results,null,2)+'\n');
