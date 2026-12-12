import {State} from '../engine/state.js';
export const PERSONALITIES=['aggressive','defender','industrial','trader','explorer'] as const;
export type Personality=typeof PERSONALITIES[number];
export const PROFILES={
 aggressive:{pressure:1.5,economy:.85,explore:.9,trade:.8,risk:.8,army:7},
 defender:{pressure:.75,economy:1,explore:.85,trade:1,risk:1.5,army:5},
 industrial:{pressure:.9,economy:1.5,explore:1,trade:.9,risk:1.15,army:5},
 trader:{pressure:.8,economy:1.1,explore:1.1,trade:1.8,risk:1.2,army:4},
 explorer:{pressure:.9,economy:1,explore:1.65,trade:1,risk:1,army:4}
};
export function personality(s:State):Personality {
 const configured=s.config.personalities?.[s.current];
 if(configured&&PERSONALITIES.includes(configured))return configured;
 return defaultPersonality(s.config.seed,s.current);
}
export function defaultPersonality(seed:string,owner:number):Personality {
 let hash=owner;for(const c of seed)hash=(hash*31+c.charCodeAt(0))>>>0;
 return PERSONALITIES[hash%PERSONALITIES.length];
}
export interface Goal {kind:'survive'|'territory'|'attack'|'monument'|'explore';target?:{x:number;y:number};since:number;progress:number;stalled:number;reason:string}
export interface BotMemory {goal:Goal;visits:Record<string,number>;round:number;previous?:string;reason?:string;rejectedSites?:Record<string,number>;unitTargets?:Record<number,string>}
