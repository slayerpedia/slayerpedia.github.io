// The language the site is built in. build.mjs names it once (LANGUAGE, one of the game's text languages) and
// everything that picks words or writes a number, a time or a price takes it from there: the game's text (the
// text/<LANGUAGE>.json file) and the formats below. The pages are English for now; the other languages come in the
// browser, as the wiki before it did.

// the game's 14 text languages (its Localization_* files): [BCP 47 tag, its own name]
export const LANGUAGES = {
  ENG: ["en", "English"], KOR: ["ko", "한국어"], JPN: ["ja", "日本語"], CHN: ["zh-Hans", "简体中文"],
  TWN: ["zh-Hant", "繁體中文"], DEU: ["de", "Deutsch"], FRA: ["fr", "Français"], ESP: ["es", "Español"],
  ITA: ["it", "Italiano"], PRT: ["pt", "Português"], RUS: ["ru", "Русский"], THA: ["th", "ไทย"],
  TUR: ["tr", "Türkçe"], VNM: ["vi", "Tiếng Việt"],
};

// The language's number locale, a date's words ("Dec 18, 2026"), and its prices: Korean won
// (the stores' prices in other currencies are set by the publisher for each product, and the wiki shows none of
// them)
export function createLanguage(language) {
  const entry = LANGUAGES[language];
  if (!entry) throw new Error(`${language} is no language of the game (${Object.keys(LANGUAGES).join(", ")})`);
  const [locale] = entry;
  const won = new Intl.NumberFormat(locale, { style: "currency", currency: "KRW" });
  const days = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  return { locale, money: value => won.format(value), day: date => days.format(new Date(date)) };
}
