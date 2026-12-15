// A bounded, deterministic layout. Each flag appears once, including when paths
// merge or loop; every edge is still drawn even if it points upward.
export function layoutQuestGraph(edges, measuredHeights = {}, minimumLevels = {}) {
 const outgoing=new Map(), incoming=new Map(), ids=new Set();
 for(const [section,from,to,condition] of edges){
  ids.add(from);ids.add(to);
  if(!outgoing.has(from))outgoing.set(from,[]);
  outgoing.get(from).push({section,to,condition});
  incoming.set(to,(incoming.get(to)||0)+1);
 }
 const pending=new Map([...ids].map(id=>[id,incoming.get(id)||0]));
 const queue=[...ids].filter(id=>pending.get(id)===0), levels=new Map(queue.map(id=>[id,minimumLevels[id]||0]));
 const done=new Set();
 while(queue.length){const id=queue.shift();if(done.has(id))continue;done.add(id);
  for(const edge of outgoing.get(id)||[]){levels.set(edge.to,Math.max(levels.get(edge.to)||0,minimumLevels[edge.to]||0,(levels.get(id)||0)+1));pending.set(edge.to,pending.get(edge.to)-1);if(pending.get(edge.to)===0)queue.push(edge.to);}
 }
 // Cycles and nodes downstream of cycles remain visible; no endless traversal.
 for(const id of ids)if(!done.has(id)){if(!levels.has(id))levels.set(id,minimumLevels[id]||0);for(const edge of outgoing.get(id)||[])if(!levels.has(edge.to))levels.set(edge.to,Math.max(minimumLevels[edge.to]||0,levels.get(id)+1));}
 const rows=new Map();for(const id of ids){const level=levels.get(id)||0;if(!rows.has(level))rows.set(level,[]);rows.get(level).push(id);}
 const nodeWidth=300,gapX=54,gapY=115,pad=40;
 const columns=Math.max(1,...[...rows.values()].map(row=>row.length));
 const width=pad*2+columns*nodeWidth+(columns-1)*gapX;
 const positions=new Map(); let y=pad;
 for(const level of [...rows.keys()].sort((a,b)=>a-b)) {
  const row=rows.get(level), rowWidth=row.length*nodeWidth+(row.length-1)*gapX, left=(width-rowWidth)/2;
  const rowHeight=Math.max(...row.map(id=>measuredHeights[id]||160));
  row.forEach((id,i)=>positions.set(id,{id,x:left+i*(nodeWidth+gapX),y,width:nodeWidth,height:measuredHeights[id]||160}));
  y+=rowHeight+gapY;
 }
 const height=rows.size ? y-gapY+pad : pad*2;
 return {nodes:[...positions.values()],edges:edges.map(([section,from,to,condition,meta])=>({section,from,to,condition,inferred:!!meta?.inferred})),width,height};
}
