// The Shop's values (shop.md writes the words): everything sold for money, the Golden Key shop, the exchanges for the
// game's own currencies, and a count of the shops other articles show. `facts` holds the constants no table has
// (facts/shop.json). Prices are in Korean won.
const DIAMOND = 1, EMERALD = 7, GOLDEN_KEY = 9, PAID_DIAMOND = 21, PAID_EMERALD = 22;  // CurrencyTypes values
const RELIC = 121;  // a relic reward
const FIRST_CHEST = 130, LAST_CHEST = 132;  // random chest rewards
const FIRST_FAMILIAR = 160, LAST_FAMILIAR = 179;  // familiar rewards
const FIRST_LOOK = 60, LAST_LOOK = 70;  // the looks (hat … companion look)
const SKILL_CARD = 102, SELECT_ITEM = 104;  // a skill card, a selection or random tome
const LEVEL = 1, STAGE = 2, PROMOTION = 3;  // PurchaseLimitTypes: what opens a product
// PeriodLimitType: how a limit renews (4 is a count over a span not known, 5 has none, 6 is once)
const PERIOD = { 0: "in all", 1: "a day", 2: "a week", 3: "a month" };
const COUNT = 4, NO_LIMIT = 5, ONCE = 6;
const PER_WON = 1000;  // the value comparisons are per ₩1,000
// what the selection tomes give, by their CurrencyType
const TOME_KINDS = { [SKILL_CARD]: "skill card", 105: "spirit" };
// what the other shops sell, by reward type (the rest are named by their currency)
const SOLD_KINDS = { 7000: "beasts", 130: "chests", [SELECT_ITEM]: "selection tomes", [SKILL_CARD]: "skill cards",
  9002: "fishing rods", 0: "" };
const MOST_KINDS = 8;  // kinds named in a row of the other shops' table
const VALLEY_TRADES = [[2, "TradeData"], [3, "TradeData"], [3, "ArchaeologyTradeData"], [5, "TradeData"]];  // by season

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, padded, gameText, escapeHtml, picture, number, table, columnTable, fold,
    infobox, load, currency, currencyAmount, reward, noWrap, dim, styled, money, official, artPath, largest, extent,
    link, spiritLink, familiarLink, promotionLink, skillName } = helpers;
  const products = load("ProductBaseData"), contents = load("ProductRewardData"), store = load("StoreBaseData");
  const diamond = currency(DIAMOND), emerald = currency(EMERALD), goldenKey = currency(GOLDEN_KEY);

  // one reward: the shared reward helper, plus the kinds it doesn't name: a spirit of a grade (index: the spirit), a
  // relic, a random chest, a familiar (its index is left out: what it means is not known)
  function give(type, index, amount) {
    const count = amount ? `${number(amount)} × ` : "";
    const pictured = rows => picture(artPath(rows, "Id", index), "ic") + count + text(rows.byId(index).Name);
    const spiritGrade = facts.spiritGrade[type];
    if (spiritGrade !== undefined) {
      const note = dim(`(${text(`MAIN_GRADE_${spiritGrade}`)} spirit)`);
      return styled("rw", `${count}${spiritLink(index)} ${note}`);
    }
    if (type === RELIC) return styled("rw", `${pictured(load("ArtifactBaseData"))} ${dim("(relic)")}`);
    if (type >= FIRST_CHEST && type <= LAST_CHEST) return styled("rw", pictured(load("RandomRewardBoxBoxData")));
    if (type >= FIRST_FAMILIAR && type <= LAST_FAMILIAR) {
      const familiar = load("DemonBaseData").find(row => row.CurrencyTypes === type);
      return styled("rw", `${count}${familiarLink(familiar.Id)} ${dim("(familiar)")}`);
    }
    return reward(type, index, amount);
  }
  const costHtml = (type, amount) => noWrap(give(type, 0, amount));
  function limit({ PeriodLimitType: period, MaxBuyCount: most }) {
    if (period === ONCE) return "once";
    if (period === NO_LIMIT || !most) return dim("no limit");
    return period === COUNT ? number(most) : `${number(most)} ${PERIOD[period]}`;
  }

  // a product's facts. The paid diamonds and emeralds in its contents only mark how many of the diamonds or emeralds
  // count as bought. A pass has no contents list: its rewards are a pass table
  const isPaidCount = type => type === PAID_DIAMOND || type === PAID_EMERALD;
  const contentOf = product => contents.find(row => row.Id === product.GoodsType && product.GoodsType);
  function amountOf(product, type) {
    const { CurrencyType, CurrencyAmount } = contentOf(product);
    return CurrencyAmount[CurrencyType.indexOf(type)] ?? 0;
  }
  function productName(product) {
    if (facts.names[product.Id]) return `${escapeHtml(facts.names[product.Id])}*`;
    if (product.PurchaseLimitTypes === PROMOTION && /PROMTION_PASS/.test(product.ProductName)) {
      const promotion = gameText(`PLAYER_CLASS_TITLE_${padded(product.PurchaseLimitIndex, 3)}`);
      return escapeHtml(gameText("PROMOTION_PASS_TITLE").replace("{0}", promotion));
    }
    return text(product.ProductName);
  }
  const boldName = product => `<b>${productName(product)}</b>`;
  const price = won => won ? noWrap(money(won)) : "free";
  const keyCount = count => noWrap(`${picture(goldenKey.icon)}${number(count)}`);
  const keysOf = product => product.MileageAmount ? keyCount(product.MileageAmount) : dim("–");
  const perWon = (amount, product) => amount * PER_WON / product.Price;

  // the products in groups, by what the data says about each, the cheapest first
  const sortedProducts = sortBy(sortBy(products, "Id"), "Price");
  const isEvent = product => product.PackageType === 2 || product.PackageType === 3
    || facts.eventKeys.some(prefix => product.ProductName.startsWith(prefix));
  const givesOnly = (product, type) => contentOf(product)?.CurrencyType.every(each =>
    each === type || isPaidCount(each));
  function groupOf(product) {
    if (isEvent(product)) return "event";
    if (givesOnly(product, DIAMOND)) return "diamond";
    if (givesOnly(product, EMERALD)) return "emerald";
    if (product.PurchaseLimitTypes === STAGE) return "stage";
    if (product.PurchaseLimitTypes === LEVEL) return "level";
    if (!contentOf(product) && !product.IsFree) return "pass";
    return product.hasValueLabel ? "special" : "shop";
  }
  const productsIn = group => sortedProducts.filter(product => groupOf(product) === group);

  // the diamond and emerald packs
  function currencyPacks() {
    const diamondPacks = productsIn("diamond"), emeraldPacks = productsIn("emerald");
    const packTable = (packs, type) => columnTable(packs, [
      ["Product", productName],
      ["Gives", "r", product => currencyAmount(currency(type), amountOf(product, type))],
      ["Price", "r", product => price(product.Price)],
      ["Golden Keys", "r", keysOf],
      ["Per ₩1,000", "r", product => [number(Math.round(perWon(amountOf(product, type), product))), "r hi"]],
    ]);
    const givesDouble = type => product => {
      const named = Number(gameText(product.ProductName).replace(/[^0-9]/g, ""));
      return named && amountOf(product, type) === 2 * named;
    };
    const doubled = [...diamondPacks.filter(givesDouble(DIAMOND)), ...emeraldPacks.filter(givesDouble(EMERALD))];
    if (!doubled.length) throw new Error("shop: no pack gives twice the amount in its name");
    const topPack = diamondPacks.at(-1);
    return {
      doubledPacks: doubled.map(boldName).join(", "),
      diamondTable: packTable(diamondPacks, DIAMOND),
      emeraldTable: packTable(emeraldPacks, EMERALD),
      paidDiamondName: escapeHtml(currency(PAID_DIAMOND).name),
      topPackName: text(topPack.ProductName),
      topPackPaid: amountOf(topPack, PAID_DIAMOND),
    };
  }

  // the packages: the shop's own, the discounted ones, and those a stage or a level opens
  function packages() {
    function gives(product) {
      const content = contentOf(product);
      if (!content) return "";
      const lines = content.CurrencyType.map((type, position) => isPaidCount(type) ? ""
        : give(type, content.CurrencyIndex[position] ?? 0, content.CurrencyAmount[position]));
      if (content.AdDelete) lines.push("<b>no more ads</b>");
      return lines.filter(Boolean).join("<br>");
    }
    // a discount label: its percentage
    const sale = ({ hasValueLabel, LabelValue }) => hasValueLabel && LabelValue > 0 && LabelValue < 100
      ? `<br>${dim(`−${number(LabelValue)} %`)}` : "";
    const packageTable = (rows, ...extraColumns) => columnTable(rows, [
      ["Product", boldName],
      ...extraColumns,
      ["Price", "r", product => price(product.Price) + sale(product)],
      ["Limit", limit],
      ["Golden Keys", "r", keysOf],
      ["Gives", gives],
    ]);
    const openedAt = group => sortBy(productsIn(group), "PurchaseLimitIndex");
    const opensColumn = head => [head, "r", product => number(product.PurchaseLimitIndex)];
    const free = sortedProducts.filter(product => product.IsFree && !isEvent(product));
    if (!free.length) throw new Error("shop: no free package");
    return {
      freeProducts: free.map(boldName).join(", "),
      freeVerb: free.length > 1 ? "are" : "is",
      shopTable: packageTable(productsIn("shop")),
      specialTable: packageTable(productsIn("special")),
      stageTable: packageTable(openedAt("stage"), opensColumn("Stage")),
      levelTable: packageTable(openedAt("level"), opensColumn("Level")),
    };
  }

  // the passes: what each adds over the free track, step by step
  function passes() {
    const trackTable = (rows, scoreColumn) => columnTable(rows, [
      scoreColumn,
      ["Free", row => give(row.BaseRewardType, row.BaseRewardIndex, row.BaseRewardCount)],
      ["With the pass", row => give(row.PassRewardType, row.PassRewardIndex, row.PassRewardCount)],
    ]);
    // a promotion pass's question, and the skills that answer it
    function questionAndAnswer({ ProductType: pass, QuestionNumber: question }) {
      const quiz = load("PromotionPassQuizData")
        .find(row => row.ProductType === pass && row.QuestionNumber === question);
      const answers = quiz.Answers.map(choice => skillName(quiz.Choices[choice]));
      return `${text(quiz.Question)}<br><b>${answers.join(", ")}</b>`;
    }
    function track(product) {
      const questions = load("PromotionPassRewardData").filter(row => row.ProductType === product.Id);
      if (questions.length) {
        return trackTable(sortBy(questions, "QuestionNumber"), ["Question", questionAndAnswer]);
      }
      const tableName = facts.passTables[product.Id];
      return tableName ? trackTable(sortBy(load(tableName), "Score"), ["Points", "r", row => number(row.Score)]) : "";
    }
    function needs({ PurchaseLimitTypes: kind, PurchaseLimitIndex: value }) {
      if (kind === LEVEL) return `level ${number(value)}`;
      if (kind === STAGE) return `stage ${number(value)}`;
      return kind === PROMOTION ? `the ${promotionLink(value)} promotion` : "";
    }
    // passes sharing one track (a discounted copy) are shown once, at the full price, with the copies' prices
    const sameTrack = groupBy(productsIn("pass"), product => facts.passTables[product.Id] ?? product.Id);
    return sameTrack.map(([, copies]) => {
      const fullPrice = largest(copies.map(copy => copy.Price));
      const product = copies.find(copy => copy.Price === fullPrice);
      const discounted = copies.filter(copy => copy !== product)
        .map(copy => ` (${price(copy.Price)} in a discounted copy)`).join("");
      const lines = [`<b>Price</b> ${price(product.Price)}${discounted}`, `<b>Golden Keys</b> ${keysOf(product)}`];
      if (needs(product)) lines.push(`<b>Sold</b> once you reach ${needs(product)}`);
      return fold(productName(product), lines.join("<br>") + track(product), true);
    });
  }

  // the Golden Key shop: the store rows paid in Golden Keys
  const isKeyRow = row => row.ConsumeType[0] === GOLDEN_KEY;
  const storeGives = ["Gives", row => give(row.RewardType[0], row.RewardIndex[0], row.RewardAmount[0])];
  function goldenKeys() {
    const [fewestKeys, mostKeys] = extent(products.filter(product => product.MileageAmount && product.Price)
      .map(product => perWon(product.MileageAmount, product)));
    return {
      goldenKeyText: text("KEY_0788"),
      keysLow: Math.floor(fewestKeys),
      keysHigh: Math.ceil(mostKeys),
      keyShopTable: columnTable(sortBy(store.filter(isKeyRow), row => row.ConsumeAmount[0]), [
        storeGives,
        ["Costs", "r", row => keyCount(row.ConsumeAmount[0])],
        ["Limit", limit],
      ]),
      chestRates: official("Random Reward Chest Rates").link("posted chest rates"),
    };
  }

  // the Emerald exchange: the store rows not paid in Golden Keys; a row may ask for several currencies at once
  function exchange() {
    const rows = sortBy(store.filter(row => !isKeyRow(row)), "Id");
    const costs = row => row.ConsumeType.map((type, position) => costHtml(type, row.ConsumeAmount[position]));
    const emotes = load("EmoticonPurchaseData");
    const emoteNames = emotes.flatMap(row => row.EmoticonIndex)
      .map(index => `<b>${text(`EMOTICON_NAME_${padded(index, 4)}`)}</b>`);
    return {
      exchangeTitle: text("KEY_0474"),
      exchangeLevel: largest(store.map(row => row.LevelLimit)),
      emerald,
      exchangeFirstCosts: number(rows[0].ConsumeType.length),
      exchangeTable: columnTable(rows, [
        storeGives,
        ["Costs", "r", row => costs(row).join(" + ")],
        ["Limit", limit],
        ["Needs", row => row.LevelLimit ? `level ${number(row.LevelLimit)}` : ""],
      ]),
      emotePurchaseText: text("EMOTICON_PURCHASE_ALARM"),
      emoteCount: emoteNames.length,
      emoteCost: costHtml(emotes[0].PurchaseType, emotes[0].PurchasePrice),
      emoteNames: emoteNames.join(", "),
    };
  }

  // every shop item paid in a game currency, in one shape: which shop, what it gives (type, index), what it costs
  const offersOf = (shop, rows, shape) => rows.map(row => ({ shop, ...shape(row) }));
  const storeOffer = row => ({ type: row.RewardType[0], index: row.RewardIndex[0], cost: row.ConsumeType[0],
    price: row.ConsumeAmount[0] });
  const plainOffer = row => ({ type: row.CurrencyType, index: row.CurrencyIndex, cost: row.NeedCurrencyType,
    price: row.Cost });
  const eventOffer = row => ({ type: row.CurrencyType, index: row.CurrencyIndex, cost: row.CostCurrency,
    price: row.Price });
  const dungeonOffer = row => ({ ...eventOffer(row), price: row.Cost });
  const offers = [
    ...offersOf("store", store, storeOffer),
    ...offersOf("beast", load("BeastShopData"), plainOffer),
    ...offersOf("guild", load("GuildShopData"), plainOffer),
    ...offersOf("fish", load("FishingShopData"), plainOffer),
    ...offersOf("event", load("EventShopData"), eventOffer),
    ...offersOf("invasion", load("SeasonRankingShopData"), eventOffer),
    ...offersOf("invasion", load("SeasonRankingSeasonProductData"), eventOffer),
    ...offersOf("theme", load("ThemeDungeonEventShopData"), dungeonOffer),
  ];
  const shopLinks = {
    store: link("#exchange", text("KEY_0474")),
    beast: link("beast", "the beast shop"),
    guild: link("guild", text("GUILD_TEMP_54")),
    fish: link("fishing", "the fishing shop"),
    event: link("seasonal-events", "event shops"),
    invasion: link("events#dimension-stone-shop", "the Dimension Stone shop"),
    theme: link("dungeon-events", "the dungeon event shops"),
  };

  // the selection and random tomes: what each is, and every shop that sells it (and any package holding it)
  function tomeTable() {
    // a shop's price (a range if several), or for the event shops how many events sold it
    function priceIn(shopOffers) {
      const currencies = unique(shopOffers.map(offer => offer.cost));
      if (currencies.length > 1) return `${number(shopOffers.length)} events`;
      const [lowest, highest] = extent(shopOffers.map(offer => offer.price));
      const from = lowest === highest ? "" : `${number(lowest)}–`;
      return from + costHtml(currencies[0], highest);
    }
    const holds = id => content => content.CurrencyType.some((type, position) =>
      type === SELECT_ITEM && content.CurrencyIndex[position] === id);
    function soldIn({ Id }) {
      const tomeOffers = offers.filter(offer => offer.type === SELECT_ITEM && offer.index === Id);
      const places = groupBy(tomeOffers, "shop").map(([shop, rows]) => `${shopLinks[shop]} (${priceIn(rows)})`);
      if (contents.some(holds(Id))) places.push("packages");
      return places.join(", ") || dim("no shop");
    }
    const tomes = load("SelectItemBaseData");
    const kind = tome => `${text(`MAIN_GRADE_${tome.GradeType}`)} ${TOME_KINDS[tome.CurrencyType] ?? ""}`;
    return columnTable(tomes, [
      ["Item", tome => `${picture(artPath(tomes, "Id", tome.Id), "ic", gameText(tome.Desc))}<b>${text(tome.Name)}</b>`],
      ["Gives", tome => noWrap(`${kind(tome)}, ${tome.Random ? "random" : "your pick"}`)],
      ["Sold in", soldIn],
    ]);
  }

  // the shops other articles show: how many items, paid in what, selling what kinds of thing
  function otherShops() {
    const kindOf = type => type >= FIRST_LOOK && type <= LAST_LOOK ? "looks" : SOLD_KINDS[type] ?? give(type);
    function kindsText(types) {
      const kinds = unique(types.map(kindOf)).filter(Boolean);
      const named = kinds.slice(0, MOST_KINDS).join(", ");
      return kinds.length > MOST_KINDS ? `${named} and ${number(kinds.length - MOST_KINDS)} more` : named;
    }
    function paidIn(types) {
      const names = unique(types).map(type => give(type));
      return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names.join("");
    }
    const offersIn = shop => offers.filter(offer => offer.shop === shop);
    const shopRow = (shop, rows, paid) => [shopLinks[shop], number(rows.length), paid,
      kindsText(rows.map(offer => offer.type))];
    const ownCurrency = ["beast", "guild", "fish", "theme", "invasion"].filter(shop => offersIn(shop).length)
      .map(shop => shopRow(shop, offersIn(shop), paidIn(offersIn(shop).map(offer => offer.cost))));
    const eventCurrencies = unique(offersIn("event").map(offer => offer.cost)).length;

    const trades = VALLEY_TRADES.flatMap(([season, tableName]) => helpers.valley().season(season).table(tableName));
    const tradeKinds = kindsText(trades.map(row => row.CurrencyType).filter(Boolean));
    const buffs = trades.some(row => !row.CurrencyType) ? ", and buffs" : "";
    return table(["Shop", ["Items", "r"], "Paid in", "Sells"], [
      ...ownCurrency,
      shopRow("event", offersIn("event"), `each event's own currency (${number(eventCurrencies)} in all)`),
      [link("seasonal-events", "event look shops"), number(load("EventSkinShopData").length),
        "each event's own currency", "looks"],
      [link("dragon-valley", "Dragon Valley trades"), number(trades.length),
        paidIn(trades.flatMap(row => row.MaterialCurrencyTypes)), tradeKinds + buffs],
    ]);
  }

  // the event products, without what they give
  const eventTable = () => columnTable(productsIn("event"), [
    ["Product", boldName],
    ["Price", "r", product => price(product.Price)],
    ["Limit", limit],
    ["Golden Keys", "r", keysOf],
  ]);

  return {
    infobox: infobox(text("KEY_0686"), picture(diamond.icon, "lg")),
    name: text("KEY_220802_012"),
    diamondName: escapeHtml(diamond.name),
    emeraldName: escapeHtml(emerald.name),
    goldenKey: currencyAmount(goldenKey),
    ...currencyPacks(),
    ...packages(),
    passes: passes(),
    ...goldenKeys(),
    ...exchange(),
    tomeTable: tomeTable(),
    otherShops: otherShops(),
    eventTable: eventTable(),
  };
}
