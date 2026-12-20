import {State} from '../engine/state.js';
import {project} from '../engine/vision.js';
/** Postgame inspection reveals the live board without changing saved fog or undo history. */
export function boardView(s:State,observer:number):State{
 const botsOnly=s.players.every(p=>p.bot);
 if(s.winner===null&&!botsOnly)return project(s,observer);
 return {...s,undo:undefined,config:{...s.config,fog:false},projection:true,observer:botsOnly?s.current:observer};
}
