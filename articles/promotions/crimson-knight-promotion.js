// The Crimson Knight Promotion's values (crimson-knight-promotion.md writes the words): what every promotion's
// article has (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/crimson-knight-
// promotion.json).
const PROMOTION = 26;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions } = helpers;
  const { title, look, rows, written, name, mission, time, opened, boss } = promotions().page(PROMOTION, facts);
  return {
    infobox: infobox(title, look, rows),
    ...written,
    name,
    mission,
    time,
    opened,
    boss,
  };
}
