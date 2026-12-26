// The Companions article's values (companions.md writes the words). `facts` holds the constants no table has
// (facts/companions.json). What each companion has of its own is in its article; builder/groups/companions.mjs has what
// they share with this one.
const ENHANCE_CUBE = 6, EMERALDS = 7;  // CurrencyTypes
const RANKS = ["C", "B", "A", "S", "SS", "SSS"];  // an option's ranks, as FriendOptionValueData's columns name them
const WEAPON = 1, CLASS = 2;  // FriendEquipmentAwakenData.FriendEquipmentType
const STONES_MATERIAL = 2;  // the index of the awakening cost that is the companion's own stones (a count, no picture)

// the unlock ("opens: stage"): the first companion joins at the boss of the first stage in facts.meet
export const opensAt = (helpers, facts) => Math.min(...Object.keys(facts.meet).map(Number));

export default function (helpers, facts) {
  const { text, gameText, sortBy, groupBy, sum, number, percent, duration, fill, noWrap, dim, dash, table,
    columnTable, infobox, load, currency, currencyAmount, reward, classLink, passiveLink, gradeColoured } = helpers;
  const { all: companions, passives, look, partners, amount } = helpers.companions();
  const { battle } = facts;
  const emerald = currency(EMERALDS), cube = currency(ENHANCE_CUBE);
  const [firstCompanion] = companions;
  const topAdvancement = Math.max(...companions.map(companion => companion.topAdvancement));
  const boldName = companion => `<b>${companion.name}</b>`;

  const companionTable = columnTable(companions, [
    ["Companion", "c", companion => `${look(companion, 1, 72, companion.name)}<br>${boldName(companion)}`],
    ["Element", companion => companion.element],
    ["Joins after stage", "r", companion => number(companion.meetStage)],
    ["Element stone", companion => currencyAmount(companion.stone)],
    ["Weapon", companion => companion.weaponName],
    ["Bond partners", companion => partners(companion).map(({ partner }) => partner.name).join(", ")],
  ]);

  // the passives' costs and levels, and which companion has which, by the Advancement they open at
  function passiveValues() {
    const { stoneUncapped, costCap, hymn, points, pointsLate, lateFrom } = facts.passive;
    const rows = sortBy(groupBy(passives, "LimitGrade"), ([advancement]) => advancement);
    return {
      passivesEach: passives.length / companions.length,
      costCap,
      uncappedCount: stoneUncapped,
      passiveTable: columnTable(rows, [
        ["Advancement", "r", ([advancement]) => number(advancement)],
        ...companions.map(companion => [companion.name, ([, opened]) => opened
          .filter(passive => passive.FriendIndex === companion.index)
          .map(passive => passiveLink(passive.Id)).join("<br>")]),
      ]),
      hymnName: text(passives.find(({ FriendIndex, SlotIndex }) =>
        FriendIndex === hymn[0] && SlotIndex === hymn[1]).PassiveName),
      pointsPerLevel: points,
      pointsLate,
      lateFrom,
    };
  }

  // the element damage factor by Advancement: each of the first tab's, then each tab's last
  function elementDamage() {
    const factors = sortBy(load("FriendGradeFactorData"), "Grade").filter(({ Grade }) =>
      Grade >= 1 && Grade <= topAdvancement && (Grade <= battle.tab || Grade % battle.tab === 0));
    return {
      elementExample: fill(gameText("FRIEND_ELEMENT_DMG_WIND"), ["N"]),
      firstName: firstCompanion.name,
      factorTable: table(["Advancement", ...factors.map(row => [number(row.Grade), "r"])],
        [["Factor", ...factors.map(row => [`×${number(row.Factor)}`, "r hi"])]]),
    };
  }

  // the Promotion Options: each bonus by rank, the ranks' chances and what a slot's value is multiplied by
  function promotionOptions() {
    const { slots, gradeProbs, factors, types, dice: diceType, resetBase, resetPerProtect, perfect, perfectTypes,
      perfectRank } = facts.options;
    const valuesOf = load("FriendOptionValueData").byId;
    const dice = currency(diceType), chanceTotal = sum(gradeProbs), bestFactor = Math.max(...factors);
    const withUnit = (value, unit) => unit ? `${number(value)} ${unit}` : number(value);
    const optionRows = Object.entries(types).map(([type, [key, unit]]) => {
      const values = valuesOf(+type);
      return [`<b>${text(key)}</b>`, ...RANKS.map((rank, index) => [withUnit(values[rank], unit), `r g${index}`]),
        [withUnit(values.SSS * bestFactor, unit), "r hi"]];
    });
    const chanceRow = [dim("Chance"),
      ...gradeProbs.map((chance, index) => [percent(100 * chance / chanceTotal, 1), `r g${index}`]), ""];
    const perfectBonus = type => {
      const [key, unit] = types[type];
      return `<b>${text(key)}</b> (${withUnit(valuesOf(type)[RANKS[perfectRank]], unit)} each)`;
    };
    return {
      optionsName: text("KEY_0804"),
      slots,
      typeCount: optionRows.length,
      firstFactor: number(factors[0]),
      factorList: factors.map(factor => `×${number(factor)}`).join(", "),
      bestFactor,
      optionTable: table(["Bonus", ...RANKS.map((rank, index) => [gradeColoured(index, rank), "r"]),
        [`SSS ×${number(bestFactor)}`, "r"]], [...optionRows, chanceRow]),
      resetCost: currencyAmount(dice, resetBase),
      resetPerProtect,
      perfectCost: currencyAmount(dice, perfect),
      perfectList: perfectTypes.map(perfectBonus).join(", "),
    };
  }

  // the weapon and the class, by awakening: the first companion's (all of them share the numbers)
  function equipment() {
    const { config, character } = firstCompanion;
    const levels = load("FriendEquipmentLevelData"), costs = load("FriendEquipmentAwakenData");
    const awakenings = sortBy(load("FriendAwakenConfigData"), "Awaken");
    const maxLevel = awakening => config.MaxLevelBase + config.MaxLevelAwakenFactor * awakening;
    const valueAtMax = row => levels.byId(maxLevel(row.Awaken)).AtkHpValue * row.AtkHpFactor;
    const costToMax = (row, column) =>
      sum(levels.filter(level => level.Id < maxLevel(row.Awaken)).map(level => level[column]));
    const material = (type, item, count, index) =>
      index === STONES_MATERIAL ? `${number(count)} stones` : reward(type, item, count);
    const awakenCost = (equipmentType, awakening) => {
      const row = costs.find(candidate => candidate.CharacterType === character
        && candidate.FriendEquipmentType === equipmentType && candidate.Awaken === awakening);
      if (!row) return "";
      return row.Types.map((type, index) => ({ type, index, item: row.Indexes[index], count: row.Amounts[index] }))
        .filter(({ count }) => count > 0)
        .map(({ type, index, item, count }) => material(type, item, count, index)).join("<br>");
    };
    // the last awakening has no next one to pay for
    const unlessLast = (cell, last = "") => row =>
      awakenings.some(other => other.Awaken === row.Awaken + 1) ? cell(row) : last;
    const awakeningTable = columnTable(awakenings, [
      ["Awakening", "r", row => number(row.Awaken)],
      ["Max level", "r", row => number(maxLevel(row.Awaken))],
      ["Multiplier", "r", row => `×${number(row.AtkHpFactor)}`],
      ["Each item at max", "r", row => [`+${percent(valueAtMax(row), 1)}`, "r hi"]],
      ["Cost from level 0", "r", row => noWrap(`${amount(cube, costToMax(row, "UpgradeCubeAmount"))}<br>`
        + `${number(costToMax(row, "StoneAmount"))} stones`)],
      ["To awaken: needs", unlessLast(row =>
        noWrap(`Advancement ${number(row.NeedFriendGrade)}, level ${number(row.NeedLevel)}`), dash)],
      ["Weapon costs", unlessLast(row => awakenCost(WEAPON, row.Awaken))],
      ["Class costs", unlessLast(row => awakenCost(CLASS, row.Awaken))],
      ["Bond levels", "r", row => `+${number(row.LevelValueAdd)}`],
    ]);
    return {
      equipmentName: text("FRIEND_EQUIPMENT"),
      weaponGives: text("FRIEND_EQUIPMENT_ATK_ADD"),
      classGives: text("FRIEND_EQUIPMENT_HP_ADD"),
      equipmentOpens: config.EquipmentOpenGrade,
      cube,
      baseMaxLevel: maxLevel(0),
      perAwakening: config.MaxLevelAwakenFactor,
      awakeningTable,
    };
  }

  // the bonds: how many partners and passives, and what the Slayer counts as awakened by
  function bonds() {
    const { slayer, weaponPer, maxTier, classOwned, classAwaken } = facts.bond;
    const slayerBond = load("FriendFriendshipPartnerData").find(row => row.PartnerCharacterType === slayer);
    const bonded = partners(firstCompanion);  // every companion has as many
    return {
      bondName: text("FRIEND_FRIENDSHIP_TITLE"),
      slayerSlots: slayerBond.SlotIndexes.length,
      partnerCount: bonded.length,
      partnerSlots: bonded[0].slots.length,
      weaponPer,
      maxTier,
      classOwnedFirst: classLink(classOwned[0]),
      classOwnedSecond: classLink(classOwned[1]),
      awakenTiers: classAwaken.map((_, index) => 3 + index).join(", "),
      awakenAt: classAwaken.map(number).join(", "),
    };
  }

  // what each companion does in the later VS fights, and their names
  function tricks() {
    const { tricks: trick } = battle;
    const [ellie, zeke, miho, luna] = companions.map(companion => companion.name);
    return {
      ellie, zeke, miho, luna,
      ellieBelow: percent(trick.ellieBelow),
      ellieFaster: percent(trick.ellieFaster),
      zekeEvery: trick.zekeEvery,
      zekeTimes: trick.zekeTimes,
      mihoBelow: percent(trick.mihoBelow),
      mihoDamage: percent(trick.mihoDamage),
      mihoTick: duration(trick.mihoTick),
      lunaBalls: trick.lunaBalls,
      lunaBefore: trick.lunaBefore,
      lunaDamage: percent(trick.lunaDamage),
    };
  }

  // the VS fights' rules
  function vsFights() {
    return {
      vsName: text("GAME_MODE_TITLE_FRIEND"),
      tab: battle.tab,
      secondTabFrom: battle.tab + 1,
      secondTabTo: 2 * battle.tab,
      beforeSkills: battle.skillsFrom - 1,
      shortTime: duration(battle.shortTime),
      skillsFrom: battle.skillsFrom,
      time: duration(battle.time),
      skillUpFrom: battle.skillUpFrom,
      hpPerSkill: battle.hpPerSkill,
      ...tricks(),
      timeFrom: battle.timeFrom,
      timePerSkill: duration(battle.timePerSkill),
      mpFrom: battle.mpFrom,
      mpMaxSkills: battle.mpMaxSkills,
      mpPerSkill: battle.mpPerSkill,
    };
  }

  const name = `${text("KEY_0446")}s`;  // "Companion"
  return {
    infobox: infobox(name, companions.map(companion => look(companion, companion.topAdvancement, 44)).join("")),
    name,
    companionCount: companions.length,
    companionTable,
    topAdvancement,
    emerald,
    ...passiveValues(),
    ...elementDamage(),
    ...promotionOptions(),
    ...equipment(),
    ...bonds(),
    ...vsFights(),
  };
}
