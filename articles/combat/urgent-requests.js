// The Urgent Requests' values (urgent-requests.md writes the words): each request, its battle and enemies, and the
// enemies' HP by your promotion. `facts` holds the constants no table has (facts/urgent-requests.json).
// TimeAttackBattleData BattleType (the others: waves, then the boss)
const BATTLE_BOSS_ALONE = 2, BATTLE_DEFEAT_ALL = 3;

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, gameText, oneLine, escapeHtml, number, duration, range, extent, largest,
    columnTable, noWrap, dim, infobox, picture, load, currency, currencyAmount, reward, decimal, formula,
    promotionLink } = helpers;
  const monsters = helpers.monsters();
  const requests = sortBy(load("TimeAttackMissionData"), "Id");
  const battles = requests.map(request => load("TimeAttackBattleData").byId(request.Id));
  const firstRequest = requests[0], lastRequest = requests.at(-1);
  const title = request => escapeHtml(oneLine(`POPUP_TIME_ATTACK_TITLE_${request.Id}`).trim());
  const boldNumber = ({ Id }) => `<b>${number(Id)}</b>`;

  // an ordinary enemy's HP rate is its own times its size (rounded to 1/100 as the game does), the boss's its own; ATK
  // is divided by the stage boss's multiplier, which these enemies do not get
  const float32 = Math.fround;
  const hpRate = (id, size = 1) => Math.floor(float32(float32(float32(monsters.row(id).Hp) * size) * 100)) / 100;
  const atkRate = id => Math.floor(float32(float32(monsters.row(id).Atk) * 100)) / 100 / facts.stageBossAtk;

  // every request
  function requestList() {
    const [shortestWindow, longestWindow] = extent(requests.map(request => request.Time));
    const requestTable = columnTable(requests, [
      ["#", "r", boldNumber],
      ["Request", request => `“${title(request)}”`],
      ["Stage", "r", request => number(request.StartStageNum)],
      ["Window", "r", request => noWrap(duration(request.Time, "min"))],
      ["Reward", request =>
        noWrap(reward(request.BaseRewardType, request.BaseRewardIndex, request.BaseRewardCount))],
    ]);
    return {
      requestCount: requests.length,
      firstTitle: title(firstRequest),
      lastTitle: title(lastRequest),
      shortestWindow: escapeHtml(duration(shortestWindow, "min")),
      longestWindow: escapeHtml(duration(longestWindow, "min")),
      firstStage: firstRequest.StartStageNum,
      firstPromotion: promotionLink(facts.promotion),
      lastStage: lastRequest.StartStageNum,
      requestTable,
    };
  }

  // the battles: what most of them share, and the requests that differ
  function sharedStats() {
    const [shortestTimer, longestTimer] = extent(battles.map(battle => battle.TimeLimit));
    const mostCommon = column => sortBy(groupBy(battles, column), ([, rows]) => -rows.length)[0][0];
    const exceptions = (column, format = number) => {
      const common = mostCommon(column);
      const odd = battles.filter(battle => battle[column] !== common);
      if (!odd.length) return "";
      return ` (request ${odd.map(battle => `${number(battle.Id)}: ${format(battle[column])}`).join(", ")})`;
    };
    return {
      shortestTimer: duration(shortestTimer),
      longestTimer: duration(longestTimer),
      accuracy: mostCommon("Accuracy"),
      accuracyExceptions: exceptions("Accuracy"),
      dodge: mostCommon("Miss"),
      dodgeExceptions: exceptions("Miss"),
      attackWait: duration(mostCommon("AttackSpeed")),
      waitExceptions: exceptions("AttackSpeed", duration),
    };
  }

  // the enemies of each battle
  function enemies() {
    const waves = new Map(load("TimeAttackBattleWaveInfoData").map(wave => [wave.BattleIndex, wave]));
    const battleKind = (battle, perWave) => {
      if (battle.BattleType === BATTLE_BOSS_ALONE) return "the boss alone";
      if (battle.BattleType === BATTLE_DEFEAT_ALL) {
        const split = battle.WaveCount > 1 ? ` (${number(battle.WaveCount)} waves of ${number(perWave)})` : "";
        return `defeat all ${number(battle.WaveCount * perWave)}${split}`;
      }
      const waveCount = battle.WaveCount - (battle.Boss ? 1 : 0);
      const wavesText = waveCount === 1 ? "a wave" : `${number(waveCount)} waves`;
      return `${wavesText} of ${number(perWave)}${battle.Boss ? ", then the boss" : ""}`;
    };
    // a battle with its boss (null: none) and its other enemies, as a wave row lists them: { id, size }
    const lineUps = battles.map(battle => {
      const wave = waves.get(battle.Id);
      const boss = battle.Boss ? battle.BossNumber : null;
      const foes = wave ? wave.monster.slice(0, wave.MonsterCount).map((id, index) => ({ id, size: wave.scale[index] }))
        .filter(({ id }) => id !== boss) : [];
      const perWave = wave ? wave.MonsterCount * wave.RepeatCount : 0;
      return { battle, boss, foes, kind: battleKind(battle, perWave) };
    });
    const pictures = ({ boss, foes }) => {
      const ids = unique([...(boss === null ? [] : [boss]), ...foes.map(({ id }) => id)]);
      const names = unique(ids.map(id => monsters.name(id)).filter(Boolean)).join(", ");
      return `${noWrap(ids.map(id => monsters.inlinePicture(id, 36)).join(""))}<br>${dim(escapeHtml(names))}`;
    };
    const multiple = value => `×${decimal(value)}`;
    const bossCell = rateOf => ({ boss }) => boss === null ? "–" : noWrap(multiple(rateOf(boss)));
    const foesCell = rateOf => ({ foes }) =>
      foes.length ? noWrap(range(...extent(foes.map(rateOf)), multiple)) : "–";
    return columnTable(lineUps, [
      ["#", "r", ({ battle }) => boldNumber(battle)],
      ["Boss and enemies", pictures],
      ["Battle", ({ kind }) => escapeHtml(kind)],
      ["Timer", "r", ({ battle }) => noWrap(duration(battle.TimeLimit))],
      ["Boss HP", "r", bossCell(id => hpRate(id))],
      ["Boss ATK", "r", bossCell(atkRate)],
      ["Enemy HP", "r", foesCell(({ id, size }) => hpRate(id, size))],
      ["Enemy ATK", "r", foesCell(({ id }) => atkRate(id))],
    ]);
  }

  // the enemies' HP by promotion: the promotions with the same factors in a row, the requests that use the same factor
  // in a column
  function promotions() {
    const factorRows = sortBy(load("TimeAttackPlayerClassFactorData").filter(row => row.Id >= facts.promotion), "Id");
    const groups = [];
    for (const row of factorRows) {
      const group = groups.at(-1);
      if (group && group.factors.join() === row.Factors.join()) group.to = row.Id;
      else groups.push({ from: row.Id, to: row.Id, factors: row.Factors });
    }
    // the last row holds for every promotion past it
    const topPromotion = largest(load("ContentsOpenBaseData").map(row => row.PlayerClass));
    groups.at(-1).to = Math.max(groups.at(-1).to, topPromotion);

    const promotion = id => noWrap(`<b>${promotionLink(id)}</b>`);
    // request numbers as runs: 1–10, 12, 16
    const runs = ids => {
      const found = [];
      for (const id of ids) {
        if (found.at(-1)?.[1] === id - 1) found.at(-1)[1] = id;
        else found.push([id, id]);
      }
      return found.map(([from, to]) => from === to ? `${from}` : `${from}–${to}`).join(", ");
    };
    const factorColumns = sortBy(groupBy(battles, "PlayerClassFactorIndex"), ([column]) => column);
    const promotionTable = columnTable(groups, [
      ["Your promotion", ({ from, to }) =>
        from === to ? promotion(from) : noWrap(`${promotion(from)} – ${promotion(to)}`)],
      ...factorColumns.map(([column, rows]) => [
        `${rows.length > 1 ? "Requests" : "Request"} ${runs(rows.map(battle => battle.Id))}`, "r",
        ({ factors }) => `×${number(factors[column])}`]),
    ]);

    // the first promotion whose factors rise again over the one before
    const riseRow = factorRows.find((row, index) => index > 0 && row.Factors[0] > factorRows[index - 1].Factors[0]);
    // a worked example: the first request's boss at the first promotion
    const [battle] = battles;
    const exampleRate = hpRate(battle.BossNumber);
    const exampleFactor = factorRows[0].Factors[battle.PlayerClassFactorIndex];
    return {
      riseAt: promotionLink(riseRow.Id),
      exampleClass: promotionLink(factorRows[0].Id),
      exampleRequest: battle.Id,
      exampleBoss: escapeHtml(monsters.name(battle.BossNumber)),
      exampleRate: decimal(exampleRate),
      exampleFactor: decimal(exampleFactor),
      exampleTotal: decimal(exampleRate * exampleFactor),
      promotionTable,
    };
  }

  // how the requests have changed: those after the first ones were added later
  function history() {
    const { first, before, firstCount, firstLastStage, lowered, lastOld, grown } = facts.history;
    const added = requests.filter(request => request.Id > firstCount);
    return {
      firstVersion: escapeHtml(first),
      beforeVersion: escapeHtml(before),
      firstCount,
      firstLastStage,
      loweredVersion: escapeHtml(lowered),
      addedFirst: added[0].Id,
      addedLast: added.at(-1).Id,
      addedFirstStage: added[0].StartStageNum,
      addedLastStage: added.at(-1).StartStageNum,
      lastOldVersion: escapeHtml(lastOld),
      grownVersion: escapeHtml(grown),
    };
  }

  const [config] = load("TimeAttackConfigData");
  const requestName = text("POPUP_TIME_ATTACK_TITLE");
  return {
    infobox: infobox(requestName, picture(facts.kir.anim, "lg", gameText("POPUP_TIME_ATTACK_KIR"))),
    kir: text("POPUP_TIME_ATTACK_KIR"),
    name: requestName,
    ...requestList(),

    wait: duration(config.IntervalMinute, "min"),
    nextLeft: facts.nextLeft,
    claimText: escapeHtml(oneLine("POPUP_TIME_ATTACK_TITLE_REWARD").trim()),
    extensionName: text("TIME_ATTACK_RESET"),
    extensionCost: currencyAmount(currency(config.ResetCurrency), config.ResetCurrencyAmount),

    stageBossAtk: facts.stageBossAtk,
    formula: formula([
      "enemy HP = your best stage's boss HP × the enemy's HP rate × your promotion's factor",
      `enemy ATK = your best stage's boss ATK ÷ ${number(facts.stageBossAtk)} × the enemy's ATK rate`,
    ]),
    ...sharedStats(),
    ...promotions(),
    enemyTable: enemies(),

    ...history(),
  };
}
