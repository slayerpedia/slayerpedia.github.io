// Makes the skill previews interactive. build.mjs adds this script to every page that has a skill table; a page does
// nothing else to opt in.
//
// A preview (a Skills article's, the Familiar Skills article's) is a <div class="skp"
// data-skill-preview="skills|attacks|familiars"> the builder drew at the default settings, followed by a <script
// type="application/json" data-skill-model> block: the data and game text the preview is made from. This script
//   - draws the preview again from that model (with the same code the builder used: skill-preview.mjs and
//     attack-preview.mjs, familiar-preview.mjs) when a setting in its bar changes; the settings last until the page is
//     left
//   - opens and closes a row on a click: any skill table's (the Familiars article's too), and a #sk-<id> link opens
//     its row
//   - plays the open rows' previews, once their pictures have loaded (skill-play.mjs)
//   - fixes the tables' widths so opening a row never moves a column, and pins the tables' headers under the bar
//   - recolours the Prime Familiars' pictures by their element (familiar-colours.mjs)
// It changes no words and no numbers: every one of them comes from the model.
import { DEFAULT_SETTINGS, PREVIEW_WIDTH, drawSkills } from "./skill-preview.mjs";
import { elementSymbols } from "./shared.mjs";
import { startPlaying } from "./skill-play.mjs";
import { drawAttacks } from "./attack-preview.mjs";
import { drawFamiliars } from "./familiar-preview.mjs";
import { paintFamiliars } from "./familiar-colours.mjs";

const DRAW = { skills: drawSkills, attacks: drawAttacks, familiars: drawFamiliars };
let settings = { ...DEFAULT_SETTINGS };  // the page's, at the defaults it was drawn at; never saved

// ------------------------------------------------------------------------------------------------------ previews
const previews = [];  // { container, model, draw, text }
function findPreviews() {
  for (const container of document.querySelectorAll(".skp[data-skill-preview]")) {
    const block = container.nextElementSibling;
    if (!block?.matches("script[data-skill-model]")) throw new Error("a skill preview has no model after it");
    const model = JSON.parse(block.textContent);
    // a text key the builder did not record is a bug in what it recorded, not a text to guess
    const text = key => {
      if (!(key in model.text)) throw new Error(`the skill preview has no game text for ${key}`);
      return model.text[key];
    };
    previews.push({ container, model, draw: DRAW[container.dataset.skillPreview], text });
  }
}

// Draws a preview again at the settings, its open rows kept open. The settings bar stays as it is while the attack
// speed changes, so the number box keeps its focus and its caret as the digits are typed; any other change draws the
// whole preview
function redraw({ container, model, draw, text }, keepBar) {
  const open = [...container.querySelectorAll("tr.detail:not(.hide)")].map(detail => detail.dataset.for);
  const drawn = document.createElement("template");
  // the elements' symbols: the builder adds them to the page the same way
  drawn.innerHTML = elementSymbols(draw(model, settings, text), model.elementNames);
  const next = [...drawn.content.children], speedLabel = bar => bar.querySelector("[data-speed-label]");
  for (const [index, element] of [...container.children].entries()) {
    if (keepBar && element.classList.contains("skbar")) {
      speedLabel(element).textContent = speedLabel(next[index]).textContent;
    } else {
      element.replaceWith(next[index]);
    }
  }
  for (const row of container.querySelectorAll("tr.sr")) if (open.includes(row.dataset.id)) setRowOpen(row, true);
  afterDraw(container);
}

// how a control's value becomes the setting it is named after: its number, but for these
const SETTING_VALUES = {
  attackSpeed: control => Math.max(0, +control.value || 0),
  // a tick for the max level (null) or not, else a level
  level: control => control.type === "checkbox" ? (control.checked ? null : 1) : +control.value,
};
function changeSetting(control) {
  const name = control.dataset.setting, container = control.closest(".skp");
  if (!name || !container) return;
  const valueOf = SETTING_VALUES[name] ?? (({ value }) => +value);
  settings = { ...settings, [name]: valueOf(control) };
  for (const preview of previews) redraw(preview, preview.container === container && name === "attackSpeed");
}

// ------------------------------------------------------------------------------------------------------ rows
const detailOf = row => row.parentElement.querySelector(`tr.detail[data-for="${row.dataset.id}"]`);
function setRowOpen(row, isOpen) {
  const detail = detailOf(row);
  if (!detail) return;
  detail.classList.toggle("hide", !isOpen);
  const arrow = row.querySelector("td.tog");
  if (arrow) arrow.textContent = isOpen ? "▾" : "▸";
  if (isOpen) loadPictures(detail);
}
function toggleRow(event) {
  const row = event.target.closest("table.sk tr.sr");
  if (row && !event.target.closest("a")) setRowOpen(row, detailOf(row)?.classList.contains("hide"));
}

// A row's skill pictures (the svgs' data-href: whole sheets of frames) load when it opens; its play waits for them all.
// One that fails to load is only missing from the play
function loadPictures(detail) {
  const images = [...detail.querySelectorAll("image[data-href]")], drop = detail.querySelector(".dt");
  if (!images.length || !drop) return;
  drop.classList.add("loading");
  const load = address => new Promise(done => {
    const sheet = new Image();
    sheet.onload = sheet.onerror = done;
    sheet.src = address;
  });
  const addresses = new Set(images.map(image => image.dataset.href));
  Promise.all([...addresses].map(load)).then(() => drop.classList.remove("loading"));
  for (const image of images) {
    image.setAttribute("href", image.dataset.href);
    image.removeAttribute("data-href");
  }
}

// #sk-<id>: the row (a familiar's Id: the first Prime Familiar with it), opened and marked
function openHash() {
  const [, id] = /^#sk-([\da-z-]+)$/.exec(location.hash) ?? [];
  if (!id) return;
  const row = document.querySelector(`tr.sr[data-id="${id}"]`) ?? document.querySelector(`tr.sr[data-fams~="${id}"]`);
  if (!row) return;
  setRowOpen(row, true);
  for (const marked of document.querySelectorAll("tr.sel")) marked.classList.remove("sel");
  row.classList.add("sel");
  row.scrollIntoView({ block: "center" });
}

// ------------------------------------------------------------------------------------------------------ layout
// Every skill table of a preview gets one width, the greater of the widest with its rows closed and an open
// drop-down's, so opening or closing a row never moves a column. A drop-down is the preview, the 28 px gap and 400 px
// of facts, with the cell's 12 px padding each side; the preview alone when the view is too narrow for both
const NARROW_DETAIL = PREVIEW_WIDTH + 2 * 12, DETAIL = NARROW_DETAIL + 28 + 400;
function fitTables() {
  const view = document.getElementById("view"), tables = [...document.querySelectorAll(".skp table.sk")];
  if (!tables.length) return;
  for (const table of tables) table.style.width = "";
  view.classList.add("measure");
  const widest = Math.max(...tables.map(table => table.offsetWidth));
  view.classList.remove("measure");
  const { paddingLeft, paddingRight } = getComputedStyle(view);
  const room = view.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const width = Math.max(widest, room >= DETAIL ? DETAIL : NARROW_DETAIL);
  for (const table of tables) table.style.width = `${width}px`;
}

// the settings bar is pinned to the view's top, the tables' header rows just under it: its height (it wraps on a narrow
// view) as the preview's --skbar, kept as it changes
const setBarHeight = bar => bar.closest(".skp").style.setProperty("--skbar", `${bar.offsetHeight}px`);
const barObserver = new ResizeObserver(entries => entries.forEach(entry => setBarHeight(entry.target)));
function fitBars() {
  barObserver.disconnect();
  for (const bar of document.querySelectorAll(".skp .skbar")) {
    setBarHeight(bar);
    barObserver.observe(bar);
  }
}

// ------------------------------------------------------------------------------------------------------- start
function afterDraw(root) {
  paintFamiliars(root);
  fitTables();
  fitBars();
}

findPreviews();
document.addEventListener("click", toggleRow);
// the attack speed changes as it is typed, the others when they are picked
document.addEventListener("change", ({ target }) => {
  if (target.dataset.setting !== "attackSpeed") changeSetting(target);
});
document.addEventListener("input", ({ target }) => {
  if (target.dataset.setting === "attackSpeed" && target.value !== "") changeSetting(target);
});
addEventListener("hashchange", openHash);
addEventListener("resize", fitTables);
afterDraw(document);
openHash();
if (previews.length) {
  startPlaying(element => previews.find(({ container }) => container.contains(element))?.model.fx?.manifest);
}
