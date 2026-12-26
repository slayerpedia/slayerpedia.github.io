// The Latent Power values (latent-power.md writes the words): the five slots that raise the growth of the stat-page
// stats, their openings and resets, and Awaken Latent Power (the statues lit with Dragon Sparks). `facts` holds the
// constants no table has (facts/latent-power.json).
const LATENT_CONTENT = 104, AWAKEN_CONTENT = 305;  // ContentsOpenConditionData Content of the two systems
const DRAGON_POWER = 2, DRAGON_SPARK = 33, DIAMOND = 1, DICE = 4;  // CurrencyTypes
const STAT_COLUMNS = ["Str", "Hp", "Vit", "Cri", "Luk"];  // the multiplier columns of the upgrade table, in stat order
const LEVELS_SHOWN = [500, 1000, 2000];  // the player levels the "what it gives" table shows
const EXAMPLE_POINTS = 50, EXAMPLE_LEVEL = 1000;  // the worked example's points and level

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, sum, extent, indexes, sortBy, groupBy, number, percent, dim, table, columnTable,
    infobox, load, currency, currencyAmount, picture, grade, gradeColoured, opens } = helpers;
  const { base, awaken } = facts;
  const power = currency(DRAGON_POWER);
  const igniteName = text("DRAGON_AWAKEN_BUTTON_1");

  // the five stats, and what multiplies each at every level of Awaken Latent Power
  const stats = facts.stats.map((stat, index) => ({ ...stat, column: STAT_COLUMNS[index] }));
  const statPicture = stat => picture(stat.icon, "ic", gameText(stat.name));
  const awakenLevels = sortBy(sortBy(load("DragonEmblemUpgradeInfoData"), "Level"), "Grade");
  const product = (rows, column) => rows.reduce((total, row) => total * row[column], 1);

  // what it gives: a stat's growth per stat level, before Awaken: growth × (1 + points × (level − base) × rate)
  function whatItGives() {
    const precise = value => `+${+value.toPrecision(3)}`;  // three significant figures
    const pointAdds = stat => stat.growth * stat.perPoint;
    const giveTable = columnTable(stats, [
      ["Stat", stat => `${statPicture(stat)}<b>${text(stat.name)}</b> ${dim(text(stat.short))}`],
      ["Growth per stat level", "r", stat => `+${number(stat.growth)}`],
      [`Each point adds, per level above ${number(base)}`, "r", stat => [precise(pointAdds(stat)), "r hi"]],
      ...LEVELS_SHOWN.map(level => [`Each point at Lv ${number(level)}`, "r",
        stat => precise(pointAdds(stat) * (level - base))]),
      ["Awaken bonus at the top", "r", stat => `×${number(product(awakenLevels, stat.column))}`],
    ]);
    const [attack] = stats;
    return {
      base,
      firstLevel: opens(LATENT_CONTENT).value,
      giveTable,
      examplePoints: EXAMPLE_POINTS,
      exampleLevel: EXAMPLE_LEVEL,
      exampleGrowth: attack.growth * (1 + EXAMPLE_POINTS * (EXAMPLE_LEVEL - base) * attack.perPoint),
      exampleBase: attack.growth,
      shrine: text("WISH_CONTENT_TITLE"),
    };
  }

  // the slots: what each action costs
  function slots() {
    const { advanced, auto } = facts;
    const diamond = currency(DIAMOND), dice = currency(DICE);
    const diceOrDiamonds = amount => `${currencyAmount(dice, amount)} or ${currencyAmount(diamond, amount)}`;
    const openings = number(facts.opens);
    const slotTable = table(["Action", "Cost", "When"], [
      ["Open once", currencyAmount(power, facts.open), "while the slot has openings left"],
      [`Open ${openings} times at once`, currencyAmount(power, facts.openAll), "only on a slot not yet opened"],
      [text("KEY_0827"), diceOrDiamonds(facts.reset),
        `after all ${openings} openings: the slot goes back to 0 with ${openings} new openings`],
      [text("DRAGONFORCE_ADVANCED_RESET_004"),
        `${currencyAmount(power, advanced.power)} + ${diceOrDiamonds(advanced.price)}`,
        `from level ${number(advanced.level)}, after all openings: rolls a whole new slot and shows it beside the old `
          + "one; you keep either"],
      [text("DRAGONFORCE_AUTORESET"), "as Advanced Reset, each time",
        `from level ${number(auto.level)}: repeats Advanced Reset until every stat you picked reaches `
          + number(auto.atLeast)],
    ]);
    return {
      opens: facts.opens,
      openInfo: escapeHtml(gameText("KEY_0801").split("\n").pop().replace(/^-\s*/, "")),  // only its last line
      slotTable,
    };
  }

  // Random Ignite: the sparks it adds and their odds, and how far its price strays from Ignite's
  function randomIgnite() {
    const [ignite] = load("DragonEmblemProbInfoData");
    const totalOdds = sum(ignite.Prob);
    const average = sum(ignite.Value.map((value, index) => value * ignite.Prob[index])) / totalOdds;
    const [low, high] = extent(load("DragonEmblemRandomPercentageInfoData").map(row => row.percentage));
    return {
      randomName: text("DRAGON_AWAKEN_BUTTON_RANDOM"),
      randomLow: number(100 + low),
      randomHigh: number(100 + high),
      randomInfo: text("DRAGON_AWAKEN_INFO7"),
      igniteTable: table(
        [["Sparks", "r"], ...ignite.Value.map(value => [`${value > 0 ? "+" : ""}${number(value)}`, "r"])],
        [["Chance", ...ignite.Prob.map(probability => percent(probability / totalOdds * 100))]]),
      average,
      sparkWord: average === 1 ? "spark" : "sparks",
    };
  }

  // Awaken Latent Power by grade: its prices and multipliers. The stats that share a multiplier at every level (all
  // but CRIT Dmg) are one column
  function awakenGrades() {
    const grades = groupBy(awakenLevels, "Grade");
    const isShared = awakenLevels.every(row => row.Str === row.Hp && row.Str === row.Vit && row.Str === row.Luk);
    const statGroups = isShared
      ? [stats.filter(stat => stat.column !== "Cri"), stats.filter(stat => stat.column === "Cri")]
      : stats.map(stat => [stat]);
    const multipliers = (rows, column) => {
      const shown = rows.map(row => `×${number(row[column], false)}`);
      const last = shown.pop();
      const earlier = new Set(shown).size === 1 ? shown[0] : shown.join(" ");
      return `${earlier} ${dim("·")} ${last}`;
    };
    const topLevel = number(awaken.levels);
    const levelsHead = `levels 0–${number(awaken.levels - 1)} · level ${topLevel}`;
    const gradeTable = columnTable(grades, [
      ["Grade", "r", ([gradeNumber]) => number(gradeNumber)],
      [`${igniteName} price, level 0 → ${topLevel}`, "r",
        ([, rows]) => `${number(rows[0].Cost)} → ${number(rows.at(-1).Cost)}`],
      ["Sparks for the grade", "r", ([, rows]) => number(awaken.sparks * sum(rows.map(row => row.Cost)))],
      ...statGroups.map(group => [`${group.map(statPicture).join("")} ${levelsHead}`, "r",
        ([, rows]) => multipliers(rows, group[0].column)]),
      ...statGroups.map(group => [`${group.map(statPicture).join("")} in all`, "r", ([gradeNumber]) => {
        const soFar = awakenLevels.filter(row => row.Grade <= gradeNumber);
        return [`×${number(product(soFar, group[0].column))}`, "r hi"];
      }]),
    ]);
    return {
      gradeCount: grades.length,
      levelCount: awaken.levels + 1,
      topLevel: awaken.levels,
      sparks: awaken.sparks,
      need: load("DragonEmblemConfigData")[0].Condition,
      gradeTable,
    };
  }

  // where Dragon Power comes from: the Memory Tree's leaves that raise it in the Shelter
  const treeLeaves = load("ImmortalTreeSubNodeData")
    .filter(row => row.BuffType === facts.treeType && row.BuffGameModeType === facts.treeMode);
  if (!treeLeaves.length) throw new Error("the Memory Tree has no Dragon Power leaves");

  // the colours: from which slot total and which single value each grade's shows
  const band = (thresholds, gradeIndex) => {
    if (gradeIndex === 0) return `under ${number(thresholds[0])}`;
    if (gradeIndex === thresholds.length) return `${number(thresholds.at(-1))}+`;
    const low = thresholds[gradeIndex - 1], high = thresholds[gradeIndex] - 1;
    return high > low ? `${number(low)} – ${number(high)}` : number(low);
  };
  const colourTable = columnTable(indexes(facts.slotGrades.length + 1), [
    ["Colour", grade],
    ["Slot total", "r", gradeIndex => gradeColoured(gradeIndex, band(facts.slotGrades, gradeIndex))],
    ["One value", "r", gradeIndex => gradeColoured(gradeIndex, band(facts.valueGrades, gradeIndex))],
  ]);

  const name = text("KEY_0507");
  return {
    infobox: infobox(name, picture(power.icon, "lg", power.name)),
    name,
    slots: facts.slots,
    power,
    awakenOpened: escapeHtml(opens(AWAKEN_CONTENT).at),
    awaken: text("DRAGON_AWAKEN"),
    spark: currency(DRAGON_SPARK),
    shelter: text("GAME_MODE_PUNCH"),
    ...whatItGives(),
    ...slots(),

    awakenInfo1: text("DRAGON_AWAKEN_INFO1"),
    awakenInfo2: text("DRAGON_AWAKEN_INFO2"),
    igniteName,
    ...randomIgnite(),
    ...awakenGrades(),

    shelterFrom: facts.shelter.from,
    shelterShare: facts.shelter.share * 100,
    treeName: text("IMMORTAL_TREE_TITLE"),
    treeLeaves: text("IMMORTAL_TREE_UPGRADETYPE_DRAGONFORCE"),
    treeBonus: percent(sum(treeLeaves.map(row => row.Value * row.MaxLevel)), 0),
    treeCount: treeLeaves.length,
    fights: load("DragonEmblemBattleInfoData").length,
    starName: text("STAR_TITLE"),
    starLeaf: text("STAR_NODE_TYPE_AWAKENDRAGONFORCE"),
    colourTable,
  };
}
