import { inferredFlagGroupOffset } from './flag-group-layout.js';
import {questStateEvidence} from './quest-state-evidence.js';

// Group offsets are relative to SaveEditor.flagOffset. A group covers 1,000 flags.
export function inferFlagGroups(entries) {
  const groups = {};
  for (const {eventFlag, offset, mask} of entries) {
    const group = Math.floor(eventFlag / 1000);
    const bit = eventFlag % 1000;
    if (mask !== (0x80 >> (bit % 8))) continue;
    const base = offset - Math.floor(bit / 8);
    if (groups[group] === undefined) groups[group] = base;
    else if (groups[group] !== base) groups[group] = null;
  }
  return groups;
}

export function inferQuestFlagGroups(data) {
  const groups = {1:1002, 6:4127, 9:6002, 50001:1252, ...inferFlagGroups([...(data.shortcuts || []), ...(data['shortcut-auxiliary'] || []), ...(data.lamps || [])])};
  // Same map request groups used by the lamp relighting controls.
  for (const lamp of data.lamps || []) {
    const map = Math.floor(lamp.eventFlag / 10000) % 1000;
    const group = 70000 + map * 10;
    const base = lamp.offset - Math.floor((lamp.eventFlag % 1000) / 8) - 92000;
    if (Number.isSafeInteger(base) && base >= 0) {
      if (!Object.hasOwn(groups, group)) groups[group] = base;
      else if (groups[group] !== base) groups[group] = null;
    }
  }
  // Infer all known NPC groups using the pool layout; retain anchored conflicts as unavailable.
  for(const flag of Object.values(questFlags).flat()) {
    const group=Math.floor(flag.id/1000), offset=inferredFlagGroupOffset(group);
    if(offset===null)continue;
    if(!Object.hasOwn(groups,group))groups[group]=offset;
    else if(groups[group]!==offset)groups[group]=null;
  }
  return groups;
}

export function flagAddress(editor, flag, base) {
  if (!Number.isSafeInteger(flag) || flag < 0 || !Number.isSafeInteger(base) || base < 0) throw Error('Enter a valid flag and group offset.');
  const offset = editor.flagOffset + base + Math.floor((flag % 1000) / 8);
  if (offset < editor.flagOffset || offset >= editor.lced || offset >= editor.bytes.length) throw Error('Flag address is outside the character flag area.');
  return {offset, mask: 0x80 >> (flag % 8)};
}

export function readQuestFlag(editor, flag, base) {
  const {offset, mask} = flagAddress(editor, flag, base);
  return !!(editor.bytes[offset] & mask);
}

export function writeQuestFlag(editor, flag, base, enabled) {
  const {offset, mask} = flagAddress(editor, flag, base);
  editor.put(offset, enabled ? editor.bytes[offset] | mask : editor.bytes[offset] & ~mask, 1);
}

const range = (start, end) => Array.from({length:end-start+1}, (_, i)=>start+i);
export const questStateRanges = {
  'Eileen the Crow':[1360,1379], 'Alfred':[1340,1359],
  'Arianna':[1220,1239], 'Adella':[1300,1319],
  'Gilbert':[1240,1259], 'Iosefka and the Impostor':[1120,1139],
  'Simon':[1710,1729], 'Brador':[1730,1749],
  'Gehrman':[1020,1039], 'Master Willem':[1060,1079], 'Adeline':[1750,1769], 'Skeptical Man':[1160,1179],
  'Lonely Old Woman':[1180,1199], 'Afflicted Beggar':[1200,1219],
  'Djura':[1320,1325],
  'Young Girl and Older Sister':[1260,1279], 'Annalise, Queen of the Vilebloods':[1040,1059],
  'Oedon Chapel Dweller':[1100,1119], 'Patches the Spider':[1420,1439],
};
const candidateStates = (start, end, notes = {}) => range(start,end).map(id=>({id,section:'Candidate quest states',note:notes[id] || 'State in associated range; exact meaning unconfirmed'}));
export const questFlags = {
  'Eileen the Crow': [
    {id:1360,section:'Early encounters',note:'Initial state; Central Yharnam first encounter'},
    {id:1361,section:'Early encounters',note:'Eileen’s first Central Yharnam conversation has progressed'},
    {id:1362,section:'Early encounters',note:'Cathedral Ward placement reached while her first Central Yharnam conversation remained unadvanced'},
    {id:1363,section:'Early encounters',note:'Cathedral Ward placement reached after her first Central Yharnam conversation progressed'},
    {id:1364,section:'Tomb of Oedon',note:'Cathedral Ward warning-dialogue and Tomb encounter state. A transition after the Cathedral Ward encounter is possible, but no script setting this flag has been found'},
    {id:1365,section:'Tomb of Oedon',note:'Eileen joins Henryk fight from state 1363 or 1364'},
    {id:1366,section:'Tomb of Oedon',note:'Henryk defeated while state 1363 was active; Eileen is placed at an alternate Tomb of Oedon position. No normal transition to the Grand Cathedral branch has been identified'},
    {id:1367,section:'Tomb of Oedon',note:'Henryk defeated while state 1364 or 1365 was active'},
    {id:1373,section:'Grand Cathedral branches',note:'Before the Blood Moon; advances to the Grand Cathedral encounter when the Blood Moon is reached'},
    {id:1374,section:'Grand Cathedral branches',note:'Before the Blood Moon; advances to the hostile Grand Cathedral encounter when the Blood Moon is reached'},
    {id:1370,section:'Grand Cathedral branches',note:'Blood moon branch: Grand Cathedral encounter'},
    {id:1371,section:'Grand Cathedral branches',note:'Grand Cathedral opponent defeated from state 1370'},
    {id:1372,section:'Grand Cathedral branches',note:'Blood moon alternate branch; hostile NPC at Grand Cathedral'},
    {id:1375,section:'Grand Cathedral branches',note:'Late quest state; exact transition unconfirmed'},
    {id:1368,section:'Death and hostility branches',note:'Eileen death state'},
    {id:1369,section:'Death and hostility branches',note:'Eileen hostile state'},
    {id:1376,section:'Other state flags',note:'Additional death marker: Cathedral Ward event 12400650 can set it together with 1368',marker:true},
    ...range(1377,1379).map(id=>({id,section:'Other state flags',note:'Unclassified in the state range'})),
    ...range(1700,1705).map(id=>({id,section:'Death / hostility location',note:({1700:'Early Central Yharnam encounter',1701:'Cathedral Ward earlier state',1702:'Tomb of Oedon fight location',1703:'Tomb of Oedon alternate location',1704:'Grand Cathedral 1370/1371 branch',1705:'Grand Cathedral 1372 branch'})[id]})),
    ...[12410803,12410804,12410805,12410806,12410807,12410809,12410810,12410811].map(id=>({id,section:'Map event flags',note:({12410803:'Henryk death transition to 1366',12410804:'Henryk death transition to 1367',12410805:'Eileen death handler',12410806:'Eileen hostility handler',12410807:'Attack-response event completion; on after hostility in the supplied saves',12410809:'Henryk spawn checks',12410810:'Henryk death handler',12410811:'Eileen joins Henryk fight'})[id] + ' · event completion flag'})),
    {id:72410543,section:'First encounter death research',note:'On after Eileen was killed in the supplied first-encounter saves; likely dialogue state, exact function unverified'},
    {id:72410544,section:'First encounter death research',note:'On after hostility in the supplied saves; the Central Yharnam hostility event checks this signal'},
    {id:9382,section:'First encounter death research',note:'Changed on at death in the supplied saves; meaning and causal relationship to Eileen are unknown'},
    {id:50001900,section:'Badge pickup research',note:'Crow Hunter Badge item-lot pickup flag: on after collecting the badge in the supplied saves; common event 9910 can also set or clear it'},
    {id:6643,section:'Badge pickup research',note:'On after collecting the badge in the supplied saves; common event 9910 uses it to control item-lot flags'},
    {id:9074,section:'Rewards',note:'Bold Hunter’s Mark gift request'}, {id:9075,section:'Rewards',note:'Rune gift request'},
    ...[[6744,'Shake Off Cape'],[6751,'Shhh!'],[6754,'Approval'],[6750,'Wait']].map(([id,note])=>({id,section:'Gesture flags',note:`${note}; gesture ownership flag`})),
  ],
  'Alfred': [{id:50001820,section:'NPC item-lot research',note:'Alfred’s Cainhurst item lot 34040 contains the Radiance oath rune. Other events may affect this pickup flag.'},{id:50001800,section:'NPC item-lot research',note:'Item lot 34030 for NPC parameter 6151; first listed reward is Fire Paper. Pickup state is separate from quest progress.'},...candidateStates(1340,1359,{1340:'Initial Cathedral Ward placement; becomes 1344 if 9801 is on',1341:'First Ward placement, hostile',1342:'First Ward placement, dead / treasure',1343:'Ward corpse and treasure after Cainhurst branch (1351 and 72500359)',1344:'Later Ward placement, friendly',1345:'Later Ward placement, hostile',1346:'Later Ward placement, dead / treasure',1347:'Alfred’s later Cathedral Ward interaction has progressed; the Church Bow gesture can be taught',1350:'Cainhurst death-related state',1351:'Alfred’s Cainhurst branch; leaving Cainhurst sets the signal used for his later Cathedral Ward corpse and treasure'}),{id:72400465,section:'Dialogue',note:'Alfred’s later Cathedral Ward interaction; the dialogue can teach Church Bow'},{id:9072,section:'Rewards',note:'Gift request'},{id:9073,section:'Rewards',note:'Gift request'}],
  'Arianna': [{id:50001200,section:'NPC item-lot research',note:'Arianna’s item lot 28010 contains Arianna’s Shoes. This does not establish every reward branch.'},...candidateStates(1220,1239,{1220:'Initial state before her destination is resolved; can expire at the Blood Moon',1223:'Cathedral Ward state following a survivor transition; exact destination is unconfirmed',1224:'Oedon Chapel survivor state after a dialogue-triggered transition',1225:'Blood moon transition from 1224 (9802)',1226:'Later Blood Moon chapel state after The One Reborn is defeated',1228:'Later Blood Moon chapel state after Micolash is defeated; chapel object state changes',1230:'Set alongside Adella 1306 under cross-NPC conditions',1231:'Survivor removal branch associated with the Afflicted Beggar at Oedon Chapel',1234:'Blood moon reached while initial state 1220 was active'}), ...[72400480,72400489,72400498,72400499].map(id=>({id,section:'Talk and gifts',note:({72400480:'Arianna’s initial chapel greeting has been seen',72400489:'Used in Arianna’s blood-gift dialogue and cooldown handling; exact behavior unconfirmed',72400498:'Used for Arianna’s blood-gift dialogue and cooldown branch; exact behavior unconfirmed',72400499:'Set during Arianna’s blood-gift interaction; also signals Adella’s related quest transition'})[id]}))],
  'Adella': [{id:50001610,section:'NPC item-lot research',note:'Adella’s item lot 32030 contains Oedon Writhe, granting one Quicksilver Bullet from visceral attacks. Pickup state is separate from quest progress.'},...candidateStates(1300,1319,{1300:'Initial state',1303:'Adella has died outside her hostile Blood Moon branch',1304:'Adella’s Oedon Chapel placement after she is directed there from Hypogean Gaol',1305:'Oedon Chapel state following an Arianna blood-gift interaction; the dialogue script sets its transition signal',1306:'Oedon Chapel branch linked to Arianna; her associated state is also set',1307:'Oedon Chapel state after the Blood Moon, if her earlier chapel branch was active',1308:'Hostile encounter after the Blood Moon in the branch linked to Arianna',1312:'Survivor removal branch associated with the Afflicted Beggar at Oedon Chapel',1317:'Adella died in her hostile Blood Moon branch'}), ...[72400380,72400383,72400384,72400390,72400392,72400393,72400394,72400398].map(id=>({id,section:'Talk and gifts',note:({72400380:'Adella’s chapel greeting has been seen',72400383:'Used by Adella’s blood-gift dialogue branch; exact behavior unconfirmed',72400384:'Used by Adella’s later dialogue; exact behavior unconfirmed',72400390:'Set when the dialogue grants Blood of Adella',72400392:'Used for Adella’s blood-gift dialogue and cooldown branch',72400393:'Talk interaction signal; cleared by dialogue cleanup',72400394:'Set during Arianna’s blood-gift interaction and used to advance Adella’s quest state',72400398:'Used in Adella’s blood-gift cooldown handling; exact behavior unconfirmed'})[id]}))],
  'Gilbert': [...candidateStates(1240,1259,{1240:'Initial state',1241:'Gilbert’s window state after evening begins',1242:'Gilbert’s window state after night begins',1243:'Later Gilbert window state after his night conversation or the Blood Moon',1244:'Hostility-related window state; repeated attacks on Gilbert’s window can set it',1245:'Gilbert’s beast form has died; treasure is dropped',1246:'Blood Moon state that enables Gilbert’s beast form in Central Yharnam'}),{id:12410761,section:'Map events',note:'Character death handler; event completion flag'},{id:9066,section:'Rewards',note:'Flamesprayer gift request'},...[[72410500,'Gilbert’s first window conversation'],[72410501,'Gilbert’s next early window conversation'],[72410502,'Additional early conversation after its unlock condition'],[72410503,'Gilbert’s conversation after the Flamesprayer interaction'],[72410504,'Gilbert’s later window conversation; advances his quest state'],[72410505,'Gilbert’s final window conversation branch'],[72410512,'Used by the Flamesprayer gift interaction']].map(([id,note])=>({id,section:'Window dialogue',note}))],
  'Iosefka and the Impostor': [{id:50000805,section:'NPC item-lot research',note:'Item lot 24075 for NPC parameter 6071; first listed reward is One Third of Umbilical Cord. Alternative impostor state; conditions unverified.'},{id:50000800,section:'NPC item-lot research',note:'Iosefka’s impostor item lot 24070 contains Oedon Writhe, granting two Quicksilver Bullets from visceral attacks. Alternative impostor states can use different lots.'},...candidateStates(1120,1139,{1120:'Initial state; 9401 changes it to 1121',1121:'Iosefka’s clinic window character is enabled',1122:'Iosefka’s clinic window dialogue has advanced to its next state',1123:'Iosefka’s clinic window hostility response has been triggered; the window character is hidden',1124:'Evening has been reached and Iosefka’s early clinic window state is cleared'}),...range(1140,1159).map(id=>({id,section:'Impostor candidate states',note:'Impostor dialogue t241314 checks 1140–1149; the full range and individual states need verification'})),...range(72410300,72410311).map(id=>({id,section:'Clinic talk and gifts',note:({72410300:'Initial clinic window greeting has played',72410301:'Clinic window greeting and Iosefka’s Blood Vial request have occurred',72410302:'Early clinic window conversation milestone',72410303:'Next clinic window conversation milestone',72410304:'Later clinic window conversation milestone; affects the gift dialogue branch',72410305:'Clinic window dialogue signal that advances Iosefka’s window state',72410306:'Attack-response counter or handling flag; exact role unconfirmed',72410307:'Attack-response dialogue flag; cleared when the player next talks',72410308:'Attack-response dialogue flag; cleared when the player next talks',72410309:'Hostility signal set after the clinic window attack response',72410310:'Iosefka’s Blood Vial gift request',72410311:'Clinic window repeat-conversation milestone'})[id]}))],
  'Valtr, Master of the League': [{id:1790,section:'Death and dialogue',note:'Death-related flag'},{id:1800,section:'Death and dialogue',note:'Talk condition'},...range(6810,6812).map(id=>({id,section:'League',note:'League rank'})),{id:6813,section:'League',note:'League joined'},{id:6814,section:'League',note:'League talk flag'},...[[72700321,'Impurity rune request'],[72700322,'League Staff request'],[72700330,'Helm death / gift request']].map(([id,note])=>({id,section:'Rewards',note}))],
  'Simon': [
    {id:1720,section:'DLC progression',note:'Initial state used by the three DLC maps'},
    {id:1721,section:'DLC progression',note:'Simon moves to his later Hunter’s Nightmare location after his initial conversation choice and Ludwig’s post-battle head state; some branches also require Ludwig’s Church dialogue'},
    {id:1722,section:'DLC progression',note:'Research Hall placement after Simon’s initial conversation choice and the Research Hall progression event'},
    {id:1723,section:'DLC progression',note:'Simon’s wounded Fishing Hamlet placement; multiple paths through his conversations and DLC progression can reach it'},
    {id:1713,section:'DLC progression',note:'Simon’s Fishing Hamlet death state; his final dialogue sets the transition signal and requests his Bowblade reward. His death can also set this state'},
    ...range(1710,1712).map(id=>({id,section:'Death-related flags',note:({1710:'Hunter’s Nightmare first Simon death event',1711:'Hunter’s Nightmare second Simon death event',1712:'Research Hall Simon death event'})[id]})),
    ...range(1714,1719).map(id=>({id,section:'Other state flags',note:'State-range flag; meaning unconfirmed'})),
    {id:1724,section:'Other state flags',note:'State-range flag; meaning unconfirmed'},
    ...range(1725,1727).map(id=>({id,section:'Hostility branches',note:({1725:'Hunter’s Nightmare first Simon hostile state',1726:'Hunter’s Nightmare second Simon hostile state',1727:'Research Hall Simon hostile state'})[id]})),
    ...range(1728,1729).map(id=>({id,section:'Other state flags',note:'State-range flag; meaning unconfirmed'})),
    {id:73400402,section:'Dialogue and event signals',note:'Simon’s first Hunter’s Nightmare conversation was answered; either response sets this flag'},
    {id:73400403,section:'Dialogue and event signals',note:'Set by one of Simon’s initial Hunter’s Nightmare dialogue choices; required by several later placement transitions'},
    {id:73400513,section:'Dialogue and event signals',note:'A Ludwig post-battle Church dialogue branch; some paths to Simon’s later location check it'},
    {id:73500601,section:'Dialogue and event signals',note:'Simon’s initial Research Hall dialogue has been played'},
    {id:73500602,section:'Dialogue and event signals',note:'Set after a later Research Hall conversation with Simon; used by one path to his Fishing Hamlet placement'},
    {id:73600503,section:'Dialogue and event signals',note:'Simon’s first Fishing Hamlet dialogue has been played'},
    {id:73600521,section:'Dialogue and event signals',note:'Signal set during Simon’s final Fishing Hamlet dialogue sequence'},
    {id:73600501,section:'Dialogue and event signals',note:'Set after Simon’s final Fishing Hamlet dialogue sequence; advances the wounded placement to his death state'},
    ...[[73400430,'Hunter’s Nightmare bowblade request'],[73400431,'Hunter’s Nightmare bowblade request'],[73500630,'Research Hall bowblade request'],[73600530,'Fishing Hamlet bowblade request']].map(([id,note])=>({id,section:'Bowblade requests',note}))],
  'Gehrman': [...candidateStates(1020,1039,{1020:'Initial state; 9403 advances it to 1021',1021:'Hunter’s Dream placement enabled',1022:'After dialogue signal 72100121 and leaving the Dream; 9800 can advance it to 1023',1023:'Hunter’s Dream placement enabled',1024:'After dialogue signal 72100123 and leaving the Dream; 12301800 or 9801 advances it to 1025',1025:'Hunter’s Dream placement enabled',1026:'After dialogue signal 72100125 and leaving the Dream; hidden / random placement branch',1027:'After 9802, dialogue signal 72100128 and leaving the Dream; random placement branch',1028:'Gehrman’s late Hunter’s Dream placement after Mergo’s Wet Nurse is defeated',1029:'Gehrman’s final encounter has been introduced',1030:'Gehrman’s boss encounter has been defeated'}),{id:12101800,section:'Boss event',note:'Gehrman defeat flag; boss progression, not a revival preset'}],
  'Skeptical Man': [{id:50000900,section:'NPC item-lot research',note:'Item lot 25000 for NPC parameter 6080; first listed reward is Pungent Blood Cocktail. Branch behavior is unverified.'},...candidateStates(1160,1179,{1160:'Initial state; 9802 may move it to 1170',1161:'Death state after character 2400765 dies',1163:'Cathedral Ward survivor state following an earlier transition; exact destination unconfirmed',1164:'Oedon Chapel survivor state after a prior transition',1165:'Oedon Chapel survivor state after the Blood Moon',1166:'Survivor removal branch associated with the Afflicted Beggar at Oedon Chapel',1167:'Chapel character placement branch',1168:'Transitions to 1164 on Cathedral Ward load',1169:'Transitions to 1163 on Cathedral Ward load',1170:'Late state when the Blood Moon is reached while he remains in his initial state'})],
  'Lonely Old Woman': [{id:50001000,section:'NPC item-lot research',note:'Item lot 26040 for NPC parameter 6090; first listed reward is Sedative. Branch behavior is unverified.'},...candidateStates(1180,1199,{1180:'Initial state',1181:'Oedon Chapel placement state after she is directed to the chapel',1183:'Death of character 2400730',1184:'Chapel placement branch',1185:'At Oedon Chapel after night begins; follows the initial chapel state',1186:'Later Oedon Chapel state after the player reaches a tracked location in Forbidden Woods',1187:'Later chapel state after a dialogue signal; follows the Forbidden Woods progression condition',1188:'Later chapel dialogue branch after the relevant interaction signal repeats',1189:'Later chapel branch after a dialogue signal; follows her previous late dialogue state',1191:'Survivor removal branch associated with the Afflicted Beggar at Oedon Chapel',1193:'She was directed to Oedon Chapel; transitions to her chapel placement state (1181)',1194:'She was directed to Iosefka’s Clinic; transitions to the clinic survivor state (1190)'})],
  'Afflicted Beggar': [{id:50001100,section:'NPC item-lot research',note:'The Afflicted Beggar’s item lot 27070 contains a Beast rune with transformation and falling-damage effects. Shared or alternative lot behavior is unverified.'},...candidateStates(1200,1219,{1200:'Initial state',1205:'Chapel human placement branch',1206:'Chapel human placement branch',1207:'Chapel human placement branch',1208:'Afflicted Beggar chapel branch checked by the event that removes other survivors',1210:'Death state for the chapel human and beast characters'})],
  'Brador': [...candidateStates(1730,1749,{1730:'Brador’s Underground Cell character has died; the event clears his other quest-state bits'})],
  'Doll': [{id:12100122,note:'Small Hair Ornament condition (may be recalculated)'},{id:72100112,note:'Tear Stone gift request'},{id:6700,note:'Level-up in use (temporary)'}],
  'Annalise, Queen of the Vilebloods': [...candidateStates(1040,1059,{1040:'Initial state; checked by Annalise dialogue',1041:'State checked by Annalise dialogue',1042:'Annalise’s throne character is hidden and the alternate throne object is enabled; Alfred’s late Cainhurst branch can set it'}),{id:9042,section:'Rewards',note:'Covenant rune gift request'},{id:9043,section:'Rewards',note:'Queenly Flesh award request'}],
  'Djura': [{id:50001700,section:'NPC item-lot research',note:'Item lot 33010 for NPC parameter 6300; first listed reward is Powder Keg Hunter Badge. Pickup state may be rewritten by other events.'},...candidateStates(1320,1325,{1320:'Friendly team state; approaching a region can change it to 1321',1321:'Enemy team state after entering region 2302710',1322:'Enemy team state after entering specified regions',1323:'Hostile branch after attacks or other conditions',1324:'Death state; character disabled and treasure dropped',1325:'Djura’s friendly state after agreeing to spare the beasts of Old Yharnam'}),{id:12300704,section:'Map events',note:'Djura death handler; event completion flag'},{id:72300305,section:'Dialogue',note:'Accepted Djura’s request to spare the beasts of Old Yharnam; his friendly quest state checks this signal'},{id:9071,section:'Rewards',note:'Powder Keg Hunter Badge gift request'},{id:6757,section:'Gesture flags',note:'Brush off Dust; gesture ownership flag'}],
  'Oedon Chapel Dweller': [...candidateStates(1100,1119,{1100:'Initial state',1106:'The Oedon Chapel Dweller’s death state',1108:'Chapel Dweller removal branch associated with the Afflicted Beggar'}),{id:6753,section:'Gesture flags',note:'Triumph; gesture ownership flag'}],
  'Patches the Spider': [...candidateStates(1420,1439,{1420:'Initial Patches state before his Lecture Building interaction',1421:'Lecture Building conversation state after the first interaction',1422:'Later Lecture Building state after his conversation and the defeat of both Amygdala and Micolash',1423:'Later Patches state after speaking to him again in the late Lecture Building branch and leaving the Byrgenwerth map',1430:'Patches becomes hostile after being attacked below half health in the Lecture Building',1431:'Patches’s Lecture Building character has died'}),{id:73200321,section:'Dialogue',note:'Patches’s initial Lecture Building interaction; advances his first quest state'},{id:73200324,section:'Dialogue',note:'Later Lecture Building conversation; together with Amygdala and Micolash defeat, advances Patches to his next state'},{id:73200325,section:'Dialogue',note:'First conversation in Patches’s later Lecture Building branch'},{id:73200326,section:'Dialogue',note:'Second conversation in Patches’s later Lecture Building branch; leaving the map then advances his state'},{id:6756,section:'Gesture flags',note:'Beg for Life; gesture ownership flag'},{id:9077,section:'Rewards',note:'Nightmare Frontier rune gift request'}],
  'Young Girl and Older Sister': [...candidateStates(1260,1279,{1260:'Initial state; time or dialogue conditions can move it on',1261:'Young girl’s early window state after the Father Gascoigne encounter introduction and her first conversation',1263:'Young girl’s later window state after night begins',1264:'The girl was given the Red Jeweled Brooch; map load advances her window state to 1267',1265:'Young girl’s window dialogue branch after another interaction; the map advances it to her later window state. The exact dialogue remains uncertain',1266:'Map load changes it to 1268',1267:'Young girl’s later window state; it advances again at the Blood Moon',1268:'Clinic-related survivor state checked by the impostor’s dialogue',1269:'Later young girl window state reached from an earlier night branch; the exact dialogue conditions remain uncertain',1270:'Young girl’s window state after night begins while her initial state is active',1271:'Later window state after the Blood Moon',1272:'The Red Messenger Ribbon was handed over; map load advances the window state to 1273',1273:'Enables an object and treasure at the window'}),{id:72410413,section:'Dialogue',note:'Early conversation with the young girl; the dialogue requests the Tiny Music Box reward'},{id:72410403,section:'Dialogue',note:'The Red Jeweled Brooch was handed to the young girl'},{id:72410421,section:'Dialogue',note:'The Red Messenger Ribbon was handed over'},{id:9067,section:'Rewards',note:'Tiny Music Box gift request'}],
  'Adeline': [{id:50002270,section:'NPC item-lot research',note:'Adeline’s item lot 43040 contains the third Brain Fluid key item. Human and head branches may differ.'},{id:50002250,section:'NPC item-lot research',note:'Adeline’s item lot 43030 contains the Balcony Key. Human and head branches may differ.'},...candidateStates(1750,1769,{1750:'Death branch; Research Hall disables the human and head characters',1751:'Head character branch with treasure handling',1752:'Alternative human placement branch',1760:'Initial state when the range is empty; human character',1761:'Adeline’s Research Hall state after an early dialogue interaction',1762:'Later Research Hall state after dialogue; enables Adeline’s head character'}), ...[[73500320,'Blood of Adeline request'],[73500321,'Balcony Key request'],[73500322,'Milkweed rune request']].map(([id,note])=>({id,section:'Rewards',note}))],
  'Master Willem': [{id:50000400,section:'NPC item-lot research',note:'Master Willem’s item lot 20000 contains an Eye rune that increases Discovery by 70. Event 9910 may rewrite this pickup flag.'},...candidateStates(1060,1079,{1060:'Initial state',1061:'Master Willem has died; his Byrgenwerth character is disabled and treasure is dropped'}),{id:73200300,section:'Dialogue',note:'Interaction with Master Willem; the map event plays his response animation and can award Insight'}],
  'Yamamura the Wanderer': [{id:13501900,section:'Cell encounter',note:'Death-handler completion flag (slot 0); hides cell character 3500930 on reload. Clearing it alone is not a tested revival preset'}],
  'Fishing Hamlet Priest': [{id:73600300,note:'Accursed Brew gift request'}],
  'Ludwig (head)': [{id:73400424,note:'Holy Moonlight Sword gift request'}],
};

// Keep descriptions shared by quest controls, comparisons and flag references.
for (const [npc, entries] of Object.entries(questStateEvidence)) {
  for (const flag of questFlags[npc] || []) if (Object.hasOwn(entries, flag.id)) flag.note = entries[flag.id];
}
