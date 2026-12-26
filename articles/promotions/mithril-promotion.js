// The Mithril Promotion's values (mithril-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/mithril-promotion.json).
const PROMOTION = 5;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions, decimal, extent, number } = helpers;
  const { title, look, rows, written, name, mission, time, opened,
    waves, enemies, perWave } = promotions().page(PROMOTION, facts);
  // the Souls' sizes multiply their HP: the small ones', and the big one's
  const { sizes } = promotions().enemies(promotions().all[PROMOTION]);
  const [small, big] = extent(sizes);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    mission,
    time,
    opened,
    waves,
    enemies,
    perWave,
    bigOneIn: number(sizes.length / sizes.filter(size => size === big).length),
    bigTimes: decimal(big / small, 1),
  };
}
