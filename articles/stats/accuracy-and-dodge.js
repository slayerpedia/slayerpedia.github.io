// The Accuracy and Dodge values (accuracy-and-dodge.md writes the words): how the two rolls work, every source of both
// stats, and the enemies' values. `facts` holds the constants no table has (facts/accuracy-and-dodge.json).

// where each table has the two stats: [Accuracy, Dodge]
const RELICS = [6, 7];  // ArtifactBaseData Id: the Focus Ring, the Invisible Cloak
const OPTIONS = [8, 9];  // OptionValueBaseData and FriendOptionValueData Id
const COMPANION_PASSIVES = [0, 13];  // FriendPassiveData Type: Intensive Fire, Shadow Dance
const OUTFIT_OPTIONS = [8, 9];  // SkinCostumeData OptionType
const SOUL_GEMS = [5, 6];  // SoulWeaponSoulGemInfoData StatType
const REFINEMENT_PASSIVES = [8, 9];  // SkillGrindingPassiveOptionsData PassiveType
const COOKING = [4, 5];  // the special-cook materials' buff type

const SKILL_REFINEMENT_ACCURACY = 7;  // SkillGrindingOptionsData OptionType of "Accuracy for this skill"
const SKILL_DODGE_ALL = 22;  // the Water skill that dodges every attack while it lasts
const SKILL_DODGE_ONE = 1014;  // the Water skill that dodges one attack and strikes back
const START_LEVEL = 1;  // the Slayer level of the first example
const SMALL_DODGE_SHARE = 5;  // the share (%) of your hits the last example lets the enemy dodge
// the modes whose enemies have Accuracy and Dodge
const MODES = ["Stages", "Story", "Adventure", "Closed Mine", "Training Cave", "Growth Knowledge", "Companion battles",
  "Promotion battles", "Urgent Requests", "Skill Mastery trials", "Skin battles", "Guild quests",
  "Dragon Valley searches"];

export default function (helpers, facts) {
  const { text, escapeHtml, number, percent, spread, sum, largest, indexes, grade, table, columnTable, load, dash,
    formula, link, picturedName, skillName } = helpers;
  const { relicMax, cookingValues, battle } = helpers.stats();
  const accuracy = text("STAT_NAME_005"), dodge = text("STAT_NAME_006");
  const { acc: baseAccuracy, dodge: baseDodge } = facts.base;
  const costumes = load("SkinCostumeData"), refinementPassives = load("SkillGrindingPassiveOptionsData");
  const gems = SOUL_GEMS.map(type => load("SoulWeaponSoulGemInfoData").find(row => row.StatType === type));

  // each owned outfit that has the option counts once
  const outfitsWith = type => costumes.filter(row => row.OptionType === type);
  const outfitTotal = type => sum(outfitsWith(type).map(row => row.OptionValue));
  const passivesOf = type => refinementPassives.filter(row => row.PassiveType === type);

  // the two rolls
  function rolls() {
    const option = load("SkillGrindingOptionsData").find(row => row.OptionType === SKILL_REFINEMENT_ACCURACY);
    const optionValue = value => number(value / facts.grindOptionDivisor);
    return {
      youDodgeFormula: formula([
        `chance you dodge = your ${dodge} ÷ (the enemy's ${accuracy} + your ${dodge})`,
      ]),
      enemyDodgesFormula: formula([
        `chance the enemy dodges = its ${dodge} ÷ (your ${accuracy} + the skill's ${accuracy} + its ${dodge}`
          + " + your level)",
      ]),
      skillAccuracyOption: text("SKILL_GRINDING_OPTION_ACCURACY").replace("{0}", "…"),
      skillAccuracyRange: `${optionValue(option.Init)}–${optionValue(option.SSS)}`,
    };
  }

  // every source of both stats
  function sources() {
    const sumSources = "relic + Promotion Options + companion options + companion passive";
    const sumTail = "          + outfits + soul gems + refinement passives + Dragon Valley cooking";
    const sumFormula = formula([
      `${accuracy} = ${number(baseAccuracy)} + stat points × ${number(facts.perPoint.acc)} + ${sumSources}`,
      sumTail,
      `${dodge}    = ${number(baseDodge)} + stat points × ${number(facts.perPoint.dodge)} + ${sumSources}`,
      sumTail,
    ]);

    const relicTable = load("ArtifactBaseData");
    const relics = RELICS.map(relicTable.byId);
    // Promotion Options: rolled in a grade's range, then × the outfit factor
    const optionRanges = OPTIONS.map(load("OptionValueBaseData").byId)
      .map(row => `${number(row.Init + 1)}–${number(row.SSS)}`);
    const outfitFactor = number(largest(facts.costumeFactor.map(([, factor]) => factor)));
    // companions' options: the rank's value × the awakening multiplier
    const companionRanges = OPTIONS.map(load("FriendOptionValueData").byId)
      .map(row => `${number(row.C)}–${number(row.SSS)}`);
    const awakenFactor = number(largest(facts.friendAwaken));
    const companionPassives = COMPANION_PASSIVES
      .map(type => load("FriendPassiveData").find(row => row.Type === type));
    const passiveText = row => `${text(row.PassiveName)}: +${number(row.Value)} per level, `
      + `${number(row.InitValue + row.Value * row.MaxLevel)} at level ${number(row.MaxLevel)}`;
    // refinement passives: × 1, 2 or 3 for 3, 4 or 5+ options above Legend
    const passiveFactor = number(largest(facts.grindPassive.map(([, times]) => times)));
    const passiveValues = type => spread(passivesOf(type).map(row => row.PassiveValue));
    const cookingText = type => cookingValues(type).length ? `+${spread(cookingValues(type))} per material` : dash;

    const sourceTable = table(["Source", "How", [accuracy, "r"], [dodge, "r"]], [
      ["Base", "Every Slayer starts with it", number(baseAccuracy), number(baseDodge)],
      [link("slayer-level", "Stat points"),
        `Each level-up gives stat points; each point put into ${text("STAT_TITLE_ACC")} or ${text("STAT_TITLE_DODGE")} `
          + `raises it. Up to ${number(facts.statMax)} points, plus ${number(facts.statPerGrade)} per Training Diary `
          + `grade and ${number(facts.statPerTraining)} per training level of the stat.`,
        `+${number(facts.perPoint.acc)} per point`, `+${number(facts.perPoint.dodge)} per point`],
      [link("relics", "Relics"),
        `${relics.map(row => picturedName(relicTable, row)).join(" and ")}: the relic's rate for its level's band of `
          + "ten levels, times its level; more with Hero's Legacy.",
        ...relics.map(row => `up to +${number(relicMax(row))}`)],
      [link("promotions", "Promotion Options"),
        `An option slot that rolls ${text("OPTION_TYPE_ACCURACY")} or ${text("OPTION_TYPE_MISS")}: ${optionRanges[0]} `
          + "by its grade, doubled, tripled or quadrupled by the promotion outfits you own for that slot.",
        ...optionRanges.map(values => `${values} per slot, up to ×${outfitFactor}`)],
      [link("companions", "Companion options"),
        `A companion's option slot of ${text("OPTION_TYPE_ACCURACY")} or ${text("OPTION_TYPE_MISS")}: `
          + `${companionRanges[0]} by its rank, × ${number(facts.friendAwaken[0])}–${awakenFactor} once the `
          + "companion's awakening passes the slot.",
        ...companionRanges.map(values => `${values} per slot, up to ×${awakenFactor}`)],
      [link("companions", "Companion passives"),
        `${companionPassives.map(passiveText).join("; ")}. Bond levels count as passive levels.`,
        ...companionPassives.map(row => `+${number(row.Value)} per level`)],
      [link("skins", "Outfits"), "Some outfits add it while you own them, each once (below).",
        ...OUTFIT_OPTIONS.map(type => `up to +${number(outfitTotal(type))}`)],
      [link("soul-weapon-engraving", "Soul gems"),
        "Each soul gem of the stat mounted in your Soul Weapon, by its grade; its level does not matter.",
        ...gems.map(gem => `+${spread(gem.Factor)} per gem`)],
      [link("skill-refinement", "Refinement passives"),
        "Six skills give it once refined: their bonus counts once for 3 options above Legend, twice for 4, three times "
          + "for 5 or more.",
        ...REFINEMENT_PASSIVES.map(type => `${passiveValues(type)} × up to ${passiveFactor}`)],
      [link("dragon-valley-season-5", "Dragon Valley cooking"),
        "Special-cook materials put in the pot, in Dragon Valley battles only.",
        ...COOKING.map(cookingText)],
    ]);
    return { sumFormula, sourceTable };
  }

  // the outfits, Accuracy and Dodge side by side
  function outfits() {
    const sides = OUTFIT_OPTIONS.map(outfitsWith);
    const cells = row => row ? [picturedName(costumes, row), `+${number(row.OptionValue)}`] : ["", ""];
    const rows = indexes(largest(sides.map(side => side.length)))
      .map(index => sides.flatMap(side => cells(side[index])));
    const totals = OUTFIT_OPTIONS.flatMap(type => ["<b>All</b>", `<b>+${number(outfitTotal(type))}</b>`]);
    return { outfitTable: table([accuracy, ["", "r"], dodge, ["", "r"]], [...rows, totals]) };
  }

  // soul gems by grade, refinement passives by skill
  function gemsAndPassives() {
    const gradeHeads = gems[0].Factor.map((value, index) => [grade(index), "r"]);
    const gemRow = (name, gem) => [name, ...gem.Factor.map(value => `+${number(value)}`)];
    const mostOptions = facts.grindPassive.at(-1)[0];
    const optionsHead = options => `${options}${options === mostOptions ? "+" : ""} options`;
    return {
      gemTable: table(["Gem", ...gradeHeads], [gemRow(accuracy, gems[0]), gemRow(dodge, gems[1])]),
      passiveTable: columnTable(REFINEMENT_PASSIVES.flatMap(passivesOf), [
        ["Skill", row => skillName(row.SkillIndex)],
        ["Stat", row => row.PassiveType === REFINEMENT_PASSIVES[0] ? accuracy : dodge],
        ...facts.grindPassive.map(([options, times]) =>
          [optionsHead(options), "r", row => `+${number(row.PassiveValue * times)}`]),
      ]),
    };
  }

  // the enemies, by mode: the spread of the Accuracy and Dodge of every row that has either
  function enemies() {
    const modeRows = MODES
      .map(name => [name, battle(name).enemies.filter(row => row.Accuracy > 0 || row.Miss > 0)])
      .filter(([, rows]) => rows.length)
      .map(([name, rows]) => [name, spread(rows.map(row => row.Accuracy)), spread(rows.map(row => row.Miss))]);
    const fixedRows = facts.fixedEnemies
      .map(enemy => [escapeHtml(enemy.what), number(enemy.acc), number(enemy.dodge)]);
    return { enemyTable: table(["Where", [accuracy, "r"], [dodge, "r"]], [...modeRows, ...fixedRows]) };
  }

  // the examples: the first stage, and the strongest enemies of every stage the wiki shows
  function examples() {
    const firstStage = load("StageInfoBaseData").byId(0);
    const stages = battle("Stages").enemies;
    const topDodge = largest(stages.map(row => row.Miss));
    const enemyDodgeChance = 100 * firstStage.Miss / (baseAccuracy + firstStage.Miss + START_LEVEL);
    const youDodgeChance = 100 * baseDodge / (firstStage.Accuracy + baseDodge);
    return {
      startLevel: START_LEVEL,
      stageAccuracy: firstStage.Accuracy,
      stageDodge: firstStage.Miss,
      enemyDodgeChance: percent(enemyDodgeChance, 1),
      youDodgeChance: percent(youDodgeChance, 1),
      topAccuracy: largest(stages.map(row => row.Accuracy)),
      topDodge,
      smallDodgeShare: SMALL_DODGE_SHARE,
      neededAccuracy: topDodge / (SMALL_DODGE_SHARE / 100) - topDodge,
    };
  }

  const [preset] = load("PresetBattlePlayerPresetData");  // the fixed-stat trials
  return {
    accuracy,
    dodge,
    ...rolls(),
    dodgeAllSkill: skillName(SKILL_DODGE_ALL),
    dodgeOneSkill: skillName(SKILL_DODGE_ONE),
    basicAccuracy: 0,
    presetAccuracy: preset.Accuracy,
    presetDodge: preset.Miss,
    ...sources(),
    ...outfits(),
    ...gemsAndPassives(),
    ...enemies(),
    baseAccuracy,
    baseDodge,
    ...examples(),
  };
}
