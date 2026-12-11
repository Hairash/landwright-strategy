/** Only cloth, flags and explicit accents carry owner colors. Materials stay neutral. */
export const factions=[
 {base:'#f0bd58',shadow:'#A46E32',light:'#FFE2A0'},
 {base:'#62b9e8',shadow:'#34789D',light:'#B8E5F8'},
 {base:'#e97b88',shadow:'#A64C61',light:'#FFC4C6'},
 {base:'#b395ed',shadow:'#735DA2',light:'#DED0FF'},
];
export const neutral={base:'#899C68',shadow:'#526949',light:'#C4D09A'};
export function resolvePalette(svg:string,owner?:number){const p=owner===undefined?neutral:factions[owner]||neutral;return svg.replaceAll('__FACTION_BASE__',p.base).replaceAll('__FACTION_SHADOW__',p.shadow).replaceAll('__FACTION_LIGHT__',p.light)}
