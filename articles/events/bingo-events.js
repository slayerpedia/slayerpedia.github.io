// The Bingo Events values (bingo-events.md writes the words): the skill events in the bingo format, from the Events
// article's firstBingoEvent on (helpers.events().names().isBingo), with their supply boxes, bingo boards, pass and
// rerun look shop, the seasonal element buffs shown in the skill event's window, and the first bingo, the World Cup
// event's. The older skill events are the Skill Events article.

// The seasonal element buffs: SeasonBuffBaseData's damage columns, by element (1 Fire … 4 Earth)
const SEASON_ELEMENTS = [["FireDmg", 1], ["WaterDmg", 2], ["WindDmg", 3], ["EarthDmg", 4]];
// the World Cup bingo's line types
const LINE_NAMES = { 0: "Row", 1: "Column", 2: "Diagonal", 3: "Other diagonal" };
const LINES_WITH_INDEX = 2;  // the line types below this one number their line (row 1, column 2)
const DIAMONDS = 1;  // CurrencyTypes: what the supply boxes cost

export default function (helpers) {
  const { text, gameText, oneLine, escapeHtml, indexes, sortBy, groupBy, number, dim, fold, list, table,
    columnTable, infobox, picture, element, load, currency, reward, rewards, events, anchor } = helpers;
  const { names, periods, skillEventTable } = events();
  const eventNames = names();
  const skillTitle = type => escapeHtml(eventNames.skillTitle(type));

  // every bingo event, newest first
  const bingoEvents = sortBy(load("SeasonSkillBaseData"), row => -row.EventType)
    .filter(row => eventNames.isBingo(row.EventType));
  const currentEvent = bingoEvents.find(row => row.Active);
  const eventName = row => {
    const now = row === currentEvent ? " <b>(now)</b>" : "";
    return anchor(`bingo-${row.EventType}`, skillTitle(row.EventType)) + now;
  };

  // the missions, which pay quills, and the supply boxes
  const quests = load("SeasonSkillQuestData");
  const quillType = quests[0].RewardType;
  const quill = currency(quillType);
  const boxTable = columnTable(load("SeasonSkillPackageData"), [
    ["Box", row => text(row.ProductName)],
    ["Price", "r", row => row.NeedDiamond ? reward(DIAMONDS, 0, row.NeedDiamond) : "free"],
    ["Gives", row => rewards(row.RewardType, row.RewardIndex, row.RewardAmount).join(", ")],
    ["Limit", "r", row => `${number(row.Count)} ${periods[row.PeriodLimitType] ?? ""}`.trim()],
  ]);

  // the bingo: the boards (by how many boards were played before), each a grid of squares' rewards
  const [bingo] = load("SeasonSkillBingoData");
  const boardGrid = squares => {
    const side = Math.round(Math.sqrt(squares.length));
    const cells = sortBy(squares, "SlotIndex").map(square =>
      [reward(square.BingoRewardType, square.BingoRewardIndex, square.BingoRewardCount), "c"]);
    return table(Array(side).fill(""), indexes(side).map(row => cells.slice(row * side, (row + 1) * side)), "grid");
  };
  const boards = groupBy(sortBy(load("SeasonSkillBingoRewardData"), "PlayCount"), "PlayCount");
  const boardFolds = boards.map(([playCount, squares], index) => {
    const andAfter = index === boards.length - 1 ? " and after" : "";
    return fold(`Board ${number(playCount + 1)}${andAfter}`, boardGrid(squares), index === 0);
  });

  // the pass of the event now
  const passRows = load("SeasonSkillPassRewardData")
    .filter(row => row.ProductType === currentEvent.SeasonSkillPassProductType);
  const passTable = columnTable(sortBy(passRows, "OrderNumber"), [
    ["Points", "r", row => number(row.Score)],
    ["Free", row => reward(row.BaseRewardType, row.BaseRewardIndex, row.BaseRewardCount)],
    ["Pass", row => reward(row.PassRewardType, row.PassRewardIndex, row.PassRewardCount)],
  ]);

  // the seasonal element buffs: one element's damage per season (the season is the type's name, SpringBuff …)
  const seasonTable = columnTable(load("SeasonBuffBaseData"), [
    ["Season", row => escapeHtml(eventNames.typeName(row.EventType).replace(/Buff$/, ""))],
    ["Buff", row => SEASON_ELEMENTS.filter(([column]) => row[column])
      .map(([column, type]) => `${element(type)} damage +${number(row[column])}`).join(", ")],
  ]);

  // the rerun look shop: each rerun's looks with their skin coin prices
  const rerunLooks = row => row.RewardTypes.map((type, index) =>
    `${reward(type, row.RewardIndexes[index])} ${dim(number(row.SkinCoinCosts[index]))}`).join("<br>");
  const rerunTable = columnTable(load("SeasonSkillRerunData"), [
    ["From", row => skillTitle(row.RerunEventType)],
    ["Looks", rerunLooks],
    ["Set discount", "r", row => `−${number(row.RerunSetDiscount)} %`],
  ]);

  // the first bingo: the World Cup event's (its texts are lines that start with a dash)
  const [worldCup] = load("EventBinGoConfigData");
  const undashed = line => escapeHtml(line.replace(/^\s*-\s*/, "").trim());
  const lineName = row => {
    const lineNumber = row.LineType < LINES_WITH_INDEX ? ` ${number(row.LineIndex + 1)}` : "";
    return `${LINE_NAMES[row.LineType]}${lineNumber}`;
  };
  const rewardColumn = ["Reward", row => reward(row.RewardCurrency, 0, row.Amount)];

  return {
    infobox: infobox("Bingo Events", picture(quill.icon, "lg", quill.name)),
    quill: reward(quillType),
    eventCount: bingoEvents.length,
    currentTitle: skillTitle(currentEvent.EventType),
    skillDescription: text("SEASONSKILL_DESC").replace(/\.$/, ""),
    eventTable: skillEventTable(bingoEvents, "Bingo event", eventName),

    missionName: text("SEASON_SKILL_MISSION"),
    missionDetail: escapeHtml(oneLine("SEASON_SKILL_MISSION_DETAIL").replace(/\s+-\s+/g, " ")),
    missionChance: text("SEASON_SKILL_MISSION_PROB"),
    missionCount: quests.length,
    boxTable,

    needQuills: number(bingo.NeedPen),
    duplicateGolden: number(bingo.DuplicatedRewardGoldenPen),
    golden: text("GOODS_NAME_SEASON_SKILL_GOLDEN_PEN"),
    needGolden: number(bingo.NeedGoldenPen),
    firstComplete: reward(bingo.FirstCompleteRewardType, bingo.FirstCompleteRewardIndex,
      bingo.FirstCompleteRewardCount),
    laterComplete: reward(bingo.CompleteRewardType, bingo.CompleteRewardIndex, bingo.CompleteRewardCount),
    boards: boardFolds.join(""),

    passDescription: text("SEASON_SKILL_BINGO_PASS_DESC"),
    passTable,
    seasonTable,
    rerunTip: text("SEASON_SKILL_RERUN_TIP"),
    rerunTable,

    worldCupTitle: text("WORLDCUP_EVENT_TITLE"),
    worldCupGuide: undashed(gameText("WORLDCUP_EVENT_BINGO_GUIDE")),
    worldCupRules: list(gameText("WORLDCUP_EVENT_BINGO_DES_002").split("\n").map(undashed).filter(Boolean)),
    worldCupComplete: reward(worldCup.CompleteCurrency, 0, worldCup.CompleteAmount),
    lineTable: columnTable(load("EventBinGoLineRewardData"), [["Line", lineName], rewardColumn]),
    totalTable: columnTable(load("EventBinGoTotalRewardData"), [
      ["Lines", "r", row => number(row.Count)], rewardColumn]),
  };
}
