// Ellie's values (ellie.md writes the words): what every companion's article has (builder/groups/companions.mjs).
const ELLIE = 0;  // FriendIndex

// the unlock ("opens: stage"): the stage whose boss brings Ellie
export const opensAt = helpers => helpers.companions().at(ELLIE).meetStage;

export default function (helpers) {
  const companion = helpers.companions().page(ELLIE);
  return {
    infobox: helpers.infobox(companion.name, companion.look, companion.facts),
    ...companion.shared(),
    ...companion.story(),
  };
}
