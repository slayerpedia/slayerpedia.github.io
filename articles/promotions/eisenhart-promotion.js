// The Eisenhart Promotion's values (eisenhart-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/eisenhart-promotion.json).
const PROMOTION = 21;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions, decimal, duration } = helpers;
  const { title, look, rows, written, name, mission, time, opened,
    boss, waves, enemies, perWave } = promotions().page(PROMOTION, facts);
  const row = promotions().all[PROMOTION], { enemies: knights } = promotions().enemies(row);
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
    perKnight: duration(row.TimeLimit / knights, "s", seconds => decimal(seconds, 1)),
  };
}
