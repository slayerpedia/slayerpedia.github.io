// The Weapons' values (weapons.md writes the words); accessories.js is its twin. `facts` holds the constants no table
// has (facts/weapons.json). A weapon's name is its SkinWeaponData row's. Only the top weapon awakens: each awakening is
// a row that replaces its own values, and its later looks are SkinWeaponData rows that are no weapon of their own.
const DIAMOND = 1, TICKET = 152, CUBE = 6, LIGHT_SHARD = 34;  // CurrencyTypes (the ticket: weapon summons)
const REFINE_TYPE = 1;  // EquipmentRefineBaseData.EquipmentType of weapons
const IMMORTAL_GRADE = 6;
const ANCIENT_GRADE = 7;  // the grade the top weapon shows once awakened far enough
const GRADE_COLUMNS = ["Normal", "Advanced", "Rare", "Epic", "Legend", "Mythic"];  // the odds' columns, grades 0–5
const GROWTH_LEVELS = [0, 1, 10, 50, 100, 200, 300, 500, 700, 1000, 1100, 1300, 1500, 1700];  // levels the curve shows

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, padded, sum, largest, sortBy, number, percent, noWrap, dim, dash, table,
    columnTable, infobox, load, currency, currencyAmount, currencyIcon, grade, subGrade, looksByAwakening, picture,
    artPath, official, equipPosted, posted, articleFacts } = helpers;
  const weaponRows = load("EquipmentBaseData"), skins = load("SkinWeaponData");
  const weapons = sortBy(weaponRows, "Id"), topWeapon = weaponRows.byId(facts.top);
  const shard = currency(LIGHT_SHARD);

  // a weapon, or a look of the top one: its name, its picture, both in a line of text
  const weaponName = id => text(skins.byId(id).Name);
  const weaponPicture = (id, cls) => picture(artPath(weaponRows, "Id", id) || artPath(skins, "Id", id), cls,
    gameText(skins.byId(id).Name));
  const weaponWho = (id, cls = "ic") => `${weaponPicture(id, cls)}<b>${weaponName(id)}</b>`;

  // a weapon's grade as the game writes it, with its sub-grade ("Common Grade 4"); the top weapon has no sub-grade and
  // turns Ancient once awakened far enough
  const tier = (id, awakening = 0) => {
    const { Grade, SubGrade } = weaponRows.byId(id);
    const isAncient = id === facts.top && awakening >= facts.ancientFrom;
    return noWrap([grade(isAncient ? ANCIENT_GRADE : Grade), subGrade(SubGrade)].filter(Boolean).join(" "));
  };

  // the awakenings the game allows, and the max level without any and with all of them
  const awakeningCap = largest(load("ContentsOpenBaseData").map(row => row.EquipmentAwakenMaxLevel));
  const awakenings = sortBy(load("AwakeningWeaponBaseData"), "Id").filter(row => row.Id <= awakeningCap);
  const lastAwakening = awakenings.at(-1).Id;
  const looks = looksByAwakening(facts.looks, lastAwakening);
  const curve = sortBy(load("EquipmentInfoBaseData"), "Level");
  const curveEnd = curve.at(-1).Level;
  const { maxBase } = facts;
  const maxLevel = Math.min(maxBase + facts.maxPerAwaken * lastAwakening, curveEnd);

  // a value at a level, in % (BigInt: the product passes 2^53)
  const valueAt = (row, level) =>
    Number(BigInt(curve[level].Value) * BigInt(row.InitValue) / BigInt(facts.valueScale));
  const plus = value => noWrap(`+${number(value)} %`);

  // what each weapon gives, the cubes to level it, and how a value grows
  function whatItGives() {
    const cube = currency(CUBE);
    const cubesTo = (row, level) =>
      sum(curve.slice(0, level).map(step => Math.floor(step.Price * row.InitPrice / facts.priceScale)));
    const ownedBonus = value => {
      const atMax = value * (1 + facts.havePerLevel * maxLevel);
      return value ? noWrap(`${number(value)} / ${number(atMax)}`) : dash;
    };
    const giveTable = columnTable(weapons, [
      ["Weapon", row => weaponWho(row.Id, "sm")],
      ["Grade", row => tier(row.Id)],
      [`Equipped at Lv ${number(maxBase)}`, "r", row => plus(valueAt(row, maxBase))],
      [`Lv ${number(maxLevel)}`, "r", row => plus(valueAt(row, maxLevel))],
      [`Owned CRIT Dmg %<br>Lv 0 / ${number(maxLevel)}`, "r", row => ownedBonus(row.HavePower_CriticalValue)],
      [`Owned Gold %<br>Lv 0 / ${number(maxLevel)}`, "r", row => ownedBonus(row.HavePower_GoldAmountValue)],
      [`Cubes to Lv ${number(maxBase)}`, "r", row => noWrap(currencyIcon(cube) + number(cubesTo(row, maxBase)))],
      [`To Lv ${number(maxLevel)}`, "r", row => noWrap(currencyIcon(cube) + number(cubesTo(row, maxLevel)))],
    ]);
    const growthTable = columnTable(GROWTH_LEVELS.filter(level => level <= curveEnd), [
      ["Level", "r", level => number(level)],
      ["Value ×", "r", level => [`×${number(curve[level].Value / facts.valueScale)}`, "r hi"]],
    ]);
    return {
      cube,
      ownedShare: facts.havePower * 100,
      critGrade: tier(weapons.find(row => row.HavePower_CriticalValue > 0).Id),
      goldGrade: tier(weapons.find(row => row.HavePower_GoldAmountValue > 0).Id),
      perLevel: facts.havePerLevel * 100,
      maxBase,
      perAwakening: facts.maxPerAwaken,
      maxAll: maxLevel,
      awakenings: awakenings.length,
      giveTable,
      growthTable,
    };
  }

  // the summon: its buttons, the chance of each grade by summon level (the tables count levels from 0), the one-time
  // rewards, and the publisher's posted rates, which also split a grade's chance among its weapons
  function summons() {
    const { buttons, rewardLevels, rewardHalfCount, stackFrom, stackEvery } = facts.summon;
    const diamond = currency(DIAMOND), ticket = currency(TICKET);
    const summonButtons = buttons.map(([count, diamonds, tickets]) =>
      `${number(count)} for ${currencyAmount(diamond, diamonds)} or ${number(tickets)} ${escapeHtml(ticket.name)}`);
    const levels = sortBy(load("EquipmentGachaLevelBaseData"), "Level");
    const summonsToReach = level => sum(levels.filter(row => row.Level < level).map(row => row.NeedGachaCount));
    const oddsTable = columnTable(levels, [
      ["Level", "r", row => number(row.Level + 1)],
      ["Summons to reach", "r", row => number(summonsToReach(row.Level))],
      ...GRADE_COLUMNS.map((column, index) => [grade(index), "r", row => percent(row[column], 4)]),
    ]);
    const rewards = sortBy(load("EquipmentGachaRewardBaseData"), "Id").filter(row => row.Count > 0);
    const rewardTable = columnTable(rewards, [
      ["Summon level", "r", (row, index) => rewardLevels[index]],
      ["Reward", row => `${number(row.Count)} × ${weaponWho(row.EquipmentIndex)}`],
      ["Grade", row => tier(row.EquipmentIndex)],
    ]);

    const { page, differences, subGrades } = equipPosted(weapons, levels, GRADE_COLUMNS);
    const weakestOf = split =>
      weaponName(weapons.find(row => row.SubGrade === split.subGrade && row !== topWeapon).Id);
    const splitTable = table(subGrades.map(split => `${escapeHtml(split.name)}<br>${dim(weakestOf(split) + ", …")}`),
      [subGrades.map(split => [percent(split.share * 100, 2), "r hi"])]);
    const [likeliest] = subGrades;
    return {
      summonTitle: text("WEAPON_GACHA_TITLE"),
      summonButtons: summonButtons.join("; "),
      ticketIcon: currencyIcon(ticket),
      diamondName: escapeHtml(diamond.name),
      levelTitle: text("GACHA_LEVEL_TITLE_WEAPON"),
      oddsTable,
      postedRates: posted(page, differences),
      splitCount: subGrades.length,
      splitTable,
      firstLevel: levels[0].Level + 1,
      firstGrade: grade(0),
      firstSubGrade: escapeHtml(likeliest.name),
      firstWeapon: weakestOf(likeliest),
      firstChance: percent(levels[0][GRADE_COLUMNS[0]] * likeliest.share, 3),
      rewardTable,
      halfLevel: rewardLevels[6],
      halfCount: rewardHalfCount,
      stackLevel: stackFrom + 1,
      stackAt: summonsToReach(stackFrom),
      stackEvery,
    };
  }

  // each awakening's cost and values, after the weapon's own (awakening 0)
  function awakening() {
    const costOf = row => {
      const copies = row.AwakeningNeedCount ? `${number(row.AwakeningNeedCount)} × ${weaponWho(facts.material)}` : "";
      const shards = row.LightShardNeedCount ? currencyAmount(shard, row.LightShardNeedCount) : "";
      return noWrap([copies, shards].filter(Boolean).join(" + "));
    };
    const awakeningTable = columnTable([{ ...topWeapon, Id: 0 }, ...awakenings], [
      ["Awakening", "r", row => number(row.Id)],
      ["Cost", row => row.Id === 0 ? "" : costOf(row)],
      ["Value at Lv 0", "r", row => [plus(valueAt(row, 0)), "r hi"]],
      [`At Lv ${number(maxLevel)}`, "r", row => plus(valueAt(row, maxLevel))],
      ["Owned CRIT Dmg (Lv 0)", "r", row => plus(row.HavePower_CriticalValue)],
      ["Owned Gold (Lv 0)", "r", row => plus(row.HavePower_GoldAmountValue)],
    ]);
    return {
      skillName: text(load("SkillBaseData").byId(facts.awakenSkill).SkillName),
      shard,
      shardFrom: awakenings.find(row => row.LightShardNeedCount).Id,
      lookEvery: looks[1].from,
      awakeningTable,
    };
  }

  // refining a copy into Light Shards: how many it gives, and how often
  function refining() {
    const refine = load("EquipmentRefineBaseData").find(row => row.EquipmentType === REFINE_TYPE);
    const refineTable = columnTable(refine.Amount, [
      ["You get", amount => currencyAmount(shard, amount)],
      ["Chance", "r", (_, index) => percent(refine.Prob[index])],
    ]);
    const shardAverage = sum(refine.Amount.map((amount, index) => amount * refine.Prob[index] / 100));
    return {
      refineWeapon: weaponWho(refine.EquipmentIndex),
      refineTable,
      shardAverage: currencyAmount(shard, Math.round(shardAverage)),
      shardLimit: load("EquipmentRefineConfigData")[0].LightShardLimit,
      shardName: escapeHtml(shard.name),
      topClass: text(`SKIN_COSTUME_${padded(articleFacts("class").top, 4)}`),
      classTimes: facts.refineOpen.class,
      weaponTimes: facts.refineOpen.weapon,
      immortalGrade: grade(IMMORTAL_GRADE),
      spiritTimes: facts.refineOpen.spirit,
    };
  }

  // the top weapon's looks, by awakening
  const lookCell = ({ look, from, span }) =>
    [[weaponPicture(look, "md"), tier(facts.top, from), dim(`awakening ${span}`)].join("<br>"), "c"];

  return {
    infobox: infobox(text("EQUIPMENT_TYPE_002"), weaponPicture(facts.top, "lg")),
    starter: weaponName(0),
    combine: facts.combine,
    topName: weaponName(facts.top),
    ...whatItGives(),
    ...summons(),
    materialWeapon: weaponWho(facts.material),
    topWeapon: weaponWho(facts.top),
    fusionName: text("ALL_FUSION"),
    fusionTop: weaponWho(facts.fuseAllTop),
    chestLink: official("Random Reward Chest Rates").link("posted chest rates"),
    ...awakening(),
    ...refining(),
    ancientGrade: grade(ANCIENT_GRADE),
    ancientFrom: facts.ancientFrom,
    awakeningLooks: table(looks.map(() => ""), [looks.map(lookCell)]),
  };
}
