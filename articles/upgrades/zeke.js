// Zeke's values (zeke.md writes the words): what every companion's article has (builder/groups/companions.mjs).
const ZEKE = 1;  // FriendIndex

// the unlock ("opens: stage"): the stage whose boss brings Zeke
export const opensAt = helpers => helpers.companions().at(ZEKE).meetStage;

export default function (helpers) {
  const companion = helpers.companions().page(ZEKE);
  return {
    infobox: helpers.infobox(companion.name, companion.look, companion.facts),
    ...companion.shared(),
    ...companion.story(),
  };
}
