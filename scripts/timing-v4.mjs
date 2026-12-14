// Prioritized human-style build orders: real starting stock, visible placement,
// paid research, turn income, recruitment and shared validated commands. Opponent waits.
import fs from 'node:fs/promises';import {newGame,key,distance,adjacent} from '../dist/engine/state.js';import {B,U,SKILLS,RES,BUY} from '../dist/config/balance.js';import {execute,buildError,previewProduction,spawnTiles,reachable} from '../dist/engine/rules.js';import {project} from '../dist/engine/vision.js';
const build=kind=>({build:kind}),learn=skill=>({learn:skill}),unit=kind=>({unit:kind});
const industry=[build('lumber'),build('lumber'),build('mine'),build('market'),build('sawmill'),build('masonry'),build('smelter'),build('toolmaker'),build('armory'),build('engineering')];
const orders={fighter:[build('lumber'),build('mine'),build('barracks'),unit('fighter')],barricade:[build('lumber'),build('mine'),build('builders'),learn('barricadeConstruction'),{barricade:true}],wall:[build('lumber'),build('mine'),build('builders'),learn('basicFortification'),build('wall')],counterattack:[build('lumber'),build('mine'),build('training'),learn('defensiveCombat')],dismantling:[build('lumber'),build('mine'),build('builders'),learn('barricadeDismantling')],siege:[build('lumber'),build('mine'),build('barracks'),unit('fighter'),build('workshop'),unit('siege')],ballista:[...industry,build('fortification'),learn('defensiveArtillery'),build('ballista')],bombardier:[...industry,learn('demolitionEngineering'),build('refinery'),learn('explosiveWarfare'),build('workshop'),unit('bombardier')],warship:[...industry,learn('demolitionEngineering'),build('refinery'),build('shipyard'),unit('warship')]};
const results=[];
for(const seed of ['timing-ash','timing-birch'])for(const [name,order]of Object.entries(orders)){
 let s=newGame({size:16,seed,mapType:'continental',fog:true,controllers:[false,false],victory:{military:true,economic:true,territorial:true}}),step=0;const actions=[],first={};
 const act=c=>{const r=execute(s,c);if(!r.ok)return false;s=r.state;actions.push({round:s.round,...c});return true};
 for(let t=0;t<120&&step<order.length;t++){
 // Finite ordinary industry targets stop automatic processors eating all construction stock.
 for(const b of s.buildings.filter(b=>b.owner===0&&b.ready&&B[b.type].recipe)){const output=Object.keys(B[b.type].recipe.output)[0],cap={planks:18,bricks:20,metal:15,tools:12,equipment:8,explosives:6}[output],mode=s.players[0].stock[output]>=cap?'paused':'normal';if((b.mode||'normal')!==mode)act({type:'SetProductionMode',buildingId:b.id,mode})}
 // Import only the geographical/farmland shortfalls; other goods are made locally.
 const market=s.buildings.find(b=>b.owner===0&&b.type==='market'&&b.ready),p=s.players[0];if(market){for(const resource of ['textile',...(name==='bombardier'||name==='warship'?['oil']:[])]){if(p.stock[resource]>=6)continue;const license=BUY[resource].license;if(!p.licenses.includes(license))act({type:'PurchaseTradeLicense',id:market.id,license});else act({type:'TradeResource',id:market.id,resource,direction:'buy'})}if(p.stock.gold<20){for(const resource of ['wood','ore'])if(p.stock[resource]>20)act({type:'TradeResource',id:market.id,resource})}}
 for(let tries=0;tries<8&&step<order.length;tries++){
 const goal=order[step],view=project(s,0),hq=s.buildings[0];let ok=false;
 if(goal.build){const kind=goal.build,options=[];for(let y=0;y<s.config.size;y++)for(let x=0;x<s.config.size;x++){const pos={x,y};if(buildError(view,kind,pos))continue;if(s.buildings.some(b=>b.owner===0&&B[b.type].recruits&&distance(b.pos,pos)===1&&spawnTiles(view,b).length<=2))continue;if(view.units.some(u=>u.owner===0&&u.pos&&distance(u.pos,pos)===1&&adjacent(view,u.pos).filter(p=>!view.buildings.some(b=>key(b.pos)===key(p))&&!['water','mountain','unknown'].includes(view.terrain[p.y*view.config.size+p.x])).length<=2))continue;const yieldCount=previewProduction(view,kind,pos).length;if(B[kind].resource&&yieldCount===0)continue;options.push({pos,score:yieldCount*20-distance(hq.pos,pos)-(B[kind].coastal?0:adjacent(view,pos).some(p=>view.terrain[p.y*view.config.size+p.x]==='water')?12:0)})}options.sort((a,b)=>b.score-a.score);for(const option of options){if(act({type:'BuildBuilding',kind,pos:option.pos})){ok=true;break}}if(!ok&&B[kind].coastal){const w=s.units.find(u=>u.owner===0&&u.type==='worker'&&u.pos);if(w){const score=p=>{let count=0;for(let y=Math.max(0,p.y-2);y<=Math.min(s.config.size-1,p.y+2);y++)for(let x=Math.max(0,p.x-2);x<=Math.min(s.config.size-1,p.x+2);x++)if(distance(p,{x,y})<=2&&!view.knowledge[0].cells[y*s.config.size+x])count++;return count};const moves=[...reachable(view,w).values()].filter(r=>r.cost>0&&score(r.pos)>0).sort((a,b)=>score(b.pos)-score(a.pos));if(moves[0])act({type:'MoveUnit',id:w.id,pos:moves[0].pos})}}}

 if(goal.learn){const b=s.buildings.find(b=>b.owner===0&&b.type===SKILLS[goal.learn].facility&&b.ready);if(b)ok=act({type:'StartResearch',facilityId:b.id,skillId:goal.learn})}
 if(goal.unit){const b=s.buildings.find(b=>b.owner===0&&b.ready&&B[b.type].recruits?.includes(goal.unit)),pos=b&&spawnTiles(view,b,goal.unit)[0];if(pos)ok=act({type:'RecruitUnit',id:b.id,kind:goal.unit,pos})}
 if(goal.barricade){const w=s.units.find(u=>u.owner===0&&u.type==='worker');for(const pos of adjacent(s,w.pos))if(act({type:'StartBarricade',id:w.id,pos})){ok=true;break}}
 if(!ok)break;step++;
 }
 for(const b of s.buildings)if(b.ready)first[b.type]??=s.round;for(const u of s.units)first[u.type]??=s.round;for(const skill of s.players[0].capabilities)first[skill]??=s.round;
 act({type:'EndTurn'});act({type:'EndTurn'});
 }
 // Let final construction/recruitment/research finish naturally.
 for(const b of s.buildings)if(b.ready)first[b.type]??=s.round;for(const u of s.units)first[u.type]??=s.round;for(const skill of s.players[0].capabilities)first[skill]??=s.round;
 results.push({seed,name,completed:step===order.length,blockedNext:order[step]||null,round:s.round,first,actions:actions.filter(a=>a.type!=='EndTurn'),stock:s.players[0].stock});console.log(seed,name,step===order.length?'complete':'blocked',s.round);
}
await fs.writeFile('docs/v4/build-order-timing.json',JSON.stringify(results,null,2));
