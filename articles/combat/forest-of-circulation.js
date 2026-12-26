// The Forest of Circulation's values (forest-of-circulation.md writes the words). `facts` holds the constants no table
// has (facts/forest-of-circulation.json).
const KINDS = 4;  // the crystal's kinds, each with one look per HP bar
const FOLD_SIZE = 30;  // difficulties per fold of the list: one stage of the Fountain of Circulation

export default function (helpers, facts) {
  const {
    text, indexes, sortBy, chunks, wordList, spendChoices, companionName, gameText, escapeHtml, number, percent,
    duration, range, fill, sum, table, columnTable, fold, dim, noWrap, infobox, load, currency, currencyAmount, banner,
    cropPicture, gallery, link
  } = helpers;
  const feather = currency(facts.feather), mana = currency(facts.mana);
  const forestName = text("GAME_MODE_TITLE_FOREST");
  const { fountain } = facts;

  // the difficulties: up to the smaller of the table's size and its cap
  const cap = load("UpdateMaxValueBaseData").byId(facts.maxRow).Value;
  const difficulties = sortBy(load("SpiritForestData"), "Id").filter(row => row.Id <= cap);
  const lastDifficulty = difficulties.at(-1).Id;

  // a run: waves of crystals, each wave's HP a share of the last's, cut to a whole number
  const crystalCount = facts.waves * facts.perWave;
  const waveHp = (row, wave) => {
    let hp = +row.Hp;
    for (let step = 1; step < wave; step++) hp = Math.floor(hp * facts.hpGrowth / 100);
    return hp;
  };
  const fullRun = row => row.ManaCrystal * crystalCount;
  const replayRun = row => Math.floor(fullRun(row) * facts.clearBonus / 100);
  const bonusFactor = number(facts.clearBonus / 100);

  // the bonuses to the reward: a companion's passive, the Memory Tree's leaves, the Constellation's stars
  const passive = load("FriendPassiveData").find(row => row.Type === facts.friendType);
  const passiveGain = fill(gameText(passive.Des), [passive.Value]);
  const passiveLine = `${companionName(passive.FriendIndex)}'s ${link("companions", "companion")} passive `
    + `<b>${text(passive.PassiveName)}</b>: ${passiveGain} per level, `
    + `up to level ${number(passive.MaxLevel)} (and the friendship bond's bonus levels)`;
  const leaves = load("ImmortalTreeSubNodeData")
    .filter(row => row.BuffType === facts.treeType && row.BuffGameModeType === facts.starMode);
  const treeLine = `The ${link("memory-tree", text("IMMORTAL_TREE_TITLE"))}'s `
    + `<b>${text("IMMORTAL_TREE_UPGRADETYPE_MANACRYSTAL")}</b> leaves (${number(leaves.length)}, all grown)`;
  const treeGives = percent(sum(leaves.map(row => row.Value * row.MaxLevel)), 0);
  const stars = sortBy(load("StarNodeData"), "ConstellationIndex")
    .filter(row => row.StarNodeBuffType === facts.starType && row.BuffGameModeType === facts.starMode);
  const starLine = row => {
    const constellation = gameText(`STAR_CONSTELLATION_NAME_${row.ConstellationIndex}`);
    const name = fill(gameText("STAR_NAME"), [constellation, gameText(`STAR_SIZE_${row.Size}`)]);
    return `${link("constellation-of-light", text("STAR_TITLE"))}: <b>${name}</b>`;
  };
  const bonusTable = table(["Bonus", ["Gives", "r"]], [
    ["<b>Replaying</b> a difficulty you have cleared before", `×${bonusFactor}`],
    ["<b>Entering several times at once</b> (below)", "× the entries spent"],
    [passiveLine, `+${percent(passive.InitValue + passive.Value * passive.MaxLevel, 0)}`],
    [treeLine, leaves.length ? `+${treeGives}` : dim("none")],
    ...stars.map(row => [starLine(row), `+${percent(row.Value, 0)}`]),
  ]);

  // every difficulty: one fold per stage of the Fountain, with the Fountain's crystal it unlocks (every perCrystal-th)
  const fountainAt = difficulty => {
    if (difficulty % fountain.perCrystal) return "";
    const stage = Math.floor((difficulty - 1) / fountain.perStage) + 1;
    const crystal = ((difficulty - 1) % fountain.perStage + 1) / fountain.perCrystal;
    return `stage ${number(stage)}, crystal ${number(crystal)}`;
  };
  const difficultyTable = rows => columnTable(rows, [
    ["Difficulty", "r", row => number(row.Id)],
    [`Crystal HP (wave 1 → ${facts.waves})`, "r",
      row => noWrap(`${number(waveHp(row, 1))} → ${number(waveHp(row, facts.waves))}`)],
    ["Per crystal", "r", row => number(row.ManaCrystal)],
    [`Full run (${crystalCount})`, "r", row => [number(fullRun(row)), "r hi"]],
    [`Replayed (×${bonusFactor})`, "r", row => number(replayRun(row))],
    ["Fountain crystal", row => dim(fountainAt(row.Id))],
  ]);
  const difficultyTables = chunks(difficulties, FOLD_SIZE).map((rows, index) => {
    const first = rows[0], last = rows.at(-1);
    const pays = dim(`(${currencyAmount(mana)} ${range(first.ManaCrystal, last.ManaCrystal)} per crystal)`);
    return fold(`Difficulties ${number(first.Id)} – ${number(last.Id)} ${pays}`, difficultyTable(rows), index === 0);
  });

  // the crystal's looks: its kinds, each crumbling over its HP bars, cropped to the drawn part
  const crystalLook = (look, height) =>
    cropPicture(facts.sprites.replace("{n}", look), [256, 256], facts.box, height, "", "flush bottom");
  const kindCells = indexes(KINDS).map(kind =>
    indexes(facts.lives).map(bar => crystalLook(kind * facts.lives + bar, 72)).join(""));

  return {
    infobox: infobox(forestName, banner(facts.background) || crystalLook(0, 120)),
    name: forestName,
    crystals: crystalCount,
    waves: facts.waves,
    perWave: facts.perWave,
    time: duration(facts.time),
    mana: currencyAmount(mana),
    free: facts.free,
    feather: currencyAmount(feather),
    difficultyCount: difficulties.length,
    perCrystal: fountain.perCrystal,

    growth: facts.hpGrowth - 100,
    waveFactor: number((facts.hpGrowth / 100) ** (facts.waves - 1)),
    lives: facts.lives,
    refills: facts.lives - 1,
    timeBack: duration(facts.timeBack),
    manaName: escapeHtml(mana.name),
    reach: facts.reach,
    skillReach: facts.skillReach,
    pushWithin: facts.push[0],
    push: facts.push[1],

    bonusFactor,
    bonusTable,
    clearNote: fill(gameText("FOREST_CLEAR_REWARD"), ["N"]),
    bonusExtra: facts.clearBonus - 100,
    perStage: fountain.perStage,
    lastDifficulty,
    lastStage: Math.ceil(lastDifficulty / fountain.perStage),
    fountainCrystals: fountain.crystals,

    freeChoices: wordList(facts.freeChoices.map(entries => number(entries))),
    featherName: escapeHtml(feather.name),
    featherChoices: spendChoices(facts.featherChoices),
    shown: facts.shown,
    block: facts.block,
    difficultyTables,

    kindCount: KINDS,
    looks: gallery(kindCells, 250, true),
  };
}
