// The Attack Speed values (attack-speed.md writes the words): how ATK SPD turns into swings (whole fixed steps, so in
// stairs, capped at 25 a second), its sources, the slows, and the enemies' wait between attacks. `facts` holds the
// constants no table has: the clips' lengths and the fixed step are the game's animations and engine settings
// (facts/attack-speed.json).
const BRACELET_RELIC = 4;  // ArtifactBaseData Id of the Bracelet of Speed
const SKILL = 102;  // the reward type of a skill
const SPEED_WARD_SKILL = 1014;  // the skill that gives ATK SPD after dodging for you
const BATTLE_START_SECONDS = 2;  // Strong Current's buff starts this long into each battle
const STACK_SECONDS = 4;  // Curved Blade adds a stack this often
const STACK_ATTACKS = 5;  // Speed Sword adds a stack every this many attacks
const FAMILIAR_IMMORTAL = 101;  // DemonImmortalSkillData Id of the familiar that gives ATK SPD
const GUILD_BUFF_TYPE = 4;  // GuildQuestFieldEffectData BuffType: ATK SPD
const ETHER_BUFF_TYPE = 19;  // DragonValleySeason5EtherCardData DragonValleyEtherBuffType: ATK SPD
const COOK_BUFF_TYPE = 10;  // the special-cook materials' buff type: ATK SPD
// the modes whose enemies have an ATK SPD of their own
const MODES = ["Story", "Adventure", "Closed Mine", "Training Cave", "Growth Knowledge", "Companion battles",
  "Promotion battles", "Urgent Requests", "Skill Mastery trials", "Skin battles", "Guild quests"];

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, number, percent, duration, dim, table, columnTable, load, artPath, picture,
    reward, skills, link, spread, formula, unique, sortBy } = helpers;
  const { relicMax, cookingValues, swingSteps, battle } = helpers.stats();
  const { factor, base, step, rate, clips, mix } = facts;
  const speedName = text("KEY_0531");
  const relics = load("ArtifactBaseData"), bracelet = relics.byId(BRACELET_RELIC);
  const braceletName = text(bracelet.Name);
  const seconds = words => skills().seconds(escapeHtml(words));

  // a swing at an attack speed: the fixed steps of the short and the long one and of the first hit (at least 2 a
  // swing), and the hits per second
  const swingAt = speed => {
    const shortSteps = Math.max(2, swingSteps(clips.short, speed));
    const longSteps = Math.max(2, swingSteps(clips.long, speed));
    const hitSteps = swingSteps(clips.hit, speed);
    const perSecond = (mix.short + mix.long) / ((mix.short * shortSteps + mix.long * longSteps) * step);
    return { speed, shortSteps, longSteps, hitSteps, perSecond, steps: `${shortSteps}/${longSteps}/${hitSteps}` };
  };
  const hitsPerSecond = swing => number(+swing.perSecond.toFixed(2));

  // every swing breakpoint: the bonus at which the short swing, the long swing or the first hit loses a step, from no
  // bonus down to both swings at the 2-step floor (bonuses rounded up to 0.01 %, each row computed at its bonus)
  function swings() {
    const bonuses = [0];
    for (const length of [clips.short, clips.long, clips.hit]) {
      for (let steps = swingSteps(length, base * factor); steps > 2; steps--) {
        const exact = length / (step * rate * (steps - 2)) / factor - base;
        bonuses.push(Math.ceil(exact * 100 - 1e-6) / 100);
      }
    }
    const rows = sortBy(unique(bonuses), bonus => bonus)
      .map(bonus => ({ bonus, ...swingAt((base + bonus) * factor) }))
      .filter((swing, index, all) => swing.steps !== all[index - 1]?.steps);
    const capSpeed = clips.long / (step * rate);  // both swings at the 2-step floor
    return {
      swingTable: columnTable(rows, [
        ["Bonus", "r", swing => `+${number(swing.bonus)} %`],
        ["Attack speed", "r", swing => String(+(swing.speed * rate).toFixed(4))],
        ["Swing (short / long)", "r",
          swing => `${duration(swing.shortSteps * step)} / ${duration(swing.longSteps * step)}`],
        ["First hit after", "r", swing => duration(swing.hitSteps * step)],
        ["Hits per second", "r", swing => [hitsPerSecond(swing), "r hi"]],
      ]),
      maxHits: number(1 / (2 * step)),
      capBonus: number(Math.ceil(capSpeed / factor - base)),
    };
  }

  // the skills that raise ATK SPD
  function skillBonuses() {
    const skillRows = load("SkillBaseData");
    const whenCast = skill => `for ${duration(skill.Duration)} when cast`;
    const swingSkills = [
      [33, whenCast],
      [20, whenCast],
      [19, skill => `for ${duration(skill.Duration)}, ${duration(BATTLE_START_SECONDS)} into each battle`],
      [21, skill => `every ${duration(STACK_SECONDS)}, stacking up to ${number(skill.Range)} times`],
      [30, skill => `every ${number(STACK_ATTACKS)} attacks, stacking up to ${number(skill.Range)} times`],
      [31, () => "always, while it is equipped"],
    ].map(([id, when]) => {
      const skill = skillRows.byId(id);
      return { id, first: skill.InitValue, step: skill.upgradeValue, when: when(skill) };
    });
    const [wardFirst, wardStep, wardSeconds] = skillRows.byId(SPEED_WARD_SKILL).AdditionalValue;
    const ward = { id: SPEED_WARD_SKILL, first: wardFirst, step: wardStep,
      when: `for ${duration(wardSeconds)} after it dodges an attack for you` };
    return columnTable([...swingSkills, ward], [
      ["Skill", bonus => reward(SKILL, bonus.id)],
      ["Bonus", "r", bonus => `+${number(bonus.first)} % ` + dim(`(+${number(bonus.step)} per level)`)],
      ["When", bonus => bonus.when],
    ]);
  }

  // the other sources: the familiar, the guild, Dragon Valley, and those no table has
  function otherBonuses() {
    const [familiarSeconds, familiarBonus] = load("DemonImmortalSkillData").byId(FAMILIAR_IMMORTAL).SkillValue;
    const guildBuffs = load("GuildQuestFieldEffectData").filter(row => row.BuffType === GUILD_BUFF_TYPE);
    const etherBuffs = load("DragonValleySeason5EtherCardData")
      .filter(row => row.DragonValleyEtherBuffType === ETHER_BUFF_TYPE);
    return table(["Source", ["Bonus", "r"], "When"], [
      [link("familiars", "Familiars"), `+${number(familiarBonus)} %`,
        `for ${duration(familiarSeconds)}, from ${text(`DEMON_NAME_${FAMILIAR_IMMORTAL}`)}'s immortal skill`],
      [link("guild", "Guild quests"), `+${spread(guildBuffs.map(row => row.BuffValue))} %`,
        `a battlefield's "${text("GUILD_QUEST_ADVANTAGE_ATTACKSPEED")}" bonus`],
      [link("dragon-valley-season-5", "Dragon Valley"), `+${spread(etherBuffs.map(row => row.EtherBuffValue))} %`,
        "an Ether card, in Dragon Valley raids"],
      [link("dragon-valley-season-5", "Dragon Valley"), `+${spread(cookingValues(COOK_BUFF_TYPE))} % per material`,
        "a special-cook material in the pot, in Dragon Valley battles"],
      ...facts.buffs.map(buff => [buff.key ? link(buff.key, escapeHtml(buff.what)) : seconds(buff.what),
        seconds(buff.bonus), seconds(buff.when)]),
    ]);
  }

  // the slows: the hits per second with a slow in place and no bonus (factor 0: no swings at all)
  function slows() {
    const before = hitsPerSecond(swingAt(base * factor));
    const hits = slow => slow.factor
      ? `${before} → ${hitsPerSecond(swingAt(base * factor * slow.factor))}` : "no swings";
    return columnTable(facts.slows, [
      ["Slow", slow => slow.key ? link(slow.key, seconds(slow.what)) : seconds(slow.what)],
      ["Attack speed", "r", slow => `× ${number(slow.factor)}`],
      ["Hits per second with no bonus", "r", hits],
    ]);
  }

  // the enemies: the wait between attacks by mode
  function enemies() {
    const modes = MODES.map(battle).map(({ link: mode, enemies: rows }) =>
      [mode, rows.map(row => row.AttackSpeed).filter(wait => wait > 0)]).filter(([, waits]) => waits.length);
    return table(["Where", ["Wait between attacks", "r"]], [
      [link("stage-boss", "Stage bosses"), duration(facts.stageBoss)],
      ...modes.map(([mode, waits]) => [mode, spread(waits, duration)]),
    ]);
  }

  return {
    speedName,
    formula: formula([
      `attack speed = (${number(base)} + ${braceletName} + every ${speedName} bonus active now) `
        + `× ${number(factor)} / 100`,
      "               (with a slow: × the slow)",
    ]),
    noBonus: number(base * factor * rate),
    base,
    presetBase: facts.presetBase,

    step: duration(step),
    longShare: percent(100 * mix.long / (mix.short + mix.long), 0),
    ...swings(),

    relicLine: picture(artPath(relics, "Id", BRACELET_RELIC), "ic", gameText(bracelet.Name))
      + `${link("relics", braceletName)} gives +${number(bracelet.value[0])} % per level, `
      + `+${number(relicMax(bracelet))} % at its top level ${number(bracelet.MaxLevel)}, and more with Hero's Legacy.`,
    skillTable: skillBonuses(),
    otherTable: otherBonuses(),
    slowTable: slows(),
    enemyTable: enemies(),
  };
}
