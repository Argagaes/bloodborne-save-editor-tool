import test from 'node:test';
import assert from 'node:assert/strict';
import {questPathForest} from '../src/quest-path-tree.js';
test('joins linked edges into continuous branches and retains independent roots',()=>{
 const forest=questPathForest([['early',1360,1361,'talk'],['early',1360,1362,'skip'],['ward',1361,1363,'arrive'],['ward',1363,1365,'join'],['late',1373,1370,'moon']]);
 assert.deepEqual(forest.map(x=>x.id),[1360,1373]);
 assert.equal(forest[0].children[0].node.children[0].node.children[0].node.id,1365);
 assert.equal(forest[0].children[1].node.id,1362);
});
test('terminates cycles and preserves disconnected cycles',()=>{
 const trees=questPathForest([['a',1,2,'a'],['b',2,1,'b'],['c',3,4,'c']]);
 assert.equal(trees.length,2);assert.equal(trees[1].children[0].node.children[0].node.cycle,true);
});
