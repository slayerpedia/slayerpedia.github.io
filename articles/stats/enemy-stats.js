// The Enemy Stats values (enemy-stats.md writes the words): each mode's enemies, and the formulas that scale them.
// `facts` holds how each mode's spawner scales a row, and each mode's tables and the columns it reads
// (facts/enemy-stats.json). The wheel's ×0.7 is the Elemental Damage article's.
const ELLIE_PASSIVE = "0_2";  // FriendPassiveData Id of Song of Elf, Ellie's passive

export default function (helpers, facts) {
  const { text, unique, escapeHtml, spread, duration, columnTable, load, element, dim, dash, articleFacts,
    formula } = helpers;
  const monsters = load("MonsterInfoBaseData");
  const accuracy = text("STAT_NAME_005"), dodge = text("STAT_NAME_006");
  const elf = load("FriendPassiveData").byId(ELLIE_PASSIVE);
  const elfName = text(elf.PassiveName);

  const enemyFormula = formula([
    "enemy HP  = the scenario's HP  × the monster's HP factor  × the boss factor (bosses)",
    `            × (100 − ${elfName}) %`,
    "enemy ATK = the scenario's ATK × the monster's ATK factor × the boss factor (bosses)",
    `wait, ${accuracy}, ${dodge}, element = the scenario's own`,
  ]);

  // the spread of a column's numbers ("–" for none, or for a mode that has no such column)
  const numbersOf = (rows, column) => rows.map(row => row[column]).filter(value => typeof value === "number");
  const columnSpread = (rows, column, format) => {
    const values = numbersOf(rows, column);
    return values.length ? spread(values, format) : dash;
  };
  // how the spawner scales the column, under its values
  const noted = (html, note) => note ? `${html}<br>${dim(escapeHtml(note))}` : html;
  const elementsOf = rows =>
    unique(numbersOf(rows, "DmgType")).sort().map(type => element(type)).filter(Boolean).join(" ") || "none";

  const modes = facts.modes.map(mode => ({ ...mode, rows: mode.tables.flatMap(load) }))
    .filter(mode => mode.rows.length);
  const scenarioTable = columnTable(modes, [
    ["Where", mode => escapeHtml(mode.what)],
    ["HP", "r", mode => noted(mode.hp ? columnSpread(mode.rows, mode.hp) : mode.hpIs ?? dash, mode.hpNote)],
    ["ATK", "r", mode => noted(mode.atk ? columnSpread(mode.rows, mode.atk) : mode.atkIs ?? dash, mode.atkNote)],
    ["Wait", "r", mode => columnSpread(mode.rows, mode.wait, value => duration(value))],
    [accuracy, "r", mode => columnSpread(mode.rows, mode.acc)],
    [dodge, "r", mode => columnSpread(mode.rows, mode.dodge)],
    ["Element", mode => mode.element ?? elementsOf(mode.rows)],
  ]);

  return {
    accuracy,
    dodge,
    formula: enemyFormula,
    hpFactors: columnSpread(monsters, "Hp"),
    atkFactors: columnSpread(monsters, "Atk"),
    bossAtk: facts.bossAtk,
    bossHp: facts.bossHp,
    elfName,
    elfStep: elf.Value,
    elfMax: elf.Value * elf.MaxLevel,
    scenarioTable,
    weak: articleFacts("elemental-damage").weak,
  };
}
