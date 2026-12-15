import {inferredFlagGroupOffset} from './flag-group-layout.js';
import {flagAddress} from './quest-flags.js';

export const STUMP_REQUEST_FLAGS = Array.from({length:16},(_,i)=>72100140+i);

export function stumpRequestStates(editor) {
  return STUMP_REQUEST_FLAGS.map(flag=>{
    const base=inferredFlagGroupOffset(Math.floor(flag/1000));
    if(base===null) throw Error('The messenger request flags could not be located.');
    const {offset,mask}=flagAddress(editor,flag,base);
    return {flag,offset,mask,enabled:!!(editor.bytes[offset]&mask)};
  });
}

export function clearStumpRequests(editor) {
  const requests=stumpRequestStates(editor);
  for(const {offset,mask} of requests) editor.put(offset,editor.bytes[offset]&~mask,1);
}
