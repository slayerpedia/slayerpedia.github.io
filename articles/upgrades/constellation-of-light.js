// The Constellation of Light article's values (constellation-of-light.md writes the words): the level, the stars, the
// nebulae they are crafted in, the constellations and their spots. `facts` holds the constants no table has
// (facts/constellation-of-light.json: picture names, the names of the effects and modes).
const OPEN_CONTENT = 502;  // the article's ContentsOpenConditionData Content: an awakening of the top class
const ENERGY_STAR_BONUS = 6;  // StarConstellationData completion buff type: the engraved star effect bonus
const CLASS_BUFF = 1;  // ... Promotion ATK and HP
const ELEMENT_BUFFS = [2, 3, 4, 5];  // ... one element's damage each
const ENERGY_STEP = 100;  // a completion buff's value is per this much Star Energy
const EVERYWHERE = 0;  // StarNodeData.BuffGameModeType of an effect that works in every mode

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, gameText, escapeHtml, imageUrl, number, padded, duration, fill, noWrap, dash,
    columnTable, infobox, load, reward, picture, sum, largest, opens, articleFacts, link, styled,
    elementColoured } = helpers;
  const [config] = load("StarConfigData");
  const constellations = sortBy(load("StarConstellationData"), "Id");
  const nebulae = sortBy(sortBy(load("StarNebulaData"), "Size"), "DmgType");
  const spots = load("StarNodeData");
  const elements = unique(nebulae.map(row => row.DmgType));
  const byLevel = sortBy(constellations, "OpenLevel");
  const energyName = text("STAR_ENERGY");
  const plus = value => `+${number(value)} %`;

  // stars and constellations: names and pictures
  const pictureOf = (kind, index) => facts.pics[kind].replace("{0}", index);
  const sizeName = size => gameText(`STAR_SIZE_${size}`);
  const starName = (type, size) => String(gameText("STAR_NAME")).replace("{0}", gameText(facts.element[type]))
    .replace("{1}", sizeName(size));
  const starPicture = (type, size) =>
    picture(pictureOf("star", 3 * type - size), "ic", starName(type, size));
  const nameOf = row => text(`STAR_CONSTELLATION_NAME_${row.Id}`);
  const spotsOf = row => spots.filter(spot => spot.ConstellationIndex === row.Id);
  const elementOf = row => spotsOf(row)[0].DmgType;
  // the game draws a constellation's icon and illustration white; the wiki shades them in their element's colour (the
  // picture is the mask of a coloured span). kind: "icon", or "constellation" for the illustration
  const shaded = (row, kind, size) => `<span class="cshade ${size} e${elementOf(row)}" role="img" `
    + `title="${nameOf(row)}" style="--m:url('${escapeHtml(imageUrl(pictureOf(kind, row.Id - 1)))}')"></span>`;
  const iconOf = row => shaded(row, "icon", "ic");
  const constellationCell = row => iconOf(row) + elementColoured(elementOf(row), `<b>${nameOf(row)}</b>`);

  // Star Energy: each engraved spot's points, ×Factor when the star is the spot's own element and size (all of them,
  // at full energy); completion: each buff's value × energy / 100
  const fullEnergy = row => sum(spotsOf(row).map(spot => spot.Point * config.Factor));
  const buffsOf = row => row.StarCompleteBuffTypes.map((type, index) =>
    ({ type, perStep: row.StarCompleteBuffValues[index] }));
  const completion = row => buffsOf(row).map(({ type, perStep }) =>
    ({ type, value: Math.trunc(perStep * fullEnergy(row) / ENERGY_STEP) }));
  const completionValue = (row, wanted) => completion(row).find(({ type }) => type === wanted)?.value ?? 0;

  // the level: what each one gives, and the constellations it opens. A row's NeedMakeCount is the stars to the next
  function level() {
    const levels = sortBy(load("StarNebulaLevelData"), "Level");
    const top = levels.at(-1);
    const starsToReach = wanted =>
      wanted <= levels[0].Level ? 0 : levels.find(row => row.Level === wanted - 1).NeedMakeCount;
    const orDash = (value, format) => value ? format(value) : dash;
    const levelTable = columnTable(levels, [
      ["Level", "r", row => number(row.Level)],
      ["Stars crafted", "r", row => number(starsToReach(row.Level))],
      [text("OPTION_TYPE_ATK"), "r", row => orDash(row.AtkFactor, plus)],
      [text("OPTION_TYPE_HP"), "r", row => orDash(row.HpFactor, plus)],
      [text("OPTION_TYPE_HEAL"), "r", row => orDash(row.HealFactor, plus)],
      ["Crafting time", "r", row => orDash(row.TimeDecreaseFactor, value => `−${number(value)} %`)],
      [text("STAR_LEVEL_UP_CLASS_LV_MAX"), "r", row => [orDash(row.MaxLevelAdd, value => `+${number(value)}`), "r hi"]],
      ["Opens", row => constellations.filter(other => other.OpenLevel === row.Level)
        .map(other => noWrap(constellationCell(other))).join(" ")],
    ]);
    return {
      levelCount: levels.length,
      levelTable,
      topLevel: top.Level,
      topStars: starsToReach(top.Level),
      totalStars: sum(nebulae.map(row => row.MaxCount)),
    };
  }

  // the constellations: when each opens, its spots, its completion at full energy
  function constellationList() {
    const sizes = unique(sortBy(nebulae, "Size").map(row => row.Size));
    // the different values of a list: one, or "a / b"
    const different = values => unique(values).map(value => number(value)).join(" / ");
    const perHundred = types => different(constellations.flatMap(buffsOf)
      .filter(({ type }) => types.includes(type)).map(({ perStep }) => perStep));
    const spotPoints = size => different(spots.filter(spot => spot.Size === size).map(spot => spot.Point));
    const spotCounts = row => sizes.map(size => {
      const count = spotsOf(row).filter(spot => spot.Size === size).length;
      return count ? `${starPicture(elementOf(row), size)}${number(count)}` : "";
    }).filter(Boolean).join(" ");
    const completionText = ({ type, value }) => {
      const words = gameText(facts.complete[type]);
      if (words.includes("{0}")) return fill(words, [value]);
      const name = escapeHtml(words);
      return `${type === CLASS_BUFF ? link("/class#what-a-class-gives", name) : name} <b>${plus(value)}</b>`;
    };
    const constellationTable = columnTable(byLevel, [
      ["Constellation", constellationCell],
      ["Opens at level", "r", row => number(row.OpenLevel)],
      ["Spots", row => noWrap(spotCounts(row))],
      [`Full ${energyName}`, "r", row => number(fullEnergy(row))],
      ["Completion at full energy", row => completion(row).map(buff => noWrap(completionText(buff))).join("<br>")],
    ]);
    return {
      energyName,
      energyStep: ENERGY_STEP,
      pointList: sizes.map(size => `${spotPoints(size)} (${escapeHtml(sizeName(size).toLowerCase())} spot)`).join(", "),
      bonusStarName: text("STAR_BONUS_STAR"),
      factor: config.Factor,
      elementPer: perHundred(ELEMENT_BUFFS),
      classPer: perHundred([CLASS_BUFF]),
      starPer: perHundred([ENERGY_STAR_BONUS]),
      constellationTable,
    };
  }

  // every star effect: the spots' effects summed by mode (everywhere first) and effect, each linked to its article
  function starEffects() {
    const linked = (articleKey, html) => articleKey ? link(`/${articleKey}`, html) : html;
    const modeName = mode => {
      const [textKey, articleKey] = facts.modes[mode];
      return linked(articleKey, text(textKey));
    };
    const effectName = ({ BuffGameModeType: mode, StarNodeBuffType: buff }) => {
      const total = mode === EVERYWHERE ? facts.totals[buff] : undefined;
      return linked(facts.links[buff], text(total ?? facts.buffs[buff]));
    };
    // a spot's effect with its constellation's Engraved Star Effect bonus (the game works it out in single floats)
    const bonusOf = new Map(constellations.map(row => [row.Id, completionValue(row, ENERGY_STAR_BONUS)]));
    const boosted = spot => {
      const bonus = Math.fround(bonusOf.get(spot.ConstellationIndex));
      return Math.trunc(Math.fround((bonus / 100 + 1) * spot.Value));
    };
    const inOrder = sortBy(sortBy(spots, "StarNodeBuffType"), "BuffGameModeType");
    const effects = groupBy(inOrder, spot => `${spot.BuffGameModeType}:${spot.StarNodeBuffType}`)
      .map(([, rows]) => rows);
    const effectTable = columnTable(effects, [
      ["Where", ([{ BuffGameModeType: mode }]) => mode === EVERYWHERE ? "Everywhere" : modeName(mode)],
      ["Effect", ([first]) => effectName(first)],
      ["Spots", "r", rows => number(rows.length)],
      ["All engraved", "r", rows => plus(sum(rows.map(spot => spot.Value)))],
      ["Full energy", "r", rows => [plus(sum(rows.map(boosted))), "r hi"]],
      ["In (by when they open)", rows =>
        byLevel.filter(row => rows.some(spot => spot.ConstellationIndex === row.Id)).map(iconOf).join("")],
    ]);
    return {
      spotCount: spots.length,
      allEnergy: sum(constellations.map(fullEnergy)),
      allClass: number(sum(constellations.map(row => completionValue(row, CLASS_BUFF)))),
      effectTable,
    };
  }

  // crafting: each nebula's stars, their cost and the time of each craft
  function crafting() {
    const times = seconds => seconds.filter((value, index) => index === 0 || value !== seconds[index - 1])
      .map(value => duration(value)).join(" → ");
    const costs = row => row.CurrencyTypes
      .map((type, index) => noWrap(reward(type, row.CurrencyIndices[index], row.CurrencyAmounts[index])));
    const craftTable = columnTable(nebulae, [
      ["Star", ({ DmgType: type, Size: size }) =>
        noWrap(starPicture(type, size) + elementColoured(type, escapeHtml(starName(type, size))))],
      ["Needs level", "r", row => number(row.LimitLevel)],
      ["Up to", "r", row => number(row.MaxCount)],
      ["Cost", row => costs(row).join(" ")],
      ["Crafting time (each craft, at level 1)", row => times(row.NeedSeconds)],
    ]);
    return {
      elementCount: elements.length,
      craftSteps: largest(nebulae.map(row => row.NeedSeconds.length)),
      reduceName: text("STAR_MAKING_REDUCE_TIME_DIAMOND"),
      reduceTime: duration(config.TimeReduceValue, "min"),
      reducePrice: reward(config.Currency, 0, config.Cost),
      reduceDaily: config.Currency_DailyCount,
      adDaily: config.AD_DailyCount,
      craftTable,
    };
  }

  // looks: each element's nebula and its constellations
  function looks() {
    const nebulaCell = type => {
      const name = gameText(`STAR_NEBULA_NAME_${type}`);
      const nebula = picture(pictureOf("nebula", type - 1), "md", name);
      return `${nebula}<br>${elementColoured(type, `<b>${escapeHtml(name)}</b>`)}`;
    };
    const figure = row => styled("fig", `${shaded(row, "constellation", "md")}<br>${nameOf(row)}`);
    const lookTable = columnTable(elements, [
      ["Nebula", type => [nebulaCell(type), "c"]],
      ["Constellations", "c", type => constellations.filter(row => elementOf(row) === type).map(figure).join("")],
    ]);
    return { perElement: constellations.length / elements.length, lookTable };
  }

  return {
    infobox: infobox(text("STAR_TITLE"), picture(facts.pics.button, "lg")),
    name: text("STAR_TITLE"),
    topName: text(`SKIN_COSTUME_${padded(articleFacts("class").top, 4)}`),
    awakenedName: escapeHtml(opens(OPEN_CONTENT).text),
    treeName: text("IMMORTAL_TREE_TITLE"),
    treeNeed: config.OpenCondition,
    nebulaName: text("STAR_NEBULA"),
    constellationCount: constellations.length,
    ...level(),
    ...constellationList(),
    ...starEffects(),
    ...crafting(),
    ...looks(),
  };
}
