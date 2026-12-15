import test from 'node:test';
import assert from 'node:assert/strict';
import {isUnclassifiedQuestFlag} from '../src/quest-flag-groups.js';
test('groups unclassified flags across NPC sections without hiding identified flags',()=>{
 for(const flag of [{note:'State in associated range; exact meaning unconfirmed'}, {section:'Other state flags',note:'State-range flag; meaning unconfirmed'}, {section:'Impostor candidate states',note:'Meaning needs verification'}, {note:'State-range flag; meaning unconfirmed'}, {note:'Unclassified in the state range'}]) assert.equal(isUnclassifiedQuestFlag(flag),true);
 assert.equal(isUnclassifiedQuestFlag({section:'Candidate quest states',note:'Initial state'}),false);
 assert.equal(isUnclassifiedQuestFlag({section:'Other state flags',note:'Observed transition; later outcome uncertain'}),false);
});
