import fs from 'node:fs/promises';
const manifest=JSON.parse(await fs.readFile('assets/art/manifest.json','utf8'));
let sprites;try{sprites=JSON.parse(await fs.readFile('assets/sprites/manifest.json','utf8'))}catch(error){if(error.code!=='ENOENT')throw error}
const pngURI=async path=>'data:image/png;base64,'+(await fs.readFile(path)).toString('base64');
// sourcePNG/layers describe authoring provenance, not runtime dependencies.
// Ready-made partial packs use registered PNGs; never rebake an old atlas here.
if(sprites){const keys=new Set();for(const sprite of sprites.items){
 if(keys.has(sprite.key))throw Error('Duplicate sprite '+sprite.key);keys.add(sprite.key);
 if(sprite.faction&&sprite.owners.length!==4)throw Error('Owner coverage '+sprite.key);
 for(const path of [sprite.neutral,...sprite.owners,...(sprite.paint?[sprite.paint.base,sprite.paint.mask]:[])]){
  if(!path.startsWith('assets/')||path.split('/').includes('..'))throw Error('Invalid runtime sprite path '+path);
  const png=await fs.readFile(path);
  if(png.toString('ascii',1,4)!=='PNG'||png.readUInt32BE(16)!==sprites.tileSize||png.readUInt32BE(20)!==sprites.tileSize)throw Error('Sprite dimensions '+path);
 }
 const g=sprite.render;if(g&&(![g.scale,g.baseline,g.sourceBaseline].every(Number.isFinite)||g.scale<=0))throw Error('Sprite registration '+sprite.key);
}for(const key of Object.keys(sprites.tierByKey||{}))if(!keys.has(key))throw Error('Unknown sprite tier '+key);}
async function paintedSVG(sprite,size){const id='paint-'+sprite.key.replaceAll('/','-');

return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" data-art-source="${sprite.paint.base}"><defs><filter id="${id}-__OWNER__" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="__FACTION_R__ 0 0 0 0 0 __FACTION_G__ 0 0 0 0 0 __FACTION_B__ 0 0 0 0 0 1 0"/></filter></defs><image href="${await pngURI(sprite.paint.base)}" width="${size}" height="${size}"/><image href="${await pngURI(sprite.paint.mask)}" width="${size}" height="${size}" filter="url(#${id}-__OWNER__)"/></svg>`}
const raster=new Map(sprites?.items.map(a=>[a.key,a])||[]),entries={};
for(const item of manifest.items){if(entries[item.key])throw Error('Duplicate art '+item.key);const sprite=raster.get(item.key);if(sprites&&!sprite)throw Error('Missing supplied sprite '+item.key);entries[item.key]={category:item.category,id:item.id,size:item.size,faction:sprite?!!sprite.faction:!!item.faction,svg:sprite?.paint&&sprite.paint.mode!=='source-atop'?await paintedSVG(sprite,item.size):sprite?'':await fs.readFile(item.path,'utf8'),dynamic:!!sprite?.paint&&sprite.paint.mode!=='source-atop',...(sprite?.render?{render:sprite.render}:{}),...(sprite?{sprite:{neutral:'./'+sprite.neutral,owners:sprite.owners.map(p=>'./'+p)}}:{})};}
if(sprites&&raster.size!==Object.keys(entries).length)throw Error('Sprite / game inventory mismatch');
const tilePack=JSON.parse(await fs.readFile('assets/sprites/map-tiles.json','utf8'));
for(const tile of tilePack.items){if(!tile.key.startsWith('terrain/')&&!tile.key.startsWith('deposit-tiles/'))throw Error('Invalid map tile '+tile.key);entries[tile.key]={category:tile.key.split('/')[0],id:tile.key.split('/')[1],size:tile.size,faction:false,svg:'',dynamic:false,background:tile.background,sprite:{neutral:'./'+tile.path,owners:[]}};}
await fs.mkdir('src/assets/art',{recursive:true});await fs.writeFile('src/assets/art/catalog.ts','// Generated catalog; source sprites and crop recipes are canonical.\nexport const catalog:Record<string,{svg:string;category:string;id:string;size:number;faction:boolean;dynamic?:boolean;background?:string;render?:{scale:number;baseline:number;sourceBaseline:number};sprite?:{neutral:string;owners:string[]}}>= JSON.parse('+JSON.stringify(JSON.stringify(entries))+');\n');
// Graph-only artwork is intentionally separate from gameplay catalog IDs.
const unlockMap=JSON.parse(await fs.readFile('assets/sprites/unlock-ui/map.json','utf8'));
for(const group of Object.values(unlockMap))for(const path of Object.values(group))await fs.access(path);
await fs.writeFile('src/assets/art/unlock-icons.ts','// Generated from assets/sprites/unlock-ui/map.json.\nexport const unlockIcons:Record<string,Record<string,string>> = '+JSON.stringify(unlockMap)+';\n');
