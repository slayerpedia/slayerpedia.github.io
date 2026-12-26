// What the Companions articles share: Companions itself (how they work) and an article for each companion (Ellie, Zeke,
// Miho, Luna). Not an article: helpers.companions() gives each of them the companions and one companion's page. The
// constants are the Companions article's (facts/companions.json).
//
// The tables name a companion by its FriendIndex or its CharacterType, and an Advancement by Grade; each Advancement is
// a class with a look of its own.
//
// helpers.companions() gives:
//   all                        the companions, in the order they join: { index, classes (its FriendClassData rows, one
//                              per Advancement), character, name, type (its element's number), element (as html),
//                              stone (a currency), config, weaponName, meetStage, topAdvancement }
//   at(index)                  one of them by its FriendIndex
//   passives                   every companion's passives, by companion and slot
//   look(companion, advancement, height, title)  the look of an Advancement (title: its name, unless given)
//   partners(companion)        its bonds with other companions: [{ partner, slots }, …]
//   amount(currency, amount)   a currency's icon and an amount
//   page(index)                one companion's page:
//     name, look, facts          for its infobox: its name, its last look and its rows
//     shared()                   the values every companion's article returns
//     story()                    the ones of its side story (Luna has none yet)
const DIAMONDS = 1, EMERALDS = 7;  // CurrencyTypes
const LOOK_IN_TEXT = 22, LOOK_IN_TABLE = 44, LOOK_IN_INFOBOX = 128;  // px tall

export function createCompanions(helpers) {
  const { text, gameText, elementName, sortBy, groupBy, sum, number, fill, noWrap, dim, dash, columnTable, crop, load,
    currency, currencyAmount, currencyIcon, passivePicture, reward, element, articleFacts } = helpers;
  const facts = articleFacts("companions");
  const classRows = load("FriendClassData"), fights = load("FriendBattleInfoData");
  const configs = load("FriendFriendConfigData");
  const emerald = currency(EMERALDS), diamonds = currency(DIAMONDS);
  const amount = (info, count) => `${currencyIcon(info)}${number(count)}`;

  const stageOf = index => +Object.keys(facts.meet).find(stage => facts.meet[stage] === index);
  const all = sortBy(groupBy(classRows, "FriendIndex").map(([index, rows]) => {
    const classes = sortBy(rows, "Grade");
    const kind = classes[0].SkinName.split("_")[1];  // "FRIEND_ARCHER_001"
    const { CharacterType: character, Type: type } = fights.find(row => row.FriendIndex === index && row.Grade === 1);
    const config = configs.find(row => row.CharacterType === character), name = text(`FRIEND_NAME_${kind}`);
    return { index, classes, character, name, type, element: element(type), stone: currency(config.StoneType), config,
      weaponName: text(`FRIEND_WEAPON_${kind}`).replace("{0}", name), meetStage: stageOf(index),
      topAdvancement: classes.at(-1).Grade };
  }), "meetStage");
  const at = index => all.find(companion => companion.index === index);

  // a class's look: its animation cropped to the drawn part (the art is keyed by the cell's JSON text)
  const classAt = (companion, advancement) => companion.classes.find(row => row.Grade === advancement);
  function look(companion, advancement, height, title) {
    const { SkinName: name } = classAt(companion, advancement);
    return crop(classRows, "SkinName", JSON.stringify(name), height, title ?? gameText(name));
  }
  const className = (companion, advancement) => text(classAt(companion, advancement).SkinName);

  const passives = sortBy(sortBy(load("FriendPassiveData"), "SlotIndex"), "FriendIndex");
  const bonds = load("FriendFriendshipPartnerData");
  const partners = companion => bonds
    .filter(row => row.CharacterType === companion.character && row.PartnerCharacterType !== facts.bond.slayer)
    .map(row => ({ partner: all.find(({ character }) => character === row.PartnerCharacterType),
      slots: row.SlotIndexes }));

  // a companion's passives at their max level: the element damage one follows a curve, the others grow by the same
  // every level
  function passiveTable(companion) {
    const { curveSlot, stoneUncapped } = facts.passive;
    const curve = sortBy(load("FriendPassiveDmgData"), "Id");
    const curveAt = level => (curve.find(row => row.Id === level) ?? curve.at(-1)).Value;
    const effect = passive => {
      const { SlotIndex, InitValue, Value, MaxLevel } = passive, curved = SlotIndex === curveSlot;
      const value = curved ? curveAt(MaxLevel) : InitValue + Value * MaxLevel;
      const growth = curved ? "(grows faster with level)" : `(+${number(Value)} per level)`;
      return `${fill(gameText(passive.Des), [value])} ${dim(growth)}`;
    };
    const cost = passive => {
      const uncapped = passive.SlotIndex < stoneUncapped ? dim(" (no cap)") : "";
      return noWrap(`${amount(emerald, passive.EmeraldPrice)} × Lv<br>`
        + `${amount(companion.stone, passive.StonePrice)} × Lv${uncapped}`);
    };
    const bonded = partners(companion);
    const partnerOf = slot => noWrap(bonded.find(({ slots }) => slots.includes(slot))?.partner.name ?? dash);
    return columnTable(passives.filter(passive => passive.FriendIndex === companion.index), [
      ["Passive", passive => noWrap(`${passivePicture(passive)}<b>${text(passive.PassiveName)}</b>`)],
      ["Opens at Advancement", ({ LimitGrade: advancement }) =>
        noWrap(`${look(companion, advancement, LOOK_IN_TEXT)}${dim(number(advancement))} `
          + className(companion, advancement))],
      ["At max level", effect],
      ["Max Lv", "r", passive => number(passive.MaxLevel)],
      ["Next level costs", "r", cost],
      ["Bond partner", passive => partnerOf(passive.SlotIndex)],
    ]);
  }

  // a companion's VS fights, one per Advancement
  function vsFights(companion) {
    const rows = sortBy(fights.filter(row => row.FriendIndex === companion.index), "Grade");
    const total = (info, column) => currencyAmount(info, sum(rows.map(row => row[column])));
    return {
      fightCount: rows.length,
      diamondTotal: total(diamonds, "Dia_Clear"),
      emeraldTotal: total(emerald, "Emerald_Clear"),
      fightTable: columnTable(rows, [
        ["Advancement", "r", row => number(row.Grade)],
        ["Win to become", ({ Grade }) =>
          noWrap(`${look(companion, Grade, LOOK_IN_TABLE)}<b>${className(companion, Grade)}</b>`)],
        ["Enemy HP", "r", row => number(row.EnemyHp)],
        ["Enemy ATK", "r", row => number(row.EnemyAtk)],
        ["Accuracy", "r", row => number(row.Accuracy)],
        ["Dodge", "r", row => number(row.Miss)],
        ["First win", "r", row =>
          noWrap(`${amount(diamonds, row.Dia_Clear)} ${amount(emerald, row.Emerald_Clear)}`)],
      ]),
    };
  }

  // a companion's side story: its episode, and its chapters' rewards in all
  function story(companion) {
    const episode = load("CampaignEpisodeSubData")
      .find(row => /FRIEND/.test(row.Title) && row.SubCampaignIndex === companion.index);
    const chapters = load("CampaignInfoSubData")
      .filter(row => row.CampaignEpisodeType === episode.CampaignEpisodeType);
    if (!chapters.length) throw new Error(`${companion.name} has no side story`);
    const rewards = groupBy(chapters.filter(row => row.RewardType && row.RewardAmount), "RewardType")
      .map(([type, rows]) => reward(type, 0, sum(rows.map(row => row.RewardAmount))));
    return {
      storyName: text(episode.Title),
      chapterCount: chapters.length,
      storyRewards: rewards.join(" and "),
    };
  }

  function page(index) {
    const companion = at(index), { name } = companion;
    return {
      name,
      look: look(companion, companion.topAdvancement, LOOK_IN_INFOBOX),
      facts: [["Element", companion.element], ["Element stone", currencyAmount(companion.stone)],
        ["Weapon", companion.weaponName]],
      shared: () => ({
        name,
        element: companion.element,
        elementSkills: `${elementName(companion.type)} Skills`,
        meetStage: number(companion.meetStage),
        bondName: text("FRIEND_FRIENDSHIP_TITLE"),
        passiveTable: passiveTable(companion),
        ...vsFights(companion),
      }),
      story: () => story(companion),
    };
  }
  return { all, at, passives, look, partners, amount, page };
}
