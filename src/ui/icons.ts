import {unlockIcons} from '../assets/art/unlock-icons.js';
import {artExists,artIcon} from '../assets/art/index.js';
const aliases:Record<string,string>={pause:'menu',eye:'visibility'};
export function icon(name:string,label=''):string{if(name.includes('/'))return artIcon(name)+(label?`<span>${label}</span>`:'');let key=['resources','units','buildings','improvements','actions','status','terrain','landmarks'].map(category=>category+'/'+name).find(artExists);key??='actions/'+(aliases[name]||name);return artIcon(key)+(label?`<span>${label}</span>`:'')}
export function controlIcon(label:string){const plain=label.replace(/<[^>]*>/g,' ').trim().toLowerCase();const rules:[RegExp,string][]=[[/^basic$/,'hq'],[/^industry$/,'smelter'],[/^infrastructure$/,'engineering'],[/^military$/,'fighter'],[/^maritime$/,'shipyard'],[/^commerce$/,'market'],[/cancel/,'cancel'],[/demolish/,'demolish'],[/undeploy/,'undeploy'],[/deploy/,'deploy'],[/immobilize/,'immobilize'],[/disable/,'disable'],[/protect/,'protect'],[/heal/,'heal'],[/bombard/,'bombard'],[/fire sentinel/,'sentinelFire'],[/attack|fire/,'attack'],[/disarm.*trap/,'disarmTrap'],[/disarm.*bomb/,'disarmBomb'],[/trap/,'placeTrap'],[/bomb/,'placeBomb'],[/unload/,'unload'],[/board/,'board'],[/passenger/,'selectPassenger'],[/bridge/,'bridge'],[/barricade/,'buildBarricade'],[/clear forest/,'clearForest'],[/plant forest|make forest/,'plantForest'],[/farmland/,'makeFarmland'],[/grass/,'makeGrass'],[/gold →/,'buy'],[/→.*gold/,'sell'],[/replacement spawn/,'recruit'],[/pause production/,'productionOff'],[/resume production/,'productionOn'],[/construct|build/,'construct'],[/recruit/,'recruit'],[/confirm|continue|start/,'confirm'],[/north/,'north'],[/south/,'south'],[/east/,'east'],[/west/,'west'],[/move/,'move']];const match=rules.find(([r])=>r.test(plain));const ability:Record<string,string>={makeFarmland:'farmland',plantForest:'forest',bridge:'bridge',buildBarricade:'barricade',disarmTrap:'disarm',disarmBomb:'disarm'};return match?(ability[match[1]]?abilityIcon(ability[match[1]]):icon(match[1])):''}

/** Resolve graph identity, never an ambiguous unqualified gameplay name. */
export function graphIcon(id:string,fallback=''):string{
 const separator=id.indexOf(':'),prefix=id.slice(0,separator),source=id.slice(separator+1);
 const category:Record<string,string>={b:'buildings',build:'buildings',produce:'buildings',u:'units',recruit:'units',r:'resources'};
 if(category[prefix])return artIcon(category[prefix]+'/'+source);
 const group:Record<string,string>={c:'capabilities',l:'licenses',license:'licenses',a:'abilities',trade:'trade'};
 const abilityAliases:Record<string,string>={buildBarricade:'barricade',makeFarmland:'farmland',plantForest:'forest',disarmTrap:'disarm',disarmBomb:'disarm'};
 const lookup=prefix==='action'?'abilities':group[prefix],key=prefix==='action'?abilityAliases[source]||source:source;
 const path=unlockIcons[lookup]?.[key];
 if(path)return `<img class="game-icon graph-icon" src="./${path}" alt="" aria-hidden="true" draggable="false">`;
 if(['trade','buy','sell'].includes(prefix)){
  const trade=unlockIcons.trade[source];
  if(trade)return `<img class="game-icon graph-icon" src="./${trade}" alt="" aria-hidden="true" draggable="false">`;
  return `<span class="game-icon trade-composite" aria-hidden="true">${artIcon('resources/'+source)}${artIcon('actions/'+(prefix==='sell'?'sell':'buy'))}</span>`;
 }
 return icon(fallback||source);
}
export function abilityIcon(id:string){return graphIcon('a:'+id)}
