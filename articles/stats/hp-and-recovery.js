// The HP and Recovery values (hp-and-recovery.md writes the words): the formula of both stats, every source of each of
// its brackets, and the heals, shields and revives. `facts` holds the constants no table has
// (facts/hp-and-recovery.json).

// where each table has the two stats: [HP, Recovery]
const RELICS = [2, 3];  // ArtifactBaseData Id: the HP ring, the Recovery totem
const SOUL_GEMS = [2, 3];  // SoulWeaponSoulGemInfoData Id
const KNOWLEDGE_GOLD = ["HpGold", "HealGold"];  // KnowledgeInfoBaseData Id prefixes of the stages that reward them
const EXTRA_OPTIONS = [3, 4];  // OptionValueBaseData and FriendOptionValueData Id of Extra HP and Extra HP Recovery
const COOKING = [2, 3];  // the special-cook materials' buff type
const TREE_EXTRA = [2, 3];  // ImmortalTreeUpgradeData BuffType of Extra HP and Extra HP Recovery
const NODES_EXTRA = [2, 3];  // SkillMasteryNodeData UpgradeType of Extra HP and Extra HP Recovery
const NODES_TOTAL = [8, 9];  // … of Total HP and Total HP Recovery
const NODES_AMPLIFY = [10, 11];  // … of Amplify HP and Amplify HP Recovery
const ORB_OPTIONS = [3, 4];  // BlackOrbGachaData OptionType

const OUTFIT_HP_OPTION = 15;  // SkinCostumeData OptionType of Character HP
const REFINEMENT_HP_PASSIVE = 15;  // SkillGrindingPassiveOptionsData PassiveType of Character HP
const REFINEMENT_RESISTANCE = 6;  // SkillGrindingOptionsData OptionType of damage taken
const SHRINE_DEMON_STATUE = 3;  // WishLevelData StatueType of the Statue of Demon
const SHRINE_CHARACTER_HP = 2;  // WishLevelData WishOptionType of Character HP
const THEME_CHARACTER_HP = 2;  // ThemeDungeonEventStatData ThemeDungeonBuffType of Character HP
const TREE_PROMOTION_HP = 101;  // ImmortalTreeUpgradeData BuffType of Extra Promotion HP
const PASSIVE_ZEKE = "1_0";  // FriendPassiveData Id of Zeke's Extra HP passive
const PASSIVE_MIHO = "2_0";  // Miho's damage-taken passive
const PASSIVE_ELLIE = "0_2";  // Ellie's enemy-HP passive
const SPIRIT_BO = 9;  // SpiritBaseData Id of Bo, whose skill adds Total HP
const SKILL_BLESSING = 43;  // the heal of a share of Max HP
const SKILL_MOON = 44;  // the heal of a share of Max HP, and mana
const SKILL_BUFF_HEAL = 1001;  // heals once per buff
const SKILL_NO_RECOVERY = 10;  // while it is active you don't recover
const SKILL_HALF_HP = 11;  // spends half your current HP
const SKILL_DEMON_HUNT = 39;
const SKILL_SHIELD = 1008;  // the shield of a share of Max HP
const SKILL_REKINDLE = 1018;  // the revive
const SKILL_MANTRA = 46;  // the Immortal skill that multiplies HP and Recovery

const NONE = "–";  // the cell of a stat the source doesn't add to
const BOTH_HEADS = ["Source", "How", ["HP", "r"], ["Recovery", "r"]];

export default function (helpers, facts) {
  const { text, number, duration, spread, extent, sum, largest, table, load, articleFacts, formula, link,
    skillName } = helpers;
  const { statPointCap, perLevel, relicMax, goldUpgradeTop, optionValues, masteryTotal, memoryTreeTotal, shrineTotal,
    cookingValues } = helpers.stats();
  const exact = value => number(value, false);
  const skills = load("SkillBaseData"), passives = load("FriendPassiveData");
  const passiveMax = passive => passive.Value * passive.MaxLevel;
  const passiveName = id => text(passives.byId(id).PassiveName);

  // the base: stat points, gold upgrades and Growth Knowledge; then the percentages that raise it
  function base() {
    const goldUpgrade = goldUpgradeTop();
    const hpCap = statPointCap("STAT_NAME_001"), recoveryCap = statPointCap("STAT_NAME_002");
    const knowledgeTitle = key => text(key).replace(" {0}", "");
    const knowledgeGold = prefix => sum(load("KnowledgeInfoBaseData")
      .filter(row => String(row.Id).startsWith(prefix)).map(row => row.RewardAmount));
    const baseTable = table(BOTH_HEADS, [
      [link("slayer-level", "Stat points"),
        `+${number(facts.statHp)} HP / +${number(facts.statHeal)} Recovery per point, up to ${exact(hpCap)} `
          + `points with Training; Latent Power raises each point from Slayer level ${number(facts.statLatentLevel)}`,
        exact(facts.statHp * hpCap), exact(facts.statHeal * recoveryCap)],
      [link("slayer-level", "Gold upgrades"),
        `HP: ${number(facts.upHpTimes)} × the level × its digits less one; Recovery: the level × its digits less one`,
        exact(facts.upHpTimes * goldUpgrade.value), exact(goldUpgrade.value)],
      [link("growth-knowledge", "Growth Knowledge"),
        `${knowledgeTitle("KNOWLEDGE_TITLE_001")} and ${knowledgeTitle("KNOWLEDGE_TITLE_002")} stages, each adds `
          + "its reward",
        ...KNOWLEDGE_GOLD.map(prefix => exact(knowledgeGold(prefix)))],
    ]);

    const soulGems = load("SoulWeaponSoulGemInfoData");
    const outfits = load("SkinCostumeData").filter(row => row.OptionType === OUTFIT_HP_OPTION);
    const refinements = load("SkillGrindingPassiveOptionsData")
      .filter(row => row.PassiveType === REFINEMENT_HP_PASSIVE);
    const [refinementLow, refinementHigh] = facts.refinementTimes;
    const themeHp = load("ThemeDungeonEventStatData").find(row => row.ThemeDungeonBuffType === THEME_CHARACTER_HP);
    const percentTable = table(BOTH_HEADS, [
      [link("soul-weapon-engraving", "Soul gems"),
        `the HP and Recovery sub-options, by grade, on each of ${number(facts.soulGems)} gems`,
        ...SOUL_GEMS.map(id => `+${number(largest(soulGems.byId(id).Factor) * facts.soulGems)} %`)],
      [link("skins", "Outfits"), `owned: ${outfits.map(row => text(row.Name)).join(", ")}`,
        `+${number(sum(outfits.map(row => row.OptionValue)))} %`, NONE],
      [link("skill-refinement", "Refinement passives"),
        `"Character HP" passives of ${refinements.map(row => skillName(row.SkillIndex)).join(", ")}, `
          + `×${refinementLow}–${refinementHigh}`,
        `+${number(sum(refinements.map(row => row.PassiveValue)) * refinementHigh)} %`, NONE],
      [link("sealed-shrine", "Sealed Shrine"), `Statue of Demon, "Character HP"`,
        `+${number(shrineTotal(SHRINE_CHARACTER_HP, SHRINE_DEMON_STATUE))} %`, NONE],
      [`${link("dungeon-events", "Theme Dungeon")} boost`,
        `"Character HP", for ${duration(facts.themeBoostHours, "h")}`,
        `+${number(themeHp.Value * themeHp.MaxLevel)} %`, NONE],
    ]);
    return { baseTable, percentTable };
  }

  function promotion() {
    const [promotionLow, promotionHigh] = extent(load("PlayerClassBaseData").map(row => row.ClassHp));
    const [classLow, classHigh] = extent(load("SlayerClassBaseData").map(row => row.InitValue));
    return table(["Source", "How", "Values"], [
      [link("promotions", "Promotion"), `"HP x", your current promotion`,
        `×${exact(promotionLow)} to ×${exact(promotionHigh)}`],
      [link("class", "Classes"), `"Promotion HP": the equipped class's value, plus every owned class's (rounded up)`,
        `+${number(classLow)} to +${exact(classHigh)} % at level 1`],
      [link("memory-tree", "Memory Tree"), `"Extra Promotion HP"`,
        `+${number(memoryTreeTotal(TREE_PROMOTION_HP))} % in all`],
      [link("constellation-of-light", "Constellations"),
        `"Extra Promotion ATK/HP", from each completed constellation`, "by its stars"],
    ]);
  }

  // Extra HP and Extra HP Recovery
  function extra() {
    const relics = RELICS.map(load("ArtifactBaseData").byId);
    const starLevels = load("StarNebulaLevelData");
    const optionLine = (tableName, id) => `${spread(optionValues(tableName, id))} % a line`;
    const cookingText = type => cookingValues(type).length ? `${spread(cookingValues(type))} % each` : NONE;
    return table(["Source", "How", ["Extra HP", "r"], ["Extra Recovery", "r"]], [
      [relics.map(relic => text(relic.Name)).join(" / "), "the relics",
        ...relics.map(relic => `+${number(relicMax(relic))} %`)],
      [link("promotions", "Promotion Options"), `"Extra HP" / "Extra HP Recovery" lines, × the class outfit's factor`,
        ...EXTRA_OPTIONS.map(id => optionLine("OptionValueBaseData", id))],
      [link("companions", "Companion options"), "the same lines, × the awakening tier",
        ...EXTRA_OPTIONS.map(id => optionLine("FriendOptionValueData", id))],
      [passiveName(PASSIVE_ZEKE), "Zeke's passive, per level (and bond level)",
        `+${number(passiveMax(passives.byId(PASSIVE_ZEKE)))} %`, NONE],
      [link("skill-mastery", "Skill Mastery"), `"Extra HP" / "Extra HP Recovery" nodes`,
        ...NODES_EXTRA.map(type => `+${exact(masteryTotal(type))} %`)],
      [link("memory-tree", "Memory Tree"), `"Extra HP" / "Extra HP Recovery" upgrades`,
        ...TREE_EXTRA.map(type => `+${exact(memoryTreeTotal(type))} %`)],
      [link("constellation-of-light", "Star level"), "by the level of your stars",
        ...["HpFactor", "HealFactor"].map(column => `+${exact(largest(starLevels.map(row => row[column])))} %`)],
      [link("dragon-valley-season-5", "Dragon Valley cooking"), "materials, Dragon Valley battles only",
        ...COOKING.map(cookingText)],
    ]);
  }

  // the multipliers, each on its own
  function multipliers() {
    const bo = load("SpiritBaseData").byId(SPIRIT_BO);
    const engravings = load("SoulWeaponImprintData").filter(row => row.IsOpen && row.HpFactor > 0);
    const [engravingLow, engravingHigh] = extent(engravings.map(row => row.HpFactor));
    // the highest Black Orb level the game allows: the GachaLevel of the row that many from the end, + 1; level L
    // counts the rows of GachaLevel 1 … L
    const orbRows = load("BlackOrbGachaData");
    const orbTop = orbRows.byId(orbRows.length - articleFacts("black-orb").levelUpLastRowFromEnd).GachaLevel + 1;
    const orbTotal = type => sum(orbRows.filter(row => row.OptionType === type && row.GachaLevel <= orbTop)
      .map(row => row.OptionValue));
    return table(BOTH_HEADS, [
      [link("soul-weapon-engraving", "Soul Weapon Engraving"), "the completion effect, once the board is full",
        `+${number(engravingLow)} to +${number(engravingHigh)} %`, NONE],
      [link("spirits", "Spirits"), `"Amplify Slayer's HP", the equipped spirits' Companion Effect`,
        "by spirit and growth", NONE],
      [text(bo.Name), "its skill: Total HP", `+${spread(bo.SkillValues)} %`, NONE],
      [link("skill-mastery", "Skill Mastery"), `"Total HP" / "Total HP Recovery" nodes`,
        ...NODES_TOTAL.map(type => `+${exact(masteryTotal(type))} %`)],
      [link("skill-mastery", "Skill Mastery"), `"Amplify HP" / "Amplify HP Recovery" nodes`,
        ...NODES_AMPLIFY.map(type => `+${exact(masteryTotal(type))} %`)],
      [link("black-orb", "Black Orb level"), `each level's effect, added up (to level ${number(orbTop)})`,
        ...ORB_OPTIONS.map(type => `+${exact(orbTotal(type))} %`)],
      [link("black-orb", "Black Orb Resonance"), `"Black Orb HP", by total level`,
        `+${exact(sum(load("BlackOrbResonateData").map(row => row.HpAdd)))} %`, NONE],
      [link("beast", "Beasts"), `"Combat ATK / HP" of every owned beast`, "by level and awakening", NONE],
      [link("companions", "Companion equipment"), `"Combat HP" of every companion armor`, "by level and awakening",
        NONE],
      [link("familiars", "Familiar Proficiency"), `"HP increases" while a familiar is equipped`,
        `+${exact(sum(load("DemonMasteryData").map(row => row.EquipHpAdd)))} %`, NONE],
      [link("relics", "Relic Inheritor"), `"Relic ATK/HP", by Inheritor level`,
        `+${number(largest(load("ArtifactMasteryData").map(row => row.HpBuff)))} %`, NONE],
      [link("dragon-valley-season-5", "Dragon Valley"),
        "the runes Body of Steel / Strong Heart; Main course dishes (ATK and HP)", "Dragon Valley battles only", ""],
    ]);
  }

  const mantraName = skillName(SKILL_MANTRA), mantra = skills.byId(SKILL_MANTRA);
  const formulaBox = formula([
    `Max HP      = HP base       × promotion × accessories × (100 + Extra HP) %          × (100 + ${mantraName}) %`,
    "              × every HP multiplier, each on its own",
    `HP Recovery = Recovery base × promotion × accessories × (100 + Extra HP Recovery) % × (100 + ${mantraName}) %`,
    "              × every Recovery multiplier, each on its own",
    "",
    "HP base       = (stat points + gold upgrade + Growth Knowledge) × (100 + Character HP) %",
    "Recovery base = (stat points + gold upgrade + Growth Knowledge) × (100 + soul gems) %",
    `promotion     = Promotion "HP x" × (100 + Promotion HP) % × (100 + Extra Promotion HP) %`,
    "accessories   = (100 + equipped accessory's HP + owned accessories' HP) %",
    "",
    `every ${duration(facts.tick)}: HP = HP + HP Recovery            (never above Max HP)`,
  ]);

  // heals, damage taken and death
  const healText = id => perLevel(skills.byId(id).InitValue, skills.byId(id).upgradeValue);
  const [shieldFirst, shieldStep] = skills.byId(SKILL_SHIELD).AdditionalValue;
  const [rekindleHp, , , rekindleTakenStep] = skills.byId(SKILL_REKINDLE).AdditionalValue;
  const resistance = load("SkillGrindingOptionsData").find(row => row.OptionType === REFINEMENT_RESISTANCE);
  const miho = passives.byId(PASSIVE_MIHO), elf = passives.byId(PASSIVE_ELLIE);

  return {
    formula: formulaBox,
    ...base(),
    promotionTable: promotion(),
    extraTable: extra(),
    mantraName,
    mantraFirst: mantra.InitValue,
    mantraStep: mantra.upgradeValue,
    mantraMax: mantra.InitValue + mantra.upgradeValue * mantra.MaxLevel,
    mantraLevel: mantra.MaxLevel,
    multiplierTable: multipliers(),

    blessingName: skillName(SKILL_BLESSING),
    blessingHeal: healText(SKILL_BLESSING),
    moonName: skillName(SKILL_MOON),
    moonHeal: healText(SKILL_MOON),
    buffHealName: skillName(SKILL_BUFF_HEAL),
    rekindleName: skillName(SKILL_REKINDLE),
    rekindleHp,
    noHealName: helpers.skills().skillName(skills.byId(SKILL_NO_RECOVERY)),  // Rage: the builder can't link that name
    nightmareHeal: facts.nightmare.heal,

    mihoName: passiveName(PASSIVE_MIHO),
    mihoStep: miho.Value,
    mihoMax: passiveMax(miho),
    mihoLevel: miho.MaxLevel,
    resistName: text("SKILL_GRINDING_OPTION_RESISTANCE").replace(" {0}%", "").replace("{0}% ", ""),
    resistRange: `${number((resistance.Init + 1) / 10)}–${number(resistance.SSS / 10)}`,
    demonHuntName: skillName(SKILL_DEMON_HUNT),
    demonHunt: facts.demonHunt,
    tiCut: facts.ti.cut,
    tiTime: duration(facts.ti.seconds),
    nightmareTaken: facts.nightmare.taken,
    rekindleTaken: 1 + rekindleTakenStep / 100,

    shieldName: skillName(SKILL_SHIELD),
    shieldText: perLevel(shieldFirst, shieldStep),
    mantraShare: facts.mantraShield.share,
    mantraTime: duration(facts.mantraShield.seconds),
    mantraBelow: facts.mantraShield.below,
    halfName: skillName(SKILL_HALF_HP),

    worldBossSave: facts.worldBossSave,
    rekindleWait: duration(facts.rekindleWait),

    elfName: passiveName(PASSIVE_ELLIE),
    elfMax: passiveMax(elf),
    elfStep: elf.Value,
  };
}
