// The Basic Attacks values (basic-attacks.md writes the words). The preview is the page's interactive part: the
// settings bar and the table of the three swings, each row opening into the swing playing (skills().attackPreview).
export default function (helpers, facts) {
  const { articleFacts, duration, skills } = helpers;
  return {
    preview: skills().attackPreview(facts.odds),
    step: duration(articleFacts("attack-speed").step),
  };
}
