// The Stage Boss's values (stage-boss.md writes the words). `facts` holds the constants no table has
// (facts/stage-boss.json). A stage players see is the row's Id + 1; its area is MainNumber.
const STAGE_CONDITION = 2;  // ContentsOpenConditionData OpenType: a stage to reach
const COSTUME_STAGE_QUEST = 2;  // SkinCostumeData QuestType: a stage to reach
const SOUL_WEAPON_BLUEPRINTS = { from: 80, every: 20 };  // the stages that bring a new Soul Weapon blueprint
// the articles the list of what opens leaves out: these two, and Companions and each companion's, which have a line
const OWN_ARTICLES = ["stage-boss", "stage-farm", "companions", "ellie", "zeke", "miho", "luna"];

export default function (helpers, facts) {
  const { text, areaName, unique, sortBy, escapeHtml, number, percent, duration, spread, columnSpread, dim, noWrap,
    gallery, infobox, load, articles, articleFacts, link, list, promotionLink } = helpers;
  const { stages, areas, monsterCell, areaFolds } = helpers.stages();
  const monsters = helpers.monsters();
  const bossName = text("GAME_MODE_TITLE_STAGE_BOSS");
  const isNamed = row => /^STAGE_BOSSNAME_/.test(row.BossName);  // the boss has a name of its own
  const namedBosses = stages.filter(isNamed);
  const firstStage = stages[0], lastStage = stages.at(-1);
  const companionStages = facts.companions.map(stage => number(stage)).join(", ");

  // what the stages open, a line each: articles, sections of articles, companions, blueprints, gold and costumes
  function openings() {
    const conditions = load("ContentsOpenConditionData").filter(row => row.OpenType === STAGE_CONDITION);
    const stageArticles = articles().filter(article =>
      article.open.kind === STAGE_CONDITION && !OWN_ARTICLES.includes(article.key));
    const linksAt = stage => {
      const opened = stageArticles.filter(article => article.open.value === stage);
      // a section of an article that has an article of its own is linked once
      const sections = conditions.filter(row => row.NeedValue === stage).map(row => facts.sections[row.Content])
        .filter(section => section && !opened.some(article => article.title === section[2]));
      return [...opened.map(article => link(article.key, escapeHtml(article.title))),
        ...sections.map(([key, , title]) => link(key, escapeHtml(title)))].join(", ");
    };
    const openingStages = unique([...conditions.map(row => row.NeedValue),
      ...stageArticles.map(article => article.open.value)]);

    const costumes = load("SkinCostumeData").filter(row => row.QuestType === COSTUME_STAGE_QUEST);
    // the game's text spells the apostrophe as a broken character
    const costumeName = row => text(row.Name).replace(/\ufffd/g, "’");

    const { from: blueprintFrom, every: blueprintEvery } = SOUL_WEAPON_BLUEPRINTS;
    const goldFrom = articleFacts("stage-farm").goldFactorFrom;
    // [the stage it starts at, when, what]
    const lines = [
      ...openingStages.map(stage => [stage, `Stage ${number(stage)}`, linksAt(stage)]),
      [facts.companions[0], `Stages ${companionStages}`,
        `one of the ${link("companions", "Companions")} joins you after each of these bosses.`],
      [blueprintFrom, `Every ${number(blueprintEvery)}th stage from ${number(blueprintFrom)}`,
        `a new ${link("soul-weapon", "Soul Weapon")} blueprint.`],
      [goldFrom, `Every 10th stage from ${number(goldFrom)}`,
        `a higher ${link("stage-farm#gold-bonus", "stage gold bonus")}.`],
      ...costumes.map(row => [row.NeedValue, `Stage ${number(row.NeedValue)}`,
        `the costume ${link("skins", costumeName(row))}`]),
    ];
    return list(sortBy(lines.filter(([, , what]) => what), ([stage]) => stage)
      .map(([, when, what]) => `<b>${when}:</b> ${what}`));
  }

  // every area's bosses; the fight multiplies the stage's boss ATK
  const bossAtk = row => row.BossAtk * facts.bossAtk;
  const bossesCell = rows => {
    const bosses = unique(rows.map(row => row.BossNumber)), named = rows.filter(isNamed).length;
    const count = `${number(bosses.length)} ${bosses.length > 1 ? "bosses" : "boss"}`;
    return monsterCell(bosses, named ? `${count}, ${number(named)} named` : count);
  };
  const areaTables = areaFolds([
    ["Bosses", bossesCell],
    ["Boss HP", "r", rows => noWrap(columnSpread(rows, "BossHp"))],
    [`Boss ATK (×${number(facts.bossAtk)})`, "r", rows => noWrap(spread(rows.map(bossAtk)))],
    ["Dodge, Accuracy", "r", rows => [`Dodge ${columnSpread(rows, "Miss")}`,
      `Accuracy ${columnSpread(rows, "Accuracy")}`].map(noWrap).join("<br>")],
    ["Size", "r", rows => noWrap(columnSpread(rows, "BossScale", value => `×${number(value)}`))],
  ]);

  // the bosses' pictures: the last stage's of each area, and the early stages' that have a name of their own
  const areaBosses = gallery(areas.map(rows => {
    const last = rows.at(-1), name = monsters.name(last.BossNumber);
    const nameLine = name ? `<b>${escapeHtml(name)}</b><br>` : "";
    const place = dim(`stage ${number(last.Id + 1)}<br>${areaName(last.MainNumber)}`);
    return `${monsters.picture(last.BossNumber)}<br>${nameLine}${place}`;
  }));
  const namedGallery = gallery(namedBosses.map(row => {
    const kind = monsters.name(row.BossNumber);
    const stage = `stage ${number(row.Id + 1)}`;
    const place = dim(kind ? `${escapeHtml(kind)}, ${stage}` : stage);
    return `${monsters.picture(row.BossNumber)}<br><b>${text(row.BossName)}</b><br>${place}`;
  }));

  return {
    infobox: infobox(bossName, monsters.picture(areas[0].at(-1).BossNumber)),
    name: bossName,
    time: duration(facts.bossTime),
    bossCount: unique(stages.map(row => row.BossNumber)).length,
    stageCount: stages.length,

    challenge: text("KEY_0390"),
    bossAtk: facts.bossAtk,
    specialWait: duration(facts.bossSpecial[0]),
    specialKnock: facts.bossSpecial[2],
    specialChance: percent(facts.bossSpecial[1], 0),
    firstHp: number(firstStage.BossHp),
    lastHp: number(lastStage.BossHp),
    lastStage: lastStage.Id + 1,
    companionStages,
    sceneStage: number(facts.sceneStage),

    clearPanelStages: facts.clearPanelBelow - 1,
    clearPanelTime: duration(facts.clearPanelMinutes, "min"),
    autoNext: duration(facts.autoNext),
    runPromotion: promotionLink(facts.runPromotion),
    runDelay: duration(facts.runDelay),

    opens: openings(),
    areaTables,
    areaBosses,
    namedCount: namedBosses.length,
    namedBosses: namedGallery,
  };
}
