import {catalog} from './catalog.js';
import {resolvePalette} from './palette.js';
const resolved=new Map<string,string>(),images=new Map<string,HTMLImageElement>();
const listeners=new Set<()=>void>();let scheduled=false;
export function artMarkup(key:string,owner?:number){const entry=catalog[key];if(!entry)throw Error('Missing artwork: '+key);const cacheKey=key+':'+(entry.faction?owner??'neutral':'neutral');let svg=resolved.get(cacheKey);if(!svg){svg=resolvePalette(entry.svg,entry.faction?owner:undefined);resolved.set(cacheKey,svg)}return svg.trim()}
export function artIcon(key:string,owner?:number){return artMarkup(key,owner).replace('<svg ','<svg class="game-icon" aria-hidden="true" focusable="false" ')}
export function onArtReady(fn:()=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
export function drawArt(ctx:CanvasRenderingContext2D,key:string,x:number,y:number,width=1,height=width,owner?:number){const entry=catalog[key];if(!entry)throw Error('Missing artwork: '+key);const id=key+':'+(entry.faction?owner??'neutral':'neutral');let img=images.get(id);if(!img){img=document.createElement('img');img.dataset.artKey=key;images.set(id,img);img.onload=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;for(const listener of listeners)listener()})}};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(artMarkup(key,owner))}if(img.complete&&img.naturalWidth)ctx.drawImage(img,x,y,width,height)}
export function artExists(key:string){return !!catalog[key]}
