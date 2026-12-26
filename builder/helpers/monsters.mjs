// The monsters (MonsterInfoBaseData), as the helper monsters() gives them: row(id), name(id) as players read it ("" for
// one the game never names), folder(id) its pictures' folder and file name, stillPath(id) its first frame,
// animationPath(id) its animation, picture(id, cls) the animation, inlinePicture(id, size) its first frame at size px
// in a line of text.
import { picture, image } from "./pictures.mjs";
import { padded } from "./lists.mjs";
import { still } from "../assets/previews/shared.mjs";

// stillMonsters: the few that have no animation, only a still: the game shows that one (facts.json)
export function createMonsters({ requireTable, hasText, plain, stillMonsters }) {
  const byId = new Map(requireTable("MonsterInfoBaseData").map(row => [row.Id, row]));
  const row = id => byId.get(id);
  const name = id => {
    const key = row(id)?.Name;
    return key && hasText(key) ? plain(key) : "";
  };
  const folder = id => padded(id, id < 1000 ? 3 : 4);
  const onlyStill = new Set(stillMonsters);
  const lonePath = id => `datapack/monsters/monstersprite/${folder(id)}.png`;
  const animationPath = id =>
    onlyStill.has(id) ? lonePath(id) : `_anims/monster/MonstersAni/${folder(id)}/${folder(id)}.webp`;
  const stillPath = id => still(animationPath(id));
  return {
    row, name, folder, stillPath, animationPath,
    picture: (id, cls = "md") => picture(animationPath(id), cls, name(id)),
    inlinePicture: (id, size = 36) =>
      image(stillPath(id), { cls: "mon", style: `--s:${size}px`, title: name(id), gone: true }),
  };
}
