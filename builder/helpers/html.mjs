// Text to html and back.
export { escapeHtml } from "../assets/previews/shared.mjs";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
export const unescapeHtml = text => text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity, name) => ENTITIES[name])
  .replace(/&#(\d+);/g, (entity, code) => String.fromCodePoint(+code));

// an html string's words, on one line (still escaped)
export const stripTags = html => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

// a heading's id made of its words
export const slug = text => text.toLowerCase().replace(/<[^>]+>|\{[^}]*\}/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const idsOf = html => new Set([...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1]));
