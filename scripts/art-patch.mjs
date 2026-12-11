// Silhouette-first patch drawings. Each profession has independent head/body/stance paths.
export function patchUnits({path,rect,circle,ellipse,line,group,P}){
 const p=path,r=rect,c=circle,l=line,g=group;
 const base=P.base,light=P.paper,mid=P.woodShade;
 return {
 worker:g('hunched-body',p('M13 44Q10 30 23 25Q36 24 40 39L43 51H24L19 56H10Z',light)+p('M10 26Q3 30 6 46L17 48 22 29Z',mid))+g('cap',p('M19 26Q16 13 29 11Q40 12 41 24L33 23 29 29Z',base))+g('pick',l('M37 48L49 14',mid,4)+p('M39 14Q50 7 59 16L55 20Q47 15 39 19Z',light)),
 scout:g('running-silhouette',p('M26 27L39 30 34 44 24 46 15 56H6L20 39Z',light)+p('M28 42L37 39 48 53 43 57 30 49Z',mid))+g('windswept-cape',p('M23 27L32 32 19 39 8 34Z',mid))+g('narrow-head',p('M28 25L29 14 38 9 44 16 41 27Z',base))+g('long-spyglass',p('M36 17H56V25H36Z',mid)+r(53,15,7,12,light,1)),
 fighter:g('wide-armored-stance',p('M19 43H41L49 56H35L30 49 24 56H10Z',mid)+p('M19 27H38L44 46H14Z',light))+g('helmet',p('M20 25V16L27 10H36L42 18V25Z',mid))+g('sword',p('M44 34L49 10 54 5 58 11 49 36Z',light)+l('M41 34L52 37',mid,4))+g('round-buckler',c(17,37,11,base)),
 guardian:g('blocky-protector',p('M10 48H49L53 56H38L33 50 26 56H9Z',mid)+p('M11 45V22L21 14H40L48 25V45Z',light))+g('small-crest',p('M18 18V9H31L37 17Z',base))+g('tower-shield',p('M23 19H53V40Q50 51 38 57Q25 51 23 40Z',mid)+p('M28 24H48V39Q46 46 38 51Q30 46 28 39Z',light)),
 trapper:g('crouching-trapper',p('M7 55L13 36 25 29 32 34 29 44 39 50 37 56H23L19 47 15 55Z',light)+p('M12 32L9 22 17 17 26 24 25 33Z',base))+g('large-net',ellipse(46,27,12,19,mid)+l('M37 15L54 40M36 30L52 12',light,2.4)+l('M38 43L30 55',mid,4)),
 bombardier:g('low-heavy-carrier',p('M9 34Q8 25 20 25H27L35 45 29 54H12Z',light)+p('M12 48H26L31 56H8Z',mid))+g('small-flat-cap',p('M10 23V16Q17 10 26 17L29 23Z',base))+g('dominant-charge',c(43,38,16,mid)+p('M40 22V15H48L51 10','none',mid,3.5)+p('M49 7L52 10 57 9 54 14 57 18 51 17 47 20 48 14 44 11Z',light)),
 apothecary:g('bell-cloak',p('M14 23Q21 20 28 25L36 54Q19 60 7 54Z',light))+g('soft-cowl',p('M10 24Q7 9 18 7Q28 8 30 20L24 25Z',base))+g('large-flask',p('M42 13H52V28L59 42Q62 55 46 55Q32 55 35 44L42 28Z',light)+p('M38 42H56Q60 51 47 52Q34 52 38 42Z',mid)+r(40,10,14,5,mid,1)),
 siege:g('wide-cart-frame',p('M7 40H55V48H7ZM17 40L23 24H32L38 40Z',mid)+c(14,49,9,light)+c(49,49,9,light))+g('throwing-arm',p('M25 35L36 12 42 13 32 39Z',light)+p('M34 12L37 6H54L57 12 51 20H40Z',mid))+g('banner',r(11,34,13,7,base,1)),
 transport:g('large-cargo-canopy',p('M8 43V26Q8 10 30 10Q53 10 55 28V43Z',light)+r(6,39,52,10,mid,1))+g('wheels',c(16,49,9,mid)+c(48,49,9,mid))+g('cargo-stripe',r(24,12,11,26,base,1)),
 transportShip:g('broad-cargo-hull',p('M6 38H58L54 51Q33 62 12 51Z',mid))+g('square-utility-sail',l('M27 10V40',mid,3)+p('M30 11H54V33H30Z',light)+r(31,13,6,18,base,0,'none',0))+g('cargo',r(11,29,12,12,light,1)),
 warship:g('ramming-hull',p('M5 42L59 32 51 49 20 56 10 51Z',mid))+g('angular-sail',l('M25 8V42',mid,3)+p('M28 8L47 28H28Z',light)+p('M30 13L41 25H30Z',base))+g('forward-armament',p('M39 35L53 20 59 25 44 41Z',light)),
 sentinel:g('rigid-frame',p('M14 56L21 35H29L25 56ZM39 35H47L54 56H43Z',mid)+r(20,29,27,11,light,1))+g('precision-device',p('M14 16H57V27H14Z',mid)+r(19,18,12,7,base,0,'none',0)+r(52,13,7,17,light,1)),
 };
}
export function patchBuildings({path,rect,circle,line,group,flag,P},pilot=false){
 const p=path,r=rect,c=circle,l=line,g=group,light=P.paper,mid=P.woodShade,accent=P.base;
 const out={
 hq:g('civic-roofline',p('M8 56V31L23 18 37 24 56 35V56Z',light)+p('M5 30L22 13 39 23 59 32 56 38 36 30 23 22 10 36Z',mid)+r(22,5,13,18,mid,1)+p('M24 7H33V16H24Z',accent)+r(26,41,12,15,mid,2)),
 lumber:g('open-log-store',p('M9 28H15V55H9M49 28H55V55H49Z',mid)+p('M6 28L14 17H49L58 28Z',light)+c(20,43,11,mid)+c(41,43,11,mid)+c(31,29,9,mid)+r(17,18,13,7,accent,0,'none',0)),
 mine:g('rock-arch',p('M6 56L9 30 20 16 39 12 54 27 58 56Z',light)+p('M19 56V37Q19 25 32 25Q45 25 45 37V56Z',P.ink)+p('M26 50L31 41 41 45 39 53Z',light)+r(23,25,18,5,accent,0,'none',0)),
 watchtower:g('tall-open-lookout',p('M16 56L22 30H28L23 56ZM36 30H42L48 56H41Z',mid)+l('M25 46L40 34',mid,4)+r(16,20,32,14,light,1)+p('M11 20L32 6 53 20Z',mid)+r(22,23,20,5,accent,0,'none',0)),
 };
 if(pilot)return out;
 Object.assign(out,{
 farm:g('barn-and-silo',r(8,31,32,25,light,1)+p('M6 32L23 17 43 32Z',mid)+r(44,23,12,33,light,2)+p('M43 23L50 12 58 23Z',mid)+r(15,41,16,15,mid,1)+r(47,30,6,8,accent,0,'none',0)),
 armory:g('equipment-vault',p('M10 56V25H46L54 34V56Z',light)+p('M8 25L14 15H47L52 25Z',mid)+p('M18 31H35V45L27 53 18 45Z',accent)+l('M48 13V48',mid,4)+p('M43 18L48 7 53 18Z',light)),
 engineering:g('industrial-hoist',r(9,32,29,24,light,1)+p('M39 56V12H46V56ZM24 10H57V17H24Z',mid)+l('M53 17V34',mid,3)+c(22,39,11,mid)+c(22,39,5,light,2)+r(12,28,18,6,accent,0,'none',0)),
 explorers:g('observation-spire',p('M20 56V23L30 10 40 23V56Z',light)+p('M15 24L30 5 45 24Z',mid)+p('M31 28L54 15 59 22 36 35Z',mid)+r(24,38,12,10,accent,1)),
 merchants:g('twin-trading-roofs',p('M8 56V28H57V56Z',light)+p('M6 29L18 15 31 29 43 15 59 29Z',mid)+p('M14 34H23V56H14M32 34H41V56H32M48 34H53V56H48Z',mid)+r(23,9,14,9,accent,1)),
 barracks:g('low-military-range',p('M7 56V35H57V56Z',light)+p('M5 35L15 25H48L59 35Z',mid)+r(17,9,9,26,mid,1)+p('M26 11H39V21H26Z',accent)+r(24,40,13,16,mid,1)),
 workshop:g('sawtooth-factory',p('M8 56V28L22 17V28L36 17V28L52 17V56Z',light)+r(17,37,25,19,mid,1)+c(48,46,10,mid)+c(48,46,4,light,2)+r(11,30,10,5,accent,0,'none',0)),
 precision:g('precision-dome',p('M13 56V32H50V56Z',light)+p('M8 32Q8 11 31 11Q54 11 56 32Z',mid)+p('M26 16L47 5 53 12 32 23Z',light)+r(20,37,11,12,accent,1)),
 apothecaryGuild:g('bottle-roof',p('M17 56V37Q7 25 19 17V9H42V17Q56 25 47 37V56Z',light)+r(17,6,28,7,mid,1)+p('M19 27H45V37H19Z',mid)+r(27,40,11,16,accent,2)),
 jeweler:g('jewel-pavilion',p('M11 56V32H52V56Z',light)+p('M7 32L19 16H45L57 32Z',mid)+p('M23 16L28 5H39L44 16 33 28Z',accent)+r(25,41,13,15,mid,1)),
 harbor:g('dock-and-cargo',p('M5 49L51 38 58 52 13 58Z',mid)+p('M11 43V22H36V43Z',light)+p('M8 23L23 12 39 23Z',mid)+r(39,29,16,19,light,1)+r(15,27,8,8,accent,0,'none',0)),
 crystalMine:g('split-rock-arch',p('M7 56L9 32 19 22H37L49 32 53 56H39V39Q30 29 21 39V56Z',P.stone)+p('M39 54L37 30 43 18 49 30 49 38 56 30 59 37 54 54Z','#7CC5DE')+r(13,28,12,5,accent,0,'none',0)),
 tungstenMine:g('heavy-ore-arch',p('M6 56V30L15 22H48L58 32V56H43V40H21V56Z',P.stoneShade)+p('M17 28L27 35 23 43 36 48','none',light,4)+r(38,25,11,5,accent,0,'none',0)),
 luxury:g('artisan-dome',p('M10 56V33H54V56Z',light)+p('M6 33Q11 19 23 17V10H40V17Q53 19 58 33Z',mid)+r(22,9,20,7,accent,1)+p('M23 56V43Q32 33 41 43V56Z',mid)),
 fishery:g('net-on-coastal-pier',p('M7 48H57V56H7M12 48V25H18V48M15 22H53V28H15Z',mid)+p('M29 28H53L49 46Q39 53 29 44Z',light)+l('M31 31L48 44M32 43L49 31',mid,2.5)+r(16,23,11,5,accent,0,'none',0)),
 sawmill:g('exposed-saw',p('M7 43H57V50H7M12 50H18V56H12M47 50H53V56H47Z',mid)+p('M17 11L23 16 31 14 32 22 39 27 33 33 34 41 25 41 19 47 14 40 6 39 9 31 5 24 13 21Z',light)+c(21,29,5,mid,2)+p('M32 35L57 29V40L33 45Z',mid)+r(40,39,12,5,accent,0,'none',0)),
 masonry:g('stepped-brickworks',p('M8 56V39H18V27H33V18H48V34H57V56Z',light)+p('M9 47H56V55H9Z',mid)+l('M19 38H48M34 28V37',mid,2.5)+r(20,40,12,5,accent,0,'none',0)),
 fortification:g('battlement-gate',p('M7 56V32H17V23H25V12H39V23H47V32H57V56Z',P.stone)+p('M22 56V43Q32 31 43 43V56Z',mid)+p('M28 18H36V29L32 33 28 29Z',accent)),
 hospital:g('soft-hospital',p('M6 56Q9 30 22 16H42Q55 30 58 56Z',light)+p('M28 56L32 37 38 56Z',mid)+p('M28 20H36V27H43V34H36V41H28V34H21V27H28Z',accent)),
 });
 return out;
}
// Author-time tone discipline. Ink is a contour, not a fourth material tone.
export function limitTones(body,category,id){
 const ink='#293329';if(category==='terrain')body=body.replace(/(<(?:path|rect|circle|ellipse)\b[^>]*fill="(?!none)[^"]+"[^>]*stroke=")#[A-Fa-f0-9]{6}"/g,'$1#293329"');if(category!=='terrain')body=body.replace(/stroke="#[A-Fa-f0-9]{6}"/g,'stroke="#293329"');body=body.replaceAll('__FACTION_SHADOW__','__FACTION_BASE__').replaceAll('__FACTION_LIGHT__','__FACTION_BASE__');
 const colors=[...new Set([...body.matchAll(/(?:fill|stroke)="(#[A-Fa-f0-9]{6}|__FACTION_BASE__)"/g)].map(m=>m[1]).filter(c=>c!==ink))];
 let allowed;
 if(colors.includes('__FACTION_BASE__')){const stone=/mine|stonewall|reinforcedWall|fort|masonry|refinery|alloy|ballista/i.test(id);allowed=['#EBD3A0',stone?'#626C65':'#865A36','__FACTION_BASE__'];}
 else {allowed=colors.slice(0,body.includes('fill="'+ink+'"')?2:3);}
 if(id==='monument')allowed=['#92958B','#E7B84F','__FACTION_BASE__'];
 if(id==='crystalMine')allowed=['#92958B','#7CC5DE','__FACTION_BASE__'];
 if(colors.includes('__FACTION_BASE__')&&body.includes('fill="'+ink+'"'))allowed=['#EBD3A0','__FACTION_BASE__'];
 const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 const mapped=c=>{if(c===ink||allowed.includes(c))return c;if(c.startsWith('__'))return '__FACTION_BASE__';const v=rgb(c);return allowed.filter(a=>a.startsWith('#')).sort((a,b)=>{const dist=t=>rgb(t).reduce((s,z,i)=>s+(z-v[i])**2,0);return dist(a)-dist(b)})[0]||ink};
 return body.replace(/((?:fill|stroke)=")(#[A-Fa-f0-9]{6}|__FACTION_BASE__)(")/g,(_,a,c,z)=>a+mapped(c)+z);
}
