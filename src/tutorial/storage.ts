import {migrate} from '../persistence/migrate.js';
import {TutorialSession,LESSONS,validateSession,createSession} from './lessons.js';
import {readSlot,writeSlot} from '../persistence/save.js';
export interface TutorialProgress{version:1;completed:number[];session:TutorialSession|null}
export const emptyProgress=():TutorialProgress=>({version:1,completed:[],session:null});
export function validateProgress(p:TutorialProgress){if(!p||p.version!==1||!Array.isArray(p.completed)||p.completed.some(n=>!Number.isInteger(n)||!LESSONS[n]))throw Error('Invalid tutorial save');if(p.session)validateSession(p.session)}
export function saveProgress(progress:TutorialProgress){validateProgress(progress);return writeSlot('tutorial-v1',progress)}
export async function loadProgress():Promise<TutorialProgress>{const value=await readSlot('tutorial-v1') as TutorialProgress|undefined;if(!value)return emptyProgress();if(value.session){const restart=!!value.session.state.config.legacy||value.session.state.version<3&&value.session.lesson===8;value.session.state=migrate(value.session.state);if(restart)value.session=createSession(value.session.lesson);}validateProgress(value);return value}
