// The pictures an article shows (import/<version>/images/, served as /images/): plain and cropped pictures, a table
// row's own picture (which picture each row of a table has), banners, the spirit frames and stars,
// galleries. helpers.mjs lists them for the articles.
import { escapeHtml, imageUrl, picture, still } from "../assets/previews/shared.mjs";

export { imageUrl, picture };
// an attribute, left out when it is empty
const attribute = (name, value) => value ? ` ${name}="${escapeHtml(value)}"` : "";
const source = path => escapeHtml(imageUrl(path));

// A picture that needs more than a class: options.style (css), options.fallback (the path shown if it fails to load),
// options.gone (take no room when it fails to load), options.cls, options.title.
export function image(path, options = {}) {
  if (!path) return "";
  const { cls = "", style = "", title = "", fallback = "", gone = false } = options;
  const attributes = attribute("title", title) + attribute("data-f", fallback && imageUrl(fallback))
    + attribute("class", cls) + attribute("style", style) + (gone ? " data-gone" : "");
  return `<img loading="lazy" alt="" src="${source(path)}"${attributes}>`;
}

// a mode's background picture for its infobox; cls: "px" (kept sharp), "square", or "" for neither
export const banner = (path, cls = "px") =>
  path ? `<img loading="lazy" alt="" src="${source(path)}" class="banner${cls && " " + cls}" data-gone>` : "";

// ------------------------------------------------------------------------------------------- a table row's picture
// A table's art (its .art): refs [name, source path, display path, thumbnail path, width, height, drawn box, and of a
// sprite sheet the path of the first sprite cut from it], and for
// each column the ref of each value of it (cols[column][value]). artPath is the thumbnail's path.
const artRef = (rows, column, value) => rows?.art?.cols?.[column]?.[String(value)];
export const artPath = (rows, column, value) => {
  const ref = artRef(rows, column, value);
  return ref === undefined ? "" : rows.art.refs[ref][3];
};

const IN_LINE = 26;  // px: the tallest crop that is in a line of text, where nothing moves (shared.mjs still)

// A picture cut to a part of it, height px tall: size is [width, height] of the whole picture, box [left, top, right,
// bottom] the part (the whole when there is none). cls is added to the crop's own: "flush" (no margin at its right),
// "bottom" (aligned to the line's bottom).
export function cropPicture(path, [width, fullHeight], box, height = 26, title = "", cls = "") {
  const [left, top, right, bottom] = box ?? [0, 0, width, fullHeight];
  const pixels = size => Math.round(size * height / (bottom - top));
  const frame = `width:${pixels(right - left)}px;height:${height}px`;
  const whole = `width:${pixels(width)}px;height:${pixels(fullHeight)}px;`
    + `margin:${-pixels(top)}px 0 0 ${-pixels(left)}px`;
  return `<span class="crop${cls && " " + cls}" style="${frame}"${attribute("title", title)}>`
    + `<img loading="lazy" alt="" src="${source(path)}" style="${whole}"></span>`;
}

const THUMBNAIL = 128;  // px: a thumbnail's longer side

// the picture of the row whose column holds value, cropped to its drawn part: the thumbnail, or the picture itself when
// the crop shows it larger than that
export function crop(rows, column, value, height = 26, title = "") {
  const ref = artRef(rows, column, value);
  if (ref === undefined) return "";
  const [, , full, thumbnail, width, fullHeight, box] = rows.art.refs[ref];
  const scale = height / (box ? box[3] - box[1] : fullHeight);
  const path = Math.max(width, fullHeight) * scale > THUMBNAIL ? full : thumbnail;
  return cropPicture(height <= IN_LINE ? still(path) : path, [width, fullHeight], box, height, title);
}

// A sprite sheet's first 32-pixel cell (its top left: a costume's front view), a square height px wide. The row's
// picture is its sheet (the ref's source path, not the thumbnail).
export function firstFrame(rows, column, value, height = 40, title = "", cls = "") {
  const ref = artRef(rows, column, value);
  if (ref === undefined) return "";
  const [, path, , , width, fullHeight] = rows.art.refs[ref];
  return cropPicture(path, [width, fullHeight], [0, 0, 32, 32], height, title, cls);
}

const CELL_WIDTH = 96;  // px, as wiki.css has it
export function gallery(cells, minWidth = CELL_WIDTH, bottom = false) {
  const style = minWidth === CELL_WIDTH ? "" : `--min:${minWidth}px`;
  const cellsHtml = cells.map(cell => `<div>${cell}</div>`).join("");
  return `<div class="gallery${bottom ? " bottom" : ""}"${attribute("style", style)}>${cellsHtml}</div>`;
}

// ------------------------------------------------------------------------------------------------------- spirits
// A picture in a size × size square at (offset, offset): zoomed to its drawn box (a small figure in a big transparent
// canvas), else the whole picture fitted.
function fitted(ref, size, offset) {
  const [, , , path, width, height, box] = ref, url = imageUrl(path);
  const place = `left:${offset}px;top:${offset}px;width:${size}px;height:${size}px;`;
  if (!box) {
    return `<img alt="" loading="lazy" src="${escapeHtml(url)}" class="fit" style="${place.slice(0, -1)}">`;
  }
  const drawnWidth = box[2] - box[0], drawnHeight = box[3] - box[1];
  const scale = size / Math.max(drawnWidth, drawnHeight);
  const left = -box[0] * scale + (size - drawnWidth * scale) / 2;
  const top = -box[1] * scale + (size - drawnHeight * scale) / 2;
  const escaped = url.replace(/["'()\\]/g, char => "%" + char.charCodeAt(0).toString(16));
  const style = `${place}background-image:url("${escaped}");`
    + `background-size:${width * scale}px ${height * scale}px;background-position:${left}px ${top}px`;
  return `<span class="zoom" style="${escapeHtml(style)}"></span>`;
}

// a spirit as the game frames it: its animation (else its icon) inside its grade's frame; parts is [animation, icon,
// frame], indices into the table's art.refs (-1: none)
export function framed(rows, parts, size = 34, title = "") {
  const ref = index => index >= 0 ? rows.art.refs[index] : null;
  const [animation, icon, frame] = parts.map(ref), shown = animation ?? icon;
  const inner = Math.round(size * 0.75), offset = (size - inner) / 2;
  const style = `style="width:${size}px;height:${size}px"`;
  const frameHtml = frame ? `<img class="frame" alt="" src="${source(frame[3])}" ${style}>` : "";
  const shownHtml = shown ? fitted(shown, inner, offset) : "";
  return `<span class="slot" ${style}${attribute("title", title)}>${frameHtml}${shownHtml}</span>`;
}

// count of the table's star picture (a spirit's awakenings, at most 5)
export function stars(rows, count) {
  const ref = rows?.art?.refs?.[rows.art.spirit?.star ?? -1];
  if (!ref || !(count > 0)) return "";
  const star = `<img alt="" src="${source(ref[3])}">`;
  return `<span class="stars">${star.repeat(Math.min(count, 5))}</span>`;
}

// the materials a spirit awakening row asks for, framed: the one possible set, else ""
export function materials(rows, row, size = 30) {
  const sets = rows?.art?.rows?.AwakeningNeedCount?.[JSON.stringify(row.Id)];
  if (!sets) return "";
  const parts = Array.isArray(sets[0][0]) ? sets[0] : [];
  return parts.map(part => framed(rows, part, size)).join("");
}
