// Miho's values (miho.md writes the words): what every companion's article has (builder/groups/companions.mjs).
const MIHO = 2;  // FriendIndex

// the unlock ("opens: stage"): the stage whose boss brings Miho
export const opensAt = helpers => helpers.companions().at(MIHO).meetStage;

export default function (helpers) {
  const companion = helpers.companions().page(MIHO);
  return {
    infobox: helpers.infobox(companion.name, companion.look, companion.facts),
    ...companion.shared(),
    ...companion.story(),
  };
}
