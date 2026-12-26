// The Quests' values (quests.md writes the words). A guide quest has two goals (an A/B test the server picks). The
// goals and rewards of the daily quests, repeatable quests and achievements are in `facts`
// (facts/quests.json), with the other constants no table has: their tables only list which quests there are.
const DIAMOND = 1, EMERALD = 7, GLOW_FEATHER = 10;  // CurrencyTypes values
const DIARY_PICTURES = "popup/Prefabs/Popup/PopupSlayerPass/";
const SCROLL = "datapack/_sharedassets1.assets/icon_quest.png";
const COMPANIONS = ["FRIEND_NAME_ARCHER", "FRIEND_NAME_WARRIOR", "FRIEND_NAME_NINJA", "FRIEND_NAME_MAGE"];
const PROMOTION_MISSIONS = [13, 55];  // the quest types whose text names a promotion
const SKILL_MISSIONS = [6, 15, 16];  // the quest types whose text names a skill in [brackets]
const AWAKENING_NODE = 6;  // SkillMasteryNodeData UpgradeType of the node that awakens a kind of skill
// the three Training Diaries: the start of their tables' names, their texts and pictures
const DIARIES = [
  { prefix: "newbie", tables: "NewUserAttendance", name: "NEWUSER_MISSION_015", pass: "NEWUSER_MISSION_016",
    picture: `${DIARY_PICTURES}PopupSlayerPass_Newbie/Icon_rookiePassCard.png` },
  { prefix: "middle", tables: "NewUserAttendanceMiddleSlayer", name: "MIDDLE_SLAYER_PACKAGE",
    pass: "MIDDLE_SLAYER_PASS", picture: `${DIARY_PICTURES}PopupSlayerPass_Middle/Icon_MiddlePassCard.png` },
  { prefix: "high", tables: "NewUserAttendanceHighSlayer", name: "HIGH_SLAYER_PACKAGE", pass: "HIGH_SLAYER_PASS",
    picture: `${DIARY_PICTURES}PopupSlayerPass_High/Icon_HighPassCard.png` },
];

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, padded, gameText, escapeHtml, picture, number, duration, range, columnTable,
    fold, infobox, load, currency, currencyAmount, currencyIcon, currencyCount, reward, noWrap, dim, sum, largest,
    skills, promotionLink } = helpers;
  const diamond = currency(DIAMOND);

  // a game text with its {0}… filled, tags and quotes taken out; plainHtml: the same, safe to put in html
  const strip = words => words.replace(/<[^>]+>/g, "").replace(/\s*\n\s*/g, " ").replace(/[“”]/g, "").trim();
  const plain = (key, ...values) =>
    strip(gameText(key).replace(/\{(\d)\}/g, (placeholder, index) => values[index] ?? ""));
  const plainHtml = (key, ...values) => escapeHtml(plain(key, ...values));
  const questTypeName = type => plain(`MINI_QUEST_TYPE_${padded(type, 3)}`);
  // a reward; the boxes whose name the English text lacks named by their item's own words
  const give = (type, index, amount) => reward(type, index, amount)
    .replace(/GOODS_NAME_WELCOMEREWARDBOX/g, "Welcome Gift box");
  // a value that differs by the server's column (an A/B test) is a list: every value it can be, "a / b"
  const versions = value => [value].flat();
  const alternatives = value => unique(versions(value)).map(each => number(each)).join(" / ");

  // a mission's text as the game writes it (CellNewUserDailyMission.GetMissionText): the quest type picks the text, the
  // index names a skill, spirit, look…
  const promotion = id => gameText(`PLAYER_CLASS_TITLE_${padded(id, 3)}`);
  const skill = id => gameText(load("SkillBaseData").byId(id).SkillName);
  const spirit = id => gameText(load("SpiritBaseData").byId(id).Name);
  const costume = id => gameText(load("SkinCostumeData").byId(id).Name);
  function soulWeapon(id) {
    const { WeaponSkinIndex } = load("SoulWeaponBaseData").byId(id);
    return gameText(load("SkinWeaponData").byId(WeaponSkinIndex).Name);
  }
  function mastery(id) {
    const node = load("SkillMasteryNodeData").byId(id);
    if (node.UpgradeType !== AWAKENING_NODE) return "";
    return load("SkillBaseData").filter(row => row.AttackSkillType === node.AttackSkillType)
      .map(row => gameText(row.SkillName)).join(", ");
  }
  function mission(type, index, count) {
    const times = number(count);
    switch (type) {
      case 6: return plain("NEWUSER_MISSION_005", `[${skill(index)}]`);
      case 7: return plain("NEWUSER_MISSION_010", times);
      case 8: return plain("NEWUSER_MISSION_009", times);
      case 11: return plain("NEWUSER_MISSION_002", times);
      case 13: return plain("NEWUSER_MISSION_008", promotion(index));
      case 15: case 16: return plain("NEWUSER_MISSION_007", `[${skill(index)}]`);
      case 20: return plain("NEWUSER_MISSION_001", gameText(COMPANIONS[index]));
      case 21: return plain("NEWUSER_MISSION_003");
      case 22: return plain("NEWUSER_MISSION_004");
      case 23: return plain("NEWUSER_MISSION_011", times);
      case 24: return plain("ACHIEVE_TITLE_003");
      case 25: return plain("NEWUSER_MISSION_014", times);
      case 26: return plain("NEWUSER_MISSION_013", times);
      case 27: return plain("NEWUSER_MISSION_012", times);
      case 29: return plain("GUILD_JOIN");
      case 30: return plain("SEASON_SKILL_MISSION_DESC_13", gameText("GAME_MODE_TITLE_FOREST"));
      case 31: return plain("SEASON_SKILL_MISSION_DESC_13", gameText("GAME_MODE_PUNCH"));
      case 32: return plain("MIDDLE_SLAYER_QUEST_TOTAL_GACHA", gameText("KEY_0561"), times);
      case 33: return plain("MIDDLE_SLAYER_QUEST_TOTAL_GACHA", gameText("KEY_0332"), times);
      case 34: return plain("MIDDLE_SLAYER_QUEST_EQUIP_SPIRIT", gameText(`SPIRIT_NAME_${padded(index, 3)}`));
      case 35: return plain("MIDDLE_SLAYER_QUEST_SUPER_CRITICAL_DMG");
      case 36: return plain("MIDDLE_SLAYER_QUEST_TOTAL_GACHA", gameText("KEY_0546"), times);
      case 37: return plain("HIGH_SLAYER_QUEST_STAGE_AUTO", number(index), times);
      case 38: return plain("HIGH_SLAYER_QUEST_MONSTER_KILL_IN_TIME", number(index), times);
      case 39: return plain("HIGH_SLAYER_QUEST_KNOWLEDGE", index === 5 ? plain("KNOWLEDGE_TITLE_003", times) : "");
      case 40: return plain("HIGH_SLAYER_QUEST_SOUL_WEAPON_EQUIP", soulWeapon(index));
      case 41: return plain("HIGH_SLAYER_QUEST_SOUL_WEAPON_IMPRINT");
      case 42: return plain("HIGH_SLAYER_QUEST_RANKING_BATTLE_USE_SKILL", skill(index), times);
      case 43: return plain("HIGH_SLAYER_QUEST_RANKING_BATTLE_SCORE", number(index, false));
      case 44: return plain("NEWUSER_MISSION_001", gameText(`FRIEND_ARCHER_${padded(index, 3)}`));
      case 45: return plain("HIGH_SLAYER_QUEST_SUBSTORY_ELLIE", number(index),
        gameText(`SUB_CAMPAIGN_FRIEND_ELLIE_HISTORY_00${count}`));
      case 46: return plain("HIGH_SLAYER_QUEST_ENTER_FOREST_WITH_SKILL", skill(index));
      case 47: return plain("HIGH_SLAYER_QUEST_CLEAR_FOREST_SKILL_USE_UNDER", skill(index), times);
      case 48: return plain("HIGH_SLAYER_QUEST_CLEAR_FOREST", number(index));
      case 49: return plain("HIGH_SLAYER_QUEST_SKILL_MASTERY", mastery(index));
      case 50: return plain("HIGH_SLAYER_QUEST_STAGE_BOSS_PASSIVE_STACK", skill(index));
      case 51: return plain("HIGH_SLAYER_QUEST_COSTUME", costume(index));
      case 52: return plain("HIGH_SLAYER_QUEST_ENTER_STAGE_BOSS_WITH_SPIRIT_LEGEND", spirit(index));
      case 53: return plain("HIGH_SLAYER_QUEST_SPIRIT_SKILL_UPGRADE", spirit(index));
      case 54: return plain("HIGH_SLAYER_QUEST_USE_SKILL_WHILE_NOAH", skill(index), times);
      case 55: return plain("HIGH_SLAYER_QUEST_ENTER_PLAYERCLASS", promotion(index));
      case 56: return plain("HIGH_SLAYER_QUEST_ENTER_RANKING_BATTLE_WITH_PASSIVE_SKILLS");
      default: return questTypeName(type);  // the guide quests' types
    }
  }
  // the same as html, the promotion or the [skill] it names linked
  function missionHtml(type, index, count) {
    const html = escapeHtml(mission(type, index, count));
    if (PROMOTION_MISSIONS.includes(type)) return html.replace(escapeHtml(promotion(index)), promotionLink(index));
    if (!SKILL_MISSIONS.includes(type)) return html;
    return html.replace(/\[.*\]/, `[${skills().skillName(load("SkillBaseData").byId(index))}]`);
  }

  // the guide quests, each with its two versions
  function guideQuests() {
    const guide = facts.guide, guideCurrency = currency(guide.currency);
    const quests = sortBy(load("MiniQuestBaseData"), "Id"), amounts = quests.map(row => row.RewardAmount);
    const sameQuest = row => row.Type[0] === row.Type[1];
    const version = (row, index) => `${escapeHtml(questTypeName(row.Type[index]))} ${number(row.NeedCount[index])}`;
    return {
      guideCount: quests.length,
      guideCurrency,
      guideFirst: Math.min(...amounts),
      guideLast: largest(amounts),
      guideTotal: sum(amounts),
      guideShop: guide.shop,
      guideEquipment: guide.equipment,
      guideSkills: guide.skills,
      guideQuests: guide.quests,
      guideAdventure: guide.adventure,
      guideDiary: guide.diary,
      twoColumnCount: quests.filter(row => !sameQuest(row) || row.NeedCount[0] !== row.NeedCount[1]).length,
      guideTable: fold("Every guide quest", columnTable(quests, [
        ["#", "r", row => number(row.Id + 1)],
        ["Quest", row => sameQuest(row) ? escapeHtml(questTypeName(row.Type[0])) : "(one of two)"],
        ["Goal", "r", row => sameQuest(row) ? noWrap(alternatives(row.NeedCount))
          : `${version(row, 0)}<br>${dim(`or ${version(row, 1)}`)}`],
        [`${currencyIcon(guideCurrency)} ${escapeHtml(guideCurrency.name)}s`, "r", row => number(row.RewardAmount)],
      ])),
    };
  }

  // the Quests panel: the daily quests, repeatable quests and achievements
  function questsPanel() {
    const { daily, repeat, achievements } = facts;
    const repeatCurrency = currency(facts.repeatCurrency), achievementCurrency = currency(facts.achievementCurrency);
    const inOrder = (tableName, typeColumn, quests) =>
      sortBy(load(tableName), typeColumn).map(row => quests[row[typeColumn]]);
    const titleOf = quest => plainHtml(quest.title);
    const goal = (quest, amount) => noWrap(quest.time ? duration(amount) : number(amount));
    const dailyQuests = inOrder("QuestDailyData", "DailyQuestType", daily);
    const featherQuests = daily.filter(quest => quest.currency === GLOW_FEATHER);
    const dailyDiamonds = sum(daily.filter(quest => quest.currency === DIAMOND).map(quest => quest.amount));
    const levelStep = achievements[0].step;  // the first achievement is the character level
    return {
      dailyTitle: `${text("KEY_0796")}s`,
      dailyCount: dailyQuests.length,
      featherQuestCount: featherQuests.length,
      featherEach: currencyAmount(currency(GLOW_FEATHER), featherQuests[0].amount),
      dailyDiamonds: currencyAmount(diamond, dailyDiamonds),
      featherCap: number(load("UpdateMaxValueBaseData").byId(facts.featherCapRow).Value),
      featherFallback: currencyAmount(diamond, facts.featherFallback),
      dailyFeathers: sum(featherQuests.map(quest => quest.amount)),
      dailyDiamondCount: number(dailyDiamonds),
      dailyTable: columnTable(dailyQuests, [
        ["Quest", titleOf],
        ["Goal", "r", quest => goal(quest, quest.need)],
        ["Reward", quest => give(quest.currency, 0, quest.amount)],
      ]),

      repeatTitle: `${text("KEY_0259")}s`,
      repeatCurrency,
      repeatTable: columnTable(inOrder("QuestRepeatData", "RepeatQuestType", repeat), [
        ["Quest", titleOf],
        ["Each step", "r", quest => goal(quest, quest.step)],
        ["Pays", "r", quest => currencyCount(repeatCurrency, quest.amount)],
      ]),

      achievementTitle: `${text("KEY_0305")}s`,
      achievementCurrency,
      levelStepOne: levelStep,
      levelStepTwo: 2 * levelStep,
      levelStepThree: 3 * levelStep,
      achievementTable: columnTable(inOrder("QuestAchievementData", "AchievementType", achievements), [
        ["Achievement", titleOf],
        ["Each step", "r", quest => number(quest.step)],
        ["Pays", "r", quest => currencyCount(achievementCurrency, quest.amount)],
      ]),
    };
  }

  // the login reward, and the idle reward
  function loginReward() {
    const days = sortBy(load("AttendanceRewardBaseData"), "Id"), amounts = days.map(row => row.RewardAmount);
    const usual = Math.min(...amounts);
    const idle = key => +load("ConstantAchievementData").find(row => row.Key === `RewardOffline_${key}`).Value;
    return {
      loginReward: text("KEY_0761").toLowerCase(),
      loginDays: duration(days.length, "day"),
      loginBase: currencyAmount(currency(facts.login.currency), usual),
      loginBigDays: days.filter(row => row.RewardAmount > usual)
        .map(row => `${number(row.RewardAmount)} on day ${number(row.Id + 1)}`).join(", "),
      loginTotal: number(sum(amounts)),
      offlineMax: duration(idle("MaxOfflineMinutes"), "min"),
      offlineBonus: number(idle("AdRewardBonusPercent")),
    };
  }

  // a Training Diary: its missions, and the points steps' free rewards
  const missionsOf = diary => sortBy(sortBy(load(`${diary.tables}BaseData`), "DaySequence"), "Day");
  function trainingDiary(diary) {
    const { prefix } = diary, name = text(diary.name), missions = missionsOf(diary);
    const steps = sortBy(load(`${diary.tables}ScoreData`), "Score").map(step =>
      `${noWrap(`<b>${number(step.Score)}</b>:`)} `
        + give(step.BaseRewardType, step.BaseRewardIndex, step.BaseRewardCount));
    const paid = pick => sum(missions.map(row => pick(...versions(row.RewardCount))));
    const pays = `${range(paid(Math.min), paid(Math.max))} ${escapeHtml(currency(missions[0].RewardType).name)}s`;
    const missionTable = columnTable(missions, [
      ["Day", "r", row => number(row.Day)],
      ["Mission", row => missionHtml(row.QuestType, row.QuestIndex, versions(row.QuestCount)[0])],
      ["Goal", "r", row => noWrap(alternatives(row.QuestCount))],
      ["Reward", "r",
        row => noWrap(`${picture(currency(row.RewardType).icon, "ic")} ${alternatives(row.RewardCount)}`)],
    ]);
    return {
      [`${prefix}Heading`]: picture(diary.picture, "ic", gameText(diary.name)) + name,
      [`${prefix}MissionCount`]: missions.length,
      [`${prefix}Days`]: duration(unique(missions.map(row => row.Day)).length, "day"),
      [`${prefix}Points`]: sum(missions.map(row => row.Score)),
      [`${prefix}Steps`]: steps.join("; "),
      [`${prefix}Pass`]: text(diary.pass),
      [`${prefix}Missions`]: fold(`Every mission of the ${name} (${pays} from the missions)`, missionTable),
    };
  }
  function trainingDiaries() {
    const scores = unique(DIARIES.flatMap(diary => missionsOf(diary).map(row => row.Score)));
    if (scores.length > 1) throw new Error("the diaries' missions are not all worth the same");
    const [newbie, middle, high] = DIARIES;
    return {
      diamond,
      middleStage: facts.diaries.middleStage,
      highStage: facts.diaries.highStage,
      gapHours: duration(facts.diaries.gapHours, "h"),
      missionScore: scores[0],
      ...trainingDiary(newbie),
      ...trainingDiary(middle),
      ...trainingDiary(high),
    };
  }

  // the Growth Gifts
  function growthTable() {
    const rewards = row => row.RewardType.map((type, position) =>
      give(type, row.RewardIndex[position], row.RewardAmount[position]));
    return columnTable(sortBy(load("NewUserGrowthMailData"), "OpenValue"), [
      ["Gift", row => plainHtml(row.Content, number(row.OpenValue))],
      ["Reward", row => rewards(row).join(", ")],
      ["Kept in the mailbox", "r", row => duration(row.ExpireHour, "h")],
    ]);
  }

  // returning players: the login event
  function returningLogin() {
    const events = groupBy(sortBy(sortBy(load("WelcomeBaseData"), "Day"), "WelcomeType"), "WelcomeType");
    const dayLine = row => `${noWrap(`<b>${number(row.Day + 1)}</b>`)} `
      + give(row.RewardCurrency, row.CurrencyIndex, row.Amount);
    return {
      welcomeTitle: text("WELCOME_TITLE"),
      welcomeTypeCount: events.length,
      welcomeText: plainHtml("WELCOME_DES_02"),
      welcomeTable: columnTable(events, [
        ["Event", ([, days]) => `<b>${duration(days.length, "day")}</b>`],
        ["Day and reward", ([, days]) => days.map(dayLine).join("<br>")],
      ]),
    };
  }

  // returning players: the Welcome Back Missions and their chest
  function welcomeBackMissions() {
    const [config] = load("WelcomeConfigData");
    const missions = sortBy(load("WelcomeMissionData"), "Id");
    const { chest, welcomeOpenLevel } = facts;
    const openLevel = ({ WelcomeMissionType: type }) =>
      welcomeOpenLevel[type] ? number(welcomeOpenLevel[type]) : dim("–");
    return {
      missionsTitle: text("WELCOME_MISSION_TITLE"),
      welcomePromotion: promotionLink(config.PlayerClassIndex),
      welcomeMissionCount: missions.length,
      missionTime: duration(config.MissionTimeHour, "h"),
      rewardTime: duration(config.RewardTimeHour - config.MissionTimeHour, "h"),
      chestHp: chest.hp,
      chestDamage: chest.damage,
      welcomeMissionTable: columnTable(missions, [
        ["Mission", row => plainHtml(`WELCOME_MISSION_TYPE_${row.WelcomeMissionType}`)],
        ["Times", "r", row => number(row.NeedCount)],
        ["From level", "r", openLevel],
      ]),
      welcomeRewardTable: columnTable(sortBy(load("WelcomeRewardData"), "NeedCompleteCount"), [
        ["Missions done", "r", row => number(row.NeedCompleteCount)],
        ["Chest HP", "r", row => number(Math.max(0, chest.hp - chest.damage * row.NeedCompleteCount))],
        ["Reward", row => give(row.RewardType, row.RewardIndex, row.RewardAmount)],
        ["If you already own it", row => row.ReplaceRewardAmount
          ? give(row.ReplaceRewardType, row.ReplaceRewardIndex, row.ReplaceRewardAmount) : ""],
      ]),
    };
  }

  return {
    infobox: infobox("Quests", picture(SCROLL, "lg", "Quests")),
    name: "Quests",
    panelName: text("KEY_0423"),
    dailyWord: text("KEY_0796").toLowerCase(),
    repeatWord: text("KEY_0259").toLowerCase(),
    achievementWord: text("KEY_0305").toLowerCase(),
    loginWord: text("KEY_0178"),
    ...guideQuests(),
    ...questsPanel(),
    ...loginReward(),
    ...trainingDiaries(),
    growthTable: growthTable(),
    ...returningLogin(),
    ...welcomeBackMissions(),
  };
}
