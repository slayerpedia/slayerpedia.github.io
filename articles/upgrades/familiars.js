// The Familiars article's values (familiars.md writes the words). A star's row in DemonLevelData has what it gives
// and what a combine from it takes; its row in DemonSkillData the skill's values and the look (EffectLevel). The Battle
// familiars' timing rows come from skills(), each linked to its row in the Familiar Skills article.
const WEAPON = 1, ATTRIBUTE = 2, BATTLE = 3;  // DemonBaseData.DemonTypes
const KIND_FOLDERS = { [WEAPON]: "AttackRange", [ATTRIBUTE]: "Attribute", [BATTLE]: "AttackStyle" };  // their pictures'
const WEAPON_COST = 100, ACCESSORY_COST = 101;  // CurrencyTypes of a weapon and an accessory in a contract's cost
const SECONDS_PER_DAY = 86400;
const PROFICIENCY_STEP = 10;  // the proficiency points' table lists every tenth level
// DemonMasteryData's bonus columns, and the number of their DEMON_MASTERY_BUFF_ text
const BUFFS = [["EquipAtkAdd", 1], ["EquipHpAdd", 2], ["AttributeDmgAdd", 3], ["PlayerAtkAdd", 4], ["DemonAtkAdd", 5]];

export default function (helpers) {
  const { text, subGrade, gameText, padded, unique, sortBy, groupBy, orBetter, sum, largest, escapeHtml, picture,
    artPath, number, percent, duration, dim, styled, columnTable, infobox, load, currency, currencyAmount, fill,
    element, skills, link, bar, promotionLink } = helpers;
  const base = load("DemonBaseData"), [config] = load("DemonConfigData");
  const stars = sortBy(load("DemonLevelData"), "Level"), topStar = stars.at(-1);
  const steps = sortBy(load("DemonSkillData"), "Level");
  const marble = currency(config.SanctuaryGetCurrencyType), essence = currency(config.SanctuaryAwakenGetCurrencyType);
  const typeName = type => text(`DEMON_TYPE_${type}`);
  const starName = star => text("DEMON_STAR").replace("{0}", star);

  // the familiars by type, and their names and pictures at a look (a number of stars share one)
  const familiars = sortBy(sortBy(base, "TypeIndex"), "DemonTypes");
  const ofType = type => familiars.filter(familiar => familiar.DemonTypes === type);
  const types = unique(familiars.map(familiar => familiar.DemonTypes));
  const familiarName = familiar => text(`DEMON_NAME_${familiar.Id}`);
  // the name where no picture of it stands beside it: marked, as the builder can't tell the familiar A from the word
  const picturedName = familiar => helpers.familiarLink(familiar.Id);
  const lookOf = star => steps.find(step => step.Level === star).EffectLevel;
  const topLook = lookOf(topStar.Level);
  const familiarPicture = (familiar, look = topLook, cls = "sm") => {
    const kind = KIND_FOLDERS[familiar.DemonTypes], name = `Demon_${kind}_Display_${padded(familiar.TypeIndex, 2)}`;
    return picture(`contents/Demon/${kind}/Display/${name}/${name}_${look - 1}.png`, cls);
  };

  // the Prime Familiar's skill: each Weapon's reach and ATK % and the Attributes' multiplier at each star
  function primeFamiliar() {
    const attributes = ofType(ATTRIBUTE);
    const multiplier = (step, familiar) => step[`Attribute${familiar.TypeIndex}`][0];
    const attributeColumn = (head, familiar) =>
      [head, "r", step => [`×${number(multiplier(step, familiar) / 100)}`, "r hi"]];
    // one column for all the Attributes when they multiply alike
    const sameForAll = steps.every(step =>
      attributes.every(familiar => multiplier(step, familiar) === multiplier(step, attributes[0])));
    const attributeColumns = sameForAll ? [attributeColumn(`Any ${typeName(ATTRIBUTE)}`, attributes[0])]
      : attributes.map(familiar => attributeColumn(familiarName(familiar), familiar));
    const weaponColumn = familiar => [familiarName(familiar), "r", step => {
      const [reach, attack] = step[`AttackRange${familiar.TypeIndex}`];
      return `${number(attack)} % ${dim(`· range ${number(reach)}`)}`;
    }];
    const { battleFamiliars, familiarTable, familiarLink, topStar: topStarStep } = skills();
    const toFamiliarSkills = familiar => ` · ${link(familiarLink(familiar.Id), "every Prime Familiar with it")}`;
    return {
      weaponType: typeName(WEAPON),
      attributeType: typeName(ATTRIBUTE),
      battleType: typeName(BATTLE),
      perLevel: number(config.SkillBonusLevelAddDamageFactor * 100),
      starTable: columnTable(steps,
        [["Star", step => starName(step.Level)], ...ofType(WEAPON).map(weaponColumn), ...attributeColumns]),
      topStar: starName(topStar.Level),
      timingTable: familiarTable(battleFamiliars(), topStarStep(), toFamiliarSkills),
    };
  }

  // a summon's chances, up to the first star it never gives
  function summon() {
    const diamond = currency(config.GachaCurrency);
    const packs = [[1, config.Price1], [11, config.Price11], [33, config.Price33]];
    const cheapest = Math.min(...packs.map(([count, price]) => price / count));
    const rolled = stars.filter(row => row.GachaProb > 0);
    const largestChance = largest(rolled.map(row => row.GachaProb));
    const shown = stars.filter(row => row.Level <= rolled.at(-1).Level + 1);
    const betterChances = orBetter(shown.map(row => row.GachaProb));
    const ifRolled = cell => (row, index) => row.GachaProb ? cell(row, index) : ["", "dim"];
    const averagePrice = (_, index) => {
      const average = 100 / betterChances[index];
      return average < 2 ? "–" : currencyAmount(diamond, Math.round(average * cheapest));
    };
    const summonTable = columnTable(shown, [
      ["Star", row => starName(row.Level)],
      ["Chance", "r", row => row.GachaProb ? [percent(row.GachaProb), "r hi"] : ["never", "r dim"]],
      ["", ifRolled(row => bar(row.GachaProb, largestChance))],
      ["This star or better", "r", ifRolled((_, index) => percent(betterChances[index]))],
      [`${escapeHtml(diamond.name)} for one this good, on average`, "r", ifRolled(averagePrice)],
    ]);
    const pityOrBetter = stars.filter(row => row.Level >= config.GachaBonusRewardLevel);
    return {
      summonName: text("DEMON_GACHA"),
      summonPrices: packs.map(([count, price]) => `${currencyAmount(diamond, price)} for ${count}`).join(", "),
      summonTable,
      summonGauge: config.GachaBonusRewardNeedCount,
      summonPityStar: starName(config.GachaBonusRewardLevel),
      summonPityRate: percent(100 / config.GachaBonusRewardNeedCount),
      summonBetter: percent(sum(pityOrBetter.map(row => row.GachaProb))),
    };
  }

  // combining: each star's chance per material, and the proficiency points of the high ones
  function combine() {
    const maxMaterials = config.MaxUpgradeMaterialCount;
    // the materials for 100 %, or what the most you can use give
    const materials = (chance, word) => {
      const needed = Math.ceil(100 / chance - 1e-9);
      return needed <= maxMaterials ? `${needed} ${word}`
        : `${maxMaterials} ${word} give ${percent(chance * maxMaterials, 1)}`;
    };
    const combinable = stars.filter(row => row.UpgradeProb > 0);
    const stepColumn = ["Combine", row => `${starName(row.Level)} → ${starName(row.Level + 1)}`];
    const combineTable = columnTable(combinable, [
      stepColumn,
      ["Per other familiar", "r", row => [percent(row.UpgradeProb, 1), "r hi"]],
      ["For 100 %", row => `${materials(row.UpgradeProb * 2, "same")} or ${materials(row.UpgradeProb, "others")}`],
      [`${escapeHtml(marble.name)} at 100 %`, "r",
        row => row.UpgradeNeedCount ? currencyAmount(marble, row.UpgradeNeedCount) : "–"],
      ["Refund on failure", "r", row => row.UpgradePaybackValue ? number(row.UpgradePaybackValue) : "–"],
    ]);
    const withMastery = combinable.filter(row => row.MasteryGainOnSuccess || row.MasteryGainOnFail);
    const masteryGainTable = columnTable(withMastery, [
      stepColumn,
      ["Mastery on success", "r", row => number(row.MasteryGainOnSuccess)],
      ["Mastery on failure", "r", row => number(row.MasteryGainOnFail)],
    ]);
    // the game's help for the combine: its last line is the bonus gauge's
    const helpLines = text("POPUP_DEMON_AWAKEN_DETAIL").split("\n")
      .map(line => line.replace(/^\s*-\s*/, "").trim()).filter(Boolean);
    return {
      combineName: text("DEMON_UPGRADE"),
      maxMaterials,
      minChance: percent(config.MinUpgradeProbLimit, 0),
      firstMarbleStar: starName(combinable.find(row => row.UpgradeNeedCount).Level),
      noCombine: stars.filter(row => row.UpgradeProb === 0).map(row => starName(row.Level)).join(" and "),
      combineTable,
      combineGauge: config.LevelUpBonusRewardNeedGague,
      combinePityStar: starName(config.LevelUpBonusRewardLevel),
      gaugeHelp: helpLines.at(-1),
      masteryGainTable,
    };
  }

  // each type's bonuses, one level's and all of them, and the points its levels take
  function proficiency() {
    const levels = sortBy(load("DemonMasteryData"), "Level");
    const levelsOf = type => levels.filter(row => row.DemonTypes === type);
    const buffs = valueOf => BUFFS.filter(([column]) => valueOf(column))
      .map(([column, key]) => fill(gameText(`DEMON_MASTERY_BUFF_${key}`), [valueOf(column)])).join("<br>");
    const eachLevel = type => {
      const rows = levelsOf(type), row = rows.find(each => each.Level === 1) ?? rows.at(-1);
      return buffs(column => row[column]);
    };
    const proficiencyTable = columnTable(types, [
      ["Type", type => `<b>${typeName(type)}</b>`],
      ["Each level", eachLevel],
      ["At the top level", type => buffs(column => sum(levelsOf(type).map(row => row[column])))],
      ["Levels", "r", type => number(levelsOf(type).at(-1).Level)],
    ]);
    const firstType = levelsOf(types[0]), top = firstType.at(-1);
    const samePoints = types.every(type =>
      levelsOf(type).every((row, index) => row.NeedPoint === firstType[index].NeedPoint));
    const pointsTo = level => sum(firstType.filter(row => row.Level < level).map(row => row.NeedPoint));
    return {
      proficiencyName: text("DEMON_MASTERY"),
      topProficiency: top.Level,
      proficiencyTable,
      pointsIntro: samePoints ? "Every type needs the same points" : `Points for ${typeName(types[0])}`,
      pointsTable: columnTable(firstType.filter(row => row.Level % PROFICIENCY_STEP === 0 || row === top), [
        ["Level", "r", row => number(row.Level)],
        ["Points needed in all", "r", row => number(pointsTo(row.Level))],
      ]),
    };
  }

  // the Mana Altar: each total of stars gives one bonus, to skill damage or to the marbles
  function altar() {
    const levels = sortBy(load("DemonAltarData"), "Level");
    const totalTo = (last, column) =>
      number(sum(levels.filter(row => row.Level <= last.Level).map(row => row[column])));
    const bonus = row => row.SkillDmgAdd ? fill(gameText("DEMON_ALTAR_SKILL_DMG_BONUS"), [row.SkillDmgAdd])
      : fill(gameText("DEMON_ALTAR_SOUL_BONUS"), [row.Soul]);
    return {
      altarName: text("DEMON_ALTAR"),
      altarSkill: sum(levels.map(row => row.SkillDmgAdd)),
      altarCount: config.AltarNeedDemonCount,
      altarMax: config.AltarNeedDemonCount * topStar.Level,
      altarTable: columnTable(levels, [
        ["Stars", "r", row => number(row.NeedLevelCount)],
        ["Bonus", bonus],
        ["Skill damage in all", "r", row => [`+${totalTo(row, "SkillDmgAdd")} %`, "r hi"]],
        [`${escapeHtml(marble.name)} rate in all`, "r", row => `+${totalTo(row, "Soul")} %`],
      ]),
    };
  }

  // the contracts of the first familiar (the intro says whether every familiar has the same)
  function contracts() {
    const immortal = sortBy(load("DemonImmortalData"), "Id");
    const first = base[0];
    const contractsOf = familiar => immortal.filter(row => row.DemonIndex === familiar.Id);
    const own = contractsOf(first);
    const isSame = (one, other) => ["DemonSpark", "CriticalProb", "CriticalFactor"]
      .every(column => one[column] === other[column]);
    const sameForAll = base.every(familiar => {
      const rows = contractsOf(familiar);
      return rows.length === own.length && rows.every((row, index) => isSame(row, own[index]));
    });

    const equipment = load("EquipmentBaseData"), accessories = load("AccessoryBaseData");
    const weaponName = ({ Grade, SubGrade }) =>
      `${subGrade(SubGrade)} ${text(`MAIN_GRADE_${Grade}`)} weapon`;
    const costPart = (type, index, amount) => {
      const times = amount > 1 ? ` ×${amount}` : "";
      if (type === first.CurrencyTypes) return `the familiar itself at ${starName(index)}${times}`;
      if (type === WEAPON_COST) {
        return `${picture(artPath(equipment, "Id", index))}${weaponName(equipment.byId(index))}${times}`;
      }
      if (type === ACCESSORY_COST) {
        return `${picture(artPath(accessories, "Id", index))}${text(accessories.byId(index).Name)}${times}`;
      }
      return currencyAmount(currency(type), amount);
    };
    const cost = row => row.CurrencyTypes.map((type, index) =>
      costPart(type, row.CurrencyIndices[index], row.CurrencyAmounts[index])).join("<br>");
    const averageFlames = row => {
      const chance = row.CriticalProb / 100;
      return row.DemonSpark * (1 - chance + chance * row.CriticalFactor);
    };
    const contractTable = columnTable(own, [
      ["#", "r", (_, index) => [index + 1, "r dim"]],
      ["Flames", "r", row => row.DemonSpark],
      ["Chance to multiply", "r", row => percent(row.CriticalProb, 1)],
      ["Multiplier", "r", row => `×${row.CriticalFactor}`],
      ["Average flames", "r", row => [number(Math.round(averageFlames(row) * 100) / 100), "r hi"]],
      ["Cost", cost],
    ]);
    const best = own.findIndex(row =>
      row.CriticalProb >= 100 && row.DemonSpark * row.CriticalFactor >= config.MaxDemonSpark);
    if (best < 0) throw new Error("no contract lights every flame at once");

    return {
      contractName: text("DEMON_IMMORTAL_AWAKEN"),
      maxSpark: config.MaxDemonSpark,
      contractIntro: sameForAll ? "Every familiar has the same contracts"
        : `The contracts below are ${picturedName(first)}'s`,
      contractTable,
      bestContract: best + 1,
    };
  }

  // the skill each familiar's contract gives, and the price to swap the two contracts offered
  function contractSkills() {
    const skillRows = load("DemonImmortalSkillData");
    const swaps = sortBy(load("DemonImmortalRerollData"), "Count"), dice = currency(swaps[0].CurrencyType);
    return {
      contractSkillTable: columnTable(familiars, [
        ["Familiar", familiar => `${familiarPicture(familiar)} <b>${familiarName(familiar)}</b>`],
        ["Skill", ({ Id }) => fill(gameText(`DEMON_AWAKEN_SKILL_${Id}`), skillRows.byId(Id).SkillValue)],
      ]),
      dice,
      rerollTable: columnTable(swaps, [
        ["Swap", "r", row => `${row.Count + 1}${row === swaps.at(-1) ? " and after" : ""}`],
        ["Cost", "r", row => currencyAmount(dice, row.CurrencyAmount)],
      ]),
    };
  }

  // the sanctuaries, and the points a familiar makes by its star (an awakened sanctuary's are for essence)
  function sanctuary() {
    const bonusMultiplier = (100 + config.SanctuaryBonusValue) / 100;
    // the amounts are a second's; what is made is added every HarvestMinTime seconds
    const perDay = row => SECONDS_PER_DAY * row.DemonSoulOrbAmount * topStar.DemonSoulOrbAmount * bonusMultiplier;
    const bonusFamiliar = row => {
      const familiar = base.byId(row.BonusDemonIndex);
      return `${familiarPicture(familiar)} ${familiarName(familiar)}`;
    };
    const essenceName = escapeHtml(essence.name), topName = starName(topStar.Level);
    return {
      sanctuaryName: text("DEMON_SANCTUARY"),
      bonusPercent: number((bonusMultiplier - 1) * 100),
      sanctuaryTable: columnTable(sortBy(load("DemonSanctuaryData"), "PlayerClass"), [
        ["Opens at promotion", row => promotionLink(row.PlayerClass)],
        ["Bonus familiar", bonusFamiliar],
        ["Every", "r", row => duration(row.HarvestMinTime)],
        ["Each time, per star point", "r", row => number(row.HarvestMinTime * row.DemonSoulOrbAmount)],
        [`Per day with a ${topName} bonus familiar`, "r", row => [number(perDay(row)), "r hi"]],
        [`Awakened: ${essenceName} each time at ${topName}`, "r",
          row => number(row.HarvestMinTime * row.DemonSoulEssenceAmount * topStar.DemonSoulEssenceAmount)],
      ]),
      pointsByStarTable: columnTable(stars.filter(row => row.DemonSoulOrbAmount), [
        ["Star", row => starName(row.Level)],
        ["Star points", "r", row => number(row.DemonSoulOrbAmount)],
        [`${essenceName} points`, "r", row => row.DemonSoulEssenceAmount ? number(row.DemonSoulEssenceAmount) : ""],
      ]),
      awakenAltarStars: config.SanctuaryAwakenTotalAltarStar,
      awakenFromStar: starName(stars.find(row => row.DemonSoulEssenceAmount).Level),
    };
  }

  // the Soul Tradepost's keys, in the game's own condition texts (the altar's is stars, not a level)
  function tradepost() {
    const condition = (name, values) => fill(gameText(`DEMON_SECRET_CONDITION_${name}`), values);
    const masteryCondition = (type, value) => condition("DEMON_MASTERY", [gameText(`DEMON_TYPE_${type}`), value]);
    const needs = {  // by DemonImmortalMissionType
      1: value => condition("SKILLBONUS", [value]),
      2: value => masteryCondition(WEAPON, value),
      3: value => `${text("DEMON_ALTAR")}: ${styled("val", number(value))} stars`,
      4: value => masteryCondition(ATTRIBUTE, value),
      5: value => condition("PLAYERCLASS", ["{0}"]).replace("{0}", promotionLink(value)),  // fill() escapes a link
      6: value => masteryCondition(BATTLE, value),
    };
    const gates = sortBy(load("DemonSecretGateData"), "Id");
    return {
      secretName: text("DEMON_SECRET"),
      keyCount: gates.length,
      gateTable: columnTable(gates, [
        ["Key", gate => `<b>${text(`GOODS_NAME_DEMONSECRETKEY${gate.DemonImmortalMissionType}`)}</b>`],
        ["Earned at", gate => needs[gate.DemonImmortalMissionType](gate.TypeIndex)],
      ]),
    };
  }

  // every familiar's looks, one row per look with the stars that show it
  function looks() {
    const starsByLook = sortBy(groupBy(stars.map(row => row.Level), lookOf), ([look]) => look);
    // an Attribute familiar's element (its TypeIndex is the DmgType); what the others bring has no name in the game
    const gives = familiar => familiar.DemonTypes === ATTRIBUTE ? element(familiar.TypeIndex) : "";
    return {
      familiarCount: base.length,
      perType: base.length / types.length,
      topStarNumber: topStar.Level,
      lookTable: columnTable(starsByLook, [
        ["", ([look]) => [`Look ${look}`, "dim"]],
        ["Stars", ([, levels]) => unique([levels[0], levels.at(-1)]).map(starName).join(" – ")],
        ...familiars.map(familiar => [`${picturedName(familiar)}<br>${dim(gives(familiar))}`, "c",
          ([look]) => familiarPicture(familiar, look)]),
      ]),
    };
  }

  return {
    infobox: infobox(text("DEMON_TITLE"),
      familiarPicture(base.find(familiar => familiar.DemonTypes === BATTLE), topLook, "lg")),
    name: `${text("DEMON_TITLE")}s`,
    marbleName: escapeHtml(marble.name),
    marble,
    essence,
    ...primeFamiliar(),
    ...summon(),
    ...combine(),
    ...proficiency(),
    ...altar(),
    ...contracts(),
    ...contractSkills(),
    ...sanctuary(),
    ...tradepost(),
    ...looks(),
  };
}
