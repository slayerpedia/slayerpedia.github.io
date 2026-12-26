// The Familiar Skills' values (familiar-skills.md writes the words). The preview is the page's interactive part: the
// rules, the settings bar and the table of every Prime Familiar, each row opening into a timing and a range diagram
// (skills().familiarPreview).
const WEAPON = 1, ATTRIBUTE = 2, BATTLE = 3;  // DemonBaseData.DemonTypes

export default function (helpers) {
  const familiars = helpers.load("DemonBaseData");
  const countOf = kind => familiars.filter(row => row.DemonTypes === kind).length;
  return {
    battleName: helpers.gameText(`DEMON_TYPE_${BATTLE}`),
    count: countOf(WEAPON) * countOf(ATTRIBUTE) * countOf(BATTLE),  // a Prime Familiar is one of each kind
    preview: helpers.skills().familiarPreview(),
  };
}
