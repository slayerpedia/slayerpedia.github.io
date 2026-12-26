// The pictures of a playing skill: the Slayer's motion and the effects the skill spawns, each with its time and place
// (skill-play.mjs plays them). They come from the model's fx: { manifest, map, folder }.
//
// manifest.items, by the picture's name:
//   file, W, H   its sheet of frames and the sheet's size
//   r            each frame's crop of the sheet: x, y, width, height, then where the crop sits in the frame (x, y)
//   w, h, s      a frame's size, and its pixels a game unit
//   x0, y1       the frame's left and top from the pivot
//   k            the scale it is drawn at already, [across, up]
//   b            what it shows, from the pivot: [left, bottom, right, top]
//   seq, ms      the frames in turn, and how long each stays; len: its length in seconds
//   loop, light  whether it loops, and whether it is drawn as light
//   from         one that stays (life "buff"): played to its end, it goes on from this time of it
// manifest.looks: a skill's Id → effect → Skill Awakening, or "karma" → the number of its own
// colours there (effectPicture)
// map.skills: a skill's Id → { fx: the effects it spawns } (spawnedEffects)
import { escapeHtml, imageUrl } from "./shared.mjs";
import { swingsBetween } from "./skill-actions.mjs";
import { seededRandom } from "./skill-drawing.mjs";
import { evaluate } from "./skill-range.mjs";

// frame `index` of a skill picture: the inner svg showing its crop of the sheet, none when the frame is clear
export function fxFrame(item, index) {
  const [x, y, width, height, offsetX, offsetY] = item.r[index];
  return { x: offsetX, y: offsetY, width, height, viewBox: `${x} ${y} ${width || 1} ${height || 1}` };
}

// One picture with its pivot at (x, y) in game units, scaled (sx, sy; a negative one flips it) and turned `rot` degrees
// (anticlockwise, as the pictures' own angles are) about the pivot. stage: { toX, toY, unit } (skill-stage.mjs)
export function fxPicture(folder, { name, item, x, y, sx = 1, sy = 1, rot = 0 }, { toX, toY, unit }, attributes) {
  const scaleX = sx / item.k[0], scaleY = sy / item.k[1];
  const frameWidth = item.w / item.s, frameHeight = item.h / item.s;
  const width = frameWidth * unit * Math.abs(scaleX), height = frameHeight * unit * Math.abs(scaleY);
  const left = toX(x + Math.min(item.x0 * scaleX, (item.x0 + frameWidth) * scaleX));
  const top = toY(y + Math.max(item.y1 * scaleY, (item.y1 - frameHeight) * scaleY));
  const crop = Object.entries(fxFrame(item, item.seq[0])).map(([key, value]) => `${key}="${value}"`).join(" ");
  // data-href: skills.js loads a row's sheets when it opens
  const sheet = `<image data-href="${escapeHtml(imageUrl(`${folder}/${item.file}`))}" width="${item.W}" `
    + `height="${item.H}"/>`;
  const element = `<svg class="${item.light ? "fx light" : "fx"}" data-fx="${escapeHtml(name)}" ${attributes} `
    + `x="${left}" y="${top}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" `
    + `viewBox="0 0 ${item.w} ${item.h}" preserveAspectRatio="none">`
    + `<svg ${crop} preserveAspectRatio="none">${sheet}</svg></svg>`;

  const transforms = [];
  if (rot) transforms.push(`rotate(${-rot} ${toX(x)} ${toY(y)})`);
  if (scaleX < 0 || scaleY < 0) {  // flipped about its own middle
    const centreX = +left + width / 2, centreY = +top + height / 2;
    transforms.push(`translate(${centreX.toFixed(1)} ${centreY.toFixed(1)})`,
      `scale(${scaleX < 0 ? -1 : 1} ${scaleY < 0 ? -1 : 1})`,
      `translate(${(-centreX).toFixed(1)} ${(-centreY).toFixed(1)})`);
  }
  return transforms.length ? `<g transform="${transforms.join(" ")}">${element}</g>` : element;
}

// ----------------------------------------------------------------------------------------------------- effects
// an effect's picture, as { name, item }: in the skill's colours at its awakening ("^" and their number), and the one
// drawn at its scale (an effect with particles), else the one for every scale; no item when the effect has no picture
function effectPicture({ items, looks }, skill, effect, scale) {
  const nodes = (sign, names) => [...(names ?? [])].sort().map(node => sign + node);
  const look = looks?.[skill.Id]?.[effect.p]?.[effect.paint ? "karma" : skill.awakening];
  const name = [`fx ${effect.p}`, ...nodes("-", effect.hide), ...nodes("+", effect.show), ...(look ? [`^${look}`] : [])]
    .join(" ");
  const [across, up] = scale.map(Math.abs);
  const scaled = `${name} @${across === up ? across : `${across}x${up}`}`;
  return items[scaled] ? { name: scaled, item: items[scaled] } : { name, item: items[name] };
}
// seconds until a picture's last frame that shows anything
function shownLength(item) {
  let time = 0, last = 0;
  item.seq.forEach((frame, index) => {
    time += item.ms[index] / 1000;
    if (item.r[frame][2]) last = time;
  });
  return last;
}

// The copies of an effect: [when, x] each. On "cast" (or no `on`) at t; else at each hit of hit group `on`, lead s
// before it, by default the hit's delay: when what hits appears (once: at the group's first hit only, the picture
// spawned by the call that starts the hits, not by each; n: at its hit n only). x is `at`, a distance expression, or at
// "hit" the hit's own place: where a spread's hit landed, or each enemy a one-by-one hit picks
function copiesOf(effect, { groups, spots, enemies, environment, clock }) {
  const { on = "cast", at = "S" } = effect, place = evaluate(at, environment);
  if (on === "cast") return [[clock.timeOf(effect.t ?? 0), place]];
  const only = effect.once ? 0 : effect.n;
  const hits = (groups[on] ?? []).filter((unused, index) => index === (only ?? index));
  return hits.flatMap(hit => {
    const start = hit.t - (effect.lead ?? hit.delay);
    if (at !== "hit") return [[start, place]];
    if (spots.has(hit)) return [[start, spots.get(hit)]];
    if (!hit.per) return [[start, enemies[0]?.pivot ?? environment.E1]];
    return hit.k === 0 ? enemies.map((enemy, index) => [start + index * hit.every, enemy.pivot]) : [];
  });
}

// The effects a skill spawns at its Skill Awakening (fx.json: from m, to mmax), level (at that Lv. only), press (then:
// the second) and version (karma: true for the Karma one's alone, false for the other's), each at its time and place,
// with random offsets (rx, ry) and scale (sr) drawn per copy, seeded per skill. An effect shows for its life (fx.json,
// the game's destroy timer; none: its own picture's length; null: to the end of the skill's animation or its picture,
// whichever is later; "buff": as long as the skill's buff; "always": as long as the skill is on), moving vx units
// a second if it flies, or fly [its last seconds, to x, y]: there in a line. In a picture with hits it goes at `cut`
// (Waterspout's shield, as it blocks one). dart: thrown, one for each hit of its group (darts)
// play: { groups, spots, enemies, environment, clock }
export function spawnedEffects(fx, skill, play) {
  const { environment, clock } = play, { anim } = skill.action;
  const animationEnd = Math.max(0, anim !== undefined ? clock.timeOf(anim) : 0) || 0;
  const random = seededRandom(skill.Id * 104729 + 7);
  const around = (base, bounds) => bounds ? base + bounds[0] + random() * (bounds[1] - bounds[0]) : base;

  function place(effect, scale, { name, item }, t0, x) {
    const { life = item?.len, fly, vx = 0, rot = 0, fade } = effect, y = evaluate(effect.y ?? 0, environment);
    const factor = around(0, effect.sr) || 1;
    const lasts = { null: Math.max(item?.len ?? 0, animationEnd - t0), buff: skill.buffTime, always: Infinity }[life]
      ?? life ?? 0;
    const to = Math.min(t0 + lasts, play.groups.length && effect.cut || Infinity), stays = life === "buff";
    const lastsTo = length => item && !stays ? Math.min(to, t0 + length) : stays ? to : t0;
    const placed = { name, item, stays, t0, to, shownTo: lastsTo(item && shownLength(item)), over: lastsTo(item?.seen),
      sx: scale[0] * factor, sy: scale[1] * factor, rot, fade, y: around(y, effect.ry), x: around(x, effect.rx),
      flight: to - t0, vx, vy: 0 };
    if (!fly) return placed;
    const [flight, toX, toY] = fly;
    return { ...placed, flight, vx: (evaluate(toX, environment) - x) / flight,
      vy: (evaluate(toY, environment) - y) / flight };
  }

  const shownLevel = skill.level + 1;
  const isIts = ({ m = 0, mmax = 99, level = shownLevel, then = false, karma = !!skill.karma }) =>
    m <= skill.awakening && skill.awakening <= mmax && level === shownLevel && then === skill.second
    && karma === !!skill.karma;
  const effects = (fx.map.skills[skill.Id]?.fx ?? []).filter(isIts);
  const drawnAt = effect => {
    const scale = Array.isArray(effect.scale) ? effect.scale : [effect.scale ?? 1, effect.scale ?? 1];
    return [scale, effectPicture(fx.manifest, skill, effect, scale)];
  };
  return effects.flatMap(effect => {
    const [scale, picture] = drawnAt(effect);
    if (effect.dart) {
      const [[size], landing] = drawnAt(effect.lands);
      return darts(effect, play, around).flatMap(({ hit, start, x, y, rot, keys }) => [
        { ...picture, x: start.x, y: start.y, sx: size, sy: size, rot: 0, t0: 0, to: hit.t, shownTo: hit.t,
          over: hit.t, keys },
        { ...landing, x, y, sx: size, sy: size, rot, t0: hit.t, to: hit.t + effect.lands.life,
          shownTo: hit.t + effect.lands.life, over: hit.t + effect.lands.life }]);
    }
    return copiesOf(effect, play).map(([start, x]) => place(effect, scale, picture, start, x));
  }).filter(effect => [effect.x, effect.y, effect.t0].every(Number.isFinite));
}

// The things a skill throws one after another (Sea Judgment's spears), one for each hit of the group: each waits
// where `starts` puts it ([time, x, y, turn in degrees, size] each, from its cast on), turns to its target from turn[0]
// to turn[1] and is there s seconds after it sets off, on a curve by way of the point `bow` ahead of it, drawn back a
// little first as the game eases it. to: the target; rx, ry: at random around it. Gives { hit, start, keys (its path:
// [time, x, y, turn, size] each), x, y, rot (where and how it lands) }
const FLIGHT_STEPS = 8, STEEP = 1.70158;
const easeInBack = share => (STEEP + 1) * share ** 3 - STEEP * share ** 2;
function darts({ on, dart }, { groups, environment }, around) {
  const { s: flight, turn, bow, to, rx, ry, starts } = dart, [toX, toY] = to.map(place => evaluate(place, environment));
  return (groups[on] ?? []).map((hit, index) => {
    const path = starts[index % starts.length], leaves = hit.t - flight;
    const poseAt = time => {
      const next = path.findIndex(([at]) => at > time);
      if (next <= 0) return path.at(next).slice(1);
      const [[from, ...one], [until, ...other]] = path.slice(next - 1, next + 1);
      return one.map((value, part) => value + (other[part] - value) * (time - from) / (until - from));
    };
    const [startX, startY, , size] = poseAt(leaves), x = around(toX, rx), y = around(toY, ry);
    const [across, up] = [x - startX, y - startY], length = Math.hypot(across, up);
    const rot = Math.atan2(up, across) * 180 / Math.PI;
    const [bowX, bowY] = [startX + across / length * bow, startY + up / length * bow];
    const waits = [...new Set([...path.map(([at]) => at), ...turn])].filter(at => at < leaves)
      .sort((one, other) => one - other).map(at => {
        const [atX, atY, own, scale] = poseAt(at), turned = (at - turn[0]) / (turn[1] - turn[0]);
        return [at, atX, atY, own + (rot - own) * Math.min(1, Math.max(0, turned)), scale];
      });
    const flies = Array.from({ length: FLIGHT_STEPS + 1 }, (unused, step) => {
      const share = easeInBack(step / FLIGHT_STEPS), rest = 1 - share;
      const along = (from, by, until) => rest * rest * from + 2 * share * rest * by + share * share * until;
      return [leaves + flight * step / FLIGHT_STEPS, along(startX, bowX, x), along(startY, bowY, y), rot, size];
    });
    return { hit, start: { x: startX, y: startY }, keys: [...waits, ...flies], x, y, rot };
  });
}

// When the effects that a skill's cast starts (or a passive's act) begin and are over, the buff's own when it has one
// (Waterspout's splash comes only as you dodge): [0, 0] with none, no end for those always on. What it throws is over
// as the last has landed (groups: its hits), the trail of a run with the buff
export function effectsTime(fx, skill, groups, environment, clock) {
  const fromCast = { groups: [], spots: new Map(), enemies: [], environment, clock };
  const effects = fx ? spawnedEffects(fx, skill, fromCast) : [], buffs = effects.filter(effect => effect.stays);
  const timed = buffs.length ? buffs : effects, starts = timed.map(effect => effect.t0);
  if (timed.some(effect => effect.to === Infinity)) return [0, Infinity];
  const { fx: own = [], trail } = fx?.map.skills[skill.Id] ?? {};
  const landed = own.filter(({ dart }) => dart).flatMap(({ on, lands }) =>
    (groups[on] ?? []).map(hit => hit.t + lands.life));
  return [timed.length ? Math.min(...starts) : 0,
    Math.max(0, trail ? skill.buffTime : 0, ...landed, ...timed.map(effect => effect.shownTo))];
}

// -------------------------------------------------------------------------------------------------- the Slayer
const IDLE = 1;  // the Animator state standing by
// a pose the cut-in's coroutine holds, not its clip: seconds by state (50 through the 0.4 s cut-in, 51 SkillWait)
const HELD = { 50: 0.4, 51: 0.3 };
const HIDDEN = { 35: 0.8 };  // the states that hide you (Demon Hunt's), until this clip time

export function standing({ manifest }) {
  const name = manifest.states[IDLE], item = manifest.items[name];
  return item ? [{ name, item, role: "idle" }] : [];
}
// a state's speed: a Skill Awakening's own, else timing.json states' ("0.01 × F" plays at F / 100, a number at that)
function stateRate(info, state, { states }, speedFactor) {
  const speed = String(states?.[state]?.[1] ?? "1");
  return parseFloat(info.speed) || (/F/.test(speed) ? 0.01 * speedFactor : parseFloat(speed) || 1);
}
// The Slayer for a skill, as the pictures to show ({ name, item, role, t0, end, rate, hide }): standing by, and each
// Animator state the skill plays in turn; the last one holds its last frame to the animation's end, or until the Slayer
// is free to swing again
export function slayer({ manifest }, skill, timing, { timeOf, speedFactor }) {
  const info = skill.action, acts = [];
  let start = 0;
  for (const state of info.state ?? []) {
    const name = manifest.states[state], item = manifest.items[name];
    if (!item) continue;
    const rate = stateRate(info, state, timing, speedFactor);
    const hide = state in HIDDEN ? start + HIDDEN[state] / rate : null;
    acts.push({ name, item, role: "act", t0: start, rate, hide });
    start += HELD[state] ?? item.len / rate;
  }
  const lastEnd = info.slayerLock === undefined ? start : timeOf(info.slayerLock);
  acts.forEach((act, index) => act.end = acts[index + 1]?.t0 ?? lastEnd);
  return [...standing({ manifest }), ...acts];
}
// The Slayer running at speed (units a second) from a time on, as actors. An after-image is left behind every
// `step` seconds, at the Slayer's place and in the pose of that moment; it stays there
// and fades (skill-play.mjs), GHOSTS of them in turn
const RUN = 2, GHOSTS = 4;  // the Animator state; how many after-images there are
export function running({ manifest }, { from, until, speed, step }) {
  const name = manifest.states[RUN], item = manifest.items[name];
  if (!item) return [];
  const ghosts = Array.from({ length: GHOSTS }, (unused, index) => ({ name, item, role: "ghost",
    t0: from + index * step, every: GHOSTS * step, end: until, speed }));
  return [...ghosts, { name, item, role: "act", t0: from, rate: 1, end: until, hide: null }];
}
// The Slayer's basic attacks, as pictures like slayer()'s:
//   between(from, until)      one for each clip, shown at each of its swings (t0: their starts; life: how long one is)
//   strikes(from, until)      when each of them hits, and the slash it draws: { t, slash } each
//   frozen(from, at, until)   the swing that is on at a time, of those since from, held there until another (for a
//                             familiar's hold)
//   items                     every clip's, for the room they take
// faster: { from, speedFactor }, the attack speed from a time on (a skill that gives you some)
export function basicAttacks({ manifest }, { swings: clips }, { speedFactor }, faster = null) {
  const pictureOf = (state, rate) => ({ name: manifest.states[state], item: manifest.items[manifest.states[state]],
    role: "act", rate, hide: null });
  const swingsOf = (from, until) => {
    if (!faster) return swingsBetween(clips, from, until, speedFactor);
    const before = swingsBetween(clips, from, Math.min(until, faster.from), speedFactor);
    return [...before, ...swingsBetween(clips, before.at(-1)?.end ?? from, until, faster.speedFactor)];
  };
  return {
    items: clips.map(({ state }) => pictureOf(state, 1)),
    between(from, until) {
      const swings = swingsOf(from, until), kinds = new Set(swings.map(({ state, rate }) => `${state} ${rate}`));
      return [...kinds].map(kind => {
        const mine = swings.filter(({ state, rate }) => `${state} ${rate}` === kind);
        const [{ state, rate, t0, end }] = mine;
        return { ...pictureOf(state, rate), t0: mine.map(swing => swing.t0), life: end - t0, end: until };
      });
    },
    strikes: (from, until) => swingsOf(from, until).filter(({ hit }) => hit < until)
      .map(({ hit, slash }) => ({ t: hit, slash })),
    frozen(from, at, until) {
      const { state, t0, rate } = swingsOf(from, at).at(-1) ?? { state: clips[0].state, t0: at, rate: 1 };
      return [{ ...pictureOf(state, rate), t0: at, held: (at - t0) * rate, end: until }];
    },
  };
}
