// The rates the game's publisher posts on its own site (rates.json), checked against the tables. An
// article that shows chances says under them whether the posted ones are the same, or lists where they differ.
//
//   official(title)                   one posted page by its title: { title, url, rows, fetched, same(cell, value),
//                                     link(text) } (same: whether a posted "12.5%" is value at the rounding it was
//                                     written with)
//   posted(page, differences, what)   the line under a table of chances: the same as the posted rates, or a box listing
//                                     where they differ (differences: a list of html lines)
//   equipPosted(items, levels, gradeColumns)  the posted equipment summon rates against the tables: { page, subGrades,
//                                     differences }
import { escapeHtml } from "./html.mjs";

const SHOWN_DIFFERENCES = 12;

// whether a posted "12.5%" is value, at the decimals it was written with
function samePosted(cell, value) {
  const decimals = (String(cell).replace("%", "").split(".")[1] ?? "").length;
  return Math.abs(parseFloat(cell) - value) <= 0.5 * 10 ** -decimals + 1e-9;
}

export function createRates({ readData, gameText, percent, box }) {
  const rates = readData("rates.json");

  function official(title) {
    if (!rates) throw new Error("rates.json is missing from the data");
    const page = Object.values(rates.pages).find(candidate => candidate.title === title);
    if (!page) throw new Error(`rates.json has no page "${title}"`);
    // a link out of the wiki: the builder makes it a reference (page.mjs references), titled by the posted page
    const what = escapeHtml(`the publisher's posted rates, read ${rates.fetched}`);
    const link = text => `<a href="${escapeHtml(page.url)}" title="${escapeHtml(page.title)}" data-source="${what}">`
      + `${escapeHtml(text)}</a>`;
    return { ...page, fetched: rates.fetched, same: samePosted, link };
  }

  function posted(page, differences, what = "These chances") {
    const link = page.link("posted rates"), read = `(read ${escapeHtml(page.fetched)})`;
    if (!differences.length) {
      return `<p class="posted">${escapeHtml(what)} are the same as the publisher's ${link} ${read}.</p>`;
    }
    const lines = differences.slice(0, SHOWN_DIFFERENCES);
    if (differences.length > SHOWN_DIFFERENCES) lines.push(`and ${differences.length - SHOWN_DIFFERENCES} more`);
    return box("warn", "Not the same as the posted rates",
      `<p>${escapeHtml(what)} differ from the publisher's ${link}\n${read}:</p>`
      + `<ul>${lines.map(line => `<li>${line}</li>`).join("")}</ul>`);
  }

  // A posted row (summon level, grade, sub-grade, weapon, accessory, chance) is matched to its grade and sub-grade by
  // their names. items: the weapons' or accessories' rows (Grade, SubGrade); levels: the summon level rows; columns:
  // their grade columns (grade 0 first). subGrades: each sub-grade's share of its grade's chance (the posted chance ÷
  // the grade's), most likely first; differences: the rows whose chance is not the grade's × that share
  function equipPosted(items, levels, columns) {
    const page = official("Equipment Summon Rates by Summon Level");
    const subName = subGrade => gameText(`SUB_GRADE_${String(subGrade).padStart(3, "0")}`);
    const itemOf = new Map(items.map(item =>
      [`${gameText(`MAIN_GRADE_${item.Grade}`)}|${subName(item.SubGrade)}`, item]));
    const rows = page.rows.map(([levelText, gradeText, subText, , , chance]) => {
      const summonLevel = parseInt(levelText), item = itemOf.get(`${gradeText}|${subText}`);
      const level = levels.find(row => row.Level + 1 === summonLevel);
      return { at: `${escapeHtml(gradeText)} ${escapeHtml(subText)} at summon level ${summonLevel}`,
        subGrade: item?.SubGrade, gradeChance: item && level?.[columns[item.Grade]], chance };
    });
    const shares = subGradeShares(rows.filter(row => row.gradeChance));
    const differences = [];
    for (const { at, subGrade, gradeChance, chance } of rows) {
      const ours = gradeChance * shares.get(subGrade);
      if (gradeChance && samePosted(chance, ours)) continue;
      const inGame = gradeChance ? `the game ${percent(ours, 5)}` : "not in the game";
      differences.push(`${at}: posted ${escapeHtml(chance)}, ${inGame}`);
    }
    const subGrades = [...shares].sort((one, other) => other[1] - one[1])
      .map(([subGrade, share]) => ({ subGrade, name: subName(subGrade), share }));
    return { page, subGrades, differences };
  }

  return { official, posted, equipPosted };
}

// each sub-grade's share of its grade's chance: the ratio most of its rows give (to 0.1 %), so one wrong row can't
// skew it
function subGradeShares(rows) {
  const votes = new Map();
  for (const { subGrade, gradeChance, chance } of rows) {
    const ratio = Math.round(parseFloat(chance) / gradeChance * 1000) / 1000;
    if (!votes.has(subGrade)) votes.set(subGrade, new Map());
    const counts = votes.get(subGrade);
    counts.set(ratio, (counts.get(ratio) ?? 0) + 1);
  }
  return new Map([...votes].map(([subGrade, counts]) =>
    [subGrade, [...counts].sort((one, other) => other[1] - one[1])[0][0]]));
}
