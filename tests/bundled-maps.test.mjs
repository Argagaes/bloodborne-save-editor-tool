import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mapPoint} from '../src/bbmap.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const maps=read('../public/data/maps/manifest.json'),shortcuts=read('../public/data/shortcuts.json');
test('every shortcut map has a bundled image and every located marker fits its chart',()=>{
  for(const id of new Set(shortcuts.map(s=>s.map))){
    const chart=maps[id];assert.ok(chart,`missing ${id}`);
    const png=fs.readFileSync(new URL(`../public/${chart.image}`,import.meta.url));
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16),chart.width);assert.equal(png.readUInt32BE(20),chart.height);
    for(const s of shortcuts.filter(x=>x.map===id)) for(const position of s.positions||[]){
      const p=mapPoint(chart,position);assert.ok(p.x>=0&&p.x<chart.width&&p.y>=0&&p.y<chart.height,`${s.eventFlag} outside ${id}`);
    }
  }
});
test('tested shortcuts retain their original object names in metadata',()=>{
  for(const s of shortcuts.filter(s=>s.verified))assert.ok(s.internalName);
});
test('Forbidden Woods first-use elevator flags link the two physical levers',()=>{
  for(const [flag,objects] of [[12700137,[2701030,2701031]],[12700147,[2701040,2701041]]]){
    const entry=shortcuts.find(x=>x.eventFlag===flag);
    assert.equal(entry.locationConfidence,'event-linked object candidate');
    assert.equal(entry.verified,false);
    assert.equal(entry.positions.length,2);
    assert.deepEqual(entry.relatedObjects.filter(x=>x.role==='interaction').map(x=>x.entity).sort(),objects);
    assert.ok(entry.relatedEvents.includes(flag));
  }
});
