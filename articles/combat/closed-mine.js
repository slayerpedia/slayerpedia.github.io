// The Closed Mine's values (closed-mine.md writes the words). `facts` holds the constants no table has
// (facts/closed-mine.json). The floor and area players see are the rows' MainIndex + 1 and SubIndex + 1.
const FLOORS_PER_FOLD = 50;
const BOSS_WAVES = 1;  // the last wave of an area with a boss is the boss alone

export default function (helpers, facts) {
  const { text, plain, unique, sortBy, groupBy, chunks, wordList, escapeHtml, picture, number, percent, duration,
    noWrap, dim, fold, spread, columnSpread, columnTable, infobox, load, currency, currencyAmount, currencyIcon,
    currencyCount, banner, articleFacts, hundredths, waveEnemies } = helpers;
  const monsters = helpers.monsters();
  const name = text("KEY_0408");

  // the currencies: facts.boxItems holds a currency type each, "stone" for the stone of the run's element
  const [goldType, expType, cubeType, , emeraldType, diamondType] = facts.boxItems;
  const gold = currency(goldType), exp = currency(expType), cube = currency(cubeType);
  const emerald = currency(emeraldType), diamond = currency(diamondType);
  const box = currency(facts.box);
  const boxItems = facts.boxItems.map(item =>
    item === "stone" ? "the stone of the run's element" : currencyAmount(currency(item)));

  // the floors, up to the cap: each its areas' rows
  const mine = load("MineInfoBaseData");
  const floorCap = load("UpdateMaxValueBaseData").byId(facts.capRow).Value;
  const floorLimit = Math.min(Math.floor(mine.length / facts.areas), floorCap);
  const floors = sortBy(groupBy(mine, "MainIndex"), ([index]) => index).filter(([index]) => index < floorLimit)
    .map(([, areas]) => sortBy(areas, "SubIndex"));
  const allAreas = floors.flat();

  // an area's enemies: its wave holds [monster, size] for each, RepeatCount times
  const waves = load("MineWaveInfoBaseData");
  const waveByArea = new Map(waves.map(wave => [`${wave.MainIndex}_${wave.SubIndex}`, wave]));
  const waveOf = area => waveByArea.get(`${area.MainIndex}_${area.SubIndex}`);
  const waveSize = wave => wave.MonsterCount * wave.RepeatCount;
  const enemiesIn = area => (area.Boss ? facts.waves - BOSS_WAVES : facts.waves) * waveSize(waveOf(area));

  // a monster's HP and ATK in an area (a boss: its HP × bossHp in place of the size, its ATK × bossAtk)
  const hpOf = (area, id, size) => area.Hp * hundredths(monsters.row(id).Hp, size) / 100;
  const atkOf = (area, id) => area.Atk * hundredths(monsters.row(id).Atk) / 100;

  // every floor: the ranges over its areas
  const stoneChance = rows => columnSpread(rows, "StoneProb", value => percent(value, 3));
  const amounts = (rows, icon, column) => `${currencyIcon(icon)} ${columnSpread(rows, column)}`;
  const lines = htmls => htmls.map(noWrap).join("<br>");
  const lineup = rows => rows.flatMap(area => waveEnemies(waveOf(area)).map(([id, size]) => ({ area, id, size })));
  const enemiesCell = rows => {
    const pictures = unique(lineup(rows).map(({ id }) => id)).map(id => monsters.inlinePicture(id)).join("");
    return `${noWrap(pictures)}<br>${dim(`${spread(rows.map(enemiesIn))} per area`)}`;
  };
  const bossCell = rows => {
    const area = rows.find(row => row.Boss), id = area.BossNumber;
    const hp = number(hpOf(area, id, facts.bossHp)), atk = number(atkOf(area, id) * facts.bossAtk);
    return `${monsters.inlinePicture(id)}<br>${dim(lines([hp, `ATK ${atk}`]))}`;
  };
  const strengthCell = rows => {
    const hp = spread(lineup(rows).map(({ area, id, size }) => hpOf(area, id, size)));
    const atk = spread(lineup(rows).map(({ area, id }) => atkOf(area, id)));
    return `${noWrap(hp)}<br>${dim(noWrap(`ATK ${atk}`))}`;
  };
  const floorTable = (shown, first) => columnTable(shown, [
    ["Floor", (rows, index) => `<b>${number(first + index)}</b>`],
    ["Enemies", enemiesCell],
    ["Boss (area 5): HP, ATK", "c", bossCell],
    ["Enemy HP, ATK", "r", strengthCell],
    ["Dodge / Accuracy", "r", rows => noWrap(`${columnSpread(rows, "Miss")} / ${columnSpread(rows, "Accuracy")}`)],
    ["Each kill: gold, EXP, cubes, stone chance", "r", rows => lines([amounts(rows, gold, "Gold"),
      amounts(rows, exp, "Exp"), `${amounts(rows, cube, "Cube")} · stones ${stoneChance(rows)}`])],
    ["Mineral Box: cubes, stones, emeralds, diamonds", "r", rows => lines([amounts(rows, cube, "BoxCube"),
      `stones ${columnSpread(rows, "BoxStone")}`,
      `${amounts(rows, emerald, "BoxEmerald")} · ${amounts(rows, diamond, "BoxDia")}`])],
  ]);
  const floorFolds = chunks(floors, FLOORS_PER_FOLD).map((shown, index) => {
    const first = index * FLOORS_PER_FOLD + 1;
    const title = `<b>Floors ${number(first)} – ${number(first + shown.length - 1)}</b>`;
    return fold(title, floorTable(shown, first), index === 0);
  }).join("\n");

  // the infobox: the mine's background, else the first boss
  const firstBoss = allAreas.find(area => area.Boss).BossNumber;
  const background = banner(facts.background)
    || picture(monsters.stillPath(firstBoss), "lg", monsters.name(firstBoss));

  const { min: minFeathers, max: maxFeathers } = facts.feathers;
  const moreFeathers = [];
  for (let feathers = minFeathers + 1; feathers <= maxFeathers; feathers++) moreFeathers.push(number(feathers));
  const killAmounts = area => `${currencyCount(gold, area.Gold)} and ${currencyCount(exp, area.Exp)}`;
  return {
    infobox: infobox(name, background),
    name,
    description: escapeHtml(plain("KEY_0857")),
    floorCount: floors.length,
    areas: facts.areas,
    minFeathers,
    maxFeathers,
    feathers: currencyAmount(currency(facts.feathers.currency)),
    time: duration(facts.time),
    waves: facts.waves,
    waveSizes: spread(waves.filter(wave => wave.MainIndex < floorLimit).map(waveSize)),
    cubeName: escapeHtml(cube.name),
    box: currencyAmount(box),

    areaEnemies: spread(allAreas.map(enemiesIn)),
    bossHp: facts.bossHp,
    bossAtk: facts.bossAtk,
    bossSpecialWait: duration(facts.bossSpecial[0]),
    bossSpecialChance: percent(facts.bossSpecial[1], 0),
    bossSpecialKnock: facts.bossSpecial[2],
    win: articleFacts("training-cave").win,
    moreFeathers: wordList(moreFeathers),

    gold: currencyAmount(gold),
    goldLow: facts.gold[0],
    goldHigh: facts.gold[1],
    exp: currencyAmount(exp),
    cube: currencyAmount(cube),
    cubeChance: percent(facts.cubeChance, 0),
    cubeAd: facts.cubeAd,
    stoneChances: stoneChance(allAreas),
    stoneLow: facts.stone[0],
    stoneHigh: facts.stone[1],
    stones: facts.stones.map(type => currencyAmount(currency(type))).join(", "),
    boxChance: percent(facts.boxChance, 0),
    boxMax: facts.boxMax,
    firstKill: killAmounts(allAreas[0]),
    lastKill: killAmounts(floors.at(-1)[facts.areas - 1]),
    boxName: escapeHtml(box.name),
    boxItems: wordList(boxItems),
    factors: facts.factors.map(factor => `×${number(factor)}`).join(", "),

    listed: facts.listed,
    autoWait: duration(facts.autoWait),
    autoRuns: facts.auto[0],
    autoRunsMany: facts.auto[1],
    autoFeathers: facts.auto[2],
    floorFolds,
  };
}
