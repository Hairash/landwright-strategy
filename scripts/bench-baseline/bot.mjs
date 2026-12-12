// Frozen pre-improvement AI, commit d3c066b. Benchmark only.
import { candidates } from './planner.mjs';
import { project } from '../../dist/engine/vision.js';
import { B, U, moveCost } from '../../dist/config/balance.js';
import { distance, same, adjacent, tile, occupied, key, buildingAt } from '../../dist/engine/state.js';
import { execute, buildError, previewProduction, income, canPay, spawnTiles, approach, reachable } from '../../dist/engine/rules.js';
function legacyTurn(initial, budget = 36, onAction) {
    let s = initial, actions = 0;
    const owner = s.current;
    const act = (c) => { if (actions >= budget)
        return false; const r = execute(s, c); if (r.ok) {
        s = r.state;
        actions++;
        onAction?.(s);
        return true;
    } return false; };
    const mine = () => s.buildings.filter(b => b.owner === owner), units = () => s.units.filter(u => u.owner === owner && u.pos);
    const count = (t) => mine().filter(b => b.type === t).length;
    const hq = mine().find(b => b.type === 'hq');
    // Develop a self-sustaining economy; reserve room around production and recruitment sites.
    const build = (kind) => { if (actions >= budget)
        return false; let best = null, score = -Infinity; for (let y = 0; y < s.config.size; y++)
        for (let x = 0; x < s.config.size; x++) {
            const pos = { x, y };
            if (buildError(s, kind, pos))
                continue;
            if (!preservesRoutes(s, pos))
                continue;
            if (mine().some(b => B[b.type].recruits && distance(b.pos, pos) === 1 && spawnTiles(s, b).length <= 2))
                continue;
            const yieldCount = previewProduction(s, kind, pos).length;
            if (B[kind].terrain && yieldCount === 0)
                continue;
            const value = yieldCount * 20 - distance(pos, hq.pos) * .6 - adjacent(s, pos).filter(p => occupied(s, p)).length * 2;
            if (value > score) {
                score = value;
                best = pos;
            }
        } return best ? act({ type: 'BuildBuilding', kind, pos: best }) : false; };
    for (const b of [...mine()])
        if (b.pending?.blocked) {
            const spawn = spawnTiles(s, b)[0];
            if (spawn)
                act({ type: 'SelectRecruitmentSpawn', id: b.id, pos: spawn });
        }
    const inc = income(s, owner);
    if (count('lumber') < 2 && inc.wood < 10)
        build('lumber');
    if (count('farm') < 1)
        build('farm');
    if (count('mine') < 1)
        build('mine');
    if (count('smelter') < 2 && count('mine'))
        build('smelter');
    if (count('market') < 1 && count('smelter'))
        build('market');
    if (count('barracks') < 1 && inc.wood >= 4)
        build('barracks');
    if (count('workshop') < 1 && count('smelter') && s.players[owner].stock.metal >= 5)
        build('workshop');
    // Terrain improvements serve nearby extraction buildings, never consume resource tiles blindly.
    for (const u of [...units()].filter(u => u.type === 'worker' && !u.work && u.move > 0)) {
        let worked = false;
        for (const b of mine().filter(b => b.type === 'lumber' || b.type === 'farm')) {
            if (distance(u.pos, b.pos) === 1 && tile(s, u.pos) === 'grass') {
                if (b.type === 'lumber' && !preservesRoutes(s, u.pos))
                    continue;
                worked = act({ type: 'TransformTerrain', id: u.id, terrain: b.type === 'lumber' ? 'forest' : 'farmland' });
                break;
            }
        }
        if (!worked) {
            const candidates = mine().filter(b => b.type === 'lumber' || b.type === 'farm').flatMap(b => adjacent(s, b.pos)).filter(p => tile(s, p) === 'grass' && !occupied(s, p));
            candidates.sort((a, b) => distance(a, u.pos) - distance(b, u.pos));
            const target = candidates[0];
            if (target) {
                const p = approach(s, u, target);
                if (p)
                    act({ type: 'MoveUnit', id: u.id, pos: p });
                const fresh = s.units.find(v => v.id === u.id);
                if (fresh.pos && distance(fresh.pos, target) === 1) {
                    const r = execute(s, { type: 'MoveUnit', id: fresh.id, pos: target });
                    if (r.ok)
                        act({ type: 'MoveUnit', id: fresh.id, pos: target });
                }
            }
        }
    }
    // Market exchanges reserve enough food, wood and metal for development and monument costs.
    if (s.config.victory.economic)
        for (const b of mine().filter(b => b.type === 'market' && b.ready)) {
            while ((s.buildings.find(x => x.id === b.id)?.trade || 0) < 3 && s.players[owner].stock.gold < 30) {
                const stock = s.players[owner].stock;
                const r = stock.food > 40 ? 'food' : stock.ore > 12 ? 'ore' : stock.wood > 50 ? 'wood' : stock.metal > 22 ? 'metal' : null;
                if (!r || !act({ type: 'TradeResource', id: b.id, resource: r }))
                    break;
            }
        }
    if (s.config.victory.economic && count('monument') === 0)
        build('monument');
    for (const b of [...mine()].filter(b => b.ready && !b.pending && !b.recruited)) {
        let type = null;
        if (b.type === 'barracks' && units().filter(u => u.type === 'fighter').length < 5)
            type = 'fighter';
        if (b.type === 'workshop' && units().filter(u => u.type === 'siege').length < 3 && s.players[owner].stock.metal >= (s.config.victory.economic ? 24 : 3))
            type = 'siege';
        if (type && canPay(s.players[owner].stock, U[type].cost)) {
            const sp = spawnTiles(s, b).sort((a, b) => distance(b, hq.pos) - distance(a, hq.pos))[0];
            if (sp)
                act({ type: 'RecruitUnit', id: b.id, kind: type, pos: sp });
        }
    }
    for (const original of [...units()].filter(u => u.type === 'fighter' || u.type === 'siege')) {
        let u = s.units.find(u => u.id === original.id);
        if (!u?.pos)
            continue;
        const attack = () => { u = s.units.find(v => v.id === original.id); if (!u?.pos || u.attacked)
            return false; const targets = u.type === 'fighter' ? s.units.filter(t => t.pos && t.owner !== owner && distance(t.pos, u.pos) === 1) : s.buildings.filter(t => t.owner !== owner && distance(t.pos, u.pos) <= 2); targets.sort((a, b) => a.hp - b.hp); return targets.length ? act({ type: u.type === 'fighter' ? 'AttackUnit' : 'AttackBuilding', id: u.id, target: targets[0].id }) : false; };
        if (attack())
            continue;
        const threats = s.units.filter(t => t.pos && t.owner !== owner).sort((a, b) => distance(a.pos, u.pos) - distance(b.pos, u.pos));
        const targets = u.type === 'fighter' ? (threats.length ? threats.map(t => t.pos) : s.config.victory.territorial ? s.landmarks.filter(l => l.owner !== owner).map(l => l.pos) : s.buildings.filter(b => b.owner !== owner && b.type === 'hq').map(b => b.pos)) : s.buildings.filter(b => b.owner !== owner).sort((a, b) => (a.type === 'hq' ? 0 : 1) - (b.type === 'hq' ? 0 : 1)).map(b => b.pos);
        if (!targets.length && u.type === 'fighter')
            targets.push(...s.units.filter(t => t.owner !== owner && t.pos).map(t => t.pos));
        targets.sort((a, b) => distance(a, u.pos) - distance(b, u.pos));
        for (const target of targets) {
            const p = approach(s, u, target, u.type === 'siege' ? 2 : 1);
            if (p) {
                act({ type: 'MoveUnit', id: u.id, pos: p });
                break;
            }
        }
        u = s.units.find(v => v.id === original.id);
        if (u?.pos && u.type === 'fighter') {
            const landmark = s.landmarks.find(l => l.owner !== owner && distance(l.pos, u.pos) === 1 && !occupied(s, l.pos));
            if (landmark)
                act({ type: 'MoveUnit', id: u.id, pos: landmark.pos });
        }
        if (u?.pos && u.type === 'fighter' && u.move > 0 && !u.attacked) {
            const siege = s.units.filter(v => v.owner === owner && v.type === 'siege' && v.pos);
            const spacing = (p) => Math.min(6, ...siege.map(v => distance(v.pos, p)));
            if (siege.length && spacing(u.pos) <= 2) {
                const currentSpacing = spacing(u.pos);
                const choices = [...reachable(s, u).values()].filter(v => v.cost > 0 && spacing(v.pos) > currentSpacing).sort((a, b) => spacing(b.pos) - spacing(a.pos));
                if (choices.length)
                    act({ type: 'MoveUnit', id: u.id, pos: choices[0].pos });
            }
        }
        attack();
    }
    if (s.winner === null && s.current === owner) {
        const end = execute(s, { type: 'EndTurn' });
        if (end.ok) {
            s = end.state;
            onAction?.(s);
        }
        else
            throw Error(end.error);
    }
    return { state: s, actions };
}
// Reject bot construction that splits a passable region or seals a narrow lane.
function preservesRoutes(s, pos) { const neighbors = adjacent(s, pos).filter(p => moveCost(tile(s, p)) === 1 && !buildingAt(s, p)); if (neighbors.length < 2)
    return false; const seen = new Set(), queue = [neighbors[0]]; while (queue.length) {
    const p = queue.pop(), k = key(p);
    if (seen.has(k) || same(p, pos) || buildingAt(s, p) || moveCost(tile(s, p)) !== 1)
        continue;
    seen.add(k);
    for (const q of adjacent(s, p))
        if (!seen.has(key(q)))
            queue.push(q);
} return neighbors.every(p => seen.has(key(p))); }
export function nextBotCommand(state, failed = new Set()) { const known = project(state, state.current); return candidates(known).find(c => !failed.has(JSON.stringify(c))) || { type: 'EndTurn' }; }
export function botTurn(initial, budget = 30, onAction) { if (initial.config.legacy)
    return legacyTurn(initial, budget, onAction); let state = initial, actions = 0, attempts = 0; const owner = state.current, failed = new Set(); while (state.winner === null && state.current === owner && actions < budget && attempts < budget * 3) {
    attempts++;
    const command = nextBotCommand(state, failed), r = execute(state, command);
    if (!r.ok) {
        failed.add(JSON.stringify(command));
        continue;
    }
    state = r.state;
    onAction?.(state);
    if (command.type === 'EndTurn')
        return { state, actions };
    actions++;
} if (state.winner === null && state.current === owner) {
    const r = execute(state, { type: 'EndTurn' });
    if (r.ok) {
        state = r.state;
        onAction?.(state);
    }
} return { state, actions }; }
