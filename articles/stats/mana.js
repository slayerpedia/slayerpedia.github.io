// The Mana values (mana.md writes the words): the formula of Max Mana and Mana Recovery, every source of both, what
// skills cost and which give mana back. `facts` holds the constants no table has (facts/mana.json).

// where each table has the two stats: [Max Mana, Mana Recovery]
const EXTRA_OPTIONS = [5, 6];  // OptionValueBaseData and FriendOptionValueData Id of Extra Mana, Extra Mana Recovery
const PASSIVES = ["3_1", "3_0"];  // FriendPassiveData Id of Luna's passives

const REFINEMENT_MANA = 4;  // SkillGrindingOptionsData OptionType of a lower cost, in tenths of a percent
const SKILL_BLESSING = 16;  // gives a share of Max Mana
const SKILL_MEDITATION = 17;
const SKILL_FULGUROUS = 28;
const SKILL_LIFE = 44;  // gives a share of Max HP and Max Mana
const SKILL_RAVE = 45;
const SKILL_PUNISHMENT = 1005;  // its Range is the mana each basic hit costs

const NONE = "–";  // the cell of a stat the source doesn't add to

export default function (helpers, facts) {
  const { text, number, percent, spread, sum, largest, table, load, formula, link, skillName } = helpers;
  const { perLevel, optionValues } = helpers.stats();
  const skills = load("SkillBaseData");

  function sources() {
    const accessories = load("AccessoryBaseData"), awakenings = load("AwakeningAccessoryBaseData");
    // all accessories owned, then with the top one at its last awakening
    const accessoryGain = column => {
      const owned = sum(accessories.map(row => row[column]));
      const awakened = owned - accessories.byId(facts.topAccessory)[column]
        + largest(awakenings.map(row => row[column]));
      return `+${number(owned)} %, +${number(awakened)} % with the top one fully awakened`;
    };
    const optionLine = (tableName, id) => `${spread(optionValues(tableName, id))} % a line`;
    const passives = PASSIVES.map(load("FriendPassiveData").byId);
    const passiveRow = (passive, cells) =>
      [text(passive.PassiveName), "Luna's passive, per level (and bond level)", ...cells];
    const passiveGain = passive => `+${number(passive.Value * passive.MaxLevel)} %`;
    const [extraMana, extraRecovery] = passives;
    return table(["Source", "How", ["Max Mana", "r"], ["Mana Recovery", "r"]], [
      [link("accessories", "Accessories"), "every one you own: its Total Mana and Total Mana Recovery, added up",
        accessoryGain("HavePower_MpAmount"), accessoryGain("HavePower_MpCharge")],
      [link("promotions", "Promotion Options"),
        `"${text("OPTION_TYPE_MP")}" / "${text("OPTION_TYPE_MP_CHARGE")}" lines, × the class outfit's factor`,
        ...EXTRA_OPTIONS.map(id => optionLine("OptionValueBaseData", id))],
      [link("companions", "Companion options"), "the same lines, × the awakening tier",
        ...EXTRA_OPTIONS.map(id => optionLine("FriendOptionValueData", id))],
      passiveRow(extraMana, [passiveGain(extraMana), NONE]),
      passiveRow(extraRecovery, [NONE, passiveGain(extraRecovery)]),
    ]);
  }

  const formulaBox = formula([
    `Max Mana      = ${number(facts.base)} × (100 + Total Mana) %          × (100 + Extra Mana) %`,
    `Mana Recovery =  ${number(facts.recovery)} × (100 + Total Mana Recovery) % × (100 + Extra Mana Recovery) %`,
    "",
    `every second: mana = mana + ${facts.perSecond} × Mana Recovery            (never above Max Mana)`,
  ]);

  const saving = load("SkillGrindingOptionsData").find(row => row.OptionType === REFINEMENT_MANA);
  const blessing = skills.byId(SKILL_BLESSING), punishment = skills.byId(SKILL_PUNISHMENT);
  const presets = load("PresetBattlePlayerPresetData");
  const perSecond = String(facts.perSecond);  // written whole: number() rounds to 2 decimals

  return {
    base: facts.base,
    baseSecond: number(facts.recovery * facts.perSecond),
    formula: formulaBox,
    perSecond,
    sourceTable: sources(),

    topCost: largest(skills.map(row => row.MpCost)),
    raveName: skillName(SKILL_RAVE),
    shortText: text("ALARM_TEXT_154"),
    savingName: text("SKILL_GRINDING_OPTION_MANAREDUCE").replace(" {0}%", ""),
    savingRange: `${number((saving.Init + 1) / 10)}–${number(saving.SSS / 10)}`,
    meditationName: skillName(SKILL_MEDITATION),
    fulgurousName: skillName(SKILL_FULGUROUS),
    fulgurousCost: skills.byId(SKILL_FULGUROUS).MpCost,
    fulgurousSaves: facts.fulgurous.saves,
    fulgurousAwakening: facts.fulgurous.awakening,

    blessingName: skillName(SKILL_BLESSING),
    blessingGives: perLevel(blessing.InitValue, blessing.upgradeValue),
    lifeName: skillName(SKILL_LIFE),
    lifeGives: percent(facts.lifeMana),
    punishmentName: skillName(SKILL_PUNISHMENT),
    punishmentCost: punishment.MpCost,
    punishmentHit: punishment.Range,

    penaltyName: text("GUILD_QUEST_PENALTY_MANACHARGE"),
    presetMana: spread(presets.map(row => row.Mp)),
    presetRecovery: spread(presets.map(row => row.MpCharge)),
  };
}
