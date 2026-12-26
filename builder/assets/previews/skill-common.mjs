// What every fight shows, whatever the skill, over a skill's own effects (skill-effects.mjs) on its stage
// (skill-stage.mjs): the flash as it is cast, the slash of each swing of the sword, and on an enemy the burst of each
// hit and what it suffers: frozen (tinted blue), burning (tinted red) or stunned (stars over its head).
import { seededRandom } from "./skill-drawing.mjs";

// the names of their pictures ("fx <name>", then the scale one with particles is drawn at)
const BURST = "HitEffect", ICE_BURST = "HitEffect_Ice", STUNNED_BURST = "HitEffect_Stun", STARS = "StunStateEffect";
export const isCommonPicture = name => /^fx (HitEffect|StunStateEffect|SwordEffect|SkillActionEffect)/.test(name);

// each where the game puts it, in game units from your feet or an enemy's, and as big
const FLASH = { x: 0.4536, y: 0.693, scale: 3.6 }, SLASH = { x: 0, y: 2.61, scale: 1.8 }, BURST_SCALE = 0.7;
const BURST_ACROSS = [0, 1], BURST_UP = [-0.5, 0.5];  // a burst is at random in these
const STARS_UP = 1.2;  // over its head
const MONSTER_HEIGHT = 2.627;  // a monster's body at scale 1
const SLOTS = 3;  // the places an enemy's bursts take in turn: one still showing isn't cut off by the next

function picture({ manifest: { items } }, name, scale) {
  const [found] = [`fx ${name} @${scale}`, `fx ${name}`].filter(key => items[key]);
  return found && { name: found, item: items[found], sx: scale, sy: scale, rot: 0, to: Infinity };
}
// a picture shown at each of some times, for as long as it plays
const shownAt = (shown, place, times) => shown && times.length
  ? [{ ...shown, ...place, t0: [...times].sort((one, other) => one - other), life: shown.item.len }] : [];

// the flash of a cast, in the element's colours (its name; "" for none); times: when
export const flashes = (fx, element, times) =>
  shownAt(picture(fx, `SkillActionEffect${element && `_${element}`}`, FLASH.scale), FLASH, times);
// the slashes: [{ t, slash (which of the game's four) }]
export const slashes = (fx, strikes) => [1, 2, 3, 4].flatMap(slash => shownAt(
  picture(fx, `SwordEffect${slash === 1 ? "" : slash}`, SLASH.scale), SLASH,
  strikes.filter(strike => strike.slash === slash).map(strike => strike.t)));

// The bursts on the enemies: landed: [body, time, hit] each; burstOf(body, time, hit): which one (burstFor)
export function bursts(fx, landed, burstOf = () => BURST) {
  const random = seededRandom(5), within = ([low, high]) => low + random() * (high - low);
  const counts = new Map(), slots = new Map();
  for (const [body, time, hit] of [...landed].sort((one, other) => one[1] - other[1])) {
    const name = burstOf(body, time, hit), count = counts.get(body) ?? 0;
    const key = `${body.index} ${count % SLOTS} ${name}`;
    counts.set(body, count + 1);
    if (!slots.has(key)) slots.set(key, { name, times: [], x: body.pivot + within(BURST_ACROSS), y: within(BURST_UP) });
    slots.get(key).times.push(time);
  }
  return [...slots.values()].flatMap(({ name, times, ...place }) =>
    shownAt(picture(fx, name, BURST_SCALE), place, times));
}
// an ice burst for a hit that is stronger on a frozen enemy, on one; an orange one on a stunned enemy with a skill
// that is (against: Demolition)
export const burstFor = (spans, against) => (body, time, hit) => {
  const has = kind =>
    spans.some(span => span.kind === kind && span.body === body && span.from < time && time <= span.to);
  if (hit?.onFrozen && has("Ice")) return ICE_BURST;
  return against === "Stun" && has("Stun") ? STUNNED_BURST : BURST;
};

// ------------------------------------------------------------------------------------------ what an enemy suffers
// { kind: Ice | Stun | Fire, body, from, to } each, from the hits that landed ([body, time, hit] each); one on an enemy
// that has it already makes it last longer. A chance is drawn for each hit on each enemy; when none comes up, the
// first enemy's last hit has it, so that it shows
export function sufferings(landed) {
  const random = seededRandom(11), spans = [];
  const suffer = (kind, body, from, seconds) => {
    const on = spans.find(span => span.kind === kind && span.body === body && span.from <= from && from <= span.to);
    if (on) on.to = Math.max(on.to, from + seconds);
    else spans.push({ kind, body, from, to: from + seconds });
  };
  const inOrder = [...landed].sort((one, other) => one[1] - other[1]);
  for (const [body, time, { burn }] of inOrder) {
    if (burn) suffer("Fire", body, time, burn.ticks * burn.every);
  }
  const able = inOrder.filter(([, , { status, k }]) => status && !(status.only && k > 0));
  const drawn = able.filter(([, , { status }]) => !status.chance || random() * 100 < status.chance);
  // stronger on a frozen enemy: one is frozen early enough for a later hit to show that
  const frozenFor = able.filter(([body, time, { onFrozen }], index) => onFrozen
    && able.slice(index + 1).some(([other, later]) => other === body && later > time)).slice(0, 1);
  const chosen = drawn.length || frozenFor.length ? [...frozenFor, ...drawn]
    : able.filter(([body]) => body === able[0][0]).slice(-1);
  for (const [body, time, { status }] of chosen) suffer(status.status, body, time, status.s);
  return spans;
}
// the stars over the stunned
export const stars = (fx, spans) => spans.filter(span => span.kind === "Stun").flatMap(({ body, from, to }) => {
  const scale = body.enemy.h / MONSTER_HEIGHT, shown = picture(fx, STARS, scale);
  return shown ? [{ ...shown, x: body.pivot, y: body.enemy.h + STARS_UP, t0: [from], to, life: to - from }] : [];
});
export const starsTop = ({ enemy }) => enemy.h + STARS_UP + 0.5 * enemy.h / MONSTER_HEIGHT;
