// The Servers article's values (servers.md writes the words): the game's servers by region, when each opened and the
// Dragon Valley season its Hall of Fame starts at; the server a new player of each country starts on, and the countries
// whose server changed. A server is its region (Country) and its Channel, written as the key "<region>-<channel>".
// `facts` holds the constants no table has (facts/servers.json): the region names, the pages the dates are cited from,
// and `history`, what only older versions tell (the day each server opened, the day each version went live, and which
// version moved a country's new players to another server).
const DEFAULT_COUNTRY = "DEFAULT";  // the row for a country not on the list
const STATUS_TEXTS = ["SERVER_SELECT_NEW", "SERVER_SELECT_NORMAL", "SERVER_SELECT_MODERATE", "SERVER_SELECT_BUSY",
  "SERVER_SELECT_FULL"];

export default function (helpers, facts) {
  const { text, unique, sortBy, groupBy, escapeHtml, number, columnTable, load, dim, noWrap, day, dash,
    source } = helpers;
  const { regions } = facts;
  const { opened, live } = facts.history;

  // the codes of the servers some players can switch between
  const codes = new Map(load("ServerRegionChannelBaseData")
    .filter(row => row.ServerSelect && row.ChannelName && row.ChannelName !== "0")
    .map(row => [`${row.Region}-${row.Channel}`, row.ChannelName]));

  // by region, the ones with a code first, in its order, then by channel
  const servers = sortBy(load("ContentsOpenChannelBaseData"), "Channel")
    .map(row => ({ ...row, key: `${row.Country}-${row.Channel}` }))
    .sort((one, other) => {
      if (one.Country !== other.Country) return one.Country - other.Country;
      const oneCode = codes.get(one.key), otherCode = codes.get(other.key);
      if (oneCode && otherCode) return oneCode.localeCompare(otherCode);
      return Boolean(otherCode) - Boolean(oneCode);
    });
  // a table's Region cell: the region's name on its first row only
  const regionCell = (rows, regionOf) => (row, index) => index && regionOf(rows[index - 1]) === regionOf(row) ? ""
    : `<b>${escapeHtml(regions[regionOf(row)])}</b>`;
  // null where it isn't known
  const openedCell = row => opened[row.key] ? noWrap(day(opened[row.key])) : dash;
  const serverTable = columnTable(servers, [
    ["Region", regionCell(servers, row => row.Country)],
    ["Server", row => `<b>${escapeHtml(row.ViewChannelName)}</b>`],
    ["Code", row => codes.has(row.key) ? escapeHtml(codes.get(row.key)) : dash],
    ["Opened", openedCell],
    ["Hall of Fame from", row => `Season ${number(row.DragonValleyStartSeason)}`],
  ]);

  // where each country starts
  function serverNamed(key) {
    const server = servers.find(row => row.key === key);
    if (!server) throw new Error(`no server ${key} in ContentsOpenChannelBaseData`);
    return escapeHtml(server.ViewChannelName);
  }

  // a country → the server it starts on: its last row (the ones before it are the servers it can switch to)
  const startOf = new Map(sortBy(load("ServerRegionChannelBaseData"), "Id")
    .map(row => [row.Country, { region: row.Region, channel: row.Channel, key: `${row.Region}-${row.Channel}` }]));
  const isCountry = code => /^[A-Z]{2}$/.test(code);
  const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
  // countries by name; the row for the ones not on the list is said in words
  function countries(codes) {
    const names = codes.filter(isCountry).map(code => countryNames.of(code))
      .sort((one, other) => one.localeCompare(other)).map(escapeHtml).join(", ");
    return codes.includes(DEFAULT_COUNTRY) ? `${names}, ${dim("and every country not in this table")}` : names;
  }

  // the servers new players start on, by region
  const starts = groupBy([...startOf], ([, server]) => server.key)
    .map(([key, entries]) => ({ key, ...entries[0][1], codes: entries.map(([code]) => code) }));
  const rows = sortBy(sortBy(starts, "channel"), "region");
  const countryTable = columnTable(rows, [
    ["Region", regionCell(rows, row => row.region)],
    ["Server", row => `<b>${serverNamed(row.key)}</b>`],
    ["Countries", row => countries(row.codes)],
  ]);

  // the changes, newest first, a row for each server that took countries over
  const moves = [...facts.history.moves].reverse()
    .flatMap(({ build, groups }) => groups.map((group, index) => ({ ...group, build, isFirst: index === 0 })));
  const moveTable = columnTable(moves, [
    ["Date", move => move.isFirst ? noWrap(`<b>${day(live[move.build])}</b>`) : ""],
    ["Countries", move => countries(move.countries)],
    ["Before", move => serverNamed(move.from)],
    ["After", move => `<b>${serverNamed(move.to)}</b>`],
  ]);

  const cafePost = "the developer's post on the official Korean cafe";
  return {
    name: "Servers",
    serverCount: servers.length,
    regionCount: unique(servers.map(row => row.Country)).length,
    selectTitle: text("CHANNEL_SELECT_TITLE"),
    googlePlay: source(facts.play, "Google Play", "Google Play", "the game's store page"),
    appStore: source(facts.appStore, "the App Store", "App Store", "the game's store page"),
    secondServer: source(facts.posts[0], "2", "January 6, 2023 update", cafePost),
    thirdServer: source(facts.posts[1], "3", "May 8, 2025 update", cafePost),
    fourthServer: source(facts.posts[2], "4", "May 7, 2026 update", cafePost),
    koreaDay: day(facts.history.released.korea),
    usDay: day(facts.history.released.us),
    worldDay: day(facts.history.released.world),
    serverTable,
    countryCount: [...startOf.keys()].filter(isCountry).length,
    defaultServer: serverNamed(startOf.get(DEFAULT_COUNTRY).key),
    countryTable,
    moveTable,
    statuses: helpers.wordList(STATUS_TEXTS.map(key => `<b>${text(key)}</b>`)),
  };
}
