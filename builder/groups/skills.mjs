// What the wiki shows of skills, familiars and spirits, for the articles that show it: the Skills group's articles,
// Familiars and Spirits. What each skill does is skills/actions.json's, the familiars' and spirits' timings
// skills/timing.json's, the scenarios (where the enemies stand) skills/range.json's.
//
// The pages are interactive. Each preview (a Skills article's, the Familiar Skills article's) is drawn here at the
// default settings, as plain html a reader with no script sees whole, and carries the data to draw it again: a
// <script type="application/json" data-skill-model> block next to it (skill-models.mjs). assets/previews/skills.js,
// which build.mjs adds to every page that has a skill table, reads that block and redraws the preview with the same
// code (assets/previews/skill-preview.mjs, attack-preview.mjs and familiar-preview.mjs) when a setting changes, plays
// the diagrams and opens a row
// on a click. A page needs nothing more than to call a helper below.
//
// helpers.skills() gives:
//   actionOf(skill)          what a SkillBaseData row's skill does before any Skill Awakening (the press that hits, of two)
//                            (assets/previews/skill-actions.mjs), each of its hits with its title and its words
//   skillPreview({ element, event })  the whole interactive preview of a Skills article: its settings bar and its
//                            tables of attacks and buffs; element is a DmgType (1 Fire, 2 Water, 3 Wind, 4 Earth, 0
//                            Immortal), event the event skills'. Put it on a line of its own in the article's Markdown
//   attackPreview(odds)      the Basic Attacks article's: its settings bar and its table of the Slayer's three swings;
//                            odds: after each swing, the odds of each next one. On a line of its own too
//   familiarPreview()        the Familiar Skills article's: timing.json's rules as a list, its bar (star, element,
//                            style, weapon, scenario) and its table of the 64 Prime Familiars, each row opening on a
//                            click into its hitboxes and timeline; on a line of its own in the article's Markdown
//   seconds(text)            a hand-written text's times ("0.2 s", "0 → 0.4 s", "5 seconds") in the game's own words,
//                            three decimals at most: "0.533s", "1m 30s"
//   skillIcon(skill, size)   a SkillBaseData row's icon in its grade's outline, in a line of text (size "sm": bigger)
//   skillName(skill)         its name linked to its row. The builder links a skill's name anywhere and gives every such
//                            link its icon: only needed for Rage and Phantom, which are also other things' names
//   skillLink(skill)         the href of a SkillBaseData row in its Skills article (its element's, or the event
//                            skills')
//   familiarLink(id)         the href of a Battle familiar's first Prime Familiar row in the Familiar Skills article
//   battleFamiliars()        the four Battle familiars (DemonBaseData, DemonTypes 3) with their timing text as .t
//   topStar()                the DemonSkillData row of the highest star
//   familiarTable(familiars, row, extra)  the Battle familiars' timing table at a DemonSkillData row, each row
//                            opening on a click; extra(familiar) is html under a familiar's name
//   spiritTable(rows)        the timing table of the SpiritSkill rows that stop time ("" for none)
//   hasSpiritTiming(row)     whether timing.json has the row's skill type
import { escapeHtml, imageUrl, picture, spiritIconPath, createTimes } from "../assets/previews/shared.mjs";
import { EDGE_SCALE, ELEMENT_KEYS } from "../assets/previews/skill-preview.mjs";
import { actionsAt, hitTitle, hitWords } from "../assets/previews/skill-actions.mjs";
import { createFamiliarKit } from "../assets/previews/familiar-preview.mjs";
import { EDGES, EVENT_SKILL_OPEN_TYPE, contractValues, createPreviews } from "./skill-models.mjs";

const ARTICLE_KEYS = { 1: "fire-skills", 2: "water-skills", 3: "wind-skills", 4: "earth-skills", 0: "immortal-skills" };
const WEAPON_FAMILIAR = 1, ATTRIBUTE_FAMILIAR = 2, BATTLE_FAMILIAR = 3;  // DemonBaseData.DemonTypes
const ICON_SIZE = 36;  // px, a skill's icon in the skill tables, which EDGE_SCALE is for

export function skillLink(skill) {
  const key = skill.skillOpenType === EVENT_SKILL_OPEN_TYPE ? "event-skills" : ARTICLE_KEYS[skill.dmgType];
  return `/${key}#sk-${skill.Id}`;
}

export function createSkills(source) {
  const { gameText, readData, requireTable, skillIconPath, locale } = source;
  const timing = readData("skills/timing.json"), range = readData("skills/range.json");
  const actions = readData("skills/actions.json");
  if (!timing) throw new Error("skills/timing.json is missing from the data");
  if (!range) throw new Error("skills/range.json is missing from the data");
  if (!actions) throw new Error("skills/actions.json is missing from the data");
  const { seconds, secondsIn } = createTimes(gameText, timing);
  const elementNames = Object.fromEntries(Object.entries(ELEMENT_KEYS)
    .map(([type, key]) => [type, gameText(`ATTRIBUTE_${key}`)]));
  const { skillPreview, attackPreview, familiarPreview } =
    createPreviews({ ...source, timing, range, actions, elementNames });

  // ------------------------------------------------------------------------------------------------------ skills
  // the outline over the icon is sized as in the skill tables, in percent of the icon
  function skillIcon(skill, size = "") {
    const [file, width, height] = EDGES[skill.Grade];
    const percentOf = pixels => `${Math.round(pixels * EDGE_SCALE / ICON_SIZE * 100)}%`;
    const outline = `<img class="edge" loading="lazy" alt="" src="${escapeHtml(imageUrl(file))}"`
      + ` style="width:${percentOf(width)};height:${percentOf(height)}">`;
    return `<span class="${size ? `skic ${size}` : "skic"}">${picture(skillIconPath(skill), "")}${outline}</span>`;
  }
  const skillName = skill =>
    `<a class="skl" href="${skillLink(skill)}">${escapeHtml(gameText(skill.SkillName))}</a>`;

  function actionOf(skill) {
    const presses = actionsAt(actions[skill.Id], 0, 0);
    const action = presses.find(press => press.hits.length) ?? presses[0];
    const hits = action.hits.map(hit => ({ ...hit, title: hitTitle(hit), words: hitWords(hit, action) }));
    return { ...action, hits };
  }

  // --------------------------------------------------------------------------------------------------- familiars
  const familiarsOf = type => requireTable("DemonBaseData").filter(row => row.DemonTypes === type)
    .sort((one, other) => one.TypeIndex - other.TypeIndex);
  // Familiar Skills' rows go by element, then style, then weapon (assets/previews/familiar-preview.mjs), each row's
  // id the three familiars' ids
  function familiarLink(id) {
    const [attribute] = familiarsOf(ATTRIBUTE_FAMILIAR), [weapon] = familiarsOf(WEAPON_FAMILIAR);
    return `/familiar-skills#sk-${attribute.Id}-${id}-${weapon.Id}`;
  }
  const battleFamiliars = () => familiarsOf(BATTLE_FAMILIAR)
    .map(row => ({ ...row, t: timing.familiars.styles[row.TypeIndex] ?? {} }));
  const topStar = () => [...requireTable("DemonSkillData")].sort((one, other) => other.Level - one.Level)[0];
  function familiarTable(familiars, row, extra = () => "") {
    const model = { timing, familiars: { awakening: contractValues(requireTable) } };
    const kit = createFamiliarKit({ model, text: gameText });
    const rows = familiars.map(familiar => kit.familiarRow(familiar, row, false, extra(familiar)));
    return `<table class="sk">${kit.head()}<tbody>${rows.join("")}</tbody></table>`;
  }

  // ----------------------------------------------------------------------------------------------------- spirits
  const hasSpiritTiming = row => !!timing.spirits.types[row.SkillType];
  function spiritRow(row) {
    const text = timing.spirits.types[row.SkillType];
    const words = html => secondsIn(escapeHtml(html)), allSeconds = values => values.map(seconds).join(" / ");
    const freeze = text.freeze ? `<span class="st">lasts ${allSeconds(row.SkillValues)} by skill level;
      ${allSeconds(row.SkillValues.map(value => value * row.PartnerEffect))} in the partner slot</span>` : "";
    return `<tr data-id="${row.Id}"><td class="ic">${picture(spiritIconPath(row.SpeciesIndex), "")}</td>`
      + `<td class="name"><b>${escapeHtml(gameText(row.SkillName))}</b>`
      + `<span class="sub">${escapeHtml(gameText(row.Name))}</span></td>`
      + `<td class="n">${words(text.first)}</td><td class="n">${words(text.repeats)}</td>`
      + `<td class="stop on">${words(text.stop)}${freeze}</td>`
      + `<td class="notes">${escapeHtml(text.notes)}</td></tr>`;
  }
  function spiritTable(rows) {
    const timed = rows.filter(hasSpiritTiming);
    if (!timed.length) return "";
    const head = `<thead><tr><th></th><th>Spirit skill</th><th title="counted on game time">First cast</th>
      <th>Repeats</th><th>Time stop</th><th>Notes</th></tr></thead>`;
    return `<table class="sk">${head}<tbody>${timed.map(spiritRow).join("")}</tbody></table>`;
  }

  return { actionOf, skillPreview, attackPreview, familiarPreview, seconds: secondsIn, skillIcon, skillName,
    skillLink, familiarLink, battleFamiliars, topStar, familiarTable, hasSpiritTiming, spiritTable };
}
