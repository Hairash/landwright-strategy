import {uiAsset,uiAssets} from './ui-assets.js';
import {uiIcon} from './chrome.js';
import {unlockIcons} from '../assets/art/unlock-icons.js';
import {artExists,artIcon} from '../assets/art/index.js';
const aliases:Record<string,string>={pause:'menu',eye:'visibility'};
export function icon(name:string,label=''):string{
 const suffix=label?`<span>${label}</span>`:'';
 if(['close','fit','pause','menu','settings','disband','play','fast','lock','learned'].includes(name))return uiIcon(name==='pause'||name==='menu'?'settings':name)+suffix;
 if(name.startsWith('actions/'))return uiAsset('actions',name.slice(8))+suffix;
 if(name.includes('/'))return artIcon(name)+suffix;
 if(Object.hasOwn(uiAssets.actions,name)&&!['farm','hq'].includes(name))return uiAsset('actions',name)+suffix;
 let key=['resources','units','buildings','improvements','status','terrain','landmarks'].map(category=>category+'/'+name).find(artExists);
 key??='actions/'+(aliases[name]||name);return artIcon(key)+suffix;
}
export const projectIcon=(id:string)=>uiAsset('projects',id);
export function commandIcon(type:string){const aliases:Record<string,string>={StartBarricade:'buildBarricade',PlaceMechanicalTrap:'placeTrap',PlaceTimedBomb:'placeBomb',RemoveDeployable:'dismantleBarricade',HealUnit:'heal',HealAtHospital:'heal',Disable:'disable',LoadTransport:'board',UnloadTransport:'unload',AttackUnit:'attack',AttackBuilding:'siegeAttack',AttackArea:'bombard',StartBridgeConstruction:'bridge',DeploySentinel:'deploy',UndeploySentinel:'undeploy',FireSentinel:'sentinelFire',DisbandUnit:'disband'};if(!aliases[type])throw Error('Missing UI command mapping '+type);return icon(aliases[type])}
export function targetIcon(key:string){if(key==='bridge')return projectIcon('bridge');if(key==='demolish-mountain')return projectIcon('demolish');return key.startsWith('unload-')?icon('unload'):key==='onboard'?icon('load'):Object.hasOwn(uiAssets.actions,key)?icon(key):commandIcon(key)}
export function controlIcon(label:string){const plain=label.replace(/<[^>]*>/g,' ').trim().toLowerCase();const rules:[RegExp,string][]=[[/^basic$/,'hq'],[/^industry$/,'smelter'],[/^infrastructure$/,'engineering'],[/^military$/,'fighter'],[/^maritime$/,'shipyard'],[/^commerce$/,'market'],[/cancel/,'cancel'],[/demolish/,'demolish'],[/undeploy/,'undeploy'],[/deploy/,'deploy'],[/immobilize/,'immobilize'],[/disable/,'disable'],[/protect/,'protect'],[/heal/,'heal'],[/bombard/,'bombard'],[/fire sentinel/,'sentinelFire'],[/attack|fire/,'attack'],[/disarm.*trap/,'disarmTrap'],[/disarm.*bomb/,'disarmBomb'],[/trap/,'placeTrap'],[/bomb/,'placeBomb'],[/unload/,'unload'],[/board/,'board'],[/passenger/,'selectPassenger'],[/bridge/,'bridge'],[/barricade/,'buildBarricade'],[/clear forest/,'clearForest'],[/plant forest|make forest/,'plantForest'],[/farmland/,'makeFarmland'],[/grass/,'makeGrass'],[/gold →/,'buy'],[/→.*gold/,'sell'],[/replacement spawn/,'recruit'],[/pause production/,'productionOff'],[/resume production/,'productionOn'],[/construct|build/,'construct'],[/recruit/,'recruit'],[/confirm|continue|start/,'confirm'],[/north/,'north'],[/south/,'south'],[/east/,'east'],[/west/,'west'],[/move/,'move']];const match=rules.find(([r])=>r.test(plain));const ability:Record<string,string>={makeFarmland:'farmland',plantForest:'forest',bridge:'bridge',buildBarricade:'barricade',disarmTrap:'disarm',disarmBomb:'disarm',dismantle:'disarm'};return match?(ability[match[1]]?abilityIcon(ability[match[1]]):icon(match[1])):''}

/** Resolve graph identity, never an ambiguous unqualified gameplay name. */
export function graphIcon(id:string,fallback=''):string{
 const separator=id.indexOf(':'),prefix=id.slice(0,separator),source=id.slice(separator+1);if(['c','research'].includes(prefix))return uiAsset('skills',source,'graph-icon');
 if(['l','license'].includes(prefix))return uiAsset('licenses',source,'graph-icon');
 if(prefix==='a')return abilityIcon(source);
 const category:Record<string,string>={b:'buildings',build:'buildings',produce:'buildings',u:'units',recruit:'units',r:'resources'};
 if(category[prefix])return artIcon(category[prefix]+'/'+source);
 const group:Record<string,string>={c:'capabilities',l:'licenses',license:'licenses',a:'abilities',trade:'trade'};
 const abilityAliases:Record<string,string>={buildBarricade:'barricade',makeFarmland:'farmland',plantForest:'forest',disarmTrap:'disarm',disarmBomb:'disarm',dismantle:'disarm'};
 const lookup=prefix==='action'?'abilities':group[prefix],key=prefix==='action'?abilityAliases[source]||source:source;
 const permitAlias:Record<string,string>={planks:'timber',bricks:'masonry',tools:'industrial',equipment:'military',oil:'strategic',herbs:'strategic',explosives:'specialized'};const path=unlockIcons[lookup]?.[key]||(lookup==='licenses'?unlockIcons.licenses[permitAlias[key]]:lookup==='trade'&&key==='explosives'?unlockIcons.trade.munitions:undefined);
 if(path)return `<img class="game-icon graph-icon" src="./${path}" alt="" aria-hidden="true" draggable="false">`;
 if(['trade','buy','sell'].includes(prefix)){
  const trade=unlockIcons.trade[source];
  if(trade)return `<img class="game-icon graph-icon" src="./${trade}" alt="" aria-hidden="true" draggable="false">`;
  return `<span class="game-icon trade-composite" aria-hidden="true">${artIcon('resources/'+source)}${artIcon('actions/'+(prefix==='sell'?'sell':'buy'))}</span>`;
 }
 return icon(fallback||(['oil','herbs','explosives','industrial','military','timber','masonry','metal','textile'].includes(source)?'license':source));
}
export function abilityIcon(id:string){return uiAsset('abilities',id==='dismantle'||id==='disarmBomb'?'disarm':id)}
