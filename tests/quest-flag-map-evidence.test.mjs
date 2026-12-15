import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildQuestFlagMapIndex,questFlagMapEvidence} from '../src/quest-flag-map-evidence.js';
const data=JSON.parse(fs.readFileSync(new URL('../src/npc-event-index.json',import.meta.url)));
const index=buildQuestFlagMapIndex(data);
test('labels actual set sites separately from checks and excludes range clears',()=>{
 const flag=questFlagMapEvidence(index,1364);
 assert.deepEqual(flag.set,[]);
 assert.ok(flag.checked.includes('Central Yharnam / Tomb of Oedon'));
 assert.ok(flag.checked.includes('Forbidden Woods'));
 const woods=questFlagMapEvidence(index,1374);
 assert.ok(woods.set.includes('Forbidden Woods'));
 assert.ok(!woods.set.includes('Central Yharnam / Tomb of Oedon'));
});
test('unindexed flags remain explicitly unidentified',()=>assert.deepEqual(questFlagMapEvidence(index,999999999),{set:[],checked:[]}));
