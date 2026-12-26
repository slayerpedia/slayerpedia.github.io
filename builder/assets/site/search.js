// The search: the header's box with its list of suggestions, and the search page (/search?q=…). The box is a plain
// form, so it reaches the search page without this script too.
//
// Suggestions: the articles, headings, skills, spirits, weapons, events … named so. ↓ ↑ and Tab move through them,
// Enter opens the chosen one, Esc closes the list. Enter with none chosen opens the search page, which also finds the
// articles whose text has the words, and quotes them.
//
// The index is the build's (builder/core/search.mjs), read when the box is first used: pages.json, the names, and
// search-text.json, every article's text.
(() => {
  const MOST_SUGGESTIONS = 10;
  const SNIPPET = { before: 60, length: 220 };  // characters quoted under a result, and those before the first match
  const form = document.getElementById("search"), input = form.querySelector("input");
  const list = document.getElementById("suggestions");

  // ------------------------------------------------------------------------------------------------------ matching
  const NOT_WORD = "[^\\p{L}\\p{N}]";
  // text as compared, letter for letter as long as the text (so a match's place in one is its place in the other)
  const fold = text => text.toLowerCase().replace(/[’‘]/g, "'");
  const wordsOf = query => [...new Set(fold(query).match(/[\p{L}\p{N}]+(?:[.,'][\p{L}\p{N}]+)*/gu) ?? [])];
  // only the letters and digits: "training-cave" is Training Cave
  const squash = text => fold(text).replace(/[^\p{L}\p{N}]+/gu, "");
  const escapeWord = word => word.replace(/\./g, "\\.");
  const startPattern = (words, flags = "u") =>
    new RegExp(`(^|${NOT_WORD})(${words.map(escapeWord).join("|")})`, flags);
  const hasAll = (text, words) => words.every(word => startPattern([word]).test(text));

  // how well a name matches: 0 it is what was typed, 1 starts with it, 2 has every word, 3 has them inside its words
  // (null: it does not)
  function matchRank(name, query, words) {
    const folded = fold(name);
    if (squash(name) === squash(query)) return 0;
    if (folded.startsWith(fold(query).trim())) return 1;
    if (hasAll(folded, words)) return 2;
    return words.every(word => folded.includes(word)) ? 3 : null;
  }

  const SWAP = 0.9, UNFINISHED = 0.5;  // a swap is the likelier typo; a word typed in full, than one only started
  // the letters to change, add, drop or swap with the next to make the typed word the other (whole), or its start
  function distance(typed, word) {
    let before = [], row = Array.from({ length: word.length + 1 }, (_, index) => index);
    for (let at = 1; at <= typed.length; at++) {
      const next = [at];
      for (let index = 1; index <= word.length; index++) {
        const swapped = at > 1 && index > 1 && typed[at - 1] === word[index - 2] && typed[at - 2] === word[index - 1];
        next.push(Math.min(row[index] + 1, next[index - 1] + 1,
          row[index - 1] + (typed[at - 1] === word[index - 1] ? 0 : 1),
          swapped ? before[index - 2] + SWAP : Infinity));
      }
      before = row;
      row = next;
    }
    return { whole: row.at(-1), start: Math.min(...row.slice(1)) };
  }
  const typosAllowed = word => word.length < 4 ? 0 : word.length < 7 ? 1 : 2;
  // the words typed with each one that starts no word of the wiki put right, to the nearest word it has (known, the
  // commonest first); null: nothing to put right, or no word near enough
  function corrected(words, known) {
    const right = words.map(typed => {
      if (known.some(word => word.startsWith(typed))) return typed;
      let nearest, least = Infinity;
      for (const word of known) {
        const { whole, start } = distance(typed, word), cost = Math.min(whole, start + UNFINISHED);
        if (Math.min(whole, start) <= typosAllowed(typed) && cost < least) [nearest, least] = [word, cost];
      }
      return nearest;
    });
    return right.every(Boolean) && right.some((word, index) => word !== words[index]) ? right : null;
  }

  // ----------------------------------------------------------------------------------------------------- the index
  let loading = null;
  async function readJson(url) {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
    return answer.json();
  }
  // { pages, names, known }. A page's sections: { id, name, text, folded }, folded its name and text as compared.
  // names is everything with a name, each { name, page, place, kind }, kind 0 a page (it has no place), 1 an entry (a
  // skill, a spirit, an event), 2 a heading. known(): every word of the wiki, the one in the most sections first
  function loadIndex() {
    loading ??= Promise.all([readJson("/pages.json"), readJson("/search-text.json")]).then(([{ pages }, texts]) => {
      for (const page of pages) {
        page.sections = texts[page.key]
          .map(([id, name, text]) => ({ id, name, text, folded: fold(`${name} ${text}`) }));
        page.folded = fold(`${page.title} `) + page.sections.map(section => section.folded).join(" ");
      }
      const names = pages.flatMap(page => [
        { name: page.title, page, kind: 0 },
        ...page.places.map(place => ({ name: place.name, page, place, kind: place.entry ? 1 : 2 })),
      ]);
      let words = null;
      const known = () => words ??= wordsByUse(pages.flatMap(page =>
        [page.title, ...page.sections.map(section => section.folded)]));
      return { pages, names, known };
    }).catch(error => {
      loading = null;  // tried again at the next use
      throw error;
    });
    return loading;
  }
  function wordsByUse(texts) {
    const uses = new Map();
    for (const text of texts) for (const word of wordsOf(text)) uses.set(word, (uses.get(word) ?? 0) + 1);
    return [...uses.keys()].sort((one, other) => uses.get(other) - uses.get(one));
  }

  // a heading or entry is also found by its article's title with it ("karma daily questions"), after the others
  function placeRank(item, query, words) {
    const rank = matchRank(item.name, query, words);
    if (rank !== null || item.kind === 0) return rank;
    const named = words.some(word => startPattern([word]).test(fold(item.name)));
    return named && hasAll(fold(`${item.page.title} ${item.name}`), words) ? 4 : null;
  }

  // the names that have the words, best first: { item, rank }
  function namesWith(names, query, words) {
    const order = ({ item, rank }) => rank * 2 + item.kind;
    return names.map(item => ({ item, rank: placeRank(item, query, words) })).filter(({ rank }) => rank !== null)
      .sort((one, other) => order(one) - order(other) || one.item.kind - other.item.kind
        || one.item.name.length - other.item.name.length);
  }

  // an article's result: its score (0: not found) and the place in it to go to (none: the page itself). The page itself
  // when its title or the text at its top has the words, else the entry or heading named so, else the section whose
  // text has them
  function searchPage(page, query, words) {
    const { sections } = page;
    if (!words.every(word => page.folded.includes(word)) || !hasAll(page.folded, words)) return { score: 0 };
    const titleRank = matchRank(page.title, query, words);
    const places = page.places
      .map(place => ({ place, rank: placeRank({ name: place.name, page, place }, query, words) }))
      .filter(({ rank }) => rank !== null && rank !== 3).sort((one, other) => one.rank - other.rank);
    const phrase = startPattern([fold(query)
      .replace(/[*+?^${}()|[\]\\]/g, "\\$&")]);
    // each section by how many of the words it has, those with them in the heading or together first, then by how often
    const every = startPattern(words, "gu"), each = words.map(word => startPattern([word]));
    const scores = sections.map(({ name, folded }) => each.filter(pattern => pattern.test(folded)).length * 100
      + (phrase.test(folded) ? 100 : 0) + (hasAll(fold(name), words) ? 200 : 0)
      + Math.min(99, [...folded.matchAll(every)].length));
    const best = Math.max(...scores), mentions = scores.reduce((sum, score) => sum + score % 100, 0);
    const score = 1 + (titleRank === null ? 0 : 4000 - titleRank * 500)
      + (places.length ? 1500 - places[0].rank * 300 : 0) + best + Math.min(300, mentions);
    // a heading or entry named exactly what was typed is a closer match than a mention at the top
    if (titleRank !== null || (places[0]?.rank !== 0 && hasAll(sections[0].folded, words))) return { score };
    const section = sections[scores.indexOf(best)];
    return { score, place: places[0]?.place ?? (section.id ? section : null) };
  }
  const searchPages = (pages, query, words) => pages.map(page => ({ page, ...searchPage(page, query, words) }))
    .filter(({ score }) => score).sort((one, other) => other.score - one.score);

  // what a query finds on the search page: { query, words, found }, the query and its words as searched for (put right
  // when no page has them), and the pages, best first: { page, place }
  function search({ pages, known }, query) {
    const words = wordsOf(query), found = searchPages(pages, query, words);
    const right = found.length ? null : corrected(words, known());
    if (!right) return { query, words, found };
    return { query: right.join(" "), words: right, found: searchPages(pages, right.join(" "), right) };
  }

  // the text to quote for a place in a page: its section's; for the page itself its first paragraph when its title has
  // the words, else the text at its top
  function textAt(page, place, words) {
    if (!place && page.summary && hasAll(fold(page.title), words)) return page.summary;
    return page.sections.find(({ id }) => id === (place ? place.under ?? place.id : ""))?.text ?? "";
  }

  // ------------------------------------------------------------------------------------------------------- drawing
  function element(tag, className, ...children) {
    const made = document.createElement(tag);
    if (className) made.className = className;
    made.append(...children);
    return made;
  }
  function link(href, className, ...children) {
    const made = element("a", className, ...children);
    made.href = href;
    return made;
  }
  // text with the words typed marked in it
  function marked(text, words) {
    const parts = document.createDocumentFragment();
    let end = 0;
    if (words.length) {
      for (const match of fold(text).matchAll(startPattern(words, "gu"))) {
        const start = match.index + match[1].length;
        parts.append(text.slice(end, start), element("mark", "", text.slice(start, start + match[2].length)));
        end = start + match[2].length;
      }
    }
    parts.append(text.slice(end));
    return parts;
  }

  const addressOf = (page, place) => `/${page.key}${place ? `#${place.id}` : ""}`;
  // the path to a page, or to a place in it: Combat > Stage Boss # Rewards
  function pathTo(page, place, words) {
    const path = element("span", "path");
    if (page.group) path.append(element("span", "group", page.group), " > ");
    path.append(marked(page.title, words));
    if (place) path.append(" # ", marked(place.name, words));
    return path;
  }
  // the part of a text around the first of the words in it
  function snippet(text, words) {
    const match = startPattern(words).exec(fold(text));
    let start = Math.max(0, (match?.index ?? 0) - SNIPPET.before);
    if (start > 0) start += /^\S*[\s·]*/.exec(text.slice(start))[0].length;  // from a whole word
    let end = Math.min(text.length, start + SNIPPET.length);
    if (end < text.length) end = Math.max(text.lastIndexOf(" ", end), start + 1);
    return element("p", "", start > 0 ? "… " : "", marked(text.slice(start, end), words),
      end < text.length ? " …" : "");
  }

  // ------------------------------------------------------------------------------------------- the suggestion list
  let chosen = -1;
  function choose(index) {
    chosen = index;
    [...list.children].forEach((line, at) => line.setAttribute("aria-selected", at === index));
    if (index >= 0) {
      input.setAttribute("aria-activedescendant", list.children[index].id);
      list.children[index].scrollIntoView({ block: "nearest" });
    } else input.removeAttribute("aria-activedescendant");
  }
  function setOpen(open) {
    list.hidden = !open;
    input.setAttribute("aria-expanded", open);
    if (!open) choose(-1);
  }
  // the lines of the list, each { page, place, marks }, marks the words to mark: the names that have the words; with
  // none, those that have them put right; with none again, those that have them inside their own words
  function suggest({ names, known }, query) {
    const typed = wordsOf(query), named = namesWith(names, query, typed);
    const lines = (found, marks) => found.slice(0, MOST_SUGGESTIONS).map(({ item }) => ({ ...item, marks }));
    const whole = found => found.filter(({ rank }) => rank !== 3);
    if (whole(named).length) return lines(whole(named), typed);
    const right = corrected(typed, known());
    const near = right ? whole(namesWith(names, right.join(" "), right)) : [];
    return near.length ? lines(near, right) : lines(named, typed);
  }

  async function showSuggestions() {
    let index;
    try {
      index = await loadIndex();
    } catch {
      return;  // no list; Enter still reaches the search page
    }
    // read after the wait: what is typed by now
    const query = input.value.trim(), words = wordsOf(query);
    if (!words.length || document.activeElement !== input) {
      setOpen(false);
      return;
    }
    const lines = suggest(index, query).map(({ page, place, marks }) =>
      link(addressOf(page, place), "", pathTo(page, place, marks)));
    if (!lines.length) {
      setOpen(false);
      return;
    }
    lines.forEach((line, at) => {
      line.id = `suggestion-${at}`;
      line.tabIndex = -1;  // the box keeps the focus: Tab moves the choice (below)
      line.setAttribute("role", "option");
    });
    list.replaceChildren(...lines);
    list.scrollTop = 0;
    choose(-1);
    setOpen(true);
  }

  input.addEventListener("focus", showSuggestions);
  input.addEventListener("input", showSuggestions);
  input.addEventListener("click", () => {
    if (list.hidden) showSuggestions();
  });
  input.addEventListener("blur", () => setOpen(false));
  // a click must not take the focus from the box: that closes the list before the click lands
  list.addEventListener("mousedown", event => event.preventDefault());
  list.addEventListener("click", () => setOpen(false));
  input.addEventListener("keydown", event => {
    if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    const last = list.children.length - 1;
    if (list.hidden) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        showSuggestions();
      }
      return;
    }
    if (event.key === "ArrowDown") choose(chosen === last ? -1 : chosen + 1);
    else if (event.key === "ArrowUp") choose(chosen === -1 ? last : chosen - 1);
    // Tab goes from the last to the first; Shift+Tab past the first, or Esc and then Tab, leaves the box
    else if (event.key === "Tab" && !event.shiftKey) choose(chosen === last ? 0 : chosen + 1);
    else if (event.key === "Tab" && event.shiftKey && chosen >= 0) choose(chosen - 1);
    else if (event.key === "Enter" && chosen >= 0) list.children[chosen].click();
    else if (event.key === "Escape") setOpen(false);
    else return;
    event.preventDefault();
  });

  // the form itself goes to the search page; not with nothing typed
  form.addEventListener("submit", event => {
    if (!input.value.trim()) event.preventDefault();
  });

  // ----------------------------------------------------------------------------------------------- the search page
  function drawResult({ page, place }, words) {
    const result = element("section", "result",
      element("h2", "", link(addressOf(page, place), "", pathTo(page, place, words))));
    const text = textAt(page, place, words);
    if (text) result.append(snippet(text, words));
    return result;
  }

  async function showResults(results) {
    const query = (new URLSearchParams(location.search).get("q") ?? "").trim();
    const words = wordsOf(query), note = text => results.replaceChildren(element("p", "note", text));
    input.value = query;
    if (!words.length) {
      note("Type what you are looking for in the box above.");
      return;
    }
    document.title = `Slayerpedia - ${query}`;
    note("Searching…");
    try {
      const index = await loadIndex(), { query: searched, words: marks, found } = search(index, query);
      if (found.length) {
        note(`${searched === query ? "" : `No page has “${query}”. `}${found.length} `
          + `${found.length === 1 ? "page" : "pages"} for “${searched}”`);
        results.append(...found.map(result => drawResult(result, marks)));
        return;
      }
      note(`No page has “${query}”.`);
      const near = suggest(index, query);
      if (near.length) {
        results.append(element("p", "", "Did you mean:"), element("ul", "", ...near.map(({ page, place }) =>
          element("li", "", link(addressOf(page, place), "", pathTo(page, place, []))))));
      }
    } catch {
      note("The search could not be loaded. Reload the page to try again.");
    }
  }
  const results = document.getElementById("results");
  if (results) showResults(results);
})();
