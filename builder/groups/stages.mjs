// What the Stage Farm and Stage Boss articles share: the main stages. Not an article: helpers.stages() gives each of
// them { stages (the playable ones, by Id), areas (them by area, a list of rows each), mapPicture(row, cls),
// monsterCell(ids, note), areaFolds(columns) (the folded table of every area: columnTable's
// columns after the area's own) }. A stage players see is the row's Id + 1; its area is MainNumber.
import { image } from "../helpers/pictures.mjs";

const STAGE_TABLES = ["StageInfoBaseData", "StageInfoBase1000Data", "StageInfoBase2000Data"];
const AREAS_PER_FOLD = 20;  // the list of every stage area folds by this many areas

export function createStages({ requireTable, articleFacts, number, dim, noWrap, fold, columnTable, sortBy, groupBy,
  chunks, areaName, monsters, monsterLine }) {
  const all = sortBy(STAGE_TABLES.flatMap(name => requireTable(name)), "Id");
  // the playable ones run to the server's last stage: past it the rows are placeholders with no enemies
  const lastStageId = Math.max(...requireTable("ContentsOpenBaseData").map(row => row.StageBest));
  const playable = all.filter(row => row.Id < lastStageId);
  const areas = sortBy(groupBy(playable, "MainNumber"), ([area]) => area).map(([, rows]) => rows);
  const { maps } = articleFacts("stage-farm");
  const mapPicture = (row, cls) =>
    maps[row.Map] ? image(`map/Map_Preview/${maps[row.Map]}.png`, { cls, gone: true }) : "";
  const monsterCell = (ids, note) =>
    monsterLine(ids.map(id => monsters().inlinePicture(id, 44)).join("")) + dim(note);

  const span = (first, last) => `${number(first.Id + 1)} – ${number(last.Id + 1)}`;
  const areaCell = rows => {
    const stageSpan = dim(noWrap(`stages ${span(rows[0], rows.at(-1))}`));
    return `${mapPicture(rows[0], "map")}<b>${areaName(rows[0].MainNumber)}</b><br>${stageSpan}`;
  };
  const areaFolds = columns => chunks(areas, AREAS_PER_FOLD).map((shown, index) => {
    const first = shown[0][0], last = shown.at(-1).at(-1);
    const names = dim(`(${areaName(first.MainNumber)} to ${areaName(last.MainNumber)})`);
    return fold(`Stages ${span(first, last)} ${names}`, columnTable(shown, [["Area", areaCell], ...columns]),
      index === 0);
  });
  return { stages: playable, areas, mapPicture, monsterCell, areaFolds };
}
