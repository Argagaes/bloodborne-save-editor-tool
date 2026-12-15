// Descriptions backed by the local time-of-day and common-event scripts.
export const sharedFlagMeanings = {
  9401:'first Hunter’s Dream visit reached',
  9403:'player reached a tracked Central Yharnam region',
  9800:'evening reached', 9801:'night reached', 9802:'Blood Moon reached',
  9461:'Micolash defeated', 9462:'Mergo’s Wet Nurse defeated',
  9463:'Shadows of Yharnam defeated', 9464:'The One Reborn defeated',
  9465:'Rom defeated', 9466:'Amygdala defeated',
  9467:'player reached a tracked location in Forbidden Woods',
  12301800:'Blood-starved Beast defeated', 12411800:'Father Gascoigne defeated',
  12411802:'Father Gascoigne encounter introduced', 12101800:'Gehrman defeated',
  12101802:'Gehrman’s final encounter introduced',
  72100121:'Gehrman’s early Hunter’s Dream conversation milestone',
  72100123:'Gehrman’s next Hunter’s Dream conversation milestone',
  72100125:'Gehrman’s later Hunter’s Dream conversation milestone',
  72100128:'Gehrman’s late dialogue or sleep-related conversation milestone',
  72300305:'accepted Djura’s request to spare Old Yharnam’s beasts',
  72400465:'Alfred’s later Cathedral Ward interaction; Church Bow can be taught',
  72410305:'Iosefka’s clinic window conversation advances to her next state',
  72410309:'Iosefka’s clinic window hostility response',
  72410403:'young girl was given the Red Jeweled Brooch',
  72410413:'young girl’s early conversation and Tiny Music Box reward request',
  72410421:'Red Messenger Ribbon handover dialogue',
  72410504:'Gilbert’s later window conversation milestone',
  72500359:'Alfred’s Cainhurst branch was active when the player left Cainhurst',
  72400510:'Arianna was directed to Oedon Chapel',
  72400511:'Arianna was directed to Iosefka’s Clinic',
  72800314:'Adella was directed to Oedon Chapel',
  72800315:'Adella was directed to Iosefka’s Clinic',
  72700451:'the Afflicted Beggar was directed to Iosefka’s Clinic',
  73200326:'Patches’s second conversation in his later Lecture Building branch',
  73400403:'Simon’s initial Hunter’s Nightmare dialogue choice',
  73400513:'Ludwig’s post-battle Church dialogue branch',
  73500602:'Simon’s later Research Hall dialogue',
  73600501:'Simon’s final Fishing Hamlet dialogue completed',
};

// Include only named associations. Unknown state descriptions stay unknown.
export function relatedFlagMeanings(note, currentId, questEntries=[]) {
  const local=new Map(questEntries.filter(flag=>flag.note && !/exact meaning unconfirmed|meaning unconfirmed|mapping may need calibration|unclassified/i.test(flag.note)).map(flag=>[flag.id,flag.note]));
  const results=[];
  for(const match of note.matchAll(/\b\d{4,8}\b/g)) {
    const id=Number(match[0]);
    if(id===currentId || results.some(entry=>entry.id===id)) continue;
    const meaning=sharedFlagMeanings[id] || local.get(id);
    if(meaning) results.push({id,meaning});
  }
  return results;
}

// Put known shared meanings directly beside the ID, wherever the note appears.
export function describeKnownFlagIds(note, currentId, questEntries=[]) {
  const meanings=new Map(relatedFlagMeanings(note,currentId,questEntries).map(({id,meaning})=>[id,meaning]));
  return note.replace(/\b\d{4,8}\b/g, (value,offset) => {
    const before=note[offset-1], after=note[offset+value.length];
    if (/[–—-]/.test(before || '') || /[–—-]/.test(after || '')) return value;
    const meaning=meanings.get(Number(value));
    return meaning ? `${value} (${meaning})` : value;
  });
}
