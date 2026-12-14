import {PROJECTS,Capability,Stock,Terrain} from '../config/balance.js';
import {State,Unit,Pos,same,distance,tile,key,occupied} from './state.js';
import {visible} from './vision.js';
import {debit,disabled} from './tactics.js';
export type ProjectKind=keyof typeof PROJECTS;
export function reserved(s:State,p:Pos,except?:number){return s.units.some(u=>u.id!==except&&u.work&&same(u.work.target||u.pos!,p))}
export function projectTargetValid(s:State,u:Unit,p:Pos,kind:ProjectKind){
 if(!visible(s,u.owner,p)||s.landmarks.some(l=>same(l.pos,p))||s.bridges.includes(key(p))||s.deployables?.some(a=>same(a.pos,p))||reserved(s,p,u.id))return false;
 if(kind==='demolish'||kind==='bridge')return distance(u.pos!,p)===1&&!occupied(s,p)&&tile(s,p)===(kind==='demolish'?'mountain':'water');
 return same(u.pos!,p)&&!s.buildings.some(b=>same(b.pos,p))&&tile(s,p)===(kind==='drain'?'swamp':kind==='clear'?tile(s,p):'grass')&&(kind!=='clear'||['forest','farmland'].includes(tile(s,p)));
}
export function startProject(s:State,u:Unit,kind:ProjectKind,p:Pos){
 const d=PROJECTS[kind];if(!Object.hasOwn(PROJECTS,kind)||u.type!=='worker'||!u.pos||u.move<=0||u.work||disabled(s,u)||u.attacked)throw Error('Select an available Worker');
 const skill='skill'in d?d.skill:undefined;
 if(skill&&!s.players[u.owner].capabilities.includes(skill))throw Error('Learn '+skill+' first');
 if(kind==='intensive'&&!s.players[u.owner].capabilities.includes('cultivation')||kind==='botany'&&!s.players[u.owner].capabilities.includes('reforestation'))throw Error('Missing prerequisite skill');
 if(!projectTargetValid(s,u,p,kind))throw Error('Project unavailable here');
 debit(s.players[u.owner].stock,d.cost as Partial<Stock>);
 const terrain:Terrain=kind==='bridge'?'water':kind==='forest'||kind==='botany'?'forest':kind==='cultivation'||kind==='intensive'?'farmland':'grass';
 u.work={terrain,remaining:d.duration,project:kind,...(!same(p,u.pos)?{target:{...p}}:{})};u.move=0;u.attacked=true;
}
/** A blocked completion pauses at one turn; nothing is relocated or overwritten. */
export function advanceProject(s:State,u:Unit){
 if(!u.work||disabled(s,u))return;
 const w=u.work;if(w.remaining>1){w.remaining--;return}
 if(w.barricade){const a=s.deployables?.find(a=>a.id===w.barricade);if(a){a.armed=true;delete a.worker}delete u.work;return}
 const kind=(w.project||(w.target?'bridge':w.terrain==='forest'?'forest':w.terrain==='farmland'?'cultivation':'clear')) as ProjectKind,p=w.target||u.pos!;
 if(kind==='bridge'){if(tile(s,p)!=='water'||s.bridges.includes(key(p))||s.buildings.some(b=>same(b.pos,p)))return}else if(!projectTargetValid(s,u,p,kind))return;
 if(kind==='bridge')s.bridges.push(key(p));else s.terrain[p.y*s.config.size+p.x]=w.terrain;
 delete u.work;
}
