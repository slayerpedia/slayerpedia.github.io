// Luna's values (luna.md writes the words): what every companion's article has (builder/groups/companions.mjs).
const LUNA = 3;  // FriendIndex

// the unlock ("opens: stage"): the stage whose boss brings Luna
export const opensAt = helpers => helpers.companions().at(LUNA).meetStage;

export default function (helpers) {
  const companion = helpers.companions().page(LUNA);
  return {
    infobox: helpers.infobox(companion.name, companion.look, companion.facts),
    ...companion.shared(),
  };
}
