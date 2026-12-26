// The Slayer Level values (slayer-level.md writes the words): the EXP curve, the stat points, the seven upgrades bought
// with gold and the articles that open at a level. `facts` holds the constants no table has (facts/slayer-level.json).
const DIAMOND = 1, GOLD = 8, EXP = 24;  // CurrencyTypes
const LEVEL_OPEN_TYPE = 1;  // ContentsOpenConditionData OpenType of "a Slayer level"
const LATENT_STATS = 5;  // Latent Power raises the first five stats
// the levels the EXP table shows
const EXP_MARKS = [1, 10, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3500];
const PRICE_LEVELS = [1, 10, 100, 1000, 10000, 100000, 1000000];  // levels the upgrade table prices
const KNOWLEDGE_TEXT = "HIGH_SLAYER_QUEST_KNOWLEDGE";  // the game's text for Growth Knowledge ("Name: what it is")
// the gold upgrades' types, as the game numbers them
const ATK = 0, HP = 1, HP_RECOVERY = 2, CRIT_DAMAGE = 3, CRIT = 4, DEATH_STRIKE = 5, DEATH_STRIKE_CHANCE = 6;

// the gold for the next level of an upgrade: the game's own formulas (its GoldUpgradeCalculator)
const FLAT_SCALES = [[70000, 1], [75000, 1.2], [80000, 1.5], [85000, 2], [90000, 3], [95000, 4], [100000, 5]];
const flatScale = level => {
  const step = FLAT_SCALES.find(([below]) => level < below);
  if (step) return step[1];
  return 5 * 1.2 ** (level < 200000 ? Math.floor((level - 95000) * 0.0002) : 21);
};
const flatPrice = level => {
  const price = Math.floor(level * (level - 1) / 2) + 1
    + Math.floor(level ** 3 / 1e4 + flatScale(level) * level ** 4 / 1e8);
  return level > 1e6 ? price * Math.floor(1.001 ** Math.trunc((level - 1e6) * 0.01) * 1e8) / 1e8 : price;
};
const PRICES = {
  [ATK]: flatPrice,
  [HP]: flatPrice,
  [HP_RECOVERY]: flatPrice,
  [CRIT_DAMAGE]: level => Math.trunc((level + level * level) / 2 + 5e-6 * level ** 4),
  [CRIT]: level => Math.trunc(1.02 ** level + 5 * (level + level * level)),
  [DEATH_STRIKE]: level => 2 + 98 * level ** 3 + Math.floor(level ** 5 / 2000),
  [DEATH_STRIKE_CHANCE]: level => level ** 4 + 9,
};
// ATK, HP and HP Recovery give level × this: 1 below level 10, else the level's digits − 1
const digitsLess = level => level < 10 ? 1 : Math.floor(Math.log10(level));

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, unique, sortBy, groupBy, sum, largest, number, noWrap, dim, dash, columnTable,
    infobox, load, currency, currencyAmount, currencyIcon, picture, articles, link } = helpers;
  const { start, pointsPerLevel } = facts;
  const exp = currency(EXP), gold = currency(GOLD);
  const capOf = type => load("UpdateMaxValueBaseData").find(row => row.UpdateMaxValueType === type).Value;
  const maxLevel = capOf(facts.capRow);

  // the EXP: a level's row has the EXP from it to the next
  const levels = load("UserLevelBaseData");
  const nextLevel = level => +levels.byId(level).Exp;
  const totalExp = level => sum(levels.filter(row => row.Id >= start && row.Id < level).map(row => row.Exp));
  const marks = unique([...EXP_MARKS, maxLevel - 1]).filter(level => level < maxLevel);
  const expTable = columnTable([...marks, maxLevel], [
    ["Level", "r", level => level === maxLevel ? `<b>${number(level)}</b>` : number(level)],
    [`${currencyIcon(exp)}To the next level`, "r",
      level => level === maxLevel ? dim("the cap") : noWrap(number(nextLevel(level)))],
    ["In all to reach it", "r", level => noWrap(number(totalExp(level)))],
    ["Stat points by then", "r", level => number(pointsPerLevel * (level - start))],
  ]);

  // the stat points: what one level of each stat gives
  const amountOf = stat => stat.unit ? `${number(stat.per)} ${stat.unit}` : number(stat.per);
  const statTable = columnTable(facts.stats, [
    ["Stat", stat => `<b>${text(stat.title)}</b> ${dim(text(stat.name))}`],
    ["Each level", "r", stat => `+${amountOf(stat)} ${text(stat.name)}`],
  ]);

  // the gold upgrades: what they give, the gold of the next level at some levels, and from level 0 to the cap
  const upgrades = facts.upgrades.map(upgrade => ({ ...upgrade, price: PRICES[upgrade.type],
    cap: upgrade.capRow === undefined ? upgrade.cap : capOf(upgrade.capRow) }));
  const upgradeOf = type => upgrades.find(upgrade => upgrade.type === type);
  const nameOf = type => text(upgradeOf(type).name);
  const gives = ({ type, per, mul, cap }) => {
    const atCap = `at Lv ${number(cap)}`;
    if (![ATK, HP, HP_RECOVERY].includes(type)) return `+${number(per)} % a level: +${number(per * cap)} % ${atCap}`;
    const times = mul > 1 ? ` × ${number(mul)}` : "", most = noWrap(`+${number(cap * digitsLess(cap) * mul)}`);
    return `level × (its digits − 1)${times}: ${most} ${atCap}`;
  };
  const goldToCap = new Map();  // by upgrade type; upgrades with the same price are summed in one go: it is slow
  for (const [price, samePrice] of groupBy(upgrades, "price")) {
    let level = 0, total = 0;
    for (const { type, cap } of sortBy(samePrice, "cap")) {
      for (; level < cap; level++) total += price(level);
      goldToCap.set(type, total);
    }
  }
  const upgradeTable = columnTable(upgrades, [
    ["Upgrade", upgrade => `<b>${text(upgrade.name)}</b>`],
    ["What it gives", gives],
    ["Max Lv", "r", ({ type, cap }) => noWrap(number(cap)) + (type === DEATH_STRIKE ? "*" : "")],
    ...PRICE_LEVELS.map(level => [`At Lv ${number(level)}`, "r",
      ({ price, cap }) => level < cap ? noWrap(number(price(level))) : dash]),
    [`${currencyIcon(gold)}To the cap`, "r", ({ type }) => [noWrap(number(goldToCap.get(type))), "r hi"]],
  ]);
  const specialLevels = facts.special.filter(level => level <= capOf(facts.goldCapRow));

  // the articles whose unlock is a Slayer level, lowest first
  const atLevel = articles().filter(article => article.open.kind === LEVEL_OPEN_TYPE);
  const opensTable = columnTable(sortBy(atLevel, article => article.open.value), [
    ["Level", "r", article => number(article.open.value)],
    ["Opens", article => link(`/${article.key}`, escapeHtml(article.title))],
  ]);

  return {
    infobox: infobox("Slayer Level", picture(exp.icon, "lg", exp.name)),
    start,
    maxLevel,
    exp,
    levelUpButton: text("KEY_0471"),
    pointsPerLevel,
    gold,
    atkName: nameOf(ATK),
    hpName: nameOf(HP),
    healName: nameOf(HP_RECOVERY),
    knowledgeName: escapeHtml(gameText(KNOWLEDGE_TEXT).split(":")[0].trim()),

    totalPoints: pointsPerLevel * (maxLevel - start),
    tableMax: largest(levels.map(row => row.Level)),
    expTable,

    statTable,
    latentLevel: facts.latentLevel,
    latentStats: facts.stats.slice(0, LATENT_STATS).map(stat => text(stat.title)).join(", "),
    resetCost: currencyAmount(currency(DIAMOND), facts.resetDia),

    upgradeTable,
    hpTimes: upgradeOf(HP).mul,
    specialLevels: specialLevels.map(level => number(level)).join(", "),
    dsName: nameOf(DEATH_STRIKE),
    dspName: nameOf(DEATH_STRIKE_CHANCE),
    critName: nameOf(CRIT),
    critUnlock: facts.critUnlock,
    dsCap: upgradeOf(DEATH_STRIKE).cap,

    opensTable,
  };
}
