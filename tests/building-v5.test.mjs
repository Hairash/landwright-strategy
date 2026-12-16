import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import {Window} from 'happy-dom';
import {B,U,RES} from '../dist/config/balance.js';import {catalog} from '../dist/assets/art/catalog.js';import {artMarkup,artExists,artGeometry} from '../dist/assets/art/index.js';import {graphIcon} from '../dist/ui/icons.js';import {newGame,addBuilding,addUnit} from '../dist/engine/state.js';import {MapView} from '../dist/rendering/map.js';import {unlockGraph} from '../dist/ui/economy-model.js';
const read=async p=>JSON.parse(await fs.readFile(p,'utf8')),prefix='art/building-tileset-v5/';
const source=await read(prefix+'BUILDING-MANIFEST.json'),unitSource=await read(prefix+'UNIT-MANIFEST.json'),installed=await read(prefix+'installed-index.json'),registry=await read('assets/sprites/manifest.json');
const retired=['crystalMine','tungstenMine','spiceGarden','pearlCollector','jeweler','luxury','alloyForge'];
const paths=a=>[a.neutral,...a.owners,...(a.paint?[a.paint.base,a.paint.mask]:[])];
test('v5 exact subset preserves supplied pixels and registration without reviving retired types',async()=>{
 const active=new Set(Object.keys(B));assert.equal(active.size,39);assert.equal(Object.keys(U).length,12);assert.equal(RES.length,13);
 const retained=source.items.filter(a=>active.has(a.key.split('/')[1])||/\-\d+$/.test(a.key));assert.equal(retained.length,83);
 const originals=await read(prefix+'source-sha256.json');assert.equal(Object.keys(originals).length,660);
 for(const a of [...retained,...unitSource.items]){assert.deepEqual(installed[a.key],a,a.key+' exact manifest metadata');for(const path of paths(a))assert.equal(createHash('sha256').update(await fs.readFile(path)).digest('hex'),originals[path],path+' exact supplied PNG');assert.equal(catalog[a.key].dynamic,false,a.key+' ready-made owner PNG');assert.deepEqual(artGeometry(a.key),a.render,a.key+' exact geometry');}
 assert.equal(Object.keys(installed).filter(k=>k.startsWith('buildings/')).length,84);assert.equal(Object.keys(registry.tierByKey).length,84);
 assert.equal(new Set(registry.items.map(a=>a.key)).size,registry.items.length);
 for(const id of retired)assert.ok(!active.has(id));assert.equal(B.refinery.name,'Explosives Factory');assert.equal(B.apothecaryGuild.name,'Herbalists’ Guild');
 for(const id of Object.keys(B))for(const owner of [undefined,0,1,2,3]){const a=installed['buildings/'+id];assert.ok(a,id);assert.ok(artMarkup(a.key,owner).includes(owner===undefined?a.neutral:a.owners[owner]));}for(const id of Object.keys(B))assert.ok(graphIcon('b:'+id).includes(installed['buildings/'+id].neutral),id+' menu/Unlock Map shares live sprite');
 const g=unlockGraph(newGame({size:12,seed:'v5-menus',fog:false,controllers:[false,false],victory:{military:true,economic:true,territorial:true}}),0);for(const n of g.nodes)if(n.id.startsWith('b:'))assert.ok(active.has(n.id.slice(2)),n.id);
});
test('all unrelated runtime images remain byte-identical, and new guild is distinct with a roof-only mask',async()=>{
 for(const [path,hash]of Object.entries(await read(prefix+'unchanged-sha256.json')))assert.equal(createHash('sha256').update(await fs.readFile(path)).digest('hex'),hash,path);
 const guild=installed['buildings/builders'];assert.equal(guild.paint.region,'inset roof panel only; no flag');assert.notEqual(guild.neutral,'assets/sprites/buildings/luxury-neutral.png');
 const image=await fs.readFile(guild.neutral);for(const id of ['luxury','engineering','toolmaker','workshop','fortification'])assert.ok(!image.equals(await fs.readFile('assets/sprites/buildings/'+id+'-neutral.png')),id+' distinct');
 for(const id of Object.keys(U))for(const owner of [undefined,0,1,2,3])assert.ok(artMarkup('units/'+id,owner));for(const id of RES)assert.ok(artExists('resources/'+id));for(const id of ['grass','forest','farmland','mountain','water','desert','swamp'])assert.ok(artExists('terrain/'+id));
});
test('actual renderer uses all 48 mixed-family wall masks full-cell and all Sentinel facings upright',async()=>{
 const win=new Window(),drawn=[];globalThis.document=win.document;globalThis.devicePixelRatio=1;globalThis.requestAnimationFrame=()=>1;globalThis.ResizeObserver=class{observe(){}disconnect(){}};
 const create=win.document.createElement.bind(win.document);win.document.createElement=(tag,...args)=>{const e=create(tag,...args);if(tag==='img'){Object.defineProperty(e,'complete',{value:true});Object.defineProperty(e,'naturalWidth',{value:256})}return e};
 const ctx=new Proxy({drawImage(img,x,y,w,h){drawn.push({key:img.dataset.artKey,x,y,w,h})}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)}),canvas=create('canvas');canvas.getContext=()=>ctx;
 const s=newGame({size:32,seed:'v5-connections',fog:false,controllers:[false,false],victory:{military:true,economic:true,territorial:true}});s.terrain.fill('grass');s.units=[];s.landmarks=[];s.buildings=[];
 const families=['wall','stonewall','reinforcedWall'],view=new MapView(canvas,s,()=>{});
 try{for(const [f,family]of families.entries()){s.buildings=[];drawn.length=0;for(let bits=0;bits<16;bits++){const pos={x:2+(bits%4)*7,y:2+Math.floor(bits/4)*7};addBuilding(s,1,family,pos,true);for(const [i,[dx,dy]]of [[0,-1],[1,0],[0,1],[-1,0]].entries())if(bits&(1<<i))addBuilding(s,1,families[(f+i+1)%3],{x:pos.x+dx,y:pos.y+dy},true);}
 const before=JSON.stringify(s);view.draw();assert.equal(JSON.stringify(s),before);for(let bits=0;bits<16;bits++){const x=2+(bits%4)*7,y=2+Math.floor(bits/4)*7,key='buildings/'+family+(bits?'-'+bits:'');assert.ok(drawn.some(a=>a.key===key&&a.x===x&&a.y===y&&a.w===1&&a.h===1),key+' N1 E2 S4 W8 / no second scale');}}
 s.buildings=[];s.units=[];drawn.length=0;for(const [i,facing]of [undefined,'north','east','south','west'].entries()){const u=addUnit(s,1,'sentinel',{x:i+1,y:1});u.facing=facing;}addUnit(s,1,'transport',{x:7,y:1});view.draw();for(const key of ['units/sentinel','units/transport',...['north','east','south','west'].map(d=>'units/sentinel-'+d)])assert.ok(drawn.some(a=>a.key===key&&a.w===1&&a.h===1),key);
 }finally{view.destroy();await win.happyDOM.abort()}
});
