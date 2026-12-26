// The names in an article's words: every article, skill and thing of names.mjs (a weapon, a class, a spirit …) named
// becomes a link with its picture, and elements, currencies and grades get their symbol, icon and colour. Each step
// takes an article's html and gives it back changed; linkWords() runs them all, in their order.
import { escapeHtml, idsOf } from "../helpers/html.mjs";
import { mapText, hasClass, escapeRegExp, elementSymbols } from "../assets/previews/shared.mjs";
import { ownLinks, references } from "./page.mjs";

// ------------------------------------------------------------------------------------------------- finding words
const LINKS_AND_CONTROLS = ["a", "h1", "h2", "h3", "h4", "h5", "h6", "summary", "nav", "button", "label", "select",
  "option"];
const isIn = (open, tags, ...classes) =>
  open.some(element => tags.has(element.tag) || classes.some(name => hasClass(element, name)));

// Where the article's own words are: a paragraph or list item, not in a link, a heading, a table, the infobox, a fold's
// summary, a skill preview, nor anything marked class="nolink"
const NOT_PROSE = new Set([...LINKS_AND_CONTROLS, "table", "aside", "figcaption"]);
const inProse = open => open.some(element => element.tag === "p" || element.tag === "li")
  && !isIn(open, NOT_PROSE, "nolink", "skp", "infobox");
// where names are linked: tables too, but not a table's title (an infobox's: Ellie)
const NOT_LINKED = new Set([...LINKS_AND_CONTROLS, "textarea", "caption"]);
const isLinkable = open => !isIn(open, NOT_LINKED, "skp", "nolink");

// a name as the html may write it: the game's text has its apostrophes escaped, an article's own words don't
const spellings = name => [...new Set([escapeHtml(name), escapeHtml(name).replaceAll("&#39;", "'")])];

// any of the names as whole words, the longest that fits
const wordPattern = names => {
  const longestFirst = [...names].sort((one, other) => other.length - one.length);
  return new RegExp(`(?<![\\w'’-])(?:${longestFirst.map(escapeRegExp).join("|")})(?![\\w-])`, "g");
};
// Every one of the names in the html's text, where isPlace(open) says to look, replaced by change(name, before, after,
// open, previous): before and after are the text around it (up to the nearest tags), open the elements it is in,
// previous the tag before that text. The name stays as it is where change gives nothing.
function replaceNames(html, names, isPlace, change) {
  if (!names.length) return html;
  const pattern = wordPattern(names);
  return mapText(html, (text, open, previous) => !isPlace(open) ? text : text.replace(pattern, (name, at) =>
    change(name, text.slice(0, at), text.slice(at + name.length), open, previous) ?? name));
}
// a capitalised word right before or after a name: the name may be part of a longer one
const CAPITAL_BEFORE = /(?:^|\s)[A-Z][\w'’]*\s+$/, CAPITAL_AFTER = /^\s+[A-Z]/;

// ------------------------------------------------------------------------------------------------------ articles
// The first mention, in the article's prose, of each other article whose title is two words or more ("Black Orb",
// "Dimensional Rift") becomes a link to it, unless the article links it already. A title followed by another
// capitalised word is part of a longer name (Dragon Valley Shop) and is left alone. A one-word title (Shop, Class,
// Story) is as often a word of another name (Guild Shop Coin, Side Story) and is linked by hand. articles: { key,
// title }, the article's own included.
function linkArticles(html, articles, key) {
  const linked = new Set([...html.matchAll(/ href="\/([\w-]+)/g)].map(match => match[1]));
  const byTitle = new Map(articles.filter(article => article.key !== key && /\s/.test(article.title))
    .map(article => [article.title, article.key]));
  return replaceNames(html, [...byTitle.keys()], inProse, (title, before, after) => {
    const target = byTitle.get(title);
    if (linked.has(target) || CAPITAL_AFTER.test(after)) return title;
    linked.add(target);
    return `<a href="/${target}">${title}</a>`;
  });
}

// -------------------------------------------------------------------------------------------------------- skills
// Every skill's name in the article's words, in its prose and its tables (not a skill preview, a link, a heading, a
// skill table's own name cell), becomes a link to its row (a.skl): on the article's own page a jump to it (#sk-<id>).
// skills: a name → its row's address ("/fire-skills#sk-101"), only skills whose row is on a page. A name that is also
// the whole of another of the game's texts (clash: Phantom, the companion class; Rage, the soul weapon) is linked only
// in a list of skills, right after or before another skill's name with a comma between; elsewhere which is meant can't
// be told. A skill's name inside a longer currency's (currencies: the dish Water Slash Soup) is not the skill's.
function linkSkills(html, skills, key, clash, currencies) {
  const addressOf = new Map([...skills].flatMap(([name, href]) => spellings(name).map(words => [words, href])));
  if (!addressOf.size) return html;
  const names = [...addressOf.keys()], clashing = new Set(clash.flatMap(spellings));
  const longer = currencies.flatMap(spellings).filter(currency => !addressOf.has(currency)
    && names.some(name => currency.includes(name)));
  const pattern = wordPattern([...longer, ...names]);
  const sureNames = names.filter(name => !clashing.has(name)).map(escapeRegExp).join("|");
  const listGoesOn = new RegExp(`^,\\s*(?:${sureNames})(?![\\w-])`);
  const isSkillLink = element => element.tag === "a" && /\bclass="skl"/.test(element.attributes);
  const isNameCell = element => element.tag === "td" && hasClass(element, "name");

  let afterSkill = false;  // the text before this piece ended with a skill's link
  return mapText(html, (text, open) => {
    let lastEnd = afterSkill ? 0 : null;  // where in the text the last skill's link ended
    afterSkill = open.some(isSkillLink);
    if (!isLinkable(open) || open.some(isNameCell)) return text;
    const linked = text.replace(pattern, (name, at) => {
      if (!addressOf.has(name)) return name;
      const end = at + name.length, inList = lastEnd !== null && /^,\s*$/.test(text.slice(lastEnd, at));
      if (clashing.has(name) && !inList && !listGoesOn.test(text.slice(end))) return name;
      lastEnd = end;
      return `<a class="skl" href="${addressOf.get(name).replace(`/${key}#`, "#")}">${name}</a>`;
    });
    afterSkill = lastEnd === text.length;
    return linked;
  });
}

// Every skill's link (a.skl) shows the skill's icon in its grade's outline before the name, kept on one line with the
// name's first word. iconOf: a SkillBaseData Id → the icon's html
const skillIcons = (html, iconOf) => html.replace(
  /(<a\b[^>]*\bclass="skl"[^>]*\bhref="[^"#]*#sk-(\d+)"[^>]*>)([^\s<]+)/g,
  (link, tag, id, firstWord) => `${tag}<span class="nw">${iconOf(+id)}${firstWord}</span>`);

// --------------------------------------------------------------------------------------- weapons, classes, spirits …
// The row of each thing an article is about (a spirit's in Spirits) gets an id, its mark ("spirit-1"), which every link
// to the thing goes to: on the first cell that is just its name, one outside a fold before one in it, else the first
// that starts with it. rows: names.mjs rowsIn()'s.
const TABLE_CELLS = new Set(["td", "th"]), NO_TAGS = new Set();
function nameRows(html, rows) {
  const cells = [];  // every bold text of a table's cells: { text, folded }
  const inRow = open => isIn(open, TABLE_CELLS) && !isIn(open, NO_TAGS, "skp");
  mapText(html, (text, open) => {
    if (inRow(open)) cells.push({ text: text.trim(), folded: open.some(element => element.tag === "details") });
    return text;
  });
  const marks = new Map();  // a cell's number → its thing's mark
  for (const { name, mark } of rows) {
    const words = escapeHtml(name), free = test => cells.findIndex((cell, index) => !marks.has(index) && test(cell));
    const tests = [cell => cell.text === words && !cell.folded, cell => cell.text === words,
      cell => cell.text.startsWith(words + " ")];
    const found = tests.map(free).find(index => index >= 0);
    if (found !== undefined) marks.set(found, mark);
  }
  let index = 0;
  return mapText(html, (text, open) => {
    const mark = inRow(open) ? marks.get(index++) : undefined;
    return mark ? `<span id="${mark}">${text}</span>` : text;
  });
}

// Every such name in the articles' words and tables becomes a marked link (names.mjs: the same mark an article's own
// classLink, spiritLink … makes). A name that is part of a longer one is left alone: next to a capitalised word
// (Bandit Swordsman, Swordsman's Earrings, Melon Soda, Black Mythril Promotion Package) or before "of" and one (Veil of
// the Night). names: names.mjs findable()'s.
const LONGER_AFTER = /^(?:(?:'|’|&#39;)s)?\s+(?:of\s+(?:the\s+)?)?[A-Z]/;
const WHOLE_NAMES = new Set(["weapon", "accessory"]);        // kinds whose names are never part of a longer one
const PLAIN_WORDS = new Set(["class", "promotion"]);  // kinds whose names a capitalised word before may belong to
function linkNames(html, names) {
  const byName = new Map(names.flatMap(item => spellings(item.name).map(words => [words, item])));
  return replaceNames(html, [...byName.keys()], isLinkable, (words, before, after) => {
    const { name, kind, id, key: article, before: mustFollow } = byName.get(words);
    const isLeftAlone = (mustFollow && !mustFollow.test(after))
      || (!WHOLE_NAMES.has(kind) && LONGER_AFTER.test(after))
      || (PLAIN_WORDS.has(kind) && CAPITAL_BEFORE.test(before));
    return isLeftAlone ? words
      : `<a class="named" data-is="${kind}-${id}" href="/${article}">${escapeHtml(name)}</a>`;
  });
}

// Every marked name gets its picture and its prefix (M1: Blade of Slaughter - Demon Slayer), kept on one line with the
// name's first word, and links to its row (its article, where it has none); in that row itself it is no link. No
// picture where one of it stands right before the name already (a title of the same name, then at most an amount; in
// its own article any picture, as its other looks have other titles). named: names.mjs named(); hasRow(key, mark):
// whether the article has the thing's row.
const AMOUNT = /^[\s\d.,×+]*$/, PICTURE_BEFORE = 1200;  // characters of html searched for the picture
function namePictures(html, key, named, hasRow) {
  return html.replace(/<a class="named" data-is="([\w-]+)" href="[^"]*">([^\s<]+)([^<]*)<\/a>/g,
    (link, mark, firstWord, rest, at) => {
      const { key: article, prefix, picture, rowMark } = named(mark), isOwn = article === key;
      const before = html.slice(Math.max(0, at - PICTURE_BEFORE), at);
      const pictureAt = before.lastIndexOf(isOwn ? "<img " : ` title="${firstWord}${rest}"`);
      const sincePicture = before.slice(before.indexOf(">", pictureAt) + 1).replace(/<[^>]*>/g, "");
      const isPictured = pictureAt >= 0 && AMOUNT.test(sincePicture);
      const words = `<span class="nw">${isPictured ? "" : picture}${prefix}${firstWord}</span>${rest}`;
      const row = hasRow(article, rowMark) ? `#${rowMark}` : "";
      if (isOwn && (!row || before.endsWith(`<span id="${mark}">`))) return words;
      return `<a class="named" href="${isOwn ? "" : "/" + article}${row}">${words}</a>`;
    });
}

// ---------------------------------------------------------------------------------------------- grades, currencies
// Every grade's name (Common to Ancient) gets the grade's colour wherever it means the grade: on its own, in a list or
// brackets of its own ("Common, Great and Rare", "[Legendary]", "from Epic up"), before what has a grade ("Mythic
// weapon") or after its number ("Grade 1 Legendary"). In another thing's name it is left alone (Ancient Dragon, Common
// Stone, Immortal Steak), and in headings, links and skill previews too. grades: { name: its number }
const GRADE_ALONE_BEFORE = /(?:^|[[(,;:/→·–]|\b(?:to|from|or|and|of|the|an?|every))\s*$/;
const GRADE_ALONE_AFTER = /^\s*(?:$|[\]),;:/→·+.]|(?:to|and|or|up|on|is)\b)/;
const GRADED = /^\s+(?:[Gg]rade|spirit|weapon|accessor|skill|attack skill|beast|line|awakening|upgrade|Rune)/;
const GRADE_NUMBER_BEFORE = /\bGrade \d\s+$/;
const NO_GRADES = new Set(["a", "h1", "h2", "h3", "h4", "script", "style", "code"]);
function gradeColours(html, grades) {
  const gradeClasses = Object.values(grades).map(grade => `g${grade}`);
  const isPlace = open => !isIn(open, NO_GRADES, "skp", ...gradeClasses);
  return replaceNames(html, Object.keys(grades), isPlace, (name, before, after) => {
    const isGrade = GRADED.test(after) || GRADE_NUMBER_BEFORE.test(before)
      || (GRADE_ALONE_BEFORE.test(before) && GRADE_ALONE_AFTER.test(after));
    return isGrade ? `<span class="g${grades[name]}">${name}</span>` : name;
  });
}

// A currency named in the article's prose gets its icon before it, as the game draws one, where the article itself
// draws that currency with its icon (so the word is the currency there: a lone Mushroom may be a monster), and not as a
// word of a longer name (Diamond Package, Christmas Diamond Box), nor with what it is in brackets after it (Key of Love
// (Weapon look) is a look of the currency's name), nor right after its icon already. The icon is the article's own
// copy of it. names: every currency's name; items: the bag's boxes, tomes and scrolls, a name → its icon, which need
// no icon in the article
const SENTENCE_WORD_BEFORE = /(?:^|[\s(])(?:The|A|An|And|Or|Of|With|For|Each|Every|All|No|Its|Your)\s+$/;
const CURRENCY_AMOUNT = /^[\d\s,.×+~%KMBT]*$/;
function currencyIcons(html, names, items) {
  const icons = new Map(items);
  for (const [image, title] of html.matchAll(/<img\b[^>]*\bclass="ic"[^>]*\btitle="([^"]*)"[^>]*>/g)) {
    if (names.has(title) && !icons.has(title)) icons.set(title, image);
  }
  return replaceNames(html, [...icons.keys()], inProse, (name, before, after, open, previous) => {
    const hasIcon = CURRENCY_AMOUNT.test(before) && previous.startsWith("<img")
      && previous.includes(` title="${name}"`);
    const isInLongerName = CAPITAL_AFTER.test(after)
      || (CAPITAL_BEFORE.test(before) && !SENTENCE_WORD_BEFORE.test(before));
    const isExplained = /^\s*\(/.test(after);
    return hasIcon || isInLongerName || isExplained ? name : icons.get(name) + name;
  });
}

// ----------------------------------------------------------------------------------------------------- all of them
// Every article's html (pages: its key → its html) with every name in it linked and pictured. known: what the names
// are: articles, skills, clash, currencies and items (above), names (names.mjs: findable, rowsIn, named), uses(name)
// (how many of the game's texts are it), elements (DmgType → its name), grades, skillIcon(id)
export function linkWords(pages, known) {
  // the rows the names link to, in every article before any name is linked
  const withRows = new Map([...pages].map(([key, html]) => [key, nameRows(html, known.names.rowsIn(key))]));
  const rowIds = new Map([...withRows].map(([key, html]) => [key, idsOf(html)]));
  const hasRow = (key, mark) => rowIds.get(key)?.has(mark) ?? false;
  const names = known.names.findable(known.uses);
  return new Map([...withRows].map(([key, page]) => {
    let html = ownLinks(page, key);
    html = linkArticles(html, known.articles, key);
    html = linkSkills(html, known.skills, key, known.clash, [...known.currencies]);
    html = linkNames(html, names);
    html = elementSymbols(html, known.elements);
    html = currencyIcons(html, known.currencies, known.items);
    html = gradeColours(html, known.grades);  // after the currencies: some end in a grade (Random Skill Tome [Epic])
    // after the symbols: the icon parts a name's first word from the rest, and "Fire" alone is the element
    html = skillIcons(html, known.skillIcon);
    html = namePictures(html, key, known.names.named, hasRow);
    return [key, references(html)];
  }));
}
