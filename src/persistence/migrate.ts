import {State,Building} from '../engine/state.js';
import {emptyStock,B,U,RES,Resource,Capability,License,SKILLS} from '../config/balance.js';
import {refreshVision} from '../engine/vision.js';
import {V3} from './v3-catalog.js';
const conversion:Record<string,Resource>={munitions:'explosives',medicine:'herbs',instruments:'tools',alloy:'metal',crystals:'gold',spices:'gold',tungsten:'gold',pearls:'gold',luxuries:'gold',jewelry:'gold'};
const capabilities:Record<string,Capability[]>={walls:['basicFortification'],agriculture:['cultivation'],engineering:['reforestation','bridgeEngineering','masonryFortification','fortressEngineering','mechanicalTraps','demolitionEngineering','barricadeConstruction','barricadeDismantling'],training:['defensiveCombat'],explorers:['cartography','mountaineering'],merchants:['advancedCommerce'],naval:['coastalNavigation'],alloy:['reinforcedConstruction'],fortification:['defensiveArtillery','protectiveEquipment'],precision:['precisionEngineering'],demolition:['explosiveWarfare'],medicine:['medicalInfrastructure','herbalMedicine'],luxury:['commercialOrganization'],jewelry:['maritimeCommerce']};
function stock(old:Record<string,number>={}){const result=emptyStock();for(const [r,n]of Object.entries(old)){if(!Number.isInteger(n)||n<0)throw Error('Invalid legacy stock; export the preserved original save');const target=Object.hasOwn(conversion,r)?conversion[r]:(RES.includes(r as Resource)?r as Resource:undefined);if(target)result[target]+=n;else throw Error('Unknown legacy resource '+r+'; original preserved')}return result}
const mappedSkills=(old:string[])=>[...new Set(old.flatMap(c=>capabilities[c]||(SKILLS[c as Capability]?[c as Capability]:[])))];
export function migrate(value:unknown):State{
 const s=structuredClone(value) as State;if(!s||![1,2,3,4].includes(s.version))throw Error('Unsupported save version; original save has not been deleted');if(s.version===4)return s;
 const oldVersion=s.version,legacy=!!s.config.legacy||oldVersion===1;
 s.bridges??=[];s.knowledge??=[];s.territorialThreshold??=s.landmarks.length;s.deployables??=[];s.turns??=s.players.map(()=>1);s.research=[];delete s.deposits;delete s.config.legacy;
 if(oldVersion===1)s.config.fog=false;
 for(const p of s.players){p.stock=stock(p.stock);const old=(p.capabilities|| (oldVersion===1?['walls','agriculture','engineering','training']:[])) as string[];
 for(const b of s.buildings)if(b.owner===p.id&&b.ready){const d=V3.B[b.type as keyof typeof V3.B];if(d&&'grants'in d)old.push(d.grants)}
 p.capabilities=mappedSkills(old);p.licenses=[...new Set(((p.licenses|| (oldVersion===1?['metal']:[])) as string[]).flatMap(l=>l==='strategic'?['oil','herbs']:l==='specialized'?['explosives']:[({timber:'planks',masonry:'bricks',industrial:'tools',military:'equipment'} as Record<string,string>)[l]||l]))] as License[];
 }
 const normalize=(raw:Building):Building|undefined=>{const b=raw,d=B[b.type];if(!Object.hasOwn(B,b.type)){if(!Object.hasOwn(V3.B,b.type))throw Error('Unknown legacy building '+b.type+'; original preserved');return undefined;}b.hp=Math.min(b.hp,d.hp);b.enabled??=true;if(d.recipe)b.mode=b.enabled?'normal':'paused';else delete b.mode;b.reaction??=true;b.healed??=false;
 if(b.pending){const p=b.pending,t=p.type;const old=V3.U[t];p.paidCost=stock(p.paidCost as Record<string,number>|| (legacy&&t==='fighter'?{food:5,wood:2}:oldVersion<3&&t==='siege'?(legacy?{wood:8,metal:3}:{wood:8,metal:3,food:4}):legacy&&t==='transport'?{wood:6,metal:2}:old?.cost||U[t]?.cost));}
 return b};
 const retained:Building[]=[];
 for(const b of s.buildings){if(Object.hasOwn(B,b.type))retained.push(normalize(b)!);else{const old=V3.B[b.type as keyof typeof V3.B];if(!Object.hasOwn(V3.B,b.type))throw Error('Unknown legacy building '+b.type+'; original preserved');const refund=stock(old.cost);if(b.pending){const paid=stock(b.pending.paidCost as Record<string,number>||V3.U[b.pending.type].cost);for(const r of RES)refund[r]+=paid[r]}for(const r of RES)s.players[b.owner].stock[r]+=refund[r]}}
 s.buildings=retained;
 for(const k of s.knowledge){if(k.knownCaps)k.knownCaps=Object.fromEntries(Object.entries(k.knownCaps).map(([id,caps])=>[id,mappedSkills(caps)]));for(const m of k.cells||[])if(m){delete m.deposit;if(m.building)m.building=normalize(m.building)}}
 for(const u of s.units){const skill=U[u.type]?.requires;if(skill&&!s.players[u.owner].capabilities.includes(skill))s.players[u.owner].capabilities.push(skill);if(u.type==='scout'&&u.pos&&s.terrain[u.pos.y*s.config.size+u.pos.x]==='mountain'&&!s.players[u.owner].capabilities.includes('mountaineering'))s.players[u.owner].capabilities.push('mountaineering');u.reaction??=true;if(u.work&&!u.work.barricade)u.work.project=u.work.target?'bridge':u.work.terrain==='forest'?'forest':u.work.terrain==='farmland'?'cultivation':'clear'}
 for(const l of s.landmarks)if(l.capture&&!s.units.some(u=>u.id===l.capture!.unit&&u.type==='scout'))delete l.capture;
 // Historical visual snapshots and undo may contain retired objects. The board and current
 // turn are preserved; an action from a different ruleset cannot be safely undone.
 delete s.undo;s.undoReason='Rules updated; legacy action cannot be undone';s.effects=[];
 s.version=4;s.migrationNotice='Updated to Landwright v4. Original save backed up. Retired goods and buildings were converted/refunded once. Learned equivalents remain. Barricades and traps now hurt friendly ground units too.';
 refreshVision(s);return s;
}
