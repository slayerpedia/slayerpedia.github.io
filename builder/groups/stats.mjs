// What the Stats articles share: what each source adds to a stat, read from its tables. Not an article: helpers.stats()
// gives each of them:
//   statPointCap(name)                the most points a stat takes, with every Training Diary stage cleared and its
//                                     training level at the top (name: STAT_NAME_000 …)
//   perLevel(first, step)             "40 % (+2 a level)": a skill's value at level 1 and what each level adds
//   relicMax(relic)                   what a relic (an ArtifactBaseData row) gives at its top level
//   goldUpgradeTop()                  a gold upgrade's top level and what it adds there: { level, value }
//   optionValues(table, id)           an option's values by grade ("OptionValueBaseData": Promotion Options,
//                                     "FriendOptionValueData": companions' options)
//   masteryTotal(type)                what all Skill Mastery nodes of an UpgradeType add
//   memoryTreeTotal(type)             what all Memory Tree upgrades of a BuffType add
//   shrineTotal(option, statue)       what all Sealed Shrine options of a WishOptionType add (statue: one StatueType's)
//   cookingValues(type)               what each Dragon Valley special-cook material of a buff type adds
//   swingSteps(clip, speed)           the fixed steps a swing takes at an attack speed (clip: its seconds)
//   battle(name)                      a mode whose enemies have stats of their own ("Closed Mine"): { link: its name
//                                     linked to its article, enemies: the rows of its tables }

// the modes whose enemies have stats of their own: the article, then the tables that hold them
const BATTLES = {
  "Stages": ["stage-farm", "StageInfoBaseData", "StageInfoBase1000Data", "StageInfoBase2000Data"],
  "Story": ["story", "CampaignInfoBaseData", "CampaignInfoSubData"],
  "Adventure": ["adventure", "AdventureInfoBaseData"],
  "Closed Mine": ["closed-mine", "MineInfoBaseData"],
  "Training Cave": ["training-cave", "CaveInfoBaseData"],
  "Growth Knowledge": ["growth-knowledge", "KnowledgeInfoBaseData"],
  "Companion battles": ["companions", "FriendBattleInfoData"],
  "Promotion battles": ["promotions", "PlayerClassBaseData"],
  "Urgent Requests": ["urgent-requests", "TimeAttackBattleData"],
  "Skill Mastery trials": ["skill-mastery", "SkillMasterySkillEnforceBattleData"],
  "Skin battles": ["skins", "SkinBattleBaseData"],
  "Guild quests": ["guild", "GuildQuestBattleInfoData"],
  "Dragon Valley searches": ["dragon-valley", "DragonValleySeason5SearchBattleData"],
};
const GOLD_UPGRADE = 2;  // UpdateMaxValueBaseData.UpdateMaxValueType: the gold upgrades' top level
const OPTION_GRADES = ["Init", "C", "B", "A", "S", "SS", "SSS"];  // an option's value by grade (companions: no Init)

export function createStats({ requireTable, articleFacts, number, sum, link }) {
  function statPointCap(name) {
    const { stats, maxRow } = articleFacts("training-diary");
    const { base, perStage, perLevel: perTraining } = stats.find(stat => stat.name === name);
    const stagesCleared = requireTable("UpdateMaxValueBaseData").byId(maxRow).Value;
    // the rows are by the stages cleared before: the last stage's is one less, and none is left once it is cleared
    const lastStage = requireTable("TrainingGradeBaseData").find(row => row.Grade === stagesCleared - 1);
    return base + perStage * stagesCleared + perTraining * lastStage.TrainingMaxLevel;
  }
  const perLevel = (first, step) => `${number(first)} % (+${number(step)} a level)`;
  // a relic gives the rate of its level's band of ten levels × its level
  const relicMax = relic => relic.value[Math.floor(relic.MaxLevel / 10)] * relic.MaxLevel;
  // a gold upgrade adds its level × the number of the level's digits less one (×1 below level 10)
  function goldUpgradeTop() {
    const level = requireTable("UpdateMaxValueBaseData").find(row => row.UpdateMaxValueType === GOLD_UPGRADE).Value;
    return { level, value: level * (level < 10 ? 1 : Math.floor(Math.log10(level))) };
  }
  function optionValues(tableName, id) {
    const row = requireTable(tableName).byId(id);
    return OPTION_GRADES.filter(column => column in row).map(column => row[column]);
  }
  const masteryTotal = type => sum(requireTable("SkillMasteryNodeData").filter(row => row.UpgradeType === type)
    .map(row => row.Value * row.MaxLevel));
  const memoryTreeTotal = type => sum(requireTable("ImmortalTreeUpgradeData")
    .flatMap(row => row.Value.filter((value, index) => row.BuffType[index] === type)));
  const shrineTotal = (option, statue) => sum(requireTable("WishLevelData")
    .filter(row => row.WishOptionType === option && (statue === undefined || row.StatueType === statue))
    .map(row => row.OptionValue));
  const cookingValues = type => requireTable("DragonValleySeason5CookMaterialData")
    .filter(row => row.DragonValleySpecialCookMaterialBuffType === type).map(row => row.BuffValue);
  // whole fixed steps: the entry step, then as many as the clip needs (1e-9: rounding slack)
  function swingSteps(clip, speed) {
    const { step, rate } = articleFacts("attack-speed");
    return 1 + Math.ceil(clip / (step * rate * speed) - 1e-9);
  }
  function battle(name) {
    if (!BATTLES[name]) throw new Error(`battle: no mode "${name}"`);
    const [article, ...tableNames] = BATTLES[name];
    return { link: link(article, name), enemies: tableNames.flatMap(tableName => requireTable(tableName)) };
  }
  return { statPointCap, perLevel, relicMax, goldUpgradeTop, optionValues, masteryTotal, memoryTreeTotal, shrineTotal,
    cookingValues,
    swingSteps, battle };
}
