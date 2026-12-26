// The Immortal Skills' values (immortal-skills.md writes the words). The preview is the page's interactive part: the
// settings bar and the table of the skills with no element, each with its Karma version under it
// (skills().skillPreview).
const NO_ELEMENT = 0;  // DmgType
const RAVE = 45, MANTRA = 46;  // SkillBaseData Ids: their Karma versions are from the Light and the Darkness grade
const KARMA_GRADE = 2;  // the Karma grade from which a Karma version shows

export default function (helpers) {
  const { text, skillName, skills } = helpers;
  return {
    rave: skillName(RAVE),
    mantra: skillName(MANTRA),
    raveGrade: text("KARMA_GRADE_LIGHT").replace("{0}", KARMA_GRADE),
    mantraGrade: text("KARMA_GRADE_DARK").replace("{0}", KARMA_GRADE),
    preview: skills().skillPreview({ element: NO_ELEMENT }),
  };
}
