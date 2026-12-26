// What a skill does, in words and numbers: its text filled in, its total and how it adds up, and its trigger.
//
// A skill here is its SkillBaseData row with what skill-preview.mjs adds: level, value (its SkillValue at that level)
// awakening (the Skill Awakening shown) and action (what it does there). page: { model, text, clock, number }.
import { escapeHtml, fact, factGroup, fillText, under } from "./shared.mjs";
import { strikes } from "./skill-actions.mjs";

export const PASSIVE = 2;  // SkillType
const EQUIP_SLOTS = 10;    // one open and the nine EquipSlotOpen_Level steps

const linear = ({ AdditionalValue: [first, step], level }) => first + step * level;
// Sea Judgment's spears: one more every so many levels, up to its most stacks
const spearCount = ({ AdditionalValue: [first, levels], level, Range }) =>
  Math.min(first + Math.floor(level / levels), Range);

// What fills the skill text, as SkillManager.SkillSpecificDesSetting does with no mastery: {0} is SkillValue except
// where a branch for that skill says otherwise
function textArguments(skill) {
  const { value, ActiveNeedValue: need, AdditionalValue: more } = skill;
  if (skill.activeType === 7) return [need, value, need + 1, value];  // Heart of Fire
  switch (skill.Id) {
    case 1004: case 1008: case 1011: return [value, linear(skill)];   // Demolition, Blooming, Storm Rush
    case 1006: return [value, spearCount(skill)];                     // Sea Judgment
    case 1013: return [value, more[0], more[1]];                      // Goblin Fire
    case 1014: return [skill.Duration, value, more[2], linear(skill)];  // Waterspout
    case 1015: return [linear(skill), value];                         // Predator
    default: return [value];
  }
}
export const skillText = ({ text, number }, skill) =>
  fillText(text(skill.SkillSpecificDes), textArguments(skill), number);
// the unit of a skill's value: what follows it in the text
function textUnit({ text }, skill) {
  const words = text(skill.SkillSpecificDes), index = textArguments(skill).indexOf(skill.value);
  const isFollowedBy = unit => new RegExp(`\\{${index}(?::[^}]*)?\\}\\s*${unit}`).test(words);
  if (isFollowedBy("%")) return "%";
  return isFollowedBy("second") ? " s" : "";
}

// ------------------------------------------------------------------------------------------------------ total
// A skill's total: its whole effect, at the level and Skill Awakening shown: an attack's every strike on one enemy,
// added up (SkillValue × the hits and their multipliers, × the Skill Awakening damage factor by AttackSkillType); a
// stacking buff at its most stacks; others their value. Always the most it can do: the sum under it in the row, and
// the facts in the drop-down, say what it takes

// an attack's: what its hits add up to (skill-actions.mjs strikes)
function attackTotal({ model, number }, { value, awakening, AttackSkillType, action }) {
  const { count, short, words } = strikes(action);
  const factors = awakening > 0 ? model.factors.find(row => row.AttackSkillType === AttackSkillType) : undefined;
  const factor = (factors?.[`Level${awakening}`] || 100) / 100, boost = factor === 1 ? "" : number(factor);
  const sum = [`${number(value)}%`, short, boost].filter(Boolean);
  return { value: value * count * factor, unit: "%", sum: sum.length > 1 ? sum.join(" × ") : "",
    parts: [["A hit", `${number(value)}% of ATK`], ["Hits", words],
      [`Skill Awakening ${awakening}`, boost && `× ${boost}`]] };
}

// Rave's charge: it deals nothing, its strike does
function storedDamage({ number, clock: { seconds } }, { value, action }) {
  const time = seconds(action.steps.find(step => step.k === "charge").s);
  return { html: "stores damage", sum: `for ${time}`, only: true,
    parts: [["Stores", `all damage the marked enemy takes for ${time}`],
      ["Then", `the strike deals ${number(value)}% of it`]] };
}

// { value, unit, before (what stands before it), html (instead, for two values), sum (the row's second line: how it
// adds up), parts (the drop-down's facts: [name, words]; only: just those), stays (its stacks last the whole battle) }
function totalOf(page, skill) {
  const { number, clock: { seconds } } = page;
  const { value, Range: stacks, ActiveNeedValue: need, AdditionalValue: more } = skill;
  const shown = `${number(value)}%`, unit = textUnit(page, skill), how = words => [["How", words]];
  switch (skill.Id) {
    case 9: case 21: case 30: case 42: case 1003:
      return { value: value * stacks, unit, stays: true, sum: `${shown} × ${stacks} stacks`,
        parts: [["A stack", shown], ["Stacks", `up to ${stacks}`]] };
    case 10: return { value: value * 100, unit: "%", sum: `${shown} per 1% HP missing`,
      parts: how(`${shown} ATK for each 1% of HP missing`) };
    case 45:
      if (skill.action.press === "charge") return storedDamage(page, skill);
      return { value, unit: "%", sum: "of the damage stored",
      parts: how(`its bomb deals ${shown} of the damage the marked enemy took during the charge, in 10 ticks`) };
    case 1002: {
      const counted = EQUIP_SLOTS + 1 - need;
      return { value: value * counted, unit: "%", sum: `${shown} × ${counted}`,
        parts: how(`${shown} × (Fire skills equipped + 1 − ${need}), with all ${EQUIP_SLOTS} slots Fire`) };
    }
    case 1004: {
      const attack = `${number(linear(skill))}%`;
      return { html: `×${number((100 + value) / 100)} on stunned<br>+${attack} of ATK`,
        parts: [["On stunned", `damage × ${number(100 + value)}%`],
          ["Extra hit", `${attack} of ATK as Earth, at most every ${seconds(0.1)}`]] };
    }
    case 1005: return { value, unit: "%", sum: "each basic hit",
      parts: [["A hit", `${shown} of ATK on each of your basic hits`], ["Costs", "5 MP a hit"]] };
    case 1006: {
      const spears = spearCount(skill);
      return { value: value * spears, unit: "%", sum: `${shown} × ${spears} spears`,
        parts: [["A hit", `${shown} of ATK`], ["Hits", `${spears} spears, at its most stacks`]] };
    }
    case 1009: return { value, unit: "%", before: "×", sum: "the copied skill's",
      parts: how(`the copied skill's damage × ${shown}`) };
    case 1011: {
      const attack = `${number(linear(skill))}%`;
      return { html: `${number(value * stacks)}% MSPD<br>${number(linear(skill) * stacks)}% ATK`, stays: true,
        sum: `(${shown}, ${attack}) × ${stacks} stacks`,
        parts: [["A stack", `${shown} MSPD and ${attack} ATK`], ["Stacks", `up to ${stacks}`]] };
    }
    case 1013: {
      const total = attackTotal(page, skill);
      return { ...total, parts: [...total.parts, ["A kill", `+${more[1]}% ATK, up to ${more[1] * more[2]}%`]] };
    }
    case 1017: return { value, unit: "%", sum: "per 1% move speed",
      parts: how(`${shown} ATK for each 1% of move speed over 100%`) };
    case 1019: return { value: value * (stacks + 1), unit: "%", sum: `${shown} × ${stacks + 1} hits a second`,
      parts: [["A hit", `${shown} of ATK`], ["Hits", `${stacks + 1} a second at its most stacks (${stacks})`]] };
    case 1020: return { value: value * EQUIP_SLOTS, unit: "%", sum: `${shown} × ${EQUIP_SLOTS} skills`,
      parts: how(`${shown} for each equipped skill with a cooldown, ${EQUIP_SLOTS} slots`) };
    default: return skill.action.hits.length ? attackTotal(page, skill) : { value, unit, parts: [] };
  }
}
// the ATK SPD a skill gives you while it is on, at its most, in % (0: none)
export function attackSpeedOf(skill) {
  switch (skill.Id) {
    // Strong Current, Flowing Blade, Wind Sword, Lightning Body
    case 19: case 20: case 31: case 33: return skill.value;
    case 21: case 30: return skill.value * skill.Range;      // Curved Blade, Speed Sword: every stack
    case 1014: return linear(skill);                         // Waterspout, once it blocks a hit
    default: return 0;
  }
}
const inUnit = ({ number, clock }, value, unit) => unit === " s" ? clock.seconds(value) : `${number(value)}${unit}`;
const amount = (page, { value, unit, before = "", html }) => html ?? before + inUnit(page, value, unit);

// how long its buff lasts, in game time; 0 for one whose stacks stay for the battle
const lasts = (skill, total) => total.stays ? 0 : skill.Duration;
// how long its buff's effect stays on you: a buff whose value is its seconds (Dancing Waves) has no Duration
export const buffTime = (page, skill) => skill.Duration || (textUnit(page, skill) === " s" ? skill.value : 0);
// its total, how it adds up and how long it lasts
export function valueCell(page, skill) {
  const total = totalOf(page, skill), duration = lasts(skill, total);
  // a big one to a whole %; the drop-down has it exact
  const value = total.value >= 10000 ? Math.round(total.value) : total.value;
  return `<td class="n r"><span class="val">${amount(page, { ...total, value })}</span>${under(total.sum)}`
    + `${under(duration > 0 && `lasts ${page.clock.seconds(duration)}`)}</td>`;
}
// the drop-down's: what the total is made of, and what the skill's level gives
export function valueFacts(page, skill, title) {
  const total = totalOf(page, skill), { level, MaxLevel, InitValue, upgradeValue } = skill, { parts, html } = total;
  const unit = textUnit(page, skill) || "%", duration = lasts(skill, total);
  const facts = parts.map(([name, words]) => fact(name, words && escapeHtml(words)));
  return factGroup(title, total.only ? facts : [
    ...facts,
    // its value again when nothing multiplies it: only the one fact then
    fact(parts.length ? "Total" : "Value", (html || !parts.length || total.value !== skill.value)
      && (html ?? amount(page, total)).replace("<br>", ", ")),
    fact("Lasts", duration > 0 && page.clock.seconds(duration)),
    fact("Level", `${level + 1} of ${MaxLevel} (${inUnit(page, InitValue, unit)} at Lv. 1, `
      + `+${inUnit(page, upgradeValue, unit)} a level)`),
  ]);
}

// ---------------------------------------------------------------------------------------------------- trigger
// when a skill casts (its ActiveType), or a passive acts; null for one that is always on
export function trigger({ clock: { seconds } }, skill) {
  const { skillType, activeType, ActiveNeedValue: need, AdditionalValue, action } = skill;
  const hover = (title, words) => `<span title="${escapeHtml(title)}">${escapeHtml(words)}</span>`;
  if (skillType === PASSIVE) {  // on a timer or a strike count
    if (activeType === 2) return hover("acts by itself every this many seconds", `every ${seconds(need)}`);
    return activeType !== 4 ? null
      : hover("acts by itself after this many basic attacks or animated casts", `every ${need} strikes`);
  }
  // each press of one button; the cooldown is the last one's
  if (action.ready) return action.ready + (skill.second ? `<br>${hover("its cooldown", `CD ${seconds(need)}`)}` : "");
  switch (activeType) {
    case 2: case 5: return hover("its cooldown", `CD ${seconds(need)}`);
    case 3: return "a chance";
    case 4: return hover("cast after this many basic attacks or animated casts", `${need} strikes`);
    case 6: return hover("a cooldown that starts after the skill ends", `CD ${seconds(need)} (delay)`);
    case 7: return hover("after this many skills of its element", `${need} skills`);
    case 11: return hover("each stack has its own cooldown", `${AdditionalValue[0]} stacks, ${seconds(need)} each`);
    default: return null;
  }
}
