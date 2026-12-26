// The Elemental Damage values (elemental-damage.md writes the words): the element wheel, the skill hit's formula and
// the sources of each of its sums. `facts` holds the constants no table has (facts/elemental-damage.json).
const FIRE = 1, WATER = 2, WIND = 3, EARTH = 4;
const ELEMENT_TYPES = [FIRE, WATER, WIND, EARTH];
const SHRINE_AMPLIFY_FIRST = 4;  // WishOptionType of Fire's Amplify option; the next three are the other elements'
const SHRINE_SKILL_DAMAGE = 9;  // WishOptionType of the skill damage option
const SKILL_WISDOM_PASSIVE = "3_2";  // FriendPassiveData Id of Wisdom of War, Luna's passive
const COMPANION_ELEMENT_SLOT = 5;  // FriendPassiveData SlotIndex of the passives that give one element's damage
const REFINEMENT_DAMAGE = 3;  // SkillGrindingOptionsData OptionType of the skill's damage
const REFINEMENT_BEATEN = 5;  // SkillGrindingOptionsData OptionType of damage against the beaten element
const REFINEMENT_DIVISOR = 10;  // a refinement option's values are tenths of a percent
const BLIZZARD = 18;  // the skill whose awakening adds damage against the beaten element
const PROFICIENCY_POINTS = 100;  // the Skill Proficiency the table's value is read at
// the skills that raise an element's damage while active: [skill id, element (null: all four), how its bonus reads]
const BUFF_SKILLS = [
  [1007, FIRE, "while it lasts"],
  [1002, FIRE, "per stack"],
  [1003, WIND, "per stack"],
  [1020, null, "for each skill on cooldown"],
];
// the Black Orb piece of each element, in the order the table names them
const ORB_PIECES = [[FIRE, "Ring"], [WATER, "Pendant"], [WIND, "Bracelet"], [EARTH, "Earring"]];

export default function (helpers, facts) {
  const { text, number, sum, largest, table, columnTable, load, element, good, bad, formula, link, picturedName,
    skillName } = helpers;
  const { relicMax, shrineTotal } = helpers.stats();
  const { beats, strong, weak } = facts;
  const companionPassives = load("FriendPassiveData");
  const wisdom = companionPassives.byId(SKILL_WISDOM_PASSIVE), wisdomName = text(wisdom.PassiveName);
  const altarName = text("DEMON_ALTAR");
  const perElement = cell => ELEMENT_TYPES.map(cell).join(", ");

  // the wheel: each attacker's factor against each enemy element
  function wheel() {
    const factorCell = (attacker, enemy) => {
      if (beats[attacker] === enemy) return good(`<b>×${number(strong)}</b>`);
      if (beats[enemy] === attacker) return bad(`<b>×${number(weak)}</b>`);
      return "×1";
    };
    const cycle = [FIRE];
    while (cycle.length <= ELEMENT_TYPES.length) cycle.push(beats[cycle.at(-1)]);
    return {
      cycle: cycle.map(type => element(type)).join(" → "),
      wheelTable: columnTable(ELEMENT_TYPES, [
        ["Attacker ↓ / enemy →", attacker => element(attacker)],
        ...ELEMENT_TYPES.map(enemy => [element(enemy), "c", attacker => factorCell(attacker, enemy)]),
      ]),
    };
  }

  // element damage: the relics, companions, Skill Proficiency, the Black Orb and Familiar Proficiency
  function elementSources() {
    const relics = load("ArtifactBaseData"), elementRelics = relics.filter(row => facts.relicElement[row.Id]);
    const relicLine = elementRelics
      .map(row => `${picturedName(relics, row)} (${element(facts.relicElement[row.Id])})`).join(", ");
    const passives = companionPassives.filter(row => row.SlotIndex === COMPANION_ELEMENT_SLOT);
    const { base, every, per } = facts.proficiency;
    const proficiency = Math.round(base ** Math.floor(PROFICIENCY_POINTS / every) * per * PROFICIENCY_POINTS);
    const orbPieces = ORB_PIECES.map(([type, piece]) => `${piece} ${element(type)}`).join(", ");
    return table(["Source", "How", "Values"], [
      [link("relics", "Relics"), `${relicLine}: the rate of the level's band of ten levels × the level`,
        `up to +${number(largest(elementRelics.map(relicMax)))} % each`],
      [link("companions", "Companions"),
        "each companion adds damage of its own element: its total level × its Advancement's factor "
          + "(Advancements are won in VS fights)",
        `factor up to ${number(largest(load("FriendGradeFactorData").map(row => row.Factor)))}`],
      [link("companions", "Companion passives"),
        `${passives.map(row => text(row.PassiveName)).join(", ")}: one element each`,
        `up to +${number(largest(load("FriendPassiveDmgData").map(row => row.Value)))} % at level `
          + `${number(largest(passives.map(row => row.MaxLevel)))}`],
      [link("skills", "Skill Proficiency"),
        `"${text("SKILL_ALL_TYPE_DAMAGE")}": all four elements, ${number(per)} % per point, grown `
          + `×${number(base)} every ${number(every)} points`,
        `+${number(proficiency)} % at ${PROFICIENCY_POINTS}`],
      [link("black-orb", "Black Orb"),
        `each piece's main value adds to its element (${orbPieces}), raised by its awakening`,
        `awakening +${number(largest(load("BlackOrbAwakenData").map(row => row.DamageAdd)))} %`],
      [link("familiars", "Familiar Proficiency"),
        "the Attribute familiars' proficiency, its levels' bonuses added up: all four elements",
        `up to +${number(sum(load("DemonMasteryData").map(row => row.AttributeDmgAdd)))} %`],
    ]);
  }

  // element bonuses: a second sum per element
  function bonusSources() {
    const lineValues = load("BlackOrbOptionData").flatMap(row => row.Value);
    const setBonus = largest(load("BlackOrbHaveValueData").map(row => row.Value));
    const shrineAmplify = perElement(type =>
      `${element(type)} +${number(shrineTotal(type + SHRINE_AMPLIFY_FIRST - 1))} %`);
    const constellations = load("StarConstellationData");
    const constellationsOf = type => constellations.filter(row => row.StarCompleteBuffTypes?.includes(type + 1));
    const constellationCounts = perElement(type => `${element(type)} ${number(constellationsOf(type).length)}`);
    return table(["Source", "How", "Values"], [
      [link("black-orb", "Black Orb options"),
        "each option line of an element, doubled on a piece of the same element; the set's Bonus Effect",
        `${number(Math.min(...lineValues))}–${number(largest(lineValues))} % per line; +${number(setBonus)} %`],
      [link("black-orb", "Black Orb Resonance"), "all four elements, added at each total level step",
        `up to +${number(sum(load("BlackOrbResonateData").map(row => row.AllDamageAdd)))} %`],
      [link("sealed-shrine", "Sealed Shrine"),
        "the Amplify options of each element, summed over the released stages", shrineAmplify],
      ["Constellation of Light", "each completed constellation adds to its element",
        `${constellationCounts} constellations`],
      [link("dragon-valley-season-5", "Dragon Valley cooking"),
        `special-cook materials: Chili Pepper ${element(FIRE)}, Tuna ${element(WATER)}, Basil ${element(WIND)}, Cacao `
          + `${element(EARTH)}; Caviar, Truffle, Honeycomb all four; Dragon Valley battles only`,
        "per material"],
    ]);
  }

  // the event skills that raise element damage
  const skills = load("SkillBaseData");
  const buffTable = columnTable(BUFF_SKILLS.map(([id, type, when]) => ({ type, when, skill: skills.byId(id) })), [
    ["Skill", ({ skill }) => skillName(skill.Id)],
    ["Element", ({ type }) => type === null ? "all four" : element(type)],
    ["Bonus", ({ skill, when }) => `+${number(skill.InitValue)} % (+${number(skill.upgradeValue)} per level) ${when}`],
  ]);

  const refinementRange = type => {
    const option = load("SkillGrindingOptionsData").find(row => row.OptionType === type);
    return `${number(option.Init / REFINEMENT_DIVISOR)}–${number(option.SSS / REFINEMENT_DIVISOR)} %`;
  };
  const adventures = load("AdventureInfoBaseData");
  const questsOf = type => adventures.filter(row => row.DmgType === type).length;

  return {
    elements: perElement(type => element(type)),
    ...wheel(),
    strong,
    weak,
    formula: formula([
      "skill hit = your damage (normal, critical or Death Strike)",
      "        × (100 + element damage) %",
      "        × the skill's damage %",
      `        × (100 + ${wisdomName}) %`,
      "        × (100 + element bonuses) %",
      "        × (100 + event skill buffs active now) %",
      `        × (100 + ${altarName} + Sealed Shrine skill damage) %`,
      "        × (100 + the skill's refinement DMG Increase) %",
      `        × the element wheel: ×${number(strong)} if the skill's element beats the enemy's, `
        + `×${number(weak)} if it is beaten, else ×1`,
      "        × (100 + damage against the beaten element) %, only when the skill's element beats the enemy's",
    ]),
    altarName,
    elementTable: elementSources(),
    bonusTable: bonusSources(),
    wisdomName,
    wisdomStep: wisdom.Value,
    wisdomMax: wisdom.Value * wisdom.MaxLevel,
    altarTotal: sum(load("DemonAltarData").map(row => row.SkillDmgAdd)),
    shrineSkill: shrineTotal(SHRINE_SKILL_DAMAGE),
    refinementDamage: text("SKILL_GRINDING_OPTION_DMG"),
    refinementDamageRange: refinementRange(REFINEMENT_DAMAGE),
    refinementBeatenRange: refinementRange(REFINEMENT_BEATEN),
    blizzardName: skillName(BLIZZARD),
    blizzard: facts.blizzard,
    buffCount: BUFF_SKILLS.length,
    buffTable,
    lordBuff: text("GOODS_NAME_WORLDBOSS_ANCIENTBOSSBUFF"),
    lordFire: facts.lordFire,
    fire: element(FIRE),
    valleyRune: facts.valleyRune,
    adventureElements: perElement(type => `${number(questsOf(type))} ${element(type)}`),
  };
}
