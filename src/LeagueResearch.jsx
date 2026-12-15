import React from 'react';
import {LEAGUE_FLAGS,leagueFlag,setLeagueFlag,leagueCountCandidates,leagueHeld,setLeagueCount} from './league-research.js';
import {HeldItemEditor} from './CovenantItems.jsx';

export default function LeagueResearch({editor,act,revision}) {
  let count,error='';try{count=leagueCountCandidates(editor);}catch(e){error=e.message;}
  const groups=[...new Set(LEAGUE_FLAGS.map(x=>x.group))];
  const impurity=editor.upgrades.filter(u=>u.kind===2&&u.effects.some(id=>editor.effectInfo(id).name==='Impurity'));
  return <section className="panel quest-research">
    <div className="panel-heading"><div><span className="eyebrow">Experimental</span><h3>The League</h3></div></div>
    <p>Track the League's Vermin progress, Valtr and related reward flags. Save flag locations are inferred; individual changes and their effects on the quest have not been tested. The game may recalculate some flags.</p>
    <p>Oath rune <strong>Impurity</strong>: {impurity.length?impurity.map(u=>u.location||'unknown location').join(', '):'not found in parsed upgrades'}.</p>
    <h4>Vermin</h4>
    <HeldItemEditor editor={editor} act={act} revision={revision} id={1700} name="Uncrushed Vermin"/>
    {count?<><p>The game uses flags 6800–6808 for the crushed-Vermin value. The game's event-value reader treats the last flag as the low bit; the save offset remains inferred.</p><form key={`${revision}-count`} onSubmit={e=>{e.preventDefault();const value=new FormData(e.currentTarget).get('count');act('Set crushed Vermin count',()=>setLeagueCount(editor,value));}}><label className="field"><span className="field-label">Crushed Vermin (0–255)</span><input type="number" name="count" min="0" max="255" defaultValue={count.highFirst} required/></label><button className="button secondary" type="submit">Set crushed count</button></form><p className="panel-note">Milestone flags and the two intermediate values are separate and are not changed by this control; the game can recalculate them. Test on a copy. Raw bits: <code>{count.bits}</code>.</p></>:<p>Count unavailable: {error}</p>}
    <h4>Rewards and progress</h4>
    <p>Joining grants Impurity. After crushing one Vermin, speak to Valtr for the League Staff and League Oath; after five, exhaust his dialogue for the later gesture and helm sequence. Possessing an item does not prove its reward event was completed.</p>
    <p>League Staff held: <strong>{leagueHeld(editor,131)>0?'Yes':'Not found'}</strong> · Master's Iron Helm held: <strong>{leagueHeld(editor,260000)>0?'Yes':'Not found'}</strong></p>
    {groups.map(group=><div key={group}><h4>{group}</h4>{LEAGUE_FLAGS.filter(x=>x.group===group).map(item=>{let checked=false,available=true;try{checked=leagueFlag(editor,item.id);}catch{available=false;}return <label className="quest-flag" key={item.id}><input type="checkbox" disabled={!available} checked={checked} onChange={event=>act(`Set League flag ${item.id}`,()=>setLeagueFlag(editor,item.id,event.target.checked))}/><span><strong>{item.label}</strong> · flag {item.id}<small>{available?'Inferred save location; changing this bit may not update related state.':'Flag location unavailable.'}</small></span></label>;})}</div>)}
    <details className="quest-entry"><summary><strong>Raw Vermin counter bits</strong></summary><p>Individual bits for the two intermediate values (6780–6787 and 6790–6797) and combined value (6800–6808). Their interactions with inventory changes require testing. The game can overwrite these.</p>{[...Array.from({length:8},(_,i)=>6780+i),...Array.from({length:8},(_,i)=>6790+i),...Array.from({length:9},(_,i)=>6800+i)].map(id=>{let checked=false,available=true;try{checked=leagueFlag(editor,id);}catch{available=false;}return <label className="quest-flag" key={id}><input type="checkbox" disabled={!available} checked={checked} onChange={event=>act(`Set League counter bit ${id}`,()=>setLeagueFlag(editor,id,event.target.checked))}/><span>Flag {id}</span></label>;})}</details>
    <p className="panel-note">Sources: <a href="https://www.bloodborne-wiki.com/2015/11/the-league.html" target="_blank" rel="noopener noreferrer">The League</a>, <a href="https://www.bloodborne-wiki.com/2015/11/valtr-master-of-league.html" target="_blank" rel="noopener noreferrer">Valtr</a>, and installed game events 6788, 6789 and 6809.</p>
  </section>;
}
