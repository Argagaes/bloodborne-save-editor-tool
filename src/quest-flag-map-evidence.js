// Map-event source labels, not a claim that a save flag belongs to one map.
const names={
 m21_00_00_00:'Hunter’s Dream',m21_01_00_00:'Abandoned Old Workshop',
 m22_00_00_00:'Hemwick Charnel Lane',m23_00_00_00:'Old Yharnam',
 m24_00_00_00:'Cathedral Ward / Grand Cathedral',m24_01_00_00:'Central Yharnam / Tomb of Oedon',
 m24_02_00_00:'Upper Cathedral Ward',m25_00_00_00:'Cainhurst',
 m26_00_00_00:'Nightmare of Mensis / Mergo’s Loft',m27_00_00_00:'Forbidden Woods',
 m28_00_00_00:'Yahar’gul / Hypogean Gaol',m32_00_00_00:'Byrgenwerth / Lecture Building',
 m33_00_00_00:'Nightmare Frontier',m34_00_00_00:'Hunter’s Nightmare',
 m35_00_00_00:'Research Hall / Astral Clocktower',m36_00_00_00:'Fishing Hamlet',
 common:'Shared event',m29:'Chalice event',
};
function label(map){return names[map]||`${map} (map event)`;}
export function buildQuestFlagMapIndex(index){
 const result=new Map();
 const entry=id=>{if(!result.has(id))result.set(id,{set:new Set(),checked:new Set()});return result.get(id);};
 for(const [id,sites] of Object.entries(index.flags||{})) for(const site of sites) {
  if(site.action==='set' && site.map)entry(Number(id)).set.add(label(site.map));
 }
 for(const [key,checks] of Object.entries(index.checks||{})) {
  const map=key.split('.')[0];
  for(const [id] of checks.flags||[])entry(id).checked.add(label(map));
 }
 return result;
}
export function questFlagMapEvidence(index,id){
 const found=index.get(id);
 return {set:[...(found?.set||[])].sort(),checked:[...(found?.checked||[])].sort()};
}
