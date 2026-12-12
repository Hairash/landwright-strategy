import {Resource} from '../config/balance.js';
import {State,Pos} from '../engine/state.js';
import {drawArt} from '../assets/art/index.js';
import {depositTiles} from './map-art.js';

export const terrainColors={grass:'#9b9873',forest:'#829B5E',farmland:'#c0ae65',mountain:'#92918e',water:'#748f92',desert:'#ac9980',swamp:'#54786b',unknown:'#10231f'};
export const shallowWater='#849b99';
export function seedHash(seed:string){let h=2166136261;for(const c of seed){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0}
/** Stateless world-coordinate choice: exactly four equiprobable art choices. */
export function grassVariant(seed:number,x:number,y:number){let h=seed^Math.imul(x+1,374761393)^Math.imul(y+1,668265263);h=Math.imul(h^(h>>>13),1274126177);return (h^(h>>>16))>>>0&3}
export function visibleTerrain(s:State,x:number,y:number){const n=s.config.size;if(x<0||y<0||x>=n||y>=n)return false;return s.terrain[y*n+x]!=='unknown'&&(!s.config.fog||s.observer===undefined||!!s.knowledge[s.observer].visible[y*n+x])}
/** Only *currently visible* land-water edges receive a shore treatment. */
export function shoreEdges(s:State,p:Pos){if(s.terrain[p.y*s.config.size+p.x]!=='water'||!visibleTerrain(s,p.x,p.y))return 0;return [[0,-1],[1,0],[0,1],[-1,0]].reduce((bits,[dx,dy],i)=>{const x=p.x+dx,y=p.y+dy;return bits|(visibleTerrain(s,x,y)&&s.terrain[y*s.config.size+x]!=='water'?1<<i:0)},0)}
export function snappedEdge(cell:number,offset:number,scale:number,dpr:number){return (Math.round((offset+cell*scale)*dpr)/dpr-offset)/scale}
export function terrainBase(s:State,p:Pos,resource?:Resource){const t=s.terrain[p.y*s.config.size+p.x];if(t==='unknown')return terrainColors.unknown;if(t==='water')return shoreEdges(s,p)?shallowWater:terrainColors.water;if(resource==='crystals'||resource==='gold')return terrainColors.mountain;if(resource==='oil')return '#a08e79';if(resource==='spices')return '#b1a081';if(resource==='herbs')return '#929571';return terrainColors[t]}
export function terrainArt(s:State,p:Pos,seed:number,resource?:Resource){const t=s.terrain[p.y*s.config.size+p.x];if(t==='unknown')return undefined;if(resource&&depositTiles[resource])return depositTiles[resource];if(t==='water')return undefined;return t==='grass'?'terrain/grassland-'+grassVariant(seed,p.x,p.y):'terrain/'+t}
export function drawWater(c:CanvasRenderingContext2D,s:State,p:Pos,bounds:[number,number,number,number]){
 const [x,y,w,h]=bounds;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 // One stationary wave field in world coordinates, shared by every water cell
 // including pearl beds. Never a repeated per-tile wave sprite.
 c.strokeStyle='#c2d0c02b';c.lineWidth=.016;
 for(let row=Math.floor(p.y/.30);row<Math.ceil((p.y+1)/.30);row++){
  const yy=row*.30+.12;c.beginPath();
  for(let i=0;i<=24;i++){const xx=p.x-.1+i*.05,wy=yy+Math.sin(xx*Math.PI*1.25+row*.7)*.035;if(i)c.lineTo(xx,wy);else c.moveTo(xx,wy)}c.stroke();
 }
 const edge=shoreEdges(s,p),strip=.04;c.fillStyle='#b1b29370';
 if(edge&1)c.fillRect(x,y,w,strip);if(edge&2)c.fillRect(x+w-strip,y,strip,h);if(edge&4)c.fillRect(x,y+h-strip,w,strip);if(edge&8)c.fillRect(x,y,strip,h);
 c.restore();
}
export function drawTerrain(c:CanvasRenderingContext2D,s:State,p:Pos,seed:number,bounds:[number,number,number,number],resource?:Resource){c.fillStyle=terrainBase(s,p,resource);c.fillRect(...bounds);if(s.terrain[p.y*s.config.size+p.x]==='water')drawWater(c,s,p,bounds);const art=terrainArt(s,p,seed,resource);if(art)drawArt(c,art,...bounds)}
