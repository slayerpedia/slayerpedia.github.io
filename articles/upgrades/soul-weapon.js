// The Soul Weapon's values (soul-weapon.md writes the words). `facts` holds the constants no table has
// (facts/soul-weapon.json). A soul weapon's name and picture are its weapon skin's; the last rows may have no skin yet
// (unreleased). The stages are split over three tables.
const GREEN_SOUL = 13, BLUE_SOUL = 14, RED_SOUL = 15, WHITE_SOUL = 16;  // CurrencyTypes
const STAGE_TABLES = ["StageInfoBaseData", "StageInfoBase1000Data", "StageInfoBase2000Data"];

export default function (helpers, facts) {
  const { text, gameText, hasText, escapeHtml, padded, largest, extent, sortBy, number, percent, range, fill, noWrap,
    dim, dash, fold, columnTable, infobox, picture, load, currency, currencyIcon, grade, subGrade,
    engravedWeapons } = helpers;
  const skins = load("SkinWeaponData"), equipment = load("EquipmentBaseData"), drops = load("StageSoulInfoBaseData");
  const stages = STAGE_TABLES.flatMap(load);
  const soulWeapons = sortBy(load("SoulWeaponBaseData"), "Id");  // the order they unlock in
  const [first, second] = soulWeapons, [firstEngraved] = engravedWeapons();
  const white = currency(WHITE_SOUL);

  // a soul weapon: its name, its picture, both in a line of text
  const skinOf = id => skins.find(row => row.Id === id);
  const skinPicture = (id, cls, name) => picture(`skin/Equipment/sword_${padded(id, 2)}.png`, cls, name);
  const hasLook = weapon => skinOf(weapon.WeaponSkinIndex) !== undefined;
  const nameOf = weapon => hasLook(weapon) ? gameText(skinOf(weapon.WeaponSkinIndex).Name) : `No. ${weapon.Id}`;
  const pictureOf = (weapon, cls) =>
    hasLook(weapon) ? skinPicture(weapon.WeaponSkinIndex, cls, nameOf(weapon)) : "";
  const whoOf = (weapon, cls = "ic") => noWrap(`${pictureOf(weapon, cls)}<b>${escapeHtml(nameOf(weapon))}</b>`);

  // the area a blueprint comes from: it comes when the best stage reaches NeedStage, so the area of the stage before
  // it has just been cleared (undefined: no such stage yet)
  const blueprintArea = weapon => stages.find(stage => stage.Id === weapon.NeedStage - 1)?.MainNumber;
  const areaName = area => {
    const key = `STAGE_NAME_TITLE_${padded(area, 3)}`;
    return hasText(key) ? text(key) : `Area ${area}`;
  };

  // an area's own soul: its amount and its chance per enemy (the game makes an amount that is not positive 1)
  const [spreadLow, spreadHigh] = facts.drop.spread;
  const dropCell = drop => {
    if (!drop?.SoulType) return dash;
    const amountTimes = factor => Math.max(1, Math.floor(factor * drop.SoulAmount));
    const amounts = `${range(amountTimes(spreadLow), amountTimes(spreadHigh))} a drop`;
    const chance = dim(`(${percent(drop.SoulProb)})`);
    return noWrap(picture(currency(drop.SoulType).icon, "ic", amounts)
      + `${number(Math.max(1, drop.SoulAmount))} ${chance}`);
  };

  // what a craft takes: souls and a normal weapon, with its grade as the Weapons article shows it
  const craftCell = weapon => {
    const { SoulType, SoulAmount, WeaponIndex, WeaponAmount } = weapon;
    const skin = skinOf(WeaponIndex), row = equipment.find(each => each.Id === WeaponIndex);
    const name = skin ? gameText(skin.Name) : `#${WeaponIndex}`;
    const tier = row ? [grade(row.Grade), subGrade(row.SubGrade)].filter(Boolean).join(" ") : "";
    const look = skinPicture(WeaponIndex, "ic", name);
    const count = WeaponAmount > 1 ? `${number(WeaponAmount)} × ` : "";
    return noWrap(`${currencyIcon(currency(SoulType))}${number(SoulAmount)} + `)
      + noWrap(`${count}${look}${escapeHtml(name)} ${dim("(" + tier + ")")}`);
  };

  // every soul weapon, and apart the ones without a look yet
  const weaponTable = weapons => columnTable(weapons, [
    ["No.", "r", weapon => number(weapon.Id)],
    ["Soul weapon", weapon => whoOf(weapon, "sm")],
    ["Stage", "r", weapon => number(weapon.NeedStage)],
    ["Area cleared", weapon => {
      const area = blueprintArea(weapon);
      return area === undefined ? dash : noWrap(areaName(area));
    }],
    ["Souls there", weapon => dropCell(drops.find(drop => drop.StageMainNumber === blueprintArea(weapon)))],
    ["Craft", craftCell],
    ["ATK", "r", weapon => [noWrap(`+${number(weapon.Value)}`), "r hi"]],
    ["Dismantle", "r", weapon => noWrap(currencyIcon(white) + number(weapon.DisassemblyReward))],
  ]);
  const unreleased = soulWeapons.filter(weapon => !hasLook(weapon));
  const released = soulWeapons.filter(hasLook);

  // the areas past the last blueprint: their souls
  const lastArea = largest(soulWeapons.map(blueprintArea));
  const laterDrops = sortBy(drops, "StageMainNumber")
    .filter(drop => drop.SoulType && drop.StageMainNumber > lastArea);
  const areaStages = area => {
    const ids = stages.filter(stage => stage.MainNumber === area).map(stage => stage.Id);
    return ids.length ? `stages ${extent(ids).map(id => number(id)).join("–")}` : "";
  };
  const laterTable = columnTable(laterDrops, [
    ["Area", drop => areaName(drop.StageMainNumber)],
    ["Stages", drop => areaStages(drop.StageMainNumber)],
    ["Souls per enemy", dropCell],
  ]);
  const broken = laterDrops.find(drop => drop.SoulAmount <= 0);
  const brokenNote = broken ? `<p>From ${areaName(broken.StageMainNumber)} on, the amount is too big `
    + "for the game to store, and it drops 1 soul instead.</p>" : "";

  const title = text("SOULWEAPON_TITLE");
  return {
    infobox: infobox(title, pictureOf(released.at(-1) ?? first, "lg")),
    name: title,
    every: second.NeedStage - first.NeedStage,
    firstEngraved: whoOf(firstEngraved),

    firstName: escapeHtml(nameOf(first)),
    firstValue: fill(gameText("SOULWEAPON_VALUE"), [first.Value]),
    shrineName: text("WISH_CONTENT_TITLE"),

    firstStage: first.NeedStage,
    secondStage: second.NeedStage,
    lastStage: soulWeapons.at(-1).NeedStage,
    blueprintText: text("SOULWEAPON_STAGE_CLEAR_TITLE").replace("{0}", areaName(blueprintArea(first))),

    local: facts.drop.local,
    of: facts.drop.of,
    spread: Math.round((spreadHigh - 1) * 100),
    green: currency(GREEN_SOUL),
    blue: currency(BLUE_SOUL),
    red: currency(RED_SOUL),
    white,
    whiteName: escapeHtml(white.name),

    soulWeaponTable: weaponTable(released),
    unreleasedWeapons: unreleased.length ? fold("Unreleased Soul Weapons", weaponTable(unreleased)) : "",
    unreleasedSouls: laterDrops.length ? fold("Unreleased Souls", laterTable + brokenNote) : "",

    firstEngravedNumber: firstEngraved.Id,
  };
}
