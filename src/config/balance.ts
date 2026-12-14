export type Resource='wood'|'food'|'ore'|'planks'|'bricks'|'metal'|'textile'|'tools'|'equipment'|'gold'|'oil'|'herbs'|'explosives';
export type Stock=Record<Resource,number>;
export type Terrain='grass'|'forest'|'farmland'|'mountain'|'water'|'desert'|'swamp'|'unknown';
export type BuildingType='builders'|'hq'|'lumber'|'farm'|'mine'|'fishery'|'weaver'|'sawmill'|'watermill'|'masonry'|'smelter'|'toolmaker'|'armory'|'agriculture'|'engineering'|'training'|'explorers'|'merchants'|'market'|'barracks'|'workshop'|'watchtower'|'wall'|'stonewall'|'fort'|'shipyard'|'lighthouse'|'monument'|'oilWell'|'herbGarden'|'precision'|'refinery'|'apothecaryGuild'|'fortification'|'exchange'|'harbor'|'reinforcedWall'|'ballista'|'hospital';
export type UnitType='worker'|'fighter'|'siege'|'transport'|'scout'|'transportShip'|'warship'|'guardian'|'trapper'|'bombardier'|'apothecary'|'sentinel';
export type Capability='basicFortification'|'barricadeConstruction'|'barricadeDismantling'|'defensiveCombat'|'cultivation'|'landReclamation'|'intensiveCultivation'|'reforestation'|'bridgeEngineering'|'masonryFortification'|'fortressEngineering'|'mechanicalTraps'|'demolitionEngineering'|'cartography'|'mountaineering'|'fieldcraft'|'medicalInfrastructure'|'herbalMedicine'|'advancedBotany'|'reinforcedConstruction'|'defensiveArtillery'|'protectiveEquipment'|'precisionEngineering'|'controlledDemolition'|'explosiveWarfare'|'advancedCommerce'|'commercialOrganization'|'maritimeCommerce'|'coastalNavigation';
export type License='planks'|'bricks'|'metal'|'textile'|'tools'|'equipment'|'oil'|'herbs'|'explosives';
export const RES:Resource[]=["wood", "food", "ore", "planks", "bricks", "metal", "textile", "tools", "equipment", "gold", "oil", "herbs", "explosives"];
export const emptyStock=():Stock=>Object.fromEntries(RES.map(r=>[r,0])) as Stock;
export interface BuildingDef{name:string;hp:number;cost:Partial<Stock>;recruits?:UnitType[];terrain?:Terrain;deposit?:Resource;goldIncome?:number;resource?:Resource;rate?:number;recipe?:{input:Partial<Stock>;output:Partial<Stock>;stage:number};coastal?:boolean;grants?:Capability;requires?:Capability;requiresBuilding?:BuildingType;group:'basic'|'industry'|'infrastructure'|'military'|'maritime'|'commerce'}
export const B:Record<BuildingType,BuildingDef>={
 builders:{"name":"Builders’ Guild","hp":5,"cost":{"wood":6,"ore":2},"group":"infrastructure"},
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
 agriculture:{name:'Agricultural Center',hp:5,cost:{wood:8,ore:2},group:'infrastructure'},
 engineering:{name:'Engineering Guild',hp:6,cost:{planks:6,bricks:6,tools:3},group:'infrastructure'},
 training:{name:'Training Grounds',hp:6,cost:{wood:6,food:2},group:'infrastructure'},
 explorers:{name:"Explorers’ Guild",hp:5,cost:{wood:8,textile:4,tools:2},group:'infrastructure'},
 merchants:{name:"Merchants’ Guild",hp:5,cost:{planks:6,bricks:4,gold:6},group:'infrastructure'},
 market:{name:'Market',hp:5,cost:{wood:10,ore:2},group:'commerce'},
 barracks:{name:'Barracks',hp:6,cost:{wood:8},recruits:['fighter','guardian'],group:'military'},
 workshop:{name:'Workshop',hp:6,cost:{wood:12,ore:5},recruits:['siege','transport','trapper','bombardier'],group:'military'},
 watchtower:{name:'Watchtower',hp:5,cost:{wood:6,ore:2},group:'military'},
 wall:{name:'Basic wall',hp:4,cost:{wood:3,ore:1},requires:'basicFortification',group:'military'},
 stonewall:{name:'Stone wall',hp:12,cost:{bricks:2,ore:1},requires:'masonryFortification',group:'military'},
 fort:{name:'Fort',hp:16,cost:{bricks:6,metal:2,equipment:2},requires:'fortressEngineering',recruits:['fighter','guardian'],group:'military'},
 shipyard:{name:'Shipyard',hp:6,cost:{planks:8,metal:3,textile:3},coastal:true,recruits:['transportShip','warship'],group:'maritime'},
 lighthouse:{name:'Lighthouse',hp:5,cost:{planks:4,bricks:3},coastal:true,requires:'coastalNavigation',group:'maritime'},
 monument:{name:'Great Monument',hp:16,cost:{planks:25,bricks:30,metal:20,textile:15,tools:15,equipment:10,gold:50},group:'commerce'},
 oilWell:{name:'Oil Well',hp:4,cost:{wood:8,ore:2},terrain:'desert',resource:'oil',rate:1,group:'industry'},
 herbGarden:{name:'Herb Garden',hp:4,cost:{wood:6,food:2},terrain:'swamp',resource:'herbs',rate:1,group:'industry'},
 precision:{"name":"Precision Workshop","hp":6,"cost":{"wood":8,"bricks":4,"tools":3},"requiresBuilding":"engineering","recruits":["sentinel"],"group":"industry"},
 refinery:{"name":"Explosives Factory","hp":5,"cost":{"wood":8,"bricks":4,"tools":2},"requires":"demolitionEngineering","recipe":{"input":{"oil":1,"ore":1},"output":{"explosives":1},"stage":1},"group":"industry"},
 apothecaryGuild:{"name":"Herbalists’ Guild","hp":5,"cost":{"wood":8,"textile":3,"herbs":3},"recruits":["apothecary"],"group":"infrastructure"},
 fortification:{"name":"Fortification Guild","hp":6,"cost":{"wood":8,"bricks":4,"equipment":2},"requiresBuilding":"engineering","group":"infrastructure"},
 exchange:{"name":"Commercial Exchange","hp":6,"cost":{"planks":8,"textile":4,"tools":4,"gold":10},"requires":"commercialOrganization","goldIncome":1,"group":"commerce"},
 harbor:{"name":"Commercial Harbor","hp":6,"cost":{"planks":8,"metal":3,"equipment":3,"gold":6},"requires":"maritimeCommerce","coastal":true,"goldIncome":2,"group":"commerce"},
 reinforcedWall:{"name":"Reinforced Wall","hp":18,"cost":{"bricks":3,"metal":3},"requires":"reinforcedConstruction","group":"military"},
 ballista:{"name":"Ballista Tower","hp":8,"cost":{"wood":6,"metal":3,"tools":2},"requires":"defensiveArtillery","group":"military"},
 hospital:{"name":"Field Hospital","hp":6,"cost":{"wood":6,"textile":3,"herbs":3},"requires":"medicalInfrastructure","group":"infrastructure"}
};
export const U:Record<UnitType,{name:string;hp:number;move:number;cost:Partial<Stock>;naval?:boolean;capacity?:number;requires?:Capability}>={worker:{name:'Worker',hp:2,move:2,cost:{food:4}},fighter:{name:'Fighter',hp:4,move:2,cost:{food:6,wood:2}},siege:{name:'Siege engine',hp:3,move:1,cost:{wood:14,ore:6,food:4}},transport:{name:'Ground transport',hp:3,move:5,cost:{wood:6,metal:2,planks:2,food:4},capacity:3},scout:{name:'Scout',hp:2,move:3,cost:{food:6,wood:2}},transportShip:{name:'Transport ship',hp:4,move:5,cost:{planks:8,textile:3,food:2},naval:true,capacity:4},warship:{name:'Warship',hp:5,move:3,cost:{planks:10,textile:4,equipment:3,food:4},naval:true},guardian:{name:'Guardian',hp:6,move:2,cost:{food:10,metal:2,equipment:3},requires:'protectiveEquipment'},trapper:{name:'Trapper',hp:3,move:2,cost:{food:7,textile:2,tools:2},requires:'mechanicalTraps'},bombardier:{name:'Bombardier',hp:3,move:2,cost:{food:8,metal:2,explosives:2},requires:'explosiveWarfare'},apothecary:{name:'Apothecary',hp:3,move:2,cost:{food:8,textile:2,herbs:3},requires:'herbalMedicine'},sentinel:{name:'Sentinel',hp:5,move:1,cost:{wood:6,metal:3,tools:3,equipment:2,planks:2},requires:'precisionEngineering'}};
export const COLORS=['#f0bd58','#62b9e8','#e97b88','#b395ed'];
export const EXCHANGE:Record<Exclude<Resource,'gold'>,number>={wood:4,food:4,ore:3,planks:3,bricks:3,metal:2,textile:2,oil:2,herbs:2,tools:1,equipment:1,explosives:1};
export const BUY:Record<Exclude<Resource,'gold'>,{gold:number;amount:number;license?:License}>={wood:{gold:1,amount:2},food:{gold:1,amount:2},ore:{gold:1,amount:1},planks:{gold:1,amount:1,license:'planks'},bricks:{gold:1,amount:1,license:'bricks'},metal:{gold:2,amount:1,license:'metal'},textile:{gold:2,amount:1,license:'textile'},oil:{gold:3,amount:1,license:'oil'},herbs:{gold:3,amount:1,license:'herbs'},tools:{gold:3,amount:1,license:'tools'},equipment:{gold:4,amount:1,license:'equipment'},explosives:{gold:5,amount:1,license:'explosives'}};
export const LICENSES:Record<License,{gold:number;advanced?:boolean}>={planks:{gold:4},bricks:{gold:4},metal:{gold:6},textile:{gold:6},oil:{gold:6},herbs:{gold:6},tools:{gold:10,advanced:true},equipment:{gold:12,advanced:true},explosives:{gold:10,advanced:true}};
export function tradeRate(type:BuildingType,r:Exclude<Resource,'gold'>){if(!Object.hasOwn(BUY,r))throw Error('Unknown tradable resource');return {...BUY[r],gold:BUY[r].gold-(type==='exchange'&&['oil','herbs','tools','equipment','explosives'].includes(r)?1:0),sell:EXCHANGE[r]-(type==='exchange'&&['wood','food','ore','planks','bricks'].includes(r)?1:0)}}
export const HOLD_ROUNDS=5;
export const moveCost=(t:Terrain)=>t==='swamp'?3:t==='forest'?2:t==='grass'||t==='farmland'||t==='desert'?1:Infinity;
export const costText=(cost:Partial<Stock>)=>Object.entries(cost).map(([k,v])=>`${v} ${k}`).join(', ');
export const LANDMARKS:Record<number,{count:number;threshold:number}>={12:{count:3,threshold:2},16:{count:5,threshold:4},24:{count:8,threshold:6},32:{count:12,threshold:9}};
export type LandmarkType='granary'|'quarry'|'trading'|'grove'|'tower';
export const BENEFITS:Record<LandmarkType,Partial<Stock>>={granary:{food:2},quarry:{ore:2},trading:{gold:1},grove:{wood:2},tower:{}};
export const MAP_TYPES=['random','continental','lakes','river','archipelago','sea','highlands'] as const;
export type MapType=typeof MAP_TYPES[number];

export const RAW:Resource[]=['wood','food','ore','oil','herbs'];
export const ADVANCED:Resource[]=['tools','equipment','explosives'];
export const DEPOSIT_TERRAIN:Partial<Record<Resource,Terrain[]>>={}; // Legacy import type only; no live deposits.
export const organic=(type:UnitType)=>['worker','scout','fighter','guardian','trapper','bombardier','apothecary'].includes(type);
export const sellGold=(_r:Resource)=>1;
export const marketLimit=(type:BuildingType)=>type==='exchange'?5:3;
export const TACTICS={cover:1,barricadeDamage:1,fighterDamage:2,siegeDamage:4,bombDamage:6,trapDamage:2,sentinelDamage:5,ballistaDamage:2,ballistaRange:2,statusRange:2,heal:2,barricadeCost:{wood:2},trapCost:{metal:1,tools:1},bombCost:{explosives:2}};
export const DIRECTIONS={north:{x:0,y:-1},east:{x:1,y:0},south:{x:0,y:1},west:{x:-1,y:0}};
export type Direction=keyof typeof DIRECTIONS;

export type ProductionMode="paused"|"normal"|"accelerated";
export interface SkillDef{name:string;facility:BuildingType;cost:Partial<Stock>;duration:number;effect:string;requires?:Capability[];}
export const SKILLS:Record<Capability,SkillDef>={
basicFortification:{"name": "Basic Fortification", "facility": "builders", "cost": {"wood": 8}, "duration": 1, "effect": "Unlock Basic Wall construction."},
barricadeConstruction:{"name": "Barricade Construction", "facility": "builders", "cost": {"wood": 6, "ore": 2}, "duration": 1, "effect": "Workers place permanent barricades: 1 HP to any ground unit on entry."},
barricadeDismantling:{"name": "Barricade Dismantling", "facility": "builders", "cost": {"wood": 5, "ore": 1}, "duration": 1, "effect": "Workers dismantle adjacent barricades of any owner."},
defensiveCombat:{"name": "Defensive Combat", "facility": "training", "cost": {"food": 4, "wood": 4}, "duration": 1, "effect": "Fighters counterattack direct strikes."},
cultivation:{"name": "Cultivation", "facility": "agriculture", "cost": {"food": 4, "wood": 4}, "duration": 1, "effect": "Workers create farmland in 3 owner turns."},
landReclamation:{"name": "Land Reclamation", "facility": "agriculture", "cost": {"tools": 2, "planks": 2}, "duration": 1, "effect": "Workers drain swamps in 4 owner turns."},
intensiveCultivation:{"name": "Intensive Cultivation", "facility": "agriculture", "cost": {"herbs": 3, "tools": 2}, "duration": 1, "effect": "Optional 1-turn farmland project using Herbs.", "requires": ["cultivation"]},
reforestation:{"name": "Reforestation", "facility": "engineering", "cost": {"tools": 2, "food": 2}, "duration": 1, "effect": "Workers plant forests in 2 owner turns."},
bridgeEngineering:{"name": "Bridge Engineering", "facility": "engineering", "cost": {"planks": 3, "tools": 2}, "duration": 1, "effect": "Workers build bridges."},
masonryFortification:{"name": "Masonry Fortification", "facility": "engineering", "cost": {"bricks": 4}, "duration": 1, "effect": "Unlock Stone Walls."},
fortressEngineering:{"name": "Fortress Engineering", "facility": "engineering", "cost": {"bricks": 4, "equipment": 2}, "duration": 1, "effect": "Unlock Forts."},
mechanicalTraps:{"name": "Mechanical Traps", "facility": "engineering", "cost": {"metal": 2, "tools": 2}, "duration": 1, "effect": "Recruit Trappers; Workers disarm mechanical traps."},
demolitionEngineering:{"name": "Demolition Engineering", "facility": "engineering", "cost": {"tools": 3, "bricks": 4}, "duration": 1, "effect": "Build Explosives Factories; Workers disarm bombs."},
cartography:{"name": "Cartography", "facility": "explorers", "cost": {"textile": 4, "tools": 1}, "duration": 1, "effect": "Scouts capture landmarks after one uninterrupted owner turn."},
mountaineering:{"name": "Mountaineering", "facility": "explorers", "cost": {"equipment": 2, "textile": 2}, "duration": 1, "effect": "Scouts cross mountains for 1 movement."},
fieldcraft:{"name": "Fieldcraft", "facility": "explorers", "cost": {"herbs": 2, "textile": 2}, "duration": 1, "effect": "Workers and Scouts cross swamps for 2 movement."},
medicalInfrastructure:{"name": "Medical Infrastructure", "facility": "apothecaryGuild", "cost": {"herbs": 2, "bricks": 2}, "duration": 1, "effect": "Build Field Hospitals."},
herbalMedicine:{"name": "Herbal Medicine", "facility": "apothecaryGuild", "cost": {"herbs": 3, "textile": 2}, "duration": 1, "effect": "Recruit Apothecaries; heal and disable organic units."},
advancedBotany:{"name": "Advanced Botany", "facility": "apothecaryGuild", "cost": {"herbs": 3, "tools": 2}, "duration": 1, "effect": "Optional 1-turn forest planting using Herbs.", "requires": ["reforestation"]},
reinforcedConstruction:{"name": "Reinforced Construction", "facility": "fortification", "cost": {"bricks": 3, "metal": 2}, "duration": 1, "effect": "Build Reinforced Walls."},
defensiveArtillery:{"name": "Defensive Artillery", "facility": "fortification", "cost": {"tools": 2, "equipment": 2}, "duration": 1, "effect": "Build Ballista Towers."},
protectiveEquipment:{"name": "Protective Equipment", "facility": "fortification", "cost": {"equipment": 3}, "duration": 1, "effect": "Recruit Guardians."},
precisionEngineering:{"name": "Precision Engineering", "facility": "precision", "cost": {"equipment": 3, "tools": 3, "planks": 2}, "duration": 1, "effect": "Recruit Sentinels."},
controlledDemolition:{"name": "Controlled Demolition", "facility": "refinery", "cost": {"explosives": 2, "tools": 1}, "duration": 1, "effect": "Workers demolish adjacent mountains in 3 owner turns."},
explosiveWarfare:{"name": "Explosive Warfare", "facility": "refinery", "cost": {"explosives": 2, "equipment": 2}, "duration": 1, "effect": "Recruit Bombardiers."},
advancedCommerce:{"name": "Advanced Commerce", "facility": "merchants", "cost": {"gold": 5}, "duration": 1, "effect": "Buy Tools, Equipment and Explosives licenses."},
commercialOrganization:{"name": "Commercial Organization", "facility": "merchants", "cost": {"gold": 5, "textile": 2}, "duration": 1, "effect": "Build Commercial Exchanges."},
maritimeCommerce:{"name": "Maritime Commerce", "facility": "merchants", "cost": {"gold": 5, "planks": 2}, "duration": 1, "effect": "Build Commercial Harbors."},
coastalNavigation:{"name": "Coastal Navigation", "facility": "shipyard", "cost": {"planks": 2, "textile": 2}, "duration": 1, "effect": "Build Lighthouses."},
};
export const PURE_GUILDS:BuildingType[]=["builders","training","agriculture","engineering","explorers","fortification","merchants"];
export const PROJECTS={clear:{cost:{},duration:1},cultivation:{cost:{wood:2},duration:3,skill:"cultivation"},intensive:{cost:{wood:2,herbs:1},duration:1,skill:"intensiveCultivation"},forest:{cost:{},duration:2,skill:"reforestation"},botany:{cost:{herbs:1},duration:1,skill:"advancedBotany"},bridge:{cost:{planks:3,tools:1},duration:2,skill:"bridgeEngineering"},drain:{cost:{tools:2},duration:4,skill:"landReclamation"},demolish:{cost:{explosives:3,tools:1},duration:3,skill:"controlledDemolition"}} as const;

export const ACTION_COSTS={warship:{explosives:1},apothecaryHeal:{herbs:1},hospitalHeal:{food:2,herbs:1}} as const;

export const PRODUCTION={accelerationOil:1,hq:{wood:2,food:1}} as const;
