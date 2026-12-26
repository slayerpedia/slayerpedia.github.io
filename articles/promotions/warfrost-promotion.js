// The Warfrost Promotion's values (warfrost-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/warfrost-promotion.json).
const PROMOTION = 14;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions } = helpers;
  const { title, look, rows, written, name, time, opened, boss, bars } = promotions().page(PROMOTION, facts);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    time,
    opened,
    boss,
    bars,
  };
}
