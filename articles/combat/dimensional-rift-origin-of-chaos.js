// Origin of Chaos's values (dimensional-rift-origin-of-chaos.md writes the words): what every Rift boss's article has
// (builder/groups/rift.mjs), and its own rules.
const BOSS = 2;  // BossIndex

export default function (helpers) {
  const { duration, articleFacts } = helpers;
  const facts = articleFacts("dimensional-rift");
  const [weatherTime, weatherCut] = facts.weather;  // its length, and what each matching skill cuts off it
  const rift = helpers.rift(), { infobox, ...shared } = rift.page(BOSS);
  return {
    infobox: helpers.infobox(...infobox),
    ...shared,
    flatBars: `bars 1–${rift.flatBars(BOSS)}`,
    weatherTime: duration(weatherTime),
    weatherCut: duration(weatherCut),
  };
}
