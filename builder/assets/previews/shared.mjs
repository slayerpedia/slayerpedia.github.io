// What the build and the browser share: the text, time and picture helpers that both the builder (which draws every
// page's default view) and the skill previews' script (which redraws a preview when a setting changes) need. Plain
// functions of their arguments: no Node, no DOM. The builder's own copies of these (html.mjs, pictures.mjs,
// helpers.mjs) are these.

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = text => String(text ?? "").replace(/[&<>"']/g, char => ESCAPES[char]);

// the address of a picture of images/, by its path there. The tables and the articles name a still picture .png; the
// site has it as a .webp, half the size
export const imageUrl = path =>
  "/images/" + path.replace(/\.png$/, ".webp").split("/").map(encodeURIComponent).join("/");
// A picture in a line of text never moves: an animation is drawn there by its first frame, a file of its own
// (_anims/hero/mage_01/mage_01.webp, or its thumbnail → hero/mage_01/mage_01_12.png). A character's sheet holds all it
// does, and its animation is how it stands: by the sheets' folder, the cell that starts with (the others' is 0)
const STANDING_CELLS = { "hero/": 12, "monster/MonstersAni/": 15, "contents/Spirit/Motion/": 13 };
export function still(path) {
  const [, sheet] = path.match(/^(?:_thumbs\/)?_anims\/(.*)\.webp$/) ?? [];
  if (!sheet) return path;
  const folder = Object.keys(STANDING_CELLS).find(start => sheet.startsWith(start));
  return `${sheet}_${STANDING_CELLS[folder] ?? 0}.png`;
}

export function picture(path, cls = "ic", title = "") {
  if (!path) return "";
  const hover = title ? ` title="${escapeHtml(title)}"` : "";
  const address = imageUrl(cls === "ic" ? still(path) : path);
  return `<img class="${cls}" loading="lazy" alt="" src="${escapeHtml(address)}"${hover}>`;
}

// A Battle familiar's display picture at a look (DemonSkillData.EffectLevel of its star: cell EffectLevel - 1; the
// first without one), by its TypeIndex; a spirit's skill icon by its SpeciesIndex
export function familiarIconPath(typeIndex, look = 1) {
  const name = `Demon_AttackStyle_Display_${String(typeIndex).padStart(2, "0")}`;
  return `contents/Demon/AttackStyle/Display/${name}/${name}_${Math.max(0, (look ?? 1) - 1)}.png`;
}
export const spiritIconPath = speciesIndex =>
  `contents/Spirit/Skill/SpiritMainSkill ${String(speciesIndex).padStart(2, "0")}.png`;

// what the previews' tables and drop-downs write: no value, one named fact ("" without a value), facts under a title
// ("" with none), a cell's second line, "3 hits"
export const NO_VALUE = `<span class="dim">–</span>`;
export const fact = (name, value) => value ? `<div><b>${name}</b> <span>${value}</span></div>` : "";
export function factGroup(title, facts) {
  const shown = facts.join("");
  return shown && `<div class="group"><b>${title}</b></div>${shown}`;
}
export const under = (html, cls = "sub") => html ? `<span class="${cls}">${html}</span>` : "";
export const countOf = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// -------------------------------------------------------------------------------------------------------- times
const UNIT_SECONDS = { s: 1, sec: 1, min: 60, h: 3600, hour: 3600, day: 86400, d: 86400 };
// the parts of a time, largest first: its length in seconds, the game's text for it, the text when the game has none
const TIME_PARTS = [
  [86400, "TIMESPAN_DAY", "{0}d"],
  [3600, "TIMESPAN_HOUR", "{0}h"],
  [60, "TIMESPAN_MINUTE", "{0}m"],
  [1, "TIMESPAN_SECOND", "{0}s"],
];

// A time in the game's own words ("1m 30s": the game's TIMESPAN_* texts, in whatever language `text` gives). value is
// in unit (s, min, h, day); formatCount writes each part's number.
export function formatDuration(value, unit, text, formatCount) {
  let left = Math.abs(+value * (UNIT_SECONDS[unit] ?? 1));
  const parts = [];
  for (const [seconds, key, fallback] of TIME_PARTS) {
    const isSeconds = seconds === 1;
    const count = isSeconds ? +left.toFixed(3) : Math.floor(left / seconds + 1e-9);
    if (count > 0 || (isSeconds && !parts.length)) {
      const words = text(key);
      const pattern = words && words !== key ? words : fallback;
      parts.push(String(pattern).replace("{0}", formatCount(count)));
    }
    left -= count * seconds;
  }
  return (+value < 0 ? "−" : "") + parts.join(" ");
}

// a time in seconds: three decimals at most
export const formatSeconds = value => (+value).toFixed(3).replace(/\.?0+$/, "");
// a number as the skill texts show it: two decimals at most, no separators
export const plainNumber = value => String(+(+value).toFixed(2));

// A game text with its {n} placeholders filled, the same on every page that shows one: each arg a number, a list (one
// per level, star or step) shown [a / b / …] (one value when they are all equal; plain numbers, no thousands
// separators), or a name. Numbers are in .val (skills.css), names plain. The game's own <color> tags are dropped
// and its line breaks kept; formatNumber formats a single number.
export function fillText(text, args, formatNumber = plainNumber) {
  const shown = arg => {
    if (!Array.isArray(arg)) return formatNumber(arg);
    return new Set(arg).size === 1 ? formatNumber(arg[0]) : `[${arg.map(plainNumber).join(" / ")}]`;
  };
  const filled = (placeholder, index) => {
    const arg = args[+index];
    if (arg === undefined || arg === null) return placeholder;
    return typeof arg === "string" ? escapeHtml(arg) : `<span class="val">${shown(arg)}</span>`;
  };
  return escapeHtml(String(text ?? "").replace(/<\/?color[^>]*>/g, ""))
    .replace(/\{(\d)(?::[^}]*)?\}/g, filled)
    .replace(/\n/g, "<br>");
}

const TIME_TOKEN = String.raw`\{[\d.]+(?:\+[\d.]+)?\}(?: s\b)?`;
const FIRST_TIMES = new RegExp(`${TIME_TOKEN}(?:(?:, | and | → )${TIME_TOKEN})*`);
// The times of a skill's text (timing.json: a time is a {a} token, or {a+b}: a plus a fixed b, scaling with attack
// speed from timing.F, the speed they were measured at). text(key) is the game's text.
export function createTimes(text, timing) {
  const seconds = value => formatDuration(value, "s", text, formatSeconds);
  const roundSeconds = value => seconds((+value).toFixed(2));  // a table's: its row opens into the exact time
  // a hand-written text's own times ("0.2 s", "0 → 0.4 s", "5 seconds") written by seconds()
  const secondsIn = words => String(words)
    .replace(/(\d+(?:\.\d+)?) → (\d+(?:\.\d+)?) (?:s|seconds?)\b/g,
      (match, from, to) => `${seconds(from)} → ${seconds(to)}`)
    .replace(/(\d+(?:\.\d+)?) (?:s|seconds?)\b/g, (match, value) => seconds(value));
  // a token's time at the attack speed factor
  const token = (factor, base, fixed) => +base * timing.F / factor + (+fixed || 0);
  // A timing text as html, its tokens made times at the attack speed factor. The first of them (or the first few in a
  // row: "a, b and c", "a → b") is followed by the attack speed it is for: speed, the words for it
  function timeHtml(words, factor = timing.F, speed = "") {
    if (words === undefined || words === null || words === "") return NO_VALUE;
    return secondsIn(escapeHtml(words))
      .replace(FIRST_TIMES, times => times + (speed && ` <span class="at">${speed}</span>`))
      .replace(/\{([\d.]+)(?:\+([\d.]+))?\}( s\b)?/g, (match, base, fixed) => seconds(token(factor, base, fixed)));
  }
  return { seconds, roundSeconds, secondsIn, token, timeHtml };
}

// ------------------------------------------------------------------------------------------------------- numbers
const BIG_UNITS = [[1e12, "T"], [1e9, "B"], [1e6, "M"]];
// The number formats of a language (its locale): number(value) is 1,234 with big ones shortened (54.6 M, 330 B), huge
// ones as a power of ten; percent(value) is 12.5 %.
export function createFormats(locale) {
  // one formatter for each count of decimals, made once: toLocaleString with options makes a new one every call
  const formatters = new Map();
  const withDecimals = decimals => {
    if (!formatters.has(decimals)) {
      formatters.set(decimals, new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }));
    }
    return formatters.get(decimals);
  };
  function number(value, short = true) {
    value = +value;
    const size = Math.abs(value);
    if (short && size >= 1e15) {
      const power = Math.floor(Math.log10(size));
      return `${+(value / 10 ** power).toFixed(2)} × 10<sup>${power}</sup>`;
    }
    if (short && size >= 1e6) {
      const [unit, suffix] = BIG_UNITS.find(([least]) => size >= least);
      return `${+(value / unit).toFixed(2)} ${suffix}`;
    }
    return withDecimals(2).format(value);
  }
  const percent = (value, decimals = 2) => `${withDecimals(decimals).format(+(+value).toFixed(decimals))} %`;
  return { number, percent };
}

// ------------------------------------------------------------------------------------------------------ html text
const VOID_TAGS = new Set(["img", "br", "hr", "input", "meta", "link", "source", "wbr", "col", "area"]);
// a script or style block whole, a comment, a tag (closing, its name, its attributes), or the text up to the next
const HTML_PIECE = new RegExp([
  /<(script|style)\b[\s\S]*?<\/\1>/,
  /<!--[\s\S]*?-->/,
  /<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/,
  /[^<]+/,
].map(part => part.source).join("|"), "g");

// The text of an html string, piece by piece between its tags, each piece replaced by change(text, open, previous):
// open is the elements it sits in, outermost first, each { tag, attributes } (attributes as written); previous the tag
// just before the piece, as written. A script or style block is kept whole, never walked; comments are kept.
export function mapText(html, change) {
  const open = [];
  let previous = "";
  return html.replace(HTML_PIECE, (piece, block, closing, tagName, attributes) => {
    if (block || piece.startsWith("<!--")) return piece;
    if (!tagName) return change(piece, open, previous);
    previous = piece;
    const tag = tagName.toLowerCase();
    if (closing) {
      const depth = open.map(element => element.tag).lastIndexOf(tag);
      if (depth >= 0) open.length = depth;
    } else if (!VOID_TAGS.has(tag) && !attributes.endsWith("/")) open.push({ tag, attributes });
    return piece;
  });
}

// whether an element of open has the class (each class's pattern made once)
const CLASS_PATTERNS = new Map();
export function hasClass(element, name) {
  if (!CLASS_PATTERNS.has(name)) {
    CLASS_PATTERNS.set(name, new RegExp(`\\bclass="(?:[^"]*\\s)?${name}(?:\\s[^"]*)?"`));
  }
  return CLASS_PATTERNS.get(name).test(element.attributes);
}
export const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ------------------------------------------------------------------------------------------------------ elements
// what may follow an element's name that still means the element: nothing, a mark, or a word ("Fire Dmg", "the Fire
// attribute")
const NOTHING_OR_MARK = /^\s*(?:$|[,.;:)/·+%|×])/;
const ELEMENT_NOUN = /^\s+(?:Dmg|DMG|attributes?|elements?|skills?|spirits?|familiars?|enemies|damage|type)\b/;
const NAME_JOINER = /^(?:of|and|or|the|a|an)$/i;
const NO_SYMBOLS = new Set(["option", "select", "textarea", "title", "svg", "code"]);

// Every element named on its own gets the game's symbol and colour (span.el, as the helpers' element() draws it):
// "Fire", "(Fire)", "Fire Dmg +", "the Fire attribute", "Fire, Water and Wind". A name that only holds the word is left
// alone: Fire Slash and Fire Stone (a capitalised word after it), Pillar of Fire, Goblin Fire and Song of Wind and
// Water (a capitalised word before it, over "of", "and", "the"), How to slash Water (a piece of text that is one name
// ending in it), Earth's Will, Wind-Up Key, Fire rat (any other word after it). names: DmgType → the element's name
// in the language ({ 1: "Fire", … }). Not in a form control or a script, nor where the element is already drawn.
export function elementSymbols(html, names) {
  const typeOf = new Map(Object.entries(names).filter(([, name]) => name).map(([type, name]) => [name, type]));
  if (!typeOf.size) return html;
  const anyName = `(?:${[...typeOf.keys()].map(escapeRegExp).join("|")})(?![\\w'’-])`;
  const elementName = new RegExp(`(?<![\\w'’-])${anyName}`, "g");
  const andAnother = new RegExp(`^\\s+(?:and|or)\\s+${anyName}`);
  // the word before, over the joiners and other elements: a capitalised one makes this part of a name
  const inName = before => {
    const word = before.split(/\s+/).filter(Boolean).reverse()
      .find(each => !NAME_JOINER.test(each) && !typeOf.has(each));
    return word !== undefined && /^[A-Z][\w'’-]*$/.test(word);
  };
  // a piece that reads as one name ending in the element (How to slash Water) is that name
  const endsName = (before, after) => /^\s*$/.test(after) && /^\s*[A-Z][^,.;:()·|+%×]*\s$/.test(before);
  const standsAlone = after => NOTHING_OR_MARK.test(after) || ELEMENT_NOUN.test(after) || andAnother.test(after);
  return mapText(html, (text, open) => {
    if (open.some(element => NO_SYMBOLS.has(element.tag) || hasClass(element, "el"))) return text;
    return text.replace(elementName, (name, at) => {
      const before = text.slice(0, at), after = text.slice(at + name.length);
      if (inName(before) || endsName(before, after) || !standsAlone(after)) return name;
      return `<span class="el e${typeOf.get(name)}">${name}</span>`;
    });
  });
}
