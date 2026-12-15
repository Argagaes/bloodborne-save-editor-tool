import React, {useEffect, useRef, useState} from 'react';
import {copySaveSlot, importSaveSlot, matchingSourceSlot, readSaveSlots} from './save-slots.js';
import {saveDownload} from './save-download.js';

export default function SaveSlotCopy({editor, revision, droppedFile}) {
  const [system,setSystem]=useState(null), [systemName,setSystemName]=useState(''), [target,setTarget]=useState(''), [error,setError]=useState('');
  const systemInput=useRef();
  async function download(bytes,name) { try { setError(''); await saveDownload(bytes,name); } catch(e) { setError(e?.message||String(e)); } }
  let source=null, slots, result, validationError='';
  try {
    if(system) {
      slots=readSaveSlots(system);
      source=matchingSourceSlot(system,editor.name,editor.original);
      if(target!=='') {
        if(source===null) result=importSaveSlot(system,Number(target),editor,{overwrite:true});
        else {
          const originalFace=editor.original.findIndex((_,i,a)=>i>=0xf000&&a[i]===70&&a[i+1]===65&&a[i+2]===67&&a[i+3]===69);
          const nameOffset=originalFace-34497;
          result=copySaveSlot(system,source,Number(target),editor.original.slice(nameOffset+1,nameOffset+33),{overwrite:true});
        }
      }
    }
  } catch(e) { validationError=e.message; }
  useEffect(()=>{ if(droppedFile?.file) openFile(droppedFile.file); },[droppedFile]);
  async function open(event) {
    const file=event.target.files?.[0]; event.target.value='';
    if(file) await openFile(file);
  }
  async function openFile(file) {
    try { const bytes=new Uint8Array(await file.arrayBuffer()); readSaveSlots(bytes); setSystem(bytes); setSystemName(file.name); setTarget(''); setError(''); }
    catch(e) {setSystem(null);setSystemName('');setTarget('');setError(e.message);}
  }
  const filename=target===''?'':`userdata${String(target).padStart(4,'0')}`;
  return <section className="panel"><h3>Copy character to another save slot</h3>
    <p className="panel-note">Back up the entire save folder and close the game first.</p>
    <p>Source: <strong>{editor.name}</strong>{source!==null&&` · slot ${source}`}</p>
    <div className="field"><span className="field-label">Choose userdata0010 from the destination save folder, or drop it anywhere on this page</span><div className="button-row"><input ref={systemInput} type="file" className="sr-only" aria-label="Open userdata0010 system file" onChange={open}/><button type="button" className="button secondary" onClick={()=>systemInput.current.click()}>Choose system file</button><span aria-live="polite">{systemName ? `Selected: ${systemName}` : 'No file selected'}</span></div></div>
    {slots&&source===null&&<p className="panel-note">This character has no matching summary in the destination file. A menu summary will be built from the character and a template; some preview details may be inaccurate until the game updates them. This import method has not been verified in-game.</p>}
    {slots&&<label className="field"><span className="field-label">Destination</span><select value={target} onChange={e=>{setTarget(e.target.value);setError('');}}><option value="">Choose a destination slot…</option>{slots.map(s=><option key={s.slot} value={s.slot} disabled={s.slot===source}>Slot {s.slot} · {s.slot===source?'source':s.occupied?`occupied${s.name?` (${s.name})`:''}`:'empty'}</option>)}</select></label>}
    {target!==''&&slots?.[Number(target)]?.occupied&&<div className="panel-note"><strong>Warning: slot {target} contains {slots[Number(target)].name || 'a character'}.</strong> Replacing the destination character file will overwrite that character. Back up the entire save folder first.</div>}
    {(error||validationError)&&<p className="error-text" role="alert">{error||validationError}</p>}
    {result&&<><p className="panel-note">Download both files and place them together in your save folder. The character downloads include your latest edits. The menu summary may show the source character’s old details until the game updates it.</p><div className="button-row"><button className="button primary" onClick={()=>download(editor.bytes,filename)}>Download edited character as {filename}</button><button className="button primary" onClick={()=>download(result,'userdata0010')}>Download userdata0010</button></div></>}
  </section>;
}
