// The Story's values (story.md writes the words). `facts` holds the constants no table has (facts/story.json). A
// chapter is a ScenarioIndex; each has one row per difficulty. The side stories' rows with IsStageStory are no chapters
// but the scenes played at stage bosses.
const BOSS_ONLY = 2, KILL_COUNT = 3;  // CampaignInfoBaseData.BattleType (1: wave after wave)

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, oneLine, companionName, gameText, escapeHtml, number, duration, noWrap, dim,
    fold, sum, columnTable, infobox, image, picture, crop, load, currency, currencyIcon, promotionLink,
    waveEnemies } = helpers;
  const chapterInfo = load("CampaignInfoBaseData"), sideInfo = load("CampaignInfoSubData");
  const sideChapters = sortBy(sideInfo.filter(row => !row.IsStageStory), "ScenarioIndex");
  const episodes = sortBy(load("CampaignEpisodeBaseData"), "EpisodeIndex");
  const name = gameText("KEY_0540");

  // the first clears' rewards: a row's, and what rows pay in all, an amount for each currency
  const rewardTypes = unique([...chapterInfo, ...sideInfo].map(row => row.RewardType).filter(Boolean));
  const rewardAmount = (type, amount) => `${currencyIcon(currency(type))}${number(amount)}`;
  const totals = rows => groupBy(rows.filter(row => row.RewardType && row.RewardAmount), "RewardType")
    .map(([type, paid]) => noWrap(rewardAmount(type, sum(paid.map(row => row.RewardAmount)))));

  // the difficulties, by their value in the table
  const difficulties = unique(sortBy(chapterInfo, "Difficulty").map(row => row.Difficulty));
  const difficultyName = difficulty => text(facts.difficulties[difficulty]);

  // the chapters: the rows of one chapter in order of difficulty, and the chapters of each episode
  const rowsByScenario = new Map(groupBy(sortBy(chapterInfo, "Difficulty"), "ScenarioIndex"));
  const chaptersOf = episode => sortBy([...rowsByScenario], ([scenario]) => scenario)
    .filter(([scenario]) => scenario >= episode.StartScenario && scenario <= episode.EndScenario)
    .map(([, rows]) => rows);
  const chapters = episodes.flatMap(chaptersOf);
  const chapterTitle = ([first]) => escapeHtml(oneLine(first.Title));

  // a map as the game draws it: its preview picture, else its layers, stacked back to front; width × width / 2 px
  const mapPicture = (map, width) => {
    const [mapName, preview, layers] = facts.maps[map];
    const size = `width:${width}px;height:${Math.round(width / 2)}px`;
    if (preview) return image(preview, { cls: "scene px", style: size, title: mapName });
    const pictures = layers.map(layer =>
      image(`map/${mapName}/Atlas_${mapName}/${mapName} Layer ${layer}.png`, { cls: "px", style: size }));
    return `<span title="${escapeHtml(mapName)}" class="layers" style="${size}">${pictures.join("")}</span>`;
  };

  // the episodes' cards: the map its last battle is fought in, its name and its chapters' titles
  const episodeCard = episode => {
    const titles = chaptersOf(episode).map(rows => `<li>${chapterTitle(rows)}</li>`).join("");
    const [lastChapter] = chaptersOf(episode).at(-1);
    return `<div class="storycard">${mapPicture(lastChapter.Map, 200)}<b>${text(episode.Title)}</b>`
      + `<ol>${titles}</ol></div>`;
  };

  // every chapter, one table per episode
  function chapterFolds() {
    const monsters = helpers.monsters();
    const waves = load("CampaignWaveInfoBaseData");
    const shortName = difficulty => {
      const word = gameText(facts.difficulties[difficulty]);
      return word[0] + word.slice(1).toLowerCase();
    };
    const enemiesCell = ([first]) => {
      const wave = waves.find(row => row.BattleIndex === first.ScenarioIndex);
      const enemies = unique((wave ? waveEnemies(wave) : []).map(([id]) => id).filter(Boolean))
        .filter(id => !(first.Boss && id === first.BossNumber));
      const lines = enemies.length ? [enemies.map(id => monsters.inlinePicture(id, 48)).join("")] : [];
      if (first.Boss) {
        const bossName = monsters.name(first.BossNumber);
        const nameHtml = bossName ? `<b>${escapeHtml(bossName)}</b>` : dim("boss");
        lines.push(`${monsters.inlinePicture(first.BossNumber, 64)} ${nameHtml}`);
      }
      return lines.map(noWrap).join("<br>");
    };
    // what must be beaten: waves (the last is the boss, if there is one), the boss alone, or a number of enemies
    const goal = battle => {
      const boss = battle.Boss ? "boss" : "";
      if (battle.BattleType === BOSS_ONLY) return boss;
      if (battle.BattleType === KILL_COUNT) {
        const wave = waves.find(row => row.BattleIndex === battle.ScenarioIndex);
        const count = battle.WaveCount * wave.RepeatCount * wave.MonsterCount;
        return [`${number(count)} enemies`, boss].filter(Boolean).join(" + ");
      }
      const count = battle.WaveCount - (battle.Boss ? 1 : 0);
      return [`${number(count)} ${count === 1 ? "wave" : "waves"}`, boss].filter(Boolean).join(" + ");
    };
    const wavesCell = ([first]) => [goal(first), duration(first.TimeLimit)].map(noWrap).join("<br>");
    const byDifficulty = line => rows => rows.map(row => noWrap(line(row))).join("<br>");
    const chapterTable = rows => columnTable(rows, [
      ["Chapter", chapter => `<b>${chapterTitle(chapter)}</b>`],
      ["Enemies and boss", enemiesCell],
      ["To beat, time", "r", wavesCell],
      ["First clear, by difficulty", "r", byDifficulty(row =>
        `${dim(shortName(row.Difficulty))} ${rewardAmount(row.RewardType, row.RewardAmount)}`)],
      ["Enemy HP · ATK (base), by difficulty", "r", byDifficulty(row =>
        `${number(row.EnemyHp)} ${dim("·")} ${number(row.EnemyAtk)}`)],
    ]);
    return episodes.map((episode, index) => {
      const count = dim(`(${number(chaptersOf(episode).length)} chapters)`);
      return fold(`<b>${text(episode.Title)}</b> ${count}`, chapterTable(chaptersOf(episode)), index === 0);
    }).join("\n");
  }

  // the side stories: a companion's chapters, the class each asks for, and the reward
  function sideStories() {
    const companionClasses = load("FriendClassData");
    const classOf = (companion, grade) =>
      companionClasses.find(row => row.FriendIndex === companion && row.Grade === grade);
    const companionPicture = companion => {
      const look = classOf(companion, 1).SkinName;
      return crop(companionClasses, "SkinName", JSON.stringify(look), 26, gameText(look));
    };
    const stories = sortBy(load("CampaignEpisodeSubData"), "CampaignEpisodeType").map(story => ({ ...story,
      companion: facts.subTypes[story.CampaignEpisodeType],
      chapters: sideChapters.filter(row => row.CampaignEpisodeType === story.CampaignEpisodeType) }));

    const rows = stories.filter(story => story.companion !== undefined)
      .flatMap(story => story.chapters.map((chapter, index) => ({ story, chapter, index })));
    const companionCell = ({ story, index }) => {
      if (index > 0) return "";
      const nameHtml = `<b>${companionName(story.companion)}</b>`;
      return `${noWrap(companionPicture(story.companion) + nameHtml)}<br>${dim(text(story.Title))}`;
    };
    const classCell = ({ story, chapter }) => {
      const className = text(classOf(story.companion, chapter.OpenCondition).SkinName);
      return noWrap(`${dim(number(chapter.OpenCondition))} ${className}`);
    };
    const sideTable = columnTable(rows, [
      ["Companion", companionCell],
      ["Chapter", ({ chapter }) => text(chapter.Title)],
      ["Needs the class", classCell],
      ["Reward", "r", ({ chapter }) => rewardAmount(chapter.RewardType, chapter.RewardAmount)],
    ]);

    // the side stories with no chapters or switched off, by name
    const unreleased = stories.filter(story => !story.IsOpened || !story.chapters.length);
    const unreleasedName = story => {
      const title = text(story.Title);
      if (title && gameText(story.Title) !== story.Title) return title;
      if (story.CampaignType === 1) return `${companionName(story.SubCampaignIndex)}&#39;s story`;
      return `the ${promotionLink(story.SubCampaignIndex)} promotion's story`;
    };
    const unreleasedLine = `${number(unreleased.length)} more side stories, with no chapters or switched off: `
      + `${unreleased.map(unreleasedName).join(", ")}.`;

    const classes = sideChapters.map(row => row.OpenCondition).filter(Boolean);
    return {
      tabClass: Math.min(...classes) - 1,
      sideTotals: totals(sideInfo.filter(row => !row.IsStageStory)).join(" and "),
      sideTable,
      unreleased: fold("Unreleased Side Stories", unreleasedLine),
    };
  }

  // the companions' first meetings at the stage bosses, [stage, companion]
  const meetings = sortBy(Object.entries(facts.meet), ([stage]) => +stage);

  const difficultyTotals = difficulties.map(difficulty => {
    const paid = totals(chapterInfo.filter(row => row.Difficulty === difficulty));
    return `${difficultyName(difficulty)} ${paid.join(" + ")}`;
  });
  const timeLimits = chapterInfo.map(row => row.TimeLimit);
  return {
    infobox: infobox(escapeHtml(name), picture(facts.icon, "lg", name)),
    name: escapeHtml(name),
    episodeCount: episodes.length,
    chapterCount: chapters.length,
    difficultyCount: difficulties.length,
    difficulties: difficulties.map(difficultyName).join(", "),

    lockText: text("ALARM_ENTER_LIMIT_CAMPAIGN"),
    mainTab: text("CAMPAIGN_MAIN"),
    sideTab: text("CAMPAIGN_SUB"),
    nextWaveAt: facts.nextWaveAt,
    shortestTime: duration(Math.min(...timeLimits)),
    longestTime: duration(Math.max(...timeLimits)),
    bossCount: unique(chapterInfo.filter(row => row.Boss).map(row => row.ScenarioIndex)).length,
    rewardNames: rewardTypes.map(type => escapeHtml(currency(type).name)).join(" or "),

    episodeCards: `<div class="row">${episodes.map(episodeCard).join("")}</div>`,
    totals: difficultyTotals.join("; "),

    classLockText: text("FRIEND_PASSIVE_OPEN_DES").replace("{0}", "…"),
    ...sideStories(),

    meetStages: meetings.map(([stage]) => `stage ${stage}`).join(", "),
    meetCompanions: meetings.map(([, companion]) => companionName(companion)).join(", "),
    specialStage: facts.special,

    chapterFolds: chapterFolds(),
  };
}
