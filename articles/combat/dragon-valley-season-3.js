// Dragon Valley Season 3's values (dragon-valley-season-3.md writes the words): what an appraisal gives by stone, what
// is offered for a gem, each archaeologist's fossil plate and collectibles, and what every season has
// (builder/groups/valley.mjs).
const SEASON = 3;
const GEM = 6205, FOSSIL = 6206, BROKEN_FOSSIL = 6207;  // what an appraisal can give (the gem by its index)
const BROKEN_FOSSIL_NAME = "Broken fossil";  // the game has no name for it
const TRADE_TEXT = "GOODS_NAME_DRAGONVALLEY_ARCHAEOLOGY_TRADE_ITEM_";
// the DragonValleyTradeBuffType of the collectibles that make a stone commoner: their text says how many times as
// common, and the table holds the percent added
const STONE_BONUSES = [11, 12, 13];

export default function (helpers) {
  const { text, groupBy, number, percent, sum, largest, dash, noWrap, columnTable, infobox } = helpers;
  const valley = helpers.valley();
  const season = valley.season(SEASON);
  const archaeologists = season.table("ArchaeologyData");
  const archaeologistName = id => `<b>${text(`DRAGONVALLEY_ARCHAEOLOGIST_${id}`)}</b>`;
  const gemName = index => text(`GOODS_NAME_DRAGONVALLEYGEM_${index}`);

  // the appraisal chances, by stone: a column for each outcome, in the order they appear
  const appraisals = season.table("ArchaeologyIdentifyData");
  const outcomeKey = row => `${row.CurrencyType}:${row.CurrencyIndex}`;
  const outcomeName = ({ CurrencyType: type, CurrencyIndex: index }) => {
    if (type === GEM) return gemName(index);
    if (type === FOSSIL) return valley.text("DRAGONVALLEY_ARCHAEOLOGY_FOSSIL");
    if (type === BROKEN_FOSSIL) return BROKEN_FOSSIL_NAME;
    return valley.priced(type);
  };
  const outcomeChance = (rows, key) => {
    const rate = rows.find(row => outcomeKey(row) === key)?.Rate;
    return rate ? percent(100 * rate / sum(rows.map(row => row.Rate)), 1) : dash;
  };
  const appraisalTable = columnTable(groupBy(appraisals, "StoneType"), [
    ["Stone", ([stone]) => valley.priced(stone)],
    ...groupBy(appraisals, outcomeKey).map(([key, [outcome]]) =>
      [outcomeName(outcome), "r", ([, rows]) => outcomeChance(rows, key)]),
  ]);

  // the gems: the emblems a kept one gives, and the amount of each ingredient an offer can hold
  const gemOffers = rows => {
    const amounts = new Map(rows.flatMap(row =>
      row.RewardCurrencyTypes.map((type, index) => [type, row.RewardCurrencyAmount[index]])));
    return [...amounts].map(([type, amount]) => noWrap(valley.priced(type, amount))).join(", ");
  };
  const gemTable = columnTable(groupBy(season.table("ArchaeologyGemData"), "GemIndex"), [
    ["Gem", ([index]) => gemName(index)],
    ["Hero's Emblems if kept", "r", ([, [row]]) => number(row.Score)],
    ["An offer: two of", ([, rows]) => gemOffers(rows)],
  ]);

  // each archaeologist's fossil plate
  const plateTable = columnTable(archaeologists, [
    ["Archaeologist", row => archaeologistName(row.Id)],
    ["Pieces", "r", row => number(row.FossilPieceCount)],
    ["Each piece", row => valley.filled("DRAGONVALLEY_ARCHAEOLOGY_FOSSIL_BUFF", [row.FossilBuffValue])],
    ["The whole plate", row =>
      valley.filled(`DRAGONVALLEY_ARCHAEOLOGY_FOSSIL_COMPLETE_BUFF_${row.DragonValleyFossilCompleteBuffType}`,
        [row.FossilCompleteBuffValue])],
  ]);

  // the collectibles (one row of the data for each price asked): the text of the nth is the archaeologist's place and
  // the item's
  const trades = season.table("ArchaeologyTradeData");
  const perArchaeologist = largest(trades.map(row => row.ItemIndex));
  const collectibles = archaeologists.flatMap(({ Id: seller }) =>
    groupBy(trades.filter(row => row.ArchaeologyIndex === seller), "ItemIndex").map(([item, rows], index) =>
      ({ seller, isFirst: index === 0, rows, textNumber: (seller - 1) * perArchaeologist + item })));
  const collectibleValue = ({ Value: value, DragonValleyTradeBuffType: type }) =>
    STONE_BONUSES.includes(type) ? (Number(value) + 100) / 100 : Number(value);
  const collectibleTable = columnTable(collectibles, [
    ["Archaeologist", ({ seller, isFirst }) => isFirst ? archaeologistName(seller) : ""],
    ["Collectible", ({ textNumber }) => `<b>${text(`${TRADE_TEXT}${textNumber}`)}</b>`],
    ["Effect", ({ textNumber, rows }) =>
      valley.filled(`${TRADE_TEXT}DESC_${textNumber}`, [collectibleValue(rows[0])])],
    ["Price", ({ rows }) => valley.prices(rows)],
    ["Limit", ({ rows }) => noWrap(valley.limit(rows[0]))],
  ]);

  return {
    infobox: infobox(valley.title(SEASON), season.look),
    ...season.shared(),
    title: valley.title(SEASON),
    archaeologistName: valley.text("DRAGONVALLEY_ARCHAEOLOGIST"),
    appraisalTable,
    gemTable,
    fossilScore: number(season.settings.FossilScore),
    plateName: valley.text("DRAGONVALLEY_ARCHAEOLOGY_FOSSIL_PLATE"),
    plateTable,
    collectibleCount: perArchaeologist,
    collectibleTable,

    specialBoxes: season.specialBoxes(),
    traceTable: season.traceTable(),
  };
}
