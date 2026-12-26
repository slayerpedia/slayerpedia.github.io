# Slayerpedia

A fan-made wiki of Slayer Legend, written for players.
Live at https://slayerpedia.github.io/. Not affiliated with GEAR2 or Slayer Legend.

This file is how the repo works. [AGENTS.md](AGENTS.md) is how to write in it: read it before changing a file.

## Layout

```
articles/            EDIT. One folder per group of the wiki:
  guide/               the Path of Progression: all the wiki's advice (a group with no name: with Home, at the top)
  general/             the game's other systems
  events/              events
  upgrades/            what makes the Slayer stronger
  promotions/          each promotion's mission and how its boss fights
  skills/              skills
  combat/              the battle modes
  stats/               stats and formulas
    <article>.md         the words
    <article>.js         the values the words use
builder/             EDIT. Turns articles/ and import/ into dist/
  build.mjs            builds the site, step by step: start reading here
  dev.py, serve.mjs    serve dist/ on your computer
  core/                the steps every page goes through
    articles.mjs         reads the articles, fills in their values, and finds their faults
    markdown.mjs         an article's Markdown into html; to-markdown.mjs: a page back into Markdown
    links.mjs            the links and pictures on every name in an article's words, the currencies' icons, the colours
    page.mjs             the groups, the list of articles, and what goes around an article: its contents box, its
                         Recommendation, its References
    search.mjs           what the search knows of an article: the places in it, and its text
    write.mjs            writes the files that changed into dist/
  helpers/             what an article's .js can use
    helpers.mjs          all of it (listed at its top), made from the files here and in groups/
    pictures.mjs         pictures, crops, banners, galleries
    rates.mjs            the publisher's posted rates, compared with the tables
    names.mjs            the names linked everywhere (weapons, accessories, classes, spirits, familiars, relics,
                         companions, passives, beasts, soul weapons, promotions), with their pictures and prefixes
    unlocks.mjs          when each article's system opens
    monsters.mjs         the monsters' names and pictures
    tables.mjs           the tables and the articles' constants
    language.mjs         the build's language: its number and date formats and its currency
    lists.mjs, html.mjs  work on lists and numbers; text into html and back
  groups/              what a group of articles shares
    events.mjs, valley.mjs, promotions.mjs, rift.mjs, companions.mjs   the event, Dragon Valley, Promotions,
                         Dimensional Rift and Companions articles
    stages.mjs           the Stage Farm and Stage Boss articles
    stats.mjs            the Stats articles: what each source adds to a stat
    skills.mjs           skill, familiar and spirit rows; skill-models.mjs: the data the skill previews are drawn from
  templates/
    home.md              the home page's words (its links are written /<article>); build.mjs makes its infobox
    shell.html           the page around an article (the header stays at the top; the list and the article scroll; on a
                         phone, up to 760 px wide, the list is a drawer the header's button opens)
  assets/              what the browser loads: all of it goes into one folder of the site, /assets/, so no two files
                         here may share a name, and an import between two of them is written "./<file>"
    site/                every page's
      site.css, wiki.css   the styles
      site.js              the script (picture zoom, the list's scroll)
      search.js            the search box, its suggestions and the search page (see Search below)
    previews/            the skill previews', added to pages that have one
      skills.css           the styles (every page loads them)
      skills.js            the script: settings, rows, layout
      skill-play.mjs, familiar-colours.mjs   it plays the open rows; it recolours the Prime Familiars
      skill-preview.mjs    the skill previews' drawing, shared by the build and the browser, made of:
        skill-actions, -common, -tables, -values, -timing, -range, -stage, -effects, -drawing   what a skill does and
                         its words, the figures, the tables and facts, the totals, the timeline, the hitboxes, the
                         picture playing, its effects, and what they all use
      attack-preview.mjs   the Basic Attacks preview's drawing, made of the same files
      familiar-preview.mjs the Familiar Skills preview's drawing, made of:
        familiar-timing, -range, -figure   the timelines, the hitboxes, the familiar's figure
      shared.mjs           what the build and the previews both use (formats, text filling, the elements' symbols)
import/              EXPORTED. Never edit: the next export replaces it
  <version>/           a version of the game (see The import folder): the newest is the one the wiki shows
    data/ loc/           the tables, and the game's text in each language
    images/ skills/      the pictures the pages show, and the skill previews' data and pictures
    facts/<article>.json an article's constants that no table has
    facts.json           constants shared by articles
dist/                BUILT, and git ignores it. The site as GitHub Pages serves it: every address is a file here
.github/workflows/   puts the site online at every push (see Build and preview below)
LICENSE              MIT (see License below)
```

A group's folder is made with its first article. A **group** is a set of pages (General, Combat); a
**section** is a part of one page, under its own heading.

## How a page is made

An article is two files with the same name. The `.md` has the words, with a `{name}` wherever a value goes:

```markdown
You get {free} free entries a day.

{dropTable}
```

The `.js` reads the tables and returns those values:

```js
return {
  free: facts.free,
  dropTable,
};
```

The builder puts them together. When the tables change, the numbers on the page follow.

- The address is the file name, without the group: `articles/combat/training-cave.md` is `/training-cave`. No two
  articles can share a name, in any group.
- The top of the `.md` gives the `title`, and `opens`: what unlocks it. Leave `opens` out when it is open from the
  start. The article gets `{opened}` from it. `opens` is one of:
  - `opens: 205`: a `Content` number in `ContentsOpenConditionData`, when the game has a row for it;
  - `opens: promotion 4`: a kind (`level`, `stage`, `promotion` or `proficiency`) and the number, for
    one with no row;
  - `opens: stage TimeAttackMissionData.StartStageNum`: a kind and a table's column, its smallest value;
  - `opens: stage`: a kind alone, when the article works the number out: its `.js` then also exports
    `opensAt(helpers, facts)`, which returns it.
- The infobox shows what unlocks the system, and the game version and date it was added (`added.json` in the import).
  Both come by themselves; an article without a row there shows no version.
- Every page is also published as plain Markdown, at `/<article>.md`.

The build fails, and names the file, when a `{name}` has no value, a value is never used, a table is missing, or a
link goes to a missing heading (of its own article or another) or the wrong folder. Links to articles not written yet
are only listed.

Once every article is rendered, the builder adds to each (`builder/core/links.mjs`, then `builder/core/page.mjs`):

- a link at the first mention, in its paragraphs and lists, of each other article whose title is two words or more;
- a link on every skill's name to its row, with the skill's icon in its grade's outline (Rage and Phantom, which are
  also other things' names, only in a list of skills: elsewhere an article uses `skills().skillName`);
- a link on every weapon's, accessory's, class's, spirit's, familiar's, relic's, companion's, passive's and promotion's
  name to its article (the beasts Draco and Rune Golem too), with its still picture, and before the name its grade or
  number: L1 to L4 (Legendary Grade), M1 to M4 (Mythic Grade), C1 to C20 (class). It goes to the thing's own row there
  (`nameRows`), and on that article it is a jump to the row. A name that is also something else (the classes Guardian
  and Warrior, the promotions Gold and Silver, the familiar A, the spirit Leo) gets this only where the article uses
  `classLink`, `spiritLink`, `familiarLink` or `promotionLink`, or, for a promotion, before the word "promotion"; the
  other beasts and the soul weapons get none;
- the element's symbol on every element named on its own ("Fire", "Fire Dmg"), not in names (Fire Slash);
- the grade's colour on every grade's name that means the grade ("Mythic weapon", "[Epic]", "Common, Great and Rare"),
  not in names (Ancient Dragon, Common Stone);
- a currency's icon on its name in the article's words, where the article shows that currency's icon elsewhere,
  and a bag item's (a box, a tome, a scroll) on every page;
- References: every link out of the wiki becomes a mark [n] after its words, and its page a line of the References
  section at the article's end (a place to go to, the community's Discord, stays a link: `outside()`). Within the wiki,
  a link to the article's own page is a jump within it.
- its Recommendation: what the Path of Progression advises about it. Each item of the Path's lists that starts with a
  link to the article and a colon is copied into a box under the article's contents box (under its intro, if it has none), with a link to
  its section of the Path. The advice is written only in `articles/guide/path-of-progression.md`; an article it never names has no box.
- section titles: no links in them (a promotion's name keeps its picture); each is a link to its own section, with a link
  icon, and a click copies its address. A title with no id gets one from its words;
- new tabs: every link to another page, of the wiki or out of it, opens in a new tab and has the new-tab mark; a
  jump within the page stays in it.

## Search

The box at the top suggests what is named so as you type (articles, headings, skills, events, and everything with a row
of its own: spirits, weapons, relics) (`builder/assets/site/search.js`). Enter opens the chosen suggestion, or with none
chosen the search page, `/search?q=…`, which lists every page whose text has the words, with a quote of it. A result links the page when its title or the text at its top matches, else
the section that does. A word no page has is put right to the nearest one the wiki has, in both. The build writes what it
searches, `pages.json` (the names) and `search-text.json` (the text), from the rendered articles
(`builder/core/search.mjs`): a new article is found with nothing to add.

## The import folder

`import/<version>/` holds the tables, text and pictures the articles are made from, for one version of the game. The
newest version's folder has everything below. An older version's has only the tables of what the game has since dropped
(`data/`: Dragon Valley's past seasons), which an article reads by naming the version.

- `data/<Table>.json`: a table as `{ "cols": [names], "rows": [[values], …] }`.
- `loc/<LANG>.json`: the game's text in one language (`ENG`, `KOR`, …), `{ key: text }`.
- `images/<path>`: a picture, by the path the pages ask for it (`/images/<path>`). All are WebP: where a table or an
  article names a `.png`, `imageUrl` asks for the `.webp` of that name.
- `facts/<article>.json` and `facts.json`: the numbers no table has.
- `build.json` (`{ game, patch, date }`: the version line), `rates.json`, `skills/` (the previews' timings,
  ranges and effects, and their pictures in `fx/`, asked for as `/images/skills/fx/<file>`), `loc/clash.json` (the skill
  names that are also another of the game's texts, in each language). Prices are shown in won, as the
  tables give them (`builder/helpers/language.mjs`).

It holds only what the pages use: build into a folder holding everything with
`node builder/build.mjs --import <dir> --trace <file>`, and the trace lists every table, text key and picture read;
copy those. Unreleased rows are left out: stages past the best stage players can reach, rounded up to a whole hundred,
and what only those stages open (Training Cave areas, rounded the same way; soul weapons and their areas' souls).

## Build and preview

Needs Node 16 or newer; nothing to install.

```
node builder/build.mjs          build dist/
node builder/serve.mjs          preview it at http://127.0.0.1:8750/
python -I builder/dev.py        the dev server, http://127.0.0.6:8741/: builds on every change and reloads open pages
```

To write articles, run only `dev.py` (it needs Python): it does the building. With `serve.mjs`, run the build again
to see a change. A build writes only the files that changed, and one that fails leaves `dist/` as it was.

`dist/` is only on your computer: git ignores it. The site goes online when a change is pushed to `main`: GitHub builds it
the same way and publishes it (`.github/workflows/site.yml`). A build that fails there leaves the site as it was.

The dev server restarts itself in its own terminal when `builder/dev.py` is saved or its process on the port ends.

## License

Everything in this repo written for Slayerpedia, the articles and the code alike, is © Slayerpedia contributors under
the [MIT License](LICENSE): you may use, change and share it, also commercially, if you keep the copyright and license
notice.

Slayer Legend, its text and its pictures belong to GEAR2. They are not covered, and this license gives no rights to
them, wherever they are in this repo:

- `import/`;
- the game's text and pictures in the built site.

Discord's logo belongs to Discord.
