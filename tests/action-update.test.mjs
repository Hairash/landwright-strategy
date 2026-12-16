import test from 'node:test';import assert from 'node:assert/strict';
import {newGame,addUnit,addBuilding} from '../dist/engine/state.js';import {execute,assertState} from '../dist/engine/rules.js';import {refreshVision,project,visible} from '../dist/engine/vision.js';import {targetActions} from '../dist/ui/target-actions.js';import {decode,exportSave} from '../dist/persistence/save.js';
import {RES,SKILLS,U} from '../dist/config/balance.js';
const p=(x,y)=>({x,y});
function fixture(fog=false){const s=newGame({size:12,seed:'action-update',fog,controllers:[false,false],victory:{military:true,economic:true,territorial:true}});s.terrain.fill('grass');s.units=[];s.landmarks=[0,1,2].map(x=>({pos:p(x,10),owner:null,type:'grove'}));s.territorialThreshold=2;s.deployables=[];for(const player of s.players){player.stock=Object.fromEntries(RES.map(r=>[r,100]));player.capabilities=Object.keys(SKILLS)}return s}
function act(s,c){const r=execute(s,c);assert.ok(r.ok,r.error);return r.state}
function reject(s,c){const before=structuredClone(s),r=execute(s,c);assert.equal(r.ok,false);assert.deepEqual(s,before)}
test('every highlighted adjacent target passes the shared command validator; grouping waits for explicit action',()=>{
 for(const type of ['worker','trapper','bombardier','apothecary','transport','transportShip','fighter','siege']){const s=fixture();if(U[type].naval)s.terrain[4*12+4]='water';const u=addUnit(s,0,type,p(4,4));addUnit(s,0,'worker',p(4,5));addUnit(s,1,'fighter',p(5,4));addBuilding(s,1,'wall',p(6,4),true);refreshVision(s);const v=project(s,0),before=JSON.stringify(s),groups=targetActions(v,v.units.find(v=>v.id===u.id));assert.equal(JSON.stringify(s),before);for(const g of groups){assert.equal(g.error==='',g.choices.length>0,g.key);for(const c of g.choices)assert.ok(execute(s,c.command).ok,type+' '+g.key)}for(const key of ['StartBarricade','PlaceMechanicalTrap','PlaceTimedBomb'])assert.ok(groups.filter(g=>g.key===key).length<=1)}
});
test('boarding, onboard and unloading expose cells only for eligible passengers and transports',()=>{
 let s=fixture();const u=addUnit(s,0,'worker',p(4,4)),t=addUnit(s,0,'transport',p(5,4));refreshVision(s);
 assert.equal(targetActions(project(s,0),u).find(g=>g.key==='board').choices.length,1);assert.equal(targetActions(project(s,0),t).find(g=>g.key==='onboard').choices.length,1);
 s=act(s,{type:'LoadTransport',id:u.id,transport:t.id});let group=targetActions(project(s,0),s.units.find(v=>v.id===t.id)).find(g=>g.key==='unload-'+u.id);assert.ok(group.choices.some(c=>c.pos.x===4&&c.pos.y===4));s=act(s,group.choices[0].command);assert.equal(s.units.find(v=>v.id===u.id).carrier,null);
 s.units.find(v=>v.id===u.id).disabledUntil=2;assert.equal(targetActions(project(s,0),s.units.find(v=>v.id===u.id)).find(g=>g.key==='board').choices.length,0);
});
test('bombard can target empty, friendly, land and water cells, still requires visibility, range and ammunition',()=>{
 let s=fixture();s.terrain[4*12+4]='water';const ship=addUnit(s,0,'warship',p(4,4)),enemy=addUnit(s,1,'fighter',p(6,4)),ally=addUnit(s,0,'worker',p(5,5));refreshVision(s);
 const groups=targetActions(project(s,0),ship),centers=groups.find(g=>g.key==='bombard').choices;assert.ok(centers.some(c=>c.pos.x===5&&c.pos.y===4));s=act(s,{type:'AttackArea',id:ship.id,pos:p(5,4)});assert.equal(s.units.find(u=>u.id===enemy.id).hp,3);assert.equal(s.units.find(u=>u.id===ally.id).hp,1);assert.equal(s.players[0].stock.explosives,99);
 s=act(s,{type:'UndoLastAction'});reject(s,{type:'AttackArea',id:ship.id,pos:p(8,4)});reject(s,{type:'AttackArea',id:ship.id,pos:p(-1,4)});s.players[0].stock.explosives=0;reject(s,{type:'AttackArea',id:ship.id,pos:p(5,4)});
 const hidden=fixture(true);hidden.terrain[5*12+5]='water';const w=addUnit(hidden,0,'warship',p(5,5));refreshVision(hidden);hidden.knowledge[0].visible[5*12+8]=false;reject(hidden,{type:'AttackArea',id:w.id,pos:p(8,5)});
});
test('spent, disabled and working units never expose red attack cells',()=>{
 for(const status of ['attacked','disabledUntil','work']){const s=fixture(),u=addUnit(s,0,'fighter',p(4,4));addUnit(s,1,'worker',p(5,4));if(status==='attacked')u.attacked=true;else if(status==='disabledUntil')u.disabledUntil=2;else u.work={terrain:'grass',remaining:1};refreshVision(s);assert.equal(targetActions(project(s,0),u).find(g=>g.key==='attack').choices.length,0,status)}
});
test('attack undo restores the exact prior state under fog, including deaths and retaliation',()=>{
 for(const kind of ['unit','building','area','sentinel']){let s=fixture(true),c;if(kind==='unit'){const u=addUnit(s,0,'fighter',p(4,4)),v=addUnit(s,1,'fighter',p(5,4));u.hp=2;c={type:'AttackUnit',id:u.id,target:v.id}}else if(kind==='building'){const u=addUnit(s,0,'siege',p(4,4)),v=addBuilding(s,1,'wall',p(6,4),true);c={type:'AttackBuilding',id:u.id,target:v.id}}else if(kind==='area'){s.terrain[4*12+4]='water';const u=addUnit(s,0,'warship',p(4,4));addUnit(s,1,'worker',p(5,4));c={type:'AttackArea',id:u.id,pos:p(5,4)}}else{const u=addUnit(s,0,'sentinel',p(4,4));u.facing='east';addUnit(s,1,'worker',p(5,4));c={type:'FireSentinel',id:u.id}}refreshVision(s);const before=structuredClone(s);s=act(s,c);assert.ok(s.undo,kind+' known HP change is not discovery');s=act(decode(exportSave(s)),{type:'UndoLastAction'});assert.deepEqual(s,{...before,undoReason:'Already undone'},kind)}
});
test('winning attack can be undone without enabling undo across an end turn',()=>{
 let s=fixture();const hq=s.buildings.find(b=>b.owner===1&&b.type==='hq');hq.hp=4;const u=addUnit(s,0,'siege',p(hq.pos.x-1,hq.pos.y));refreshVision(s);const before=structuredClone(s);s=act(s,{type:'AttackBuilding',id:u.id,target:hq.id});assert.equal(s.winner,0);assert.ok(s.undo);s=act(s,{type:'UndoLastAction'});assert.deepEqual(s,{...before,undoReason:'Already undone'});s=act(s,{type:'EndTurn'});reject(s,{type:'UndoLastAction'});
});
test('disband is owner-only, works with spent/disabled units and passengers, cancels work/capture and supports undo',()=>{
 let s=fixture();const t=addUnit(s,0,'transport',p(4,4)),worker=addUnit(s,0,'worker',p(4,5)),enemy=addUnit(s,1,'fighter',p(5,5));s=act(s,{type:'LoadTransport',id:worker.id,transport:t.id});s.units.find(u=>u.id===t.id).disabledUntil=2;const before=structuredClone({...s,undo:undefined});delete before.undo;reject(s,{type:'DisbandUnit',id:enemy.id});s=act(s,{type:'DisbandUnit',id:worker.id});assert.equal(s.units.find(u=>u.id===t.id).passengers.length,0);s=act(s,{type:'UndoLastAction'});assert.deepEqual(s,{...before,undoReason:'Already undone'});s=act(s,{type:'DisbandUnit',id:t.id});assert.ok(!s.units.some(u=>[worker.id,t.id].includes(u.id)));assert.deepEqual(s.players[0].stock,before.players[0].stock);
 let w=fixture();const builder=addUnit(w,0,'worker',p(4,4));w=act(w,{type:'StartBarricade',id:builder.id,pos:p(5,4)});w=act(w,{type:'DisbandUnit',id:builder.id});assert.equal(w.deployables.length,0);assertState(w);
});

test('discovering a previously hidden Guardian still prevents combat undo',()=>{
 let s=fixture(true);const sentinel=addUnit(s,0,'sentinel',p(1,5));sentinel.facing='east';addUnit(s,0,'scout',p(6,1));addBuilding(s,0,'wall',p(4,4),true);const target=addUnit(s,1,'fighter',p(6,5)),guard=addUnit(s,1,'guardian',p(6,6));refreshVision(s);assert.ok(visible(s,0,target.pos));assert.equal(visible(s,0,guard.pos),false);s=act(s,{type:'FireSentinel',id:sentinel.id});assert.equal(s.undo,undefined);assert.equal(s.undoReason,'Action revealed new information');
});
test('bridge, mountain demolition, healing and removal use grouped cell commands',()=>{
 let s=fixture();const w=addUnit(s,0,'worker',p(4,4));s.terrain[5*12+4]='water';s.terrain[4*12+5]='mountain';s.deployables=[{id:s.nextId++,owner:0,kind:'barricade',pos:p(3,4),placed:0,due:1,armed:true}];refreshVision(s);const groups=targetActions(project(s,0),w);for(const key of ['bridge','demolish-mountain','RemoveDeployable']){const g=groups.find(g=>g.key===key);assert.equal(g.choices.length,1,key);assert.ok(execute(s,g.choices[0].command).ok)}
 const healer=addUnit(s,0,'apothecary',p(7,4)),ally=addUnit(s,0,'worker',p(7,5));ally.hp=1;refreshVision(s);const g=targetActions(project(s,0),healer).find(g=>g.key==='HealUnit');assert.equal(g.choices.length,1);s=act(s,g.choices[0].command);assert.equal(s.units.find(u=>u.id===ally.id).hp,2);
});
