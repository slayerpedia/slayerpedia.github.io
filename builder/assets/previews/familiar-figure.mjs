// How a Prime Familiar plays in the Familiar Skills preview: the figure with its weapon and its shadow, what its skill
// throws, and PO's beam, from the pictures ("fam ...") and tracks, which skill-play.mjs moves. Places are game
// units from your feet, y up, and times seconds from the cast (PO: from the hold), from the coroutines of
// DemonSkill_Instant, _Duration, _Random and _Delay. A `prime` is one Prime Familiar as familiar-preview.mjs describes
// it (primeFamiliar).
import { INSTANT, DURATION, RANDOM, DELAY, APPEAR, CHARGING, WIND_UP, FINISH } from "./familiar-timing.mjs";
import { stepPlaces, circleCount } from "./familiar-range.mjs";

// the names its pictures are drawn under, by the Attribute's and the Weapon's TypeIndex
const ELEMENT_NAMES = { 1: "Fire", 2: "Water", 3: "Wind", 4: "Earth" };
const WEAPON_KEYS = { 1: "spear", 2: "sword", 3: "scythe", 4: "magic" };
const STAGE_HEIGHT_UNITS = 11.8;  // the top of the battle screen, so the figure and its shadow show

const FIGURE = [-2, 4.5];                            // where the figure's root stands
const ORB = [-5.53, 8.45], CHARGE = [-3.58, 10.76];  // PO's orb as it fires and as it charges
const GONE = 0.833;  // the clip it leaves with
// by style: its root clips, its shadow's, when its weapon swings, and the frame its shadow's attack clip ends on, kept
// as it goes
const CLIPS = {
  [INSTANT]: { figure: "Instant", shadow: "Instant", attack: APPEAR, shadowLast: 5 },
  [DURATION]: { figure: "Instant", shadow: "Duration", attack: APPEAR, shadowLast: 5 },
  [RANDOM]: { figure: "Random", shadow: "Random", attack: APPEAR, shadowLast: 5 },
  [DELAY]: { figure: "Delay", shadow: "Delay", attack: WIND_UP, shadowLast: 4 },
};
const RUNE_SCALE = [0.9, 1.1, 1.35, 2.2, 1];  // by look
const RUNE_AT = 0.333, GONE_RUNE_AT = 0.067;  // into the clips it comes and leaves with

// a picture that always shows and plays, and one whose frame its track picks
const ALWAYS = `data-role="fx" data-t0="-9" data-rate="1" data-to="99"`, STILL = `data-role="still"`;
const during = (start, lasts) => `data-role="fx" data-t0="${start.toFixed(3)}" data-rate="1" `
  + `data-to="${(start + lasts).toFixed(3)}" visibility="hidden"`;
const rounded = value => +value.toFixed(3);
// html moved along a track (skill-play.mjs moveTracks)
const moving = (motion, inside) =>
  inside ? `<g visibility="hidden" data-track='${JSON.stringify(motion)}'>${inside}</g>` : "";
const placedAt = ({ toX, toY, unit }, [x, y], inside) =>
  `<g transform="translate(${toX(x)} ${toY(y)}) scale(${unit.toFixed(3)})">${inside}</g>`;

// what the parts below share: the prime's picture names and times, and how a picture is drawn
function createCast(prime, kit, items) {
  const { type, attribute, weapon, look, times } = prime;
  const item = name => items[`fam ${name}`];
  // a part of the figure: a picture in its own space (100 px a unit inside, so its sizes keep their decimals)
  const part = (name, attributes = ALWAYS, scale = 1) => {
    if (!item(name)) return "";
    const toX = x => (x * 100).toFixed(1), toY = y => (-y * 100).toFixed(1);
    const drawn = kit.fxPicture(`fam ${name}`, item(name), 0, 0, scale, scale, 0, toX, toY, 100, attributes);
    return `<g transform="scale(.01)">${drawn}</g>`;
  };
  return {
    ...prime, ...CLIPS[type], item, part,
    clipSeconds: name => item(name)?.ms.length / 30,
    element: ELEMENT_NAMES[attribute.TypeIndex], arm: WEAPON_KEYS[weapon.TypeIndex],
    level: Math.min(look, 4), tier: look <= 2 ? 1 : Math.min(look, 4),
    end: times.end, gone: times.end + GONE,
    shadowGone: type === DELAY ? times.end - FINISH : times.end,
  };
}

// The pictures its skill throws at the enemies, as kit.playPicture places them: { name, item, x, y, sx, sy, rot
// (degrees), t0 (its start, or a list of them), to, life, over }. spots: where RANDOM's strikes land, by hit
function thrown(cast, kit, { groups, spots }) {
  const { type, element, tier, item, clipSeconds, reach, distance, environment, hitAt, gone } = cast;
  const random = kit.seededRandom(cast.seed * 104729 + 7), between = (from, to) => from + random() * (to - from);
  const placed = [];
  const put = (name, place) => {
    const shown = item(name);
    if (!shown) return;
    const over = Math.max(...[place.t0].flat()) + Math.min(place.life, shown.seen);
    placed.push({ name: `fam ${name}`, item: shown, to: gone + 9, over, ...place });
  };
  if (type === INSTANT) {
    const name = `instant ${element} ${tier}`, life = clipSeconds(name);
    const tilt = Math.abs(30 - reach);
    for (const t0 of hitAt) {
      if (reach === 1) {
        put(name, { t0, x: environment.E1, y: environment.H1 * 0.75, sx: 1.5, sy: 1.5, rot: between(65, 110), life });
      } else {
        put(name, { t0, x: environment.S + distance / 2 + between(-0.25, 0.15), y: between(0.5, 1.25),
          sx: reach / 7 * 2.75, sy: 1.5, rot: Math.round(between(-tilt, tilt)), life });
      }
    }
  } else if (type === DURATION) {
    const name = `duration ${element} ${tier}`, count = circleCount(reach);
    for (let index = 0; index < count; index++) {
      const size = 2 * (0.8 + 0.4 * (index + 1) / count);
      const version = item(name) ? name : `${name} ${random() < 0.5 ? "a" : "b"}`;
      put(version, { t0: hitAt, x: environment.S + 3 * index, y: 0, sx: size, sy: size, rot: 0, life: 1 });
    }
  } else if (type === RANDOM) {
    for (const hit of groups.flat()) {
      put(`random ${element}`, { t0: hit.t, x: spots.get(hit), y: 0, sx: 1.5, sy: 1.5, rot: between(-75, 5),
        life: 1.9 });
    }
  } else {
    put(`charge ${element}`, { t0: -CHARGING, x: CHARGE[0], y: CHARGE[1], sx: 1, sy: 1, rot: 0, life: CHARGING + 1 });
  }
  return placed;
}

function shadowPart({ type, element, look, shadow, shadowLast, shadowGone, attack, hitAt, tick, gone, part }) {
  const clip = name => `shadow ${shadow}_${name}`;
  const swings = type === DURATION
    ? hitAt.flatMap(time =>
      [[rounded(time), clip("Attack"), null], [rounded(time + tick / 2), clip("AttackReady"), null]])
    : [[attack, clip("Attack"), null]];
  const segments = [[0, clip("Appear"), null], ...swings,
    [rounded(shadowGone), clip("Disappear"), "shadow", shadowLast]];
  return moving({ to: gone + 1.5, segments }, part(`shadow ${element} ${type} ${look}`, STILL));
}

// the figure: the rune it comes and goes on, its body and weapon, and the swing's own effects
function figurePart({ type, element, arm, look, level, figure, attack, end, gone, part, clipSeconds }) {
  const body = name => ({ to: gone, segments: [[0, `ready ${arm} ${level}`, name],
    [attack, `attack ${arm} ${level}`, name]] });
  const root = name => ({ to: gone, segments: [[0, `figure ${figure}Appear`, name],
    [rounded(end), `figure ${figure}DisAppear`, name]] });

  const runeScale = 2 * RUNE_SCALE[look - 1];
  const runes = part(`rune ${element}`, during(RUNE_AT, 1), runeScale)
    + part(`gone ${element}`, during(end + GONE_RUNE_AT, 1), runeScale);
  const weaponPart = moving(body("weapon"), part(`arm ${element} ${arm} ${look}`, STILL)
    + (look >= 4 ? part(`weapon ${element} ${arm}`) : ""));
  const bodyPart = moving(body("body"), part(`body ${element}`)
    + part(`figure ${element} ${type} ${look}`, STILL));
  const ready = `ready ${element} ${arm} ${level}`, swing = `attack ${element} ${arm} ${level}`;
  const swingParts = part(ready, during(0, attack)) + part(swing, during(attack, clipSeconds(swing)));
  // the spear is in front of its body, the others behind
  const parts = arm === "spear" ? bodyPart + weaponPart : weaponPart + bodyPart;
  return moving(root("scaler"), runes) + moving(root("sprite"), parts + swingParts);
}

// PO's beam's width, by how far it reaches
function beamWidth(length) {
  if (length <= 20) return 1.25;
  return length <= 30 ? 0.8 : 0.5;
}
// PO's beam from its orb to each step as it hits (its width gone FINISH after the last), the jet round the orb turned
// to it, and the blast on the floor where it lands: { air (at the orb), floor (at your feet) }
function beamParts(cast) {
  const { element, tier, item, part, end, hitAt, shadowGone } = cast;
  const places = stepPlaces(cast), lastPlace = places[places.length - 1];
  const line = item(`beam ${element}`), faded = rounded(end), lastHit = rounded(hitAt[hitAt.length - 1]);
  const towards = x => {
    const across = x - ORB[0], down = ORB[1], length = Math.hypot(across, down);
    return { cosine: across / length, sine: down / length, length };
  };
  // its picture is 1 unit long: stretched along the line, as the game stretches its texture, and to its width
  const beamTo = (x, thickness) => {
    const { cosine, sine, length } = towards(x), width = thickness * line.w / line.h;
    return [cosine * length, sine * length, -sine * width, cosine * width, 0, 0].map(rounded);
  };
  const jetTo = x => {
    const { cosine, sine } = towards(x);
    return [cosine, sine, -sine, cosine, 0, 0].map(rounded);
  };
  // a matrix from each hit on
  const steps = (matrixAt, to = faded) =>
    ({ to, keys: hitAt.map((time, index) => [rounded(time), matrixAt(places[index])]) });

  const thickness = beamWidth(towards(places[0]).length), last = beamTo(lastPlace, thickness);
  const fading = { to: faded, blend: 1,
    keys: [[lastHit, last], [rounded(shadowGone), last], [faded, beamTo(lastPlace, 0.001)]] };
  const beam = part(`beam ${element}`, during(WIND_UP, end - WIND_UP));
  return {
    air: moving(steps(x => beamTo(x, thickness), lastHit), beam) + moving(fading, beam)
      + moving(steps(jetTo), part(`jet ${element} ${tier}`, during(WIND_UP, 2.5)))
      + part(`orb ${element} ${Math.min(tier, 3)}`, during(WIND_UP, end + 0.258 - WIND_UP)),
    floor: moving(steps(x => [1, 0, 0, 1, rounded(x), 0]), part(`floor ${element}`, during(WIND_UP, 2.5))),
  };
}

// The familiar's play, for kit.playPicture ({ placed, behind, before, height }), and when it starts and ends. fx: the
// model's pictures; shapes: familiarRange's
export function familiarPlay(prime, kit, fx, shapes) {
  const { items, places } = fx.manifest;
  const cast = createCast(prime, kit, items);
  const shadow = shadowPart(cast), figure = figurePart(cast);
  const beam = cast.type === DELAY ? beamParts(cast) : null;
  return {
    placed: thrown(cast, kit, shapes),
    height: STAGE_HEIGHT_UNITS,
    behind: stage => placedAt(stage, [FIGURE[0] + places.shadow[0], FIGURE[1] + places.shadow[1]], shadow),
    before: stage => (beam ? placedAt(stage, ORB, beam.air) + placedAt(stage, [0, 0], beam.floor) : "")
      + placedAt(stage, FIGURE, figure),
    start: cast.type === DELAY ? -CHARGING : 0,
    end: cast.gone,
  };
}
