// The tables as the articles read them, and the articles' own constants.
import { once } from "./lists.mjs";

// a table's row by its Id
function rowFinder(name, rows) {
  const byId = once(() => new Map(rows.map(row => [row.Id, row])));
  return id => {
    if (!byId().has(id)) throw new Error(`${name} has no row ${id}`);
    return byId().get(id);
  };
}

// readData(path, version): a JSON file of the newest version's folder in import/, or of another's (null: there is none)
export function createTables(readData) {
  const tables = new Map(), facts = new Map();

  // A table as rows of { column: value }, its pictures as .art, a row by its Id as .byId(id). version: an older one's
  function requireTable(name, version) {
    const key = `${version ?? ""}/${name}`;
    if (!tables.has(key)) {
      const file = readData(`data/${name}.json`, version);
      if (!file) throw new Error(`the ${name} table${version ? ` of ${version}` : ""} is missing from the data`);
      const rows = file.rows.map(row => Object.fromEntries(file.cols.map((column, index) => [column, row[index]])));
      tables.set(key, Object.assign(rows, { art: file.art ?? null, byId: rowFinder(name, rows) }));
    }
    return tables.get(key);
  }

  // an article's constants (facts/<key>.json)
  function articleFacts(key) {
    if (!facts.has(key)) {
      const file = readData(`facts/${key}.json`);
      if (!file) throw new Error(`facts/${key}.json is missing from the data`);
      facts.set(key, file);
    }
    return facts.get(key);
  }
  return { requireTable, articleFacts };
}
