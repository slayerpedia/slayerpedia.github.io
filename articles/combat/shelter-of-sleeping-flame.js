// The Shelter of Sleeping Flame's values (shelter-of-sleeping-flame.md writes the words): the daily 60-second fight
// against the Ancient Dragon's 10,000 HP bars for Dragon Power, and from the 12th promotion the Dragon Spark fight
// against the same dragon at a chosen difficulty (1,000 bars) for Dragon Sparks; both spend the same entries a day.
// The Shelter's dragon has no table: its constants are `facts` (facts/shelter-of-sleeping-flame.json).
const POWER_CURRENCY = 2;  // CurrencyTypes: Dragon Power
const SPARK_CURRENCY = 33;  // CurrencyTypes: Dragon Spark
const SPARK_CONTENT = 305;  // ContentsOpenConditionData Content: the Dragon Spark fight
const BAR_MARKS = [1, 100, 500, 1000, 2000, 3000, 5000, 7500];  // the bars the table shows (and the last)
const SHOWN_STAGES = [100, 1000, 2000, 3000];  // the best stages the Dragon Power columns show (the first: the base)

export default function (helpers, facts) {
  const { text, indexes, sortBy, gameText, escapeHtml, number, duration, fill, dim, noWrap, table, columnTable, gallery,
    infobox, load, currency, currencyIcon, banner, image, firstFrame, opens } = helpers;
  const power = currency(POWER_CURRENCY), spark = currency(SPARK_CURRENCY);
  const powerName = escapeHtml(power.name);
  const dragonName = text("GAME_MODE_TITLE_DRAGON");
  // the game spells it "Shelter of Sleeping flame": its name in title case
  const shelterName = escapeHtml(gameText("GAME_MODE_PUNCH").replace(/\b\w/g, letter => letter.toUpperCase())
    .replace(/\bOf\b/g, "of"));

  // the game's text as its lines, each a sentence of its own
  const textLines = key => gameText(key).split(/\s*\n\s*/).filter(Boolean)
    .map(line => escapeHtml(line.replace(/<\/?color[^>]*>/g, "").replace(/([^.!?])$/, "$1.")));

  // the Shelter's bars: bar 1 has firstBar HP, each next bar floor(HP × mul / div) (exact, as the game's big integers)
  const [multiplier, divisor] = facts.growth.map(BigInt);
  const bars = [];  // { bar, hp, total } of each
  let barHp = BigInt(facts.firstBar), totalHp = 0n;
  for (let bar = 1; bar <= facts.bars; bar++) {
    totalHp += barHp;
    bars.push({ bar, hp: Number(barHp), total: Number(totalHp) });
    barHp = barHp * multiplier / divisor;
  }

  // Dragon Power per entry for some bars at a best stage (the game's float maths, rounded half to even), before the
  // tree
  const float32 = Math.fround;
  const roundHalfEven = value => {
    const whole = Math.floor(value), fraction = value - whole;
    if (fraction === 0.5) return whole % 2 ? whole + 1 : whole;
    return fraction > 0.5 ? whole + 1 : whole;
  };
  const powerPerEntry = (bar, stage) => {
    const stagesPast = Math.max(stage, facts.fromStage) - facts.fromStage;
    return bar + roundHalfEven(float32(float32(float32(stagesPast * bar) * float32(0.01)) * float32(facts.share)));
  };
  const barTable = columnTable([...BAR_MARKS, facts.bars].map(bar => bars[bar - 1]), [
    ["Bars broken", "r", row => number(row.bar)],
    ["That bar's HP", "r", row => noWrap(number(row.hp))],
    ["Total damage", "r", row => noWrap(number(row.total))],
    ...SHOWN_STAGES.map((stage, index) => [`${powerName} per entry, best stage ${number(stage)}`, "r",
      row => [number(powerPerEntry(row.bar, stage)), index ? "r" : "r hi"]]),
  ]);

  // the Spark fight: two columns of difficulties side by side
  const difficulties = sortBy(load("DragonEmblemBattleInfoData"), "Id");
  const half = Math.ceil(difficulties.length / 2);
  const fightCells = row => {
    if (!row) return ["", "", "", ""];
    return [number(row.Id), noWrap(number(row.Hp)), [noWrap(number(row.ATK)), "r dim"],
      [noWrap(number(row.RewardAmount)), "r hi"]];
  };
  const fightHeads = [["Difficulty", "r"], ["Dragon HP", "r"], ["ATK", "r"], [`${currencyIcon(spark)}Sparks`, "r"]];
  const fightTable = table([...fightHeads, ...fightHeads], indexes(half).map(index =>
    [...fightCells(difficulties[index]), ...fightCells(difficulties[index + half])]));
  // the average step from one difficulty to the next
  const firstDifficulty = difficulties[0], lastDifficulty = difficulties.at(-1);
  const stepOf = column => (lastDifficulty[column] / firstDifficulty[column]) ** (1 / (difficulties.length - 1));

  // looks: the dragon's parts, the outfit and the story's dragon
  const costumes = load("SkinCostumeData");
  const costumeKey = costumes.byId(facts.costume).Name;
  const title = gameText("GAME_MODE_TITLE_DRAGON");
  const look = (pictureHtml, name, note) => `${pictureHtml}<br><b>${name}</b><br>${dim(note)}`;
  const part = (folder, index, height) =>
    image(`${folder}/Dragon_${index}.png`, { style: `height:${height}px`, title });
  const dragonParts = folder => `${part(folder, facts.head, 80)}<br>${part(folder, facts.wing, 44)}`;
  const looks = gallery([
    look(dragonParts(facts.dragon), dragonName, `in the ${shelterName}`),
    look(dragonParts(facts.awaken), dragonName, "in the Dragon Spark fight"),
    ...facts.dead.map(path => look(image(path, { cls: "md", title }), dragonName, "named for its death")),
    look(firstFrame(costumes, "Id", facts.costume, 64, gameText(costumeKey)), text(costumeKey),
      "outfit for defeating it"),
    look(image(facts.npc, { cls: "lg trim", title }), "The dragon in human form", "in its story"),
  ], 170, true);

  return {
    infobox: infobox(shelterName, banner(facts.background, "")),
    name: shelterName,
    dragonName,
    time: duration(facts.time),
    power,
    sparkOpened: escapeHtml(opens(SPARK_CONTENT).at),
    spark,
    awakenName: text("DRAGON_AWAKEN"),
    entries: facts.entries,
    gameNote: dim([...textLines("KEY_0704"), ...textLines("KEY_0831")].join(" ")),

    bars: facts.bars,
    firstBar: number(bars[0].hp),
    growth: Number((multiplier - divisor) * 10000n / divisor) / 100,
    totalDamage: number(bars.at(-1).total),
    powerName,
    atk: facts.atk,
    atkMult: facts.atkMult,
    fire: facts.fire,
    fireHits: facts.fireHits,
    charge: duration(facts.special[0]),
    specialKnock: facts.special[2],
    airTime: duration(facts.airTime),
    chance: facts.special[1],
    dodge: facts.dodge,
    accuracy: facts.accuracy,
    reach: facts.reach,
    dragonRules: textLines("INFO_DUNGEON_DRAGON").slice(1).join(" "),

    fromStage: facts.fromStage,
    sharePercent: number(facts.share * 100),
    // the share of a Dragon Power a bar gives for each stage past the first, written whole (number() rounds to 2
    // decimals)
    sharePerStage: String(+(facts.share / 100).toPrecision(3)),
    treeName: text("IMMORTAL_TREE_TITLE"),
    treeLeaf: text("IMMORTAL_TREE_UPGRADETYPE_DRAGONFORCE"),
    barTable,

    costumeName: text(costumeKey),
    slotValue: facts.slotValue,
    clearNotice: fill(gameText("DRAGON_CLEAR_NOTICE"), ["…"]),

    fightCount: difficulties.length,
    sparkBars: facts.sparkBars,
    sparkName: escapeHtml(spark.name),
    sparkReward: text("DRAGON_AWAKEN_DUNGEON_INFO_2"),
    starTitle: text("STAR_TITLE"),
    starLeaf: text("STAR_NODE_TYPE_AWAKENDRAGONFORCE"),
    firstDifficulty: firstDifficulty.Id,
    lastDifficulty: lastDifficulty.Id,
    hpStep: number(stepOf("Hp")),
    sparkStep: number(stepOf("RewardAmount")),
    firstSparks: firstDifficulty.RewardAmount,
    lastSparks: lastDifficulty.RewardAmount,
    fightTable,

    sharedNote: text("DRAGON_AWAKEN_DUNGEON_INFO_1"),
    looks,
  };
}
