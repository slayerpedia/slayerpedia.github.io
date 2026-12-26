// The Training Diary's values (training-diary.md writes the words): a daily sparring fight with Sepir that fills a
// stage's 10,000 training points (TP), each 2,000 TP giving stat points and each stage cleared OVER POINTs, spent to
// raise the level caps of the 7 stats; with a full stage and too low a level, Additional Training against the Training
// Dummy gives EXP instead. `facts` holds the constants no table has (facts/training-diary.json). The stage players see
// is the row's Grade + 1.
const DIAMOND_CURRENCY = 1;  // CurrencyTypes: Diamonds
const EXP_CURRENCY = 24;  // CurrencyTypes: EXP
const OPEN_CONTENT = 106;  // ContentsOpenConditionData Content (ContentsType.Training)
const SEPIR_LINES = 21;  // TRAINING_DIALOGUE_ENEMY_000 … 020
const SEPIR_QUOTED = 4;  // how many of them the Looks section quotes
// the dummy's creaks the Looks section quotes
const DUMMY_LINES = ["TRAINING_DIALOGUE_ENEMY_101", "TRAINING_DIALOGUE_ENEMY_103"];
const TP_PICTURE = "goods/Exp_TrainingPoint.png";
const SEPIR_PORTRAIT = "datapack/_sharedassets1.assets/Sepir.png";

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, padded, indexes, sortBy, sum, number, percent, duration, fill, noWrap, dim,
    box, columnTable, gallery, infobox, load, currency, currencyAmount, picture, image, opens } = helpers;
  const exp = currency(EXP_CURRENCY);
  const diaryName = text("GAME_MODE_TITLE_TRAINING");
  // the two foes: Sepir in the stage fights, the Training Dummy in Additional Training
  const monsters = helpers.monsters();
  const sepir = escapeHtml(monsters.name(facts.sepir)), dummy = escapeHtml(monsters.name(facts.dummy));

  // a game help text as the game lays it out: its "-" lines a bullet list, a line just before a list its title, every
  // other line a paragraph
  const isBullet = line => /^[-–]/.test(line ?? "");
  const helpLine = (line, index, lines) => {
    const words = fill(line.replace(/^[-–]\s*/, ""), []);
    const listFollows = isBullet(lines[index + 1]);
    if (!isBullet(line)) return listFollows ? `<p><b>${words}</b></p>` : `<p>${words}</p>`;
    return `${isBullet(lines[index - 1]) ? "" : "<ul>"}<li>${words}</li>${listFollows ? "" : "</ul>"}`;
  };
  const helpHtml = key => gameText(key).split(/\n\s*\n/)
    .flatMap(block => block.split("\n").map(line => line.trim()).filter(Boolean).map(helpLine)).join("");

  // the stages: the rows below the last (the table's cap). They all give the same stat points and OVER POINTs: the page
  // says so once
  const grades = load("TrainingGradeBaseData");
  const lastStage = load("UpdateMaxValueBaseData").byId(facts.maxRow).Value;
  const stages = sortBy(grades.filter(row => row.Grade < lastStage), "Grade");
  const { StatPoint: spPerStep, OverPoint: opPerStage } = stages[0];
  if (stages.some(row => row.StatPoint !== spPerStep || row.OverPoint !== opPerStage)) {
    throw new Error("training-diary: the stages differ in SP or OP; the page must show them per stage");
  }
  const slotPair = slots => slots.map(number).join(" and ");
  const spSteps = Math.floor(facts.tpMax / facts.spStep);
  const topCap = stages.at(-1).TrainingMaxLevel;

  // the stats: the highest level each can reach, and what training it costs
  const { statPointCap } = helpers.stats();
  const statTable = columnTable(facts.stats, [
    ["Stat", stat => `<b>${text(stat.title)}</b> ${dim(`(${text(stat.name)})`)}`],
    ["Highest level, untrained", "r", stat => number(stat.base)],
    ["+ per stage cleared", "r", stat => `+${number(stat.perStage)}`],
    ["Training level costs", "r", stat => noWrap(`${number(stat.cost)} OP`)],
    ["+ per training level", "r", stat => `+${number(stat.perLevel)}`],
    [`Highest at MAX, training level ${number(topCap)}`, "r", stat => [number(statPointCap(stat.name)), "r hi"]],
  ]);

  // every stage. The level it needs: the first from the opening, each next the stage before's "next stage" level
  const levelNeeded = grade =>
    grade === 0 ? opens(OPEN_CONTENT).value : grades.find(row => row.Grade === grade - 1).NextGradeLevelLimit;
  const additional = load("TrainingGradeAdditionalData");
  const additionalCell = column => ({ Grade }) => {
    const fight = additional.find(row => row.Grade === Grade);
    return fight ? noWrap(number(fight[column])) : "–";
  };
  const stageTable = columnTable(stages, [
    ["Stage", "r", row => number(row.Grade + 1)],
    ["Opens at level", "r", row => number(levelNeeded(row.Grade))],
    [`${sepir}'s HP per bar`, "r", row => noWrap(number(row.Hp))],
    ["Training level cap", "r", row => number(row.TrainingMaxLevel)],
    [`${dummy}'s HP per bar`, "r", additionalCell("ScareCrowHp")],
    [`Most ${escapeHtml(exp.name)} per fight`, "r", additionalCell("MaxXp")],
  ]);

  // the looks: the two foes and the two fields
  const look = (path, height, name, note) =>
    `${image(path, { cls: "fit px", style: `height:${height}px`, gone: true })}<br><b>${name}</b><br>${dim(note)}`;
  const looks = gallery([
    look(monsters.animationPath(facts.sepir), 190, sepir, "your sparring partner"),
    look(monsters.animationPath(facts.dummy), 190, dummy, "Additional Training"),
    look(facts.maps[0], 110, "Forest", `where you spar with ${sepir}`),
    look(facts.maps[1], 110, "Frozen Mist Forest", "where the dummy waits"),
  ], 170, true);
  const quotes = keys => keys.map(key => `“${text(key)}”`).join(", ");

  return {
    infobox: infobox(diaryName, image(SEPIR_PORTRAIT, { cls: "portrait px", gone: true })),
    name: diaryName,
    sepir,
    time: duration(facts.time),
    tp: picture(TP_PICTURE, "ic", "TP"),
    tpMax: facts.tpMax,
    stageCount: stages.length,
    dummy,

    growth: number((facts.barGrowth - 1) * 100),
    growth1000: number(facts.barGrowth ** 1000),
    growth5000: number(facts.barGrowth ** 5000),
    bulk: facts.bulk,
    descriptionBox: box("game", "In-game Description", helpHtml("INFO_DUNGEON_TRAINING")),

    spStep: facts.spStep,
    spSteps,
    levelSp: facts.levelSP,
    spPerStep,
    spTotal: stages.length * spPerStep * spSteps,
    opPerStage,
    opTotal: stages.length * opPerStage,
    topCap,
    costAll: sum(facts.stats.map(stat => stat.cost * topCap)),
    statTable,

    dummyHurt: percent(facts.dummyHurt),
    additionalBox: box("game", text("TRAINING_ADDITIONAL"), helpHtml("TRAINING_ADDITIONAL_INFO")),

    daily: facts.daily,
    resetCost: currencyAmount(currency(DIAMOND_CURRENCY), facts.resetCost),

    exp,
    spPerStage: spPerStep * spSteps,
    maxNeeds: levelNeeded(lastStage),
    stageTable,
    knocks: `${facts.knocks.slice(0, -1).map(number).join(", ")} and ${duration(facts.knocks.at(-1))}`,
    blocked: sortBy(facts.blocked.flat(), slot => slot).map(number).join(", "),
    firstOpened: slotPair(facts.blocked[0]),
    secondOpened: slotPair(facts.blocked[1]),
    thirdOpened: slotPair(facts.blocked[2]),

    sepirQuotes: quotes(indexes(SEPIR_QUOTED).map(index => `TRAINING_DIALOGUE_ENEMY_${padded(index, 3)}`)),
    sepirLineCount: SEPIR_LINES,
    sepirStop: text("TRAINING_DIALOGUE_ENEMY_STOP"),
    dummyQuotes: quotes(DUMMY_LINES),
    dummyStop: text("TRAINING_DIALOGUE_ENEMY_ADDITIONAL_STOP"),
    looks,
  };
}
