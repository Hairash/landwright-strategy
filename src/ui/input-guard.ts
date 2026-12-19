/** A gesture may activate only the control on which it began, even if layout changes on release. */
export function installInputGuard(root:Document=document){
 let origin:Element|null=null,until=0;
 const control=(target:EventTarget|null)=>target instanceof Element?target.closest('button,input,select,textarea,canvas,.help-wrap,[role="button"]'):null;
 root.addEventListener('pointerdown',e=>{origin=control(e.target);until=Date.now()+2000},true);
 root.addEventListener('pointerup',()=>{until=Date.now()+2000},true);
 root.addEventListener('pointercancel',()=>{origin=null;until=0},true);
 root.addEventListener('keydown',()=>{origin=null;until=0},true);
 root.addEventListener('click',e=>{
  // Keyboard activation and deliberate internal .click() calls have no pointer click count.
  if(!e.detail||!origin||Date.now()>until)return;
  if(!origin.isConnected||control(e.target)!==origin){e.preventDefault();e.stopImmediatePropagation()}
 },true);
}
