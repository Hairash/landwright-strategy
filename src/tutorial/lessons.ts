import {refreshVision} from '../engine/vision.js';
import {State,Pos,newGame,addUnit,addBuilding,buildingAt,unitAt,same,tile} from '../engine/state.js';
import {Command,execute,assertState} from '../engine/rules.js';
export interface LessonStep {
  title:string;
  instruction:string;
  goal:string;
  target:Pos;
  select:Pos;
  button?:string;
  command:(s:State)=>Command;
  done:(s:State)=>boolean;
}
export interface Lesson {title:string;summary:string;reward:string;setup:()=>State;steps:LessonStep[]}
export interface TutorialSession {lesson:number;step:number;state:State}
const p=(x:number,y:number):Pos=>({x,y});
function board():State {
  const s=newGame({fog:false,size:12,seed:'field-school',controllers:[false,false],victory:{military:true,economic:true,territorial:true}});
  s.terrain.fill('grass');s.deposits=[];s.units=[];s.players[0].name='You';s.players[1].name='Practice camp';
  s.landmarks=[{pos:p(8,3),owner:null},{pos:p(8,5),owner:null},{pos:p(8,7),owner:null}];
  s.players[0].capabilities=['walls','agriculture','engineering','training','explorers'];s.territorialThreshold=2;s.log=['Field school: short actions, real game rules.'];return s;
}
const end=():Command=>({type:'EndTurn'});
const unit=(s:State,type:string)=>s.units.find(u=>u.owner===0&&u.type===type)!;
const building=(s:State,type:string)=>s.buildings.find(b=>b.owner===0&&b.type===type)!;
export const LESSONS:Lesson[]=[
 {
  title:'Move a unit',summary:'Two taps. Reach the marker.',reward:'You moved a worker to the goal.',
  setup:()=>{const s=board();addUnit(s,0,'worker',p(3,4));return s},
  steps:[
   {title:'One tile forward',instruction:'Tap the worker, then tap the gold ring.',goal:'Move the worker onto the marked tile.',select:p(3,4),target:p(4,4),command:s=>({type:'MoveUnit',id:unit(s,'worker').id,pos:p(4,4)}),done:s=>same(unit(s,'worker').pos!,p(4,4))},
   {title:'One more step',instruction:'Tap the new gold ring. This spends your last movement.',goal:'Reach the second marker.',select:p(4,4),target:p(4,5),command:s=>({type:'MoveUnit',id:unit(s,'worker').id,pos:p(4,5)}),done:s=>same(unit(s,'worker').pos!,p(4,5))}
  ]
 },
 {
  title:'Place a building',summary:'Forest → lumber mill → wood.',reward:'Your mill is working and collected 4 wood.',
  setup:()=>{const s=board();s.terrain[3*12+4]='forest';s.terrain[4*12+5]='forest';return s},
  steps:[
   {title:'Build beside the forest',instruction:'Tap the gold ring → Lumber mill → Construct.',goal:'Place one lumber mill beside two forests.',select:p(4,4),target:p(4,4),button:'build:lumber',command:()=>({type:'BuildBuilding',kind:'lumber',pos:p(4,4)}),done:s=>!!buildingAt(s,p(4,4))},
   {title:'Bring it to life',instruction:'Press End turn. The mill will collect 4 wood.',goal:'Finish the mill and collect its first harvest.',select:p(4,4),target:p(4,4),button:'end',command:end,done:s=>!!buildingAt(s,p(4,4))?.ready&&s.players[0].stock.wood>=15}
  ]
 },
 {
  title:'Follow the resources',summary:'Ore → metal → licensed trade.',reward:'You produced metal, then exchanged it for gold.',
  setup:()=>{const s=board();s.terrain[4*12+5]='mountain';addBuilding(s,0,'mine',p(4,4),true);addBuilding(s,0,'smelter',p(6,4),true);addBuilding(s,0,'market',p(4,6),true);s.terrain[5*12+5]='mountain';addBuilding(s,0,'mine',p(4,5),true);addBuilding(s,0,'smelter',p(6,5),true);s.players[0].licenses.push('metal');return s},
  steps:[
   {title:'Make your first metal',instruction:'Two mines make 4 ore; two smelters make 2 metal. Press End turn.',goal:'Collect 2 metal.',select:p(6,4),target:p(6,4),button:'end',command:end,done:s=>s.players[0].stock.metal>=2},
   {title:'Turn metal into gold',instruction:'Tap the licensed market → 2 metal → 1 gold.',goal:'Collect 1 gold.',select:p(4,6),target:p(4,6),button:'trade:metal',command:s=>({type:'TradeResource',id:building(s,'market').id,resource:'metal'}),done:s=>s.players[0].stock.gold>=1}
  ]
 },
 {
  title:'Recruit a worker',summary:'Food pays for units. Choose where they arrive.',reward:'Your worker arrived on the tile you chose.',
  setup:()=>board(),
  steps:[
   {title:'Choose an arrival tile',instruction:'Tap HQ → Recruit Worker → gold ring. Cost: 4 food.',goal:'Queue one worker at the marked spawn.',select:p(2,2),target:p(3,2),button:'recruit:worker',command:s=>({type:'RecruitUnit',id:building(s,'hq').id,kind:'worker',pos:p(3,2)}),done:s=>!!building(s,'hq').pending},
   {title:'Welcome your worker',instruction:'Press End turn. Recruitment takes one owner turn.',goal:'Have 1 worker on the marked tile.',select:p(2,2),target:p(3,2),button:'end',command:end,done:s=>unitAt(s,p(3,2))?.type==='worker'}
  ]
 },
 {
  title:'Grow more food',summary:'Worker → farmland → farm income.',reward:'Your farmland now supplies 1 food per turn to the farm.',
  setup:()=>{const s=board();addBuilding(s,0,'farm',p(4,4),true);addUnit(s,0,'worker',p(5,4));s.players[0].stock.food=0;return s},
  steps:[
   {title:'Plant on your tile',instruction:'Agriculture is unlocked here. Tap worker → Make farmland (2 wood, 3 turns).',goal:'Start one farmland improvement.',select:p(5,4),target:p(5,4),button:'terrain:farmland',command:s=>({type:'TransformTerrain',id:unit(s,'worker').id,terrain:'farmland'}),done:s=>unit(s,'worker').work?.terrain==='farmland'},
   {title:'First growing interval',instruction:'Press End turn. Food from HQ keeps arriving while the worker works.',goal:'Advance farmland to 2 intervals remaining.',select:p(5,4),target:p(5,4),button:'end',command:end,done:s=>unit(s,'worker').work?.remaining===2},
   {title:'One more interval',instruction:'Press End turn again.',goal:'Reach 1 interval remaining.',select:p(5,4),target:p(5,4),button:'end',command:end,done:s=>unit(s,'worker').work?.remaining===1},
   {title:'Harvest',instruction:'Press End turn. The completed farmland supplies 1 food to its farm.',goal:'Finish farmland; reach 4 food including HQ harvests.',select:p(5,4),target:p(5,4),button:'end',command:end,done:s=>tile(s,p(5,4))==='farmland'&&s.players[0].stock.food>=4}
  ]
 },
 {
  title:'Fight a unit',summary:'Fighters attack units, not buildings.',reward:'You defeated the practice target.',
  setup:()=>{const s=board();addUnit(s,0,'fighter',p(4,4));addUnit(s,1,'worker',p(5,4));return s},
  steps:[{title:'Preview, then attack',instruction:'Tap your fighter → red target attack.',goal:'Defeat the enemy worker with 2 damage.',select:p(4,4),target:p(5,4),button:'attack',command:s=>({type:'AttackUnit',id:unit(s,'fighter').id,target:s.units.find(u=>u.owner===1)!.id}),done:s=>!s.units.some(u=>u.owner===1)}]
 },
 {
  title:'Break a wall',summary:'Siege engines damage buildings at range 2.',reward:'You broke the wall with two siege attacks.',
  setup:()=>{const s=board();addUnit(s,0,'siege',p(3,4));addBuilding(s,1,'wall',p(5,4),true);return s},
  steps:[
   {title:'Fire at range',instruction:'Tap the siege engine → red wall attack.',goal:'Deal 4 damage to the wall.',select:p(3,4),target:p(5,4),button:'attack',command:s=>({type:'AttackBuilding',id:unit(s,'siege').id,target:s.buildings.find(b=>b.owner===1&&b.type==='wall')!.id}),done:s=>s.buildings.some(b=>b.type==='wall'&&b.hp===2)},
   {title:'Reload next turn',instruction:'Press End turn to refresh the siege engine.',goal:'Refresh your attack.',select:p(3,4),target:p(3,4),button:'end',command:end,done:s=>!unit(s,'siege').attacked},
   {title:'Finish the wall',instruction:'Tap the siege engine → red wall attack.',goal:'Destroy the wall.',select:p(3,4),target:p(5,4),button:'attack',command:s=>({type:'AttackBuilding',id:unit(s,'siege').id,target:s.buildings.find(b=>b.type==='wall')!.id}),done:s=>!s.buildings.some(b=>b.type==='wall')}
  ]
 },
 {
  title:'Carry a passenger',summary:'Board, drive, unload.',reward:'You delivered a worker safely. It can act next turn.',
  setup:()=>{const s=board();addUnit(s,0,'worker',p(3,4));addUnit(s,0,'transport',p(4,4));return s},
  steps:[
   {title:'All aboard',instruction:'Tap the worker → Board transport.',goal:'Load 1 passenger.',select:p(3,4),target:p(4,4),button:'board',command:s=>({type:'LoadTransport',id:unit(s,'worker').id,transport:unit(s,'transport').id}),done:s=>unit(s,'transport').passengers.length===1},
   {title:'Drive to the marker',instruction:'Tap the transport, then tap the gold ring.',goal:'Move the loaded transport two tiles.',select:p(4,4),target:p(6,4),command:s=>({type:'MoveUnit',id:unit(s,'transport').id,pos:p(6,4)}),done:s=>same(unit(s,'transport').pos!,p(6,4))},
   {title:'Deliver your worker',instruction:'Tap transport → Unload Worker → gold ring.',goal:'Unload the worker onto the marked tile.',select:p(6,4),target:p(6,5),button:'unload',command:s=>({type:'UnloadTransport',id:unit(s,'transport').id,passenger:unit(s,'worker').id,pos:p(6,5)}),done:s=>!!unit(s,'worker').pos&&same(unit(s,'worker').pos!,p(6,5))}
  ]
 },
 {
  title:'Capture a landmark',summary:'Only unlocked Scouts claim landmarks.',reward:'You claimed a landmark. In a match, hold the required number for 5 complete rounds to win.',
  setup:()=>{const s=board();s.landmarks[0].pos=p(5,4);addUnit(s,0,'scout',p(4,4));return s},
  steps:[{title:'Raise your colors',instruction:'Tap your Scout, then tap the landmark inside the gold ring.',goal:'Begin capturing the landmark.',select:p(4,4),target:p(5,4),command:s=>({type:'MoveUnit',id:unit(s,'scout').id,pos:p(5,4)}),done:s=>!!s.landmarks[0].capture},{title:'Hold your position',instruction:'Press End turn. The same unlocked Scout must stay until your next turn.',goal:'Own 1 landmark.',select:p(5,4),target:p(5,4),button:'end',command:end,done:s=>s.landmarks[0].owner===0}]
 }
];
export function createSession(lesson:number):TutorialSession {
  if(!Number.isInteger(lesson)||!LESSONS[lesson])throw Error('Unknown tutorial scenario');
  const state=LESSONS[lesson].setup();refreshVision(state);assertState(state);return {lesson,step:0,state};
}
export function currentStep(session:TutorialSession):LessonStep|null{return LESSONS[session.lesson]?.steps[session.step]||null}
export function allows(session:TutorialSession,command:Command):boolean {
  const step=currentStep(session);if(!step)return false;
  const expected=step.command(session.state);
  return Object.entries(expected).every(([field,value])=>field==='pos'?('pos'in command&&same(value as Pos,command.pos)):(command as unknown as Record<string,unknown>)[field]===value);
}
export function tutorialAction(session:TutorialSession,command:Command):{ok:true;session:TutorialSession}|{ok:false;error:string} {
  if(!allows(session,command))return {ok:false,error:'Follow the highlighted goal, or use Show me.'};
  const result=execute(session.state,command);if(!result.ok)return result;
  let state=result.state;
  // The practice camp only passes; no bots, handover screens or hidden resource grants.
  if(command.type==='EndTurn'&&state.winner===null&&state.current!==0){const pass=execute(state,{type:'EndTurn'});if(!pass.ok)return pass;state=pass.state}
  const step=currentStep(session)!;return {ok:true,session:{...session,state,step:session.step+(step.done(state)?1:0)}};
}
export function validateSession(session:TutorialSession){
  if(!session||!Number.isInteger(session.lesson)||!LESSONS[session.lesson]||!Number.isInteger(session.step)||session.step<0||session.step>LESSONS[session.lesson].steps.length)throw Error('Invalid tutorial progress');
  assertState(session.state);if(session.state.current!==0||session.state.players.some(p=>p.bot))throw Error('Invalid tutorial turn');
}
