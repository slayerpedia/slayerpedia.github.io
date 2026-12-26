// The Class values (class.md writes the words): the Slayer's collectible classes, not the promotions. `facts` holds the
// constants no table has (facts/class.json). A class's name is its costume's, and its levels grow on the weapons' curve
// (EquipmentInfoBaseData).
const DIAMOND = 1, CUBE = 6, SHARD = 34, TICKET = 151;  // CurrencyTypes (Enhance Cube, Light Shard, summon ticket)
const AWAKENING_OPEN_TYPE = 9;  // ContentsOpenConditionData OpenType of "a count of the top class's awakenings"
const GROWTH_LEVELS = [0, 1, 10, 50, 100, 200, 300, 500, 700, 1000, 1100, 1300, 1500, 1700];  // levels the curve shows

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, padded, sortBy, sum, largest, number, percent, noWrap, dim, dash, table,
    columnTable, infobox, load, currency, currencyAmount, currencyIcon, grade, picture, artPath, crop, official, posted,
    classLink, articleFacts } = helpers;
  const classRows = load("SlayerClassBaseData"), awakenings = sortBy(load("AwakeningSlayerClassBaseData"), "Id");
  const curve = sortBy(load("EquipmentInfoBaseData"), "Level");  // from level 0, so a level is its row's index
  const cube = currency(CUBE), shard = currency(SHARD);

  // the classes, up to the top one (the rows past it are its later looks); the one before it is what it awakens with
  const topId = facts.top, materialId = topId - 1;
  const className = id => gameText(`SKIN_COSTUME_${padded(id, 4)}`);
  const classPicture = (id, size) => picture(artPath(classRows, "Id", id), size, className(id));
  const classWho = (id, height = 26) => `${crop(classRows, "Id", id, height, className(id))}<b>${classLink(id)}</b>`;
  const valueAt = (row, level) => Math.floor(curve[level].Value * row.InitValue / facts.valueScale);
  const chances = new Map(load("SlayerClassGachaProbData").map(row => [row.Id, row.prob]));

  // the max level: the base, then with every awakening of the top class, then with the constellation's star level too
  const nebulaLevels = sortBy(load("StarNebulaLevelData"), "Level");
  const starAdd = largest(nebulaLevels.map(row => row.MaxLevelAdd));
  const capAwakening = facts.maxBase + facts.maxPerAwaken * awakenings.length;
  const capStar = capAwakening + starAdd;

  // every class: what it gives and costs at each max level, and where it comes from
  function classes() {
    const caps = [facts.maxBase, capAwakening, capStar];
    const cubesTo = (row, level) =>
      sum(curve.slice(0, level).map(step => Math.floor(step.Price * row.InitPrice / facts.priceScale)));

    // the Training Cave's drops: its areas below the cap, by run of areas with the same class
    const areaCap = load("UpdateMaxValueBaseData").byId(articleFacts("training-cave").capRow).Value;
    const drops = [];
    for (const area of sortBy(load("CaveInfoBaseData"), "Id").filter(row => row.Id < areaCap)) {
      if (drops.at(-1)?.[0].SlayerClassIndex === area.SlayerClassIndex) drops.at(-1).push(area);
      else drops.push([area]);
    }
    const dropText = areas => {
      const first = areas[0].Id + 1, last = areas.at(-1).Id + 1;  // players see an area as its Id + 1
      const areaChances = areas.map(area => area.SlayerClassProb);
      const low = Math.min(...areaChances), high = Math.max(...areaChances);
      const span = first === last ? number(first) : `${number(first)}–${number(last)}`;
      const chanceText = low === high ? percent(low) : `${number(low)}–${percent(high)}`;
      return noWrap(`${span}: ${chanceText}`);
    };
    const dropsOf = id => drops.filter(([area]) => area.SlayerClassIndex === id).map(dropText).join("<br>");

    const classTable = columnTable(sortBy(classRows, "Id").filter(row => row.Id <= topId), [
      ["Class", row => classWho(row.Id, 40)],
      ["Grade", row => grade(row.Grade)],
      ...caps.map(level => [`Lv ${number(level)}`, "r", row => noWrap(`+${number(valueAt(row, level))} %`)]),
      ...caps.map(level => [noWrap(`${currencyIcon(cube)}to ${number(level)}`), "r",
        row => noWrap(number(cubesTo(row, level)))]),
      ["Summon", "r", row => [chances.get(row.Id) ? percent(chances.get(row.Id)) : dash, "r hi"]],
      ["Cave areas", "r", row => dropsOf(row.Id) || dash],
    ]);

    const growthLevels = GROWTH_LEVELS.filter(level => level < curve.length);
    const growthTable = table(growthLevels.map(() => ""), [
      ["Level", ...growthLevels.map(level => [number(level), "r"])],
      ["Value ×", ...growthLevels.map(level => [number(curve[level].Value / facts.valueScale), "r hi"])],
    ]);
    // the star levels where the max level bonus changes
    const starSteps = nebulaLevels.filter((row, index) => row.MaxLevelAdd
      && row.MaxLevelAdd !== nebulaLevels[index - 1]?.MaxLevelAdd);
    return {
      ownedShare: facts.havePower * 100,
      maxBase: facts.maxBase,
      perAwakening: facts.maxPerAwaken,
      capAwakening,
      starAdd,
      starName: text("STAR_TITLE"),
      capStar,
      starSteps: starSteps.map(row => `${number(row.Level)}: +${number(row.MaxLevelAdd)}`).join(", "),
      caveName: text("GAME_MODE_CAVE"),
      classTable,
      growthTable,
    };
  }

  // the summon: its prices, the level rewards, and the publisher's posted chances
  function summon() {
    const { one, big, bigBase, ticketsOne, ticketsBig, levelNeed, stackEvery } = facts.summon;
    const diamond = currency(DIAMOND);
    // a reward is claimable once the stored level (shown level − 1) reaches its GachaLevel
    const levelReward = storedLevel => {
      const reward = load("SlayerClassGachaRewardData").find(row => row.GachaLevel === storedLevel);
      return reward ? `${reward.Count} × ${classWho(reward.SlayerClassIndex)}` : "";
    };
    const levelTable = columnTable(levelNeed, [
      ["Level", "r", (_, index) => number(index + 1)],
      ["Summons to reach", "r", (_, index) => number(sum(levelNeed.slice(0, index)))],
      ["Big summon gives", "r", (_, index) => number(bigBase + index + 1)],
      ["Reward", (_, index) => levelReward(index)],
    ]);

    // the posted page names the classes by number: "3 grade" is the third
    const rates = official("Class Summon Probability");
    const differences = rates.rows.flatMap(([gradeText, shown]) => {
      const id = parseInt(gradeText) - 1, chance = chances.get(id) || 0;
      if (rates.same(shown, chance)) return [];
      return [`${classWho(id)}: posted ${escapeHtml(shown)}, the game ${percent(chance)}`];
    });
    return {
      oneCost: currencyAmount(diamond, one),
      ticketsOne,
      ticket: currency(TICKET),
      bigCost: currencyAmount(diamond, big),
      ticketsBig,
      bigBase,
      bigFirst: bigBase + 1,
      bigLast: bigBase + levelNeed.length,
      levelCount: levelNeed.length,
      diamondName: escapeHtml(diamond.name),
      postedRates: posted(rates, differences, "The summon chances"),
      summonLevelTitle: escapeHtml(gameText("GACHA_LEVEL_TITLE").replace("{0}", "").trim()),
      levelTable,
      stackEvery,
      materialClass: classWho(materialId),
      fuseAllStage: facts.fuseAllStage,
    };
  }

  // the top class's awakenings: the cost, the value, what each opens, and the looks
  function awakening() {
    const costOf = row => row.LightShardNeedCount
      ? currencyAmount(shard, row.LightShardNeedCount) : `${number(row.AwakeningNeedCount)} × ${classWho(materialId)}`;
    const opensAt = count => load("ContentsOpenConditionData")
      .filter(row => row.OpenType === AWAKENING_OPEN_TYPE && row.NeedValue === count)
      .map(row => {
        const [nameKey, words] = facts.opens[row.Content];
        const sentence = words.replace("{0}", gameText(nameKey));
        return escapeHtml(sentence[0].toUpperCase() + sentence.slice(1));
      }).join("; ");
    const notAwakened = { ...classRows.byId(topId), Id: 0 };
    const awakeningTable = columnTable([notAwakened, ...awakenings], [
      ["Awakening", "r", row => number(row.Id)],
      ["Cost", row => row === notAwakened ? "" : costOf(row)],
      ["Value at Lv 0", "r", row => [`+${number(row.InitValue)} %`, "r hi"]],
      [`At Lv ${number(capStar)}`, "r", row => `+${number(valueAt(row, capStar))} %`],
      ["Opens", row => row === notAwakened ? "" : opensAt(row.Id)],
    ]);

    // the looks: the awakening each starts at
    const looks = sortBy(Object.entries(facts.looks).map(([from, id]) => ({ from: +from, id })), "from");
    const awakeningSpan = ({ from }, index) => {
      const last = looks[index + 1] ? looks[index + 1].from - 1 : from;
      return last > from ? `awakening ${from}–${last}` : `awakening ${from}`;
    };
    const lookCell = (look, index) =>
      [`${classPicture(look.id, "md")}<br><b>${classLink(look.id)}</b><br>${dim(awakeningSpan(look, index))}`, "c"];
    return {
      awakenings: awakenings.length,
      shard,
      lookEvery: looks[1].from,
      awakeningTable,
      treeName: text("IMMORTAL_TREE_TITLE"),
      awakeningLooks: table(looks.map(() => ""), [looks.map(lookCell)]),
    };
  }

  return {
    infobox: infobox(text("GOODS_NAME_SLAYERCLASS"), classPicture(topId, "lg")),
    combine: facts.combine,
    cube,
    topName: escapeHtml(className(topId)),
    ...classes(),
    ...summon(),
    ...awakening(),
  };
}
