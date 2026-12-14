import {skills} from './helpers/v4.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,addUnit,addBuilding,key} from '../dist/engine/state.js';
import {execute,previewCommand,updateCaptures} from '../dist/engine/rules.js';
import {refreshVision,project} from '../dist/engine/vision.js';
import {decide,decisionView} from '../dist/ai/planner.js';
import {botTurn,nextBotCommand} from '../dist/ai/bot.js';
import {PERSONALITIES} from '../dist/ai/personality.js';
import {emptyStock,U,B} from '../dist/config/balance.js';
const p=(x,y)=>({x,y});
function fixture(fog=false){const s=newGame({size:12,seed:'ai-check',fog,controllers:[true,true],personalities:['aggressive','defender'],victory:{military:true,economic:true,territorial:true}});s.terrain.fill('grass');s.units=[];s.deposits=[];s.deployables=[];s.landmarks=[{pos:p(5,2),owner:null,type:'trading'},{pos:p(5,5),owner:null,type:'quarry'},{pos:p(5,9),owner:null,type:'granary'}];for(const q of s.players)q.stock=emptyStock();s.knowledge=[];refreshVision(s);return s}
const act=(s,c)=>{const r=execute(s,c);assert.ok(r.ok,r.error);return r.state};

test('decision, goal, candidate count and preview work are invariant to hidden state for every personality',()=>{
 for(const name of PERSONALITIES){const a=fixture(true);a.config.personalities[0]=name;addUnit(a,0,'fighter',p(3,3));addUnit(a,0,'scout',p(2,4));refreshVision(a);
 const b=structuredClone(a);b.players[1].stock.wood=999;b.players[1].capabilities.push(...skills('training','explorers'));addUnit(b,1,'fighter',p(10,8));addBuilding(b,1,'ballista',p(10,10),true);b.terrain[11*12+11]='mountain';b.nextId+=100;b.revision+=40;refreshVision(b);
 assert.deepEqual(decide(a),decide(b),name);
 assert.equal(decisionView(b).units.some(u=>u.owner===1),false);
 }
});
test('known stale corridor routing does not silently avoid a hidden occupant or trap',()=>{
 const a=fixture(true),u=addUnit(a,0,'scout',p(3,4));refreshVision(a);
 // Both players have the same last-seen map, now outside current sight.
 for(let x=5;x<11;x++)a.knowledge[0].cells[8*12+x]={terrain:'grass',bridge:false};
 const b=structuredClone(a);addUnit(b,1,'fighter',p(8,8));b.deployables=[{id:b.nextId++,owner:1,kind:'trap',pos:p(7,8),placed:0,due:1,armed:true}];
 assert.deepEqual(decide(a),decide(b));
});
test('a hidden building exclusion zone is checked only when the chosen action executes',()=>{
 const a=fixture(true);a.players[0].stock.wood=30;a.terrain[2*12]='forest';refreshVision(a);
 const b=structuredClone(a);addBuilding(b,1,'wall',p(6,2),true);refreshVision(b);
 assert.deepEqual(decide(a),decide(b));
});
test('observable change can change the decision and stale buildings are never attacked',()=>{
 const s=fixture(true),u=addUnit(s,0,'siege',p(3,4));refreshVision(s);const b=addBuilding(s,1,'monument',p(5,4),true);b.hp=4;refreshVision(s);
 assert.deepEqual(decide(s).command,{type:'AttackBuilding',id:u.id,target:b.id});
 const v=decisionView(s);v.buildings.find(x=>x.id===b.id).remembered=true;v.knowledge[0].visible[4*12+5]=false;
 assert.notEqual(decide(v).command.type,'AttackBuilding');
});
test('all personalities take an immediate headquarters win through real rules',()=>{
 for(const name of PERSONALITIES){const s=fixture();s.config.personalities[0]=name;const hq=s.buildings.find(b=>b.owner===1);hq.hp=4;const u=addUnit(s,0,'siege',p(9,7));refreshVision(s);const c=decide(s).command;assert.deepEqual(c,{type:'AttackBuilding',id:u.id,target:hq.id});assert.equal(act(s,c).winner,0)}
});
test('combat previews reproduce retaliation and guardian reactions without mutating observations',()=>{
 const s=fixture();s.players[1].capabilities.push(...skills('training'));const a=addUnit(s,0,'fighter',p(4,4)),b=addUnit(s,1,'fighter',p(5,4)),guard=addUnit(s,1,'guardian',p(5,3));refreshVision(s);
 const view=decisionView(s),before=structuredClone(view),c={type:'AttackUnit',id:a.id,target:b.id};const predicted=previewCommand(view,c),actual=act(s,c);
 assert.deepEqual(view,before);for(const id of [a.id,b.id,guard.id])assert.equal(predicted.units.find(u=>u.id===id).hp,actual.units.find(u=>u.id===id).hp);
 assert.equal(predicted.units.find(u=>u.id===guard.id).reaction,false);
 assert.equal(previewCommand(view,{type:'EndTurn'}),null);
});
test('two attackers finish a wounded fighter without suffering an avoidable counterattack',()=>{
 let s=fixture();s.players[1].capabilities.push(...skills('training'));const a=addUnit(s,0,'fighter',p(4,4));const b=addUnit(s,0,'fighter',p(5,3));a.hp=1;const e=addUnit(s,1,'fighter',p(5,4));e.hp=3;refreshVision(s);
 const c=decide(s).command;assert.equal(c.type,'AttackUnit');assert.equal(c.id,b.id);s=act(s,c);const next=decide(s).command;assert.equal(next.type,'AttackUnit');s=act(s,next);assert.ok(!s.units.some(u=>u.id===e.id));assert.ok(s.units.some(u=>u.id===a.id));
});
test('warship refuses splash damage that kills valuable friendly units',()=>{
 const s=fixture();s.terrain[4*12+4]='water';const ship=addUnit(s,0,'warship',p(4,4));addUnit(s,1,'worker',p(6,4));addUnit(s,0,'siege',p(6,3)).hp=1;addUnit(s,0,'fighter',p(7,4)).hp=1;refreshVision(s);assert.notEqual(decide(s).command.type,'AttackArea');
});
test('scout keeps an active capture, then completes it on the next owner turn',()=>{
 let s=fixture();s.players[0].capabilities.push(...skills('explorers'));const scout=addUnit(s,0,'scout',p(5,2));updateCaptures(s);refreshVision(s);
 const c=decide(s).command;assert.ok(c.type!=='MoveUnit'||c.id!==scout.id);s=act(s,{type:'EndTurn'});s=act(s,{type:'EndTurn'});assert.equal(s.landmarks[0].owner,0);
});
test('zero work budget supplies a legal EndTurn fallback',()=>{
 const s=fixture();assert.deepEqual(decide(s,new Set(),{timeMs:0,previews:0}).command,{type:'EndTurn'});assert.ok(execute(s,decide(s,new Set(),{timeMs:0}).command).ok);
});
test('normal bot entry point persists plans and stays legal on a seeded game',()=>{
 let s=newGame({size:12,seed:'ai-integration',mapType:'highlands',controllers:[true,true],victory:{military:true,economic:true,territorial:true}});
 for(let i=0;i<12&&s.winner===null;i++){const owner=s.current;s=botTurn(s,20).state;assert.ok(s.botMemory?.[owner]?.goal);assert.notEqual(s.current,owner)}
});
test('personality settings survive command execution and change opening behavior',()=>{
 const openings=new Set();for(const name of PERSONALITIES){let s=newGame({size:12,seed:'profile-test',mapType:'continental',controllers:[true,true],personalities:[name,name],victory:{military:true,economic:true,territorial:true}});const actions=[];for(let i=0;i<10;i++)s=botTurn(s,30,t=>{if(t.lastAction?.owner===0)actions.push(t.lastAction.type+':'+t.buildings.filter(b=>b.owner===0).map(b=>b.type).join(','))}).state;assert.equal(s.config.personalities[0],name);openings.add(JSON.stringify(actions))}assert.ok(openings.size>=4);
});

test('budgeted visible combat is invariant to hidden changes even when previews run',()=>{
 const s=fixture(true);addUnit(s,0,'fighter',p(3,3));addUnit(s,1,'fighter',p(4,3));refreshVision(s);
 const other=structuredClone(s);addUnit(other,1,'guardian',p(10,9));other.players[1].stock.food=900;refreshVision(other);
 const a=decide(s,new Set(),{previews:16}),b=decide(other,new Set(),{previews:16});assert.ok(a.previews>0);assert.deepEqual(a,b);
});
test('a ready monument is held to the economic victory timer',()=>{
 let s=fixture();s.config.victory={military:false,economic:true,territorial:false};addBuilding(s,0,'monument',p(1,1),true);refreshVision(s);
 for(let i=0;i<16&&s.winner===null;i++)s=botTurn(s,10).state;
 assert.equal(s.winner,0);assert.equal(s.reason,'Economic victory');
});
test('production control does not oscillate within a turn',()=>{
 let s=fixture();s.players[0].stock={...emptyStock(),wood:10,ore:20,metal:4,planks:10};addBuilding(s,0,'smelter',p(1,1),true);addBuilding(s,0,'toolmaker',p(1,2),true);refreshVision(s);
 const toggles=[];s=botTurn(s,30,t=>{if(t.lastAction?.type==='ToggleProduction')toggles.push(key(t.lastAction.tiles[0]))}).state;
 assert.equal(toggles.length,new Set(toggles).size);
});

test('a marginal wood reserve does not cause a processor enable/disable loop',()=>{
 let s=fixture();s.players[0].stock={...emptyStock(),wood:7,ore:20,metal:4,planks:10};addBuilding(s,0,'toolmaker',p(1,2),true);refreshVision(s);
 const toggles=[];s=botTurn(s,30,t=>{if(t.lastAction?.type==='ToggleProduction')toggles.push(key(t.lastAction.tiles[0]))}).state;
 assert.equal(toggles.length,new Set(toggles).size);
});

test('scout assignments persist when EndTurn is selected',()=>{
 let s=fixture();s.players[0].capabilities.push(...skills('explorers'));const scout=addUnit(s,0,'scout',p(3,3));refreshVision(s);const c=nextBotCommand(s);s=act(s,c);const target=s.botMemory[0].unitTargets[scout.id];assert.ok(target);
 for(const u of s.units.filter(u=>u.owner===0)){u.move=0;u.attacked=true}
 nextBotCommand(s);assert.equal(s.botMemory[0].unitTargets[scout.id],target);
});
test('an immediate HQ win is considered even with a one-preview budget',()=>{
 const s=fixture();addUnit(s,0,'fighter',p(3,3));addUnit(s,1,'worker',p(4,3));const h=s.buildings.find(b=>b.owner===1);h.hp=4;const siege=addUnit(s,0,'siege',p(9,7));refreshVision(s);
 assert.deepEqual(decide(s,new Set(),{previews:1}).command,{type:'AttackBuilding',id:siege.id,target:h.id});
});

test('all personalities build an affordable monument before spending its reserved inputs',()=>{
 for(const name of PERSONALITIES){const s=fixture();s.config.personalities[0]=name;s.players[0].stock={...emptyStock(),...B.monument.cost};refreshVision(s);const c=decide(s).command;assert.equal(c.type,'BuildBuilding');assert.equal(c.kind,'monument');assert.ok(execute(s,c).ok)}
});

test('a rejected construction site is remembered and another site is considered fairly',()=>{
 let s=fixture();s.players[0].stock={...emptyStock(),wood:30,food:20,ore:10};s.terrain[2*12]='forest';s.terrain[4*12]='forest';refreshVision(s);
 const first=nextBotCommand(s);assert.equal(first.type,'BuildBuilding');const failed=new Set([JSON.stringify(first)]);nextBotCommand(s,failed);
 assert.equal(s.botMemory[0].rejectedSites[key(first.pos)],s.round+4);
 const next=nextBotCommand(s);assert.ok(next.type!=='BuildBuilding'||key(next.pos)!==key(first.pos));
 const other=structuredClone(s);other.nextId+=50;assert.deepEqual(decide(s),decide(other));
 s.round+=5;nextBotCommand(s);assert.equal(s.botMemory[0].rejectedSites[key(first.pos)],undefined);
});
