export function isUnclassifiedQuestFlag(flag) {
  return flag.section === 'Impostor candidate states' ||
    /^(State in associated range; exact meaning unconfirmed|State-range flag; meaning unconfirmed|Unclassified in the state range)$/.test(flag.note || '');
}
