import test from 'node:test';import assert from 'node:assert/strict';
import {LESSONS,createSession,tutorialAction,currentStep,allows,validateSession} from '../dist/tutorial/lessons.js';
import {assertState} from '../dist/engine/rules.js';
import {buildingAt,unitAt} from '../dist/engine/state.js';
const p=(x,y)=>({x,y});
const own=(s,type)=>s.units.find(u=>u.owner===0&&u.type===type).id;
const ownBuilding=(s,type)=>s.buildings.find(b=>b.owner===0&&b.type===type).id;
const enemy=(s,type)=>[...s.units,...s.buildings].find(u=>u.owner===1&&u.type===type).id;
const end=()=>({type:'EndTurn'});
// Independent, concrete solutions: every command must be legal under the normal engine.
const solutions=[
 [s=>({type:'MoveUnit',id:own(s,'worker'),pos:p(4,4)}),s=>({type:'MoveUnit',id:own(s,'worker'),pos:p(4,5)})],
 [()=>({type:'BuildBuilding',kind:'lumber',pos:p(4,4)}),end],
 [end,s=>({type:'TradeResource',id:ownBuilding(s,'market'),resource:'metal'})],
 [s=>({type:'RecruitUnit',id:ownBuilding(s,'hq'),kind:'worker',pos:p(3,2)}),end],
 [s=>({type:'TransformTerrain',id:own(s,'worker'),terrain:'farmland'}),end,end,end],
 [s=>({type:'AttackUnit',id:own(s,'fighter'),target:enemy(s,'worker')})],
 [s=>({type:'AttackBuilding',id:own(s,'siege'),target:enemy(s,'wall')}),end,s=>({type:'AttackBuilding',id:own(s,'siege'),target:enemy(s,'wall')})],
 [s=>({type:'LoadTransport',id:own(s,'worker'),transport:own(s,'transport')}),s=>({type:'MoveUnit',id:own(s,'transport'),pos:p(6,4)}),s=>({type:'UnloadTransport',id:own(s,'transport'),passenger:own(s,'worker'),pos:p(6,5)})],
 [s=>({type:'MoveUnit',id:own(s,'scout'),pos:p(5,4)}),end]
];
for(const [index,solution] of solutions.entries())test(`tutorial ${index+1}: ${LESSONS[index].title} has an achievable goal`,()=>{
 let session=createSession(index);assertState(session.state);assert.deepEqual(createSession(index),session);
 for(const [step,command] of solution.entries()){
  assert.equal(session.step,step);const before=structuredClone(session),r=tutorialAction(session,command(session.state));assert.equal(r.ok,true,r.error);assert.deepEqual(session,before,'commands must not mutate previous session');session=r.session;assert.equal(session.step,step+1,'goal must be detected');assert.equal(session.state.current,0);assertState(session.state);validateSession(session);
 }
 assert.equal(currentStep(session),null);assert.equal(session.step,LESSONS[index].steps.length);
 if(index===1){assert.equal(buildingAt(session.state,p(4,4)).ready,true);assert.equal(session.state.players[0].stock.wood,15)}
 if(index===2){assert.equal(session.state.players[0].stock.metal,0);assert.equal(session.state.players[0].stock.gold,1)}
 if(index===3)assert.equal(unitAt(session.state,p(3,2)).type,'worker');
 if(index===7){const u=unitAt(session.state,p(6,5));assert.equal(u.move,0);assert.equal(u.carrier,null)}
});
test('wrong actions cannot waste resources, advance lessons or make them unwinnable',()=>{const session=createSession(1),before=structuredClone(session);for(const command of [{type:'EndTurn'},{type:'BuildBuilding',kind:'lumber',pos:p(3,4)},{type:'BuildBuilding',kind:'farm',pos:p(4,4)},{type:'DemolishBuilding',id:session.state.buildings[0].id}]){assert.equal(allows(session,command),false);assert.equal(tutorialAction(session,command).ok,false);assert.deepEqual(session,before)}});
test('invalid tutorial progress is rejected',()=>{assert.throws(()=>createSession(-1));assert.throws(()=>validateSession({...createSession(0),step:100}));const session=createSession(0);session.state.units[0].pos={...session.state.buildings[0].pos};assert.throws(()=>validateSession(session))});
