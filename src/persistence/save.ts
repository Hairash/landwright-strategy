import {migrate} from './migrate.js';
import {State} from '../engine/state.js';
import {assertState} from '../engine/rules.js';
export function decode(text:string):State{if(text.length>4_000_000)throw Error('Save file is too large');const raw=JSON.parse(text);const s=migrate(raw);assertState(s);if(raw?.version<3&&typeof indexedDB!=='undefined')void writeSlot('pre-v3-import',raw).catch(()=>{});return s}
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open('verdant-frontiers',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
let queue=Promise.resolve();
export function writeSlot(key:string,value:unknown):Promise<void>{const snapshot=structuredClone(value);queue=queue.catch(()=>{}).then(async()=>{const d=await db();await new Promise<void>((resolve,reject)=>{const tx=d.transaction('saves','readwrite');tx.objectStore('saves').put(snapshot,key);tx.oncomplete=()=>{d.close();resolve()};tx.onerror=()=>{d.close();reject(tx.error)}})});return queue}
export async function readSlot(key:string):Promise<unknown>{await queue.catch(()=>{});const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('saves','readonly'),r=tx.objectStore('saves').get(key);r.onsuccess=()=>{d.close();resolve(r.result)};r.onerror=()=>{d.close();reject(r.error)}})}
export function save(state:State):Promise<void>{return writeSlot('autosave',state)}
export async function load():Promise<State|null>{const raw=await readSlot('autosave');if(!raw)return null;if((raw as State).version<3&&!await readSlot('pre-v3-autosave'))await writeSlot('pre-v3-autosave',raw);const s=migrate(raw);assertState(s);return s}
export function exportSave(s:State){return JSON.stringify(s,null,2)}
