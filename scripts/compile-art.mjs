import fs from 'node:fs/promises';
const manifest=JSON.parse(await fs.readFile('assets/art/manifest.json','utf8'));
let sprites;try{sprites=JSON.parse(await fs.readFile('assets/sprites/manifest.json','utf8'))}catch(error){if(error.code!=='ENOENT')throw error}
const raster=new Map(sprites?.items.map(a=>[a.key,a])||[]),entries={};
for(const item of manifest.items){if(entries[item.key])throw Error('Duplicate art '+item.key);const sprite=raster.get(item.key);if(sprites&&!sprite)throw Error('Missing supplied sprite '+item.key);entries[item.key]={category:item.category,id:item.id,size:item.size,faction:sprite?!!sprite.faction:!!item.faction,svg:sprite?'':await fs.readFile(item.path,'utf8'),...(sprite?{sprite:{neutral:'./'+sprite.neutral,owners:sprite.owners.map(p=>'./'+p)}}:{})};}
if(sprites&&raster.size!==Object.keys(entries).length)throw Error('Sprite / game inventory mismatch');
await fs.mkdir('src/assets/art',{recursive:true});await fs.writeFile('src/assets/art/catalog.ts','// Generated catalog; source sprites and crop recipes are canonical.\nexport const catalog:Record<string,{svg:string;category:string;id:string;size:number;faction:boolean;sprite?:{neutral:string;owners:string[]}}>= JSON.parse('+JSON.stringify(JSON.stringify(entries))+');\n');
