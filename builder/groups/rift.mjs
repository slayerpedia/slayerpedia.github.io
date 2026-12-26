// What the Dimensional Rift articles share: Dimensional Rift itself (how it works) and an article for each boss
// (Destructionist, Devouritionist, Origin of Chaos). Not an article: helpers.rift() gives each of them the bosses and
// one boss's page. The constants are the Dimensional Rift article's (facts/dimensional-rift.json).
//
// helpers.rift() gives:
//   name                    "Dimensional Rift"
//   weeks                   the rows of the schedule, one per turn
//   bosses                  the bosses' numbers (BossIndex), in the order they take turns
//   bossName(boss)          a boss's name, as html
//   bossPicture(boss, width)  its picture: the idle animation (its thumbnail when it is drawn small)
//   flatBars(boss)          how many bars it has before their HP grows
//   hpAt(boss, bar)         the HP of one of its bars
//   page(boss)              the values every boss's article returns: { infobox, name, riftName, bossCount, growth,
//                           passive, passiveMost, guard, guardMost, skillTable, moves }; infobox as [caption, picture,
//                           rows], for the article's own infobox()
const FIRST_BOSS = 0;  // BossIndex of Destructionist, whose HP grows from the second bar on
const THUMBNAIL_WIDTH = 128;  // pictures at most this wide use the thumbnails

export function createRift(helpers) {
  const { text, gameText, escapeHtml, unique, sortBy, number, percent, columnTable, gallery, dim, image, element,
    styled, load, passiveLink, articleFacts } = helpers;
  const facts = articleFacts("dimensional-rift");
  const name = text("GAME_MODE_RANKING_BATTLE");
  const weeks = load("RankingBattleModeBossAppearanceInfoData");
  const bosses = unique(sortBy(weeks, "BossIndex").map(row => row.BossIndex));
  const nameKey = boss => `RANKINGBATTLE_MONSTER_NAME_${boss}`;
  const bossName = boss => text(nameKey(boss));

  const lookPath = (boss, width) => {
    const animation = facts.anims[boss];
    if (!animation) return facts.pics[boss];
    return width <= THUMBNAIL_WIDTH ? `_thumbs/${animation}` : animation;
  };
  const bossPicture = (boss, width) => image(lookPath(boss, width), { cls: "fit px",
    style: `width:${width}px;height:${width}px`, title: gameText(nameKey(boss)) });

  // a boss's HP: the first bar's HP stays for the bars before it grows (Destructionist's grow from bar 2 on; the
  // others' only once the bar number passes their bonus level + 2)
  const infoOf = boss => load("RankingBattleModeBattleInfoData").byId(boss);
  const flatBars = boss => boss === FIRST_BOSS ? 1 : infoOf(boss).BossHpLevelBonus + 2;
  const hpAt = (boss, bar) => facts.hp * facts.growth ** Math.max(0, bar - flatBars(boss));

  const clip = (path, title) => image(`_thumbs/${path}`, { cls: "fit", style: "width:96px;height:96px", title });

  // a boss's skills, in the order the game's text lists them ("Name: what it does"), which is Origin of Chaos's order
  // of weathers too. Some share a name with a skill of the Slayer's, so none is a link
  function skillTable(boss) {
    const names = gameText(`RANKINGBATTLE_MONSTER_SKILLINFO_${boss}`).split(/\n\s*\n/)
      .map(line => line.split(":")[0].trim());
    const skills = facts.skills[boss].map((skill, index) => ({ ...skill, name: names[index] }));
    const hasBlessing = Boolean(skills[0].blessing);
    return columnTable(skills, [
      ["", skill => clip(skill.clip, skill.name)],
      ["Skill", skill => `<b>${styled("nolink", escapeHtml(skill.name))}</b><br>${element(skill.element)}`],
      [hasBlessing ? "If the shield holds" : "What it does", skill => escapeHtml(skill.does)],
      ...(hasBlessing ? [["If you break it", skill => escapeHtml(skill.blessing)]] : []),
    ]);
  }

  // the companion passives that only work here: one against each boss, and one against all of them
  const passives = load("FriendPassiveData");
  const most = id => percent(passives.byId(id).Value * passives.byId(id).MaxLevel);

  function page(boss) {
    const size = boss === FIRST_BOSS ? facts.scale : infoOf(boss).BossScale;
    const moveCell = ([move, path]) =>
      `${clip(path, `${gameText(nameKey(boss))}: ${move}`)}<br>${dim(escapeHtml(move))}`;
    return {
      infobox: [bossName(boss), bossPicture(boss, 200), [["Size", `${number(size)} × the usual`]]],
      name: bossName(boss),
      riftName: name,
      bossCount: bosses.length,
      growth: facts.growth,
      passive: passiveLink(facts.passives[boss]),
      passiveMost: most(facts.passives[boss]),
      guard: passiveLink(facts.guard),
      guardMost: most(facts.guard),
      skillTable: skillTable(boss),
      moves: gallery(facts.moves[boss].map(moveCell), 110),
    };
  }
  return { name, weeks, bosses, bossName, bossPicture, flatBars, hpAt, page };
}
