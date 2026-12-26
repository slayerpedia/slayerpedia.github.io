// Plain work on numbers, lists and rows, with nothing of the game's in it. The list at the top of helpers.mjs says what
// each does: the articles get them all.
export const padded = (value, digits) => String(value).padStart(digits, "0");

// anything that is not a number counts as 0 in sum, and is left out of largest
export const sum = values => values.reduce((total, value) => total + (+value || 0), 0);
export const largest = values => Math.max(0, ...values.filter(value => typeof value === "number"));
export const extent = values => [Math.min(...values), Math.max(...values)];

export const indexes = count => [...Array(count).keys()];
export const unique = values => [...new Set(values)];
export const chunks = (rows, size) => indexes(Math.ceil(rows.length / size))
  .map(index => rows.slice(index * size, (index + 1) * size));
// how many feathers one run can spend, by how many you hold: [[held, [counts]], …], the first from 0
export const spendChoices = ([[, first], ...later]) => `${wordList(first)} at once (`
  + later.map(([held, counts]) => `with ${held} or more: ${wordList(counts)}`).join("; ") + ")";

export const wordList = (items, word = "or") =>
  items.length > 1 ? `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}` : items.join("");

// key, a sort's or group's: a column's name, or a function of the row
const keyOf = key => typeof key === "function" ? key : row => row[key];
export function sortBy(rows, key) {
  const valueOf = keyOf(key);
  return [...rows].sort((one, other) => valueOf(one) - valueOf(other));
}
export function groupBy(rows, key) {
  const valueOf = keyOf(key), groups = new Map();
  for (const row of rows) {
    const value = valueOf(row);
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(row);
  }
  return [...groups];
}
// neighbours with the same value together
export function runs(rows, key) {
  const valueOf = keyOf(key), found = [];
  for (const row of rows) {
    const run = found.at(-1);
    if (run && valueOf(run[0]) === valueOf(row)) run.push(row);
    else found.push([row]);
  }
  return found;
}

export function orBetter(chances) {
  let remaining = 100;
  return chances.map(chance => {
    const chanceOrBetter = remaining;
    remaining -= chance;
    return chanceOrBetter;
  });
}

// what make() gives, made when first asked for and kept
export function once(make) {
  let made;
  return () => made ??= make();
}
