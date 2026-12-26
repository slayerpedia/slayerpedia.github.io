// The helpers an article's data file gets as its first argument (articles/<group>/<key>.js), and the unlocks
// build.mjs orders the articles by. An article sees only these. All are plain functions: none needs an await.
//
// Text and numbers
//   text(key)                         the game's text for a key, safe to put in html: the usual way to print one
//   gameText(key)                     the game's text for a key, in the build's language (the key itself when the
//                                     game has none)
//   hasText(key)                      whether the game has text for the key
//   firstLine(key)                    the first line of the game's text for a key (a question's lead)
//   oneLine(key)                      the game's text for a key as one line
//   plain(key)                        the same without its colour tags (raw: put it through escapeHtml)
//   skillName(id)                     a skill's name by its Id, safe to put in html
//   areaName(index)                   the name of a stage area (a row's MainNumber), safe to put in html
//   companionName(index)              a companion's name by its FriendIndex, safe to put in html
//   subGrade(subGrade)                a weapon's or accessory's sub-grade as the game names it ("Grade 4"); "" for none
//   wordList(items, word = "or")      "a, b or c"
//   spendChoices([[held, counts], …])  how many tickets one entry can spend, by how many you hold: "1, 2 or 3 at once
//                                     (with 10 or more: 1, 5 or 10)"
//   padded(value, digits)             a number with zeros in front, as the game's text keys have them: "007"
//   escapeHtml(text)                  text made safe to put in html: every piece of game text goes through it
//   number(value, short = true)       1,234 (in the language's format); big ones shortened (54.6 M, 330 B), huge
//                                     ones as a power of ten
//   percent(value, decimals = 2)      12.5 %
//   duration(value, unit = "s", format = number)  a time in the game's own words: 90 is "1m 30s"
//   range(low, high, format = number)  "low – high", or the one value when they are equal
//   money(won)                        a price in Korean won: "₩3,300" (language.mjs)
//   fill(text, args)                  a game text with its {0}… filled, each value in blue
//   sum(values)                       the sum of the numbers (anything else counts as 0)
//   largest(values)                   the largest of the numbers (0 for none or only non-numbers)
//   extent(values)                    [smallest, largest]
//   decimal(value, decimals = 4)      a number with up to that many decimals (×0.0025, 3.183493), in the language's
//                                     format
//   spread(values, format = number)   range() of the values' smallest and largest
//   columnSpread(rows, column, format = number)  spread() of one column of the rows
//   orBetter(chances)                 for chances (%) from the worst result to the best: each one's or a better one's
//   hundredths(factor, size = 1)      a monster's HP or ATK factor (× its size) in whole hundredths, as the game
//                                     cuts it
//   dash                              "–" in the dim colour: no value
// Lists
//   indexes(count)                    [0, 1, … count - 1]
//   unique(values)                    the values without repeats
//   sortBy(rows, key)                 the rows in order, smallest first, in a new list (key: a column's name, or a
//                                     function giving a row's number)
//   groupBy(rows, key)                the rows in groups, [[value, rows], …], in the order the values come up (key:
//                                     as sortBy)
//   runs(rows, key)                   the rows cut wherever the value changes, [[row, …], …]: neighbours with the
//                                     same value are together (key: as sortBy)
//   chunks(rows, size)                the rows in lists of size, the last one shorter: a long table's folds
// Html
//   noWrap(html)                      html that must not wrap
//   dim(html)                         html in the dim colour: a side note in a cell or caption
//   fold(title, html, open = false, id = "")  a block that folds under its title, for long tables (id: for links to it)
//   anchor(id, html)                  html with an id, for a link to one row or cell
//   link(target, html)                a link to an article or a heading: "class", "class#awakening", "#rewards" (an
//                                     address already starting with / is kept: skills().skillLink's)
//   day(date)                         a date ("2023-01-16") as readers write it: "Jan 16, 2023"
//   source(url, html, title, what)    html citing a page outside the wiki: it becomes html and a mark [n], and the page
//                                     a line of the article's References: its title, a short name with no colon, as the
//                                     link, then what it is in plain words ("the game's store page")
//   outside(url, html)                a place outside the wiki to go to (the community's Discord), as a plain link
//   list(items) / numberedList(items) html lines as a bulleted / numbered list
//   formula(lines)                    a formula in its box, one line each (the Stats articles)
//   good(html) / bad(html)            html in the colour of a gain / a loss
//   bar(value, largest, width = 120)  a bar as long as value is of largest (chances), at most width px
//   monsterLine(html)                 a row of monster pictures (monsters().inlinePicture)
//   box(kind, title, html)            a note box: kind "" (a tip), "note", "warn" or "game"
//   table(heads, rows, cls)           a data table: heads are text or [text, cls], cells html or [html, cls]; a cell
//                                     with no cls of its own takes its column's: ["HP", "r"] right-aligns the column
//   columnTable(rows, columns)        the same with one row per item of rows, written column by column: each column is
//                                     [head, cell] or [head, cls, cell], where cell(row, index) gives the cell
//   styled(cls, html)                 html with a class of wiki.css, where none of these helpers gives it
//   gallery(cells, minWidth = 96, bottom = false)  pictures in a grid, each cell its picture and caption (bottom:
//                                     the cells sit on their bottom edge, for pictures of different heights)
//   infobox(caption, picture, rows)   the box at the right: its name, picture, what unlocks it and when it was added,
//                                     then any rows of its own ([name, html])
//   grade(grade)                      a grade's name in its colour, as the game names it
//   gradeColoured(grade, html)        any html in a grade's colour
//   element(type, none = "")          an element (1–4) in its colour, as the game names it; none for any other
//   elementColoured(type, html)       any html in an element's colour, with its symbol
// Pictures (of images/)
//   imageUrl(path)                    the address of a picture, for html a helper does not make
//   picture(path, cls = "ic", title)  a picture by its path
//   image(path, { cls, style, title, fallback, gone })  a picture with a style, a fallback path, or "gone" when it
//                                     fails
//   banner(path, cls = "px")          a mode's background picture, for its infobox (cls: "px" sharp, "square", or "")
//   picturedName(rows, row)           a table row's picture and its Name (a relic, an outfit)
//   artPath(rows, column, value)      the path of the picture of the table row whose column holds value ("" for none)
//   crop(rows, column, value, height, title)  that picture, cropped to its drawn part and height px tall
//   cropPicture(path, [width, height], box, height, title, cls)  a picture cut to the box [left, top, right, bottom]
//   firstFrame(rows, column, value, height, title, cls)  a sprite sheet's first 32 px cell (a costume's front view)
//   framed(rows, parts, size, title)  a spirit in its grade's frame (parts: refs of its animation, icon, frame)
//   stars(rows, count)                a spirit's awakening stars (at most 5)
//   skillIconPath(skill)              the path of a SkillBaseData row's plain icon, without its grade's outline
//                                     (skills().skillIcon has that)
//   materials(rows, row, size)        the spirits an awakening row asks for, framed
// The tables
//   load(name)                        a game table (data/<name>.json) as rows of { column: value }; missing:
//                                     an error. Its byId(id) is the row with that Id; none: an error
//   currency(type)                    a currency by its CurrencyTypes value: { name, icon }
//   currencyAmount(currency, amount)  a currency's icon, the amount and its name
//   currencyIcon(currency)            a currency's icon (hover: its name)
//   currencyCount(currency, amount)   a currency's icon and the amount, without its name (for a column of prices)
//   itemIcons()                       the bag's boxes, tomes and scrolls: name → icon (the builder's own use)
//   passivePicture(passive)           the icon of a companion's passive (a FriendPassiveData row)
//   reward(type, index, amount)       a reward as the tables give one (a CurrencyTypes value, an index, an amount): its
//                                     icon, the amount and its name; a hat, outfit, weapon, accessory, skill, class …
//                                     by its row in its own table (a skill links to its row in its Skills article)
//   rewards(types, indexes, amounts)  the same for a row that gives several, as a list of html
//   classLink(id), spiritLink(id), familiarLink(id), promotionLink(id), passiveLink(id), beastLink(id),
//   beastKindLink(kind)               a class's, spirit's, familiar's, promotion's, companion passive's or beast's name
//                                     by its row's Id (a kind of beast's by its BeastSubType), linked to its article
//                                     with its picture. The builder does the same for most of these names, and for weapons and accessories, wherever they stand: only
//                                     needed for a name that may mean something else (names.mjs: Gold, Guardian, the
//                                     familiar A, Casting)
//   monsters()                        the monsters: row(id), name(id), folder(id), stillPath(id), animationPath(id),
//                                     picture(id), inlinePicture(id, size)
//   waveEnemies(wave)                 the enemies of a wave table's row, [[monster id, size], …]
//   looksByAwakening(looks, top)      a top weapon's or accessory's looks ({ "6": look, … }: the awakening
//                                     each starts at) up to the awakening top, in order:
//                                     [{ look, from, span: "6–11" }, …]
//   engravedWeapons()                 the soul weapons with an open engraving board, in the order they unlock: their
//                                     SoulWeaponBaseData rows, each with its SoulWeaponImprintData row as board
// Other articles
//   opens(condition)                  what opens a system: { text, at, kind, value, … } ("level 245", "the Silver
//                                     promotion"), for a front matter's opens (README.md); the article's own is
//                                     {opened}
//   articles()                        every article: { key, title, group, content (its front matter's opens), open
//                                     (opens() of it) }, in the list's order; for "what opens here" lists
//   articleFacts(key)                 another article's facts (facts/<key>.json), where one article reads
//                                     another's constants: a missing file is an error. The shared constants
//                                     (facts.json) are not for articles
// The publisher's posted rates (rates.json)
//   official(title)                   one posted page: { title, url, rows, fetched, same(cell, value), link(text) }
//   posted(page, differences, what)   the line under a table of chances: the same as the posted rates, or a box listing
//                                     where they differ (a list of html lines)
//   equipPosted(items, levels, gradeColumns)  the posted equipment summon rates against the tables
//                                     → { page, subGrades, differences }
// Modules, for what a group of articles shares (each is one call)
//   skills()                          the skill, familiar and spirit previews, rows and times
//                                     (builder/groups/skills.mjs lists them):
//                                     skills().skillPreview({ element | event }) and .familiarPreview() are the
//                                     whole interactive previews, each put on a line of its own in the article's
//                                     Markdown; a page with a skill table gets assets/previews/skills.js from
//                                     build.mjs by itself
//   events()                          what the event articles share: the events' names, the minigames
//                                     (builder/groups/events.mjs lists them)
//   valley()                          what the Dragon Valley articles share: the valley's names, a season's zones,
//                                     dishes, runes and chest (builder/groups/valley.mjs lists them)
//   rift()                            what the Dimensional Rift articles share: the bosses and one boss's page
//                                     (builder/groups/rift.mjs lists them)
//   companions()                      what the Companions articles share: the companions, their looks and passives, and
//                                     one companion's page (builder/groups/companions.mjs lists them)
//   promotions()                      what the Promotions articles share: the promotions, their missions and one
//                                     promotion's page (builder/groups/promotions.mjs lists them)
//   stages()                          the main stages, for Stage Farm and Stage Boss (builder/groups/stages.mjs)
//   stats()                           what adds to a stat, for the Stats articles (builder/groups/stats.mjs lists it)
//
// A helper is added here, with a real name, when an article first needs it.

import { escapeHtml } from "./html.mjs";
import { imageUrl, picture, image, banner, artPath, crop, cropPicture, firstFrame, gallery, framed, stars, materials }
  from "./pictures.mjs";
import { padded, sum, largest, extent, indexes, unique, chunks, wordList, spendChoices, sortBy, groupBy, runs, orBetter,
  once }
  from "./lists.mjs";
import { iconKey } from "../assets/previews/skill-preview.mjs";
import { createFormats, fillText, formatDuration } from "../assets/previews/shared.mjs";
import { createLanguage } from "./language.mjs";
import { createTables } from "./tables.mjs";
import { createNames } from "./names.mjs";
import { createUnlocks } from "./unlocks.mjs";
import { createMonsters } from "./monsters.mjs";
import { createSkills, skillLink } from "../groups/skills.mjs";
import { createRates } from "./rates.mjs";
import { createEvents } from "../groups/events.mjs";
import { createValley } from "../groups/valley.mjs";
import { createCompanions } from "../groups/companions.mjs";
import { createRift } from "../groups/rift.mjs";
import { createPromotions } from "../groups/promotions.mjs";
import { createStages } from "../groups/stages.mjs";
import { createStats } from "../groups/stats.mjs";

// --------------------------------------------------------------------------------------------------- pieces of html
const styled = (cls, html) => `<span class="${cls}">${html}</span>`;
const noWrap = html => styled("nw", html);
const dim = html => styled("dim", html);
const good = html => styled("good", html);
const bad = html => styled("bad", html);
const gradeColoured = (grade, html) => styled(`g${grade}`, html);
const elementColoured = (type, html) => styled(`el e${type}`, html);
const dash = dim("–");
const fold = (title, html, open = false, id = "") =>
  `<details${id ? ` id="${id}"` : ""}${open ? " open" : ""}><summary><b>${title}</b></summary>${html}</details>`;
const anchor = (id, html) => `<span id="${id}">${html}</span>`;
const link = (target, html) => `<a href="${/^[#/]/.test(target) ? target : "/" + target}">${html}</a>`;
// page.mjs references() makes a source a mark [n] and a line of the References, and leaves a.out alone
const source = (url, html, title, what) => {
  if (!what) throw new Error(`the source "${title}" does not say what it is`);
  return `<a href="${escapeHtml(url)}" title="${escapeHtml(title)}" data-source="${escapeHtml(what)}">${html}</a>`;
};
const outside = (url, html) => `<a class="out" href="${escapeHtml(url)}">${html}</a>`;
const listItems = items => items.map(item => `<li>${item}</li>`).join("");
const list = items => `<ul>${listItems(items)}</ul>`;
const numberedList = items => `<ol>${listItems(items)}</ol>`;
const formula = lines => `<div class="formula">${lines.join("\n")}</div>`;
const bar = (value, most, width = 120) => {
  const length = Math.max(1, Math.round(value / most * width));
  return `<span class="bar" style="width:${length}px"></span>`;
};
const monsterLine = html => `<div class="mons">${html}</div>`;
const box = (kind, title, html) => `<div class="box${kind ? " " + kind : ""}"><b>${title}</b>${html}</div>`;

function table(heads, rows, cls = "") {
  // content: html, or [html, its class]; without one a cell takes its column's
  const cell = (tag, content, columnClass = "") => {
    const [html, ownClass] = Array.isArray(content) ? content : [content, columnClass];
    return `<${tag}${ownClass ? ` class="${ownClass}"` : ""}>${html}</${tag}>`;
  };
  const columnClasses = heads.map(head => Array.isArray(head) ? head[1] : "");
  const headRow = heads.map(head => cell("th", head)).join("");
  const bodyRows = rows.map(row =>
    `<tr>${row.map((content, column) => cell("td", content, columnClasses[column])).join("")}</tr>`).join("");
  // in a box that scrolls sideways on a phone (wiki.css)
  return `<div class="scroll"><table class="wt ${cls}"><thead><tr>${headRow}</tr></thead>`
    + `<tbody>${bodyRows}</tbody></table></div>`;
}
function columnTable(rows, columns) {
  const heads = columns.map(column => column.length === 3 ? column.slice(0, 2) : column[0]);
  const cells = columns.map(column => column.at(-1));
  return table(heads, rows.map((row, index) => cells.map(cell => cell(row, index))));
}

// facts: its rows, [name, html]; one without html is left out
export function infobox(caption, image, facts) {
  const rows = facts.filter(([, html]) => html).map(([name, html]) => `<tr><th>${name}</th><td>${html}</td></tr>`);
  const pictureHtml = image ? `<div class="pic">${image}</div>` : "";
  const rowsHtml = rows.length ? `<table>${rows.join("")}</table>` : "";
  return `<aside class="infobox"><table><caption>${caption}</caption></table>${pictureHtml}${rowsHtml}</aside>`;
}

// ------------------------------------------------------------------------------------------------ the game's own ways
// the game works a monster's HP and ATK out in 32-bit floats, and cuts its factor to a whole number of hundredths
const hundredths = (factor, size = 1) =>
  Math.floor(Math.fround(Math.fround(Math.fround(factor) * size) * 100));
// a wave table's row holds its enemies in m1, m2, … and their sizes in S1, S2, …, MonsterCount of them
const waveEnemies = wave => indexes(wave.MonsterCount)
  .map(index => [wave[`m${index + 1}`], wave[`S${index + 1}`]]);

function looksByAwakening(looks, top) {
  const starts = sortBy(Object.keys(looks).map(Number), Number).filter(from => from <= top);
  return starts.map((from, index) => {
    const to = index + 1 < starts.length ? starts[index + 1] - 1 : top;
    return { look: looks[from], from, span: to > from ? `${from}–${to}` : `${from}` };
  });
}

const ELEMENTS = { 1: "FIRE", 2: "WATER", 3: "WIND", 4: "EARTH" };
// The rewards that are one thing of a table of its own, by the CurrencyTypes enum; every other type is a row of
// CurrencyBaseData. kind: what it is, in brackets after its name; named: its kind in names.mjs, whose link it gets
const REWARDS = {
  60: { table: "SkinHatData", kind: "Hat" }, 61: { table: "SkinCostumeData", kind: "Outfit" },
  62: { table: "SkinCloakData", kind: "Cloak" }, 63: { table: "SkinWeaponData", kind: "Weapon look" },
  64: { table: "SkinFaceDecoData", kind: "Face decoration" }, 65: { table: "SkinEarringData", kind: "Earring look" },
  66: { table: "SkinBodyData", kind: "Body" }, 67: { table: "SkinFaceData", kind: "Face" },
  68: { table: "SkinHairData", kind: "Hair" }, 69: { table: "SkinHairColorData", kind: "Hair colour" },
  70: { table: "SkinFriendData", kind: "Companion look" }, 71: { table: "SkinMapData", kind: "Map" },
  100: { table: "SkinWeaponData", named: "weapon" }, 101: { table: "AccessoryBaseData", named: "accessory" },
  102: { table: "SkillBaseData" }, 103: { table: "SlayerClassBaseData", named: "class" },
  104: { table: "SelectItemBaseData" },
};
const SKILL_REWARD = 102;

// ------------------------------------------------------------------------------------------------------- the helpers
// readData(path, version): a JSON file of the newest version's folder in import/, or of another's (null when there is
// none); gameText(key); hasText(key); facts: facts.json; language: the game's text language the build is in
// (language.mjs)
export function createHelpers({ readData, gameText, hasText, facts, language }) {
  const { locale, money, day } = createLanguage(language);
  const { number, percent } = createFormats(locale);
  const range = (low, high, format = number) => low === high ? format(low) : `${format(low)} – ${format(high)}`;
  const spread = (values, format = number) => range(...extent(values), format);
  const columnSpread = (rows, column, format = number) => spread(rows.map(row => row[column]), format);
  const decimal = (value, decimals = 4) => (+value).toLocaleString(locale, { maximumFractionDigits: decimals });
  const { requireTable, articleFacts } = createTables(readData);

  // ---------------------------------------------------------------------------------------------- the game's words
  const text = key => escapeHtml(gameText(key));
  const firstLine = key => String(gameText(key)).split("\n")[0];
  const oneLine = key => String(gameText(key)).replace(/\s*\n\s*/g, " ");
  const plain = key => String(gameText(key)).replace(/<\/?color[^>]*>/g, "").replace(/\s*\n\s*/g, " ").trim();
  const fill = (words, args) => fillText(words, args, number);
  // a time in the game's own words ("1m 30s"); format writes each count
  const duration = (value, unit = "s", format = number) => formatDuration(value, unit, gameText, format);
  const skillName = id => text(requireTable("SkillBaseData").byId(id).SkillName);
  const areaName = index => text(`STAGE_NAME_TITLE_${padded(index, 3)}`);
  // a companion's name is in no table: its key ends in the kind its classes' looks are named after (FRIEND_ARCHER_001)
  function companionName(index) {
    const firstClass = requireTable("FriendClassData").find(row => row.FriendIndex === index && row.Grade === 1);
    return text(`FRIEND_NAME_${firstClass.SkinName.split("_")[1]}`);
  }
  const grade = value => gradeColoured(value, text(`MAIN_GRADE_${value}`));
  const subGrade = value => {
    const key = `SUB_GRADE_${padded(value, 3)}`;
    return hasText(key) ? text(key) : "";
  };
  const elementName = type => gameText(`ATTRIBUTE_${ELEMENTS[type]}`);
  const element = (type, none = "") => ELEMENTS[type] ? elementColoured(type, escapeHtml(elementName(type))) : none;

  // a board's Form lists its cells: 1 is a square to fill, 0 a gap (a board that isn't ready has only gaps)
  function engravedWeapons() {
    const boards = requireTable("SoulWeaponImprintData")
      .filter(row => row.IsOpen && String(row.Form).split(",").includes("1"));
    return sortBy(requireTable("SoulWeaponBaseData"), "Id")
      .map(weapon => ({ ...weapon, board: boards.find(row => row.Id === weapon.Id) }))
      .filter(weapon => weapon.board);
  }

  // ----------------------------------------------------------------------------------------- pictures with a name
  const rowPicture = (rows, row) => picture(artPath(rows, "Id", row.Id), "ic", gameText(row.Name));
  const picturedName = (rows, row) => rowPicture(rows, row) + text(row.Name);
  // the boxes, tomes and scrolls of the bag: each name → its icon, which links.mjs currencyIcons puts before it
  const itemIcons = () => new Map(["RandomRewardBoxBoxData", "SelectItemBaseData"].flatMap(name => {
    const rows = requireTable(name);
    return rows.filter(row => hasText(row.Name) && artPath(rows, "Id", row.Id))
      .map(row => [text(row.Name), rowPicture(rows, row)]);
  }));
  const passivePicture = passive => names.picture("passive", passive.Id);
  function skillIconPath(skill) {
    const path = articleFacts("skills").icons[iconKey(skill)];
    if (!path) throw new Error(`no icon file for the skill icon ${iconKey(skill)}`);
    return path;
  }

  // ------------------------------------------------------------------------------------------ currencies, rewards
  function currency(type) {
    const rows = requireTable("CurrencyBaseData");
    const row = rows.find(currencyRow => currencyRow.CurrencyTypes === type);
    if (!row) throw new Error(`no currency of type ${type} in CurrencyBaseData`);
    // a currency no build has a picture of borrows another's (facts.json currencyIcon: the paid Diamonds and Emeralds)
    const icon = artPath(rows, "Id", row.Id) || artPath(rows, "Id", facts.currencyIcon?.[type] ?? -1);
    return { name: gameText(row.Name), icon };
  }
  const amountText = amount => amount === undefined || amount === null ? "" : `${number(amount)} `;
  const currencyIcon = ({ icon, name }) => picture(icon, "ic", name);
  const currencyAmount = (info, amount) => currencyIcon(info) + amountText(amount) + escapeHtml(info.name);
  const currencyCount = (info, amount) => noWrap(`${currencyIcon(info)} ${number(amount)}`);

  // A reward as the tables give one: a currency, or the one thing its own table has at the index
  function reward(type, index, amount) {
    const { table: tableName, kind, named } = REWARDS[type] ?? {};
    if (!tableName) return styled("rw", currencyAmount(currency(type), amount));
    index ??= 0;
    const rows = requireTable(tableName), row = rows.find(candidate => candidate.Id === index);
    if (!row) throw new Error(`reward: no row ${index} in ${tableName}`);
    if (named) {
      const icon = `<span title="${escapeHtml(names.nameOf(named, index))}">${names.picture(named, index)}</span>`;
      return styled("rw", icon + amountText(amount) + names.link(named, index));
    }
    // a skill links to its row in its Skills article
    if (type === SKILL_REWARD) {
      return styled("rw", `${amountText(amount)}<a class="skl" href="${skillLink(row)}">${text(row.SkillName)}</a>`);
    }
    const kindNote = kind ? ` ${dim(`(${kind})`)}` : "";
    return styled("rw", rowPicture(rows, row) + amountText(amount) + text(row.Name) + kindNote);
  }
  const rewards = (types, indexes, amounts) =>
    types.map((type, index) => reward(type, indexes[index], amounts[index]));

  // --------------------------------------------------------------------------------------------- names and unlocks
  const names = createNames({ gameText, hasText, requireTable, articleFacts });
  const nameLink = kind => id => names.link(kind, id);
  const { opens, unlockHtml } = createUnlocks({ requireTable, articleFacts, gameText, number, names,
    progress: facts.progress });

  // when an article's system came to the game, as the infobox shows it (added.json: { version, date, exact: it came
  // then, else then or earlier }; no version where only the day is known); "" for an article that is no system
  function addedHtml(key) {
    const added = readData("added.json")?.[key];
    if (!added) return "";
    const orEarlier = added.exact ? "" : " or earlier";
    if (!added.version) return `${day(added.date)}${orEarlier}`;
    return `v${added.version}${orEarlier}<br>${dim((added.exact ? "" : "by ") + day(added.date))}`;
  }

  // the articles (build.mjs gives the list once they are read)
  let articleList = null;
  function setArticles(articles) {
    articleList = articles.map(({ key, title, group, content, open }) => ({ key, title, group, content, open }));
  }
  function articles() {
    if (!articleList) throw new Error("articles(): the builder has not read the articles yet");
    return articleList;
  }

  // -------------------------------------------------------------------------------------------------- all of them
  const shared = {
    text, gameText, hasText, firstLine, oneLine, plain, skillName, areaName, companionName, subGrade, wordList,
    spendChoices, padded, escapeHtml, number, percent, duration, range, money, fill, sum, largest, extent, decimal,
    spread, columnSpread, orBetter, hundredths, dash,
    indexes, unique, sortBy, groupBy, runs, chunks,
    noWrap, dim, day, fold, anchor, link, source, outside, list, numberedList, formula, good, bad, bar, monsterLine, box,
    table, columnTable, styled, gallery, grade, gradeColoured, element, elementColoured,
    imageUrl, picture, image, banner, picturedName, artPath, crop, cropPicture, firstFrame, framed, stars,
    skillIconPath, materials,
    load: name => requireTable(name),
    currency: type => currency(type),
    currencyAmount, currencyIcon, currencyCount, itemIcons, passivePicture, reward, rewards,
    classLink: nameLink("class"), spiritLink: nameLink("spirit"), familiarLink: nameLink("familiar"),
    beastLink: nameLink("beast"), beastKindLink: nameLink("beastKind"),
    promotionLink: nameLink("promotion"), passiveLink: nameLink("passive"),
    monsters: once(() => createMonsters({ requireTable, hasText, plain, stillMonsters: facts.stillMonsters })),
    waveEnemies, looksByAwakening, engravedWeapons, opens, articles, articleFacts,
    official: title => rates().official(title),
    posted: (page, differences, what) => rates().posted(page, differences, what),
    equipPosted: (items, levels, gradeColumns) => rates().equipPosted(items, levels, gradeColumns),
  };
  // the modules get what the articles get and a little more; each is made when an article first asks, so the data only
  // it needs is only read then
  const forModules = { ...shared, readData, requireTable, locale, elementName,
    eventNames: () => shared.events().names() };
  const rates = once(() => createRates(forModules));
  Object.assign(shared, {
    skills: once(() => createSkills(forModules)),
    events: once(() => createEvents(forModules)),
    valley: once(() => createValley(forModules)),
    companions: once(() => createCompanions(forModules)),
    rift: once(() => createRift(forModules)),
    promotions: once(() => createPromotions(forModules)),
    stages: once(() => createStages(forModules)),
    stats: once(() => createStats(forModules)),
  });

  // the helpers one article's data file gets: its infobox shows its own unlock and when it was added
  function forArticle(article) {
    const unlocks = unlockHtml(article.open), added = addedHtml(article.key);
    return { ...shared, infobox: (caption, image, rows = []) =>
      infobox(caption, image, [["Unlocks", unlocks], ["Added", added], ...rows]) };
  }
  return { ...shared, forArticle, setArticles, names, day };
}
