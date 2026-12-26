# Writing in this repo

The rules for everyone who edits it, people and AI. [README.md](README.md) has the layout and how a page is made.
The source files are read and edited by hand: when two ways work, take the one that is easier to read.
`articles/combat/training-cave` is the model article.

## Never

- Never stage, commit, push or publish without the user's explicit permission.
- Never build by hand (`node builder/build.mjs`) in this repo unless the user says to: the dev server
  (`builder/dev.py`) builds on every change, and GitHub builds the live site at every push
  (`.github/workflows/site.yml`). Add nothing else that builds on its own. Never commit `dist/`, the
  built site: git ignores it.
- Never edit `import/` by hand, pictures included.
- Never say where the numbers, text or pictures come from, in any file here: no tool, no repo, and no "the game's data",
  "code", "files" or "assets", in an article, a comment or a page's description. Say what the game does. The tables of
  `import/` are "the tables". (The publisher's posted rates and other web pages are cited as sources.)
- Never read TODO.md.

## Every file

- LF newlines, UTF-8, two-space indents (four in Python).
- Lines up to 120 columns, except in articles' `.md`.
- Names are real words: `row`, `index`, `noWrap`; not `r`, `i`, `nw`.
- File names are lower case with hyphens: `training-cave`.
- A comment says what the code can't: why, where a number comes from, what a column means.

## Articles: the `.md`

Layout:

- One sentence per line, however long. Never wrap a sentence. A blank line starts a new paragraph.
- A list item's later sentences go on their own lines, indented two spaces.
- A block (`{table}`, a heading) has a blank line before and after it.
- No html. A table, gallery or anything coloured is a value from the `.js`.

Order, leaving out what the article doesn't need:

1. `{infobox}`, then `# {name}`
2. An intro of a few sentences: what it is, when it opens, what you get. The builder puts the contents box
   after it, and the Recommendation under that (Advice, below); an article with fewer than two headings has no contents
   box, and its Recommendation comes right after the intro
3. `## How it works`
4. Its details: rewards, costs, entries
5. Long tables and lists
6. `## Looks`: only pictures no table above shows (another look, a form). When a table already lists the things, show
   their pictures there, bigger if need be, and leave this section out

Words:

- Write for players: short, plain sentences to "you". No code, table or column names.
- Use the game's own names for things, spelled as the game does.
- Never type a number the data has: use its `{value}`.
- Bold only the few numbers and names a reader scans for.
- Say each thing once, and link to it elsewhere: no table, gallery or sentence that repeats another one, on the same
  page or between an article and its sub-articles. (Only a Recommendation shows twice, and it is written once.)
- No guesses. Leave out what isn't known.
- A formula shows how a stat works everywhere: leave out the terms that only apply in a limited-time mode (Dragon Valley,
  the Spacetime Fracture's Lord battles). Those go in a paragraph of their own under it.

Advice (what to do first, what to save for, what to skip):

- Advice is allowed only in the Recommendation sections. Everywhere else an article says what the game does, never what
  to do about it.
- Every Recommendation is written in one file, `articles/guide/path-of-progression.md`, which is all of them in order.
  A list item there that starts with a link to an article and a colon (`1. [Relics](../upgrades/relics.md): …`) also
  shows in the Recommendation at that article's top. Never write one in the article itself.
- An item must make sense alone, away from the items around it.
- An item goes in the section of the promotion you are at when what it is about opens, or when it starts to matter.
  There is no section for advice that always holds: put it where it first applies.
- It is players' advice: take it from the community's guide, in the wiki's own words, and never make any up.
- Write it the way a player would tell a friend: say what to do ("Summon relics until …"), give a reason only when it
  isn't obvious, and stop. No slogans, no sentences about the guide itself, no strings of semicolons.
- The Path's sections are named after the promotion you are at when you start them, "Beginning" and "Endgame" aside.
- Check it against the data. Names, costs and top levels are `{value}`s as everywhere; only a goal players chose
  ("level 30", "8 stars") is typed. Where the guide and the data disagree, the data is right. What only players report
  says so.

Section titles have no links in them: the builder takes out any, and makes the title a link that copies its own address.

Links: `[Rewards](#rewards)` for a heading, `[Spirits](spirits.md)` in the same group, `[Class](../upgrades/class.md)`
in another.

- The builder links the first mention of an article whose title is two words or more, and the name of every skill,
  weapon, accessory, class, spirit, familiar, relic, companion, passive and promotion, with its picture
  (and L1, M1 or C19 before it): don't write the link, the picture or the prefix by hand. A name that is also something
  else (Gold, Guardian) needs `classLink`, `spiritLink`, `familiarLink`, `promotionLink` or `passiveLink` in the
  `.js`. Link a one-word title (Shop, Story, Adventure) by hand where it means the article, at its first mention.
- These hold for every mention on every page, in the words, tables and captions alike: a name is a link with its
  picture, and a grade's name (Common to Ancient) is in its colour. An article never writes one plain or turns the link
  off (`nolink`), except where the name is another thing's (the monster Dark Knight).
- A source outside the wiki is a `source(url, words, title, what)` in the `.js`: the builder makes it a reference, a
  mark [n] after the words and a line under References, "title: what". Only the title is the link: keep it a short name
  ("App Store") and say what the page is in `what` ("the game's store page"). Never put an outside link in the words.
  A place to go to that is no source (the community's Discord) is an `outside(url, words)`, which stays a link.
- Elements, currencies and grades get their symbol, icon and colour from the builder; write their names plain.

## Articles: the `.js`

It is one `export default function (helpers, facts)`. Nothing in it needs `async` or `await`. In this order:

1. A comment at the top: what the page's numbers are and anything odd about the data. Don't list the tables: the
   `load("…")` lines name them
2. Constants, each with a comment
3. Load the tables and names the whole page uses. A table only one part uses is loaded there
4. The page's parts, in the `.md`'s order, each under a one-line comment: its numbers, then its table or gallery
5. `return` the values, one per line, in the order the `.md` uses them

An article over about 150 lines is split: each part of the page is a function inside the main one, named after what it
shows (`shop()`, `guildRequest()`), under about 60 lines, which returns its own values. The `return` puts them together
(`...shop(),`). What two parts share stays above them.

Style:

- Short, but readable first: no clever one-liners. Give a middle result a name when the line gets hard to read, and
  don't name what is used once and clear in place.
- No ternary inside a ternary, and no template string inside a template string's `${}` when a `const` would do.
- Use the helpers (the list at the top of `builder/helpers/helpers.mjs`), never a copy of one:
  - `text(key)` for game text in html. `gameText(key)` is the raw text: put it through `escapeHtml()`
  - `load("Table").byId(id)` for a row that must be there. `find` is for one that may be missing
  - `sortBy(rows, "Column")`, `groupBy(rows, "Column")`, `unique(values)`, `indexes(count)`, `padded(7, 3)`
- Labels (column heads, captions) belong here; sentences belong in the `.md`.
- Html: only plain `<b>` and `<br>`. Anything with a class or an attribute comes from a helper (`styled` when no other
  gives the class).
- No fallback numbers (`facts.time ?? 60`). Missing data must fail the build, not print a guess.
- Never count on the order of a table's rows, or on its last row being the biggest: sort, or use `largest`.
- Don't return `{opened}`: the builder gives it.

Tables: `columnTable(rows, columns)`, one line per column with its head, class and cell together:

```js
const expTable = columnTable(areas, [
  ["Area", "r", area => number(area.Id + 1)],
  ["EXP", "r", area => [number(area.Exp), "r hi"]],
  ["Class", area => classLink(area.SlayerClassIndex)],
]);
```

The class is the whole column's; a cell gives its own (`[html, "r hi"]`) only where it differs. `table(heads, rows)` is
for a table whose rows aren't one per item. The classes: `r` right (numbers), `c` centre, `hi` highlighted, `dim`
dimmed. Picture sizes: `ic` 22 px (in a line of text), `sm` 40, `md` 72, `lg` 128.
A picture in a line of text (`ic`, or a crop up to 26 px tall) never moves: the builder draws an animation there by its
first frame.

## Builder

- A helper is added to `helpers.mjs` when an article first needs it, with a real name and a line in the list at its top.
  Code two articles share becomes a helper. What only one group of articles shares (the Stats articles, Dragon Valley)
  goes in that group's own file, given by one helper (`stats()`, `valley()`).
- A function does one thing, in up to about 60 lines; a file has one job. Split one that outgrows that, and keep the
  README's list of files right. Everything under `builder/assets/` is served to browsers as it is: no Node there.
- After changing the builder, build a copy of the repo elsewhere, before and after, and compare the two `dist/`
  folders. Only what you meant to change may differ. That doesn't show a fault in the browser: open a skill page and
  the search too, and click through what you changed.

## Before calling it done

- The article builds with no error. Without permission to build here, build a copy elsewhere.
- Every number was checked against the data, and a ported article against its earlier page.
- README.md's layout still matches, if a file or folder was added, moved or removed.
