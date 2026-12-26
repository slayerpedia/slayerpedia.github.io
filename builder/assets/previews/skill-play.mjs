// Plays the open rows' previews in the browser (skills.js starts it): each starts when its row opens and, as soon as it
// is over, again. A play lights each range shape at its hits and fades it, flies the moving areas, shows the skill's
// pictures at their frames, moves a familiar's parts and moves a line along the timeline. What moves and when is in the
// drawn html's data- attributes, as skill-stage.mjs and familiar-preview.mjs write them; what is read from them is kept
// on the elements, since this runs every frame.
import { FADE } from "./skill-drawing.mjs";
import { fxFrame } from "./skill-effects.mjs";

const fadeAt = elapsed => elapsed < 0 ? 0 : Math.max(0, 1 - elapsed / FADE);
const setVisible = (element, isVisible) =>
  element.setAttribute("visibility", isVisible ? "inherit" : "hidden");  // "visible" would show it in a hidden part

// starts the loop; manifestOf(element) is the manifest of the pictures of the preview it is in
export function startPlaying(manifestOf) {
  requestAnimationFrame(function tick(now) {
    for (const drop of document.querySelectorAll(".skp .dt[data-end]")) playDrop(drop, now, manifestOf);
    requestAnimationFrame(tick);
  });
}
function playDrop(drop, now, manifestOf) {
  if (drop.closest("tr.detail.hide") || drop.classList.contains("loading")) {
    drop.start = undefined;
    return;
  }
  drop.start ??= now;
  const end = +drop.dataset.end, first = +(drop.dataset.start ?? 0);  // first: below 0, what shows before the cast
  const elapsed = (now - drop.start) / 1000, length = end - first, time = elapsed % length + first;
  // the same moment on the clock of the round before, whose last hits still fade
  const before = elapsed < length ? -Infinity : time + length;
  lightHitboxes(drop, time, before);
  const manifest = manifestOf(drop);
  if (manifest) showPictures(drop, time, before, manifest.items);
  if (manifest) moveParts(drop, time, manifest);
  if (manifest) run(drop, time - first, manifest.items);
  moveLine(drop, time);
}

function lightHitboxes(drop, time, before) {
  for (const shape of drop.querySelectorAll(".ghost[data-from]")) {
    const { from, to = Infinity } = shape.dataset;  // to: when what an enemy suffers ends
    shape.setAttribute("visibility", time >= +from && time < +to ? "visible" : "hidden");
  }
  for (const lit of drop.querySelectorAll(".af")) {
    lit.hits ??= lit.dataset.h.split(",").map(Number);
    const lights = lit.hits.flatMap(hit => [fadeAt(time - hit), fadeAt(before - hit)]);
    lit.setAttribute("opacity", Math.max(0, ...lights).toFixed(3));
  }
  for (const area of drop.querySelectorAll(".am")) {
    const start = +area.dataset.h, elapsed = (time < start && before >= start ? before : time) - start;
    const flight = +area.dataset.d, from = +area.dataset.a, to = +area.dataset.b;
    const flown = Math.min(1, Math.max(0, elapsed / flight)), isFlying = elapsed >= 0 && elapsed <= flight;
    area.setAttribute("x", (from + (to - from) * flown).toFixed(1));
    area.setAttribute("opacity", (isFlying ? 1 : fadeAt(elapsed - flight)).toFixed(3));
  }
}
function moveLine(drop, time) {
  const line = drop.querySelector(".ph");
  if (!line) return;
  const x = (+line.dataset.x0 + time * +line.dataset.k).toFixed(1);
  line.setAttribute("x1", x);
  line.setAttribute("x2", x);
}

// -------------------------------------------------------------------------------------------- the skill's pictures
function showFrame(picture, item, frame) {
  if (picture.frame === frame) return;
  picture.frame = frame;
  for (const [name, value] of Object.entries(fxFrame(item, frame))) {
    picture.firstElementChild.setAttribute(name, value);
  }
}
// a picture's frame at a time of its clip, which loops, goes on from its `from` or holds its last frame
function showClip(picture, item, elapsed, loops) {
  picture.frameEnds ??= item.ms.reduce((ends, ms) => [...ends, (ends.at(-1) ?? 0) + ms / 1000], []);
  const length = picture.frameEnds.at(-1), from = loops ? 0 : item.from;
  let at = Math.min(elapsed, length - 1e-6);
  if (elapsed >= length && from !== undefined) at = from + (elapsed - from) % (length - from);
  showFrame(picture, item, item.seq[Math.max(0, picture.frameEnds.findIndex(end => end > at))]);
}

// The skill's pictures at a time of the play: an "act" one (a state of the skill's motion) and an "fx" one (an effect)
// show from their start to their end, one that is carried on into the next round at the time before, too, until it
// starts again; the idle one loops whenever no act one shows
function showPictures(drop, now, before, items) {
  let isActing = false;
  for (const picture of drop.querySelectorAll("svg.fx[data-role=act], svg.fx[data-role=fx]")) {
    const { isAct, starts, to, life, held, hide, rate, move, isCarried } = picture.plan ??= planOf(picture);
    const time = isCarried && now < starts[0] ? before : now;
    const start = starts.findLast(begun => begun <= time);
    const isOn = start !== undefined && time < Math.min(to, start + life);
    setVisible(picture, isOn && time >= hide);
    if (!isOn) continue;
    isActing ||= isAct;
    const item = items[picture.dataset.fx];
    if (item) showClip(picture, item, (held ?? time - start) * rate, item.loop);
    if (move) {
      const elapsed = Math.max(0, time - move.start);
      picture.setAttribute("x", (move.x + elapsed * move.across).toFixed(1));
      picture.setAttribute("y", (move.y + elapsed * move.down).toFixed(1));
    }
  }
  for (const picture of drop.querySelectorAll("svg.fx[data-role=idle]")) {
    picture.setAttribute("visibility", isActing ? "hidden" : "visible");
    const item = items[picture.dataset.fx];
    if (!isActing && item) showClip(picture, item, now, true);
  }
}
// when a picture shows: from each of its starts (a familiar's ticks have many) for its life, until `to`, but not before
// `hide`; the time of its clip it stays at (held); and its move: from a time on, px a second across and down
function planOf(picture) {
  const { role, t0, to, life, held, hide, rate, move } = picture.dataset;
  const [start, across, down] = (move ?? "").split(",");
  return { isAct: role === "act", starts: t0.split(",").map(Number), to: +to, life: +life || Infinity,
    held: held && +held, hide: hide ? +hide : -Infinity, rate: +rate,
    isCarried: "carried" in picture.dataset,
    move: move && { start: +start, across: +across, down: +down, x: +picture.getAttribute("x"),
      y: +picture.getAttribute("y") } };
}

// ---------------------------------------------------------------------------------------------- a Slayer who runs
// Each after-image is left in the Slayer's pose of that moment, then falls behind, as long as the Slayer runs, and fades
// as the game's clip has it (Ghost_FadeOut_Black)
const GHOST_FADE = 0.25, GHOST_OPACITY = 0.525;
const ghostOpacity = age => GHOST_OPACITY * (1 - 3 * (age / GHOST_FADE) ** 2 + 2 * (age / GHOST_FADE) ** 3);
function run(drop, time, items) {
  for (const ghost of drop.querySelectorAll("svg.fx[data-role=ghost]")) {
    const { t0, every, to, speed, fx } = ghost.dataset, item = items[fx];
    const since = time - t0, age = since % every;
    const isOn = since >= 0 && age < GHOST_FADE && time - age < +to && item;
    setVisible(ghost, isOn);
    if (!isOn) continue;
    ghost.x0 ??= +ghost.getAttribute("x");
    ghost.setAttribute("x", (ghost.x0 - (Math.min(time, +to) - time + age) * speed).toFixed(1));
    ghost.setAttribute("opacity", ghostOpacity(age).toFixed(3));
    showClip(ghost, item, time - age, true);
  }
}

// --------------------------------------------------------------------------------------------- a familiar's parts
// A familiar's parts, moved as the game's clips move them. A <g data-track> holds { to, segments: [[start, track, part,
// frame]] }: from each start the part follows that track of the manifest until the next start; a part of null is
// whichever the track shows then, its name the frame of the part's picture (a shadow), and a frame picks the picture's
// frame itself. Or { to, keys: [[t, matrix, opacity]], blend }: its own matrices, stepped or blended (an
// effect's path too, skill-effects.mjs).
// keysAt and segmentAt give { matrix: six values and the opacity, frame }, or null while the part is hidden
function moveParts(drop, time, manifest) {
  for (const part of drop.querySelectorAll("g[data-track]")) {
    const motion = part.motion ??= JSON.parse(part.dataset.track);
    const find = motion.keys ? keysAt : segmentAt, shown = time < motion.to ? find(motion, time, manifest) : null;
    setVisible(part, shown);
    if (!shown) continue;
    const { matrix, frame } = shown;
    part.setAttribute("transform", `matrix(${matrix.slice(0, 6).map(value => value.toFixed(4)).join(" ")})`);
    part.setAttribute("opacity", (matrix[6] ?? 1).toFixed(3));
    if (frame === undefined) continue;
    const picture = part.picture ??= part.querySelector("svg.fx"), item = manifest.items[picture.dataset.fx];
    showFrame(picture, item, item.seq[frame]);
  }
}
const mix = (one, other, share) => one.map((value, index) => value + (other[index] - value) * share);
function keysAt({ keys, blend }, time) {
  const index = keys.findLastIndex(([start]) => start <= time);
  if (index < 0) return null;
  const [start, matrix] = keys[index], next = blend ? keys[index + 1] : null;
  return { matrix: next ? mix(matrix, next[1], (time - start) / (next[0] - start)) : matrix };
}
function segmentAt({ segments }, time, { tracks, trackFps }) {
  const [start, trackName, part, frame] = segments.findLast(([begun]) => begun <= time) ?? [];
  if (!tracks[trackName]) return null;
  const found = trackAt(tracks[trackName].parts, part, (time - start) * trackFps);
  if (!found) return null;
  return { matrix: found.matrix, frame: frame ?? (part === null ? +found.name : undefined) };
}
// a part of a track at a step of it: a matrix each 1 / trackFps s, blended between, the last one held; 0: hidden
function trackAt(parts, part, step) {
  const at = Math.max(0, step), index = Math.floor(at + 1e-6);
  const matrixAt = (name, from) => parts[name][Math.min(from, parts[name].length - 1)];
  const name = part ?? Object.keys(parts).find(candidate => matrixAt(candidate, index));
  const now = name === undefined ? 0 : matrixAt(name, index);
  if (!now) return null;
  const withOpacity = matrix => matrix.length > 6 ? matrix : [...matrix, 1];
  const next = matrixAt(name, index + 1) || now;
  return { name, matrix: mix(withOpacity(now), withOpacity(next), Math.min(1, at - index)) };
}
