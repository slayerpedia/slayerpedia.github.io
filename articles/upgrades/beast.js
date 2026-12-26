// The Beast article's values (beast.md writes the words). `facts` holds the constants no table has (facts/beast.json).
// A beast's own row has bases: a bonus is its base × its level's value × its stars' factor (Awaken counts the stars).
// The publisher's posted rates ("Whistle and Treat Rates") give each beast's chance; the game shows only each grade's.
const TOKEN = 7001, FRUIT_HEART = 7003, FRUIT_STAR = 7004, FRUIT_BUBBLE = 7005, DIAMOND = 1;  // CurrencyTypes
const FIRST_SNACK = 7011, LAST_SNACK = 7015;  // CurrencyTypes of the snacks
const BEAST_STORE_TYPE = 7000;  // BeastShopData.CurrencyType: a beast itself
const BOX_REWARD = 130;  // a scouting reward that is a RandomRewardBoxBoxData chest
const UNIQUE = 2;  // BeastGradeType
const DRACO = 401, GOLEM = 301;  // BeastSubType: the Dracos name skills; the Golems' text has fewer values
const RIDE_ATK = 2, RIDE_MSPD = 3, RIDE_AFFECTION = 4;  // HuntBuffType
const RIDE_KINDS = { [RIDE_ATK]: "ATK", [RIDE_MSPD]: "MSPD", [RIDE_AFFECTION]: "Affection gain" };
const SHOP_PERIODS = { 1: "a day", 2: "a week", 3: "a month" };  // BeastShopData.PeriodLimitType
const NO_LIMIT = 5, ONCE = 6;  // PeriodLimitType: no limit, once
const POSTED_PRECISION = 0.0005;  // a posted chance is rounded to this
// the points of BEAST_SCOUT_TIP about the limits: the 2nd (once a day per region) and 5th (the region changes weekly)
const SCOUT_TIP_POINTS = [1, 4];

export default function (helpers, facts) {
  const { text, gameText, firstLine, oneLine, unique, sortBy, runs, sum, padded, escapeHtml, picture, artPath, number,
    percent, duration, dim, noWrap, styled, table, columnTable, infobox, load, currency, currencyAmount, fill, official,
    posted, beastLink } = helpers;
  const beasts = load("BeastBeastData"), shop = load("BeastShopData"), [config] = load("BeastConfigData");
  const token = currency(TOKEN);
  const plus = value => `+${number(value)} %`;
  const starName = star => `★${star}`;

  // the beasts, by kind
  const all = sortBy(sortBy(beasts, "BeastSubIndex"), "BeastSubType");
  const ofKind = kind => all.filter(beast => beast.BeastSubType === kind);
  const isUnique = beast => beast.BeastGradeType === UNIQUE;
  const beastName = beast => gameText(`BEAST_NAME_${beast.Id}`);
  const gradeName = gradeType =>
    styled(`g${facts.gradeColour[gradeType] ?? gradeType}`, text(`BEAST_GRADE_${gradeType}`));
  // a beast's picture is its kind's sheet, cell SubIndex; the fully awakened look the cell after the kind's count
  const lookTitle = (beast, awakened) => beastName(beast) + (awakened ? " (fully awakened)" : "");
  const beastPicture = (beast, awakened = false, cls = "sm") => {
    const sheet = `Beast_${beast.BeastSubType}_Display`;
    const cell = beast.BeastSubIndex + (awakened ? ofKind(beast.BeastSubType).length : 0);
    return picture(`contents/Beast/Display/${sheet}/${sheet}_${cell}.png`, cls, lookTitle(beast, awakened));
  };
  const who = beast => `${beastPicture(beast)}<b>${beastLink(beast.Id)}</b>`;

  // the levels and stars, and a beast's bonuses at a state: a level's row and a star's
  const levels = sortBy(load("BeastLevelData"), "Level"), stars = sortBy(load("BeastAwakenData"), "Awaken");
  const start = { level: levels[0], star: stars[0] }, top = { level: levels.at(-1), star: stars.at(-1) };
  const topStar = top.star.Awaken, maxLevel = top.level.Level;
  const atkHp = (beast, { level, star }) => beast.AtkAddFactor * level.AtkHpValue * star.AtkAddFactor;
  const rides = beast => beast.HuntBuffType.map((type, index) => ({ type, factor: beast.HuntBuffFactor[index] ?? 0 }))
    .filter(({ type }) => type > 0);
  const rideBonus = ({ factor }, { level, star }) => factor * level.HuntBuffValue * star.HuntBuffFactor;

  // one row per beast: its two looks, its bonuses from the first level to the top, and its skill
  function whatBeastsGive() {
    // a beast's two looks side by side, standing, or using its skill (motion: " skill")
    const animation = (beast, awakened, motion) => {
      const moves = `Beast_${beast.BeastSubType}_${isUnique(beast) ? "Unique" : "Common"}_`
        + (awakened ? "Awaken" : "NotAwaken");
      const folder = isUnique(beast) ? moves : `${moves}_${beast.BeastSubIndex}`;
      return picture(`_anims/contents/Beast/Motion/${folder}/${folder}${motion}.webp`, "md",
        lookTitle(beast, awakened) + (motion ? ", using its skill" : ""));
    };
    const bothLooks = (beast, motion = "") =>
      `<span class="nw">${animation(beast, false, motion)}${animation(beast, true, motion)}</span><br>`;
    const typeName = beast => beast.BeastType.filter(type => type > 0).map(type => text(`BEAST_TYPE_${type}`))
      .join(" / ");
    const riding = beast => rides(beast).map(ride => `${RIDE_KINDS[ride.type] ?? ride.type} `
      + `${plus(rideBonus(ride, start))} → <b>${plus(rideBonus(ride, top))}</b>`).join("<br>");
    // a skill as the game words it, its value per star in a list
    const skillName = beast => gameText(`SKILL_NAME_${padded(Math.round(beast.ConditionValue[0]), 3)}`);
    const skill = beast => {
      const [condition] = beast.ConditionValue, [additional] = beast.AdditionalValue;
      const values = stars.map(star => beast.InitialValue + star.BeastSkillFactor * beast.BeastSkillFactor);
      const words = gameText(`BEAST_SKILL_DESC_${beast.BeastSubType}`);
      if (beast.BeastSubType === GOLEM) return fill(words, [condition, values]);
      if (beast.BeastSubType !== DRACO) return fill(words, [condition, additional, values]);
      // a Unique Draco names every Common Draco's skill
      const named = isUnique(beast) ? ofKind(DRACO).filter(other => !isUnique(other)) : [beast];
      return fill(words, [named.map(skillName).join(", "), additional, values]);
    };
    const atkHpName = text("BEAST_ATK_HP_ADD");
    const giveTable = table(["Beast", "Grade", [atkHpName, "r"], "While riding", "Skill"], all.map(beast => [
      `${bothLooks(beast)}<b>${escapeHtml(beastName(beast))}</b> `
        + dim(typeName(beast)),
      gradeName(beast.BeastGradeType),
      `${plus(atkHp(beast, start))} → <b>${plus(atkHp(beast, top))}</b>`,
      riding(beast),
      bothLooks(beast, " skill") + skill(beast),
    ]), "bst");
    return {
      atkHpName,
      totalAtkHp: plus(sum(all.map(beast => atkHp(beast, top)))),
      skillTip: text("BEAST_SKILL_TIP2"),
      giveTable,
      presetCount: config.InitialPresetCount,
      expandedPresetCount: config.ExpansionPresetCount,
      presetOwnedCount: config.ExpansionPresetConditionCount,
    };
  }

  // the Affection the levels take, and what each star asks for and gives at its level cap
  function levelsAndStars() {
    const affectionTo = level => sum(levels.filter(row => row.Level < level).map(row => row.NeedExp));
    const capRow = star => levels.find(row => row.NeedAwaken === star + 1) ?? top.level;
    const levelCap = star => capRow(star).Level;
    const starTable = columnTable(stars, [
      ["Stars", row => starName(row.Awaken)],
      ["Copies to awaken", "r", (_, index) => index ? number(stars[index - 1].NeedCount) : "1 (the beast)"],
      ["Level cap", "r", ({ Awaken }) => number(levelCap(Awaken))],
      ["Affection for these levels", "r", ({ Awaken }) =>
        number(affectionTo(levelCap(Awaken)) - (Awaken ? affectionTo(levelCap(Awaken - 1)) : 0))],
      ["Affection from Lv 1", "r", ({ Awaken }) => number(affectionTo(levelCap(Awaken)))],
      [`${text("BEAST_ATK_HP_ADD")} × at cap`, "r", row =>
        [`×${number(capRow(row.Awaken).AtkHpValue * row.AtkAddFactor)}`, "r hi"]],
      ["Riding bonus × at cap", "r", row => `×${number(capRow(row.Awaken).HuntBuffValue * row.HuntBuffFactor)}`],
      ["Skill steps", "r", row => `+${number(row.BeastSkillFactor)}`],
    ]);
    // the levels that take the same affection, as bands
    const bands = runs(levels.filter(row => row.NeedExp), "NeedExp").map(rows =>
      `<b>${number(rows[0].NeedExp)}</b> (levels ${number(rows[0].Level)}–${number(rows.at(-1).Level)})`);
    const fruit = (type, value) => `${currencyAmount(currency(type))} gives <b>${number(value)}</b>`;
    return {
      expBands: bands.join(", "),
      fullExp: affectionTo(maxLevel),
      affectionTip: text("BEAST_EXP_TIP3"),
      bubbleFruit: fruit(FRUIT_BUBBLE, config.BubbleFruitValue),
      heartFruit: fruit(FRUIT_HEART, config.HeartFruitValue),
      starFruit: fruit(FRUIT_STAR, config.StarFruitValue),
      rideAffection: config.HuntCompleteValue,
      capStep: levelCap(1) - levelCap(0),
      copiesAll: 1 + sum(stars.filter(row => row.Awaken < topStar).map(row => row.NeedCount)),
      starTable,
      firstBeastName: escapeHtml(beastName(all[0])),
      firstSkillStep: all[0].BeastSkillFactor,
    };
  }

  // the Call: the game's odds, and the publisher's posted rates of each beast in one call and in a 10-call, and of
  // which beast of its kind a snack gives; checked against the game's odds by summing the posted rows the same way
  function call() {
    const whistle = currency(config.SummonCurrencyType);
    const result = odd => odd.tokens ? currencyAmount(token, odd.tokens) : `a ${gradeName(odd.grade)} beast`;
    const oddsTable = columnTable(facts.callOdds, [
      ["Result", result],
      ["Chance", "r", odd => [percent(odd.p), "r hi"]],
      ["Average calls", "r", odd => number(Math.round(100 / odd.p * 10) / 10)],
    ]);

    // a posted row: what is called with, what it gives, how many, the chance in one call, the chance in a 10-call
    const page = official("Whistle and Treat Rates");
    const oneCall = page.rows.filter(row => row[0] === "Whistle");
    const snackRows = page.rows.filter(row => row[0] !== "Whistle");
    const rowOf = (rows, beast) => rows.find(row => row[1] === beastName(beast));
    const called = all.map(beast => ({ beast, single: rowOf(oneCall, beast), snack: rowOf(snackRows, beast) }))
      .filter(({ single }) => single);
    const callTable = columnTable(called, [
      ["Beast", ({ beast }) => who(beast)],
      ["Grade", ({ beast }) => gradeName(beast.BeastGradeType)],
      ["1 call", "r", ({ single }) => [percent(parseFloat(single[3]), 4), "r hi"]],
      ["In a 10-call", "r", ({ single }) => single[4] ? percent(parseFloat(single[4]), 4) : "–"],
      ["Snack", ({ snack }) => snack ? escapeHtml(snack[0]) : "–"],
      ["Snack gives it", "r", ({ snack }) => snack ? percent(parseFloat(snack[3]), 2) : "–"],
    ]);
    const beastNamed = name => all.find(beast => beastName(beast) === name);
    const unknownBeasts = oneCall.filter(row => row[1] !== token.name && !beastNamed(row[1]))
      .map(row => `${escapeHtml(row[1])}: posted, not one of the game's beasts`);
    const gives = (row, odd) => odd.tokens ? row[1] === token.name && +row[2] === odd.tokens
      : beastNamed(row[1])?.BeastGradeType === odd.grade;
    const sumDifferences = facts.callOdds.flatMap(odd => {
      const rows = oneCall.filter(row => gives(row, odd)), postedTotal = sum(rows.map(row => parseFloat(row[3])));
      if (Math.abs(postedTotal - odd.p) <= POSTED_PRECISION * rows.length + 1e-9) return [];
      return [`${result(odd)}: the game ${percent(odd.p)}, posted ${percent(postedTotal, 3)} in all`];
    });

    const snacks = unique(shop.map(row => row.CurrencyType)).filter(type => type >= FIRST_SNACK && type <= LAST_SNACK);
    const duplicateTokens = unique(sortBy(all, "BeastGradeType").map(beast => beast.BeastGradeType)).map(gradeType => {
      const beast = all.find(candidate => candidate.BeastGradeType === gradeType);
      return `${gradeName(gradeType)}: ${currencyAmount(token, beast.DupTokenBounsNormal)} `
        + `(${number(beast.DupTokenBonusFull)} once it is, or its copies can make it, ${starName(topStar)})`;
    });
    return {
      whistle,
      summonName: text("BEAST_SUMMON"),
      callCost: currencyAmount(whistle, config.SummonCurrencyAmount),
      callTip: escapeHtml(firstLine("BEAST_SUMMON_PROB_TIP").replace(/^\s*-\s*/, "")),
      oddsTable,
      postedLine: posted(page, [...unknownBeasts, ...sumDifferences]),
      callTable,
      snackList: snacks.map(type => currencyAmount(currency(type))).join(", "),
      duplicateTokens: duplicateTokens.join("; "),
    };
  }

  function beastShop() {
    const product = row => {
      if (row.CurrencyType !== BEAST_STORE_TYPE) {
        return `${picture(artPath(shop, "CurrencyType", row.CurrencyType))}${number(row.CurrencyAmount)} `
          + escapeHtml(currency(row.CurrencyType).name);
      }
      const beast = beasts.find(candidate => candidate.Id === row.CurrencyIndex);
      return beast ? `${number(row.CurrencyAmount)} × ${who(beast)}` : "";
    };
    const limit = row => {
      if (row.PeriodLimitType === NO_LIMIT) return `no limit (up to ${number(row.MaxSetCount)} at a time)`;
      if (row.PeriodLimitType === ONCE) return "once";
      return `${number(row.BuyCount)} × ${SHOP_PERIODS[row.PeriodLimitType] ?? ""}`;
    };
    return {
      diamondName: escapeHtml(currency(DIAMOND).name),
      uniqueGrade: gradeName(UNIQUE),
      token,
      shopTable: columnTable(sortBy(shop, "Id"), [
        ["Product", product],
        ["Price", "r", row => row.Cost ? currencyAmount(currency(row.NeedCurrencyType), row.Cost) : "free"],
        ["Limit", limit],
      ]),
    };
  }

  // riding: the bonuses of every beast at the top
  function riding() {
    const total = type => sum(all.flatMap(rides).filter(ride => ride.type === type).map(ride => rideBonus(ride, top)));
    return {
      rideDescription: escapeHtml(oneLine("BEAST_HUNT_DESC")),
      ridesPerDay: facts.huntPerDay,
      rideTime: duration(config.HuntTime),
      startMspd: config.InitialHuntMoveAdd,
      totalRideAtk: plus(Math.floor(total(RIDE_ATK))),  // the bonus counts whole percent only
      totalRideMspd: plus(total(RIDE_MSPD) + config.InitialHuntMoveAdd),
      totalRideAffection: plus(total(RIDE_AFFECTION)),
    };
  }

  // the regions: the beasts each takes, its bonus beasts and its rewards
  function scouting() {
    const boxes = load("RandomRewardBoxBoxData");
    // what a region's bonus beasts are, by BeastScoutBonusTypes: a type, a kind, a colour or a grade
    const bonuses = {
      1: { name: type => text(`BEAST_TYPE_${type}`), has: (beast, type) => beast.BeastType.includes(type) },
      2: { name: kind => text(`BEAST_SUBTYPE_${kind}`), has: (beast, kind) => beast.BeastSubType === kind },
      3: { name: colour => text(`BEAST_COLORTYPE_${colour}`), has: (beast, colour) => beast.BeastColorType === colour },
      4: { name: gradeName, has: (beast, gradeType) => beast.BeastGradeType === gradeType },
    };
    const bonusNames = row => row.BeastScoutBonusTypes.map((type, index) =>
      bonuses[type].name(row.BonusBeastIndices[index])).join(", ");
    const isBonus = (row, beast) => row.BeastScoutBonusTypes.some((type, index) =>
      bonuses[type].has(beast, row.BonusBeastIndices[index]));
    // nearly every beast a region takes is a bonus beast: only the others are told apart, after them
    function sendable(row) {
      const taken = String(row.BeastIndices).split(",")
        .map(id => beasts.find(beast => beast.Id === +id)).filter(Boolean);
      const pictures = list => list.map(beast => beastPicture(beast)).join("");
      const others = taken.filter(beast => !isBonus(row, beast));
      return pictures(taken.filter(beast => isBonus(row, beast)))
        + (others.length ? ` ${noWrap(dim("no bonus:") + pictures(others))}` : "");
    }
    const reward = (type, index, amount) => type === BOX_REWARD
      ? `${picture(artPath(boxes, "Id", index))}${number(amount)} ${text(boxes.byId(index).Name)}`
      : currencyAmount(currency(type), amount);
    const scoutTable = columnTable(sortBy(load("BeastScoutData"), "Id"), [
      ["Region", "r", row => number(row.Id)],
      ["Beasts sent", "r", row => number(row.BeastCount)],
      ["Beasts that can go", sendable],
      [text("BEAST_SCOUT_BONUS"), bonusNames],
      ["Time", "r", row => duration(row.NeedSecond)],
      ["Rewards", row => row.CurrencyTypes.map((type, index) =>
        reward(type, row.CurrencyIndices[index], row.CurrencyAmounts[index])).join("<br>")],
    ]);
    // the game's own tip: its points about the daily and weekly limits (the same points in every language)
    const tipPoints = text("BEAST_SCOUT_TIP").split(/\n\s*\n/)
      .map(point => point.replace(/^\s*-\s*/, "").replace(/\s*\n\s*/g, " ").trim());
    return {
      scoutTip: SCOUT_TIP_POINTS.map(index => tipPoints[index]).join(" "),
      scoutStarBonus: config.ScoutAwakenValue,
      scoutBonusBeast: config.ScoutBonusBeastValue,
      scoutTable,
    };
  }

  const uniqueDraco = ofKind(DRACO).find(isUnique);
  return {
    infobox: infobox(text("BEAST"), beastPicture(uniqueDraco, true, "lg")),
    name: text("BEAST"),
    affection: text("BEAST_EXP"),
    minLevel: start.level.Level,
    maxLevel,
    zeroStar: starName(0),
    topStar: starName(topStar),
    ...whatBeastsGive(),
    ...levelsAndStars(),
    ...call(),
    ...beastShop(),
    ...riding(),
    ...scouting(),
  };
}
