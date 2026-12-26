// What the Dragon Valley articles share: Dragon Valley itself (how it works) and an article for each season that has
// tables of its own (Dragon Valley Season 2, 3, …). Not an article: helpers.valley() gives each of them the valley's
// names and one season's data. The constants are Dragon Valley's (facts/dragon-valley.json).
//
// A season's tables are named by its prefix, DragonValley<prefix>* and DragonValleyReward<prefix>* (Seasons 1 and 2
// have none), and come from the last version of the game of its time (facts.seasons: the season, its version, its
// prefix), Season 1's given the later ones' columns.
//
// helpers.valley() gives:
//   name                       "Dragon Valley"
//   seasons                    the seasons' numbers, the first to the current one
//   current                    the current season's number
//   title(number)              a season's name ("Hidden Recipe"), as html; "" for the first, which has none
//   label(number)              "Season 5: Hidden Recipe", as html
//   seasonLink(number, html)   a link to a season's article
//   terrains                   the terrains' numbers, which are their elements' too
//   terrainName(terrain)       "Mirage Cliff"
//   text(key), filled(key, args)  a game text without its markup and line breaks, as html; with its {0}… filled
//   priced(type, amount)       a currency's icon, an amount and its name; icon(type) its icon alone
//   rewardList(types, indexes, amounts)  a list of rewards, chests among them
//   limit(row)                 how often a trade can be made ("5 times a guild")
//   prices(rows)               what the rows of one trade ask for: any one of the ingredients, with its amounts
//   dishLevels                 the levels a Raid dish can have over the four terrains
//   season(number)             one season's data:
//     table(name), rewards(name)  its table, its reward table (DragonValley…, DragonValleyReward…)
//     settings                 its one ConfigData row
//     maxStars                 the stars a dish can have in one terrain
//     look                     its picture, for the article's infobox
//     shared()                 the values every season's article returns: { name, season, searchTitle, zoneTable,
//                              difficultyFold, fireTitle, cookTitle, campfire, dishTable, tierChest, chestItems }
//     specialBoxes()           what a special box holds (from Season 3 on)
//     traceTable()             the chance of finding the Wyvern's trace
//     traceChances()           its steps as one string, to compare the seasons
//     runes()                  { gradePools, runeFolds }: the grades of a day's runes, and every rune (seasons with
//                              EtherCardData)
//     feats()                  its Hall of Fame feats
import { escapeHtml } from "../helpers/html.mjs";

const BOX_TYPE = 130;  // a reward of this type is a chest of RandomRewardBoxBoxData, its index the chest
// how a trade is limited (its DragonValleyExchangeType)
const LIMITS = { 1: "a player", 2: "a guild" };
// the rune effects (DragonValleyEtherBuffType) that name an element: 4–7, one to each element; and a terrain's zone:
// 61–68, two to each terrain
const FIRST_RUNE_ELEMENT_EFFECT = 4, LAST_RUNE_ELEMENT_EFFECT = 7;
const FIRST_RUNE_TERRAIN_EFFECT = 61, LAST_RUNE_TERRAIN_EFFECT = 68, TERRAIN_COUNT = 4;

export function createValley(helpers) {
  const { requireTable, number, percent, duration, noWrap, table, picture } = helpers;
  const facts = helpers.articleFacts("dragon-valley");
  const sources = new Map(facts.seasons.map(([season, version, prefix]) => [season, { version, prefix }]));
  const seasons = [...sources.keys()], current = seasons[seasons.length - 1];
  const names = createNames(helpers), trades = createTrades(helpers);
  const { zoneTable, specialBoxes, difficultyFold } = createExploration(helpers, facts, names, trades);
  const dishTable = createDishTable(helpers, facts, names, trades);
  const runeFolds = createRuneFolds(helpers, names);
  const { name, text } = names, { priced } = trades;

  // a Hall of Fame feat: a game text key, else the feat's own words
  const feat = type => {
    const words = facts.hofTypes[type];
    return /^[A-Z_]+$/.test(words) ? text(words) : escapeHtml(words);
  };

  function season(seasonNumber) {
    const { version, prefix } = sources.get(seasonNumber) ?? {};
    if (!version) throw new Error(`Dragon Valley's season ${seasonNumber} has no tables`);
    const seasonTable = tableName => requireTable(`DragonValley${prefix}${tableName}`, version);
    const rewards = tableName => requireTable(`DragonValleyReward${prefix}${tableName}`, version);
    const settings = seasonTable("ConfigData")[0];
    const lookPath = facts.seasonLooks[seasonNumber];
    if (!lookPath) throw new Error(`no picture of Dragon Valley's season ${seasonNumber} (facts seasonLooks)`);

    function shared() {
      const fuels = settings.FireCurrencies.map((type, index) =>
        noWrap(`${priced(type, settings.FireAmounts[index])} for ${duration(settings.FireTimes[index], "min")}`));
      const tierRow = rewards("TierRewardData").find(row => row.CurrencyTypes.includes(BOX_TYPE));
      const chest = tierRow.CurrencyIndex[tierRow.CurrencyTypes.indexOf(BOX_TYPE)];
      return {
        name: escapeHtml(name),
        season: seasonNumber,
        searchTitle: text("DRAGON_VALLEY_SEARCH"),
        zoneTable: zoneTable(seasonTable, rewards("SearchBoxData")),
        difficultyFold: difficultyFold(seasonTable("SearchFactorData")),
        fireTitle: text("DRAGON_VALLEY_FIRE"),
        cookTitle: text("DRAGON_VALLEY_COOK"),
        campfire: fuels.join(", "),
        dishTable: dishTable(seasonTable("CookData")),
        tierChest: trades.chestName(chest),
        chestItems: trades.chestItems(chest),
      };
    }
    function traceTable() {
      const maxProgress = seasonTable("SearchData")[0].MaxProgress;
      const steps = [...seasonTable("SearchProbData")].sort((one, other) => one.Progress - other.Progress);
      return table(["Progress", ["Chance", "r"]], steps.map(step =>
        [noWrap(`${number(step.Progress)} / ${number(maxProgress)}`), percent(step.AppearProb, 1)]));
    }
    function runes() {
      const gradeNames = grades => grades.map(runeGrade => text(`MAIN_GRADE_${runeGrade}`)).join(" → ");
      return {
        gradePools: seasonTable("EtherGradePoolData").map(pool => gradeNames(pool.EtherGradeType)).join("; "),
        runeFolds: runeFolds(seasonTable("EtherCardData")),
      };
    }
    function feats() {
      const row = requireTable(`DragonValley${sources.get(current).prefix}HallOfFameData`)
        .find(each => each.Season === seasonNumber);
      return row.InfoType.map(feat).join(", ");
    }
    return {
      table: seasonTable, rewards, settings, shared, traceTable, runes, feats,
      maxStars: seasonTable("CookData")[0].MaxAwaken,
      look: picture(lookPath, "lg", names.label(seasonNumber)),
      specialBoxes: () => specialBoxes(rewards("SpecialSearchBoxData")),
      traceChances: () => JSON.stringify(seasonTable("SearchProbData").map(step => [step.Progress, step.AppearProb])),
    };
  }

  const { title, label, seasonLink, terrainName, filled } = names, { icon, rewardList, limit, prices } = trades;
  return { name, seasons, current, title, label, seasonLink, terrains: facts.wyverns.map((_, index) => index + 1),
    terrainName, text, filled, icon, priced, rewardList, limit, prices, dishLevels: facts.dishLevels, season };
}

function createNames({ gameText, hasText, number, fill, link }) {
  const plain = key => String(gameText(key)).replace(/<\/?(color|i|b)[^>]*>/g, "").replace(/\s*\n\s*/g, " ").trim();
  const text = key => escapeHtml(plain(key));
  function title(season) {
    const key = `DRAGONVALLEY_SEASON_TITLE_${season}`;
    return hasText(key) ? text(key) : "";
  }
  return {
    name: gameText("DRAGON_VALLEY"),
    plain, text, title,
    filled: (key, args) => fill(plain(key), args),
    label: season => `Season ${number(season)}${title(season) && `: ${title(season)}`}`,
    seasonLink: (season, html) => link(`dragon-valley-season-${season}`, html),
    terrainName: terrain => gameText(`DRAGON_VALLEY_CLIFF_${terrain}`),
    zoneName: (terrain, zone) => gameText(`DRAGON_VALLEY_CLIFF_${terrain}_${zone}`),
  };
}

// currencies, chests and trades
function createTrades(helpers) {
  const { gameText, requireTable, number, percent, range, sum, noWrap, dim, currency, currencyIcon, picture, artPath,
    reward } = helpers;
  const icon = type => currencyIcon(currency(type));
  const priced = (type, amount) => reward(type, 0, amount);

  const chestBoxes = () => requireTable("RandomRewardBoxBoxData");
  const chestRow = id => chestBoxes().find(box => box.Id === id);
  function chestName(id, amount) {
    const boxName = gameText(chestRow(id).Name);
    const shown = amount === undefined ? "" : `${number(amount)} `;
    const boxPicture = picture(artPath(chestBoxes(), "Id", id), "ic", boxName);
    return `<span class="rw">${boxPicture}${shown}${escapeHtml(boxName)}</span>`;
  }
  // a chest's contents and their chances (each row's Rate over the group's total)
  function chestItems(id) {
    const group = requireTable("RandomRewardBoxGroupData").filter(row => row.Group === chestRow(id).Group);
    const total = sum(group.map(row => row.Rate));
    return group.map(row => {
      const chance = dim(percent(100 * row.Rate / total, 2));
      return noWrap(`${reward(row.CurrencyType, row.CurrencyIndex, row.Amount)} ${chance}`);
    }).join(", ");
  }
  const rewardList = (types, indexes, amounts) => types.map((type, index) =>
    type === BOX_TYPE ? chestName(indexes[index], amounts[index]) : priced(type, amounts[index])).join(" ");

  function limit(row) {
    const whose = LIMITS[row.DragonValleyExchangeType];
    if (!whose) throw new Error(`a trade's limit ${row.DragonValleyExchangeType}?`);
    return `${row.ExchangeCount === 1 ? "once" : `${number(row.ExchangeCount)} times`} ${whose}`;
  }
  function prices(rows) {
    const amounts = new Map();
    for (const row of rows) {
      const type = row.MaterialCurrencyTypes[0];
      amounts.set(type, [...(amounts.get(type) ?? []), row.MaterialCounts[0]]);
    }
    return [...amounts].map(([type, counts]) =>
      noWrap(`${icon(type)}${dim(range(Math.min(...counts), Math.max(...counts)))}`)).join(" or ");
  }
  return { icon, priced, chestName, chestItems, rewardList, limit, prices };
}

// --------------------------------------------------------------------------------------------- exploration
// a zone's finds: every search box row whose chance in that zone is above 0, summed over its grades (commonest
// first), with the amounts a find gives over the grades
function findsOf(searchBoxes, zoneId) {
  const finds = new Map();
  for (const { CurrencyType: type, CliffProb: weights, Amount: amount } of searchBoxes) {
    const weight = weights[zoneId - 1];
    if (!(weight > 0)) continue;
    const find = finds.get(type) ?? { type, weight: 0, low: Infinity, high: 0 };
    find.weight += weight;
    find.low = Math.min(find.low, amount);
    find.high = Math.max(find.high, amount);
    finds.set(type, find);
  }
  return [...finds.values()].sort((one, other) => other.weight - one.weight);
}

function createExploration(helpers, facts, { terrainName, zoneName }, { icon, priced }) {
  const { number, percent, duration, range, dash, noWrap, dim, fold, table, currency, image, element, promotionLink }
    = helpers;
  const monsters = helpers.monsters();

  const enemyPicture = id =>
    image(monsters.animationPath(id), { cls: "mon", style: "--s:40px", gone: true });

  // the zones; Season 1's and 2's have no special box, but give the campfire's fuel (BranchType) in every battle
  function zoneTable(seasonTable, searchBoxes) {
    const zones = [...seasonTable("SearchData")]
      .sort((one, other) => one.DamageType - other.DamageType || one.SubIndex - other.SubIndex);
    const battleOf = new Map(seasonTable("SearchBattleData").map(battle => [battle.Id, battle]));
    const waveOf = new Map(seasonTable("SearchWaveData").map(wave => [wave.BattleIndex, wave]));
    const hasSpecial = zones[0].SpecialBoxProb !== undefined, fuel = zones[0].BranchType;
    const rows = zones.map(zone => {
      const terrain = zone.DamageType, wave = waveOf.get(zone.Id);
      const terrainCell = zone.SubIndex === 1
        ? `<b>${escapeHtml(terrainName(terrain))}</b><br>${element(terrain)}` : "";
      const enemyCount = dim(`×${number(wave.MonsterCount * wave.RepeatCount)}`);
      const boxChances = hasSpecial ? [zone.BoxProb, zone.SpecialBoxProb] : [zone.BoxProb];
      const finds = findsOf(searchBoxes, zone.Id).map(find =>
        noWrap(`${icon(find.type)}${dim(range(find.low, find.high))}`));
      return [
        terrainCell,
        escapeHtml(zoneName(terrain, zone.SubIndex)),
        noWrap(`${enemyPicture(wave.monster[0])} ${enemyCount}`),
        duration(battleOf.get(zone.Id).TimeLimit),
        `×${number(zone.MapCoefficient)}`,
        noWrap(boxChances.map(chance => percent(chance, 2)).join(" / ")),
        ...(fuel ? [noWrap(range(zone.BranchMin, zone.BranchMax))] : []),
        finds.join(" "),
      ];
    });
    return table(["Terrain", "Zone", "Enemies", ["Time", "r"], ["Progress", "r"],
      [hasSpecial ? "Box / special box" : "Box", "r"],
      ...(fuel ? [[escapeHtml(currency(fuel).name), "r"]] : []), "Finds"], rows);
  }

  // what a special box holds; a row of Season 5's names its terrain (CliffDmgType, 100 for all)
  function specialBoxes(boxes) {
    return boxes.filter(box => box.CurrencyType).map(box => {
      const notes = [];
      if (box.CliffDmgType >= 1 && box.CliffDmgType <= facts.wyverns.length) {
        notes.push(`${escapeHtml(terrainName(box.CliffDmgType))} only`);
      }
      if (box.CliffProb[0]) notes.push(`weight ${number(box.CliffProb[0])}`);
      const note = notes.length ? ` ${dim(`(${notes.join(", ")})`)}` : "";
      return noWrap(`${priced(box.CurrencyType, box.Amount)}${note}`);
    }).join(", ");
  }

  // a row per promotion (its Id), from the first one the valley opens at, in two tables side by side
  function difficultyFold(searchFactors) {
    const rows = searchFactors.filter(row => row.Id > facts.difficultyRow)
      .sort((one, other) => one.Id - other.Id).map(row => [
        number(row.Id - facts.difficultyRow),
        promotionLink(row.Id),
        `stage ${number(row.HpStage)}`,
        `stage ${number(row.AttackStage)}`,
        row.BonusFactor ? `+${percent(row.BonusFactor, 1)}` : dash,
      ]);
    const heads = [["Difficulty", "r"], "Opens at promotion", ["Enemy HP as on", "r"], ["Enemy ATK as on", "r"],
      ["Progress bonus", "r"]];
    const half = Math.ceil(rows.length / 2);
    return fold(`Every difficulty ${dim(`(${number(rows.length)})`)}`,
      table(heads, rows.slice(0, half)) + table(heads, rows.slice(half)));
  }
  return { zoneTable, specialBoxes, difficultyFold };
}

// ------------------------------------------------------------------------------------------------- cooking
// a dish's effect: the game's own text for it (a key), else the words the facts give. A dish for the Raid adds up over
// the four terrains; the others count in their own terrain only, up to their stars. A text with no {0} says no amount,
// and none is shown
function createDishTable({ number, noWrap, dim, fill, table }, facts, { plain }, { icon, priced }) {
  function effect({ CurrencyType: type, Value: value, MaxAwaken: stars }) {
    const words = facts.dishEffects[type];
    if (!words) throw new Error(`no effect for the dish ${type} (facts dishEffects)`);
    const effectText = /^[A-Z_\d]+$/.test(words) ? plain(words) : words;
    if (!effectText.includes("{0}")) return escapeHtml(effectText);
    // a dish of seconds has the word in its text
    const inSeconds = facts.secondsDishes.includes(type);
    const levels = facts.ownTerrainDishes.includes(type) ? stars : facts.dishLevels;
    const most = `${number(value * levels)}${inSeconds ? "s" : " %"}`;
    return `${fill(effectText, [inSeconds ? number(value) : `${number(value)} %`])}<br>`
      + dim(`a level; up to ${most} at ${number(levels)} levels`);
  }
  const ingredients = dish => dish.MaterialCurrencyTypes.map((type, index) =>
    noWrap(`${icon(type)}${dim(number(dish.MaterialCounts[index]))}`)).join(" ");
  return dishes => table(["Dish", "Effect", "Ingredients"],
    dishes.map(dish => [priced(dish.CurrencyType), effect(dish), ingredients(dish)]));
}

// --------------------------------------------------------------------------------------------------- runes
// the element a rune names, and the terrain (0: none)
const runeElement = ({ DragonValleyEtherBuffType: effect }) =>
  effect >= FIRST_RUNE_ELEMENT_EFFECT && effect <= LAST_RUNE_ELEMENT_EFFECT
    ? effect - FIRST_RUNE_ELEMENT_EFFECT + 1 : 0;
const runeTerrain = ({ DragonValleyEtherBuffType: effect }) =>
  effect >= FIRST_RUNE_TERRAIN_EFFECT && effect <= LAST_RUNE_TERRAIN_EFFECT
    ? (effect - FIRST_RUNE_TERRAIN_EFFECT) % TERRAIN_COUNT + 1 : 0;

function createRuneFolds({ number, dim, fold, table, grade, elementName }, { filled, terrainName }) {
  // the numbers and names a rune's text is filled with, chosen as the game chooses them
  function runeArgs(rune) {
    const value = rune.EtherBuffValue;
    if (runeElement(rune)) {
      const named = elementName(runeElement(rune));
      return [named, named, value];
    }
    if (runeTerrain(rune)) return [terrainName(runeTerrain(rune)), value];
    const values = rune.Values.flatMap(each => String(each).split(",")).map(Number);
    if (values.length === 1 && value > 0) return [value, ...values];
    return value > 0 ? [value] : values;
  }
  function runeName(rune) {
    const terrain = runeTerrain(rune);
    const named = filled(`DRAGON_VALLEY_RUNE_NAME_${rune.Id}`, terrain ? [terrainName(terrain)] : []);
    return named.replace(/<span class="val">([^<]*)<\/span>/g, "$1");
  }
  return runes => {
    const grades = [...new Set(runes.map(rune => rune.EtherGradeType))].sort((one, other) => one - other);
    return grades.map((runeGrade, index) => {
      const ofGrade = runes.filter(rune => rune.EtherGradeType === runeGrade);
      const heading = `<b>${grade(runeGrade)}</b> ${dim(`(${number(ofGrade.length)} runes)`)}`;
      const rows = ofGrade.map(rune => [
        `<b>${runeName(rune)}</b>`,
        filled(`DRAGON_VALLEY_RUNE_DESC_${rune.Id}`, runeArgs(rune)),
        rune.AppearIndexes.join(", "),
        number(rune.Prob),
      ]);
      return fold(heading, table(["Rune", "Effect", ["Days", "c"], ["Weight", "r"]], rows), index === 0);
    }).join("\n");
  };
}
