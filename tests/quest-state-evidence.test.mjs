import test from 'node:test';
import assert from 'node:assert/strict';
import {questStateEvidence} from '../src/quest-state-evidence.js';
import {questFlags} from '../src/quest-flags.js';
import {isUnclassifiedQuestFlag} from '../src/quest-flag-groups.js';
test('researched descriptions reach all supported NPC flags and leave unknown entries separate',()=>{
 for(const [npc, entries] of Object.entries(questStateEvidence)) for(const [id,note] of Object.entries(entries)) {
  const flag=questFlags[npc].find(x=>x.id===Number(id));
  assert.ok(flag,`${npc} ${id}`); assert.equal(flag.note,note); assert.equal(isUnclassifiedQuestFlag(flag),false);
 }
 assert.equal(isUnclassifiedQuestFlag(questFlags.Brador.find(x=>x.id===1734)),true);
});
