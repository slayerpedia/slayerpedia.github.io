// A Battle familiar's timing: when its hits come and how long game time stops, its timeline, and its row and drop-down.
// The Familiars article shows the four Battle familiars with it (builder/groups/skills.mjs), and the Familiar Skills
// preview (familiar-preview.mjs) every Prime Familiar. No Node and no DOM, like skill-preview.mjs.
import { escapeHtml, picture, fact, factGroup, under, countOf, createTimes, familiarIconPath } from "./shared.mjs";
import { dropDown, legend, timelinePicture } from "./skill-preview.mjs";

// the styles: a Battle familiar's TypeIndex (DemonSkill_Instant, _Duration, _Random and _Delay)
export const INSTANT = 1, DURATION = 2, RANDOM = 3, DELAY = 4;
const HIT_NAMES = { [INSTANT]: "hit", [DURATION]: "tick", [RANDOM]: "strike", [DELAY]: "hit" };
export const APPEAR = 1.333;  // the appear clip, seconds: the same for every style
export const CHARGING = 2;    // seconds Delay's orb charges before it holds you
export const WIND_UP = 1;     // seconds Delay holds before its first hit
export const FINISH = 0.325;  // seconds Delay's finish effect takes, after its last hit
export const IMMORTAL = 6;    // GradeTypes: a familiar's contract skill works at Immortal
const TICK = 1;               // seconds between Duration's ticks
const MANY_HITS = 25;  // from this many on, Delay's hits come one a frame

// a familiar's hit count, from a DemonSkillData row (Delay's column holds its wait first)
export function hitCount(familiar, row) {
  if (!row) return 0;
  const values = row[`AttackStyle${familiar.TypeIndex}`];
  return familiar.TypeIndex === DELAY ? values[1] : values[0];
}
// Seconds between a familiar's ticks at a star: PE's contract skill cuts them by its first value, in %. contracts: a
// familiar's Id → its contract skill's values (DemonImmortalSkillData)
export const tickSeconds = ({ Id: id, TypeIndex: type }, row, contracts) =>
  type === DURATION && row?.Grade >= IMMORTAL ? TICK * (1 - contracts[id][0] / 100) : TICK;
export const countedHits = (type, hits) => countOf(hits, HIT_NAMES[type]);

const evenly = (hits, start, step) => Array.from({ length: hits }, (unused, index) => start + index * step);
function instantGap(hits) {
  if (hits <= 10) return 0.175;
  return hits <= 20 ? 0.12 : 0.075;
}

// Each style's timeline for a number of hits. Each hit comes before its wait in every style's coroutine (Instant: wait
// 0.15, then hit + spacing; Duration: wait 0.1, release, then a tick + 2 × half its gap; Random: strike + 0.1), so
// the marks sit at each gap's start
const TIMELINES = {
  [INSTANT](hits) {
    const first = APPEAR + 0.15, gap = instantGap(hits), end = first + hits * gap;
    return { segments: [["anim", 0, APPEAR, "appear"], ["wait", APPEAR, end, "hits"]],
      marks: evenly(hits, first, gap), gap, end, stop: [0, end], held: end };
  },
  [DURATION](hits, tick) {
    const released = APPEAR + 0.1, end = released + hits * tick;
    return { segments: [["anim", 0, APPEAR, "appear"], ["wait", released, end, "ticks"]],
      marks: evenly(hits, released, tick), gap: tick, end, stop: [0, released], held: released };
  },
  [RANDOM](hits) {
    const end = APPEAR + hits * 0.1;
    return { segments: [["anim", 0, APPEAR, "appear (held, game time runs)"], ["wait", APPEAR, end, "strikes"]],
      marks: evenly(hits, APPEAR, 0.1), gap: 0.1, end, stop: null, held: APPEAR };
  },
  // its hits are one segment of the timeline, not a mark each
  [DELAY](hits) {
    const many = hits >= MANY_HITS, lastHit = WIND_UP + (many ? hits * 0.025 : 0.5), end = lastHit + FINISH;
    const segments = [["charge", -CHARGING, 0, "charging"], ["anim", 0, WIND_UP, "wind-up"],
      ["hits", WIND_UP, lastHit, `${hits} hits`], ["wait", lastHit, end, "finish effect"]];
    return { segments, marks: [], start: -CHARGING, end, stop: [0, lastHit], held: lastHit, many };
  },
};
// The timeline of a style (TypeIndex) with that many hits (Duration's tickSeconds apart), in seconds from the cast
// (Delay: from the hold, so what comes before it is below 0: start, none for the others): its segments [kind, from, to,
// name], the time of each hit (marks) and the time between two (gap), its end, its time stop [from, to] (null: none),
// how long it holds you, and whether the hits come one a frame (many), so that its times are the least it takes
export const familiarTimes = (type, hits, tick) => TIMELINES[type](hits, tick);

// When each hit lands, Delay's too: hit k at 1 + k × 0.5 / N (N < 25) or 1 + k × 0.025 from the hold
export function hitTimes(type, hits, tick) {
  if (type !== DELAY) return familiarTimes(type, hits, tick).marks;
  return evenly(hits, WIND_UP, hits < MANY_HITS ? 0.5 / hits : 0.025);
}

// a familiar's timeline at a star's row
const timesAt = (familiar, row, contracts) =>
  familiarTimes(familiar.TypeIndex, hitCount(familiar, row), tickSeconds(familiar, row, contracts));
// The timeline as a picture: lanes for the time stop and the familiar, and a red mark each hit. start, end: the play's
function drawTimeline(times, start, end, seconds) {
  const words = ([kind, from, to, name]) => `${name} ${seconds(from)} → ${seconds(to)}`
    + (times.many && !["anim", "charge"].includes(kind) ? " (at least)" : "");
  const span = (segment, y, height) =>
    ({ kind: segment[0], from: segment[1], to: segment[2], y, height, words: words(segment) });
  const delayPace = times.many ? `, one a frame, at least ${seconds(0.025)} apart` : ` in ${seconds(0.5)}`;
  const segments = times.segments.map(([kind, from, to, name]) =>
    [kind, from, to, kind === "hits" ? name + delayPace : name]);
  return timelinePicture({ start, end, base: 50, lanes: [[11, "time stop"], [31, "familiar"]],
    spans: [...segments.map(segment => span(segment, 20, 16)),
      ...times.stop ? [span(["stop", ...times.stop, "game-time stop"], 4, 8)] : []],
    marks: times.marks.map(t => ({ t, words: seconds(t) })) });
}

// a table's head, after its two columns without one (the triangle and the picture): each column's [name, hover text,
// class]
export function tableHead(columns) {
  const heads = columns.map(([name, title, cls]) =>
    `<th${cls ? ` class="${cls}"` : ""}${title ? ` title="${title}"` : ""}>${name}</th>`);
  return `<thead><tr><th></th><th></th>${heads.join("\n      ")}\n    </tr></thead>`;
}
// the columns timingCells fills; time: the hover text of the whole time and the hits under it
export const timingHeads = time => [
  ["Time", time],
  ["Time stop", "how long game time stops, from the cast (PO: from the hold), while you are held"],
];

// the parts of a familiar's row and its drop-down. familiar: a DemonBaseData row, with its style's texts as t
// (timing.json familiars.styles); row: the DemonSkillData row of its star
// model: { timing, familiars: { awakening: tickSeconds' contracts } }
export function createFamiliarKit({ model, text }) {
  const { seconds, roundSeconds, timeHtml } = createTimes(text, model.timing);
  const contracts = model.familiars.awakening;

  // rounded, as in the skills' tables: the drop-down has them exact
  function timingCells(familiar, row) {
    const type = familiar.TypeIndex, { stop, end } = timesAt(familiar, row, contracts);
    const hits = countedHits(type, hitCount(familiar, row)) + (type === DELAY ? " from the hold" : "");
    return `<td class="n">${roundSeconds(end)}${under(hits)}</td>`
      + `<td class="n">${stop ? roundSeconds(stop[1] - stop[0]) : `<span class="dim">none</span>`}</td>`;
  }

  // its times at that star, then how they go at any (timing.json's words, N its hits)
  function timingFacts(familiar, row) {
    const style = familiar.t, type = familiar.TypeIndex, isDelay = type === DELAY;
    const { marks, gap, many, stop, end } = timesAt(familiar, row, contracts);
    const pace = many ? `one a frame, at least ${seconds(0.025)} apart` : `within ${seconds(0.5)}`;
    const hits = isDelay ? `from ${seconds(WIND_UP)}, ${pace}`
      : `from ${seconds(marks[0])}, ${seconds(gap)} apart`;
    const stopWords = timeHtml(style.stop);
    return factGroup("Timing", [
      fact("Appears", !isDelay && `${seconds(0)} → ${seconds(APPEAR)}`),
      fact("Charging", isDelay && `${seconds(-CHARGING)} → ${seconds(0)}, before it holds you`),
      fact("Hits at", hits),
      fact("Time stop", stop ? `${stop.map(seconds).join(" → ")} (${stopWords})` : stopWords),
      fact("Total", seconds(end)),
      fact("Other skills", timeHtml(style.during)),
      fact("For N hits", `${timeHtml(style.hits)}. In all ${timeHtml(style.total)}`),
      fact("Note", style.notes && timeHtml(style.notes)),
    ]);
  }

  // A familiar's drop-down: its timeline and its facts. play: Familiar Skills' picture of it playing over its hitboxes
  // ({ svg, kinds, damage, facts }), and when that starts and ends, in seconds (none: with its timeline)
  function familiarDetail(familiar, row, play = {}) {
    const isDelay = familiar.TypeIndex === DELAY, times = timesAt(familiar, row, contracts);
    const from = isDelay ? `the hold (after its ${seconds(2)} wait and any skill of yours)` : "the cast";
    const star = escapeHtml(String(text("DEMON_STAR")).replace("{0}", row?.Level ?? "–"));
    const keys = legend([...play.kinds ?? [], ...times.stop ? ["stop"] : [],
      ...isDelay ? ["charging", "windup", "finish", "manyHits"] : ["appear", "hits", "hit"]]);
    const hits = countedHits(familiar.TypeIndex, hitCount(familiar, row));
    const facts = `<div class="dim">${star}: ${hits}, in real seconds from ${from}</div>`
      + (play.damage ?? "") + timingFacts(familiar, row) + (play.facts ?? "");
    const { start = times.start ?? 0, end = times.end } = play;
    const pictures = (play.svg ?? "") + drawTimeline(times, start, end, seconds) + keys;
    return dropDown({ start, end, pictures, facts });
  }

  const head = () => tableHead([
    ["Familiar"],
    ["Trigger", "it casts once, back at a stage start or restart, a boss set-up, a mode's set-up or a battle change"],
    ...timingHeads("from the cast to the last hit's wait (PO: from the hold, its finish effect included), with its "
      + "hits at that star under it"),
  ]);

  // a Battle familiar's row in the Familiars article's timing table, and its drop-down, which skills.js opens on a
  // click; extra: html under its name; open: the drop-down starts open
  function familiarRow(familiar, row, open = false, extra = "") {
    const { Id: id, TypeIndex: type } = familiar;
    const name = escapeHtml(text(`DEMON_NAME_${id}`));
    const links = under(extra.replace(/^ · /, ""));
    return `<tr class="sr" id="sk-${id}" data-id="${id}">`
      + `<td class="tog" title="its hitboxes and timeline">${open ? "▾" : "▸"}</td>`
      + `<td class="ic">${picture(familiarIconPath(type, row?.EffectLevel), "", "")}</td>`
      + `<td class="name"><b>${name}</b>${links}</td>`
      + `<td class="n">${type === DELAY ? "Auto, on its own" : "once a battle"}</td>`
      + `${timingCells(familiar, row)}</tr>`
      + `<tr class="detail${open ? "" : " hide"}" data-for="${id}"><td colspan="6">`
      + `${familiarDetail(familiar, row)}</td></tr>`;
  }

  return { head, familiarRow, familiarDetail, timingCells };
}
