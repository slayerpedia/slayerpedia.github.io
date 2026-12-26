// The Spacetime Fracture's values (spacetime-fracture.md writes the words). `facts` holds the constants no table has
// (facts/spacetime-fracture.json). The tables call the Commanders' battles the sub battles and the Lord's the main one.
const SHARD_CURRENCY = 8000;  // Dimensional Shard
const SPARK_CURRENCY = 8099;  // Spark of Life
const FIRST_POWER = 8001, LAST_POWER = 8009;  // the Otherworldly Powers a Commander's rewards can give
const BOX_TYPE = 130;  // a reward of this type is a chest of RandomRewardBoxBoxData, its index the chest
const LORD_REWARDS = 100;  // the EnemyType of the Lord's reward tiers
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];  // the additional rewards' numbers
const MISSION_TEXTS = { 1: "WORLDBOSS_MISSION_TOTAL_SCORE", 2: "WORLDBOSS_MISSION_ENTER_COUNT" };  // by mission type
const TALLY_UNIT = "min";  // the time the Lord's tally lasts is written in minutes
const DEBUFF_COMBAT_TIME = 115;  // the penalty whose amount is seconds, not a percent
const PORTRAIT_HEIGHT = 56;  // px, of a Commander whose picture is cut from a wide one

export default function (helpers, facts) {
  const { gameText, plain, escapeHtml, indexes, unique, sortBy, sum, largest, number, decimal, percent, duration, fill,
    noWrap, dim, fold, styled, list, columnTable, gallery, infobox, picture, cropPicture, artPath, load, currency,
    currencyIcon, reward, promotionLink } = helpers;
  const [config] = load("WorldBossConfigData");
  const chests = load("RandomRewardBoxBoxData"), quests = load("WorldBossBattleQuestData");
  const difficulties = sortBy(load("WorldBossSubBattleBaseData"), "Id");  // a row's Id is the difficulty
  const monsters = helpers.monsters();
  const shard = currency(SHARD_CURRENCY);
  const lordName = plain("DIMENSIONAL_RIFT_NIGHTLORD_TITLE");

  // the game's text without its colour tags
  const plainText = key => escapeHtml(plain(key));

  // the Commanders now: the rows with a dungeon type, in its order
  const commanders = sortBy(load("WorldBossSubBattleInfoData").filter(row => row.DungeonType), "DungeonType");
  const commanderName = row => monsters.name(row.BossNumber);
  const boldName = row => `<b>${escapeHtml(commanderName(row))}</b>`;
  const timeLimit = largest(commanders.map(row => row.TimeLimit));

  // the reward tiers of a Commander or the Lord, and the Otherworldly Power (a currency) among a Commander's
  const tiersOf = enemyType =>
    sortBy(load("WorldBossBattleRewardData").filter(row => row.EnemyType === enemyType), "NeedPoint");
  const powerOf = commander => tiersOf(commander.EnemyType)
    .find(tier => tier.BaseRewardType >= FIRST_POWER && tier.BaseRewardType <= LAST_POWER).BaseRewardType;

  // a reward: the Spacetime Fracture Box by its own table, else the shared one
  const chestName = id => gameText(chests.byId(id).Name);
  const chestPicture = (id, cls) => picture(artPath(chests, "Id", id), cls, chestName(id));
  const rewardOf = (type, index, amount) => type === BOX_TYPE
    ? styled("rw", `${chestPicture(index, "ic")}${number(amount)} ${escapeHtml(chestName(index))}`)
    : reward(type, index, amount);
  const tierReward = tier => rewardOf(tier.BaseRewardType, tier.BaseRewardIndex, tier.BaseRewardCount);
  const rewardsOf = (types, ids, amounts) =>
    types.map((type, index) => rewardOf(type, ids?.[index], amounts[index])).join(" ");

  function intro() {
    const name = plain("DIMENSIONAL_RIFT");
    return {
      infobox: infobox(escapeHtml(name), picture(shard.icon, "lg", shard.name)),
      name: escapeHtml(name),
      commanderTitle: plainText("DIMENSIONAL_RIFT_ENEMY_TITLE_1"),
      lordTitle: plainText("DIMENSIONAL_RIFT_ENEMY_TITLE_2"),
      lordTries: facts.lordTries,
      shardName: escapeHtml(shard.name),
      slayerLevel: facts.slayerLevel,
      tally: duration(facts.tally, TALLY_UNIT),
    };
  }

  // the Commanders' battles: the difficulties, Nightmare Mode and the score
  function commanderBattles() {
    const difficultyTable = columnTable(difficulties, [
      ["Difficulty", "r", row => number(row.Id)],
      ["Stage", "r", row => number(row.StageIndex)],
      ["HP", "r", row => `×${number(row.HpFactor)}`],
      ["ATK", "r", row => `×${number(row.AtkFactor)}`],
      ["Base score", "r", row => number(row.BaseScore, false)],
    ]);

    const penalties = sortBy(load("WorldBossSubBattlePenaltyData"), "Id");
    const bonusUpTo = count => sum(penalties.slice(0, count).map(row => row.AddScore));
    const nightmareTable = columnTable(penalties, [
      ["Stage", "r", row => number(row.Id)],
      ["Penalty", row => plainText(`DIMENSIONAL_RIFT_PENALTY_${row.Id}`)],
      ["Amount", "r", row => row.DebuffType === DEBUFF_COMBAT_TIME
        ? `−${duration(row.DebuffValue)}` : `${number(row.DebuffValue)} %`],
      ["Bonus", "r", row => `+${number(row.AddScore)}`],
      ["Total bonus", "r", (row, index) => `+${number(bonusUpTo(index + 1))}`],
    ]);

    // the top score: the highest difficulty, every penalty, all the time left
    const topScore = Math.trunc(difficulties.at(-1).BaseScore + bonusUpTo(penalties.length)
      + config.TimeFactor * timeLimit);
    return {
      commanders: commanders.map(boldName).join(", "),
      commanderHp: number(config.MaxHp, false),
      timeFactor: config.TimeFactor,
      timeLimit: duration(timeLimit),
      topScore: number(topScore, false),
      difficultyFold: fold(`All ${number(difficulties.length)} difficulties`, difficultyTable),
      nightmareName: plainText("WORLD_BOSS_NIGHTMARE"),
      nightmareTable,
    };
  }

  // the Commanders' reward tiers, one column per Commander, and what each one's Otherworldly Power does
  function commanderRewards() {
    const tiers = commanders.map(row => tiersOf(row.EnemyType));
    const [firstTiers] = tiers;
    const hpLeft = tier => percent(100 * (config.MaxHp - tier.NeedPoint) / config.MaxHp, 0);
    const tierTable = columnTable(indexes(largest(tiers.map(rows => rows.length))), [
      ["Tier", "r", index => number(index + 1)],
      ["HP left", "r", index => firstTiers[index] ? hpLeft(firstTiers[index]) : ""],
      ["Points taken", "r", index => firstTiers[index] ? number(firstTiers[index].NeedPoint, false) : ""],
      ...commanders.map((row, column) => [escapeHtml(commanderName(row)),
        index => tiers[column][index] ? tierReward(tiers[column][index]) : ""]),
    ]);

    const powerLine = row => {
      const description = load("CurrencyBaseData").byId(powerOf(row)).Desc;
      const note = facts.powerNotes[powerOf(row)];
      return `${noWrap(currencyIcon(currency(powerOf(row))) + boldName(row))}: ${plainText(description)}`
        + (note ? ` (${escapeHtml(note)})` : "");
    };
    return {
      tierStep: percent(100 * firstTiers[0].NeedPoint / config.MaxHp, 0),
      sparkName: escapeHtml(currency(SPARK_CURRENCY).name),
      tierTable,
      powers: list(commanders.map(powerLine)),
      sparkPercent: percent(100 * facts.sparkFactor),
      commanderCount: commanders.length,
      sparkTotal: number(1 + facts.sparkFactor * commanders.length),
    };
  }

  // the Lord: phase 1 (the Legion), phase 2 (the Lord of Blood) and the reward tiers, the additional ones numbered
  function lord() {
    const [legionInfo, lordInfo] = sortBy(load("WorldBossMainBattleInfoData"), "Id");
    const waves = sortBy(load("WorldBossMainBattleWaveInfoData")
      .filter(wave => Math.floor(wave.Id / 100) === legionInfo.BossNumber), "WaveNumber");
    const enemyCount = wave => wave.MonsterCount * wave.RepeatCount;
    const legionTable = columnTable(waves, [
      ["Group", "r", wave => number(wave.WaveNumber + 1)],
      ["Enemy", wave => monsters.picture(wave.m1)],
      ["Count", "r", wave => number(enemyCount(wave))],
      ["Skill", wave => escapeHtml(facts.legionSkills[wave.m1])],
      ["HP ×", "r", wave => `×${decimal(monsters.row(wave.m1).Hp, 6)}`],
    ]);

    const tiers = tiersOf(LORD_REWARDS), additional = tiers.filter(tier => tier.IsAdditionalReward);
    const additionalName = tier => fill(plain("GUILD_QUEST_ADDITIONAL_REWARD"), [ROMAN[additional.indexOf(tier)]]);
    const lordTable = columnTable(tiers, [
      ["", tier => tier.IsAdditionalReward ? additionalName(tier) : ""],
      [plainText("WORLD_BOSS_NIGHT_LORD_TOTALSCORE_TITLE"), "r", tier => number(tier.NeedPointClient, false)],
      ["Reward", tierReward],
    ]);
    return {
      legionTitle: plainText("DIMENSIONAL_RIFT_NIGHTLORD_PHASE_1_TITLE"),
      legionCount: sum(waves.map(enemyCount)),
      legionTime: duration(legionInfo.TimeLimit),
      legionMultiplier: decimal(legionInfo.Multiplier, 6),
      legionLine: facts.legionLine,
      legionPerEnemy: facts.legionPerEnemy,
      lordName: escapeHtml(lordName),
      lordTime: duration(lordInfo.TimeLimit),
      lordHp: number(lordInfo.BaseHp),
      lordHpFactor: decimal(lordInfo.HpFactor, 6),
      lordMultiplier: decimal(lordInfo.Multiplier, 6),
      curseName: plainText("WORLD_BOSS_NIGHT_CURSE"),
      curseTime: duration(facts.curseTime),
      cursePercent: percent(facts.cursePercent),
      lordTable,
      defense: rewardsOf(config.CurrencyTypes, config.CurrencyIndex, config.Amounts),
      legionHp: number(legionInfo.BaseHp),
      legionAtk: number(legionInfo.BaseAtk),
      legionTable,
    };
  }

  // how the Lord of Blood fights: his three skills, their order, and what changes over the battle
  function lordMoves() {
    const lordInfo = sortBy(load("WorldBossMainBattleInfoData"), "Id")[1], { absorb, shot, prison } = facts.lord;
    return {
      absorbStones: absorb.stones,
      absorbLeast: absorb.least,
      absorbDamage: percent(absorb.damage),
      absorbHeal: percent(absorb.heal),
      absorbTimes: absorb.times,
      shotDamage: percent(shot.damage),
      prisonTime: duration(prison.time),
      prisonDamage: percent(prison.damage),
      prisonStones: prison.stones,
      lordWait: duration(lordInfo.AttackSpeed),
      lordGrowth: percent(100 * (lordInfo.AtkFactor - 1)),
      growthStart: duration(facts.lord.growthStart),
      lordControl: duration(facts.lord.maxControl),
    };
  }

  // the missions, and what the boxes of the defense reward and the missions hold
  function missionsAndBoxes() {
    const missions = sortBy(sortBy(quests, "NeedCount"), "WorldBossQuestType");
    const missionTable = columnTable(missions, [
      ["Mission", quest => fill(plain(MISSION_TEXTS[quest.WorldBossQuestType]), [number(quest.NeedCount, false)])],
      ["Goal", "r", quest => number(quest.NeedCount, false)],
      ["Reward", quest => rewardsOf(quest.RewardType, quest.RewardIndex, quest.RewardAmounts)],
    ]);

    const boxesOf = (types, ids) => types.flatMap((type, index) => type === BOX_TYPE ? [ids[index]] : []);
    const boxIds = unique([...boxesOf(config.CurrencyTypes, config.CurrencyIndex),
      ...quests.flatMap(quest => boxesOf(quest.RewardType, quest.RewardIndex))]);
    const contentsOf = id => {
      const items = load("RandomRewardBoxGroupData").filter(row => row.Group === chests.byId(id).Group);
      const total = sum(items.map(row => row.Rate));
      return items.map(row => noWrap(`${reward(row.CurrencyType, row.CurrencyIndex, row.Amount)} `
        + dim(percent(100 * row.Rate / total)))).join(" · ");
    };
    const boxTable = columnTable(boxIds, [
      ["Box", id => noWrap(`${chestPicture(id, "md")}<b>${escapeHtml(chestName(id))}</b>`)],
      ["Holds", contentsOf],
    ]);
    return {
      totalScoreName: plainText("DIMENSIONAL_RIFT_TOTAL_SCORE"),
      missionTable,
      boxName: escapeHtml(chestName(boxIds[0])),
      boxTable,
    };
  }

  // each Commander at difficulty 1 (HP = base × the difficulty's HP factor; ATK likewise), and the Lord's picture
  function enemies() {
    const [first] = difficulties;
    const portrait = row => {
      const [path, size, box] = facts.commanderAnim[powerOf(row)];
      const shown = box ? cropPicture(path, size, box, PORTRAIT_HEIGHT, commanderName(row))
        : picture(path, "md", commanderName(row));
      return `${shown}<br>`;
    };
    // the promotion mission with the same boss
    const missionOf = commander => helpers.promotions().all.find(row => row.BossNumber === commander.BossNumber);
    const enemyTable = columnTable(commanders, [
      ["Enemy", row => portrait(row) + boldName(row)],
      ["HP", "r", row => number(row.EnemyHp * row.BossHpFactor * monsters.row(row.BossNumber).Hp * first.HpFactor)],
      ["ATK", "r", row => number(row.EnemyAtk * row.BossAtkFactor * monsters.row(row.BossNumber).Atk
        * first.AtkFactor)],
      ["Attack speed", "r", row => number(row.AttackSpeed)],
      ["Time", "r", row => duration(row.TimeLimit)],
      ["Promotion mission", row => noWrap(promotionLink(missionOf(row).Id))],
    ]);
    // the one who comes after his helpers, and how many those are
    const host = commanders.find(row => row.Id === facts.helpers.commander);
    const wave = load("WorldBossSubBattleWaveInfoData").find(row => Math.floor(row.Id / 100) === host.BossNumber);
    return {
      enemyTable,
      hostName: escapeHtml(commanderName(host)),
      helperCount: number(host.WaveCount * wave.MonsterCount * wave.RepeatCount),
      helpersLeft: facts.helpers.left,
      helpersTime: duration(facts.helpers.timeLeft),
      lordPicture: gallery([`${picture(facts.lordAnim, "lg", lordName)}<br><b>${escapeHtml(lordName)}</b>`], 150),
    };
  }

  return {
    ...intro(),
    ...commanderBattles(),
    ...commanderRewards(),
    ...lord(),
    ...lordMoves(),
    ...missionsAndBoxes(),
    ...enemies(),
  };
}
