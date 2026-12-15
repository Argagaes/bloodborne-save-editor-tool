import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SaveEditor} from '../src/save-engine.js';
import {stumpRequestStates,clearStumpRequests} from '../src/stump-requests.js';

const read=n=>JSON.parse(fs.readFileSync(new URL(`../public/data/${n}.json`,import.meta.url)));
const data=Object.fromEntries(['items','weapons','armors','bosses','upgrades','offsets','lamps','shortcuts','shortcut-auxiliary'].map(n=>[n,read(n)]));
test('clears all sixteen messenger requests without changing adjacent flags and supports undo',()=>{
  const editor=new SaveEditor(fs.readFileSync(new URL('../public/userdata0000',import.meta.url)),data);
  const states=stumpRequestStates(editor); for(const x of states) editor.bytes[x.offset]|=x.mask;
  const before=editor.bytes.slice(); assert.ok(stumpRequestStates(editor).every(x=>x.enabled));
  editor.transaction('clear stump requests',()=>clearStumpRequests(editor));
  assert.ok(stumpRequestStates(editor).every(x=>!x.enabled));
  for(let i=0;i<before.length;i++) { const mask=states.filter(x=>x.offset===i).reduce((m,x)=>m|x.mask,0); assert.equal(editor.bytes[i],before[i]&~mask); }
  editor.undo();assert.deepEqual(editor.bytes,before);
});
