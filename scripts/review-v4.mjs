// Offscreen Skia capture of the actual v4 MapView. This is not a WebView screenshot.
import fs from 'node:fs/promises';import path from 'node:path';import {Window} from 'happy-dom';import {createCanvas,loadImage} from '@napi-rs/canvas';
import {newGame,addBuilding,addUnit} from '../dist/engine/state.js';import {assertState} from '../dist/engine/rules.js';import {project,refreshVision} from '../dist/engine/vision.js';import {MapView} from '../dist/rendering/map.js';import {SKILLS,RES} from '../dist/config/balance.js';
const root=path.resolve('dist'),out='artifacts/v4-review';await fs.mkdir(out,{recursive:true});
const s=newGame({size:16,seed:'v4-visual',mapType:'continental',fog:false,controllers:[false,false],victory:{military:true,economic:true,territorial:true}});s.terrain.fill('grass');s.units=[];s.buildings=[];s.landmarks=[];
addBuilding(s,0,'hq',{x:1,y:1},true);addBuilding(s,1,'hq',{x:14,y:14},true);
for(const [type,x,y]of [['builders',3,2],['training',5,2],['engineering',7,2],['fortification',9,2],['precision',11,2],['farm',3,5],['weaver',5,5],['oilWell',7,5],['herbGarden',9,5],['refinery',11,5],['fishery',3,8],['exchange',5,8],['harbor',7,8],['ballista',9,8],['hospital',11,8]])addBuilding(s,1,type,{x,y},true);
s.terrain[5*16+2]='farmland';s.terrain[5*16+4]='farmland';s.terrain[6*16+7]='desert';s.terrain[6*16+9]='swamp';for(const x of [2,3,7,8])s.terrain[9*16+x]='water';for(const [x,y]of [[0,0],[12,3],[13,3],[13,4],[15,3]])s.terrain[y*16+x]='mountain';
for(const [x,type]of ['granary','quarry','trading','grove','tower'].entries())s.landmarks.push({pos:{x:x*2+3,y:12},owner:null,type});
for(const [i,type]of ['worker','fighter','guardian','trapper','bombardier','apothecary','sentinel'].entries())addUnit(s,1,type,{x:i*2+1,y:10});
for(const [i,kind]of ['barricade','trap','bomb'].entries())s.deployables.push({id:s.nextId++,owner:1,kind,pos:{x:3+i*2,y:14},placed:0,due:1,armed:true});
s.players[1].capabilities=Object.keys(SKILLS);s.players[1].stock=Object.fromEntries(RES.map(r=>[r,50]));s.buildings.find(b=>b.type==='refinery').mode='accelerated';s.current=1;refreshVision(s);assertState(s);
const win=new Window();globalThis.document=win.document;globalThis.window=win;globalThis.devicePixelRatio=2;globalThis.requestAnimationFrame=()=>1;globalThis.ResizeObserver=class{observe(){}disconnect(){}};
let pending=[];const loaded=new Map(),create=win.document.createElement.bind(win.document);
win.document.createElement=(tag,...args)=>{if(tag!=='img')return create(tag,...args);const img={dataset:{},complete:false,naturalWidth:0};Object.defineProperty(img,'src',{set(src){this.url=src;const data=src.startsWith('data:image/svg')?Buffer.from(decodeURIComponent(src.split(',').slice(1).join(','))):path.join(root,src);pending.push(loadImage(data).then(native=>{loaded.set(img,native);img.complete=true;img.naturalWidth=native.width}))},get(){return this.url}});return img};
const canvas=create('canvas'),native=createCanvas(864,1300),real=native.getContext('2d');
canvas.getBoundingClientRect=()=>({width:432,height:650,left:0,top:0});
canvas.getContext=()=>new Proxy(real,{get(o,k){if(k==='drawImage')return(img,...args)=>o.drawImage(loaded.get(img)||img,...args);const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}});

const view=new MapView(canvas,project(s,1),()=>{});view.resize();
const cameras={overview:{x:8,y:8,scale:25},guilds:{x:7,y:3,scale:48},economy:{x:7,y:6.5,scale:48},hazards:{x:7,y:12.5,scale:48}};
for(const [name,camera]of Object.entries(cameras)){view.restoreCamera(camera);await Promise.all(pending);pending=[];view.draw();const first=native.toBuffer('image/png');view.draw();if(!first.equals(native.toBuffer('image/png')))throw Error('Unstable '+name);await fs.writeFile(out+'/'+name+'.png',first)}
await fs.writeFile(out+'/state.json',JSON.stringify(s,null,2));view.destroy();await win.happyDOM.abort();console.log('Captured four stable v4 board views:',out);
