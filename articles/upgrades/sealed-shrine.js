// The Sealed Shrine's values (sealed-shrine.md writes the words). Four statues, each prayed to with its own currency;
// a release raises the statue's stage and adds its bonus. A stage's row has what it needs and gives, and the prayers
// toward the stage after it. `facts` holds the constants no table has (facts/sealed-shrine.json).
const STATUE_HEIGHT = 130;  // px: the statue pictures in the table of the four
const HEADING_STATUE_HEIGHT = 40;  // … beside each statue's stages
const LINE_STATUE_HEIGHT = 26;  // … in a line of the table of bonuses
const PRAYERS_SHOWN = 10;  // the prayers of a day whose total cost the text gives

export default function (helpers, facts) {
  const { text, gameText, oneLine, escapeHtml, sum, largest, unique, sortBy, groupBy, number, percent, spread, dim,
    dash, list, table, columnTable, infobox, load, currency, currencyAmount, currencyIcon, elementColoured, cropPicture,
    banner, fill, link } = helpers;
  const { costScale, startLevel } = facts;
  const factors = sortBy(load("WishFactorData"), "Count");  // how a day's prayers raise the next one's cost and chance
  const latentPowerName = text("KEY_0507");

  // the statues: their stages, and what a stage needs, up to the most the game has of it yet
  const reachOf = ({ max }) => {
    if (!max) return Infinity;
    const [tableName, column] = max;
    return largest(load(tableName).map(row => row[column]));
  };
  const statues = facts.statues.map((statue, index) => {
    const rows = sortBy(load("WishLevelData"), "Level").filter(row => row.StatueType === index + 1);
    const condition = facts.conditions[rows[0].OpenType];
    return { ...statue, rows, condition, reach: reachOf(condition), currency: currency(rows[0].CurrencyType),
      name: gameText(`WISH_STATUE_NAME_${statue.key}`) };
  });
  const isReachable = (statue, row) => row.Level === startLevel || row.OpenCondition <= statue.reach;
  const statuePicture = (statue, height) => cropPicture(statue.pic, statue.size, statue.box, height, statue.name);

  // what a statue's stages need, without the number ("Chaos Level", "Black Orb level", "Mana Altar Stars")
  const conditionLink = ({ condition }) => {
    const words = gameText(condition.text).replace("{0}", "").replace(/\s*Required\s*$/, "")
      .replace(/\s*Lv\.\s*$/, "").replace(/\s+/g, " ").trim();
    const name = escapeHtml(/(Level|Stars?|Stage)$/i.test(words) ? words : `${words} level`);
    return condition.link ? link(condition.link, name) : name;
  };
  const statueCell = statue => [[
    statuePicture(statue, STATUE_HEIGHT),
    `<b>${escapeHtml(statue.name)}</b>`,
    currencyAmount(statue.currency),
    dim(`${number(statue.rows.length)} stages · needs ${conditionLink(statue)}`),
  ].join("<br>"), "c"];

  // a bonus as the game words it, with its value, in its element's colour
  const optionText = (kind, value) => {
    const option = facts.options[kind];
    const html = fill(gameText(option.text), [...(option.args ?? []).map(gameText), value])
      + escapeHtml(option.suffix ?? "");
    return option.el ? elementColoured(option.el, html) : html;
  };

  // each statue's bonuses: the stages giving one, their amounts, and the total within reach now
  const whereItCounts = {
    atk: "adds to the same percentage as costumes' Character ATK, which multiplies your base ATK",
    hp: "adds to the same percentage as costumes' Character HP, which multiplies your base HP",
    soulweapon: `multiplies your equipped ${link("soul-weapon", "Soul Weapon")}'s ATK, added to its soul gems' bonus`,
    element: `adds to that element's damage bonus, with the ${link("black-orb", "Black Orb")}'s element lines`,
    skill: `adds to the ${link("familiars", text("DEMON_ALTAR"))}'s skill damage bonus, which `
      + `multiplies every skill's damage`,
    latentpower: `multiplies what ${link("latent-power", latentPowerName)} adds to that stat's growth`,
  };
  const bonuses = statues.flatMap(statue => {
    const kinds = sortBy(groupBy(statue.rows.filter(row => row.WishOptionType), "WishOptionType"), ([kind]) => kind);
    const places = kinds.map(([kind]) => facts.options[kind].feeds);
    return kinds.map(([kind, rows], index) => ({ statue, kind, rows, isFirst: index === 0,
      place: places.indexOf(places[index]) < index ? dim("the same") : whereItCounts[places[index]] }));
  });
  const total = rows => sum(rows.map(row => row.OptionValue));
  const eachAmount = rows => {
    const values = sortBy(unique(rows.map(row => row.OptionValue)), Number);
    return values.length > 2 ? spread(values) : values.map(value => number(value)).join(" or ");
  };
  const reachableTotal = ({ statue, rows }) => {
    const reachable = total(rows.filter(row => isReachable(statue, row)));
    return reachable === total(rows) ? dim("all") : number(reachable);
  };
  const giveTable = columnTable(bonuses, [
    ["Statue", ({ statue, isFirst }) =>
      isFirst ? `${statuePicture(statue, LINE_STATUE_HEIGHT)}<b>${escapeHtml(statue.name)}</b>` : ""],
    ["Bonus at the last stage", ({ kind, rows }) => optionText(kind, total(rows))],
    ["Stages", "r", ({ rows }) => number(rows.length)],
    ["Each", "r", ({ rows }) => eachAmount(rows)],
    ["Reachable now", "r", reachableTotal],
    ["Where it counts", ({ place }) => place],
  ]);

  // the prayers of a day (the last factor holds for every later one), and the game's own rules under their title
  const ordinal = count => {
    const lastTwo = count % 100;
    const ending = lastTwo > 10 && lastTwo < 14 ? "th" : ["th", "st", "nd", "rd"][count % 10] ?? "th";
    return `${count}${ending}`;
  };
  const prayerHead = (row, index) => [ordinal(row.Count + 1) + (index === factors.length - 1 ? "+" : ""), "r"];
  const prayTable = table(["Prayer of the day", ...factors.map(prayerHead)], [
    [["Cost ×", "r"], ...factors.map(row => number(row.Factor / costScale))],
    [["Release chance ×", "r"], ...factors.map(row => [number(row.SuccessProb), "r hi"])],
  ]);
  const rules = gameText("WISH_INFO").split("\n").map(line => line.trim().replace(/^-\s*/, ""))
    .filter(Boolean).slice(1);

  // a statue's stages, each with the first prayer of a day toward the next one
  const stageTable = statue => {
    const [firstFactor] = factors, lastLevel = statue.rows.at(-1).Level;
    const isLast = row => row.Level === lastLevel;
    const needs = row => {
      if (row.Level === startLevel) return dim("start");
      return number(row.OpenCondition) + (isReachable(statue, row) ? "" : " " + dim("(not reachable yet)"));
    };
    return columnTable(statue.rows, [
      ["Stage", "r", row => number(row.Level)],
      [`Needs ${conditionLink(statue)}`, "r", needs],
      ["Gives", row => row.WishOptionType ? optionText(row.WishOptionType, row.OptionValue) : dash],
      [`Next prayer ${currencyIcon(statue.currency)}`, "r",
        row => isLast(row) ? dim(text("KEY_0469")) : number(row.NeedValue * firstFactor.Factor / costScale)],
      ["Release chance", "r", row => isLast(row) ? "" : [percent(row.InitProb * firstFactor.SuccessProb), "r hi"]],
      ["Sure after", "r", row => isLast(row) ? "" : number(row.MaxCount)],
    ]);
  };
  // one statue's values for the text under its heading, each named by the statue's key ("chaos" → chaosName)
  const statueValues = statue => {
    const key = statue.key.toLowerCase();
    return {
      [`${key}Name`]: escapeHtml(statue.name),
      [`${key}Picture`]: statuePicture(statue, HEADING_STATUE_HEIGHT),
      [`${key}Stages`]: statue.rows.length,
      [`${key}Currency`]: currencyAmount(statue.currency),
      [`${key}Condition`]: conditionLink(statue),
      [`${key}Table`]: stageTable(statue),
    };
  };

  const shrineName = text("WISH_CONTENT_TITLE");
  return {
    infobox: infobox(shrineName, banner(facts.lobby, "square")),
    name: shrineName,
    description: escapeHtml(oneLine("WISH_DESC")),
    latentPowerName,
    statueTable: table(statues.map(() => ""), [statues.map(statueCell)]),
    giveTable,
    prayName: text("WISH_WISH"),
    releaseName: text("WISH_LIBERATION"),
    prayRules: list(rules.map(rule => escapeHtml(rule))),
    prayTable,
    tenPrayers: Math.min(PRAYERS_SHOWN, factors.length),
    tenCost: sum(factors.slice(0, PRAYERS_SHOWN).map(row => row.Factor / costScale)),
    startStage: startLevel,
    ...Object.assign({}, ...statues.map(statueValues)),
  };
}
