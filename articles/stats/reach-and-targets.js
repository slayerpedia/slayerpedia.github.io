// The Reach and Targets values (reach-and-targets.md writes the words): your reach by mode, how far a skill hits, how
// the hits of each skill land (skills().actionOf), and the enemies' size and spacing.
// `facts` holds the constants no table has (facts/reach-and-targets.json). Per-skill numbers are in the Skills
// articles' Range column and diagrams.
const ACTIVE_SKILL_TYPE = 0;  // SkillBaseData skillType: an active skill
const BUFF_ACTIVE_TYPE = 6;  // SkillBaseData activeType: a buff, which hits nothing
const PROMOTION_BATTLES = "Promotion battles";  // the mode that gets the boss addition's note
// the modes whose enemies carry their own reach
const MODES = ["Story", "Growth Knowledge", "Skin battles", "Guild quests", "Skill Mastery trials",
  "Dragon Valley searches", PROMOTION_BATTLES, "Urgent Requests"];
// the kinds of hit: key, name, how it hits
const KINDS = [
  ["line", "A line", "A straight line to the right of you (or of where you stood when you cast it), as long as the "
    + "skill's reach. It hits every enemy on it at once."],
  ["dash", "Dash, then a line", "You dash forward until an enemy is within your reach, then strike a line from there."],
  ["chain", "One by one", "A line picks every enemy on it, then each is struck in turn, nearest first: the more "
    + "enemies, the longer it takes."],
  ["random", "Random", "Each hit lands at a random spot of its own across the skill's reach and hits every enemy in a "
    + "small circle there. Hits can land where no enemy stands, and one enemy can be hit several times."],
  ["moving", "Moving", "A hit area flies forward over time and hits every enemy it passes."],
  ["box", "On the target", "An area drops where the first enemy in reach stood when you cast it, and hits whatever "
    + "is in it, or walks into it, while it lasts."],
  ["bullet", "Projectiles", "Each projectile flies to one enemy, the first in reach, and hits only that one."],
  ["rides", "Riding other hits", "No hit of its own: it adds to, or copies, another hit."],
  ["none", "No hit", "Buffs and passives: they strike nothing themselves."],
];
const UNDETAILED_KINDS = ["none", "line"];  // the kinds the per-skill table leaves out

export default function (helpers, facts) {
  const { text, escapeHtml, number, duration, dim, extent, table, columnTable, load, skills, link, formula } = helpers;
  const { battle } = helpers.stats();
  const { actionOf, seconds, skillName } = skills();
  const skillRows = load("SkillBaseData");

  // your reach, by mode: the codes' own, then the battles that read it from their table
  function reaches() {
    const reachOf = rows => {
      const values = rows.map(row => row.AttackDistance).filter(value => value > 0);
      if (!values.length) return "–";
      const [low, high] = extent(values);
      return low === high ? number(low) : `${number(low)}–${number(high)}`;
    };
    // a mode's name can be several articles' names in a row: "Stages, Adventure"
    const modeName = ({ keys, what }) => keys.length
      ? what.split(", ").map((word, index) => link(keys[index], escapeHtml(word))).join(", ") : escapeHtml(what);
    const bossNote = " " + dim(`(${escapeHtml(facts.bossAdd)})`);
    return table(["Where", ["Reach", "r"]], [
      ...facts.modes.map(mode => [modeName(mode), number(mode.reach)]),
      ...MODES.map(name => [battle(name).link + (name === PROMOTION_BATTLES ? bossNote : ""),
        reachOf(battle(name).enemies)]),
    ]);
  }

  // the kind of hit, by the hitboxes of the action
  const kindOf = ({ hits, contact, rides }) => {
    const shapes = hits.map(hit => hit.shape[0]);
    if (shapes.includes("sweep")) return "moving";
    if (shapes.includes("spread")) return "random";
    if (shapes.includes("chain")) return "chain";
    if (shapes.includes("box")) return "box";
    if (shapes.includes("target")) return "bullet";
    if (shapes.includes("ray")) return contact ? "dash" : "line";
    return rides ? "rides" : "none";
  };
  // a hit's words with its distances as words ("[[S+AD-1]]": your reach − 1), its times as the game writes them
  const DISTANCES = { "R": "its reach", "AD": "your reach", "S": "just ahead of you", "S+R": "the end of its reach" };
  const distance = expression => DISTANCES[expression] ?? expression
    .replace(/^(?:S\+)?AD([+-])([\d.]+)$/, (match, sign, offset) => `your reach ${sign === "-" ? "−" : "+"} ${offset}`)
    .replace(/^S\+([\d.]+)$/, "$1");
  const wordsHtml = words => seconds(escapeHtml(words
    .replace("a line [[R]] long", "a line as long as its reach")
    .replace(/a random spot \[\[(.+?)\]\] … \[\[(.+?)\]\] ahead/,
      (match, from, to) => `a random spot from ${distance(from)} to ${distance(to)}`)
    .replace(/\[\[(.+?)\]\]/g, (match, inner) => distance(inner))));

  // the kinds of hit, each with its skills, and the hits of the skills that need more words, before Skill Awakening
  function kinds() {
    const all = skillRows.map(skill => {
      const action = actionOf(skill);
      return { skill, action, kind: kindOf(action) };
    });
    const groups = KINDS.map(([kind, name, how]) => ({ kind, name, how, found: all.filter(one => one.kind === kind) }));
    const detailed = groups.filter(({ kind }) => !UNDETAILED_KINDS.includes(kind))
      .flatMap(({ name, found }) => found.map(one => ({ ...one, name })));
    // a line for each of its hits, named when it has more than one
    const lines = key => ({ action: { hits } }) => hits.filter(({ words }) => words[key])
      .map(({ title, words }) => wordsHtml((hits.length > 1 ? `${title}: ` : "") + words[key])).join("<br>");
    return {
      kindTable: columnTable(groups.filter(group => group.found.length), [
        ["Kind", ({ name }) => `<b>${escapeHtml(name)}</b>`],
        ["How it hits", ({ how }) => escapeHtml(how)],
        ["Skills", group => group.found.map(({ skill }) => skillName(skill)).join(", ")],
      ]),
      detailTable: columnTable(detailed, [
        ["Skill", ({ skill }) => skillName(skill)],
        ["Kind", ({ name }) => escapeHtml(name)],
        ["Where", row => row.action.rides ? wordsHtml(row.action.rides) : lines("where")(row)],
        ["Area", lines("area")],
        ["Hits", lines("who")],
      ]),
    };
  }

  // the skills with a cast check ("The enemy is too far away")
  const checked = skillRows.filter(skill => skill.skillType === ACTIVE_SKILL_TYPE
    && skill.activeType !== BUFF_ACTIVE_TYPE && skill.AttackDistance > 0);
  const offsetSign = facts.offset < 0 ? "−" : "+", offsetSize = number(Math.abs(facts.offset));

  return {
    reachFormula: formula([
      `skill reach = ${number(facts.perRange)} × the skill's range ${offsetSign} ${offsetSize} + your reach`,
    ]),
    bodyWidth: facts.bodyWidth,
    halfBody: facts.bodyWidth / 2,
    chainGap: duration(facts.chainGap),
    chainGapFast: duration(facts.chainGapFast),
    randomFrom: facts.randomFrom,
    reachTable: reaches(),
    ...kinds(),
    checkedCount: checked.length,
    tooFar: text("ALARM_TEXT_153"),
    waveAhead: facts.waveAhead,
    enemyGap: facts.enemyGap,
    extraGap: facts.extraGap,
    patterns: facts.patterns,
    sizeLow: facts.sizeLow.toFixed(1),
    sizeHigh: number(facts.sizeHigh),
    sizeCommon: facts.sizeCommon.map(size => number(size)).join(" or "),
    forestReach: facts.forest,
    perRange: facts.perRange,
    offsetSign,
    offsetSize,
  };
}
