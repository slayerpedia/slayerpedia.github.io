// The Adventure's values (adventure.md writes the words). `facts` holds the constants no table has
// (facts/adventure.json). Areas and quests players see are the rows' AdventureIndex + 1 and SubIndex + 1; an area is
// named after the stage area of the same number.
const DIAMOND = 1, EMERALD = 7;  // CurrencyTypes of the first-clear rewards
const ADVENTURE_QUEST_TYPE = 5;  // MiniQuestBaseData Type: "Clear Adventure"
const AREA_KEY = 100, QUEST_KEY = 10;  // a wave's key is AdventureIndex * AREA_KEY + SubIndex * QUEST_KEY + its number

export default function (helpers, facts) {
  const { text, plain, areaName, indexes, unique, sortBy, groupBy, escapeHtml, number, percent, duration, spread,
    columnSpread, wordList, sum, largest, columnTable, fold, dim, noWrap, gallery, infobox, banner, image, crop,
    element, load, currency, currencyAmount, currencyCount, hundredths, waveEnemies } = helpers;
  const quests = load("AdventureInfoBaseData");
  const monsters = helpers.monsters();
  const diamond = currency(DIAMOND), emerald = currency(EMERALD);
  const name = text("KEY_0429");

  // the areas, { index, quests }: one can be played only if every quest has its waves (the game looks them up when the
  // quest is picked)
  const waveByNumber = new Map(load("AdventureWaveInfoBaseData").map(row => [row.WaveNumber, row]));
  const wavesOf = quest => indexes(facts.waves).map(wave =>
    waveByNumber.get(quest.AdventureIndex * AREA_KEY + quest.SubIndex * QUEST_KEY + wave)).filter(Boolean);
  const isPlayable = area => area.quests.every(quest => wavesOf(quest).length === facts.waves);
  const allAreas = sortBy(groupBy(quests, "AdventureIndex"), ([index]) => index)
    .map(([index, rows]) => ({ index, quests: sortBy(rows, "SubIndex") }));
  const areas = allAreas.filter(isPlayable);
  const unplayable = allAreas.find(area => !isPlayable(area));
  if (!unplayable) {
    throw new Error("every area can be played now: take the note about the unplayable area out of adventure.md");
  }
  const shownQuests = areas.flatMap(area => area.quests);
  const firstQuests = areas[0].quests, lastQuests = areas.at(-1).quests;

  // the beginner quest that asks for a clear: the one after the ones that open the Adventure button
  if (load("MiniQuestBaseData").byId(facts.tutorial).Type[0] !== ADVENTURE_QUEST_TYPE) {
    throw new Error(`MiniQuestBaseData row ${facts.tutorial} is no "clear Adventure" quest: fix the tutorial fact`);
  }
  // a count as a position: 22nd
  const ordinal = count => {
    const suffix = [11, 12, 13].includes(count % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[count % 10] ?? "th";
    return number(count) + suffix;
  };

  const elementLabel = type => element(type, dim("none"));
  const total = (rows, column) => sum(rows.map(quest => quest[column]));
  const rewards = rows => [currencyCount(diamond, total(rows, "Dia_Clear")),
    currencyCount(emerald, total(rows, "Emerald_Clear"))].join("<br>");

  // the area table: what opens each area (the ones whose unlock list holds it), its elements, time and first clears
  const opensWhen = area => {
    const parents = Object.keys(facts.unlocks).filter(parent => facts.unlocks[parent].includes(area.index));
    if (!parents.length) return "open from the start";
    return `finish area ${wordList(parents.map(parent => number(+parent + 1)))}`;
  };
  const areaTable = columnTable(areas, [
    ["Area", area => `<b>${number(area.index + 1)}</b> ${areaName(area.index)}`],
    ["Opens when you", opensWhen],
    ["Elements", area => unique(area.quests.map(quest => quest.DmgType)).sort().map(elementLabel).join(", ")],
    ["Time", "r", area => columnSpread(area.quests, "BattleTime", duration)],
    ["All first clears", "r", area => rewards(area.quests)],
  ]);

  // the quest tables, one per area. An enemy's HP and ATK are the quest's × its own factor (HP: and its size), in whole
  // numbers: the game multiplies and divides big integers, so the / 100 drops the fraction
  const hpOf = (quest, id, size) => Math.floor(quest.Hp * hundredths(monsters.row(id).Hp, size) / 100);
  const atkOf = (quest, id, times = 1) => Math.floor(quest.Atk * hundredths(monsters.row(id).Atk) * times / 100);
  // [monster, size] for each enemy of a quest's waves
  const enemiesOf = quest => wavesOf(quest).flatMap(wave => indexes(wave.RepeatCount).flatMap(() => waveEnemies(wave)));
  const enemiesCell = quest => {
    const enemies = enemiesOf(quest);
    const pictures = unique(enemies.map(([id]) => id)).map(id => monsters.inlinePicture(id, 34)).join("");
    return `${noWrap(pictures)}<br>${dim(`${number(enemies.length)} in ${number(facts.waves)} waves`)}`;
  };
  const bossCell = quest => {
    const id = quest.BossNumber;
    const bossPicture = crop(quests, "BossNumber", id, 30, monsters.name(id)) || monsters.inlinePicture(id, 34);
    const hp = noWrap(number(hpOf(quest, id, facts.bossHp)));
    const atk = noWrap(`ATK ${number(atkOf(quest, id, facts.bossAtk))}`);
    return `${bossPicture}<br>${dim(`${hp}<br>${atk}`)}`;
  };
  const strengthCell = quest => {
    const enemies = enemiesOf(quest);
    const atk = spread(enemies.map(([id]) => atkOf(quest, id)));
    return `${noWrap(spread(enemies.map(([id, size]) => hpOf(quest, id, size))))}<br>${dim(noWrap(`ATK ${atk}`))}`;
  };
  const questTable = rows => columnTable(rows, [
    ["Quest", quest => `<b>${number(quest.SubIndex + 1)}</b> ${escapeHtml(plain(quest.SubName))}`],
    ["Enemies", enemiesCell],
    ["Boss: HP, ATK", "c", bossCell],
    ["Enemy HP, ATK", "r", strengthCell],
    ["Dodge / Accuracy", "r", quest => noWrap(`${number(quest.Miss)} / ${number(quest.Accuracy)}`)],
    ["Element", quest => elementLabel(quest.DmgType)],
    ["Time", "r", quest => duration(quest.BattleTime)],
    ["Battlefield", quest => escapeHtml(facts.maps[quest.Map])],
    ["First clear", "r", quest => rewards([quest])],
  ]);
  const questTables = areas.map((area, order) =>
    fold(`Area ${number(area.index + 1)}: ${areaName(area.index)}`, questTable(area.quests), order === 0));

  // the areas' pictures: the game shows the map of the stage AdventureIndex × previewStep
  const stages = load("StageInfoBaseData");
  const areaPicture = area =>
    `map/Map_Preview/${facts.maps[stages.byId(area.index * facts.previewStep).Map]}.png`;
  const areaGallery = gallery(areas.map(area => [image(areaPicture(area), { cls: "area" }),
    `<b>${areaName(area.index)}</b>`, dim(`area ${number(area.index + 1)}`)].join("<br>")));

  return {
    infobox: infobox(name, banner(areaPicture(areas[0]), "")),
    name,
    tutorial: facts.tutorial,
    areaCount: areas.length,
    quests: facts.quests,
    cost: currencyAmount(currency(facts.cost[0]), facts.cost[1]),
    waves: facts.waves,
    time: columnSpread(shownQuests, "BattleTime", duration),
    diamond,
    emerald,
    firstDiamonds: currencyCount(diamond, firstQuests[0].Dia_Clear),
    richestDiamonds: currencyCount(diamond, largest(shownQuests.map(quest => quest.Dia_Clear))),
    totalDiamonds: currencyCount(diamond, total(shownQuests, "Dia_Clear")),
    totalEmeralds: currencyCount(emerald, total(shownQuests, "Emerald_Clear")),

    questName: escapeHtml(plain(firstQuests[0].SubName)),
    bossHp: facts.bossHp,
    bossAtk: facts.bossAtk,
    specialWait: duration(facts.bossSpecial[0]),
    specialChance: percent(facts.bossSpecial[1], 0),
    firstAreaTime: duration(Math.min(...firstQuests.map(quest => quest.BattleTime))),
    laterAreaTime: duration(largest(lastQuests.map(quest => quest.BattleTime))),
    autoName: text("KEY_0775"),
    autoWait: duration(facts.autoWait),
    noFeathers: text("ALARM_NOT_ENOUGH_WING"),
    areaDone: text("ADVENTURE_TIME_DES_002"),
    questType: text("MINI_QUEST_TYPE_005"),
    questPlace: ordinal(facts.tutorial + 1),

    areaTable,
    unplayableArea: `a ${ordinal(unplayable.index + 1)} area (${areaName(unplayable.index)})`,
    questTables,

    areaGallery,
  };
}
