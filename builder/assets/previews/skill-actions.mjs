// What a skill does (skills/actions.json), and the words for it: the one place that says how a hit is written. A new
// skill needs only its entry in the data; its row, its facts, its timeline and its hitboxes all come from here.
//
// actions.json: a skill's Id → its action at Skill Awakening 0, 1 … (the last one for every level above). A skill not
// in it plays nothing and hits nothing itself. An action, all of it optional:
//   steps      its animation, in turn: { k: cutIn | anim | wait | dash | gauge | charge, s: how long }, or some steps
//              so many times over: { times, steps }
//   anim       the whole of it, the charges left out; state and speed: the Animator states it plays, and their speed
//   skillLock  how long no other skill can be cast; slayerLock: how long the Slayer can't move or strike
//   seg        the timeline's spans: { k: anim | wait | dash | charge | stop | skillLock | slayerLock, a: from, b: to,
//              label }
//   contact    seconds from a dash reaching an enemy to its hit
//   hits       see below
//   cd         when its cooldown starts, when that is not at the cast
//   effect     how much longer the skill's effect plays, for one with no move of its own (withEffect); Infinity: always
//   rides      whose hit it adds to, when it has none of its own; copies: whether it copies another skill
//   notes      what nothing else here says
//   flash      when the flash of its cast shows; slashes: { at, slash } each, when the sword swings and which slash it
//              draws; against: what the enemy already suffers in its preview (Stun)
//   then       what a second press of the same button does, another action; press: what a press is called ("strike");
//              ready: when it can be pressed, in words; mana: 0 for a press that costs none
// A hit:
//   name       one of them ("small pillar")
//   at         when it comes: a list of times; when: in words, for one that no cast starts; swing: it comes with each
//              of your basic attacks (withSwings), after: so many seconds later; shown: { at, n, every }, when the
//              preview plays one that no cast starts, n a list when it differs by skill level
//   delay      seconds from then (it appears) to its damage: a list, one for each time it deals it
//   n, every   how many of them each time ("enemies": one for each enemy on the line), seconds apart
//   again      seconds until all of it comes once more
//   mult       its damage, × a hit's: a number, or a list with one for each of them; share: in words
//   shape      its hitbox (skill-range.mjs SHAPES), a list for a value that differs by skill level; also: more to draw
//   origin     where its line starts (ORIGINS)
//   flies      a moving box's { start, speed, s }; bolt: the circle { r, s } that drops on each enemy; stays: seconds
//              it can still hit
//   status     { status: Ice | Stun, s, chance (%; none: always), only: which of the hits }; burn { ticks,
//              every (s), each (%) }; onFrozen: how much more it deals to a frozen enemy, %
//   count, where, who   in words, for one the rest doesn't say
// A time is a number of seconds or a "{a}" or "{a+b}" token (skill-timing.mjs); a distance is an expression, in a text
// in [[ ]] (skill-range.mjs).
import { formatSeconds } from "./shared.mjs";

const ORIGINS = {
  you: "you", now: "where you are at that moment", cast: "where you stood at the cast",
  cutIn: "where you stood at the cast", dash: "where the dash ends",
};
const STATUSES = { Ice: "freeze", Stun: "stun" };

// What each press of a skill does at a Skill Awakening and a level (0 for Lv. 1): one action, or two
export function actionsAt(actions, awakening, level) {
  const { then, ...action } = actions?.[Math.min(awakening, actions.length - 1)] ?? {};
  return [action, ...then ? [then] : []].map(press => atLevel(press, level));
}
// an action at a level, with draw: the shapes of its hits, each once
function atLevel(action, level) {
  const shapeAt = shape => shape.map(value => Array.isArray(value) ? value[level] ?? value[0] : value);
  const shownAt = shown => ({ ...shown, n: [shown.n].flat()[level] ?? [shown.n].flat().at(-1) });
  const hits = (action.hits ?? []).map(hit => ({ ...hit, shape: shapeAt(hit.shape),
    ...hit.shown && { shown: shownAt(hit.shown) } }));
  const shapes = hits.flatMap(({ shape, also = [] }) => [...also, shape]);
  const draw = shapes.filter((shape, index) => shapes.findIndex(each => String(each) === String(shape)) === index);
  return { ...action, hits, draw };
}

// --------------------------------------------------------------------------------------------------- how many
const isPerEnemy = hit => hit.n === "enemies";
// how many of a hit one cast has (for one enemy, when each enemy gets its own)
const countOfHit = ({ at = [0], delay = [0], n = 1, again }) =>
  at.length * delay.length * (n === "enemies" ? 1 : n) * (again ? 2 : 1);
const plural = name => name + (/(?:s|sh|ch|x)$/.test(name) ? "es" : "s");
const counted = (count, name) => `${count} ${count === 1 ? name : plural(name)}`;

// a hit's damage over its count: 1 each, its multiplier, or its list of them (twice over when it comes again)
function worthOf(hit) {
  const { mult = 1, burn, again } = hit;
  const once = Array.isArray(mult) ? mult.reduce((sum, value) => sum + value, 0) * (again ? 2 : 1)
    : mult * countOfHit(hit);
  return once + (burn ? burn.ticks * burn.each / 100 : 0);  // a second hit starts its burn over, it adds none
}
// What an attack's hits add up to on one enemy: count (in hits' worth), and the words for it in the row (short: "" for
// one plain hit) and in the drop-down
export function strikes({ hits, contact }) {
  const count = +hits.reduce((sum, hit) => sum + worthOf(hit), 0).toFixed(4), [first] = hits;
  const isPlain = hits.length === 1 && !first.mult && !first.burn;
  const total = isPlain ? counted(count, first.name) : `worth ${count} hits`;
  let condition = "";
  if (hits.some(hit => hit.shape[0] === "spread")) condition = ", when every one lands on it";
  else if (contact) {
    condition = count === 1 ? ", when the dash reaches an enemy" : ", one for each that reaches an enemy";
  } else if (hits.some(hit => hit.bolt)) condition = "; any other bolt that reaches it adds one more";
  else if (hits.some(hit => hit.burn)) condition = ", the burn included";
  return { count, short: isPlain ? (count === 1 ? "" : total) : String(count), words: total + condition };
}

// ------------------------------------------------------------------------------------------------------ words
const seconds = value => `${formatSeconds(value)} s`;
const timeWords = time => typeof time === "number" ? seconds(time) : time;
const TOKEN = /^\{([\d.]+)(?:\+([\d.]+))?\}$/;  // {what scales with attack speed + what doesn't}
// a time of actions.json so many seconds later
function later(time, more) {
  if (typeof time === "number") return +(time + more).toFixed(3);
  const [, scaled, fixed = 0] = TOKEN.exec(time), sum = +(+fixed + more).toFixed(3);
  return sum ? `{${scaled}+${sum}}` : `{${scaled}}`;
}
const list = values => values.length < 2 ? values.join("") : `${values.slice(0, -1).join(", ")} and ${values.at(-1)}`;

// when a hit deals its damage
function whenWords(hit, { contact }) {
  const { at, when, delay = [0], n = 1, every, again } = hit;
  if (when) return when;
  if (contact) return `${seconds(contact)} after ${at.length > 1 ? "each" : "the"} dash reaches an enemy`;
  const times = at.flatMap(time => delay.map(wait => later(time, wait))), [first] = times;
  let words = list(times.map(timeWords));
  if (isPerEnemy(hit)) words = `${timeWords(first)}, then the next enemy's every ${seconds(every)}`;
  else if (n > 1) words = `from ${timeWords(first)}, ${seconds(every)} apart`;
  if (again) words += `; again ${seconds(again)} later`;
  // what appears first and hits a moment later; not a thing thrown at the cast
  return words + (delay.length === 1 && delay[0] && at[0] !== 0
    ? ` (${seconds(delay[0])} after ${n > 1 ? "each" : "it"} appears)` : "");
}
// where it is; whom it hits there; how big it is ("" for a line, which has no width)
function whereWords(hit, action) {
  const { shape: [kind, first, second], where, origin = action.contact ? "dash" : "you", flies } = hit;
  if (where) return where;
  switch (kind) {
    case "ray": case "chain": return `a line [[${second}]] long, from ${ORIGINS[origin]}`;
    case "spread": return `${countOfHit(hit) > 1 ? "each at " : ""}a random spot [[${first}]] … [[${second}]] ahead`;
    case "circle": return `[[${first}]] ahead`;
    case "box": return "on the first enemy in reach, where it stood at the cast";
    case "sweep": return `flies ahead from ${flies.start}, ${flies.speed} a second for ${seconds(flies.s)}: `
      + `its front ends ${second} ahead`;
    case "target": return `at the first enemy within [[${first}]]`;
  }
}
const ALL_ON_IT = "every enemy on it";
function whoWords({ shape: [kind], who, bolt }) {
  if (who) return who;
  switch (kind) {
    case "ray": return ALL_ON_IT;
    case "chain": return `${ALL_ON_IT}, one at a time, nearest first${bolt ? "; neighbours in the circle too" : ""}`;
    case "box": return "whatever is in it, or walks into it";
    case "sweep": return "every enemy it touches";
    case "target": return "only that enemy";
    default: return "every enemy in it";
  }
}
function areaWords({ shape, bolt, stays }) {
  const [kind] = shape, lasting = time => time ? `, there for ${seconds(time)}` : "";
  const box = (width, height) => `a box ${width} wide and ${+height.toFixed(2)} tall${lasting(stays)}`;
  if (bolt) return `a circle of radius ${bolt.r} on each${lasting(bolt.s)}`;
  if (kind === "spread") return `a circle of radius ${shape[3]}`;
  if (kind === "circle") return `a circle of radius ${shape[2]}`;
  if (kind === "box") return box(shape[2], shape[3]);
  return kind === "sweep" ? box(shape[3], shape[5]) : "";
}
function damageWords({ mult = 1, share }) {
  if (share) return share;
  return mult === 1 ? "" : `× ${[mult].flat().join(", ")}`;
}
function alsoWords({ status, burn }) {
  const words = [];
  if (status) {
    const { status: kind, s, chance, only } = status, does = STATUSES[kind];
    words.push(`${only ? `${only} ` : ""}${chance ? `${chance}% chance to ${does}` : `${does}s`} it for ${seconds(s)}`);
  }
  if (burn) words.push(`burns it ${burn.ticks} times for ${burn.each}% of the hit`);
  return words.join("; ");
}

const capital = words => words.charAt(0).toUpperCase() + words.slice(1);
// what a hit is called over its facts: "8 small pillars", "Big pillar", "A bolt for each enemy"
export function hitTitle(hit) {
  if (isPerEnemy(hit)) return `A ${hit.name} for each enemy`;
  const count = countOfHit(hit);
  return count === 1 ? capital(hit.name) : counted(count, hit.name);
}
// what is said of every hit: the same names for every skill, "" for what a hit has not
export const hitWords = (hit, action) => ({
  damage: damageWords(hit), count: hit.count ?? "", when: whenWords(hit, action), where: whereWords(hit, action),
  area: areaWords(hit), who: whoWords(hit), also: alsoWords(hit),
});

const MOVES = ["anim", "dash"];
const flat = steps => steps.flatMap(step => step.times ? Array(step.times).fill(flat(step.steps)).flat() : [step]);
// An action whose animation goes on to the end of its effect, when the Slayer makes no move of its own for it (a buff,
// a passive), from start on
export function withEffect(action, start, end) {
  const { steps = [], anim = 0, seg = [] } = action, effect = +(end - start - anim).toFixed(3);
  if (flat(steps).some(step => MOVES.includes(step.k)) || effect <= 0) return action;
  if (effect === Infinity) return { ...action, effect };
  return { ...action, effect, seg: [{ k: "anim", a: start, b: end }, ...seg.filter(span => span.k !== "anim")] };
}
// Your basic attacks from one time to another, one after the other as clips lists them (timing.json's swings, each
// { state, s, hit, slash } at speed 1): { state, t0, end, hit, slash, rate } each. A swing takes whole steps of the
// game, one of them to start
const STEP = 0.02;  // s
export function swingsBetween(clips, from, until, speedFactor) {
  const lasts = seconds => STEP * (1 + Math.ceil(seconds / (STEP * speedFactor / 100) - 1e-9)), swings = [];
  for (let t0 = from; t0 < until - 1e-9; t0 = swings.at(-1).end) {
    const { state, s, hit, slash } = clips[swings.length % clips.length];
    swings.push({ state, slash, rate: speedFactor / 100, t0, end: +(t0 + lasts(s)).toFixed(3),
      hit: +(t0 + lasts(hit)).toFixed(3) });
  }
  return swings;
}
// when one of each is over
const LONGEST_ROUND = 60;  // s
export const roundEnd = (clips, from, speedFactor) =>
  swingsBetween(clips, from, from + LONGEST_ROUND, speedFactor)[clips.length - 1].end;
// An action with the times of the hits that come with your basic attacks, until its effect ends, or for one round of
// them when it has none (end 0)
export function withSwings(action, clips, end, { timeOf, speedFactor }) {
  if (!action.hits?.some(hit => hit.swing)) return action;
  const free = timeOf(action.slayerLock ?? 0), until = end || roundEnd(clips, free, speedFactor);
  const at = swingsBetween(clips, free, until, speedFactor).map(swing => swing.hit).filter(time => time < until);
  return { ...action, hits: action.hits.map(({ after = 0, ...hit }) =>
    hit.swing ? { ...hit, at: at.map(time => +(time + after).toFixed(3)) } : hit) };
}
// How long an animation is, in one part or two: what gets shorter with attack speed, then all the rest together
export function animationParts({ anim = 0, effect = 0 }) {
  const whole = later(anim, effect);
  if (typeof whole === "number") return [whole];
  const [, scaled, fixed] = TOKEN.exec(whole);
  return [`{${scaled}}`, ...fixed ? [+fixed] : []];
}
// the timing of the whole: its animation, its charge, its two locks and its time stops
export function timingWords(action) {
  const { seg = [], skillLock = 0, slayerLock = 0, contact } = action;
  const spans = kind => list(seg.filter(span => span.k === kind)
    .map(({ a, b }) => `${timeWords(a)} → ${timeWords(b)}`));
  const whole = time => (contact ? "up to " : "") + timeWords(time);
  const anim = action.effect === Infinity ? "always on" : animationParts(action).map(timeWords).join(" + ");
  return { anim: (contact ? "up to " : "") + anim,
    charge: spans("charge"),
    skillLock: whole(skillLock), slayerLock: whole(slayerLock),
    stop: spans("stop") || "none" };
}
