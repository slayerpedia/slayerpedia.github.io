// The Accessories' values (accessories.md writes the words); weapons.js is its twin. `facts` holds the constants no
// table has (facts/accessories.json). Only the top accessory awakens: each awakening is a row that replaces its own
// values, and its later looks are only pictures.
const DIAMOND = 1, TICKET = 153, CUBE = 6, LIGHT_SHARD = 34, BLACK_SHARD = 45;  // CurrencyTypes (the ticket: summons)
const ANCIENT_GRADE = 7;  // the grade whose glow the top accessory shows once awakened far enough
const GRADE_COLUMNS = ["Normal", "Advanced", "Rare", "Epic", "Legend", "Mythic"];  // the odds' columns, grades 0–5
const GROWTH_LEVELS = [0, 1, 10, 50, 100, 200, 300, 500, 700, 1000, 1300, 1700];  // levels the curve shows

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, padded, sum, largest, sortBy, number, percent, noWrap, dim, dash, table,
    columnTable, infobox, load, currency, currencyAmount, currencyIcon, grade, subGrade, looksByAwakening, picture,
    artPath, crop, official, equipPosted, posted } = helpers;
  const accessoryRows = load("AccessoryBaseData");
  const accessories = sortBy(accessoryRows, "Id"), topAccessory = accessoryRows.byId(facts.top);
  const shard = currency(LIGHT_SHARD);
  const manaChargeName = text("OPTION_TYPE_MP_CHARGE");
  const manaName = text("OPTION_TYPE_MP");
  const expName = text("OPTION_TYPE_EXP");

  // an accessory: its name, its picture, both in a line of text (the picture cropped to its drawn part)
  const accessoryName = id => text(accessoryRows.byId(id).Name);
  const accessoryPicture = (id, cls) =>
    picture(artPath(accessoryRows, "Id", id), cls, gameText(accessoryRows.byId(id).Name));
  const accessoryWho = id => crop(accessoryRows, "Id", id, 26, gameText(accessoryRows.byId(id).Name))
    + `<b>${accessoryName(id)}</b>`;

  // an accessory's grade as the game shows it, after its sub-grade ("Grade 4 Common"); the Immortal one has no
  // sub-grade
  const tier = id => {
    const { Grade, SubGrade } = accessoryRows.byId(id);
    return noWrap([subGrade(SubGrade), grade(Grade)].filter(Boolean).join(" "));
  };

  // the awakenings the game allows (all when no table caps them), and the max level without any and with all of them
  const awakeningRows = sortBy(load("AwakeningAccessoryBaseData"), "Id");
  const awakeningCap = largest(load("ContentsOpenBaseData").map(row => row.EquipmentAwakenMaxLevel));
  const lastAwakening = Math.min(awakeningRows.length, awakeningCap || awakeningRows.length);
  const awakenings = awakeningRows.filter(row => row.Id <= lastAwakening);
  const looks = looksByAwakening(facts.looks, lastAwakening);
  const curve = sortBy(load("EquipmentInfoBaseData"), "Level");
  const curveEnd = curve.at(-1).Level;
  const { maxBase } = facts;
  const maxLevel = Math.min(maxBase + facts.maxPerAwaken * lastAwakening, curveEnd);

  // a value at a level, in %
  const valueAt = (row, level) => Math.floor(curve[level].Value * row.InitValue / facts.valueScale);
  const plus = value => noWrap(`+${number(value)} %`);

  // what each accessory gives, the cubes to level it, and how a value grows
  function whatItGives() {
    const cube = currency(CUBE);
    const cubesTo = (row, level) =>
      sum(curve.slice(0, level).map(step => Math.floor(step.Price * row.InitPrice / facts.priceScale)));
    const manaBonus = value => value ? `+${number(value)} %` : dash;
    const expBonus = value => {
      const atMax = (1 + facts.expPerLevel * maxLevel) * value;
      return value ? noWrap(`+${number(value)} % → +${number(atMax)} %`) : dash;
    };
    const giveTable = columnTable(accessories, [
      ["Accessory", row => `${accessoryPicture(row.Id, "sm")}<b>${accessoryName(row.Id)}</b>`],
      ["Grade", row => tier(row.Id)],
      [`Equipped at Lv ${number(maxBase)}`, "r", row => plus(valueAt(row, maxBase))],
      [`Lv ${number(maxLevel)}`, "r", row => plus(valueAt(row, maxLevel))],
      [manaChargeName, "r", row => manaBonus(row.HavePower_MpCharge)],
      [manaName, "r", row => manaBonus(row.HavePower_MpAmount)],
      [`${expName} (Lv 0 → ${number(maxLevel)})`, "r", row => expBonus(row.HavePower_Exp)],
      [`Cubes to Lv ${number(maxBase)}`, "r", row => noWrap(currencyIcon(cube) + number(cubesTo(row, maxBase)))],
      [`To Lv ${number(maxLevel)}`, "r", row => noWrap(currencyIcon(cube) + number(cubesTo(row, maxLevel)))],
    ]);
    const growthTable = columnTable(GROWTH_LEVELS.filter(level => level <= curveEnd), [
      ["Level", "r", level => number(level)],
      ["Value ×", "r", level => [`×${number(curve[level].Value / facts.valueScale)}`, "r hi"]],
    ]);
    const firstOwnedBonus = accessories.find(row => row.HavePower_MpCharge || row.HavePower_MpAmount
      || row.HavePower_Exp);
    return {
      cube,
      hpName: text("STAT_TITLE_HP"),
      ownedShare: facts.havePower * 100,
      manaGrade: grade(firstOwnedBonus.Grade),
      manaChargeName,
      manaName,
      expGrade: grade(accessories.find(row => row.HavePower_Exp).Grade),
      expName,
      expPerLevel: facts.expPerLevel * 100,
      maxBase,
      perAwakening: facts.maxPerAwaken,
      maxAll: maxLevel,
      awakenings: lastAwakening,
      giveTable,
      growthTable,
    };
  }

  // the summon: its buttons, the chance of each grade by summon level (the tables count levels from 0), the one-time
  // rewards, and the publisher's posted rates, which also split a grade's chance among its accessories
  function summons() {
    const { counts, diamonds, tickets } = facts.summon;
    const diamond = currency(DIAMOND), ticket = currency(TICKET);
    const summonOptions = counts.map((count, index) => `${number(count)} for `
      + `${currencyAmount(diamond, diamonds[index])} or ${number(tickets[index])} ${currencyAmount(ticket)}`);
    const levels = sortBy(load("EquipmentGachaLevelBaseData"), "Level");
    const lastLevel = levels.at(-1).Level;
    const summonsToReach = level => sum(levels.filter(row => row.Level < level).map(row => row.NeedGachaCount));
    const oddsTable = columnTable(levels, [
      ["Level", "r", row => number(row.Level + 1)],
      ["Summons to reach", "r", row => number(summonsToReach(row.Level))],
      ...GRADE_COLUMNS.map((column, index) => [grade(index), "r", row => percent(row[column], 4)]),
      ["Summons to next", "r", row => row.Level === lastLevel ? "top level" : number(row.NeedGachaCount)],
    ]);
    const rewards = sortBy(load("EquipmentGachaRewardBaseData"), "Id").filter(row => row.Count > 0);
    const rewardTable = columnTable(rewards, [
      ["Level", "r", (row, index) => facts.rewardLevels[index]],
      ["Reward", row => `${number(row.Count)} × ${accessoryWho(row.EquipmentIndex)}`],
      ["Grade", row => tier(row.EquipmentIndex)],
    ]);

    const { page, differences, subGrades } = equipPosted(accessories, levels, GRADE_COLUMNS);
    const weakestOf = split =>
      accessoryName(accessories.find(row => row.SubGrade === split.subGrade && row !== topAccessory).Id);
    const splitTable = table(subGrades.map(split => `${escapeHtml(split.name)}<br>${dim(weakestOf(split) + ", …")}`),
      [subGrades.map(split => [percent(split.share * 100, 2), "r hi"])]);
    return {
      summonTitle: text("ACCESSORY_GACHA_TITLE"),
      summonOptions: summonOptions.join("; "),
      levelTitle: text("GACHA_LEVEL_TITLE_ACCESSORY"),
      oddsTable,
      postedRates: posted(page, differences),
      splitCount: subGrades.length,
      splitTable,
      rewardTable,
      stackLevel: facts.stackFrom + 1,
      stackAt: summonsToReach(facts.stackFrom),
      stackEvery: facts.stackEvery,
    };
  }

  // each awakening's cost and values, after the accessory's own (awakening 0)
  function awakening() {
    const costOf = row => {
      const copies = row.AwakeningNeedCount
        ? noWrap(`${number(row.AwakeningNeedCount)} × ${accessoryWho(facts.material)}`) : "";
      const shards = row.LightShardNeedCount ? noWrap(currencyAmount(shard, row.LightShardNeedCount)) : "";
      return [copies, shards].filter(Boolean).join(" + ");
    };
    const awakeningTable = columnTable([{ ...topAccessory, Id: 0 }, ...awakenings], [
      ["Awakening", "r", row => number(row.Id)],
      ["Cost", row => row.Id === 0 ? "" : costOf(row)],
      ["Value at Lv 0", "r", row => [plus(row.InitValue), "r hi"]],
      [`At Lv ${number(maxLevel)}`, "r", row => plus(valueAt(row, maxLevel))],
      [`${manaChargeName} / ${manaName}`, "r",
        row => noWrap(`+${number(row.HavePower_MpCharge)} % / +${number(row.HavePower_MpAmount)} %`)],
      [`${expName} at Lv 0`, "r", row => plus(row.HavePower_Exp)],
    ]);
    return {
      skillName: text(load("SkillBaseData").byId(facts.skill).SkillName),
      materialWho: accessoryWho(facts.material),
      shard,
      lookEvery: looks[1].from,
      awakeningTable,
    };
  }

  // refining a copy into Light Shards (how many it gives, and how often), and the Black Shards awakening gives back
  function shards() {
    const refine = load("EquipmentRefineBaseData").find(row => row.EquipmentType === facts.refineType);
    const refineTable = columnTable(refine.Amount, [
      ["Gives", amount => currencyAmount(shard, amount)],
      ["Chance", "r", (_, index) => percent(refine.Prob[index])],
    ]);
    const shardAverage = sum(refine.Amount.map((amount, index) => amount * refine.Prob[index] / 100));
    const blackShard = currency(BLACK_SHARD);
    return {
      shardName: escapeHtml(shard.name),
      refineText: text("EQUIPMENT_REFINE_DESC_1"),
      refineWho: accessoryWho(refine.EquipmentIndex),
      refineTable,
      shardAverage: Math.round(shardAverage),
      shardLimit: load("EquipmentRefineConfigData")[0].LightShardLimit,
      classTimes: facts.refineOpen.class,
      equipTimes: facts.refineOpen.equip,
      spiritTimes: facts.refineOpen.spirit,
      blackName: escapeHtml(blackShard.name),
      black: blackShard,
      blackStep: facts.shardStepBlack,
    };
  }

  // the top accessory's looks: pictures in its own picture's folder, numbered as the game numbers them
  const lookPath = look => artPath(accessoryRows, "Id", facts.top).replace(/\d{3}(?=\.[a-z]+$)/, padded(look, 3));
  const lookCell = ({ look, from, span }) => {
    const lines = [picture(lookPath(look), "md", gameText(topAccessory.Name)), dim(`awakening ${span}`)];
    if (from >= facts.ancientFrom) lines.push(`${grade(ANCIENT_GRADE)} glow`);
    return [lines.join("<br>"), "c"];
  };

  return {
    infobox: infobox(text("GOODS_NAME_ACCESSORY"), accessoryPicture(facts.top, "lg")),
    combine: facts.combine,
    stageEvery: facts.stageEvery,
    topName: accessoryName(facts.top),
    materialName: accessoryName(facts.material),
    ...whatItGives(),
    ...summons(),
    materialGrade: tier(facts.material),
    fusionName: text("ALL_FUSION"),
    fusionTop: accessoryWho(facts.batchMax),
    chestLink: official("Random Reward Chest Rates").link("posted chest rates"),
    ...awakening(),
    ...shards(),
    awakeningLooks: table(looks.map(() => ""), [looks.map(lookCell)]),
  };
}
