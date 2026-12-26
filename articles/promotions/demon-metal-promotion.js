// The Demon Metal Promotion's values (demon-metal-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/demon-metal-promotion.json).
const PROMOTION = 11;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions, decimal, largest } = helpers;
  const { title, look, rows, written, name, mission, time, opened,
    boss, waves, enemies, perWave } = promotions().page(PROMOTION, facts);
  // a bar's HP against a demon's, whose size multiplies its own
  const row = promotions().all[PROMOTION];
  const { sizes } = promotions().enemies(row);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    mission,
    time,
    opened,
    boss,
    waves,
    enemies,
    perWave,
    barTimes: decimal(row.BossHpFactor / largest(sizes), 1),
  };
}
