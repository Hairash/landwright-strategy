import {researchError} from '../engine/research.js';
/** Display models use the same balance definitions and projected state as the board. */
import { B, U, RES, BUY, EXCHANGE, LICENSES, TACTICS, BENEFITS, HOLD_ROUNDS, sellGold, Resource, Stock, BuildingType, UnitType, Capability, License, costText, marketLimit, SKILLS, PROJECTS, tradeRate } from '../config/balance.js';
import { State, Building } from '../engine/state.js';
import { productionPlan, buildingCost, unitCost, passiveOutput, canAfford } from '../engine/economy.js';
export const resourceNames:Record<Resource,string>={wood:'Wood',food:'Food',ore:'Ore',planks:'Planks',bricks:'Bricks',metal:'Metal',textile:'Textile',tools:'Tools',equipment:'Equipment',gold:'Gold',oil:'Oil',herbs:'Herbs',explosives:'Explosives'};
export const resourcePurpose:Record<Resource,string>={wood:'Renewable Forest output: 2 per assigned tile. Construction, Planks and Tools.',food:'Farmland or Water: 1 per assigned tile. Recruitment, research and hospital healing.',ore:'Mountains: 2 per assigned tile. Bricks, Metal and Explosives.',planks:'Sawmill: 3 Wood → 2; Watermill: 2 Wood → 2. Advanced construction and ships.',bricks:'Masonry: 3 Ore → 2. Guilds, fortifications and Monument.',metal:'Smelter: 2 Ore → 1. Tools, Equipment and units.',textile:'Weaver: 1 per assigned Farmland. Ships, skills, Equipment and medicine support.',tools:'Toolmaker: 1 Metal + 2 Wood → 1. Research, engineering and construction.',equipment:'Armory: 1 Metal + 1 Textile → 1. Units, defense and research.',gold:'Manual commerce and passive commercial income. Licenses, imports and Monument.',oil:'Oil Well: 1 per assigned adjacent unoccupied Desert. Optional acceleration adds an extra recipe batch for 1 additional Oil; Explosives input. Ordinary license imports work without Desert.',herbs:'Herb Garden: 1 per assigned adjacent Swamp. Healing, research and faster terrain projects. Ordinary license imports work without Swamp.',explosives:'Explosives Factory: 1 Oil + 1 Ore → 1. Warship fire costs 1; timed bombs cost 2; mountain demolition costs 3 plus 1 Tool.'};
export interface FlowNode {
    id: string;
    name: string;
    art: string;
    kind: 'resource' | 'operation' | 'source' | 'feature';
    help: string;
    status: string;
    locked: boolean;
    input: Partial<Stock>;
    output: Partial<Stock>;
    cadence: string;
    group?: 'AND' | 'OR';
}
export interface FlowEdge {
    from: string;
    to: string;
    label: string;
}
export interface FlowGraph {
    nodes: FlowNode[];
    edges: FlowEdge[];
}
export const capabilityBuilding = (cap: Capability) => SKILLS[cap]?.facility;
export function requirement(s: State, owner: number, cap?: Capability) { if (!cap || s.players[owner].capabilities.includes(cap))
    return ''; return 'Requires ' + (SKILLS[cap]?.name || cap) + '.'; }
export function buildingProduction(s:State,b:Building,plan=productionPlan(s,b.owner)){const d=B[b.type],nominal={...(d.recipe?.output||{}),...passiveOutput(s,b.type,plan.claims[b.id]?.length||0)},status=!b.ready?'under construction':d.recipe?plan.status[b.id]||'waiting':'active';return {input:d.recipe?.input||{},nominal,actual:b.ready?plan.outputs[b.id]||{}:{},status,consumed:plan.inputs[b.id]||{},missing:plan.missing[b.id]||{},batches:plan.batches[b.id]||0}}
export function economyGraph(s: State, owner: number): FlowGraph {
    const plan=productionPlan(s,owner),p = s.players[owner], nodes: FlowNode[] = RES.map(r => ({ id: 'r:' + r, name: resourceNames[r], art: r, kind: 'resource', help: resourcePurpose[r], status: p.stock[r] + ' in stock', locked: false, input: {}, output: {}, cadence: 'stock' })), edges: FlowEdge[] = [];
    const add = (node: FlowNode) => { nodes.push(node); for (const [r, n] of Object.entries(node.input))
        edges.push({ from: 'r:' + r, to: node.id, label: `${n} · ${node.cadence}` }); for (const [r, n] of Object.entries(node.output))
        edges.push({ from: node.id, to: 'r:' + r, label: `${n} · ${node.cadence}` }); };
    for (const [type, d] of Object.entries(B) as [
        BuildingType,
        typeof B[BuildingType]
    ][]) {
        const own = s.buildings.filter(b => b.owner === owner && b.type === type), ready = own.filter(b => b.ready), missing = s.config.legacy ? '' : requirement(s, owner, d.requires);
        let input = d.recipe?.input || {}, output: Partial<Stock> = { ...(d.recipe?.output || {}) };
        output = { ...output, ...passiveOutput(s, type, 1) };
        if (Object.keys(output).length) {
            const totals: Partial<Stock> = {};
            for (const b of own)
                for (const [r, n] of Object.entries(buildingProduction(s, b,plan).actual))
                    totals[r as Resource] = (totals[r as Resource] || 0) + n!;
            const extra = d.resource ? ` Per assigned adjacent ${d.deposit || d.terrain} tile; claims are shared.` : d.recipe ? ' One complete batch each owner turn, when enabled and all inputs are available.' : ' Each owner turn.';
            add({ id: 'produce:' + type, name: d.name, art: type, kind: Object.keys(input).length ? 'operation' : 'source', help: d.name + '.' + extra + (missing ? ' ' + missing : ''), status: missing || (!ready.length ? 'Not operational · output 0' : `Actual ${costText(totals) || '0'}/turn · ${d.recipe?ready.map(b=>plan.status[b.id]).join(', '):d.resource?ready.reduce((sum,b)=>sum+(plan.claims[b.id]?.length||0),0)+' assigned tiles':'operational'}`), locked: !!missing, input, output, cadence: d.resource ? 'per tile / turn' : 'per turn', group: Object.keys(input).length > 1 ? 'AND' : undefined });
        }
        if (type !== 'hq')
            add({ id: 'build:' + type, name: 'Build ' + d.name, art: type, kind: 'operation', help: `Construct ${d.name}; operational next owner turn. ${missing || 'Placement and stock are checked on the board.'}`, status: missing || (canAfford(p.stock,buildingCost(s,type))?'Stock available · placement required':'Insufficient stock · one-off cost'), locked: !!missing, input: buildingCost(s, type), output: {}, cadence: 'once' });
    }
    for (const [type, d] of Object.entries(U) as [
        UnitType,
        typeof U[UnitType]
    ][]) {
        const places = Object.values(B).filter(b => b.recruits?.includes(type)).map(b => b.name), missing = requirement(s, owner, d.requires);
        add({ id: 'recruit:' + type, name: 'Recruit ' + d.name, art: type, kind: 'operation', help: `Recruit at ${places.join(' or ')}; choose an adjacent legal spawn. ${missing}`, status: missing || (!s.buildings.some(b=>b.owner===owner&&b.ready&&B[b.type].recruits?.includes(type))?'Requires ready '+places.join(' or '):!canAfford(p.stock,unitCost(s,type))?'Insufficient recruitment stock':'Recruitment site available; spawn and actions checked on selection'), locked: !!missing, input: unitCost(s, type), output: {}, cadence: 'once' });
    }
    for (const r of RES.filter(r => r !== 'gold') as Exclude<Resource, 'gold'>[]) {
        const rate=BUY[r],locked=!!rate.license&&!p.licenses.includes(rate.license),markets=s.buildings.filter(b=>b.owner===owner&&b.ready&&['market','exchange'].includes(b.type)),batches=markets.reduce((n,b)=>n+Math.max(0,marketLimit(b.type)-b.trade),0);
        const status=(buy:boolean)=>locked?'Requires '+rate.license+' license':!markets.length?'Requires an operational Market or Commercial Exchange':!batches?'Market batches spent this turn':buy?p.stock.gold<rate.gold?'Insufficient Gold':`Usable · ${batches} batches available`:p.stock[r]<(s.config.legacy&&r==='metal'?1:EXCHANGE[r])?'Insufficient '+resourceNames[r]:`Usable · ${batches} batches available`;
        add({id:'buy:'+r,name:'Import '+resourceNames[r],art:'buy',kind:'operation',help:'Imports at a ready Market or Commercial Exchange; costs and yields are per batch.',status:status(true),locked,input:{gold:rate.gold},output:{[r]:rate.amount},cadence:'per batch'});
        add({id:'sell:'+r,name:'Sell '+resourceNames[r],art:'sell',kind:'operation',help:'Sells at a ready Market or Commercial Exchange; costs and yields are per batch.',status:status(false),locked,input:{[r]:s.config.legacy&&r==='metal'?1:EXCHANGE[r]},output:{gold:sellGold(r)},cadence:'per batch'});
    }
    for (const [license, d] of Object.entries(LICENSES)) {
        const locked = !!d.advanced && !p.capabilities.includes('advancedCommerce');
        add({ id: 'license:' + license, name: license + ' license', art: 'license', kind: 'operation', help: `Permanent trade permission bought at a ready Market or Commercial Exchange. ${locked ? 'Requires Merchants’ Guild.' : ''}`, status: p.licenses.includes(license as License) ? 'Already learned' : locked ? 'Requires Merchants’ Guild' : 'Available to purchase', locked, input: { gold: d.gold }, output: {}, cadence: 'once' });
    }
    for (const [type, benefit] of Object.entries(BENEFITS)) {
        if (!Object.keys(benefit).length)
            continue;
        const count = s.landmarks.filter(l => l.owner === owner && l.type === type).length;
        add({ id: 'landmark:' + type, name: type + ' landmark', art: type, kind: 'source', help: 'An Explorers Guild Scout captures by remaining until the next owner turn. Owned landmarks supply income each turn.', status: count + ' owned', locked: !p.capabilities.includes('cartography'), input: {}, output: benefit, cadence: 'per landmark / turn' });
    }
    for(const [id,d]of Object.entries(PROJECTS)){const cap='skill'in d?d.skill:undefined,missing=requirement(s,owner,cap);add({id:'action:'+id,name:id+' project',art:id==='cultivation'||id==='intensive'?'makeFarmland':id==='forest'||id==='botany'?'plantForest':id==='bridge'?'bridge':'makeGrass',kind:'operation',help:`Worker project: ${d.duration} owner turns. ${missing}`,status:missing||'Select an available Worker',locked:!!missing,input:d.cost,output:{},cadence:'per project'})}
    for(const [id,d]of Object.entries(SKILLS)){const missing=requirement(s,owner,id as Capability);add({id:'research:'+id,name:d.name,art:d.facility,kind:'operation',help:d.effect,status:missing||'✓ Learned',locked:!!missing,input:d.cost,output:{},cadence:'once · 1 owner turn'})}
    for(const [id,name,input,cap]of [['buildBarricade','Place barricade',TACTICS.barricadeCost,'barricadeConstruction'],['placeTrap','Place mechanical trap',TACTICS.trapCost,'mechanicalTraps'],['placeBomb','Place timed bomb',TACTICS.bombCost,'explosiveWarfare'],['heal','Apothecary heal',{herbs:1},'herbalMedicine'],['hospital','Hospital heal',{food:2,herbs:1},'medicalInfrastructure'],['bombard','Warship fire',{explosives:1},undefined]] as [string,string,Partial<Stock>,Capability|undefined][]){const missing=requirement(s,owner,cap);add({id:'action:'+id,name,art:id,kind:'operation',help:missing||name,status:missing||'Select corresponding unit or building',locked:!!missing,input,output:{},cadence:'per action'})}
    return { nodes, edges };
}
export function unlockGraph(s:State,owner:number):FlowGraph{
 const p=s.players[owner],nodes:FlowNode[]=[],edges:FlowEdge[]=[];
 const add=(id:string,name:string,art:string,help:string,status:string,locked=false,input:Partial<Stock>={})=>nodes.push({id,name,art,help,status,locked,kind:'feature',input,output:{},cadence:''});
 for(const [type,d]of Object.entries(B)){
 const missing=requirement(s,owner,d.requires),local=d.requiresBuilding&&!s.buildings.some(b=>b.owner===owner&&b.ready&&b.type===d.requiresBuilding)?'Requires operational '+B[d.requiresBuilding].name:'';
 add('b:'+type,d.name,type,`Construction: ${costText(d.cost)}. ${missing||local}`,s.buildings.some(b=>b.owner===owner&&b.type===type&&b.ready)?'Operational':missing||local||(canAfford(p.stock,d.cost)?'Available':'Unaffordable'),!!(missing||local));
 if(d.requires)edges.push({from:'c:'+d.requires,to:'b:'+type,label:'requires skill'});
 if(d.requiresBuilding)edges.push({from:'b:'+d.requiresBuilding,to:'b:'+type,label:'operational facility'});
 for(const u of d.recruits||[])edges.push({from:'b:'+type,to:'u:'+u,label:'OR recruitment site'});
 }
 for(const [id,d]of Object.entries(SKILLS) as [Capability,typeof SKILLS[Capability]][]){
 const pending=s.research?.find(r=>r.owner===owner&&r.skill===id),b=s.buildings.find(b=>b.owner===owner&&b.ready&&b.type===d.facility),error=b?researchError({...s,current:owner},b.id,id):'Requires operational '+B[d.facility].name;
 const status=p.capabilities.includes(id)?'✓ Learned':pending?'Developing · '+Math.max(0,pending.due-(s.turns?.[owner]||0))+' owner turn':error||'Available to learn';
 add('c:'+id,d.name,d.facility,d.effect+' Cost '+costText(d.cost)+'; 1 owner turn.',status,!!error&&!pending&&!p.capabilities.includes(id)&&error!=='Insufficient resources',d.cost);
 edges.push({from:'b:'+d.facility,to:'c:'+id,label:'Learn · 1 turn'});for(const pre of d.requires||[])edges.push({from:'c:'+pre,to:'c:'+id,label:'AND skill'});
 }
 for(const [type,d]of Object.entries(U)){const missing=requirement(s,owner,d.requires);add('u:'+type,d.name,type,costText(d.cost)+'. '+missing,missing||'Available at ready recruiting facility',!!missing);if(d.requires)edges.push({from:'c:'+d.requires,to:'u:'+type,label:'AND skill'})}
 for(const [license,d]of Object.entries(LICENSES)){
 const learned=p.licenses.includes(license as License),missing=d.advanced&&!p.capabilities.includes('advancedCommerce');add('l:'+license,license+' license','license','Permanent individual license: '+d.gold+' Gold.',learned?'✓ Licensed':missing?'Requires Advanced Commerce':p.stock.gold<d.gold?'Unaffordable':'Available at Market or Exchange',!!missing);
 for(const b of ['market','exchange'])edges.push({from:'b:'+b,to:'l:'+license,label:'OR site'});if(d.advanced)edges.push({from:'c:advancedCommerce',to:'l:'+license,label:'AND skill'});
 for(const r of RES.filter(r=>r!=='gold'&&BUY[r as Exclude<Resource,'gold'>].license===license)){add('trade:'+r,'Trade '+resourceNames[r],r,resourcePurpose[r],learned?'✓ Licensed':'Requires license',!learned);edges.push({from:'l:'+license,to:'trade:'+r,label:'enables'})}
 }
 for(const [id,cap,art,help]of [['farmland','cultivation','makeFarmland','Create farmland'],['forest','reforestation','plantForest','Plant forest'],['bridge','bridgeEngineering','bridge','Build bridge'],['barricade','barricadeConstruction','buildBarricade','Place permanent damaging barricade'],['dismantle','barricadeDismantling','disarmTrap','Dismantle barricade'],['disarm','mechanicalTraps','disarmTrap','Disarm mechanical trap'],['disarmBomb','demolitionEngineering','disarmBomb','Disarm timed bomb'],['capture','cartography','scout','Capture landmark'],['mountainTraversal','mountaineering','scout','Traverse mountains'],['counterattack','defensiveCombat','fighter','Counterattack']] as [string,Capability,string,string][]){const missing=requirement(s,owner,cap);add('a:'+id,help,art,SKILLS[cap].effect,missing||'✓ Learned',!!missing);edges.push({from:'c:'+cap,to:'a:'+id,label:'enables'})}
 return {nodes,edges};
}
/** Connected paths in each direction, without treating sibling recipe inputs as descendants. */
export function connected(graph: FlowGraph, id: string) { const result = new Set([id]); for (const reverse of [false, true]) {
    const seen = new Set([id]), queue = [id];
    while (queue.length) {
        const at = queue.shift()!;
        for (const e of graph.edges) {
            const from = reverse ? e.to : e.from, to = reverse ? e.from : e.to;
            if (from === at && !seen.has(to)) {
                seen.add(to);
                result.add(to);
                queue.push(to);
            }
        }
    }
} return result; }
export function victoryProgress(s: State, owner: number) {
    const p = s.players[owner], landmarks = s.landmarks.filter(l => l.owner === owner).length, monument = s.buildings.some(b => b.owner === owner && b.type === 'monument' && b.ready), routes: {
        name: string;
        progress: number;
        text: string;
    }[] = [];
    if (s.config.victory.economic)
        routes.push({ name: 'Monument', progress: (Number(monument) + Math.min(p.economic, HOLD_ROUNDS) / HOLD_ROUNDS) / 2, text: `${monument ? 'Operational monument' : 'No known operational monument'} · ${p.economic}/${HOLD_ROUNDS} complete rounds` });
    if (s.config.victory.territorial)
        routes.push({ name: 'Landmarks', progress: (Math.min(1, landmarks / s.territorialThreshold) + Math.min(p.territorial, HOLD_ROUNDS) / HOLD_ROUNDS) / 2, text: `${landmarks}/${s.territorialThreshold} known owned landmarks · ${p.territorial}/${HOLD_ROUNDS} complete rounds` });
    // Elimination is authoritative via public alive flags; surviving alone also wins with military disabled.
    const opponents = s.players.filter(v => v.id !== owner), eliminated = opponents.filter(v => !v.alive).length;
    routes.push({ name: s.config.victory.military ? 'Headquarters' : 'Survival', progress: eliminated / opponents.length, text: `${eliminated}/${opponents.length} opponents eliminated` });
    return { routes, progress: s.winner === owner ? 1 : !p.alive ? 0 : Math.min(.96, Math.max(0, ...routes.map(r => r.progress))), complete: s.winner === owner };
}

/** Group every rules-defined recurring kind, including inactive zero forecasts. */
export function recurringResource(s:State,owner:number,r:Resource){
 const plan=productionPlan(s,owner),rows:{id:string;art:string;name:string;income:number;expense:number;count:number;source:boolean;sink:boolean;help:string}[]=[];
 for(const [type,def]of Object.entries(B) as [BuildingType,typeof B[BuildingType]][]){
  const source=!!(passiveOutput(s,type,1)[r]||def.recipe?.output[r]);
  const sink=!!def.recipe?.input[r]||(r==='oil'&&!!def.recipe);
  if(!source&&!sink)continue;
  const buildings=s.buildings.filter(b=>b.owner===owner&&b.type===type),ready=buildings.filter(b=>b.ready);
  rows.push({id:'building:'+type,art:'buildings/'+type,name:def.name,count:ready.length,source,sink,income:ready.reduce((n,b)=>n+(plan.outputs[b.id]?.[r]||0),0),expense:ready.reduce((n,b)=>n+(plan.inputs[b.id]?.[r]||0),0),help:def.recipe?'Requires an operational building, enabled production and all recipe inputs. Accelerated production uses extra inputs and Oil only when the extra batch succeeds.':def.terrain?'Requires an operational building and exclusively assigned adjacent '+def.terrain+' tiles.':'Requires an operational owned building.'});
 }
 for(const [type,benefit]of Object.entries(BENEFITS))if(benefit[r]){
  const count=s.landmarks.filter(l=>l.owner===owner&&l.type===type).length;
  rows.push({id:'landmark:'+type,art:'landmarks/'+type,name:type+' landmark',count,source:true,sink:false,income:count*benefit[r]!,expense:0,help:'Capture and hold this landmark with a Scout with Cartography.'});
 }
 return {income:rows.reduce((n,row)=>n+row.income,0),expense:rows.reduce((n,row)=>n+row.expense,0),net:plan.net[r],rows};
}
/** Unsigned one-time costs come directly from the same authoritative rule data. */
export function resourceSpenders(s:State,owner:number,r:Resource){
 const graph=unlockGraph(s,owner),entries:{id:string;name:string;cost:number;help:string;locked:boolean}[]=[];
 const add=(id:string,name:string,cost:number|undefined)=>{if(!cost)return;const node=graph.nodes.find(n=>n.id===id);entries.push({id,name,cost,help:name+': '+cost+' '+resourceNames[r]+'. '+(node?.help||'')+' '+(node?.status||''),locked:!!node?.locked})};
 for(const [type,d]of Object.entries(B) as [BuildingType,typeof B[BuildingType]][])add('b:'+type,d.name,buildingCost(s,type)[r]);
 for(const [type,d]of Object.entries(U) as [UnitType,typeof U[UnitType]][])add('u:'+type,d.name,unitCost(s,type)[r]);
 for(const [id,d]of Object.entries(SKILLS))add('c:'+id,d.name,d.cost[r as keyof typeof d.cost]);
 return entries;
}
