import React from 'react';
import {leagueHeld,setHeldItem} from './league-research.js';

export function HeldItemEditor({editor,act,revision,id,name}) {
 return <div><p>{name} held: <strong>{leagueHeld(editor,id)}</strong>. This is the item quantity, not the number already offered or consumed.</p><div className="form-grid">{['inventory','storage'].map(location=>{const items=editor.articles.filter(x=>x.family==='item'&&x.id===id&&x.location===location);const value=items.reduce((n,x)=>n+x.amount,0);return <form key={`${revision}-${id}-${location}`} onSubmit={event=>{event.preventDefault();const value=new FormData(event.currentTarget).get('quantity');act(`Set ${name} in ${location}`,()=>setHeldItem(editor,id,location,value));}}><label className="field"><span className="field-label">{name} · {location}</span><input type="number" min="0" max="4294967295" name="quantity" defaultValue={value} required/></label><button className="button secondary" type="submit">Set quantity</button></form>;})}</div></div>;
}
