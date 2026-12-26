// When a skill does what: its times at the attack speed picked, its hits, its timeline. An action is as
// skill-actions.mjs describes it. A time is a number or a "{a}" or "{a+b}" token, which scales with attack speed
// (shared.mjs createTimes).
import { createTimes } from "./shared.mjs";
import { timelinePicture } from "./skill-drawing.mjs";

const RELIC_AND_BUFFS = 0.7;  // F for each 1 % of attack speed: the relic and the buffs in one sum
const MOST_CHAINED = 5;       // hits drawn of a skill that hits each enemy on its line in turn

// The times at the attack speed picked. text(key) is the game's text
export function createClock(text, timing, attackSpeed) {
  const { seconds, roundSeconds, secondsIn, token, timeHtml } = createTimes(text, timing);
  const speedFactor = (100 + Math.max(0, +attackSpeed || 0)) * RELIC_AND_BUFFS;  // F
  const tokenTime = (base, fixed) => token(speedFactor, base, fixed);
  // a time of the data, in seconds
  function timeOf(value) {
    if (typeof value === "number") return value;
    const match = String(value).match(/^\{([\d.]+)(?:\+([\d.]+))?\}$/);
    return match ? tokenTime(match[1], match[2]) : +value;
  }
  // a text with its tokens made times, and the attack speed they are for
  const speed = `@ ${Math.max(0, +attackSpeed || 0)}% ATK SPD`;
  const timeAtSpeed = words => timeHtml(words, speedFactor, speed);
  const withAttackSpeed = more => speedFactor + more * RELIC_AND_BUFFS;  // F with so much more attack speed, in %
  return { seconds, roundSeconds, secondsIn, speed, speedFactor, withAttackSpeed, timeOf, timeAtSpeed };
}
// a hit as a preview plays it: at its own times, or at those made up for one that no cast starts (shown)
const asPlayed = hit => ({ ...hit, ...hit.shown });
// An action's hits, in groups: each hit that a cast starts, and the same once more when it comes again. A hit is
// { t: its time, k: its place in the group, per: whether each is another enemy's, every, delay, label, status, burn,
// onFrozen }
export function hitGroups({ hits = [] }, { timeOf }) {
  const groupOf = ({ at, delay = [0], n = 1, every = 0, name, status, burn, onFrozen }, start) => {
    const per = n === "enemies", count = per ? MOST_CHAINED : n;
    const times = at.flatMap(time => Array.from({ length: count }, (unused, index) => index).flatMap(index =>
      delay.map(wait => ({ t: timeOf(time) + start + index * every + wait, delay: wait }))));
    return times.map((hit, index) => ({ ...hit, k: index, per, every, label: name, status, burn, onFrozen }));
  };
  return hits.map(asPlayed).filter(hit => hit.at).flatMap(hit =>
    [0, ...hit.again ? [hit.again] : []].map(start => groupOf(hit, start)));
}
// Hit group i plays shape i of an action's draw, the last shape the groups past it; one group plays every shape
export function hitsOfShape(groups, shapeIndex, shapeCount) {
  if (groups.length === 1) return groups[0];
  return groups.filter((unused, index) => Math.min(index, shapeCount - 1) === shapeIndex).flat();
}

// the ticks of the burn a hit starts, from its first: a hit on a burning enemy only makes it last longer
export function burnTicks(groups) {
  const [first] = groups.flat().filter(hit => hit.burn);
  return first ? Array.from({ length: first.burn.ticks }, (unused, tick) => first.t + (tick + 1) * first.burn.every)
    : [];
}

// whether there is anything to draw on a timeline, and when it ends
export const hasTimeline = ({ seg = [], hits = [] }) => seg.length > 0 || hits.some(hit => asPlayed(hit).at);
export function timelineEnd(action, clock) {
  if (!hasTimeline(action)) return 0;
  const spans = (action.seg ?? []).map(span => clock.timeOf(span.b));
  const groups = hitGroups(action, clock);
  return Math.max(0, ...spans, ...groups.flat().map(hit => hit.t), ...burnTicks(groups));
}

// The timeline: lanes (the game-time stop; the animation with its waits, dashes and charges; the two locks) and a red
// mark for each hit. Each kind of span: its name, its lane's place and height (px, below the time stop's lane but for
// its own)
const STOP_LANE = 14;  // px, when it has one
const SPANS = {
  stop: { name: "game-time stop", y: 4 - STOP_LANE, height: 8 },
  anim: { name: "animation", y: 4, height: 16 }, wait: { name: "wait", y: 4, height: 16 },
  dash: { name: "dash", y: 4, height: 16 },
  charge: { name: "charge", y: 8, height: 8 },  // over the animation, which goes on under it
  skillLock: { name: "skill lock", y: 24, height: 8 }, slayerLock: { name: "slayer lock", y: 36, height: 8 },
};
// end: the play's; hasLocks: whether it has the locks' lanes (a basic attack has none)
export function timeline(action, clock, end, hasLocks = true) {
  const { seconds, secondsIn, timeOf } = clock, segments = action.seg ?? [];
  const hasStop = segments.some(span => span.k === "stop"), shift = hasStop ? STOP_LANE : 0;
  const lanes = [...hasStop ? [[11, "time stop"]] : [], [15 + shift, "animation"],
    ...hasLocks ? [[31 + shift, "skill lock"], [43 + shift, "slayer lock"]] : []];
  const spans = segments.map(span => {
    const from = timeOf(span.a), to = timeOf(span.b), { name, y, height } = SPANS[span.k];
    const label = span.label ? `${secondsIn(span.label)}: ` : "";
    return { kind: span.k, from, to, y: y + shift, height,
      words: `${label}${name} ${seconds(from)} → ${seconds(to)}` };
  });
  const groups = hitGroups(action, clock), burns = burnTicks(groups).map(t => ({ t, k: 0, label: "burn" }));
  const marks = [...groups.flat(), ...burns].map(({ t, k, per, label }) => {
    const maybe = per && k > 0, words = seconds(t) + (label ? `: ${secondsIn(label)}` : "");
    return { t, cls: maybe ? "hit maybe" : "hit",
      words: words + (maybe ? " (only if that many enemies are on the line)" : "") };
  });
  return timelinePicture({ end, base: (hasLocks ? 48 : 24) + shift, lanes, spans, marks });
}
