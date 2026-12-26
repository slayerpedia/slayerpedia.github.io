// The Events hub's values (events.md writes the words): what is running now and every other event, by
// kind, each kind linking to its own article. The seasonal events' shops, passes, look shops and packages are only
// counted here. `facts` names the one-off events no event table holds (facts/events.json oneOff), found by the products
// the shop sold for them. Events have no unlock condition. The kinds, names and minigames come from helpers.events().
// An event's name is its text, with the year from the type's name where the text has none.
const FIRST_SKILL_EVENT_TYPE = 500;
const SKILL_CARD = 102;  // CurrencyTypes value

export default function (helpers, facts) {
  const { text, hasText, oneLine, escapeHtml, sortBy, groupBy, indexes, sum, largest, number, percent, duration, noWrap,
    list, columnTable, box, infobox, picture, load, currency, reward, rewards, money, link } = helpers;
  const events = helpers.events();
  const eventNames = events.names();
  const { seasonal, current } = events.seasonal();
  const { gameOf } = events.games();
  const nowMark = isNow => isNow ? " (now)" : "";

  // the skill events, newest first: the bingo ones and the first ones each have an article, with an id on each's row
  const skillEvents = sortBy(load("SeasonSkillBaseData"), row => -row.EventType)
    .filter(row => row.EventType >= FIRST_SKILL_EVENT_TYPE);
  const currentSkillEvent = skillEvents.find(row => row.Active);
  const isBingo = row => eventNames.isBingo(row.EventType);
  const skillTitle = row => escapeHtml(eventNames.skillTitle(row.EventType));
  const skillLink = row => {
    const target = isBingo(row) ? `bingo-events#bingo-${row.EventType}` : `skill-events#skill-${row.EventType}`;
    return link(target, skillTitle(row)) + nowMark(row === currentSkillEvent);
  };
  const bingoEvents = skillEvents.filter(isBingo);
  const earlierSkillEvents = skillEvents.filter(row => !isBingo(row));

  // the theme dungeons, newest first
  const dungeonEvents = sortBy(load("ThemeDungeonEventBaseData"), row => -row.EventType);
  const currentDungeon = dungeonEvents.find(row => row.Active);
  const dungeonLink = row => link("dungeon-events", escapeHtml(eventNames.dungeonName(row.EventType)));

  // what runs now: the seasonal event (Active and Main), the skill or bingo event and the theme dungeon marked Active
  function runningNow() {
    const game = gameOf.get(current.EventType);
    const gameClause = game ? `, with its minigame ${escapeHtml(game.name)}` : "";
    const [skillArticle, skillKind] = isBingo(currentSkillEvent)
      ? ["bingo-events", "bingo event"] : ["skill-events", "skill event"];
    const skillNames = currentSkillEvent.SkillIndex.map(id => text(`SKILL_NAME_${id}`)).join(", ");
    const seasonalLink = link("seasonal-events#now", eventNames.eventLabel(current.EventType));
    const currentSkillLink = link(skillArticle, skillTitle(currentSkillEvent));
    return `<ul>
<li><b>${seasonalLink}</b>, the seasonal event${gameClause}.</li>
<li><b>${currentSkillLink}</b>, the ${skillKind}, with the event skills ${skillNames}.</li>
<li><b>${dungeonLink(currentDungeon)}</b>, the dungeon event.</li>
</ul>`;
  }

  // every seasonal event, newest first, linking to it in full in the Seasonal Events article
  function seasonalEvents() {
    const shop = events.rows("EventShopData"), pass = load("EventPassRewardData"), looks = load("EventSkinShopData");
    const stepUp = load("EventStepUpPackageRewardData"), special = load("EventSpecialPackageRewardData");
    const attendance = load("EventAttendanceBaseData");
    const rowsOf = (rows, type) => rows.filter(row => row.EventType === type);
    const eventLink = event => {
      const isNow = event === current;
      const target = isNow ? "now" : `event-${event.EventType}`;
      const label = link(`seasonal-events#${target}`, eventNames.eventLabel(event.EventType));
      return `${label}${isNow ? " <b>(now)</b>" : ""}`;
    };
    const passSummary = event => {
      const levels = pass.filter(row => row.ProductType === event.EventPassProductType);
      return levels.length ? `${number(levels.length)} / ${number(largest(levels.map(row => row.Score)))}` : "–";
    };
    const extras = ({ EventType: type, StepUpPackageEventType: stepUpType }) => [
      stepUpType && rowsOf(stepUp, stepUpType).length ? "step-up package" : "",
      rowsOf(special, type).length ? "special package" : "",
      rowsOf(attendance, type).length ? "attendance" : "",
    ].filter(Boolean).join(", ");
    return columnTable(seasonal, [
      ["Event", eventLink],
      ["Shop currency", event => event.ShopCurrency ? reward(event.ShopCurrency) : "–"],
      ["Shop items", "r", event => number(rowsOf(shop, event.EventType).length)],
      ["Pass", "r", passSummary],
      ["Looks", "r", event => number(rowsOf(looks, event.EventType).length)],
      ["Minigame", event => escapeHtml(gameOf.get(event.EventType)?.name ?? "–")],
      ["Also", event => extras(event) || "–"],
    ]);
  }

  // Dimensional Invasion's shop: each slot shows one of its items, by weight (Rate); a refresh is free a few times,
  // then costs ShopPricePerRefresh × (refreshes past the free ones + 1), up to ShopMaxPricePerRefresh
  function dimensionStoneShop() {
    const stoneShop = load("SeasonRankingShopData"), seasonShop = load("SeasonRankingSeasonProductData");
    const [config] = load("SeasonRankingPlayConfigData");
    const { ShopPricePerRefresh: refreshStep, ShopMaxPricePerRefresh: maxRefresh } = config;
    const slots = groupBy(sortBy(stoneShop, "Slot"), "Slot");
    const giveItem = (item, amount) => reward(item.CurrencyType, item.CurrencyIndex, amount);
    const priceOf = item => noWrap(reward(item.CostCurrency, 0, item.Price));

    // items of a slot alike in price, amount and weight share a row ("each" chance)
    const alike = item => [item.Price, item.ProductAmount[0], item.Rate, item.CurrencyType === SKILL_CARD].join("|");
    const stoneRows = slots.flatMap(([slot, items]) => {
      const totalRate = sum(items.map(item => item.Rate));
      return groupBy(items, alike).map(([, group], index) =>
        ({ group, item: group[0], slot: index ? "" : number(slot), chance: 100 * group[0].Rate / totalRate }));
    });
    const itemsOf = ({ group, item }) => group.length === 1 ? giveItem(item, item.ProductAmount[0])
      : `${number(item.ProductAmount[0])} of one of: ${group.map(each => giveItem(each)).join(", ")}`;
    const seasonItems = seasonShop.map(row =>
      `${giveItem(row, row.ProductAmount[0])} for ${priceOf(row)}, buy limit ${number(row.MaxBuyCount)}`);
    return {
      rankingTitle: text("SEASON_RANKING_TITLE"),
      invasionTime: duration(facts.invasionTime),
      stone: currency(stoneShop[0].CostCurrency),
      shopInfo: box("game", "The game says", escapeHtml(oneLine("SEASON_RANKING_SHOP_INFO_002"))),
      slotCount: slots.length,
      freeRefreshes: config.ShopFreeRefreshCount,
      refreshSteps: indexes(Math.ceil(maxRefresh / refreshStep))
        .map(index => number(Math.min(refreshStep * (index + 1), maxRefresh))).join(", "),
      refreshCurrency: currency(config.ShopRefreshCurrencyTypes),
      maxRefresh,
      stoneTable: columnTable(stoneRows, [
        ["Slot", "r", row => row.slot],
        ["Item", itemsOf],
        ["Price", "r", ({ item }) => priceOf(item)],
        ["Chance in slot", "r", ({ group, chance }) => percent(chance, 1) + (group.length > 1 ? " each" : "")],
      ]),
      seasonLabel: text("SEASON_RANKING_SHOP_SEASON"),
      seasonItems: seasonItems.join("; "),
    };
  }

  // a one-off event: its text and the products the shop sold for it
  function oneOffEvent(oneOff) {
    const productName = product => {
      const titleKey = `${product.ProductName}_TITLE`;
      return hasText(titleKey) ? text(titleKey) : escapeHtml(product.ProductName);
    };
    const gives = product => {
      const goods = load("ProductRewardData").byId(product.GoodsType);
      return rewards(goods.CurrencyType, goods.CurrencyIndex, goods.CurrencyAmount).join("<br>");
    };
    const packTable = columnTable(oneOff.products.map(id => load("ProductBaseData").byId(id)), [
      ["Pack", product => `<b>${productName(product)}</b>`],
      ["Price", "r", product => money(product.Price)],
      ["Limit", product => product.MaxBuyCount ? `${number(product.MaxBuyCount)} in all` : "no limit"],
      ["Gives", gives],
    ]);
    const when = oneOff.when ? ` in ${escapeHtml(oneOff.when)}` : "";
    return `<h2>${text(oneOff.title)}</h2>
<p>A one-off event${when}: the game gave out the <b>${text(oneOff.gift)}</b> ("${text(oneOff.giftTitle)}"), \
and the shop sold a pack for it, once per account:</p>
${packTable}`;
  }

  const shopCurrency = currency(current.ShopCurrency);
  return {
    infobox: infobox("Events", picture(shopCurrency.icon, "lg", shopCurrency.name)),
    seasonalName: eventNames.eventLabel(current.EventType),
    nowList: runningNow(),
    kindList: list(events.kinds.map(([key, title, what]) =>
      `${link(key, `<b>${escapeHtml(title)}</b>`)}: ${escapeHtml(what)}.`)),
    seasonalTable: seasonalEvents(),
    bingoCount: bingoEvents.length,
    bingoList: bingoEvents.map(skillLink).join(", "),
    skillCount: earlierSkillEvents.length,
    skillList: earlierSkillEvents.map(skillLink).join(", "),
    dungeonCount: dungeonEvents.length,
    dungeonList: dungeonEvents.map(row => dungeonLink(row) + nowMark(row === currentDungeon)).join(", "),
    ...dimensionStoneShop(),
    oneOffEvents: facts.oneOff.map(oneOffEvent).join("\n"),
  };
}
