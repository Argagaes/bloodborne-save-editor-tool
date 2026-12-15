import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SaveEditor} from '../src/save-engine.js';
import {ORIGIN_BASES,STAT_NAMES,validateAttributes,baseStatValues} from '../src/character-stat-rules.js';
const data=Object.fromEntries(['items','weapons','armors','bosses','upgrades','offsets','lamps','shortcuts','shortcut-auxiliary'].map(n=>[n,JSON.parse(fs.readFileSync(new URL(`../public/data/${n}.json`,import.meta.url)))]));
function make(){return new SaveEditor(fs.readFileSync(new URL('../public/userdata0000',import.meta.url)),data);}
test('all origin minimums produce their initial levels and reject underflow',()=>{
 for(let i=0;i<9;i++){const stats=Object.fromEntries(STAT_NAMES.map((n,j)=>[n,ORIGIN_BASES[i][j]]));assert.equal(validateAttributes(stats,i),i===8?4:10);assert.throws(()=>validateAttributes({...stats,Vitality:stats.Vitality-1},i));}
 assert.deepEqual(baseStatValues({Vitality:30,Endurance:40}),{hp:1100,stamina:160});
 assert.deepEqual(baseStatValues({Vitality:8,Endurance:1}),{hp:531,stamina:80});
});
test('insight updates observed frenzy and beasthood with armor but preserves unexplained differences',()=>{
 const e=make(),u=e.usernameOffset,handle=0x90801234,ga=e.inventoryOffset+32;
 e.put(u+0x1a5,handle);for(let i=1;i<4;i++)e.put(u+0x1a5+i*4,0);
 e.equipment=new Map([[`${handle}:${0x10000000|230000}`,ga]]);e.put(ga+4,0x10000000|230000);
 e.setStat('Insight',0);e.stats.Insight=0;e.put(u+101,108);e.put(u+105,304);
 assert.deepEqual(e.setCharacterInsight(30),[]);assert.equal(e.u32(u+101),68);assert.equal(e.u32(u+105),104);
 e.stats.Insight=30;e.put(u+101,69);
 const warnings=e.setCharacterInsight(60);assert.equal(e.u32(u+101),69);assert.equal(e.u32(u+105),14);assert.match(warnings[0],/Frenzy resistance.*unexplained/);
});
test('full unmodified resources track attribute changes and undo',()=>{
 const e=make();e.transaction('setup',()=>{for(let i=0;i<6;i++)e.setStat(STAT_NAMES[i],ORIGIN_BASES[8][i]);e.setStat('Health',573);e.setStat('Stamina',90);e.setStat('Level',4);});
 const before=e.bytes.slice();
 e.transaction('raise vitality',()=>e.setCharacterAttribute('Vitality',15));assert.equal(e.stats.Level,9);assert.equal(e.stats.Health,682);assert.equal(e.stats.Stamina,90);
 e.transaction('raise endurance',()=>e.setCharacterAttribute('Endurance',10));assert.equal(e.stats.Stamina,91);
 e.undo();e.undo();assert.deepEqual(e.bytes,before);
});
test('modified or damaged resources remain unchanged until explicitly reset',()=>{
 const e=make();e.transaction('setup',()=>{e.setStat('Vitality',10);e.setStat('Endurance',9);e.setStat('Health',682);e.setStat('Stamina',165);});
 e.transaction('change vitality',()=>e.setCharacterAttribute('Vitality',11));assert.equal(e.stats.Health,682);assert.equal(e.stats.Stamina,165);
 const before=e.bytes.slice();e.transaction('reset resources',()=>e.resetBaseResources());assert.equal(e.stats.Health,594);assert.equal(e.stats.Stamina,90);
 e.undo();assert.deepEqual(e.bytes,before);
 e.transaction('out of range',()=>e.setCharacterAttribute('Vitality',150));assert.throws(()=>e.transaction('reset resources',()=>e.resetBaseResources()),/unknown/);
});
test('attributes allow out-of-range values and origin changes without clamping',()=>{
 const e=make();e.transaction('setup',()=>{e.setStat('Origin',0);for(let i=0;i<6;i++)e.setStat(STAT_NAMES[i],ORIGIN_BASES[0][i]);});
 e.transaction('uncapped',()=>e.setCharacterAttribute('Vitality',150));assert.equal(e.stats.Vitality,150);assert.equal(e.stats.Level,149);
 e.transaction('below origin',()=>e.setCharacterAttribute('Strength',1));assert.equal(e.stats.Strength,1);
 e.transaction('change origin',()=>e.setCharacterOrigin(6));assert.equal(e.stats.Origin,6);assert.equal(e.stats.Strength,1);
});
test('endurance updates matching saved resistances with equipped armor and preserves unexplained bonuses',()=>{
 const e=make(), u=e.usernameOffset, handle=0x90801234, ga=e.inventoryOffset+32;
 e.put(u+0x1a5,handle);for(let i=1;i<4;i++)e.put(u+0x1a5+i*4,0);
 e.equipment=new Map([[`${handle}:${0x10000000|230000}`,ga]]);e.put(ga+4,0x10000000|230000);
 e.setStat('Endurance',8);e.stats.Endurance=8;
 // Naked at endurance 8 is 26 / 33 / 26. Armor 230000 adds 8 / 6 / 0.
 e.put(u+89,34);e.put(u+93,39);e.put(u+97,31); // unexplained disease bonus
 const warnings=e.setCharacterAttribute('Endurance',1);
 assert.equal(e.u32(u+89),18);assert.equal(e.u32(u+93),16);assert.equal(e.u32(u+97),31);
 assert.equal(warnings.length,1);assert.match(warnings[0],/Disease resistance.*unexplained/);
});
