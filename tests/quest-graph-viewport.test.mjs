import test from 'node:test';
import assert from 'node:assert/strict';
import {centeredGraphScroll} from '../src/quest-graph-viewport.js';
test('centers graphs horizontally on narrow screens and keeps small graphs in bounds',()=>{
 assert.equal(centeredGraphScroll(1600,400),600);
 assert.equal(centeredGraphScroll(300,400),0);
 assert.equal(centeredGraphScroll(800,800),0);
});
