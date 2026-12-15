// Reviewed against the installed map events and talk scripts. An entry describes
// a state transition or placement; it is not a tested quest-reset recipe.
export const questStateEvidence = {
  'Eileen the Crow': {
    1375:'A later Eileen branch reached when the player enters a tracked Forbidden Woods region while her early Central Yharnam or Cathedral Ward state is active; the full outcome remains uncertain',
  },
  'Alfred': {
    1348:'Alfred’s Cainhurst state after his later Cathedral Ward dialogue state; the Cainhurst map advances the transition',
  },
  'Arianna': {
    1222:'Arianna has died at Oedon Chapel; this is set when one of her chapel character variants dies',
    1229:'Arianna’s later childbirth-related state after her post-birth conversation',
    1232:'Arianna was directed to Oedon Chapel; the map advances this to her chapel placement state',
    1233:'Arianna was directed to Iosefka’s Clinic; the map advances this to her clinic-related state',
    1235:'Arianna’s later Central Yharnam character has died after the childbirth branch',
    1236:'Arianna’s child has died while Arianna’s later character is still alive',
  },
  'Adella': {
    1301:'Adella has responded to the player wearing recognized Church attire in Hypogean Gaol',
    1309:'Adella’s clinic-related state after she is directed to Iosefka’s Clinic',
    1310:'A later Hypogean Gaol state after a dialogue branch and additional revisit signals; its exact outcome remains uncertain',
    1311:'Adella’s Hypogean Gaol state after the destination choice is declined or cancelled',
    1313:'Adella was directed to Oedon Chapel; the map advances this to her chapel placement state',
    1314:'Adella was directed to Iosefka’s Clinic; the map advances this to her clinic-related state',
    1315:'Adella’s Hypogean Gaol character has died',
    1316:'The Blood Moon was reached while Adella was still in one of her initial Hypogean Gaol states',
  },
  'Lonely Old Woman': {
    1190:'Clinic-related state after the Old Woman is directed to Iosefka’s Clinic',
    1195:'The Blood Moon was reached while the Old Woman was still in her initial window state',
  },
  'Afflicted Beggar': {
    1202:'The Beggar has transformed into his beast form in Forbidden Woods',
    1203:'The Beggar’s human or beast character has died in Forbidden Woods',
    1204:'Clinic-related state after the Beggar is directed to Iosefka’s Clinic',
    1209:'The Beggar was directed to Iosefka’s Clinic; map events advance this to his clinic-related state',
    1211:'A late Beggar branch set by the Blood Moon while he is still in an early Forbidden Woods state, or by separate chapel conditions',
  },
  'Brador': {1735:'Initial Brador cell state when none of his quest-state flags is set'},
  'Oedon Chapel Dweller': {
    1101:'Chapel Dweller’s state after his initial dialogue signal',
    1102:'Chapel Dweller’s state after at least one tracked survivor-related chapel event',
    1103:'Chapel Dweller’s state after a later dialogue signal; its precise trigger remains uncertain',
    1104:'The Skeptical Man, Old Woman, Arianna and Adella are all in qualifying chapel states',
    1105:'At least one tracked survivor is absent after the four survivor checks have completed',
    1109:'The Chapel Dweller was attacked while a particular dialogue condition was active',
  },
  'Young Girl and Older Sister': {1262:'The young girl’s early window state after her initial conversation and the start of evening'},
};
