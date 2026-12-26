// What every picture of the skill previews is made with: its size, its tooltips, its legend, the timeline under a play,
// the drop-down it is in, and the seeded random.
import { escapeHtml, formatSeconds } from "./shared.mjs";

export const PREVIEW_WIDTH = 680;  // px, a row's preview: the skill playing with its hitboxes, and its timeline
export const FADE = 0.35;   // seconds a lit hit takes to fade

// one of a preview's pictures: as wide as the preview (or the part of it its width takes), narrower with it on a narrow
// screen
export function drawing(cls, height, svg, width = PREVIEW_WIDTH) {
  const part = width < PREVIEW_WIDTH ? ` style="width:${(width / PREVIEW_WIDTH * 100).toFixed(2)}%"` : "";
  return `<svg class="${cls}" viewBox="0 0 ${width} ${height}"${part}>${svg}</svg>`;
}
// the tooltip of the svg element it is put in
export const tooltip = words => `<title>${escapeHtml(words)}</title>`;

// A row's drop-down: its pictures and its facts. The play in it goes from start to end (seconds from the cast) and then
// over again at once (skill-play.mjs), and its timeline is as long
export function dropDown({ start = 0, end, pictures, facts }) {
  return `<div class="dt" data-end="${end.toFixed(3)}"${start ? ` data-start="${start}"` : ""}>`
    + `${pictures && `<div class="preview">${pictures}</div>`}<div class="facts">${facts}</div></div>`;
}

// A play's timeline, from its start to its end: its lanes' names ([y, words] each), its spans ({ kind, from, to, y,
// height, words }), a mark for each hit ({ t, words, cls }), a tick every so often and the line that moves along it as
// it plays (skill-play.mjs). base: where its foot is (px)
const LANE_NAMES = 70;  // px, their width
function tickStep(seconds) {
  if (seconds > 12) return 2;
  if (seconds > 6) return 1;
  if (seconds > 2.5) return 0.5;
  return seconds > 1 ? 0.25 : 0.1;
}
export function timelinePicture({ start = 0, end, base, lanes, spans, marks }) {
  const scale = (PREVIEW_WIDTH - LANE_NAMES - 10) / (end - start), zero = LANE_NAMES - start * scale;
  const at = time => (zero + time * scale).toFixed(1), step = tickStep(end - start);
  const upright = (cls, time, top, bottom) =>
    `<line class="${cls}" x1="${at(time)}" x2="${at(time)}" y1="${top}" y2="${bottom}"`;
  const count = Math.floor((end - start) / step + 1e-9) + 1;
  const ticks = Array.from({ length: count }, (unused, index) => start + index * step).map(time =>
    `${upright("tk", time, base, base + 4)}/>`
      + `<text class="tl" x="${at(time)}" y="${base + 14}">${formatSeconds(time)}</text>`);
  return drawing("tpic", base + 20, [
    ...lanes.map(([y, words]) => `<text class="ln" x="4" y="${y}">${words}</text>`),
    ...ticks,
    ...spans.map(({ kind, from, to, y, height, words }) => `<rect class="s-${kind}" x="${at(from)}" y="${y}" `
      + `width="${Math.max(1, (to - from) * scale).toFixed(1)}" height="${height}">${tooltip(words)}</rect>`),
    ...marks.map(({ t, words, cls = "hit" }) => `${upright(cls, t, 1, base - 1)}>${tooltip(words)}</line>`),
    `${upright("ph", start, 0, base)} data-x0="${zero}" data-k="${scale}"/>`,
  ].join(""));
}

// what a preview can draw: the class and the words of its key in the legend
const KEYS = {
  enemies: ["k-en", "enemies (red when the skill hits)"], Ice: ["k-ice", "frozen"], Fire: ["k-fire", "burning"],
  gate: ["k-gate", "cast check"], ray: ["k-ray", "line"],
  chain: ["k-ch", "line, one enemy at a time"], spread: ["k-sp", "random spots"], circle: ["k-ci", "circle"],
  sweep: ["k-sw", "moving area"], box: ["k-bx", "area"], target: ["k-tg", "one enemy"], stop: ["k-stop", "time stop"],
  anim: ["k-anim", "animation"], wait: ["k-wait", "wait"], dash: ["k-dash", "dash"], charge: ["k-dash", "charge"],
  skillLock: ["k-lock", "skill lock"], slayerLock: ["k-slock", "slayer lock"], hit: ["k-hit", "hit"],
  // the familiars'
  appear: ["k-anim", "appear"], charging: ["k-dash", "charging"], windup: ["k-anim", "wind-up"],
  hits: ["k-wait", "hits"],
  finish: ["k-wait", "finish"], manyHits: ["k-hit many", "hits"],
};
// the keys of what a preview draws (kinds; one listed twice is shown once)
export function legend(kinds) {
  const keys = [...new Set(kinds)].map(kind => {
    const [cls, words] = KEYS[kind];
    return `<span><span class="key ${cls}"></span>${words}</span>`;
  });
  return `<div class="legend">${keys.join("")}</div>`;
}

// a seeded random (mulberry32): what is placed at random stays put from one draw to the next
export function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mixed = Math.imul(seed ^ seed >>> 15, 1 | seed);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}
