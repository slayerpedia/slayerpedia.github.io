// The Dungeon Events values (dungeon-events.md writes the words): the theme dungeons, each with Dungeon A (waves),
// Dungeon B (a boss), a Boost, buffs, a pass and two shops. The four currencies are named per event by
// GOODS_NAME_{MONEY_A|MONEY_B|TICKET|POINT}_<EventTypes name>; `facts` holds the unlock level (its opensAt), the ticket
// multipliers and the Boost's multiplier (facts/dungeon-events.json).
const MONEY_A = 3000, MONEY_B = 3001, TICKET = 3002, POINT = 3003;  // the CurrencyTypes of the theme dungeon
// the buffs' text keys, by ThemeDungeonBuffType
const BUFF_KEYS = { 1: "CHARACTER_ATK", 2: "CHARACTER_HP", 3: "GOLD_AMOUNT", 4: "STAT_POINT", 5: "EXP",
  6: "NORMAL_MONSTER_DMG", 7: "BOSS_MONSTER_DMG" };
const COUNT_PERIOD = 4, UNLIMITED_PERIOD = 5, ONCE_PERIOD = 6;  // PeriodLimitTypes the shops use
const HOURS_PER_DAY = 24;  // the buffs' time after the event ends is told in days
const TRICK_NAMES = { summon: "shoots at you", steal: "steals", sleep: "puts you to sleep" };  // facts' tricks

// the unlock ("opens: level"): the theme dungeon's own Slayer level check, no ContentsOpenConditionData row
export const opensAt = (helpers, facts) => facts.unlockLevel;

export default function (helpers, facts) {
  const { text, plain, sortBy, sum, gameText, hasText, escapeHtml, number, percent, duration, noWrap, columnTable,
    infobox, picture, load, currency, currencyAmount, reward, rewards, events } = helpers;
  const { names, periods } = events();
  const eventNames = names();
  const moneyA = currency(MONEY_A), moneyB = currency(MONEY_B), ticket = currency(TICKET), point = currency(POINT);
  const filled = (key, value) => escapeHtml(gameText(key).replace("{0}", value));
  const pointAmount = amount => noWrap(currencyAmount(point, amount));

  // the events, newest first, and the one running now
  const dungeonEvents = sortBy(load("ThemeDungeonEventBaseData"), row => -row.EventType);
  const current = dungeonEvents.find(row => row.Active);
  const currentName = eventNames.dungeonName(current.EventType);
  const eventName = row => {
    const now = row === current ? " (now)" : "";
    return `<b>${escapeHtml(eventNames.dungeonName(row.EventType))}</b>${now}`;
  };
  const nameOf = kind => row => {
    const key = `GOODS_NAME_${kind}_${eventNames.typeName(row.EventType)}`;
    return hasText(key) ? text(key) : "–";
  };
  const eventTable = columnTable(dungeonEvents, [
    ["Event", eventName],
    ["Dungeon A pays", nameOf("MONEY_A")],
    ["Dungeon B pays", nameOf("MONEY_B")],
    ["Ticket", nameOf("TICKET")],
    ["Boost points", nameOf("POINT")],
    ["Boss's trick", row => TRICK_NAMES[facts.tricks[row.EventType]]],
  ]);
  const storyKey = `THEME_DUNGEON_BOOST_DESC_${eventNames.typeName(current.EventType)}`;

  // the two dungeons: the free ticket box, A's waves and B's boss
  function dungeons() {
    const freeBoxes = load("ThemeDungeonEventPackageData").filter(row => !row.NeedDiamond).map(row => {
      const gives = rewards(row.RewardType, row.RewardIndex, row.RewardAmount).join(", ");
      return `${gives}, ${number(row.Count)} times ${periods[row.PeriodLimitType] ?? ""}`;
    });
    const [dungeonA] = load("ThemeDungeonEventBattleAData"), [dungeonB] = load("ThemeDungeonEventBattleBData");
    const wave = load("ThemeDungeonEventWaveData").find(row => row.BattleIndex === dungeonA.Id);
    return {
      ticket: noWrap(currencyAmount(ticket)),
      startTip: escapeHtml(plain("THEME_DUNGEON_DUNGEON_START_TIP")),
      multiplierList: facts.multipliers.map(multiplier => `×${number(multiplier)}`).join(", "),
      multiplierTip: filled("THEME_DUNGEON_DUNGEON_START_TIP2", ticket.name),
      dungeonAName: filled("DUNGEON_NAME", moneyA.name),
      freeBox: freeBoxes.join("; "),

      waveCount: dungeonA.WaveCount,
      waveMonsters: wave.MonsterCount,
      waveTime: duration(dungeonA.TimeLimit),
      waveShare: percent(dungeonA.HpFactor * 100),
      waveReward: noWrap(currencyAmount(moneyA, dungeonA.RewardAmount)),
      dungeonBName: filled("DUNGEON_NAME", moneyB.name),
      bossHp: number(dungeonB.BaseHp),
      bossHpFactor: dungeonB.HpFactor,
      bossAtk: number(dungeonB.BaseAtk),
      bossAtkFactor: dungeonB.AtkFactor,
      bossGrowthStart: duration(facts.bossGrowthStart),
      bossTime: duration(dungeonB.TimeLimit),
      bossCurrency: noWrap(currencyAmount(moneyB)),
      bossBasePay: dungeonB.RewardDefaultAmount,
      bossLevelPay: dungeonB.Multiplier,
      bossCurrencyName: escapeHtml(moneyB.name),
      sleepSkills: facts.trick.sleepSkills,
      sleepTime: duration(facts.trick.sleepTime),
      sleepCooldown: facts.trick.sleepCooldown,
      stolen: facts.trick.steal,
      stolenMost: facts.trick.steal * facts.trick.steals,
      shotHits: facts.trick.shotHits,
      shotsFirst: facts.trick.shotsFirst,
      shotsMore: facts.trick.shotsMore,
    };
  }

  // the buffs: level n costs StatLevelData[n].Cost points; the value is level × Value %
  function buffs() {
    const where = {
      1: "added to your other ATK %",
      2: "added to your other HP %",
      3: "gold from every source, as its own multiplier",
      4: `more ${escapeHtml(point.name)} from each Boost`,
      5: "EXP from every source, as its own multiplier",
      6: "damage to normal monsters",
      7: "damage to bosses",
    };
    const stats = sortBy(load("ThemeDungeonEventStatData"), "ThemeDungeonBuffType");
    const levels = sortBy(load("ThemeDungeonEventStatLevelData"), "Id");
    const costToTop = stat => sum(levels.filter(row => row.Id <= stat.MaxLevel).map(row => row.Cost));
    const buffTable = columnTable(stats, [
      ["Buff", stat => filled(`THEME_DUNGEON_BUFF_${BUFF_KEYS[stat.ThemeDungeonBuffType]}`, point.name)],
      ["What it raises", stat => where[stat.ThemeDungeonBuffType]],
      ["A level", "r", stat => `+${number(stat.Value)} %`],
      ["Levels", "r", stat => number(stat.MaxLevel)],
      ["At the top", "r", stat => `+${number(stat.Value * stat.MaxLevel)} %`],
      ["Cost to the top", "r", stat => pointAmount(costToTop(stat))],
    ]);
    return {
      buffCount: stats.length,
      firstLevelCost: levels[0].Cost,
      levelCosts: levels.map(row => number(row.Cost)).join(", "),
      buffTime: duration(current.BuffDurationHours, "h"),
      buffTip: filled("THEME_DUNGEON_BOOST_INFO", number(current.BuffDurationHours / HOURS_PER_DAY)),
      allCost: pointAmount(sum(stats.map(costToTop))),
      buffTable,
    };
  }

  // the pass: Score is the shop currency spent
  function pass() {
    const freePass = text("THEME_DUNGEON_FREE_PASS");
    const standardPass = text("THEME_DUNGEON_STANDARD_PASS");
    const premiumPass = text("THEME_DUNGEON_PREMIUM_PASS");
    const rewardOf = kind => row =>
      reward(row[`${kind}RewardType`], row[`${kind}RewardIndex`], row[`${kind}RewardCount`]);
    const passTable = columnTable(sortBy(load("ThemeDungeonEventPassData"), "Score"), [
      ["Level", "r", (row, index) => number(index + 1)],
      ["Points", "r", row => number(row.Score)],
      [freePass, rewardOf("Base")],
      [standardPass, rewardOf("StandardPass")],
      [premiumPass, rewardOf("PremiumPass")],
    ]);
    return { passTitle: text("THEME_DUNGEON_PASS"), freePass, standardPass, premiumPass, passTable };
  }

  // the shops: one per currency; MaxSetCount is how many one purchase can take (ThemeDungeonShopSlot.TryBuy)
  const limitOf = row => {
    if (row.PeriodLimitType === ONCE_PERIOD) return "once";
    if (row.PeriodLimitType === UNLIMITED_PERIOD || !row.MaxBuyCount) return "no limit";
    // a Count limit: the number alone, since what it counts over is not known
    if (row.PeriodLimitType === COUNT_PERIOD) return number(row.MaxBuyCount);
    return `${number(row.MaxBuyCount)} ${periods[row.PeriodLimitType] ?? "in all"}`;
  };
  const shopTable = (costType, money) => {
    const items = load("ThemeDungeonEventShopData").filter(row => row.CostCurrency === costType);
    return columnTable(sortBy(items, "Id"), [
      ["Item", row => reward(row.CurrencyType, row.CurrencyIndex, row.Amount)],
      ["Price", "r", row => noWrap(currencyAmount(money, row.Cost))],
      ["Limit", limitOf],
      ["At once", "r", row => number(row.MaxSetCount)],
    ]);
  };

  return {
    infobox: infobox(escapeHtml(currentName), picture(ticket.icon, "lg", ticket.name)),
    themeTitle: filled("THEME_DUNGEON_TITLE", currentName),
    currentName: escapeHtml(currentName),
    story: escapeHtml(plain(hasText(storyKey) ? storyKey : "THEME_DUNGEON_BOOST_DESC")),
    eventTable,

    ...dungeons(),

    boostName: text("THEME_DUNGEON_BOOST"),
    boostTime: duration(current.BoostDurationMinutes, "min"),
    boostMultiplier: facts.boostMultiplier,
    boostPoints: pointAmount(current.StatPointGet),
    pointBuffName: filled("THEME_DUNGEON_BUFF_STAT_POINT", point.name),

    ...buffs(),

    moneyAName: escapeHtml(moneyA.name),
    moneyBName: escapeHtml(moneyB.name),
    ...pass(),

    shopATitle: filled("THEME_DUNGEON_SHOP", moneyA.name),
    shopATable: shopTable(MONEY_A, moneyA),
    shopBTitle: filled("THEME_DUNGEON_SHOP", moneyB.name),
    shopBTable: shopTable(MONEY_B, moneyB),
  };
}
