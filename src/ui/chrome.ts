/** UI-only vectors. Gameplay portraits and costs continue to use the sprite catalog. */
const paths:Record<string,string>={
 disband:'<circle cx="11" cy="8" r="4"/><path d="M3 28v-6a8 8 0 0 1 16 0v6m4-15 7 9m0-9-7 9"/>',
 close:'<path d="m7 7 18 18M25 7 7 25"/>',fit:'<path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7"/>',
 network:'<path d="m3 8 6-3 6 3-6 3Zm0 0v7l6 3 6-3V8m4 13 5-3 5 3-5 3Zm0 0v6l5 3 5-3v-6M17 11h10m-3-3 3 3-3 3"/>',
 tech:'<path d="M7 4h8m-6 0v9L4 24q-1 4 3 4h12q4 0 2-4l-8-11V4M7 20h12m4-9 5 4v11h-7m1-15v-3h4v6"/>',
 knowledge:'<path d="M16 8Q9 3 3 6v21q7-3 13 1 6-4 13-1V6q-6-3-13 2v20M7 11h5m-5 5h5m8-5h5m-5 5h5"/>',
 settings:'<path d="m13 3 6 0 1 5 3 1 4-2 3 5-4 3v3l4 3-3 5-4-2-3 1-1 5h-6l-1-5-3-1-4 2-3-5 4-3v-3l-4-3 3-5 4 2 3-1Z"/><circle cx="16" cy="16" r="5"/>',
 pause:'<path d="M10 7v18M22 7v18"/>',play:'<path d="m10 5 17 11-17 11Z"/>',fast:'<path d="m3 7 12 9L3 25Zm13 0 12 9-12 9Z"/>',
 arrow:'<path d="M5 16h22m-8-8 8 8-8 8"/>',lock:'<rect x="7" y="14" width="18" height="15" rx="3"/><path d="M11 14V9a5 5 0 0 1 10 0v5m-5 6v4"/>'
};
export function uiIcon(name:string){const body=paths[name];if(!body)throw Error('Unknown UI icon '+name);return `<svg xmlns="http://www.w3.org/2000/svg" class="game-icon ui-icon" data-ui-icon="${name}" viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`}
export function compactAction(button:HTMLButtonElement){
 // Keep accessible/action labels and original DOM text for keyboard/help; show only
 // the existing sprite, cost tokens and availability badges in the compact slot.
 button.classList.add('compact-slot');button.setAttribute('aria-label',button.getAttribute('aria-label')||button.textContent?.trim()||'Action');
 const hideText=(root:HTMLElement)=>{for(const node of Array.from(root.childNodes))if(node.nodeType===3&&node.textContent?.trim()){const span=document.createElement('span');span.className='sr-only';node.replaceWith(span);span.append(node)}};
 for(const token of Array.from(button.querySelectorAll<HTMLElement>('.cost-token')))token.dataset.help=(button.dataset.help||button.getAttribute('aria-label')||'')+' '+(token.dataset.help||'');
 hideText(button);
 for(const small of Array.from(button.querySelectorAll('small'))){if(!small.querySelector('.cost-token'))small.classList.add('sr-only');else hideText(small)}
}
