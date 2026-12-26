// Dragon Valley Season 4's values (dragon-valley-season-4.md writes the words): the Ether Robots' stats and what an
// enhancement takes, the Engineer's costs, what a dispatched robot finds, the runes, and what every season has
// (builder/groups/valley.mjs).
const SEASON = 4;
const NUT = 6209, SUPER_NUT = 6210;  // the stones that raise a stat by one and two levels (CurrencyTypes)
const EXCLUSIVE_STAT = 0;  // EtherobotData.StatIndex of the skill each terrain's robot has of its own
const ROBOTS = 4, FIRST_ROBOT_DISPLAY = 5;  // the robots' pictures

export default function (helpers) {
  const { text, gameText, escapeHtml, indexes, sortBy, groupBy, number, percent, duration, spread, noWrap, columnTable,
    infobox, picture, gallery, element, currency, articleFacts } = helpers;
  const valley = helpers.valley();
  const season = valley.season(SEASON);
  const { settings } = season;
  const nut = currency(NUT), superNut = currency(SUPER_NUT);

  // the stats every robot has (the first terrain's rows; the others' are the same), and each terrain's own skill
  const robots = season.table("EtherobotData");
  const maxLevel = robots[0].MaxUpgradeCount;
  const shared = robots.filter(row => row.DmgType === 1 && row.StatIndex !== EXCLUSIVE_STAT);
  const robotTable = columnTable(shared, [
    ["Stat", row => `<b>${text(`DRAGON_VALLEY_ETHEROBOT_SKILL_${row.StatIndex}`)}</b>`],
    ["What it raises", row => valley.filled(`DRAGON_VALLEY_ETHEROBOT_SKILL_DESC_${row.SkillType}`, ["…"])],
    ["Each level", "r", row => `+${percent(row.SkillValue, 1)}`],
    [`At level ${number(maxLevel)}`, "r", row => `+${percent(row.SkillInitValue + row.SkillValue * maxLevel, 1)}`],
  ]);
  // the exclusive skills are worded in the .md, in the terrains' order: each must still be the terrain's own
  if (robots.some(row => row.StatIndex === EXCLUSIVE_STAT && row.SkillType !== row.DmgType)) {
    throw new Error("the Ether Robots' exclusive skills are not one to each terrain, in order");
  }
  const [fireTerrain, waterTerrain, windTerrain, earthTerrain] = valley.terrains.map(terrain =>
    `${escapeHtml(valley.terrainName(terrain))} (${element(terrain)})`);

  // what the exclusive skills did at the top level (the wind's is told in words: its number has no unit players see)
  function exclusive() {
    const atTop = element => {
      const row = robots.find(robot => robot.StatIndex === EXCLUSIVE_STAT && robot.DmgType === element);
      return row.SkillInitValue + row.SkillValue * maxLevel;
    };
    return { freezeTop: duration(atTop(2)), earthTop: percent(atTop(4), 0) };
  }

  // what an enhancement takes and its chance, by the level it starts from
  const levels = season.table("EtherobotStatData").filter(row => row.Id < maxLevel);
  const enhanceTable = columnTable(sortBy(levels, "Id"), [
    ["Level", "r", row => number(row.Id)],
    [escapeHtml(nut.name), "r", row => number(row.NeedNutCount)],
    [`or ${escapeHtml(superNut.name)}`, "r", row => number(row.NeedSuperNutCount)],
    ["Success", "r", row => percent(row.Prob, 0)],
  ]);

  // the Engineer, and what a dispatched robot brings: each ingredient, over the finds' grades
  const [scientist] = season.table("ScientistConfigData");
  const dispatchFinds = groupBy(season.rewards("SearchDispatchBoxData"), "CurrencyType").map(([type, rows]) =>
    noWrap(`${valley.priced(type)} ${spread(rows.map(row => row.Amount))}`));

  // the four robots
  const robotName = gameText("DRAGON_VALLEY_ETHEROBOT");
  const robotPath = index => articleFacts("dragon-valley").robots
    .replace("{n}", index + 1).replace("{display}", index + FIRST_ROBOT_DISPLAY);

  return {
    infobox: infobox(valley.title(SEASON), season.look),
    ...season.shared(),
    title: valley.title(SEASON),
    robotName: escapeHtml(robotName),
    nut,
    superNut,
    robotMaxLevel: maxLevel,
    upgradePoints: number(settings.EtherobotUpgradePoint),
    robotTable,
    skillInterval: duration(settings.EtherobotSkillInterval),
    skillDuration: duration(settings.EtherobotSkillDuration),
    fireTerrain,
    waterTerrain,
    windTerrain,
    earthTerrain,
    enhanceTable,
    ...exclusive(),

    scientistName: valley.text("DRAGON_VALLEY_SCIENTIST"),
    scientistPerson: valley.text("DRAGON_VALLEY_SCIENTIST_NAME"),
    connectCost: scientist.ConnectNutCost,
    nutName: escapeHtml(nut.name),
    dispatchMax: scientist.MaxDispatchCount,
    dispatchCost: scientist.DispatchNutCost,
    dispatchSuperCost: scientist.DispatchSuperNutCost,
    superNutName: escapeHtml(superNut.name),
    dispatchFinds: dispatchFinds.join(", "),

    ...season.runes(),
    specialBoxes: season.specialBoxes(),
    robots: gallery(indexes(ROBOTS).map(index => picture(robotPath(index), "lg", robotName)), 150),
  };
}
