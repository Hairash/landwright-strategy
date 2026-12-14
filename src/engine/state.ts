import type {Personality,BotMemory} from '../ai/personality.js';
import {generateMap} from './world.js';
import {refreshVision} from './vision.js';
import {B,U,Stock,Terrain,BuildingType,UnitType,emptyStock,Capability,License,LandmarkType,MapType,Resource,Direction,ProductionMode} from '../config/balance.js';
export interface Pos{x:number;y:number}
export interface Player{id:number;name:string;bot:boolean;alive:boolean;stock:Stock;economic:number;territorial:number;capabilities:Capability[];licenses:License[]}
export interface Deployable{id:number;owner:number;kind:'barricade'|'trap'|'bomb';pos:Pos;placed:number;due:number;armed:boolean;remembered?:boolean;worker?:number}
export interface Effect{kind:string;tiles:Pos[];damage?:number;recipient?:number;units:Unit[];buildings:Building[];seen:Record<number,Pos[]>}
export interface Unit{ id:number;owner:number;type:UnitType;hp:number;pos:Pos|null;carrier:number|null;move:number;attacked:boolean;immobilizedUntil?:number;disabledUntil?:number;immuneUntil?:number;reaction?:boolean;facing?:Direction;work?:{terrain:Terrain;remaining:number;target?:Pos;barricade?:number;project?:string};passengers:number[] }
export interface Building{id:number;owner:number;type:BuildingType;hp:number;pos:Pos;ready:boolean;enabled:boolean;mode?:ProductionMode;remembered?:boolean;trade:number;recruited:boolean;reaction?:boolean;healed?:boolean;pending?:{type:UnitType;pos:Pos;blocked:boolean;paidCost?:Partial<Stock>}}
export interface Config{personalities?:Personality[];size:number;seed:string;fog?:boolean;mapType?:MapType;legacy?:boolean;controllers:boolean[];victory:{military:boolean;economic:boolean;territorial:boolean}}
export interface CellMemory{deposit?:Resource;deployable?:Deployable;terrain:Terrain;bridge:boolean;building?:Building;landmark?:{pos:Pos;owner:number|null;type?:LandmarkType}}
export interface Knowledge{visible:boolean[];cells:(CellMemory|null)[];seenUnits:Record<number,string>;knownCaps?:Record<number,Capability[]>;epoch:number;secretEpoch?:number;detected?:number[]}
export interface CameraView{x:number;y:number;scale:number}
export interface State{botMemory?:Record<number,BotMemory>;cameraViews?:Record<number,CameraView>;version:1|2|3|4;research?:{id:number;owner:number;facility:number;skill:Capability;start:number;due:number}[];migrationNotice?:string;deposits?:{pos:Pos;resource:Resource}[];deployables?:Deployable[];turns?:number[];effects?:Effect[];config:Config;terrain:Terrain[];players:Player[];units:Unit[];buildings:Building[];landmarks:{pos:Pos;owner:number|null;type?:LandmarkType;capture?:{unit:number;owner:number}}[];current:number;round:number;roundDone:number[];roundQualified:{economic:number[];territorial:number[]};nextId:number;winner:number|null;reason:string;log:string[];revision:number;bridges:string[];knowledge:Knowledge[];territorialThreshold:number;undo?:{owner:number;before:State};undoReason?:string;lastAction?:{type:string;owner:number;tiles:Pos[];path?:Pos[]};projection?:boolean;observer?:number;metrics?:Record<string,number>}
export const same=(a:Pos,b:Pos)=>a.x===b.x&&a.y===b.y;
export const distance=(a:Pos,b:Pos)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export const key=(p:Pos)=>`${p.x},${p.y}`;
export const inside=(s:State,p:Pos)=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<s.config.size&&p.y<s.config.size;
export const tile=(s:State,p:Pos)=>s.terrain[p.y*s.config.size+p.x];
export const adjacent=(s:State,p:Pos)=>[{x:p.x-1,y:p.y},{x:p.x+1,y:p.y},{x:p.x,y:p.y-1},{x:p.x,y:p.y+1}].filter(p=>inside(s,p));
export const buildingAt=(s:State,p:Pos)=>s.buildings.find(b=>same(b.pos,p));
export const unitAt=(s:State,p:Pos)=>s.units.find(u=>u.pos&&same(u.pos,p));
export const occupied=(s:State,p:Pos)=>!!buildingAt(s,p)||!!unitAt(s,p);
export const notify=(s:State,message:string)=>{s.log.push(message);s.log=s.log.slice(-40)};
export function addUnit(s:State,owner:number,type:UnitType,pos:Pos):Unit{const u:Unit={id:s.nextId++,owner,type,hp:U[type].hp,pos:{...pos},carrier:null,move:U[type].move,attacked:false,reaction:true,passengers:[]};s.units.push(u);return u}
export function addBuilding(s:State,owner:number,type:BuildingType,pos:Pos,ready=false):Building{const b:Building={id:s.nextId++,owner,type,hp:B[type].hp,pos:{...pos},ready,enabled:true,trade:0,recruited:false,reaction:ready,healed:false};s.buildings.push(b);return b}
export function random(seed:string){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
export function newGame(config:Config):State{const clean={...config};delete clean.legacy;const s=generateMap(clean);s.version=4;s.research=[];delete s.deposits;s.deployables??=[];s.turns??=s.players.map((_,i)=>i===0?1:0);refreshVision(s);return s}
