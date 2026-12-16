import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Window} from 'happy-dom';
import {decodePNG} from '../scripts/png.mjs';
import {newGame,addBuilding} from '../dist/engine/state.js';
import {project,refreshVision} from '../dist/engine/vision.js';
import {MapView} from '../dist/rendering/map.js';
import {seedHash,grassVariant,shoreEdges,snappedEdge,terrainBase,terrainArt} from '../dist/rendering/terrain.js';
import {artGeometry,artMarkup} from '../dist/assets/art/index.js';
const registry=JSON.parse(await fs.readFile('assets/sprites/manifest.json','utf8')),byKey=new Map(registry.items.map(a=>[a.key,a]));
const requireIndex=JSON.stringify({...JSON.parse(await fs.readFile('art/current-collection/ART-INDEX.json','utf8')),...JSON.parse(await fs.readFile('art/building-tileset-v5/installed-index.json','utf8'))});
const hash=b=>createHash('sha256').update(b).digest('hex');
function fixture(){const s=newGame({size:12,seed:'visual-fairness',fog:false,controllers:[false,false,false],victory:{military:true,economic:true,territorial:true}});s.terrain.fill('grass');s.units=[];s.buildings=[];s.landmarks=[];s.deposits=[];s.bridges=[];s.deployables=[];return s}
function harness(state){const win=new Window(),drawn=[],fills=[];globalThis.document=win.document;globalThis.devicePixelRatio=2;globalThis.requestAnimationFrame=()=>1;globalThis.ResizeObserver=class{observe(){}disconnect(){}};const create=win.document.createElement.bind(win.document);win.document.createElement=(tag,...args)=>{const e=create(tag,...args);if(tag==='img'){Object.defineProperty(e,'complete',{value:true});Object.defineProperty(e,'naturalWidth',{value:256})}return e};const ctx=new Proxy({drawImage(img,x,y,w,h){drawn.push({key:img.dataset.artKey,x,y,w,h})},fillRect(...box){fills.push({color:this.fillStyle,box})}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)}),canvas=create('canvas');canvas.getContext=()=>ctx;const view=new MapView(canvas,state,()=>{});return {view,drawn,fills,async close(){view.destroy();await win.happyDOM.abort()}}}
test('all supplied overlay files are exact, padded and borderless; input hashes are retained',async()=>{
 const inputs=JSON.parse(await fs.readFile('art/visual-fixes/sources.json','utf8'));
 for(const a of inputs)assert.equal(hash(await fs.readFile('art/visual-fixes/'+a.path)),a.sha256,a.path);
 const tiles=JSON.parse(await fs.readFile('assets/sprites/map-tiles.json','utf8'));
 for(const a of tiles.items){assert.equal(hash(await fs.readFile(a.path)),a.sha256,a.key);if(a.composition!=='transparent-overlay')continue;const im=decodePNG(await fs.readFile(a.path));let opaque=0;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const alpha=im.pixels[(y*256+x)*4+3];if(!x||!y||x===255||y===255)assert.equal(alpha,0,a.key+' transparent perimeter');if(alpha>100)opaque++}assert.ok(opaque>1000);
 }
});
test('blue and rose tints affect only registered coverage; shipyard timber and black outlines stay baked',async()=>{
 for(const id of ['hq','fishery','harbor','sawmill','lumber','shipyard']){const a=byKey.get('buildings/'+id),base=decodePNG(await fs.readFile(a.paint.base)),mask=decodePNG(await fs.readFile(a.paint.mask));
  for(const owner of [1,2]){const colored=decodePNG(await fs.readFile(a.owners[owner]));let changes=0;
   for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,covered=mask.pixels[i+3];assert.equal(colored.pixels[i+3],base.pixels[i+3]);if(!covered)assert.ok(Buffer.from(colored.pixels.subarray(i,i+4)).equals(Buffer.from(base.pixels.subarray(i,i+4))),id+' outside tint');if(covered){changes++;assert.ok(base.pixels[i]>45,id+' preserves black outline');}}
   assert.ok(changes>500,id+' visible owner region');
  }
  assert.ok(artMarkup('buildings/'+id,1).includes(a.owners[1]));
 }
});
test('HQ and new Sawmill retain their collection registration and fit inside their cells',async()=>{
 const index=JSON.parse(requireIndex),h=artGeometry('buildings/hq'),s=artGeometry('buildings/sawmill');
 assert.deepEqual(h,index['buildings/hq'].render);assert.deepEqual(s,index['buildings/sawmill'].render);
 for(const [id,g]of [['hq',h],['sawmill',s]]){assert.ok(g.scale>0&&g.scale<=1);const image=decodePNG(await fs.readFile(byKey.get('buildings/'+id).paint.base));let top=256,bottom=0;for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(image.pixels[(y*256+x)*4+3]>100){top=Math.min(top,y);bottom=Math.max(bottom,y+1)}assert.ok(g.baseline+(top/256-g.sourceBaseline)*g.scale>=0);assert.ok(g.baseline+(bottom/256-g.sourceBaseline)*g.scale<=1)}
 assert.equal(h.baseline,s.baseline);
});
test('grass choices are world/seed stable, approximately one quarter plain, and do not read turns/camera',()=>{
 const seed=seedHash('visual-seed'),counts=[0,0,0,0];for(let y=0;y<32;y++)for(let x=0;x<32;x++){const v=grassVariant(seed,x,y);counts[v]++;assert.equal(v,grassVariant(seed,x,y))}
 for(const n of counts)assert.ok(n>200&&n<310,String(counts));assert.notEqual(seed,seedHash('another-seed'));
});
test('shore/shallow decisions do not disclose unknown or currently hidden neighbors',()=>{
 const s=fixture();s.config.fog=true;s.observer=0;s.terrain[13]='water';s.knowledge[0].visible.fill(false);s.knowledge[0].visible[13]=true;
 const p={x:1,y:1};assert.equal(shoreEdges(s,p),0);const before=terrainBase(s,p);s.terrain[14]='mountain';assert.equal(shoreEdges(s,p),0);assert.equal(terrainBase(s,p),before);
 s.knowledge[0].visible[14]=true;assert.equal(shoreEdges(s,p),2);assert.notEqual(terrainBase(s,p),before);
 s.terrain[14]='unknown';assert.equal(shoreEdges(s,p),0);
});
test('water retains its depth and ignores retired pearl overlays',()=>{
 const s=fixture();s.terrain.fill('water');const p={x:5,y:5};assert.equal(terrainBase(s,p,'pearls'),terrainBase(s,p));assert.equal(terrainArt(s,p,0),undefined);assert.equal(terrainArt(s,p,0,'pearls'),undefined);
});
test('shared snapped edges meet exactly at fractional pan/zoom and device pixel ratios',()=>{
 for(const scale of [2,6,33.0833333333,37.35,72,96])for(const offset of [-123.31,17.5,50.75])for(const dpr of [1,1.5,2])for(let x=0;x<32;x++){
  const left=snappedEdge(x,offset,scale,dpr),right=snappedEdge(x+1,offset,scale,dpr);assert.ok(right>left);const px=(right*scale+offset)*dpr;assert.ok(Math.abs(px-Math.round(px))<1e-8);
 }
});
test('renderer keeps production in inspectors, no resource or redundant landmark badges; status lanes avoid flag/HP',async()=>{
 const s=fixture();for(const [x,type]of ['hq','sawmill','fishery','weaver','refinery'].entries()){const b=addBuilding(s,1,type,{x,y:3},true);b.enabled=false;}s.landmarks=[{type:'granary',pos:{x:1,y:7},owner:1}];
 const before=JSON.stringify(s),h=harness(s);h.view.draw();const badges=h.drawn.filter(a=>a.key.startsWith('resources/'));assert.deepEqual(badges,[]);
 assert.equal(h.drawn.filter(a=>a.key==='landmarks/granary').length,1);assert.ok(!h.drawn.some(a=>a.key==='status/paused'&&a.x<1),'HQ has no processing mode');const processorStatus=h.drawn.find(a=>a.key==='status/paused'&&a.x>=1&&a.x<2);assert.ok(processorStatus.x+processorStatus.w<1.58,'status stays left of flag');assert.equal(JSON.stringify(s),before);await h.close();
});
test('full renderer hides live terrain/deposit changes behind identical explored memory',async()=>{
 const s=fixture();s.config.fog=true;addBuilding(s,0,'hq',{x:1,y:1},true);s.terrain[10]='water';refreshVision(s);const p=project(s,0),a=harness(p);a.view.draw();const first=JSON.stringify([a.drawn,a.fills]);await a.close();
 s.terrain[10]='mountain';s.deposits.push({resource:'gold',pos:{x:10,y:0}});refreshVision(s);const b=harness(project(s,0));b.view.draw();assert.equal(JSON.stringify([b.drawn,b.fills]),first);await b.close();
});
