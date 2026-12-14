import {migrate} from '../persistence/migrate.js';
import {TutorialSession,LESSONS,validateSession,createSession} from './lessons.js';
import {readSlot,writeSlot} from '../persistence/save.js';
export interface TutorialProgress{version:1;completed:number[];session:TutorialSession|null}
export const emptyProgress=():TutorialProgress=>({version:1,completed:[],session:null});
export function validateProgress(p:TutorialProgress){if(!p||p.version!==1||!Array.isArray(p.completed)||p.completed.some(n=>!Number.isInteger(n)||!LESSONS[n]))throw Error('Invalid tutorial save');if(p.session)validateSession(p.session)}
export function saveProgress(progress:TutorialProgress){validateProgress(progress);return writeSlot('tutorial-v1',progress)}
export async function loadProgress():Promise<TutorialProgress>{
 const value=await readSlot('tutorial-v1') as TutorialProgress|undefined;if(!value)return emptyProgress();let changed=false;
 if(value.session){const old=value.session.state.version,lesson=value.session.lesson;
  if(old<4&&!await readSlot('pre-v4-tutorial'))await writeSlot('pre-v4-tutorial',value);
  const restart=!!value.session.state.config.legacy||old<3&&lesson===8||old<4&&lesson===6&&value.session.step<3;
  value.session.state=migrate(value.session.state);
  if(restart)value.session=createSession(lesson);else if(old<4&&lesson===6)value.session.step=LESSONS[6].steps.length;
  // Practice progress has its own backup and slot; never trigger campaign migration saves.
  delete value.session.state.migrationNotice;changed=old<4||restart;
 }
 validateProgress(value);if(changed)await writeSlot('tutorial-v1',value);return value;
}
