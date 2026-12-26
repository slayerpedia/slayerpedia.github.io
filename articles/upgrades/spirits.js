// The Spirits article's values (spirits.md writes the words). `facts` holds the constants no table has
// (facts/spirits.json, the Fountain's under `fountain`). A spirit's bonuses in the tables are bases: what it gives
// grows with its level and rank.
const FIRST_MELON = 100, FIRST_KARMA = 200;  // SpiritBaseData.Id: the element spirits are below, karma's from 200 up
const PICTURED = 12;  // the spirit in the infobox
const ELEMENT_COUNT = 4;
// SpiritBaseData.Id of the spirits whose skills work only in some battles or on some enemies
const SKILL_SPIRITS = { sala: 1, ark: 2, herh: 3, loar: 4, mum: 5, zappy: 7, radon: 8, kart: 11, noah: 12 };
const LIGHT = 5, DARK = 6;  // the karma spirits' DmgType, besides the four elements
const EPIC = 3;  // the Grade of the spirits the summon gauge offers
const LEGENDARY = 4;  // the first grade with awakenings: below it a grade is one rank
const ABILITY_NAMES = { 1: "ATK", 2: "HP", 3: "Gold", 4: "EXP" };  // SpiritAbilityTypes
// what an awakening's SpiritAwakeningType asks of its material spirits
const AWAKENING_RULES = { 0: "the same spirit", 1: "the same element", 2: "one of each element", 3: "any spirit" };
const BASE_BONUS = 20;  // the base the level table's bonus columns are shown for
const OTHER_BASE = 22;  // a base to say how the bonus scales with it
const STOP_SECONDS = 0.3;  // how long a spirit skill that stops game time stops it (skills' timing.json)
const EXCHANGE = { pick: 2, random: 1 };  // the Melon exchange: materials for a chosen element, for a random one
const DIAMOND = 1, EMERALD = 7, CUBE = 6, MANA_CRYSTAL = 17, LIGHT_SHARD = 34, TICKET = 154;  // CurrencyTypes
const ORDINALS = ["1st", "2nd", "3rd", "4th"];  // a Companion Effect's place

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, indexes, padded, unique, sortBy, groupBy, runs, orBetter, sum, largest, picture,
    artPath, number, percent, duration, range, noWrap, dim, styled, table, columnTable, infobox, grade, element, load,
    currency, currencyAmount, framed, stars, materials, fill, box, official, posted, skills, bar,
    spiritLink } = helpers;
  const spirits = load("SpiritBaseData"), awakenings = load("SpiritAwakeningData");
  const diamond = currency(DIAMOND), emerald = currency(EMERALD);

  // the element spirits, the Melons and the karma spirits; shown: those with bonuses, by element
  const sorted = sortBy(spirits, "Id");
  const normal = sorted.filter(spirit => spirit.Id < FIRST_MELON);
  const melons = sorted.filter(spirit => spirit.Id >= FIRST_MELON && spirit.Id < FIRST_KARMA);
  const karma = sorted.filter(spirit => spirit.Id >= FIRST_KARMA);
  const shown = [...sortBy(normal, "DmgType"), ...karma];
  const spiritPicture = (spirit, cls = "ic") =>
    picture(artPath(spirits, "Id", spirit.Id), cls, gameText(spirit.Name));

  // the ranks, in order: a grade and its awakenings
  const byRank = rows => sortBy(sortBy(rows, "AwakenCount"), "Grade");
  const ranks = byRank(load("SpiritLevelLimitData"));
  const lastGrade = ranks.at(-1).Grade;

  const topLook = facts.grades - 1;
  const [idle] = facts.motions;
  const animation = (spirit, gradeIndex, motion, cls = "sm") => {
    const name = `Spirit_${padded(spirit.SpeciesIndex, 3)}_${gradeIndex}`;
    const title = `${gameText(spirit.Name)}, ${gameText(`MAIN_GRADE_${gradeIndex}`)}, ${motion.name.toLowerCase()}`;
    return picture(`_anims/contents/Spirit/Motion/${name}/${name}${motion.file}.webp`, cls, title);
  };

  // one row per spirit: its four bonuses, then its skill
  function whatSpiritsGive() {
    const { hasSpiritTiming, spiritTable: timingTableOf } = skills();
    const elementName = ({ DmgType }) => {
      if (DmgType === LIGHT) return styled("light", text("DMGTYPE_LIGHT"));
      if (DmgType === DARK) return styled("dark", text("DMGTYPE_DARK"));
      return element(DmgType);
    };
    const ability = index => spirit =>
      `${ABILITY_NAMES[spirit.SpiritAbilityTypes[index]]} <b>${spirit.AbilityValues[index]}</b>`;
    const skill = spirit => {
      const lines = [`<b>${text(spirit.SkillName)}</b>`, fill(gameText(spirit.SkillDes), [spirit.SkillValues])];
      // a karma spirit's value is per 1 % HP or per stack: its full bonus follows
      const scale = facts.karmaScale[spirit.Id];
      if (scale) {
        const fullBonus = spirit.SkillValues.map(value => +(value * scale.times).toFixed(2)).join(" / ");
        lines.push(`The full bonus ${escapeHtml(scale.at)}: +${styled("val", `[${fullBonus}]`)}%`);
      }
      if (hasSpiritTiming(spirit)) lines.push(`<a href="#stops">its timing</a>`);
      return lines.join("<br>");
    };
    const from = gradeIndex => dim(`(${text(`MAIN_GRADE_${gradeIndex}`)}+)`);
    const spiritTable = columnTable(shown, [
      ["Spirit", spirit => `${spiritPicture(spirit)}<b>${text(spirit.Name)}</b>`],
      ["Element", elementName],
      ["1st bonus", ability(0)],
      [`2nd ${from(1)}`, ability(1)],
      [`3rd ${from(2)}`, ability(2)],
      [`4th ${from(3)}`, ability(3)],
      [`Skill ${from(facts.skillFrom)}`, skill],
    ]);
    const timed = shown.filter(hasSpiritTiming);
    return {
      abilityCount: normal[0].SpiritAbilityTypes.length,
      secondFrom: grade(1),
      thirdFrom: grade(2),
      fourthFrom: grade(3),
      skillFrom: grade(facts.skillFrom),
      skillLevels: timed[0].SkillValues.length,
      partner: normal[0].PartnerEffect,
      spiritTable,
      timedCount: timed.length,
      stopTime: duration(STOP_SECONDS),
      timingTable: timingTableOf(timed),
      timeFreezeName: text("SPIRIT_SKILL_NAME_002"),
      ...Object.fromEntries(Object.entries(SKILL_SPIRITS).map(([key, id]) => [`${key}Name`, spiritLink(id)])),
      limitBox: box("warn", "Not in every mode", `<p>${text("INFO_LIMIT_SPIRIT_SKILL")}</p>`),
    };
  }

  // the chances of a summon and its price
  function summoning() {
    const rates = sortBy(load("SpiritGachaProbData"), "Grade");
    const chances = rates.map(row => row.Prob);
    const largestChance = largest(chances), betterChances = orBetter(chances);
    const rateTable = columnTable(rates, [
      ["Grade", row => `<b>${grade(row.Grade)}</b>`],
      ["Chance", "r", row => [percent(row.Prob), "r hi"]],
      ["", row => bar(row.Prob, largestChance)],
      ["This or better", "r", (_, index) => percent(betterChances[index])],
      ["Summons for one, on average", "r", (_, index) => number(Math.round(100 / betterChances[index] * 10) / 10)],
    ]);
    const ticket = currency(TICKET), { one, eleven, elevenTickets, gauge } = facts.summon;
    const summonCostTable = table(["You hold", "1 summon", "11 summons"], [
      ["no tickets", currencyAmount(diamond, one), currencyAmount(diamond, eleven)],
      [`1 – ${elevenTickets - 1} tickets`, currencyAmount(ticket, 1), currencyAmount(diamond, eleven)],
      [`${elevenTickets}+ tickets`, currencyAmount(ticket, 1), currencyAmount(ticket, elevenTickets)],
    ]);
    return { ticket, diamond, rateTable, summonCostTable, gauge, epic: grade(EPIC) };
  }

  // the publisher's posted rates for the Random Spirit Scrolls: per scroll, the spirits it gives and each one's chance,
  // against an even split of the element spirits
  function randomScrolls() {
    const page = official("Random Ticket Summon Rates");
    const scrolls = groupBy(page.rows.filter(([scroll]) => scroll.startsWith("Random Spirit Scroll")), row => row[0]);
    const evenChance = 100 / normal.length;
    const names = normal.map(spirit => gameText(spirit.Name));
    const differences = scrolls.flatMap(([scroll, rows]) => {
      const postedNames = rows.map(([, name]) => name);
      const line = (name, words) => `${escapeHtml(scroll)}: ${escapeHtml(name)} ${words}`;
      return [
        ...postedNames.filter(name => !names.includes(name))
          .map(name => line(name, "is not one of the game's spirits")),
        ...names.filter(name => !postedNames.includes(name)).map(name => line(name, "is not posted")),
        ...rows.filter(row => !page.same(row[2], evenChance))
          .map(([, name, chance]) => line(name, `posted ${escapeHtml(chance)}`)),
      ];
    });
    const scrollNames = scrolls.map(([scroll]) => scroll);  // "Random Spirit Scroll [Epic]"
    return {
      scrollName: escapeHtml(scrollNames[0].replace(/\s*\[[^\]]*\]$/, "")),
      scrollGrades: scrollNames.map(name => escapeHtml(name.match(/\[([^\]]*)\]/)?.[1] ?? name)).join(", "),
      scrollChance: percent(evenChance),
      scrollSpirits: normal.map(spirit => `${spiritPicture(spirit)}${text(spirit.Name)}`).join(", "),
      scrollPosted: posted(page, differences, "The scrolls' chances"),
    };
  }

  // one row per rank: its level cap, a base-20 bonus at that cap, and the price of every level up to it
  function levels() {
    const upgrades = load("SpiritUpgradeData");
    // a rank's place in a level's factors: one for each grade, and from Legendary on one for each awakening
    const factorIndex = ({ Grade, AwakenCount }) =>
      Grade < LEGENDARY ? Grade : LEGENDARY + (Grade - LEGENDARY) * facts.awakenings + AwakenCount;
    const rankName = rank => rank.Grade < LEGENDARY || rank.Grade === lastGrade ? grade(rank.Grade)
      : `${grade(rank.Grade)} ${dim(`+${rank.AwakenCount}`)}`;
    // the factor times the base, cut to a whole number, times the scale; empty for a cap the table has no level for
    const bonusAtCap = (rank, column) => {
      const upgrade = upgrades.find(row => row.Level === rank.LevelLimit);
      return upgrade ? percent(Math.trunc(upgrade[column][factorIndex(rank)] * BASE_BONUS) * facts.scale, 2) : "";
    };
    const costToCap = (rank, column) =>
      number(sum(upgrades.filter(row => row.Level < rank.LevelLimit).map(row => row[column])));
    return {
      cube: currency(CUBE),
      mana: currency(MANA_CRYSTAL),
      base: BASE_BONUS,
      otherBase: OTHER_BASE,
      otherMore: percent((OTHER_BASE / BASE_BONUS - 1) * 100, 0),
      rankTable: columnTable(ranks, [
        ["Rank", rankName],
        ["Level cap", "r", rank => number(rank.LevelLimit)],
        ["ATK / HP", "r", rank => [bonusAtCap(rank, "AttackHpFactors"), "r hi"]],
        ["Gold / EXP", "r", rank => bonusAtCap(rank, "GoldExpFactors")],
        ["Cubes from level 0", "r", rank => costToCap(rank, "UpgradeCube")],
        ["Crystals from level 0", "r", rank => costToCap(rank, "ManaCrystal")],
      ]),
    };
  }

  // what each awakening and skill level asks for, as the game shows it: the material spirits in their grade's frames
  // (one set that fits), the rule, and any Light Shards
  function awakening() {
    const karmaAwakenings = load("SpiritKarmaAwakeningData");
    const karmaSkillAwakenings = load("SpiritKarmaSkillAwakeningData");
    const shard = currency(LIGHT_SHARD);
    const need = (rows, row) => {
      const count = row.LightShardNeedCount;
      const shards = count ? ` ${noWrap(`+ ${currencyAmount(shard, count)}`)}` : "";
      return `${noWrap(materials(rows, row, 30))} ${dim(AWAKENING_RULES[row.SpiritAwakeningType])}${shards}`;
    };
    // a grade's example spirits (the table's own, the first of each kind), framed
    const examples = (rows, kind, gradeIndex) => (rows.art.spirit.examples[kind][gradeIndex] ?? [])
      .map(example => framed(rows, example, 30)).join("");

    const steps = indexes(facts.awakenings);
    const stepLabel = step => noWrap(`${step + 1} ${stars(awakenings, step + 1)}`)
      + (step === steps.at(-1) ? `<br>${dim("raises the grade")}` : "");
    const grades = unique(sortBy(awakenings, "Grade").map(row => row.Grade)).filter(each => each < lastGrade);
    const needAt = (gradeIndex, step) => {
      const row = awakenings.find(candidate => candidate.Grade === gradeIndex && candidate.AwakenCount === step);
      return row ? need(awakenings, row) : "";
    };
    const awakenTable = columnTable(steps, [
      ["Awakening", stepLabel],
      ...grades.map(gradeIndex => [`${examples(awakenings, "ordinary", gradeIndex)} ${grade(gradeIndex)}`,
        step => needAt(gradeIndex, step)]),
    ]);

    // the karma spirits awaken through every grade by their own table
    const karmaGrowTable = columnTable(byRank(karmaAwakenings), [
      ["From", row => noWrap(`${examples(karmaAwakenings, "karma", row.Grade)} ${grade(row.Grade)} `
        + stars(karmaAwakenings, row.AwakenCount))],
      ["Needs", row => need(karmaAwakenings, row)],
    ]);

    // a skill level of a normal spirit takes some Legendary spirits (shown by the first example), one of a karma spirit
    // what its own table asks
    const [legendaryExample] = awakenings.art.spirit.examples.ordinary[facts.skillFrom];
    const normalNeed = ([count, kind]) => {
      const rule = kind === "same" ? AWAKENING_RULES[0] : AWAKENING_RULES[1];
      return `${noWrap(framed(awakenings, legendaryExample, 30).repeat(count))} ${dim(rule)}`;
    };
    const karmaNeed = (_, index) => {
      const row = karmaSkillAwakenings.find(candidate => candidate.SkillLevel === index);
      return row ? need(karmaSkillAwakenings, row) : "";
    };
    const skillUpTable = columnTable(facts.skillUp, [
      ["Step", (_, index) => `Lv ${index + 1} → ${index + 2}`],
      ["Normal spirits", normalNeed],
      ["Karma spirits", karmaNeed],
    ]);
    return { awakenTable, karmaGrowTable, skillUpTable };
  }

  // the equip slots, and the storage's expansions: those in a row at one price are one row
  function slotsAndStorage() {
    const slotTable = columnTable(sortBy(load("SpiritEquipSlotUnlockData"), "Id"), [
      ["Equip slot", row => `Slot ${row.Id + 1}${row.Id === 0 ? ` ${dim("(partner)")}` : ""}`],
      ["Price", row => row.Price ? currencyAmount(emerald, row.Price) : "free"],
      ["Opens at", "r", row => row.Stage ? `stage ${number(row.Stage)}` : "from the start"],
    ]);
    const sizes = sortBy(load("SpiritInventoryData"), "Level");
    const expansions = sizes.slice(0, -1).map((row, index) =>
      ({ from: row.InventoryCount, to: sizes[index + 1].InventoryCount, price: row.Price }));
    const totalPrice = rows => sum(rows.map(row => row.price));
    const storageTable = columnTable(runs(expansions, "price"), [
      ["Space", run => `${number(run[0].from)} → ${number(run.at(-1).to)}`],
      ["Expansions", "r", run => number(run.length)],
      ["Each", "r", run => currencyAmount(diamond, run[0].price)],
      ["Total", "r", run => number(totalPrice(run))],
    ]);
    return {
      slotTable,
      storageStart: expansions[0].from,
      storageEnd: expansions.at(-1).to,
      storageStep: expansions[0].to - expansions[0].from,
      storageTotal: currencyAmount(diamond, totalPrice(expansions)),
      storageTable,
    };
  }

  // the Fountain of Circulation's level sync: the lowest slot's stage opens the Fountain's button
  function levelSync() {
    const { pics, higher } = facts.fountain;
    const syncSlots = sortBy(load("SpiritLevelSyncSlotUnlockData"), "Id");
    return {
      fountainIcon: picture(pics.fountain, "ic"),
      fountainName: text("SPIRIT_SYNC_KEY_001"),
      fountainStage: Math.min(...syncSlots.map(row => row.Stage)),
      syncSlotCount: syncSlots.length,
      fountainCrystals: pics.crystals.map(path => picture(path, "ic")).join(""),
      higher,
      emerald,
      syncSlotTable: columnTable(syncSlots, [
        ["Slot", "r", row => number(row.Id)],
        ["Opens", row => fill(gameText("SPIRIT_SYNC_KEY_009"), [row.Stage])],
        ["Or now for", "r", row => row.Price ? currencyAmount(emerald, row.Price) : "free"],
      ]),
    };
  }

  // the Fountain's awakening: its stages of crystals, and what each stage gives
  function fountainAwakening() {
    const { forest, stageLevels, pickLines, lines, mythic } = facts.fountain;
    const [config] = load("FountainAwakenConfigData");
    const stages = sortBy(load("FountainAwakenBaseData"), "Step"), lastStage = stages.at(-1);
    const crystalCount = config.UpgradeStepNeedClearCount, step = config.CompanionEffectValue;
    // the Forest difficulty a stage's crystal needs cleared
    const difficulty = (stage, crystal) => forest.perStage * (stage - 1) + forest.perCrystal * crystal;
    // a line's bonus at the end of a stage: each of a stage's levels adds the stage's number × the step
    const lineBonus = stage => step * (stageLevels * stage / 2) * (1 + stage);
    const offers = row => [row.Choice1Point, row.Choice2Point, row.Choice3Point].map((points, index) =>
      `<b>${number(points)}</b>${dim(`×${pickLines[index]}`)}`).join(" · ");
    const stageTable = columnTable(stages, [
      ["Stage", "r", row => number(row.Step)],
      ["Forest difficulty", "r", row => range(difficulty(row.Step, 1), difficulty(row.Step, crystalCount))],
      ["Points a level", "r", row => number(row.GaugeNeedPoint)],
      ["Offers: points × lines", "r", offers],
      ["Each level", "r", row => `+${number(step * row.Step)} %`],
      ["Line at stage end", "r", row => [`+${number(lineBonus(row.Step))} %`, "r hi"]],
      ["Spirit max level", "r", row => [`+${number(row.SpiritLevelExpand)}`, "r hi"]],
      ["Reward", "r", row => currencyAmount(currency(row.RewardCurrencyType), row.RewardValue)],
    ]);
    const spread = Math.max(config.Choice1RandomFactor, config.Choice2RandomFactor, config.Choice3RandomFactor);
    return {
      mythicOwned: mythic,
      stageCount: stages.length,
      crystalCount,
      perCrystal: forest.perCrystal,
      perStage: forest.perStage,
      lastDifficulty: difficulty(lastStage.Step, crystalCount),
      lineCount: lines,
      firstOrdinal: ORDINALS[0],
      lastOrdinal: ORDINALS[lines - 1],
      pickLines: pickLines.join(", "),
      spread: number(spread * 100),
      lineLevels: config.MaxLevel,
      stageTable,
      totalBonus: number(lineBonus(lastStage.Step)),
      totalLevels: number(lastStage.SpiritLevelExpand),
      skipStage: config.SkipNeedStep,
      resetCost: currencyAmount(currency(config.ResetNeedCurrencyType), config.ResetNeedValue),
    };
  }

  // each spirit's look at each grade, and one spirit's moves
  function looks() {
    const [example] = karma;
    return {
      gradeCount: facts.grades,
      lookTable: columnTable(shown, [
        ["Spirit", spirit => `<b>${text(spirit.Name)}</b>`],
        ...indexes(facts.grades).map(gradeIndex => [grade(gradeIndex), "c",
          spirit => animation(spirit, gradeIndex, idle)]),
      ]),
      showName: text(example.Name),
      topGrade: grade(topLook),
      motionTable: columnTable(facts.motions, [
        ["Move", motion => `<b>${escapeHtml(motion.name)}</b>`],
        ["", motion => animation(example, topLook, motion, "md")],
        ["Frames", "r", motion => motion.frames],
        ["Length", "r", motion => duration(motion.seconds)],
        ["", motion => motion.loops ? "loops" : "plays once"],
      ]),
      attackFrom: grade(facts.attackFrom),
    };
  }

  // a Melon, with its skill's name
  const melonCard = melon =>
    `<div class="card">${spiritPicture(melon, "md")}<div class="name">${text(melon.SkillName)}</div></div>`;

  return {
    infobox: infobox("Spirits", animation(spirits.byId(PICTURED), topLook, idle, "lg")),
    spiritCount: normal.length,
    perElement: normal.length / ELEMENT_COUNT,
    elementCount: ELEMENT_COUNT,
    karmaNames: karma.map(spirit => spiritLink(spirit.Id)).join(" and "),
    rankCount: ranks.length,
    awakenings: facts.awakenings,
    common: grade(0),
    great: grade(1),
    rare: grade(2),
    epic: grade(3),
    legendary: grade(LEGENDARY),
    mythic: grade(5),
    immortal: grade(6),
    ancient: grade(lastGrade),

    ...whatSpiritsGive(),
    ...summoning(),
    ...randomScrolls(),
    ...levels(),
    evolveCopies: facts.evolveCopies,
    ownedToAwaken: facts.ownedToAwaken,
    ...awakening(),
    ...slotsAndStorage(),
    forestName: text("GAME_MODE_TITLE_FOREST"),
    exchangePick: EXCHANGE.pick,
    exchangeRandom: EXCHANGE.random,
    melonCards: `<div class="cards">${melons.map(melonCard).join("")}</div>`,
    ...levelSync(),
    ...fountainAwakening(),
    ...looks(),
  };
}
