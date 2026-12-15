import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SaveEditor} from '../src/save-engine.js';
import {gestures,readGestures,setGesture} from '../src/gestures.js';
import {readQuestFlag} from '../src/quest-flags.js';

const data=Object.fromEntries(['items','weapons','armors','bosses','upgrades','offsets','lamps','shortcuts','shortcut-auxiliary'].map(n=>[n,JSON.parse(fs.readFileSync(new URL(`../public/data/${n}.json`,import.meta.url)))]));
const sample=new URL('../public/userdata0000',import.meta.url);
const load=()=>new SaveEditor(new Uint8Array(fs.readFileSync(sample)),data);

test('all named gestures resolve from a real save and respect entry order', {skip:!fs.existsSync(sample)},()=>{
 const s=load(), initial=readGestures(s);
 assert.equal(initial.length,23); assert.equal(new Set(initial.map(g=>g.id)).size,23);
 assert.equal(initial.find(g=>g.id===800).owned,true);
 const a=initial[0].offset,b=initial[4].offset, av=s.bytes.slice(a,a+4),bv=s.bytes.slice(b,b+4);
 s.bytes.set(bv,a); s.bytes.set(av,b);
 const reordered=readGestures(s);
 assert.equal(reordered[0].offset,b); assert.equal(reordered[4].offset,a);
});
test('toggling gesture updates its learned bit and teaching flag, preserves other bytes and supports undo', {skip:!fs.existsSync(sample)},()=>{
 const s=load(), before=s.bytes.slice(), g=readGestures(s).find(x=>x.id===804), next=!g.owned;
 s.transaction('gesture',()=>setGesture(s,g.id,next));
 assert.equal(readGestures(s).find(x=>x.id===g.id).owned,next);
 assert.equal(readQuestFlag(s,g.teachFlag,4127),next);
 const flagOffset=s.flagOffset+4127+Math.floor((g.teachFlag%1000)/8);
 for(let i=0;i<before.length;i++) if(before[i]!==s.bytes[i]) assert.ok(i===g.offset||i===flagOffset);
 s.undo(); assert.deepEqual(s.bytes,before);
});
test('invalid or ambiguous tables cannot be edited', {skip:!fs.existsSync(sample)},()=>{
 const s=load(), rows=readGestures(s); s.bytes.set(s.bytes.slice(rows[0].offset,rows[0].offset+4),rows[1].offset);
 assert.throws(()=>readGestures(s),/Duplicate/); assert.throws(()=>setGesture(s,800,true),/Duplicate/);
 assert.equal(gestures.length,23);
});
