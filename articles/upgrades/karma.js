// The Karma article's values (karma.md writes the words). `facts` holds the activity behind each question, which no
// table names (facts/karma.json).
const ALL_SKILLS = 2, FIRST_SKILL = 1;  // KarmaLevelData.EffectType: every attack skill, the first attack skill only
const LIGHT = 5, DARK = 6;  // the DmgType of the two sides
const DAILY = 1, CONTENT = 2, MILESTONE = 3;  // KarmaEventData.EventType
const SPIRIT_REWARD = 117, SKILL_REWARD = 102;  // KarmaLevelData.RewardType
const LEO = 200, VEIL = 201;  // the karma spirits' SpiritBaseData Id
const SIDE_CLASS = { [LIGHT]: "light", [DARK]: "dark" };  // a side's colour (wiki.css)
const SIDE_NAME = { [LIGHT]: "Light", [DARK]: "Darkness" };  // and its name on this page

export default function (helpers, facts) {
  const { text, skillName, gameText, firstLine, escapeHtml, picture, artPath, number, duration, columnTable, largest,
    styled, sortBy, groupBy, infobox, load, fill, dash, good, bad, articleFacts, spiritLink, promotionLink } = helpers;
  const [config] = load("KarmaConfigData");
  const stages = sortBy(load("KarmaLevelData"), "Min");
  const events = load("KarmaEventData"), spirits = load("SpiritBaseData");
  const { karmaScale } = articleFacts("spirits");

  // the stages
  const colored = (type, html) => styled(SIDE_CLASS[type] ?? "", html);
  const stageName = ({ DmgType, Grade }) => SIDE_NAME[DmgType] ? `${SIDE_NAME[DmgType]} ${Grade}` : "Neutral";
  const effect = (row, type) => row.EffectValue[row.EffectType.indexOf(type)] ?? 0;
  const multiplier = bonus => `×${(Math.max(0, 100 + bonus) / 100).toFixed(2)}`;
  const signed = value => {
    if (value === 0) return "0";
    return value > 0 ? good(`+${value} %`) : bad(`−${-value} %`);
  };
  const unlocks = { [SPIRIT_REWARD]: id => `spirit <b>${spiritLink(id)}</b>`,
    [SKILL_REWARD]: id => `skill <b>${skillName(id)}</b>` };
  const stageTable = columnTable(stages, [
    ["Stage", row => colored(row.DmgType, stageName(row))],
    ["Karma", "r", row => `${row.Min}–${row.Max}`],
    ["First attack skill", "r", row => [multiplier(effect(row, ALL_SKILLS) + effect(row, FIRST_SKILL)), "r hi"]],
    ["Other attack skills", "r", row => multiplier(effect(row, ALL_SKILLS))],
    ["Unlocks", row => unlocks[row.RewardType]?.(row.RewardIndex) ?? dash],
  ]);
  const [darkTop] = stages;

  // moving the gauge: the promotions from which the multiplier stays the same are one row, "and above"
  const daily = events.filter(row => row.EventType === DAILY);
  const repeating = events.filter(row => row.EventType === CONTENT);
  const milestones = events.filter(row => row.EventType === MILESTONE);
  const biggest = rows => Math.max(...rows.flatMap(row => row.Value.map(Math.abs)));
  const dailyPoints = biggest(daily), contentPoints = biggest([...repeating, ...milestones]);
  const factors = sortBy(load("KarmaFactorData"), "PlayerClassIndex");
  const lastChange = factors.findIndex(row => row.Factor === factors.at(-1).Factor);
  const classTable = columnTable(factors.slice(0, lastChange + 1), [
    ["Promotion", (row, index) => promotionLink(row.PlayerClassIndex) + (index === lastChange ? " and above" : "")],
    ["Multiplier", "r", row => [`×${row.Factor}`, "r hi"]],
    ["Daily", "r", row => Math.floor(dailyPoints * row.Factor)],
    ["Activity or milestone", "r", row => Math.floor(contentPoints * row.Factor)],
  ]);

  // the questions: each answer, what it pays and how far it moves the gauge
  const sideOf = row => row.DmgType.find(type => type === LIGHT || type === DARK) ?? 0;
  const note = html => styled("note", html);
  const moved = value => {
    if (value === 0) return "no change";
    return value > 0 ? `Light +${value}` : `Darkness ${value}`;
  };
  const answer = index => row => {
    const paid = row.RewardAmount[index];
    const reward = paid ? ` ${note(`(+${number(paid)} ${text("GOODS_NAME_001")})`)}` : "";
    const move = styled(`${SIDE_CLASS[row.DmgType[index]] ?? ""} note`, moved(row.Value[index]));
    return `${text(row[`Select${index + 1}`])}${reward}<br>${move}`;
  };
  const answers = [["Answer 1", answer(0)], ["Answer 2", answer(1)]];
  const question = ["Question", row => escapeHtml(firstLine(row.Title))];
  const detail = row => escapeHtml(gameText(row.Title).split("\n").slice(1).join(" "));
  const dailyTable = columnTable(daily, [
    ["#", "r", row => [row.Id, "r dim"]],
    ["Question", row => `${question[1](row)}<br>${note(detail(row))}`], ...answers]);

  const activityOf = row => facts.repeat[`${row.ContentsType}:${row.ContentIndex}`] ?? facts.repeat[row.ContentsType];
  const sideName = (side, name) => `<b class="${SIDE_CLASS[side]}">${escapeHtml(name)}</b>`;
  const groups = groupBy(repeating, activityOf);
  const activityTable = columnTable(groups.flatMap(([name, rows]) =>
    rows.map((row, index) => ({ ...row, name: index ? "" : name, side: sideOf(rows[0]) }))), [
    ["Activity", row => row.name ? sideName(row.side, row.name) : ["", "dim"]],
    question, ...answers]);
  const activitiesOf = side => groups.filter(([, rows]) => sideOf(rows[0]) === side).length;

  const milestoneName = row => facts.special[row.ContentsType].replace("{0}", number(row.ContentIndex));
  const milestoneTable = columnTable(milestones, [
    ["Milestone", row => colored(sideOf(row), escapeHtml(milestoneName(row)))], question, ...answers]);

  // Leo and Veil
  const leo = spirits.byId(LEO), veil = spirits.byId(VEIL);
  const card = (spirit, side) => `<div class="card">${picture(artPath(spirits, "Id", spirit.Id), "lg")}`
    + `<div class="name ${side}">${spiritLink(spirit.Id)}</div><div class="sub">${text(spirit.SkillName)}</div></div>`;
  const bonus = (spirit, level) => spirit.SkillValues[level] * karmaScale[spirit.Id].times;
  const bonusColumn = spirit => [`${spiritLink(spirit.Id)} ${escapeHtml(karmaScale[spirit.Id].at)}`, "r",
    (_, level) => [`+${number(bonus(spirit, level))} %`, "r hi"]];
  const together = level => ((1 + bonus(leo, level) / 100) * (1 + bonus(veil, level) / 100) - 1) * 100;
  const spiritTable = columnTable(leo.SkillValues, [
    ["Skill level", (_, level) => [`Level ${level + 1}`, "dim"]],
    bonusColumn(leo), bonusColumn(veil),
    ["Both", "r", (_, level) => `+${number(together(level))} %`]]);
  const stageOf = spirit => stageName(stages.find(row => row.RewardType === SPIRIT_REWARD
    && row.RewardIndex === spirit.Id));

  return {
    infobox: infobox("Karma", picture("popup/Prefabs/Popup/Karma/Karma_UI_1.png", "lg")),
    top: largest(stages.map(row => row.Max)),
    light: colored(LIGHT, "Light"),
    dark: colored(DARK, "Darkness"),
    start: config.InitValue,
    stageTable,
    darkTopName: stageName(darkTop),
    allBonus: signed(effect(darkTop, ALL_SKILLS)),
    oneBonus: signed(effect(darkTop, FIRST_SKILL)),
    raveName: skillName(facts.rave),
    spiritCards: `<div class="cards">${card(leo, "light")}${card(veil, "dark")}</div>`,
    leoName: spiritLink(LEO),
    leoStage: stageOf(leo),
    leoSkill: fill(gameText(leo.SkillDes), [leo.SkillValues]),
    veilName: spiritLink(VEIL),
    veilStage: stageOf(veil),
    veilSkill: fill(gameText(veil.SkillDes), [veil.SkillValues]),
    burnName: skillName(facts.warriorBurn),
    veilStacks: karmaScale[VEIL].times,
    partner: leo.PartnerEffect,
    spiritTable,
    dailyPoints,
    contentPoints,
    comeback: config.OppositeBonusFactor,
    classTable,
    wait: duration(config.OpenDelay, "day"),
    activityTable,
    activityCount: activitiesOf(LIGHT),
    restartDay: Math.max(activitiesOf(LIGHT), activitiesOf(DARK)) + 1,
    dailyCount: daily.length,
    dailyTable,
    milestoneCount: milestones.filter(row => sideOf(row) === LIGHT).length,
    milestoneTable,
  };
}
