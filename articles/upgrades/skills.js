// The Skills article's values (skills.md writes the words): the Slayer's own skills as a system. `facts` holds the
// constants no table has (facts/skills.json): the prices, odds, slot levels and the icon files. Each skill's own
// numbers (timing, hits, range) are the Skills group's: every skill here links into its row there.
const DIAMONDS = 1, EMERALDS = 7;  // CurrencyTypes
const NEW_SKILL_ROW = 7;  // the skill whose icon the infobox shows
const EVENT_OPEN_TYPE = 3;  // SkillBaseData.skillOpenType of a skill only an event gives
const ATTACK_LEVEL_TYPE = 0;  // SkillBaseData.MaxLevelType of an attack skill
const IMMORTAL_GRADE = 6, MYTHIC_GRADE = 5, LEGENDARY_GRADE = 4;
const ELEMENT_ORDER = [1, 2, 3, 4, 0];  // DmgType: Fire, Water, Wind, Earth, 0: Immortal
const TREE_COLUMNS = ["Fire", "Water", "Wind", "Earth"];  // SkillTreeBaseData: the skill of each element a level gives
const SKILL_COPY = 1;  // SkillMakingDataBaseData.material of a skill's copies; the others are keys of facts.making
const ITEM_FROM = 100;  // a reward type from here up is an item named by its index, not a currency
const PRESET_CONTENT = 107;  // ContentsOpenConditionData Content of the extra presets
const MODE_SETTINGS_CONTENT = 203;  // … of a game mode keeping its own battle settings
const MILESTONE_LEVELS = [2, 5, 10, 15, 30, 50, 100, 150, 200];  // the levels the levelling table shows, and the max
const PROFICIENCY_LEVELS = [1, 5, 10, 20, 50, 100, 200, 300];  // the proficiencies the bonus series shows
const POSTED_RATES_PAGE = "Skill Card and Relic Rates";  // the publisher's posted skill summon chances
const TILE_WIDTH = 86;  // px of an event skill's tile

export default function (helpers, facts) {
  const { text, sortBy, unique, sum, gameText, escapeHtml, number, percent, noWrap, dash, table, columnTable, gallery,
    infobox, picture, load, currency, currencyAmount, currencyIcon, reward, element, grade, official, posted, opens,
    link, gradeColoured, skillIconPath } = helpers;
  const { skillLink, skillIcon, skillName } = helpers.skills();
  const skills = load("SkillBaseData");
  const diamonds = currency(DIAMONDS), emerald = currency(EMERALDS), ticket = currency(facts.summon.ticket);
  const nameOf = skill => gameText(skill.SkillName);
  const boldName = skill => noWrap(`<b>${skillName(skill)}</b>`);

  const inOrder = sortBy(sortBy(skills, "Id"), "Grade");
  const isEvent = skill => skill.skillOpenType === EVENT_OPEN_TYPE;
  const eventSkills = inOrder.filter(isEvent), normalSkills = inOrder.filter(skill => !isEvent(skill));
  const immortalSkills = normalSkills.filter(skill => skill.Grade === IMMORTAL_GRADE);
  const grades = unique(normalSkills.map(skill => skill.Grade));

  // the summon's pool: the non-event skills of grades with a summon chance (the posted rates list the same ones)
  const poolOf = value => facts.gradeProb[value] === undefined ? []
    : normalSkills.filter(skill => skill.Grade === value);
  const chanceEach = value => poolOf(value).length ? facts.gradeProb[value] / poolOf(value).length : 0;

  // summoning: its modes, and the posted chances that are not the game's
  function summoning() {
    const modes = facts.summon.modes.map(([count, diamondCost, ticketCost]) => {
      const price = `${currencyAmount(diamonds, diamondCost)} or ${number(ticketCost)} ${currencyAmount(ticket)}`;
      return `${number(count)} skill${count === 1 ? "" : "s"} for ${price}`;
    });
    const postedPage = official(POSTED_RATES_PAGE);
    const differences = [];
    const differs = (label, chance, ours, decimals) =>
      differences.push(`${label}: posted ${escapeHtml(chance)}, the game ${percent(ours, decimals)}`);
    for (const [title, gradeText, nameText, chance, combined] of postedPage.rows) {
      if (/Rarity/.test(title)) {
        const value = grades.find(candidate => gameText(`MAIN_GRADE_${candidate}`) === gradeText);
        const ours = facts.gradeProb[value] ?? 0;
        if (value === undefined || !postedPage.same(chance, ours)) differs(escapeHtml(gradeText), chance, ours, 2);
      } else if (/Individual Skill/.test(title)) {
        const label = escapeHtml(nameText);
        const skill = normalSkills.find(candidate => nameOf(candidate) === nameText);
        if (!skill) {
          differences.push(`${label}: posted, not a skill in the game`);
          continue;
        }
        const each = chanceEach(skill.Grade), fromCombining = 100 / poolOf(skill.Grade).length;
        if (!postedPage.same(chance, each)) differs(label, chance, each, 5);
        if (combined && !postedPage.same(combined, fromCombining)) {
          differs(`${label} from combining`, combined, fromCombining, 5);
        }
      }
    }
    return {
      summonLevel: facts.summon.level,
      summonModes: modes.join("; "),
      diamondName: escapeHtml(diamonds.name),
      adsPerDay: facts.summon.adsPerDay,
      fusionLevel: facts.fusion.level,
      fusionCount: facts.fusion.count,
      postedLine: posted(postedPage, differences, "The summon and combining chances"),
    };
  }

  // levelling: the copies and the Emeralds from level 1 to a shown level n (the level-ups 0 … n − 2), and what every
  // Skill Proficiency adds to each element's damage: a bonus that grows by band of levels
  function levelling() {
    const levels = sortBy(load("SkillLevelBaseData"), "Level");
    const levelUps = level => levels.slice(0, Math.max(0, level - 1));
    const copiesTo = (level, value) => sum(levelUps(level).map(row => row.NeedCardCountByGrade[value]));
    const emeraldsTo = (level, value) =>
      sum(levelUps(level).map(row => row.PriceFactor)) * facts.levelUpPrice[value];
    const isAttack = skill => skill.MaxLevelType === ATTACK_LEVEL_TYPE;
    const highest = shownSkills => Math.max(...shownSkills.map(skill => skill.MaxLevel));
    const attackMaxLevel = highest(normalSkills.filter(isAttack));
    const supportMaxLevel = highest(normalSkills.filter(skill => !isAttack(skill) && skill.Grade < IMMORTAL_GRADE));
    const shownLevels = sortBy(unique([...MILESTONE_LEVELS, supportMaxLevel, attackMaxLevel]), level => level)
      .filter(level => level <= levels.length + 1);
    const levelGrades = grades.filter(value => value < levels[0].NeedCardCountByGrade.length);
    const levelTable = columnTable(shownLevels, [
      ["To", "r", level => `Lv. ${number(level)}`],
      ...levelGrades.map(value => [`${grade(value)} copies`, "r", level => number(copiesTo(level, value))]),
      ...levelGrades.map(value => [noWrap(`${grade(value)} ${currencyIcon(emerald)}`), "r",
        level => number(emeraldsTo(level, value))]),
    ]);

    const { per, base, every, mult } = facts.proficiency;
    const proficiencyBonus = level => Math.round(base ** Math.floor(level / every) * level * mult);
    return {
      attackMaxLevel,
      supportMaxLevel,
      emeraldName: escapeHtml(emerald.name),
      levelTable,
      proficiencyName: text("KEY_0280"),
      proficiencyText: escapeHtml(String(gameText("KEY_0334")).split("\n").slice(0, 2).join(" ")),
      proficiencyPer: per,
      proficiencySeries: PROFICIENCY_LEVELS.map(level => `${number(level)}: +${number(proficiencyBonus(level))} %`)
        .join(", "),
    };
  }

  // skill slots and presets
  function slotsAndPresets() {
    const { start, level: slotLevels, price: slotPrices } = facts.slots;
    const slotTable = table(["Slot", ...slotLevels.map((_, index) => [number(start + index + 1), "r"])], [
      ["Free at player level", ...slotLevels.map(level => number(level))],
      [`Or earlier for ${currencyIcon(emerald)}`, ...slotPrices.map(price => number(price))],
    ]);
    return {
      startSlots: start,
      slotTable,
      presetLevel: facts.presets.level,
      presetCount: facts.presets.count,
      presetExtra: facts.presets.extra,
      presetMoreLevel: opens(PRESET_CONTENT).value,
      modeSettingsStage: opens(MODE_SETTINGS_CONTENT).value,
    };
  }

  // the event skills: each one's icon and name, linked to its row, a row per element
  function eventSkillList() {
    const tile = skill => {
      const name = gradeColoured(skill.Grade, escapeHtml(nameOf(skill)));
      return `${skillIcon(skill, "sm")}<br>${link(skillLink(skill), name)}`;
    };
    const eventOf = type => eventSkills.filter(skill => skill.dmgType === type);
    return { eventTable: columnTable(ELEMENT_ORDER.filter(type => eventOf(type).length), [
      ["Element", type => element(type, dash)],
      ["Skills", type => gallery(eventOf(type).map(tile), TILE_WIDTH)],
    ]) };
  }

  // every skill, with its chance in a summon, the player level that gives it free (the Skill Tree) and what learning
  // it takes
  function skillList() {
    const treeRows = load("SkillTreeBaseData"), makingRows = load("SkillMakingDataBaseData");
    const treeLevels = treeRows.map(row => row.Level);
    const treeLevelOf = new Map(treeRows.flatMap(row =>
      TREE_COLUMNS.filter(column => row[column]).map(column => [row[column], row.Level])));

    const material = (skill, type, amount, target) => {
      if (type === SKILL_COPY) {
        return target === skill.Id ? `${number(amount)} copy`
          : `${number(amount)} × ${boldName(skills.byId(target))}`;
      }
      const rewardType = facts.making[type];
      if (!rewardType) throw new Error(`skill ${skill.Id}: material type ${type} is not a known reward type`);
      return reward(rewardType, rewardType >= ITEM_FROM ? target : 0, amount);
    };
    const materials = skill => {
      const making = makingRows.find(row => row.Id === skill.Id);
      if (!making) return dash;
      return making.material.map((type, index) => {
        const amount = making.value[index];
        return type && amount ? material(skill, type, amount, making.materialIndex[index]) : "";
      }).filter(Boolean).join("<br>");
    };

    const listed = ELEMENT_ORDER.flatMap(type =>
      sortBy(normalSkills.filter(skill => skill.dmgType === type), "skillType"));
    const skillTable = columnTable(listed, [
      ["Skill", boldName],
      ["Grade", skill => grade(skill.Grade)],
      ["Element", skill => element(skill.dmgType, dash)],
      ["Kind", skill => text(`SKILL_TYPE_00${skill.skillType + 1}`)],
      ["Max Lv.", "r", skill => number(skill.MaxLevel)],
      ["Summon", "r", skill => chanceEach(skill.Grade) ? percent(chanceEach(skill.Grade), 3) : dash],
      ["Skill Tree", "r", skill => treeLevelOf.has(skill.Id) ? number(treeLevelOf.get(skill.Id)) : dash],
      ["Learn with", materials],
    ]);
    return {
      treeCount: unique(treeLevels).length,
      treeFirst: Math.min(...treeLevels),
      treeLast: Math.max(...treeLevels),
      skillTable,
    };
  }

  // the grades: how many skills, their chances in a summon and from combining, and the Emeralds a level costs
  function gradeList() {
    const orDash = (value, format) => value === undefined ? dash : format(value);
    const combining = value => {
      const nextCount = poolOf(value + 1).length;
      return nextCount && facts.gradeProb[value] !== undefined ? percent(100 / nextCount, 2) : dash;
    };
    return { gradeTable: columnTable(grades, [
      ["Grade", value => grade(value)],
      ["Skills", "r", value => number(normalSkills.filter(skill => skill.Grade === value).length)],
      ["Summon", "r", value => orDash(facts.gradeProb[value], chance => percent(chance))],
      ["Each skill", "r", value => chanceEach(value) ? percent(chanceEach(value), 3) : dash],
      ["Combining gives each", "r", combining],
      [`${currencyIcon(emerald)}per level`, "r", value => orDash(facts.levelUpPrice[value], price => number(price))],
    ]) };
  }

  const infoSkill = skills.byId(NEW_SKILL_ROW);
  return {
    infobox: infobox(text("GOODS_NAME_SKILL"), picture(skillIconPath(infoSkill), "lg", nameOf(infoSkill))),
    name: `${text("GOODS_NAME_SKILL")}s`,
    skillCount: normalSkills.filter(skill => skill.Grade < IMMORTAL_GRADE).length,
    elementCount: ELEMENT_ORDER.length - 1,
    gradeCount: grades.filter(value => value < IMMORTAL_GRADE).length,
    immortalCount: immortalSkills.length,
    immortalGrade: grade(IMMORTAL_GRADE),
    mythicGrade: grade(MYTHIC_GRADE),
    legendaryGrade: grade(LEGENDARY_GRADE),
    immortalSkills: immortalSkills.map(boldName).join(" and "),
    immortalMaxLevel: Math.max(...immortalSkills.map(skill => skill.MaxLevel)),
    emerald,
    awakening: text("KEY_0772"),
    ...summoning(),
    ...levelling(),
    ...slotsAndPresets(),
    ...eventSkillList(),
    ...skillList(),
    ...gradeList(),
  };
}
