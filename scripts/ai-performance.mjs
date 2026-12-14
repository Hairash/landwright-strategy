// Dedicated timing pass; run without other simulations/builds for useful wall times.
import fs from 'node:fs/promises';
import {newGame,addUnit,addBuilding} from '../dist/engine/state.js';
import {execute,assertState} from '../dist/engine/rules.js';
import {nextBotCommand} from '../dist/ai/bot.js';
import {refreshVision} from '../dist/engine/vision.js';
import {RES} from '../dist/config/balance.js';
const out=[];
for(const size of [24,32])for(const fog of [true,false])for(const timed of [false,true]){
 let s=newGame({size,seed:'perf-frontier-'+size,mapType:'continental',fog,controllers:[true,true,true,true],personalities:['aggressive','defender','industrial','trader'],victory:{military:true,economic:true,territorial:true}});
 // Reproducible, legal late-game stress position: four developed factions and 80 units.
 // This is a stress scenario, not an organic full-game outcome.
 s.round=70;s.terrain.fill('grass');s.deposits=[];s.landmarks=s.landmarks.map(l=>({...l,owner:null}));s.units=[];
 const homes=s.buildings.map(b=>b.pos);
 for(let owner=0;owner<4;owner++){
  const h=homes[owner];s.players[owner].stock=Object.fromEntries(RES.map(r=>[r,50]));s.players[owner].capabilities=['cultivation','defensiveCombat','cartography','mountaineering','reforestation','bridgeEngineering','masonryFortification','fortressEngineering','mechanicalTraps','demolitionEngineering','barricadeConstruction','barricadeDismantling'];
  const choices=[];for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const pos={x,y};if(s.buildings.some(b=>b.pos.x===x&&b.pos.y===y)||s.units.some(u=>u.pos?.x===x&&u.pos?.y===y)||s.landmarks.some(l=>l.pos.x===x&&l.pos.y===y))continue;
   if(Math.abs(x-h.x)+Math.abs(y-h.y)<=7)choices.push(pos);
  }
  choices.sort((a,b)=>(Math.abs(a.x-h.x)+Math.abs(a.y-h.y))-(Math.abs(b.x-h.x)+Math.abs(b.y-h.y)));
  for(const type of ['barracks','workshop','market','smelter','sawmill','toolmaker'])addBuilding(s,owner,type,choices.shift(),true);
  for(let i=0;i<20;i++)addUnit(s,owner,['fighter','fighter','siege','scout','worker'][i%5],choices.shift());
 }
 // Pack armies into a contested central front to exercise attacks and congestion.
 for(let owner=0;owner<4;owner++)s.units.filter(u=>u.owner===owner).forEach((u,i)=>{u.pos={x:size/2-5+i%10,y:size/2-4+owner*2+Math.floor(i/10)}});
 s.turns=Array(4).fill(70);s.knowledge=[];refreshVision(s);assertState(s);
 const times=[],turnTimes=[];let invalid=0,commands=0;
 for(let turn=0;turn<8&&s.winner===null;turn++){
  const owner=s.current,failed=new Set(),at=performance.now();let actions=0,attempts=0;
  while(s.current===owner&&s.winner===null){const start=performance.now();const c=actions>=30||attempts>=90?{type:'EndTurn'}:nextBotCommand(s,failed,timed?{timeMs:60}:{});times.push(performance.now()-start);attempts++;const r=execute(s,c);if(!r.ok){invalid++;failed.add(JSON.stringify(c));continue}s=r.state;commands++;actions++}
  turnTimes.push(performance.now()-at);assertState(s);
 }
 const stats=a=>{a.sort((a,b)=>a-b);return {medianMs:+a[Math.floor(a.length*.5)].toFixed(2),p95Ms:+a[Math.floor(a.length*.95)].toFixed(2),maxMs:+a.at(-1).toFixed(2)}};
 out.push({size,fog,timed,seed:'perf-frontier-'+size,startingRound:70,players:4,startingUnits:80,commands,invalid,decision:stats(times),turn:stats(turnTimes)});
 console.log(JSON.stringify(out.at(-1)));
}
await fs.writeFile('docs/v4/ai-performance.json',JSON.stringify({runtime:process.version,platform:process.platform,arch:process.arch,scenarios:out},null,2)+'\n');
