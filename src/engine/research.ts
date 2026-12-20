import {turnIndex} from './tactics.js';
import {SKILLS,Capability,Stock} from '../config/balance.js';
import {State,Building} from './state.js';
import {canAfford} from './economy.js';
export function researchError(s:State,facility:number,skill:Capability):string|null {
 const b=s.buildings.find(b=>b.id===facility),d=SKILLS[skill],p=s.players[s.current];
 if(!Object.hasOwn(SKILLS,skill)||!b||b.owner!==s.current||!b.ready||b.type!==d.facility)return 'Select an operational owned '+(d?.facility||'research facility');
 if(p.capabilities.includes(skill))return 'Already learned';
 if(s.research?.some(r=>r.owner===s.current&&r.skill===skill))return 'Already developing';
 if(s.research?.some(r=>r.facility===facility))return 'Facility is already developing a skill';
 if(d.requires?.some(c=>!p.capabilities.includes(c)))return 'Requires '+d.requires.map(c=>SKILLS[c].name).join(', ');
 if(!canAfford(p.stock,d.cost))return 'Insufficient resources';
 return null;
}
export function completeResearch(s:State){
 for(const r of [...(s.research||[])].sort((a,b)=>a.id-b.id)){
 const b=s.buildings.find(b=>b.id===r.facility&&b.owner===r.owner&&b.ready&&b.type===SKILLS[r.skill].facility);
 if(!b){s.research=s.research!.filter(x=>x.id!==r.id);continue}
 if(r.owner===s.current&&r.due<=(s.turns?.[r.owner]||0)){
 if(!s.players[r.owner].capabilities.includes(r.skill))s.players[r.owner].capabilities.push(r.skill);
 s.research=s.research!.filter(x=>x.id!==r.id);
 }
 }
}

/** Same-owner-turn cancellation reverses the fixed cost paid by StartResearch. */
export function researchRefund(s:State,pending:NonNullable<State['research']>[number]):Partial<Stock>{
 return pending.start===turnIndex(s,pending.owner)?{...SKILLS[pending.skill].cost}:{};
}
