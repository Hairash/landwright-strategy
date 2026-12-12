// Frozen pre-improvement AI, commit d3c066b. Benchmark only.
import { distance, adjacent, key } from '../../dist/engine/state.js';
import { reachable } from '../../dist/engine/rules.js';
import { B, U, organic, DIRECTIONS } from '../../dist/config/balance.js';
import { disabled, immobilized, ray, footprint, deploymentError, turnIndex } from '../../dist/engine/tactics.js';
export const strategyName = (s) => { const profiles = ['exploration', 'aggression', 'defense', 'engineering', 'demolition', 'support', 'commerce']; let h = s.current; for (const c of s.config.seed)
    h = (h * 31 + c.charCodeAt(0)) >>> 0; return profiles[h % profiles.length]; };
export function specialistCandidates(s) {
    const result = [], own = s.units.filter(u => u.owner === s.current && u.pos), enemy = s.units.filter(u => u.owner !== s.current && u.pos);
    for (const u of own) {
        if (disabled(s, u) || u.work)
            continue;
        const bombs = (s.deployables || []).filter(a => a.kind === 'bomb' && !a.remembered && footprint(s, a.pos).some(p => key(p) === key(u.pos)));
        if (bombs.length && !immobilized(s, u) && !u.facing) {
            const escape = [...reachable(s, u).values()].filter(r => r.cost > 0 && bombs.every(a => !footprint(s, a.pos).some(p => key(p) === key(r.pos)))).sort((a, b) => a.cost - b.cost)[0];
            if (escape)
                result.push({ type: 'MoveUnit', id: u.id, pos: escape.pos });
        }
        if (u.attacked)
            continue;
        for (const a of s.deployables || [])
            if (!a.remembered && distance(u.pos, a.pos) === 1 && (u.type === 'worker' && s.players[u.owner].capabilities.includes('engineering') || u.type === 'bombardier' && a.kind === 'bomb' || u.type === 'trapper' && a.kind === 'trap') && (a.owner !== u.owner || a.kind === 'bomb' && footprint(s, a.pos).some(p => own.some(v => key(p) === key(v.pos)))))
                result.push({ type: 'RemoveDeployable', id: u.id, pos: a.pos });
        if (u.type === 'trapper')
            for (const v of enemy.filter(v => !U[v.type].naval && !immobilized(s, v) && distance(u.pos, v.pos) <= 2))
                result.push({ type: 'Immobilize', id: u.id, target: v.id });
        if (u.type === 'apothecary') {
            for (const v of enemy.filter(v => organic(v.type) && !disabled(s, v) && !(v.immuneUntil !== undefined && turnIndex(s, v.owner) <= v.immuneUntil) && distance(u.pos, v.pos) <= 2).sort((a, b) => (a.type === 'bombardier' ? -1 : 0) - (b.type === 'bombardier' ? -1 : 0)))
                result.push({ type: 'Disable', id: u.id, target: v.id });
            for (const v of own.filter(v => organic(v.type) && v.hp < U[v.type].hp && distance(u.pos, v.pos) === 1))
                result.push({ type: 'HealUnit', id: u.id, target: v.id });
        }
        if (u.type === 'bombardier')
            for (const pos of adjacent(s, u.pos)) {
                if (deploymentError(s, u, pos))
                    continue;
                const cells = footprint(s, pos), value = s.buildings.filter(b => b.owner !== u.owner && cells.some(p => key(p) === key(b.pos))).length * 4 + enemy.filter(v => cells.some(p => key(p) === key(v.pos))).length;
                if (value > 0 && !cells.some(p => s.buildings.some(b => b.owner === u.owner && key(b.pos) === key(p)) || own.some(v => v.id !== u.id && key(v.pos) === key(p))))
                    result.push({ type: 'PlaceTimedBomb', id: u.id, pos });
            }
        if (u.type === 'sentinel') {
            if (u.facing) {
                if (ray(s, u).target)
                    result.push({ type: 'FireSentinel', id: u.id });
                else {
                    let found = false;
                    for (const direction of Object.keys(DIRECTIONS))
                        if (direction !== u.facing && ray(s, { ...u, facing: direction }).target) {
                            result.push({ type: 'ReorientSentinel', id: u.id, direction });
                            found = true;
                        }
                    if (!found)
                        result.push({ type: 'UndeploySentinel', id: u.id });
                }
            }
            else
                for (const direction of Object.keys(DIRECTIONS))
                    if (ray(s, { ...u, facing: direction }).target)
                        result.push({ type: 'DeploySentinel', id: u.id, direction });
        }
        if (u.type === 'trapper' && enemy.some(v => distance(v.pos, u.pos) <= 4))
            for (const pos of adjacent(s, u.pos))
                if (!deploymentError(s, u, pos) && !own.some(v => v.id !== u.id && distance(v.pos, pos) <= 1))
                    result.push({ type: 'PlaceMechanicalTrap', id: u.id, pos });
        if (u.type === 'worker' && s.players[u.owner].capabilities.includes('engineering') && enemy.some(v => distance(v.pos, u.pos) <= 3))
            for (const pos of adjacent(s, u.pos))
                if (!deploymentError(s, u, pos) && !s.buildings.some(b => b.owner === u.owner && B[b.type].recruits && distance(b.pos, pos) === 1))
                    result.push({ type: 'StartBarricade', id: u.id, pos });
        if (u.type === 'guardian' && u.move > 0) {
            const vulnerable = own.filter(v => ['siege', 'sentinel', 'bombardier'].includes(v.type)).sort((a, b) => distance(a.pos, u.pos) - distance(b.pos, u.pos))[0];
            if (vulnerable && distance(u.pos, vulnerable.pos) > 1) {
                const move = [...reachable(s, u).values()].filter(r => r.cost > 0 && distance(r.pos, vulnerable.pos) === 1).sort((a, b) => a.cost - b.cost)[0];
                if (move)
                    result.push({ type: 'MoveUnit', id: u.id, pos: move.pos });
            }
        }
    }
    for (const b of s.buildings.filter(b => b.owner === s.current && b.type === 'hospital' && b.ready && !b.healed))
        for (const u of own.filter(u => organic(u.type) && u.hp < U[u.type].hp && distance(u.pos, b.pos) === 1))
            result.push({ type: 'HealAtHospital', id: b.id, target: u.id });
    return result;
}
