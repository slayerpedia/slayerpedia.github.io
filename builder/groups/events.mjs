// What the event articles share: the Events hub and its articles by kind of event, Seasonal Events (with their
// minigames), Skill Events, Bingo Events, Dungeon Events and Spacetime Fracture. Not an article: helpers.events() gives
// each of them the events' names (the Events article's facts: eventTypes, which the texts are keyed by), the seasonal
// events and the one running now, one event in full, and the minigames with their events.
//
// helpers.events() gives:
//   kinds                      the kinds of event as the hub lists them: [article key, title, what it is]
//   periods                    how often a mission resets, by its period type: { 1: "a day", … }
//   names()                    { typeName(type), eventLabel(type), skillTitle(type), dungeonName(type),
//                              isBingo(type) }: an event's name by its EventType
//   rows(name)                 a table's rows, with those of the early events (before Summer 2023), which the tables
//                              no longer have: the Events article's facts (early)
//   seasonal()                 { events, seasonal (newest first), current (the one running), eventOfCurrency (a
//                              currency → the EventType whose DisplayCurrency it is) }
//   skillEventTable(rows, head, nameOf)  the table of some skill events (SeasonSkillBaseData rows): each one's name
//                              (nameOf(row), as html, under head), its skills and the price to refresh its missions
//   games()                    the minigames, newest event first: { games (each with .event), html(game, open) (one
//                              game as a fold), gameOf (an EventType → its game) }
import { escapeHtml } from "../helpers/html.mjs";

// the kinds of event, as the hub lists them
const KINDS = [
  ["seasonal-events", "Seasonal Events",
    "Christmas, Halloween, anniversaries and the rest, the exchange events: currencies from missions, exchanged in " +
    "the event's shop, a pass, a daily buff, packages and a minigame"],
  ["skill-events", "Skill Events", "the first skill events: new event skills, Season Missions and a Season Pass"],
  ["bingo-events", "Bingo Events",
    "the skill events since: new event skills, missions that pay quills, a bingo board, a pass, the seasonal element " +
    "buffs"],
  ["dungeon-events", "Dungeon Events",
    "theme dungeons: two dungeons that pay the shops' currencies, buffs bought with points, a boost, a pass"],
  ["spacetime-fracture", "Spacetime Fracture",
    "the World Boss raid fought by every player together: four Commanders with shared HP, then the Lord of Blood for " +
    "Dimensional Shards"],
];
const PERIODS = { 1: "a day", 2: "a week", 3: "a month", 4: "in all", 6: "once" };
// the skill events' types count up from here: type − 499 is the season skill's number
const FIRST_SEASON_SKILL_TYPE = 500;

// The minigames, by the words of their text keys: config is the table of its price, rewards the one of its rewards. The
// ones of a retry type (MinigameType) share their tables; the Dice board's rewards are its squares'
const GAMES = [
  { key: "RPS", name: "Rock-Paper-Scissors", config: "EventRPSGameConfigData", rewards: "EventRewardBaseData" },
  { key: "BLUEMARBLE", name: "Dice board", config: "EventBluemarbleConfigData" },
  { key: "FRUIT", name: "Fruit basket", retryType: 7 },
  { key: "FISHING", name: "Fishing", config: "MinigameFishingConfigData", rewards: "MinigameFishingRewardData" },
  { key: "FIND", name: "Find the Teddy Bear", config: "EventFindConfigData", rewards: "EventFindRewardData" },
  { key: "SHOOTING", name: "Shooting", retryType: 6 },
  { key: "VALENTINE", name: "Melt the chocolate", config: "EventSecretCodeConfigData" },
  { key: "CARD", name: "Card matching", config: "MinigameCardMatchingConfigData",
    rewards: "MinigameCardMatchingRewardData" },
  { key: "STACKING", name: "Stacking", config: "MinigameStackingConfigData", rewards: "MinigameStackingRewardData" },
  { key: "MOLE", name: "Whack-a-mole", config: "MinigameMoleBaseData", rewards: "MinigameMoleRewardData" },
  { key: "FLAPPYBIRD", name: "Flying delivery", config: "MinigameFlappyBirdConfigData",
    rewards: "MinigameFlappyBirdRewardData" },
  { key: "RHYTHM", name: "Rhythm", retryType: 5 },
  { key: "DEFENSE", name: "Defense", config: "MinigameDefenseConfigData", rewards: "MinigameDefenseRewardData" },
  { key: "RACE", name: "Race", config: "MinigameRaceBaseData", rewards: "MinigameRaceRewardData" },
];

const oneLine = text => String(text).replace(/\s*\n\s*/g, " ");
const dim = html => `<span class="dim">${html}</span>`;

export function createEvents(helpers) {
  const names = () => createNames(helpers), rows = name => eventRows(helpers, name);
  const seasonal = () => seasonalEvents(rows);
  return { kinds: KINDS, periods: PERIODS, names, rows, seasonal,
    games: () => createGames(helpers, names(), seasonal()),
    skillEventTable: (rows, head, nameOf) => skillEventTable(helpers, rows, head, nameOf) };
}

const eventRows = ({ requireTable, articleFacts }, name) =>
  [...requireTable(name), ...articleFacts("events").early[name] ?? []];

// an event's name: its text key is named after its type (EVENT_Christmas2026); the year in the type's name tells the
// events of one name apart
function createNames({ gameText, hasText, articleFacts }) {
  const { eventTypes, earlyNames, seasonSkillTitleFirst, firstBingoEvent } = articleFacts("events");
  const typeName = type => eventTypes[type] ?? String(type);
  function eventLabel(type) {
    if (earlyNames[type]) {
      const [titleKey, year] = earlyNames[type];
      return escapeHtml(gameText(titleKey)) + (year ? ` ${dim(year)}` : "");
    }
    const key = `EVENT_${typeName(type)}`, [year] = typeName(type).match(/20\d\d$/) ?? [""];
    const name = hasText(key) ? gameText(key) : typeName(type).replace(/(\d{4})$/, " $1");
    return escapeHtml(name) + (name.includes(year) ? "" : ` ${dim(year)}`);
  }
  function skillTitle(type) {
    const season = type - FIRST_SEASON_SKILL_TYPE + 1;
    return gameText(season === 1 ? seasonSkillTitleFirst : `SEASONSKILL_TITLE_SeasonSkill${season}`);
  }
  // a theme dungeon's name: THEME_DUNGEON_NAME_<its type's name> ("Bee Mayhem")
  function dungeonName(type) {
    const key = `THEME_DUNGEON_NAME_${typeName(type)}`;
    return hasText(key) ? gameText(key) : typeName(type);
  }
  // the skill events in the bingo format (Bingo Events) are those from the Events article's firstBingoEvent on
  const isBingo = type => type >= firstBingoEvent;
  return { typeName, eventLabel, skillTitle, dungeonName, isBingo };
}

// the seasonal events, newest first, the one running now, and which event each currency belongs to (its
// DisplayCurrency: how a minigame, paid in it, is tied to its event)
function seasonalEvents(rows) {
  const events = rows("EventBaseData");
  const seasonal = events.filter(event => event.EventType > 0)
    .sort((one, other) => other.EventType - one.EventType);
  const current = seasonal.find(event => event.Active && event.Main) ?? seasonal.find(event => event.Active);
  const eventOfCurrency = new Map();
  for (const event of seasonal) {
    for (const currency of event.DisplayCurrency) {
      if (!eventOfCurrency.has(currency)) eventOfCurrency.set(currency, event.EventType);
    }
  }
  return { events, seasonal, current, eventOfCurrency };
}

function skillEventTable({ gameText, number, table, reward }, rows, head, nameOf) {
  const skills = row => row.SkillIndex.map(id => escapeHtml(gameText(`SKILL_NAME_${id}`))).join(", ");
  const refreshPrice = row => row.ChangeNeedAmount
    ? `<span class="nw">${reward(row.ChangeCurrencyType, 0, row.ChangeNeedAmount)}</span>` : "–";
  return table([head, "Skills", ["Extra mission refresh", "r"], ["Free refreshes a day", "r"]], rows.map(row =>
    [nameOf(row), skills(row), refreshPrice(row), row.FreeChangeCount ? number(row.FreeChangeCount) : "–"]));
}

// a minigame's rewards, as html: { key, event, retryType, rewards } → a table, after a line on the amounts if need be
function createGameRewards({ number, percent, table, reward, requireTable }) {
  // a table of rewards (RewardType, RewardAmount, Rate) with their chances: each grade's rates over that grade's total
  function chanceTable(rewards) {
    const gradeOf = row => row.Grade ?? 0;
    const grades = [...new Set(rewards.map(gradeOf))].sort((one, other) => one - other);
    const hasGrades = grades.length > 1;
    const body = grades.flatMap(grade => {
      const inGrade = rewards.filter(row => gradeOf(row) === grade);
      const total = inGrade.reduce((sum, row) => sum + row.Rate, 0) || 1;
      return inGrade.map((row, index) => {
        const cells = [reward(row.RewardType, 0, row.RewardAmount), percent(100 * row.Rate / total)];
        return hasGrades ? [[index ? "" : `Result ${number(grade)}`, "r dim"], ...cells] : cells;
      });
    });
    return table([...(hasGrades ? [["", "r"]] : []), "Reward", ["Chance", "r"]], body);
  }

  function retryRewards(type) {
    const slots = requireTable("MinigameRetryTypeRewardAmountData").filter(row => row.MinigameType === type)
      .sort((one, other) => one.Grade - other.Grade);
    const amounts = slots.map(slot => `result ${number(slot.Grade)} ${number(slot.RewardSlotAmount)}`).join(", ");
    const better = slots.some(slot => slot.RewardSlotAmount !== 1)
      ? `<p>A better result gives more rewards: ${amounts}. Each is drawn from:</p>` : "";
    return better
      + chanceTable(requireTable("MinigameRetryTypeRewardData").filter(row => row.MinigameType === type));
  }

  // the Dice board's squares
  function boardTable(event) {
    const gives = square => {
      if (square.MoveIndex) return `moves you to square ${number(square.MoveIndex)}`;
      return square.CurrencyTypes.map((type, index) => {
        if (!type) return "";
        const chance = square.Rate.length > 1 ? ` ${dim(percent(square.Rate[index]))}` : "";
        return reward(type, 0, square.Amount[index]) + chance;
      }).filter(Boolean).join("<br>");
    };
    const squares = requireTable("EventBluemarbleBaseData").filter(row => row.EventType === event)
      .sort((one, other) => one.Id - other.Id);
    return table([["Square", "r"], "Gives"], squares.map(square => {
      const mark = (square.IsStart ? "<b>Start</b> " : "") + (square.IsEnd ? "<b>Goal</b> " : "");
      return [number(square.Id), mark + gives(square)];
    }));
  }

  return ({ key, event, retryType, rewards }) => {
    if (retryType) return retryRewards(retryType);
    if (key === "BLUEMARBLE") return boardTable(event);
    if (!rewards) return "";
    if (key !== "RPS") return chanceTable(requireTable(rewards));
    // Rock-Paper-Scissors' are its event's, in a table that names its columns otherwise
    return chanceTable(requireTable(rewards).filter(row => row.EventType === event)
      .map(row => ({ RewardType: row.CurrencyType, RewardAmount: row.Amount, Rate: row.Rate })));
  };
}

// the minigames: each one's price and rewards; the event that ran it is the one whose currency it costs
function createGames(helpers, eventNames, { eventOfCurrency }) {
  const { gameText, hasText, number, reward, requireTable } = helpers;
  const { gameResults, reusedCurrencies, playedAgain } = helpers.articleFacts("events");
  const rewardsHtml = createGameRewards(helpers);
  // what a play costs: { currency, cost }, and how many a day (Race); none when the game has no price
  function priceOf(game) {
    const row = game.retryType
      ? requireTable("MinigameRetryTypeConfigData").find(each => each.MinigameType === game.retryType)
      : requireTable(game.config)[0];
    if (!row) return {};
    return { currency: row.PlayCurrency ?? row.CostCurrencyTypes, cost: row.PlayCost ?? row.Cost,
      dayLimit: row.DayLimitCount };
  }
  const games = GAMES.map(game => ({ ...game, price: priceOf(game) })).filter(game => game.price.currency)
    .map(game => ({ ...game,
      event: reusedCurrencies.includes(game.key) ? undefined : eventOfCurrency.get(game.price.currency) }))
    .sort((one, other) => (other.event ?? 0) - (one.event ?? 0));

  // a game's own words, from the first text key the game has for it, and Rock-Paper-Scissors' factors
  function wordsOf({ key, event, config }) {
    const type = eventNames.typeName(event);
    const textKey = [`EVENT_GAME_${key}_INFO_TITLE_${type}`, `EVENT_GAME_${key}_INFO_TITLE`, `MINIGAME_${type}_002`,
      `MINIGAME_${key}_INFO`, `EVENT_MINIGAME_${key}_003`].find(hasText);
    const words = textKey ? `<p>${escapeHtml(oneLine(gameText(textKey)))}</p>` : "";
    if (key !== "RPS") return words;
    const row = requireTable(config)[0];
    return `${words}<p>${escapeHtml(oneLine(gameText("EVENT_MINIGAME_RPS_002")))} The factors for a round: win\n`
      + `×${number(row.WinOffset)}, draw ×${number(row.DrawOffset)}, loss ×${number(row.LoseOffset)}, over `
      + `${number(row.MaxPlayCount)} rounds. Your opponent gets the three cards you didn't, and one random one.</p>`;
  }

  // what each result takes: the least that counts for it, from the second result on
  function resultsOf({ key }) {
    const { by, from, percents, table, scores, note } = gameResults[key] ?? {};
    if (!by) return "";
    // the games with a table of scores: a result starts just past the score before it
    const least = table ? scores.map(column => requireTable(table)[0][column] + 1) : from;
    const unit = percents ? " %" : "";
    const steps = least.map((value, index) => `result ${number(index + 2)} from ${number(value)}${unit}`);
    return `<p>Your result goes by ${escapeHtml(by)}: ${steps.join(", ")}.${note ? ` ${escapeHtml(note)}` : ""}</p>`;
  }

  // an event that ran another's minigame before it: { event → that game }, shown by its name
  const again = Object.entries(playedAgain).map(([event, key]) => {
    const later = games.find(game => game.key === key);
    return [+event, { ...later, playedIn: later.event }];
  });

  function html(game, open = false) {
    if (game.playedIn) {
      return `<p>${escapeHtml(game.name)}, with the same rules as in the ${eventNames.eventLabel(game.playedIn)}.</p>`;
    }
    const { currency, cost, dayLimit } = game.price;
    const event = game.event ? eventNames.eventLabel(game.event) : "no event";
    const title = `<b>${escapeHtml(game.name)}</b> · ${event} · ${reward(currency, 0, cost)} a play`
      + (dayLimit ? `, ${number(dayLimit)} a day` : "");
    return `<details${open ? " open" : ""}><summary>${title}</summary>${wordsOf(game)}${resultsOf(game)}`
      + `${rewardsHtml(game)}</details>`;
  }
  return { games, html,
    gameOf: new Map([...games.filter(game => game.event).map(game => [game.event, game]), ...again]) };
}
