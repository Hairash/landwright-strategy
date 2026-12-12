/** Display models use the same balance definitions and projected state as the board. */
import { B, U, RES, BUY, EXCHANGE, LICENSES, TACTICS, BENEFITS, HOLD_ROUNDS, sellGold, Resource, Stock, BuildingType, UnitType, Capability, License, costText, marketLimit } from '../config/balance.js';
import { State, Building } from '../engine/state.js';
import { productionPlan, buildingCost, unitCost, passiveOutput, canAfford } from '../engine/economy.js';
export const resourceNames: Record<Resource, string> = { wood: 'Wood', food: 'Food', ore: 'Ore', planks: 'Planks', bricks: 'Bricks', metal: 'Metal', textile: 'Textile', tools: 'Tools', equipment: 'Equipment', gold: 'Gold', crystals: 'Crystals', oil: 'Oil', spices: 'Saffron', tungsten: 'Tungsten', herbs: 'Dye herbs', pearls: 'Pearls', instruments: 'Precision instruments', munitions: 'Munitions', luxuries: 'Luxury goods', alloy: 'Alloy', medicine: 'Medicine', jewelry: 'Jewelry' };
export const resourcePurpose: Record<Resource, string> = { wood: 'A basic construction material, also converted into planks and tools.', food: 'Recruits units and supplies medicine production and field hospitals.', ore: 'Builds infrastructure and is processed into bricks, metal and munitions.', planks: 'Processed timber for advanced construction, transports and ships.', bricks: 'Masonry for industry, fortifications and the Great Monument.', metal: 'Refined ore for tools, equipment, specialist goods and military units.', textile: 'Woven from farmland supplies for equipment, ships, specialists and luxury goods.', tools: 'Used for advanced construction, specialists and engineering projects.', equipment: 'Equips military units and contributes to the Great Monument.', gold: 'Pays for imports, permanent trade licenses, jewelry and commercial construction.', crystals: 'A renewable deposit processed with metal into precision instruments.', oil: 'A renewable deposit refined with ore into munitions.', spices: 'Renewable saffron combined with textile to make luxury goods.', tungsten: 'A renewable deposit combined with metal to make alloy; also builds Ballista Towers.', herbs: 'Renewable herbs combined with food to make medicine.', pearls: 'Renewable water deposits used with gold to make jewelry.', instruments: 'Precision goods used for Sentinels and the Great Monument.', munitions: 'Arms Bombardiers and timed bombs; also used in the Great Monument.', luxuries: 'Unlocks commercial development through its workshop and funds Exchanges and the Monument.', alloy: 'Used for Guardians, reinforced defenses, the Fortification Guild and the Monument.', medicine: 'Recruits Apothecaries, heals organic units and supplies hospitals and the Monument.', jewelry: 'Used for Commercial Harbors and the Great Monument.' };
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
export const capabilityBuilding = (cap: Capability) => Object.entries(B).find(([, d]) => d.grants === cap)?.[0] as BuildingType | undefined;
export function requirement(s: State, owner: number, cap?: Capability) { if (!cap || s.players[owner].capabilities.includes(cap))
    return ''; return 'Requires ' + (B[capabilityBuilding(cap)!]?.name || cap) + '.'; }
export function buildingProduction(s: State, b: Building, plan = productionPlan(s,b.owner)) { const d = B[b.type]; const nominal: Partial<Stock> = { ...(d.recipe?.output || {}), ...passiveOutput(s, b.type, plan.claims[b.id]?.length || 0) }; const status = !b.ready ? 'under construction' : d.recipe ? plan.status[b.id] || 'waiting' : 'active'; return { input: d.recipe?.input || {}, nominal, actual: Object.fromEntries(Object.entries(nominal).map(([r, n]) => [r, status === 'active' ? n : 0])) as Partial<Stock>, status }; }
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
        const locked = !!d.advanced && !p.capabilities.includes('merchants');
        add({ id: 'license:' + license, name: license + ' license', art: 'license', kind: 'operation', help: `Permanent trade permission bought at a ready Market or Commercial Exchange. ${locked ? 'Requires Merchants’ Guild.' : ''}`, status: p.licenses.includes(license as License) ? 'Already learned' : locked ? 'Requires Merchants’ Guild' : 'Available to purchase', locked, input: { gold: d.gold }, output: {}, cadence: 'once' });
    }
    for (const [type, benefit] of Object.entries(BENEFITS)) {
        if (!Object.keys(benefit).length)
            continue;
        const count = s.landmarks.filter(l => l.owner === owner && l.type === type).length;
        add({ id: 'landmark:' + type, name: type + ' landmark', art: type, kind: 'source', help: 'An Explorers Guild Scout captures by remaining until the next owner turn. Owned landmarks supply income each turn.', status: count + ' owned', locked: !p.capabilities.includes('explorers'), input: {}, output: benefit, cadence: 'per landmark / turn' });
    }
    const projects: [
        string,
        string,
        Partial<Stock>,
        Capability | undefined,
        string
    ][] = [['farmland', 'Make farmland', s.config.legacy ? {} : { wood: 2 }, 'agriculture', 'Worker project; ' + (s.config.legacy ? 1 : 3) + ' owner-turn intervals.'], ['bridge', 'Build bridge', { planks: 3, tools: 1 }, 'engineering', 'Worker project; 2 owner-turn intervals.'], ['buildBarricade', 'Build barricade', TACTICS.barricadeCost, 'engineering', 'Worker project; one owner-turn interval.'], ['placeTrap', 'Place trap', TACTICS.trapCost, 'engineering', 'Trapper action; activates next owner turn.'], ['placeBomb', 'Place timed bomb', TACTICS.bombCost, 'demolition', 'Bombardier action; explodes at end of next owner turn.'], ['heal', 'Apothecary heal', { medicine: 1 }, undefined, 'Heals an adjacent organic ally 2 HP.'], ['hospital', 'Hospital heal', { food: 2, medicine: 1 }, 'medicine', 'Heals an adjacent organic ally 2 HP, once each owner turn.']];
    for (const [art, name, input, cap, help] of projects) {
        const missing = requirement(s, owner, cap);
        add({ id: 'action:' + art, name, art: art === 'farmland' ? 'makeFarmland' : art, kind: 'operation', help: help + ' ' + missing, status: missing || 'Requires the corresponding unit or building', locked: !!missing, input, output: {}, cadence: 'per action' });
    }
    return { nodes, edges };
}
export function unlockGraph(s: State, owner: number): FlowGraph {
    const p = s.players[owner], nodes: FlowNode[] = [], edges: FlowEdge[] = [];
    const add = (id: string, name: string, art: string, help: string, locked: boolean, status: string) => nodes.push({ id, name, art, help, locked, status, kind: 'feature', input: {}, output: {}, cadence: '' });
    for (const [type, d] of Object.entries(B) as [
        BuildingType,
        typeof B[BuildingType]
    ][]) {
        const missing = s.config.legacy ? '' : requirement(s, owner, d.requires);
        add('b:' + type, d.name, type, `${d.name}. ${missing || 'Construction costs and placement rules apply.'}`, !!missing, s.buildings.some(b => b.owner === owner && b.type === type && b.ready) ? 'Operational' : missing || 'Construction available');
        if (d.requires && !s.config.legacy)
            edges.push({ from: 'c:' + d.requires, to: 'b:' + type, label: 'requires' });
        if (d.grants) {
            add('c:' + d.grants, d.grants, type, `Complete ${d.name} to learn ${d.grants} permanently.`, !p.capabilities.includes(d.grants), p.capabilities.includes(d.grants) ? '✓ Learned' : 'Requires ' + d.name);
            edges.push({ from: 'b:' + type, to: 'c:' + d.grants, label: 'completion' });
        }
        for (const u of d.recruits || [])
            edges.push({ from: 'b:' + type, to: 'u:' + u, label: 'OR recruitment site' });
    }
    for (const [type, d] of Object.entries(U) as [
        UnitType,
        typeof U[UnitType]
    ][]) {
        const missing = requirement(s, owner, d.requires);
        add('u:' + type, d.name, type, `${d.name}. Requires a ready recruiting building AND its cost${d.requires ? ' AND ' + d.requires : ''}.`, !!missing, missing || 'Recruitment available at a ready site');
        if (d.requires)
            edges.push({ from: 'c:' + d.requires, to: 'u:' + type, label: 'AND capability' });
    }
    for (const [license, d] of Object.entries(LICENSES)) {
        const learned = p.licenses.includes(license as License), missing = d.advanced && !p.capabilities.includes('merchants');
        add('l:' + license, license + ' license', 'license', `Purchase for ${d.gold} Gold at a ready Market OR Commercial Exchange${d.advanced ? ' AND Merchants’ Guild capability' : ''}.`, !learned, learned ? '✓ Learned' : missing ? 'Requires Merchants’ Guild' : `${d.gold} Gold to purchase`);
        for (const b of ['market', 'exchange'])
            edges.push({ from: 'b:' + b, to: 'l:' + license, label: 'OR site' });
        if (d.advanced)
            edges.push({ from: 'c:merchants', to: 'l:' + license, label: 'AND capability' });
        for (const r of RES.filter(r => r !== 'gold' && BUY[r as Exclude<Resource, 'gold'>].license === license)) {
            add('trade:' + r, 'Trade ' + resourceNames[r], r, `Enables buying and selling ${resourceNames[r]} at a ready market; batch limits apply.`, !learned, learned ? '✓ Licensed' : 'Requires ' + license + ' license');
            edges.push({ from: 'l:' + license, to: 'trade:' + r, label: 'enables' });
        }
    }
    for (const [id, cap, art, help] of [['farmland', 'agriculture', 'makeFarmland', 'Workers turn grassland into farmland.'], ['forest', 'engineering', 'plantForest', 'Workers plant forests.'], ['bridge', 'engineering', 'bridge', 'Workers build bridges.'], ['barricade', 'engineering', 'buildBarricade', 'Workers construct adjacent barricades.'], ['disarm','engineering','disarmTrap','Workers disarm adjacent known traps and bombs.'], ['capture', 'explorers', 'scout', 'Scouts capture landmarks by staying until next owner turn.'], ['mountainTraversal','explorers','scout','Scouts cross mountains at movement cost 1.'], ['counterattack', 'training', 'fighter', 'Fighters counterattack direct hostile strikes.']] as [
        string,
        Capability,
        string,
        string
    ][]) {
        const missing = requirement(s, owner, cap);
        const names:Record<string,string>={farmland:'Create Farmland',forest:'Plant Forest',bridge:'Build Bridge',barricade:'Place Barricade',capture:'Capture Landmark',counterattack:'Counterattack',mountainTraversal:'Mountain Traversal',disarm:'Disarm Hazards'};add('a:' + id, names[id]||id, art, help + ' ' + missing, !!missing, missing || '✓ Learned');
        edges.push({ from: 'c:' + cap, to: 'a:' + id, label: 'enables' });
    }
    return { nodes, edges };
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
