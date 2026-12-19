import {Command,previewCommand} from '../engine/rules.js';
import {State,Unit,Building,Pos,adjacent,distance} from '../engine/state.js';
import {project} from '../engine/vision.js';
import {U} from '../config/balance.js';
import {tacticalControls} from './tactical-ui.js';
export interface TargetChoice {pos:Pos;command:Command}
export interface TargetAction {key:string;label:string;help:string;choices:TargetChoice[];error:string;attack?:boolean}
/** All decisions use observer-only data and the very same command validation. */
export function targetActions(state:State,u?:Unit,b?:Building):TargetAction[]{
 const s=state.projection?state:project(state,state.current),actions:TargetAction[]=[];
 const add=(key:string,label:string,help:string,candidates:TargetChoice[],attack=false,error='No eligible target cells')=>{
  const choices=candidates.filter(c=>previewCommand(s,c.command));actions.push({key,label,help,choices,error:choices.length?'':error,attack});
 };
 if(u?.pos&&u.owner===s.current){
  if(['fighter','siege'].includes(u.type)){
   const candidates:TargetChoice[]=[...s.units.filter(v=>v.pos&&v.owner!==u.owner).map(v=>({pos:v.pos!,command:{type:'AttackUnit',id:u.id,target:v.id} as Command})),...s.buildings.filter(v=>v.owner!==u.owner&&!v.remembered).map(v=>({pos:v.pos,command:{type:'AttackBuilding',id:u.id,target:v.id} as Command}))];
   add('attack','Attack',u.type==='fighter'?'Choose an adjacent enemy unit or Basic Wall. 2 base damage. Counterattacks and Guardians apply.':'Choose an enemy building within range 2. 4 damage.',candidates,true,'No attack available: requires an active unit and a visible target in range');
  }
  if(u.type==='warship'){
   const candidates:TargetChoice[]=[];for(let y=Math.max(0,u.pos.y-3);y<=Math.min(s.config.size-1,u.pos.y+3);y++)for(let x=Math.max(0,u.pos.x-3);x<=Math.min(s.config.size-1,u.pos.x+3);x++){const pos={x,y};if(distance(u.pos,pos)<=3)candidates.push({pos,command:{type:'AttackArea',id:u.id,pos}})}
   add('bombard','Bombard','Choose any visible cell within range 3, including empty cells. Costs 1 Explosive. Center 2 damage with cover; cross splash 1. Hits allies, ignores buildings. Choosing the cell fires immediately.',candidates,true,'Requires an unused active Warship, 1 Explosive and a visible cell within range 3');
  }
  if(!U[u.type].capacity&&!U[u.type].naval&&s.units.some(t=>t.pos&&t.owner===u.owner&&U[t.type].capacity&&distance(u.pos!,t.pos)===1))add('board','Board transport','Choose an adjacent friendly transport with capacity. Boarding ends this unit’s actions.',s.units.filter(t=>t.pos&&t.owner===u.owner&&U[t.type].capacity).map(t=>({pos:t.pos!,command:{type:'LoadTransport',id:u.id,transport:t.id}})),false,'Requires movement, an adjacent friendly transport with room, and no work, deployment, disability or immobilization');
  if(U[u.type].capacity&&s.units.some(v=>v.owner===u.owner&&v.pos&&v.id!==u.id&&!U[v.type].capacity&&!U[v.type].naval&&distance(u.pos!,v.pos)===1))add('onboard','Onboard unit','Choose an adjacent friendly passenger with movement available.',s.units.filter(v=>v.owner===u.owner&&v.pos&&v.id!==u.id).map(v=>({pos:v.pos!,command:{type:'LoadTransport',id:v.id,transport:u.id}})),false,'No eligible adjacent passenger or transport is full');
  if(U[u.type].capacity)for(const id of u.passengers){const passenger=s.units.find(v=>v.id===id)!;add('unload-'+id,'Unload '+U[passenger.type].name+' #'+id,'Choose an empty traversable adjacent cell. Known traps/barricades still damage passengers. The passenger acts next turn.',adjacent(s,u.pos).map(pos=>({pos,command:{type:'UnloadTransport',id:u.id,passenger:id,pos}})),false,'Passenger disabled/immobilized or no empty traversable adjacent cell');}
  if(u.type==='worker'&&!u.work){
   if(s.players[u.owner].capabilities.includes('bridgeEngineering'))add('bridge','Build bridge','Choose adjacent water. 3 Planks + 1 Tool; 2 owner turns.',adjacent(s,u.pos).map(pos=>({pos,command:{type:'StartBridgeConstruction',id:u.id,pos}})),false,'Requires available actions, 3 Planks, 1 Tool and adjacent eligible water');
   if(s.players[u.owner].capabilities.includes('controlledDemolition'))add('demolish-mountain','Demolish mountain','Choose an adjacent mountain. The Worker stays busy until completion; no resource payout.',adjacent(s,u.pos).map(pos=>({pos,command:{type:'StartTerrainProject',id:u.id,project:'demolish',pos}})),false,'Requires available actions, project resources and an eligible adjacent mountain');
  }
 }
 const groups=new Map<string,{label:string;help:string;candidates:TargetChoice[];error:string}>();
 const names:Record<string,string>={StartBarricade:'Build barricade',PlaceMechanicalTrap:'Set trap',PlaceTimedBomb:'Set timed bomb',RemoveDeployable:'Remove improvement',HealUnit:'Heal ally',HealAtHospital:'Heal ally',Disable:'Disable enemy'};
 for(const item of tacticalControls(s,u,b)){
  const c=item.command;if(!('pos'in c)&&!('target'in c))continue;
  const pos='pos'in c?c.pos:s.units.find(v=>v.id===c.target)?.pos;if(!pos)continue;
  const group=groups.get(c.type)||{label:names[c.type],help:item.help,candidates:[],error:item.error};group.candidates.push({pos,command:c});groups.set(c.type,group);
 }
 for(const [key,g]of groups)add(key,g.label,g.help+' Choose a highlighted cell to apply immediately.',g.candidates,false,g.error||'No eligible target cells');
 return actions;
}
