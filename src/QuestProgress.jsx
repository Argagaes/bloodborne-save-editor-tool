import React, {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {quests} from './quest-data.js';
import {questFlags,questStateRanges,inferQuestFlagGroups,readQuestFlag,writeQuestFlag} from './quest-flags.js';
import {inferredFlagGroupOffset} from './flag-group-layout.js';
import {describeKnownFlagIds} from './quest-flag-meanings.js';
import {labelCharacterEntities} from './npc-entity-labels.js';
import {isUnclassifiedQuestFlag} from './quest-flag-groups.js';
import {questPaths,questPathMinimumLevels} from './quest-paths.js';
import {layoutQuestGraph} from './quest-graph-layout.js';
import {centeredGraphScroll} from './quest-graph-viewport.js';
import eventIndex from './npc-event-index.json';
import {buildQuestFlagMapIndex,questFlagMapEvidence} from './quest-flag-map-evidence.js';
const flagMapIndex=buildQuestFlagMapIndex(eventIndex);

export default function QuestProgress({editor,act,revision,onOpenFlags}) {
 const [name,setName]=useState('Eileen the Crow'),[zoom,setZoom]=useState(1),[selected,setSelected]=useState(null),[heights,setHeights]=useState({});
 const viewport=useRef(null), drag=useRef(null);
 useEffect(()=>{setSelected(null);},[name]);
 function centerView(){const el=viewport.current;if(el){el.scrollLeft=centeredGraphScroll(el.scrollWidth,el.clientWidth);el.scrollTop=0;}}
 function startPan(e) { if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return; const el=viewport.current;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop};el.setPointerCapture(e.pointerId);el.classList.add('is-panning');e.preventDefault(); }
 function movePan(e) {const d=drag.current;if(!d||d.id!==e.pointerId)return;viewport.current.scrollLeft=d.left-(e.clientX-d.x);viewport.current.scrollTop=d.top-(e.clientY-d.y);}
 function stopPan(e) {if(drag.current?.id!==e.pointerId)return;drag.current=null;viewport.current?.classList.remove('is-panning');}
 const flags=questFlags[name]||[],range=questStateRanges[name],paths=questPaths[name]||[];
 const groups=useMemo(()=>inferQuestFlagGroups(editor.data),[editor.data]);
 const graph=useMemo(()=>layoutQuestGraph(paths,heights,questPathMinimumLevels[name]),[paths,heights,name]);
 useLayoutEffect(()=>{centerView();},[name,graph.width]);
 useLayoutEffect(()=>{
  const nodes=viewport.current?.querySelectorAll('[data-graph-flag]');
  if(!nodes?.length)return;
  const measure=()=>setHeights(previous=>{
   let next=previous;
   for(const node of nodes){const id=node.dataset.graphFlag, h=node.offsetHeight;if(h && previous[id]!==h){if(next===previous)next={...previous};next[id]=h;}}
   return next;
  });
  // Measure immediately, then follow font, layout and active-border changes.
  measure();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  nodes.forEach(el=>observer?.observe(el));
  window.addEventListener('resize',measure);
  return ()=>{observer?.disconnect();window.removeEventListener('resize',measure);};
 },[name,paths]);
 function baseFor(id){const group=Math.floor(id/1000);return Object.hasOwn(groups,group)?groups[group]:inferredFlagGroupOffset(group);}
 function status(id){const base=baseFor(id);if(base==null)return null;try{return readQuestFlag(editor,id,base);}catch{return null;}}
 function toggle(id){const on=status(id);setSelected(id);if(on===null)return;act(`Set NPC flag ${id} ${on?'off':'on'}`,()=>writeQuestFlag(editor,id,baseFor(id),!on));}
 const byId=new Map(flags.map(f=>[f.id,f]));
 const note=id=>{const f=byId.get(id);return f?labelCharacterEntities(describeKnownFlagIds(f.note,id,flags)):'State description unavailable';};
 const known=flags.filter(f=>range && f.id>=range[0]&&f.id<=range[1]&&!isUnclassifiedQuestFlag(f));
 const active=known.filter(f=>status(f.id)===true);
 const mapped=new Set(graph.nodes.map(n=>n.id)),unmapped=flags.filter(f=>!mapped.has(f.id));
 const unmappedSections=[...new Set(unmapped.map(f=>f.section||'Related flags'))];
 const coords=new Map(graph.nodes.map(n=>[n.id,n]));
 const node=(id,style)=>{const on=status(id),outgoing=style?paths.filter(([,from])=>from===id):[],maps=questFlagMapEvidence(flagMapIndex,id);return <button type="button" data-graph-flag={id} className={`quest-graph-node ${on===true?'is-active':''} ${selected===id?'is-selected':''}`} style={style} onClick={()=>toggle(id)} aria-pressed={on===null?undefined:on} disabled={on===null} title={note(id)}><span className="quest-graph-node-header"><strong>{id}</strong><span>{on===null?'Unavailable':on?'Set':'Not set'}</span></span><span className="quest-graph-note">{note(id)}</span><span className="quest-graph-map"><strong>Set by:</strong> {maps.set.length?maps.set.join(' · '):'No indexed map event'}</span><span className="quest-graph-map"><strong>Checked in:</strong> {maps.checked.length?maps.checked.join(' · '):'No indexed map event'}</span>{outgoing.map(([section,from,to,condition],i)=><span className="quest-graph-outcome" key={`${to}-${i}`}><strong>→ {to}</strong> · {condition}</span>)}</button>;};
 function edgePath(edge){const a=coords.get(edge.from),b=coords.get(edge.to),x1=a.x+a.width/2,y1=a.y+a.height,x2=b.x+b.width/2,y2=b.y,mid=(y1+y2)/2;return `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`;}
 const related=selected===null?[]:paths.filter(([,a,b])=>a===selected||b===selected);
 return <section className="panel quest-progress"><div className="panel-heading"><div><span className="eyebrow">Experimental</span><h3>Quest progression</h3></div><button className="button secondary" onClick={()=>onOpenFlags(name)}>Open flag editor</button></div>
 <p>Click a flag to toggle it. Arrows show researched transitions; dashed arrows are hypotheses. Other branches and flag locations may be unknown. Each click changes one flag, not an entire quest state. Map labels show indexed event-script writes and checks, which may involve multiple areas; dialogue scripts and unresolved calls are not fully indexed.</p>
 <label className="field quest-progress-select"><span className="field-label">NPC</span><select value={name} onChange={e=>{setZoom(1);setName(e.target.value);}}>{quests.filter(q=>questFlags[q.name]).map(q=><option key={q.name} value={q.name}>{q.name}</option>)}</select></label>
 {active.length>0?<p className="quest-active-summary"><strong>Set in this save:</strong> {active.map(f=>f.id).join(', ')}. More than one active state can indicate a conflicting or unusual save.</p>:<p className="quest-active-summary">No identified state in this NPC’s range is set, or its location is unavailable.</p>}
 {graph.nodes.length>0?<><div className="quest-map-toolbar"><span>Drag or scroll to pan; use the buttons to zoom. Select a node to toggle its flag.</span><div className="button-row"><button type="button" className="button secondary" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.5,Math.round((z-.1)*10)/10))} disabled={zoom<=.5}>−</button><span aria-live="polite">{Math.round(zoom*100)}%</span><button type="button" className="button secondary" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(1.5,Math.round((z+.1)*10)/10))} disabled={zoom>=1.5}>+</button><button type="button" className="button secondary" onClick={()=>{setZoom(1);requestAnimationFrame(centerView);}}>Reset view</button></div></div>
 <div className="quest-map-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Quest progression graph" onPointerDown={startPan} onPointerMove={movePan} onPointerUp={stopPan} onPointerCancel={stopPan} onLostPointerCapture={stopPan}><div className="quest-graph-bounds" style={{width:graph.width*zoom,height:graph.height*zoom}}><div className="quest-graph-stage" style={{width:graph.width,height:graph.height,left:`calc(50% - ${graph.width*zoom/2}px)`,transform:`scale(${zoom})`}}><svg className="quest-graph-edges" width={graph.width} height={graph.height} aria-hidden="true"><defs><marker id="quest-graph-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs>{graph.edges.map((edge,i)=><path key={`${edge.from}-${edge.to}-${i}`} d={edgePath(edge)} strokeDasharray={edge.inferred?'7 5':undefined} markerEnd="url(#quest-graph-arrow)"/>)}</svg>{graph.nodes.map(n=><React.Fragment key={n.id}>{node(n.id,{position:'absolute',left:n.x,top:n.y,width:n.width})}</React.Fragment>)}</div></div></div>
 {selected!==null&&<div className="quest-graph-details" aria-live="polite"><strong>Flag {selected}</strong><p>{note(selected)}</p>{related.length>0&&<><h4>Connections</h4><ul>{related.map(([section,from,to,condition],i)=><li key={i}><strong>{from} → {to}</strong> · {condition} <small>({section})</small></li>)}</ul></>}</div>}
 <p className="panel-note">Only researched connections are drawn. A flag can be set without satisfying every condition, and the game may change it on reload.</p></>:<p>Transitions for this NPC haven’t been mapped yet. The available flags are listed below.</p>}
 {unmapped.length>0&&<details className="quest-unmapped"><summary><strong>Flags without mapped connections ({unmapped.length})</strong></summary><p>These flags include other states, dialogue, rewards and research. Click one to toggle it; its placement does not imply a transition.</p>{unmappedSections.map(section=><div key={section}><h4>{section}</h4><div className="quest-path-states">{unmapped.filter(f=>(f.section||'Related flags')===section).map(f=><React.Fragment key={`${section}-${f.id}`}>{node(f.id)}</React.Fragment>)}</div></div>)}</details>}
 </section>;
}
