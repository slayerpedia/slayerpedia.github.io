// Fishing's values (fishing.md writes the words). `facts` holds the constants no table has (facts/fishing.json).
// Pictures the tables don't name are built the way the game picks them: a fish is cell Id − 1 of the fish (or special
// fish) sheet, a rod cell "rank of its Id" of the rod sheet. The image export keeps a sheet's cells where it first met
// them, so cell 0 of the fish sheet and cells 0 and 10 of the rod sheet sit in other folders.
const FISH_COIN = 9000, BAIT = 9001, ROD = 9002;  // CurrencyTypes values
const DAILY = 1;  // FishingShopData.PeriodLimitType: a limit a day
const PICTURES = "popup/Prefabs/Popup/PopupPlaza/";  // the Square's pictures
const FISHER_PICTURE = `${PICTURES}PopupPlaza/Plaza_Npc_14_0.png`;
const FISH_IN_BOOK = 1;  // the Id of the fish whose picture is in the book's folder
const RODS_WITH_FISHER = [0, 10];  // the rod cells in the fisher's folder (the others are in the fishing sheet's)

export default function (helpers, facts) {
  const { text, gameText, plain, escapeHtml, unique, sortBy, indexes, sum, largest, picture, number, percent, duration,
    columnTable, infobox, load, currency, currencyIcon, currencyCount, element, reward, noWrap, dim } = helpers;
  const [config] = load("FishingConfigData");
  const rods = load("FishingRodData"), shop = load("FishingShopData"), catalog = load("CatalogRewardData");
  const tutorial = load("FishingTutorialData");
  const coin = currency(FISH_COIN), bait = currency(BAIT);
  const iconAndName = info => `${currencyIcon(info)} ${escapeHtml(info.name)}`;

  const rodPicture = id => {
    const cell = rods.filter(row => row.Id < id).length;
    const folder = RODS_WITH_FISHER.includes(cell) ? "Fisher/PopupPlazaFisher" : "Fishing/PlazaFishingResourceData";
    return `${PICTURES}${folder}/Plaza_Fishing_FishingRod_${cell}.png`;
  };
  const rodLabel = id => {
    const name = gameText(rods.byId(id).NameKey);
    return noWrap(`${picture(rodPicture(id), "ic", name)} ${escapeHtml(name)}`);
  };
  // a reward: a rod is drawn from the rod table, the rest as the tables give it
  const give = (type, index, count) => type === ROD ? rodLabel(index) : reward(type, index, count);

  // the lesson's gifts and the daily goods
  const tutorialGifts = tutorial.filter(row => row.RewardType && row.RewardCount)
    .map(row => give(row.RewardType, row.RewardIndex, row.RewardCount));
  const dailyGoods = shop.filter(row => row.PeriodLimitType === DAILY).map(row => {
    const price = row.Cost ? `${currencyCount(coin, row.Cost)} for` : "free:";
    return `${price} ${number(row.CurrencyAmount)} ${escapeHtml(bait.name)} (${number(row.BuyCount)}× a day)`;
  });

  // the rods: their stats and rarity chances, and where each comes from (the shop, the book or the lesson)
  const [swiftKind, stableKind, focusedKind] = facts.rodKinds;
  const tiers = unique(rods.filter(row => row.Id !== facts.specialRod).map(row => row.GradeType));
  const rarityCount = largest(rods.map(row => row.GradeProb.length));
  const rodSource = ({ Id: id }) => {
    const offer = shop.find(row => row.CurrencyType === ROD && row.CurrencyIndex === id);
    if (offer) return currencyCount(coin, offer.Cost);
    const isThisRod = row => row.RewardType === ROD && row.RewardIndex === id;
    const bookRow = catalog.find(isThisRod);
    if (bookRow) return `${text("CATALOG")}: ${number(bookRow.NeedCount)} fish`;
    return tutorial.some(isThisRod) ? "fishing lesson" : "";
  };
  const rodTable = columnTable(rods, [
    ["Rod", rod => rodLabel(rod.Id)],
    ["Durability", "r", rod => number(rod.MaxHP)],
    ["Repair a point", "r", rod => currencyCount(coin, rod.RepairPrice)],
    ["Bite wait", "r", rod => `${duration(rod.MinWaitTime)} – ${duration(rod.MaxWaitTime)}`],
    ["Band", "r", rod => rod.CatchAreaExtend ? `+${number(rod.CatchAreaExtend)} %` : ""],
    ...indexes(rarityCount).map(index => [`Rarity ${index + 1}`, "r",  // the chances are in tenths of a percent
      rod => rod.GradeProb[index] ? percent(rod.GradeProb[index] / 10, 1) : ""]),
    ["Special fish", "r",
      rod => rod.SpecialFishRateFactor > 1 ? `×${number(rod.SpecialFishRateFactor)}` : ""],
    ["Get it", rodSource],
  ]);

  // the storage box
  const steps = sortBy(load("FishingStorageData"), "Id");
  const prices = steps.map(step => step.StoragePrice).filter(price => price > 0);

  // the book's rewards, by the kinds caught
  const catalogTable = columnTable(sortBy(catalog, "NeedCount"), [
    ["Kinds caught", "r", row => number(row.NeedCount)],
    ["Reward", row => give(row.RewardType, row.RewardIndex, row.RewardAmount)],
  ]);

  // the fish, by rarity
  const fishes = sortBy(sortBy(load("FishingFishData"), "Id"), "Grade");
  const fishPicture = (fish, sheet) => {
    const folder = fish.Id === FISH_IN_BOOK && sheet === "Fish" ? "Catalog/PopupPlazaCatalog"
      : "Fishing/PlazaFishingResourceData";
    return picture(`${PICTURES}${folder}/Plaza_Fishing_${sheet}_${fish.Id - 1}.png`, "ic", gameText(fish.FishNameKey));
  };
  const fishTable = columnTable(fishes, [
    ["", fish => noWrap(fishPicture(fish, "Fish") + fishPicture(fish, "SpecialFish"))],
    ["Fish", fish => `<b>${text(fish.FishNameKey)}</b><br>${dim(escapeHtml(plain(fish.FishDescKey)))}`],
    ["Rarity", "c", fish => number(fish.Grade)],
    ["Element", fish => element(fish.FishTypes)],
    ["Sells for", "r", fish => currencyCount(coin, fish.FishPrice)],
    ["Special sells for", "r", fish => currencyCount(coin, fish.FishPrice * config.SpecialFishPriceMul)],
  ]);
  const grades = unique(fishes.map(fish => fish.Grade));
  const rarityCounts = grades.map(grade =>
    `${number(fishes.filter(fish => fish.Grade === grade).length)} of rarity ${number(grade)}`);

  const fisherName = gameText("PLAZA_NPC_FISHER");
  return {
    infobox: infobox("Fishing", picture(FISHER_PICTURE, "lg", fisherName)),
    name: "Fishing",
    squareName: text("PLAZA_TITLE"),
    fishCount: fishes.length,
    coinName: iconAndName(coin),
    catalogName: text("CATALOG"),

    fisherPicture: picture(FISHER_PICTURE, "md", fisherName),
    fisherName: escapeHtml(fisherName),
    fisherWord: escapeHtml(plain("PLAZA_NPC_FISHER_WORD")),
    tutorialBait: config.TutorialBaitCount,
    tutorialGifts: tutorialGifts.join(" and "),

    bait: iconAndName(bait),
    maxBait: config.MaxBaitCount,
    catchStart: config.CatchStartProgress,
    catchGain: config.CatchGainValue,
    catchLoss: config.CatchLossValue,
    stableKind: escapeHtml(stableKind),
    firstSlots: steps[0].StorageCurrentValue,

    tierCount: tiers.length,
    swiftKind: escapeHtml(swiftKind),
    focusedKind: escapeHtml(focusedKind),
    rodTable,

    shopTitle: text("FISHING_FISHER_TITLE"),
    dailyName: text("FISHING_FISHER_DAILYGOODS"),
    dailyGoods: dailyGoods.join("; "),
    normalName: text("FISHING_FISHER_NORMALGOODS"),
    specialMultiplier: config.SpecialFishPriceMul,
    coinDescription: escapeHtml(plain("GOODS_NAME_FISHINGCOIN_DESC")),
    storageName: text("FISHING_FISHER_STORAGE_UPGRADE"),
    lastSlots: steps.at(-1).StorageCurrentValue,
    slotStep: steps[1].StorageCurrentValue - steps[0].StorageCurrentValue,
    stepCost: currencyCount(coin, prices[0]),
    totalCost: currencyCount(coin, sum(prices)),
    stepCount: prices.length,

    fishingTab: text("CATALOG_TAB_FISHING"),
    recordName: escapeHtml(gameText("CATALOG_FISH_MAX").replace(/^-\s*/, "").toLowerCase()),
    catalogTable,

    rankLargest: text("FISHING_RANK_TITLE_MAX"),
    rankSmallest: text("FISHING_RANK_TITLE_MIN"),
    rankLastDigit: text("FISHING_RANK_TITLE_LAST"),

    lowestRarity: grades[0],
    highestRarity: grades.at(-1),
    rarityCounts: rarityCounts.join(", "),
    sizeUnit: escapeHtml(facts.sizeUnit),
    fishTable,
  };
}
