// The Training Cave's values (training-cave.md writes the words). `facts` holds the constants no table has
// (facts/training-cave.json). The area players see is the row's Id + 1.
const EXP_CURRENCY = 24;
const MILESTONES = [1, 10, 50, 100, 250, 500, 1000, 1500, 2000];  // the areas the EXP table shows (and the last)
const PAGES_PER_FOLD = 10;  // the list of every area folds by this many pages

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, padded, indexes, unique, sortBy, runs, picture, crop, number, percent, duration,
    noWrap, dim, fold, range, spread, table, columnTable, infobox, load, currency, currencyAmount, classLink, element,
    banner } = helpers;
  const cave = load("CaveInfoBaseData");
  const feather = currency(facts.feather.currency);
  const monsters = helpers.monsters();
  const { page: areasPerPage, enemies: enemiesPerRun, free, elements: cycle } = facts;

  // the areas, in pages up to the cap (the rows past the last full page are never offered)
  const areaCap = load("UpdateMaxValueBaseData").byId(facts.capRow).Value;
  const offered = Math.floor(Math.min(cave.length, areaCap) / areasPerPage) * areasPerPage;
  const areas = sortBy(cave, "Id").filter(area => area.Id < offered);
  const pageCount = areas.length / areasPerPage;
  const [stageBase, stageStep] = facts.pageStage;
  const pageStage = page => page === 0 ? 0 : stageBase + stageStep * page;

  // an area's enemy: its HP and ATK there (HP × the size, both truncated to 1/100)
  const float32 = Math.fround;
  const truncated = factor => Math.floor(float32(factor * 100)) / 100;
  const enemyHp = area => area.Hp * truncated(float32(float32(monsters.row(area.MonsterIndex).Hp) * facts.size));
  const enemyAtk = area => area.Atk * truncated(float32(monsters.row(area.MonsterIndex).Atk));

  // EXP: boxes at each HP step and at death, each worth the area's EXP
  const boxesPerEnemy = facts.hpSteps.length * facts.boxPerStep + facts.boxDeath;
  const expPerRun = area => area.Exp * boxesPerEnemy * enemiesPerRun;
  const perDay = free + facts.feather.entries;
  const milestones = unique([...MILESTONES.filter(areaNumber => areaNumber <= areas.length), areas.length]);
  const expTable = columnTable(milestones.map(areaNumber => areas[areaNumber - 1]), [
    ["Area", "r", area => number(area.Id + 1)],
    ["EXP per box", "r", area => number(area.Exp)],
    ["Per enemy", "r", area => number(area.Exp * boxesPerEnemy)],
    ["Per full run", "r", area => [number(expPerRun(area)), "r hi"]],
    [`${number(perDay)} runs a day`, "r", area => number(expPerRun(area) * perDay)],
  ]);

  // the element each area's enemies have, and what hits each element hard or softly ("none": an area without one)
  const elementLabel = id => element(id, dim("none"));
  const cycleHead = index => {
    const firstArea = index + 1, secondArea = firstArea + cycle.length;
    return [secondArea <= areasPerPage ? `area ${firstArea}, ${secondArea}` : `area ${firstArea}`, "c"];
  };
  const elementCycle = table(cycle.map((id, index) => cycleHead(index)), [cycle.map(elementLabel)]);
  const elementTable = columnTable([1, 2, 3, 4], [
    ["Enemy element", elementLabel],
    [`Takes ×${number(facts.win)} from`, id => elementLabel(facts.strong[id])],
    [`Takes ×${number(facts.lose)} from`, id => elementLabel(facts.weak[id])],
  ]);

  // the class drops, by run of areas with the same class
  const className = id => gameText(`SKIN_COSTUME_${padded(id, 4)}`);
  const classIcon = id => crop(cave, "SlayerClassIndex", id, 22, className(id));
  const chanceInRun = chance => 100 * (1 - (1 - chance / 100) ** enemiesPerRun);
  const chances = (rows, format) => spread(rows.map(area => area.SlayerClassProb), format);
  const drops = runs(areas, "SlayerClassIndex");
  const dropTable = columnTable(drops, [
    ["Class", ([{ SlayerClassIndex: id }]) => noWrap(`${classIcon(id)}<b>${classLink(id)}</b>`)],
    ["Areas", "r", rows => range(rows[0].Id + 1, rows.at(-1).Id + 1)],
    ["Chance per enemy", "r", rows => chances(rows, chance => percent(chance, 4))],
    [`At least one in a full run (${number(enemiesPerRun)} enemies)`, "r",
      rows => chances(rows, chance => percent(chanceInRun(chance), 2))],
  ]);

  // every area: one row per page, folded by PAGES_PER_FOLD pages
  const areaSpan = rows => `${number(rows[0].Id + 1)}–${number(rows.at(-1).Id + 1)}`;
  const pages = indexes(pageCount).map(page => {
    const rows = areas.slice(page * areasPerPage, (page + 1) * areasPerPage);
    return { page, rows, spreadOf: valueOf => spread(rows.map(valueOf)) };
  });
  const pageLabel = ({ page, rows }) => {
    const opensAt = page === 0 ? "open" : `stage ${number(pageStage(page))}`;
    return `${noWrap(`<b>${number(page + 1)}</b> ${dim(`(${areaSpan(rows)})`)}`)}<br>${dim(opensAt)}`;
  };
  const pageTable = shownPages => columnTable(shownPages, [
    ["Page (areas), opens at", pageLabel],
    ["Enemies", ({ rows }) => noWrap(rows.map(area => monsters.inlinePicture(area.MonsterIndex, 30)).join(""))],
    ["HP", "r", ({ spreadOf }) => noWrap(spreadOf(enemyHp))],
    ["ATK", "r", ({ spreadOf }) => noWrap(spreadOf(enemyAtk))],
    ["Dodge / Accuracy", "r",
      ({ spreadOf }) => noWrap(`${spreadOf(area => area.Miss)} / ${spreadOf(area => area.Accuracy)}`)],
    ["EXP per run", "r", ({ spreadOf }) => noWrap(spreadOf(expPerRun))],
    ["Class drop", ({ rows }) => noWrap(unique(rows.map(area => area.SlayerClassIndex)).map(classIcon).join("")
      + chances(rows, chance => percent(chance, 4)))],
  ]);
  const areaTables = indexes(Math.ceil(pageCount / PAGES_PER_FOLD)).map(foldIndex => {
    const shownPages = pages.slice(foldIndex * PAGES_PER_FOLD, (foldIndex + 1) * PAGES_PER_FOLD);
    const firstArea = shownPages[0].rows[0].Id + 1, lastArea = shownPages.at(-1).rows.at(-1).Id + 1;
    return fold(`Areas ${number(firstArea)} – ${number(lastArea)}`, pageTable(shownPages), foldIndex === 0);
  });

  const firstFoe = areas[0].MonsterIndex;
  const caveName = text("GAME_MODE_CAVE");
  return {
    infobox: infobox(caveName,
      banner(facts.background) || picture(monsters.stillPath(firstFoe), "lg", monsters.name(firstFoe))),
    name: caveName,
    time: duration(facts.time),
    enemies: enemiesPerRun,
    free,
    paid: facts.feather.entries,
    featherCost: currencyAmount(feather, facts.feather.cost),
    areaCount: areas.length,
    page: areasPerPage,
    size: facts.size,

    cycle: cycle.length,
    win: facts.win,
    lose: facts.lose,
    elementCycle,
    elementTable,

    exp: currency(EXP_CURRENCY),
    expName: escapeHtml(currency(EXP_CURRENCY).name),
    boxPerStep: facts.boxPerStep,
    steps: facts.hpSteps.map(step => `${step} %`).join(", "),
    boxDeath: facts.boxDeath,
    perEnemy: boxesPerEnemy,
    perRun: boxesPerEnemy * enemiesPerRun,
    scroll: currency(facts.scroll),
    expTable,
    dropTable,

    perDay,
    secondPage: areaSpan(pages[1].rows),
    secondStage: pageStage(1),
    stageStep,
    lastPage: areaSpan(pages.at(-1).rows),
    lastStage: pageStage(pageCount - 1),
    autoWait: duration(facts.autoWait),
    featherName: escapeHtml(feather.name),
    areaTables,
  };
}
