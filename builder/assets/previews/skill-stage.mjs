// The picture of a playing skill: what it shows, over it the bodies and the hitboxes, and the range numbers under it,
// all on one scale. skill-play.mjs plays it: it shows each picture at its time and lights each hitbox at its hits.
import { escapeHtml, formatSeconds as place } from "./shared.mjs";
import { PREVIEW_WIDTH, drawing, tooltip } from "./skill-drawing.mjs";
import { burstFor, bursts, slashes, stars, starsTop, sufferings } from "./skill-common.mjs";
import { fxPicture } from "./skill-effects.mjs";
import { enemyBodies, farthest, hitsOnEnemies, shapesOf } from "./skill-range.mjs";
import { hitsOfShape } from "./skill-timing.mjs";

const MOST_HEIGHT = 400;    // px, the most the picture takes
const AXIS_HEIGHT = 18;     // px, the range numbers under it
const MOST_UNIT = 55;       // px, the most a game unit takes: how sharp the Slayer's pictures are
// game units from your feet the picture shows at most, however far its effects go. A skill's: what is higher or lower
// runs off the picture, so a tall effect doesn't make the rest small, unless it is `tall`. A whole screen's (a
// familiar's): the battle screen ends 11.8 above your feet. A reach past the picture's end is written at its edge
const SKILL = { top: 7.5, bottom: -1.5, back: -3.5, ahead: 6 }, SCREEN = { top: 11.8, bottom: -3 }, AHEAD = 18;

// What a play is, for playPicture (the familiars' too, familiar-preview.mjs):
//   reach, check, environment   its shapes (reach.draw), the cast check's reach past AD (null: none), its scenario
//   groups, spots               the hit groups it plays (none: the shapes stay), where a spread's hits land
//   placed, actors              its effects' pictures (over: when each is as good as gone) and the Slayer's
//                               (skill-effects.mjs)
//   swings                      the Slayer's basic attacks: { items, until(end), strikes(end) }, their pictures and
//                               their hits until a time
//   over                        pictures over it all: the cast's flash, the sword's slashes
//   against                     what the enemies suffer all along (Stun: Demolition's)
//   until                       when the rest of it ends: its animation, its timeline
//   behind, before              more pictures, under and over the placed ones, each made by a function of the stage
//   height                      the least height it shows, in game units
//   tall                        whether it shows the battle screen's height: most of its effect is up there
//   screen                      whether it shows the whole width of the battle screen, for a figure behind you
// Gives the picture, the kinds of shape in it (for the legend) and when it ends: the one rule for every preview. It is
// over with the last of its animation, its effects and its hits, and starts again at once; the light of its last hits,
// their bursts, the slashes and an effect's last sparks play on into the next round (carried). What an enemy goes on
// suffering isn't waited for.
export function playPicture({ range, fx, clock }, { reach, check, environment, groups, spots, placed = [], actors = [],
  swings = null, over = [], against = null, until = 0, behind, before, height = 0, screen = false,
  tall = false }) {
  const shapes = shapesOf(reach, environment);
  const all = enemyBodies(environment);
  // a skill that hits nothing shows no enemy but the one you attack and those its effects are on
  const present = shapes.length || check !== null || screen ? all : all.filter(body =>
    swings && body.index === 0 || placed.some(effect => Math.abs(effect.x - body.pivot) < 0.01));
  const stunned = against === "Stun" || groups.flat().some(hit => hit.status?.status === "Stun");
  // with no hitbox to show, there is room for what shows over it all
  const fought = !fx || shapes.length ? [] : [...over, ...slashes(fx, swings?.strikes(until) ?? []),
    ...bursts(fx, present.slice(0, 1).map(body => [body, 0]))];
  const viewOf = screen ? screenView : skillView;
  const runs = actors.some(actor => actor.role === "ghost");
  const view = runs ? runView : viewOf({ camera: range.camera, shapes, tall, placed: [...placed, ...fought],
    height: stunned && present.length ? Math.max(height, starsTop(present[0])) : height,
    actors: [...actors, ...swings?.items ?? []], first: present[0], last: present[present.length - 1],
    gate: check === null ? 0 : environment.AD + check });
  const stage = createStage(view), { base, width, toX, toY } = stage;
  const bodies = present.filter(body => body.left <= view.right);
  const played = shapes.map((shape, index) => {
    const hits = hitsOfShape(groups, index, shapes.length);
    return { shape, hits, landed: hitsOnEnemies(shape, hits, bodies, spots) };
  });
  const landed = played.flatMap(each => each.landed), reached = farthest(shapes);
  const flightEnds = played.flatMap(({ shape, hits }) => shape.flight ? hits.map(hit => hit.t + shape.flight) : []);
  const litAt = [...groups.flat().map(hit => hit.t), ...landed.map(([, time]) => time), ...flightEnds];
  const suffered = against ? present.slice(0, 1).map(body => ({ kind: against, body, from: 0, to: Infinity }))
    : sufferings(landed);
  const end = Math.max(until, ...litAt, ...placed.map(effect => effect.over));
  const strikes = swings?.strikes(end) ?? [], [target] = bodies;
  const struck = target && target.left <= environment.AD ? strikes.map(({ t }) => [target, t]) : [];
  const carried = !fx ? [] : [...slashes(fx, strikes), ...over,
    ...bursts(fx, [...landed, ...struck], burstFor(suffered, against))].map(shown => ({ ...shown, carried: true }));
  const common = fx ? [...carried, ...stars(fx, suffered)] : [];
  const gate = check === null ? null : environment.AD + check, hasAxis = shapes.length > 0 || gate !== null;

  const svg = [
    behind?.(stage),
    ...bodies.map(body => `<rect class="en" ${bodyBox(body, stage)}/>`),
    `<line class="gnd" x1="0" x2="${width}" y1="${toY(0)}" y2="${toY(0)}"/>`,
    ...placed.map(effect => placedPicture(fx.folder, { ...effect, carried: effect.to < Infinity }, stage)),
    before?.(stage),
    ...[...actors, ...swings?.until(end) ?? []].map(actor =>
      fxPicture(fx.folder, { x: 0, y: 0, ...actor }, stage, actorTimes(actor, stage))),
    ...suffered.filter(({ kind }) => kind !== "Stun").map(span => tint(span, stage)),
    ...common.map(shown => fxPicture(fx.folder, shown, stage, effectTimes(shown, stage))),
    ...bodies.map(body => enemyBody(body, stage)),
    yourBody(range.player, stage),
    ...played.map(({ shape, hits }) => DRAW[shape.kind](shape, hits, { stage, spots, clock })),
    ...bodies.map(body => flash(body, landed, stage)),
    gate !== null && `<line class="gate" x1="${toX(gate)}" x2="${toX(gate)}" y1="0" y2="${base}">`
      + tooltip(`the cast check: an enemy within ${place(gate)}`) + "</line>",
    hasAxis && `<rect class="ax" x="0" y="${base}" width="${width}" height="${AXIS_HEIGHT}"/>`,
    hasAxis && rangeAxis(environment, stage),
    reached > view.right && `<text class="tl rn far" x="${width - 4}" y="12">to ${place(reached)} →</text>`,
  ];
  const kinds = [bodies.length && "enemies", ...suffered.map(({ kind }) => kind !== "Stun" && kind),
    ...shapes.map(shape => shape.kind), gate !== null && "gate"].filter(Boolean);
  return { svg: drawing("stage", base + (hasAxis ? AXIS_HEIGHT : 0), svg.filter(Boolean).join(""), width), end, kinds };
}

// ------------------------------------------------------------------------------------------------------- scale
// What the picture shows: { left, right, top, bottom } in game units from your feet, unit, the pixels one takes (one
// scale both ways, so an effect is as big against the Slayer, the enemies and the hitboxes as in the game).
// gate: how far ahead the cast check looks (0: none); first and last: the enemies nearest and farthest
const within = (value, low, high) => Math.min(high, Math.max(low, value));

// A skill's: behind you what its effects and your swing take, ahead of you out to its reach, or its effects when it has
// none; never more than SKILL says
function skillView({ camera, shapes, placed, actors, height, tall, first, last, gate }) {
  const still = placed.filter(effect => !effect.vx), sides = still.map(effectSides);
  const lefts = [...sides.map(([left]) => left), ...actors.map(({ item, x = 0 }) => item.b[0] + x)];
  const rights = [...sides.map(([, right]) => right), ...actors.map(actor => actor.item.b[2])];
  // what is thrown from behind you is seen from the battle screen's edge on
  const back = placed.some(effect => effect.keys) ? screenLeft(camera) : SKILL.back;
  const left = within(Math.min(...lefts) - 0.2, back, -1.3);
  const reached = Math.max(farthest(shapes), gate, first ? first.right : 0) + 0.5;
  const right = Math.min(AHEAD, Math.max(reached, within(Math.max(...rights) + 0.2, 1.3, SKILL.ahead)));

  const seen = placed.filter(effect => effect.x <= right).map(effectExtent);
  const [top, bottom] = heights({ shapes, actors, height, first, extents: seen.map(([low, high]) =>
    [Math.max(low, SKILL.bottom), Math.min(high, (tall ? SCREEN : SKILL).top)]) });
  const unit = Math.min(PREVIEW_WIDTH / (right - left), MOST_HEIGHT / (top - bottom), MOST_UNIT);
  // the width this leaves goes to the effects that are wider, as far as they go, then to the enemies farther ahead
  const behind = Math.max(0, left - Math.min(...lefts)), ahead = Math.max(0, Math.max(...rights) - right);
  const spare = PREVIEW_WIDTH / unit - (right - left), part = Math.min(1, spare / (behind + ahead || 1));
  const shownLeft = left - behind * part, shownRight = right + ahead * part;
  return { left: shownLeft, right: Math.max(shownRight, Math.min(shownLeft + PREVIEW_WIDTH / unit,
    last ? last.right + 0.5 : 0)), top, bottom, unit };
}
// A running Slayer's: the after-images behind, a little of the way ahead
const runView = { left: -7.6, right: 4.7, top: 4.1, bottom: -1, unit: PREVIEW_WIDTH / 12.3 };
const screenLeft = ({ x, size, aspect }) => x - size * aspect;
// A familiar's: at least the width of the battle screen (range.json camera: size × aspect each side of its x), out to
// the farthest shape
function screenView({ camera, shapes, placed, actors, height, first, gate }) {
  const far = Math.max(farthest(shapes), gate, first ? first.right : 0) + 0.5;
  const left = screenLeft(camera), right = Math.max(2 * camera.x - left, Math.min(AHEAD, far));
  const [top, bottom] = heights({ shapes, actors, height, first,
    extents: placed.filter(effect => effect.x <= right).map(effectExtent) });
  const unit = Math.min(PREVIEW_WIDTH / (right - left), MOST_HEIGHT / (top - bottom));
  const spare = PREVIEW_WIDTH / unit - (right - left);  // the width a tall effect's smaller scale leaves
  return { left: left - spare / 3, right: right + spare * 2 / 3, top, bottom, unit };
}
// the top and the bottom that show the shapes, the effects (their extents), you and the first enemy
function heights({ shapes, actors, height, first, extents }) {
  const all = [...shapes.map(({ middle, half }) => [middle - half, middle + half]), ...extents];
  const highest = Math.max(3, height, first ? first.top : 0, ...actors.map(actor => actor.item.b[3]),
    ...all.map(([, high]) => high));
  const lowest = Math.min(-1, ...all.map(([low]) => low));
  return [Math.min(highest + 0.3, SCREEN.top), Math.max(lowest - 0.3, SCREEN.bottom)];
}
// how far behind and ahead of you a placed effect's body goes
function effectSides({ item, x, sx, sy, rot }) {
  const [left, bottom, right, top] = item.b, across = sx / item.k[0], up = Math.abs(sy) / item.k[1];
  if (!rot) return [x + Math.min(left * across, right * across), x + Math.max(left * across, right * across)];
  const radius = Math.hypot(Math.max(-left, right) * Math.abs(across), Math.max(-bottom, top) * up);
  return [x - radius, x + radius];
}
// the lowest and highest point of a placed effect's body (its item's b); turned, those of the circle it turns in
function effectExtent({ item, y, sx, sy, rot }) {
  const [left, bottom, right, top] = item.b, across = Math.abs(sx) / item.k[0], up = sy / item.k[1];
  if (!rot) return [y + Math.min(bottom * up, top * up), y + Math.max(bottom * up, top * up)];
  const radius = Math.hypot(Math.max(-left, right) * across, Math.max(-bottom, top) * up);
  return [y - radius, y + radius];
}
// The picture's coordinates, as its svg writes them: toX and toY a place's, size a length's, base the ground of the
// range numbers (px)
function createStage({ left, right, top, bottom, unit }) {
  const pixels = length => (length * unit).toFixed(1);
  return { unit, right, base: Math.round((top - bottom) * unit), size: pixels,
    width: Math.min(PREVIEW_WIDTH, Math.round((right - left) * unit)), toX: x => pixels(x - left),
    toY: y => pixels(top - y) };
}

// ------------------------------------------------------------------------------------------- pictures and bodies
const timeList = times => times.map(time => time.toFixed(3)).join(",");

// when skill-play.mjs shows a placed effect (t0: one start, or a list of them) and how it moves: from a time on, px a
// second across and down; carried: what is left of it at the play's end goes on in the next round
function effectTimes({ t0, to, life, flight, vx, vy, fade, carried }, { unit }) {
  const move = vx || vy ? ` data-move="${timeList([to - flight, vx * unit, -vy * unit])}"` : "";
  return `data-role="fx" data-t0="${timeList([t0].flat())}" data-rate="1" data-to="${to.toFixed(3)}"`
    + `${life ? ` data-life="${life}"` : ""}${carried ? " data-carried" : ""}${move}`
    + `${fade ? ` opacity="${fade}"` : ""} visibility="hidden"`;
}
// and the Slayer's (life: how long each of its starts shows; held: the time of its clip it stays at); an after-image's:
// left first at t0, again every so many seconds, then passing by at speed
function actorTimes({ role, t0, rate, end, hide, life, held, every, speed }, { unit }) {
  if (role === "ghost") {
    return `data-role="ghost" data-t0="${t0.toFixed(4)}" data-every="${every.toFixed(4)}" data-to="${end}" `
      + `data-speed="${(speed * unit).toFixed(1)}" visibility="hidden"`;
  }
  if (role !== "act") return `data-role="${role}"`;
  const hidden = hide === null ? "" : ` data-hide="${hide.toFixed(3)}"`;
  return `data-role="act" data-t0="${timeList([t0].flat())}" data-rate="${rate.toFixed(4)}" data-to="${end.toFixed(3)}"`
    + `${life ? ` data-life="${life.toFixed(3)}"` : ""}${held === undefined ? "" : ` data-held="${held.toFixed(3)}"`}`
    + `${hidden} visibility="hidden"`;
}
// a placed effect; one with a path (keys: [time, x, y, turn, size] each) drawn at your feet and moved along it
function placedPicture(folder, effect, stage) {
  const { keys, to, sx } = effect, attributes = effectTimes(effect, stage);
  if (!keys) return fxPicture(folder, effect, stage, attributes);
  const { toX, toY } = stage, [fromX, fromY] = [+toX(0), +toY(0)];
  const matrixOf = ([time, x, y, turn, size]) => {
    const angle = turn * Math.PI / 180, cos = Math.cos(angle) * size / sx, sin = Math.sin(angle) * size / sx;
    return [+time.toFixed(4), [cos, -sin, sin, cos, +toX(x) - cos * fromX - sin * fromY,
      +toY(y) + sin * fromX - cos * fromY].map(value => +value.toFixed(3))];
  };
  const track = JSON.stringify({ to, keys: keys.map(matrixOf), blend: true });
  return `<g data-track="${escapeHtml(track)}" visibility="hidden">`
    + `${fxPicture(folder, { ...effect, x: 0, y: 0 }, stage, attributes)}</g>`;
}

const bodyBox = ({ enemy, left, top }, { toX, toY, size }) =>
  `x="${toX(left)}" y="${toY(top)}" width="${size(enemy.w)}" height="${size(enemy.h)}"`;
function enemyBody(body, stage) {
  const { enemy, left, right } = body;
  const words = `${enemy.label}: ${place(enemy.x)} ahead, its body ${place(left)} → ${place(right)} `
    + `(${place(enemy.w)} × ${place(enemy.h)})`;
  return `<rect class="eb" ${bodyBox(body, stage)}>${tooltip(words)}</rect>`;
}
// an enemy's body coloured while it is frozen or burns
const tint = ({ kind, body, from, to }, stage) => `<rect class="ghost ${kind.toLowerCase()}" `
  + `data-from="${from.toFixed(3)}" data-to="${to.toFixed(3)}" visibility="hidden" ${bodyBox(body, stage)}/>`;
// an enemy's box flashes red at each hit that reaches it
function flash(body, landed, stage) {
  const times = [...new Set(landed.filter(([hitBody]) => hitBody === body).map(([, time]) => time))];
  return times.length && `<rect class="eh af" data-h="${timeList(times)}" opacity="0" ${bodyBox(body, stage)}/>`;
}
function yourBody({ dx, dy, w: width, h: height }, { toX, toY, size }) {
  const back = dx - width / 2, top = dy + height / 2;
  const words = `you: your body ${place(back)} → ${place(back + width)} (${place(width)} × ${place(height)}); `
    + "reach is measured from your centre";
  return `<rect class="pl" x="${toX(back)}" y="${toY(top)}" width="${size(width)}" height="${size(height)}">`
    + tooltip(words) + "</rect>"
    + `<line class="plc" x1="${toX(0)}" x2="${toX(0)}" y1="${toY(top)}" y2="${toY(top - height)}">`
    + tooltip("your centre: every reach starts here") + "</line>";
}

// The axis in the game's range numbers ("within 7 range"): tick n where a skill of range n reaches, 1.5 × n − 1 +
// AD + SF, so 0 sits at your reach − 1 (+ SF); labelled every 1, 5 or 10 as room allows
function rangeAxis({ AD, SF }, { toX, unit, base, right }) {
  const offset = AD + SF - 1, gap = 1.5 * unit;
  const every = [1, 5].find(step => gap * step >= 16) ?? 10;
  const yours = `your reach ${place(AD)}${SF ? ` + Forest ${place(SF)}` : ""}`;
  let axis = "";
  for (let count = Math.max(0, Math.ceil(-offset / 1.5 - 1e-9)); 1.5 * count + offset <= right; count++) {
    const x = 1.5 * count + offset, at = toX(x);
    const label = tooltip(`range ${count}: a skill of this range reaches ${place(x)} ahead of you `
      + `(1.5 × ${count} − 1 + ${yours})`);
    axis += `<line class="tk" x1="${at}" x2="${at}" y1="${base}" y2="${base + 4}">${label}</line>`;
    if (count % every === 0) {
      axis += `<text class="tl rn" x="${at}" y="${base + AXIS_HEIGHT - 4}">${count}${label}</text>`;
    }
  }
  return axis;
}

// --------------------------------------------------------------------------------------------------- hitboxes
// a hitbox shows (faint) only from its first hit; with no hits it is always there
const ghost = (drawn, hits) =>
  `<g class="ghost" data-from="${Math.min(...hits.map(hit => hit.t)).toFixed(3)}" visibility="hidden">${drawn}</g>`;
// and each hit lights it
const lit = (drawn, hits) => !hits.length ? drawn
  : `${ghost(drawn, hits)}<g class="af" data-h="${timeList(hits.map(hit => hit.t))}" opacity="0">${drawn}</g>`;
const rect = (cls, x, y, width, height, words) =>
  `<rect class="${cls}" x="${x}" y="${y}" width="${width}" height="${height}">${tooltip(words)}</rect>`;
// how high a shape is drawn: its top edge and its height
const tallOf = ({ middle, half }, { toY, size }) => [toY(middle + half), size(middle + half - (middle - half))];

// each kind of shape as svg: (shape, its hits, { stage, spots, clock })
const DRAW = {
  ray({ start, length, far }, hits, { stage: { toX, toY, size } }) {
    const words = `a line ${place(start)} → ${place(far)}: every enemy on it`;
    return lit(rect("ray", toX(start), toY(0) - 3, size(length), 6, words), hits);
  },
  chain({ start, length, far }, hits, { stage: { toX, toY, size } }) {
    const words = `a line ${place(start)} → ${place(far)} picks every enemy on it; each is then hit on its own, `
      + "nearest first";
    return lit(rect("chain", toX(start), toY(0) - 3, size(length), 6, words), hits);
  },
  spread(shape, hits, { stage, spots }) {
    const { from, to, radius, middle } = shape, { toX, toY, size, unit } = stage, [top, tall] = tallOf(shape, stage);
    const words = `each hit lands anywhere in ${place(from)} … ${place(to)}, hitting within ${place(radius)} of it `
      + "(the paler edge)";
    const band = `<rect class="sp2" x="${toX(from - radius)}" y="${top}" width="${size(to - from + 2 * radius)}" `
      + `height="${tall}"/>${rect("sp1", toX(from), top, size(to - from), tall, words)}`;
    if (!hits.length) return band;
    const circles = hits.map(hit => `<circle class="spc af" data-h="${hit.t.toFixed(3)}" opacity="0" `
      + `cx="${toX(spots.get(hit))}" cy="${toY(middle)}" r="${Math.max(1.5, radius * unit).toFixed(1)}"/>`);
    return ghost(band, hits) + circles.join("");
  },
  circle({ x, radius, middle }, hits, { stage: { toX, toY, size } }) {
    return lit(`<circle class="ci" cx="${toX(x)}" cy="${toY(middle)}" r="${size(radius)}">`
      + tooltip(`a circle at ${place(x)}, radius ${place(radius)}`) + "</circle>", hits);
  },
  sweep(shape, hits, { stage, clock }) {
    const { width, flight, height, near, far } = shape, { toX, size, unit } = stage, [top, tall] = tallOf(shape, stage);
    const words = `an area ${place(width)} × ${place(height)} flying ${place(near)} → ${place(far)} in `
      + clock.seconds(flight);
    const areas = hits.map(hit => `<rect class="sw am" data-h="${hit.t.toFixed(3)}" data-d="${flight}" `
      + `data-a="${toX(near)}" data-b="${toX(far - width)}" opacity="0" x="${toX(near)}" y="${top}" `
      + `width="${Math.max(2, width * unit).toFixed(1)}" height="${tall}"/>`);
    return rect("swp", toX(near), top, size(far - near), tall, words) + areas.join("");
  },
  box(shape, hits, { stage }) {
    const { x, width, height, near } = shape, [top, tall] = tallOf(shape, stage);
    const words = `an area ${place(width)} × ${place(height)} at ${place(x)}`;
    const wide = Math.max(2, width * stage.unit).toFixed(1);
    return lit(rect("bx", stage.toX(near), top, wide, tall, words), hits);
  },
  target({ far }, hits, { stage: { toX, toY } }) {
    const at = toX(far), ground = toY(0);
    return lit(`<line class="tg" x1="${toX(0)}" x2="${at}" y1="${ground}" y2="${ground}">`
      + tooltip(`one enemy, the first within ${place(far)}`) + "</line>"
      + `<line class="tg" x1="${at}" x2="${at}" y1="${ground - 4}" y2="${+ground + 4}"/>`, hits);
  },
};
