import test from 'node:test';
import assert from 'node:assert/strict';
import {questPaths,questPathMinimumLevels} from '../src/quest-paths.js';
import {layoutQuestGraph} from '../src/quest-graph-layout.js';
test('later independent Eileen states are placed below early encounters',()=>{
 const g=layoutQuestGraph(questPaths['Eileen the Crow'],{},questPathMinimumLevels['Eileen the Crow']);
 const n=new Map(g.nodes.map(x=>[x.id,x]));
 assert.ok(n.get(1364).y>n.get(1360).y);assert.ok(n.get(1364).y>n.get(1363).y);
 assert.ok(n.get(1369).y>n.get(1360).y);assert.ok(n.get(1369).y<n.get(1374).y);
 assert.equal(g.edges.find(e=>e.from===1363&&e.to===1364).inferred,true);
});
test('layout hints constrain independent roots without inventing edges',()=>{
 const g=layoutQuestGraph([['a',1,2,'a'],['b',3,4,'b']],{},{3:2});
 const n=new Map(g.nodes.map(x=>[x.id,x])); assert.ok(n.get(3).y>n.get(1).y);assert.equal(g.edges.length,2);
});

test('all researched NPC graphs respect stage hints and retain inferred status',()=>{
 for(const [npc,edges] of Object.entries(questPaths)){
  const hints=questPathMinimumLevels[npc]||{}, g=layoutQuestGraph(edges,{},hints);
  for(const [section,from,to,condition,meta] of edges){
   const edge=g.edges.find(e=>e.from===from&&e.to===to&&e.condition===condition);
   assert.ok(edge,`${npc} ${from} → ${to}`);assert.equal(edge.inferred,!!meta?.inferred);
  }
  for(const node of g.nodes)assert.ok(Number.isFinite(node.y)&&node.y>=0,`${npc} ${node.id}`);
 }
});
