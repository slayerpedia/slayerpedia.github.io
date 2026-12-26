// The Critical Hits and Death Strike values (critical-hits-and-death-strike.md writes the words): the two rolls, the
// damage they do, and every source of critical damage. `facts` holds the constants no table has
// (facts/critical-hits-and-death-strike.json).
const RELIC_EYE = 1;  // ArtifactBaseData Id of the Eye of the Hunter, which multiplies critical damage
const COMPANION_LUNA_PASSIVE = 7;  // FriendPassiveData Type of the critical damage passive
const OPTION_CRIT = 2;  // OptionValueBaseData / FriendOptionValueData Id of the critical damage option
const SOUL_GEM_CRIT = 3;  // SoulWeaponSoulGemInfoData StatType of critical damage
const REFINEMENT_CRIT = 2;  // SkillGrindingPassiveOptionsData PassiveType of critical damage
const RUNE_SET_CARDS = [1020, 1021, 1022];  // the Dragon Valley runes of the Death Strike set
const FULL_CHANCE = 100;  // the chance (%) at which every hit rolls true
const DEATH_START = 100;  // Death Strike damage (%) before any gold upgrade
const EXAMPLE_CRIT_DAMAGE = 1000;  // the example's critical damage (%)
const EXAMPLE_DEATH_DAMAGE = 2000;  // the example's Death Strike damage (%)

export default function (helpers, facts) {
  const { text, number, spread, sortBy, groupBy, table, load, sum, grade, gradeColoured, formula, link, picturedName,
    skillName } = helpers;
  const { relicMax } = helpers.stats();
  const critChance = text("UPGRADE_NAME_CRIT_ROB"), critDamage = text("UPGRADE_NAME_CRIT");
  const deathChance = text("UPGRADE_NAME_SUPERCRIT_PROB"), deathDamage = text("UPGRADE_NAME_SUPERCRIT");
  const relics = load("ArtifactBaseData"), relic = relics.byId(RELIC_EYE);
  const relicName = text(relic.Name);
  const relicMultiplier = 1 + relicMax(relic) / 100;

  // every source of critical damage
  function sources() {
    const ownedValues = rows => rows.map(row => row.HavePower_CriticalValue).filter(value => value > 0);
    const weaponGrades = groupBy(sortBy(load("EquipmentBaseData"), "Grade"), "Grade")
      .map(([id, rows]) => [id, ownedValues(rows)]).filter(([, values]) => values.length);
    const [[firstWeaponGrade]] = weaponGrades;
    const weaponText = weaponGrades.map(([id, values]) => `${grade(id)} ${spread(values)}`).join(", ");
    const awakenedText = spread(ownedValues(load("AwakeningWeaponBaseData")));
    const companionPassive = load("FriendPassiveData").find(row => row.Type === COMPANION_LUNA_PASSIVE);
    const promotionOption = load("OptionValueBaseData").byId(OPTION_CRIT);
    const companionOption = load("FriendOptionValueData").byId(OPTION_CRIT);
    const soulGem = load("SoulWeaponSoulGemInfoData").find(row => row.StatType === SOUL_GEM_CRIT);
    const gemText = soulGem.Factor.map((value, index) => gradeColoured(index, `+${number(value)}`)).join(" / ");
    const passives = load("SkillGrindingPassiveOptionsData").filter(row => row.PassiveType === REFINEMENT_CRIT);
    const passiveText = passives.map(row => `${skillName(row.SkillIndex)} +${number(row.PassiveValue)}`).join(", ");
    const passiveTotal = sum(passives.map(row => row.PassiveValue)) * facts.grindPassiveMax;

    return table(["Source", "What it gives"], [
      [`Stat points (${text("STAT_TITLE_CRI")})`,
        `+${number(facts.statPerPoint)} % per point, more per point from Slayer level ${number(facts.statFromLevel)} `
          + `with Latent Power and the Sealed Shrine. Up to ${number(facts.statMax)} points, plus `
          + `${number(facts.statPerGrade)} per Training Diary grade and ${number(facts.statPerTraining)} per training `
          + "level."],
      [`Gold upgrade (${critDamage})`,
        `+${number(facts.critUpgradeStep)} % per level, up to level ${number(facts.critUpgradeCap)}.`],
      [link("weapons", "Weapons owned"),
        `Every weapon you own from ${grade(firstWeaponGrade)} up adds its value × (1 + 0.1 × its level): `
          + `${weaponText}; awakened, ${awakenedText}.`],
      [link("companions", "Companion passive"),
        `${text(companionPassive.PassiveName)}: +${number(companionPassive.Value)} % per level, `
          + `${number(companionPassive.Value * companionPassive.MaxLevel)} % at level `
          + `${number(companionPassive.MaxLevel)}; bond levels count as passive levels.`],
      [link("promotions", "Promotion Options"),
        `A slot that rolls ${critDamage}: ${number(promotionOption.Init + 1)}–${number(promotionOption.SSS)} by its `
          + `grade, up to ×${number(facts.costumeFactorMax)} with the promotion outfits you own for that slot.`],
      [link("companions", "Companion options"),
        `${number(companionOption.C)}–${number(companionOption.SSS)} by its rank, up to `
          + `×${number(facts.friendAwakenMax)} with the companion's awakening.`],
      [link("soul-weapon-engraving", "Soul gems"),
        `Each ${critDamage} gem mounted in your Soul Weapon: ${gemText} % by grade.`],
      [link("skill-refinement", "Refinement passives"),
        `${passiveText} %, each counted once to ${number(facts.grindPassiveMax)} times by its refinement options above `
          + `Legend (up to +${number(passiveTotal)} % in all).`],
    ]);
  }

  // Death Strike damage: its top level, raised by Growth Knowledge in all three strength paths and again by one path
  const knowledgeLevels = sum(load("KnowledgeInfoSuperCriticalBaseData").map(row => row.AddLevel));
  const deathTop = facts.deathCap + knowledgeLevels + Math.floor(knowledgeLevels * facts.knowledgeShare / 100);

  const runes = load("DragonValleySeason5EtherCardData").filter(row => RUNE_SET_CARDS.includes(row.Id));
  const [preset] = load("PresetBattlePlayerPresetData");  // the fixed-stat trials
  const exampleCrit = EXAMPLE_CRIT_DAMAGE / 100 * relicMultiplier;

  return {
    critChance,
    critDamage,
    deathChance,
    deathDamage,
    rollFormula: formula([
      `critical hit: chance = ${critChance}                 (at ${FULL_CHANCE} % every hit is critical)`,
      `Death Strike: chance = ${critChance} × ${deathChance}     (rolled only after a critical hit)`,
    ]),
    fullChance: FULL_CHANCE,
    damageFormula: formula([
      `critical hit = normal damage × ${critDamage} %`,
      `Death Strike = critical hit × ${deathDamage} %`,
    ]),
    relicName,
    deathStart: DEATH_START,
    deathStep: facts.deathStep,
    probStep: facts.probStep,
    probMax: facts.probCap * facts.probStep,
    probLevels: facts.probCap,
    critDamageFormula: formula([
      `${critDamage} = (100 % + stat points + gold upgrade + weapons owned + companion passive + Promotion Options`,
      "            + companion options + soul gems + refinement passives)",
      `          × (100 + ${relicName}) %`,
    ]),
    critDamageSources: sources(),
    relic: picturedName(relics, relic),
    relicFirst: relic.value[0],
    relicMax: relicMax(relic),
    relicLevel: relic.MaxLevel,
    relicMultiplier,
    deathCap: facts.deathCap,
    knowledgeShare: facts.knowledgeShare,
    deathTop: number(deathTop, false),
    runeNames: runes.map(row => text(`DRAGON_VALLEY_RUNE_NAME_${row.Id}`)).join(", "),
    runeBonus: text("DRAGON_VALLEY_RUNE_BONUS_NAME_1"),
    runeSet: facts.runeSet,
    runeMultiplier: 1 + facts.runeSet / 100,
    presetCritChance: preset.CriticalProb,
    presetCritDamage: preset.CriticalDmg,
    presetDeathChance: preset.SuperCriticalProb,
    presetDeathDamage: preset.SuperCriticalDmg,
    presetMultiplier: preset.CriticalDmg / 100 * preset.SuperCriticalDmg / 100,
    exampleCritDamage: EXAMPLE_CRIT_DAMAGE,
    exampleDeathDamage: EXAMPLE_DEATH_DAMAGE,
    exampleCrit,
    exampleDeath: exampleCrit * EXAMPLE_DEATH_DAMAGE / 100,
  };
}
