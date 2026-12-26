// A page's article back into Markdown (the .md copy of each page), for readers that take text: headings, paragraphs,
// lists, tables (a picture as its name), galleries and the infobox as lists, links made whole.
import { unescapeHtml } from "../helpers/html.mjs";

const VOID_TAGS = new Set(["img", "br", "hr", "input", "meta", "link", "source", "wbr", "col"]);
const LIST_TAGS = ["ul", "ol"], UNREAD_TAGS = ["svg", "script", "style"];
const MARKS = { b: "**", strong: "**", i: "*", em: "*" };
// a comment, a tag (closing, its name, its attributes), or the text up to the next
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|[^<]+|</g;

// html as a tree of { tag, attributes, children } (children: elements and text)
function parseHtml(html) {
  const root = { tag: "", attributes: {}, children: [] }, open = [root];
  for (const [token, closing, tagName, attributeText] of html.matchAll(TOKEN)) {
    if (token.startsWith("<!--")) continue;
    const parent = open[open.length - 1];
    if (!tagName) {
      parent.children.push(token);
      continue;
    }
    const tag = tagName.toLowerCase();
    if (closing) {  // up to the element it closes
      const depth = open.map(element => element.tag).lastIndexOf(tag);
      if (depth > 0) open.length = depth;
      continue;
    }
    const attributes = Object.fromEntries([...attributeText.matchAll(/([\w-]+)(?:="([^"]*)")?/g)]
      .map(([, name, value]) => [name, unescapeHtml(value ?? "")]));
    const element = { tag, attributes, children: [] };
    parent.children.push(element);
    if (!VOID_TAGS.has(tag) && !attributeText.endsWith("/")) open.push(element);
  }
  return root;
}
const isClass = (element, name) => (element.attributes.class ?? "").split(/\s+/).includes(name);

// ------------------------------------------------------------------------------------------------- a line of text
// A picture becomes its name only where the words beside it don't already say it (a line of enemies), so while a line
// is made, each picture's name is kept between these marks, and wordsOf() decides
const NAME_START = "\u0001", NAME_END = "\u0002", NAME_GAP = "\u0003";
const pictureName = name => name ? NAME_START + name + NAME_END : "";

// an element's text as inline Markdown (in a table cell: no line breaks)
function inline(node, inTable = false) {
  if (typeof node === "string") return unescapeHtml(node).replace(/\s+/g, " ");
  const { tag, attributes, children } = node;
  if (tag === "br") return inTable ? " " : "  \n";
  if (tag === "img") return pictureName(attributes.title || attributes.alt);
  // a picture inside a named frame (a cropped icon)
  if (attributes.title && children.length === 1 && children[0].tag === "img") return pictureName(attributes.title);
  // a legend is a diagram's key: the picture it explains is not here
  if (UNREAD_TAGS.includes(tag) || isClass(node, "legend")) return "";
  const words = children.map(child => inline(child, inTable)).join(""), trimmed = words.trim();
  if (MARKS[tag]) return trimmed && MARKS[tag] + trimmed + MARKS[tag];
  if (tag === "sup") return "^" + words;
  if (tag === "code") return "`" + words + "`";
  if (tag === "div") return ` ${words} `;
  if (isClass(node, "sub")) return trimmed && ` · ${trimmed}`;  // a table cell's second line
  if (tag !== "a" || isClass(node, "anchor")) return words;  // a.anchor: a section's title
  return trimmed && attributes.href ? `[${trimmed}](${attributes.href})` : trimmed;
}

// a line's words, each picture's name kept only where they don't already say it (pictures side by side: a list)
function wordsOf(line) {
  const words = line.replace(/\u0001[^\u0002]*\u0002/g, "");
  return line.replace(/\u0002\s*\u0001/g, NAME_GAP).replace(/\u0001([^\u0002]*)\u0002/g, (pictures, names) => {
    const kept = names.split(NAME_GAP).filter(name => !words.includes(name));
    return kept.length ? kept.join(", ") + " " : "";
  }).trim();
}
const oneLine = line => wordsOf(line).replace(/\s+/g, " ");

// --------------------------------------------------------------------------------------------------------- tables
// every table row (tr) under an element
const rowsOf = element => element.children.flatMap(child => {
  if (child.tag === "tr") return [child];
  return typeof child === "string" ? [] : rowsOf(child);
});
const cellsOf = row => row.children.filter(child => child.tag === "td" || child.tag === "th");
// (a skill row's ▸ is its open/close arrow)
const cellText = cell => wordsOf(inline(cell, true)).replace(/\|/g, "\\|").replace(/[▸▾]/g, "")
  .replace(/\s+/g, " ").trim();

function tableText(table) {
  const rows = rowsOf(table).map(cellsOf);
  if (!rows.length) return "";
  // a cell over several columns: its text, then an empty cell for each other column
  const texts = rows.map(row => row.flatMap(cell =>
    [cellText(cell), ...Array((+cell.attributes.colspan || 1) - 1).fill("")]));
  const width = Math.max(...texts.map(row => row.length));
  const line = row => `| ${[...row, ...Array(width - row.length).fill("")].join(" | ")} |`;
  const head = rows[0].every(cell => cell.tag === "th") ? texts.shift() : [];
  return [line(head), `|${" --- |".repeat(width)}`, ...texts.map(line)].join("\n");
}

// --------------------------------------------------------------------------------------------------------- blocks
function listText({ tag, children }) {
  return children.filter(child => child.tag === "li").map((item, index) => {
    const words = item.children.filter(child => !LIST_TAGS.includes(child.tag)).map(child => inline(child)).join("");
    return `${tag === "ol" ? `${index + 1}.` : "-"} ${oneLine(words)}`;
  }).join("\n");
}
function foldTexts({ children }) {
  const summary = children.find(child => child.tag === "summary");
  const title = summary ? [`**${wordsOf(inline(summary)).replace(/\*\*/g, "").trim()}**`] : [];
  return [...title, ...children.filter(child => child !== summary).flatMap(blockTexts)];
}
// the infobox: a line per row, else its caption
function infoboxText(node) {
  const rows = rowsOf(node).map(row => cellsOf(row).map(cellText).filter(Boolean).join(": ")).filter(Boolean);
  return rows.map(row => `- ${row}`).join("\n") || wordsOf(inline(node));
}
// a gallery's pictures with their captions: one line each
const galleryText = node => node.children.filter(child => child.tag)
  .map(child => `- ${oneLine(inline(child, true))}`).join("\n");

// an element's blocks of Markdown
function blockTexts(node) {
  if (typeof node === "string") return [wordsOf(inline(node))];
  const { tag } = node;
  if (/^h[1-6]$/.test(tag)) return ["#".repeat(+tag[1]) + " " + wordsOf(inline(node))];
  if (tag === "p") return [wordsOf(inline(node)).replace(/ *\n */g, "\n")];
  if (LIST_TAGS.includes(tag)) return [listText(node)];
  if (tag === "table") return [tableText(node)];
  if (tag === "details") return foldTexts(node);
  // no text to read: a script, a skill preview's settings, and the contents box (the headings say it)
  if (VOID_TAGS.has(tag) || UNREAD_TAGS.includes(tag) || isClass(node, "skbar") || isClass(node, "toc")) return [];
  if (isClass(node, "gallery")) return [galleryText(node)];
  if (tag === "aside" || isClass(node, "infobox")) return [infoboxText(node)];
  return node.children.flatMap(blockTexts);
}

// base: the site's address, put before the links to its own pages
export function toMarkdown(html, base) {
  const whole = html.replace(/ href="\/([^"]*)"/g, (link, page) => ` href="${base}/${page}"`);
  return blockTexts(parseHtml(whole)).filter(Boolean).join("\n\n").replace(/\n{3,}/g, "\n\n") + "\n";
}
