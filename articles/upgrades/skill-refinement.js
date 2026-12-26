// The Skill Refinement article's values (skill-refinement.md writes the words): attack skills refined once a day for
// their own Refinement Stones, which re-roll up to five random effect lines; three to five lines at the top tier give a
// Mythic skill an Owned Bonus. The code's constants (the effects' and bonuses' texts, the skill icons, how many skill
// level-ups give a Proficiency) are the Skills article's (facts/skills.json).
const DICE = 4;  // CurrencyTypes value of the Dice
const TIERS = ["C", "B", "A", "S", "SS", "SSS"];  // the effect tiers, in the columns of SkillGrindingOptionsData
const ELEMENT_ORDER = [1, 2, 3, 4, 0];  // the Owned Bonus table lists the skills by element (DmgType) in this order
const ACCURACY_EFFECT = 7;  // SkillGrindingOptionsData.OptionType of the effect that is no percentage
const EFFECT_FOR = { 1: "timed skills", 2: "strike-count skills" };  // … of the effects that only some skills get
const ATTACK_LEVEL_TYPE = 0;  // SkillBaseData.MaxLevelType of an attack skill
const EVENT_SKILL = 3;  // SkillBaseData.skillOpenType of a skill only an event gives
const TOP_SKILL_GRADE = 5;  // the Mythic skills: the ones with an Owned Bonus
const REWARD_LEVELS = [1, 20, 50, 100, 200, 500, 501];  // the Skill Proficiencies whose stones are shown (and the last)

export default function (helpers) {
  const { text, sortBy, unique, gameText, escapeHtml, number, percent, duration, fill, noWrap, dash, columnTable,
    infobox, load, currency, currencyIcon, picture, grade, element, articleFacts, gradeColoured,
    skillIconPath } = helpers;
  const { skillName } = helpers.skills();
  const { grind, proficiency } = articleFacts("skills");
  const [config] = load("SkillGrindingConfigData");
  const stone = text("SKILL_GRINDING_CURRENCY");

  // the slots, the lines and the stones a refinement gives
  const slots = sortBy(load("SkillGrindingSlotOpenData"), "SlotIndex");
  const lines = sortBy(load("SkillGrindingOptionSlotOpenData"), "OptionSlotIndex");
  const rewards = sortBy(load("SkillGrindingRewardData"), "SkillBonusLevel");
  const rewardAt = level => rewards.filter(row => row.SkillBonusLevel <= level).at(-1).RewardAmount;
  const rewardLevels = unique([...REWARD_LEVELS, rewards.at(-1).SkillBonusLevel]);

  // the grades: refining time and the re-roll's base cost
  const rerollCost = row =>
    `${number(row.NeedGrindingCurrency)} ${stone} + ${number(row.NeedDice)}${currencyIcon(currency(DICE))}`;
  const gradeTable = columnTable(sortBy(load("SkillGrindingGradeData"), "SkillGrade"), [
    ["Grade", row => grade(row.SkillGrade)],
    ["Refining", "r", row => noWrap(duration(row.NeedSeconds))],
    ["Re-roll", "r", row => noWrap(rerollCost(row))],
  ]);

  // the effects: each tier's range, from the tier before's top + 0.1 to its own (values stored ×10)
  const effectName = row => escapeHtml(String(gameText(grind.options[row.OptionType]))
    .replace("{0} attribute", "weaker-element").replace("{0}", ""));
  const tierRange = (row, index) => {
    const shown = value => row.IsFloat ? (value / grind.scale).toFixed(1) : number(value / grind.scale);
    const before = index === 0 ? row.Init : row[TIERS[index - 1]];
    const unit = row.OptionType === ACCURACY_EFFECT ? "" : " %";
    return noWrap(`${shown(before + 1)}–${shown(row[TIERS[index]])}${unit}`);
  };
  const effectTable = columnTable(sortBy(load("SkillGrindingOptionsData"), "Id"), [
    ["Effect", effectName],
    ["For", row => EFFECT_FOR[row.OptionType] ?? "all"],
    ...TIERS.map((tier, index) => [`${gradeColoured(index, tier)} ${percent(config.OptionProb[index])}`, "r",
      row => tierRange(row, index)]),
  ]);

  // the Owned Bonuses: each attack skill's, at 3 / 4 / 5 top-tier lines
  const skills = load("SkillBaseData"), bonuses = load("SkillGrindingPassiveOptionsData");
  const bonusOf = skill => bonuses.find(row => row.SkillIndex === skill.Id);
  const bonusText = ({ PassiveType: type, PassiveValue: value }) =>
    fill(gameText(grind.passive[type]), [grind.lines.map((_, index) => value * (index + 1))]);
  const bonusSkills = sortBy(sortBy(skills, "Id"), "Grade").filter(skill =>
    skill.skillOpenType !== EVENT_SKILL && skill.MaxLevelType === ATTACK_LEVEL_TYPE && bonusOf(skill));
  const bonusTable = columnTable(
    ELEMENT_ORDER.flatMap(type => bonusSkills.filter(skill => skill.dmgType === type)), [
      ["Skill", skill => noWrap(`<b class="g${skill.Grade}">${skillName(skill)}</b>`)],
      ["Element", skill => element(skill.dmgType, dash)],
      ["Bonus", skill => bonusText(bonusOf(skill))],
    ]);
  const topSkill = skills.find(skill => bonusOf(skill) && skill.Grade === TOP_SKILL_GRADE);

  return {
    infobox: infobox(text("SKILL_GRINDING"),
      picture(skillIconPath(topSkill), "lg", gameText(topSkill.SkillName))),
    name: text("SKILL_GRINDING"),
    skillLevel: config.ActiveSkillLevelCondition,
    proficiencyEvery: proficiency.per,

    slotList: slots.map(row =>
      `slot ${number(row.SlotIndex)} at Skill Proficiency ${number(row.SkillBonusLevel)}`).join(", "),
    dailyLimit: config.DailyLimitCount,
    timeWord: config.DailyLimitCount === 1 ? "time" : "times",
    stone,
    rewardSeries: rewardLevels.map(level => `${number(level)}: ${number(rewardAt(level))}`).join(", "),
    lineCount: lines.length,
    lineList: lines.map(row => `line ${number(row.OptionSlotIndex)} at skill level ${number(row.SkillLevel)}`)
      .join(", "),
    topLines: grind.lines.join(", "),
    gradeTable,

    probInfo: text("SKILL_GRINDING_PROB_INFO").replace(/\n/g, " "),
    effectTable,

    topLineList: grind.lines.join(" / "),
    bonusTable,
  };
}
