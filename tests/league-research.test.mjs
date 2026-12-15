import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SaveEditor} from '../src/save-engine.js';
import {leagueFlag,setLeagueFlag,leagueCountCandidates,leagueHeld,setLeagueCount,setHeldItem} from '../src/league-research.js';

const data=Object.fromEntries(['items','weapons','armors','bosses','upgrades','offsets','lamps','shortcuts','shortcut-auxiliary'].map(n=>[n,JSON.parse(fs.readFileSync(new URL(`../public/data/${n}.json`,import.meta.url)))]));
function make(){return new SaveEditor(fs.readFileSync(new URL('../public/userdata0000',import.meta.url)),data);}
test('League flags and candidate count preserve adjacent bits and support undo',()=>{
 const e=make();e.transaction('clear counters',()=>{for(let i=0;i<9;i++)setLeagueFlag(e,6800+i,false);setLeagueFlag(e,6810,false);});
 const before=e.bytes.slice();e.transaction('research',()=>{setLeagueFlag(e,6800,true);setLeagueFlag(e,6810,true);});
 assert.equal(leagueFlag(e,6810),true);assert.deepEqual(leagueCountCandidates(e),{bits:'100000000',lowFirst:1,highFirst:256});
 e.undo();assert.deepEqual(e.bytes,before);
});
test('held Vermin sums inventory and storage without counting unrelated items',()=>{
 assert.equal(leagueHeld({articles:[{id:1700,location:'inventory',amount:2},{id:1700,location:'storage',amount:3},{id:1700,location:'key',amount:4},{id:131,location:'inventory',amount:8}]},1700),5);
});
test('crushed count uses the game event-value bit order and preserves milestone bits',()=>{
 const e=make();e.transaction('prepare',()=>setLeagueFlag(e,6810,true));const before=e.bytes.slice();
 e.transaction('set count',()=>setLeagueCount(e,5));assert.equal(leagueCountCandidates(e).highFirst,5);assert.equal(leagueFlag(e,6810),true);
 assert.throws(()=>e.transaction('invalid',()=>setLeagueCount(e,256)),/0 to 255/);e.undo();assert.deepEqual(e.bytes,before);
});
test('held Blood Dregs can be added, adjusted and removed independently of storage',()=>{
 const e=make();e.transaction('add',()=>setHeldItem(e,704,'inventory',3));assert.equal(leagueHeld(e,704),3);
 e.transaction('adjust',()=>setHeldItem(e,704,'inventory',8));assert.equal(leagueHeld(e,704),8);
 e.transaction('remove',()=>setHeldItem(e,704,'inventory',0));assert.equal(leagueHeld(e,704),0);e.undo();assert.equal(leagueHeld(e,704),8);
});
