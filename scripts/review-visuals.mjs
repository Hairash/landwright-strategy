// Run the actual MapView on Skia Canvas. These are offscreen renderer captures,
// not Android/WebView screenshots. Same saved state/cameras for both builds.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Window} from 'happy-dom';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const root=path.resolve(process.argv[2]||'dist'),label=process.argv[3]||'after',out='artifacts/visual-review';
await fs.mkdir(out,{recursive:true});
const imp=p=>import(pathToFileURL(path.join(root,p)).href);
const {newGame,addBuilding,addUnit}=await imp('engine/state.js'),{MapView}=await imp('rendering/map.js'),{project,refreshVision}=await imp('engine/vision.js'),{assertState}=await imp('engine/rules.js');
const savePath=out+'/review-state.json';let s;
try{s=JSON.parse(await fs.readFile(savePath,'utf8'))}catch{
 s=newGame({size:12,seed:'visual-fixes-2026-12',fog:false,controllers:[false,false,false],victory:{military:true,economic:true,territorial:true}});
 s.terrain.fill('grass');s.units=[];s.buildings=[];s.landmarks=[];s.deposits=[];s.bridges=[];s.deployables=[];
 for(let y=0;y<12;y++)for(let x=8;x<12;x++)s.terrain[y*12+x]='water';
 for(const [x,y,t]of [[1,1,'mountain'],[2,1,'mountain'],[3,1,'mountain'],[2,2,'mountain'],[6,1,'forest'],[7,1,'swamp'],[4,2,'desert'],[8,4,'grass'],[9,4,'grass'],[9,5,'grass'],[7,7,'water'],[7,8,'water']])s.terrain[y*12+x]=t;
 for(const [resource,x,y]of [['crystals',1,2],['oil',2,2],['spices',3,2],['tungsten',4,2],['herbs',5,2],['pearls',8,2]])s.deposits.push({resource,pos:{x,y}});
 for(const [owner,y]of [[1,4],[2,5]])for(const [i,type]of ['hq','sawmill','fishery','shipyard'].entries()){const x=i+2;addBuilding(s,owner,type,{x,y},true);}
 for(const [i,type]of ['farm','weaver','masonry','toolmaker','refinery','luxury'].entries()){const b=addBuilding(s,1,type,{x:i+1,y:7},true);if(i===0||i===1)s.terrain[8*12+i+1]='farmland';if(i===1)b.enabled=false;if(i===2)b.ready=false;}
 s.landmarks=['granary','quarry','trading','grove','tower'].map((type,x)=>({type,pos:{x:x+1,y:9},owner:null}));
 addUnit(s,1,'fighter',{x:6,y:1});addUnit(s,2,'scout',{x:6,y:2});
 addBuilding(s,0,'hq',{x:0,y:11},true);s.terrain[2*12+1]='mountain';s.terrain[2*12+2]='grass';s.terrain[2*12+3]='grass';s.terrain[2*12+4]='mountain';s.terrain[2*12+5]='forest';for(const y of [3,6])for(const x of [4,5])s.terrain[y*12+x]='water';s.current=1;refreshVision(s);assertState(s);
 s.cameraViews={0:{x:6,y:6,scale:33.083333333333336}};
 await fs.writeFile(savePath,JSON.stringify(s,null,2)+'\n');
}
const win=new Window();globalThis.document=win.document;globalThis.window=win;globalThis.devicePixelRatio=2;globalThis.requestAnimationFrame=()=>1;globalThis.ResizeObserver=class{observe(){}disconnect(){}};
let pending=[];const loaded=new Map(),create=win.document.createElement.bind(win.document);
win.document.createElement=(tag,...args)=>{if(tag!=='img')return create(tag,...args);const img={dataset:{},complete:false,naturalWidth:0};Object.defineProperty(img,'src',{set(src){this.url=src;const data=src.startsWith('data:image/svg')?Buffer.from(decodeURIComponent(src.split(',').slice(1).join(','))):path.join(root,src);pending.push(loadImage(data).then(native=>{loaded.set(img,native);img.complete=true;img.naturalWidth=native.width}))},get(){return this.url}});return img};
const canvas=create('canvas'),native=createCanvas(864,1300),real=native.getContext('2d');
canvas.getBoundingClientRect=()=>({width:432,height:650,left:0,top:0});
canvas.getContext=()=>new Proxy(real,{get(o,k){if(k==='drawImage')return(img,...args)=>o.drawImage(loaded.get(img)||img,...args);const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}});
assertState(s);const view=new MapView(canvas,project(s,1),()=>{});view.width=432;view.height=650;real.setTransform(2,0,0,2,0,0);
const cameras={fit:{x:6,y:6,scale:(432-35)/12},close:{x:4,y:4.7,scale:72},terrain:{x:4.5,y:2.5,scale:60},coast:{x:8.5,y:5.5,scale:72},badges:{x:4,y:8,scale:64},fractional:{x:6.17,y:5.83,scale:37.35}};
const stability={};
for(const [name,camera]of Object.entries(cameras)){
 view.restoreCamera(camera);await Promise.all(pending);pending=[];view.draw();
 const first=native.toBuffer('image/png');view.draw();const repeat=first.equals(native.toBuffer('image/png'));view.zoom(1.13);view.ox+=13.37;view.oy-=9.19;view.draw();view.restoreCamera(camera);const roundTrip=first.equals(native.toBuffer('image/png'));if(!repeat||!roundTrip)throw Error('Unstable camera image '+name);stability[name]={repeat,zoomAndPanRestore:roundTrip};
 await fs.writeFile(`${out}/${label}-${name}.png`,first);
}
// Show explored/stale and unknown cells with the same remembered geography.
const fog=structuredClone(s);fog.config.fog=true;fog.current=1;fog.knowledge=fog.players.map(()=>({visible:Array(144).fill(false),cells:Array(144).fill(null),seenUnits:{},epoch:0}));
for(let y=0;y<12;y++)for(let x=0;x<10;x++){const i=y*12+x;fog.knowledge[1].visible[i]=x<7;fog.knowledge[1].cells[i]={terrain:s.terrain[i],bridge:false,deposit:s.deposits.find(d=>d.pos.x===x&&d.pos.y===y)?.resource};}
view.state=project(fog,1);view.restoreCamera(cameras.fit);await Promise.all(pending);view.draw();await fs.writeFile(`${out}/${label}-fog.png`,native.toBuffer('image/png'));
await fs.writeFile(`${out}/${label}-capture.json`,JSON.stringify({backend:'@napi-rs/canvas Skia; actual MapView, offscreen, no WebView',root,stateSHA256:createHash('sha256').update(await fs.readFile(savePath)).digest('hex'),viewport:{width:432,height:650,dpr:2},cameras,stability},null,2)+'\n');
// The game has no hills terrain or natural gold deposit. Audit these supplied
// assets in a clearly separate gallery, without inventing gameplay IDs in saves.
const {drawArt}=await imp('assets/art/index.js');real.setTransform(1,0,0,1,0,0);real.fillStyle='#283f35';real.fillRect(0,0,864,1300);
const gallery=[['terrain/hills','#9b9873'],['deposit-tiles/gold','#92918e']];
for(const [row,[key,bg]]of gallery.entries())for(const [col,size]of [192,96,48].entries()){const x=20+col*260,y=20+row*256;real.fillStyle=bg;real.fillRect(x,y,size,size);drawArt(view.ctx,key,x,y,size,size)}
await Promise.all(pending);for(const [row,[key]]of gallery.entries())for(const [col,size]of [192,96,48].entries())drawArt(view.ctx,key,20+col*260,20+row*256,size,size);
await fs.writeFile(`${out}/${label}-unused-art.png`,native.toBuffer('image/png'));
view.destroy();await win.happyDOM.abort();console.log('Captured',label,'from',root,'using',savePath);
