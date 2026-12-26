// The Soul Weapon Engraving values (soul-weapon-engraving.md writes the words): the board on the equipped soul weapon,
// filled with Soul Gems rolled with Chaos Souls. `facts` holds the constants no table has
// (facts/soul-weapon-engraving.json).
const CHAOS_SOUL = 38;  // CurrencyTypes value of the Chaos Soul
const LEVELS_SHOWN_EVERY = 10;  // the Chaos Levels table: levels 1 to this, then every multiple of it, and the last

// the unlock ("opens: stage"): the blueprint stage of the first soul weapon with a board
export const opensAt = ({ engravedWeapons }) => engravedWeapons()[0].NeedStage;

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, sum, largest, indexes, sortBy, number, percent, fill, noWrap, dash, table,
    columnTable, infobox, load, currency, currencyIcon, picture, image, grade, engravedWeapons } = helpers;
  const weapons = engravedWeapons(), [firstWeapon] = weapons;
  const chaos = currency(CHAOS_SOUL);
  const chaosName = escapeHtml(chaos.name);
  const chaosAmount = amount => noWrap(picture(chaos.icon) + number(amount));

  // a soul weapon as the Soul Weapon article shows it: its name and picture are its weapon skin's
  const whoOf = weapon => {
    const name = gameText(load("SkinWeaponData").byId(weapon.WeaponSkinIndex).Name);
    const look = picture(`skin/Equipment/sword_${weapon.WeaponSkinIndex}.png`, "ic", name);
    return noWrap(`${look}<b>${escapeHtml(name)}</b>`);
  };

  // the boards: drawn small, one dot per cell, lit where there is a square; the gems that fill one; its bonus when full
  const boardCell = ({ board }) => {
    const cells = String(board.Form).split(",").map(Number);
    const dots = cells.map(cell => `<i${cell ? ' class="on"' : ""}></i>`).join("");
    const gems = cells.filter(cell => cell === 1).length / facts.cellsPerGem;
    return noWrap(`<span class="dots" style="grid-template-columns:repeat(${board.ColumnCount},5px)">${dots}</span>`
      + number(gems));
  };
  const fullBoardText = gameText("SOUL_WEAPON_IMPRINT_ALL_EQUIP_VALUE").replace(/^[^:]*:\s*/, "");
  const boardTable = columnTable(weapons, [
    ["No.", "r", weapon => number(weapon.Id)],
    ["Soul weapon", whoOf],
    ["Board and gems", boardCell],
    ["Full board", ({ board }) => noWrap(fill(fullBoardText, [board.StrFactor, board.HpFactor]))],
    [`${chaosName} a day`, "r", ({ board }) => chaosAmount(board.ChaosSoulAmount)],
  ]);

  // the gems: each shape's additional option by grade, then the main option's factor by grade
  const [{ AttackFactor: mainFactors }] = load("SoulWeaponSoulGemConfigData");
  const grades = indexes(mainFactors.length);
  const gradeHeads = grades.map(gradeIndex => [grade(gradeIndex), "r"]);
  const gemPath = (gradeIndex, shape) =>
    `popup/Prefabs/Popup/PopupSoulWeaponImprint/SoulGem_${gradeIndex}_${shape}.png`;
  const optionNames = gameText("SOUL_WEAPON_GEM_SUB_OPTION_VALUE").split("\n")
    .map(line => line.split(":")[0].trim());
  const shapes = sortBy(load("SoulWeaponSoulGemInfoData"), "Id");
  const shapeRow = shape => {
    const optionName = optionNames[shape.StatType];
    const unit = optionName.includes("%") ? " %" : "";
    return [escapeHtml(optionName.replace(/\s*\(%\)/, "")), ...grades.map(gradeIndex =>
      noWrap(`${image(gemPath(gradeIndex, shape.Id), { cls: "gem" })}+${number(shape.Factor[gradeIndex])}${unit}`))];
  };
  const mainRow = ["Main option ×", ...mainFactors.map(factor => [`×${number(factor)}`, "r hi"])];
  const gemTable = table(["Additional option", ...gradeHeads], [...shapes.map(shapeRow), mainRow]);

  // the Chaos Levels
  const levels = sortBy(load("SoulWeaponSoulGemLevelData"), "Level");
  const topLevel = levels.at(-1).Level;
  const shownLevels = levels.filter(({ Level }) =>
    Level <= LEVELS_SHOWN_EVERY || Level % LEVELS_SHOWN_EVERY === 0 || Level === topLevel);
  const spentToReach = level => sum(levels.filter(row => row.Level < level).map(row => row.LevelUpCost));
  const levelTable = columnTable(shownLevels, [
    ["Level", "r", row => number(row.Level)],
    [`${chaosName} spent to reach`, "r", row => number(spentToReach(row.Level))],
    ["Cost per gem", "r", row => chaosAmount(row.Cost)],
    ["Main option", "r", row => [`+${number(row.AttackFactor)} %`, "r hi"]],
    ...grades.map(gradeIndex =>
      [grade(gradeIndex), "r", row => row.Prob[gradeIndex] ? percent(row.Prob[gradeIndex], 3) : dash]),
  ]);

  const title = text("SOUL_WEAPON_IMPRINT");
  return {
    infobox: infobox(title, picture(gemPath(grades.at(-1), 1), "lg", gameText("SOUL_WEAPON_IMPRINT"))),
    name: title,
    firstWeapon: whoOf(firstWeapon),
    firstNumber: firstWeapon.Id,
    chaosBold: noWrap(`${currencyIcon(chaos)} <b>${chaosName}</b>`),

    cellsPerGem: facts.cellsPerGem,
    chaosName,
    killMax: largest(load("SoulWeaponImprintData").map(row => row.MaxKillCount)),
    boardTable,

    gemSlots: facts.gemSlots,
    shapeCount: shapes.length,
    gemTable,

    topLevel,
    shownEvery: LEVELS_SHOWN_EVERY,
    levelTable,
  };
}
