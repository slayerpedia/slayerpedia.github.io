// The Promotions' values (promotions.md writes the words): the Slayer's ranks, Stone to the last one, each won in a
// promotion mission (not the collectible classes: the Class article). `facts` holds the constants no table has
// (facts/promotions.json). What it shares with each promotion's own article is builder/groups/promotions.mjs.
const COSTUME_QUEST_TYPE = 3;  // SkinCostumeData QuestType of a promotion's costume
const OPTION_GRADES = ["C", "B", "A", "S", "SS", "SSS"];  // the Promotion Option grades, in the table's columns
const COSTUMES_PER_ROW = 6;

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, sum, largest, indexes, sortBy, number, percent, duration, noWrap, dim, dash, fill,
    table, columnTable, infobox, load, currency, currencyAmount, gradeColoured, firstFrame, opens, link,
    promotionLink } = helpers;
  const promotions = helpers.promotions();
  const { all: ranks, name: rankName, emblem } = promotions;
  const { slots } = facts.options;
  const boosts = sortBy(facts.options.factors, ([offset]) => offset);  // the costumes' multipliers: [first rank, times]

  // a promotion's emblem and name in its own colour, linked to its own article (Stone has none)
  const rankCell = (row, height) => {
    const named = `${emblem(row.Id, height)}<b style="color:#${row.TitleColor}">${rankName(row.Id)}</b>`;
    return noWrap(row.Id > 0 ? link(`/${promotions.article(row.Id)}`, named) : named);
  };
  const giveTable = columnTable(ranks, [
    ["Promotion", row => rankCell(row, 40)],
    ["ATK and HP", "r", row => noWrap(`×${number(row.ClassAtk)}`)],
    ["Opens", row => promotions.opens(row.Id) || dash],
  ]);

  // the missions: the boss and the other enemies of its waves
  function missions() {
    const enemiesCell = row => {
      const others = promotions.otherEnemies(row);
      const boss = promotions.hasBoss(row) ? `<b>${escapeHtml(promotions.bossName(row))}</b>` : dim("no boss");
      return others.length ? `${boss} ${dim("+ " + escapeHtml(others.join(", ")))}` : boss;
    };
    return columnTable(ranks.filter(row => row.Id > 0), [
      ["Promotion", row => rankCell(row, 20)],
      ["Recommended Lv", "r", row => noWrap(number(row.LimitLevel))],
      ["Mission", row => escapeHtml(promotions.missionName(row.Id))],
      ["Boss (+ other enemies)", enemiesCell],
      ["Time", "r", row => noWrap(duration(row.TimeLimit))],
      ["Enemy HP", "r", row => noWrap(promotions.enemyHp(row) || dash)],
      ["Boss HP", "r", row => promotions.hasBoss(row) ? noWrap(promotions.bossHp(row)) : dash],
      ["Boss ATK", "r", row => promotions.hasBoss(row) ? noWrap(number(promotions.bossAtk(row))) : dash],
    ]);
  }

  // the Promotion Options: the chance of each grade, and the values of each bonus by grade (a grade's go from just
  // above the grade before it)
  function promotionOptions() {
    const { content, price, warnGrade, gradeProbs, types } = facts.options;
    const gradeLetter = index => gradeColoured(index, OPTION_GRADES[index]);
    const gradeTable = table(["Grade", ...OPTION_GRADES.map((letter, index) => [gradeLetter(index), "r"])],
      [["Chance", ...gradeProbs.map(probability => percent(100 * probability / sum(gradeProbs), 0))]]);

    const optionValues = load("OptionValueBaseData");
    const bonuses = Object.entries(types).map(([type, [textKey, unit]]) => {
      const row = optionValues.byId(+type);
      return { name: text(textKey), unit: unit ? ` ${unit}` : "",
        bounds: ["Init", ...OPTION_GRADES].map(column => row[column]) };
    });
    const maxTimes = largest(boosts.map(([, times]) => times));
    const valueTable = columnTable(bonuses, [
      ["Bonus", ({ name }) => `<b>${name}</b>`],
      ...OPTION_GRADES.map((letter, index) => [gradeLetter(index), "r",
        ({ bounds, unit }) => `${number(bounds[index] + 1)} – ${number(bounds[index + 1])}${unit}`]),
      [`Best ×${maxTimes}`, "r", ({ bounds, unit }) => [`${number(bounds.at(-1) * maxTimes)}${unit}`, "r hi"]],
    ]);
    return {
      optionsAt: escapeHtml(opens(content).at),
      slots,
      secondSlotRank: rankName(1),
      lastSlotRank: rankName(slots - 1),
      changeCost: currencyAmount(currency(facts.options.currency), price),
      warnGrade: gradeLetter(warnGrade),
      typeCount: bonuses.length,
      multipliers: boosts.map(([, times]) => `×${times}`).join(", "),
      gradeTable,
      valueTable,
    };
  }

  // the costumes, one per promotion from the first that has one: the rank that gives each, and the Promotion Option
  // slot it multiplies (the highest first rank not past its own counts)
  function costumes() {
    const costumeRows = load("SkinCostumeData");
    const shown = sortBy(costumeRows, "NeedValue").filter(row => row.QuestType === COSTUME_QUEST_TYPE);
    const costumeCell = row => {
      const lines = [firstFrame(costumeRows, "Id", row.Id, 40, gameText(row.Name)), `<b>${text(row.Name)}</b>`,
        dim(rankName(row.NeedValue))];
      const boost = boosts.filter(([offset]) => row.NeedValue >= offset && row.NeedValue - offset < slots)
        .at(-1);
      if (boost) {
        const [offset, times] = boost;
        const slot = `slot ${row.NeedValue - offset + 1}`;
        lines.push(`${link("#promotion-options", slot)} ${fill("×{0}", [times])}`);
      }
      return [lines.join("<br>"), "c"];
    };
    const costumeLines = indexes(Math.ceil(shown.length / COSTUMES_PER_ROW))
      .map(line => shown.slice(line * COSTUMES_PER_ROW, (line + 1) * COSTUMES_PER_ROW).map(costumeCell));

    // how each kind of costume is got
    const sources = Object.entries(facts.costumeGet).map(([getType, how]) => {
      const ofType = shown.filter(row => row.GetType === +getType);
      if (!ofType.length) return "";
      const from = rankName(ofType[0].NeedValue), to = rankName(ofType.at(-1).NeedValue);
      const which = ofType.length > 1 ? `${from} to ${to} costumes are` : `${from} costume is`;
      return `The ${which} ${escapeHtml(how)}.`;
    });
    return {
      firstCostumeRank: rankName(shown[0].NeedValue),
      costumeTable: table(indexes(COSTUMES_PER_ROW).map(() => ""), costumeLines),
      costumeSources: sources.filter(Boolean).join(" "),
    };
  }

  const lastRank = ranks.at(-1);
  return {
    infobox: infobox("Promotion", promotions.emblemPicture(lastRank.Id)),
    firstRank: promotionLink(ranks[0].Id),
    lastRank: rankName(lastRank.Id),
    giveTable,
    missionTable: missions(),
    ...promotionOptions(),
    ...costumes(),
  };
}
