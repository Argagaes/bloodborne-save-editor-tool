import test from 'node:test';
import assert from 'node:assert/strict';
import {questPaths} from '../src/quest-paths.js';
import {questFlags} from '../src/quest-flags.js';
test('every progression edge refers to named states of the same NPC',()=>{
 for(const [npc,edges] of Object.entries(questPaths)) {
  const ids=new Set((questFlags[npc]||[]).map(f=>f.id));
  for(const [section,from,to,condition] of edges) {
   assert.ok(ids.has(from),`${npc}: missing ${from}`); assert.ok(ids.has(to),`${npc}: missing ${to}`);
   assert.notEqual(from,to);assert.ok(section&&condition);
  }
 }
 assert.ok(questPaths['Eileen the Crow'].some(([,from,to])=>from===1373&&to===1370));
 assert.ok(questPaths['Eileen the Crow'].some(([,from,to])=>from===1374&&to===1372));
});
