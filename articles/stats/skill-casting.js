// The Skill Casting values (skill-casting.md writes the words): which skills wait for another's lock, and what goes on
// during what. The attack speed with no bonus and the game's step are the Attack Speed article's constants,
// auto's turn the Auto article's; `facts` holds the others no table has (facts/skill-casting.json). Every skill's own
// timing is the Skills articles'.
const NO_ANIMATION = 0;  // SkillBaseData.AnimationNumber of a skill another skill's animation never blocks
const PASSIVE = 2;  // SkillBaseData.skillType
// the AnimationNumbers that play at a fixed speed: ×1 and ×2 (a cut-in is timed by its own coroutine)
const FIXED_SPEED_ANIMATIONS = [24, 40];
const EXAMPLE_SPEED = 1.4;  // an attack speed the text gives as an example

export default function (helpers, facts) {
  const { text, duration, table, load, articleFacts, good, bad } = helpers;
  const skills = load("SkillBaseData");
  const speedFacts = articleFacts("attack-speed");
  const names = rows => rows.map(row => text(row.SkillName)).join(", ");

  // the two kinds of time stop
  const timeStops = table(["", "Game-time stop", "Spirit Time Freeze"], [
    ["What you see", "Enemies stand still; for some skills the screen darkens too",
      `The "${text("SPIRIT_SKILL_NAME_002")}" bar; the battle timer stops`],
    ["What causes it", "Some skills, familiars' holds, some spirits' skills",
      "A spirit's skill, once a battle"],
    ["What stops", "Enemies (moving, attacking, their projectiles), skill cooldowns, buff timers, spirit cooldowns and "
      + "the battle timer", "Only the battle timer"],
    ["What keeps going", "Your Slayer's skill hits, familiars' skills", "Everything else, at full speed"],
  ]);

  // what can happen during what
  const no = bad("no"), yes = good("yes");
  const duringHeads = ["While this runs…", "Skill that waits", "Skill that isn't blocked", "Familiar",
    "Spirit skill that stops time", "Basic attacks", "Cooldowns and buffs"];
  const duringTable = table(duringHeads, [
    ["Another skill's lock", no, yes, "no (a held-charge familiar waits for it)", "waits", no, "keep counting"],
    ["A skill's time stop", no, yes, "no; one already running keeps hitting", "waits", no, "frozen"],
    ["A familiar holding your Slayer", no, yes, "–", "waits", "frozen mid-swing", "frozen"],
    ["A familiar's random strikes", yes, yes, "–", yes, "yes, once it has appeared", "keep counting"],
    [`Full Moon's ${duration(facts.fullMoonCharge)} charge`, "no: the other slots are blocked", "no: blocked too",
      "no: blocked", yes, yes, "keep counting"],
    ["The spirit Time Freeze", yes, yes, yes, yes, yes, "keep counting (only the battle timer stops)"],
  ]);

  return {
    freeSkills: names(skills.filter(row => row.AnimationNumber === NO_ANIMATION && row.skillType !== PASSIVE)),
    autoGap: duration(articleFacts("auto").turn),
    noBonus: speedFacts.base * speedFacts.factor / 100,
    exampleSpeed: EXAMPLE_SPEED,
    fixedSkills: names(skills.filter(row => FIXED_SPEED_ANIMATIONS.includes(row.AnimationNumber))),
    timeStops,
    lockGap: duration(facts.lockGap),
    step: duration(speedFacts.step),
    duringTable,
  };
}
