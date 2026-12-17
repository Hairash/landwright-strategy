import {uiAsset} from './ui-assets.js';
export const uiIcon=(name:string)=>uiAsset('chrome',name);
export function compactAction(button:HTMLButtonElement){
 // Keep accessible/action labels and original DOM text for keyboard/help; show only
 // the existing sprite, cost tokens and availability badges in the compact slot.
 button.classList.add('compact-slot');button.setAttribute('aria-label',button.getAttribute('aria-label')||button.textContent?.trim()||'Action');
 const hideText=(root:HTMLElement)=>{for(const node of Array.from(root.childNodes))if(node.nodeType===3&&node.textContent?.trim()){const span=document.createElement('span');span.className='sr-only';node.replaceWith(span);span.append(node)}};
 for(const token of Array.from(button.querySelectorAll<HTMLElement>('.cost-token')))token.dataset.help=(button.dataset.help||button.getAttribute('aria-label')||'')+' '+(token.dataset.help||'');
 hideText(button);
 for(const small of Array.from(button.querySelectorAll('small'))){if(!small.querySelector('.cost-token'))small.classList.add('sr-only');else hideText(small)}
}
