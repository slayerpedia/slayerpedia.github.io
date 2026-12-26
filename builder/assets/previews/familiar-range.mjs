// Where a Prime Familiar's hits land, for the Familiar Skills preview: the hitboxes of each style, the cast check, and
// what the drop-down says about them. A `prime` is one Prime Familiar as familiar-preview.mjs describes it
// (primeFamiliar). In the shapes and the texts, S, R, E1 … are skill-preview.mjs's distances.
import { fact, factGroup } from "./shared.mjs";
import { INSTANT, DURATION, RANDOM, DELAY, countedHits } from "./familiar-timing.mjs";

// PO's hits step evenly from the nearest enemy (its pivot) toward that enemy + R (the enemy itself at Range 1)
export function stepPlaces({ reach, distance, hits, environment }) {
  const first = environment.E1, end = reach > 1 ? first + distance : first;
  return Array.from({ length: hits }, (unused, index) => first + (end - first) * index / hits);
}
// how many of PO's steps reach the scenario's first enemy (its body, widened by the circle's 0.5)
function stepsOnFirst(prime) {
  const [enemy] = prime.environment.enemies;
  if (!enemy) return null;
  const left = enemy.x + (enemy.dx ?? 0) - enemy.w / 2;
  return stepPlaces(prime).filter(x => x >= left - 0.5 && x <= left + enemy.w + 0.5).length;
}

// how many circles PE's skill has: they stand 3 apart
export const circleCount = reach => Math.max(1, Math.floor(reach / 2));

// Each style's shapes (draw), its cast check's reach past AD (gate, null: none) and its facts; say() writes a text's
// [[distances]] for the scenario picked
const RANGES = {
  [INSTANT]({ reach, distance, hits, environment }, say) {
    const isNear = reach <= 2;
    return {
      draw: [["ray", 0, "R"]],
      gate: isNear ? distance - environment.AD : 3,
      facts: [
        ["Needs", say(`an enemy within [[${isNear ? "R" : "AD+3"}]] to cast`)],
        ["Reach", say("a line of [[R]] from you")],
        ["Targets", "every enemy on the line, at each hit"],
      ],
    };
  },
  [DURATION]({ reach }, say) {
    const count = circleCount(reach);
    const circles = count === 1 ? "a circle" : `${count} circles`;
    const centres = { 1: "[[S]]", 2: "[[S]] and [[S+3]]" }[count]
      ?? `[[S]], [[S+3]] … [[S+${3 * (count - 1)}]]`;
    return {
      draw: Array.from({ length: count }, (unused, index) => ["circle", index ? `S+${3 * index}` : "S", 2]),
      gate: null,
      facts: [
        ["Reach", say(`${circles} of radius 2, centred ${centres} ahead of you`)],
        ["Targets", "at each tick, every enemy in them once, and always the enemy you are attacking while you swing"],
      ],
    };
  },
  [RANDOM]({ distance, environment }, say) {
    return {
      draw: [["spread", "S+AD", "S+R", 0.3]],
      gate: distance - environment.AD,
      facts: [
        ["Needs", say("an enemy within [[R]] to cast")],
        ["Lands", say("each strike anywhere from [[S+AD]] to [[S+R]] ahead of you")],
        ["Targets", "every enemy within 0.3 of where a strike lands"],
      ],
    };
  },
  [DELAY](prime, say) {
    const { reach, hits, times } = prime, isBeam = reach > 1;
    const hitWords = countedHits(DELAY, hits), onFirst = stepsOnFirst(prime);
    const roughly = times.many ? ", one a frame (so only roughly evenly)" : "";
    return {
      draw: Array.from({ length: hits }, (unused, index) =>
        ["circle", index && isBeam ? `E1+R*${index}/${hits}` : "E1", 0.5]),
      gate: null,
      facts: [
        ["Needs", say("an enemy within [[R]]: it waits for one, then fires")],
        ["Reach", say(isBeam ? "a beam from the nearest enemy ([[E1]]) to [[R]] past it ([[E1+R]])"
          : "the nearest enemy ([[E1]])")],
        ["Lands", say(isBeam
          ? `its ${hitWords} step evenly from the nearest enemy toward [[E1+R]], the first on that enemy${roughly}`
          : `all its ${hitWords} on the nearest enemy`)],
        ["Targets", "every enemy within 0.5 of a step"
          + (onFirst === null ? "" : `: here ${onFirst} of the ${hits} reach the first enemy`)],
      ],
    };
  },
};

// The hits as the play lights the hitboxes: PO's each its own step (a group per shape), the others' one group that
// lights every shape
function hitGroups({ type, hitAt }) {
  const marks = hitAt.map((time, index) => ({ t: time, k: index, per: false, every: 0 }));
  return type === DELAY ? marks.map(mark => [mark]) : [marks];
}

// A Prime Familiar's hitboxes: what kit.playPicture draws of them ({ reach, check, environment, groups, spots }: spots
// is where RANDOM's strikes land) and their facts, as html
export function familiarRange(prime, kit) {
  const { type, environment, seed } = prime;
  const { draw, gate, facts } = RANGES[type](prime, words => kit.reachText(words, environment));
  const reach = { draw }, groups = hitGroups(prime);
  return {
    shapes: { reach, check: gate, environment, groups, spots: kit.spreadSpots(seed, reach, environment, groups) },
    facts: factGroup("Reach", facts.map(([name, value]) => fact(name, value))),
  };
}
