// The Seasonal Events values (seasonal-events.md writes the words): every seasonal event in full, the one
// running now open, the others folded, each with its minigame (helpers.events().games()). The Hot Time scroll's
// constants are the Events article's facts (facts/events.json hotTime).
const LOGIN_TIME_MISSION = 2;  // EventDailyMissionType whose NeedCount is a time in seconds
const UNLIMITED_PERIOD = 5;  // PeriodLimitType with no limit
const WEAPON_LOOK = 63;  // the reward type of a weapon look
const FIRST_EVENT = 2;  // the EventType of the first seasonal event: only its name is left
const MOST_HASHTAGS = 8;  // hashtags named as examples of the Newbies Welcome list
// the daily buff's four kinds: the column of EventBuffData and the text key naming it
const BUFF_KINDS = [["Gold", "EVENT_BUFF_TYPE_001"], ["Exp", "EVENT_BUFF_TYPE_002"],
  ["UpgradeCube", "EVENT_BUFF_TYPE_003"], ["Soul", "EVENT_BUFF_TYPE_004"]];

export default function (helpers) {
  const { text, gameText, hasText, firstLine, oneLine, unique, sortBy, escapeHtml, number, duration, noWrap,
    percent, sum, columnTable, infobox, picture, load, currency, currencyAmount, currencyIcon, reward, articleFacts,
    fold } = helpers;
  const events = helpers.events();
  const eventNames = events.names();
  const { seasonal, current } = events.seasonal();
  const { games, gameOf, html: gameHtml } = events.games();
  const facts = articleFacts("events");
  const rowsOf = (name, type) => events.rows(name).filter(row => row.EventType === type);

  // The parts of an event, each { title, html }; html is "" when the event has none
  const part = (title, rows, html) => ({ title, html: rows.length ? html() : "" });
  // a title or text of the event's own, or the general one when the event has none
  const textOrElse = (key, fallback) => hasText(key) ? text(key) : fallback;

  // the currencies: the shop's first, the others it also shows
  function currencies(event) {
    const others = event.DisplayCurrency.filter(type => type !== event.ShopCurrency).map(type => reward(type));
    const paid = unique(rowsOf("EventDailyMissionData", event.EventType).map(row => row.RewardType));
    const otherClause = others.length ? `, and ${others.join(", ")}` : "";
    const missionClause = paid.length
      ? `; the daily missions give ${paid.map(type => reward(type)).join(" and ")}` : "";
    if (!event.ShopCurrency) return `<p>The event's currency: ${others.join(", ")}${missionClause}.</p>`;
    const shopCurrency = reward(event.ShopCurrency);
    const label = others.length ? "currencies" : "currency";
    return `<p>The event's ${label}: ${shopCurrency}, spent in its shop${otherClause}${missionClause}.</p>`;
  }

  function dailyMissions(event) {
    const rows = rowsOf("EventDailyMissionData", event.EventType);
    const goal = row =>
      row.EventDailyMissionType === LOGIN_TIME_MISSION ? duration(row.NeedCount) : number(row.NeedCount);
    return part("Daily missions", rows, () => columnTable(rows, [
      ["Mission", row => text(row.Title)],
      ["Goal", "r", goal],
      ["Reward", row => reward(row.RewardType, 0, row.RewardAmount)],
    ]));
  }

  function shop(event) {
    const rows = sortBy(sortBy(rowsOf("EventShopData", event.EventType), "Id"), "OrderNumber");
    // a limit is for its period, or for the whole event
    const limit = row => {
      if (row.PeriodLimitType === UNLIMITED_PERIOD || !row.MaxBuyCount) return "no limit";
      return `${number(row.MaxBuyCount)} ${events.periods[row.PeriodLimitType] ?? ""}`;
    };
    return part(text("EVENT_SHOP"), rows, () => columnTable(rows, [
      ["Item", row => reward(row.CurrencyType, row.CurrencyIndex)],
      ["Amount", "r", row => row.ProductAmount.map(amount => number(amount)).join(" / ")],
      ["Price", "r", row => noWrap(reward(row.CostCurrency, 0, row.Price))],
      ["Limit", "r", limit],
    ]));
  }

  function pass(event, name) {
    const rows = load("EventPassRewardData").filter(row => row.ProductType === event.EventPassProductType);
    const ownKey = `EVENT_PASS_INFO_${name}`;
    const info = () => hasText(ownKey) ? oneLine(ownKey)
      : oneLine("EVENT_PASS_INFO").replace("{0}", currency(event.ShopCurrency).name);
    return part(textOrElse(`EVENT_PASS_${name}`, "Event pass"), rows, () =>
      `<p>${escapeHtml(info())} The pass track needs the pass bought; the free track doesn't.</p>`
      + columnTable(sortBy(rows, "OrderNumber"), [
        ["Level", "r", row => number(row.OrderNumber)],
        ["Points", "r", row => number(row.Score)],
        ["Free", row => reward(row.BaseRewardType, row.BaseRewardIndex, row.BaseRewardCount)],
        ["Pass", row => reward(row.PassRewardType, row.PassRewardIndex, row.PassRewardCount)],
      ]));
  }

  // the daily buff and the weapon looks chosen with it
  function dailyBuff(event) {
    const [buff] = rowsOf("EventBuffData", event.EventType);
    const kinds = buff ? BUFF_KINDS.filter(([column]) => buff[column]) : [];
    return part("Daily buff", kinds, () => {
      const what = escapeHtml(firstLine("EVENT_BUFF_DES_001").replace(/\+?UTC\{0\}/, ""));
      const buffs = kinds.map(([column, key]) => `<b>${escapeHtml(firstLine(key))}</b> ×${number(buff[column])} %`);
      const looks = (rowsOf("EventBuffWeaponSkinData", event.EventType)[0]?.WeaponSkinIndex ?? [])
        .map(index => reward(WEAPON_LOOK, index)).join(", ");
      const looksText = looks ? ` The weapon looks to choose from: ${looks}.` : "";
      return `<p>${what} The buffs: ${buffs.join(", ")}, each for ${duration(buff.LimitTime, "h")}.${looksText}</p>`;
    });
  }

  function stepUpPackage(event, name) {
    const type = event.StepUpPackageEventType;  // 0: none
    const rows = type ? sortBy(rowsOf("EventStepUpPackageRewardData", type), "OrderNumber") : [];
    return part(textOrElse(`EVENT_STEPUP_${name}`, "Step-up package"), rows, () =>
      "<p>Rewards claimed step by step, in order; some steps are free, the others need the package bought.</p>"
      + columnTable(rows, [
        ["Step", "r", row => number(row.OrderNumber)],
        ["Reward", row => reward(row.RewardType, row.RewardIndex, row.RewardCount)],
        ["Needs", row => row.PurchaseProductType ? "a purchase" : "free"],
      ]));
  }

  function specialPackage(event, name) {
    const rows = sortBy(rowsOf("EventSpecialPackageRewardData", event.EventType), "Order");
    const info = textOrElse(`EVENT_SPECIAL_PACKAGE_${name}_Info`, "");
    return part(textOrElse(`EVENT_SPECIAL_PACKAGE_${name}_Title`, "Special package"), rows, () =>
      `<p>${info ? `${info} ` : ""}Buying any of the event's ${number(rows[0].ProductTypes.length)} special packages `
      + "counts towards these rewards:</p>"
      + columnTable(rows, [
        ["Purchases", "r", row => number(row.PurchaseCount)],
        ["Reward", row => reward(row.RewardType, row.RewardIndex, row.RewardCount)],
      ]));
  }

  function attendance(event) {
    const rows = sortBy(rowsOf("EventAttendanceBaseData", event.EventType), "AttendanceDay");
    return part("Attendance", rows, () => columnTable(rows, [
      ["Day", "r", row => number(row.AttendanceDay)],
      ["Reward", row => reward(row.BaseRewardType, row.BaseRewardIndex, row.BaseRewardCount)],
    ]));
  }

  function lookShop(event) {
    const looks = rowsOf("EventSkinShopData", event.EventType).map(row => reward(row.CurrencyType, row.CurrencyIndex));
    return part("Look shop", looks, () =>
      `<p>${number(looks.length)} looks sold for the event: ${looks.join(", ")}.</p>`);
  }

  // one event in full; heading is its parts' (h3 for the event now, h4 inside a past event's fold, so the contents box
  // lists only the event now's parts)
  function eventDetail(event, heading) {
    const name = eventNames.typeName(event.EventType);
    const enterKey = `EVENT_ENTER_BODY_${name}`;
    const enter = hasText(enterKey) ? `<blockquote>${escapeHtml(oneLine(enterKey))}</blockquote>` : "";
    const game = gameOf.get(event.EventType);
    const parts = [dailyMissions(event), shop(event), pass(event, name), dailyBuff(event), stepUpPackage(event, name),
      specialPackage(event, name), attendance(event), lookShop(event),
      { title: "Minigame", html: game ? gameHtml(game, event === current) : "" }];
    const sections = parts.filter(({ html }) => html)
      .map(({ title, html }) => `<${heading}>${title}</${heading}>${html}`);
    return [enter, currencies(event), ...sections].filter(Boolean).join("\n");
  }
  const pastEvents = seasonal.filter(event => event !== current).map(event =>
    fold(eventNames.eventLabel(event.EventType), eventDetail(event, "h4"), false, `event-${event.EventType}`));

  // the minigames of none of the events
  const unlisted = games.filter(game => !game.event).map(game => gameHtml(game));
  const unlistedGames = unlisted.length ? `<h2 id="minigames">Other minigames</h2>
<p>None of the events above ran these minigames with these rewards.</p>${unlisted.join("")}` : "";

  // Newbies Welcome, an anniversary event's: the new players' gift box has no English name, so its item's own words
  function newbiesWelcome() {
    const [config] = load("NewUserWelcomInfoConfigData"), [rewards] = load("NewUserWelcomInfoRewardData");
    const hashtags = load("NewUserWelcomInfoBaseData").map(row => gameText(row.Name))
      .filter(name => name && !/^NEWUSER_/.test(name));
    return {
      newbiesTitle: text("NEWUSER_WELCOME_EVENT"),
      newbiesEvent: eventNames.eventLabel(config.EventType),
      newbiesText: escapeHtml(oneLine("NEWUSER_WELCOME_INFO").replace(/<[^>]+>/g, "")),
      heartCost: currencyAmount(currency(config.CheerUpCurrency), config.Cost),
      newbiesListed: facts.newbiesListed,
      hashtags: hashtags.slice(0, MOST_HASHTAGS).map(name => `#${escapeHtml(name)}`).join(" "),
      newbieDiaryName: text("NEWUSER_MISSION_015"),
      thanksReward: reward(rewards.ThanksRewardType, 0, rewards.ThanksRewardAmount),
      welcomeReward: reward(rewards.WelcomeRewardType, 0).replaceAll("GOODS_NAME_WELCOMEREWARDBOX", "Welcome Gift box"),
    };
  }

  // the summon gift box: a free box during the anniversary event, its rewards by chance (Rate, in %)
  function giftBox() {
    const rewards = load("EventShopGiftRewardData");
    const totalRate = sum(rewards.map(row => row.Rate));
    return {
      giftTitle: text("SHOP_GIFT_TITLE_ZEKE"),
      giftDaily: load("EventShopGiftBaseData")[0].DailyCount,
      giftTable: columnTable(sortBy(sortBy(rewards, "RewardType"), row => -row.Rate), [
        ["Reward", row => reward(row.RewardType, 0, row.RewardAmount)],
        ["Chance", "r", row => percent(100 * row.Rate / totalRate, 1)],
      ]),
    };
  }

  // Hot Time: the weekend scroll of every exchange event
  const { hotTime } = facts;
  const scroll = currency(hotTime.currency);
  const shopCurrency = currency(current.ShopCurrency);

  return {
    infobox: infobox("Seasonal Events", picture(shopCurrency.icon, "lg", shopCurrency.name)),
    currentName: eventNames.eventLabel(current.EventType),
    // how an event works: the pass and the buff as the game words them
    passInfo: escapeHtml(oneLine("EVENT_PASS_INFO").replace("{0}(s)", "the event's currency")),
    buffInfo: escapeHtml(oneLine("KEY_EVENT_UI_012").replace(/<[^>]+>/g, "")),
    hotTimeScroll: noWrap(`${currencyIcon(scroll)} <b>${escapeHtml(scroll.name)}</b>`),
    hotTimeEffect: escapeHtml(gameText("HOT_TIME_DES").split(/\s*\n\s*/).join(" and ")),
    hotTimeLength: duration(hotTime.hours, "h"),
    hotTimeMail: duration(hotTime.mailExpiresBeforeReset, "h"),
    hotTimeRefusal: text("ALARM_TEXT_041"),
    hot: hotTime.multiply.Hot,
    superHot: hotTime.multiply.Super,
    hyperHot: hotTime.multiply.Hyper,
    ...newbiesWelcome(),
    ...giftBox(),
    firstEvent: eventNames.eventLabel(FIRST_EVENT),
    currentEvent: eventDetail(current, "h3"),
    pastEvents: pastEvents.join("\n"),
    unlistedGames,
  };
}
