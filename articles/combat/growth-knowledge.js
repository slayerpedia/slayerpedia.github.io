// Growth Knowledge's values (growth-knowledge.md writes the words). `facts` holds the constants no table has
// (facts/growth-knowledge.json). A battle is a row's UpgradeType: 0, 1 and 2 are the Strength, Iron body and Strong
// heart battles, 5 is Superhuman Power's; its UpgradeTypeIndex is the stage.
const ATK = 0, HP = 1, HEAL = 2, DEATH_STRIKE = 5;  // the battles' UpgradeTypes
const GOLD_UPGRADE_CAP = 2;  // the UpdateMaxValueBaseData UpdateMaxValueType of the gold upgrades
const STAGES_PER_FOLD = 30;
// an orb picture: a 512-pixel canvas with the orb in its upper middle, [left, top, right, bottom]
const ORB_BOX = [128, 68, 384, 324];
const ORB_CANVAS = [512, 512];

export default function (helpers, facts) {
  const { text, gameText, unique, sortBy, chunks, escapeHtml, number, percent, duration, noWrap, dim, fold, columnTable,
    infobox, cropPicture, sum, load } = helpers;
  const battles = load("KnowledgeInfoBaseData");
  const name = escapeHtml(gameText("HIGH_SLAYER_QUEST_KNOWLEDGE").split(":")[0].trim());

  // a battle's title and the stat it raises, as the game words them
  const rawTitle = type => gameText(facts.types[type].title).replace(/\s*\{0\}\s*/, "").trim();
  const title = type => escapeHtml(rawTitle(type));
  const stat = type => text(facts.types[type].stat);
  const orb = (type, size) => cropPicture(facts.types[type].pic, ORB_CANVAS, ORB_BOX, size, rawTitle(type), "flush");

  // the battles by type and stage, and the stages
  const battleByKey = new Map(battles.map(row => [`${row.UpgradeType}|${row.UpgradeTypeIndex}`, row]));
  const battle = (type, stage) => battleByKey.get(`${type}|${stage}`);
  const levelOf = stage => battle(ATK, stage).LevelLimit;
  const bossHp = (type, stage) => battle(type, stage).EnemyHp * battle(type, stage).BossHpFactor;
  const stages = unique(sortBy(battles.filter(row => row.UpgradeType === ATK), "UpgradeTypeIndex")
    .map(row => row.UpgradeTypeIndex));
  const firstStage = stages[0], lastStage = stages.at(-1);

  // Death Strike's cap steps: each stage's step, and the share Superhuman Power adds (rounded down)
  const step = stage => load("KnowledgeInfoSuperCriticalBaseData").byId(stage).AddLevel;
  const bonusStep = stage => Math.floor(step(stage) * facts.bonusPercent / 100);

  // the stages the gold upgrades' level cap lets you fight
  const goldCap = load("UpdateMaxValueBaseData").find(row => row.UpdateMaxValueType === GOLD_UPGRADE_CAP).Value;
  const reachable = stages.filter(stage => levelOf(stage) <= goldCap);
  const lastReachable = reachable.at(-1);

  // what every stage up to one gives in all
  const sumUpTo = (last, valueOf) => sum(stages.filter(stage => stage <= last).map(valueOf));
  const gives = (type, last) =>
    noWrap(`+${number(sumUpTo(last, stage => battle(type, stage).RewardAmount))} ${stat(type)}`);
  const capAt = last => number(facts.dsBase + sumUpTo(last, stage => step(stage) + bonusStep(stage)));

  // every stage, thirty to a fold
  const levelCell = stage => {
    const level = number(levelOf(stage));
    return levelOf(stage) > goldCap
      ? dim(level).replace("<span", `<span title="above the upgrades' level cap"`) : level;
  };
  const withBossHp = (html, type, stage) => `${noWrap(html)}<br>${dim(noWrap(number(bossHp(type, stage))))}`;
  const battleColumn = type => [`${orb(type, 24)}${title(type)}: ${stat(type)}, boss HP`, "r",
    stage => withBossHp(`+${number(battle(type, stage).RewardAmount)}`, type, stage)];
  const deathStrikeHead = `${orb(DEATH_STRIKE, 24)}${stat(DEATH_STRIKE)} max Lv: all three / ${
    title(DEATH_STRIKE)}, its boss HP`;
  const stageTable = shown => columnTable(shown, [
    ["Stage", "r", stage => `<b>${number(stage)}</b>`],
    ["Needs Lv", "r", levelCell],
    battleColumn(ATK),
    battleColumn(HP),
    battleColumn(HEAL),
    [deathStrikeHead, "r",
      stage => withBossHp(`+${number(step(stage))} / +${number(bonusStep(stage))}`, DEATH_STRIKE, stage)],
    ["Boss Dodge", "r", stage => number(battle(ATK, stage).Miss)],
  ]);
  const stageFolds = chunks(stages, STAGES_PER_FOLD).map((shown, index) =>
    fold(`<b>Stages ${number(shown[0])} – ${number(shown.at(-1))}</b>`, stageTable(shown), index === 0)).join("\n");

  const time = type => duration(battle(type, firstStage).TimeLimit);
  // a boss's HP against the first stage's Strength boss
  const hpRatio = type => bossHp(type, firstStage) / bossHp(ATK, firstStage);
  return {
    infobox: infobox(name, orb(ATK, 128)),
    name,
    stageCount: stages.length,
    titleAtk: title(ATK),
    titleHp: title(HP),
    titleHeal: title(HEAL),
    titleDeathStrike: title(DEATH_STRIKE),
    statAtk: stat(ATK),
    statHp: stat(HP),
    statHeal: stat(HEAL),
    statDeathStrike: stat(DEATH_STRIKE),

    timeAtk: time(ATK),
    timeHp: time(HP),
    timeHeal: time(HEAL),
    timeDeathStrike: time(DEATH_STRIKE),
    bossAtk: battle(ATK, firstStage).EnemyAtk,
    firstLevel: number(levelOf(firstStage)),
    firstStage,
    lastLevel: number(levelOf(lastStage)),
    lastStage,
    changeEvery: duration(facts.bonusBoss.every),
    shield: facts.bonusBoss.shield,
    heal: percent(facts.bonusBoss.heal, 0),
    hpFactor: battle(DEATH_STRIKE, firstStage).BossHpFactor,
    ratioHp: hpRatio(HP),
    ratioHeal: hpRatio(HEAL),

    totalAtk: gives(ATK, lastStage),
    totalHp: gives(HP, lastStage),
    totalHeal: gives(HEAL, lastStage),
    baseCap: number(facts.dsBase),
    firstStep: number(step(firstStage)),
    lastStep: number(step(lastStage)),
    bonusPercent: percent(facts.bonusPercent, 0),
    fullCap: capAt(lastStage),

    reachableStages: lastReachable,
    nextStage: stages[reachable.length],
    goldCap: number(goldCap),
    reachAtk: gives(ATK, lastReachable),
    reachHp: gives(HP, lastReachable),
    reachHeal: gives(HEAL, lastReachable),
    reachCap: capAt(lastReachable),
    stageFolds,
  };
}
