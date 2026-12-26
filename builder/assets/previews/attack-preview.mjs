// The Basic Attacks article's preview, drawn from a model as skill-preview.mjs's are: the settings bar, and a table of
// the Slayer's three swings in the skill tables' style, each row opening into the swing playing over its hitbox, with
// its timeline and its facts. No Node and no DOM, like skill-preview.mjs.
//
// model: skill-preview.mjs's, with no skills, and picks: how often each of timing.swings is picked, in %: { after: one
// for each swing it can come after, average: in the long run }
import { fact, factGroup, under } from "./shared.mjs";
import { slashes } from "./skill-common.mjs";
import { dropDown, legend } from "./skill-drawing.mjs";
import { swingsBetween } from "./skill-actions.mjs";
import { slayer } from "./skill-effects.mjs";
import { createPage, settingsBar } from "./skill-preview.mjs";
import { farthest, reachText, shapesOf } from "./skill-range.mjs";
import { playPicture } from "./skill-stage.mjs";
import { rowsTable } from "./skill-tables.mjs";
import { hitGroups, timeline } from "./skill-timing.mjs";

const REACH = ["target", "AD"];  // a strike's hitbox (skill-range.mjs SHAPES): the first enemy in reach

// the swings at the page's attack speed: { id, name, picks, isLong, hit, end, slash, action (skill-actions.mjs's) }
function swingsOf({ model: { timing: { swings: clips }, picks }, clock: { speedFactor } }) {
  const longest = Math.max(...clips.map(clip => clip.s));
  return clips.map((clip, index) => {
    const [{ hit, end, slash }] = swingsBetween([clip], 0, clip.hit, speedFactor);
    const action = { state: [clip.state], slayerLock: end, seg: [{ k: "anim", a: 0, b: end }], draw: [REACH],
      hits: [{ name: "strike", at: [hit], shape: REACH }] };
    return { id: `swing-${index + 1}`, name: `Swing ${index + 1}`, picks: picks[index],
      isLong: clip.s === longest, hit, end, slash, action };
  });
}

const cell = (html, cls = "n") => `<td class="${cls}">${html}</td>`;
const average = ({ average }) => `${average.toFixed(1)}%`;
// how often a swing is picked right after another
const pickedAfter = last => ({ head: `Picked<br>after ${last + 1}`,
  title: `how often it is the next swing when your last one was Swing ${last + 1}`,
  cell: (page, { picks }) => cell(`${Math.round(picks.after[last])}%`) });
const COLUMNS = [
  { head: "", cell: () => '<td class="tog" title="see it play, with its timeline and exact numbers">▸</td>' },
  { head: "Swing", title: "your Slayer's three basic attacks",
    cell: (page, { name, isLong }) => cell(`<b>${name}</b>${under(isLong ? "long" : "short", "sub")}`, "name") },
  { head: "Damage", cls: "r", title: "its one strike, in % of ATK", cell: () => cell("100%", "r") },
  ...[0, 1, 2].map(pickedAfter),
  { head: "Average", title: "how many of all your swings are this one",
    cell: (page, { picks }) => cell(average(picks)) },
  { head: "Range", title: "how far ahead of you it can hit, in world units, for the scenario above",
    cell: ({ environment }, { action }) =>
      cell(+farthest(shapesOf(action, environment)).toFixed(1) + under("1 enemy")) },
  { head: "Strike", title: "when it hits, from the start of the swing",
    cell: ({ clock }, { hit }) => cell(clock.roundSeconds(hit) + under(clock.speed)) },
  { head: "Animation", title: "how long the whole swing takes: the next one starts when it ends",
    cell: ({ clock }, { end }) => cell(clock.roundSeconds(end) + under(clock.speed)) },
];

// a row's drop-down
function detail(page, swing) {
  const { model: { fx, range, timing }, clock, environment } = page, { action, hit, end, slash, picks } = swing;
  const stage = playPicture({ range, fx, clock }, { reach: action, check: null, environment,
    groups: hitGroups(action, clock), spots: [], actors: slayer(fx, { action }, timing, clock),
    over: slashes(fx, [{ t: hit, slash }]), until: end });
  const atSpeed = time => `${clock.seconds(time)} <span class="at">${clock.speed}</span>`;
  const facts = [
    factGroup("Strike", [fact("Damage", "your ATK"), fact("When", atSpeed(hit)),
      fact("Where", reachText("at the first enemy within [[AD]]", environment, clock)),
      fact("Hits", "only that enemy")]),
    factGroup("Timing", [fact("Animation", atSpeed(end))]),
    factGroup("How often", [...picks.after.map((share, last) =>
      fact(`After Swing ${last + 1}`, `${+share.toFixed(1)}%`)), fact("Average", average(picks))]),
  ];
  const pictures = stage.svg + timeline(action, clock, stage.end, false) + legend([...stage.kinds, "anim", "hit"]);
  return dropDown({ end: stage.end, pictures, facts: facts.join("") });
}

export function drawAttacks(model, settings, text) {
  const page = createPage({ model, settings, text }), swings = swingsOf(page);
  const rows = swings.map(swing => ({ id: swing.id, cells: COLUMNS.map(column => column.cell(page, swing)),
    drop: detail(page, swing) }));
  return `${settingsBar(page)}\n<h2 id="swings">The three swings</h2>${rowsTable(COLUMNS, rows)}`;
}
