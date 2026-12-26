// The Dark Nox Promotion's values (dark-nox-promotion.md writes the words): what every promotion's article has
// (builder/groups/promotions.mjs) and its mission's constants, which are `facts` (facts/dark-nox-promotion.json).
const PROMOTION = 15;  // PlayerClassBaseData Id

export default function (helpers, facts) {
  const { infobox, promotions } = helpers;
  const { title, look, rows, written, name, mission, time, opened,
    boss, waves, enemies } = promotions().page(PROMOTION, facts);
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
  };
}
