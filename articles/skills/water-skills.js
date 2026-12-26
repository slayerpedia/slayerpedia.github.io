// The Water Skills' values (water-skills.md writes the words). The preview is the page's interactive part: the
// settings bar and the element's skill tables, each row opening into the skill playing (skills().skillPreview).
const ELEMENT = 2;  // DmgType: 1 Fire, 2 Water, 3 Wind, 4 Earth

export default function (helpers) {
  return {
    element: helpers.element(ELEMENT),
    preview: helpers.skills().skillPreview({ element: ELEMENT }),
  };
}
