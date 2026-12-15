import {readQuestFlag, writeQuestFlag} from './quest-flags.js';

// Goods IDs and names from the game's gesture text. The League's Oath is patch content.
const names = ['Point Forward', "Hunter’s Salutation", 'Conviction', 'Joy', 'Shake Off Cape', 'Church Bow (Male)', 'Curtsy', 'Church Bow (Female)', 'Wave', 'Pray', 'Wait', 'Shhh!', 'Hunter’s Rally', 'Triumph', 'Approval', 'Roar', 'Beg for Life', 'Brush off Dust', 'Respect', 'Deep Respect', 'Make Contact', 'Sit Down', 'League’s Oath'];
const taught = new Set([804,805,806,807,809,810,811,813,814,815,816,817,818,819,820]);
export const gestures = names.map((name,i)=>{const id=800+i;return {id,name,teachFlag:id===822?6770:taught.has(id)?5940+id:null};});
const flagBase=4127;

// The 30 serialized GestureGameData entries begin at the dynamically located flagOffset.
// IDs are encoded in bits 1–15; bit 0 is ownership and the upper word is display order.
export function readGestures(editor) {
  const start=editor.flagOffset;
  if (!Number.isSafeInteger(start) || start<0 || start+120>editor.bytes.length || start+120>editor.lced) throw Error('Gesture records are outside the supported character layout.');
  const view=new DataView(editor.bytes.buffer,editor.bytes.byteOffset,editor.bytes.byteLength);
  const offsets=new Map();
  for(let i=0;i<30;i++) {
    const offset=start+i*4, value=view.getUint32(offset,true);
    if(value>=0xffff0000 || (value&0xfffe)===0xfffe) continue;
    const param=(value&0xffff)>>>1;
    if(param<1 || param>23) continue;
    const id=799+param;
    if(offsets.has(id)) throw Error('Duplicate gesture records found; editing is unavailable for this save.');
    offsets.set(id,offset);
  }
  if(offsets.size!==gestures.length) throw Error('The complete gesture table was not found in this save.');
  return gestures.map(g=>({...g,offset:offsets.get(g.id),owned:!!(editor.bytes[offsets.get(g.id)]&1),taught:g.teachFlag===null?null:readQuestFlag(editor,g.teachFlag,flagBase)}));
}

export function setGesture(editor,id,owned) {
  const gesture=readGestures(editor).find(g=>g.id===id);
  if(!gesture) throw Error('Unknown gesture.');
  editor.put(gesture.offset,owned ? editor.bytes[gesture.offset]|1 : editor.bytes[gesture.offset]&~1,1);
  if(gesture.teachFlag!==null) writeQuestFlag(editor,gesture.teachFlag,flagBase,owned);
}
