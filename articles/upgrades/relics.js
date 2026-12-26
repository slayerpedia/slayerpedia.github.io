// The Relics' values (relics.md writes the words). `facts` holds the constants no table has (facts/relics.json). A
// relic's `value` holds its rate for each band of levels. "Mastery" in the tables is the Inheritor level, "Artifact" a
// relic, "Good" and "Bad" the Memories of Glory and Despair.
const DIAMONDS = 1, TICKET = 156;  // CurrencyTypes (the ticket: relic summons)
const MIDDLE_LEVEL = 50;  // the level the "what relics give" table shows between the first and the max
const CHANCE_LEVELS = [0, 1, 10, 20, 30, 40, 50];  // the levels the enhancing chance table shows, before the floor's
const QUEST_RELICS = 1, QUEST_TOTAL = 2;  // ArtifactMasteryData.QuestType: named relics, all together, else each one
const QUEST_TEXT = "ARTIFACT_AWAKEN_MASTERY_CONDITION";  // the start of the conditions' text keys

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, padded, sum, largest, indexes, unique, sortBy, number, percent, duration, fill,
    dash, table, columnTable, infobox, picture, artPath, load, currency, currencyAmount, official, posted } = helpers;
  const relicRows = load("ArtifactBaseData"), [config] = load("ArtifactConfigData");
  const relics = sortBy(sortBy(relicRows, "Id"), "Order");
  const inheritorLevels = sortBy(load("ArtifactMasteryData"), "Level");
  const diamonds = currency(DIAMONDS);
  const { band, enhance } = facts;

  // a relic: its name, its picture, both in a line of text
  const nameOf = relic => text(relic.Name);
  const relicPicture = (relic, cls) => picture(artPath(relicRows, "Id", relic.Id), cls, gameText(relic.Name));
  const whoOf = relic => `${relicPicture(relic, "ic")}<b>${nameOf(relic)}</b>`;

  // what they give: a relic's effect at a level is the level × the rate of its band, and the best awakening is every
  // slot a Glory
  function whatTheyGive() {
    const effectAt = (relic, level) => relic.value[Math.floor(level / band)] * level;
    const slotsMax = largest(inheritorLevels.map(row => row.SlotCount));
    const bestBonus = relic => Math.max(0, relic.GoodFactor * slotsMax);
    const effectText = relic => escapeHtml(gameText(relic.Des).replace(/\s*\+\s*$/, ""));
    const plus = (relic, value) => `+${number(value)}${facts.flat.includes(relic.Id) ? "" : " %"}`;
    const giveTable = columnTable(relics, [
      ["Relic", whoOf],
      ["Effect", effectText],
      ["Max level", "r", relic => number(relic.MaxLevel)],
      [`Rate per level, by ${number(band)} levels`, relic => fill("{0}", [relic.value])],
      [`Lv ${number(MIDDLE_LEVEL)}`, "r",
        relic => plus(relic, effectAt(relic, Math.min(MIDDLE_LEVEL, relic.MaxLevel)))],
      ["At max", "r", relic => [plus(relic, effectAt(relic, relic.MaxLevel)), "r hi"]],
      ["Max, best awakening", "r",
        relic => plus(relic, effectAt(relic, relic.MaxLevel) * (1 + bestBonus(relic) / 100))],
    ]);

    const [example] = relics, { GoodFactor, BadFactor } = example;
    const sameFactors = relics.every(relic => relic.GoodFactor === GoodFactor && relic.BadFactor === BadFactor);
    const factorText = sameFactors
      ? `each Memory of Glory adds ${number(GoodFactor)} % of the effect and each Memory of Despair takes `
        + `${number(-BadFactor)} % off`
      : "the Glory and Despair rates differ by relic";
    const levelAfter = 2 * band;
    return {
      bestBonus: bestBonus(example),
      band,
      exampleName: nameOf(example),
      valueBefore: effectAt(example, levelAfter - 1),
      levelBefore: levelAfter - 1,
      valueAfter: effectAt(example, levelAfter),
      levelAfter,
      giveTable,
      factorText,
      slotsMax,
      glory: GoodFactor,
      despair: -BadFactor,
    };
  }

  // enhancing: the chance of a success by level, and the copies it takes on average (1 / chance for each level)
  function enhancing() {
    const chanceAt = level => {
      if (level <= 0) return enhance.start;
      if (level >= enhance.floorFrom) return enhance.floor;
      return enhance.start - enhance.first - enhance.step * (level - 1);
    };
    const chanceLevels = [...CHANCE_LEVELS, enhance.floorFrom - 1, enhance.floorFrom];
    const chanceHead = level => [`Lv ${number(level)}${level === enhance.floorFrom ? "+" : ""}`, "r"];
    const copiesTo = maxLevel => sum(indexes(maxLevel).map(level => 100 / chanceAt(level) * enhance.copies));
    const maxLevels = sortBy(unique(relics.map(relic => relic.MaxLevel)), Number);
    return {
      copies: enhance.copies,
      chanceTable: table(chanceLevels.map(chanceHead), [chanceLevels.map(level => percent(chanceAt(level), 1))]),
      firstDrop: enhance.first,
      stepDrop: enhance.step,
      floorChance: percent(enhance.floor, 1),
      floorFrom: enhance.floorFrom,
      copiesTable: columnTable(maxLevels, [
        ["Max level", "r", maxLevel => number(maxLevel)],
        ["Copies to max, on average", "r", maxLevel => [number(Math.round(copiesTo(maxLevel))), "r hi"]],
      ]),
      allCopies: Math.round(sum(relics.map(relic => copiesTo(relic.MaxLevel)))),
      relicCount: relics.length,
      refund: currencyAmount(diamonds, facts.refund),
    };
  }

  // the summon, and the publisher's posted chances against an even split of the game's relics
  function summons() {
    const { summon } = facts;
    const evenChance = 100 / relics.length;
    const page = official("Skill Card and Relic Rates");
    const postedRelics = page.rows.filter(([title]) => title === "Relic Summon Rates")
      .map(([, , name, chance]) => ({ name, chance, line: `${escapeHtml(name)}: posted ${escapeHtml(chance)}` }));
    const unknown = postedRelics.filter(row => !relics.some(relic => gameText(relic.Name) === row.name));
    const missing = relics.filter(relic => !postedRelics.some(row => row.name === gameText(relic.Name)));
    const uneven = postedRelics.filter(row => !page.same(row.chance, evenChance));
    const differences = [
      ...unknown.map(row => `${row.line}, not one of the game's relics`),
      ...missing.map(relic => `${whoOf(relic)}: not posted`),
      ...uneven.map(row => row.line),
    ];
    return {
      oneCost: currencyAmount(diamonds, summon.one),
      oneTickets: summon.oneTickets,
      ticket: currency(TICKET),
      bigCount: summon.bigCount,
      bigCost: currencyAmount(diamonds, summon.big),
      bigTickets: summon.bigTickets,
      evenChance: percent(evenChance),
      postedLine: posted(page, differences, "The summon chances"),
      summonsStopped: text("ALARM_TEXT_048"),
    };
  }

  // Hero's Legacy: what each Inheritor level gives, and what it asks for besides EXP
  function inheritorLevel() {
    const orDash = (value, sign = "") => value ? `${sign}${number(value)}` : dash;
    const relicBuff = ({ AtkBuff, HpBuff }) => {
      if (!AtkBuff && !HpBuff) return dash;
      return AtkBuff === HpBuff ? `+${number(AtkBuff)} %` : `+${number(AtkBuff)} % / +${number(HpBuff)} %`;
    };
    const masteryTable = columnTable(inheritorLevels, [
      ["Level", "r", row => number(row.Level)],
      ["Spirit Power", "r", row => number(row.InitialMental)],
      ["Slots", "r", row => number(row.SlotCount)],
      ["Glory locked", "r", row => orDash(row.GoodTrueCount)],
      ["Despair locked", "r", row => orDash(row.BadFalseCount)],
      ["Glory chance", "r", row => orDash(row.GoodBonusRate, "+")],
      ["Despair chance", "r", row => orDash(row.BadBonusRate, "−")],
      ["Relic ATK/HP", "r", row => [relicBuff(row), "r hi"]],
      ["EXP to next", "r", row => row.Exp ? number(row.Exp) : "max"],
      ["EXP per start", "r", row => row.Exp ? number(config.MasteryFactor * row.SlotCount) : dash],
      ["Level-up time", "r", row => row.LevelUpSecond ? duration(row.LevelUpSecond) : dash],
    ]);

    // a level's special condition, as the game words it: whose Memories count, and how many
    const subjectOf = ({ QuestType, QuestTargets }) => {
      if (QuestType !== QUEST_RELICS) {
        const everyRelic = text(QUEST_TEXT + (QuestType === QUEST_TOTAL ? "_ALL_SUM" : "_ALL"));
        return `<b>${everyRelic}</b>`;
      }
      return QuestTargets.map(id => relicRows.find(relic => relic.Id === id)).filter(Boolean)
        .map(relic => relicPicture(relic, "ic") + nameOf(relic)).join(", ");
    };
    const ruleOf = ({ QuestType, QuestTargets, QuestValues: [glory, despair] }) => {
      if (despair < 1) return fill(gameText(`${QUEST_TEXT}_GOOD`), [glory]);
      const isOneCount = QuestType === QUEST_TOTAL || QuestType === QUEST_RELICS && QuestTargets.length < 2;
      return fill(gameText(QUEST_TEXT + (isOneCount ? "_GOOD_BAD" : "_EACH")), [glory, despair]);
    };
    const conditionTable = columnTable(inheritorLevels.filter(row => row.QuestType && row.Exp), [
      ["Level", "r", row => number(row.Level)],
      ["Condition", row => `${subjectOf(row)}: ${ruleOf(row)}`],
    ]);
    return {
      masteryName: text("ARTIFACT_AWAKEN_MASTERY"),
      masteryFactor: config.MasteryFactor,
      skipTime: duration(config.MasterySkipMinutes, "min"),
      skipCost: currencyAmount(currency(config.MasterySkipCurrency), config.MasterySkipCost),
      skipCount: config.MasterySkipCount,
      skipAdsCount: config.MasterySkipAdsCount,
      skipAdsTime: duration(config.MasterySkipAdsMinutes, "min"),
      masteryTable,
      conditionTable,
    };
  }

  // the legends: each relic beside its awakened look and name
  const awakenedCell = relic => {
    const nameKey = `ARTIFACT_AWAKEN_NAME_${relic.Id}`;
    const path = facts.heroIcon.replace("{0}", padded(relic.Id + 1, 2));
    return `${picture(path, "md", gameText(nameKey))}<br><b>${text(nameKey)}</b>`;
  };
  const legendTable = columnTable(relics, [
    ["Relic", relic => `${relicPicture(relic, "md")}<br><b>${nameOf(relic)}</b>`],
    ["Awakened", awakenedCell],
    ["Legend", relic => text(`ARTIFACT_AWAKEN_DESC_${relic.Id}`)],
  ]);

  return {
    infobox: infobox(text("GOODS_NAME_ARTIFACT"), relicPicture(relics[0], "lg")),
    name: `${text("GOODS_NAME_ARTIFACT")}s`,
    legacy: text("ARTIFACT_AWAKEN_TITLE"),
    ...whatTheyGive(),
    ...enhancing(),
    ...summons(),

    conversion: text("ARTIFACT_AWAKEN_CHANGE_TITLE"),
    exchangeCost: config.ExchangeMaterialCount,
    exchangeGain: config.ExchangeRewardCount,

    inherit: text("ARTIFACT_AWAKEN_INHERIT"),
    inheritCost: config.InheritConsumeAmount,
    tryCost: facts.tryCost,
    startChance: percent(config.StartProb, 0),
    changeStep: config.ChangeProb,
    minChance: percent(config.MinimumProb, 0),
    mental: text("ARTIFACT_AWAKEN_INHERIT_MENTAL"),
    mentalRecover: config.MentalRecoverValue,
    ...inheritorLevel(),

    legendTable,
  };
}
