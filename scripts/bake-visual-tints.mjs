// Bake the replacement runtime PNGs with alpha-preserving, registered mask math.
import fs from 'node:fs/promises';import {decodePNG,encodePNG} from './png.mjs';import {colorPaint} from './paint-regions.mjs';
const m=JSON.parse(await fs.readFile('assets/sprites/manifest.json','utf8')),colors=['#899C68','#f0bd58','#62b9e8','#e97b88','#b395ed'];
for(const a of m.items.filter(a=>a.recipe==='registered-visual-fix-mask')){const base=decodePNG(await fs.readFile(a.paint.base)),mask=decodePNG(await fs.readFile(a.paint.mask));for(const [i,p]of [a.neutral,...a.owners].entries())await fs.writeFile(p,encodePNG(colorPaint(base,mask,colors[i],a.paint.mode==='source-atop')))}
console.log('Baked replacement previews using shared colorPaint math.');
