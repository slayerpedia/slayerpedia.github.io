// What the search (assets/site/search.js) knows of a rendered article: the places in it that can be gone to, and its
// text.
import { unescapeHtml } from "../helpers/html.mjs";

// parts of a page that are not its words, a skill's diagrams, and its References
const NOT_WORDS = new RegExp([/<(script|style|svg|textarea|select|button|nav|h1)\b[\s\S]*?<\/\1>/,
  /<tr class="detail\b[\s\S]*?<\/tr>/, /<section class="refs">[\s\S]*$/].map(part => part.source).join("|"), "g");
// what parts two pieces of text: the edge of a cell or a paragraph, a line break, a name with a line under it
const PIECE_EDGE = new RegExp([/<br\b[^>]*>|(?=<span class="sub")/,
  /<\/?(?:table|td|th|tr|p|ul|ol|li|div|summary|caption|figcaption|blockquote|h4)\b[^>]*>/]
  .map(part => part.source).join("|"), "g");
const HEADING = /<h[23]\b[^>]*\sid="([^"]*)"[^>]*>([\s\S]*?)<\/h[23]>/g;
// a row or a fold with an address and a name: a skill, an event, a thing of names.mjs (a spirit, a weapon; its row's
// address is links.mjs nameRows')
const ENTRY = new RegExp([/<tr class="sr[^>]*\sid="([^"]*)"[\s\S]*?<td class="name"><b[^>]*>([\s\S]*?)<\/b>/,
  /<details id="([^"]*)"><summary>([\s\S]*?)<\/summary>/,
  // its name can have a picture in it, spans in a span
  /<span id="([a-z]+-\d+)">((?:[^<]|<span\b[^>]*>(?:[^<]|<img[^>]*>|<span[^>]*><img[^>]*><\/span>)*<\/span>)*)<\/span>/
].map(part => part.source).join("|"), "g");

const plain = html => unescapeHtml(html.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
// a heading's words, without the count beside them
const headingText = html => plain(html.replace(/<small>[\s\S]*?<\/small>/g, ""));

// a section's text: each piece once (a table repeats its cells), those with no letter (numbers) left out
function sectionText(html) {
  const pieces = html.replace(/\s+/g, " ").replace(PIECE_EDGE, "\n").split("\n").map(plain);
  return [...new Set(pieces)].filter(piece => /\p{L}/u.test(piece)).join(" · ");
}

// places: [{ id, name, entry, under }], each name once; entry true for a skill, an event, a spirit …, not a
// heading, and under the id of the section it is in. None is named as the article is (title).
// sections: [[id, heading, text]], the text before the first heading with neither.
export function searchIndex(html, title) {
  const words = html.replace(NOT_WORDS, " ");
  const headings = [...words.matchAll(HEADING)].map(match => ({ id: match[1], name: headingText(match[2]),
    start: match.index, end: match.index + match[0].length }));
  const sections = [["", "", sectionText(words.slice(0, headings[0]?.start))]];
  headings.forEach(({ id, name, end }, index) => {
    sections.push([id, name, sectionText(words.slice(end, headings[index + 1]?.start))]);
  });
  const places = new Map();
  for (const { index, ...match } of words.matchAll(ENTRY)) {
    const [id, name] = [1, 3, 5].filter(at => match[at] !== undefined).map(at => [match[at], plain(match[at + 1])])[0];
    if (name !== title && !places.has(name)) {
      const under = headings.filter(heading => heading.start < index).at(-1)?.id ?? "";
      places.set(name, { id, name, entry: true, under });
    }
  }
  for (const { id, name } of headings) if (name && name !== title && !places.has(name)) places.set(name, { id, name });
  return { places: [...places.values()], sections };
}
