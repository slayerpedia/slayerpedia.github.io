// The Dimensional Rift's values (dimensional-rift.md writes the words): the weekly ranking battle against one huge boss
// whose HP comes in ever larger bars, the boss rotating each week between Destructionist, Devouritionist and Origin of
// Chaos. `facts` holds the constants no table has (facts/dimensional-rift.json).
const FEATHER_CURRENCY = 19;  // CurrencyTypes: Purple Feather
const CUBE_CURRENCY = 6;  // CurrencyTypes: the currency a fight gives
const FEATHER_CAP_TYPE = 8;  // UpdateMaxValueBaseData UpdateMaxValueType: the most Purple Feathers one can hold
const BAR_MARKS = [1, 2, 10, 25, 50, 100, 150, 200, 300];  // the bars the HP table shows
const WEEKS_SHOWN = 7;  // the weeks from the current one that the schedule lists
const DAY_MILLISECONDS = 864e5;

export default function (helpers, facts) {
  const { text, sortBy, groupBy, spendChoices, wordList, padded, largest, escapeHtml, number, percent, duration,
    columnTable, gallery, dash, dim, noWrap, infobox, load, currency, currencyAmount, promotionLink } = helpers;
  const { name, weeks, bosses, bossName, bossPicture, hpAt } = helpers.rift();
  const feather = currency(FEATHER_CURRENCY);

  // the HP of some bars, the same score for every boss
  const barTable = columnTable(BAR_MARKS, [
    ["Bar", "r", bar => number(bar)],
    ...bosses.map(boss =>
      [noWrap(`${bossPicture(boss, 22)} ${bossName(boss)}`), "r", bar => number(hpAt(boss, bar))]),
    ["Score", "r", bar => number(bar * facts.scoreLine)],
  ]);

  // the weeks: each turn's end, its start the end of the one before (the first starts as long before its end as the
  // next turn lasts)
  const toDate = time => new Date(String(time).replace(" ", "T").replace(" +00:00", "Z"));
  const ends = sortBy(weeks, "Id").map(row => toDate(row.EndTime));
  const firstLength = ends[1] ? ends[1] - ends[0] : 7 * DAY_MILLISECONDS;
  const turns = sortBy(weeks, "Id").map((row, index) => ({ boss: row.BossIndex, end: ends[index],
    start: index ? ends[index - 1] : new Date(ends[0] - firstLength) }));
  const now = new Date();
  const currentIndex = turns.findIndex(turn => turn.end > now);
  const upcoming = currentIndex >= 0 ? turns.slice(currentIndex, currentIndex + WEEKS_SHOWN) : [];
  const [thisWeek] = upcoming;

  function schedule() {
    const dayText = date => escapeHtml(date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric",
      month: "short", year: "numeric", timeZone: "UTC" }));
    const hourText = date => `${padded(date.getUTCHours(), 2)}:${padded(date.getUTCMinutes(), 2)} UTC`;
    const turnDays = turn => Math.round((turn.end - turn.start) / DAY_MILLISECONDS);
    // the last boss to join (the groups are in the order of their first turns), and the first turn from which every
    // turn lasts a week
    const [, [joined]] = groupBy(turns, "boss").at(-1);
    const weekly = turns.find((turn, index) => turns.slice(index).every(later => turnDays(later) === 7)) ?? turns[0];
    const bossCell = (turn, index) =>
      noWrap(`${bossPicture(turn.boss, 26)} <b>${bossName(turn.boss)}</b>${index === 0 ? ` ${dim("(now)")}` : ""}`);
    const weekTable = columnTable(upcoming, [
      ["Week (UTC)", turn => noWrap(`${dayText(turn.start)} – ${dayText(turn.end)}`)],
      ["Boss", bossCell],
    ]);
    return {
      changeHour: hourText((thisWeek ?? turns[0]).end),
      bossOrder: bosses.map(bossName).join(" → "),
      scheduleStart: dayText(turns[0].start),
      joinedStart: dayText(joined.start),
      firstBoss: bossName(bosses[0]),
      secondBoss: bossName(bosses[1]),
      firstTurn: duration(turnDays(turns[0]), "day"),
      joinedBoss: bossName(joined.boss),
      weeklyStart: dayText(weekly.start),
      scheduleEnd: dayText(turns.at(-1).end),
      weekTable: upcoming.length ? weekTable : "",
    };
  }

  // the difficulties: the promotion each needs, the score bonus and the boss's ATK
  const modes = sortBy(load("RankingBattleModeBaseData"), "Id");
  const difficultyTable = columnTable(modes, [
    ["Difficulty", "r", row => number(row.Id + 1)],
    ["Needs promotion", row => row.PlayerClassLimit ? noWrap(promotionLink(row.PlayerClassLimit)) : dim("none")],
    ["Score bonus", "r", row => row.BonusFactor ? `+${percent(row.BonusFactor, 0)}` : dash],
    ["Boss ATK", "r", row => number(facts.atk * Number(row.DmgFactor))],
  ]);

  const infoboxPicture = thisWeek
    ? `${bossPicture(thisWeek.boss, 200)}<br>${dim(`this week: ${bossName(thisWeek.boss)}`)}`
    : bossPicture(bosses[0], 200);
  return {
    infobox: infobox(name, infoboxPicture),
    name,
    bossCount: bosses.length,
    bossList: wordList(bosses.map(boss => `<b>${bossName(boss)}</b>`), "and"),
    time: duration(facts.time),
    charge: duration(facts.charge),
    free: facts.free,
    feather: currencyAmount(feather),

    chargeBars: facts.chargeMax,
    chargeMost: duration(facts.charge * facts.chargeMax),
    firstBarHp: number(facts.hp),
    growth: facts.growth,
    scoreLine: facts.scoreLine,
    scoreExample: number(37 * facts.scoreLine + facts.scoreLine / 2),
    barTable,

    bossGallery: gallery(bosses.map(boss => `${bossPicture(boss, 110)}<br><b>${bossName(boss)}</b>`), 130),
    boss0Name: bossName(0),
    boss1Name: bossName(1),
    boss2Name: bossName(2),
    atkGrowth: percent(facts.atkGrowth[0]),
    growthStart: duration(facts.atkGrowth[2]),

    ...schedule(),

    difficultyCount: largest(modes.map(row => row.Id)) + 1,
    difficultyTable,

    featherName: escapeHtml(feather.name),
    featherChoices: spendChoices(facts.featherChoices),
    featherCap: load("UpdateMaxValueBaseData").find(row => row.UpdateMaxValueType === FEATHER_CAP_TYPE).Value,

    cube: currency(CUBE_CURRENCY),
    bestScore: text("RANKING_BATTLE_BEST_SCORE"),
    topRankers: facts.topRankers,
    rankMail: text("MAIL_RANKING_REWARD_RANK").replace("{0}", "n"),
    percentMail: text("MAIL_RANKING_REWARD_PERCENT").replace("{0}", "n"),
    seasonTitle: text("SEASON_RANKING_TITLE"),
  };
}
