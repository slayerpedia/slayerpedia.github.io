// The Gold and EXP article's values (gold-and-exp.md writes the words): how the bonuses to gold, EXP and Enhance Cubes
// add up, every source of each, the temporary boosts and where they count. `facts` holds the constants no table has
// (facts/gold-and-exp.json).
const CUBE = 6, DICE = 4;  // CurrencyTypes
const LUCK = "STAT_NAME_004";  // the stat whose points raise gold
const GOLD = 7, EXP = 10;  // the option type of gold and of EXP: promotions', companions' and looks'
const LUCKY_PENDANT = 5;  // ArtifactBaseData Id
const MASTERY = { gold: 4, exp: 5 };  // SkillMasteryNodeData.UpgradeType
const LEAF = { gold: 4, exp: 5, cube: 7 };  // ImmortalTreeSubNodeData.BuffType, StarNodeData.StarNodeBuffType
const EVERYWHERE = 0;  // BuffGameModeType of a leaf or star that counts in every place
const GOLD_GEM = 5;  // SoulWeaponSoulGemInfoData Id: "Monster Gold"
const EVENT_BUFF = { gold: 3, exp: 5 };  // ThemeDungeonEventStatData.ThemeDungeonBuffType
const SOURCE_HEADS = ["Source", "How", "Values"];

export default function (helpers, facts) {
  const { text, number, percent, duration, spread, sum, largest, load, table, link, formula, gradeColoured, currency,
    articleFacts } = helpers;
  const { statPointCap, relicMax, optionValues, masteryTotal } = helpers.stats();
  const cube = currency(CUBE);
  const upTo = value => `up to +${number(value)} %`;
  const inAll = value => `+${number(value)} % in all`;

  // the parts gold and EXP share, by option type and by their name among the constants above
  function options(type) {
    const promotion = optionValues("OptionValueBaseData", type).filter(value => value > 0);
    return [
      [link("promotions", "Promotion Options"), "each slot that rolls it, by its grade", `+${spread(promotion)} %`],
      [link("companions", "Companion options"), "each slot that rolls it, by its rank",
        `+${spread(optionValues("FriendOptionValueData", type))} %`],
    ];
  }
  const looks = type => {
    const rows = load("SkinCostumeData").filter(row => row.OptionType === type);
    return [link("skins", "Skins"), "every costume you own that gives it",
      inAll(sum(rows.map(row => row.OptionValue)))];
  };
  const mastery = type => [link("skill-mastery", "Skill Mastery"), "its nodes", inAll(masteryTotal(type))];

  // gear owned: its value grows with its level
  function owned(tables, column) {
    const [plain, awakened] = tables.map(name => load(name).map(row => row[column]).filter(value => value > 0));
    return ["every one you own that has it, more with its level",
      `+${spread(plain)} %, awakened +${spread(awakened)} %`];
  }

  // a companion's passive, by its Id: companion_slot
  function passive(id) {
    const row = load("FriendPassiveData").byId(id);
    return [link("companions", text(row.PassiveName)), "a companion's passive",
      `+${number(row.Value)} % a level, +${number(row.Value * row.MaxLevel)} % at level ${number(row.MaxLevel)}`];
  }

  // the Memory Tree's leaves and the Constellation's stars that count everywhere
  function everywhere(kind) {
    const leaves = load("ImmortalTreeSubNodeData")
      .filter(row => row.BuffType === LEAF[kind] && row.BuffGameModeType === EVERYWHERE);
    const stars = load("StarNodeData")
      .filter(row => row.StarNodeBuffType === LEAF[kind] && row.BuffGameModeType === EVERYWHERE);
    return [
      [link("memory-tree", "Memory Tree"), "its leaves that count everywhere",
        inAll(sum(leaves.map(row => row.Value * row.MaxLevel)))],
      [link("constellation-of-light", "Constellation of Light"), "its stars that count everywhere",
        inAll(sum(stars.map(row => row.Value)))],
    ];
  }

  // the most the leaves and stars of any one place add
  function onePlace(kind) {
    const places = {};
    const add = (mode, value) => { if (mode !== EVERYWHERE) places[mode] = (places[mode] ?? 0) + value; };
    for (const row of load("ImmortalTreeSubNodeData"))
      if (row.BuffType === LEAF[kind]) add(row.BuffGameModeType, row.Value * row.MaxLevel);
    for (const row of load("StarNodeData"))
      if (row.StarNodeBuffType === LEAF[kind]) add(row.BuffGameModeType, row.Value);
    return [`${link("memory-tree", "Memory Tree")} and ${link("constellation-of-light", "Constellation of Light")}`,
      "the leaves and stars for the place you are in", upTo(largest(Object.values(places)))];
  }

  function eventBuff(kind) {
    const row = load("ThemeDungeonEventStatData").find(buff => buff.ThemeDungeonBuffType === EVENT_BUFF[kind]);
    return [link("dungeon-events", "Dungeon event buff"), "bought with the event's points, while it lasts",
      `+${number(row.Value)} % a level, ${upTo(row.Value * row.MaxLevel)}`];
  }
  const spirits = [link("spirits", "Spirits"), "the bonus of the spirits you have equipped", "by grade and level"];

  // one source table: the brackets in the formula's order, each named in its first row
  const sources = brackets => table(["Bracket", ...SOURCE_HEADS], brackets.flatMap(([name, rows]) =>
    rows.map((row, index) => [index ? "" : `<b>${name}</b>`, ...row])));

  const { per } = articleFacts("slayer-level").stats.find(stat => stat.name === LUCK);
  const relic = load("ArtifactBaseData").byId(LUCKY_PENDANT);
  const gem = load("SoulWeaponSoulGemInfoData").byId(GOLD_GEM);
  const goldTable = sources([
    ["Gold bonuses", [
      [link("slayer-level", `Stat points (${text("STAT_TITLE_LUK")})`),
        `+${number(per)} % a point, more with ${link("latent-power", "Latent Power")}`,
        `+${number(per * statPointCap(LUCK))} % before Latent Power`],
      ...options(GOLD),
      [link("weapons", "Weapons owned"), ...owned(["EquipmentBaseData", "AwakeningWeaponBaseData"],
        "HavePower_GoldAmountValue")],
      [link("relics", text(relic.Name)), "a relic", upTo(relicMax(relic))],
      looks(GOLD),
      mastery(MASTERY.gold),
      [link("soul-weapon-engraving", "Soul gems"), "each Monster Gold gem, by grade",
        gem.Factor.map((value, index) => gradeColoured(index, `+${number(value)}`)).join(" / ") + " %"],
    ]],
    ["Total Gold", [passive("2_2"), passive("2_4"), ...everywhere("gold")]],
    ["Spirits", [spirits]],
    ["This place", [onePlace("gold")]],
    ["Event buff", [eventBuff("gold")]],
  ]);
  const expTable = sources([
    ["EXP bonuses", [
      ...options(EXP),
      [link("accessories", "Accessories owned"), ...owned(["AccessoryBaseData", "AwakeningAccessoryBaseData"],
        "HavePower_Exp")],
      looks(EXP),
      mastery(MASTERY.exp),
    ]],
    ["Total EXP", [passive("3_4"), ...everywhere("exp")]],
    ["Spirits", [spirits]],
    ["This place", [onePlace("exp")]],
    ["Event buff", [eventBuff("exp")]],
  ]);
  const cubeTable = sources([
    ["Cube bonuses", [passive("1_4"), ...everywhere("cube")]],
    ["This place", [onePlace("cube")]],
  ]);

  const { ad, event, hotTime, scrolls } = facts;
  const times = values => values.map(value => `×${number(value)}`).join(" / ");
  const boostTable = table(["Boost", "Gold", "EXP", `${cube.name}s`], [
    ["Ad or scroll", times([ad]), times([ad]), times([ad])],
    [link("seasonal-events#hot-time", "Hot Time"), times(hotTime), times(hotTime), "—"],
    ["Bonus event, for one of the three", times([event]), times([event]), times([event])],
  ]);
  const whereTable = table(["Where", "Gold", "EXP", `${cube.name}s`], [
    [`${link("stage-farm", "Stages")}, their reward box and ${link("stage-boss", "boss")}`, "all", "all", "all"],
    [`${link("closed-mine", "Closed Mine")} kills`, "all", "all", "all"],
    [link("training-cave", "Training Cave"), "—", "all", "—"],
    [`${link("dragon-valley", "Dragon Valley")} raids`, "all", "—", "—"],
    [link("stage-farm#idle-rewards", "Idle rewards"), "lasting", "lasting", "lasting"],
    [link("stage-farm#gold-ad", "Gold ad"), "lasting", "—", "—"],
    ["The reward for clearing a stage the first time", "none", "none", "—"],
    [link("training-diary", "Training Dummy"), "—", "none", "—"],
  ]);

  return {
    cube: cube.name,
    dice: currency(DICE).name,
    formula: formula([
      "Gold = amount × (100 % + gold bonuses) × (100 % + Total Gold) × (100 % + spirits)",
      "              × (100 % + this place) × (100 % + event buff)",
      "EXP  = amount × (100 % + EXP bonuses) × (100 % + Total EXP) × (100 % + spirits)",
      "              × (100 % + this place) × (100 % + event buff)",
      "Cubes = amount × (100 % + cube bonuses) × (100 % + this place)",
    ]),
    rollLow: facts.roll[0],
    rollHigh: facts.roll[1],
    goldTable,
    expTable,
    cubeTable,
    boostTable,
    scrolls: scrolls.map(type => currency(type).name).join(", "),
    scrollTime: duration(facts.scrollTime),
    scrollMax: duration(facts.scrollMax),
    whereTable,
  };
}
