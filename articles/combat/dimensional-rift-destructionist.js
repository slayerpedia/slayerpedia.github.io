// Destructionist's values (dimensional-rift-destructionist.md writes the words): what every Rift boss's article has
// (builder/groups/rift.mjs), and its own rules.
const BOSS = 0;  // BossIndex

export default function (helpers) {
  const { duration, articleFacts } = helpers;
  const facts = articleFacts("dimensional-rift");
  const { infobox, ...shared } = helpers.rift().page(BOSS);
  return {
    infobox: helpers.infobox(...infobox),
    ...shared,
    elementEvery: duration(facts.elementEvery),
    skillRest: duration(facts.skillWait[0]),
    skillCharge: duration(facts.skillWait[1]),
  };
}
