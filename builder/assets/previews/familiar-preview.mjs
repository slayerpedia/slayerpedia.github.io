// The Familiar Skills preview: every Prime Familiar (a Weapon, an Attribute and a Battle familiar fused: 4 × 4 × 4 =
// 64) at the star the settings pick, filtered by Element, Style and Weapon. Each row opens into its skill playing over
// its hitboxes (familiar-range.mjs, familiar-figure.mjs) and its timeline (familiar-timing.mjs). Like skill-preview.mjs
// it makes html from a model and the settings, with no Node and no DOM, so the builder draws the default and skills.js
// draws it again when a setting changes.
//
// model (besides the skill preview's locale, timing, range, fx): {
//   familiars   { base: DemonBaseData rows, rows: DemonSkillData rows (one per star),
//               awakening: DemonImmortalSkillData's Id → SkillValue }
// }
// settings: star (a row's Level; null: the highest), element, style and weapon (a familiar's Id; 0: all), and the skill
// preview's scenario.
import { escapeHtml, fact, factGroup, picture, fillText, createFormats, createTimes, under } from "./shared.mjs";
import { ELEMENT_KEYS, createSkillKit } from "./skill-preview.mjs";
import { DURATION, RANDOM, DELAY, IMMORTAL, hitCount, countedHits, tickSeconds, familiarTimes, hitTimes, tableHead,
  timingHeads, createFamiliarKit } from "./familiar-timing.mjs";
import { familiarRange } from "./familiar-range.mjs";
import { familiarPlay } from "./familiar-figure.mjs";
import { farthest, shapesOf } from "./skill-range.mjs";

export { createFamiliarKit };

const WEAPONS = 1, ATTRIBUTES = 2, BATTLE_FAMILIARS = 3;  // DemonBaseData.DemonTypes
const FIRE = 1;  // the DmgType of HI, whose contract skill burns
// the weapon sprites' folders by the Weapon familiar's TypeIndex
const WEAPON_FOLDERS = { 1: "Spear", 2: "Sword", 3: "Scythe", 4: "Wand" };

// what the page's parts share: the settings, the formats, the kits, and the familiars at the star picked
function createPage(model, settings, text) {
  const { base, rows, awakening } = model.familiars;
  const stars = [...rows].sort((one, other) => one.Level - other.Level);
  const ofType = type => base.filter(familiar => familiar.DemonTypes === type)
    .sort((one, other) => one.TypeIndex - other.TypeIndex);
  const styleTexts = model.timing.familiars.styles;
  const { seconds, secondsIn } = createTimes(text, model.timing);
  return {
    settings, text, seconds, secondsIn, stars, awakening, fx: model.fx,
    star: stars.find(row => row.Level === +(settings.star ?? NaN)) ?? stars[stars.length - 1],
    weapons: ofType(WEAPONS),
    attributes: ofType(ATTRIBUTES),
    styles: ofType(BATTLE_FAMILIARS).map(familiar => ({ ...familiar, t: styleTexts[familiar.TypeIndex] ?? {} })),
    name: familiar => text(`DEMON_NAME_${familiar.Id}`),
    elementName: attribute => text(`ATTRIBUTE_${ELEMENT_KEYS[attribute.TypeIndex]}`),
    number: createFormats(model.locale).number,
    kit: createSkillKit({ model, settings, text }),
    familiarKit: createFamiliarKit({ model, text }),
  };
}

// One Prime Familiar at the star picked. Per part: the Weapon's range and ATK % (AttackRange<TypeIndex> [0], [1]), the
// Attribute's element (its TypeIndex is the DmgType) and multiplier (Attribute<TypeIndex> [0] / 100), the Battle's
// style and hit count (AttackStyle<TypeIndex>)
function primeFamiliar({ star, kit, name, awakening }, attribute, style, weapon) {
  const type = style.TypeIndex, hits = hitCount(style, star), tick = tickSeconds(style, star, awakening);
  const [reach, attackPercent] = star[`AttackRange${weapon.TypeIndex}`];
  const [multiplier] = star[`Attribute${attribute.TypeIndex}`];
  const environment = kit.reachEnvironment({ Range: reach });
  // the order of the game's name: the Attribute's, the Battle's, the Weapon's, nothing between
  const parts = [attribute, style, weapon];
  return {
    attribute, style, weapon, parts, type, hits, tick, reach, attackPercent, multiplier, environment,
    times: familiarTimes(type, hits, tick), hitAt: hitTimes(type, hits, tick),
    name: parts.map(name).join(""),
    look: Math.max(1, star.EffectLevel ?? 1),
    // the game's reach R
    distance: 1.5 * reach - 1 + environment.AD + environment.SF,
    seed: attribute.Id * 10000 + style.Id * 100 + weapon.Id,
    // a hit, in % of ATK, as the game's text gives it: in ints
    hitPercent: Math.floor(multiplier * attackPercent / 100),
    isImmortal: star.Grade === IMMORTAL,
  };
}

// HI's contract skill (Attribute_Hi_ApplyBurn): each familiar hit sets the enemy's burn timer to 3 s; the burn waits
// 0.5 s of game time, then while the timer is above 0 takes 0.5 off it and deals a full familiar hit. Game time
// stands still in a familiar's time stop, so KU's and PO's hits (all inside their stop) leave one burn of 6 ticks;
// SHA's strikes, 0.1 s apart, keep it burning through the strikes and 3 s after. PE's are left out: its ticks fall
// between the burn's own, and which comes first in a frame decides the count
function burnTicks(type, hits) {
  const lastBurn = 6;  // 3 / 0.5
  if (type === DURATION) return 0;
  return type === RANDOM ? Math.floor((hits - 1) * 0.1 / 0.5 + 1e-9) + lastBurn : lastBurn;
}

// The whole cast's damage in % of ATK, the sum under it in the row and its parts in the drop-down; HI's burn at
// Immortal adds full hits
function totalDamage({ number, seconds }, prime) {
  const { type, hits, hitPercent, attackPercent, multiplier } = prime;
  const burns = prime.attribute.TypeIndex === FIRE && prime.isImmortal, ticks = burns ? burnTicks(type, hits) : 0;
  const percent = value => `${number(value, false)}%`, total = percent(hitPercent * (hits + ticks));
  const burn = ticks ? `${ticks} ticks, each a full hit: one every ${seconds(0.5)} of game time until ${seconds(3)} `
    + "after the last hit" : "burns too, but is not counted here";
  return {
    cell: `<td class="n r"><span class="val">${total}</span>`
      + `${under(`${percent(hitPercent)} × ${countedHits(type, hits)}${ticks ? ` + ${ticks} burn` : ""}`)}</td>`,
    facts: factGroup("Damage", [
      fact("A hit", `${percent(hitPercent)} of ATK (${percent(attackPercent)} × ${number(multiplier / 100)} element)`),
      fact("Hits", countedHits(type, hits)),
      fact("HI's burn", burns && burn),
      fact("Total", total),
    ]),
  };
}

// The skill text as the game's familiar panel writes it: COMBINED_DEMON_SKILL_DESC_<style> with {0} the hit's %, {1}
// the range, {2} the count (Duration: its seconds); style 4: {0} the delay, {1} the hit, {2} the range, {3} the
// count. Then, for the Attribute, Battle and Weapon familiar in that order, at Immortal grade, a line "+ "
// DEMON_AWAKEN_SKILL_<Id> with DemonImmortalSkillData.SkillValue
function skillText({ star, text, number, awakening }, { type, parts, hitPercent, reach, isImmortal }) {
  const counts = star[`AttackStyle${type}`];
  const args = type === DELAY ? [counts[0], hitPercent, reach, counts[1]] : [hitPercent, reach, counts[0]];
  const lines = [fillText(text(`COMBINED_DEMON_SKILL_DESC_${type}`), args, number)];
  for (const { Id: id } of isImmortal ? parts : []) {
    const contract = fillText(text(`DEMON_AWAKEN_SKILL_${id}`), awakening[id] ?? [], number);
    lines.push(`<span class="g${IMMORTAL}">+ </span>${contract}`);
  }
  return lines.join("<br>");
}

// The Prime Familiar's picture as the game draws it: the Battle familiar's idle frame (its sheet's sprite 13) under
// its element's material (familiar-colours.mjs recolours it), over the Weapon familiar's weapon; placed as in the game's
// slot (wiki.css)
function primePicture({ type, attribute, weapon, look, name }) {
  const element = attribute.TypeIndex, lookDigits = String(look).padStart(2, "0");
  const folder = `Demon${WEAPON_FOLDERS[weapon.TypeIndex]}`, body = `Demon_AttackStyle_${type}_${lookDigits}`;
  const shownFirst = html => html.replace(' loading="lazy"', ' fetchpriority="high"');
  const weaponPicture = picture(`contents/Demon/Weapon/${folder}/${folder}_${element}_${lookDigits}.png`, "pfw");
  const bodyPicture = picture(`contents/Demon/AttackStyle/Animation/${body}/${body}_13.png`, "pfb")
    .replace("<img ", `<img data-el="${element}" `);
  return `<span class="pf" title="${escapeHtml(name)}">${shownFirst(weaponPicture)}${shownFirst(bodyPicture)}</span>`;
}

// Your basic attacks around a familiar's hold: until it starts, frozen while it lasts, and again once it lets you go
function attacksAround(kit, start, held) {
  const { items, between, strikes, frozen } = kit.basicAttacks();
  return { items, until: end => [...between(start, 0), ...frozen(start, 0, held), ...between(held, end)],
    strikes: end => [...strikes(start, 0), ...strikes(held, end)] };
}
// its drop-down: the skill playing over its hitboxes, their facts, and its timeline
function primeDetail({ kit, familiarKit, fx, star }, prime, { shapes, facts }, damage) {
  const { style, times, hitAt } = prime;
  const play = fx?.manifest.items ? familiarPlay(prime, kit, fx, shapes) : null;
  const until = Math.max(play?.end ?? 0, times.end, ...hitAt);
  const actors = play ? kit.standing() : [], swings = play ? attacksAround(kit, play.start, times.held) : null;
  const { svg, kinds, end } = kit.playPicture({ ...shapes, screen: true, actors, swings, until, ...play });
  const shown = { svg, kinds, damage, facts, start: play?.start, end };
  return familiarKit.familiarDetail(style, star, shown);
}

const TABLE_HEAD = tableHead([
  ["Prime Familiar", "its Attribute, Battle and Weapon familiars, and the element of every hit"],
  ["Text", "the game's skill text at this star, and at Immortal each familiar's contract skill"],
  ["Damage", "the whole cast's damage, every hit counted, in % of ATK, and under it how it adds up; before Familiar "
    + "DMG and Skill Proficiency", "r"],
  ["Range", "how far ahead of you it can hit, in world units, for the scenario above"],
  ...timingHeads("from the cast to the last hit's wait (PO: from the hold, its finish effect included), with its hits "
    + "at this star under it"),
]);

function primeRow(page, prime, isFirstOfElement) {
  const { attribute, environment, parts, name, style } = prime;
  const ids = parts.map(familiar => familiar.Id), id = ids.join("-");
  const damage = totalDamage(page, prime), range = familiarRange(prime, page.kit);
  const far = farthest(shapesOf(range.shapes.reach, environment));
  const element = `<span class="el e${attribute.TypeIndex}">${escapeHtml(page.elementName(attribute))}</span>`;
  const cls = isFirstOfElement ? "sr first" : "sr";
  return `<tr class="${cls}" id="sk-${id}" data-id="${id}" data-fams="${ids.join(" ")}">`
    + `<td class="tog" title="see it play, with its timeline and exact numbers">▸</td>`
    + `<td class="ic pfc">${primePicture(prime)}</td>`
    + `<td class="name"><b>${escapeHtml(name)}</b>${under(element)}</td>`
    + `<td class="des">${skillText(page, prime)}</td>`
    + damage.cell
    + `<td class="n">${+far.toFixed(1)}</td>`
    + `${page.familiarKit.timingCells(style, page.star)}</tr>`
    + `<tr class="detail hide" data-for="${id}"><td colspan="8">`
    + `${primeDetail(page, prime, range, damage.facts)}</td></tr>`;
}

// the rows of the Prime Familiars the settings let through, by element, then style, then weapon
function primeRows(page) {
  const { settings } = page;
  const picked = (list, id) => +id ? list.filter(familiar => familiar.Id === +id) : list;
  const styles = picked(page.styles, settings.style), weapons = picked(page.weapons, settings.weapon);
  const rows = [];
  for (const attribute of picked(page.attributes, settings.element)) {
    let isFirstOfElement = true;
    for (const style of styles) {
      for (const weapon of weapons) {
        rows.push(primeRow(page, primeFamiliar(page, attribute, style, weapon), isFirstOfElement));
        isFirstOfElement = false;
      }
    }
  }
  return rows;
}

// the bar: Star, Element, Style and Weapon pickers, the scenario
function settingsBar({ settings, text, stars, star, attributes, styles, weapons, name, elementName, kit }, count) {
  const option = (value, isPicked, html) => `<option value="${value}"${isPicked ? " selected" : ""}>${html}</option>`;
  const select = (setting, label, title, options) =>
    `<label title="${title}">${label} <select autocomplete="off" data-setting="${setting}">${options}</select></label>`;
  const familiarSelect = (setting, label, title, familiars, nameOf) =>
    select(setting, label, title, option(0, false, "All") + familiars.map(familiar =>
      option(familiar.Id, +settings[setting] === familiar.Id, escapeHtml(nameOf(familiar)))).join(""));
  const starName = row => `${escapeHtml(String(text("DEMON_STAR")).replace("{0}", row.Level))} · `
    + escapeHtml(text(`MAIN_GRADE_${row.Grade}`));
  return [
    `<div class="skbar">`,
    select("star", "Star",
      "the familiars' star: it sets the hit count, the range, the ATK % and the element's multiplier",
      stars.map(row => option(row.Level, row === star, starName(row))).join("")),
    familiarSelect("element", "Element", "the Attribute familiar: the skill's element", attributes,
      attribute => `${name(attribute)} · ${elementName(attribute)}`),
    familiarSelect("style", "Style", "the Battle familiar: the skill's style, its hits and timing", styles, name),
    familiarSelect("weapon", "Weapon", "the Weapon Familiar: the skill's range and ATK %", weapons, name),
    kit.scenarioSelect(),
    `<span class="dim">${count} of ${styles.length * attributes.length * weapons.length}</span>`,
    `</div>`,
  ].join("\n");
}

// the whole preview as the builder draws it and skills.js redraws it: the timing rules, the bar, the table
export function drawFamiliars(model, settings, text) {
  const page = createPage(model, settings, text), rows = primeRows(page);
  const rules = (model.timing.familiars.rules ?? []).map(rule =>
    `<li>${page.secondsIn(escapeHtml(rule))}</li>`).join("");
  return `<ul>${rules}</ul>\n${settingsBar(page, rows.length)}\n`
    + `<table class="sk fam">${TABLE_HEAD}<tbody>${rows.join("")}</tbody></table>`;
}
