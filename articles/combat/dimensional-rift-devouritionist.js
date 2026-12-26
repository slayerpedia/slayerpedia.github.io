// Devouritionist's values (dimensional-rift-devouritionist.md writes the words): what every Rift boss's article has
// (builder/groups/rift.mjs), and its own rules.
const BOSS = 1;  // BossIndex
const FIRST_SHIELD = 3;  // the element of its first shield: Wind

export default function (helpers) {
  const { duration, element, percent, articleFacts } = helpers;
  const facts = articleFacts("dimensional-rift");
  const [shieldLasts, shieldEvery] = facts.shield, [winning, losing] = facts.shieldDamage;
  const rift = helpers.rift(), { infobox, ...shared } = rift.page(BOSS);
  return {
    infobox: helpers.infobox(...infobox),
    ...shared,
    flatBars: `bars 1–${rift.flatBars(BOSS)}`,
    shieldEvery: duration(shieldEvery),
    shieldLast: duration(shieldLasts),
    firstShield: element(FIRST_SHIELD),
    blessing: duration(facts.blessing),
    shieldHp: percent(facts.shieldHp),
    shieldWin: winning,
    shieldLose: losing,
  };
}
