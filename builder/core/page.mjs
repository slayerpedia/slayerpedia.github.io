// What a finished page has around its article's words: its contents box, its Recommendation, its section titles' links,
// its References, and the list of articles and the crumbs every page shows.
import { escapeHtml, unescapeHtml, stripTags, slug, idsOf } from "../helpers/html.mjs";

// The wiki's groups, in the list's order: an article's folder in articles/. General (the game's other systems),
// Upgrades (what makes the Slayer stronger), Promotions (each promotion's mission) and Combat (the battle modes) list
// their articles in the order a player unlocks them; Events, Skills and Stats have no unlock. The guide has no name: its
// article, the Path of Progression, stands with Home at the top of the list.
export const GROUPS = [["guide", ""], ["general", "General"], ["events", "Events"], ["upgrades", "Upgrades"],
  ["promotions", "Promotions"], ["skills", "Skills"], ["combat", "Combat"], ["stats", "Stats"]];
export const groupName = key => GROUPS.find(([groupKey]) => groupKey === key)?.[1];

// the articles in the list's order: by group, then by when they unlock (helpers.opens' rank)
export function sortArticles(articles) {
  const place = article => GROUPS.findIndex(([key]) => key === article.group);
  return articles.sort((one, other) => place(one) - place(other)
    || one.open.rank[0] - other.open.rank[0] || one.open.rank[1] - other.open.rank[1]);
}

// where an article's intro ends: at its first h2, or the skill preview that heading is in (its settings bar stays
// right above its tables); -1: it has no h2
function introEnd(html) {
  const firstHeading = html.indexOf("<h2"), firstPreview = html.indexOf('<div class="skp"');
  return firstPreview >= 0 && firstPreview < firstHeading ? firstPreview : firstHeading;
}

// ------------------------------------------------------------------------------------------------------ headings
// a heading's level, attributes and html
const HEADINGS = /<h([23])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/g;
const withoutLinks = html => html.replace(/<\/?a\b[^>]*>/g, "");

// The contents box, made from the article's h2 and h3 headings, numbered as a wiki numbers them (1., 2.1), at the end
// of its intro; none for an article with fewer than two headings. It folds by a click (details: no script needed). A
// heading with no id gets one from its words, so a copied link still works when sections are added before it.
export function tableOfContents(html) {
  const ids = idsOf(html), headings = [];
  html = html.replace(HEADINGS, (heading, level, attributes, inner) => {
    const words = stripTags(inner);
    let id = /\sid="([^"]*)"/.exec(attributes)?.[1];
    if (!id) {
      const name = slug(unescapeHtml(words)) || "section";
      id = name;
      for (let count = 2; ids.has(id); count++) id = `${name}-${count}`;
      ids.add(id);
      attributes += ` id="${id}"`;
    }
    const title = stripTags(inner.replace(/<small>.*?<\/small>/g, "")).trim();  // without the count beside it
    if (title) headings.push({ level, id, words: title });
    return `<h${level}${attributes}>${inner}</h${level}>`;
  });
  const end = introEnd(html);
  if (headings.length < 2 || end < 0) return html;
  // each h2 with the h3s under it (an h3 before the first h2 has no place in it)
  const sections = [];
  for (const heading of headings) {
    if (heading.level === "2") sections.push({ ...heading, parts: [] });
    else sections.at(-1)?.parts.push(heading);
  }
  const entry = (number, { id, words }, inside = "") =>
    `<li><span class="tn">${number}</span> <a href="#${id}">${words}</a>${inside}</li>`;
  const entries = sections.map((section, index) => {
    const parts = section.parts.map((part, at) => entry(`${index + 1}.${at + 1}`, part)).join("");
    return entry(`${index + 1}.`, section, parts && `<ol>${parts}</ol>`);
  });
  const box = `<nav class="toc"><details open><summary>Contents</summary><ol>${entries.join("")}</ol></details></nav>`;
  return html.slice(0, end) + box + html.slice(end);
}

// A section's title never links elsewhere: any link in it (a promotion's name) goes, its picture and colour stay. The
// title is a link to the section itself, with a link icon (wiki.css); a click copies its address (assets/site/site.js).
// The count beside a title (<small>) stays out of the link.
export const headingLinks = html => html.replace(HEADINGS, (heading, level, attributes, inner) => {
  const id = /\sid="([^"]*)"/.exec(attributes)?.[1];
  if (id === undefined) return heading;
  const [, title, count = ""] = /^([\s\S]*?)(\s*<small>[\s\S]*)?$/.exec(withoutLinks(inner));
  const link = `<a class="anchor" href="#${id}" title="Copy the link to this section">${title}</a>`;
  return `<h${level}${attributes}>${link}${count}</h${level}>`;
});

// ----------------------------------------------------------------------------------------------- recommendations
// The Path of Progression (articles/guide/path-of-progression.md) is the only place advice is written. An item of its
// lists that starts with a link to an article and a colon ("1. [Relics](../upgrades/relics.md): Summon relics …") is
// that article's advice, and the article shows it too, in its Recommendation box.
export const PATH = "path-of-progression";
const PATH_HEADING = /<h2 id="([^"]+)">([\s\S]*?)<\/h2>/;
const PATH_ITEM = /<li><a href="\/([\w-]+)">[^<]*<\/a>: ([\s\S]*?)<\/li>/;
const PATH_PARTS = new RegExp(`${PATH_HEADING.source}|${PATH_ITEM.source}`, "g");

// The Path's rendered html as each article's advice: its key → [{ id, step, html }], in the Path's order; step is the
// heading it is under ("Black Mythril", with its picture), without its link
export function adviceByArticle(pathHtml) {
  const advice = new Map();
  let heading = null;
  for (const [, id, title, key, html] of pathHtml.matchAll(PATH_PARTS)) {
    if (id) heading = { id, step: withoutLinks(title).trim() };
    else advice.set(key, [...advice.get(key) ?? [], { ...heading, html }]);
  }
  return advice;
}

// An article with its advice in the Recommendation box, under its contents box (under its intro, if it has none): give
// it the html with its contents box in place
export function addRecommendation(html, items, key) {
  const end = introEnd(html);
  if (end < 0) throw new Error(`${key}: no heading to put its Recommendation before`);
  const list = items.map(item => `<li><a href="/${PATH}#${item.id}">${item.step}</a>: ${item.html}</li>`).join("\n");
  const box = `<div class="box advice"><b>Recommendation</b>\n<ul>\n${ownLinks(list, key)}\n</ul></div>\n`;
  return html.slice(0, end) + box + html.slice(end);
}

// ------------------------------------------------------------------------------------------------ links' targets
// A link to the article's own page by its address is a jump within it (/<key>#id is #id), and one to the page as a
// whole (/<key>) only its words: the same page is never opened again (a marked name: links.mjs namePictures)
export const ownLinks = (html, key) => html
  .replace(new RegExp(`<a\\b(?![^>]* data-is=)[^>]* href="/${key}"[^>]*>([\\s\\S]*?)</a>`, "g"), "$1")
  .replace(new RegExp(` href="/${key}(#[^"]*)"`, "g"), ` href="$1"`);

// Every link out of the wiki is a reference, as on a wiki: the linked words stay as words, followed by a mark [n] that
// jumps to the References section at the article's end, which lists each source once (numbered in the order first
// cited): its title (the link's title attribute, else its words) linking to it, then what it is (its data-source
// attribute: "the publisher's posted rates, read 2026-12-18"). Links to the wiki's own pages and headings stay links,
// and so does a place to go to rather than a source (a.out: the helper outside()).
const OUTSIDE_LINKS = /<a\b(?! class="out")([^>]*\shref="(https?:[^"]*)"[^>]*)>([\s\S]*?)<\/a>/g;
export function references(html) {
  const sources = new Map();  // by address
  html = html.replace(OUTSIDE_LINKS, (link, attributes, url, words) => {
    if (!sources.has(url)) {
      const title = /\stitle="([^"]*)"/.exec(attributes)?.[1] ?? words.replace(/<[^>]*>/g, "").trim();
      const what = /\sdata-source="([^"]*)"/.exec(attributes)?.[1];
      sources.set(url, { number: sources.size + 1, title, what: what ? `: ${what}` : "" });
    }
    const { number, title } = sources.get(url);
    return `${words}<span class="ref"><a href="#ref-${number}" title="${title}">[${number}]</a></span>`;
  });
  if (!sources.size) return html;
  const list = [...sources].map(([url, { number, title, what }]) =>
    `<li id="ref-${number}"><a href="${url}">${title}</a>${what}</li>`).join("\n");
  const section = `<section class="refs">\n<h2 id="references">References</h2>\n<ol>\n${list}\n</ol>\n</section>\n`;
  return html.replace(/<\/article>\s*$/, () => section + "</article>");
}

// A link to another page, of the wiki or out of it, opens in a new tab (with the new-tab mark, wiki.css); a jump to a
// heading or row of the page itself (#id) stays in it. A link whose whole text is one coloured name
// (<a><b class="g3">Fire Slash</b></a>) is a plain white name (a.name).
export const linkTargets = html => html
  .replace(/<a\b((?:(?!\bclass=)[^>])*)><(b|span) class="[ge]\d">([^<]*)<\/\2><\/a>/g,
    `<a$1 class="name"><$2>$3</$2></a>`)
  .replace(/<a\b([^>]*)>/g, (link, attributes) =>
    /\bhref="(?!#)/.test(attributes) && !/\btarget=/.test(attributes)
      ? `<a${attributes} target="_blank" rel="noopener">` : link);

// ----------------------------------------------------------------------------------------------- the list, the crumbs
// The list of articles by group (each with when it opens), Home and the group with no name first, in a panel with
// no title that does not fold; and the crumbs over an article. entries: [{ key, title, group, opens }], in the
// list's order.
export function navigation(entries) {
  const groups = GROUPS
    .map(([key, name]) => ({ key, name, entries: entries.filter(entry => entry.group === key) }))
    .filter(group => group.entries.length);
  const named = groups.filter(group => group.name);
  const top = [{ key: "home", title: "Home" }, ...groups.filter(group => !group.name)
    .flatMap(group => group.entries)];

  const rows = (listed, articleKey) => `<ul>${listed.map(({ key, title, opens }) => {
    const on = key === articleKey ? ' class="on"' : "", address = key === "home" ? "/" : `/${key}`;
    const unlock = opens && opens !== "from the start" ? escapeHtml(opens) : "";
    return `<li${on}><a href="${address}">${escapeHtml(title)}<small>${unlock}</small></a></li>`;
  }).join("")}</ul>`;
  const list = (articleKey, groupKey) => rows(top, articleKey) + named.map(({ key, name, entries }) => {
    const summary = `<summary>${escapeHtml(name)}<small>${entries.length}</small></summary>`;
    return `<details open${key === groupKey ? ' class="on"' : ""}>${summary}${rows(entries, articleKey)}</details>`;
  }).join("");
  const crumbs = article => {
    const title = `<span>${escapeHtml(article.title)}</span>`, group = groupName(article.group);
    return group ? `<span>${escapeHtml(group)}</span> › ${title}` : title;
  };
  return { list, crumbs };
}
