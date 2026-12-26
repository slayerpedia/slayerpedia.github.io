// Dragon Valley Season 1's values (dragon-valley-season-1.md writes the words): only what every season has, the zones,
// dishes, campfire and tier chest (builder/groups/valley.mjs), from the last version of the game that had the season.
const SEASON = 1;
const FUEL = 6000;  // the campfire's fuel (CurrencyTypes): Branch

export default function (helpers) {
  const { escapeHtml, infobox, currency } = helpers;
  const valley = helpers.valley();
  const season = valley.season(SEASON);

  return {
    infobox: infobox(valley.label(SEASON), season.look),
    ...season.shared(),
    fuelName: escapeHtml(currency(FUEL).name),
  };
}
