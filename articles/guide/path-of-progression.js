// The Path of Progression's values (path-of-progression.md writes the words, which are players' advice). Only the names
// and numbers the game has are read here. How far to take an upgrade before the next one is advice, and is written in
// the words.
//
// The builder shows an item of the lists that starts with a link to an article in that article's Recommendation box
// too (builder/core/page.mjs), so an item must make sense on its own.
const SKILLS = { meditation: 17, supersonic: 29, blizzard: 18, pillarOfFire: 7, demonHunt: 39, rave: 45, mantra: 46,
  strongCurrent: 19, wrathOfGods: 40, lightningBody: 33, warriorBurn: 11, fireSlash: 1, flameSlash: 2,
  hellfireSlash: 3 };  // SkillBaseData Id
const WEAPONS = { ruin: 20, freinture: 21, doom: 22, slaughter: 23, orr: 24 };  // SkinWeaponData Id
const ACCESSORIES = { chaos: 23, orb: 24 };  // AccessoryBaseData Id
const SPIRITS = { sala: 1, ark: 2, herh: 3, loar: 4, mum: 5, todd: 6, zappy: 7, radon: 8, bo: 9, luga: 10, kart: 11,
  noah: 12 };  // SpiritBaseData Id
const RELICS = { gloves: 0, eye: 1 };  // ArtifactBaseData Id
const FAMILIARS = { na: 100, mus: 103, hi: 200, je: 202, ku: 300, pe: 301 };  // DemonBaseData Id
const CLASSES = { champion: 14, guardian: 15, darkKnight: 16, darkRain: 18, blast: 19, seed: 21,
  nova: 22 };  // SlayerClassBaseData Id
const PROMOTIONS = { silver: 3, gold: 4, ether: 9, blackMythril: 10, demonMetal: 11, warfrost: 14, darkNox: 15,
  gigarock: 20, diadust: 22 };  // PlayerClassBaseData Id
const GRADES = { epic: 3, legendary: 4, mythic: 5, immortal: 6, ancient: 7 };  // the number of their MAIN_GRADE_ text
const PASSIVES = { songOfElf: "0_2", elfsHymn: "0_4", windInteraction: "0_8", bladeDance: "1_2",
  ductilitysWisdom: "1_4", earthInteraction: "1_8", redGreed: "2_3", goldRush: "2_4", communionOfFlames: "2_8",
  manaDope: "3_0", wisdomOfWar: "3_2", seaInteraction: "3_8" };  // FriendPassiveData Id: companion_slot
const CURRENCIES = { diamond: 1, dice: 4, emerald: 7, feather: 10, essence: 32, lightShard: 34, darkFragment: 45,
  skillTicket: 150, classTicket: 151 };  // CurrencyTypes
const TEXTS = { legacy: "ARTIFACT_AWAKEN_TITLE", equipmentBox: "RANDOM_REWARD_BOX_NAME_004",
  diamondBox: "RANDOM_REWARD_BOX_NAME_001", spiritScroll: "SELECT_ITEM_NAME_022" };  // the game's text by its key
const COMPANIONS = { miho: "NINJA", luna: "MAGE" };  // FRIEND_NAME_<this>
const BEASTS = { wolf: 101, boar: 102, bat: 201, golem: 301, draco: 401 };  // BeastBeastData BeastSubType
// the diaries and the pass: the text's key, and the card the game draws on the diary
const CARD_FOLDER = "popup/Prefabs/Popup/PopupSlayerPass/";
const NEWBIE_CARD = "PopupSlayerPass_Newbie/Icon_rookiePassCard";
const CARDS = { newbieDiary: ["NEWUSER_MISSION_015", NEWBIE_CARD], starterPass: ["NEWUSER_MISSION_016", NEWBIE_CARD],
  advancedDiary: ["HIGH_SLAYER_PACKAGE", "PopupSlayerPass_High/Icon_HighPassCard"] };
const GLORY_GOAL = 9, DESPAIR_GOAL = 1;  // the memories players aim for on Hunter's Eye
const ORR_PAUSE = 17;  // the awakening of the top weapon players stop at until the class is done
const LIGHT = 5, DARK = 6;  // KarmaLevelData.DmgType of the two sides
const WEAPON_ITEM = 100;  // CurrencyTypes of a weapon, as a node's reward or material
const PROFICIENCY_KEY = 1;  // DemonSecretGateData.DemonImmortalMissionType of the Skill Proficiency key
const DISCORD = "https://discord.gg/slayerlegend";  // the Slayer Legend Community Discord's own invite
const WIKI_STARTED = "Dec 18, 2026";  // the wiki's first commit

export default function (helpers) {
  const { text, gradeColoured, reward, load, currency, largest, classLink, spiritLink, familiarLink, promotionLink,
    articleFacts, infobox, outside, gameText, picture } = helpers;
  const skills = load("SkillBaseData"), weapons = load("SkinWeaponData"), accessories = load("AccessoryBaseData");
  const relics = load("ArtifactBaseData"), passives = load("FriendPassiveData");
  const awakenings = load("AwakeningWeaponBaseData"), keys = load("DemonSecretGateData");
  const topOf = (tableName, column) => largest(load(tableName).map(row => row[column]));

  // each name by its row or its text's key: { sala: 1, … } becomes { sala: "Sala", … }
  const named = (ids, nameOf) => Object.fromEntries(Object.entries(ids).map(([name, id]) => [name, nameOf(id)]));

  // the diary's last reward: the free one and the pass's
  const topScore = topOf("NewUserAttendanceScoreData", "Score");
  const lastScore = load("NewUserAttendanceScoreData").find(row => row.Score === topScore);

  // the last Karma stage of a side ("Light 3")
  const stages = load("KarmaLevelData");
  const lastStage = (side, key) =>
    text(key).replace("{0}", largest(stages.filter(row => row.DmgType === side).map(row => row.Grade)));

  // the first Skill Mastery page (a node's Grade) that gives a Mythic Grade 1 weapon, and the first that costs one
  const nodes = load("SkillMasteryNodeData");
  const firstPage = matches => Math.min(...nodes.filter(matches).map(node => node.Grade));
  const isWeapon = (type, index) => type === WEAPON_ITEM && index === WEAPONS.slaughter;

  // what a spirit needs: how many of a grade you must own to awaken past it, and the steps to its top skill level
  const { ownedToAwaken, skillUp } = articleFacts("spirits");
  const eye = relics.byId(RELICS.eye);

  return {
    infobox: infobox("Path of Progression", "", [["Wiki started", WIKI_STARTED]]),
    discord: outside(DISCORD, "Slayer Legend Community Discord"),
    ...named(SKILLS, id => text(skills.byId(id).SkillName)),
    ...named(WEAPONS, id => text(weapons.byId(id).Name)),
    ...named(ACCESSORIES, id => text(accessories.byId(id).Name)),
    ...named(SPIRITS, spiritLink),
    ...named(RELICS, id => text(relics.byId(id).Name)),
    ...named(FAMILIARS, familiarLink),
    ...named(CLASSES, classLink),
    ...named(PROMOTIONS, promotionLink),
    ...named(PASSIVES, id => text(passives.byId(id).PassiveName)),
    ...named(COMPANIONS, kind => text(`FRIEND_NAME_${kind}`)),
    ...named(BEASTS, kind => text(`BEAST_SUBTYPE_${kind}`)),
    ...named(CARDS, ([key, card]) => picture(`${CARD_FOLDER}${card}.png`, "ic", gameText(key)) + text(key)),
    ...named(TEXTS, text),
    pride: text("SOUL_WEAPON_013"),
    ...named(GRADES, grade => gradeColoured(grade, text(`MAIN_GRADE_${grade}`))),
    ...named(CURRENCIES, currency),

    freeReward: reward(lastScore.BaseRewardType, lastScore.BaseRewardIndex),
    paidReward: reward(lastScore.PassRewardType, lastScore.PassRewardIndex),
    weaponPage: firstPage(node => isWeapon(node.RewardType, node.RewardIndex)),
    costlyPage: firstPage(node => node.MaterialType.some((type, position) =>
      isWeapon(type, node.MaterialIndex[position]))),
    lightTop: lastStage(LIGHT, "KARMA_GRADE_LIGHT"),
    darkTop: lastStage(DARK, "KARMA_GRADE_DARK"),
    topSpiritSkill: skillUp.length + 1,
    spiritGate: ownedToAwaken,
    eyeGoal: GLORY_GOAL * eye.GoodFactor + DESPAIR_GOAL * eye.BadFactor,  // what the two goals add up to
    gloryGoal: GLORY_GOAL,
    despairGoal: DESPAIR_GOAL,
    orrPause: ORR_PAUSE,
    orrNextCost: awakenings.byId(ORR_PAUSE + 1).AwakeningNeedCount,
    topOrr: largest(awakenings.map(row => row.Id)),
    topRave: skills.byId(SKILLS.rave).MaxLevel,
    topRelicLevel: eye.MaxLevel,
    topInheritor: topOf("ArtifactMasteryData", "Level"),
    topAltar: topOf("DemonAltarData", "NeedLevelCount"),
    topStarLevel: topOf("StarNebulaLevelData", "Level"),
    topCompanionAwakening: topOf("FriendEquipmentAwakenData", "Awaken"),
    beastCount: load("BeastBeastData").length,
    keyCount: keys.length,
    keyProficiency: keys.find(row => row.DemonImmortalMissionType === PROFICIENCY_KEY).TypeIndex,
  };
}
