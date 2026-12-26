// What the Promotions article and each promotion's own article (articles/promotions/) share. Not an article:
// helpers.promotions() gives them the promotions and one promotion's page. The constants are the Promotions article's
// (facts/promotions.json); a page's own are its facts (facts/<promotion>-promotion.json).
//
// helpers.promotions() gives:
//   all                        the promotions the game lets you reach, Stone first (PlayerClassBaseData rows)
//   name(id)                   a promotion's name
//   article(id)                its own article's key (Stone has none: the Promotions article)
//   emblem(id, height)         its emblem, cropped to its drawn part
//   emblemPicture(id)          its emblem whole, for an infobox
//   opens(id)                  what reaching it opens, as links ("" for nothing)
//   missionName(id)            its mission's name, without the promotion's own before the colon
//   hasBoss(row)               whether its mission ends in a boss
//   bossName(row)              that boss's name
//   bossHp(row)                that boss's HP, as html (of one HP bar, for a boss whose number of bars changes)
//   bossAtk(row)               that boss's ATK, before your defences
//   otherEnemies(row)          the names of the mission's other enemies
//   enemyHp(row)               the HP of its waves' enemies ("least – most" where they differ)
//   enemies(row)               its waves' enemies: { waves, enemies (how many), sizes, hp: [least, most], atk }
//   page(id, facts)            one promotion's page:
//     title, look, rows          for its infobox: the promotion's name, the boss's picture and the mission's rows
//     written                    its facts, written as what they are
//     name, mission, time, opened  the promotion, its mission, the time for it and the promotion before
//     boss, bars, wait           the boss's name, how many HP bars it has, how long it waits between attacks
//     waves, enemies, perWave    how many waves come before the boss, how many enemies are in them, and in each
//
// A page's facts: page (what its infobox shows in place of the tables' value, and its picture), then its values by
// kind: seconds, percents and numbers.
import { promotionArticle } from "../helpers/names.mjs";

const COSTUME_QUEST_TYPE = 3;  // SkinCostumeData QuestType of a promotion's costume
const WAVE_MONSTER_COLUMNS = 10;  // a wave row names up to 10 monsters: m1 … m10
const COUNTED_BATTLE = 3;  // BattleType of a mission whose every wave comes before the boss; else its last is the boss
const PROMOTION_KIND = 3;  // ContentsOpenConditionData OpenType of "a promotion"
const STILL_MONSTER = 30, COSTUME_HEIGHT = 40, PICTURE_HEIGHT = 128;  // px

export function createPromotions(helpers) {
  const { text, gameText, escapeHtml, padded, sum, largest, extent, indexes, unique, sortBy, number, percent, duration,
    noWrap, dim, link, load, crop, cropPicture, firstFrame, picture, artPath, articles, articleFacts, promotionLink,
    element } = helpers;
  const facts = articleFacts("promotions");
  const monsters = helpers.monsters();

  const rows = load("PlayerClassBaseData");
  const lastId = largest(load("ContentsOpenBaseData").map(row => row.PlayerClass));
  const all = sortBy(rows, "Id").filter(row => row.Id <= lastId);
  const nameKey = id => `PLAYER_CLASS_TITLE_${padded(id, 3)}`;
  const name = id => text(nameKey(id));
  const emblem = (id, height) => crop(rows, "Id", id, height, gameText(nameKey(id)));
  const emblemPicture = id => picture(artPath(rows, "Id", id), "lg", gameText(nameKey(id)));

  // what a promotion opens: the systems its ContentsOpenConditionData rows name, then the articles it opens by another
  // check, then its Promotion Option slot
  const openConditions = sortBy(load("ContentsOpenConditionData"), "Content")
    .filter(row => row.OpenType === PROMOTION_KIND);
  function opens(id) {
    const contents = openConditions.filter(row => row.NeedValue === id).map(row => row.Content)
      .filter(content => facts.opens[content]);
    const systems = contents.map(content => {
      const [textKey, article] = facts.opens[content];
      return link(`/${article}`, text(textKey));
    });
    const others = articles().filter(({ group, open, content }) => group !== "promotions"
      && open.kind === PROMOTION_KIND && open.value === id && !contents.includes(content))
      .map(({ key, title }) => link(`/${key}`, escapeHtml(title)));
    const slot = id < facts.options.slots ? [link("/promotions#promotion-options", `Option slot ${id + 1}`)] : [];
    return [...systems, ...others, ...slot].join("; ");
  }

  // the missions
  const missionName = id => gameText(`PLAYER_CLASS_BATTLE_NAME_${padded(id, 3)}`).replace(/^[^:]*:/, "").trim();
  const hasBoss = row => row.Boss || facts.lateBosses.includes(row.Id);
  // a name the game writes over two lines, on one
  const monsterName = id => monsters.name(id).replace(/\s*\n\s*/g, " ");
  const bossName = row => monsterName(row.BossNumber);
  const wavesOf = id => load("PlayerClassBattleWaveInfoData").filter(wave => wave.ClassIndex === id);
  const monstersOf = wave => indexes(WAVE_MONSTER_COLUMNS).map(index => wave[`m${index + 1}`])
    .slice(0, wave.MonsterCount);
  const otherEnemies = row => unique(wavesOf(row.Id).flatMap(monstersOf).map(monsterName))
    .filter(enemy => enemy && enemy !== bossName(row));
  // a boss's strength: the mission's enemies' × its own × the mission's boss factor (cut to whole hundredths)
  const strengthened = (value, own, factor) =>
    value * Math.floor(Math.fround(Math.fround(own * factor) * 100)) / 100;
  function bossHp(row) {
    const hp = number(strengthened(row.EnemyHp, monsters.row(row.BossNumber).Hp, row.BossHpFactor));
    return facts.hpPerBar.includes(row.Id) ? `${hp} a bar` : hp;
  }
  const bossAtk = row => strengthened(row.EnemyAtk, monsters.row(row.BossNumber).Atk, row.BossAtkFactor);

  // the enemies of a mission's waves, and their HP and ATK: its last wave is the boss, but in a counted battle; every
  // wave is the first one where they are all the same. An enemy's size multiplies its HP; a plain one has the mission's
  // HP and ATK whole, and one that dies after a number of hits has no HP to speak of
  const isPlain = id => facts.plainEnemies.includes(id);
  function enemiesOf(row) {
    const waves = sortBy(wavesOf(row.Id), "WaveNumber");
    if (!waves.length) return { waves: 0, enemies: 0, sizes: [], hp: [0, 0], atk: 0 };
    const isBossWave = row.Boss && row.BattleType !== COUNTED_BATTLE;
    const count = Math.min(row.WaveCount - (isBossWave ? 1 : 0), row.SameWave ? Infinity : waves.length);
    const fought = indexes(count).map(index => waves[row.SameWave ? 0 : index]);
    const each = fought.flatMap(wave => monstersOf(wave).map((id, index) => ({ id, size: wave[`S${index + 1}`] })));
    return {
      waves: count,
      enemies: sum(fought.map(wave => wave.MonsterCount * wave.RepeatCount)),
      sizes: each.map(({ size }) => size),
      hp: extent(each.filter(({ id }) => !facts.hitEnemies.includes(id)).map(({ id, size }) =>
        isPlain(id) ? row.EnemyHp : strengthened(row.EnemyHp, monsters.row(id).Hp, size))),
      atk: largest(each.map(({ id }) => row.EnemyAtk * (isPlain(id) ? 1 : monsters.row(id).Atk))),
    };
  }
  const enemyHp = row => unique(enemiesOf(row).hp).map(hp => number(hp)).join(" – ");

  // the facts' values as they are written
  const KINDS = { seconds: value => duration(value), percents: value => percent(value),
    numbers: value => number(value) };
  const written = pageFacts => Object.fromEntries(Object.entries(KINDS).flatMap(([kind, write]) =>
    Object.entries(pageFacts[kind] ?? {}).map(([key, value]) => [key, write(value)])));

  // the picture in the infobox: the one its facts give (a path, or a path, its size and the part of it to show, a list
  // of these for a boss of several bodies, or "emblem": the promotion's), else the boss's, or the first enemy's of a
  // mission without one
  function lookOf(row, look) {
    const title = bossName(row);
    if (look === "emblem") return emblemPicture(row.Id);
    if (!look) return monsters.picture(hasBoss(row) ? row.BossNumber : monstersOf(wavesOf(row.Id)[0])[0], "lg");
    if (Array.isArray(look[0])) return look.map(each => lookOf(row, each)).join("");
    const [path, size, box] = look;
    return box ? cropPicture(path, size, box, PICTURE_HEIGHT, title) : picture(path, "lg", title);
  }
  function costumeOf(id) {
    const costumes = load("SkinCostumeData");
    const costume = costumes.find(row => row.QuestType === COSTUME_QUEST_TYPE && row.NeedValue === id);
    return costume ? `${firstFrame(costumes, "Id", costume.Id, COSTUME_HEIGHT, gameText(costume.Name))}`
      + `<br>${text(costume.Name)}` : "";
  }

  function page(id, pageFacts) {
    const row = all.find(each => each.Id === id), shown = pageFacts.page ?? {};
    if (!row) throw new Error(`no promotion ${id}`);
    const counts = enemiesOf(row), time = duration(shown.time ?? row.TimeLimit), boss = escapeHtml(bossName(row));
    const enemyIds = unique(wavesOf(id).flatMap(monstersOf));
    const neighbours = [[id - 1, "Before"], [id + 1, "Next"]].filter(([other]) => other > 0 && other <= lastId)
      .map(([other, label]) => [label, noWrap(promotionLink(other))]);
    const bossRows = hasBoss(row) ? [
      ["Boss", escapeHtml(shown.boss ?? bossName(row))],
      ["Boss HP", bossHp(row)],
      ["Boss ATK", number(bossAtk(row))],
    ] : [];
    const enemyRows = counts.enemies ? [
      ["Enemies", enemyIds.map(enemy => monsters.inlinePicture(enemy, STILL_MONSTER)).join("") + "<br>"
        + dim(`${number(counts.enemies)} in ${number(counts.waves)} ${counts.waves > 1 ? "waves" : "wave"}`)],
      ["Enemy HP", enemyHp(row)],
      ["Enemy ATK", counts.atk ? number(counts.atk) : "none"],
    ] : [];
    const rowsShown = [
      ["Mission", escapeHtml(missionName(id))],
      ["Recommended", `Lv ${number(row.LimitLevel)}`],
      ["Time", shown.upTo ? `up to ${time}` : time],
      ...bossRows,
      ["Element", element(row.DmgType)],
      ...enemyRows,
      ["You get", `ATK and HP ×${number(row.ClassAtk)}`],
      ["Then opens", opens(id)],
      ["Costume", costumeOf(id)],
      ...neighbours,
    ];
    return {
      title: `${emblem(id, 26)} ${name(id)}`, look: lookOf(row, shown.look), rows: rowsShown,
      written: written(pageFacts), name: name(id), mission: escapeHtml(missionName(id)), time,
      opened: promotionLink(id - 1), boss, bars: number(Math.trunc(row.BossHpFactor)), wait: duration(row.AttackSpeed),
      waves: number(counts.waves), enemies: number(counts.enemies), perWave: number(counts.enemies / counts.waves),
    };
  }
  return { all, name, article: promotionArticle, emblem, emblemPicture, opens, missionName, hasBoss, bossName, bossHp,
    bossAtk, otherEnemies, enemies: enemiesOf, enemyHp, page };
}
