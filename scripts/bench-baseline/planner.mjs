// Frozen pre-improvement AI, commit d3c066b. Benchmark only.
import { specialistCandidates, strategyName } from './specialists.mjs';
import { ADVANCED, BUY, marketLimit } from '../../dist/config/balance.js';
import { distance, key, adjacent, tile, occupied, same } from '../../dist/engine/state.js';
import { reachable, approach, buildError, spawnTiles, canPay, previewProduction, travelCost, income, assignments } from '../../dist/engine/rules.js';
import { B, U, RES } from '../../dist/config/balance.js';
import { unitCost } from '../../dist/engine/economy.js';
// This function receives only an observer projection. It never accepts authoritative hidden state.
export function candidates(s) {
    const result = [], owner = s.current, p = s.players[owner], own = s.buildings.filter(b => b.owner === owner), units = s.units.filter(u => u.owner === owner && u.pos), hq = own.find(b => b.type === 'hq');
    if (!hq)
        return [{ type: 'EndTurn' }];
    result.push(...specialistCandidates(s));
    const count = (type) => own.filter(b => b.type === type).length;
    const sites = (kind) => { let best, bestScore = -Infinity; for (let y = 0; y < s.config.size; y++)
        for (let x = 0; x < s.config.size; x++) {
            const pos = { x, y };
            if (buildError(s, kind, pos))
                continue;
            const yieldCount = previewProduction(s, kind, pos).length;
            if (kind === 'weaver' && !adjacent(s, pos).some(q => ['grass', 'farmland'].includes(tile(s, q)) && !occupied(s, q) && !own.some(b => b.type === 'farm' && distance(b.pos, q) === 1)))
                continue;
            if (B[kind].deposit && yieldCount === 0)
                continue;
            if (B[kind].terrain && yieldCount === 0 && kind !== 'farm' && kind !== 'weaver')
                continue;
            if (own.some(b => B[b.type].recruits && distance(b.pos, pos) === 1 && spawnTiles(s, b).length <= 1))
                continue;
            const open = adjacent(s, pos).filter(q => !occupied(s, q) && tile(s, q) === 'grass').length;
            const score = yieldCount * 20 + open - distance(hq.pos, pos) * .8;
            if (score > bestScore) {
                bestScore = score;
                best = pos;
            }
        } return best; };
    const build = (kind, max = 1) => { if (count(kind) >= max)
        return; const pos = sites(kind); if (pos)
        result.push({ type: 'BuildBuilding', kind, pos }); };
    for (const b of own)
        if (b.pending?.blocked) {
            const pos = spawnTiles(s, b)[0];
            if (pos)
                result.push({ type: 'SelectRecruitmentSpawn', id: b.id, pos });
        }
    // Attack only known targets, and respect specialist roles/counterattack unlocks.
    for (const u of units.filter(u => !u.attacked && !u.work)) {
        if (u.type === 'fighter') {
            const enemy = s.units.filter(t => t.owner !== owner && t.pos && distance(t.pos, u.pos) === 1).sort((a, b) => a.hp - b.hp)[0];
            if (enemy)
                result.push({ type: 'AttackUnit', id: u.id, target: enemy.id });
        }
        if (u.type === 'siege') {
            const b = s.buildings.filter(b => b.owner !== owner && !b.remembered && distance(b.pos, u.pos) <= 2).sort((a, b) => (a.type === 'hq' ? 0 : 1) - (b.type === 'hq' ? 0 : 1) || a.hp - b.hp)[0];
            if (b)
                result.push({ type: 'AttackBuilding', id: u.id, target: b.id });
        }
        if (u.type === 'warship') {
            const enemy = s.units.find(t => t.owner !== owner && t.pos && distance(t.pos, u.pos) <= 3 && !units.some(friend => distance(friend.pos, t.pos) <= 1));
            if (enemy)
                result.push({ type: 'AttackArea', id: u.id, pos: enemy.pos });
        }
    }
    const earlyProfile = strategyName(s);
    if (earlyProfile === 'aggression' && p.stock.wood >= 12 && p.stock.ore >= 5)
        build('workshop');
    const inc = income(s, owner);
    if (inc.food < 4)
        build('fishery', 2);
    if (inc.wood < 8)
        build('lumber', 3);
    if (inc.ore < 4)
        build('mine', 2);
    if (!p.capabilities.includes('agriculture'))
        build('agriculture');
    // Terrain development creates at least one farm and one weaver supply without natural farmland.
    if (p.capabilities.includes('agriculture')) {
        if (inc.food < 3)
            build('farm');
        build('weaver');
        for (const u of units.filter(u => u.type === 'worker' && !u.work && u.move > 0)) {
            const claims = assignments(s);
            const producers = own.filter(b => (b.type === 'farm' || b.type === 'weaver') && (claims[b.id]?.length || 0) < 2).sort((a, b) => (a.type === 'weaver' ? 1 : 0) - (b.type === 'weaver' ? 1 : 0));
            for (const b of producers) {
                if (distance(u.pos, b.pos) === 1 && tile(s, u.pos) === 'grass' && !own.some(other => other.id < b.id && ['farm', 'weaver'].includes(other.type) && distance(other.pos, u.pos) === 1) && !s.landmarks.some(l => same(l.pos, u.pos))) {
                    result.push({ type: 'TransformTerrain', id: u.id, terrain: 'farmland' });
                    break;
                }
                const targets = adjacent(s, b.pos).filter(pos => tile(s, pos) === 'grass' && !occupied(s, pos) && !own.some(other => other.id < b.id && ['farm', 'weaver'].includes(other.type) && distance(other.pos, pos) === 1) && !s.landmarks.some(l => same(l.pos, pos)));
                for (const target of targets) {
                    const direct = reachable(s, u).get(key(target));
                    const pos = direct?.cost ? target : approach(s, u, target);
                    if (pos) {
                        result.push({ type: 'MoveUnit', id: u.id, pos });
                        break;
                    }
                }
            }
        }
    }
    build('smelter');
    if (p.stock.wood >= 14)
        build('watermill');
    if (!count('watermill'))
        build('sawmill');
    if (p.stock.ore >= 6 && (!['archipelago', 'sea', 'river'].includes(s.config.mapType || '') || count('shipyard')))
        build('masonry');
    const maritimeFirst = ['archipelago', 'sea', 'river'].includes(s.config.mapType || '');
    if ((!maritimeFirst || count('shipyard')) && (count('sawmill') || count('watermill')))
        build('toolmaker');
    if ((!maritimeFirst || count('shipyard')) && count('weaver') && count('masonry'))
        build('armory');
    const profile = strategyName(s), opportunities = (s.deposits || []).slice().sort((a, b) => distance(a.pos, hq.pos) - distance(b.pos, hq.pos));
    const preferred = profile === 'demolition' ? 'oil' : profile === 'defense' ? 'tungsten' : profile === 'support' ? 'herbs' : profile === 'commerce' ? 'spices' : profile === 'engineering' ? 'crystals' : opportunities[0]?.resource;
    const chosen = opportunities.find(d => d.resource === preferred) || opportunities[0];
    const branches = { crystals: ['crystalMine', 'precision'], oil: ['oilWell', 'refinery'], spices: ['spiceGarden', 'luxury'], tungsten: ['tungstenMine', 'alloyForge'], herbs: ['herbGarden', 'apothecaryGuild'], pearls: ['pearlCollector', 'jeweler'] };
    if (chosen && p.stock.wood >= 10) {
        const [extractor, processor] = branches[chosen.resource];
        build(extractor);
        if (p.stock[chosen.resource] >= 2)
            build(processor);
    }
    if (p.capabilities.includes('alloy'))
        build('fortification');
    if (p.capabilities.includes('fortification') && s.units.some(u => u.owner !== owner && u.pos && distance(u.pos, hq.pos) < 7))
        build('ballista', 2);
    if (p.capabilities.includes('medicine'))
        build('hospital');
    if (p.capabilities.includes('luxury'))
        build('exchange');
    if (p.capabilities.includes('jewelry'))
        build('harbor');
    if (s.config.victory.economic && p.stock.gold >= 6)
        build('merchants');
    if (!['exploration', 'commerce'].includes(profile) && !p.capabilities.includes('training') && p.stock.food >= 10)
        build('training');
    if (!['exploration', 'commerce'].includes(profile) && p.stock.food >= 12)
        build('barracks');
    if (!['exploration', 'commerce'].includes(profile) && p.stock.ore >= 5)
        build('workshop');
    if (p.stock.textile >= 3 && p.stock.planks >= 8)
        build('shipyard');
    if (p.stock.tools >= 3 && p.stock.bricks >= 6 && !p.capabilities.includes('engineering'))
        build('engineering');
    if (p.stock.tools >= 2 && p.stock.textile >= 4 && !p.capabilities.includes('explorers'))
        build('explorers');
    if (s.config.victory.economic) {
        build('market');
        for (const b of own.filter(b => ['market', 'exchange'].includes(b.type) && b.ready && b.trade < marketLimit(b.type))) {
            if (p.stock.gold >= 10 && p.stock.textile > 12 && !p.licenses.includes('textile'))
                result.push({ type: 'PurchaseTradeLicense', id: b.id, license: 'textile' });
            const resource = p.licenses.includes('textile') && p.stock.textile > 17 ? 'textile' : p.stock.ore > 12 ? 'ore' : p.stock.food > 38 ? 'food' : p.stock.wood > 48 ? 'wood' : null;
            if (resource)
                result.push({ type: 'TradeResource', id: b.id, resource });
        }
        for (const b of own.filter(b => ['market', 'exchange'].includes(b.type) && b.ready && b.trade < marketLimit(b.type))) {
            if (p.capabilities.includes('merchants') && !p.licenses.includes('specialized') && p.stock.gold >= 60)
                result.push({ type: 'PurchaseTradeLicense', id: b.id, license: 'specialized' });
            if (p.licenses.includes('specialized'))
                for (const r of ADVANCED)
                    if (p.stock[r] < (B.monument.cost[r] || 0) && p.stock.gold >= BUY[r].gold + 50)
                        result.push({ type: 'TradeResource', id: b.id, resource: r, direction: 'buy' });
            for (const r of ADVANCED)
                if (p.licenses.includes('specialized') && p.stock[r] > (B.monument.cost[r] || 0) + 2)
                    result.push({ type: 'TradeResource', id: b.id, resource: r, direction: 'sell' });
        }
        if (p.stock.gold >= 50)
            build('monument');
    }
    // Pause expensive processing when reserves are too low; resume after extraction replenishes them.
    for (const b of own.filter(b => b.ready && B[b.type].recipe)) {
        let shouldRun = b.enabled !== false;
        const recipe = B[b.type].recipe;
        const target = B[b.type].recipe.stage === 2 ? { resource: Object.keys(B[b.type].recipe.output)[0], max: 12 } : b.type === 'toolmaker' ? { resource: 'tools', max: 5 } : b.type === 'armory' ? { resource: 'equipment', max: 4 } : b.type === 'masonry' ? { resource: 'bricks', max: 12 } : b.type === 'smelter' ? { resource: 'metal', max: 24 } : { resource: 'planks', max: 20 };
        if (s.config.victory.economic && !count('monument'))
            target.max = Math.max(target.max, (B.monument.cost[target.resource] || 0) + 3);
        if (p.stock[target.resource] >= target.max || (recipe.input.wood && p.stock.wood < 6) || (b.type === 'toolmaker' && p.stock.metal < 3) || (b.type === 'armory' && (p.stock.metal < 6 || p.stock.textile < 3)))
            shouldRun = false;
        else if (!shouldRun && p.stock[target.resource] < target.max - 2 && RES.every(r => p.stock[r] >= (recipe.input[r] || 0) + (r === 'wood' ? 12 : r === 'metal' ? 6 : 0)))
            shouldRun = true;
        if ((b.enabled !== false) !== shouldRun)
            result.push({ type: 'ToggleProduction', id: b.id });
    }
    for (const b of own.filter(b => b.ready && !b.pending && !b.recruited)) {
        let type;
        if (b.type === 'hq' && units.filter(u => u.type === 'scout').length < (p.capabilities.includes('explorers') ? 3 : 1) && p.stock.food >= 8)
            type = 'scout';
        if (b.type === 'barracks' && p.capabilities.includes('fortification') && !units.some(u => u.type === 'guardian'))
            type = 'guardian';
        else if (b.type === 'barracks' && units.filter(u => u.type === 'fighter').length < 3 && p.stock.food >= 14)
            type = 'fighter';
        if (b.type === 'workshop' && units.filter(u => u.type === 'siege').length < 2 && p.stock.ore >= 6)
            type = 'siege';
        if (b.type === 'shipyard' && !units.some(u => u.type === 'transportShip'))
            type = 'transportShip';
        else if (b.type === 'shipyard' && units.filter(u => u.type === 'warship').length < 1 && p.stock.equipment >= 3)
            type = 'warship';
        if (b.type === 'workshop' && p.capabilities.includes('demolition') && !units.some(u => u.type === 'bombardier'))
            type = 'bombardier';
        else if (b.type === 'workshop' && p.capabilities.includes('engineering') && !units.some(u => u.type === 'trapper'))
            type = 'trapper';
        if (b.type === 'apothecaryGuild' && !units.some(u => u.type === 'apothecary'))
            type = 'apothecary';
        if (b.type === 'precision' && !units.some(u => u.type === 'sentinel'))
            type = 'sentinel';
        if (type && canPay(p.stock, unitCost(s, type))) {
            const pos = spawnTiles(s, b, type).sort((a, b) => distance(b, hq.pos) - distance(a, hq.pos))[0];
            if (pos)
                result.push({ type: 'RecruitUnit', id: b.id, kind: type, pos });
        }
    }
    // Ground passengers move to a transport's coast, embark, cross visible frontier water, and disembark.
    for (const t of units.filter(u => U[u.type].capacity)) {
        const capacity = U[t.type].capacity;
        if (t.passengers.length) {
            const passengers = t.passengers.map(id => s.units.find(u => u.id === id)).filter(Boolean);
            for (const passenger of passengers) {
                const targets = adjacent(s, t.pos).filter(pos => !occupied(s, pos) && Number.isFinite(travelCost(s, passenger, pos)) && distance(pos, hq.pos) >= 6);
                if (targets.length)
                    result.push({ type: 'UnloadTransport', id: t.id, passenger: passenger.id, pos: targets[0] });
            }
        }
        if (t.passengers.length) {
            const destinations = [...reachable(s, t).values()].filter(r => r.cost > 0 && distance(r.pos, hq.pos) > distance(t.pos, hq.pos)).sort((a, b) => distance(b.pos, hq.pos) - distance(a.pos, hq.pos));
            if (destinations[0])
                result.push({ type: 'MoveUnit', id: t.id, pos: destinations[0].pos });
        }
        if (!t.passengers.length && distance(t.pos, hq.pos) > 6) {
            const shore = [];
            for (let y = 0; y < s.config.size; y++)
                for (let x = 0; x < s.config.size; x++) {
                    const pos = { x, y };
                    if (tile(s, pos) === 'water' && distance(pos, hq.pos) <= 4)
                        shore.push(pos);
                }
            shore.sort((a, b) => distance(a, t.pos) - distance(b, t.pos));
            for (const target of shore) {
                const pos = approach(s, t, target, 0);
                if (pos) {
                    result.push({ type: 'MoveUnit', id: t.id, pos });
                    break;
                }
            }
        }
        if (t.passengers.length < capacity)
            for (const u of units.filter(u => !U[u.type].naval && !U[u.type].capacity && !u.work && u.move > 0 && distance(u.pos, hq.pos) < 6 && !s.landmarks.some(l => l.capture?.unit === u.id))) {
                if (distance(u.pos, t.pos) === 1)
                    result.push({ type: 'LoadTransport', id: u.id, transport: t.id });
                else if (!t.passengers.length) {
                    const pos = approach(s, u, t.pos);
                    if (pos)
                        result.push({ type: 'MoveUnit', id: u.id, pos });
                }
            }
    }
    // Extend a bridge when a capable worker sees adjacent water and no ship can help.
    if (p.capabilities.includes('engineering'))
        for (const u of units.filter(u => u.type === 'worker' && !u.work && u.move > 0))
            for (const pos of adjacent(s, u.pos).filter(pos => tile(s, pos) === 'water' && !occupied(s, pos) && !s.bridges.includes(key(pos))))
                result.push({ type: 'StartBridgeConstruction', id: u.id, pos });
    for (const u of units.filter(u => !u.work && u.move > 0)) {
        if (U[u.type].capacity && !u.passengers.length)
            continue;
        if (u.type === 'guardian' && units.some(v => ['siege', 'sentinel', 'bombardier'].includes(v.type) && v.pos && distance(u.pos, v.pos) === 1))
            continue;
        if (u.type === 'scout' && s.landmarks.some(l => l.capture?.unit === u.id))
            continue;
        let targets = [];
        if (u.type === 'scout' && p.capabilities.includes('explorers'))
            targets = s.landmarks.filter(l => l.owner !== owner).map(l => l.pos);
        if (u.type === 'siege' || u.type === 'bombardier')
            targets = s.buildings.filter(b => b.owner !== owner && !b.remembered).map(b => b.pos);
        if (u.type === 'fighter' && !targets.length)
            targets = s.units.filter(t => t.owner !== owner && t.pos).map(t => t.pos);
        targets.sort((a, b) => distance(a, u.pos) - distance(b, u.pos));
        for (const target of targets) {
            if (reachable(s, u).get(key(target))?.cost)
                result.push({ type: 'MoveUnit', id: u.id, pos: target });
            const pos = approach(s, u, target, u.type === 'siege' || u.type === 'bombardier' ? 2 : 1);
            if (pos)
                result.push({ type: 'MoveUnit', id: u.id, pos });
        }
        if (u.type === 'worker' && p.capabilities.includes('agriculture') && !U[u.type].naval)
            continue;
        const known = s.knowledge[owner];
        let best, bestScore = -Infinity;
        for (const r of reachable(s, u).values()) {
            if (!r.cost)
                continue;
            let unknown = 0;
            for (let y = Math.max(0, r.pos.y - 4); y <= Math.min(s.config.size - 1, r.pos.y + 4); y++)
                for (let x = Math.max(0, r.pos.x - 4); x <= Math.min(s.config.size - 1, r.pos.x + 4); x++)
                    if (!known.cells[y * s.config.size + x] && distance(r.pos, { x, y }) <= 4)
                        unknown++;
            const score = unknown * 5 + distance(r.pos, hq.pos) * .1;
            if (score > bestScore && unknown > 0) {
                best = r.pos;
                bestScore = score;
            }
        }
        if (best)
            result.push({ type: 'MoveUnit', id: u.id, pos: best });
    }
    result.push({ type: 'EndTurn' });
    return result;
}
