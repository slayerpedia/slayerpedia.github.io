// Articles as Markdown (articles/<group>/<key>.md) into html.
//
// An article is front matter, then Markdown with {values} that its data file (<key>.js beside it) gives:
//   ---
//   title: Training Cave        the name in the list and the browser tab
//   opens: 102                  its unlock (none: open from the start): a ContentsOpenConditionData Content, or a kind
//                               (level, stage, promotion, proficiency) and a value (README.md)
//   ---
// # {name}                    headings #, ##, ###, ####; "## Looks {#looks}" sets the id (an h2 gets one from
//                             its words)
//   Prose with **bold**, [a link](../upgrades/class.md) or [a heading](#its-id), and {values}.
//   - a list item               (its next lines, up to the next "- ", are the same item)
//   1. a numbered item          (the same, numbered: "1." on each, the page numbers them)
//   {table}                     a value alone on its lines: a block the data file made (a table, a gallery)
//   <div>…</div>                a block that starts with "<" is html, as it is
// A {value} is a number (written 1,234), a currency ({ name, icon }: its icon and name), or html the data file made.
// {opened} (when the article unlocks) is the builder's, in every article.

import { slug } from "../helpers/html.mjs";

const HEADING = /^(#{1,4}) (.*?)(?: \{#([\w-]+)\})?$/;
const LISTS = [["ul", /^- /], ["ol", /^\d+\. /]];

// the front matter (meta: its numbers as numbers) and the Markdown after it
export function parseArticle(text) {
  text = text.replace(/\r\n?/g, "\n");
  const frontMatter = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const meta = {};
  for (const line of (frontMatter?.[1] ?? "").split("\n")) {
    const [, name, value] = /^(\w+):\s*(.*)$/.exec(line) ?? [];
    if (name) meta[name] = /^-?\d+(\.\d+)?$/.test(value) ? +value : value;
  }
  return { meta, body: text.slice(frontMatter?.[0].length ?? 0) };
}

// A piece of Markdown as parts: html, and { value: name } where a value goes. A link to an article (other.md, or
// ../group/other.md#heading) goes to its page (/other).
function inlineParts(markdown) {
  const html = markdown.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (link, words, href) =>
    `<a href="${href.replace(/^(?:\.\.\/[\w-]+\/)?([\w-]+)\.md(#.*)?$/, "/$1$2")}">${words}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  // split by a pattern with a group: every second piece is a value's name
  return html.split(/\{(\w+)\}/).map((piece, index) => index % 2 ? { value: piece } : piece);
}

// a list's lines as its items: a line without the marker belongs to the item before it
function listItems(lines, marker) {
  const items = [];
  for (const line of lines) {
    if (marker.test(line)) items.push(line.replace(marker, ""));
    else items[items.length - 1] += "\n" + line;
  }
  return items;
}

function blockParts(block) {
  if (/^\{\w+\}$/.test(block)) return inlineParts(block);
  const [, marks, words, givenId] = HEADING.exec(block) ?? [];
  if (marks) {
    const level = marks.length, id = givenId ?? (level === 2 ? slug(words) : "");
    return [`<h${level}${id ? ` id="${id}"` : ""}>`, inlineParts(words), `</h${level}>`];
  }
  if (block.startsWith("<")) return inlineParts(block);
  const lines = block.split("\n");
  const [tag, marker] = LISTS.find(([, pattern]) => pattern.test(lines[0])) ?? [];
  if (!tag) return ["<p>", inlineParts(block), "</p>"];
  const items = listItems(lines, marker).map(item => ["<li>", inlineParts(item), "</li>\n"]);
  return [`<${tag}>\n`, items, `</${tag}>`];
}

function valueHtml(value, helpers) {
  if (typeof value === "number") return helpers.number(value);
  if (Array.isArray(value)) return value.join("");
  if (typeof value === "object" && "icon" in value && "name" in value) return helpers.currencyAmount(value);
  return String(value);
}

// An article's Markdown as a function of its values: (values, helpers) => its html. Its .names are every {value} it
// uses. A {value} the values lack is an error.
export function compileArticle(body, source) {
  const blocks = body.trim().split(/\n\s*\n/).map(block => [blockParts(block), "\n\n"]);
  const parts = ["<article>\n", blocks, "</article>"].flat(Infinity);
  const render = (values, helpers) => parts.map(part => {
    if (typeof part === "string") return part;
    const value = values[part.value] ?? null;
    if (value === null) throw new Error(`${source}: {${part.value}} has no value (the data file gives none)`);
    return valueHtml(value, helpers);
  }).join("");
  render.names = new Set(parts.filter(part => typeof part !== "string").map(part => part.value));
  return render;
}
