// The Attack values (attack.md writes the words): the full ATK formula (its brackets and the chain of multipliers
// after them), every source of each bracket, and the bonuses applied on the enemy. `facts` holds the constants no
// table has (facts/attack.json).
const STRENGTH_GEM = 1;  // SoulWeaponSoulGemInfoData Id: the "Character ATK(%)" gem option
const SKIN_ATK_OPTION = 14;  // SkinWeaponData OptionType: Character ATK
const REFINE_ATK_PASSIVE = 14;  // SkillGrindingPassiveOptionsData PassiveType: Character ATK
const REFINEMENT_LINES = 3;  // the most lines of one refinement passive that count
const SOUL_WEAPON_STATUE = 1;  // WishLevelData StatueType of the Statue of Chaos
const WISH_CHARACTER_ATK = 1, WISH_SOUL_WEAPON_ATK = 3;  // WishLevelData WishOptionType
// ThemeDungeonEventStatData ThemeDungeonBuffType: Character ATK, damage to normal monsters, damage to bosses
const THEME_ATK = 1, THEME_NORMAL = 6, THEME_BOSS = 7;
const THEME_HOURS = 72;  // how long a Theme Dungeon boost lasts
const GLOVES_RELIC = 0;  // ArtifactBaseData Id of the relic that adds Extra Dmg
const OPTION_EXTRA_ATK = 1;  // OptionValueBaseData / FriendOptionValueData Id: Extra ATK
const ELLIE_PASSIVE = "0_1";  // FriendPassiveData Id: Ellie's Extra ATK passive
const ZEKE_PASSIVE = "1_2";  // FriendPassiveData Id: Zeke's ATK Sum passive
const MASTERY_EXTRA_ATK = 1;  // SkillMasteryNodeData UpgradeType: Extra ATK
const TREE_EXTRA_ATK = 1, TREE_EXTRA_PROMOTION_ATK = 100;  // ImmortalTreeUpgradeData BuffType
const COOK_ATK = 1;  // the special-cook materials' buff type: Extra ATK
const LEO_SPIRIT = 200, VEIL_SPIRIT = 201, NOAH_SPIRIT = 12;  // SpiritBaseData Ids of the spirits the tables name
const MUM_SPIRIT = 5, LOAR_SPIRIT = 4, RADON_SPIRIT = 8, KART_SPIRIT = 11;
const NOAH_SECONDS = 5;  // the last seconds of a timed battle in which Noah's buff applies
const RADON_HP_SHARE = 70;  // % of HP above which Radon's bonus applies
const WOLF = 101, BOAR = 102, DRACO = 401;  // the beasts' BeastSubType
const WOLF_SECONDS = 10, BOAR_SECONDS = 30;  // how long the Wolf's and the Boar's ATK buffs last
const DRACO_SECONDS = 60;  // how long Draco's boss bonus lasts
const ORB_BOSS = 1, ORB_NORMAL = 2;  // BlackOrbGachaData BuffType: bosses, normal monsters
const SKILL = 102;  // the reward type of a skill
const MANTRA_SKILL = 46;  // SkillBaseData Id of Mantra
const PREDATOR_SKILL = 1015;  // SkillBaseData Id of the skill that hits low-HP enemies harder
// the buff skills ATK lists: SkillBaseData Id, how its bonus reads ({}: its value and what a level adds)
const BUFF_SKILLS = [
  [8, "+{}"],
  [11, "+{}"],
  [40, "+{}"],
  [1008, "+{}"],
  [1010, "+{}"],
  [41, "+{}"],
  [9, "+{} a stack, up to 10 stacks"],
  [42, "+{} a stack, up to 20 stacks"],
  [10, "{} per % of HP you are missing"],
  [1017, "{} per % of movement speed above 100"],
  [1018, "+{} after reviving"],
  [1011, "per enemy defeated"],
  [1013, "per enemy defeated"],
];
const SOURCE_HEADS = ["Source", "How", "Values"];

export default function (helpers, facts) {
  const { text, escapeHtml, number, duration, table, columnTable, load, sum, largest, extent, reward, link, formula,
    spiritLink, skillName, beastKindLink } = helpers;
  const { statPointCap, perLevel, relicMax, goldUpgradeTop, optionValues, masteryTotal, memoryTreeTotal, shrineTotal,
    cookingValues } = helpers.stats();
  const exact = value => number(value, false);
  const spread = values => extent(values).map(value => number(value)).join("–");
  const skills = load("SkillBaseData"), spirits = load("SpiritBaseData");
  const companionPassives = load("FriendPassiveData");
  const familiarMastery = load("DemonMasteryData");
  const themeBoost = type => load("ThemeDungeonEventStatData").find(row => row.ThemeDungeonBuffType === type);
  const themeMax = type => themeBoost(type).Value * themeBoost(type).MaxLevel;

  // the base: stat points, the gold upgrade and Growth Knowledge; then Character ATK, which raises them
  function base() {
    const goldUpgrade = goldUpgradeTop(), pointCap = statPointCap("STAT_NAME_000");
    const knowledge = load("KnowledgeInfoBaseData").filter(row => String(row.Id).startsWith("AtkGold"))
      .map(row => row.RewardAmount);
    const [knowledgeLow, knowledgeHigh] = extent(knowledge);
    const baseTable = table(SOURCE_HEADS, [
      [`${link("slayer-level", "Stat points")} (ATK)`,
        `+${number(facts.statPer)} per point, up to ${number(pointCap)} points with `
          + `${link("training-diary", "Training")}; from Slayer level ${number(facts.statLatentLevel)}, `
          + `${link("latent-power", "Latent Power")} raises each point`,
        `+${exact(facts.statPer * pointCap)} before Latent Power`],
      [`${link("slayer-level", "Gold upgrade")} (ATK)`,
        "the level × the number of its digits less one (×1 below level 10)",
        `+${exact(goldUpgrade.value)} at level ${exact(goldUpgrade.level)}`],
      [`${link("growth-knowledge", "Growth Knowledge")}: ${text("KNOWLEDGE_TITLE_000").replace(" {0}", "")}`,
        "each cleared Strength stage adds its reward",
        `+${exact(knowledgeLow)} to +${exact(knowledgeHigh)} a stage; `
          + `+${exact(sum(knowledge))} for all ${number(knowledge.length)}`],
    ]);

    const gemValues = load("SoulWeaponSoulGemInfoData").byId(STRENGTH_GEM).Factor;
    const skins = load("SkinWeaponData").filter(row => row.OptionType === SKIN_ATK_OPTION);
    const passives = load("SkillGrindingPassiveOptionsData").filter(row => row.PassiveType === REFINE_ATK_PASSIVE);
    const characterTable = table(SOURCE_HEADS, [
      [link("soul-weapon-engraving", "Soul gems"),
        `"Character ATK(%)" sub-option, by grade, on each of ${number(facts.gems)} gems`,
        `${spread(gemValues)} % each, +${number(largest(gemValues) * facts.gems)} %`],
      [link("skins", "Weapon skins"),
        `owned: ${skins.map(row => text(row.Name)).join(", ")}`,
        `+${number(sum(skins.map(row => row.OptionValue)))} %`],
      [link("skill-refinement", "Refinement passives"),
        `"Character ATK" passives of ${passives.map(row => skillName(row.SkillIndex)).join(", ")}, `
          + `×1–${number(REFINEMENT_LINES)}`,
        `+${number(sum(passives.map(row => row.PassiveValue)) * REFINEMENT_LINES)} %`],
      [link("sealed-shrine", "Sealed Shrine"), `Statue of Chaos, "Character ATK"`,
        `+${number(shrineTotal(WISH_CHARACTER_ATK, SOUL_WEAPON_STATUE))} %`],
      [`${link("dungeon-events", "Theme Dungeon")} boost`, `"Character ATK", for ${duration(THEME_HOURS, "h")}`,
        `+${number(themeBoost(THEME_ATK).Value)} % a level, +${number(themeMax(THEME_ATK))} %`],
    ]);
    return { baseTable, characterTable };
  }

  // the Soul Weapon's part of the base
  function soulWeapon() {
    const [low, high] = extent(load("SoulWeaponBaseData").map(row => row.Value));
    const [gemConfig] = load("SoulWeaponSoulGemConfigData");
    const gemTop = largest(load("SoulWeaponSoulGemLevelData").map(row => row.AttackFactor))
      * largest(gemConfig.AttackFactor) * facts.gems;
    return table(SOURCE_HEADS, [
      [link("soul-weapon", "Soul Weapon"), "the equipped soul weapon's ATK", `${exact(low)} to ${exact(high)}`],
      [link("soul-weapon-engraving", "Soul gems"), "each gem's main option, by level and grade",
        `up to +${number(+gemTop.toFixed(1))} %`],
      [link("sealed-shrine", "Sealed Shrine"), `Statue of Chaos, "Soul Weapon ATK"`,
        `+${number(shrineTotal(WISH_SOUL_WEAPON_ATK, SOUL_WEAPON_STATUE))} %`],
    ]);
  }

  function promotion() {
    const [promotionLow, promotionHigh] = extent(load("PlayerClassBaseData").map(row => row.ClassAtk));
    const [classLow, classHigh] = extent(load("SlayerClassBaseData").map(row => row.InitValue));
    return table(SOURCE_HEADS, [
      [link("promotions", "Promotion"), `"ATK x", your current promotion`,
        `×${exact(promotionLow)} to ×${exact(promotionHigh)}`],
      [link("class", "Classes"),
        `"Promotion ATK": the equipped class's value, plus ${number(facts.owned)} × every owned class's`,
        `+${number(classLow)} to +${exact(classHigh)} % at level 1`],
      [link("memory-tree", "Memory Tree"), `"Extra Promotion ATK"`,
        `+${number(memoryTreeTotal(TREE_EXTRA_PROMOTION_ATK))} % in all`],
      [link("constellation-of-light", "Constellations"),
        `"Extra Promotion ATK/HP", from each completed constellation`, "by its stars"],
    ]);
  }

  // Extra ATK: one sum
  function extraAtk() {
    const gloves = load("ArtifactBaseData").byId(GLOVES_RELIC);
    const ellie = companionPassives.byId(ELLIE_PASSIVE);
    const starFactors = load("StarNebulaLevelData").map(row => row.AtkFactor);
    return table(SOURCE_HEADS, [
      [text(gloves.Name), `"Extra Dmg"`, `up to +${number(relicMax(gloves))} %`],
      [link("promotions", "Promotion Options"), `"Extra ATK" lines, × the class outfit's factor`,
        `${spread(optionValues("OptionValueBaseData", OPTION_EXTRA_ATK))} % a line`],
      [link("companions", "Companion options"), `"Extra ATK" lines, × the awakening tier`,
        `${spread(optionValues("FriendOptionValueData", OPTION_EXTRA_ATK))} % a line`],
      [text(ellie.PassiveName), "Ellie's passive, per level (and bond level)",
        `+${number(ellie.Value)} % a level, +${number(ellie.Value * ellie.MaxLevel)} %`],
      [link("skill-mastery", "Skill Mastery"), `"Extra ATK" nodes`,
        `+${exact(masteryTotal(MASTERY_EXTRA_ATK))} % in all`],
      [link("memory-tree", "Memory Tree"), `"Extra ATK" upgrades`,
        `+${exact(memoryTreeTotal(TREE_EXTRA_ATK))} % in all`],
      [link("constellation-of-light", "Star level"), "by the level of your stars",
        `up to +${exact(largest(starFactors))} %`],
      [link("dragon-valley-season-5", "Dragon Valley cooking"),
        `"Extra ATK" materials, Dragon Valley battles only`, `${spread(cookingValues(COOK_ATK))} % each`],
    ]);
  }

  const buffTable = columnTable(BUFF_SKILLS, [
    ["Skill", ([id]) => reward(SKILL, id)],
    ["Bonus", ([id, words]) => {
      const { InitValue: first, upgradeValue: step } = skills.byId(id);
      return words.replace("{}", perLevel(first, step));
    }],
  ]);

  // the chain: each multiplies ATK on its own
  function chain() {
    const noah = spirits.byId(NOAH_SPIRIT);
    const noahTop = +(largest(noah.SkillValues) * noah.PartnerEffect).toFixed(2);
    const engravings = load("SoulWeaponImprintData").filter(row => row.IsOpen && row.StrFactor > 0);
    const [engravingLow, engravingHigh] = extent(engravings.map(row => row.StrFactor));
    const total = (rows, column) => `+${number(sum(rows.map(row => row[column])))} % in all`;
    return table(SOURCE_HEADS, [
      [link("soul-weapon-engraving", "Soul Weapon Engraving"), "the completion effect, once the board is full",
        `+${number(engravingLow)} to +${number(engravingHigh)} %`],
      [link("spirits", "Spirits"), `"Amplify Slayer's ATK", the equipped spirits' Companion Effect`,
        "by spirit and growth"],
      [spiritLink(NOAH_SPIRIT), `the last ${duration(NOAH_SECONDS)} of a timed battle, once`,
        `×${number(Math.min(...noah.SkillValues))} to ×${number(noahTop)}`],
      [`${spiritLink(LEO_SPIRIT)} and ${spiritLink(VEIL_SPIRIT)}`,
        "the karma spirits' ATK bonuses, multiplied together", link("karma", "Karma")],
      [`${link("beast", "Beasts")} + ${link("companions", "companion equipment")}`,
        `"Combat ATK" of every owned beast and every companion weapon, one sum`, "by level and awakening"],
      [`${beastKindLink(WOLF)}, ${beastKindLink(BOAR)}`, "the beast skill's ATK buff",
        `for ${duration(WOLF_SECONDS)} / ${duration(BOAR_SECONDS)}`],
      [link("black-orb", "Black Orb Resonance"), `"Black Orb ATK", by total level`,
        total(load("BlackOrbResonateData"), "AtkAdd")],
      [link("familiars", "Familiar Proficiency"), `"ATK increases" while a combined familiar is equipped`,
        total(familiarMastery, "EquipAtkAdd")],
      [link("familiars", "Familiar Proficiency"), `"Slayer DMG" (not on familiars' own hits)`,
        total(familiarMastery, "PlayerAtkAdd")],
      [link("relics", "Relic Inheritor"), `"Relic ATK/HP", by Inheritor level`,
        `up to +${number(largest(load("ArtifactMasteryData").map(row => row.AtkBuff)))} %`],
      [link("dragon-valley-season-5", "Dragon Valley"),
        "runes and Main course dishes, each its own multiplier (below)", "Dragon Valley battles only"],
    ]);
  }
  const runeText = rune => {
    const bonus = typeof rune.bonus === "number" ? `${number(rune.bonus)} %` : escapeHtml(rune.bonus);
    return `${escapeHtml(rune.what)} +${bonus}`;
  };

  // on the enemy: the bonuses that fit the enemy
  function onEnemy() {
    const spiritRange = id => `${spread(spirits.byId(id).SkillValues)} %`;
    const orbTotal = type => sum(load("BlackOrbGachaData").filter(row => row.BuffType === type)
      .map(row => row.BuffValue));
    const predator = skills.byId(PREDATOR_SKILL);
    const [predatorHp, predatorStep] = predator.AdditionalValue;
    return table(["Bonus", "Against", "Hits", "Values"], [
      [spiritLink(MUM_SPIRIT), "normal monsters", "skill hits", spiritRange(MUM_SPIRIT)],
      [spiritLink(LOAR_SPIRIT), "bosses", "skill hits", spiritRange(LOAR_SPIRIT)],
      [link("karma", "Karma"), "stage bosses", "skill hits", "by karma grade"],
      [spiritLink(RADON_SPIRIT), `enemies above ${number(RADON_HP_SHARE)} % HP`, "every hit",
        spiritRange(RADON_SPIRIT)],
      [link("black-orb", "Black Orb level"), "bosses / normal monsters", "every hit",
        `+${exact(orbTotal(ORB_BOSS))} % / +${exact(orbTotal(ORB_NORMAL))} % in all`],
      [`${link("dungeon-events", "Theme Dungeon")} boost`, "normal monsters / bosses", "every hit",
        `+${number(themeMax(THEME_NORMAL))} % / +${number(themeMax(THEME_BOSS))} %`],
      [beastKindLink(DRACO), "bosses", `every hit, ${duration(DRACO_SECONDS)}`, "by awakening"],
      [reward(SKILL, PREDATOR_SKILL),
        `enemies at or below ${perLevel(predatorHp, predatorStep)} HP`, "every hit",
        `+${perLevel(predator.InitValue, predator.upgradeValue)}`],
      ...facts.awaken.map(awakening => [awakening.skills.map(skillName).join(", "), awakening.when,
        link("skill-mastery", `awakening ${number(awakening.awk)}+`), `+${number(awakening.bonus)} %`]),
    ]);
  }

  const zeke = companionPassives.byId(ZEKE_PASSIVE), sumName = text(zeke.PassiveName);
  const mantra = skills.byId(MANTRA_SKILL);
  const [weaponLow, weaponHigh] = extent(load("EquipmentBaseData").map(row => row.InitValue));  // at level 1
  const kart = spirits.byId(KART_SPIRIT);
  return {
    formula: formula([
      "ATK = base",
      "    × promotion",
      "    × (100 + weapons) %",
      "    × (100 + Extra ATK) %",
      "    × (100 + ATK buffs active now) %",
      `    × (100 + ${sumName}) %`,
      `    × (100 + ${reward(SKILL, MANTRA_SKILL)}) %`,
      "    × every multiplier of the chain, each on its own",
      "",
      "base      = (stat points + gold upgrade + Growth Knowledge) × (100 + Character ATK) %",
      "          + Soul Weapon ATK × (100 + Soul Weapon ATK) %",
      `promotion = Promotion "ATK x" × (100 + Promotion ATK) % × (100 + Extra Promotion ATK) %`,
    ]),
    ...base(),
    soulWeaponTable: soulWeapon(),
    promotionTable: promotion(),

    owned: facts.owned,
    weaponLow: exact(weaponLow),
    weaponHigh: exact(weaponHigh),
    extraTable: extraAtk(),
    buffTable,
    ruBonus: facts.ru[0],
    ruTime: duration(facts.ru[1]),
    riftBonus: facts.riftShield[0],
    riftTime: duration(facts.riftShield[1]),

    sumName,
    mantraName: skillName(MANTRA_SKILL),
    sumPerLevel: number(zeke.Value),
    sumMax: number(zeke.Value * zeke.MaxLevel),
    sumLevel: number(zeke.MaxLevel),
    mantraStart: number(mantra.InitValue),
    mantraStep: number(mantra.upgradeValue),
    mantraMax: number(mantra.InitValue + mantra.upgradeValue * mantra.MaxLevel),
    mantraLevel: number(mantra.MaxLevel),
    chainTable: chain(),
    valleyRunes: facts.valley.map(runeText).join("; "),

    familiarDamage: number(sum(familiarMastery.map(row => row.DemonAtkAdd))),
    familiarBonusLevel: number(facts.familiarBonusLevel),
    enemyTable: onEnemy(),
    kartName: text(kart.Name),
    kartRange: spread(kart.SkillValues),
  };
}
