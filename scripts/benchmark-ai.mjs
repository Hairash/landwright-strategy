// Full games through the same command selection and authoritative execution as the UI.
import fs from 'node:fs/promises';
import {newGame} from '../dist/engine/state.js';
import {execute,assertState} from '../dist/engine/rules.js';
import {nextBotCommand} from '../dist/ai/bot.js';
import {nextBotCommand as baseline} from './bench-baseline/bot.mjs';
const args=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,v='true']=a.replace(/^--/,'').split('=');return [k,v]}));
const mode=args.mode||'self', rounds=Number(args.rounds||100),size=Number(args.size||12),players=Number(args.players||2);
const seeds=(args.seeds||'tune-ash,tune-birch').split(','),maps=(args.maps||'continental,highlands,archipelago').split(',');
if(mode!=='self')throw Error('The frozen v3 baseline uses retired rules. Use --mode=self for v4 comparisons.');
const profiles=['aggressive','defender','industrial','trader','explorer'];
const results=[];const out=args.out||'docs/v4/ai-benchmark.json';
for(const mapType of maps)for(const seed of seeds)for(let swap=0;swap<(mode==='baseline'?1:2);swap++){
 const bots=Array.from({length:players},(_,i)=>mode==='baseline'?'baseline':mode==='self'?'new':i===swap?'new':'baseline');
 const personalities=Array.from({length:players},(_,i)=>args.personality||profiles[(seeds.indexOf(seed)+maps.indexOf(mapType)+(mode==='self'?(swap?players-1-i:i):0))%5]);
 let s=newGame({size,seed,mapType,fog:args.fog!=='false',controllers:Array(players).fill(true),personalities,victory:{military:true,economic:args.victory!=='military',territorial:args.victory!=='military'}});
 const stats=Array.from({length:players},()=>({actions:{},invalid:0,turns:0,ms:[],goals:{},built:{},recruited:{},explored:0,landmarks:0,lateMs:[],unlocks:[]})),trace=[];
 const start=performance.now();
 while(s.winner===null&&s.round<=rounds){const owner=s.current,st=stats[owner],failed=new Set();let actions=0,attempts=0;const at=performance.now();
 while(s.winner===null&&s.current===owner){const command=actions>=30||attempts>=90?{type:'EndTurn'}:(bots[owner]==='baseline'?baseline:nextBotCommand)(s,failed,args.timeMs?{timeMs:Number(args.timeMs)}:{});attempts++;
 const r=execute(s,command);if(!r.ok){st.invalid++;failed.add(JSON.stringify(command));if(trace.length<120)trace.push({round:s.round,owner,command,error:r.error});continue}
 if(s.botMemory?.[owner]?.goal){const goal=s.botMemory[owner].goal.kind;st.goals[goal]=(st.goals[goal]||0)+1}
 st.actions[command.type]=(st.actions[command.type]||0)+1;
 if(command.type==='BuildBuilding')st.built[command.kind]=(st.built[command.kind]||0)+1;
 if(command.type==='RecruitUnit')st.recruited[command.kind]=(st.recruited[command.kind]||0)+1;
 if(args.trace==='true'&&['BuildBuilding','AttackBuilding','AttackUnit','TradeResource'].includes(command.type)&&trace.length<600)trace.push({round:s.round,owner,command,goal:s.botMemory?.[owner]?.goal,reason:s.botMemory?.[owner]?.reason});
 for(const player of r.state.players)for(const cap of player.capabilities)if(!s.players[player.id].capabilities.includes(cap))stats[player.id].unlocks.push({cap,round:r.state.round});
 s=r.state;if(command.type!=='EndTurn')actions++;
 }
 st.ms.push(performance.now()-at);if(s.round>30)st.lateMs.push(performance.now()-at);st.turns++;assertState(s);
 }
 if(args.state)await fs.writeFile(args.state+'-'+swap+'.json',JSON.stringify(s));
 const result={mode,size,mapType,seed,swap,bots,personalities,winner:s.winner,reason:s.reason||'Turn limit',round:s.round,elapsedMs:Math.round(performance.now()-start),stats:stats.map((st,i)=>{const a=st.ms.sort((a,b)=>a-b);return {...st,ms:undefined,lateMs:undefined,lateP95Ms:Math.round(st.lateMs.sort((a,b)=>a-b)[Math.floor(st.lateMs.length*.95)]||0),meanMs:Math.round(a.reduce((a,b)=>a+b,0)/a.length),p95Ms:Math.round(a[Math.floor(a.length*.95)]||0),maxMs:Math.round(a.at(-1)||0),explored:s.knowledge[i].cells.filter(Boolean).length,landmarks:s.landmarks.filter(l=>l.owner===i).length,stock:s.players[i].stock}}),trace};
 results.push(result);console.log(JSON.stringify({...result,trace:undefined}));await fs.writeFile(out,JSON.stringify(results,null,2)+'\n');
}
