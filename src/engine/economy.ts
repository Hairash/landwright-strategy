import {State,Pos,key,adjacent,tile,buildingAt} from './state.js';
import {B,RES,Stock,BuildingType,UnitType,U,emptyStock,BENEFITS,PRODUCTION} from '../config/balance.js';
export const canAfford=(stock:Stock,cost:Partial<Stock>)=>RES.every(r=>(stock[r]||0)>=(cost[r]||0));
export const unitCost=(_s:State,type:UnitType)=>U[type].cost;
export const buildingCost=(_s:State,type:BuildingType)=>B[type].cost;
export function sourceMatches(s:State,kind:BuildingType,p:Pos){const d=B[kind];return !!d.terrain&&tile(s,p)===d.terrain&&!buildingAt(s,p)}
export function assignments(s:State){const used=new Set<string>(),result:Record<number,Pos[]>={};for(const b of [...s.buildings].filter(b=>b.ready).sort((a,b)=>a.id-b.id)){result[b.id]=[];for(const p of adjacent(s,b.pos))if(sourceMatches(s,b.type,p)&&!used.has(key(p))){result[b.id].push(p);used.add(key(p))}}return result}
/** Shared passive-output definition for the turn evaluator and inspectors. */
export function passiveOutput(s:State,kind:BuildingType,assigned=0){const d=B[kind],output:Partial<Stock>={};if(kind==='hq'){output.wood=PRODUCTION.hq.wood;output.food=PRODUCTION.hq.food}if(d.goldIncome)output.gold=d.goldIncome;if(d.resource)output[d.resource]=assigned*(d.rate||0);return output}
export function productionPlan(s:State,owner:number){
 const stock={...emptyStock(),...s.players[owner].stock},initial={...stock},claims=assignments(s),status:Record<number,'active'|'paused'|'starved'|'acceleration starved'>={},batches:Record<number,number>={},inputs:Record<number,Partial<Stock>>={},outputs:Record<number,Partial<Stock>>={},missing:Record<number,Partial<Stock>>={};
 const own=s.buildings.filter(b=>b.owner===owner&&b.ready).sort((a,b)=>a.id-b.id);
 for(const b of own){const output=passiveOutput(s,b.type,claims[b.id]?.length||0);outputs[b.id]=output;for(const [r,n]of Object.entries(output))stock[r as keyof Stock]+=n!}
 for(const l of s.landmarks)if(l.owner===owner&&l.type)for(const r of RES)stock[r]+=BENEFITS[l.type][r]||0;
 const processors=own.filter(b=>B[b.type].recipe).sort((a,b)=>B[a.type].recipe!.stage-B[b.type].recipe!.stage||a.id-b.id);
 for(const b of processors){const recipe=B[b.type].recipe!,mode=b.mode||(b.enabled===false?'paused':'normal');batches[b.id]=0;inputs[b.id]={};outputs[b.id]={};missing[b.id]={};
 const attempt=(extra:boolean)=>{const cost={...recipe.input};if(extra)cost.oil=(cost.oil||0)+PRODUCTION.accelerationOil;
 if(!canAfford(stock,cost)){for(const r of RES)if((cost[r]||0)>stock[r])missing[b.id][r]=(cost[r]||0)-stock[r];return false}
 for(const r of RES){stock[r]-=cost[r]||0;stock[r]+=recipe.output[r]||0;if(cost[r])inputs[b.id][r]=(inputs[b.id][r]||0)+cost[r]!;if(recipe.output[r])outputs[b.id][r]=(outputs[b.id][r]||0)+recipe.output[r]!}batches[b.id]++;return true};
 if(mode==='paused'){status[b.id]='paused';continue}if(!attempt(false)){status[b.id]='starved';continue}status[b.id]='active';if(mode==='accelerated'&&!attempt(true))status[b.id]='acceleration starved';
 }
 const net=emptyStock();for(const r of RES)net[r]=stock[r]-initial[r];return {stock,net,status,claims,batches,inputs,outputs,missing};}
