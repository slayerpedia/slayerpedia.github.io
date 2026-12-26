// Where a skill hits (skills/range.json): its reach in the scenario picked, its shapes, and the enemies they meet.
//
// A distance of range.json is an expression of these symbols, in game units ahead of you; in a text it stands in
// [[ ]]. They are the environment the functions here take, with enemies, reachRange (the skill's Range) and mode (the
// scenario's name):
//   AD   your reach                          SF    the Spirit Forest bonus
//   S    the point 0.36 ahead skills spawn at
//   E1   the first enemy's pivot once you stopped          H1    its body's height
//   R    the skill's reach, 1.5 × Range − 1 + AD + SF      R(n)  the same for a range of n
import { escapeHtml, NO_VALUE, formatSeconds as place } from "./shared.mjs";
import { seededRandom } from "./skill-drawing.mjs";
import { hitsOfShape } from "./skill-timing.mjs";

const NO_SCENARIO = { AD: 1.8, enemies: [], name: "" };

export function createEnvironment(range, scenario) {
  const { AD, SF = 0, enemies, wave, name } = scenario ?? NO_SCENARIO, [first] = enemies;
  return { AD, SF, S: range.S ?? 0.36, E1: first?.x ?? AD, H1: first?.h ?? 0, enemies: waveOf(enemies, wave),
    reachRange: 0, mode: name };
}
// a wave (wave n) repeats its last gap up to n enemies
function waveOf(listed, wave) {
  const enemies = [...listed];
  if (!wave || enemies.length < 2) return enemies;
  const [before, last] = enemies.slice(-2), gap = last.x - before.x;
  while (enemies.length < wave) enemies.push({ ...last, x: enemies[enemies.length - 1].x + gap });
  return enemies;
}

// an expression's value (only its own symbols and arithmetic are allowed)
export function evaluate(expression, { AD, SF, S, E1, H1, reachRange }) {
  const source = String(expression);
  if (!/^(?:[\d\s.+\-*/()]|AD|SF|S|E1|H1|R)*$/.test(source)) return NaN;
  const reachOf = count => 1.5 * count - 1 + AD + SF;
  const code = source.replace(/\bR\b(?!\s*\()/g, `R(${reachRange})`);
  return Function("AD", "SF", "S", "E1", "H1", "R", `return (${code});`)(AD, SF, S, E1, H1, reachOf);
}

// what a distance is made of, when it grows with your reach: "your reach + 3.5" ("" for any other, and for one measured
// from the first enemy)
function madeOf(expression, environment) {
  const valueAt = changes => evaluate(expression, { ...environment, ...changes });
  const value = valueAt({}), rest = +valueAt({ AD: 0, SF: 0 }).toFixed(3);
  if (/E1/.test(expression) || value === valueAt({ AD: 0 })) return "";
  const bonus = value === valueAt({ SF: 0 }) ? "" : ` + Forest bonus ${environment.SF}`;
  return `your reach${rest ? ` ${rest < 0 ? "−" : "+"} ${place(Math.abs(rest))}` : ""}${bonus}`;
}
// a text of range.json as html, its distances worked out, each with what it is made of
export function reachText(words, environment, { secondsIn }) {
  if (words === undefined || words === null || words === "") return NO_VALUE;
  return secondsIn(escapeHtml(words)).replace(/\[\[(.+?)\]\]/g, (match, expression) => {
    const value = place(evaluate(expression, environment)), how = madeOf(expression, environment);
    return value + (how && ` <span class="at">(${how})</span>`);
  });
}

// ------------------------------------------------------------------------------------------------------ shapes
// The shapes of an entry's draw, [kind, value, …], by their values in range.json's order. All have near and far (what
// they span ahead of you), middle and half (how high they are centred, from your feet, and how far they go up and
// down). A line runs at your feet, a circle (or a spread's, around each landing point) is centred on its height there,
// a box on its own
const line = (start, length) => ({ start, length, near: start, far: start + length, middle: 0, half: 0 });
const SHAPES = {
  ray: line,
  chain: line,
  spread: (from, to, radius, height = 0) =>
    ({ from, to, radius, near: from, far: to + (radius ?? 0), middle: height, half: radius }),
  circle: (x, radius, height = 0) => ({ x, radius, near: x - radius, far: x + radius, middle: height, half: radius }),
  sweep: (from, to, width, flight, height, middle) =>
    ({ width: width || 0.5, flight: flight || 1.5, height, near: from, far: to, middle, half: height / 2 }),
  box: (x, width, height, middle) =>
    ({ x, width, height, near: x - width / 2, far: x + width / 2, middle, half: height / 2 }),
  target: far => ({ near: 0, far, middle: 0, half: 0 }),
};
export const shapesOf = (reach, environment) => (reach.draw ?? []).map(([kind, ...expressions]) => {
  const values = expressions.map(expression => evaluate(expression, environment));
  return { kind, ...SHAPES[kind](...values) };
});
// how far ahead of you the shapes reach; 0 with none
export const farthest = shapes => Math.max(0, ...shapes.map(shape => shape.far));

// where a random spread's hits land, seeded per skill: hit → its spot (the hitboxes and the effects both use it)
export function spreadSpots(seed, reach, environment, groups) {
  const random = seededRandom(seed * 7919 + 1), spots = new Map();
  shapesOf(reach, environment).forEach(({ kind, from, to }, index, shapes) => {
    if (kind !== "spread") return;
    for (const hit of hitsOfShape(groups, index, shapes.length)) spots.set(hit, from + random() * (to - from));
  });
  return spots;
}

// ----------------------------------------------------------------------------------------------------- enemies
// The enemies' bodies along the line: left and right edge, the pivot the game measures to, bottom and top
export const enemyBodies = environment => environment.enemies.map((enemy, index) => {
  const left = enemy.x + (enemy.dx ?? 0) - enemy.w / 2;
  return { enemy, index, left, right: left + enemy.w, pivot: enemy.x,
    top: (enemy.dy ?? enemy.h / 2) + enemy.h / 2 };
});
// those the shapes reach (every one when there is none)
export function enemiesReached(shapes, environment) {
  const far = farthest(shapes);
  return enemyBodies(environment).filter(body => !far || body.left <= far);
}

// When a shape's hits reach the enemies: [body, time, hit] each. spots: where a spread's hits land
export function hitsOnEnemies(shape, hits, bodies, spots) {
  const { kind, near, far, radius } = shape;
  const between = (from, to) => bodies.filter(body => body.right >= from && body.left <= to);
  if (kind === "spread") {
    return hits.flatMap(hit => between(spots.get(hit) - radius, spots.get(hit) + radius)
      .map(body => [body, hit.t, hit]));
  }
  if (kind === "target") {  // the first enemy only
    const [first] = bodies;
    return first && first.left <= far ? hits.map(hit => [first, hit.t, hit]) : [];
  }
  const met = between(near, far);
  if (kind === "sweep") {  // each as the area's front gets to it
    const front = near + shape.width, speed = (far - near - shape.width) / shape.flight;
    return hits.flatMap(hit => met.map(body => [body, hit.t + Math.max(0, body.left - front) / speed, hit]));
  }
  return hits.flatMap(hit => {
    if (!hit.per) return met.map(body => [body, hit.t, hit]);
    // in turn, nearest first
    return hit.k === 0 ? met.map((body, order) => [body, hit.t + order * hit.every, hit]) : [];
  });
}
