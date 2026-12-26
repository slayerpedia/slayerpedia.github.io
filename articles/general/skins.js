// The Skins' values (skins.md writes the words): every look of the Slayer, its bonus and how it is got. `facts` holds
// the constants no table has (facts/skins.json). The sweatsuits a promotion gives are listed in the Promotions article:
// here they are only counted, and their battles shown.
const GUILD_COIN = 40;  // CurrencyTypes of the guild shop's coin
const UNSEEN_FROM = 1000;  // costume, hat and cloak rows from this Id are the event-buff looks, not owned looks
const CARD_WIDTH = 88;  // px a look's card is at least wide
const MAP_CARD_WIDTH = 140;  // the same for a map theme (its picture is wider)

// SkinGetType: how a look is got
const GET_BASE = 0, GET_CLASS = 1, GET_QUEST = 2, GET_HIDDEN = 3, GET_BATTLE = 4, GET_DIAMONDS = 5, GET_EVENT = 7,
  GET_WEAPON = 8, GET_SOUL_WEAPON = 9, GET_PURCHASE = 10, GET_COIN = 11, GET_FREE = 13;
// SkinQuestType
const QUEST_LEVEL = 1, QUEST_STAGE = 2, QUEST_PROMOTION = 3, QUEST_DUNGEON = 6;
const GROWING_ATTACK = 1;  // SkinBattleBaseData EnemyAttackType: a boss whose ATK grows, with no heavy blow
const TIME_FOR_KILLS = 2;  // SkinBattleBaseData BattlePattern: each kill gives time back
const MALE = 0, FEMALE = 1;  // SkinHairData / SkinFaceData Gender
// OptionTypes a look's bonus can be
const OPTION_GOLD = 7, OPTION_ACCURACY = 8, OPTION_DODGE = 9, OPTION_EXP = 10, OPTION_ATK = 14, OPTION_HP = 15;
const UNNAMED_GRADES = { 0: "Normal", 3: "Hidden" };  // the SkinGrades the game has no word for
// in a row's art: the path of its sprite sheet, of the picture to show, and of the first sprite cut from the sheet
const SHEET = 1, DISPLAY = 2, FIRST_SPRITE = 7;

// the kinds of look that are sold or handed out
const KINDS = [["costumes", "SkinCostumeData"], ["hats", "SkinHatData"], ["weapon looks", "SkinWeaponData"],
  ["face decorations", "SkinFaceDecoData"], ["companion looks", "SkinFriendData"]];
// every reward list that can hand a look out: the table, its type and index columns, and what players call it
const SOURCES = [
  ["EventSkinShopData", "CurrencyType", "CurrencyIndex", "Event shop"],
  ["EventPassRewardData", "BaseRewardType", "BaseRewardIndex", "Event pass"],
  ["EventPassRewardData", "PassRewardType", "PassRewardIndex", "Event pass"],
  ["EventStepUpPackageRewardData", "RewardType", "RewardIndex", "Event package"],
  ["EventSpecialPackageRewardData", "RewardType", "RewardIndex", "Event package"],
  ["EventAttendanceBaseData", "BaseRewardType", "BaseRewardIndex", "Event check-in"],
  ["GuildShopData", "CurrencyType", "CurrencyIndex", "Guild shop"],
  ["ProductRewardData", "CurrencyType", "CurrencyIndex", "Shop package"],
  ["WelcomeRewardData", "RewardType", "RewardIndex", "Welcome reward"],
  ["SeasonSkillPassRewardData", "PassRewardType", "PassRewardIndex", "Season pass"],
  ["SeasonSkillPassRewardData", "BaseRewardType", "BaseRewardIndex", "Season pass"],
  ["SeasonSkillRerunData", "RewardTypes", "RewardIndexes", "Season rerun"],
  ["SeasonSkillBingoData", "FirstCompleteRewardType", "FirstCompleteRewardIndex", "Season bingo"],
  ["ThemeDungeonEventPassData", "BaseRewardType", "BaseRewardIndex", "Theme dungeon pass"],
  ["ThemeDungeonEventPassData", "StandardPassRewardType", "StandardPassRewardIndex", "Theme dungeon pass"],
  ["ThemeDungeonEventPassData", "PremiumPassRewardType", "PremiumPassRewardIndex", "Theme dungeon pass"],
  ["ThemeDungeonEventShopData", "CurrencyType", "CurrencyIndex", "Theme dungeon shop"],
  ["CatalogRewardData", "RewardType", "RewardIndex", "Catalog reward"],
  ["InvitationInfoInviteRewardData", "RewardType", "RewardTypeIndex", "Invite reward"],
];

export default function (helpers, facts) {
  const { text, gameText, oneLine, escapeHtml, padded, unique, sortBy, groupBy, sum, number, duration, fill, noWrap,
    dim, dash, styled, fold, columnTable, gallery, infobox, image, artPath, firstFrame, load, currency, currencyIcon,
    articleFacts, link, gradeColoured, classLink, promotionLink, wordList, percent } = helpers;
  const costumes = load("SkinCostumeData"), hats = load("SkinHatData"), weaponLooks = load("SkinWeaponData");
  const decorations = load("SkinFaceDecoData"), friends = load("SkinFriendData"), battles = load("SkinBattleBaseData");
  const diamonds = currency(facts.productCurrency.other), coin = currency(facts.productCurrency[11]);

  const gotBy = type => row => row.GetType === type;
  const isSweatsuit = row => row.QuestType === QUEST_PROMOTION;
  const isOwned = row => row.Id < UNSEEN_FROM;
  const ownedCostumes = costumes.filter(isOwned);
  const bySlot = rows => sortBy(sortBy(rows, "Id"), row => row.SlotIndex ?? row.Id);
  const byQuest = rows => sortBy(sortBy(rows, "NeedValue"), "QuestType");
  const countOrDash = count => count ? number(count) : dash;

  // names: a look's own name, "" when the game has none yet; a set's hat goes by its costume
  const own = row => ["", "?", row.Name].includes(gameText(row.Name)) ? "" : oneLine(row.Name);
  const nameOrNumber = row => own(row) || `No. ${row.Id}`;
  const setOf = new Map(costumes.filter(row => row.CostumeSet && row.CostumeHatIndex)
    .map(row => [row.CostumeHatIndex, row]));
  const setHat = costume => costume.CostumeSet && hats.find(hat => hat.Id === costume.CostumeHatIndex);
  const hatName = row => own(row) || (setOf.has(row.Id) ? `${nameOrNumber(setOf.get(row.Id))} hat` : `No. ${row.Id}`);
  const inGrade = (row, name) => gradeColoured(row.SkinGrade ?? 0, escapeHtml(name));

  // pictures: the first sprite of a look's sprite sheet, else the sheet
  const sized = (width, height = width) => `width:${width}px;height:${height}px`;
  const lookImage = (path, style, title) => image(path, { cls: "fit px", style, title });
  const artFile = (rows, row, part) => {
    const ref = rows.art?.cols?.Id?.[row.Id];
    return ref === undefined ? "" : rows.art.refs[ref][part] ?? "";
  };
  const spritePicture = (rows, row, style, title = own(row)) =>
    lookImage(artFile(rows, row, FIRST_SPRITE) || artFile(rows, row, SHEET), style, title);
  const costumePicture = (row, height = 48) =>
    firstFrame(costumes, "Id", row.Id, height, nameOrNumber(row), "flush");
  const hatPicture = (row, maxWidth = 48, maxHeight = 36) =>
    spritePicture(hats, row, `max-width:${maxWidth}px;max-height:${maxHeight}px`, hatName(row));

  // a look's bonus as the game writes it ("Monster Gold +3%", "Character ATK +10%"), or ""
  const bonusText = row => {
    const option = facts.options[row.OptionType];
    if (!option) return "";
    if (option.length === 1) return fill(gameText(option[0]), [row.OptionValue]);
    return fill(facts.optionFormat, [gameText(option[0]), row.OptionValue, option[1]]);
  };

  // the reward lists that hand each look out, by "reward type:Id"
  const givenBy = new Map();
  for (const [listName, typeColumn, indexColumn, label] of SOURCES) {
    for (const row of load(listName)) {
      const types = [row[typeColumn]].flat(), ids = [row[indexColumn]].flat();
      types.forEach((type, position) => {
        const key = `${type}:${ids[position]}`;
        givenBy.set(key, (givenBy.get(key) ?? new Set()).add(label));
      });
    }
  }
  const labelsOf = (tableName, row) => [...givenBy.get(`${facts.rewardTypes[tableName]}:${row.Id}`) ?? []];
  const guildOffer = (tableName, row) => load("GuildShopData").find(offer =>
    offer.CurrencyType === facts.rewardTypes[tableName] && offer.CurrencyIndex === row.Id);

  // a price or, for many looks, the span of their prices ("500–3,000")
  const price = (currencyInfo, ...amounts) => {
    const low = Math.min(...amounts), high = Math.max(...amounts);
    const shown = low === high ? number(low) : `${number(low)}–${number(high)}`;
    return noWrap(`${currencyIcon(currencyInfo)}${shown}`);
  };

  // how a look is got, short
  const questText = row => {
    if (row.QuestType === QUEST_LEVEL) return fill(gameText("SKIN_QUEST_001"), [row.NeedValue]);
    if (row.QuestType === QUEST_STAGE) return fill(gameText("SKIN_QUEST_002"), [row.NeedValue]);
    if (row.QuestType === QUEST_PROMOTION) {
      return fill(gameText("SKIN_QUEST_003"), [gameText(`PLAYER_CLASS_TITLE_${padded(row.NeedValue, 3)}`)]);
    }
    if (row.QuestType === QUEST_DUNGEON && row.NeedValue === facts.dragonQuest) return "Dragon reward";
    return "";
  };
  const battleLevel = row => battles.find(battle => battle.Id === row.Id)?.LimitLevel;
  const battleText = row => {
    const level = battleLevel(row), shown = level !== undefined && !isSweatsuit(row);
    return link("#costume-battles", "battle") + (shown ? `, Lv ${number(level)}` : "");
  };
  const howText = (tableName, row) => {
    const how = row.GetType;
    if (how === GET_CLASS) return "with its class";
    if (how === GET_QUEST) return questText(row);
    if (how === GET_HIDDEN) return `${questText(row)} (hidden)`;
    if (how === GET_BATTLE) return battleText(row);
    if (how === GET_PURCHASE && row.PurchaseType) return price(currency(row.PurchaseType), row.PurchasePrice);
    if (how === GET_DIAMONDS) return price(diamonds, row.NeedValue);
    if (how === GET_COIN) return price(coin, row.NeedValue);
    if (how === GET_FREE) return "free";
    if (how === GET_BASE) return "basic";
    const offer = guildOffer(tableName, row);
    if (offer) return `Guild shop ${price(currency(GUILD_COIN), offer.Cost)}`;
    return escapeHtml(labelsOf(tableName, row).join(", ")) || "event";
  };

  // a look's card: its picture, its name and small lines; and cards in groups, [label, cards], the empty ones left out
  const card = (pictureHtml, name, ...lines) =>
    [pictureHtml, `<b>${name}</b>`, ...lines.filter(Boolean).map(line => styled("smaller", line))].join("<br>");
  const lookCard = (tableName, row, pictureHtml, name, bonus = "") =>
    card(pictureHtml, inGrade(row, name), bonus && dim(bonus), dim(howText(tableName, row)));
  const grouped = groups => columnTable(groups.filter(([, cards]) => cards.length), [
    ["", ([label]) => dim(label)],
    ["", ([, cards]) => gallery(cards, CARD_WIDTH)],
  ]);
  const cardCount = groups => sum(groups.map(([, cards]) => cards.length));

  // the infobox (the costume of the highest grade, a set first, with its hat) and the grades
  function intro() {
    const [top] = sortBy(sortBy(ownedCostumes, row => -row.CostumeSet), row => -row.SkinGrade);
    const topHat = setHat(top);
    const gradeName = grade => facts.grades[grade] ? gameText(facts.grades[grade])
      : UNNAMED_GRADES[grade] ?? `grade ${grade}`;
    const grades = sortBy(unique([...costumes, ...hats, ...weaponLooks].map(row => row.SkinGrade)), grade => grade);
    return {
      infobox: infobox(text("SKIN_TITLE_002"), costumePicture(top, 96) + (topHat ? hatPicture(topHat, 72, 56) : "")),
      name: `${text("SKIN_TITLE_002")}s`,
      gradeNames: grades.map(grade => gradeColoured(grade, escapeHtml(gradeName(grade)))).join(", "),
      coin,
    };
  }

  // what every look with a bonus adds up to (only costumes and weapon looks have one)
  function bonuses() {
    const optionName = type => {
      const [key, unit] = facts.options[type];
      return escapeHtml(unit === undefined ? gameText(key).replace(/\s*\+?\{0\}%?/, "").trim() : gameText(key));
    };
    const unitOf = type => facts.options[type][1] === "" ? "" : " %";
    const having = (rows, type) => rows.filter(row => row.OptionType === type);
    const costumeCount = type => {
      const count = having(ownedCostumes, type).length, sweatsuits = having(costumes, type).filter(isSweatsuit).length;
      if (!sweatsuits) return countOrDash(count);
      const note = dim(`(${number(sweatsuits)} ${sweatsuits === 1 ? "sweatsuit" : "sweatsuits"})`);
      return `${number(count)} ${note}`;
    };
    const together = (rows, type) => having(rows, type).length
      ? `+${number(sum(having(rows, type).map(row => row.OptionValue)))}${unitOf(type)}` : dash;
    const types = sortBy(facts.counted.filter(type => facts.options[type]), type => type);
    return {
      costumeInfo: escapeHtml(gameText("SKIN_COSTUME_INFO").replace(/^\*\s*/, "")),
      bonusTable: columnTable(types, [
        ["Bonus", type => `<b>${optionName(type)}</b>`],
        ["Costumes", "r", costumeCount],
        ["Together", "r", type => [together(ownedCostumes, type), "r hi"]],
        ["Weapon looks", "r", type => countOrDash(having(weaponLooks, type).length)],
        ["Together", "r", type => [together(weaponLooks, type), "r hi"]],
      ]),
      goldName: optionName(OPTION_GOLD),
      expName: optionName(OPTION_EXP),
      accuracyName: optionName(OPTION_ACCURACY),
      dodgeName: optionName(OPTION_DODGE),
      atkName: optionName(OPTION_ATK),
      hpName: optionName(OPTION_HP),
      promoLine: promotionLink(facts.promoLine),
    };
  }

  // the looks quests give
  function quests() {
    const rows = [...costumes.filter(row => [GET_QUEST, GET_HIDDEN].includes(row.GetType) && !isSweatsuit(row)),
      ...decorations.filter(gotBy(GET_QUEST))];
    return {
      questList: byQuest(rows).map(row => `${escapeHtml(nameOrNumber(row))} (${questText(row)})`).join(", "),
      dragonFriendCount: friends.filter(row => row.QuestType === QUEST_DUNGEON).length,
    };
  }

  // the costume battles: the costumes' own by level, then the sweatsuits' by promotion
  function costumeBattles() {
    const waves = load("SkinBattleWaveInfoData"), skillRows = load("SkillBaseData");
    const monsters = helpers.monsters(), { skillName } = helpers.skills();
    const rows = sortBy(battles, "Id").map(battle => ({ battle, costume: costumes.find(row => row.Id === battle.Id) }))
      .filter(({ costume }) => costume);
    const ownBattles = sortBy(rows.filter(({ costume }) => !isSweatsuit(costume)), ({ battle }) => battle.LimitLevel);
    const sweatsuitBattles = sortBy(rows.filter(({ costume }) => isSweatsuit(costume)),
      ({ costume }) => costume.NeedValue);

    const title = battle => battle.Id === facts.rescueBattle
      ? fill(gameText("GAME_MODE_TITLE_SKIN_BATTLE_SAVE"), [gameText("MISSING_SLAYER")])
      : escapeHtml(monsters.name(battle.BossNumber) || "?");
    const otherEnemies = battle => {
      const ids = waves.filter(wave => wave.BattleIndex === battle.Id).flatMap(wave => wave.monster).filter(Boolean);
      const names = unique(ids.map(monsters.name)).filter(Boolean);
      if (!battle.Boss) return `${dim("no boss:")} ${escapeHtml(names.join(", ")) || "–"}`;
      return escapeHtml(names.filter(name => name !== monsters.name(battle.BossNumber)).join(", ")) || dash;
    };
    const banned = battle => {
      const kinds = [facts.skillTypes[battle.LimitSkillType], facts.activeTypes[battle.LimitActiveType]];
      const elements = battle.LimitType.map(type => facts.elements[type]);
      return [
        ...kinds.filter(Boolean).map(key => fill(gameText("SKILL_TYPE"), [gameText(key)])),
        ...elements.filter(Boolean).map(key => fill(gameText("SKIN_BATTLE_BANTYPE"), [gameText(key)])),
        ...battle.LimitSkill.filter(Boolean).map(id => skillName(skillRows.byId(id))),
      ].join(", ") || dash;
    };
    const battleTable = columnTable([...ownBattles, ...sweatsuitBattles], [
      ["Costume", ({ costume }) => noWrap(costumePicture(costume, 26) + inGrade(costume, nameOrNumber(costume)))],
      ["Bonus", ({ costume }) => noWrap(bonusText(costume) || dash)],
      [fill(gameText("GAME_MODE_TITLE_SKIN_BATTLE"), ["…"]), ({ battle }) => title(battle)],
      ["Needs", ({ battle, costume }) => noWrap(isSweatsuit(costume) ? promotionLink(costume.NeedValue)
        : fill("Lv {0}", [battle.LimitLevel]))],
      ["Other enemies", ({ battle }) => otherEnemies(battle)],
      ["Waves", "r", ({ battle }) => number(battle.WaveCount)],
      ["Time", "r", ({ battle }) => noWrap(duration(battle.TimeLimit))],
      ["Enemy HP", "r", ({ battle }) => noWrap(number(battle.EnemyHp))],
      ["Enemy ATK", "r", ({ battle }) => noWrap(number(battle.EnemyAtk))],
      ["Banned", ({ battle }) => banned(battle)],
    ]);
    // the battles with a rule of their own, by their costumes' names
    const named = isIn => wordList([...ownBattles, ...sweatsuitBattles].filter(({ battle }) => isIn(battle))
      .map(({ costume }) => nameOrNumber(costume)), "and");
    const isGrowing = battle => battle.EnemyAttackType === GROWING_ATTACK;
    const withBlow = battles.filter(battle => battle.Boss && !isGrowing(battle));
    const chances = sortBy(unique(withBlow.map(battle => battle.SpecialAttack_Prob)), chance => -chance);
    if (chances.length !== 2) throw new Error("skins: the bosses' heavy blows have other than two chances");
    const [usualChance, rareChance] = chances;
    return {
      growth: percent(facts.battleGrowth),
      growingBattles: named(isGrowing),
      perKill: duration(facts.battlePerKill),
      timeBattles: named(battle => battle.BattlePattern === TIME_FOR_KILLS),
      charge: duration(withBlow[0].SpecialAttack_Cooltime),
      usualChance: percent(usualChance),
      rareChance: percent(rareChance),
      rareBattles: named(battle => withBlow.includes(battle) && battle.SpecialAttack_Prob === rareChance),
      needsText: fill(gameText("SKIN_CONDITION_002"), ["…"]),
      sweatsuitNeedsText: fill(gameText("SKIN_CONDITION_001"), ["…"]),
      battleTable,
    };
  }

  // what is for sale, and how many looks each other source gives
  function shopAndEvents() {
    const forSale = KINDS.map(([kind, tableName]) =>
      [kind, load(tableName).filter(row => row.GetType === GET_PURCHASE && row.PurchaseType)]);
    const saleText = ([kind, rows]) => {
      const prices = groupBy(rows, "PurchaseType").map(([type, sameCurrency]) =>
        price(currency(type), ...sameCurrency.map(row => row.PurchasePrice)));
      return `${number(rows.length)} ${kind} (${prices.join(", ")})`;
    };

    const givenCount = (tableName, label) =>
      load(tableName).filter(row => labelsOf(tableName, row).includes(label)).length;
    const labels = unique(SOURCES.map(source => source.at(-1)))
      .filter(label => KINDS.some(([, tableName]) => givenCount(tableName, label)));
    const sourceTable = columnTable(labels, [
      ["Source", label => label],
      ...KINDS.map(([kind, tableName]) =>
        [kind[0].toUpperCase() + kind.slice(1), "r", label => countOrDash(givenCount(tableName, label))]),
    ]);

    // the event looks no list gives now; a weapon look's Id says nothing about an event buff
    const isPast = (tableName, row) => row.GetType === GET_EVENT && (tableName === "SkinWeaponData" || isOwned(row))
      && !labelsOf(tableName, row).length && !guildOffer(tableName, row);
    const past = KINDS.map(([kind, tableName]) => [kind, load(tableName).filter(row => isPast(tableName, row)).length])
      .filter(([, count]) => count).map(([kind, count]) => `${number(count)} ${kind}`);
    return {
      shopText: forSale.filter(([, rows]) => rows.length).map(saleText).join(", "),
      sourceTable,
      noSource: past.length ? `<p>Not in any of these now (from past events): ${past.join(", ")}.</p>` : "",
    };
  }

  // the costumes worn only while an event's buff is on
  function buffLooks() {
    const looks = sortBy(costumes.filter(row => !isOwned(row)), "Id");
    const unreleased = looks.filter(row => !own(row));
    const unreleasedCards = unreleased.map(row => card(costumePicture(row, 40), dim(`No. ${number(row.Id)}`)));
    return {
      buffLooks: gallery(looks.filter(own).map(row => card(costumePicture(row, 40), inGrade(row, own(row)))),
        CARD_WIDTH),
      unreleasedBuffLooks: unreleased.length
        ? fold("Unreleased Costumes", gallery(unreleasedCards, CARD_WIDTH)) : "",
    };
  }

  // the costumes, by how they are got
  function costumeCards() {
    const { top, looks } = articleFacts("class");
    const topClass = Math.max(top, ...Object.values(looks));  // the last class players have
    const costumeCard = row => {
      const hat = setHat(row);
      const pictures = costumePicture(row) + (hat ? hatPicture(hat, 30, 24) : "");
      return lookCard("SkinCostumeData", row, pictures, nameOrNumber(row), bonusText(row));
    };
    // a class's costume has the class's Id, and its name
    const classCard = row => card(costumePicture(row), gradeColoured(row.SkinGrade ?? 0, classLink(row.Id)),
      dim(howText("SkinCostumeData", row)));
    const others = bySlot(costumes.filter(row => !isSweatsuit(row)));
    const byLevel = sortBy(sortBy(others.filter(gotBy(GET_BATTLE)), "Id"), row => battleLevel(row) ?? 0);
    const groups = [
      ["Quests", byQuest(others.filter(gotBy(GET_QUEST))).map(costumeCard)],
      ["Hidden", others.filter(gotBy(GET_HIDDEN)).map(costumeCard)],
      ["Costume battles", byLevel.map(costumeCard)],
      ["Shop", others.filter(gotBy(GET_PURCHASE)).map(costumeCard)],
      ["Events", others.filter(row => row.GetType === GET_EVENT && isOwned(row)).map(costumeCard)],
      [link("/class", "Classes"),
        sortBy(others.filter(row => row.GetType === GET_CLASS && row.Id <= topClass), "Id").map(classCard)],
    ];
    const sweatsuits = sortBy(costumes.filter(isSweatsuit), "NeedValue");
    return {
      costumeCount: cardCount(groups),
      sweatsuitCount: sweatsuits.length,
      firstPromotion: promotionLink(sweatsuits[0].NeedValue),
      lastPromotion: promotionLink(sweatsuits.at(-1).NeedValue),
      costumeGrid: grouped(groups),
    };
  }

  // the hats that are no set's, and the cloaks, each named after the costumes that wear it
  function hatsAndCloaks() {
    const ownHats = bySlot(hats.filter(row => row.Id > 0 && isOwned(row) && !setOf.has(row.Id)));
    const hatCard = row => lookCard("SkinHatData", row, hatPicture(row), hatName(row));
    const groups = [
      ["Shop", ownHats.filter(gotBy(GET_PURCHASE)).map(hatCard)],
      ["Events", ownHats.filter(gotBy(GET_EVENT)).map(hatCard)],
      ["Other", ownHats.filter(row => ![GET_EVENT, GET_PURCHASE].includes(row.GetType)).map(hatCard)],
    ];
    const cloaks = load("SkinCloakData");
    const cloaked = ownedCostumes.filter(row => row.CostumeCloakIndex);  // 0: a costume without a cloak
    const wearers = cloak => cloaked.filter(row => row.CostumeCloakIndex === cloak.Id).map(nameOrNumber);
    const cloakCards = sortBy(cloaks.filter(row => isOwned(row) && artFile(cloaks, row, SHEET)), "Id")
      .map(row => card(spritePicture(cloaks, row, sized(40)), escapeHtml(wearers(row).join(", ") || own(row) || "–"),
        dim(howText("SkinCloakData", row))));
    return {
      hatCount: cardCount(groups),
      setHatCount: hats.filter(row => setOf.has(row.Id) && isOwned(row)).length,
      hatGrid: grouped(groups),
      cloakGrid: gallery(cloakCards, CARD_WIDTH),
    };
  }

  // the weapon looks that aren't a weapon's or soul weapon's own; the hidden one is animated
  function weaponLookCards() {
    const picturePath = row => row.GetType === GET_HIDDEN
      ? `_anims/skin/Equipment/sword_${row.Id}_Animation/sword${row.Id}_Play.webp`
      : `skin/Equipment/sword_${padded(row.Id, 2)}.png`;
    const weaponCard = row => lookCard("SkinWeaponData", row, lookImage(picturePath(row), sized(40), own(row)),
      nameOrNumber(row), bonusText(row));
    const looks = bySlot(weaponLooks.filter(row => ![GET_WEAPON, GET_SOUL_WEAPON].includes(row.GetType)));
    const plain = looks.filter(row => !row.OptionType);
    return {
      weaponLookCount: looks.length,
      weaponCount: weaponLooks.filter(gotBy(GET_WEAPON)).length,
      soulWeaponCount: weaponLooks.filter(gotBy(GET_SOUL_WEAPON)).length,
      weaponLookGrid: grouped([
        ["Hidden", looks.filter(gotBy(GET_HIDDEN)).map(weaponCard)],
        ["Bonus", looks.filter(row => row.OptionType && row.GetType !== GET_HIDDEN).map(weaponCard)],
        ["Shop", plain.filter(gotBy(GET_PURCHASE)).map(weaponCard)],
        ["Events", plain.filter(gotBy(GET_EVENT)).map(weaponCard)],
      ]),
    };
  }

  // the looks of the Appearance window
  function appearance() {
    const hairs = load("SkinHairData"), faces = load("SkinFaceData"), hairColours = load("SkinHairColorData");
    const lenses = load("SkinLensData"), bodies = load("SkinBodyData");
    const prices = (rows, type, currencyInfo) => {
      const amounts = rows.filter(gotBy(type)).map(row => row.NeedValue);
      return amounts.length ? price(currencyInfo, ...amounts) : dash;
    };
    const appearanceTable = columnTable([["Hair", hairs], ["Face", faces], ["Hair colour", hairColours],
      ["Lens", lenses], ["Skin tone", bodies]], [
      ["Kind", ([kind]) => kind],
      ["How many", "r", ([, rows]) => number(rows.length)],
      [`${currencyIcon(diamonds)}Price`, "r", ([, rows]) => prices(rows, GET_DIAMONDS, diamonds)],
      [`${currencyIcon(coin)}Price`, "r", ([, rows]) => prices(rows, GET_COIN, coin)],
      ["From events", "r", ([, rows]) => number(rows.filter(gotBy(GET_EVENT)).length)],
    ]);

    const spriteCard = (tableName, name) => row =>
      lookCard(tableName, row, spritePicture(load(tableName), row, sized(48)), name(row));
    const decorationCards = type => bySlot(decorations.filter(row => row.Id > 0 && row.GetType === type))
      .map(spriteCard("SkinFaceDecoData", nameOrNumber));
    const genderCards = (tableName, gender) => sortBy(load(tableName).filter(row => row.Gender === gender), "Id")
      .map(spriteCard(tableName, row => own(row) || "–"));
    const genderGrid = tableName =>
      grouped([["Male", genderCards(tableName, MALE)], ["Female", genderCards(tableName, FEMALE)]]);
    const swatch = (colour, title) => `<span title="${escapeHtml(title)}" class="swatch" `
      + `style="background:#${escapeHtml(String(colour).slice(0, 6))}"></span>`;
    const colourCards = (tableName, column) => sortBy(load(tableName).filter(row => row[column]), "Id")
      .map(row => lookCard(tableName, row, swatch(row[column], own(row)), own(row) || "–"));
    const skinToneCards = sortBy(bodies.filter(own), "Id").map(row =>
      lookCard("SkinBodyData", row, firstFrame(bodies, "Id", row.Id, 40, own(row), "flush"), own(row)));
    return {
      diamondName: escapeHtml(diamonds.name),
      coinName: escapeHtml(coin.name),
      appearanceTable,
      decorationGrid: grouped([["Shop", decorationCards(GET_PURCHASE)], ["Events", decorationCards(GET_EVENT)],
        ["Quests", decorationCards(GET_QUEST)]]),
      hairGrid: genderGrid("SkinHairData"),
      faceGrid: genderGrid("SkinFaceData"),
      colourGrid: grouped([["Hair colour", colourCards("SkinHairColorData", "ColorKey")],
        ["Lens", colourCards("SkinLensData", "Color")]]),
      skinToneGrid: gallery(skinToneCards, CARD_WIDTH),
    };
  }

  // the companion looks and the map themes
  function companionsAndMaps() {
    const maps = load("SkinMapData");
    const friendCards = sortBy(friends, "Id").map(row => lookCard("SkinFriendData", row,
      lookImage(artFile(friends, row, DISPLAY), sized(64, 40), own(row)), own(row) || "–"));
    const mapCards = sortBy(maps, "Id").map(row => lookCard("SkinMapData", row,
      lookImage(artPath(maps, "Id", row.Id), sized(128, 64), own(row)), own(row) || "–"));
    return {
      friendGrid: gallery(friendCards, CARD_WIDTH),
      mapGrid: gallery(mapCards, MAP_CARD_WIDTH),
      beastLooks: Math.max(0, load("SkinBeastData").length - 1),
    };
  }

  return {
    ...intro(),
    ...bonuses(),
    ...quests(),
    ...costumeBattles(),
    ...shopAndEvents(),
    ...buffLooks(),
    ...costumeCards(),
    ...hatsAndCloaks(),
    ...weaponLookCards(),
    ...appearance(),
    ...companionsAndMaps(),
  };
}
