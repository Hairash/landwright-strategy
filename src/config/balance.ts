export type Resource='wood'|'food'|'ore'|'planks'|'bricks'|'metal'|'textile'|'tools'|'equipment'|'gold'|'crystals'|'oil'|'spices'|'tungsten'|'herbs'|'pearls'|'instruments'|'munitions'|'luxuries'|'alloy'|'medicine'|'jewelry';
export type Stock=Record<Resource,number>;
export type Terrain='grass'|'forest'|'farmland'|'mountain'|'water'|'desert'|'swamp'|'unknown';
export type BuildingType='hq'|'lumber'|'farm'|'mine'|'fishery'|'weaver'|'sawmill'|'watermill'|'masonry'|'smelter'|'toolmaker'|'armory'|'agriculture'|'engineering'|'training'|'explorers'|'merchants'|'market'|'barracks'|'workshop'|'watchtower'|'wall'|'stonewall'|'fort'|'shipyard'|'lighthouse'|'monument'|'crystalMine'|'oilWell'|'spiceGarden'|'tungstenMine'|'herbGarden'|'pearlCollector'|'precision'|'refinery'|'luxury'|'alloyForge'|'apothecaryGuild'|'jeweler'|'fortification'|'exchange'|'harbor'|'reinforcedWall'|'ballista'|'hospital';
export type UnitType='worker'|'fighter'|'siege'|'transport'|'scout'|'transportShip'|'warship'|'guardian'|'trapper'|'bombardier'|'apothecary'|'sentinel';
export type Capability='walls'|'agriculture'|'engineering'|'training'|'explorers'|'merchants'|'naval'|'alloy'|'fortification'|'precision'|'demolition'|'medicine'|'luxury'|'jewelry';
export type License='timber'|'masonry'|'metal'|'textile'|'industrial'|'military'|'strategic'|'specialized';
export const RES:Resource[]=['wood','food','ore','planks','bricks','metal','textile','tools','equipment','gold','crystals','oil','spices','tungsten','herbs','pearls','instruments','munitions','luxuries','alloy','medicine','jewelry'];
export const emptyStock=():Stock=>Object.fromEntries(RES.map(r=>[r,0])) as Stock;
export interface BuildingDef{name:string;hp:number;cost:Partial<Stock>;recruits?:UnitType[];terrain?:Terrain;deposit?:Resource;goldIncome?:number;resource?:Resource;rate?:number;recipe?:{input:Partial<Stock>;output:Partial<Stock>;stage:number};coastal?:boolean;grants?:Capability;requires?:Capability;group:'basic'|'industry'|'infrastructure'|'military'|'maritime'|'commerce'}
export const B:Record<BuildingType,BuildingDef>={
 hq:{name:'Headquarters',hp:16,cost:{},recruits:['worker','scout'],group:'basic'},
 lumber:{name:'Lumber mill',hp:4,cost:{wood:6},terrain:'forest',resource:'wood',rate:2,group:'basic'},
 farm:{name:'Farm',hp:4,cost:{wood:6},terrain:'farmland',resource:'food',rate:1,group:'basic'},
 mine:{name:'Mine',hp:4,cost:{wood:8},terrain:'mountain',resource:'ore',rate:2,group:'basic'},
 fishery:{name:'Fishery',hp:4,cost:{wood:6},terrain:'water',resource:'food',rate:1,coastal:true,group:'basic'},
 weaver:{name:'Weaver',hp:4,cost:{wood:8,ore:2},terrain:'farmland',resource:'textile',rate:1,group:'industry'},
 sawmill:{name:'Sawmill',hp:5,cost:{wood:8,ore:2},recipe:{input:{wood:3},output:{planks:2},stage:0},group:'industry'},
 watermill:{name:'Watermill',hp:5,cost:{wood:10,ore:3},recipe:{input:{wood:2},output:{planks:2},stage:0},coastal:true,group:'industry'},
 masonry:{name:'Masonry',hp:5,cost:{wood:8},recipe:{input:{ore:3},output:{bricks:2},stage:0},group:'industry'},
 smelter:{name:'Smelter',hp:5,cost:{wood:10},recipe:{input:{ore:2},output:{metal:1},stage:0},group:'industry'},
 toolmaker:{name:'Toolmaker',hp:5,cost:{wood:8,planks:4},recipe:{input:{metal:1,wood:2},output:{tools:1},stage:1},group:'industry'},
 armory:{name:'Armory',hp:5,cost:{wood:8,bricks:4},recipe:{input:{metal:1,textile:1},output:{equipment:1},stage:1},group:'industry'},
 agriculture:{name:'Agricultural Center',hp:5,cost:{wood:8,ore:2},grants:'agriculture',group:'infrastructure'},
 engineering:{name:'Engineering Guild',hp:6,cost:{planks:6,bricks:6,tools:3},grants:'engineering',group:'infrastructure'},
 training:{name:'Training Grounds',hp:6,cost:{wood:10,food:6,metal:2},grants:'training',group:'infrastructure'},
 explorers:{name:"Explorers’ Guild",hp:5,cost:{wood:8,textile:4,tools:2},grants:'explorers',group:'infrastructure'},
 merchants:{name:"Merchants’ Guild",hp:5,cost:{planks:6,bricks:4,gold:6},grants:'merchants',group:'infrastructure'},
 market:{name:'Market',hp:5,cost:{wood:10,ore:2},group:'commerce'},
 barracks:{name:'Barracks',hp:6,cost:{wood:10},recruits:['fighter','guardian'],grants:'walls',group:'military'},
 workshop:{name:'Workshop',hp:6,cost:{wood:12,ore:5},recruits:['siege','transport','trapper','bombardier'],group:'military'},
 watchtower:{name:'Watchtower',hp:5,cost:{wood:6,ore:2},group:'military'},
 wall:{name:'Basic wall',hp:6,cost:{wood:3,ore:1},requires:'walls',group:'military'},
 stonewall:{name:'Stone wall',hp:12,cost:{bricks:2,ore:1},requires:'engineering',group:'military'},
 fort:{name:'Fort',hp:16,cost:{bricks:6,metal:2,equipment:2},requires:'engineering',recruits:['fighter','guardian'],group:'military'},
 shipyard:{name:'Shipyard',hp:6,cost:{planks:8,metal:3,textile:3},coastal:true,recruits:['transportShip','warship'],grants:'naval',group:'maritime'},
 lighthouse:{name:'Lighthouse',hp:5,cost:{planks:4,bricks:3},coastal:true,requires:'naval',group:'maritime'},
 monument:{name:'Great Monument',hp:16,cost:{planks:25,bricks:30,metal:20,textile:15,tools:15,equipment:10,instruments:8,munitions:8,luxuries:10,alloy:8,medicine:8,jewelry:8,gold:50},group:'commerce'},
 crystalMine:{name:'Crystal Mine',hp:4,cost:{wood:8,ore:3},deposit:'crystals',resource:'crystals',rate:1,group:'industry'},
 oilWell:{name:'Oil Well',hp:4,cost:{wood:8,ore:2},deposit:'oil',resource:'oil',rate:1,group:'industry'},
 spiceGarden:{name:'Spice Garden',hp:4,cost:{wood:6,food:2},deposit:'spices',resource:'spices',rate:1,group:'industry'},
 tungstenMine:{name:'Tungsten Mine',hp:4,cost:{wood:8,ore:4},deposit:'tungsten',resource:'tungsten',rate:1,group:'industry'},
 herbGarden:{name:'Herb Garden',hp:4,cost:{wood:6,food:2},deposit:'herbs',resource:'herbs',rate:1,group:'industry'},
 pearlCollector:{name:'Pearl Collector',hp:4,cost:{wood:8,ore:2},deposit:'pearls',resource:'pearls',rate:1,coastal:true,group:'maritime'},
 precision:{name:'Precision Workshop',hp:6,cost:{wood:8,tools:3,crystals:2},recipe:{input:{crystals:1,metal:1},output:{instruments:1},stage:2},grants:'precision',recruits:['sentinel'],group:'industry'},
 refinery:{name:'Oil Refinery',hp:5,cost:{wood:8,metal:3,oil:2},recipe:{input:{oil:1,ore:2},output:{munitions:1},stage:2},grants:'demolition',group:'industry'},
 luxury:{name:'Luxury Workshop',hp:5,cost:{wood:8,planks:3,spices:2},recipe:{input:{spices:1,textile:1},output:{luxuries:1},stage:2},grants:'luxury',group:'industry'},
 alloyForge:{name:'Alloy Forge',hp:6,cost:{wood:8,metal:3,tungsten:2},recipe:{input:{tungsten:1,metal:1},output:{alloy:1},stage:2},grants:'alloy',group:'industry'},
 apothecaryGuild:{name:'Apothecary Guild',hp:5,cost:{wood:8,textile:3,herbs:2},recipe:{input:{herbs:1,food:2},output:{medicine:1},stage:2},grants:'medicine',recruits:['apothecary'],group:'industry'},
 jeweler:{name:'Jeweler',hp:5,cost:{wood:6,tools:2,pearls:2},recipe:{input:{pearls:1,gold:1},output:{jewelry:1},stage:2},grants:'jewelry',group:'industry'},
 fortification:{name:'Fortification Guild',hp:6,cost:{wood:8,bricks:4,alloy:2},requires:'alloy',grants:'fortification',group:'infrastructure'},
 exchange:{name:'Commercial Exchange',hp:6,cost:{planks:8,luxuries:4,gold:6},requires:'luxury',goldIncome:1,group:'commerce'},
 harbor:{name:'Commercial Harbor',hp:6,cost:{planks:8,jewelry:3,pearls:3},requires:'jewelry',coastal:true,goldIncome:2,group:'commerce'},
 reinforcedWall:{name:'Reinforced Wall',hp:18,cost:{bricks:3,alloy:2},requires:'alloy',group:'military'},
 ballista:{name:'Ballista Tower',hp:8,cost:{wood:6,metal:3,tungsten:3},requires:'fortification',group:'military'},
 hospital:{name:'Field Hospital',hp:6,cost:{wood:6,textile:3,medicine:3},requires:'medicine',group:'infrastructure'}
};
export const U:Record<UnitType,{name:string;hp:number;move:number;cost:Partial<Stock>;naval?:boolean;capacity?:number;requires?:Capability}>={worker:{name:'Worker',hp:2,move:2,cost:{food:4}},fighter:{name:'Fighter',hp:4,move:2,cost:{food:10,wood:2}},siege:{name:'Siege engine',hp:3,move:1,cost:{wood:14,ore:6,food:4}},transport:{name:'Ground transport',hp:3,move:5,cost:{wood:6,metal:2,planks:2,food:4},capacity:3},scout:{name:'Scout',hp:2,move:3,cost:{food:6,wood:2}},transportShip:{name:'Transport ship',hp:4,move:5,cost:{planks:8,textile:3,food:2},naval:true,capacity:4},warship:{name:'Warship',hp:5,move:3,cost:{planks:10,textile:4,equipment:3,food:4},naval:true},guardian:{name:'Guardian',hp:6,move:2,cost:{food:10,metal:2,alloy:2},requires:'fortification'},trapper:{name:'Trapper',hp:3,move:2,cost:{food:7,textile:2,tools:2},requires:'engineering'},bombardier:{name:'Bombardier',hp:3,move:2,cost:{food:8,metal:2,munitions:2},requires:'demolition'},apothecary:{name:'Apothecary',hp:3,move:2,cost:{food:8,textile:2,medicine:2}},sentinel:{name:'Sentinel',hp:5,move:1,cost:{wood:6,metal:3,instruments:3,equipment:2}}};
export const COLORS=['#f0bd58','#62b9e8','#e97b88','#b395ed'];
export const EXCHANGE:Record<Exclude<Resource,'gold'>,number>={wood:4,food:4,ore:3,planks:3,bricks:3,metal:2,textile:2,tools:1,equipment:1,crystals:1,oil:1,spices:1,tungsten:1,herbs:1,pearls:1,instruments:1,munitions:1,luxuries:1,alloy:1,medicine:1,jewelry:1};
export const BUY:Record<Exclude<Resource,'gold'>,{gold:number;amount:number;license?:License}>={wood:{gold:1,amount:2},food:{gold:1,amount:2},ore:{gold:1,amount:1},planks:{gold:1,amount:1,license:'timber'},bricks:{gold:1,amount:1,license:'masonry'},metal:{gold:2,amount:1,license:'metal'},textile:{gold:2,amount:1,license:'textile'},tools:{gold:3,amount:1,license:'industrial'},equipment:{gold:4,amount:1,license:'military'},crystals:{gold:15,amount:1,license:'strategic'},oil:{gold:15,amount:1,license:'strategic'},spices:{gold:15,amount:1,license:'strategic'},tungsten:{gold:15,amount:1,license:'strategic'},herbs:{gold:15,amount:1,license:'strategic'},pearls:{gold:15,amount:1,license:'strategic'},instruments:{gold:25,amount:1,license:'specialized'},munitions:{gold:25,amount:1,license:'specialized'},luxuries:{gold:25,amount:1,license:'specialized'},alloy:{gold:25,amount:1,license:'specialized'},medicine:{gold:25,amount:1,license:'specialized'},jewelry:{gold:25,amount:1,license:'specialized'}};
export const LICENSES:Record<License,{gold:number;advanced?:boolean}>={timber:{gold:4},masonry:{gold:4},metal:{gold:6},textile:{gold:6},industrial:{gold:10,advanced:true},military:{gold:12,advanced:true},strategic:{gold:30,advanced:true},specialized:{gold:40,advanced:true}};
export const HOLD_ROUNDS=5;
export const moveCost=(t:Terrain)=>t==='swamp'?3:t==='forest'?2:t==='grass'||t==='farmland'||t==='desert'?1:Infinity;
export const costText=(cost:Partial<Stock>)=>Object.entries(cost).map(([k,v])=>`${v} ${k}`).join(', ');
export const LANDMARKS:Record<number,{count:number;threshold:number}>={12:{count:3,threshold:2},16:{count:5,threshold:4},24:{count:8,threshold:6},32:{count:12,threshold:9}};
export type LandmarkType='granary'|'quarry'|'trading'|'grove'|'tower';
export const BENEFITS:Record<LandmarkType,Partial<Stock>>={granary:{food:2},quarry:{ore:2},trading:{gold:1},grove:{wood:2},tower:{}};
export const MAP_TYPES=['random','continental','lakes','river','archipelago','sea','highlands'] as const;
export type MapType=typeof MAP_TYPES[number];

export const RAW:Resource[]=['crystals','oil','spices','tungsten','herbs','pearls'];
export const ADVANCED:Resource[]=['instruments','munitions','luxuries','alloy','medicine','jewelry'];
export const DEPOSIT_TERRAIN:Partial<Record<Resource,Terrain[]>>={crystals:['mountain'],oil:['desert','grass'],spices:['grass'],tungsten:['mountain'],herbs:['forest','swamp'],pearls:['water']};
export const organic=(type:UnitType)=>['worker','scout','fighter','guardian','trapper','bombardier','apothecary'].includes(type);
export const sellGold=(r:Resource)=>RAW.includes(r)?3:ADVANCED.includes(r)?5:1;
export const marketLimit=(type:BuildingType)=>type==='exchange'?5:3;
export const TACTICS={cover:1,bombDamage:6,trapDamage:1,sentinelDamage:5,ballistaDamage:2,ballistaRange:2,statusRange:2,heal:2,barricadeCost:{wood:2},trapCost:{metal:1,tools:1},bombCost:{munitions:2}};
export const DIRECTIONS={north:{x:0,y:-1},east:{x:1,y:0},south:{x:0,y:1},west:{x:-1,y:0}};
export type Direction=keyof typeof DIRECTIONS;
