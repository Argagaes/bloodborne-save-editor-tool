import candidates from './npc-character-candidates.json' with { type: 'json' };

// Map entity IDs to character identities, not event-flag or NPC parameter IDs.
const names = new Map(candidates.map(({entity,npc,label})=>[entity,{npc,label}]));
// The Central Yharnam script's 12410761 death handler transitions Gilbert's quest range.
names.set(2410781,{npc:'Gilbert’s beast form',label:'Central Yharnam'});
// Corroborated by the installed event scripts and local map/entity research.
for (const [id,npc,label] of [
  [10000,'Player character','current world'],
  [2410901,'Henryk','Tomb of Oedon'],
  [2400901,'Bloody Crow of Cainhurst','Grand Cathedral'],
  [2400732,'Lonely Old Woman, later corpse','Oedon Chapel'],
  [2400762,'Alfred, later corpse','Cathedral Ward'],
  [2300740,'Alfred, cooperator','Old Yharnam'],
  [2410740,'Alfred, cooperator','Central Yharnam'],
  [2400751,'Arianna’s child','Oedon Chapel'],
  [2400752,'Arianna, initial dialogue proxy','Cathedral Ward'],
  [2400766,'Skeptical Man, initial dialogue proxy','Cathedral Ward'],
  [2410780,'Gilbert, window dialogue proxy','Central Yharnam'],
  [2410782,'Gilbert, window hit detection','Central Yharnam'],
  [2410730,'Lonely Old Woman, window dialogue proxy','Central Yharnam'],
  [2410760,'Young Girl, window dialogue proxy','Central Yharnam'],
  [2410762,'Young Girl and Older Sister, window hit detection','Central Yharnam'],
  [2410850,'Older Sister, window dialogue proxy','Central Yharnam'],
  [2410783,'Patches, Gilbert window dialogue proxy','Central Yharnam'],
  [2410763,'Patches, girl’s window dialogue proxy','Central Yharnam'],
  [2410731,'Patches, Old Woman’s window dialogue proxy','Central Yharnam'],
  [2800671,'Adella, Hypogean Gaol corpse variant','Hypogean Gaol'],
  [3600900,'Brador, invasion variant','Fishing Hamlet'],
  [3600901,'Brador, invasion variant','Fishing Hamlet'],
  [3600902,'Brador, invasion variant','Fishing Hamlet'],
  [2400700,'Oedon Chapel Dweller','Cathedral Ward'],
  [2400756,'Afflicted Beggar, beast form','Cathedral Ward'],
  [2700756,'Afflicted Beggar, beast form','Forbidden Woods'],
  [2400758,'Arianna, childbirth variant','Oedon Chapel'],
  [2410771,'Arianna’s child','Central Yharnam'],
  [2400774,'Adella, after Arianna’s death','Oedon Chapel'],
  [2400775,'Adella, hostile variant after Arianna’s death','Oedon Chapel'],
  [2700912,'Valtr','Forbidden Woods'],
  [3200101,'Patches','Byrgenwerth'],
  [2600850,'Micolash','Nightmare of Mensis'],
  [3400800,'Ludwig the Accursed','Hunter’s Nightmare'],
  [3400801,'Ludwig the Holy Blade','Hunter’s Nightmare'],
  [3500905,'Lady Maria, friendly character','Research Hall'],
  [3600920,'Fishing Hamlet Priest','Fishing Hamlet'],
]) names.set(id,{npc,label});

export function characterEntityLabel(id) {
  const match=names.get(Number(id));
  return match ? `${match.npc}, ${match.label} (inferred)` : null;
}

export function labelCharacterEntities(text) {
  return text.replace(/\b(character\s+)(\d{5,7})\b/gi,(whole,prefix,id)=>{
    const label=characterEntityLabel(id);
    return label ? `${prefix}${id} — ${label}` : whole;
  });
}
