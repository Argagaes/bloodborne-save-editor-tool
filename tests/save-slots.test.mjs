import test from 'node:test';
import assert from 'node:assert/strict';
import {copySaveSlot, importSaveSlot, matchingSourceSlot, readSaveSlots, sourceSlot} from '../src/save-slots.js';

test('copy preserves all other system data and rejects unsafe destinations', () => {
  const system=new Uint8Array(262144); system[0x108f]=1;
  const name=new Uint8Array(32); name.set([72,0,117,0,110,0,116,0]);
  system.set(name,0x1096+3*0x192); system[0x1096+3*0x192+100]=123;
  const original=system.slice(), out=copySaveSlot(system,3,6,name);
  assert.deepEqual(system,original);
  assert.equal(readSaveSlots(out)[6].name,'Hunt'); assert.equal(readSaveSlots(out)[6].occupied,true);
  assert.deepEqual(out.slice(0x1096+6*0x192,0x1096+7*0x192),system.slice(0x1096+3*0x192,0x1096+4*0x192));
  for(let i=0;i<system.length;i++) if(i!==0x1092 && (i<0x1096+6*0x192||i>=0x1096+7*0x192)) assert.equal(out[i],system[i]);
  assert.throws(()=>copySaveSlot(system,3,3,name,{overwrite:true}),/different destination/);
  assert.throws(()=>copySaveSlot(system,2,6,name),/source slot is empty/);
  assert.throws(()=>copySaveSlot(system,3,6,new Uint8Array(32)),/does not match/);
  assert.throws(()=>readSaveSlots(new Uint8Array(42)),/system file/);
  assert.equal(sourceSlot('userdata0003'),3); assert.throws(()=>sourceSlot('userdata0010'));
});

test('imports a character absent from the target system file into any chosen slot',()=>{
  const system=new Uint8Array(262144),bytes=new Uint8Array(0x12000),u=0x4000,face=0x10000;
  system[0x108c]=1;system.set([79,0,108,0,100,0],0x1096);
  bytes.set([78,0,101,0,119,0],u+1);bytes.set([70,65,67,69],face);bytes.set([1,2,3,4],4);
  const editor={bytes,usernameOffset:u,face:face+4,stats:{Level:42},u32:()=>12345};
  const before=system.slice(),out=importSaveSlot(system,0,editor,{overwrite:true});
  assert.deepEqual(system,before);assert.equal(readSaveSlots(out)[0].name,'New');
  const view=new DataView(out.buffer);assert.equal(view.getUint32(0x1096+34,true),42);assert.equal(view.getUint32(0x1096+38,true),12);
  assert.deepEqual(out.slice(0x1096+46,0x1096+50),bytes.slice(4,8));
  assert.deepEqual(out.slice(0x1096+58,0x1096+297),bytes.slice(face,face+239));
  assert.throws(()=>importSaveSlot(system,0,editor),/occupied/);
  assert.equal(matchingSourceSlot(system,'userdata0000',bytes),null);
});

test('replacing an occupied slot requires consent and preserves unrelated system data',()=>{
  const system=new Uint8Array(262144), name=new Uint8Array(32);
  name.set([72,0,117,0,110,0,116,0]);
  system[0x108f]=system[0x1092]=1;
  system.set(name,0x1096+3*0x192);
  system.fill(0x61,0x1096+6*0x192,0x1096+7*0x192);
  const before=system.slice();
  assert.throws(()=>copySaveSlot(system,3,6,name),/occupied/);
  const out=copySaveSlot(system,3,6,name,{overwrite:true});
  assert.deepEqual(system,before);
  assert.equal(readSaveSlots(out)[6].name,'Hunt');
  assert.deepEqual(out.slice(0x1096+6*0x192,0x1096+7*0x192),system.slice(0x1096+3*0x192,0x1096+4*0x192));
  for(let i=0;i<system.length;i++) if(i<0x1096+6*0x192||i>=0x1096+7*0x192) assert.equal(out[i],system[i]);
});
