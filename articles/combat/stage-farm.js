// The Stage Farm's values (stage-farm.md writes the words). `facts` holds the constants no table has
// (facts/stage-farm.json), and the Weapons article's facts say which stages drop an accessory. A stage players see is
// the row's Id + 1; its area is MainNumber. The columns ending in Auto are the idle amounts a minute.
const SOUL_CONTENT = 205;  // ContentsOpenConditionData Content: when the stage souls start
const RED_SOUL = 15, BLUE_SOUL = 14, GREEN_SOUL = 13;  // CurrencyTypes of the souls an area can drop
const SOUL_TYPES = [RED_SOUL, BLUE_SOUL, GREEN_SOUL];
// CurrencyTypes of the currencies the page shows by name
const CURRENCIES = { gold: 8, exp: 24, cube: 6, dice: 4, weapon: 100, accessory: 101, whiteSoul: 16, diamond: 1 };
const HUNDRED = 100;  // the gold bonus table has a row to each hundred stages

export default function (helpers, facts) {
  const { subGrade, text, areaName, indexes, unique, sortBy, groupBy, gameText, escapeHtml, number, percent, duration,
    spread, columnSpread, columnTable, dim, dash, noWrap, infobox, picture, artPath, crop, load, currency,
    currencyAmount, currencyIcon, currencyCount, articleFacts, styled } = helpers;
  const { stages, areas, mapPicture, monsterCell, areaFolds } = helpers.stages();
  const { gold, exp, cube, dice, weapon, accessory, whiteSoul, diamond } = Object.fromEntries(
    Object.entries(CURRENCIES).map(([name, type]) => [name, currency(type)]));
  const enemiesOf = rows => unique(rows.flatMap(row => row.Monster.filter(Boolean)));
  const firstStage = stages[0], lastStage = stages.at(-1);

  // the gear the stages drop: a weapon, and an accessory on every gearEvery-th stage (the row Id % n = n - 1); each
  // piece once, with the stages it drops on and its chance per enemy
  function gear() {
    const { dropAccessoryEvery: gearEvery } = articleFacts("weapons");
    const equipment = load("EquipmentBaseData"), accessories = load("AccessoryBaseData");
    const weaponLooks = load("SkinWeaponData");
    const isAccessory = stage => stage.Id % gearEvery === gearEvery - 1;
    const pieceOf = stage => (isAccessory(stage) ? accessories : equipment)
      .find(row => row.Id === stage.EquipmentIndex);
    const dropping = stages.filter(stage => stage.EquipmentProb > 0 && pieceOf(stage));
    const pieces = groupBy(dropping, stage => `${isAccessory(stage)} ${stage.EquipmentIndex}`)
      .map(([, rows]) => ({ rows, piece: pieceOf(rows[0]), accessory: isAccessory(rows[0]) }));

    // a weapon's name is its look's (SkinWeaponData) and an accessory's its own, as their articles show them
    const nameCell = ({ piece, accessory }) => {
      const name = gameText(accessory ? piece.Name : weaponLooks.byId(piece.Id).Name);
      const pictureHtml = accessory ? crop(accessories, "Id", piece.Id, 22, name)
        : picture(artPath(equipment, "Id", piece.Id), "ic", name);
      return `${pictureHtml}<b>${escapeHtml(name)}</b>`;
    };
    const tier = ({ Grade, SubGrade }) => {
      const names = [text(`MAIN_GRADE_${Grade}`), subGrade(SubGrade)].filter(Boolean);
      return styled(`g${Grade} nw`, names.join(" "));
    };
    const stagesCell = ({ rows }) => {
      const first = number(rows[0].Id + 1), last = rows.at(-1).Id;
      if (rows.length === 1) return noWrap(first);
      return noWrap(`${first} – ${last >= lastStage.Id - gearEvery ? "the last" : number(last + 1)}`);
    };
    const gearTable = columnTable(pieces, [
      ["Gear", nameCell],
      ["Kind", ({ accessory }) => accessory ? "accessory" : "weapon"],
      ["Grade", ({ piece }) => tier(piece)],
      ["Stages", stagesCell],
      ["How many", "r", ({ rows }) => number(rows.length)],
      ["Chance per enemy", "r",
        ({ rows }) => noWrap(columnSpread(rows, "EquipmentProb", chance => percent(chance, 3)))],
    ]);
    return { gearEvery, gearTable };
  }

  // the stage gold bonus once stage n (as players count) is cleared: the row of the step it is in
  const goldRows = sortBy(load("StageGoldFactorBaseData"), "Stage");
  const goldFrom = facts.goldFactorFrom, goldStep = goldRows[1].Stage - goldRows[0].Stage;
  const factorAt = stage => goldRows.find(row => row.Stage === stage)?.GoldFactor;
  const factorAfter = stage => stage < goldFrom ? undefined : factorAt(Math.floor(stage / goldStep) * goldStep);

  // the bonus table: a row per hundred stages, a column per step
  function goldBonus() {
    const lastFactor = goldRows.at(-1);
    const hundreds = unique(goldRows.map(row => Math.floor(row.Stage / HUNDRED) * HUNDRED));
    const factorCell = stage => {
      const factor = factorAt(stage);
      return factor === undefined ? dash : `×${number(factor)}`;
    };
    const goldTable = columnTable(hundreds, [
      ["Stages", hundred => `<b>${number(hundred)}</b>`],
      ...indexes(HUNDRED / goldStep).map(index => index * goldStep)
        .map(tens => [`+${tens}`, "r", hundred => factorCell(hundred + tens)]),
    ]);
    return {
      goldFrom,
      firstFactor: factorAt(goldFrom),
      goldStep,
      lastFactor: lastFactor.GoldFactor,
      lastFactorStage: lastFactor.Stage,
      clearGoldText: text("STAGE_CLEAR_GOLD_REWARD").replace("{0}", "…"),
      goldTable,
    };
  }

  // souls: each area's, and where they start
  const souls = load("StageSoulInfoBaseData").filter(row => SOUL_TYPES.includes(row.SoulType));
  function soulDrops() {
    const areaIds = areas.map(([first]) => first.MainNumber);
    const dropped = sortBy(souls.filter(row => areaIds.includes(row.StageMainNumber)), "StageMainNumber");
    return {
      soulStage: load("ContentsOpenConditionData").find(row => row.Content === SOUL_CONTENT).NeedValue,
      soulArea: areaName(dropped[0].StageMainNumber),
      soulChance: columnSpread(dropped, "SoulProb", chance => percent(chance, 1)),
      soulSpread: percent((facts.soulSpread[1] - 1) * 100, 0),
      soulKeep: facts.soulKeep,
      soulRed: currency(RED_SOUL),
      soulBlue: currency(BLUE_SOUL),
      soulGreen: currency(GREEN_SOUL),
    };
  }

  // the idle reward: its limits, and the first stage that pays each currency
  function idle() {
    const constants = load("ConstantAchievementData");
    const constantValue = key => Number(constants.find(row => row.Key === key).Value);
    const firstPaying = column => stages.find(row => row[column] > 0).Id + 1;
    return {
      offlineMin: duration(facts.offlineMin, "min"),
      diceFrom: firstPaying("DiceAuto"),
      white: whiteSoul,
      whiteFrom: firstPaying("SoulAuto"),
      diamond,
      diamondFrom: firstPaying("DiamondAuto"),
      maxIdle: duration(constantValue("RewardOffline_MaxOfflineMinutes"), "min"),
      adBonus: percent(constantValue("RewardOffline_AdRewardBonusPercent"), 0),
      firstGoldIdle: currencyCount(gold, firstStage.GoldAuto),
      firstExpIdle: currencyCount(exp, firstStage.ExpAuto),
      lastGoldIdle: currencyCount(gold, lastStage.GoldAuto),
      lastExpIdle: currencyCount(exp, lastStage.ExpAuto),
    };
  }

  // every area: the ranges over its stages
  function areaTables() {
    const lines = htmls => htmls.filter(Boolean).map(noWrap).join("<br>");
    const chance = value => percent(value, 3);
    const amounts = (rows, icon, column) => `${currencyIcon(icon)} ${columnSpread(rows, column)}`;
    const amountsIfAny = (rows, icon, column) =>
      rows.some(row => row[column] > 0) ? amounts(rows, icon, column) : "";
    const strength = rows => `${noWrap(columnSpread(rows, "Hp"))}<br>`
      + dim(lines([`Dodge ${columnSpread(rows, "Miss")}`, `Accuracy ${columnSpread(rows, "Accuracy")}`]));
    const soulText = area => {
      const soul = souls.find(row => row.StageMainNumber === area);
      if (!(soul?.SoulAmount > 0)) return "";
      return `${percent(soul.SoulProb, 1)} ${currencyIcon(currency(soul.SoulType))} ${number(soul.SoulAmount)}`;
    };
    const goldFactors = rows => {
      const factors = rows.map(row => factorAfter(row.Id + 1)).filter(factor => factor !== undefined);
      return factors.length ? noWrap(spread(factors, factor => `×${number(factor)}`)) : dash;
    };
    return areaFolds([
      ["Enemies", rows => monsterCell(enemiesOf(rows), `${columnSpread(rows, "MonsterCount")} a wave`)],
      ["Enemy HP, Dodge, Accuracy", "r", strength],
      ["Each kill: gold, EXP, cubes, dice", "r", rows => lines([amounts(rows, gold, "Gold"), amounts(rows, exp, "Exp"),
        `${amounts(rows, cube, "Cube")} · ${amounts(rows, dice, "Dice")}`])],
      ["Chances: stones, gear; souls", "r", rows => lines([`stones ${columnSpread(rows, "StoneProb", chance)}`,
        `gear ${columnSpread(rows, "EquipmentProb", chance)}`, soulText(rows[0].MainNumber)])],
      ["Idle, a minute", "r", rows => lines([amounts(rows, gold, "GoldAuto"), amounts(rows, exp, "ExpAuto"),
        amounts(rows, cube, "CubeAuto"), `stones ${columnSpread(rows, "StoneAuto")}`,
        amountsIfAny(rows, dice, "DiceAuto"), amountsIfAny(rows, whiteSoul, "SoulAuto"),
        amountsIfAny(rows, diamond, "DiamondAuto")])],
      ["Gold bonus once cleared", "r", goldFactors],
    ]);
  }

  return {
    infobox: infobox(text("GAME_MODE_TITLE_STAGE"), mapPicture(firstStage, "banner")),
    stageCount: stages.length,
    areaCount: areas.length,
    areaSize: areas[0].length,
    firstArea: areaName(firstStage.MainNumber),
    lastArea: areaName(lastStage.MainNumber),
    waveSize: columnSpread(stages, "MonsterCount"),

    enemyKinds: enemiesOf(stages).length,
    ownNameAreas: number(areas.filter(([first]) => first.MainNumber < facts.ownNamesBelow).length),
    waves: facts.waves,
    formations: facts.formations,
    boxHp: facts.boxHp,
    boxKills: facts.boxKills,
    moves: facts.warp[0],
    moveWait: duration(facts.warp[1]),

    gold,
    exp,
    dice,
    cube,
    goldLow: facts.gold[0],
    goldHigh: facts.gold[1],
    diceChance: percent(facts.dice, 1),
    cubeChance: percent(facts.cube, 0),
    adCube: facts.adCube,
    adEvery: duration(facts.goldAd.every),
    adStays: duration(facts.goldAd.stays),
    adDaily: facts.goldAd.daily,
    adMinutes: number(Math.round(lastStage.ADsGold / lastStage.GoldAuto)),
    stoneLow: facts.stone[0],
    stoneHigh: facts.stone[1],
    stoneNames: facts.stones.map(type => currencyAmount(currency(type))).join(", "),
    weapon,
    accessory,
    adEquip: facts.adEquip,
    ...gear(),
    ...soulDrops(),
    firstGold: currencyCount(gold, firstStage.Gold),
    firstExp: currencyCount(exp, firstStage.Exp),
    lastGold: currencyCount(gold, lastStage.Gold),
    lastExp: currencyCount(exp, lastStage.Exp),
    lastStage: lastStage.Id + 1,

    ...goldBonus(),
    ...idle(),
    areaTables: areaTables(),
  };
}
