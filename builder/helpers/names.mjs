// The names every article links, each with its picture: weapons, accessories, classes, spirits, familiars, relics,
// companions and their passives, beasts and their kinds Draco and Rune Golem, and promotions. A name in an article's
// words or tables is found by the builder (links.mjs linkNames); one that could also mean something else (Gold, Silver,
// Guardian, the familiar A, Black Boar) is marked by the article itself, with the helpers classLink, spiritLink,
// familiarLink, beastLink and promotionLink (link(kind, id) here); Wolf, Boar and Bat, which are monsters too, are left
// alone (skip). Either way it
// is a link that says which thing it is (data-is="weapon-23"), and links.mjs namePictures then draws its picture and
// its prefix and links it to the thing's row in its article, which links.mjs nameRows finds.
import { escapeHtml } from "./html.mjs";
import { artPath, crop, cropPicture, picture } from "./pictures.mjs";
import { padded, groupBy, unique, once } from "./lists.mjs";
import { still } from "../assets/previews/shared.mjs";

const PICTURE_HEIGHT = 22;         // px, as a currency's icon
const CANVAS = [128, 128];         // the size of a spirit's and a familiar's picture
const SPIRIT_BOX = [5, 5, 122, 121];  // the part of it the spirits fill, [left, top, right, bottom]
// by DemonBaseData.DemonTypes: the folder of the kind's pictures, and the drawn part of each (by TypeIndex, from 1)
const FAMILIAR_PICTURES = {
  1: ["AttackRange", [38, 22, 97, 102], [32, 25, 110, 108], [29, 22, 119, 104], [33, 30, 103, 106]],
  2: ["Attribute", [29, 38, 98, 98], [34, 28, 95, 128], [32, 42, 98, 94], [34, 32, 94, 96]],
  3: ["AttackStyle", [31, 43, 91, 87], [31, 45, 95, 88], [31, 39, 93, 96], [28, 42, 100, 92]],
};
// EquipmentBaseData's and AccessoryBaseData's Grade → its letter: players write Mythic Grade 1 as M1. SubGrade counts
// the other way: 0 is Grade 4, 3 is Grade 1
const GRADE_LETTERS = { 4: "L", 5: "M" };
const TOP_GRADE_NUMBER = 4;
// the promotions whose name is also a word, a material or another mode's thing (PlayerClassBaseData Id): Stone, Bronze,
// Iron, Silver, Gold, Ether. Found only before the word "promotion"
const COMMON_PROMOTIONS = new Set([0, 1, 2, 3, 4, 9]);
// the companions' passive whose name is also a plain word: Casting (FriendPassiveData Id)
const COMMON_PASSIVES = new Set(["2_6"]);
// by BeastBeastData.BeastSubType: the drawn part of its first beast's picture. Wolf, Boar and Bat are monsters too
const BEAST_BOXES = { 101: [27, 52, 99, 86], 102: [33, 44, 92, 88], 201: [38, 49, 87, 81], 301: [29, 35, 101, 90],
  401: [11, 19, 112, 104] };
const COMMON_BEAST_KINDS = new Set([101, 102, 201]);
// the companions' own articles, by FriendIndex
const COMPANION_ARTICLES = ["ellie", "zeke", "miho", "luna"];
// the promotions' own articles, by PlayerClassBaseData Id: Stone, where you start, has none
const PROMOTION_ARTICLES = [null, "bronze", "iron", "silver", "gold", "mithril", "orichalcum", "arcanite", "adamant",
  "ether", "black-mythril", "demon-metal", "dragonos", "ragnablood", "warfrost", "dark-nox", "blue-abyss", "infinaut",
  "cyclos", "ancient-canine", "gigarock", "eisenhart", "diadust", "eldenwood", "blitz-gold", "aurorite",
  "crimson-knight"];
export const promotionArticle = id => PROMOTION_ARTICLES[id] ? `${PROMOTION_ARTICLES[id]}-promotion` : "promotions";
const BEFORE_PROMOTION = /^\s+promotion\b/;

export function createNames({ gameText, hasText, requireTable, articleFacts }) {
  const gradePrefix = row => GRADE_LETTERS[row.Grade]
    ? `${GRADE_LETTERS[row.Grade]}${TOP_GRADE_NUMBER - row.SubGrade}: ` : "";
  const cropped = tableName => row => crop(requireTable(tableName), "Id", row.Id, PICTURE_HEIGHT);
  const relicPicture = row =>
    picture(artPath(requireTable("ArtifactBaseData"), "Id", row.Id), "ic", gameText(row.Name));
  // C1 to C20; what the top class becomes as it awakens (Tera, Seed, Nova) has no number, and the rows after it are
  // not in the game
  const classFacts = once(() => articleFacts("class"));
  const isInGame = row => row.Id <= Math.max(classFacts().top, ...Object.values(classFacts().looks));

  // a still of the spirit's animation, which the table's art names
  const spiritPicture = row =>
    cropPicture(still(artPath(requireTable("SpiritBaseData"), "Id", row.Id)), CANVAS, SPIRIT_BOX, PICTURE_HEIGHT);
  function familiarPicture(row) {
    const [folder, ...boxes] = FAMILIAR_PICTURES[row.DemonTypes];
    const name = `Demon_${folder}_Display_${padded(row.TypeIndex, 2)}`;
    return cropPicture(`contents/Demon/${folder}/Display/${name}/${name}_0.png`, CANVAS, boxes[row.TypeIndex - 1],
      PICTURE_HEIGHT);
  }
  const passivePicture = row => picture(articleFacts("companions").passive.icon.replace("{f}", row.FriendIndex + 1)
    .replace("{s}", row.SlotIndex + 1), "ic", gameText(row.PassiveName));
  // a beast's picture is its kind's sheet, cell BeastSubIndex
  function beastPicture({ BeastSubType: kind, BeastSubIndex: cell }) {
    const sheet = `Beast_${kind}_Display`;
    return cropPicture(`contents/Beast/Display/${sheet}/${sheet}_${cell}.png`, CANVAS, BEAST_BOXES[kind],
      PICTURE_HEIGHT);
  }
  // a kind of beast, by its BeastSubType, is shown by its first beast (its Id: First)
  const beastKinds = () => requireTable("BeastBeastData").filter(row => row.BeastSubIndex === 0)
    .map(row => ({ ...row, Id: row.BeastSubType, First: row.Id }));
  // a companion's row is its first class's, whose look's name ends as the companion's text key does
  const companions = () => requireTable("FriendClassData").filter(row => row.Grade === 1)
    .map(row => ({ ...row, Id: row.FriendIndex }));
  const companionArticle = row => COMPANION_ARTICLES[row.FriendIndex];

  // Each kind: the article its names link to (key, or articleOf(row) where its rows are in several), its table (or its
  // rows), a row's text key and its picture (never animated); and where it has them, its prefix, the rows whose names
  // are left alone (skip), the mark of another thing whose row its names link to (rowMark), and whether an article is
  // all about one of them, so that no row of it is marked (isArticle)
  const kinds = {
    weapon: { key: "weapons", table: "EquipmentBaseData",
      textKey: row => requireTable("SkinWeaponData").byId(row.Id).Name,
      prefix: gradePrefix, picture: cropped("EquipmentBaseData") },
    accessory: { key: "accessories", table: "AccessoryBaseData", textKey: row => row.Name,
      prefix: gradePrefix, picture: cropped("AccessoryBaseData") },
    class: { key: "class", textKey: row => `SKIN_COSTUME_${padded(row.Id, 4)}`,
      rows: () => requireTable("SlayerClassBaseData").filter(isInGame),
      prefix: row => row.Id <= classFacts().top ? `C${row.Id + 1}: ` : "", picture: cropped("SlayerClassBaseData") },
    spirit: { key: "spirits", table: "SpiritBaseData", textKey: row => row.Name, picture: spiritPicture },
    familiar: { key: "familiars", table: "DemonBaseData", textKey: row => `DEMON_NAME_${row.Id}`,
      picture: familiarPicture },
    relic: { key: "relics", table: "ArtifactBaseData", textKey: row => row.Name,
      picture: relicPicture },
    companion: { articleOf: companionArticle, rows: companions,
      textKey: row => `FRIEND_NAME_${row.SkinName.split("_")[1]}`,
      picture: row => crop(requireTable("FriendClassData"), "SkinName", JSON.stringify(row.SkinName), PICTURE_HEIGHT) },
    passive: { articleOf: companionArticle, table: "FriendPassiveData", textKey: row => row.PassiveName,
      skip: COMMON_PASSIVES, picture: passivePicture },
    beast: { key: "beast", table: "BeastBeastData", textKey: row => `BEAST_NAME_${row.Id}`, picture: beastPicture },
    beastKind: { key: "beast", rows: beastKinds, textKey: row => `BEAST_SUBTYPE_${row.Id}`,
      rowMark: row => `beast-${row.First}`, skip: COMMON_BEAST_KINDS, picture: beastPicture },
    promotion: { isArticle: true, articleOf: row => promotionArticle(row.Id), table: "PlayerClassBaseData",
      textKey: row => `PLAYER_CLASS_TITLE_${padded(row.Id, 3)}`, picture: cropped("PlayerClassBaseData") },
  };
  for (const kind of Object.values(kinds)) {
    kind.rows = once(kind.rows ?? (() => requireTable(kind.table)));
    kind.articleOf ??= () => kind.key;
    kind.nameOf = row => gameText(kind.textKey(row));
    kind.namedRows = once(() => kind.rows().filter(row => !kind.skip?.has(row.Id) && hasText(kind.textKey(row))));
  }
  const rowOf = (kind, id) => {
    const row = kinds[kind].rows().find(candidate => String(candidate.Id) === String(id));
    if (!row) throw new Error(`no ${kind} ${id} to name`);
    return row;
  };
  const nameOf = (kind, id) => kinds[kind].nameOf(rowOf(kind, id));
  const articleOf = (kind, id) => kinds[kind].articleOf(rowOf(kind, id));
  const link = (kind, id) =>
    `<a class="named" data-is="${kind}-${id}" href="/${articleOf(kind, id)}">${escapeHtml(nameOf(kind, id))}</a>`;

  // the names the builder finds by itself: { name, kind, id, key, before }, before what must follow it (else null).
  // uses(name): how many of the game's texts are exactly this name; one another thing has too is left to the articles
  function findable(uses) {
    const found = new Map();
    for (const [kind, { namedRows, textKey, nameOf: rowName }] of Object.entries(kinds)) {
      for (const [name, sameName] of groupBy(namedRows(), rowName)) {
        const { Id: id } = sameName[0], isCommon = kind === "promotion" && COMMON_PROMOTIONS.has(id);
        const ownTexts = unique(sameName.map(textKey)).length;  // the five Melons share one
        if (found.has(name) || name.length < 2 || (!isCommon && uses(name) > ownTexts)) continue;
        found.set(name, { name, kind, id, key: articleOf(kind, id), before: isCommon ? BEFORE_PROMOTION : null });
      }
    }
    return [...found.values()];
  }

  // the things whose rows are in an article: { name, mark }
  const rowsIn = key => Object.entries(kinds).filter(([, of]) => !of.rowMark && !of.isArticle).flatMap(([kind, of]) =>
    of.rows().filter(row => of.articleOf(row) === key && hasText(of.textKey(row)))
      .map(row => ({ name: of.nameOf(row), mark: `${kind}-${row.Id}` })));

  const pictureOf = (kind, id) => kinds[kind].picture(rowOf(kind, id));
  // a marked name's parts, by its data-is; rowMark: the mark of the row it links to
  function named(mark) {
    const [kind, id] = mark.split("-"), { prefix, rowMark } = kinds[kind], row = rowOf(kind, id);
    return { key: articleOf(kind, id), prefix: prefix?.(row) ?? "", picture: pictureOf(kind, id),
      rowMark: rowMark?.(row) ?? mark };
  }
  return { link, nameOf, findable, named, rowsIn, picture: pictureOf };
}
