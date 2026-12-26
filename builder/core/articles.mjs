// The articles: articles/<group>/<key>.md (its words: markdown.mjs) and <key>.js beside it, its data file: a function
// of (helpers, facts), the helpers of helpers.mjs and the article's own constants (facts/<key>.json), that gives the
// article's values. The faults that stop an article are found here: a {value} the data file does not give, a value it
// gives that the Markdown never uses, a link to a heading the article does not have (or another article does not have),
// a link to an article in another folder than its own, a key used twice and a folder that is no group.
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { escapeHtml } from "../helpers/html.mjs";
import { parseArticle, compileArticle } from "./markdown.mjs";
import { GROUPS, groupName, sortArticles } from "./page.mjs";

// one article's files read, not yet its values
async function readArticle(folder, group, key, { helpers, readData }) {
  const { meta, body } = parseArticle(fs.readFileSync(path.join(folder, group, key + ".md"), "utf8"));
  const script = path.join(folder, group, key + ".js");
  const module = fs.existsSync(script) ? await import(pathToFileURL(script)) : { default: () => ({}) };
  const facts = readData(`facts/${key}.json`) ?? {}, file = `${group}/${key}.md`;
  // an unlock the article works out itself ("opens: stage" alone): its .js exports opensAt(helpers, facts)
  const computed = module.opensAt?.(helpers, facts);
  return { key, file, group, body, facts, title: meta.title ?? key, content: meta.opens,
    open: helpers.opens(meta.opens, computed), page: compileArticle(body, `articles/${file}`), values: module.default };
}

// Every article of the folder, in the list's order: { key, file, group, body, facts, title, content (its front
// matter's opens), open (helpers.opens() of it), page (compileArticle's), values (its .js) }. fail(message) is told
// what can't be read
export async function readArticles(folder, { helpers, readData, fail }) {
  const articles = [];
  for (const name of fs.readdirSync(folder)) {
    if (groupName(name) === undefined) fail(`articles/${name} is no group's folder (page.mjs GROUPS)`);
  }
  for (const [group] of GROUPS) {
    if (!fs.existsSync(path.join(folder, group))) continue;
    const keys = fs.readdirSync(path.join(folder, group)).filter(name => name.endsWith(".md"))
      .map(name => name.slice(0, -3)).sort();
    for (const key of keys) {
      try {
        const twin = articles.find(article => article.key === key);
        if (twin) {
          throw new Error(`articles/${group}/${key}.md and articles/${twin.file} would have the same address`);
        }
        articles.push(await readArticle(folder, group, key, { helpers, readData }));
      } catch (error) {
        fail(`${key}: ${error.message}`);
      }
    }
  }
  return sortArticles(articles);
}

// an article's links to other articles (class.md, ../upgrades/class.md) must name the folder the article is in
function checkArticleLinks(article, articles) {
  for (const [, href, key] of article.body.matchAll(/\]\(((?:[^()\s#]*\/)?([\w-]+)\.md)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:/.test(href)) continue;
    const target = articles.find(other => other.key === key);
    if (target && path.posix.join(article.group, href) !== target.file) {
      throw new Error(`articles/${article.file} links to ${href}, but that article is articles/${target.file}`);
    }
  }
}

// an article's html: its values filled into its Markdown
export function renderArticle(article, articles, helpers) {
  checkArticleLinks(article, articles);
  const { key, group, page } = article;
  const values = article.values(helpers.forArticle(article), article.facts);
  const unused = Object.keys(values).filter(name => !page.names.has(name));
  if (unused.length) {
    throw new Error(`articles/${group}/${key}.js gives values ${key}.md never uses: ${unused.join(", ")}`);
  }
  return page({ opened: escapeHtml(article.open.at), ...values }, helpers);
}

// every link to a heading, on the article's page or another's, goes to one it has. pageIds: a key → its page's ids
export function checkHeadingLinks(article, html, pageIds) {
  const ids = pageIds.get(article.key);
  const missing = [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1]).filter(id => !ids.has(id));
  if (missing.length) {
    throw new Error(`articles/${article.file} links to headings it does not have: #${missing.join(", #")}`);
  }
  const elsewhere = [...html.matchAll(/href="\/([\w-]+)#([^"]+)"/g)]
    .filter(([, key, id]) => pageIds.has(key) && !pageIds.get(key).has(id)).map(([, key, id]) => `/${key}#${id}`);
  if (elsewhere.length) {
    throw new Error(`articles/${article.file} links to headings other articles do not have: ${elsewhere.join(", ")}`);
  }
}
