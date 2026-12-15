import test from 'node:test';
import assert from 'node:assert/strict';
import {relatedFlagMeanings} from '../src/quest-flag-meanings.js';
test('adds known context without inventing meanings or treating the current flag as a reference',()=>{
 const entries=[{id:1193,note:'Dialogue-triggered transition to chapel'},{id:1194,note:'State in associated range; exact meaning unconfirmed'}];
 assert.deepEqual(relatedFlagMeanings('From 1193 after 9801; unknown 1194',1181,entries),[{id:1193,meaning:'Dialogue-triggered transition to chapel'},{id:9801,meaning:'night reached'}]);
 assert.deepEqual(relatedFlagMeanings('Flag 9801 is on',9801,entries),[]);
});
