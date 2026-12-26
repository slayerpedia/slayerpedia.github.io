// The Guild's values (guild.md writes the words). `facts` holds the constants no table has (facts/guild.json). Most of
// the guild runs on the game's server: the article says what the game itself shows.
const GUILD_OPENS = 309;  // ContentsOpenConditionData Content (Guild): a promotion
const COIN = 39, SKIN_COIN = 40, AFFINITY = 41, CONTRIBUTION = 42, DIAMOND = 1;  // CurrencyTypes values
const RANDOM_BOX = 130;  // a reward that is a random box
const TODAY_ITEM = 0;  // the shop's daily skill card item has no currency type
const BONUS_SKIN_BOX = 1003;  // the box the Guild Skin Coin comes in, sold in the shop's groups
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const PERIOD = { 1: "a day", 2: "a week", 3: "a month" };
const ONCE = 6;  // PeriodLimitType: once
const GET_CLASS = 1;  // SkinCostumeData GetType: the costume a class comes with
const DUEL = 1, QUIZ = 2, RELAY = 3;  // GuildMiniGameType
// the Guild Request's battle kinds (BattleType) in the order shown, and what each is
const BATTLE_KINDS = [[3, "waves of ordinary enemies"], [1, "waves ending in a boss"], [2, "a single huge boss"]];
const ADVANTAGES = ["SKILLDMG_GRADE", "SKILLDMG_COUNT", "SKILLDMG_COOLTIME", "ATTACKSPEED", "COOLTIMECHARGE",
  "MOVESPEED"];
const PENALTIES = ["SKILL_UNAVAILBALE", "SKILL_UNAVAILBALE_GRADE", "SKILL_UNAVAILBALE_DMGTYPE",
  "SKILL_UNAVAILBALE_COUNT", "SKILL_UNAVAILBALE_COOLTIME", "ATTACKSPEED", "COOLTIMECHARGE", "MANACHARGE", "MOVESPEED",
  "SKILL_LOCK"];
const FREEZE = 110;  // GuildQuestFieldEffectData DebuffType of the last: DebuffValue is its seconds
// the Divine Beast's four ways to connect (GuildDonationTypes 1-4), which are also the four beasts
const BEASTS = [1, 2, 3, 4];

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, indexes, padded, sum, largest, gameText, plain, escapeHtml, picture, number,
    percent, duration, extent, spread, columnTable, infobox, load, currency, currencyAmount, currencyIcon, reward,
    noWrap, dim, styled, element, firstFrame, banner, gallery, artPath, official, posted, opens, link, classLink,
    promotionLink } = helpers;
  const [settings] = load("GuildConfigData");
  const ability = load("GuildBeastAbilityData"), members = load("GuildMemberCountData");
  const assist = load("GuildAssistData"), shopUnlock = load("GuildShopUnlockData");
  const coin = currency(COIN), affinity = currency(AFFINITY), contribution = currency(CONTRIBUTION);
  const diamond = currency(DIAMOND);

  const plainText = key => escapeHtml(plain(key));
  const amount = (info, count) => noWrap(`${currencyIcon(info)}${number(count)}`);
  const named = (info, count) => noWrap(currencyAmount(info, count));
  const promotion = id => noWrap(promotionLink(id));
  const beastName = beast => text(`GUILD_BEAST_NAME_${beast}`);
  const beastAction = beast => text(`GUILD_BEAST_DONATION_${beast}`);

  // each blessing's table has a row per guild level, with the blessing's own level in Level
  function atLevel(rows, level) {
    const found = rows.find(row => row.GuildLevel === level);
    if (!found) throw new Error(`guild: no row for guild level ${level}`);
    return found;
  }
  const levels = sortBy(load("GuildLevelData"), "Level");
  const maxLevel = levels.at(-1).Level;

  // a reward (type, index, amount): a random box by its own table, else as the tables give it
  const boxes = load("RandomRewardBoxBoxData");
  const boxName = id => gameText(boxes.byId(id).Name);
  const boxPicture = (id, size) => picture(artPath(boxes, "Id", id), size, boxName(id));
  function give(type, index, count) {
    if (type !== RANDOM_BOX) return reward(type, index, count);
    const shown = count > 1 ? `${number(count)} ` : "";
    return styled("rw", `${boxPicture(index, "ic")}${shown}${escapeHtml(boxName(index))}`);
  }

  // joining and founding
  const joining = () => ({
    openGuild: text("GUILD_JOIN_FREE"),
    requestGuild: text("GUILD_JOIN_REQUEST"),
    maxApplications: settings.MaxRequestCount,
    founderPromotion: promotion(settings.CreatablePlayerClassIndex),
    foundCost: named(diamond, settings.CreateDiamond),
    nameRule: text("GUILD_TEMP_09").replace(/^Guild name must be /, "").replace(/ long\.$/, ""),
    defaultPromotion: promotionLink(opens(GUILD_OPENS).value),
    masterName: text("GUILD_MASTER"),
    subMasterMax: settings.MaxSubMasterCount,
    subMasterName: text("GUILD_CO_MASTER"),
    leaveWait: duration(settings.LeaveInterval),
  });

  // connecting with the Divine Beast
  function connecting() {
    const costs = sortBy(load("GuildBeastFriendshipData"), "Id").map(row => row.FriendShipDiamond);
    const first = atLevel(assist, 1), top = atLevel(assist, maxLevel);
    return {
      connectTimes: costs.length,
      connectCosts: costs.slice(1).map(cost => amount(diamond, cost)).join(", "),
      eggActions: BEASTS.map(beast => `<b>${beastAction(beast)}</b>`).join(", "),
      hatchLevel: settings.BeastChangeLevel,
      beastActions: BEASTS.map(beast => `${beastName(beast)}: ${beastAction(beast)}`).join(", "),
      assistName: text("GUILD_BEAST_BLESS_NAME_ASSIST"),
      startAffinity: amount(affinity, first.BeastExp),
      affinityName: escapeHtml(affinity.name),
      startContribution: amount(contribution, first.GuildAssist),
      contributionName: escapeHtml(contribution.name),
      startCoin: amount(coin, first.ShopCoin),
      coinName: escapeHtml(coin.name),
      topAffinity: amount(affinity, top.BeastExp),
      topContribution: amount(contribution, top.GuildAssist),
      topCoin: amount(coin, top.ShopCoin),
      totalAffinity: amount(affinity, sum(levels.map(row => row.NeedExp))),
      maxLevel,
      quizTitle: text("GUILD_MINIGAME_QUIZ"),
    };
  }

  // the guild's levels and the four blessings
  function blessings() {
    const abilityName = text("GUILD_BEAST_BLESS_NAME_ABILITY"), memberName = text("GUILD_BEAST_BLESS_NAME_MEMBER");
    const assistName = text("GUILD_BEAST_BLESS_NAME_ASSIST");
    const shopUnlockName = text("GUILD_BEAST_BLESS_NAME_SHOPUNLOCK");
    const rises = (rows, level) => level > 1 && atLevel(rows, level).Level !== atLevel(rows, level - 1).Level;

    // which blessing rises at each level: one each up to some level, then (in this build) only Divine Evolution now
    // and then
    const names = [[ability, abilityName], [members, memberName], [assist, assistName], [shopUnlock, shopUnlockName]];
    const risesAt = level => names.filter(([rows]) => rises(rows, level)).map(([, name]) => name);
    const levelNumbers = levels.map(row => row.Level);
    const quietLevel = levelNumbers.find(level => level > 1 && !risesAt(level).length);
    const lateLevels = levelNumbers.filter(level => level > quietLevel && risesAt(level).length);
    if (!quietLevel || !lateLevels.length) {
      throw new Error("guild: every level raises a blessing, or none after the quiet ones");
    }

    // a blessing's column: bold at the levels it changes
    const blessingColumn = (head, cls, rows, show) => [head, cls, ({ Level: level }) => {
      const html = show(atLevel(rows, level));
      return rises(rows, level) ? `<b>${html}</b>` : html;
    }];
    const connectionGives = row => noWrap([amount(affinity, row.BeastExp), amount(contribution, row.GuildAssist),
      amount(coin, row.ShopCoin)].join(" "));
    const levelTable = columnTable(levels, [
      ["Level", "c", row => `<b>${number(row.Level)}</b>`],
      [`${escapeHtml(affinity.name)} to the next`, "r", row => amount(affinity, row.NeedExp)],
      blessingColumn(abilityName, "c", ability, row => number(row.Level)),
      blessingColumn(memberName, "r", members, row => `${number(row.Level)} · ${number(row.MaxMemberCount)} members`),
      blessingColumn(`${assistName}: each connection gives`, "r", assist,
        row => `${number(row.Level)} · ${connectionGives(row)}`),
      blessingColumn(shopUnlockName, "c", shopUnlock, row => number(row.Level)),
    ]);
    return {
      blessingTitle: text("GUILD_BEAST_BLESS"),
      fullLevels: quietLevel - 1,
      lateRises: lateLevels.map(level => `${risesAt(level)[0]} rises again, at level ${number(level)}`).join(", and "),
      abilityName,
      memberName,
      memberMin: extent(members.map(row => row.MaxMemberCount))[0],
      shopUnlockName,
      changeRank: facts.changeRank,
      changeCost: named(diamond, settings.BeastChangeDiamond),
      levelTable,
    };
  }

  // the shop, and the boxes it sells
  const shop = load("GuildShopData");
  function guildShop() {
    const skinCoin = currency(SKIN_COIN);
    const todayLink = link("#todays-item", "changing every day");
    const item = row => row.CurrencyType === TODAY_ITEM
      ? `<b>${text("GUILD_ITEM_TODAY")}</b>: one skill's cards, ${todayLink}`
      : give(row.CurrencyType, row.CurrencyIndex, row.CurrencyAmount);
    function neededLevel({ GuildLevel: level }) {
      if (level <= 1) return "—";
      return `${number(level)} ${dim(`(Regular Customer ${number(atLevel(shopUnlock, level).Level)})`)}`;
    }
    const coinRows = shop.filter(row => row.NeedCurrencyType === COIN);
    const skinRows = shop.filter(row => row.NeedCurrencyType === SKIN_COIN);
    return {
      coin: named(coin),
      skinCoin: named(skinCoin),
      skinCoinSource: escapeHtml(boxName(BONUS_SKIN_BOX)),
      shopNote: plainText("GUILD_TEMP_55"),
      shopTable: columnTable(sortBy(sortBy(coinRows, "Id"), "GuildLevel"), [
        ["Item", item],
        ["Price", "r", row => row.Cost ? amount(coin, row.Cost) : "free"],
        ["Limit", "c", row => row.PeriodLimitType === ONCE ? "once"
          : `${number(row.BuyCount)} ${PERIOD[row.PeriodLimitType]}`],
        ["Guild level", "c", neededLevel],
      ]),
      skinCoinName: escapeHtml(skinCoin.name),
      skinCount: skinRows.length,
      skinPrices: spread(skinRows.map(row => row.Cost)),
      skinExample: text("SKIN_COSTUME_0192"),
      todayTitle: text("GUILD_ITEM_TODAY"),
      todayList: load("GuildShopCycleData")
        .map(row => give(row.CurrencyType, row.CurrencyIndex, row.CurrencyAmount)).join(", "),
    };
  }

  // the boxes the shop sells: their contents and chances, checked against the posted rates
  function shopBoxes() {
    const groups = load("RandomRewardBoxGroupData");
    const sold = shop.filter(row => row.CurrencyType === RANDOM_BOX).map(row => row.CurrencyIndex);
    if (groups.some(row => row.Group === BONUS_SKIN_BOX)) sold.push(BONUS_SKIN_BOX);
    const boxIds = sortBy(unique(sold), id => id);
    function contentsOf(id) {
      const rows = groups.filter(row => row.Group === boxes.byId(id).Group);
      const total = sum(rows.map(row => row.Rate));
      return rows.map(row => ({ ...row, chance: 100 * row.Rate / total }));
    }
    const holds = id => contentsOf(id).map(row =>
      noWrap(`${give(row.CurrencyType, row.CurrencyIndex, row.Amount)} ${dim(percent(row.chance))}`));

    const rates = official("Random Reward Chest Rates");
    function differs(id) {
      const chances = sortBy(contentsOf(id).map(row => row.chance), chance => chance);
      const postedChances = sortBy(rates.rows.filter(row => row[0] === boxName(id)).map(row => row[3]), parseFloat);
      return chances.length !== postedChances.length
        || postedChances.some((chance, index) => !rates.same(chance, chances[index]));
    }
    return {
      boxTable: columnTable(boxIds, [
        ["Box", id => noWrap(`${boxPicture(id, "md")}<b>${escapeHtml(boxName(id))}</b>`)],
        ["Holds", id => holds(id).join(" · ")],
      ]),
      postedLine: posted(rates, boxIds.filter(differs).map(id => escapeHtml(boxName(id))), "These chances"),
    };
  }

  // the minigames
  const gameName = type => text(facts.games[type]);
  function minigames() {
    const [quiz] = load("GuildMiniGameQuizConfigData"), [duel] = load("GuildMiniGameSwordSparringConfigData");
    const quizBonus = place => reward(quiz[`BonusReward${place}Currency`], quiz[`BonusReward${place}Index`],
      quiz[`BonusReward${place}Amount`]);
    return {
      miniGameLocked: plainText("GUILD_MINIGAME_NOT_ENOUGH_LEVEL"),
      settlement: duration(settings.MiniGameSettlementSecond),
      rankingInfo: plainText("GUILD_MINIGAME_RANKING_INFO"),
      duelName: gameName(DUEL),
      duelHearts: duel.TotalHp / facts.duel.hpPerHeart,
      tapTime: duration(facts.duel.tapTime),
      lastDuel: number(largest(load("GuildMiniGameSwordSparringData").map(row => row.Id))),
      // each element is beaten by the next, Earth by Fire
      elementWheel: [1, 2, 3, 4].map(type => `${element(type % 4 + 1)} beats ${element(type)}`).join(", "),
      fire: element(1),
      water: element(2),
      wind: element(3),
      earth: element(4),
      quizName: gameName(QUIZ),
      quizBonusOne: quizBonus(1),
      quizBonusTwo: quizBonus(2),
      relayName: gameName(RELAY),
    };
  }

  // the Single-Log Bridge Battle's numbers
  function bridgeBattle() {
    const { bridge } = facts;
    return {
      bridgeTime: duration(bridge.time),
      winTime: duration(bridge.winTime),
      hiddenTime: duration(bridge.hiddenTime),
      dotoTime: duration(bridge.dotoTime),
      bridgeHearts: bridge.hearts,
      hiddenAfter: bridge.hiddenAfter,
      hiddenChance: percent(bridge.hidden),
      feverWins: bridge.fever,
      feverDoto: bridge.feverDoto,
      feverTime: duration(bridge.feverTime),
      feverKills: bridge.feverKills,
      dotoAfter: bridge.dotoAfter.join("–"),
      dotoElements: bridge.dotoElements,
      winPoints: bridge.scoreWin,
      comboPoints: bridge.scoreCombo,
      rageTimes: bridge.rageTimes,
      rageTime: duration(bridge.rageTime),
      blizzardCount: bridge.blizzard,
      manaTime: duration(bridge.manaTime),
      thunderCount: bridge.thunder,
    };
  }

  // the daily missions: one row per minigame and slot, with every mission the slot may give
  function missionTable() {
    const missions = load("GuildMiniGameMissionData");
    function missionText({ GuildMiniGameType, MissionType: type, MissionSubCount, MissionCount }) {
      const relay = GuildMiniGameType === RELAY;
      const inOneGame = number(MissionSubCount), count = number(MissionCount);
      const say = (key, ...values) => values.reduce((words, value, index) => words.replace(`{${index}}`, value),
        plainText(`GUILD_MINIGAME_${key}`));
      if (type >= 2 && type <= 5) {
        return say(relay ? "RELAYBATTLE_MISSION_WIN_TYPE" : "MISSION_WIN_DMGTYPE", element(type - 1), count);
      }
      switch (type) {
        case 1: return say("MISSION_PLAY", count);
        case 6: return say("MISSION_WIN_STREAK", inOneGame);
        case 7: return say(relay ? "RELAYBATTLE_MISSION_WIN_COUNT" : "MISSION_WIN_COUNT", inOneGame);
        case 8: return say("MISSION_WIN_TOTAL_COUNT", count);
        case 9: return say("RELAYBATTLE_MISSION_COMBO", inOneGame);
        case 10: return say("RELAYBATTLE_MISSION_SCORE", inOneGame);
        case 11: return say("RELAYBATTLE_MISSION_WIN_BOSS", count);
        case 12: return say("RELAYBATTLE_MISSION_FEVER", count);
        case 13: return say("RELAYBATTLE_MISSION_SKILL", inOneGame);
        default: return "";
      }
    }
    // the reward stands in its own column when all of a slot's missions give the same, else after each mission
    function slotRow(type, slot) {
      const choices = missions.filter(row => row.GuildMiniGameType === type && row.SlotIndex === slot);
      const rewards = choices.map(row => reward(row.RewardCurrency, row.RewardIndex, row.RewardAmount));
      const same = unique(rewards).length === 1;
      const lines = choices.map((row, index) => missionText(row) + (same ? "" : ` ${dim(`→ ${rewards[index]}`)}`));
      return { type, slot, missions: lines.join("<br>"), reward: same ? rewards[0] : "" };
    }
    const gameTypes = sortBy(unique(missions.map(row => row.GuildMiniGameType)), type => type);
    const rows = gameTypes.flatMap(type => indexes(facts.missionSlots).map(slot => slotRow(type, slot)));
    return columnTable(rows.filter(row => row.missions), [
      ["Minigame", row => row.slot === 0 ? `<b>${gameName(row.type)}</b>` : ""],
      ["Mission", "c", row => number(row.slot + 1)],
      ["One of", row => row.missions],
      ["Reward", row => row.reward],
    ]);
  }

  // the duel's opponents, each wearing a costume; a class's costume has the class's Id
  function duelTable() {
    const costumes = load("SkinCostumeData");
    function opponent({ Costume: id }) {
      const costume = costumes.find(row => row.Id === id);
      const name = gameText(costume ? costume.Name : `SKIN_COSTUME_${padded(id, 4)}`);
      const shownName = costume?.GetType === GET_CLASS ? classLink(id) : escapeHtml(name);
      return noWrap(`${firstFrame(costumes, "Id", id, 40, name, "flush")} ${shownName}`);
    }
    return columnTable(sortBy(load("GuildMiniGameSwordSparringData"), "Id"), [
      ["Stage", "c", row => number(row.Id)],
      ["Opponent", opponent],
      ["Points for a win", "r", row => number(row.WinScore)],
      ["Elements you can pick", "c", row => number(row.MyAttributeCount)],
      ["Elements it may use", "c", row => number(row.EnemyAttributeCount)],
      ["Time to pick", "c", row => row.BattleTime ? duration(row.BattleTime) : "—"],
    ]);
  }

  // the Guild Request: the requests and their battles
  function guildRequest() {
    const requests = sortBy(load("GuildQuestBaseData"), "Id"), battles = load("GuildQuestBattleInfoData");
    function roman(value) {
      if (!ROMAN[value]) throw new Error(`guild: no roman numeral for ${value}`);
      return ROMAN[value];
    }
    function battlesOf(kind) {
      const rows = battles.filter(battle => battle.BattleType === kind);
      if (!rows.length) throw new Error(`guild: no battle of kind ${kind}`);
      return rows;
    }
    const effects = (kind, keys) => keys
      .map(key => plainText(`GUILD_QUEST_${kind}_${key}`).replace(/\{\d\}/g, "…")).join("; ");
    return {
      requestInfo: plainText("GUILD_QUEST_DESC"),
      requestCount: requests.length,
      lastRoman: roman(requests.length),
      advantageTitle: text("GUILD_QUEST_ADVANTAGE_TITLE"),
      penaltyTitle: text("GUILD_QUEST_PENALTY_TITLE"),
      searchName: text("GUILD_QUEST_SEARCH"),
      requestTable: columnTable(requests, [
        ["Request", "c", row => `<b>${roman(row.Id)}</b>`],
        ["Members who can clear it", "c", row => number(row.MaxClearCount)],
        ["Enemy HP and ATK", "r", row => `×${number(row.MonsterHpFactor)}`],
      ]),
      battleTable: columnTable(BATTLE_KINDS, [
        ["Battle", ([, label]) => `<b>${label}</b>`],
        ["Waves", "r", ([kind]) => spread(battlesOf(kind).map(battle => battle.WaveCount))],
        ["Time limit", "r", ([kind]) => spread(battlesOf(kind).map(battle => battle.TimeLimit), duration)],
      ]),
      advantages: effects("ADVANTAGE", ADVANTAGES),
      penalties: effects("PENALTY", PENALTIES),
      freezeEvery: spread(load("GuildQuestFieldEffectData").filter(row => row.DebuffType === FREEZE)
        .map(row => row.DebuffValue), duration),
    };
  }

  // the Guild Request's rewards: a member's own by difficulty, and the guild's by points
  function requestRewards() {
    const personal = load("GuildQuestPersonalRewardData"), guildRewards = load("GuildQuestGuildRewardData");
    const difficulties = groupBy(sortBy(personal, "PlayerClassIndex"), "PlayerClassIndex");
    const additional = plainText("GUILD_QUEST_ADDITIONAL_REWARD").replace("{0}", "");
    const strength = load("GuildQuestBattleMonsterBaseData");  // the stage whose enemies each difficulty takes
    return {
      lowestPromotion: promotionLink(difficulties[0][0]),
      personalTable: columnTable(difficulties, [
        ["Difficulty", ([id]) => promotion(id)],
        ["Enemies of stage", "r", ([id]) => number(strength.find(row => row.PlayerClassIndex === +id).StageHp + 1)],
        ...personal[0].RewardTypes.map((type, index) => [named(currency(type)), "r",
          ([, rows]) => noWrap(spread(rows.map(row => row.RewardAmounts[index])))]),
      ]),
      lastTier: largest(guildRewards.filter(row => !row.IsAdditionalReward).map(row => row.NeedPoint)),
      tierTable: columnTable(sortBy(guildRewards, "NeedPoint"), [
        ["Guild points", "r", row => number(row.NeedPoint)],
        ["Reward", row => give(row.BaseRewardType, row.BaseRewardIndex, row.BaseRewardCount)],
        ["", "c", row => row.IsAdditionalReward ? additional : ""],
      ]),
    };
  }

  // the Divine Beast's looks: one row per beast, each starting as the egg it hatches from (every beast shares it), and
  // one column per Divine Evolution, each in the form of that level
  function beastLooks() {
    const evolutions = sortBy(unique(ability.map(row => row.Level)), level => level);
    const firstLevel = evolution => Math.min(...ability.filter(row => row.Level === evolution)
      .map(row => row.GuildLevel));
    const form = (path, name, evolution) => picture(path.replace("{n}", evolution - 1), "md",
      `${gameText(name)}, Divine Evolution ${evolution}`);
    const look = evolution => beast => evolution < facts.hatchRank
      ? form(facts.eggAnim, "GUILD_BEAST_EGG", evolution)
      : form(facts.beastAnim.replace("{t}", padded(beast, 3)), `GUILD_BEAST_NAME_${beast}`, evolution);
    const head = evolution =>
      `Divine Evolution ${number(evolution)}<br>${dim(`guild level ${number(firstLevel(evolution))}`)}`;
    return columnTable(BEASTS, [
      ["", beast => `<b>${beastName(beast)}</b><br>${dim(beastAction(beast))}`],
      ...evolutions.map(evolution => [head(evolution), "c", look(evolution)]),
    ]);
  }

  // the Guild Request's areas: the boss and the enemies of each, by element
  function requestAreas() {
    const monsters = helpers.monsters();
    const areas = sortBy(sortBy(load("GuildQuestDmgTypeInfoData"), "Id"), "DmgType");
    const areaCell = area => {
      const bossName = monsters.name(area.BossIndex), enemyName = monsters.name(area.MonsterIndex);
      const boss = bossName ? `<b>${escapeHtml(bossName)}</b><br>` : "";
      const enemy = enemyName ? ` · with ${escapeHtml(enemyName)}` : "";
      return `${monsters.picture(area.BossIndex)}${monsters.picture(area.MonsterIndex, "sm")}<br>${boss}`
        + dim(element(area.DmgType) + enemy);
    };
    return { areaCount: areas.length, areaGallery: gallery(areas.map(areaCell)) };
  }

  return {
    infobox: infobox(text("GUILD"), banner(facts.lobby)),
    name: text("GUILD"),
    memberMax: largest(members.map(row => row.MaxMemberCount)),
    beastName: text("GUILD_BEAST"),
    firstGift: named(coin, settings.GuildCoinFirstGive),
    shopTitle: text("GUILD_TEMP_54"),
    miniGameLevel: settings.MiniGameOpenLevel,
    requestTitle: text("GUILD_QUEST_TITLE"),
    requestLevel: settings.GuildQuestOpenLevel,
    raidLevel: settings.GuildRaidOpenLevel,
    ...joining(),
    ...connecting(),
    ...blessings(),
    ...guildShop(),
    ...shopBoxes(),
    ...minigames(),
    ...bridgeBattle(),
    missionSlots: facts.missionSlots,
    missionTable: missionTable(),
    duelTable: duelTable(),
    ...guildRequest(),
    ...requestRewards(),
    eggName: text("GUILD_BEAST_EGG"),
    hatchRank: facts.hatchRank,
    beastLooks: beastLooks(),
    ...requestAreas(),
  };
}
