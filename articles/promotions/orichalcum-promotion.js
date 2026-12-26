// The Orichalcum Promotion's values (orichalcum-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/orichalcum-promotion.json).
const PROMOTION = 6;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions, decimal } = helpers;
  const { title, look, rows, written, name, mission, time, opened, boss, wait } = promotions().page(PROMOTION, facts);
  // how strong the example's attack is: each one's growth is on top of the ones before
  const { exampleHits, growth } = { ...facts.numbers, ...facts.percents };
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    mission,
    time,
    opened,
    boss,
    wait,
    exampleTimes: decimal((1 + growth / 100) ** exampleHits, 1),
  };
}
