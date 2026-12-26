// The Skill Events values (skill-events.md writes the words): the first skill events, before the Events article's
// firstBingoEvent (helpers.events().names().isBingo). Their Season Missions paid Season Points into a Season Pass; the
// missions and pass rows are only in the older builds, which the wiki does not load: the article names them and shows
// what the current data keeps. The newer skill events are the Bingo Events article.
const SEASON_POINT = 2006;  // the currency the first skill events' missions paid
const FIRST_SKILL_EVENT_TYPE = 500;

export default function (helpers) {
  const { text, oneLine, sortBy, escapeHtml, noWrap, infobox, picture, currencyAmount, load, currency, anchor, events }
    = helpers;
  const { names, skillEventTable } = events();
  const eventNames = names();
  const point = currency(SEASON_POINT);

  // the skill events before the bingo, newest first
  const skillEvents = sortBy(load("SeasonSkillBaseData"), row => -row.EventType)
    .filter(row => row.EventType >= FIRST_SKILL_EVENT_TYPE && !eventNames.isBingo(row.EventType));
  const eventName = ({ EventType: type }) => anchor(`skill-${type}`, escapeHtml(eventNames.skillTitle(type)));

  return {
    infobox: infobox("Skill Events", picture(point.icon, "lg", point.name)),
    description: text("SEASONSKILL_DESC"),
    eventCount: skillEvents.length,
    missionName: text("SEASON_SKILL_MISSION"),
    pointCurrency: noWrap(currencyAmount(point)),
    pointDescription: escapeHtml(oneLine("GOODS_SEASON_SKILL_POINT_DESC").trim()),
    eventTable: skillEventTable(skillEvents, "Skill event", eventName),
  };
}
