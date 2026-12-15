import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutQuestGraph} from '../src/quest-graph-layout.js';
import {questPaths} from '../src/quest-paths.js';
test('graph places each flag once, keeps every transition and does not overlap nodes',()=>{
 for(const [npc,edges] of Object.entries(questPaths)){
  const g=layoutQuestGraph(edges), ids=new Set(edges.flatMap(([,a,b])=>[a,b]));
  assert.equal(g.nodes.length,ids.size,npc);assert.equal(g.edges.length,edges.length,npc);
  for(const a of g.nodes) for(const b of g.nodes) if(a!==b) assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y,`${npc} ${a.id} ${b.id}`);
 }
});
test('cyclic connections terminate and remain visible',()=>{
 const g=layoutQuestGraph([['one',1,2,'a'],['two',2,1,'b']]);assert.equal(g.nodes.length,2);assert.equal(g.edges.length,2);
});

test('measured card heights reserve space for all text and later rows',()=>{
 const g=layoutQuestGraph([['a',1,2,'first'],['b',1,3,'second'],['c',2,4,'third']],{1:450,2:80,3:330,4:220});
 const n=new Map(g.nodes.map(x=>[x.id,x]));
 assert.equal(n.get(1).height,450);assert.ok(n.get(2).y>=n.get(1).y+450);
 assert.ok(n.get(4).y>=n.get(3).y+330);assert.ok(g.height>=n.get(4).y+220);
});
