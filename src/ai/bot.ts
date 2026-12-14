import {decide,DecisionOptions} from './planner.js';
import {project} from '../engine/vision.js';
import {B,U,BuildingType,UnitType,EXCHANGE,moveCost} from '../config/balance.js';
import {State,Pos,distance,same,adjacent,tile,occupied,key,buildingAt} from '../engine/state.js';
import {Command,execute,buildError,previewProduction,income,canPay,spawnTiles,approach,reachable} from '../engine/rules.js';
export function nextBotCommand(state:State,failed:Set<string>=new Set(),options:DecisionOptions={}):Command {
 const decision=decide(state,failed,options);
 decision.memory.reason=decision.reason;
 state.botMemory={...state.botMemory,[state.current]:decision.memory};
 return decision.command;
}
export function botTurn(initial:State,budget=30,onAction?:(state:State)=>void):{state:State;actions:number}{let state=initial,actions=0,attempts=0;const owner=state.current,failed=new Set<string>();while(state.winner===null&&state.current===owner&&actions<budget&&attempts<budget*3){attempts++;const command=nextBotCommand(state,failed),r=execute(state,command);if(!r.ok){failed.add(JSON.stringify(command));continue}state=r.state;onAction?.(state);if(command.type==='EndTurn')return {state,actions};actions++}if(state.winner===null&&state.current===owner){const r=execute(state,{type:'EndTurn'});if(r.ok){state=r.state;onAction?.(state)}}return {state,actions}}
