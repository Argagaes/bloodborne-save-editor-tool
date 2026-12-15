import React, {useState} from 'react';
import LeagueResearch from './LeagueResearch.jsx';
import {HeldItemEditor} from './CovenantItems.jsx';
import {leagueFlag,setLeagueFlag} from './league-research.js';
import {questFlags} from './quest-flags.js';

const covenants=[
 {id:'executioners',name:'Executioners',rune:'Radiance',npc:'Alfred',info:'Radiance is associated with Alfred’s quest. Related quest-state flags describe Alfred’s branches; none is a confirmed membership switch.',url:'https://bloodborne.wiki.fextralife.com/Executioners'},
 {id:'vilebloods',name:'Cainhurst Vilebloods',rune:'Corruption',npc:'Annalise, Queen of the Vilebloods',info:'Blood Dregs can be offered to Annalise. The Vileblood Register is server-based; a reliable save field for the number offered has not been identified.',url:'https://bloodborne.wiki.fextralife.com/Cainhurst_Vilebloods',item:{id:704,name:'Blood Dregs'}},
 {id:'hunters',name:'Hunter of Hunters',rune:'Hunter',npc:'Eileen the Crow',info:'Hunter is associated with Eileen’s quest. Her encounter and death flags are related quest evidence, not a verified membership switch.',url:'https://bloodborne.wiki.fextralife.com/Hunter_of_Hunters'},
 {id:'league',name:'The League',rune:'Impurity',url:'https://bloodborne.wiki.fextralife.com/The_League'},
 {id:'beast',name:'The Blood Beast',rune:"Beast's Embrace",info:'Beast’s Embrace is associated with Laurence. No covenant offering counter has been identified.',url:'https://bloodborne.wiki.fextralife.com/The_Blood_Beast',flags:[{id:13401850,note:'Laurence-related boss event; use the Bosses page to change boss state safely.'}]},
 {id:'lumenwood',name:'Lumenwood Kin',rune:'Milkweed',npc:'Adeline',info:'Adeline’s Brain Fluid requests lead to Milkweed. The three Brain Fluid key items are tracked separately by the game; no repeatable covenant offering counter has been identified.',url:'https://bloodborne.wiki.fextralife.com/Lumenwood_Kin',keys:[4340,4341,4342]},
];
export default function CovenantResearch({editor,act,revision}) {
 const [selected,setSelected]=useState('league');const c=covenants.find(x=>x.id===selected);
 const runes=editor.upgrades.filter(u=>u.kind===2 && u.effects.some(id=>editor.effectInfo(id).name===c.rune));
 const flags=c.npc?(questFlags[c.npc]||[]):(c.flags||[]);
 return <div><div className="segmented" aria-label="Covenants">{covenants.map(x=><button key={x.id} className={x.id===selected?'selected':''} aria-pressed={x.id===selected} onClick={()=>setSelected(x.id)}>{x.name}</button>)}</div>
 {c.id==='league'?<LeagueResearch editor={editor} act={act} revision={revision}/>:<section className="panel quest-research"><div className="panel-heading"><div><span className="eyebrow">Experimental</span><h3>{c.name}</h3></div></div><p>{c.info}</p><p>Oath rune <strong>{c.rune}</strong>: {runes.length?runes.map(u=>u.location||'unknown location').join(', '):'not found in parsed upgrades'}. Possession does not establish quest state.</p>
 {c.item&&<HeldItemEditor editor={editor} act={act} revision={revision} id={c.item.id} name={c.item.name}/>}
 {c.keys&&<p>Brain Fluid key items present: {c.keys.map((id,i)=>`#${i+1}: ${editor.articles.some(a=>a.id===id)?'yes':'not found'}`).join(' · ')}. These are separate key items, not an offering count.</p>}
 <h4>Related flags</h4><p>These are inferred quest, pickup or request bits, not verified covenant switches. The game may recalculate them; use a copy.</p>{flags.map(item=>{let on=false,available=true;try{on=leagueFlag(editor,item.id);}catch{available=false;}return <label key={`${item.id}-${item.note}`} className="quest-flag"><input type="checkbox" checked={on} disabled={!available||c.id==='beast'} onChange={event=>act(`Set covenant flag ${item.id}`,()=>setLeagueFlag(editor,item.id,event.target.checked))}/><span><strong>{item.id}</strong> · {item.note}<small>{available?'Inferred location; individual behavior unverified.':'Location unavailable.'}</small></span></label>;})}
 <p className="panel-note"><a href={c.url} target="_blank" rel="noopener noreferrer">Covenant reference</a> · Related NPC flags are also available under NPC quests.</p></section>}</div>;
}
