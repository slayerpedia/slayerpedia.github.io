// The Skill Mastery article's values (skill-mastery.md writes the words): the tree of nodes that raises stats, gives
// rewards and awakens the Slayer's skills. A node's page is its Grade, and its AttackSkillType is the kind of skill it
// awakens: usually several skills. `facts` holds the constants no table has (facts/skill-mastery.json).
const MASTERY_POINT = 26;  // CurrencyTypes value of the Mastery Point
const MAIN_NODE = 0, REWARD_NODE = 2;  // SkillMasteryNodeData.NodeType (the other: a small node)
const SKILL_ENFORCE_NODE = 6;  // SkillMasteryNodeData.UpgradeType of the main node that awakens a kind of skill
const HEXAGON_TYPES = [10, 11];  // the UpgradeTypes drawn in a hexagon (the amplified HP and recovery)
const GOLD_STAT = 4, EXP_STAT = 5;  // the UpgradeTypes the text names
const ITEM_FROM = 100;  // a material type from here up is an item (a weapon or accessory), not a currency
const NODE_SIZE = 30, SMALL_NODE_SCALE = 0.86, GLYPH_SCALE = 0.6, REWARD_GLYPH_SCALE = 0.9;  // how a node is drawn
const LEGEND_NODE_SIZE = 26, INFOBOX_NODE_SIZE = 110;  // px, as NODE_SIZE is on the tree
const CELL = 40;  // the size of a place on a page of the tree
const PAGE_COLUMNS = 3;  // the places across a page
const STAT_TYPES_SHOWN = [1, 2, 3, 4, 5];  // the plain stat nodes the legend shows one of
const AMPLIFIED_TYPES = [[8, 9], [10, 11]];  // the stat node pairs the legend shows one of
const HOW_STAT_COUNTS = {
  add: "added to your other bonuses of the same kind",
  mul: "a multiplier of its own, shared with the Black Orb level bonus",
  amp: "a separate multiplier, applied after the others",
};
const FAMILIAR_ENTRY = 6;  // SkillMasteryCollectionData.Type of a familiar

// the tree's html: a node (its pictures in a square), a node's place on a page, the line between two, and a page
const nodeFrame = (title, size, html) =>
  `<span title="${title}" class="node" style="width:${size}px;height:${size}px">${html}</span>`;
const dotAt = (left, top, html) => `<span class="dot" style="left:${left}px;top:${top}px">${html}</span>`;
const boardLine = ([x1, y1], [x2, y2]) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2fd3c6" stroke-width="2" opacity=".55"/>`;
const boardPage = (label, width, height, lines, dots) => `<div class="mpage"><b>${label}</b><div class="mboard" `
  + `style="width:${width}px;height:${height}px"><svg width="${width}" height="${height}">${lines}</svg>${dots}`
  + "</div></div>";

export default function (helpers, facts) {
  const { text, gameText, escapeHtml, indexes, unique, sortBy, groupBy, sum, number, duration, fill, noWrap, dim, dash,
    styled, columnTable, infobox, load, currency, reward, picture, image, artPath, element, spiritLink,
    familiarLink, percent } = helpers;
  const { skillName, seconds } = helpers.skills();
  const nodes = load("SkillMasteryNodeData"), skills = load("SkillBaseData");
  const { battleType } = facts;
  const point = currency(MASTERY_POINT);
  const pointName = escapeHtml(point.name);
  const points = amount => noWrap(`${picture(point.icon, "ic", point.name)}${number(amount)}`);
  const awakeningTitle = text("KEY_0772");
  const awakeningName = step => String(gameText("SKILL_MASTERY_SKILL_ENFORCE")).replace("{0}", step);
  const skillLink = skill => styled(`e${skill.dmgType}`, skillName(skill));

  // the nodes
  const pages = sortBy(unique(nodes.map(node => node.Grade)), page => page);
  const nodesOnPage = page => nodes.filter(node => node.Grade === page);
  const [presetFrom, presetTo] = facts.presetGrades;
  const isBattle = node => node.UpgradeType === battleType;
  const isPreset = node => isBattle(node) && node.Grade >= presetFrom && node.Grade <= presetTo;
  const isAwakening = node => facts.awakenTypes.includes(node.UpgradeType);
  const statName = type => gameText(facts.stats[type][0]);
  const rewardOf = node => reward(node.RewardType, node.RewardIndex, node.RewardAmount);
  // what one level of a node costs: Mastery Points, and copies of weapons or accessories
  const costOf = node => node.MaterialType
    .map((type, slot) => ({ type, amount: node.MaterialAmount[slot], index: node.MaterialIndex[slot] }))
    .filter(cost => cost.type);
  const isItem = cost => cost.type >= ITEM_FROM;
  const firstPicture = html => (html.match(/<img[^>]*>/) ?? [""])[0];
  const itemCount = ({ type, index }, amount) =>
    noWrap(`${firstPicture(reward(type, index))}×${number(amount)}`);

  // the skills of each kind, and the kind's awakening nodes in order: its Skill Awakening 1, 2, 3
  const skillsOfType = type => sortBy(skills.filter(skill => skill.AttackSkillType === type), "Id");
  const awakeningNodes = sortBy(sortBy(nodes.filter(isAwakening), "NodeNumber"), "Grade");
  const awakenings = sortBy(groupBy(awakeningNodes, "AttackSkillType"), ([type]) => type);
  const stepOf = node => awakenings.find(([type]) => type === node.AttackSkillType)[1].indexOf(node) + 1;

  // a node's hover text
  const nodeText = node => {
    if (node.NodeType === REWARD_NODE) {
      return `Reward: ${rewardOf(node).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()}`;
    }
    if (isAwakening(node)) {
      const names = skillsOfType(node.AttackSkillType).map(skill => gameText(skill.SkillName)).join(", ");
      return `${awakeningName(stepOf(node))}: ${names}${isBattle(node) ? " (battle)" : ""}`;
    }
    return `${statName(node.UpgradeType)} +${number(node.Value)} % a level, ${number(node.MaxLevel)} levels `
      + `(+${number(node.Value * node.MaxLevel)} %)`;
  };
  // a node as the game draws it: its frame (main circle, small circle, hexagon) with its kind's icon, or its reward
  const isHexagon = node => HEXAGON_TYPES.includes(node.UpgradeType) || isPreset(node);
  const frameOf = node => {
    if (node.NodeType === REWARD_NODE) return "";
    if (isHexagon(node)) return facts.frames.hex;
    return node.NodeType === MAIN_NODE ? facts.frames.main : facts.frames.sub;
  };
  const sizeOf = (node, size) => Math.round(size * (node.NodeType === MAIN_NODE ? 1 : SMALL_NODE_SCALE));
  const nodePicture = (node, fullSize = NODE_SIZE) => {
    const isReward = node.NodeType === REWARD_NODE;
    const size = sizeOf(node, fullSize);
    const glyph = Math.round(size * (isReward ? REWARD_GLYPH_SCALE : GLYPH_SCALE));
    const offset = (size - glyph) / 2;
    const style = `left:${offset}px;top:${offset}px;width:${glyph}px;height:${glyph}px`;
    // a reward's picture is the one its html has, without the class and title it came with
    const inner = isReward
      ? firstPicture(rewardOf(node)).replace(/ (class|title)="[^"]*"/g, "").replace("<img ", `<img style="${style}" `)
      : image(facts.icons[node.UpgradeType], { style });
    const frame = image(frameOf(node), { cls: "frame", style: `width:${size}px;height:${size}px` });
    return nodeFrame(escapeHtml(nodeText(node)), size, frame + inner);
  };
  // the node that shows a stat: a small plain one, else any
  const sampleOf = type => {
    const typeNodes = nodes.filter(node => node.UpgradeType === type);
    return typeNodes.find(node => node.NodeType !== MAIN_NODE && !isHexagon(node)) ?? typeNodes[0];
  };
  const firstAwakening = nodes.find(node => node.UpgradeType === SKILL_ENFORCE_NODE);

  // the tree: its legend, and each page with its nodes at their places and a line to each node one needs
  function tree() {
    const legendEntries = [
      [firstAwakening, `${awakeningTitle}: a main node, opened with ${pointName}s and an item`],
      [nodes.find(node => isBattle(node) && !isPreset(node)), `${awakeningTitle} won in a battle`],
      [nodes.find(isPreset), `${awakeningTitle} won in a battle with fixed stats`],
      ...STAT_TYPES_SHOWN.map(type => [sampleOf(type), escapeHtml(statName(type))]),
      ...AMPLIFIED_TYPES.map(types => [sampleOf(types[0]), types.map(type => escapeHtml(statName(type))).join(", ")]),
      [nodes.find(node => node.NodeType === REWARD_NODE), "a reward, claimed once"],
    ].filter(([node]) => node);
    const legend = legendEntries.map(([node, words]) => noWrap(`${nodePicture(node, LEGEND_NODE_SIZE)} ${words}`));

    const placeOf = node => [(node.Xpos - 0.5) * CELL, (node.Ypos - 0.5) * CELL];
    const pagePicture = page => {
      const pageNodes = nodesOnPage(page);
      const lines = pageNodes.flatMap(node => node.NeedNodeNumber
        .map(needed => needed && pageNodes.find(other => other.NodeNumber === needed))
        .filter(Boolean).map(needed => boardLine(placeOf(node), placeOf(needed))));
      const dots = pageNodes.map(node => {
        const [x, y] = placeOf(node), half = sizeOf(node, NODE_SIZE) / 2;
        return dotAt(x - half, y - half, nodePicture(node));
      });
      const height = Math.max(...pageNodes.map(node => node.Ypos)) * CELL;
      return boardPage(`Page ${number(page)}`, PAGE_COLUMNS * CELL, height, lines.join(""), dots.join(""));
    };
    return {
      legend: `<p class="mlegend">${legend.join(" ")}</p>`,
      pages: `<div>${pages.map(pagePicture).join("")}</div>`,
    };
  }

  // an awakening's extra effect on a kind of skill: the game's text, the value it changes, and a note
  const extraValue = (extra, type) => {
    if (extra.pct) return `+${number(extra.pct)} %`;
    if (!extra.col) return "";
    if (extra.reach) return `+${number(extra.add * extra.reach)} reach`;
    // a skill value the awakening changes: each skill's value before and after
    const before = skillsOfType(type).map(skill => skill[extra.col])
      .filter(value => value !== null && value !== undefined);
    if (!before.length) return "";
    const inSeconds = extra.unit === "s";
    const shown = values => unique(values).map(value => inSeconds ? duration(value) : number(value)).join(" / ");
    const change = `${shown(before)} → ${shown(before.map(value => value + extra.add))}`;
    return inSeconds ? change : `${change} ${extra.unit}`;
  };
  const extraText = (step, type) => {
    const extra = facts.extra[step]?.[type];
    if (!extra) return "";
    const effect = extra.key ? fill(gameText(extra.key), [extra.arg ? gameText(extra.arg) : null]) : "";
    const value = extraValue(extra, type);
    const effectAndValue = [effect, value && styled("val", noWrap(value))].filter(Boolean).join(" ");
    const note = extra.note ? seconds(escapeHtml(extra.note)) : "";
    return `${dim(`${step}:`)} ${[effectAndValue, note].filter(Boolean).join(": ")}`;
  };

  // Skill Awakening: where each kind's awakenings are, what they cost, the damage and the extra effects
  function skillAwakening() {
    const battles = load("SkillMasterySkillEnforceBattleData");
    const factors = load("SkillMasteryAttackSkillFactorData");
    const steps = indexes(Math.max(...awakenings.map(([, kindNodes]) => kindNodes.length))).map(index => index + 1);

    const awakeningCell = node => {
      if (!node) return dash;
      const where = dim(`page ${number(node.Grade)}`);
      if (!isBattle(node)) {
        const costs = costOf(node).map(cost =>
          cost.type === MASTERY_POINT ? points(cost.amount) : itemCount(cost, cost.amount));
        return `${where} ${costs.join(" ")}`;
      }
      const battle = battles.byId(node.Id);
      const enemies = `${element(battle.DmgType)} ${battle.Boss ? "boss" : "enemies"}`;
      const fight = `${enemies}, ${number(battle.WaveCount)} waves, ${duration(battle.TimeLimit)}`;
      return `${where} ${noWrap("battle")}<br>${fight}${isPreset(node) ? `<br>${dim("fixed stats")}` : ""}`;
    };
    const damage = (type, kindNodes) => {
      const factor = factors.find(row => row.AttackSkillType === type);
      return noWrap(kindNodes.map((_, index) => `×${number(factor[`Level${index + 1}`] / 100)}`).join(" / "));
    };

    const awakeningTable = columnTable(awakenings, [
      ["Skills", ([type]) => skillsOfType(type).map(skillLink).join("<br>")],
      ...steps.map(step => [awakeningName(step), ([, kindNodes]) => awakeningCell(kindNodes[step - 1])]),
      ["Damage", "r", ([type, kindNodes]) => [damage(type, kindNodes), "r hi"]],
      ["Extra effect", ([type]) => steps.map(step => extraText(step, type)).filter(Boolean).join("<br>") || dash],
    ]);
    // the fixed stats, the same in every one of these battles
    const [preset] = load("PresetBattlePlayerPresetData");
    const presetStats = [`ATK ${number(preset.Atk)}`, `HP ${number(preset.Hp)}`,
      `HP Recovery ${number(preset.Heal)}`, `Accuracy ${number(preset.Accuracy)}`, `Dodge ${number(preset.Miss)}`,
      `+${percent(preset.FireDmg)} damage of every element`, "and every hit a Death Strike"].join(", ");
    const presetPages = pages.filter(page => nodesOnPage(page).some(isPreset));
    if (!presetPages.length) throw new Error("no awakening battle has fixed stats");
    // the steps opened with points and an item, those won in a battle, and those the game names effects of
    const stepsWhere = test => steps.filter(step => awakenings.some(([, kindNodes]) =>
      kindNodes[step - 1] && test(kindNodes[step - 1])));
    const isNamed = step => Object.values(facts.extra[step] ?? {}).some(extra => extra.key);
    return {
      topFactor: Math.max(...factors.map(row => row.Level3)) / 100,
      awakeningName: awakeningTitle,
      stepList: [awakeningName(1), ...steps.slice(1)].join(", "),
      plainSteps: stepsWhere(node => !isBattle(node)).join(", "),
      battleSteps: stepsWhere(isBattle).join(" and "),
      mustSkill: text("SKILL_MASTERY_BATTLE_MUST_SKILL"),
      presetStats,
      presetPages: presetPages.map(number).join(", "),
      namedSteps: steps.filter(isNamed).join(" and "),
      unnamedSteps: steps.filter(step => !isNamed(step)).join(", "),
      awakeningTable,
    };
  }

  // stats: what the plain stat nodes give in all
  function stats() {
    const statTypes = Object.keys(facts.stats).map(Number)
      .map(type => ({ type, typeNodes: nodes.filter(node => node.UpgradeType === type) }))
      .filter(({ typeNodes }) => typeNodes.length);
    const total = typeNodes => sum(typeNodes.map(node => node.Value * node.MaxLevel));
    const statTable = columnTable(statTypes, [
      ["Stat", ({ type }) =>
        noWrap(`${nodePicture(sampleOf(type), LEGEND_NODE_SIZE)} ${escapeHtml(statName(type))}`)],
      ["Nodes", "r", ({ typeNodes }) => number(typeNodes.length)],
      ["At the top", "r", ({ typeNodes }) => [`+${number(total(typeNodes))} %`, "r hi"]],
      ["How it counts", ({ type }) => escapeHtml(HOW_STAT_COUNTS[facts.stats[type][1]])],
    ]);
    return { statTable, goldName: escapeHtml(statName(GOLD_STAT)), expName: escapeHtml(statName(EXP_STAT)) };
  }

  // pages and costs: what every level of a page's nodes takes, and what the page gives
  function pagesAndCosts() {
    const allCosts = someNodes => someNodes.flatMap(node =>
      costOf(node).map(cost => ({ ...cost, amount: cost.amount * node.MaxLevel })));
    const amountOf = costs => sum(costs.map(cost => cost.amount));
    const pointsOf = someNodes => points(amountOf(allCosts(someNodes).filter(cost => cost.type === MASTERY_POINT)));
    const itemsOf = pageNodes => groupBy(allCosts(pageNodes).filter(isItem), ({ type, index }) => `${type}|${index}`)
      .map(([, costs]) => itemCount(costs[0], amountOf(costs))).join(" ");
    const awakens = node => {
      const [first, ...others] = skillsOfType(node.AttackSkillType);
      return `${first ? skillLink(first) : ""}${others.length ? dim(` +${others.length}`) : ""}`;
    };
    const awakeningOfPage = page => awakeningName(Math.floor((page - 1) / facts.bandSize) + 1);
    const pageTable = columnTable(pages.map(page => ({ page, pageNodes: nodesOnPage(page) })), [
      ["Page", "r", ({ page }) => number(page)],
      ["Nodes", "r", ({ pageNodes }) => number(pageNodes.length)],
      [`${pointName}s`, "r", ({ pageNodes }) => pointsOf(pageNodes)],
      ["Items", ({ pageNodes }) => itemsOf(pageNodes) || dash],
      ["Battles", "r", ({ pageNodes }) => {
        const battleCount = pageNodes.filter(isBattle).length;
        return battleCount ? number(battleCount) : dash;
      }],
      ["Awakens", ({ page, pageNodes }) =>
        `${dim(`${awakeningOfPage(page)}:`)} ${pageNodes.filter(isAwakening).map(awakens).join(", ")}`],
      ["Rewards", ({ pageNodes }) => pageNodes.filter(node => node.RewardType).map(rewardOf).join("<br>") || dash],
    ]);
    const items = nodes.flatMap(costOf).filter(isItem).map(({ type, index }) => reward(type, index));
    return { totalPoints: pointsOf(nodes), items: unique(items).join(", "), pageTable };
  }

  // the collections: what each entry asks for, and the points it gives
  function collections() {
    const entries = load("SkillMasteryCollectionData");
    const friends = load("FriendClassData"), passives = load("FriendPassiveData");
    const starFrom = facts.demonStarFrom;
    const friendSkin = index => friends.find(row => row.FriendIndex === index).SkinName;
    const friendName = index => gameText(`FRIEND_NAME_${String(friendSkin(index)).split("_")[1]}`);
    const friendPicture = index =>
      picture(artPath(friends, "SkinName", JSON.stringify(friendSkin(index))), "ic", friendName(index));
    const spiritGrade = gameText(`MAIN_GRADE_${facts.spiritAwakenFromGrade}`);

    // by SkillMasteryCollectionData.Type: the kind's name, a thing it asks for, and what each level of the entry takes
    const kinds = {
      1: { name: "Skills", asks: id => skillLink(skills.byId(id)),
        level: ({ NeedValue: need }) => `each skill +${number(need)} level${need > 1 ? "s" : ""}` },
      2: { name: "Spirit awakening", asks: id => noWrap(spiritLink(id)),
        level: () => `one more awakening step (from ${spiritGrade})` },
      3: { name: "Spirit skills", asks: id => noWrap(spiritLink(id)), level: () => "one more skill level" },
      4: { name: "Companions", asks: index => noWrap(`${friendPicture(index)}${escapeHtml(friendName(index))}`),
        level: row => `+${number(row.NeedValue)} companion level` },
      5: { name: "Companion passives",
        asks: type => {
          const passive = passives.find(row => row.Type === type);
          return `${text(passive.PassiveName)} ${dim(`(${escapeHtml(friendName(passive.FriendIndex))})`)}`;
        },
        level: () => "one more passive level" },
      [FAMILIAR_ENTRY]: { name: "Familiars", asks: id => noWrap(familiarLink(id)),
        level: row => `one more star (★${number(starFrom + 1)}–★${number(starFrom + row.MaxLevel)})` },
    };
    const kindOf = row => kinds[row.Type.find(Boolean)];
    const askedFor = row => row.Type
      .map((type, slot) => type && kinds[type].asks(row.TypeIndex[slot])).filter(Boolean).join(", ");

    // a familiar entry's levels each give their own points, the others' all the same
    const starPoints = sortBy(load("SkillMasteryDemonCollectionFactorData"), "DemonLevel").map(row => row.Point);
    const isFamiliar = row => row.Type.includes(FAMILIAR_ENTRY);
    const pointsPerLevel = row => isFamiliar(row) ? starPoints.slice(0, row.MaxLevel) : [row.Point];
    const totalOf = row => isFamiliar(row) ? sum(pointsPerLevel(row)) : row.Point * row.MaxLevel;
    const collectionTable = columnTable(sortBy(sortBy(entries, "Id"), row => row.Type[0]), [
      ["Entry", row => `<b>${text(row.Name)}</b><br>${dim(kindOf(row).name)}`],
      ["Asks for", askedFor],
      ["Each level", row => escapeHtml(kindOf(row).level(row))],
      ["Levels", "r", row => number(row.MaxLevel)],
      ["Points a level", "r", row => noWrap(pointsPerLevel(row).map(amount => number(amount)).join(" / "))],
      ["In all", "r", row => [points(totalOf(row)), "r hi"]],
    ]);
    return { firstStar: starFrom + 1, collectionTotal: points(sum(entries.map(totalOf))), collectionTable };
  }

  return {
    infobox: infobox(text("SKILL_MASTERY"), nodePicture(firstAwakening, INFOBOX_NODE_SIZE)),
    name: text("SKILL_MASTERY"),
    nodeCount: nodes.length,
    pageCount: pages.length,
    pointName,
    ...tree(),
    ...skillAwakening(),
    ...stats(),
    ...pagesAndCosts(),
    pointIcon: picture(point.icon, "ic"),
    pointInfo: text("GOODS_DESC_MASTERYPOINT"),
    collectionName: text("SKILL_MASTERY_COLLECTION"),
    ...collections(),
  };
}
