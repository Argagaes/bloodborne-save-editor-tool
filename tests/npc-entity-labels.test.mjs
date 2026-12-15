import test from 'node:test';
import assert from 'node:assert/strict';
import {characterEntityLabel,labelCharacterEntities} from '../src/npc-entity-labels.js';
test('labels known character entities and keeps unknown and unrelated IDs intact',()=>{
 assert.match(labelCharacterEntities('Death of character 2400730'),/Lonely Old Woman.*Cathedral Ward.*inferred/);
 assert.match(labelCharacterEntities('Character 2410781 dead'),/Gilbert’s beast form/);
 assert.equal(labelCharacterEntities('Character 9999999; event 2400730'),'Character 9999999; event 2400730');
 assert.match(characterEntityLabel(2410901),/Henryk/);
 assert.match(characterEntityLabel(2400774),/Adella, after Arianna’s death/);
 assert.match(characterEntityLabel(3400801),/Ludwig the Holy Blade/);
 assert.match(characterEntityLabel(2400901),/Bloody Crow of Cainhurst/);
 assert.match(characterEntityLabel(10000),/Player character/);
 assert.match(characterEntityLabel(2410780),/Gilbert, window dialogue proxy/);
 assert.equal(characterEntityLabel(1234567),null);
});
