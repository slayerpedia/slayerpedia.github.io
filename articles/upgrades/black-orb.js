// The Black Orb article's values (black-orb.md writes the words): the Black Orb's equipment (bracelet, earrings, ring,
// pendant: one per attribute), its options, the Bonus Effect, Resonance, the Black Orb's level, Black Mana, summoning
// and awakening. `facts` holds the constants no table has (facts/black-orb.json).
const ALL_ATTRIBUTES = 100;  // BlackOrbOptionData.OptionType and BlackOrbHaveValueData.BuffType of "every attribute"
// DmgType → the name of its ATTRIBUE_DMG_AMPLIFY text
const AMPLIFY_KEYS = { 1: "FIRE", 2: "WATER", 3: "WIND", 4: "EARTH", [ALL_ATTRIBUTES]: "ALL" };
const BOSS_DAMAGE = 1, NORMAL_DAMAGE = 2;  // BlackOrbGachaData.BuffType, with the game's text of each
const DAMAGE_TEXTS = { [BOSS_DAMAGE]: "BLACKORB_LEVEL_EFFECT_BossMonsterDamage",
  [NORMAL_DAMAGE]: "BLACKORB_LEVEL_EFFECT_NormalMonsterDamage" };
const HP_OPTION = 3, HEAL_OPTION = 4;  // BlackOrbGachaData.OptionType, with the game's text of each
const OPTION_TEXTS = { [HP_OPTION]: "OPTION_TYPE_HP_MUL", [HEAL_OPTION]: "OPTION_TYPE_HEAL_MUL" };
const RESONANCE_COLUMNS = 4, MANA_COLUMNS = 3;  // these tables put this many entries side by side on a line
const RESONANCE_MARKS = [100, 150, 200, 250, 300];  // the totals the Resonance table shows (and the top one)

export default function (helpers, facts) {
  const { text, unique, sortBy, indexes, sum, extent, gameText, oneLine, escapeHtml, number, percent, duration, fill,
    noWrap, dim, dash, largest, table, columnTable, infobox, load, currency, currencyAmount, picture, artPath, grade,
    element, link, gradeColoured, list } = helpers;
  const [config] = load("BlackOrbConfigData");
  const base = load("BlackOrbBaseData"), gacha = load("BlackOrbGachaData");
  const mana = currency(facts.blackMana);
  const manaAmount = amount => noWrap(`${picture(mana.icon)}${number(amount)}`);
  const minutes = value => duration(value, "min");
  const fillKey = (key, args) => fill(gameText(key), args);
  const withPercent = (key, value) => fill(`${gameText(key)} +{0}%`, [value]);
  const amplify = (type, value) => fillKey(`ATTRIBUE_DMG_AMPLIFY_${AMPLIFY_KEYS[type]}`, [value]);
  // a long table with its entries (each a list of cells) side by side, count on a line
  const sideBySide = (heads, entries, count) => table(indexes(count).flatMap(() => heads),
    indexes(Math.ceil(entries.length / count)).map(line => entries.slice(line * count, (line + 1) * count).flat()));

  // the four kinds (EquipmentType 1–4), named as the game's own odds text names them; each has one attribute
  const kindNames = String(gameText("BLACKORB_PROB_EQUIPMENT")).split("/").map(part => part.split(":")[0].trim());
  const kinds = sortBy(unique(base.map(row => row.EquipmentType)), kind => kind);
  const kindElement = kind => base.find(row => row.EquipmentType === kind).DmgType;
  const kindName = kind => escapeHtml(kindNames[kind - 1]);
  const kindCell = kind => `<b>${kindName(kind)}</b> ${element(kindElement(kind))}`;
  const grades = sortBy(unique(base.map(row => row.Grade)), value => value);
  const topGrade = grades.at(-1);
  const orbPicture = row => picture(artPath(base, "Id", row.Id), "sm", gameText(row.NameKey));

  // the Black Orb's levels: the game refuses a level-up above the level of the row (row count − 3), so the last
  // level reached is one above
  const maxLevel = gacha.byId(gacha.length - facts.levelUpLastRowFromEnd).GachaLevel + 1;
  const levels = sortBy(gacha, "GachaLevel").filter(row => row.GachaLevel <= maxLevel);
  const oddsLength = largest(gacha.map(row => row.Prob.length));
  const summonGrades = indexes(oddsLength).filter(index => gacha.some(row => row.Prob[index] > 0));

  // options and grades: the option lines of each grade, what breaking a piece gives back
  function optionsAndGrades() {
    const gradeRows = load("BlackOrbGradeData"), options = load("BlackOrbOptionData");
    const isSummoned = row => summonGrades.includes(row.Grade);
    const gradeTable = columnTable(sortBy(gradeRows.filter(row => grades.includes(row.Grade)), "Grade"), [
      ["Grade", row => grade(row.Grade)],
      ["Option lines", "r", row => isSummoned(row) ? number(row.OptionSlotCount) : "–"],
      ["Breaks into", "r", row =>
        row.GradeFactor && isSummoned(row) ? `${number(facts.refundPct * row.GradeFactor)} %` : "–"],
      ["Comes from", row => isSummoned(row) ? "summon" : `awakening a ${grade(row.Grade - 1)} piece (keeps its lines)`],
    ]);

    // one odds table for every attribute (the article shows one)
    const { Value: values, Prob: chances } = options[0];
    const oddsOf = row => JSON.stringify([row.Value, row.Prob]);
    if (options.some(row => oddsOf(row) !== oddsOf(options[0]))) {
      throw new Error("the option lines' odds differ by attribute: the article shows one table");
    }
    const lineGrade = value => Math.max(0, value - facts.optionGradeBase);
    const valueTable = columnTable(values, [
      ["Value", "r", value => gradeColoured(lineGrade(value), `+${number(value)} %`)],
      ["Line grade", value => grade(lineGrade(value))],
      ["Chance", "r", (_, index) => percent(chances[index])],
    ]);
    return {
      maxLines: largest(gradeRows.map(row => row.OptionSlotCount)),
      gradeTable,
      optionName: text("BLACKORB_LIST_OPTION"),
      optionList: list(sortBy(options, "OptionType").map(row => amplify(row.OptionType, values))),
      optionInfo: text("BLACKORB_LIST_OPTION_PROB_INFO"),
      ownBonus: facts.ownBonus,
      valueTable,
    };
  }

  // the Bonus Effect: what the number of matching lines gives, by kind
  function bonusEffect() {
    const bonusCell = (row, kind) => {
      if (!row.Value) return dash;
      return amplify(row.BuffType === ALL_ATTRIBUTES ? ALL_ATTRIBUTES : kindElement(kind), row.Value);
    };
    const haveTable = columnTable(sortBy(load("BlackOrbHaveValueData"), "Id"), [
      ["Matching lines", "r", row => number(row.Id)],
      ...kinds.map(kind => [kindCell(kind), row => bonusCell(row, kind)]),
    ]);
    return {
      haveName: text("BLACKORB_HAVE_VALUE"),
      haveTip: text("BLACKORB_HAVE_VALUE_TIP"),
      haveLevel: config.HaveValueOpenLevel,
      haveTable,
    };
  }

  // Resonance: the bonus every step of the total level gives, summed at some totals, and every step
  function resonance() {
    const steps = sortBy(load("BlackOrbResonateData"), "TotalLevel");
    const firstStep = steps[0].TotalLevel, lastStep = steps.at(-1).TotalLevel;
    const maxTotal = maxLevel * kinds.length;
    const marks = sortBy(unique([...RESONANCE_MARKS, maxTotal, lastStep]), mark => mark)
      .filter(mark => mark >= firstStep);
    const upTo = column => mark =>
      `+${number(sum(steps.filter(row => row.TotalLevel <= mark).map(row => row[column])))} %`;
    const resonanceTable = columnTable(marks, [
      ["Total level", "r", mark => number(mark) + (mark > maxTotal ? " *" : "")],
      ["Black Orb ATK", "r", upTo("AtkAdd")],
      ["Black Orb HP", "r", upTo("HpAdd")],
      ["All attributes Dmg", "r", upTo("AllDamageAdd")],
    ]);
    const stepText = row => [
      row.AtkAdd ? withPercent("BLACKORB_RESONATE_ATK", row.AtkAdd) : "",
      row.HpAdd ? withPercent("BLACKORB_RESONATE_HP", row.HpAdd) : "",
      row.AllDamageAdd ? amplify(ALL_ATTRIBUTES, row.AllDamageAdd) : "",
    ].filter(Boolean).join(", ");
    return {
      resonanceName: text("BLACKORB_RESONATE"),
      resonateLevel: config.ResonateOpenLevel,
      kindCount: kinds.length,
      resonateFirst: firstStep,
      resonanceTable,
      maxTotal,
      stepTable: sideBySide([["Total", "r"], "Bonus"],
        steps.map(row => [[number(row.TotalLevel), "r dim"], stepText(row)]), RESONANCE_COLUMNS),
    };
  }

  // the Black Orb's level: what each one costs and gives, its summon odds, and what it opens
  function orbLevel() {
    const isTop = row => row.GachaLevel >= maxLevel;
    const bonusText = row => [
      row.BuffType ? fillKey(DAMAGE_TEXTS[row.BuffType], [row.BuffValue]) : "",
      OPTION_TEXTS[row.OptionType] ? withPercent(OPTION_TEXTS[row.OptionType], row.OptionValue) : "",
    ].filter(Boolean).join(", ");
    const levelTable = columnTable(levels, [
      ["Level", "r", row => number(row.GachaLevel)],
      ["Summon price", "r", row => manaAmount(row.GachaCost)],
      ["Spent to level up", "r", row => isTop(row) ? "–" : noWrap(number(row.NeedGachaCount))],
      ["Wait", "r", row => isTop(row) ? "–" : minutes(row.LevelUpWaitMinute)],
      ["Bonus", row => bonusText(row) ? noWrap(bonusText(row)) : dash],
    ]);
    const damageTotal = type => sum(levels.filter(row => row.BuffType === type).map(row => row.BuffValue));
    const optionTotal = type => sum(levels.filter(row => row.OptionType === type).map(row => row.OptionValue));
    const [waitFirst, waitLast] = extent(levels.filter(row => !isTop(row)).map(row => row.LevelUpWaitMinute));

    // the odds: the second half of the levels beside the first
    const oddsHeads = [["Level", "r"], ...summonGrades.map(index => [grade(index), "r"])];
    const oddsCells = levels.map(row =>
      [number(row.GachaLevel), ...summonGrades.map(index => row.Prob[index] ? percent(row.Prob[index]) : "–")]);
    const emptyCells = oddsHeads.map(() => "");
    const half = Math.ceil(levels.length / 2);
    const oddsTable = table([...oddsHeads, ...oddsHeads],
      indexes(half).map(index => [...oddsCells[index], ...(oddsCells[index + half] ?? emptyCells)]));

    const unlocks = [
      [config.ResonateOpenLevel, link("#resonance", text("BLACKORB_RESONATE"))],
      [config.AwakenOpenLevel, link("#awakening", text("BLACKORB_AWAKEN"))],
      [config.DmgTypeFilterOpenLevel, `${text("BLACKORB_ATTRIBUE")} filter for summons`],
      [config.HaveValueOpenLevel, link("#bonus-effect", text("BLACKORB_HAVE_VALUE"))],
      [config.InheritOpenLevel, link("#inherit", text("BLACKORB_INHERIT"))],
      [facts.bigSummonLevel, fillKey("BLACKORB_SUMMON", [facts.summonCounts.at(-1)])],
    ];
    const unlockTable = columnTable(sortBy(unlocks, ([level]) => level), [
      ["Level", "r", ([level]) => number(level)],
      ["Opens", ([, html]) => html],
    ]);
    return {
      maxLevel,
      firstLevel: levels[0].GachaLevel,
      topBoss: fillKey(DAMAGE_TEXTS[BOSS_DAMAGE], [damageTotal(BOSS_DAMAGE)]),
      topNormal: fillKey(DAMAGE_TEXTS[NORMAL_DAMAGE], [damageTotal(NORMAL_DAMAGE)]),
      topHp: withPercent(OPTION_TEXTS[HP_OPTION], optionTotal(HP_OPTION)),
      topHeal: withPercent(OPTION_TEXTS[HEAL_OPTION], optionTotal(HEAL_OPTION)),
      unlockTable,
      levelUpName: text("BLACKORB_LEVELUP"),
      waitFirst: minutes(waitFirst),
      waitLast: minutes(waitLast),
      reduceCost: number(config.Cost),
      reduceTime: duration(config.TimeReduceValue),
      adCount: config.AD_DailyCount,
      adSkip: fillKey("BLACKORB_TIME_SKIP_MINUTE", [config.AD_TimeReduceValue]),
      levelTable,
      oddsTable,
    };
  }

  // Black Mana, by best stage, and summoning
  function manaAndSummoning() {
    const manaRows = sortBy(load("BlackOrbStageBlackManaInfoData"), "Level");
    const sizes = facts.summonCounts;
    return {
      mana,
      manaName: escapeHtml(mana.name),
      manaInfo: escapeHtml(oneLine("BLACKORB_GET_BLACK_MANA_INFO_DESCRIPTION")),
      firstStage: Math.min(...manaRows.map(row => row.StageNumber)),
      manaTable: sideBySide([["Best stage", "r"], ["Per claim", "r"], ["Most held", "r"]], manaRows.map(row =>
        [number(row.StageNumber), manaAmount(row.SoulAmount), noWrap(number(row.MaximumCount))]), MANA_COLUMNS),
      dailyFree: facts.dailyFree,
      dailyAd: facts.dailyAd,
      feather: currency(facts.feather),
      summonSizes: sizes.map(size => `×${number(size)}`).join(", "),
      bigSummon: sizes.at(-1),
      bigSummonLevel: facts.bigSummonLevel,
      summonInfo: text("BLACKORB_PROB_EQUIPMENT"),
      filterInfo: text("BLACKORB_FILTER_DES"),
      attributeFilterLevel: config.DmgTypeFilterOpenLevel,
      inheritName: text("BLACKORB_INHERIT"),
      inheritTip: text("BLACKORB_INHERIT_TIP"),
      inheritLevel: config.InheritOpenLevel,
    };
  }

  // awakening: each step's cost and what it adds, and the Orb of Hope accessory, whose awakenings give the fragments
  function awakening() {
    const steps = sortBy(load("BlackOrbAwakenData"), "Id");
    const fragment = currency(steps[0].CurrencyType[0]);
    const costOf = row => row.CurrencyAmount[0];
    const lineBonus = row => {
      if (row.Grade > steps[0].Grade) return "every line +1";
      return row.Awaken ? "one random line +1" : "–";
    };
    const awakenTable = columnTable(steps, [
      ["Step", row => grade(row.Grade) + (row.Awaken ? ` ${dim(`awakening ${number(row.Awaken)}`)}` : "")],
      ["Cost", "r", row => costOf(row) ? currencyAmount(fragment, costOf(row)) : "–"],
      ["Main value", "r", row => [`+${number(row.DamageAdd)} %`, "r hi"]],
      ["Option lines", lineBonus],
    ]);
    const hopeFragments = load("AwakeningAccessoryBaseData")
      .map(row => row.AwakeningNeedCount || facts.fragmentsNoCopies);
    return {
      awakenName: text("BLACKORB_AWAKEN"),
      awakenNeed: text("BLACKORB_AWAKEN_ERROR_NEED_MYTHIC"),
      awakenLevel: config.AwakenOpenLevel,
      fragment,
      awakenTable,
      awakenTotal: currencyAmount(fragment, sum(steps.map(costOf))),
      baseGrade: grade(steps[0].Grade),
      fragmentName: escapeHtml(fragment.name),
      fragmentInfo: escapeHtml(oneLine("GOODS_NAME_BLACKSHARD_DESC")),
      noCopies: facts.fragmentsNoCopies,
      hopeTotal: sum(hopeFragments),
      hopeCount: hopeFragments.length,
      rewardCount: config.AwakenRewardBlackShardCount,
    };
  }

  // looks: each kind's piece of each grade
  function looks() {
    const lookCell = (kind, value) => {
      const row = base.find(orb => orb.EquipmentType === kind && orb.Grade === value);
      return `${orbPicture(row)}<br><small class="g${value}">${text(row.NameKey)}</small>`;
    };
    const lookTable = columnTable(kinds, [
      ["", kindCell],
      ...grades.map(value => [grade(value), "c", kind => lookCell(kind, value)]),
    ]);
    return { lookTable };
  }

  const accessories = load("AccessoryBaseData");
  const hope = accessories.byId(facts.orbOfHope);  // the accessory the system opens with
  const topPieces = sortBy(base.filter(row => row.Grade === topGrade), "EquipmentType");
  const diamond = currency(config.Currency);
  return {
    infobox: infobox(text("BLACKORB_KEY"), topPieces.map(orbPicture).join(" ")),
    name: text("BLACKORB_KEY"),
    hopePicture: picture(artPath(accessories, "Id", hope.Id), "ic", gameText(hope.Name)),
    hopeName: text(hope.Name),
    kindList: kinds.map(kind => `${kindName(kind)} (${element(kindElement(kind))})`).join(", "),
    topGrade: grade(topGrade),
    upperGrade: grade(topGrade - 1),
    diamond,
    resetPrice: currencyAmount(diamond, config.AwakenResetCurrencyAmount),
    ...optionsAndGrades(),
    ...bonusEffect(),
    ...resonance(),
    ...orbLevel(),
    ...manaAndSummoning(),
    ...awakening(),
    ...looks(),
  };
}
