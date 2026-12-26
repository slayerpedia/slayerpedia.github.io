// The Blue Abyss Promotion's values (blue-abyss-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/blue-abyss-promotion.json).
const PROMOTION = 16;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions } = helpers;
  const { title, look, rows, written, name, time, opened, boss, waves, enemies } = promotions().page(PROMOTION, facts);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    time,
    opened,
    boss,
    waves,
    enemies,
  };
}
