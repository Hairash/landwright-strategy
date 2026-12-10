import {State,Pos,key,adjacent,tile} from './state.js';
import {B,RES,Stock,BuildingType,UnitType,U,emptyStock,BENEFITS} from '../config/balance.js';
export const canAfford=(stock:Stock,cost:Partial<Stock>)=>RES.every(r=>(stock[r]||0)>=(cost[r]||0));
export const unitCost=(s:State,type:UnitType)=>s.config.legacy&&type==='fighter'?{food:5,wood:2}:s.config.legacy&&type==='siege'?{wood:8,metal:3}:s.config.legacy&&type==='transport'?{wood:6,metal:2}:U[type].cost;
export const buildingCost=(s:State,type:BuildingType)=>s.config.legacy&&type==='market'?{wood:10,metal:2}:B[type].cost;
export function sourceMatches(s:State,kind:BuildingType,p:Pos){const d=B[kind];return d.deposit?!!s.deposits?.some(a=>a.resource===d.deposit&&a.pos.x===p.x&&a.pos.y===p.y):!!d.terrain&&tile(s,p)===d.terrain}
export function assignments(s:State){const used=new Set<string>(),result:Record<number,Pos[]>={};for(const b of [...s.buildings].filter(b=>b.ready).sort((a,b)=>a.id-b.id)){result[b.id]=[];for(const p of adjacent(s,b.pos))if(sourceMatches(s,b.type,p)&&!used.has(key(p))){result[b.id].push(p);used.add(key(p))}}return result}
export function productionPlan(s:State,owner:number){const stock={...emptyStock(),...s.players[owner].stock},initial={...stock},claims=assignments(s),status:Record<number,'active'|'paused'|'starved'>={};const own=s.buildings.filter(b=>b.owner===owner&&b.ready).sort((a,b)=>a.id-b.id);
 for(const b of own){const d=B[b.type];if(b.type==='hq'){stock.wood+=2;stock.food+=s.config.legacy?2:1}stock.gold+=d.goldIncome||0;if(d.resource)stock[d.resource]+=(claims[b.id]?.length||0)*(s.config.legacy&&b.type==='farm'?2:d.rate||0)}
 for(const l of s.landmarks)if(l.owner===owner&&l.type)for(const r of RES)stock[r]+=BENEFITS[l.type][r]||0;
 const processors=own.filter(b=>B[b.type].recipe).sort((a,b)=>B[a.type].recipe!.stage-B[b.type].recipe!.stage||a.id-b.id);
 for(const b of processors){const recipe=B[b.type].recipe!;if(b.enabled===false){status[b.id]='paused';continue}if(!canAfford(stock,recipe.input)){status[b.id]='starved';continue}for(const r of RES){stock[r]-=recipe.input[r]||0;stock[r]+=recipe.output[r]||0}status[b.id]='active'}
 const net=emptyStock();for(const r of RES)net[r]=stock[r]-initial[r];return {stock,net,status,claims};}
