// Builds the wiki into dist/: every article as a whole static page (<key>.html: its text, tables and links in the
// html, no script needed to read it) and as Markdown (<key>.md, for readers that take text), sitemap.xml, robots.txt,
// the home page (index.html, from home.md), the search page (search.html) and what it searches (pages.json: the
// articles and the places in them; search-text.json: their text), and the pictures the pages show
// (import/<version>/images/ and skills/fx/, served as /images/ and /images/skills/fx/). import/ is never
// edited by hand: it has a folder for each version of the game, and the wiki shows the newest. Only its pictures are
// published, not the tables and text the articles are made from.
//
//   node builder/build.mjs                    build dist/ from import/
//   node builder/build.mjs --import <dir> --out <dir>
//        build into another folder from another data folder: a trial build that leaves dist/ alone
//   node builder/build.mjs --out <dir> --no-pictures
//        no pictures in the output: a quick trial build
//   node builder/build.mjs --import <dir> --trace <file>
//        render from another data folder and write nothing but <file>: every data file, game text and picture
//        the articles used
//
// The steps: read the articles and render each from its values (articles.mjs), link the names in all of them
// (links.mjs), put around each what a page has (page.mjs), write what changed (write.mjs). Any fault leaves dist/ as it
// was.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { unescapeHtml, escapeHtml, stripTags, idsOf } from "./helpers/html.mjs";
import { compileArticle } from "./core/markdown.mjs";
import { toMarkdown } from "./core/to-markdown.mjs";
import { createHelpers, infobox } from "./helpers/helpers.mjs";
import { picture } from "./helpers/pictures.mjs";
import { readArticles, renderArticle, checkHeadingLinks } from "./core/articles.mjs";
import { linkWords } from "./core/links.mjs";
import { PATH, groupName, adviceByArticle, addRecommendation, tableOfContents, headingLinks, linkTargets, navigation }
  from "./core/page.mjs";
import { ELEMENT_KEYS } from "./assets/previews/skill-preview.mjs";
import { skillLink } from "./groups/skills.mjs";
import { searchIndex } from "./core/search.mjs";
import { filesUnder, writeSite } from "./core/write.mjs";

const SITE_URL = "https://slayerpedia.github.io", LANGUAGE = "ENG";
const APP_ICON = "app_icon.webp";          // the game's icon
const GRADES = [0, 1, 2, 3, 4, 5, 6, 7];  // Common to Ancient (MAIN_GRADE_<n>)

const option = name => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : null;
};
const BUILDER = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(BUILDER);
const IMPORT = path.resolve(option("--import") ?? path.join(ROOT, "import"));
const OUT = path.resolve(option("--out") ?? path.join(ROOT, "dist")), TRACE = option("--trace");
const ASSETS = path.join(BUILDER, "assets");

const failed = [];  // every fault found; any stops the build at the end
const attempt = (key, work) => {
  try {
    return work();
  } catch (error) {
    failed.push(`${key}: ${error.message}`);
  }
};
function stop(message) {
  console.error(message);
  process.exit(1);
}

// ------------------------------------------------------------------------------------------------------- the data
const versionOrder = (one, other) => one.localeCompare(other, "en", { numeric: true });
const VERSION = fs.existsSync(IMPORT) ? fs.readdirSync(IMPORT).sort(versionOrder).pop() : undefined;
if (!VERSION) stop(`no version of the game in ${IMPORT}`);

// a JSON file of a version's folder by its path there (null when there is none); every one read is kept for the trace
const dataRead = new Set();
function readData(file, version = VERSION) {
  dataRead.add(`${version}/${file}`);
  try {
    return JSON.parse(fs.readFileSync(path.join(IMPORT, version, file), "utf8"));
  } catch {
    return null;
  }
}

// the game's text; every key read is kept for the trace
const allText = readData(`loc/${LANGUAGE}.json`) ?? {}, textRead = new Set();
if (!Object.keys(allText).length) stop(`no game text in ${IMPORT}/${VERSION}`);
const textOf = key => {
  textRead.add(key);
  return allText[key];
};
const gameText = key => textOf(key) ?? key;
const hasText = key => (textOf(key) ?? "") !== "";

const build = readData("build.json") ?? {};
if (!build.game || !build.date) stop(`no game version and its date in ${IMPORT}/${VERSION}/build.json`);
const helpers = createHelpers({ readData, gameText, hasText, facts: readData("facts.json") ?? {}, language: LANGUAGE });
// "v700.1.1 patched Dec 18, 2026": the date of the newest patch, or of the version when it has none
const versionText = `v${build.game} ${build.patch ? "patched " : ""}${helpers.day(build.date)}`;

// ------------------------------------------------------------------------------------------------------- articles
const articles = await readArticles(path.join(ROOT, "articles"), { helpers, readData,
  fail: message => failed.push(message) });
helpers.setArticles(articles);

// the skills whose row is on a page: a name → the address of the first row with it
function linkedSkills(pageIds) {
  const skills = new Map();
  for (const row of helpers.load("SkillBaseData")) {
    const name = gameText(row.SkillName), href = skillLink(row), [key, id] = href.slice(1).split("#");
    if (name && name !== row.SkillName && !skills.has(name) && pageIds.get(key)?.has(id)) skills.set(name, href);
  }
  return skills;
}
// what every article's names are, for links.mjs
function knownNames(pages) {
  // the skill names that are also another of the game's texts, worked out from all the text
  const clash = readData("loc/clash.json")?.[LANGUAGE];
  if (!clash) throw new Error(`loc/clash.json has no ${LANGUAGE} list`);
  const uses = new Map();  // a text → how many of the game's texts are it
  for (const text of Object.values(allText)) uses.set(text, (uses.get(text) ?? 0) + 1);
  const { skillIcon } = helpers.skills();
  return {
    articles, clash,
    skills: linkedSkills(new Map([...pages].map(([key, html]) => [key, idsOf(html)]))),
    names: helpers.names,
    uses: name => uses.get(name) ?? 0,
    elements: Object.fromEntries(Object.entries(ELEMENT_KEYS)
      .map(([type, key]) => [type, gameText(`ATTRIBUTE_${key}`)])),
    grades: Object.fromEntries(GRADES.map(grade => [gameText(`MAIN_GRADE_${grade}`), grade])),
    currencies: new Set(helpers.load("CurrencyBaseData").map(row => gameText(row.Name))),
    items: helpers.itemIcons(),
    skillIcon: id => skillIcon(helpers.load("SkillBaseData").byId(id)),
  };
}

// every article's finished html, by its key
function renderAll() {
  const plainPages = new Map();
  for (const article of articles) {
    const html = attempt(article.key, () => renderArticle(article, articles, helpers));
    if (html !== undefined) plainPages.set(article.key, html);
  }
  const pages = linkWords(plainPages, knownNames(plainPages));
  // what goes around an article: its contents box, then under it its advice, copied from the finished Path of
  // Progression
  const advice = adviceByArticle(pages.get(PATH) ?? "");
  for (const [key, html] of pages) {
    const listed = tableOfContents(html);
    const advised = advice.has(key) ? addRecommendation(listed, advice.get(key), key) : listed;
    pages.set(key, linkTargets(headingLinks(advised)));
  }
  return pages;
}
let rendered = new Map();
try {
  rendered = renderAll();
} catch (error) {
  failed.push(error.message);
}
const pageIds = new Map([...rendered].map(([key, html]) => [key, idsOf(html)]));

// ---------------------------------------------------------------------------------------------------------- pages
const files = new Map();     // the site's files: a path in dist/ → its content
const pictures = new Set();  // every picture a page can show, for the trace
const shell = fs.readFileSync(path.join(BUILDER, "templates", "shell.html"), "utf8");
function addPage(name, values) {
  const filled = { version: escapeHtml(versionText), scripts: "", ...values };
  files.set(`${name}.html`, shell.replace(/\{(title|description|meta|version|list|crumbs|scripts|article)\}/g,
    (placeholder, part) => filled[part]));
}
const markdownLink = name => `<link rel="alternate" type="text/markdown" href="/${name}.md">`;

// the list at the left
const nav = navigation(articles.map(({ key, title, group, open }) => ({ key, title, group, opens: open.text })));

// the pictures an article shows, the ones a style names (a shape filled with a colour), and the ones a skill preview
// shows only at another setting (named in its model)
const PICTURE_NAMES = [/ src="\/images\/([^"]+)"/g, /url\('\/images\/([^']+)'\)/g, /"\/images\/([^"\\]+)"/g];
function addPictures(html) {
  for (const [, name] of PICTURE_NAMES.flatMap(pattern => [...html.matchAll(pattern)])) {
    pictures.add(decodeURIComponent(name.replace(/&#39;/g, "'").replace(/&amp;/g, "&")));
  }
}
const articleKeys = new Set(articles.map(article => article.key));
const linkedKeys = html => [...html.matchAll(/ href="\/([\w-]+)(?:#[^"]*)?"/g)].map(match => match[1]);
const notWritten = new Set();
const searchPages = [], searchText = {};

function addArticle(article, html) {
  const { key, title, group, open } = article;
  checkHeadingLinks(article, html, pageIds);
  addPictures(html);
  for (const linked of linkedKeys(html)) if (!articleKeys.has(linked)) notWritten.add(linked);
  // the first paragraph after the title, for search engines and the search
  const summary = unescapeHtml(stripTags(html.match(/<\/h1>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? ""));
  addPage(key, {
    title: escapeHtml(title),
    description: escapeHtml(summary),
    meta: markdownLink(key),
    list: nav.list(key, group),
    crumbs: nav.crumbs(article),
    // the skill previews' script, on the pages that have a skill table
    scripts: html.includes('<table class="sk') ? `<script type="module" src="/assets/skills.js"></script>` : "",
    article: html,
  });
  // the Markdown: its title first (the infobox's lines after it)
  const markdown = toMarkdown(html, SITE_URL), heading = /^# .*$/m.exec(markdown)?.[0] ?? `# ${title}`;
  files.set(`${key}.md`, `${heading}\n\n${markdown.replace(heading + "\n\n", "").trim()}\n`);
  const { places, sections } = searchIndex(html, title);
  searchPages.push({ key, title, group: groupName(group), opens: open.text, summary, places });
  searchText[key] = sections;
}

// the home page's words (home.md) and its infobox: the game's app icon and its release dates, the ones the Servers
// article has (Korea, the US, and the day it came to most countries)
function addHome() {
  const { korea, us, world } = helpers.articleFacts("servers").history.released;
  const box = infobox("Slayer Legend", picture(APP_ICON, "lg", "Slayer Legend"),
    [["Korean release", helpers.day(korea)], ["US release", helpers.day(us)],
      ["Global release", helpers.day(world)]]);
  const words = fs.readFileSync(path.join(BUILDER, "templates", "home.md"), "utf8");
  const home = compileArticle(words, "builder/templates/home.md");
  const html = linkTargets(headingLinks(home({ infobox: box }, helpers)));
  for (const linked of linkedKeys(html)) {
    if (!articleKeys.has(linked)) failed.push(`builder/templates/home.md links to /${linked}, which is no article`);
  }
  addPage("index", {
    title: "Home",
    description: "A fan-made wiki of Slayer Legend: skills, events, upgrades, battle modes and stats, up to date with the "
      + "newest patch.",
    meta: markdownLink("index"),
    list: nav.list("home"),
    crumbs: "<span>Home</span>",
    article: html,
  });
  files.set("index.md", toMarkdown(html, SITE_URL).trim() + "\n");
}

// the search page (assets/site/search.js fills in the results) and what it searches
function addSearch() {
  addPage("search", {
    title: "Search",
    description: "Search Slayerpedia, a fan-made wiki of Slayer Legend.",
    meta: `<meta name="robots" content="noindex">`,
    list: nav.list("search"),
    crumbs: "<span>Search</span>",
    article: `<article>\n<h1>Search</h1>\n`
      + `<div id="results"><noscript>The search needs JavaScript.</noscript></div>\n</article>`,
  });
  files.set("pages.json", JSON.stringify({ build: build.game, pages: searchPages }) + "\n");
  files.set("search-text.json", JSON.stringify(searchText) + "\n");
}

function addSiteFiles() {
  const addresses = ["", ...searchPages.map(page => page.key)].map(key => `<url><loc>${SITE_URL}/${key}</loc></url>`);
  files.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n`
    + `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.join("\n")}\n</urlset>\n`);
  files.set("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}
function addAssets() {
  // the site has them all in one folder, so an import between two of them must be written "./": keep them together
  for (const file of filesUnder(ASSETS).values()) {
    const name = `assets/${path.basename(file)}`, content = fs.readFileSync(file);
    if (files.has(name)) failed.push(`${name}: two files of builder/assets/ have this name`);
    files.set(name, content);
    // the pictures the stylesheets name, which every page may show
    if (!name.endsWith(".css")) continue;
    for (const [, shown] of content.toString("utf8").matchAll(/url\("\/images\/([^"]+)"\)/g)) {
      pictures.add(decodeURIComponent(shown));
    }
  }
}

for (const article of articles) {
  if (rendered.has(article.key)) attempt(article.key, () => addArticle(article, rendered.get(article.key)));
}
pictures.add(APP_ICON);
addHome();
addSearch();
addSiteFiles();
addAssets();

// ------------------------------------------------------------------------------------------------------- the end
if (TRACE) {
  const trace = { data: [...dataRead].sort(), text: [...textRead].filter(key => key in allText).sort(),
    images: [...pictures].sort(), failed };
  fs.writeFileSync(TRACE, JSON.stringify(trace, null, 1) + "\n");
  console.log(`${searchPages.length} pages traced: ${dataRead.size} data files, ${textRead.size} text keys, `
    + `${pictures.size} pictures${failed.length ? `; FAILED: ${failed.join("; ")}` : ""}`);
  process.exit(failed.length ? 1 : 0);
}
const missingLinks = notWritten.size ? `; links to articles not written yet: ${[...notWritten].sort().join(", ")}` : "";
if (failed.length) stop(`FAILED, ${path.basename(OUT)}/ is left as it was: ${failed.join("; ")}${missingLinks}`);

const pictureFiles = new Map();
if (!process.argv.includes("--no-pictures")) {
  filesUnder(path.join(IMPORT, VERSION, "images"), "images/", pictureFiles);
  filesUnder(path.join(IMPORT, VERSION, "skills", "fx"), "images/skills/fx/", pictureFiles);
}
const changes = writeSite(OUT, files, pictureFiles);
console.log(`${searchPages.length} pages, ${pictureFiles.size} pictures in ${path.basename(OUT)}/, `
  + `${changes} files changed${missingLinks}`);
