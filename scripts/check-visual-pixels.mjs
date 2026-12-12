// Text-only pixel audit; does not open or transfer images to the terminal/chat.
import fs from 'node:fs/promises';import {createCanvas,loadImage} from '@napi-rs/canvas';
import {catalog} from '../dist/assets/art/catalog.js';
import {decodePNG} from './png.mjs';import {artMarkup,artGeometry} from '../dist/assets/art/index.js';
import {seedHash,grassVariant} from '../dist/rendering/terrain.js';
const m=JSON.parse(await fs.readFile('assets/sprites/manifest.json','utf8')),results=[];
for(const id of ['hq','fishery','harbor','sawmill','lumber','shipyard']){
 const a=m.items.find(a=>a.key==='buildings/'+id),mask=decodePNG(await fs.readFile(a.paint.mask)),base=decodePNG(await fs.readFile(a.paint.base)),variants=[];
 for(const owner of [1,2]){const svg=artMarkup(a.key,owner).replace('width="64" height="64"','width="256" height="256"'),img=await loadImage(catalog[a.key].dynamic?Buffer.from(svg):catalog[a.key].sprite.owners[owner]),canvas=createCanvas(256,256);canvas.getContext('2d').drawImage(img,0,0);variants.push(canvas.getContext('2d').getImageData(0,0,256,256).data)}
 let changes=0,uncoveredChanges=0,darkOutlineChanges=0,transparentChanges=0;let x0=256,y0=256,x1=-1,y1=-1;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;if([0,1,2].some(k=>variants[0][i+k]!==variants[1][i+k])){changes++;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);if(mask.pixels[i+3]===0)uncoveredChanges++;if(base.pixels[i+3]>200&&Math.max(...base.pixels.subarray(i,i+3))<45)darkOutlineChanges++;if(base.pixels[i+3]===0)transparentChanges++}}
 if(uncoveredChanges||darkOutlineChanges||transparentChanges)throw Error(id+' runtime tint leak: '+JSON.stringify({uncoveredChanges,darkOutlineChanges,transparentChanges}));
 results.push({id,colors:['#62b9e8','#e97b88'],changedPixels:changes,changedBounds:[x0,y0,x1+1,y1+1],uncoveredChanges,darkOutlineChanges,transparentChanges,geometry:artGeometry(a.key)});
}
const counts=[0,0,0,0];for(let y=0;y<32;y++)for(let x=0;x<32;x++)counts[grassVariant(seedHash('visual-fixes-2026-12'),x,y)]++;
const before=JSON.parse(await fs.readFile('artifacts/visual-review/before-capture.json','utf8')),after=JSON.parse(await fs.readFile('artifacts/visual-review/after-capture.json','utf8'));
if(before.stateSHA256!==after.stateSHA256||JSON.stringify(before.cameras)!==JSON.stringify(after.cameras))throw Error('Mismatched before/after state or camera');
const report={backend:'Skia Canvas, runtime-selected masked PNGs; not WebView',stateSHA256:before.stateSHA256,camerasMatch:true,grassCounts32:counts,tint:results};await fs.writeFile('docs/visual-pixel-checks.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
