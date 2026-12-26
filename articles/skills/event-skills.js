// The Event Skills' values (event-skills.md writes the words). The preview is the page's interactive part: the settings
// bar and the tables of the skills only an event gives, with the events each was in (skills().skillPreview).
export default function (helpers) {
  return {
    eventText: helpers.gameText("PUSH_ALARM_SEASON_SKILL_EVENT_START_01"),  // the game's line announcing them
    preview: helpers.skills().skillPreview({ event: true }),
  };
}
