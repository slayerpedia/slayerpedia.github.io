// Dragon Valley's values: how the valley works in every season (dragon-valley.md writes the words), read from the
// current season's tables. Each season's own data is in its article (dragon-valley-season-1, …); what they share is
// builder/groups/valley.mjs. `facts` holds the constants no table has (facts/dragon-valley.json).

// the currencies the words name (CurrencyTypes)
const EMBLEM = 6200;  // Hero's Emblem: the score
const EXPLORATION_TICKET = 6208;  // gives one more Exploration
const RAID_TICKET = 6211;  // gives one more Raid
const OTHER_TRACES = 3;  // the season whose trace chances differ: its article has them
const RUNE_SEASON = 4;  // the first season with runes

export default function (helpers, facts) {
  const { sortBy, gameText, escapeHtml, number, percent, duration, spread, noWrap, dim, columnTable, infobox, load,
    currency, picture, banner, element } = helpers;
  const valley = helpers.valley();
  const { text } = valley;
  const season = valley.season(valley.current);
  const { settings } = season;

  // the Raid's Wyverns
  const wyvernPicture = terrain => {
    const [key, path] = facts.wyverns[terrain - 1];
    return picture(path, "lg", gameText(`DRAGON_VALLEY_WYVERN_${key}`));
  };
  const wyvernNames = terrain => {
    const [key] = facts.wyverns[terrain - 1];
    const wyvernName = escapeHtml(gameText(`DRAGON_VALLEY_WYVERN_${key}`));
    return `<b>${wyvernName}</b><br>${dim(escapeHtml(gameText(`DRAGON_VALLEY_WYVERN_TITLE_${key}`)))}`;
  };
  const hunts = season.table("HuntBattleData");
  const huntTable = columnTable(sortBy(hunts, "DmgType"), [
    ["", hunt => wyvernPicture(hunt.DmgType)],
    ["Wyvern", hunt => wyvernNames(hunt.DmgType)],
    ["Element", hunt => element(hunt.DmgType)],
    ["Terrain", hunt => escapeHtml(valley.terrainName(hunt.DmgType))],
    ["Base HP", "r", hunt => number(hunt.BaseHp)],
    ["Base ATK", "r", hunt => number(hunt.BaseAtk)],
  ]);

  // the Wyvern's attacks
  const { raid } = facts;
  const [hunt] = hunts;
  const growth = factor => percent((factor - 1) * 100);
  // the Divine Beast's strike at the Wyvern's first or second powerful attack (attack: 1, 2), over the guild's levels
  const { strike } = raid;
  const beastLevels = load("GuildBeastAbilityData");
  const strikeOf = attack => `${spread(beastLevels.map(({ SkillDamageEnhanceFactor: factor }) =>
    Math.floor(attack / 2 * factor * 100) + attack * strike.hit))} %`;
  const tickOf = attack => `${spread(beastLevels.filter(row => row.Level >= strike.ticksFrom)
    .map(({ SkillDamageEnhanceFactor: factor }) => attack * (factor * strike.tickStep + strike.tick)))} %`;

  // the ranks and their rewards
  const tierRewards = season.rewards("TierRewardData");
  const tierReward = tier => {
    const row = tierRewards.find(each => each.Tier === tier.Tier && each.SubTier === tier.SubTier);
    return valley.rewardList(row.CurrencyTypes, row.CurrencyIndex, row.Amounts);
  };
  const tierTable = columnTable(sortBy(season.table("TierData"), "MinRp"), [
    ["Tier", tier => `<b>${text(`DRAGON_VALLEY_TIER_${tier.Tier}`)} ${number(tier.SubTier)}</b>`],
    ["RP", "r", tier => noWrap(`${number(tier.MinRp)} – ${number(tier.MaxRp)}`)],
    ["Weekly reward", tierReward],
  ]);
  // (the Exploration parties' rewards are plain currencies: their table has no indexes)
  const rankRewards = rows => columnTable(sortBy(rows, "Rank"), [
    ["Rank", "r", row => number(row.Rank)],
    ["Reward", row => valley.rewardList(row.CurrencyTypes, row.CurrencyIndex ?? [], row.Amounts)],
  ]);

  // the seasons: what each added, in words
  const seasonNews = {
    1: "Exploration, cooking at the campfire and the Wyvern raid",
    2: `the winter, its two campfire fuels and the ${text("DRAGON_VALLEY_TRADE")}`,
    3: `the ${text("DRAGONVALLEY_ARCHAEOLOGIST")}s: stones to appraise, gems and fossils`,
    4: `${text("DRAGON_VALLEY_ETHEROBOT")}s, the ${text("DRAGON_VALLEY_SCIENTIST")} and the daily runes`,
    5: `${text("DRAGON_VALLEY_SPECIAL_COOK_TITLE")}es made with four chefs`,
  };
  const newsOf = seasonNumber => {
    if (seasonNews[seasonNumber]) return seasonNews[seasonNumber];
    throw new Error(`Dragon Valley's season ${seasonNumber} has no words for the seasons table`);
  };
  const seasonTable = columnTable([...valley.seasons].reverse(), [
    ["Season", seasonNumber => `<b>${valley.seasonLink(seasonNumber, valley.label(seasonNumber))}</b>`],
    ["What was new", newsOf],
    ["Hall of Fame", seasonNumber => valley.season(seasonNumber).feats()],
  ]);
  // the trace chances are the same in every season but the ones whose articles have their own table
  const otherTraces = valley.seasons.filter(each => valley.season(each).traceChances() !== season.traceChances());
  if (otherTraces.join() !== String(OTHER_TRACES)) throw new Error(`other trace chances in seasons ${otherTraces}`);

  return {
    infobox: infobox(escapeHtml(valley.name), banner(facts.map, "")),
    name: escapeHtml(valley.name),
    description: text("DRAGON_VALLEY_DESC"),
    guildLevel: load("GuildConfigData")[0].GuildRaidOpenLevel,
    guildMembers: settings.NeedGuildMember,
    partySize: settings.PlayerPerParty,
    days: duration(facts.days, "day"),
    emblem: currency(EMBLEM),
    currentSeason: valley.seasonLink(valley.current, valley.label(valley.current)),

    tallyTime: duration(settings.SearchSettlementTime),

    searchTitle: text("DRAGON_VALLEY_SEARCH"),
    maxProgress: number(season.table("SearchData")[0].MaxProgress),
    explorationTicket: currency(EXPLORATION_TICKET),
    otherTraces: valley.seasonLink(OTHER_TRACES, `Season ${OTHER_TRACES}`),
    traceTable: season.traceTable(),
    tracePoints: number(settings.WyvernTracePoint),

    fireTitle: text("DRAGON_VALLEY_FIRE"),
    cookTitle: text("DRAGON_VALLEY_COOK"),
    maxStars: season.maxStars,
    dishLevels: valley.dishLevels,
    cookPoints: number(settings.CookPoint),

    runeChoices: facts.runeChoices,
    runeSeason: valley.seasonLink(RUNE_SEASON, `Season ${RUNE_SEASON}`),

    huntTitle: text("DRAGON_VALLEY_HUNT"),
    raidTime: duration(facts.raidTime),
    allyEvery: duration(facts.allyEvery),
    allyMax: facts.allyMax,
    partyBuff: percent(hunts[0].partyBuffValue, 0),
    partyBuffText: text("DRAGON_VALLEY_HUNT_PARTY_BUFF"),
    soloBuffText: text("DRAGON_VALLEY_HUNT_SOLO_BUFF"),
    raidTicket: currency(RAID_TICKET),
    huntTable,
    levelGrowth: growth(hunt.HpFactor),
    attackGrowth: growth(hunt.AtkFactor),
    growthFrom: duration(facts.raid.attackGrowthFrom),
    attackWait: duration(raid.wait),
    scratches: raid.scratches,
    scratchLeast: percent(raid.scratchLeast),
    breaths: raid.breaths,
    breathLeast: percent(raid.breathLeast),
    roarChance: percent(raid.roarChance),
    roarKnock: raid.roarKnock,
    roarPop: duration(raid.roarPop),
    roarBan: duration(raid.roarBan),
    roarAir: duration(raid.roarAir),
    roarSand: duration(raid.roarSand),
    flightAt: duration(raid.flightAt),
    earthFlightAt: duration(raid.earthFlightAt),
    catchAt: duration(raid.catchAt),
    warningBar: duration(raid.bar),
    windBar: duration(raid.windBar),
    flightStun: duration(raid.flightStun),
    flight: duration(raid.flight),
    flightHits: raid.flightHits,
    flightLeast: percent(raid.flightLeast),
    beastFirst: strikeOf(1),
    beastSecond: strikeOf(2),
    evolutionName: text("GUILD_BEAST_BLESS_NAME_ABILITY"),
    ticksFrom: strike.ticksFrom,
    ticks: strike.ticks,
    tickEvery: duration(strike.tickEvery),
    tickFirst: tickOf(1),
    tickSecond: tickOf(2),
    beastBuffFrom: strike.buffFrom,
    beastBuff: `${spread(beastLevels.filter(row => row.Level >= strike.buffFrom)
      .map(row => row.AdditionalAtkFactor))} %`,
    beastBuffTime: duration(strike.buffTime),
    ...Object.fromEntries(["fire", "water", "wind", "earth"].map((key, index) => [key, element(index + 1)])),

    partyTable: rankRewards(season.rewards("SearchCompleteRewardData")),
    rankTable: rankRewards(season.rewards("RankRewardData")),
    missingTierName: text("DRAGON_VALLEY_TIER_4"),
    tierTable,
    hallOfFame: text("GUILD_HALL_OF_FAME"),
    hallOfFameText: text("GUILD_HALL_OF_FAME_INFO"),

    seasonTable,
  };
}
