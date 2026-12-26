// The Skill Stones article's values (skill-stones.md writes the words). The effects' text keys (stones) and the stones'
// pictures (stonePics) are constants of the Skills article (facts/skills.json).
const STONE_CONTENT = 204;  // ContentsOpenConditionData.Content of the Skill Stones
const QUEST_LEVEL = 1;  // SkillStoneBaseData.QuestType of a stone earned at a level (the other: a stage)
const ELEMENTS = [1, 2, 3, 4];  // the DmgType of each element

export default function (helpers) {
  const { text, gameText, escapeHtml, sortBy, groupBy, number, fill, dash, dim, columnTable, infobox, load, image,
    element, opens, articleFacts } = helpers;
  const { stones: effectKeys, stonePics } = articleFacts("skills");

  // a stone: its shape (the slot) in its element's colour, with the symbol of its effect on it
  const stonePicture = ({ SlotIndex: slot, DmgType: type, OptionType: [effect] }, size) => {
    const shape = stonePics.stone.replace("{0}", stonePics.first[slot] + type - 1);
    return `<span class="stone ${size}">${image(shape)}${image(stonePics.symbols[effect])}</span>`;
  };

  // one row per kind of stone (slot and grade), with the level or stage that gives each element's
  const kinds = groupBy(sortBy(load("SkillStoneBaseData"), "OrderNumber"), stone => `${stone.SlotIndex}|${stone.Grade}`)
    .map(([, stones]) => stones);
  const kindName = ([stone]) => {
    const name = gameText(stone.Name).replace(/\s*\(.*$/, "").trim();  // "Heat Stone ({0} - {1} Type)"
    const letter = String.fromCharCode(64 + stone.Grade);  // grade 1 is type A
    return `<b>${escapeHtml(name)}</b> ${dim(`(${letter} type)`)}`;
  };
  const effects = ([stone]) => stone.OptionType.map((type, index) =>
    fill(gameText(effectKeys[type]), ["The element's", stone.OptionValue[index], "%", ""])).join("<br>");
  const earnedAt = stone => {
    if (!stone) return dash;
    const kind = stone.QuestType === QUEST_LEVEL ? "level" : "stage";
    return `${stonePicture(stone, "md")}<br>${kind} ${number(stone.QuestNeedValue)}`;
  };
  const stoneTable = columnTable(kinds, [
    ["Stone", kindName],
    ["Effect", effects],
    ...ELEMENTS.map(type => [element(type), "r", stones => earnedAt(stones.find(stone => stone.DmgType === type))]),
  ]);

  const nameKey = "SKILLSTONE_DESC_002";
  return {
    infobox: infobox(text(nameKey), kinds.slice(0, 3).map(([stone]) => stonePicture(stone, "md")).join("")),
    name: text(nameKey),
    stage: opens(STONE_CONTENT).value,
    stoneTable,
  };
}
