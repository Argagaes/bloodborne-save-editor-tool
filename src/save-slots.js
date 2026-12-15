const SYSTEM_SIZE = 262144;
const OCCUPIED = 0x108c;
const TABLE = 0x1096;
const STRIDE = 0x192;

function checkSystem(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== SYSTEM_SIZE) throw Error('Choose a decrypted userdata0010 system file (262,144 bytes).');
  if (Array.from(bytes.subarray(OCCUPIED, OCCUPIED + 10)).some(value => value > 1)) throw Error('The system file has an unsupported slot table.');
}

export function sourceSlot(filename) {
  const match = /^userdata000([0-9])$/i.exec(filename);
  if (!match) throw Error('Open the original character file named userdata0000 through userdata0009 first.');
  return Number(match[1]);
}

export function readSaveSlots(system) {
  checkSystem(system);
  return Array.from({length: 10}, (_, slot) => {
    const start = TABLE + slot * STRIDE;
    let name = '';
    for (let i = 0; i < 16; i++) {
      const code = system[start + i * 2] | system[start + i * 2 + 1] << 8;
      if (!code) break;
      name += String.fromCharCode(code);
    }
    return {slot, occupied: system[OCCUPIED + slot] === 1, name};
  });
}

// An imported character can have the same filename as an unrelated slot.
// Require its original name and appearance to agree before reusing a summary.
export function matchingSourceSlot(system, filename, original) {
  const slots=readSaveSlots(system);
  let source;
  try { source=sourceSlot(filename); } catch { return null; }
  if(!slots[source].occupied) return null;
  const face=original.findIndex((_,i,a)=>i>=0xf000&&a[i]===70&&a[i+1]===65&&a[i+2]===67&&a[i+3]===69);
  const name=face-34497;
  if(name<0 || face+239>original.length) return null;
  const start=TABLE+source*STRIDE;
  const decode=bytes=>{let s='';for(let i=0;i<32;i+=2){const c=bytes[i]|bytes[i+1]<<8;if(!c)break;s+=String.fromCharCode(c);}return s;};
  if(decode(system.subarray(start,start+32))!==decode(original.subarray(name+1,name+33)))return null;
  if(!system.subarray(start+58,start+297).every((b,i)=>b===original[face+i]))return null;
  return source;
}

// The remaining preview fields are not fully understood. Use an existing
// summary as a template and replace the fields matched in the supplied saves.
export function importSaveSlot(system,target,editor,{overwrite=false}={}) {
  const slots=readSaveSlots(system);
  if(!Number.isInteger(target)||target<0||target>9) throw Error('Choose a slot from 0 to 9.');
  if(slots[target].occupied&&!overwrite) throw Error('The destination slot is already occupied. Confirm replacement first.');
  const bytes=editor.bytes,face=editor.face-4,name=editor.usernameOffset;
  if(face<0||face+239>bytes.length||name<0||name+33>bytes.length||![70,65,67,69].every((v,i)=>bytes[face+i]===v)) throw Error('The character summary could not be constructed.');
  const template=slots.find(slot=>slot.occupied)?.slot;
  const result=system.slice(),start=TABLE+target*STRIDE;
  if(template!==undefined)result.set(system.subarray(TABLE+template*STRIDE,TABLE+(template+1)*STRIDE),start);
  result.fill(0,start,start+34);
  result.set(bytes.subarray(name+1,name+33),start);
  const view=new DataView(result.buffer,result.byteOffset,result.byteLength);
  view.setUint32(start+34,editor.stats.Level,true);
  view.setUint32(start+38,Math.floor(editor.u32(8)/1000),true);
  result.set(bytes.subarray(4,8),start+46);
  result.set(bytes.subarray(face,face+239),start+58);
  result[OCCUPIED+target]=1;
  return result;
}

export function copySaveSlot(system, source, target, originalNameBytes, {overwrite = false} = {}) {
  const slots = readSaveSlots(system);
  if (!Number.isInteger(source) || source < 0 || source > 9 || !Number.isInteger(target) || target < 0 || target > 9) throw Error('Choose a slot from 0 to 9.');
  if (!slots[source].occupied) throw Error('The source slot is empty in this system file.');
  if (target === source) throw Error('Choose a different destination slot.');
  if (slots[target].occupied && !overwrite) throw Error('The destination slot is already occupied. Confirm replacement first.');
  if (!(originalNameBytes instanceof Uint8Array) || originalNameBytes.length !== 32) throw Error('Could not read the original character name.');
  const name = TABLE + source * STRIDE;
  const decode = bytes => { let s=''; for(let i=0;i<32;i+=2){const c=bytes[i]|bytes[i+1]<<8;if(!c) break;s+=String.fromCharCode(c);} return s; };
  if (decode(system.subarray(name,name+32)) !== decode(originalNameBytes)) throw Error('The source slot name in userdata0010 does not match the opened character. Choose its matching system file.');
  const result = system.slice();
  result.set(system.subarray(name, name + STRIDE), TABLE + target * STRIDE);
  result[OCCUPIED + target] = 1;
  return result;
}
