import {artIcon} from '../assets/art/index.js';
import {uiIcon} from './chrome.js';
import {recurringResource,resourceSpenders} from './economy-model.js';
import { B, U, RES, COLORS, Resource, BuildingType, UnitType, Stock, costText } from '../config/balance.js';
import { State, Unit, Building } from '../engine/state.js';
import { icon,graphIcon,abilityIcon } from './icons.js';
import { showHelp, dismissHelp } from './tooltips.js';
import { economyGraph, unlockGraph, connected, resourceNames, resourcePurpose, buildingProduction, victoryProgress, FlowNode, FlowGraph, requirement } from './economy-model.js';
export const html = (value: unknown) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const quantity = (stock: Partial<Stock>, sign = '') => Object.entries(stock).map(([r, n]) => `<button class="quantity" data-help="${html(`${resourceNames[r as Resource]}: ${sign}${n}`)}" aria-label="${html(`${resourceNames[r as Resource]} ${sign}${n}`)}">${icon(r)}<strong>${sign}${n}</strong></button>`).join('');
export function inspectStats(root: HTMLElement) { root.querySelectorAll<HTMLElement>('.quantity,[data-stat]').forEach(el => el.onclick = () => { const r = el.getBoundingClientRect(); showHelp(el.dataset.help || el.getAttribute('aria-label') || '', r.left, r.top); }); }
export function productionMarkup(s:State,b:Building){
 const d=buildingProduction(s,b),def=B[b.type];
 if(b.owner!==(s.observer??s.current)||b.remembered)return `<div class="production-inspector unknown-production" data-help="Enemy inputs and production are unknown.">${icon('visibility')}<span class="sr-only">Production unknown</span></div>`;
 if(!Object.keys(d.nominal).length)return '';
 const input=d.consumed,output=Object.fromEntries(Object.keys(d.nominal).map(r=>[r,d.actual[r as Resource]||0]));
 const source=def.terrain?`<button data-stat class="terrain-source" data-help="${html((s.projection?'Known assigned ':'Assigned ')+def.terrain+' tiles: '+(s.buildings.some(v=>v.id===b.id)?Object.values(d.nominal).reduce((a,n)=>a+(n||0),0)/(def.rate||1):0)+'. Shared claims and ordinary terrain extraction rules apply.')}">${icon('terrain/'+def.terrain)}<strong>${Object.values(d.nominal).reduce((a,n)=>a+(n||0),0)/(def.rate||1)}</strong></button>`:'';
 const help=`${def.name}. ${d.status}. Required inputs ${costText(d.input)||'none'}. Actual inputs ${costText(d.consumed)||'none'}. Actual output ${costText(d.actual)||'none'}. Missing ${costText(d.missing)||'none'}. Mode ${b.mode||'normal'}; ${d.batches} batches.`;
 return `<div class="production-inspector production-flow ${d.status.includes('starved')||d.status==='paused'?'muted-production':''}" data-help="${html(help)}"><div class="flow-input">${source}${quantity(input,'−')||(!source?'—':'')}</div>${uiIcon('arrow')}<button data-stat class="production-center" aria-label="${html(help)}" data-help="${html(help)}">${artIcon('buildings/'+b.type,b.owner)}</button>${uiIcon('arrow')}<div class="flow-output">${quantity(output,'+')||'—'}</div><span class="sr-only actual-production">Actual ${html(d.status)} · ${d.batches} batches</span></div>`;
}
export function unitAbilities(s: State, u: Unit) { const cap = s.players[u.owner].capabilities; const features: [
    string,
    string,
    string,
    string?
][] = []; if (u.type === 'worker') {
    features.push(['farmland', 'Create Farmland', s.config.legacy?'Workers create farmland for free in one owner-turn interval.':'Workers create farmland; 2 Wood and 3 owner-turn intervals.', 'cultivation'], ['forest', 'Plant Forest', 'Workers plant forests in 2 owner-turn intervals.', 'reforestation'], ['bridge', 'Build Bridge', 'Workers bridge adjacent water; 3 Planks, 1 Tool and 2 owner-turn intervals.', 'bridgeEngineering'], ['barricade', 'Place Barricade', 'Workers construct permanent, damaging barricades for 2 Wood.', 'barricadeConstruction'], ['disarm','Dismantle Barricades','Workers dismantle adjacent barricades of any owner.','barricadeDismantling']);
} if (u.type === 'scout')
    features.push(['capture', 'Capture Landmark', 'Scouts capture landmarks by staying until next owner turn.', 'cartography'], ['mountainTraversal','Mountain Traversal','Scouts cross mountains at movement cost 1.','mountaineering']); if (u.type === 'fighter')
    features.push(['counterattack', 'Counterattack', 'Fighters retaliate against direct hostile strikes.', 'defensiveCombat']); if (['guardian', 'trapper', 'bombardier', 'apothecary', 'sentinel', 'warship', 'siege'].includes(u.type))
    features.push([u.type, 'Special ability', ({ guardian: 'Intercepts one direct strike against an adjacent ally per round.', trapper: 'Places and disarms mechanical traps for 1 Metal and 1 Tool; 2 HP and immobilization on entry, any owner.', bombardier: 'Places delayed cross-shaped bombs for 2 Explosives; 6 damage per cell, including allies.', apothecary: 'Disables organic enemies in range 2 or heals adjacent organic allies for 1 Herbs.', sentinel: 'Deploys facing a direction, then fires on a later turn along a visible unobstructed ray.', warship: 'Bombards any visible cell in range 3: unit at center 2 damage, adjacent 1; includes friendly fire.', siege: 'Attacks buildings in range 2 for 4 base damage.' } as Record<string, string>)[u.type]]); return `<div class="ability-row">${features.map(([art, name, help, requires]) => { const locked = !!requires && !cap.includes(requires as typeof cap[number]), missing = locked ? requirement(s, u.owner, requires as typeof cap[number]) : ''; return `<button class="ability ${locked ? 'locked' : ''}" data-stat aria-label="${html(name)}" data-help="${html(help + ' ' + missing)}">${['farmland','forest','bridge','barricade','disarm','capture','mountainTraversal','counterattack'].includes(art)?abilityIcon(art):icon('units/'+art)}${locked ? `<span class="padlock" aria-label="Locked">${uiIcon('lock')}</span>` : ''}<span class="sr-only">${html(name)}</span></button>`; }).join('')}</div>`; }
let economyOpener:Element|null=null;
function modal(markup: string) { const active=document.activeElement;if(!active?.closest('.overlay'))economyOpener=active;document.querySelector('.overlay')?.remove(); dismissHelp(); const previous = economyOpener; const root = document.createElement('div'); root.className = 'overlay economy-overlay';const remove=root.remove.bind(root);root.remove=()=>{dismissHelp();remove();if(previous instanceof HTMLElement&&previous.isConnected)previous.focus()}; root.addEventListener('keydown', e => { if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    root.remove();
    if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus();
} }); root.innerHTML = `<section class="dialog parchment" role="dialog" aria-modal="true">${markup}</section>`; document.body.append(root);const existingClose=root.querySelector<HTMLButtonElement>('[data-close]');if(existingClose){existingClose.classList.add('panel-close');existingClose.setAttribute('aria-label',existingClose.getAttribute('aria-label')||'Close panel');existingClose.dataset.help='Close panel';existingClose.innerHTML=uiIcon('close')}if(!existingClose){const close=document.createElement('button');close.className='panel-close';close.dataset.close='';close.setAttribute('aria-label','Close panel');close.dataset.help='Close panel';close.innerHTML=uiIcon('close');close.onclick=()=>root.remove();root.querySelector('.dialog')!.prepend(close)}return root; }
function nodeMarkup(n: FlowNode) { return `<button class="flow-card ${n.kind} ${n.locked ? 'locked' : ''} ${/Developing/.test(n.status)?'developing':/Unaffordable|Insufficient/.test(n.status)?'unaffordable':/✓|Operational/.test(n.status)?'learned':'available'}" data-node="${html(n.id)}" data-help="${html(n.help + ' ' + n.status)}" aria-label="${html(n.name + ': ' + n.status)}">${graphIcon(n.id,n.art)}${n.locked ? `<span class="padlock" aria-label="Locked">${uiIcon('lock')}</span>` : /✓|Operational/.test(n.status)?`<span class="fulfilled" aria-label="Fulfilled">${uiIcon('learned')}</span>`:''}<strong>${html(n.name)}</strong><small>${html(n.status)}</small></button>`; }
export function resourceDetail(s:State,owner:number,r:Resource,openGraph:(kind:'network'|'unlocks',focus?:string)=>void,read?:()=>State){
 const ledger=recurringResource(s,owner,r),signed=(n:number)=>n<0?'−'+Math.abs(n):'+'+n;
 const row=(entry:typeof ledger.rows[number],income:boolean)=>`<button class="ledger-row ${(income?entry.income:entry.expense)?'':'is-dormant'}" data-stat data-source="${entry.id}" aria-label="${html(entry.name)}" data-help="${html(entry.name+': '+(income?'+':'−')+(income?entry.income:entry.expense)+' '+resourceNames[r]+' per owner turn. '+entry.count+' operational. '+entry.help+' Actual forecast with current assignments, production modes, shared stock and available inputs.')}">${icon(entry.art)}<small>×${entry.count}</small><span>${icon('resources/'+r)}<strong>${income?'+':'−'}${income?entry.income:entry.expense}</strong></span></button>`;
 const root=modal(`<div class="detail-heading"><button data-stat class="resource-heading-icon" aria-label="${resourceNames[r]}" data-help="${html(resourcePurpose[r])}">${icon('resources/'+r)}</button><h2 class="sr-only">${resourceNames[r]}</h2><strong class="resource-stock" aria-label="${s.players[owner].stock[r]} in stock">${s.players[owner].stock[r]}<span class="sr-only"> in stock</span></strong><button data-network class="compact-utility" aria-label="Open Resource Network" data-help="Open this resource in the Resource chain">${uiIcon('network')}</button><button data-close class="panel-close" aria-label="Close resource details">${uiIcon('close')}</button></div><div class="recurring-balance" aria-label="${ledger.income} income minus ${ledger.expense} expenditure equals ${ledger.net}" data-help="Recurring forecast per owner turn only. No manual trades, research, construction, recruitment or one-off actions."><strong class="positive">+${ledger.income}</strong><strong class="negative">−${ledger.expense}</strong><span>=</span><strong class="${ledger.net<0?'negative':'positive'}">${signed(ledger.net)}</strong></div><div class="resource-ledger"><section aria-label="Regular Income"><h3>↑ Regular Income</h3>${ledger.rows.filter(e=>e.source).map(e=>row(e,true)).join('')||'<span class="ledger-empty">0</span>'}</section><section aria-label="Regular Expenditure"><h3>↓ Regular Expenditure</h3>${ledger.rows.filter(e=>e.sink).map(e=>row(e,false)).join('')||'<span class="ledger-empty">0</span>'}</section></div><hr class="lw-divider"><section aria-label="One-time costs"><h3 class="cost-grid-heading">One-time costs</h3><div class="resource-spenders">${resourceSpenders(s,owner,r).map(e=>`<button data-stat data-spender="${e.id}" aria-label="${html(e.name+': '+e.cost+' '+resourceNames[r])}" data-help="${html(e.help)}">${graphIcon(e.id)}<strong>${e.cost}</strong>${e.locked?`<span class="padlock">${uiIcon('lock')}</span>`:''}</button>`).join('')}</div></section>`);
 root.classList.add('resource-overlay');root.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>{root.remove();document.querySelector<HTMLElement>('[data-resource="'+r+'"]')?.focus()};root.querySelector<HTMLButtonElement>('[data-network]')!.onclick=()=>{root.remove();openGraph('network','r:'+r)};inspectStats(root);root.querySelector<HTMLElement>('[data-close]')!.focus();
 document.addEventListener('vf-context-change',()=>{if(root.isConnected&&read){const scroll=root.querySelector('.dialog')!.scrollTop;resourceDetail(read(),owner,r,openGraph,read);document.querySelector('.resource-overlay .dialog')!.scrollTop=scroll}},{once:true});
}
export function renderVictory(root: HTMLElement, s: State) { root.setAttribute('role', 'button'); root.setAttribute('tabindex', '0'); root.setAttribute('aria-label', 'Victory progress; open player breakdown'); root.dataset.help = 'Each player has an equal share. Tap for victory routes and complete-round requirements.'; root.innerHTML = s.players.map(p => { const v = victoryProgress(s, p.id); return `<span class="victory-segment ${v.complete ? 'complete' : ''}" aria-label="${html(p.name)} ${Math.round(v.progress * 100)} percent"><i style="width:${v.progress * 100}%;background:${COLORS[p.id]}"></i></span>`; }).join(''); const open = () => { const dialog = modal(`<h2>Victory progress</h2>${s.players.map(p => `<section class="victory-player"><h3 style="color:${COLORS[p.id]}">${html(p.name)}${!p.alive ? ' · eliminated' : ''}</h3>${victoryProgress(s, p.id).routes.map(r => `<p>${icon(r.name === 'Monument' ? 'monument' : r.name === 'Landmarks' ? 'tower' : 'hq')}<strong>${r.name}</strong> · ${html(r.text)}</p>`).join('')}</section>`).join('')}<p class="muted">A Monument or the landmark threshold AND five complete qualifying rounds are required. Fogged opponents show known landmarks and buildings only.</p><button data-close>Back to board</button>`); dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => dialog.remove(); }; root.onclick = open; root.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    open();
} }; }
/** An independent camera: graph navigation never mutates the saved board camera or selection. */
export function graphScreen(host: HTMLElement, s: State, owner: number, kind: 'network' | 'unlocks', focus?: string, read?: () => State, camera?: {
    zoom: number;
    ox: number;
    oy: number;
    costs: boolean;
}) {
    host.querySelector('.graph-screen')?.remove();
    const screen = document.createElement('section');
    screen.className = 'graph-screen';
    screen.innerHTML = `<nav><button data-back aria-label="Back to board">${uiIcon('close')}<span class="sr-only">Close</span></button><button data-network aria-label="Resource Network">${uiIcon('network')}<span class="sr-only">Resource chain</span></button><button data-unlocks aria-label="Unlock Map">${uiIcon('tech')}<span class="sr-only">Tech chain</span></button></nav><header><h2>${kind === 'network' ? 'Resource Network' : 'Unlock Map'}</h2><p>${kind === 'network' ? 'Tap a node to trace upstream and downstream. Hold for help.' : 'Solid arrows: AND requirements. Dashed arrows: alternative sites (OR). Hold for help.'}</p>${kind === 'network' ? '<label><input type="checkbox" data-costs> Include construction, recruitment and trade</label>' : ''}</header><div class="graph-viewport" tabindex="0" aria-label="Pan and zoom graph"><div class="graph-world"></div></div><div class="graph-inspector" aria-live="polite">Select a node to inspect its connections.</div><footer><button data-zoom="-1" aria-label="Zoom out">−</button><button data-fit aria-label="Fit graph">${uiIcon('fit')}</button><button data-zoom="1" aria-label="Zoom in">+</button><button data-reset>Readable size</button></footer>`;
    host.append(screen);const bar=host.querySelector<HTMLElement>('.top');if(bar?.offsetHeight)screen.style.top=(bar.offsetTop+bar.offsetHeight)+'px';
    const opener=document.querySelector<HTMLElement>(kind==='network'?'#network':'#unlocks');const leave = () => { dismissHelp(); screen.remove();opener?.focus(); };
    screen.querySelector<HTMLButtonElement>('[data-back]')!.onclick = leave;
    for (const choice of ['network', 'unlocks'] as const)
        screen.querySelector<HTMLButtonElement>('[data-' + choice + ']')!.onclick = () => graphScreen(host, read?.() || s, owner, choice, undefined, read);
    const viewport = screen.querySelector<HTMLElement>('.graph-viewport')!, world = screen.querySelector<HTMLElement>('.graph-world')!, inspector = screen.querySelector<HTMLElement>('.graph-inspector')!;
    let graph: FlowGraph, zoom = 1, ox = 20, oy = 20, width = 0, height = 0, selected = focus;
    const transform = () => world.style.transform = `translate(${ox}px,${oy}px) scale(${zoom})`;
    const select = (id: string) => { selected = id; const paths = connected(graph, id), n = graph.nodes.find(n => n.id === id)!; world.querySelectorAll<HTMLElement>('[data-node]').forEach(el => { el.classList.toggle('dim', !paths.has(el.dataset.node!)); el.classList.toggle('selected', el.dataset.node === id); }); world.querySelectorAll<SVGElement>('[data-from]').forEach(el => el.classList.toggle('dim', !paths.has(el.dataset.from!) || !paths.has(el.dataset.to!))); inspector.innerHTML = `${graphIcon(n.id,n.art)}<strong>${html(n.name)}</strong><span>${html(n.help + ' ' + n.status)}</span>${n.kind === 'resource' ? '<button data-detail>Resource details</button>' : ''}`; inspector.querySelector<HTMLButtonElement>('[data-detail]')?.addEventListener('click', () => resourceDetail(s, owner, id.slice(2) as Resource, (k, f) => graphScreen(host, read?.() || s, owner, k, f, read), read)); };
    const draw = () => { graph = kind === 'network' ? economyGraph(s, owner) : unlockGraph(s, owner); if (kind === 'network' && !screen.querySelector<HTMLInputElement>('[data-costs]')!.checked) {
        const keep = new Set(graph.nodes.filter(n => n.kind === 'resource' || n.id.startsWith('produce:') || n.id.startsWith('landmark:')).map(n => n.id));
        graph = { nodes: graph.nodes.filter(n => keep.has(n.id)), edges: graph.edges.filter(e => keep.has(e.from) && keep.has(e.to)) };
    } const rows = new Map<number, number>(), positions = new Map<string, {
        x: number;
        y: number;
    }>(); const layer = (n: FlowNode) => { if (kind === 'unlocks') {
        if (n.id.startsWith('b:'))
            return B[n.id.slice(2) as BuildingType].requires ? 2 : 0;
        if (n.id.startsWith('c:'))
            return n.id === 'c:fortification' ? 3 : 1;
        if (n.id.startsWith('l:'))
            return 4;
        return 5;
    } if (n.kind === 'resource') {
        const r = n.id.slice(2) as Resource;
        return RES.indexOf(r) >= 16 ? 4 : RES.indexOf(r) >= 3 && RES.indexOf(r) <= 8 ? 2 : 0;
    } if (n.id.startsWith('produce:')) {
        const d = B[n.id.slice(8) as BuildingType];
        return d.recipe ? d.recipe.stage >= 2 ? 3 : 1 : -1;
    } return n.kind === 'source' ? -1 : 6; }; for (const n of graph.nodes) {
        const col = layer(n) + 1, row = rows.get(col) || 0;
        rows.set(col, row + 1);
        positions.set(n.id, { x: col * 190, y: row * 122 });
    } width = Math.max(...[...positions.values()].map(p => p.x)) + 174; height = Math.max(...rows.values()) * 122; const edges = graph.edges.map(e => { const a = positions.get(e.from), b = positions.get(e.to); if (!a || !b)
        return ''; return `<g data-from="${html(e.from)}" data-to="${html(e.to)}"><path d="M${a.x + 166},${a.y + 45} C${a.x + 195},${a.y + 45} ${b.x - 30},${b.y + 45} ${b.x},${b.y + 45}" marker-end="url(#flow-arrow)" class="${e.label.includes('OR') ? 'alternative' : ''}"/><text x="${(a.x + 166 + b.x) / 2}" y="${(a.y + b.y) / 2 + 38}">${html(e.label)}</text></g>`; }).join(''); world.innerHTML = `<svg class="graph-lines" width="${width}" height="${height}" aria-hidden="true"><defs><marker id="flow-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z"/></marker></defs>${edges}</svg>` + graph.nodes.map(n => { const p = positions.get(n.id)!; return `<div class="graph-node" style="left:${p.x}px;top:${p.y}px">${nodeMarkup(n)}</div>`; }).join(''); world.style.width = width + 'px'; world.style.height = height + 'px'; world.querySelectorAll<HTMLElement>('[data-node]').forEach(el => el.onclick = () => select(el.dataset.node!)); if (selected && positions.has(selected)) {
        select(selected);
        const p = positions.get(selected)!;
        ox = viewport.clientWidth / 2 - p.x - 83;
        oy = viewport.clientHeight / 2 - p.y - 45;
    } transform(); };
    if (camera && kind === 'network')
        screen.querySelector<HTMLInputElement>('[data-costs]')!.checked = camera.costs;
    draw();
    if (camera) {
        zoom = camera.zoom;
        ox = camera.ox;
        oy = camera.oy;
        transform();
    }
    document.addEventListener('vf-context-change', () => { if (screen.isConnected && read)
        graphScreen(host, read(), owner, kind, selected, read, { zoom, ox, oy, costs: screen.querySelector<HTMLInputElement>('[data-costs]')?.checked || false }); }, { once: true });
    screen.querySelector<HTMLInputElement>('[data-costs]')?.addEventListener('change', draw);
    const zoomAt = (factor: number, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) => { const next = Math.max(.12, Math.min(2.5, zoom * factor)); ox = x - (x - ox) * next / zoom; oy = y - (y - oy) * next / zoom; zoom = next; transform(); };
    screen.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach(b => b.onclick = () => zoomAt(Number(b.dataset.zoom) > 0 ? 1.25 : .8));
    screen.querySelector<HTMLButtonElement>('[data-fit]')!.onclick = () => { zoom = Math.min(1, (viewport.clientWidth - 24) / width, (viewport.clientHeight - 24) / height); ox = 12; oy = 12; transform(); };
    screen.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = () => { zoom = 1; ox = 20; oy = 20; transform(); };
    const pointers = new Map<number, {
        x: number;
        y: number;
    }>();
    let moved = false,start={x:0,y:0};
    viewport.onpointerdown = e => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });start={x:e.clientX,y:e.clientY};moved=pointers.size>1; };
    viewport.onpointermove = e => { const prev = pointers.get(e.pointerId); if (!prev)
        return; const others = [...pointers.entries()].filter(([id]) => id !== e.pointerId); if (others.length) {
        const other = others[0][1], before = Math.hypot(prev.x - other.x, prev.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        if (before > 0) {
            const rect = viewport.getBoundingClientRect();
            zoomAt(after / before, (e.clientX + other.x) / 2 - rect.left, (e.clientY + other.y) / 2 - rect.top);
        }
        moved = true;
    }
    else if (moved||Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
        viewport.setPointerCapture?.(e.pointerId);ox += e.clientX - prev.x;
        oy += e.clientY - prev.y;
        transform();
        moved = true;
    } pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
        viewport.addEventListener(type, e => pointers.delete((e as PointerEvent).pointerId));
    viewport.addEventListener('click', e => { if (moved) {
        e.preventDefault();
        e.stopImmediatePropagation();
        moved = false;
    } }, true);
    viewport.onwheel = e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1); };
    viewport.onkeydown = e => { const delta: {
        [key: string]: [
            number,
            number
        ];
    } = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }; if (delta[e.key]) {
        e.preventDefault();
        ox += delta[e.key][0];
        oy += delta[e.key][1];
        transform();
    } };
    screen.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();leave()}});screen.querySelector<HTMLElement>('[data-back]')!.focus();
}
