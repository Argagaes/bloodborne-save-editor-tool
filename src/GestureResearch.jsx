import React from 'react';
import {readGestures,setGesture} from './gestures.js';

export default function GestureResearch({editor,act,revision}) {
  let entries, error;
  try { entries=readGestures(editor); } catch(e) { error=e.message; }
  return <section className="panel quest-research"><div className="panel-heading"><div><h3>Gestures</h3></div></div>
    <p>Choose which gestures this character has learned. For gestures taught through events, the corresponding teaching flag is also updated; changing it may affect whether the gesture can be taught again. Changes have not been verified in game.</p>
    {error?<p role="alert">{error}</p>:<>
      <p>{entries.filter(g=>g.owned).length} of {entries.length} learned.</p>
      {entries.map(g=><label key={g.id} className="quest-flag"><input type="checkbox" checked={g.owned} onChange={event=>act(`Set ${g.name} gesture`,()=>setGesture(editor,g.id,event.target.checked))}/><span><strong>{g.name}</strong><small>Gesture ID {g.id}{g.teachFlag!==null?` · teaching flag ${g.teachFlag}`:' · no teaching flag identified'}{g.taught!==null&&g.taught!==g.owned?' · teaching flag differs from learned state':''}</small></span></label>)}
    </>}
    <p className="panel-note"><a href="https://www.bloodborne-wiki.com/2015/03/gestures.html" target="_blank" rel="noopener noreferrer">Gesture reference</a></p>
  </section>;
}
