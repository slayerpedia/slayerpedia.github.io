// The interactive previews of the Skills articles and of Familiar Skills, for skills.mjs: the model each is drawn from
// (assets/previews/skill-preview.mjs and familiar-preview.mjs say what is in it), and the drawn html with that model
// after it.
import { DEFAULT_SETTINGS, drawSkills, iconKey } from "../assets/previews/skill-preview.mjs";
import { drawAttacks } from "../assets/previews/attack-preview.mjs";
import { drawFamiliars } from "../assets/previews/familiar-preview.mjs";
import { isCommonPicture } from "../assets/previews/skill-common.mjs";

export const EVENT_SKILL_OPEN_TYPE = 3;  // SkillBaseData.skillOpenType of a skill only an event gives
const NO_ELEMENT = 0;          // DmgType: the Immortal skills
const SKILL_ENFORCE = [6, 7];  // SkillMasteryNodeData.UpgradeType: the nodes that raise a skill's Skill Awakening
const SLAYER_IDLE = 1;         // the Animator state of the Slayer standing by
// the outline the game draws around a skill's icon, by grade (UsefulManager.SkillEdgeImg): [picture, width, height]
const EDGE_FOLDER = "data/_sharedassets0.assets";
export const EDGES = [["SkillEdge", 64, 64], ["SkillEdge_High", 54, 55], ["SkillEdge_Rare", 54, 55],
  ["SkillEdge_Epic", 54, 55], ["SkillEdge_Legend", 54, 56], ["SkillEdge 2", 60, 62], ["SkillEdge 4", 60, 63]]
  .map(([name, width, height]) => [`${EDGE_FOLDER}/${name}.png`, width, height]);
// the Karma versions of Rave and Mantra, each under its skill: once the Karma grade-2 reward of their side is taken the
// game shows the Karma icon and text (the skill's own values and timing)
const KARMA_SKILLS = [{ id: 45, icon: "None10", grade: "KARMA_GRADE_LIGHT" },
  { id: 46, icon: "None11", grade: "KARMA_GRADE_DARK" }];
const KARMA_GRADE = 2;

// what the previews read of SkillBaseData, and of a picture in the Prime Familiars' manifest
const SKILL_COLUMNS = ["Id", "dmgType", "TypeIndex", "SkillName", "SkillSpecificDes", "Grade", "MaxLevel",
  "skillOpenType", "skillType", "activeType", "MpCost", "InitValue", "upgradeValue", "ActiveNeedValue", "Range",
  "Duration", "AttackDistance", "AnimationNumber", "AttackSkillType", "AdditionalValue"];
const PICTURE_FIELDS = ["file", "w", "h", "W", "H", "r", "s", "x0", "y1", "k", "b", "ms", "seq", "loop", "seen"];
const picked = (row, columns) => Object.fromEntries(columns.map(column => [column, row[column]]));
const filterEntries = (object, keep) => Object.fromEntries(Object.entries(object).filter(keep));

// source: createSkills' own arguments, with timing, range, actions and elementNames
export function createPreviews(source) {
  const { gameText, readData, requireTable, locale, timing, range, actions, elementNames } = source;
  // the previews' pictures (the Slayer's motions and the skills' effects), when the data has them
  const map = readData("skills/fx.json"), manifest = readData("skills/manifest.json");
  const fx = map && manifest ? { map, manifest, folder: "skills" } : null;

  function skillsModel({ element, event }) {
    const skills = skillRows(source, element, event), ids = new Set(skills.map(row => row.Id));
    return {
      locale, event: !!event, fx: fxOf(fx, ids),
      timing: { F: timing.F, states: fx ? timing.states : undefined, swings: timing.swings }, range,
      actions: filterEntries(actions, ([id]) => ids.has(+id)), skills,
      masteryMax: awakeningTops(requireTable("SkillMasteryNodeData")),
      factors: requireTable("SkillMasteryAttackSkillFactorData").map(row => ({ ...row })),
      seasons: event ? seasonsOf(source, ids) : {}, icons: iconsOf(skills, source.articleFacts("skills").icons),
      edges: { ...EDGES }, elementNames,
    };
  }
  // the Slayer's three swings; odds: a row for each last swing, the odds of each next one
  function attacksModel(odds) {
    const { swings, states, F } = timing;
    return { locale, event: false, fx: fightingFx(fx, swings), timing: { F, states, swings }, range,
      picks: swingPicks(odds), actions: {}, skills: [], masteryMax: {}, elementNames };
  }
  // every star's rows, since the star is a setting
  function familiarsModel() {
    const base = requireTable("DemonBaseData").map(row => picked(row, ["Id", "DemonTypes", "TypeIndex"]));
    const rows = requireTable("DemonSkillData").map(row => ({ ...row }));
    return {
      locale, event: false, fx: familiarFx(fx, timing.swings),
      timing: { F: timing.F, familiars: timing.familiars, swings: timing.swings }, range,
      actions: {}, skills: [], masteryMax: {}, factors: [], seasons: {}, icons: {}, edges: {},
      elementNames, familiars: { base, rows, awakening: contractValues(requireTable) },
    };
  }

  // A preview at the default settings, and its model for the browser's redraws. The model carries the game's text the
  // drawing read and names the pictures it showed, so the build keeps them; otherSettings: more settings to draw, for
  // the text and pictures only they show
  function preview(kind, draw, model, otherSettings = []) {
    const text = {}, pictures = new Set();
    const [html] = [DEFAULT_SETTINGS, ...otherSettings].map(settings => {
      const drawn = draw(model, settings, key => text[key] = gameText(key));
      for (const [, path] of drawn.matchAll(/ src="(\/images\/[^"]+)"/g)) pictures.add(path);
      return drawn;
    });
    // no "<" in the JSON, to end its script block early
    const json = JSON.stringify({ ...model, pictures: [...pictures], text }).replace(/</g, "\\u003c");
    return `<div class="skp" data-skill-preview="${kind}">\n${html}\n</div>\n`
      + `<script type="application/json" data-skill-model>${json}</script>`;
  }
  const skillPreview = spec => preview("skills", drawSkills, skillsModel(spec));
  const attackPreview = odds => preview("attacks", drawAttacks, attacksModel(odds));
  function familiarPreview() {
    const model = familiarsModel();
    const stars = model.familiars.rows.map(row => row.Level).sort((one, other) => one - other);
    return preview("familiars", drawFamiliars, model, stars.map(star => ({ ...DEFAULT_SETTINGS, star })));
  }
  return { skillPreview, attackPreview, familiarPreview };
}

// a familiar's Id → its contract skill's values
export const contractValues = requireTable =>
  Object.fromEntries(requireTable("DemonImmortalSkillData").map(row => [row.Id, row.SkillValue]));

// ------------------------------------------------------------------------------------------- a model's skills
// the SkillBaseData rows of an element, or of the event skills; after the Immortal ones the Karma versions
function skillRows({ gameText, hasText, requireTable }, element, event) {
  const isEvents = row => row.skillOpenType === EVENT_SKILL_OPEN_TYPE;
  const rows = requireTable("SkillBaseData").filter(row => event ? isEvents(row)
    : !isEvents(row) && row.dmgType === element).map(row => picked(row, SKILL_COLUMNS));
  if (event || element !== NO_ELEMENT) return rows;
  const karmaRows = KARMA_SKILLS.flatMap(({ id, icon, grade }) => {
    const skill = rows.find(row => row.Id === id), textKey = `${skill?.SkillSpecificDes}_KARMA`;
    if (!skill || !hasText(textKey)) return [];
    const karma = { icon, grade: String(gameText(grade)).replace("{0}", KARMA_GRADE) };
    return [{ ...skill, SkillSpecificDes: textKey, karma }];
  });
  return [...rows, ...karmaRows];
}
// a skill's AttackSkillType → its Skill Awakening most: the count of its nodes
function awakeningTops(nodes) {
  const tops = {};
  for (const { AttackSkillType: type, UpgradeType } of nodes) {
    if (type && SKILL_ENFORCE.includes(UpgradeType)) tops[type] = (tops[type] ?? 0) + 1;
  }
  return tops;
}
// an event skill's Id → the skill events it was in
function seasonsOf({ requireTable, eventNames }, ids) {
  const names = eventNames(), seasons = {};
  for (const { SkillIndex, EventType, Active: active } of requireTable("SeasonSkillBaseData")) {
    for (const id of SkillIndex.filter(skillId => ids.has(skillId))) {
      (seasons[id] ??= []).push({ name: names.skillTitle(EventType), bingo: names.isBingo(EventType), active });
    }
  }
  return seasons;
}
// the picture path of each skill's icon key
function iconsOf(skills, files) {
  const keys = skills.map(skill => skill.karma?.icon ?? iconKey(skill)).filter(key => files[key]);
  return Object.fromEntries(keys.map(key => [key, files[key]]));
}

// ----------------------------------------------------------------------------------------------- the pictures, cut
// the pictures cut to some skills: which effects they spawn, and the manifest's of those and of the Slayer
function fxOf(fx, ids) {
  if (!fx) return null;
  const { map, manifest: { states, items, looks = {} }, folder } = fx;
  const mine = bySkill => filterEntries(bySkill, ([id]) => ids.has(+id)), skills = mine(map.skills);
  const effects = new Set(Object.values(skills).flatMap(skill => skill.fx.map(effect => effect.p)));
  const shown = filterEntries(items, ([name]) =>
    name.startsWith("slayer ") || isCommonPicture(name) || effects.has(name.split(" ")[1]));
  return { folder, map: { skills }, manifest: { states, items: shown, looks: mine(looks) } };
}
// how often each swing is picked, in %, from the odds after each last swing: { after: [after the first …], average }
function swingPicks(odds) {
  const chances = odds.map(row => row.map(part => part / row.reduce((sum, each) => sum + each, 0)));
  let shares = odds.map(() => 1 / odds.length);
  for (let swing = 0; swing < 200; swing++) {  // swing after swing, until the shares no longer change
    shares = shares.map((_, next) => shares.reduce((sum, share, last) => sum + share * chances[last][next], 0));
  }
  return shares.map((share, next) => ({ after: chances.map(row => 100 * row[next]), average: 100 * share }));
}
// the Slayer standing by and swinging, and what every fight shows; isMore(name): whether another picture is kept too
function fightingFx(fx, swings, isMore = () => false) {
  if (!fx) return null;
  const { items, states } = fx.manifest;
  const own = [SLAYER_IDLE, ...swings.map(swing => swing.state)].map(state => [state, states[state]]);
  const names = new Set(own.map(([, name]) => name));
  const shown = Object.entries(items).filter(([name]) => names.has(name) || isCommonPicture(name) || isMore(name));
  const kept = shown.map(([name, item]) => [name, isCommonPicture(name) ? item : picked(item, PICTURE_FIELDS)]);
  return { folder: fx.folder, map: { skills: {} },
    manifest: { states: Object.fromEntries(own), items: Object.fromEntries(kept) } };
}
// that and the Prime Familiars' pictures and motion
function familiarFx(fx, swings) {
  if (!fx?.manifest.tracks) return null;
  const { tracks, trackFps, places } = fx.manifest;
  const fighting = fightingFx(fx, swings, name => name.startsWith("fam "));
  return { ...fighting, manifest: { ...fighting.manifest, tracks, trackFps, places } };
}
