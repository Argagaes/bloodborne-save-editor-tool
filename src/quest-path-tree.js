// Build a forest from directed transitions. Shared destinations are repeated under
// each parent so every branch stays connected; cycles stop at the repeated state.
export function questPathForest(edges) {
 const outgoing=new Map(), incoming=new Set(), nodes=new Set();
 for(const [section,from,to,condition] of edges) {
  nodes.add(from);nodes.add(to);incoming.add(to);
  if(!outgoing.has(from))outgoing.set(from,[]);
  outgoing.get(from).push({section,to,condition});
 }
 const roots=[...nodes].filter(id=>!incoming.has(id)), visited=new Set();
 function build(id,ancestors) {
  visited.add(id);
  if(ancestors.has(id))return {id,cycle:true,children:[]};
  const next=new Set(ancestors);next.add(id);
  return {id,children:(outgoing.get(id)||[]).map(edge=>({...edge,node:build(edge.to,next)}))};
 }
 const forest=roots.map(id=>build(id,new Set()));
 for(const id of nodes)if(!visited.has(id))forest.push(build(id,new Set()));
 return forest;
}
