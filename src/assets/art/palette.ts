/** Only cloth, flags and explicit accents carry owner colors. Materials stay neutral. */
export const factions=[
 {base:'#f0bd58',shadow:'#A46E32',light:'#FFE2A0'},
 {base:'#62b9e8',shadow:'#34789D',light:'#B8E5F8'},
 {base:'#e97b88',shadow:'#A64C61',light:'#FFC4C6'},
 {base:'#b395ed',shadow:'#735DA2',light:'#DED0FF'},
];
export const neutral={base:'#899C68',shadow:'#526949',light:'#C4D09A'};
export function resolvePalette(svg:string,owner?:number){const p=owner===undefined?neutral:factions[owner]||neutral;const rgb=p.base.slice(1).match(/../g)!.map(v=>(parseInt(v,16)/255).toString());return svg.replaceAll('__OWNER__',owner===undefined?'neutral':String(owner)).replaceAll('__FACTION_R__',rgb[0]).replaceAll('__FACTION_G__',rgb[1]).replaceAll('__FACTION_B__',rgb[2]).replaceAll('__FACTION_BASE__',p.base).replaceAll('__FACTION_SHADOW__',p.shadow).replaceAll('__FACTION_LIGHT__',p.light)}
