// The Skills group's preview, drawn from a model (the data one page needs) and the settings picked: the settings bar
// and the tables of skills, whose rows open into one preview (the skill playing, its hitboxes over it on the same
// scale, its timeline under them) and its facts. The builder draws the default settings into every page
// (builder/groups/skills.mjs makes the model); skills.js, in the browser, draws it again from the same model when a
// setting changes. So this file and those it uses have no Node and no DOM: they make html strings.
//   skill-tables.mjs     the tables: a row's cells, its drop-down and its facts
//   skill-values.mjs     a skill's text, its total and how it adds up, its trigger
//   skill-timing.mjs     its times (timing.json) and its timeline
//   skill-range.mjs      where it hits (range.json) and which enemies
//   skill-effects.mjs    its pictures: the Slayer's motion and its effects (fx.json)
//   skill-common.mjs     what every fight shows: the cast's flash, the slashes, the bursts, what an enemy suffers
//   skill-stage.mjs      the picture of it playing, with the hitboxes
//   skill-drawing.mjs    what the pictures share: sizes, legend, seeded random
//
// model: {
//   locale            the language's number format ("en")
//   timing, range     skills/timing.json and range.json, cut to the skills the page shows
//   fx                { manifest, map, folder } the pictures of the Slayer's motions and the skills' effects, and which
//                     effects each skill spawns; or null
//   skills            the page's SkillBaseData rows (with .karma on a Karma version)
//   masteryMax        a skill's AttackSkillType → its Skill Awakening most
//   factors           SkillMasteryAttackSkillFactorData rows (the Skill Awakening damage factors)
//   seasons           a skill's Id → the skill events it was in: [{ name, bingo, active }]
//   icons, edges      a skill's icon key → its picture path; a grade → its outline [path, width, height]
//   elementNames      DmgType → the element's name in the language ("Fire")
//   event             whether the page is the event skills' (its table has the Events column)
// }
// text(key) is the game's text for a key.
import { createFormats, escapeHtml, formatSeconds as place } from "./shared.mjs";
import { actionsAt, withEffect, withSwings } from "./skill-actions.mjs";
import { seededRandom } from "./skill-drawing.mjs";
import { basicAttacks, effectsTime, fxPicture, standing } from "./skill-effects.mjs";
import { createEnvironment, reachText, spreadSpots } from "./skill-range.mjs";
import { playPicture } from "./skill-stage.mjs";
import { skillTables } from "./skill-tables.mjs";
import { createClock, hitGroups } from "./skill-timing.mjs";
import { PASSIVE, buffTime } from "./skill-values.mjs";

export { PREVIEW_WIDTH, dropDown, legend, timelinePicture } from "./skill-drawing.mjs";
export { EDGE_SCALE, ICON_ELEMENTS, iconKey } from "./skill-tables.mjs";

export const DEFAULT_SETTINGS = {
  attackSpeed: 35,   // ATK SPD 35 at first: the Bracelet of Speed at level 50, its most without awakening
  scenario: 0,       // range.json's scenarios, by index
  awakening: null,   // Skill Awakening: null is the highest any skill has
  level: null,       // the skills' level: null is each one's max
  star: null,        // Familiar Skills: the familiars' star (null: the highest)
  element: 0, style: 0, weapon: 0,  // Familiar Skills: which Attribute, Battle and Weapon familiar (0: all)
};
const FEW_LEVELS = 10;  // skills with no more levels than this have each in the bar
export const ELEMENT_KEYS = { 1: "FIRE", 2: "WATER", 3: "WIND", 4: "EARTH" };  // DmgType

// What every part of a preview reads: the times at the attack speed picked, the scenario's environment
// (skill-range.mjs), the highest Skill Awakening any skill has and the one shown, and the skills at these settings
export function createPage({ model, settings, text }) {
  const { range, masteryMax } = model;
  const awakeningTop = Math.max(0, ...Object.values(masteryMax));
  const { number } = createFormats(model.locale);
  const page = { model, settings, text, awakeningTop, number: value => number(value, false),
    awakeningShown: Math.min(+(settings.awakening ?? awakeningTop), awakeningTop),
    clock: createClock(text, model.timing, settings.attackSpeed),
    environment: createEnvironment(range, range.scenarios[+settings.scenario] ?? range.scenarios[0]) };
  return { ...page, skills: model.skills.flatMap(row => prepareSkill(page, row)) };
}
// A skill's row with what the settings make of it: its level, its value and Skill Awakening there, what it does at that
// Skill Awakening (skill-actions.mjs), and its environment. One for each press, when a second press does something else
// (Rave's strike; second: whether it is that one)
function prepareSkill(page, row) {
  const { model: { actions, masteryMax, fx, timing }, settings, awakeningShown, environment, clock } = page;
  const maxAwakening = masteryMax[row.AttackSkillType] ?? 0, awakening = Math.min(awakeningShown, maxAwakening);
  // Skill.get_SkillValue: InitValue + upgradeValue × Level; the game shows Lv. Level + 1, so Lv. 1 is Level 0 and the
  // max level is Level MaxLevel − 1
  const level = Math.max(0, Math.min(settings.level ?? row.MaxLevel, row.MaxLevel) - 1);
  const skill = { ...row, level, value: row.InitValue + row.upgradeValue * level, awakening, maxAwakening,
    environment: { ...environment, reachRange: row.Range ?? 0 } };
  skill.buffTime = buffTime(page, skill);
  return actionsAt(actions[row.Id], awakening, level).map((action, index) => {
    const press = { ...skill, action, second: index > 0 };
    const [start, end] = effectsTime(fx, press, hitGroups(action, clock), skill.environment, clock);
    const whole = withEffect(action, row.skillType === PASSIVE ? start : 0, end);
    return { ...press, action: withSwings(whole, timing.swings, end, clock) };
  });
}
// What the Familiar Skills' preview draws with too (familiar-preview.mjs)
export function createSkillKit({ model, settings, text }) {
  const page = createPage({ model, settings, text }), { clock, environment } = page, { range, fx } = model;
  return {
    scenarioSelect: () => scenarioSelect(page),
    reachEnvironment: skill => ({ ...environment, reachRange: skill?.Range ?? 0 }),
    reachText: (words, at) => reachText(words, at, clock),
    playPicture: play => playPicture({ range, fx, clock }, play),
    fxPicture: (name, item, x, y, sx, sy, rot, toX, toY, unit, attributes) =>
      fxPicture(fx.folder, { name, item, x, y, sx, sy, rot }, { toX, toY, unit }, attributes),
    standing: () => standing(fx),
    basicAttacks: () => basicAttacks(fx, model.timing, clock),
    seededRandom, spreadSpots,
  };
}

// ---------------------------------------------------------------------------------------------- the settings bar
const option = (words, isSelected, value = "") =>
  `<option${value === "" ? "" : ` value="${value}"`}${isSelected ? " selected" : ""}>${words}</option>`;

// the Scenario drop-down and the reach it gives (Familiar Skills' bar has it too)
function scenarioSelect({ model, settings, environment: { AD, SF } }) {
  const options = model.range.scenarios.map(({ name }, index) =>
    option(escapeHtml(name), index === +settings.scenario, index));
  const title = "where the fight is: it sets your reach and the enemies the previews draw";
  return `<label title="${title}">Scenario <select autocomplete="off" data-setting="scenario">${options.join("")}`
    + `</select></label>\n<span class="dim">reach ${place(AD)}${SF ? ` · Forest bonus up to ${SF}` : ""}</span>`;
}
// the skills' level: each one of the few they have, else the max or not
function levelSetting({ settings, skills }) {
  const top = Math.max(...skills.map(skill => skill.MaxLevel)), shown = settings.level ?? top;
  if (top > FEW_LEVELS) {
    return `<label title="the numbers at each skill's max level instead of Lv. 1">`
      + `<input type="checkbox" autocomplete="off" data-setting="level"${settings.level === null ? " checked" : ""}> `
      + "max level</label>";
  }
  const levels = Array.from({ length: top }, (unused, index) => option(index + 1, index + 1 === shown));
  return `<label title="the skill level the tables and the previews show">Skill Level `
    + `<select autocomplete="off" data-setting="level">${levels.join("")}</select></label>`;
}
// what only the skill tables have: the level, the Skill Awakening
function skillSettings(page) {
  const { awakeningTop, awakeningShown } = page;
  const awakenings = Array.from({ length: awakeningTop + 1 }, (unused, index) =>
    option(index, index === awakeningShown));
  return `${levelSetting(page)}\n`
    + `<label title="the Skill Awakening the tables and the previews show; a skill whose most is lower stays at its `
    + `most">Skill Awakening <select autocomplete="off" data-setting="awakening">${awakenings.join("")}</select>`
    + "</label>";
}
// the settings, at the preview's top; more: a page's own
export function settingsBar(page, more = "") {
  const { settings, clock } = page;
  const title = "your ATK SPD bonus, in %: the Bracelet of Speed (35 at level 50, its most without awakening) plus "
    + "every active &quot;ATK SPD +X%&quot;";
  const speed = `<input autocomplete="off" data-setting="attackSpeed" type="number" `
    + `value="${escapeHtml(settings.attackSpeed)}" min="0" step="5">`;
  return `<div class="skbar">
<label title="${title}">ATK SPD ${speed} %</label>
<span class="dim" data-speed-label>attack speed ${place(clock.speedFactor / 100)}</span>
${scenarioSelect(page)}
${more}
</div>`;
}

// a Skills article's preview as the builder draws it and skills.js redraws it: the bar, then the tables
export function drawSkills(model, settings, text) {
  const page = createPage({ model, settings, text });
  return `${settingsBar(page, skillSettings(page))}\n${skillTables(page)}`;
}
