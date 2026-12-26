// Dragon Valley Season 5's values (dragon-valley-season-5.md writes the words): the special dishes' recipes, what each
// ingredient brings to the pot, what each chef trades, the runes, and what every season has
// (builder/groups/valley.mjs).
const SEASON = 5;
// the special dishes' courses: [DragonValleyCourseType, the text keys of its name and effect, its icon]
const COURSES = [
  [1, "DRAGON_VALLEY_APPETIZER", "DRAGON_VALLEY_SPECIAL_COOK_BUFF_APPITIZER", "DragonValley_icon_Appetizer"],
  [2, "DRAGON_VALLEY_MAIN_DISH", "DRAGON_VALLEY_SPECIAL_COOK_BUFF_MAIN_DISH", "DragonValley_icon_MainDish"],
  [3, "DRAGON_VALLEY_DESSERT", "DRAGON_VALLEY_SPECIAL_COOK_BUFF_DESSERT", "DragonValley_icon_Dessert"],
];
// DragonValleyChefType → the text key of the chef's name
const CHEFS = { 1: "DIALOGUE_ARWEN", 2: "DIALOGUE_JEAN", 3: "DIALOGUE_ROSA", 4: "DIALOGUE_CEDRIC" };
// DragonValleySpecialCookMaterialBuffType → the end of the text key DRAGON_VALLEY_SPECIAL_COOK_SUB_VALUE_
const INGREDIENT_EFFECTS = { 1: "ATK", 2: "HP", 3: "HEAL", 4: "ACC", 5: "MISS", 6: "FIRE", 7: "WATER", 8: "WIND",
  9: "EARTH", 10: "ASD", 11: "ALL" };

export default function (helpers) {
  const { text, unique, sortBy, groupBy, gameText, escapeHtml, number, noWrap, dim, fold, columnTable, infobox, picture,
    gallery, grade, articleFacts } = helpers;
  const valley = helpers.valley();
  const season = valley.season(SEASON);
  const valleyFacts = articleFacts("dragon-valley");

  // the recipes, a fold per course
  const recipe = types => groupBy(types, type => type).map(([type, same]) => {
    const times = same.length > 1 ? dim(`×${same.length}`) : "";
    return noWrap(`${valley.icon(type)}${times}`);
  }).join(" ");
  const dishName = dish => gameText(`DRAGON_VALLEY_SPECIAL_COOK_${dish.DragonValleySpecialCookType}`);
  const dishPicture = dish =>
    picture(valleyFacts.specialSprite.replace("{n}", dish.DragonValleySpecialCookType - 1), "md", dishName(dish));
  const dishWords = dish => {
    const hidden = dish.Hidden ? ` ${dim(`(${text("DRAGON_VALLEY_COOK_TAG_HIDDEN")})`)}` : "";
    const description = valley.text(`DRAGON_VALLEY_SPECIAL_COOK_DESC_${dish.DragonValleySpecialCookType}`);
    return `<b>${escapeHtml(dishName(dish))}</b>${hidden}<br>${dim(description)}`;
  };
  const recipeTable = dishes => columnTable(dishes, [
    ["", dishPicture],
    ["Dish", dishWords],
    ["Grade", dish => grade(dish.GradeType)],
    ["Recipe", dish => recipe(dish.MaterialCurrencyTypes)],
    ["Hero's Emblems", "r", dish => number(dish.Score)],
    ["Effect: Ordinary / Perfect", "r", dish => `${number(dish.BuffValue)} % / ${number(dish.PerfectBuffValue)} %`],
  ]);
  const specialDishes = sortBy(sortBy(season.table("SpecialCookData"), "Id"), "GradeType");
  const recipeFolds = COURSES.map(([course, nameKey, effectKey, icon], index) => {
    const dishes = specialDishes.filter(dish => dish.DragonValleyCourseType === course);
    const courseIcon = picture(`datapack/_sharedassets1.assets/${icon}.png`, "ic", gameText(nameKey));
    const note = dim(`(${number(dishes.length)} dishes): ${valley.filled(effectKey, ["…"])}`);
    return fold(`${courseIcon} <b>${text(nameKey)}</b> ${note}`, recipeTable(dishes), index === 0);
  });

  // the chefs: what each gives, and what they take for it
  const chefCard = ([chef, rows]) => {
    const portrait = `popup/Prefabs/Popup/PopupDragonValley/PopupDragonValley/SpecialCook_Npc_0_${chef - 1}.png`;
    const gives = unique(rows.map(row => row.CurrencyType)).map(type => valley.priced(type, rows[0].RewardAmount));
    const prices = new Map(rows.map(row => [row.MaterialCurrencyTypes[0], row.MaterialCounts[0]]));
    const takes = [...prices].map(([type, count]) => noWrap(`${number(count)} ${valley.icon(type)}`)).join(", ");
    const terms = dim(`for ${takes}; ${number(rows[0].ExchangeCount)} times each`);
    return [picture(portrait, "", gameText(CHEFS[chef])), `<b>${text(CHEFS[chef])}</b>`, ...gives, terms].join("<br>");
  };
  const chefs = groupBy(sortBy(season.table("TradeData"), "DragonValleyChefType"), "DragonValleyChefType");

  // the ingredients
  const extraEffect = ({ DragonValleySpecialCookMaterialBuffType: type, BuffValue: value }) =>
    valley.filled(`DRAGON_VALLEY_SPECIAL_COOK_SUB_VALUE_${INGREDIENT_EFFECTS[type]}`, [value]);
  const ingredients = sortBy(sortBy(season.table("CookMaterialData"), "CurrencyType"), "Grade");
  const ingredientTable = columnTable(ingredients, [
    ["Ingredient", row => valley.priced(row.CurrencyType)],
    ["Rarity", row => grade(row.Grade)],
    ["Per add", "r", row => number(row.AmountPerClick)],
    ["Extra effect", extraEffect],
    ["Emblems if failed", "r", row => number(row.FailedCookScore)],
  ]);

  return {
    infobox: infobox(valley.title(SEASON), season.look),
    ...season.shared(),
    title: valley.title(SEASON),
    specialTitle: valley.text("DRAGON_VALLEY_SPECIAL_COOK_TITLE"),
    addsLow: valleyFacts.specialAdds[0],
    addsHigh: valleyFacts.specialAdds[1],
    ordinaryTag: valley.text("DRAGON_VALLEY_COOK_TAG_NORMAL"),
    perfectTag: valley.text("DRAGON_VALLEY_COOK_TAG_PERFECT"),
    recipeFolds: recipeFolds.join("\n"),
    chefs: gallery(chefs.map(chefCard), 150),
    ingredientTable,

    ...season.runes(),
    specialBoxes: season.specialBoxes(),
  };
}
