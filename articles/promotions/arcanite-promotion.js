// The Arcanite Promotion's values (arcanite-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/arcanite-promotion.json).
const PROMOTION = 7;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions } = helpers;
  const { title, look, rows, written, name, mission, time, opened,
    boss, wait, waves, enemies, perWave } = promotions().page(PROMOTION, facts);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    mission,
    time,
    opened,
    boss,
    wait,
    waves,
    enemies,
    perWave,
  };
}
