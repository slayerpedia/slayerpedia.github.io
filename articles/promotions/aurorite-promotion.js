// The Aurorite Promotion's values (aurorite-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/aurorite-promotion.json).
const PROMOTION = 25;  // PlayerClassBaseData Id
const SUN = "MONSTER_NAME_617", MOON = "MONSTER_NAME_618";  // the names of its two bosses

export default function (helpers, facts) {
  const { infobox, promotions, text } = helpers;
  const { title, look, rows, written, name, time, opened } = promotions().page(PROMOTION, facts);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    time,
    opened,
    firstBoss: text(SUN),
    secondBoss: text(MOON),
  };
}
