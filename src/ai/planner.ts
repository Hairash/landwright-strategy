import {State,Unit,Pos,key,distance,adjacent,tile,same,occupied} from '../engine/state.js';
import {Command,previewCommand,attackPreview,reachable,canPay,travelCost} from '../engine/rules.js';
import {B,U,RES,TACTICS} from '../config/balance.js';
import {disabled,footprint,ray,turnIndex} from '../engine/tactics.js';
import {project,visible} from '../engine/vision.js';
import {assignments} from '../engine/economy.js';
import {specialistCandidates} from './specialists.js';
import {Goal,BotMemory,personality,PROFILES} from './personality.js';
import {navigation,danger,frontier,discovery} from './navigation.js';
import {economicChoices,Choice} from './economy.js';
export interface DecisionOptions {timeMs?:number;previews?:number}
export interface Decision {command:Command;memory:BotMemory;goal:Goal;reason:string;previews:number;candidates:number}

// Deliberately discard authoritative sequencing, other players' plans and event metadata.
// This is the only input boundary for every planner, route, candidate and rollout.
export function decisionView(state:State):State {
 const s=project(state,state.current),owner=s.current;
 return {...s,config:{...s.config,seed:'observed',controllers:[...s.config.controllers]},
  nextId:Math.max(0,...s.units.map(u=>u.id),...s.buildings.map(b=>b.id),...(s.deployables||[]).map(d=>d.id))+1,
  undo:undefined,lastAction:undefined,effects:[],log:[],metrics:undefined,revision:0,cameraViews:undefined,
  botMemory:s.botMemory?.[owner]?{[owner]:structuredClone(s.botMemory[owner])}:undefined};
}
function chooseGoal(s:State,previous:BotMemory|undefined):Goal {
 const owner=s.current,p=PROFILES[personality(s)],hq=s.buildings.find(b=>b.owner===owner&&b.type==='hq')!;
 const own=s.units.filter(u=>u.owner===owner&&u.pos),enemy=s.units.filter(u=>u.owner!==owner&&u.pos),territory=s.landmarks.filter(l=>l.owner===owner).length;
 const threats=enemy.filter(u=>distance(u.pos!,hq.pos)<=6&&['fighter','siege','bombardier','sentinel'].includes(u.type));
 const near=s.buildings.filter(b=>b.owner!==owner&&['hq','monument'].includes(b.type)).sort((a,b)=>(a.type==='monument'?-12:0)-(b.type==='monument'?-12:0)||distance(a.pos,hq.pos)-distance(b.pos,hq.pos))[0];
 const options:{kind:Goal['kind'];score:number;target?:Pos;reason:string}[]=[{kind:'explore',score:40*p.explore,reason:'Find reachable objectives and inputs'}];
 if(threats.length)options.push({kind:'survive',score:160+threats.length*10,target:hq.pos,reason:'Visible attackers threaten home production'});
 if(s.config.victory.territorial)options.push({kind:'territory',score:65+territory*10+(s.players[owner].capabilities.includes('cartography')?15:0)+10*p.explore,target:s.landmarks.filter(l=>l.owner!==owner).sort((a,b)=>distance(a.pos,hq.pos)-distance(b.pos,hq.pos))[0]?.pos,reason:territory>=s.territorialThreshold?'Hold landmark majority through the victory timer':'Secure a landmark majority with guild scouts'});
 if(near)options.push({kind:'attack',score:55*p.pressure+own.filter(u=>u.type==='siege').length*9+(near.type==='monument'?80:0),target:near.pos,reason:near.remembered?'Reconnoiter last-seen strategic building':'Pressure a visible strategic building'});
 if(s.config.victory.economic)options.push({kind:'monument',score:35*p.economy+(canPay(s.players[owner].stock,B.monument.cost)?160:0)+(s.round>35?35:0)+(s.buildings.some(b=>b.owner===owner&&b.type==='monument')?140:0),reason:'Complete and protect the monument supply chain'});
 let selected=options.sort((a,b)=>b.score-a.score)[0];
 const old=previous?.goal,progress=territory*100+own.length+s.knowledge[owner].cells.filter(Boolean).length+s.buildings.filter(b=>b.owner===owner).length*3;
 const newRound=previous?.round!==s.round,stalled=old&&newRound?(progress>old.progress?0:old.stalled+1):old?.stalled||0;
 if(old&&old.stalled<6&&s.round-old.since<10&&selected.kind!=='survive'){
  const keep=options.find(g=>g.kind===old.kind);if(keep&&keep.score+12>=selected.score)selected=keep;
 }
 if(old?.kind==='monument'&&s.config.victory.economic&&selected.kind!=='survive')selected={kind:'monument',score:100,reason:'Finish the committed ordinary-resource Monument chain'};
 if(stalled>=6&&selected.kind!=='survive'&&selected.kind!=='monument'&&s.config.victory.economic)selected={kind:'monument',score:90,reason:'Stalled territorial/attack route; diversify into a monument'};
 return {kind:selected.kind,target:selected.target,since:old?.kind===selected.kind?old.since:s.round,progress,stalled:old?.kind===selected.kind?stalled:0,reason:selected.reason};
}
function attacks(s:State):Command[]{
 const commands:Command[]=[],own=s.units.filter(u=>u.owner===s.current&&u.pos&&!u.attacked&&!u.work&&!disabled(s,u));
 for(const u of own){
  if(u.type==='fighter')for(const e of s.units.filter(e=>e.owner!==u.owner&&e.pos&&distance(e.pos,u.pos!)===1))commands.push({type:'AttackUnit',id:u.id,target:e.id});
  if(u.type==='siege'||u.type==='fighter')for(const b of s.buildings.filter(b=>b.owner!==u.owner&&!b.remembered&&(u.type==='siege'||b.type==='wall')&&distance(b.pos,u.pos!)<=(u.type==='fighter'?1:2)))commands.push({type:'AttackBuilding',id:u.id,target:b.id});
  if(u.type==='warship'){const centers=new Map<string,Pos>();for(const e of s.units.filter(e=>e.owner!==u.owner&&e.pos))for(const pos of [e.pos!,...adjacent(s,e.pos!)])if(distance(pos,u.pos!)<=3&&visible(s,u.owner,pos))centers.set(key(pos),pos);for(const pos of centers.values())commands.push({type:'AttackArea',id:u.id,pos});}
  if(u.type==='sentinel'&&u.facing&&ray(s,u).target)commands.push({type:'FireSentinel',id:u.id});
 }
 // A crowded battle must not exhaust the preview budget before a clear HQ win.
 const priority=(c:Command)=>{
  if(c.type==='AttackBuilding'){const b=s.buildings.find(b=>b.id===c.target)!;return (b.type==='hq'?1000:b.type==='monument'?700:0)+(b.hp<=4?100:0)}
  if(c.type==='AttackUnit'){const u=s.units.find(u=>u.id===c.id)!,t=s.units.find(u=>u.id===c.target)!;const p=attackPreview(s,u,t);return (p.remaining===0?80:0)-p.retaliation*5}
  return c.type==='FireSentinel'?60:20;
 };
 return commands.sort((a,b)=>priority(b)-priority(a));
}

function material(s:State){
 let value=0;for(const u of s.units){const weight=u.type==='siege'?9:u.type==='scout'?6:u.type==='worker'?4:7;value+=(u.owner===s.current?1.15:-1)*(u.hp*weight+12)}
 for(const b of s.buildings){if(b.remembered)continue;const weight=b.type==='hq'?25:b.type==='monument'?30:B[b.type].recruits?5:3;value+=(b.owner===s.current?1.3:-1)*(b.hp*weight+15)}
 return value;
}
export function decide(state:State,failed:Set<string>=new Set(),options:DecisionOptions={}):Decision {
 const name=personality(state),s=decisionView(state);s.config.personalities=s.players.map((_,i)=>i===s.current?name:'aggressive');
 const start=performance.now(),expired=()=>performance.now()-start>=(options.timeMs??Infinity),owner=s.current,profile=PROFILES[name],prior=s.botMemory?.[owner];
 const goal=chooseGoal(s,prior),memory:BotMemory={goal,round:s.round,visits:{...prior?.visits},unitTargets:{...prior?.unitTargets},rejectedSites:{...prior?.rejectedSites}};
 const own=s.units.filter(u=>u.owner===owner&&u.pos),enemies=s.units.filter(u=>u.owner!==owner&&u.pos),hq=s.buildings.find(b=>b.owner===owner&&b.type==='hq')!;
 // Remember only rejection feedback received through normal execution. Never probe
 // authoritative buildError or occupancy to pre-filter these candidates.
 for(const cell of Object.keys(memory.rejectedSites!))if(memory.rejectedSites![cell]<s.round)delete memory.rejectedSites![cell];
 for(const value of failed){try{const c=JSON.parse(value) as Command;if(c.type==='BuildBuilding')memory.rejectedSites![key(c.pos)]=s.round+4}catch{/* Ignore malformed external failure keys. */}}
 s.botMemory={[owner]:memory};
 for(const id of Object.keys(memory.unitTargets!))if(!own.some(u=>u.id===Number(id))||s.landmarks.some(l=>key(l.pos)===memory.unitTargets![Number(id)]&&l.owner===owner))delete memory.unitTargets![Number(id)];
 if(expired())return {command:{type:'EndTurn'},memory,goal,reason:'Decision time budget reached',previews:0,candidates:0};
 const choices:Choice[]=[],seen=new Set<string>(),add=(command:Command,score:number,why:string)=>{const k=JSON.stringify(command);if(score>0&&!seen.has(k)&&!failed.has(k)){seen.add(k);choices.push({command,score,why})}};
 let previews=0;const limit=options.previews??36;
 const preview=(view:State,c:Command)=>previews<limit&&!expired()?(previews++,previewCommand(view,c)):null;
 const base=material(s);
 for(const c of attacks(s)){
  const next=preview(s,c);if(!next)continue;const gain=material(next)-base;
  let sequence=0;
  // Two-action real-rules previews capture focus fire, guardian reaction and attack order.
  for(const follow of attacks(next).slice(0,4)){const after=preview(next,follow);if(after)sequence=Math.max(sequence,material(after)-material(next))}
  if(gain+sequence*.65>0)add(c,155+gain+sequence*.85,'Favorable attack / coordinated follow-up');
 }
 for(const c of specialistCandidates(s)){
  if(c.type==='MoveUnit')add(c,180,'Escape blast or protect support');
  else if(['PlaceTimedBomb','PlaceMechanicalTrap','StartBarricade'].includes(c.type)){
   const cost=c.type==='PlaceTimedBomb'?TACTICS.bombCost:c.type==='PlaceMechanicalTrap'?TACTICS.trapCost:TACTICS.barricadeCost;
   if(canPay(s.players[owner].stock,cost))add(c,c.type==='PlaceTimedBomb'?135:55,'Specialist area denial');
  }else if(c.type==='HealUnit'||c.type==='HealAtHospital'){
   if(canPay(s.players[owner].stock,c.type==='HealUnit'?{herbs:1}:{food:2,herbs:1}))add(c,145,'Restore vulnerable ally');
  }else add(c,c.type==='Disable'?160:95,'Specialist tactical opportunity');
 }
 const yieldRequests=new Map<number,Pos>();
 const nav=navigation(s,expired),claimed=new Set<string>(),claims=assignments({...s,buildings:s.buildings.map(b=>b.owner===owner?{...b,ready:true}:b)});
 for(const u of own){if(expired())break;if(u.work||!u.move||u.facing||disabled(s,u))continue;
  const reach=nav.reachable(u),positions=[...reach.values()].filter(r=>r.cost>0);if(!positions.length)continue;
  // A capture already in progress must survive until the next owner turn.
  if(s.landmarks.some(l=>l.capture?.unit===u.id)&&danger(s,u,u.pos!)<u.hp)continue;
  let targets:Pos[]=[],range=0,priority=48;
  if(u.type==='scout'&&s.players[owner].capabilities.includes('cartography')){
   const lands=s.landmarks.filter(l=>l.owner!==owner&&!claimed.has(key(l.pos))&&!s.units.some(v=>v.owner===owner&&v.id!==u.id&&v.pos&&same(v.pos,l.pos)));
   const ranked=lands.map(l=>({l,d:nav.field(u,[l.pos]).get(key(u.pos!))??Infinity})).filter(v=>Number.isFinite(v.d)).sort((a,b)=>(a.d-(prior?.unitTargets?.[u.id]===key(a.l.pos)?4:0))-(b.d-(prior?.unitTargets?.[u.id]===key(b.l.pos)?4:0)));
   if(ranked.length){targets=[ranked[0].l.pos];claimed.add(key(targets[0]));memory.unitTargets![u.id]=key(targets[0]);priority=100}
  }
  if(u.type==='siege'||u.type==='bombardier'){
   const buildings=s.buildings.filter(b=>b.owner!==owner).sort((a,b)=>(a.type==='hq'?-20:a.type==='monument'?-30:0)-(b.type==='hq'?-20:b.type==='monument'?-30:0)||distance(a.pos,u.pos!)-distance(b.pos,u.pos!));
   targets=buildings.slice(0,3).map(b=>b.pos);range=u.type==='siege'?2:1;priority=75*profile.pressure;
  }
  if(u.type==='fighter'||u.type==='warship'){
   targets=enemies.filter(e=>u.type!=='fighter'||!U[e.type].naval).sort((a,b)=>distance(a.pos!,u.pos!)-distance(b.pos!,u.pos!)).slice(0,3).map(e=>e.pos!);range=u.type==='fighter'?1:3;priority=68*profile.pressure;
   if(goal.kind==='survive')targets=enemies.filter(e=>distance(e.pos!,hq.pos)<7).map(e=>e.pos!);
   if(!targets.length){targets=own.filter(v=>v.type==='siege'||v.type==='scout'&&s.players[owner].capabilities.includes('cartography')).map(v=>v.pos!);range=2;priority=42}
  }
  if(u.type==='worker'){
   const producers=s.buildings.filter(b=>b.owner===owner&&['farm','weaver'].includes(b.type)&&(claims[b.id]?.length||0)<2);
   targets=producers.flatMap(b=>adjacent(s,b.pos).filter(p=>tile(s,p)==='grass'&&!s.landmarks.some(l=>same(l.pos,p))&&(!occupied(s,p)||same(p,u.pos!))&&!s.buildings.some(other=>other.owner===owner&&other.id<b.id&&['farm','weaver'].includes(other.type)&&distance(other.pos,p)===1)));
   priority=85;const clear=s.deployables?.filter(a=>!a.remembered&&a.owner!==owner&&s.players[owner].capabilities.includes(a.kind==='barricade'?'barricadeDismantling':a.kind==='trap'?'mechanicalTraps':'demolitionEngineering')).sort((a,b)=>distance(a.pos,u.pos!)-distance(b.pos,u.pos!))[0];if(clear){targets=adjacent(s,clear.pos).filter(p=>!occupied(s,p)||same(p,u.pos!));priority=100}if(!targets.length&&s.round>5)continue;
  }
  if(U[u.type].capacity){
   if(u.passengers.length){
    const passengers=u.passengers.map(id=>s.units.find(v=>v.id===id)!).filter(Boolean);
    for(const passenger of passengers)for(const pos of adjacent(s,u.pos!).filter(p=>visible(s,owner,p)&&!occupied(s,p)&&Number.isFinite(travelCost(s,passenger,p))&&distance(p,hq.pos)>=6))add({type:'UnloadTransport',id:u.id,passenger:passenger.id,pos},110+discovery(s,passenger,pos),'Land on a new shore');
    targets=[];for(let y=0;y<s.config.size;y++)for(let x=0;x<s.config.size;x++){const pos={x,y};if(tile(s,pos)==='water'&&distance(pos,hq.pos)>=6&&adjacent(s,pos).some(q=>['grass','farmland','desert'].includes(tile(s,q))&&!occupied(s,q)))targets.push(pos)}priority=90;
   }else{
    const passengers=own.filter(v=>v.id!==u.id&&!U[v.type].naval&&!U[v.type].capacity&&!v.work&&!v.attacked&&v.move>0&&distance(v.pos!,hq.pos)<6&&!s.landmarks.some(l=>l.capture?.unit===v.id));
    for(const v of passengers)if(distance(v.pos!,u.pos!)===1)add({type:'LoadTransport',id:v.id,transport:u.id},105,'Board for coastal exploration');
    targets=passengers.flatMap(v=>adjacent(s,v.pos!).filter(p=>Number.isFinite(travelCost(s,u,p))));priority=65;
   }
  }
  let field=targets.length?nav.field(u,targets,range):undefined;
  if(field&&!Number.isFinite(field.get(key(u.pos!))))field=undefined;
  if(!field){const edges=frontier(s,u);if(edges.length){field=nav.field(u,edges);priority=u.type==='scout'?62*profile.explore:30;targets=[]}}
  const current=field?.get(key(u.pos!))??Infinity;
  if(field&&targets.length)for(const pos of adjacent(s,u.pos!))if((field.get(key(pos))??Infinity)<current){
   const blocker=own.find(v=>v.id!==u.id&&v.pos&&same(v.pos,pos)&&!v.work);
   if(blocker&&!s.landmarks.some(l=>l.capture?.unit===blocker.id))yieldRequests.set(blocker.id,u.pos!);
  }
  const moves:{pos:Pos;score:number;path:Pos[]}[]=[];
  for(const r of positions){
   const risk=danger(s,u,r.pos),currentRisk=danger(s,u,u.pos!);
   const progress=field?current-(field.get(key(r.pos))??Infinity):0;
   const scouting=discovery(s,u,r.pos)-discovery(s,u,u.pos!);
   const visit=memory.visits[`${u.id}:${key(r.pos)}`]||0;
   let score=progress>0?priority+Math.min(progress,5)*3:scouting>0?35+scouting*2*profile.explore:0;
   if(currentRisk>=u.hp&&risk<currentRisk)score=Math.max(score,150+(currentRisk-risk)*5);
   if(u.type==='scout'&&targets.some(t=>same(t,r.pos)))score+=25;
   score-=risk*(u.type==='fighter'?12:22)*profile.risk+visit*7;
   if(r.path.some(p=>s.deployables?.some(d=>!d.remembered&&['trap','barricade'].includes(d.kind)&&same(d.pos,p))))score-=70;
   // Avoid stranding siege without an escort in a known enemy reach envelope.
   if(u.type==='siege'&&risk>0&&!own.some(v=>v.type==='fighter'&&distance(v.pos!,r.pos)<=2))score-=35;
   if(score>0)moves.push({pos:r.pos,score,path:r.path});
  }
  moves.sort((a,b)=>b.score-a.score);
  for(const m of moves.slice(0,3)){
   const c:Command={type:'MoveUnit',id:u.id,pos:m.pos};let score=m.score;
   if(['fighter','siege','warship'].includes(u.type)&&enemies.length+s.buildings.filter(b=>b.owner!==owner&&!b.remembered).length&&previews<limit){
    const next=preview(s,c);if(next){const attack=attacks(next).filter(c=>'id'in c&&c.id===u.id);let gain=0;for(const c of attack.slice(0,2)){const after=preview(next,c);if(after)gain=Math.max(gain,material(after)-material(s))}if(gain>0)score+=55+gain}
   }
   add(c,score,targets.length?'Advance '+u.type+' toward '+goal.kind:'Scout reachable frontier');
  }
  if(u.type==='worker'&&s.players[owner].capabilities.includes('bridgeEngineering')&&canPay(s.players[owner].stock,{planks:3,tools:1}))for(const pos of adjacent(s,u.pos!))if(visible(s,owner,pos)&&tile(s,pos)==='water'&&!occupied(s,pos)&&!s.bridges.includes(key(pos))&&!s.units.some(v=>v.work?.target&&same(v.work.target,pos)))add({type:'StartBridgeConstruction',id:u.id,pos},20,'Extend a coastal route');
 }
 for(const [id,waiting]of yieldRequests){
  const u=own.find(v=>v.id===id)!;
  const options=[...nav.reachable(u).values()].filter(r=>r.cost>0&&distance(r.pos,waiting)>1&&!s.landmarks.some(l=>same(l.pos,r.pos))&&danger(s,u,r.pos)<u.hp);
  options.sort((a,b)=>(memory.visits[id+':'+key(a.pos)]||0)-(memory.visits[id+':'+key(b.pos)]||0)||a.cost-b.cost);
  if(options[0])add({type:'MoveUnit',id,pos:options[0].pos},82,'Clear a route for an allied objective');
 }
 if(!expired())for(const c of economicChoices(s,goal,expired))add(c.command,c.score,c.why);
 choices.sort((a,b)=>b.score-a.score);
 const best=choices[0]||{command:{type:'EndTurn'} as Command,score:0,why:'No worthwhile affordable action'};
 if(best.command.type==='MoveUnit'){const k=best.command.id+':'+key(best.command.pos);memory.visits[k]=(memory.visits[k]||0)+1}
 // Bound persistent memory and decay revisits at owner-turn boundaries.
 if(prior&&prior.round!==s.round)for(const k of Object.keys(memory.visits)){memory.visits[k]*=.7;if(memory.visits[k]<.2)delete memory.visits[k]}
 return {command:best.command,memory,goal,reason:best.why,previews,candidates:choices.length};
}
export function candidates(s:State):Command[]{return [decide(s).command,{type:'EndTurn'}]}
