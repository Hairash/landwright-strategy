import {B,U,SKILLS,BuildingType,costText} from '../config/balance.js';
import {State,Pos,key,tile,occupied,distance} from '../engine/state.js';
import {buildError,canPay} from '../engine/rules.js';
/** Only legality is exposed: hidden objects never acquire sprites or identifying explanations. */
export function constructionReason(actual:State,known:State,kind:BuildingType,pos:Pos){
 const reason=buildError(known,kind,pos);return reason||(buildError(actual,kind,pos,known)?'Construction unavailable here':null);
}
export function constructionHighlights(actual:State,known:State){
 const cells=new Set<string>(),types=(Object.keys(B) as BuildingType[]).filter(k=>k!=='hq'&&canPay(known.players[known.current].stock,B[k].cost)&&(!B[k].requires||known.config.legacy||known.players[known.current].capabilities.includes(B[k].requires!)));if(!types.length)return cells;
 for(let y=0;y<known.config.size;y++)for(let x=0;x<known.config.size;x++){
  const pos={x,y};if(!['grass','desert'].includes(tile(known,pos))||occupied(actual,pos)||actual.buildings.some(b=>b.owner!==actual.current&&distance(b.pos,pos)<3))continue;if(types.some(kind=>!constructionReason(actual,known,kind,pos)))cells.add(key(pos));
 }
 return cells;
}

export function buildingDescription(kind:BuildingType){
 const d=B[kind],skills=Object.values(SKILLS).filter(skill=>skill.facility===kind);
 if(d.recipe)return 'Processes '+costText(d.recipe.input)+' into '+costText(d.recipe.output)+' per normal production batch.';
 if(d.resource)return 'Produces '+d.rate+' '+d.resource+' per assigned adjacent '+d.terrain+' tile.';
 if(skills.length)return 'Teaches '+skills.map(skill=>skill.name).join(', ')+'. Each skill is learned and paid for separately.';
 if(d.recruits?.length)return 'Recruits '+d.recruits.map(u=>U[u].name).join(', ')+'.';
 const roles:Partial<Record<BuildingType,string>>={market:'Licensed manual buying and selling, up to 3 batches per owner turn.',exchange:'Licensed manual buying and selling, up to 5 batches per owner turn, improved rates and 1 passive Gold.',harbor:'Produces 2 Gold per owner turn; does not provide manual trades.',watchtower:'Provides vision and detects concealed hazards within radius 4.',lighthouse:'Extends coastal vision.',wall:'Basic defensive wall; blocks movement and can be damaged by Fighters and Siege.',stonewall:'Stronger defensive wall.',reinforcedWall:'Reinforced defensive wall.',ballista:'Defends against hostile movement within range 2, once per round.',hospital:'Heals an adjacent organic ally 2 HP for 2 Food and 1 Herbs, once per owner turn.',monument:'Keep this operational for 5 complete rounds to qualify for economic victory.'};
 return roles[kind]||'Build '+d.name+'; operational next owner turn.';
}
