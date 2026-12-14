import {researchError} from '../engine/research.js';
import {State,Pos,adjacent,key,tile,distance,same,occupied} from '../engine/state.js';
import {B,U,RES,Resource,BuildingType,UnitType,Stock,BUY,EXCHANGE,LICENSES,marketLimit,sellGold,SKILLS,Capability,tradeRate} from '../config/balance.js';
import {Command,buildError,spawnTiles,canPay,travelCost} from '../engine/rules.js';
import {assignments,sourceMatches,productionPlan,buildingCost,unitCost} from '../engine/economy.js';
import {Goal,PROFILES,personality} from './personality.js';
export interface Choice {command:Command;score:number;why:string}
export function economicChoices(s:State,goal:Goal,expired=()=>false):Choice[]{
 const result:Choice[]=[],owner=s.current,p=s.players[owner],own=s.buildings.filter(b=>b.owner===owner),units=s.units.filter(u=>u.owner===owner),hq=own.find(b=>b.type==='hq')!,profile=PROFILES[personality(s)];
 const future={...s,buildings:s.buildings.map(b=>b.owner===owner?{...b,ready:true}:b)},claims=assignments(future),net=productionPlan(future,owner).net;
 const gross=productionPlan({...future,buildings:future.buildings.map(b=>B[b.type].recipe?{...b,enabled:false,mode:'paused' as const}:b)},owner).net;
 const used=new Set(Object.values(claims).flat().map(key)),pending=new Set(own.flatMap(b=>b.pending?[key(b.pending.pos)]:[]));
 const count=(t:BuildingType)=>own.filter(b=>b.type===t).length;
 const add=(command:Command,score:number,why:string)=>result.push({command,score,why});
 const requests=new Map<BuildingType,number>(),needs:Partial<Stock>={};
 const raw:Partial<Record<Resource,BuildingType>>={wood:'lumber',food:'fishery',ore:'mine',textile:'weaver',oil:'oilWell',herbs:'herbGarden'};
 const processors:Partial<Record<Resource,BuildingType>>={planks:'sawmill',bricks:'masonry',metal:'smelter',tools:'toolmaker',equipment:'armory',explosives:'refinery'};
 const learning=new Map<Capability,number>();
 function learn(skill:Capability,score:number,depth=0){if(depth>7||p.capabilities.includes(skill)||s.research?.some(r=>r.owner===owner&&r.skill===skill)||(learning.get(skill)||0)>=score)return;learning.set(skill,score);const d=SKILLS[skill];request(d.facility,score,depth+1);for(const pre of d.requires||[])learn(pre,score+1,depth+1);for(const r of RES)if(d.cost[r])supply(r,d.cost[r]!,score+1,depth+1)}
 const expandable=(r:Resource)=>['wood','food','ore','textile'].includes(r);
 function supply(r:Resource,amount:number,score:number,depth=0){
  needs[r]=Math.max(needs[r]||0,amount);
  if(depth>6||p.stock[r]>=amount)return;
  if(r==='gold'){request('market',score,depth+1);return}
  const kind=raw[r]||processors[r];if(!kind)return;if((r==='oil'||r==='herbs')&&!s.terrain.includes(r==='oil'?'desert':'swamp')){request('market',score+1,depth+1);return}
  // Wait for existing capacity unless demand exceeds several turns of useful output.
  const cap=net[r];if(cap>0&&p.stock[r]+cap*3>=amount)return;
  if(!count(kind)||expandable(r)&&cap<(r==='wood'?8:r==='ore'?5:3)&&count(kind)<4)request(kind,score,depth+1,true);
  if(r==='food'&&!own.some(b=>['fishery','farm'].includes(b.type)))request('farm',score-1,depth+1);
  if(r==='textile'&&net.textile<=0&&!p.capabilities.includes('cultivation'))learn('cultivation',score+1,depth+1);
  const recipe=B[kind].recipe;if(recipe){
   for(const input of RES)if(recipe.input[input])supply(input,Math.max(recipe.input[input]!*3,input==='wood'?12:0),score+1,depth+1);

  }
 }
 function request(kind:BuildingType,score:number,depth=0,duplicate=false){
  if(depth>7||count(kind)&&!duplicate)return;
  if((requests.get(kind)||0)>=score)return;requests.set(kind,score);
  const def=B[kind];if(def.requires&&!p.capabilities.includes(def.requires)){
   learn(def.requires,score+1,depth+1);
  }
  if(def.requiresBuilding)request(def.requiresBuilding,score+1,depth+1);for(const r of RES)if(buildingCost(s,kind)[r])supply(r,buildingCost(s,kind)[r]!,score+1,depth+1);
 }
 if(personality(s)==='defender'||threatened()){learn('basicFortification',personality(s)==='defender'?100:76);learn('barricadeConstruction',personality(s)==='defender'?98:60);if(count('wall')<2)request('wall',personality(s)==='defender'?97:58,0,true);if(s.round>12){request('fortification',79);learn('defensiveArtillery',80);if(count('ballista')<2)request('ballista',81,0,true)}}
 function threatened(){return s.units.some(u=>u.owner!==owner&&u.pos&&distance(u.pos,hq.pos)<6)}
 if(s.deployables?.some(a=>a.owner!==owner&&a.kind==='barricade'&&!a.remembered&&units.some(u=>u.pos&&distance(u.pos,a.pos)<=5)))learn('barricadeDismantling',94);
 if(s.round>25&&personality(s)==='defender')learn('mechanicalTraps',74);
 if(s.round>30&&units.filter(u=>u.hp<U[u.type].hp).length>=2)learn('herbalMedicine',64);
 if((personality(s)==='trader'||goal.kind==='monument')&&own.some(b=>['market','exchange'].includes(b.type))&&p.stock.gold>=12)learn('advancedCommerce',65);
 if(personality(s)==='defender'&&s.round>25)learn('protectiveEquipment',73);
 if(personality(s)==='explorer'&&p.capabilities.includes('cartography')&&s.terrain.includes('mountain'))learn('mountaineering',64);
 if(personality(s)==='industrial'&&own.filter(b=>B[b.type].recipe).length>=3)supply('oil',3,63);
 // Survival and sustainable extraction are shared by every personality.
 if(net.wood<8&&p.stock.wood<40&&count('lumber')<4)request('lumber',78+(net.wood<4?12:0),0,true);
 if(net.food<4&&p.stock.food<24){request('fishery',72,0,count('fishery')<3);request('farm',71,0,count('farm')<3)}
 if(net.ore<4&&p.stock.ore<20&&count('mine')<3)request('mine',68,0,true);
 const threat=s.units.some(u=>u.owner!==owner&&u.pos&&distance(u.pos,hq.pos)<7);
 const fighters=units.filter(u=>u.type==='fighter').length+own.filter(b=>b.pending?.type==='fighter').length;
 if(threat||profile.pressure>1||s.round>=12)request('barracks',threat?96:62*profile.pressure);
 if(threat||fighters>=2)learn('defensiveCombat',threat?80:54);
 if(goal.kind==='territory'||s.config.victory.territorial)learn('cartography',goal.kind==='territory'?83:72*profile.explore);
 if(goal.kind==='attack'||profile.pressure>1&&s.round>6)request('workshop',69*profile.pressure);
 if(personality(s)==='trader'&&s.round>12){learn('commercialOrganization',66);request('exchange',65);if(s.terrain.includes('water')){learn('maritimeCommerce',60);request('harbor',59)}}
 if(goal.kind==='monument'){
  request('market',65*profile.trade);request('monument',canPay(p.stock,buildingCost(s,'monument'))?200:73*profile.economy);
  request('merchants',62*profile.trade);
 }
 if(personality(s)==='trader'||s.round>15&&count('weaver')&&net.textile<=0&&p.stock.textile<4)request('market',84);
 if(s.round>15&&count('weaver')&&net.textile<=0&&p.stock.textile<4)supply('textile',4,86);
 const maritime=['archipelago','sea','river'].includes(s.config.mapType||'');
 if(maritime&&s.round>10)request('shipyard',goal.kind==='explore'?76:63);
 // Industrial investment only follows a real chain; it does not unlock every branch.
 if(personality(s)==='industrial'&&s.round>6){supply('tools',5,66);supply('metal',8,65);supply('planks',10,64)}
 if(own.some(b=>['farm','weaver'].includes(b.type)&&(claims[b.id]?.length||0)<1)&&!p.capabilities.includes('cultivation'))learn('cultivation',82);
 const enemyHQ=s.buildings.find(b=>b.owner!==owner&&b.type==='hq');
 const armyTarget=threat?Math.max(4,profile.army):profile.army;
 function recruit(kind:UnitType,priority:number,limit:number){
  if(units.filter(u=>u.type===kind).length+own.filter(b=>b.pending?.type===kind).length>=limit)return;
  for(const r of RES)if(unitCost(s,kind)[r])supply(r,unitCost(s,kind)[r]!+(r==='wood'?6:0),priority-8);
  if(U[kind].requires&&!p.capabilities.includes(U[kind].requires!)){learn(U[kind].requires!,priority-3);return};
  for(const b of own.filter(b=>b.ready&&!b.pending&&!b.recruited&&B[b.type].recruits?.includes(kind))){
   if(!canPay(p.stock,unitCost(s,kind)))continue;
   const dest=goal.target||enemyHQ?.pos||{x:s.config.size/2,y:s.config.size/2};
   const pos=spawnTiles(s,b,kind).sort((a,b)=>distance(a,dest)-distance(b,dest))[0];if(pos)add({type:'RecruitUnit',id:b.id,kind,pos},priority,'Recruit for '+goal.kind);
  }
 }
 recruit('scout',p.capabilities.includes('cartography')?83:57*profile.explore,p.capabilities.includes('cartography')?Math.min(s.territorialThreshold+1,personality(s)==='explorer'?6:4):1);
 recruit('fighter',threat?108:66*profile.pressure,armyTarget);
 if(s.round>25&&personality(s)==='industrial'){learn('precisionEngineering',58);request('precision',57)}
 if(s.round>25&&profile.pressure>1){learn('explosiveWarfare',58);supply('explosives',4,59)}
 if(units.some(u=>u.type==='warship'))supply('explosives',3,90);
 if(goal.kind==='attack'||profile.pressure>1||s.round>30)recruit('siege',72*profile.pressure,goal.kind==='attack'?4:2);
 if(maritime)recruit('transportShip',74,1);
 if(units.some(u=>u.type==='transportShip'))recruit('warship',60,1);
 if(!units.some(u=>u.type==='worker'))recruit('worker',70,1);
 if(p.capabilities.includes('mechanicalTraps'))recruit('trapper',65,1);
 if(p.capabilities.includes('protectiveEquipment'))recruit('guardian',68,1);
 if(p.capabilities.includes('explosiveWarfare'))recruit('bombardier',69*profile.pressure,1);
 if(p.capabilities.includes('precisionEngineering'))recruit('sentinel',68,1);
 if(p.capabilities.includes('herbalMedicine'))recruit('apothecary',67,1);
 for(const b of own)if(b.pending?.blocked){const pos=spawnTiles(s,b)[0];if(pos)add({type:'SelectRecruitmentSpawn',id:b.id,pos},130,'Release blocked recruitment')}
 // Prevent candidate construction from closing lanes or trapping recruitment exits.
 const buildings=new Set(s.buildings.map(b=>key(b.pos)));
 function keepsRoutes(pos:Pos){
  const neighbors=adjacent(s,pos).filter(q=>!buildings.has(key(q))&&Number.isFinite(travelCost(s,{type:'fighter',owner},q)));
  if(neighbors.length<2)return true;
  const seen=new Set<string>([key(pos)]),queue=[neighbors[0]];
  for(let i=0;i<queue.length;i++){const q=queue[i];if(seen.has(key(q)))continue;seen.add(key(q));for(const r of adjacent(s,q))if(!seen.has(key(r))&&!buildings.has(key(r))&&Number.isFinite(travelCost(s,{type:'fighter',owner},r)))queue.push(r)}
  return neighbors.every(q=>seen.has(key(q)));
 }
 const siteCache=new Map<BuildingType,Pos|undefined>();
 function site(kind:BuildingType){
  if(siteCache.has(kind))return siteCache.get(kind);
  const options:{pos:Pos;value:number}[]=[],def=B[kind];
  for(let y=0;y<s.config.size;y++)for(let x=0;x<s.config.size;x++){
   if(expired())break;
   const pos={x,y};if((s.botMemory?.[owner]?.rejectedSites?.[key(pos)]??-1)>=s.round||pending.has(key(pos))||buildError(s,kind,pos))continue;
   if(!['farm','weaver'].includes(kind)&&own.some(b=>['farm','weaver'].includes(b.type)&&(claims[b.id]?.length||0)<2&&distance(b.pos,pos)===1))continue;
   if(own.some(b=>B[b.type].recruits&&distance(b.pos,pos)===1&&spawnTiles(s,b).length<=2))continue;
   const near=adjacent(s,pos),yieldCount=near.filter(q=>sourceMatches(s,kind,q)&&!used.has(key(q))).length;
   const canFarm=['farm','weaver'].includes(kind)&&near.some(q=>tile(s,q)==='grass'&&(!occupied(s,q)||units.some(u=>u.type==='worker'&&u.pos&&same(u.pos,q)))&&!s.landmarks.some(l=>same(l.pos,q))&&!own.some(b=>['farm','weaver'].includes(b.type)&&distance(b.pos,q)===1));
   if((def.resource&&yieldCount===0)&&!canFarm)continue;
   if(def.resource&&yieldCount===0&&count(kind))continue;
   const open=near.filter(q=>!occupied(s,q)&&Number.isFinite(travelCost(s,{type:'fighter',owner},q))).length;
   if(def.recruits&&open<1)continue;
   const danger=s.units.filter(u=>u.owner!==owner&&u.pos&&distance(u.pos,pos)<5).length;
   const value=yieldCount*16+open*2-distance(hq.pos,pos)*.65-danger*25*profile.risk-(used.has(key(pos))?30:0)+(kind==='shipyard'?near.filter(q=>tile(s,q)==='water').length*5:0);
   options.push({pos,value});
  }
  options.sort((a,b)=>b.value-a.value);
  const best=options.slice(0,20).find(v=>keepsRoutes(v.pos))?.pos;siteCache.set(kind,best);return best;
 }
 for(const [kind,score]of requests){
  if(expired())break;
  if(!canPay(p.stock,buildingCost(s,kind)))continue;
  // Keep the highest-priority unbuilt purchase within a two-turn income horizon.
  const cost=buildingCost(s,kind),blocked=[...requests].some(([other,priority])=>priority>score+8&&!count(other)&&RES.every(r=>p.stock[r]+Math.max(0,net[r])*2>=(buildingCost(s,other)[r]||0))&&RES.some(r=>(buildingCost(s,other)[r]||0)>0&&p.stock[r]-(cost[r]||0)+Math.max(0,net[r])*2<(buildingCost(s,other)[r]||0)&&p.stock[r]+Math.max(0,net[r])*2>=(buildingCost(s,other)[r]||0)));
  if(blocked)continue;
  const pos=site(kind);if(pos)add({type:'BuildBuilding',kind,pos},score,'Enable '+kind+' for '+goal.kind);
 }
 // Work improves unclaimed producer tiles; reserve unique jobs and avoid landmarks/deposits.
 for(const u of units.filter(u=>u.pos&&u.type==='worker'&&!u.work&&u.move>0)){
  const producer=own.filter(b=>['farm','weaver'].includes(b.type)&&(claims[b.id]?.length||0)<2).sort((a,b)=>distance(a.pos,u.pos!)-distance(b.pos,u.pos!)||(a.type==='weaver'?-1:0)-(b.type==='weaver'?-1:0))[0];
  if(producer&&!p.capabilities.includes('cultivation'))learn('cultivation',81);
  if(producer&&p.capabilities.includes('cultivation')&&distance(producer.pos,u.pos!)===1&&tile(s,u.pos!)==='grass'&&!s.deployables?.some(d=>same(d.pos,u.pos!))&&!s.landmarks.some(l=>same(l.pos,u.pos!))&&!own.some(b=>b.id<producer.id&&['farm','weaver'].includes(b.type)&&distance(b.pos,u.pos!)===1)&&p.stock.wood>=2)add({type:'TransformTerrain',id:u.id,terrain:'farmland'},91,'Develop textile/food bottleneck');
 }
 // Stop surplus processing before it consumes scarce construction or recruitment inputs.
 for(const b of own.filter(b=>b.ready&&B[b.type].recipe)){
  const recipe=B[b.type].recipe!,output=Object.keys(recipe.output)[0] as Resource;
  const desired=Math.max(needs[output]||0,goal.kind==='monument'?(B.monument.cost[output]||0):output==='tools'?4:output==='metal'?8:output==='planks'?10:6);
  const run=p.stock[output]<desired&&RES.every(r=>p.stock[r]+Math.max(0,gross[r])>=(recipe.input[r]||0)+(r==='wood'?6:0));
  const mode=run?(p.stock.oil>=3&&p.stock[output]+(recipe.output[output]||0)<desired?'accelerated':'normal'):'paused';if((b.mode||(b.enabled===false?'paused':'normal'))!==mode)add({type:'SetProductionMode',buildingId:b.id,mode},run?82:95,'Balance '+output+' production');
 }
 for(const b of own.filter(b=>b.ready&&['market','exchange'].includes(b.type)&&b.trade<marketLimit(b.type))){
  for(const r of RES.filter(r=>r!=='gold') as Exclude<Resource,'gold'>[]){
   const rate=tradeRate(b.type,r),reserve=Math.max(needs[r]||0,r==='wood'?24:r==='food'?20:r==='ore'?12:goal.kind==='monument'?B.monument.cost[r]||0:4);
   if(rate.license&&!p.licenses.includes(rate.license)){
    const license=LICENSES[rate.license],want=(needs[r]||0)>p.stock[r]&&net[r]<=0;
    if(want&&(!license.advanced||p.capabilities.includes('advancedCommerce'))&&p.stock.gold>=license.gold+rate.gold)add({type:'PurchaseTradeLicense',id:b.id,license:rate.license},76,'License scarce '+r);
    continue;
   }
   if((needs[r]||0)>p.stock[r]&&net[r]<=0&&p.stock.gold>=rate.gold){add({type:'TradeResource',id:b.id,resource:r,direction:'buy'},82*profile.trade,'Buy concrete shortfall: '+r);continue}
   if(p.stock[r]>=reserve+rate.sell&&(p.stock.gold<80||goal.kind==='monument'))add({type:'TradeResource',id:b.id,resource:r},60*profile.trade+sellGold(r),'Sell surplus '+r);
  }
 }
 for(const [skill,score]of learning){const b=own.find(b=>b.ready&&b.type===SKILLS[skill].facility);if(b&&!researchError(s,b.id,skill))add({type:'StartResearch',facilityId:b.id,skillId:skill},score+8,'Learn '+skill)}
 return result;
}
