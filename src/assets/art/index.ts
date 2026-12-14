import {catalog} from './catalog.js';
import {resolvePalette} from './palette.js';
function spriteURL(entry:{sprite?:{neutral:string;owners:string[]}},owner?:number){return entry.sprite?(owner===undefined?entry.sprite.neutral:entry.sprite.owners[owner]||entry.sprite.neutral):undefined}
const artAliases:Record<string,string>={'resources/explosives':'resources/munitions','buildings/builders':'buildings/luxury'};
const resolveKey=(key:string)=>artAliases[key]||key;
const resolved=new Map<string,string>(),images=new Map<string,HTMLImageElement>();
const listeners=new Set<()=>void>();let scheduled=false;
export function artMarkup(key:string,owner?:number){const entry=catalog[resolveKey(key)];if(!entry)throw Error('Missing artwork: '+key);const cacheKey=key+':'+(entry.faction?owner??'neutral':'neutral');let svg=resolved.get(cacheKey);if(!svg){const url=spriteURL(entry,owner);svg=entry.dynamic?resolvePalette(entry.svg,owner):url?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${entry.size} ${entry.size}" width="${entry.size}" height="${entry.size}"><image href="${url}" width="${entry.size}" height="${entry.size}"/></svg>`:resolvePalette(entry.svg,entry.faction?owner:undefined);resolved.set(cacheKey,svg)}return svg.trim()}
export function artIcon(key:string,owner?:number){return artMarkup(key,owner).replace('<svg ','<svg class="game-icon" aria-hidden="true" focusable="false" ')}
export function onArtReady(fn:()=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
export function drawArt(ctx:CanvasRenderingContext2D,key:string,x:number,y:number,width=1,height=width,owner?:number){const entry=catalog[resolveKey(key)];if(!entry)throw Error('Missing artwork: '+key);const id=key+':'+(entry.faction?owner??'neutral':'neutral');let img=images.get(id);if(!img){img=document.createElement('img');img.dataset.artKey=key;images.set(id,img);img.onload=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;for(const listener of listeners)listener()})}};img.src=(!entry.dynamic&&spriteURL(entry,owner))||'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(artMarkup(key,owner))}if(img.complete&&img.naturalWidth)ctx.drawImage(img,x,y,width,height)}
export function artExists(key:string){return !!catalog[resolveKey(key)]}

export function artBackground(key:string){return catalog[resolveKey(key)]?.background}

/** Full-source geometry: keeps baseline/scale stable when other sprites are repacked. */
export function artGeometry(key:string){return catalog[resolveKey(key)]?.render}
