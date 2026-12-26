// The tables of a Skills article: Attacks and Buffs, a row for each skill, which opens into its preview and its facts.
//
// Every number is written one way: 12,345%, 0.86s, 5.3 (a distance). A row rounds times to 0.01 s and distances to 0.1;
// its drop-down has them exact, and how the total adds up. What holds for nearly every skill is said once, over the
// tables (the articles' words): it waits for another skill's animation, its cooldown starts at the cast, and it needs
// no enemy near. Only a skill that differs says so.
//
// A skill here is as skill-preview.mjs prepares it (prepareSkill). page: { model, text, clock, number, skills }.
import { escapeHtml, picture, imageUrl, fact, factGroup, under } from "./shared.mjs";
import { animationParts, hitTitle, hitWords, roundEnd, timingWords } from "./skill-actions.mjs";
import { dropDown, legend } from "./skill-drawing.mjs";
import { flashes, slashes } from "./skill-common.mjs";
import { basicAttacks, running, slayer, spawnedEffects } from "./skill-effects.mjs";
import { enemiesReached, farthest, reachText, shapesOf, spreadSpots } from "./skill-range.mjs";
import { playPicture } from "./skill-stage.mjs";
import { hasTimeline, hitGroups, timeline, timelineEnd } from "./skill-timing.mjs";
import { PASSIVE, attackSpeedOf, skillText, trigger, valueCell, valueFacts } from "./skill-values.mjs";

const SKILL_TYPES = ["Active", "Buff", "Passive"];  // SkillType
const ACTIVE = 0, DELAY = 6;  // SkillType; ActiveType
// the game's icon keys, by DmgType
export const ICON_ELEMENTS = { 0: "None", 1: "Fire", 2: "Water", 3: "Wind", 4: "Earth" };
// the outline the game draws around a skill's icon, by grade, drawn at EDGE_SCALE of its size, centred on the 36 px
// icon (a 54 px frame to 40 px)
export const EDGE_SCALE = 40 / 54;

// a skill's icon: the key the game gives it, "<element><TypeIndex:D2>"
export const iconKey = skill => `${ICON_ELEMENTS[skill.dmgType]}${String(skill.TypeIndex).padStart(2, "0")}`;
const isPassive = skill => skill.skillType === PASSIVE;
// whether another skill's lock doesn't stop it (a passive's stops none)
const ignoresLock = skill => isPassive(skill) || skill.AnimationNumber === 0;

// ------------------------------------------------------------------------------------------------------ cells
const cell = (html, cls = "n") => html === null ? null : `<td class="${cls}">${html}</td>`;
// a link to another page opens a new tab (page.mjs linkTargets; written here too, as skills.js redraws these)
const linkOut = (key, html, title = "") =>
  `<a href="/${key}" target="_blank" rel="noopener"${title ? ` title="${title}"` : ""}>${html}</a>`;

// a skill's icon in its grade's outline
function iconCell({ model, text }, skill) {
  const path = model.icons[skill.karma?.icon ?? iconKey(skill)];
  if (!path) return `<td class="ic"></td>`;
  let outline = "";
  if (model.edges[skill.Grade]) {
    const [file, width, height] = model.edges[skill.Grade];
    const size = `width:${width * EDGE_SCALE}px;height:${height * EDGE_SCALE}px`;
    outline = `<img class="edge" alt="" src="${escapeHtml(imageUrl(file))}" style="${size}">`;
  }
  return `<td class="ic"><span>${picture(path, "", text(skill.SkillName))}${outline}</span></td>`;
}

function nameCell({ model, text }, skill) {
  const { karma, dmgType, awakening, maxAwakening, action } = skill;
  const about = [
    escapeHtml(SKILL_TYPES[skill.skillType] ?? ""),
    karma && linkOut("karma", escapeHtml(karma.grade), "its Karma version: from this Karma grade on"),
    model.event && `<span class="el e${dmgType}">${escapeHtml(model.elementNames[dmgType])}</span>`,
    maxAwakening > 0
      && `<span title="Skill Awakening shown, of its most">awakening ${awakening}/${maxAwakening}</span>`,
  ];
  const [type, ...others] = about;
  const press = action.press ? ` <span class="press">(${action.press})</span>` : "";
  return `<td class="name"><b class="g${skill.Grade}">${escapeHtml(text(skill.SkillName))}</b>${press}`
    + `<span class="sub">${[type, ...others.filter(Boolean)].join(" · ")}</span></td>`;
}

// when it casts, and the mana it costs
function castsCell(page, skill) {
  const casts = trigger(page, skill), mana = skill.action.mana ?? skill.MpCost;
  return casts || mana ? cell((casts ?? "") + under(mana && `${mana} MP`, "sub mp")) : null;
}

// how far ahead of you it can hit, one number, and what kind of reach it is
const REACH_KINDS = { ray: "line", chain: "line", spread: "random spots", circle: "circle", sweep: "moving box",
  box: "one spot", target: "1 enemy" };
const toTenths = far => +far.toFixed(1);
function rangeCell(page, { action, environment }) {
  if (action.rides) return `<td>${escapeHtml(action.rides)}</td>`;
  const shapes = shapesOf(action, environment), far = farthest(shapes);
  if (!far) return null;
  return cell(toTenths(far) + under(REACH_KINDS[shapes[0].kind]));
}

// Its times: its animation, its skill lock, its time stops (start → end). Under one that scales with
// attack speed, the attack speed it is for; a dash's are the longest they can be
function timeCell({ clock }, { action }, spans) {
  const { speed, timeOf, roundSeconds } = clock, atMost = action.contact ? "up to " : "";
  const shown = spans.map(times => times.map(time => roundSeconds(timeOf(time))).join(" → ")).join("<br>");
  return cell(atMost + shown + under(/\{/.test(spans.join()) && speed));
}
// a passive has only an animation, if it shows anything; the copying skill (Phantom) has the copied one's times
const timesOf = cellOf => (page, skill) => {
  if (isPassive(skill) && !(cellOf === animation && skill.action.effect)) return null;
  return skill.action.copies ? cell("the copied<br>skill's") : cellOf(page, skill);
};
function animation({ clock: { speed, timeOf, roundSeconds } }, { action }) {
  if (action.effect === Infinity) return cell("always on");
  // the attack speed ends the line of the part that scales, so the rest goes on one of its own
  const parts = animationParts(action).map(time =>
    roundSeconds(timeOf(time)) + under(typeof time === "string" && speed));
  return cell((action.contact ? "up to " : "") + parts.join("+ "));
}
const animationCell = timesOf(animation);
const lockCell = timesOf((page, skill) => timeCell(page, skill, [[skill.action.skillLock ?? 0]]));
const duringCell = (page, skill) => cell(ignoresLock(skill) ? `<span class="free">plays</span>` : "waits");
const stopCell = timesOf((page, skill) => {
  const stops = (skill.action.seg ?? []).filter(span => span.k === "stop").map(({ a, b }) => [a, b]);
  return stops.length ? timeCell(page, skill, stops) : null;
});

function eventsCell({ model }, skill) {
  const events = (model.seasons[skill.Id] ?? []).map(({ name, bingo, active }) =>
    linkOut(bingo ? "bingo-events" : "skill-events", escapeHtml(name))
    + (active ? `<span class="tag now">now</span>` : ""));
  return cell(events.join("<br>") || null);
}

// ------------------------------------------------------------------------------------------------------ table
// The columns: a cell is null where the skill has nothing for it. total: the total's column name
function columnsOf({ model, settings }, total) {
  const columns = [
    { head: "", cell: () => `<td class="tog" title="see it play, with its timeline and exact numbers">▸</td>` },
    { head: "", cell: iconCell },
    { head: "Skill", title: "its name in its grade's colour, and its kind; the Skill Awakening shown, of its most",
      cell: nameCell },
    { head: "Text", title: "the game's skill text, filled in at that level",
      cell: (page, skill) => cell(skillText(page, skill), "des") },
    { head: total, cls: "r",
      title: `at ${settings.level === null ? "the max level" : `Lv. ${settings.level}`} and the Skill Awakening shown: `
      + "an attack's every strike on one enemy added up, in % of ATK, a buff at its most stacks; under it how it adds "
      + "up (a hit × the hits × the Skill Awakening bonus) and how long it lasts", cell: valueCell },
    { head: "Casts", title: "when it casts, or when a passive acts, and the mana (MP) a cast costs", cell: castsCell },
    { head: "Range", title: "how far ahead of you it can hit, in world units, for the scenario "
      + "above", cell: rangeCell },
    { head: "Animation", title: "how long your Slayer's move plays, or the skill itself when it has none; "
      + "what attack speed doesn't shorten stands apart", cell: animationCell },
    { head: "Skill lock", title: "how long no other skill that waits can be cast after it", cell: lockCell },
    { head: "During<br>other skills", title: "during another skill's lock: whether it waits for its end or plays "
      + "anyway", cell: duringCell },
    { head: "Time stop", title: "when the game's time stands still, from the cast: start → end", cell: stopCell },
  ];
  if (model.event) {
    columns.push({ head: "Events", title: "the skill events it was in; now: the one running", cell: eventsCell });
  }
  return columns;
}

// a table of skills; a column none of them has anything for is left out
function skillTable(page, skills, total) {
  const columns = columnsOf(page, total).filter(({ head, cell: cellOf }) =>
    !head || skills.some(skill => cellOf(page, skill) !== null));
  return rowsTable(columns, skills.map(skill => {
    // a Karma version and a second press have their own rows
    const id = [skill.Id, ...skill.karma ? ["karma"] : [], ...skill.second ? [skill.action.press] : []].join("-");
    const cells = columns.map(({ cell: cellOf }) => cellOf(page, skill) ?? `<td class="dim">–</td>`);
    return { id, cls: isPassive(skill) ? " passive" : "", cells, drop: detail(page, skill, total) };
  }));
}
// a table of columns ({ head, title, cls }) and rows ({ id, cls, cells, drop }: its drop-down), each opening on a click
export function rowsTable(columns, rows) {
  const heads = columns.map(({ head, title, cls }) =>
    `<th${cls ? ` class="${cls}"` : ""}${title ? ` title="${escapeHtml(title)}"` : ""}>${head}</th>`);
  const drawn = rows.map(({ id, cls = "", cells, drop }) =>
    `<tr class="sr${cls}" id="sk-${id}" data-id="${id}">${cells.join("")}</tr>`
      + `<tr class="detail hide" data-for="${id}"><td colspan="${columns.length}">${drop}</td></tr>`);
  return `<table class="sk"><thead><tr>${heads.join("")}</tr></thead><tbody>${drawn.join("")}</tbody></table>`;
}

// an attack: it deals damage itself, or its other press does (Rave's charge). A cast starts its hits, it copies a skill
// (Phantom), it has an
// AttackSkillType, or its text puts a filled value before "% damage / DMG / of ATK" (not "+N% damage", a buff)
const DAMAGE = /(^|[^+])\{\d(?::[^}]*)?\}\s*%\s*(damage|dmg|of (their |its )?atk|of its damage|splash|earth dmg)/i;
const isAttack = ({ text }, { action, AttackSkillType, SkillSpecificDes }) =>
  !!(action.hits.some(hit => hit.at) || action.press || action.copies || AttackSkillType > 0
    || DAMAGE.test(text(SkillSpecificDes)));

// two tables, Attacks and Buffs, each by grade then Id
export function skillTables(page) {
  const order = (one, other) => one.Grade - other.Grade || one.Id - other.Id || !!one.karma - !!other.karma;
  const section = (id, name, skills, total) => {
    const heading = `<h2 id="${id}">${name} <small>${skills.filter(skill => !skill.second).length}</small></h2>`;
    return skills.length ? [heading + skillTable(page, skills.sort(order), total)] : [];
  };
  const attacks = page.skills.filter(skill => isAttack(page, skill));
  const buffs = page.skills.filter(skill => !isAttack(page, skill));
  return [...section("attacks", "Attacks", attacks, "Damage"),
    ...section("buffs", "Buffs", buffs, "Effect")].join("\n");
}

// ------------------------------------------------------------------------------------------------ the drop-down
const RUN_SECONDS = 4;  // how long a run without an end plays
// when a skill's effect ends, if it does
function timeEnds({ seg = [] }, { timeOf }) {
  const spans = seg.filter(span => span.k === "anim");
  return spans.length ? Math.max(...spans.map(span => timeOf(span.b))) : null;
}
// the Slayer fighting on around a skill's own move, from `free` on: basic attacks, at the speed the skill gives (from
// its first hit, when it takes one: Waterspout's block); or running, for a skill that leaves a trail (fx.json)
function fighting({ model: { fx, timing }, clock }, skill, groups, free) {
  const { trail } = fx.map.skills[skill.Id] ?? {}, end = roundEnd(timing.swings, free, clock.speedFactor);
  if (trail) {
    const speed = trail.speed * (1 + skill.value * (skill.Range || 1) / 100);
    const until = timeEnds(skill.action, clock) ?? Infinity;
    const runs = running(fx, { ...trail, speed, from: free, until });
    return { runs, swings: null, end: RUN_SECONDS };
  }
  const more = attackSpeedOf(skill), [first] = groups.flat();
  const attacks = basicAttacks(fx, timing, clock,
    more && { from: first?.t ?? free, speedFactor: clock.withAttackSpeed(more) });
  return { runs: [], end, swings: { items: attacks.items, until: until => attacks.between(free, until),
    strikes: until => attacks.strikes(free, until) } };
}
// the flash of its cast and the slashes of its move; none while the Slayer is out of sight
function castMarks({ model: { fx }, clock: { timeOf } }, { action, dmgType }, actors) {
  const isHidden = time => actors.some(({ hide, t0 }) => hide && t0 <= time && time < hide);
  const drawn = (action.slashes ?? []).map(({ at, slash }) => ({ t: timeOf(at), slash }))
    .filter(({ t }) => !isHidden(t));
  const element = dmgType ? ICON_ELEMENTS[dmgType] : "";
  return [...slashes(fx, drawn), ...flashes(fx, element, action.flash === undefined ? [] : [timeOf(action.flash)])];
}
// a row's drop-down: the skill playing (the Slayer's motion and its effects) with its hitboxes over it, and the
// timeline under them, on one clock; its facts beside them
function detail(page, skill, total) {
  const { model, clock } = page, { fx, range } = model, { action, environment } = skill;
  const groups = hitGroups(action, clock), spots = spreadSpots(skill.Id, action, environment, groups);
  const enemies = enemiesReached(shapesOf(action, environment), environment), check = castCheck(skill);
  const effects = fx ? spawnedEffects(fx, skill, { groups, spots, enemies, environment, clock }) : [];
  const placed = effects.filter(effect => effect.item), actors = fx ? slayer(fx, skill, model.timing, clock) : [];
  const { tall, trail } = fx?.map.skills[skill.Id] ?? {};
  const { runs = [], swings = null, end: fought = 0 } = fx
    ? fighting(page, skill, groups, clock.timeOf(action.slayerLock ?? 0)) : {};
  const over = fx ? castMarks(page, skill, actors) : [];
  const plays = placed.length > 0 || over.length > 0 || trail || actors.some(actor => actor.role === "act");
  // one round of the Slayer's attacks, when they are all that moves
  const until = Math.max(timelineEnd(action, clock), placed.length || action.seg?.length ? 0 : fought);
  const play = { reach: action, check, environment, groups, spots, placed, actors: [...runs, ...actors], swings,
    over, against: action.against, until, tall };
  const stage = !action.copies && (fx || action.draw.length) ? playPicture({ range, fx, clock }, play) : null;

  const kinds = [...stage?.kinds ?? [], ...(action.seg ?? []).map(span => span.k), ...groups.length ? ["hit"] : []];
  const end = stage?.end ?? until;
  let nothing = "";  // why nothing plays
  if (action.copies) nothing = "It plays the copied skill's animation and effects.";
  else if (!plays && effects.length) nothing = "Its effect can't be shown here.";
  else if (!plays && !groups.length) nothing = "It shows nothing of its own on screen.";
  const pictures = (stage?.svg ?? "") + (hasTimeline(action) ? timeline(action, clock, end) : "")
    + (kinds.length ? legend(kinds) : "");
  return dropDown({ end, pictures, facts: factsOf(page, skill, total, nothing) });
}

// the cast check: an Active skill that is no Delay skill refuses a cast with no enemy within AD + its AttackDistance,
// when that is above 0
const castCheck = skill => skill.skillType === ACTIVE && skill.activeType !== DELAY && skill.AttackDistance > 0
  ? skill.AttackDistance : null;
// what it needs to cast ("" for nothing)
function needs({ clock }, skill) {
  const { action, environment } = skill, check = castCheck(skill);
  if (action.copies) return escapeHtml(action.rides);
  return check === null ? "" : `an enemy within ${reachText(`[[AD+${check}]]`, environment, clock)} to cast`;
}

// its range in full, where the row's is rounded
function fullRange({ action, environment }) {
  const far = farthest(shapesOf(action, environment)), full = +far.toFixed(3);
  return toTenths(far) === full ? "" : `up to ${full} ahead`;
}

// the same facts for every skill that casts, a buff that takes no time too; a passive's
function timingFacts({ timeOf }, skill, said) {
  const { action } = skill, { anim, charge, skillLock, slayerLock, stop } = timingWords(action);
  // the Slayer moves on before its end
  const isCut = timeOf(action.anim ?? 0) > timeOf(action.slayerLock ?? 0) + 0.001;
  const during = said("During other skills", ignoresLock(skill) ? "plays, whatever their lock"
    : "waits for their lock");
  if (isPassive(skill)) return [said("Animation", action.effect ? anim : ""), during];
  const times = action.copies ? [said("Its times", "the copied skill's")] : [
    said("Animation", anim + (isCut ? ", its end cut off" : "")),
    said("Charge", charge),
    said("Skill lock", skillLock), said("Slayer lock", slayerLock), said("Time stop", stop)];
  return [...times, during];
}
const NO_NEWS = [undefined, "at the cast"];  // when nearly every skill's cooldown starts
// a hit's facts: the same names for every hit of every skill
const HIT_FACTS = [["Damage", "damage"], ["How many", "count"], ["When", "when"], ["Where", "where"],
  ["Area", "area"], ["Hits", "who"], ["Also", "also"]];
// What a skill adds up to, then each of its hits, then its timing and what it needs, each thing once; total: the
// total's name; nothing: why its preview shows nothing playing ("": it does)
function factsOf(page, skill, total, nothing) {
  const { clock } = page, { action, environment } = skill;
  // words with distances ([[ ]]) or times in them
  const said = (name, words) => fact(name, words && (/\[\[/.test(words) ? reachText(words, environment, clock)
    : clock.timeAtSpeed(words)));
  const hits = action.hits.map(hit => {
    const words = hitWords(hit, action);
    return factGroup(escapeHtml(hitTitle(hit)), HIT_FACTS.map(([name, key]) => said(name, words[key])));
  });
  return [
    nothing && `<div class="dim">${nothing}</div>`,
    valueFacts(page, skill, total),
    ...hits,
    factGroup("Timing", [
      ...timingFacts(clock, skill, said),
      said("Cooldown starts", NO_NEWS.includes(action.cd) ? "" : action.cd), said("Note", action.notes),
    ]),
    factGroup("Reach", [
      fact("Needs", needs(page, skill)), fact("Range", fullRange(skill)),
      fact("Hits", !action.copies && !action.hits.length && action.rides && escapeHtml(action.rides)),
    ]),
  ].filter(Boolean).join("");
}
