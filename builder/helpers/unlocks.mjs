// What opens each article's system: its front matter's `opens` (README.md) read into an order, words and a picture.
import { escapeHtml } from "./html.mjs";
import { crop } from "./pictures.mjs";
import { padded, once, sortBy } from "./lists.mjs";

// the game's OpenType: what a system waits for
const LEVEL = 1, STAGE = 2, PROMOTION = 3, PROFICIENCY = 4, AWAKENING = 9;
// the kinds an `opens` can name
const OPEN_KINDS = { level: LEVEL, stage: STAGE, promotion: PROMOTION, proficiency: PROFICIENCY };
const EMBLEM_HEIGHT = 20;  // px

// The monotone cubic (Fritsch–Carlson) through the points [x, y], sorted by x, as a function of x; past the last
// point it goes on straight
function smoothCurve(points) {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y), last = points.length - 1;
  const widths = xs.slice(1).map((x, index) => x - xs[index]);
  const slopes = widths.map((width, index) => (ys[index + 1] - ys[index]) / width);
  const tangents = points.map((point, index) => {
    if (index === 0) return slopes[0];
    if (index === last) return slopes[last - 1];
    const [widthBefore, width] = widths.slice(index - 1), [before, after] = slopes.slice(index - 1);
    if (before * after <= 0) return 0;
    return 3 * (widthBefore + width)
      / ((2 * width + widthBefore) / before + (width + 2 * widthBefore) / after);
  });
  return x => {
    if (x >= xs[last]) return ys[last] + slopes[last - 1] * (x - xs[last]);
    let index = 0;
    while (xs[index + 1] <= x) index++;
    const width = widths[index], at = (x - xs[index]) / width;
    return (2 * at ** 3 - 3 * at ** 2 + 1) * ys[index]
      + (at ** 3 - 2 * at ** 2 + at) * width * tangents[index]
      + (-2 * at ** 3 + 3 * at ** 2) * ys[index + 1]
      + (at ** 3 - at ** 2) * width * tangents[index + 1];
  };
}

// progress: how fast players get on (facts.json): promotionStage, a promotion → the stage players beat it at; and
// lateLevel, [a level, the level players are at when the game asks for it]
export function createUnlocks({ requireTable, articleFacts, gameText, number, names, progress }) {
  // an OpenType: its place in the order when it has no stage, and its words
  const OPEN_TYPES = {
    [LEVEL]: [0, value => `level ${number(value)}`],
    [STAGE]: [1, value => `stage ${number(value)}`],
    [PROMOTION]: [2, value => gameText(`PLAYER_CLASS_TITLE_${padded(value, 3)}`)],
    [PROFICIENCY]: [3, value => `Skill Proficiency ${number(value)}`],
  };

  // The stage a player is at when they reach a level: a curve through each promotion's level and the stage players beat
  // it at. A promotion's level is its LimitLevel, lowered for the later ones, which players reach below it
  const stageAtLevel = once(() => {
    const [lateLevel, reached] = progress.lateLevel ?? [1, 1], squeeze = (lateLevel - reached) / lateLevel;
    const points = requireTable("PlayerClassBaseData").filter(row => progress.promotionStage?.[row.Id] !== undefined)
      .map(({ Id, LimitLevel: level }) => [level - squeeze * level * level / lateLevel, progress.promotionStage[Id]]);
    return smoothCurve(sortBy([[0, 0], ...points], ([level]) => level));
  });
  // the stage a player is at when they meet a condition; null when that can't be told
  function stageAt(kind, value) {
    if (kind === STAGE) return value;
    if (!progress) return null;
    if (kind === LEVEL) return stageAtLevel()(value);
    if (kind !== PROMOTION) return null;
    return value === 0 ? 0 : progress.promotionStage?.[value] ?? null;
  }

  // a count of the top class's awakenings, named as players do by the class it has become by then (the Class article's
  // looks: the awakening count from which it takes a class's name and look)
  function openAtAwakening(value) {
    const { looks, top } = articleFacts("class");
    const from = Math.max(...Object.keys(looks).map(Number).filter(awakenings => awakenings <= value));
    const classId = looks[from] ?? top, text = names.nameOf("class", classId);
    return { rank: [4, value], stage: null, text, kind: AWAKENING, value, classId, at: text };
  }
  // an unlock by its OpenType and value
  function openAt(kind, value) {
    if (kind === AWAKENING) return openAtAwakening(value);
    const [place, words] = OPEN_TYPES[kind] ?? [3, String];
    const text = words(value), stage = stageAt(kind, value);
    return { rank: stage === null ? [place, value] : [0, stage], stage, text, kind, value,
      at: kind === PROMOTION ? `the ${text} promotion` : text };
  }

  // An `opens` read as { rank, text, at, kind, value }: text names the condition ("level 245"), at is it in a sentence
  // ("opens at the Demon Metal promotion"), rank orders the articles by it: a level, stage or promotion as the stage a
  // player is at by then, the rest after them by value.
  // condition: undefined (open from the start), a Content number (ContentsOpenConditionData), or "<kind> <value>": a
  // number, or a table's column ("stage TimeAttackMissionData.StartStageNum": its smallest value); "<kind>" alone takes
  // computed, the value the article's .js works out (its opensAt)
  function opens(condition, computed) {
    if (condition === undefined) return { rank: [-1, 0], text: "from the start", at: "the start" };
    if (typeof condition === "number") {
      const row = requireTable("ContentsOpenConditionData").find(each => each.Content === condition);
      if (!row) throw new Error(`opens: ${condition} is no Content of ContentsOpenConditionData`);
      return openAt(row.OpenType, row.NeedValue);
    }
    const [, kindName, given] = /^(\w+)(?: (\S+))?$/.exec(String(condition)) ?? [];
    const kind = OPEN_KINDS[kindName];
    if (!kind) throw new Error(`opens: "${condition}" names no kind (${Object.keys(OPEN_KINDS).join(", ")})`);
    if (given === undefined) {
      if (typeof computed !== "number") throw new Error(`opens: "${condition}" needs the article's opensAt`);
      return openAt(kind, computed);
    }
    if (/^\d+$/.test(given)) return openAt(kind, +given);
    const [tableName, column] = given.split(".");
    const values = requireTable(tableName).map(row => row[column]);
    if (!column || values.some(value => typeof value !== "number")) {
      throw new Error(`opens: "${given}" is no number column of a table`);
    }
    return openAt(kind, Math.min(...values));
  }

  // an unlock as the infobox shows it: "Level 245", "Stage 60", a promotion or class with its emblem; "" for an
  // article open from the start
  function unlockHtml({ text, kind, value, classId }) {
    if (!text || kind === undefined) return "";
    const emblem = (table, id) => crop(requireTable(table), "Id", id, EMBLEM_HEIGHT, text) + escapeHtml(text);
    if (kind === AWAKENING) return emblem("SlayerClassBaseData", classId);
    if (kind === PROMOTION) return `${emblem("PlayerClassBaseData", value)} promotion`;
    return escapeHtml(text[0].toUpperCase() + text.slice(1));
  }
  return { opens, unlockHtml };
}
