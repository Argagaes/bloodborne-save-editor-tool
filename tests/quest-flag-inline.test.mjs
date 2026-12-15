import test from 'node:test';
import assert from 'node:assert/strict';
import {describeKnownFlagIds} from '../src/quest-flag-meanings.js';
test('known IDs are explained inline without altering ranges or unrelated numbers',()=>{
 const flags=[{id:1363,note:'Cathedral Ward state'}];
 assert.match(describeKnownFlagIds('From 1363 when 9802 is set',1364,flags),/1363 \(Cathedral Ward state\).*9802 \(Blood Moon reached\)/);
 assert.equal(describeKnownFlagIds('Range 1363–1379 and unknown 9999',1364,flags),'Range 1363–1379 and unknown 9999');
});
