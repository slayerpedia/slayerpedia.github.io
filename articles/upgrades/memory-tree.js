// The Memory Tree article's values (memory-tree.md writes the words): the tree's levels and breakthroughs, its leaves,
// and the Memory Essence the stages give. The tree's level counts the levels of all its leaves. `facts` holds the
// constants no table has (facts/memory-tree.json).
const ESSENCE_CURRENCY = 32;  // Memory Essence
// what a tree level gives (ImmortalTreeUpgradeData.BuffType)
const ATK = 1, HP = 2, HP_RECOVERY = 3, PROMOTION_ATK = 100, PROMOTION_HP = 101;
const STAT_TYPES = [ATK, HP, HP_RECOVERY, PROMOTION_ATK, PROMOTION_HP];
// ImmortalTreeSubNodeData.NodeType: a leaf that gives a bonus, or a one-time reward
const BONUS_LEAF = 1, REWARD_LEAF = 2;
const EVERYWHERE = 0;  // ImmortalTreeSubNodeData.BuffGameModeType of a bonus that counts in every mode

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, sum, escapeHtml, number, padded, duration, noWrap, dim, dash, columnTable,
    infobox, load, currency, picture, reward, opens, articleFacts, link } = helpers;
  const [config] = load("ImmortalTreeConfigData");
  const essence = currency(ESSENCE_CURRENCY);
  // every row adds its bonuses for good, so what the tree gives at a row is the sum of it and every row before it
  const treeRows = sortBy(sortBy(load("ImmortalTreeUpgradeData"), "TreeGrade"), "level");

  // a bonus's name as the game shows it (the "Total …" name for a leaf that counts everywhere), and where it counts,
  // linked to that place's article
  const bonusName = (type, mode) =>
    text((mode === EVERYWHERE && facts.totalTypes[type]) || facts.types[type]);
  const placeName = mode => {
    const [textKey, article] = facts.modes[mode];
    return article ? link(`/${article}`, text(textKey)) : text(textKey);
  };
  const time = minutes => minutes ? noWrap(duration(minutes, "min")) : dash;

  // the leaves, in the order they open
  const openedAt = new Map(treeRows.flatMap(row => row.OpenSubNodeIndex.map(id => [id, row.level])));
  const levelOf = leaf => openedAt.get(leaf.Id) ?? leaf.NeedTreeLevel;
  const leaves = sortBy(sortBy(sortBy(load("ImmortalTreeSubNodeData"), "NodeNumber"), "MainNodeIndex"), levelOf);
  const rewardOf = leaf => reward(leaf.RewardType, leaf.RewardIndex, leaf.RewardAmount);
  const costOf = leaf => leaf.MaterialType.map((type, slot) => ({ type, amount: leaf.MaterialAmount[slot] }))
    .filter(({ type, amount }) => type && amount);
  const allLevels = valueOf => sum(leaves.map(leaf => valueOf(leaf) * leaf.MaxLevel));

  // the tree's levels: each one's step, what the tree gives by then, and what it opens
  function treeLevels() {
    const isBreakthrough = (row, index) => index > 0 && row.TreeGrade > treeRows[index - 1].TreeGrade;
    const step = (row, index) => {
      const gradePicture = picture(facts.grades[row.TreeGrade], "md");
      if (index === 0) return `${gradePicture}start`;
      if (!isBreakthrough(row, index)) return "level up";
      const name = text("IMMORTAL_TREE_BREAKTROUGH");
      return noWrap(`${gradePicture}<b>${name}</b>, wait ${time(row.BreakThroughWaitMinute)}`);
    };
    const gain = (row, type) => row.Value[row.BuffType.indexOf(type)] ?? 0;
    const totalAt = (index, type) => sum(treeRows.slice(0, index + 1).map(row => gain(row, type)));
    const statColumn = type => [bonusName(type), "r", (row, index) => {
      const total = `+${number(totalAt(index, type))} %`;
      if (row.BuffType.includes(type)) return [total, "r hi"];
      return totalAt(index, type) ? dim(total) : dash;
    }];
    const counted = (count, one, many) => count ? `${count} ${count > 1 ? many : one}` : "";
    const opened = row => [counted(row.OpenMainNodeIndex.length, "branch", "branches"),
      counted(row.OpenSubNodeIndex.length, "leaf", "leaves")].filter(Boolean).join(", ");
    const levelTable = columnTable(treeRows, [
      ["Level", "r", row => number(row.level)],
      ["Step", step],
      [text("IMMORTAL_TREE_TOTAL_UPGRADECOUNT"), "r", row => number(row.NeedTotalNodeUpgrade)],
      ...STAT_TYPES.map(statColumn),
      ["Opens", "r", row => opened(row) ? noWrap(opened(row)) : dash],
    ]);
    const topTotal = type => totalAt(treeRows.length - 1, type);
    return {
      breakthroughs: treeRows.filter(isBreakthrough).length,
      levelTable,
      maxLevel: treeRows.at(-1).level,
      atkTotal: topTotal(ATK),
      hpTotal: topTotal(HP),
      healTotal: topTotal(HP_RECOVERY),
      promotionAtkTotal: topTotal(PROMOTION_ATK),
      promotionHpTotal: topTotal(PROMOTION_HP),
    };
  }

  // the leaves: every one, and their bonuses at full level by bonus and place
  function leafList() {
    const isBonus = leaf => leaf.NodeType === BONUS_LEAF;
    const cost = leaf => costOf(leaf).map(({ type, amount }) =>
      type === ESSENCE_CURRENCY ? number(amount) : `${number(amount)} (${type})`).join(" + ");
    const what = leaf => {
      if (isBonus(leaf)) return bonusName(leaf.BuffType, leaf.BuffGameModeType);
      return leaf.NodeType === REWARD_LEAF ? rewardOf(leaf) : dash;
    };
    const ofBonus = cell => leaf => isBonus(leaf) ? cell(leaf) : "";
    const leafTable = columnTable(leaves, [
      ["Tree Lv", "r", leaf => number(levelOf(leaf))],
      ["Leaf", "r", leaf => number(leaf.MainNodeIndex) + dim(`·${number(leaf.NodeNumber)}`)],
      ["Bonus", what],
      ["Where", ofBonus(leaf => placeName(leaf.BuffGameModeType))],
      ["Per level", "r", ofBonus(leaf => `+${number(leaf.Value)} %`)],
      ["Levels", "r", leaf => number(leaf.MaxLevel)],
      ["Full", "r", ofBonus(leaf => [`+${number(leaf.Value * leaf.MaxLevel)} %`, "r hi"])],
      [`${picture(essence.icon, "ic", essence.name)}a level`, "r", ofBonus(cost)],
      ["Grows", "r", ofBonus(leaf => time(leaf.UpgradeWaitMinute))],
    ]);

    const bonusLines = sortBy(groupBy(leaves.filter(isBonus), "BuffType"), ([type]) => type).map(([type, rows]) => {
      const places = sortBy(groupBy(rows, "BuffGameModeType"), ([mode]) => mode).map(([mode, modeRows]) => {
        const total = sum(modeRows.map(leaf => leaf.Value * leaf.MaxLevel));
        return `<b>+${number(total)} %</b> ${mode === EVERYWHERE ? "everywhere" : `in ${placeName(mode)}`}`;
      });
      return `<b>${bonusName(type)}</b>: ${places.join(", ")}`;
    });
    const rewardLeaves = leaves.filter(leaf => leaf.NodeType === REWARD_LEAF);
    return {
      bonusLines: bonusLines.join("<br>"),
      rewardCount: rewardLeaves.length,
      rewardList: rewardLeaves.map(rewardOf).join(", "),
      branchCount: unique(leaves.map(leaf => leaf.MainNodeIndex)).length,
      leafCount: leaves.length,
      leafLevels: allLevels(() => 1),
      growTime: time(allLevels(leaf => leaf.UpgradeWaitMinute)),
      leafTable,
    };
  }

  // the Memory Essence the stages give: a region's amount, times each factor
  function essenceIncome() {
    const { region } = facts;
    const factors = sortBy(load("ImmortalTreeFactorData"), "stageIndex");
    const factorTotal = sum(factors.map(factor => factor.Factor));
    const regions = sortBy(load("ImmortalTreeGetCurrencyInfoData"), "Id");
    const stageOf = (index, factor) => index * region + factor.stageIndex + 1;
    const firstStage = index => stageOf(index, factors[0]), lastStage = index => stageOf(index, factors.at(-1));
    const regionName = index => text(`STAGE_NAME_TITLE_${padded(index, 3)}`);

    // the regions in a row that give the same amount are one row
    const runs = [];
    for (const { Id: index, CurrencyAmount: amount } of regions) {
      const previous = runs.at(-1);
      if (previous?.amount === amount && previous.to === index - 1) previous.to = index;
      else runs.push({ from: index, to: index, amount });
    }
    const essenceTable = columnTable(runs, [
      ["Regions", "r", ({ from, to }) => number(from + 1) + (to > from ? `–${number(to + 1)}` : "")],
      ["", ({ from, to }) => regionName(from) + (to > from ? ` ${dim("…")} ${regionName(to)}` : "")],
      ["Stages", "r", ({ from, to }) => noWrap(`${number(firstStage(from))}–${number(lastStage(to))}`)],
      [`At ${factors.map(factor => number(factor.stageIndex + 1)).join(" · ")}`, "r",
        ({ amount }) => factors.map(factor => number(amount * factor.Factor)).join(" · ")],
      ["A region", "r", ({ amount }) => [number(amount * factorTotal), "r hi"]],
    ]);
    const essenceAll = sum(regions.map(row => row.CurrencyAmount * factorTotal));
    const allLeaves = allLevels(leaf =>
      sum(costOf(leaf).filter(({ type }) => type === ESSENCE_CURRENCY).map(({ amount }) => amount)));
    return {
      region,
      factorCount: factors.length,
      factorStages: factors.map(factor => `${number(factor.stageIndex + 1)}th`).join(", "),
      factorTimes: factors.map(factor => `${number(factor.Factor)}×`).join(", "),
      factorTotal,
      lastStage: lastStage(regions.at(-1).Id),
      essenceAll: number(essenceAll, false),
      essenceTable,
      essenceAllLeaves: number(allLeaves, false),
      // said only when it holds: every leaf at full level takes exactly the essence the stages give
      exactNote: allLeaves === essenceAll ? ": exactly the essence all the stages give" : "",
    };
  }

  return {
    infobox: infobox(text("IMMORTAL_TREE_TITLE"), picture(facts.grades.at(-1), "lg")),
    name: text("IMMORTAL_TREE_TITLE"),
    topName: text(`SKIN_COSTUME_${padded(articleFacts("class").top, 4)}`),
    treeClass: escapeHtml(opens(facts.content.tree).text),
    essence,
    essenceName: escapeHtml(essence.name),
    ...treeLevels(),
    ...leafList(),
    forestName: text("GAME_MODE_TITLE_FOREST"),
    shelterName: text("GAME_MODE_PUNCH"),
    ...essenceIncome(),
    maxNeed: Math.max(...treeRows.map(row => row.NeedTotalNodeUpgrade)),
    diamond: currency(config.Currency),
    diamondSeconds: facts.diamondSeconds,
    diamondDaily: config.Currency_DailyCount,
    adDaily: config.AD_DailyCount,
  };
}
