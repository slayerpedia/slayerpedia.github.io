// Dragon Valley Season 2's values (dragon-valley-season-2.md writes the words): what the Wandering Merchant sold, how
// the dish of cold resistance slowed the Raid's freezes, and what every season has (builder/groups/valley.mjs).
const SEASON = 2;
const COLD_DISH = 6110;  // the dish of cold resistance (CurrencyTypes)
const FUEL = 6006, DRY_FUEL = 6000;  // the campfire's two fuels (CurrencyTypes): Wet Branch and Branch
// TradeData.Group: 1–8 are the merchant's items (text DRAGON_VALLEY_TRADE_ITEM_<Group>), from 100 on the ingredients
const FIRST_EXCHANGE_GROUP = 100;

export default function (helpers) {
  const { text, hasText, escapeHtml, indexes, sortBy, groupBy, noWrap, columnTable, infobox, currency, number, percent,
    duration } = helpers;
  const valley = helpers.valley();
  const season = valley.season(SEASON);

  // the merchant's trades, by group: the rows of one differ only in what she asks for
  const trades = groupBy(sortBy(season.table("TradeData"), "Group"), "Group");
  const priceColumn = ["Price", ([, rows]) => valley.prices(rows)];
  const limitColumn = ["Limit", ([, [row]]) => noWrap(valley.limit(row))];
  const itemName = item => {
    const key = `DRAGON_VALLEY_TRADE_ITEM_${item}`;
    if (!hasText(key)) throw new Error(`no name for the merchant's item ${item}`);
    return `<b>${text(key)}</b>`;
  };
  const itemEffect = (item, values) =>
    valley.filled(`DRAGON_VALLEY_TRADE_ITEM_DESC_${item}`, values.split(",").map(Number));
  const itemTable = columnTable(trades.filter(([group]) => group < FIRST_EXCHANGE_GROUP), [
    ["Item", ([item]) => itemName(item)],
    ["Effect", ([item, [row]]) => itemEffect(item, row.Value)],
    priceColumn,
    limitColumn,
  ]);
  const exchangeTable = columnTable(trades.filter(([group]) => group >= FIRST_EXCHANGE_GROUP), [
    ["You get", ([, [row]]) => valley.priced(row.CurrencyType, Number(row.Value))],
    priceColumn,
    limitColumn,
  ]);

  // the freezes in the Raid at each 5 levels of the dish: 1 + the resistance times rarer, and as many times shorter
  const coldDish = season.table("CookData").find(dish => dish.CurrencyType === COLD_DISH);
  const { freeze } = helpers.articleFacts("dragon-valley");
  const waterWyvern = valley.text("DRAGON_VALLEY_WYVERN_Water");
  const seconds = value => duration(Number(value.toFixed(1)));
  const coldLevels = indexes(valley.dishLevels / coldDish.MaxAwaken + 1).map(index => index * coldDish.MaxAwaken);
  const resistance = level => coldDish.Value * level;
  const factor = level => 1 + resistance(level) / 100;
  const coldTable = columnTable(coldLevels, [
    ["Levels", "r", level => number(level)],
    ["Resistance", "r", level => percent(resistance(level))],
    ["A freeze every", "r", level => seconds(freeze.every * factor(level))],
    [`Against ${waterWyvern}`, "r", level => seconds(freeze.waterEvery * factor(level))],
    ["Frozen for", "r", level => seconds(freeze.lasts / factor(level))],
  ]);

  return {
    infobox: infobox(valley.title(SEASON), season.look),
    ...season.shared(),
    title: valley.title(SEASON),
    merchantName: valley.text("DRAGON_VALLEY_TRADE"),
    itemTable,
    exchangeTable,

    fuelName: escapeHtml(currency(FUEL).name),
    dryFuelName: escapeHtml(currency(DRY_FUEL).name),
    freezeEvery: seconds(freeze.every),
    freezeWaterEvery: seconds(freeze.waterEvery),
    freezeLasts: seconds(freeze.lasts),
    waterWyvern,
    coldDish: `<b>${escapeHtml(currency(COLD_DISH).name)}</b>`,
    coldTable,
  };
}
