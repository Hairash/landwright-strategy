// The only new v4 building missing from the v5 pack. Native, editable vector
// artwork matching the modest timber guild silhouettes; only roof is paintable.
import fs from 'node:fs/promises';import {createHash} from 'node:crypto';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {decodePNG,encodePNG} from './png.mjs';import {colorPaint} from './paint-regions.mjs';
const roof='<path d="M9 24 20 12H44L55 24Z"';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" data-surface="transparent"><g stroke="#293329" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
<path d="M13 25H51V54H13Z" fill="#B98448"/>
<path d="M18 29H46V50H18Z" fill="#E4BD73"/>
${roof} fill="__FACTION_BASE__"/>
<path d="M14 25V53M50 25V53M20 30 14 36M44 30 50 36" fill="none"/>
<path d="M10 52H54V57H10Z" fill="#B98448"/>
<path d="M20 43 23 40 42 46 39 49Z" fill="#B98448"/>
<path d="M20 48 23 45 42 51 39 54Z" fill="#E4BD73"/>
<path d="M28 42 38 29" fill="none" stroke-width="5"/>
<path d="M29 27 33 23 44 31 40 36Z" fill="#B98448"/>
</g></svg>\n`;
await fs.writeFile('assets/art/buildings/builders.svg',svg);
async function render(text){const c=createCanvas(256,256);c.getContext('2d').drawImage(await loadImage(Buffer.from(text)),0,0,256,256);return decodePNG(c.toBuffer('image/png'))}
const base=await render(svg.replace('__FACTION_BASE__','#EBEBEB'));
// Inset roof interior: no roof outline, timber or shadow enters coverage.
const mask=await render(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M11.5 23 20.5 13H43.5L52.5 23Z" fill="#EBEBEB"/></svg>`);
const prefix='assets/sprites/buildings/builders';
const item={key:'buildings/builders',faction:true,surface:'transparent',neutral:prefix+'-neutral.png',owners:[0,1,2,3].map(i=>prefix+'-'+i+'.png'),paint:{base:prefix+'-base.png',mask:prefix+'-mask.png',mode:'source-atop',region:'inset roof panel only; no flag',registration:'256px base and explicit roof coverage'},render:{scale:1,baseline:.5,sourceBaseline:.5},recipe:'native-builders-guild',note:'Distinct hammer-and-planks timber guild; no luxury cloth or chest.',sourcePNG:'assets/art/buildings/builders.svg',layers:[{sheet:'buildings',index:35,box:[.15625,.1875,.6875,.703125],provenance:'Timber workshop style reference only; editable builders.svg is canonical.'}]};
await fs.writeFile(item.paint.base,encodePNG(base));await fs.writeFile(item.paint.mask,encodePNG(mask));
for(const [i,color] of ['#899C68','#f0bd58','#62b9e8','#e97b88','#b395ed'].entries())await fs.writeFile(i===0?item.neutral:item.owners[i-1],encodePNG(colorPaint(base,mask,color,true)));
const manifest=JSON.parse(await fs.readFile('assets/art/manifest.json','utf8'));
manifest.items=manifest.items.filter(a=>a.key!==item.key);manifest.items.push({key:item.key,category:'buildings',id:'builders',path:'assets/art/buildings/builders.svg',size:64,faction:true,description:item.note,variantOf:null});
await fs.writeFile('assets/art/manifest.json',JSON.stringify(manifest,null,2)+'\n');
const registry=JSON.parse(await fs.readFile('assets/sprites/manifest.json','utf8'));registry.items=registry.items.filter(a=>a.key!==item.key);registry.items.push(item);registry.tierByKey[item.key]='compact-native-guild';
await fs.writeFile('assets/sprites/manifest.json',JSON.stringify(registry,null,2)+'\n');
const indexPath='art/building-tileset-v5/installed-index.json',index=JSON.parse(await fs.readFile(indexPath,'utf8'));index[item.key]=item;await fs.writeFile(indexPath,JSON.stringify(index,null,2)+'\n');
const hashPath='art/building-tileset-v5/installed-sha256.json',hashes=JSON.parse(await fs.readFile(hashPath,'utf8'));
for(const path of [item.neutral,...item.owners,item.paint.base,item.paint.mask,'assets/sprites/manifest.json','assets/art/manifest.json','assets/art/buildings/builders.svg'])hashes[path]=createHash('sha256').update(await fs.readFile(path)).digest('hex');
await fs.writeFile(hashPath,JSON.stringify(hashes,null,2)+'\n');console.log('Created distinct Builders’ Guild from editable SVG, registered roof mask and five variants');
