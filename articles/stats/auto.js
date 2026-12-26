// The Auto values (auto.md writes the words): how long a turn of auto takes, what takes one, and an example of four
// skills going off. `facts` holds the constants no table has (facts/auto.json); the game's step is the Attack Speed
// article's.
const PHANTOM = 1009;       // SkillBaseData Id
const KU_IMMORTAL = 300;    // DemonImmortalSkillData Id: SkillValue is [more damage %, the second use's cooldown]
const IMMORTAL = 6;         // the familiars' grade that gives it
const EXAMPLE_SKILLS = 4;   // the example's skills, in slots 1 to 4
const EXAMPLE_LOCK = 0.6;   // how long each of them locks the others, in seconds
const FAMILIAR = "familiar";

export default function (helpers, facts) {
  const { text, duration, table, formula, load, articleFacts, skills, grade, good, dim, indexes } = helpers;
  const { step } = articleFacts("attack-speed");

  // what takes a turn and what is passed over
  const takes = good(duration(facts.turn)), free = dim("no time");
  const turnTable = table(["On its turn", ["Takes", "r"], "What happens"], [
    ["A skill that is ready", takes, "It is cast"],
    ["A skill that is ready but can't be cast: another skill's lock, no enemy close enough, not enough mana", takes,
      "Nothing. It tries again next time around"],
    ["Your familiar, with its auto on", takes, "It is used if it can be, otherwise nothing"],
    ["A skill on cooldown", free, "Passed over"],
    ["A skill with its auto off, a passive, an empty slot", free, "Passed over"],
    ["A skill an enemy has sealed", free, "Passed over"],
    ["Your familiar, with its auto off", free, "Passed over"],
  ]);

  // The example, counted in the game's steps: every turn takes the same time, and one more step passes after the last
  // slot. It starts at slot 1; a skill that was cast is on cooldown from then on.
  function exampleCasts() {
    const turnSteps = Math.round(facts.turn / step), lockSteps = Math.round(EXAMPLE_LOCK / step);
    const round = [...indexes(EXAMPLE_SKILLS).map(index => index + 1), FAMILIAR];
    const casts = [];
    let now = 0, lockEnd = 0;
    for (let turn = 0; casts.length < EXAMPLE_SKILLS; turn++) {
      const current = round[turn % round.length];
      if (current === FAMILIAR) now += 1;
      if (casts.some(cast => cast.skill === current)) continue;
      if (current !== FAMILIAR && now >= lockEnd) {
        casts.push({ skill: current, at: now * step, passed: [] });
        lockEnd = now + lockSteps;
      } else casts[casts.length - 1].passed.push(current);
      now += turnSteps;
    }
    return casts;
  }
  const casts = exampleCasts();
  const lastCast = casts[casts.length - 1];
  const exampleTable = table([["Time", "r"], "Cast", "Turns that pass during its lock"], casts.map(cast =>
    [duration(cast.at), `<b>Skill ${cast.skill}</b>`, cast.passed.join(", ") || dim("all cast")]));

  const [, kuWait] = load("DemonImmortalSkillData").byId(KU_IMMORTAL).SkillValue;
  const kuStar = Math.min(...load("DemonSkillData").filter(row => row.Grade >= IMMORTAL).map(row => row.Level));
  return {
    autoName: text("KEY_0073"),
    startLevel: facts.startLevel,
    startWait: duration(facts.startWait),
    turn: duration(facts.turn),
    roundFormula: formula([`Time between a skill's turns = ${duration(facts.turn)} × (ready skills on auto `
      + "+ 1 if your familiar is on auto)"]),
    step: duration(step),
    turnTable,
    exampleSkills: EXAMPLE_SKILLS,
    exampleLock: duration(EXAMPLE_LOCK),
    exampleTable,
    exampleOrder: casts.map(cast => cast.skill).join(", "),
    exampleLate: duration(lastCast.at - (EXAMPLE_SKILLS - 1) * EXAMPLE_LOCK),
    phantom: skills().skillName(load("SkillBaseData").byId(PHANTOM)),
    immortal: grade(IMMORTAL),
    kuStar: text("DEMON_STAR").replace("{0}", kuStar),
    kuWait: duration(kuWait),
  };
}
